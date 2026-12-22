/* v297: supplier payment calendar — search/filter, multi-select bulk pay/postpone/copy, .ics export, daily due reminder */
(function(){
  'use strict';
  var pg=(typeof _asPages!=='undefined')&&_asPages.find(function(x){return x.id==='suppcal';});
  if(!pg||typeof pg.render!=='function'||typeof _scData!=='function')return;
  var EN=function(){return window.LANG==='en';},Lb=function(b,e){return EN()?e:b;};
  var E=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  var bn=function(n){return EN()?String(n):(typeof _asBn==='function'?_asBn(n):String(n));};
  var money=function(v){return fmt(v).replace(/\.00$/,'');};
  var S={q:'',sup:'',sel:{}};

  function idOf(tr){var i=tr.querySelector('input[onchange*="scDue"]'),m=i&&/scDue\('([^']+)'/.exec(i.getAttribute('onchange')||'');return m?m[1].replace(/&#39;/g,"'"):null;}
  function sel(){return _scData().filter(function(x){return S.sel[x.g.id];});}

  /* ---- actions ---- */
  window.spzFilter=function(){
    var q=(S.q||'').toLowerCase(),box=document.getElementById('as-suppcal')||document,n=0;
    box.querySelectorAll('tr[data-spz]').forEach(function(tr){
      var ok=(!q||tr.textContent.toLowerCase().indexOf(q)>=0)&&(!S.sup||tr.dataset.sup===S.sup);
      tr.style.display=ok?'':'none';if(ok)n++;
    });
    var e=box.querySelector('.spz-none');if(e)e.style.display=n?'none':'';
    var all=box.querySelector('#spzAll');if(all)all.checked=false;
  };
  window.spzTog=function(id,on){if(on)S.sel[id]=1;else delete S.sel[id];bar();};
  window.spzAll=function(on){
    var box=document.getElementById('as-suppcal')||document;
    box.querySelectorAll('tr[data-spz]').forEach(function(tr){if(tr.style.display==='none')return;var c=tr.querySelector('.spz-ck');if(c){c.checked=on;spzTog(tr.dataset.spz,on);}});
  };
  function bar(){
    var box=document.getElementById('as-suppcal');if(!box)return;var b=document.getElementById('spzBar'),L=sel();
    if(!L.length){if(b)b.remove();return;}
    if(!b){b=document.createElement('div');b.id='spzBar';b.className='spz-bar';box.appendChild(b);}
    var tot=L.reduce(function(a,x){return a+x.amt;},0);
    b.innerHTML='<b data-no-i18n>'+bn(L.length)+Lb(' টি · ',' bills · ')+money(tot)+'</b>'+
      '<button class="btn btn-success btn-sm" onclick="spzPay()">💰 '+Lb('সব পরিশোধ','Pay all')+'</button>'+
      '<button class="btn btn-ghost btn-sm" onclick="spzPush(7)">⏭ +'+bn(7)+Lb(' দিন',' d')+'</button>'+
      '<button class="btn btn-ghost btn-sm" onclick="spzCopy()">📋 '+Lb('কপি','Copy')+'</button>'+
      '<button class="btn btn-ghost btn-sm" onclick="spzClr()" aria-label="clear">✕</button>';
  }
  window.spzClr=function(){S.sel={};asRender('suppcal');};
  window.spzPay=function(){
    var L=sel();if(!L.length)return;var tot=L.reduce(function(a,x){return a+x.amt;},0);
    confirm2(Lb(bn(L.length)+'টি বিলের পুরো বাকি ('+money(tot)+') পরিশোধ করা হয়েছে হিসেবে রেকর্ড করবেন?',L.length+' bill(s): record the full due ('+money(tot)+') as paid?'),function(){
      L.forEach(function(x){var g=x.g,a=x.amt;if(a<=0)return;g.paid=(g.paid||0)+a;recordSupplierPayment(g.id,g.supplier,a,Lb('একসাথে পরিশোধ','Bulk payment'));});
      save(KEYS.settings,DB.settings);
      try{logActivity('💰',Lb('সাপ্লায়ার একসাথে পরিশোধ','Supplier bulk payment'),L.length+' · '+money(tot));}catch(e){}
      S.sel={};toast('✅ '+money(tot)+Lb(' পরিশোধ রেকর্ড হয়েছে',' recorded'),'success');asRender('suppcal');
    },Lb('পরিশোধ রেকর্ড করুন','Record payment'));
  };
  window.spzPush=function(n){
    var L=sel(),m=_asLS('ss_grn_due',{});L.forEach(function(x){m[x.g.id]=_scAdd(x.due,n);});
    _asSv('ss_grn_due',m);toast(Lb(bn(L.length)+'টি বিলের তারিখ '+bn(n)+' দিন পিছানো হয়েছে ✅','Moved '+L.length+' bill(s) by '+n+' days ✅'),'success');S.sel={};asRender('suppcal');
  };
  window.spzCopy=function(){
    var L=sel(),tot=L.reduce(function(a,x){return a+x.amt;},0);
    var t=Lb('সাপ্লায়ার পেমেন্ট তালিকা','Supplier payments')+'\n'+L.map(function(x){return '• '+x.g.supplier+' ('+x.g.id+') — '+money(x.amt)+' — '+x.due;}).join('\n')+'\n'+Lb('মোট','Total')+': '+money(tot);
    var ok=function(){toast(Lb('কপি হয়েছে 📋','Copied 📋'),'success');};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,function(){toast(Lb('কপি করা যায়নি','Copy failed'),'warn');});
    else toast(Lb('কপি করা যায়নি','Copy failed'),'warn');
  };
  window.spzIcs=function(){
    var A=_scData();if(!A.length){toast(Lb('কোনো দেনা নেই','No dues'),'warn');return;}
    var esc=function(s){return String(s).replace(/[\\;,]/g,function(c){return '\\'+c;}).replace(/\n/g,'\\n');};
    var stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
    var ev=A.map(function(x){
      var d=x.due.replace(/-/g,''),n=new Date(x.due+'T00:00:00');n.setDate(n.getDate()+1);var d2=localDate(n).replace(/-/g,'');
      return ['BEGIN:VEVENT','UID:'+x.g.id.replace(/\W/g,'')+'-'+d+'@supershop','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+d,'DTEND;VALUE=DATE:'+d2,
        'SUMMARY:'+esc(Lb('সাপ্লায়ার পেমেন্ট: ','Supplier payment: ')+x.g.supplier+' '+money(x.amt)),'DESCRIPTION:'+esc(x.g.id+(x.g.invoice?' / '+x.g.invoice:'')),
        'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+esc(x.g.supplier),'TRIGGER:-P1D','END:VALARM','END:VEVENT'].join('\r\n');}).join('\r\n');
    var txt='BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//SuperShop//SupplierDues//EN\r\nCALSCALE:GREGORIAN\r\n'+ev+'\r\nEND:VCALENDAR\r\n';
    _saveBlob(new Blob([txt],{type:'text/calendar;charset=utf-8'}),'supplier-dues-'+today()+'.ics');
    toast(Lb('📅 ক্যালেন্ডার ফাইল ডাউনলোড হয়েছে','📅 Calendar file downloaded'),'success');
  };

  /* ---- reminder (once a day) ---- */
  function remind(){
    try{
      if(typeof isAdmin!=='undefined'&&!isAdmin)return;
      var k='ss_spz_rem',t=today();if(localStorage.getItem(k)===t)return;
      var A=_scData().filter(function(x){return x.days<=1;});if(!A.length)return;
      var late=A.filter(function(x){return x.days<0;}).length,tot=A.reduce(function(a,x){return a+x.amt;},0);
      addNotif('📆 '+Lb('সাপ্লায়ার পেমেন্ট','Supplier payments'),Lb(bn(A.length)+'টি বিল আজ/কাল দেওয়ার বা দেরি ('+bn(late)+'টি দেরি) — মোট '+money(tot),A.length+' bill(s) due soon or late ('+late+' late) — '+money(tot)),'warn','suppcal');
      localStorage.setItem(k,t);
    }catch(e){}
  }
  setTimeout(remind,6000);

  /* ---- render ---- */
  function enhance(box){
    var rows=[].slice.call(box.querySelectorAll('tbody tr')).filter(function(tr){return tr.querySelector('input[onchange*="scDue"]');});
    if(!rows.length){var o=box.querySelector('.spz-top');if(o)o.remove();return;}
    var A=_scData(),by={};A.forEach(function(x){by[x.g.id]=x;});
    rows.forEach(function(tr){
      var id=idOf(tr),x=by[id];if(!id||!x||tr.dataset.spz)return;tr.dataset.spz=id;tr.dataset.sup=x.g.supplier;
      var td=tr.querySelector('td');
      td.insertAdjacentHTML('afterbegin','<label class="spz-l"><input type="checkbox" class="spz-ck" '+(S.sel[id]?'checked':'')+' onchange="spzTog(\''+E(id)+'\',this.checked)" aria-label="select"></label>');
    });
    var wrap=rows[0].closest('.table-wrap');if(!wrap||box.querySelector('.spz-top'))return;
    var sups=[];A.forEach(function(x){if(sups.indexOf(x.g.supplier)<0)sups.push(x.g.supplier);});
    var top=document.createElement('div');top.className='spz-top';
    top.innerHTML='<input type="search" id="spzQ" placeholder="🔍 '+Lb('সাপ্লায়ার, GRN বা চালান খুঁজুন…','Search supplier, GRN or invoice…')+'" value="'+E(S.q)+'" oninput="S_q(this.value)" aria-label="search">'+
      (sups.length>1?'<select onchange="S_sup(this.value)" aria-label="supplier"><option value="">'+Lb('সব সাপ্লায়ার','All suppliers')+'</option>'+sups.map(function(s){return '<option value="'+E(s)+'"'+(S.sup===s?' selected':'')+'>'+E(s)+'</option>';}).join('')+'</select>':'')+
      '<label class="spz-all"><input type="checkbox" id="spzAll" onchange="spzAll(this.checked)"> '+Lb('সব বাছুন','Select all')+'</label>'+
      '<button class="btn btn-ghost btn-sm" onclick="spzIcs()">📅 '+Lb('ফোনের ক্যালেন্ডারে (.ics)','Add to calendar (.ics)')+'</button>';
    wrap.parentNode.insertBefore(top,wrap);
    var none=document.createElement('div');none.className='spz-none';none.style.display='none';none.textContent=Lb('এই খোঁজে কোনো বিল মেলেনি','No bills match');wrap.parentNode.insertBefore(none,wrap.nextSibling);
    spzFilter();
  }
  window.S_q=function(v){S.q=v;spzFilter();};
  window.S_sup=function(v){S.sup=v;spzFilter();};

  var o=pg.render;
  pg.render=function(box){
    var r=o.apply(this,arguments);
    try{var old=document.getElementById('spzBar');if(old)old.remove();enhance(box);bar();remind();}catch(e){console.error(e);}
    return r;
  };
})();
