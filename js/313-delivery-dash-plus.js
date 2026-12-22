/* v290: ডেলিভারি ড্যাশবোর্ড — লাইভ সার্চ, সাজানো, সারি বাছাই + বাল্ক "পাঠানো/পৌঁছেছে", পরিষ্কার ID/নাম লেআউট (prefix ddz-) */
(function(){
  'use strict';
  if(typeof dvDash!=='function'||typeof dvQuick!=='function')return;
  var en=function(){return window.LANG==='en';};
  var L=function(b,e){return en()?e:b;};
  var N=function(n){return typeof _asBn==='function'&&!en()?_asBn(n):String(n);};
  var sel={},q='',sortK='';

  function oid(r){var m=/openCourierModal\('([^']+)'\)/.exec(r.innerHTML);return m?m[1]:null;}
  function ord(id){return DB.orders.find(function(o){return o.id===id;});}
  function rowsOf(m){return [].slice.call(m.querySelectorAll('.dv-list .dv-row'));}

  function apply(m){
    var shown=0,tot=0;
    rowsOf(m).forEach(function(r){
      var o=ord(oid(r));tot++;
      var hay=o?[o.id,o.custName,o.custPhone,o.courierTrackingNo,o.courierService,o.address,o.custAddr].join(' ').toLowerCase():'';
      var ok=!q||hay.indexOf(q)>-1;
      r.style.display=ok?'':'none';if(ok)shown++;
    });
    var c=m.querySelector('#ddzCnt');
    if(c)c.textContent=q?L(N(shown)+'/'+N(tot)+'টি মিলেছে',N(shown)+'/'+N(tot)+' match'):'';
    var emp=m.querySelector('#ddzNone');
    if(emp)emp.hidden=!(q&&tot&&!shown);
    bulkBar(m);
  }
  function sortRows(m){
    var list=m.querySelector('.dv-list');if(!list||!sortK)return;
    var rs=rowsOf(m);
    var key={new:function(o){return -new Date(o.time);},old:function(o){return +new Date(o.time);},cod:function(o){return -((o.courierCod!=null?o.courierCod:o.total)||0);}}[sortK];
    if(!key)return;
    rs.sort(function(a,b){var x=ord(oid(a)),y=ord(oid(b));return (x&&y)?key(x)-key(y):0;}).forEach(function(r){list.appendChild(r);});
  }
  function bulkBar(m){
    var bar=m.querySelector('#ddzBulk');if(!bar)return;
    var ids=Object.keys(sel).filter(function(k){var r=rowsOf(m).filter(function(x){return oid(x)===k;})[0];return r&&r.style.display!=='none';});
    bar.hidden=!ids.length;
    var t=bar.querySelector('b');if(t)t.textContent='☑ '+N(ids.length)+L('টি বেছেছেন',' selected');
    var all=m.querySelector('#ddzAll');
    if(all){var vis=rowsOf(m).filter(function(r){return r.style.display!=='none';});
      all.checked=vis.length>0&&vis.every(function(r){return sel[oid(r)];});
      all.indeterminate=!all.checked&&vis.some(function(r){return sel[oid(r)];});}
  }
  function bulk(act){
    var m=document.querySelector('.modal');if(!m)return;
    var ids=Object.keys(sel).filter(function(k){var o=ord(k);return o&&(act==='ship'?(o.courierStatus!=='Shipped'&&o.courierStatus!=='Delivered'):o.courierStatus!=='Delivered');});
    if(!ids.length){toast(L('বাছা অর্ডারে এই কাজ প্রযোজ্য নয়','Not applicable to the selected orders'),'info');return;}
    var msg=act==='ship'?L(N(ids.length)+'টি অর্ডার "পাঠানো হয়েছে" করবেন?','Mark '+ids.length+' order(s) as shipped?'):L(N(ids.length)+'টি অর্ডার "পৌঁছেছে" করবেন?','Mark '+ids.length+' order(s) as delivered?');
    confirm2(msg,function(){
      var real=window.dvDash;window.dvDash=function(){};
      try{ids.forEach(function(id){try{dvQuick(id,act);}catch(e){console.error(e);}});}
      finally{window.dvDash=real;}
      sel={};
      toast('✅ '+N(ids.length)+L('টি আপডেট হয়েছে',' updated'),'success');
      window.dvDash();
    },L('হ্যাঁ, করুন','Yes, do it'));
  }
  function build(m){
    var list=m.querySelector('.dv-list');if(!list||m.querySelector('#ddzTools'))return;
    var t=document.createElement('div');t.id='ddzTools';t.className='ddz-tools';
    t.innerHTML='<input type="search" id="ddzQ" placeholder="🔎 '+L('অর্ডার, নাম, ফোন, ট্র্যাকিং…','Order, name, phone, tracking…')+'" aria-label="'+L('খুঁজুন','Search')+'" value="">'
      +'<select id="ddzS" aria-label="'+L('সাজান','Sort')+'"><option value="">'+L('দেরি আগে','Late first')+'</option><option value="old">'+L('পুরনো আগে','Oldest first')+'</option><option value="new">'+L('নতুন আগে','Newest first')+'</option><option value="cod">'+L('বেশি COD আগে','Highest COD first')+'</option></select>'
      +'<label class="ddz-all"><input type="checkbox" id="ddzAll"> '+L('সব বাছুন','All')+'</label><span id="ddzCnt" class="ddz-cnt"></span>';
    list.before(t);
    var nb=document.createElement('div');nb.id='ddzNone';nb.className='ddz-none';nb.hidden=true;nb.textContent=L('কোনো মিল পাওয়া যায়নি','No matches');list.after(nb);
    var bar=document.createElement('div');bar.id='ddzBulk';bar.className='ddz-bulk';bar.hidden=true;
    bar.innerHTML='<b></b><button type="button" data-a="ship">🚚 '+L('পাঠানো হয়েছে','Shipped')+'</button><button type="button" data-a="deliver">✅ '+L('পৌঁছেছে','Delivered')+'</button><button type="button" data-a="x">✕</button>';
    nb.after(bar);
    var qi=t.querySelector('#ddzQ'),ss=t.querySelector('#ddzS');
    qi.value=q;ss.value=sortK;
    qi.oninput=function(){q=qi.value.trim().toLowerCase();apply(m);};
    ss.onchange=function(){sortK=ss.value;sortRows(m);};
    t.querySelector('#ddzAll').onchange=function(){
      var on=this.checked;rowsOf(m).forEach(function(r){if(r.style.display==='none')return;var id=oid(r);if(on)sel[id]=1;else delete sel[id];var cb=r.querySelector('.ddz-cb');if(cb)cb.checked=on;});
      bulkBar(m);
    };
    bar.onclick=function(e){var b=e.target.closest('button');if(!b)return;
      if(b.dataset.a==='x'){sel={};m.querySelectorAll('.ddz-cb').forEach(function(c){c.checked=false;});bulkBar(m);}else bulk(b.dataset.a);};
  }
  function decorate(m){
    rowsOf(m).forEach(function(r){
      if(r.dataset.ddz)return;r.dataset.ddz='1';
      var id=oid(r);if(!id)return;
      var cb=document.createElement('input');cb.type='checkbox';cb.className='ddz-cb';cb.checked=!!sel[id];cb.setAttribute('aria-label',id);
      cb.onchange=function(){if(cb.checked)sel[id]=1;else delete sel[id];bulkBar(m);};
      r.insertBefore(cb,r.firstChild);
      // ID ও নাম আলাদা লাইনে
      var b=r.querySelector('.dv-m>b');
      if(b&&!b.querySelector('.ddz-id')){
        var o=ord(id);
        if(o){b.innerHTML='<span class="ddz-id">'+_dvEsc(o.id)+'</span><span class="ddz-nm">'+_dvEsc(o.custName||'')+'</span>';}
      }
    });
    // বাছা-হওয়া কিন্তু আর নেই এমন আইডি ঝেড়ে ফেলা
    var present={};rowsOf(m).forEach(function(r){present[oid(r)]=1;});
    Object.keys(sel).forEach(function(k){if(!present[k])delete sel[k];});
  }
  function note(m){
    if(m.querySelector('#ddzLim'))return;
    var list=m.querySelector('.dv-list');if(!list)return;
    var n=dvRows().length;
    if(n>50){var d=document.createElement('div');d.id='ddzLim';d.className='ddz-lim';d.textContent=L('সর্বশেষ ৫০টি দেখাচ্ছে (মোট '+N(n)+'টি) — ফিল্টার ব্যবহার করুন','Showing 50 of '+n+' — use the filters');list.after(d);}
  }
  var od=window.dvDash;
  window.dvDash=function(){
    var r=od.apply(this,arguments);
    try{var m=document.querySelector('.modal');
      if(m&&m.querySelector('.dv-list')){build(m);decorate(m);note(m);sortRows(m);apply(m);}
    }catch(e){console.error(e);}
    return r;
  };
})();
