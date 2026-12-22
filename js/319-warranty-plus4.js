/* v296: warranty — duplicate claims-tab fix, claims search/sort/age/resolution, per-product terms, customer summary strip */
(function(){
  'use strict';
  var pg=(typeof _asPages!=='undefined')&&_asPages.find(function(x){return x.id==='warranty';});
  if(!pg||typeof pg.render!=='function'||typeof _wr==='undefined')return;
  var EN=function(){return window.LANG==='en';},Lb=function(b,e){return EN()?e:b;};
  var E=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  var bn=function(n){return EN()?String(n):(typeof _asBn==='function'?_asBn(n):String(n));};
  var CK='ss_wr_claims',TK='ss_wrz_terms',qs={q:'',sort:'old'};
  var claims=function(){return _asLS(CK,[])||[];};
  var terms=function(){return _asLS(TK,{})||{};};
  var dig=function(p){return String(p||'').replace(/\D/g,'').slice(-10);};
  var days=function(a,b){return Math.floor((new Date(b)-new Date(a))/864e5);};
  var RES={fix:Lb('মেরামত','Repaired'),swap:Lb('রিপ্লেস','Replaced'),refund:Lb('রিফান্ড','Refunded'),other:Lb('অন্য','Other')};

  /* ---- actions ---- */
  window.wrzRes=function(id,v){var a=claims(),c=a.find(function(x){return x.id===id;});if(!c)return;c.res=v;_asSv(CK,a);toast(Lb('সেভ হয়েছে ✅','Saved ✅'),'success');};
  window.wrzTerm=function(pid,v){var t=terms();v=String(v||'').trim().slice(0,120);if(v)t[pid]=v;else delete t[pid];_asSv(TK,t);toast(Lb('শর্ত সেভ হয়েছে','Terms saved'),'success');};
  window.wrzFilter=function(v){qs.q=v;apply(document.getElementById('as-warranty')||document);};
  window.wrzSort=function(v){qs.sort=v;asRender('warranty');};
  function apply(root){
    var q=(qs.q||'').trim().toLowerCase(),n=0;
    root.querySelectorAll('.wr5-cl').forEach(function(c){var ok=!q||c.textContent.toLowerCase().indexOf(q)>=0;c.style.display=ok?'':'none';if(ok)n++;});
    var e=root.querySelector('.wrz-none');if(e)e.style.display=(q&&!n)?'':'none';
  }

  /* ---- fixes & enhancements ---- */
  function dedupeTabs(box){
    var bar=box.querySelector('.sr-tabs');if(!bar)return;
    var b=[].slice.call(bar.querySelectorAll('button')).filter(function(x){return (x.getAttribute('onclick')||'').indexOf("wrTab('claims')")>=0;});
    b.slice(1).forEach(function(x){x.remove();});
    if(b[0])b[0].textContent=Lb('ক্লেইম','Claims')+' ('+bn(claims().length)+')';
  }
  function claimsTab(box){
    var cards=[].slice.call(box.querySelectorAll('.wr5-cl'));if(!cards.length)return;
    var A=claims(),by={};A.forEach(function(c){by[c.id]=c;});
    var host=cards[0].parentNode;
    if(!box.querySelector('.wrz-bar')){
      var bar=document.createElement('div');bar.className='wrz-bar';
      bar.innerHTML='<input type="search" id="wrzQ" placeholder="🔍 '+Lb('ক্রেতা, ফোন, পণ্য বা সমস্যা খুঁজুন…','Search customer, phone, product or issue…')+'" value="'+E(qs.q)+'" oninput="wrzFilter(this.value)" aria-label="search">'+
        '<select onchange="wrzSort(this.value)" aria-label="sort"><option value="old"'+(qs.sort==='old'?' selected':'')+'>'+Lb('পুরোনো খোলা আগে','Oldest open first')+'</option><option value="new"'+(qs.sort==='new'?' selected':'')+'>'+Lb('নতুন আগে','Newest first')+'</option></select>';
      cards[0].parentNode.insertBefore(bar,cards[0]);
      var none=document.createElement('div');none.className='wrz-none';none.style.display='none';none.textContent=Lb('এই খোঁজে কোনো ক্লেইম মেলেনি','No claims match your search');cards[0].parentNode.insertBefore(none,cards[0]);
    }
    var info=cards.map(function(el){var id=((el.querySelector('.po-d')||{}).textContent||'').split('·')[0].trim();return {el:el,c:by[id]};});
    info.forEach(function(x){
      var c=x.c,el=x.el;if(!c||el.dataset.wrz)return;el.dataset.wrz='1';
      var open=c.status==='open'||c.status==='prog',age=open?days(c.date,new Date()):(c.closed?days(c.date,c.closed):null),chips='';
      if(age!=null)chips+='<span class="wrz-ch'+(open&&age>=7?' hot':'')+'" data-no-i18n>'+(open?'⏳ '+bn(age)+Lb(' দিন ধরে খোলা',' d open'):'✅ '+bn(age)+Lb(' দিনে সমাধান',' d to resolve'))+'</span>';
      if(c.exp){var left=days(c.date,c.exp);chips+='<span class="wrz-ch '+(left>=0?'ok':'bad')+'" data-no-i18n>'+(left>=0?'🛡️ '+Lb('ক্লেইমের সময় ওয়ারেন্টি ছিল','In warranty when claimed'):'⚠️ '+Lb('ক্লেইমের সময় ওয়ারেন্টি শেষ ছিল','Expired when claimed'))+'</span>';}
      if(c.res&&RES[c.res])chips+='<span class="wrz-ch ok" data-no-i18n>🔧 '+RES[c.res]+'</span>';
      var s=el.querySelector('.po-s');if(s&&chips)s.insertAdjacentHTML('afterend','<div class="wrz-chs">'+chips+'</div>');
      var f=el.querySelector('.po-f'),act=el.querySelector('.as-act');
      if(f&&c.status==='done'){var sel=document.createElement('select');sel.className='wrz-res';sel.setAttribute('aria-label',Lb('সমাধানের ধরন','Resolution'));
        sel.innerHTML='<option value="">'+Lb('— সমাধানের ধরন —','— Resolution —')+'</option>'+Object.keys(RES).map(function(k){return '<option value="'+k+'"'+(c.res===k?' selected':'')+'>'+RES[k]+'</option>';}).join('');
        sel.onchange=function(){wrzRes(c.id,this.value);};f.insertBefore(sel,act||null);}
      if(act&&c.phone&&!act.querySelector('.wrz-tel'))act.insertAdjacentHTML('afterbegin','<a class="btn btn-ghost btn-sm wrz-tel" href="tel:'+E(String(c.phone).replace(/[^\d+]/g,''))+'" aria-label="Call">📞</a>');
    });
    info.sort(function(a,b){var da=a.c?new Date(a.c.date):0,db=b.c?new Date(b.c.date):0;
      if(qs.sort==='new')return db-da;
      var oa=a.c&&(a.c.status==='open'||a.c.status==='prog')?0:1,ob=b.c&&(b.c.status==='open'||b.c.status==='prog')?0:1;return oa-ob||da-db;});
    info.forEach(function(x){host.appendChild(x.el);});
    apply(box);
  }
  function setTab(box){
    var T=terms();
    box.querySelectorAll('tbody tr').forEach(function(tr){
      var inp=tr.querySelector('input[type=number][onchange*="wrSet"]'),first=tr.querySelector('td');if(!inp||!first||tr.querySelector('.wrz-tm'))return;
      var m=/wrSet\('([^']+)'/.exec(inp.getAttribute('onchange')||'');if(!m)return;
      var pid=m[1].replace(/&#39;/g,"'");
      first.insertAdjacentHTML('beforeend','<input class="wrz-tm" type="text" maxlength="120" placeholder="'+Lb('শর্ত (যেমন: পানিতে নষ্ট হলে প্রযোজ্য নয়)','Terms (e.g. not valid for water damage)')+'" aria-label="'+Lb('ওয়ারেন্টির শর্ত','Warranty terms')+'">');
      var t=first.querySelector('.wrz-tm');t.value=T[pid]||'';t.onchange=function(){wrzTerm(pid,this.value);};
    });
  }
  function lookTab(box){
    var q=(_wr.q||'').trim().toLowerCase();if(!q||typeof _wrSold!=='function')return;
    var R=_wrSold().filter(function(r){return (r.sid+r.cust+r.phone+r.name).toLowerCase().indexOf(q)>=0;});
    if(!R.length)return;var ph=dig(R[0].phone);if(!ph||ph.length<6||R.some(function(r){return dig(r.phone)!==ph;}))return;
    var act=R.filter(function(r){return r.left>0;}).length,exp=R.length-act,oc=claims().filter(function(c){return dig(c.phone)===ph&&(c.status==='open'||c.status==='prog');}).length;
    var host=document.getElementById('wrQ');host=host&&host.closest('.toolbar');if(!host||box.querySelector('.wrz-cust'))return;
    var tel=String(R[0].phone).replace(/[^\d+]/g,''),wa=typeof waNumber==='function'?waNumber(R[0].phone):'';
    host.insertAdjacentHTML('afterend','<div class="wrz-cust"><div><b data-no-i18n>👤 '+E(R[0].cust||Lb('ক্রেতা','Customer'))+'</b><small data-no-i18n>'+E(R[0].phone)+'</small></div>'+
      '<div class="wrz-cs" data-no-i18n><span>🛡️ '+bn(R.length)+Lb(' পণ্য',' items')+'</span><span class="ok">✅ '+bn(act)+Lb(' চালু',' active')+'</span><span'+(exp?' class="bad"':'')+'>⌛ '+bn(exp)+Lb(' শেষ',' expired')+'</span>'+(oc?'<span class="bad">🧾 '+bn(oc)+Lb(' খোলা ক্লেইম',' open claim(s)')+'</span>':'')+'</div>'+
      '<div class="wrz-ca"><a class="btn btn-ghost btn-sm" href="tel:'+E(tel)+'">📞</a>'+(wa?'<a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="https://wa.me/'+wa+'">💬</a>':'')+'</div></div>');
  }

  var oc=window.wr5Claim;
  if(typeof oc==='function')window.wr5Claim=function(){
    var r=oc.apply(this,arguments);
    try{
      var m=document.getElementById('modalBox'),p=m&&m.querySelector('p');if(!p)return r;
      var name=(p.querySelector('b')||{}).textContent||'',pr=DB.products.find(function(x){return x.name===name;}),t=pr&&terms()[pr.id];
      if(t)p.insertAdjacentHTML('afterend','<div class="wrz-terms">📋 <b>'+Lb('ওয়ারেন্টির শর্ত','Warranty terms')+':</b> <span data-no-i18n>'+E(t)+'</span></div>');
    }catch(e){console.error(e);}
    return r;
  };

  var o=pg.render;
  pg.render=function(box){
    var r=o.apply(this,arguments);
    try{dedupeTabs(box);if(_wr.tab==='claims')claimsTab(box);else if(_wr.tab==='set')setTab(box);else lookTab(box);}catch(e){console.error(e);}
    return r;
  };
})();
