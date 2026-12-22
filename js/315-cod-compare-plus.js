/* v292: COD হিসাব (আসলে-পাওয়া টাকা, শর্টফল, সেটেলমেন্ট ইতিহাস, সাজানো/৭+দিন ফিল্টার) ও কুরিয়ার তুলনা (সারাংশ, কার্ড/টেবিল) — prefix cpz- */
(function(){
  'use strict';
  var en=function(){return window.LANG==='en';};
  var L=function(b,e){return en()?e:b;};
  var N=function(n){return typeof _asBn==='function'&&!en()?_asBn(n):String(n);};
  var $=function(id){return document.getElementById(id);};
  var money=function(n){return '৳'+N(Math.round(n).toLocaleString('en-US'));};
  var KEY='ss_cod_settle',SK='ss_cpz_view';
  var Z={sort:'old',late:false};
  var codOf=function(o){return o.courierCod!=null?(+o.courierCod||0):((o.payMethod==='COD'||!o.payMethod)?(+o.total||0):0);};
  var net=function(o){return codOf(o)-(+o.courierFee||0);};
  var ord=function(id){return DB.orders.find(function(o){return o.id===id;});};
  function hist(){try{var v=JSON.parse(localStorage.getItem(KEY));return Array.isArray(v)?v:[];}catch(e){return [];}}
  function saveHist(a){try{localStorage.setItem(KEY,JSON.stringify(a.slice(0,200)));}catch(e){}}
  function checked(){return [].map.call(document.querySelectorAll('#as-courierhub .chy-row input[type=checkbox]:checked'),function(c){return c.dataset.id;});}
  var E=function(s){return typeof _asE==='function'?_asE(s):String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};

  /* ═══ সেটেলমেন্ট মডাল ═══ */
  var origSettle=window.chySettle;
  window.chySettle=function(undo){
    if(undo||typeof origSettle!=='function')return origSettle&&origSettle.apply(this,arguments);
    var ids=checked();if(!ids.length)return;
    var os=ids.map(ord).filter(Boolean);
    var exp=os.reduce(function(s,o){return s+net(o);},0);
    var by={};os.forEach(function(o){var k=o.courierService||'—';by[k]=(by[k]||0)+net(o);});
    openModal('💰 '+L('COD বুঝে পাওয়া','Record COD received'),
      '<div class="cpz-m" data-no-i18n><p class="cpz-lead">'+N(os.length)+L('টি পার্সেল · প্রত্যাশিত নিট ',' parcels · expected net ')+'<b>'+money(exp)+'</b></p>'
      +'<div class="cpz-by">'+Object.keys(by).map(function(k){return '<span>'+E(k)+' <b>'+money(by[k])+'</b></span>';}).join('')+'</div>'
      +'<label class="cpz-l">'+L('আসলে পেয়েছেন (৳)','Actually received (৳)')+'<input id="cpzAmt" type="number" min="0" step="any" value="'+Math.round(exp*100)/100+'" inputmode="decimal"></label>'
      +'<div id="cpzDiff" class="cpz-diff ok"></div>'
      +'<label class="cpz-l">'+L('তারিখ','Date')+'<input id="cpzDate" type="date" value="'+today()+'"></label>'
      +'<label class="cpz-l">'+L('নোট (ঐচ্ছিক)','Note (optional)')+'<input id="cpzNote" type="text" maxlength="120" placeholder="'+L('যেমন: বিকাশে এসেছে','e.g. paid via bKash')+'"></label></div>',
      '<button class="btn btn-ghost" onclick="closeModal()">'+L('বাতিল','Cancel')+'</button><button class="btn btn-primary" id="cpzOk">✅ '+L('পাওয়া হিসেবে চিহ্নিত করুন','Mark as received')+'</button>');
    var amt=$('cpzAmt'),df=$('cpzDiff');
    function upd(){
      var d=(+amt.value||0)-exp;
      df.className='cpz-diff '+(Math.abs(d)<.5?'ok':d<0?'bad':'pos');
      df.textContent=Math.abs(d)<.5?'✓ '+L('হিসাব মিলেছে','Matches expected'):(d<0?'⚠️ '+L('কম পেয়েছেন ','Short by ')+money(-d):'ℹ️ '+L('বেশি পেয়েছেন ','Extra ')+money(d));
    }
    amt.oninput=upd;upd();setTimeout(function(){try{amt.focus();amt.select();}catch(e){}},50);
    $('cpzOk').onclick=function(){
      var rec=+amt.value;if(!(rec>=0)||amt.value===''){toast(L('পাওয়া টাকার পরিমাণ দিন','Enter the received amount'),'warn');return;}
      var dt=$('cpzDate').value||today(),iso=new Date(dt+'T12:00:00').toISOString();
      os.forEach(function(o){o.courierSettled=iso;});
      save(KEYS.orders,DB.orders);
      var h=hist();h.unshift({id:'cs'+Date.now(),date:dt,n:os.length,exp:Math.round(exp*100)/100,rec:Math.round(rec*100)/100,note:$('cpzNote').value.trim(),by:Object.keys(by),ids:ids});
      saveHist(h);
      try{logActivity('💰','কুরিয়ার থেকে COD পেয়েছি',N(os.length)+' · '+money(rec)+(Math.abs(rec-exp)>=.5?' (ব্যবধান '+money(rec-exp)+')':''));}catch(e){}
      closeModal();
      var d=rec-exp;
      toast(Math.abs(d)<.5?L('✅ COD পাওয়া হিসেবে চিহ্নিত','✅ Marked as received'):L('✅ চিহ্নিত — ব্যবধান ','✅ Marked — difference ')+money(d),Math.abs(d)<.5?'success':'warn');
      if(typeof chySet==='function')chySet('view','pending');else asRender('courierhub');
    };
  };

  /* ═══ COD ট্যাব: সাজানো, ৭+ দিন, শর্টফল ব্যানার, ইতিহাস ═══ */
  function ageDays(o){var h=(o.courierHistory||[]).filter(function(x){return x.status==='Delivered';}).pop();return Math.floor((Date.now()-new Date(h?h.time:(o.time||o.date||Date.now())))/864e5);}
  function rowsOf(box){return [].slice.call(box.querySelectorAll('.chy-list .chy-row'));}
  function applyRows(box){
    var list=box.querySelector('.chy-list');if(!list)return;
    var rs=rowsOf(box),key={old:function(o){return -ageDays(o);},new:function(o){return ageDays(o);},amt:function(o){return -net(o);}}[Z.sort];
    var vis=0;
    rs.map(function(r){return {r:r,o:ord(r.querySelector('input').dataset.id)};}).sort(function(a,b){return (a.o&&b.o&&key)?key(a.o)-key(b.o):0;})
      .forEach(function(x){list.appendChild(x.r);var ok=!Z.late||(x.o&&ageDays(x.o)>=7);x.r.style.display=ok?'':'none';if(ok)vis++;});
    var all=box.querySelector('.chy-all small'),sum=0;
    rs.forEach(function(r){if(r.style.display==='none')return;var o=ord(r.querySelector('input').dataset.id);if(o)sum+=net(o);});
    if(all&&Z.late)all.textContent=money(sum);
    var none=$('cpzNone');if(none)none.hidden=vis>0;
  }
  function codExtras(box){
    var head=box.querySelector('.chy-all');
    if(head&&!$('cpzCtl')){
      var c=document.createElement('div');c.id='cpzCtl';c.className='cpz-ctl';c.setAttribute('data-no-i18n','');
      c.innerHTML='<select id="cpzSort" aria-label="'+L('সাজান','Sort')+'"><option value="old">'+L('পুরনো আগে','Oldest first')+'</option><option value="new">'+L('নতুন আগে','Newest first')+'</option><option value="amt">'+L('বেশি টাকা আগে','Highest amount first')+'</option></select>'
        +'<button type="button" id="cpzLate" class="'+(Z.late?'on':'')+'">⏰ '+L('৭+ দিন পুরনো','7+ days old')+'</button>';
      head.after(c);
      var nn=document.createElement('div');nn.id='cpzNone';nn.className='cpz-none';nn.hidden=true;nn.textContent=L('এই ফিল্টারে কিছু নেই','Nothing matches');box.querySelector('.chy-list').after(nn);
      $('cpzSort').value=Z.sort;
      $('cpzSort').onchange=function(){Z.sort=this.value;applyRows(box);};
      $('cpzLate').onclick=function(){Z.late=!Z.late;this.classList.toggle('on',Z.late);applyRows(box);};
    }
    applyRows(box);
    // শুধু দৃশ্যমান সারি বাছাই
    var oa=window.chyAll;
    if(typeof oa==='function'&&!oa.__cpz){
      var w=function(on){rowsOf($('as-courierhub')).forEach(function(r){var cb=r.querySelector('input');if(r.style.display==='none'){cb.checked=false;if(typeof chyTog==='function')chyTog(cb.dataset.id,false);return;}cb.checked=on;if(typeof chyTog==='function')chyTog(cb.dataset.id,on);});};
      w.__cpz=1;window.chyAll=w;
    }
  }
  function histPanel(box){
    var h=hist(),old=$('cpzHist');if(old)old.remove();
    if(!h.length)return;
    var short=h.reduce(function(s,x){return s+Math.min(0,x.rec-x.exp);},0);
    var onDone=box.querySelector('.chy-chips button.on');var done=onDone&&/পেয়েছি|Received/.test(onDone.textContent);
    var host=box.querySelector('.chy-list')||box.querySelector('.chy-empty')||box.querySelector('.chy-chips');if(!host)return;
    var d=document.createElement('div');d.id='cpzHist';d.className='cpz-hist';d.setAttribute('data-no-i18n','');
    var items=h.slice(0,done?10:3).map(function(x){var df=x.rec-x.exp;
      return '<div class="cpz-hi"><div><b>'+E(x.date)+'</b><small>'+N(x.n)+L('টি পার্সেল',' parcels')+(x.by&&x.by.length?' · '+E(x.by.join(', ')):'')+(x.note?' · '+E(x.note):'')+'</small></div><div class="cpz-ha"><b>'+money(x.rec)+'</b>'+(Math.abs(df)>=.5?'<em class="'+(df<0?'bad':'pos')+'">'+(df<0?'−':'+')+money(Math.abs(df))+'</em>':'<em class="ok">✓</em>')+'</div></div>';}).join('');
    d.innerHTML='<div class="cpz-hh"><b>🧾 '+L('সেটেলমেন্ট ইতিহাস','Settlement history')+'</b>'+(short<-.5?'<span class="bad">⚠️ '+L('মোট কম পেয়েছেন ','Total short ')+money(-short)+'</span>':'')+'</div>'+items+(!done&&h.length>3?'<button type="button" class="cpz-more" id="cpzMore">'+L('সব দেখুন','Show all')+'</button>':'');
    host.after(d);
    var m=$('cpzMore');if(m)m.onclick=function(){var bs=box.querySelectorAll('.chy-chips button');for(var i=0;i<bs.length;i++)if(/পেয়েছি|Received/.test(bs[i].textContent)){bs[i].click();break;}};
  }

  /* ═══ কুরিয়ার তুলনা: সারাংশ + কার্ড/টেবিল ═══ */
  function perfExtras(box){
    if(!box.querySelector('.chy-cards')||typeof _dvStats!=='function')return;
    var st=_dvStats();if(!st.length)return;
    var view=localStorage.getItem(SK)||'cards';
    var pend=function(k){return DB.orders.filter(function(o){return o.status!=='Cancelled'&&o.courierService===k&&(o.courierStatus==='Delivered'||o.status==='Delivered')&&!o.courierSettled&&codOf(o)>0;}).reduce(function(s,o){return s+net(o);},0);};
    var rows=st.map(function(s){return {k:s.k,n:s.n,rate:s.n?s.d/s.n:0,iss:s.fail+s.ret,avg:s.avg,fee:s.n?s.fee/s.n:0,pend:pend(s.k)};});
    var el=$('cpzPerf');if(el)el.remove();
    var el2=document.createElement('div');el2.id='cpzPerf';el2.className='cpz-perf';el2.setAttribute('data-no-i18n','');
    var q=rows.filter(function(r){return r.n>=2;});if(!q.length)q=rows;
    var best=q.slice().sort(function(a,b){return b.rate-a.rate;})[0];
    var fast=q.filter(function(r){return r.avg!=null;}).sort(function(a,b){return a.avg-b.avg;})[0];
    var cheap=q.slice().sort(function(a,b){return a.fee-b.fee;})[0];
    var worst=q.slice().sort(function(a,b){return b.iss-a.iss;})[0];
    var chips=[];
    if(best)chips.push('<span class="g">🏆 '+L('সেরা হার: ','Best rate: ')+'<b>'+E(best.k)+' '+N(Math.round(best.rate*100))+'%</b></span>');
    if(fast)chips.push('<span class="g">⚡ '+L('দ্রুততম: ','Fastest: ')+'<b>'+E(fast.k)+' '+N(fast.avg.toFixed(1))+L(' দিন',' d')+'</b></span>');
    if(cheap)chips.push('<span class="g">💸 '+L('সস্তা: ','Cheapest: ')+'<b>'+E(cheap.k)+' '+money(cheap.fee)+'</b></span>');
    if(worst&&worst.iss)chips.push('<span class="b">⚠️ '+L('বেশি সমস্যা: ','Most issues: ')+'<b>'+E(worst.k)+' '+N(worst.iss)+'</b></span>');
    var mx={rate:Math.max.apply(null,rows.map(function(r){return r.rate;})),avg:Math.min.apply(null,rows.filter(function(r){return r.avg!=null;}).map(function(r){return r.avg;})),fee:Math.min.apply(null,rows.map(function(r){return r.fee;})),iss:Math.min.apply(null,rows.map(function(r){return r.iss;}))};
    var tbl='<div class="cpz-tw"><table class="cpz-t"><thead><tr><th>'+L('কুরিয়ার','Courier')+'</th><th>'+L('পার্সেল','Parcels')+'</th><th>'+L('পৌঁছেছে','Delivered')+'</th><th>'+L('সমস্যা','Issues')+'</th><th>'+L('গড় দিন','Avg days')+'</th><th>'+L('গড় চার্জ','Avg fee')+'</th><th>'+L('COD বাকি','COD due')+'</th></tr></thead><tbody>'
      +rows.map(function(r){return '<tr><td><b>'+E(r.k)+'</b></td><td>'+N(r.n)+'</td><td class="'+(rows.length>1&&r.rate===mx.rate?'best':'')+'">'+N(Math.round(r.rate*100))+'%</td><td class="'+(rows.length>1&&r.iss===mx.iss?'best':'')+'">'+N(r.iss)+'</td><td class="'+(rows.length>1&&r.avg!=null&&r.avg===mx.avg?'best':'')+'">'+(r.avg==null?'—':N(r.avg.toFixed(1)))+'</td><td class="'+(rows.length>1&&r.fee===mx.fee?'best':'')+'">'+money(r.fee)+'</td><td class="'+(r.pend>0?'due':'')+'">'+money(r.pend)+'</td></tr>';}).join('')+'</tbody></table></div>';
    el2.innerHTML='<div class="cpz-chips">'+chips.join('')+'</div><div class="cpz-vt"><button type="button" data-v="cards" class="'+(view==='cards'?'on':'')+'">▦ '+L('কার্ড','Cards')+'</button><button type="button" data-v="table" class="'+(view==='table'?'on':'')+'">☰ '+L('টেবিল','Table')+'</button></div>'+tbl;
    var cards=box.querySelector('.chy-cards');
    cards.before(el2);
    function show(){var t=localStorage.getItem(SK)||'cards';cards.style.display=t==='table'?'none':'';el2.querySelector('.cpz-tw').style.display=t==='table'?'':'none';[].forEach.call(el2.querySelectorAll('.cpz-vt button'),function(b){b.classList.toggle('on',b.dataset.v===t);});}
    el2.querySelector('.cpz-vt').onclick=function(e){var b=e.target.closest('button');if(!b)return;try{localStorage.setItem(SK,b.dataset.v);}catch(x){}show();};
    show();
  }

  function enhance(box){
    if(!box)return;
    try{
      if(box.querySelector('.chy-chips')){codExtras(box);histPanel(box);}
      else perfExtras(box);
    }catch(e){console.error(e);}
  }
  var pg=(typeof _asPages!=='undefined')&&_asPages.find(function(x){return x.id==='courierhub';});
  if(pg&&!pg.__cpz){pg.__cpz=1;var r0=pg.render;pg.render=function(box){var r=r0.apply(this,arguments);enhance(box);return r;};}
  var os=window.khzSort;
  if(typeof os==='function')window.khzSort=function(){var r=os.apply(this,arguments);var b=$('as-courierhub');try{if(b)perfExtras(b);}catch(e){console.error(e);}return r;};
})();
