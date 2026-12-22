/* v291: কুরিয়ার তালিকা — কার্ড-লেআউট, লিংক যাচাই ও পরীক্ষা, ব্যবহারের পরিসংখ্যান, ↑↓ ক্রম, ব্যবহৃত কুরিয়ার সরানোর আগে নিশ্চিতকরণ, ডুপ্লিকেট নাম রোধ (prefix crz-) */
(function(){
  'use strict';
  if(typeof dvManage!=='function')return;
  var en=function(){return window.LANG==='en';};
  var L=function(b,e){return en()?e:b;};
  var N=function(n){return typeof _asBn==='function'&&!en()?_asBn(n):String(n);};
  var E=function(s){return _dvEsc(s);};

  function stats(name){
    var a=DB.orders.filter(function(o){return o.status!=='Cancelled'&&o.courierService===name;});
    var del=a.filter(function(o){return o.courierStatus==='Delivered'||o.status==='Delivered';});
    var open=a.filter(function(o){return !(o.courierStatus==='Delivered'||o.status==='Delivered');});
    var cod=open.filter(function(o){return o.courierStatus==='Shipped'||o.courierStatus==='Processing';}).reduce(function(s,o){return s+(o.courierCod!=null?o.courierCod:((o.payMethod==='COD'||!o.payMethod)?(+o.total||0):0));},0);
    var iss=open.filter(function(o){return o.courierIssue;}).length;
    return {n:a.length,del:del.length,open:open.length,cod:cod,iss:iss};
  }
  function linkState(v){
    v=(v||'').trim();
    if(!v)return {k:'none',t:L('লিংক নেই — ক্রেতা অনলাইনে ট্র্যাক করতে পারবে না','No link — customers can\'t track online')};
    if(!/^https?:\/\//i.test(v))return {k:'bad',t:L('লিংক https:// দিয়ে শুরু হতে হবে','Link must start with https://')};
    if(v.indexOf('{id}')<0)return {k:'bad',t:L('লিংকে {id} থাকতে হবে','Link must contain {id}')};
    return {k:'ok',t:L('লিংক ঠিক আছে','Link looks good')};
  }
  function refresh(row){
    var n=row.querySelector('[data-k="n"]').value.trim(),u=row.querySelector('[data-k="u"]').value;
    var s=linkState(u),b=row.querySelector('.crz-badge');
    if(b){b.className='crz-badge '+s.k;b.textContent=s.k==='ok'?'✓':s.k==='bad'?'⚠':'—';b.title=s.t;}
    var t=row.querySelector('[data-a="test"]');if(t)t.disabled=s.k!=='ok';
    var st=row.querySelector('.crz-st');
    if(st){
      var x=n?stats(n):{n:0};
      st.innerHTML=x.n?'<span>📦 '+N(x.n)+L(' পার্সেল',' parcels')+'</span><span>✅ '+N(x.del)+'</span><span>🚚 '+N(x.open)+L(' চলমান',' open')+'</span>'
        +(x.cod?'<span>💰 '+fmt(x.cod)+' COD</span>':'')+(x.iss?'<span class="bad">⚠️ '+N(x.iss)+L(' সমস্যা',' issues')+'</span>':'')
        :'<span class="mut">'+L('এখনো কোনো পার্সেল নেই','No parcels yet')+'</span>';
    }
    row.dataset.used=x_used(n);
  }
  function x_used(n){return n?String(stats(n).n):'0';}
  function enhanceRow(row){
    if(row.dataset.crz)return;row.dataset.crz='1';
    var map={n:L('নাম','Name'),u:L('ট্র্যাকিং লিংক ({id} বসবে)','Tracking link ({id} is replaced)'),p:L('হেল্পলাইন','Helpline')};
    ['n','u','p'].forEach(function(k){
      var i=row.querySelector('[data-k="'+k+'"]');if(!i)return;
      var lb=document.createElement('label');lb.className='crz-f crz-f-'+k;
      var sm=document.createElement('small');sm.textContent=map[k];sm.setAttribute('data-no-i18n','');
      i.before(lb);lb.appendChild(sm);lb.appendChild(i);
      if(k==='u'){var bd=document.createElement('span');bd.className='crz-badge none';lb.appendChild(bd);}
    });
    var del=row.querySelector('button[aria-label="Delete"]')||row.querySelector('button');
    var act=document.createElement('div');act.className='crz-act';act.setAttribute('data-no-i18n','');
    act.innerHTML='<button type="button" data-a="up" title="'+L('ওপরে','Move up')+'" aria-label="'+L('ওপরে','Move up')+'">↑</button><button type="button" data-a="down" title="'+L('নিচে','Move down')+'" aria-label="'+L('নিচে','Move down')+'">↓</button><button type="button" data-a="test" title="'+L('লিংক পরীক্ষা (নমুনা নম্বর দিয়ে)','Test link (sample number)')+'">🔗</button>';
    if(del){del.removeAttribute('onclick');del.dataset.a='del';del.classList.add('crz-del');act.appendChild(del);}
    row.appendChild(act);
    var st=document.createElement('div');st.className='crz-st';st.setAttribute('data-no-i18n','');row.appendChild(st);
    act.onclick=function(e){
      var b=e.target.closest('button');if(!b||b.disabled)return;
      var a=b.dataset.a;
      if(a==='up'&&row.previousElementSibling&&row.previousElementSibling.classList.contains('dv-mr')){row.parentNode.insertBefore(row,row.previousElementSibling);summary();}
      else if(a==='down'&&row.nextElementSibling&&row.nextElementSibling.classList.contains('dv-mr')){row.parentNode.insertBefore(row.nextElementSibling,row);summary();}
      else if(a==='test'){var u=row.querySelector('[data-k="u"]').value.trim();if(linkState(u).k==='ok')window.open(u.replace('{id}','TEST123'),'_blank','noopener');}
      else if(a==='del'){
        var nm=row.querySelector('[data-k="n"]').value.trim(),used=nm?stats(nm).n:0;
        if(used){var idx=[].indexOf.call(row.parentNode.children,row);pending=snapshot().filter(function(c,i){return i!==idx;});confirm2(L('"'+nm+'" তালিকা থেকে সরাবেন? '+N(used)+'টি অর্ডারে এই নাম আছে, পুরনো অর্ডার আগের মতোই থাকবে। (সেভ চাপলে কার্যকর হবে)','Remove "'+nm+'" from the list? '+used+' orders use this name and stay unchanged. (Applies when you press Save)'),function(){reopen();},L('হ্যাঁ, সরান','Yes, remove'));}
        else{row.remove();summary();}
      }
    };
    row.addEventListener('input',function(){refresh(row);if(true)summaryLater();});
    refresh(row);
  }
  /* confirm2 মডাল বদলে ফেলে — তাই সরানোর পর অবস্থা না হারিয়ে ফেরত আসতে বর্তমান তালিকা সংরক্ষণ করি */
  var pending=null;
  function snapshot(){
    return [].map.call(document.querySelectorAll('.modal .dv-mr'),function(r){var g=function(k){return r.querySelector('[data-k="'+k+'"]').value;};return {n:g('n'),u:g('u'),p:g('p'),c:0};});
  }
  function reopen(){/* সরানোর নিশ্চিতকরণের পর তালিকা মডালে ফিরি */
    var snap=pending;pending=null;if(!snap)return;
    window.dvManage();
    var box=document.querySelector('.modal .dv-mg');if(!box)return;
    box.innerHTML='';
    snap.forEach(function(c){window.dvAddRow();var rs=box.querySelectorAll('.dv-mr'),r=rs[rs.length-1];r.querySelector('[data-k="n"]').value=c.n;r.querySelector('[data-k="u"]').value=c.u;r.querySelector('[data-k="p"]').value=c.p;});
    [].forEach.call(box.querySelectorAll('.dv-mr'),refresh);
    summary();
  }
  var tmr=null;function summaryLater(){clearTimeout(tmr);tmr=setTimeout(summary,200);}
  function summary(){
    var m=document.querySelector('.modal');if(!m)return;
    var rows=[].slice.call(m.querySelectorAll('.dv-mr')),el=m.querySelector('#crzSum');
    if(!el){el=document.createElement('div');el.id='crzSum';el.className='crz-sum';el.setAttribute('data-no-i18n','');var mg=m.querySelector('.dv-mg');if(mg)mg.before(el);}
    var names={},dup=false,used=0,parcels=0;
    rows.forEach(function(r){var n=r.querySelector('[data-k="n"]').value.trim().toLowerCase();
      var d=n&&names[n];if(n)names[n]=1;r.classList.toggle('crz-dup',!!d);if(d)dup=true;
      var c=+r.dataset.used||0;if(c){used++;parcels+=c;}});
    el.innerHTML='<span>🚛 <b>'+N(rows.length)+'</b>'+L('টি কুরিয়ার',' couriers')+'</span><span>📦 <b>'+N(used)+'</b>'+L('টি ব্যবহৃত',' in use')+'</span><span>🧾 <b>'+N(parcels)+'</b>'+L(' পার্সেল মোট',' parcels')+'</span>'+(dup?'<span class="bad">⚠️ '+L('একই নামের দুটি কুরিয়ার আছে','Duplicate courier names')+'</span>':'');
  }
  var om=window.dvManage;
  window.dvManage=function(){
    var r=om.apply(this,arguments);
    try{
      var m=document.querySelector('.modal');if(!m||!m.querySelector('.dv-mg'))return r;
      m.classList.add('crz-modal');
      [].forEach.call(m.querySelectorAll('.dv-mr'),enhanceRow);
      summary();
    }catch(e){console.error(e);}
    return r;
  };
  var oa=window.dvAddRow;
  if(typeof oa==='function')window.dvAddRow=function(){
    var r=oa.apply(this,arguments);
    try{var rs=document.querySelectorAll('.modal .dv-mr'),last=rs[rs.length-1];if(last){enhanceRow(last);summary();var i=last.querySelector('[data-k="n"]');if(i)i.focus();}}catch(e){console.error(e);}
    return r;
  };
  var os=window.dvManageSave;
  if(typeof os==='function')window.dvManageSave=function(){
    var seen={},dup=null;
    [].forEach.call(document.querySelectorAll('.modal .dv-mr'),function(r){var n=r.querySelector('[data-k="n"]').value.trim().toLowerCase();if(!n)return;if(seen[n])dup=n;seen[n]=1;});
    if(dup){toast(L('"'+dup+'" নামে দুটি কুরিয়ার আছে — একটির নাম বদলান','Two couriers are named "'+dup+'" — rename one'),'warn');return;}
    return os.apply(this,arguments);
  };
})();
