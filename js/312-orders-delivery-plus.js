/* v289: অনলাইন অর্ডার / ডেলিভারি বয় / কুরিয়ার কেন্দ্র — বাংলা স্ট্যাটাস লেবেল, তারিখ লেবেল, ফল-সারাংশ; বয় পেজে স্ট্যাটাস ও "ডেলিভারি হয়েছে"; কুরিয়ার খালি-অবস্থার দিকনির্দেশ (prefix odz-) */
(function(){
  'use strict';
  var en=function(){return window.LANG==='en';};
  var L=function(b,e){return en()?e:b;};
  var N=function(n){return typeof _asBn==='function'&&!en()?_asBn(n):String(n);};
  var $=function(id){return document.getElementById(id);};
  var BN={Pending:'অপেক্ষমাণ',Confirmed:'নিশ্চিত',Delivered:'ডেলিভারি হয়েছে',Cancelled:'বাতিল'};

  /* ═══ অনলাইন অর্ডার ═══ */
  function relabel(){
    if(en())return;
    var pg=$('page-orders');if(!pg)return;
    pg.querySelectorAll('.om-card[onclick^="omStatus"]').forEach(function(c){
      var m=/omStatus\('(\w+)'/.exec(c.getAttribute('onclick')||'');var s=c.querySelector('small');
      if(m&&s&&BN[m[1]])s.textContent=BN[m[1]];
    });
    pg.querySelectorAll('#ordStatus option, #ordersBody select option, #ordBulkStatus option').forEach(function(o){
      var v=o.value||o.textContent.trim();
      if(BN[v]&&o.textContent.trim()===v){o.setAttribute('value',v);o.textContent=BN[v];}
    });
  }
  function labels(){
    ['ordFrom','ordTo'].forEach(function(id,i){
      var inp=$(id);if(!inp||inp.dataset.odz)return;inp.dataset.odz='1';
      var s=document.createElement('small');s.className='odz-dl';s.setAttribute('data-no-i18n','');
      s.textContent=i?L('পর্যন্ত','to'):L('থেকে','from');inp.before(s);
    });
  }
  function summary(){
    var tb=$('ordersBody');if(!tb)return;
    var wrap=tb.closest('.table-wrap')||tb.closest('table');if(!wrap)return;
    var rows=[].slice.call(tb.querySelectorAll('tr')).filter(function(r){return r.querySelector('input[type=checkbox]');});
    var s=$('odzSum');
    if(!s){s=document.createElement('div');s.id='odzSum';s.className='odz-sum';s.setAttribute('data-no-i18n','');wrap.before(s);}
    var q=($('ordSearch')||{value:''}).value.toLowerCase(),st=($('ordStatus')||{value:''}).value,f=($('ordFrom')||{value:''}).value,t=($('ordTo')||{value:''}).value;
    var list=DB.orders.filter(function(o){
      return (!q||String(o.id).toLowerCase().indexOf(q)>-1||String(o.custName||'').toLowerCase().indexOf(q)>-1||String(o.custPhone||'').indexOf(q)>-1)&&(!st||o.status===st)&&(!f||localDate(o.time)>=f)&&(!t||localDate(o.time)<=t);
    });
    var tot=list.filter(function(o){return o.status!=='Cancelled';}).reduce(function(a,o){return a+(+o.total||0);},0);
    s.innerHTML='<span>📋 '+L('দেখাচ্ছে ','Showing ')+'<b>'+N(list.length)+'</b>'+L('টি অর্ডার',' orders')+'</span><span>💰 '+L('বাতিল বাদে মোট ','Total excl. cancelled ')+'<b>'+fmt(tot)+'</b></span>'
      +((q||st||f||t)?'<button type="button" id="odzClr">✕ '+L('ফিল্টার মুছুন','Clear filters')+'</button>':'');
    var b=$('odzClr');if(b)b.onclick=function(){['ordSearch','ordStatus','ordFrom','ordTo'].forEach(function(i){var e=$(i);if(e)e.value='';});if(typeof omSort==='function'){}renderOrders();};
  }
  function afterOrders(){try{relabel();labels();summary();}catch(e){console.error(e);}}
  var ro=window.renderOrders;
  if(typeof ro==='function')window.renderOrders=function(){var r=ro.apply(this,arguments);afterOrders();return r;};

  /* ═══ ডেলিভারি বয়: অ্যাসাইন ট্যাবে স্ট্যাটাস পিল ও "ডেলিভারি হয়েছে" ═══ */
  window.odzDone=function(id){
    var o=DB.orders.find(function(x){return x.id===id;});if(!o)return;
    confirm2(L('অর্ডার '+id+' ডেলিভারি হয়েছে বলে চিহ্নিত করবেন?','Mark order '+id+' as delivered?'),function(){
      try{updateOrderStatus(id,'Delivered');}catch(e){console.error(e);toast(L('স্ট্যাটাস বদলানো যায়নি','Could not update status'),'error');return;}
      toast(L('✅ ডেলিভারি হয়েছে','✅ Marked delivered'),'success');
      if(typeof asRender==='function')asRender('riders');
    },L('হ্যাঁ, হয়েছে','Yes, delivered'));
  };
  function riders(){
    var root=$('as-riders');if(!root)return;
    root.querySelectorAll('table.as-tbl tbody tr').forEach(function(tr){
      if(tr.querySelector('.odz-pill'))return;
      var b=tr.querySelector('td b');if(!b)return;
      var o=DB.orders.find(function(x){return x.id===b.textContent.trim();});if(!o)return;
      var c=b.parentNode,cls=o.status==='Confirmed'?'ok':'wait';
      c.insertAdjacentHTML('beforeend','<br><em class="odz-pill '+cls+'" data-no-i18n>'+(en()?o.status:(BN[o.status]||o.status))+'</em>');
      if(o.riderId){
        var last=tr.lastElementChild;
        if(last&&!last.querySelector('.odz-dn'))last.insertAdjacentHTML('beforeend','<button type="button" class="odz-dn" data-no-i18n onclick="odzDone(\''+String(o.id).replace(/'/g,"\\'")+'\')">✅ '+L('ডেলিভারি হয়েছে','Delivered')+'</button>');
      }
    });
  }
  /* ═══ কুরিয়ার কেন্দ্র: খালি অবস্থা ═══ */
  function hub(){
    var root=$('as-courierhub');if(!root||root.querySelector('.odz-empty'))return;
    var el=[].slice.call(root.querySelectorAll('div,p')).filter(function(d){return d.children.length===0&&/কোনো COD বাকি নেই|No COD/i.test(d.textContent);})[0];
    if(!el)return;
    var box=document.createElement('div');box.className='odz-empty';box.setAttribute('data-no-i18n','');
    box.innerHTML='<p>'+L('কুরিয়ারে অর্ডার পাঠালে ও ডেলিভারি হলে COD এখানে জমা হবে।','Once parcels go out with a courier and are delivered, their COD shows up here.')+'</p>'
      +'<div><button type="button" data-g="orders">📋 '+L('অনলাইন অর্ডার','Online orders')+'</button><button type="button" data-g="riders">🚴 '+L('ডেলিভারি বয়','Delivery boys')+'</button></div>';
    box.onclick=function(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.g==='orders'){try{showPage('orders');}catch(x){}}else{try{admGo('riders');}catch(x){}}};
    el.after(box);
  }
  function wrapPage(id,fn){
    var pg=(typeof _asPages!=='undefined'?_asPages:[]).find(function(x){return x.id===id;});
    if(!pg||typeof pg.render!=='function')return;
    var o=pg.render;pg.render=function(){var r=o.apply(this,arguments);try{fn();}catch(e){console.error(e);}return r;};
  }
  wrapPage('riders',riders);wrapPage('courierhub',hub);
})();
