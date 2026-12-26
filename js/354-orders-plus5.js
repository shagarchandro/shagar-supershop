// v336 — admin online orders: collect-payment button, internal notes, cancel reason, customer message templates, late-order alert.
(function(){
  'use strict';
  var $=function(i){return document.getElementById(i);};
  var L=function(b,e){return window.LANG==='en'?e:b;};
  var esc=function(s){return typeof _esc==='function'?_esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  var REASONS=[['কাস্টমার বাতিল করেছে','Customer cancelled'],['যোগাযোগ করা যায়নি','Could not reach customer'],['স্টক শেষ','Out of stock'],['ঠিকানা ভুল/অসম্পূর্ণ','Wrong/incomplete address'],['ডুপ্লিকেট অর্ডার','Duplicate order'],['অন্যান্য','Other']];
  function get(id){return DB.orders.find(function(x){return x.id===id;});}
  function persist(){save(KEYS.orders,DB.orders);try{var s=DB.sales;}catch(e){}}
  function isPaid(o){return o.paid===true||String(o.payStatus||'').toLowerCase()==='paid';}
  function who(){try{return (typeof _opWho==='function'&&_opWho())||'admin';}catch(e){return 'admin';}}

  /* ── পেমেন্ট সংগ্রহ ── */
  window.oqCollect=function(id){
    var o=get(id);if(!o||isPaid(o))return;
    o.paid=true;o.payStatus='Paid';o.paidAt=new Date().toISOString();o.paidBy=who();
    persist();
    try{var s=DB.sales.find(function(x){return x.id===id;});if(s){s.paid=true;s.payStatus='Paid';s.paidAt=o.paidAt;save(KEYS.sales,DB.sales);}}catch(e){}
    try{logActivity('💵',L('অর্ডারের টাকা সংগ্রহ','Order payment collected'),id+' — '+fmt(o.total));}catch(e){}
    toast('✅ '+L('টাকা সংগ্রহ নথিভুক্ত হয়েছে','Payment recorded'),'success');
    try{closeModal();}catch(e){}viewOrder(id);try{renderOrders();}catch(e){}
  };
  /* ── অভ্যন্তরীণ নোট ── */
  window.oqNoteAdd=function(id){
    var o=get(id),t=$('oqNoteIn');if(!o||!t||!t.value.trim())return;
    (o.adminNotes=o.adminNotes||[]).unshift({t:t.value.trim().slice(0,300),at:new Date().toISOString(),by:who()});
    persist();try{closeModal();}catch(e){}viewOrder(id);
  };
  window.oqNoteDel=function(id,i){var o=get(id);if(!o||!o.adminNotes)return;o.adminNotes.splice(i,1);persist();try{closeModal();}catch(e){}viewOrder(id);};
  window.oqReason=function(id,i){
    var o=get(id);if(!o)return;o.cancelReason=REASONS[i][0];persist();try{closeModal();}catch(e){}viewOrder(id);
  };
  /* ── কাস্টমার বার্তা ── */
  function phoneIntl(p){var d=String(p||'').replace(/\D/g,'');if(d.startsWith('880'))return d;if(d.startsWith('0'))return '88'+d;return d.length>=10?'880'+d:d;}
  var TPL=[
    ['✅ কনফার্ম','✅ Confirmed',function(o,n){return 'আসসালামু আলাইকুম '+o.custName+', '+n+'-এ আপনার অর্ডার '+o.id+' কনফার্ম হয়েছে। মোট '+fmt(o.total)+'। ধন্যবাদ!';}],
    ['🚚 পাঠানো হয়েছে','🚚 On the way',function(o,n){return o.custName+', আপনার অর্ডার '+o.id+' ডেলিভারির জন্য রওনা হয়েছে'+(o.slot?' ('+o.slot+')':'')+'। '+(isPaid(o)?'পেমেন্ট সম্পন্ন।':'ডেলিভারির সময় '+fmt(o.total)+' প্রস্তুত রাখুন।');}],
    ['📦 ডেলিভারি হয়েছে','📦 Delivered',function(o,n){return o.custName+', আপনার অর্ডার '+o.id+' ডেলিভারি হয়েছে। '+n+'-এ কেনাকাটার জন্য ধন্যবাদ!';}],
    ['📞 যোগাযোগ করুন','📞 Please contact us',function(o,n){return o.custName+', আপনার অর্ডার '+o.id+' নিয়ে আপনার সাথে কথা বলা দরকার। অনুগ্রহ করে এই নম্বরে যোগাযোগ করুন।';}]
  ];
  window.oqMsg=function(id,i){
    var o=get(id);if(!o||!o.custPhone)return;
    var n=(DB.settings&&DB.settings.name)||'SuperShop';
    window.open('https://wa.me/'+phoneIntl(o.custPhone)+'?text='+encodeURIComponent(TPL[i][2](o,n)),'_blank','noopener');
  };
  function section(o){
    var en=window.LANG==='en',h='<div class="oq-sec">';
    var paid=isPaid(o);
    h+='<div class="oq-pay '+(paid?'ok':'due')+'"><span>'+(paid?'✅ '+L('পরিশোধিত','Paid')+(o.paidAt?' · '+new Date(o.paidAt).toLocaleString(en?'en-GB':'bn-BD',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}):''):'💵 '+L('টাকা সংগ্রহ বাকি','Payment pending')+' · '+fmt(o.total))+'</span>'+
      (!paid&&o.status!=='Cancelled'?'<button class="btn btn-success btn-sm" onclick="oqCollect(\''+o.id+'\')">'+L('টাকা পেয়েছি','Mark as paid')+'</button>':'')+'</div>';
    if(o.status==='Cancelled'){
      h+='<div class="oq-h">❌ '+L('বাতিলের কারণ','Cancel reason')+'</div><div class="oq-chips">'+REASONS.map(function(r,i){return '<button type="button" class="'+(o.cancelReason===r[0]?'on':'')+'" onclick="oqReason(\''+o.id+'\','+i+')">'+(en?r[1]:r[0])+'</button>';}).join('')+'</div>';
    }
    if(o.custPhone){
      h+='<div class="oq-h">💬 '+L('কাস্টমারকে বার্তা (WhatsApp)','Message customer (WhatsApp)')+'</div><div class="oq-chips">'+TPL.map(function(t,i){return '<button type="button" onclick="oqMsg(\''+o.id+'\','+i+')">'+(en?t[1]:t[0])+'</button>';}).join('')+'</div>';
    }
    h+='<div class="oq-h">🔒 '+L('অভ্যন্তরীণ নোট (কাস্টমার দেখবে না)','Internal notes (hidden from customer)')+'</div><div class="oq-nin"><input id="oqNoteIn" maxlength="300" placeholder="'+L('নোট লিখুন…','Write a note…')+'" onkeydown="if(event.key===\'Enter\')oqNoteAdd(\''+o.id+'\')"><button class="btn btn-primary btn-sm" onclick="oqNoteAdd(\''+o.id+'\')">'+L('যোগ','Add')+'</button></div>';
    (o.adminNotes||[]).forEach(function(n,i){
      h+='<div class="oq-n"><span data-no-i18n>'+esc(n.t)+'</span><small data-no-i18n>'+esc(n.by||'')+' · '+new Date(n.at).toLocaleString(en?'en-GB':'bn-BD',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})+'</small><i role="button" tabindex="0" aria-label="'+L('মুছুন','Delete')+'" onclick="oqNoteDel(\''+o.id+'\','+i+')">×</i></div>';
    });
    return h+'</div>';
  }
  var v=window.viewOrder;
  if(typeof v==='function')window.viewOrder=function(id){
    var r=v.apply(this,arguments);
    try{var o=get(id),b=document.querySelector('#modalBox .modal-body');if(o&&b&&!b.querySelector('.oq-sec'))b.insertAdjacentHTML('beforeend',section(o));}catch(e){console.error(e);}
    return r;
  };
  /* ── দেরির সতর্কতা ── */
  var HRS=2;
  function late(){
    return DB.orders.filter(function(o){return o.type==='online'&&o.status==='Pending'&&Date.now()-new Date(o.time).getTime()>HRS*36e5;});
  }
  window.oqShowLate=function(){try{var s=$('ordStatus');if(s){s.value='Pending';renderOrders();}}catch(e){}};
  function strip(){
    var pg=$('page-orders');if(!pg)return;var a=late(),el=$('oqLate');
    if(!a.length){if(el)el.remove();return;}
    if(!el){el=document.createElement('button');el.id='oqLate';el.type='button';el.className='oq-late';el.onclick=oqShowLate;var t=pg.querySelector('.toolbar');if(t)t.parentNode.insertBefore(el,t);else return;}
    var oldest=Math.max.apply(null,a.map(function(o){return Date.now()-new Date(o.time).getTime();}));
    var hrs=Math.floor(oldest/36e5),d=hrs>=48?Math.floor(hrs/24)+L(' দিন',' days'):hrs+L(' ঘণ্টা',' hrs');
    var txt='⏰ '+a.length+L('টি অর্ডার ',' orders ')+HRS+L(' ঘণ্টার বেশি Pending — সবচেয়ে পুরনোটি ',' h+ Pending — oldest ')+d+L(' ধরে। দেখুন',' old. View');
    if(el.textContent!==txt)el.textContent=txt;
  }
  var ro=window.renderOrders;
  if(typeof ro==='function')window.renderOrders=function(){var r=ro.apply(this,arguments);try{strip();}catch(e){console.error(e);}return r;};
})();
