// v325 — storefront checkout: choose "pay on delivery" or "pay online now" (card / bKash / Nagad / Rocket with the
// animated PIN flow from js/346), plus a redesigned order-success screen. Counter-style confirmation, no real gateway.
(function(){
  'use strict';
  var en=function(){return window.LANG==='en';};
  var L=function(b,e){return en()?e:b;};
  var esc=function(s){return typeof _esc==='function'?_esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  var ON=[
    {id:'bKash',ic:'📱',bn:'bKash',c:'#e2136e'},
    {id:'Nagad',ic:'🟠',bn:'Nagad',c:'#f6921e'},
    {id:'Rocket',ic:'🟣',bn:'Rocket',c:'#8c3494'},
    {id:'Card',ic:'💳',bn:'কার্ড',en:'Card',c:'#2563eb'}
  ];
  ON.forEach(function(m){
    if(typeof PAY_METHODS!=='undefined'&&!PAY_METHODS.some(function(x){return x.id==='ON-'+m.id;}))
      PAY_METHODS.push({id:'ON-'+m.id,label:'অনলাইন পেমেন্ট — '+m.bn+' ✅ পরিশোধিত',ic:m.ic});
  });
  function mode(){var r=document.querySelector('input[name=ckqMode]:checked');return r?r.value:'cod';}
  function onSel(){var r=document.querySelector('input[name=ckqOnR]:checked');return r?r.value:'bKash';}

  // ── checkout UI ──
  function build(){
    var box=document.getElementById('cartCheckout');if(!box||document.getElementById('ckqMode'))return;
    var fs=box.querySelector('.chk-pay');if(!fs)return;
    fs.querySelectorAll('input[value^="ON-"]').forEach(function(i){var l=i.closest('label');if(l)l.remove();});
    var h=fs.previousElementSibling;if(h&&h.classList.contains('chk-h'))h.innerHTML='<i>2</i>'+L('পেমেন্ট','Payment');
    var seg=document.createElement('div');seg.id='ckqMode';seg.className='ckq-seg';
    seg.innerHTML='<label><input type="radio" name="ckqMode" value="cod" checked><span><b>💵 '+L('ডেলিভারিতে পরিশোধ','Pay on delivery')+'</b><small>'+L('পণ্য হাতে পেয়ে','When you receive')+'</small></span></label>'+
      '<label><input type="radio" name="ckqMode" value="online"><span><b>💳 '+L('এখনই অনলাইনে','Pay online now')+'</b><small>'+L('কার্ড / মোবাইল ব্যাংকিং','Card / mobile banking')+'</small></span></label>';
    fs.parentNode.insertBefore(seg,fs);
    var on=document.createElement('div');on.id='ckqOn';on.className='ckq-on';on.hidden=true;
    on.innerHTML='<div class="ckq-tiles" role="radiogroup" aria-label="'+L('অনলাইন পেমেন্ট পদ্ধতি','Online payment method')+'">'+ON.map(function(m,i){
      return '<label class="ckq-t" style="--pc:'+m.c+'"><input type="radio" name="ckqOnR" value="'+m.id+'" '+(i?'':'checked')+'><span><i aria-hidden="true">'+m.ic+'</i><b>'+esc(en()&&m.en?m.en:m.bn)+'</b></span></label>';}).join('')+'</div>'+
      '<div class="ckq-anim" id="ckqAnim"></div>';
    fs.parentNode.insertBefore(on,fs);
    box.addEventListener('change',function(e){
      var n=e.target&&e.target.name;
      if(n==='ckqMode'||n==='ckqOnR')sync();
    });
    sync();
  }
  function sync(){
    var on=mode()==='online',fs=document.querySelector('#cartCheckout .chk-pay'),note=document.getElementById('chkPayNote'),panel=document.getElementById('ckqOn');
    if(!panel)return;
    panel.hidden=!on;if(fs)fs.hidden=on;
    var m=ON.filter(function(x){return x.id===onSel();})[0]||ON[0];
    var an=document.getElementById('ckqAnim');
    if(on&&an){
      an.style.setProperty('--pc',m.c);
      an.innerHTML='<div class="ckq-ico '+(m.id==='Card'?'card':'wal')+'"><span>'+m.ic+'</span><i></i><i></i></div><div><b>'+esc(en()&&m.en?m.en:m.bn)+'</b><small>'+(m.id==='Card'?L('অর্ডারে ক্লিক করলে কার্ড ও পিন দিতে হবে','Card and PIN are asked when you place the order'):L('অর্ডারে ক্লিক করলে নম্বর ও পিন দিতে হবে','Number and PIN are asked when you place the order'))+'</small></div>';
    }
    if(note)note.hidden=on;
    document.querySelectorAll('#cartSidebar button[onclick*="placeOrder"]').forEach(function(btn){
      if(btn.closest('#ct3Bar'))return;
      if(!btn.dataset.t0)btn.dataset.t0=btn.innerHTML;
      btn.innerHTML=on?('💳 '+L('পেমেন্ট করে অর্ডার করুন','Pay & place order')):btn.dataset.t0;
    });
  }
  ['updateCartUI'].forEach(function(n){
    var o=window[n];if(typeof o!=='function')return;
    window[n]=function(){var r=o.apply(this,arguments);try{build();sync();}catch(e){console.error(e);}return r;};
  });
  var occ=window.collectCheckout;
  if(typeof occ==='function')window.collectCheckout=function(){
    var r=occ.apply(this,arguments);
    if(r&&mode()==='online'){r.payMethod='ON-'+onSel();r.online=true;}
    return r;
  };

  // ── pay first, then create the order ──
  function cartSum(){return cart.reduce(function(s,i){return s+i.price*i.qty;},0);}
  var op=window.placeOrder;
  if(typeof op==='function')window.placeOrder=function(){
    var self=this,a=arguments;
    if(mode()!=='online'||!cart.length)return op.apply(self,a);
    var name=(document.getElementById('custName').value.trim())||(currentCust&&currentCust.name)||'';
    var phone=(document.getElementById('custPhone').value.trim())||(currentCust&&currentCust.phone)||'';
    if(!name||!phone)return op.apply(self,a); // original shows its own warning / login
    var ex=window.collectCheckout?collectCheckout():null;if(!ex)return;
    var sub=cartSum(),amount=sub+sub*taxRate()/100+(Number(ex.deliveryCharge)||0);
    var meth=onSel(),sig=meth+'|'+amount.toFixed(2)+'|'+cart.length;
    if(window._ckPaid&&window._ckPaid.sig===sig)return op.apply(self,a);
    if(typeof window.payFlowStart!=='function')return op.apply(self,a);
    window.payFlowStart(meth,amount,function(res){window._ckPaid={sig:sig,res:res,at:new Date().toISOString()};op.apply(self,a);},phone);
  };
  var oc=window._createOnlineOrder;
  if(typeof oc==='function')window._createOnlineOrder=function(items,name,phone,extra){
    var o=oc.apply(this,arguments);
    try{
      var k=window._ckPaid;
      if(o&&extra&&extra.online&&k&&k.res){
        var at=k.at,stored=DB.orders.find(function(x){return x.id===o.id;});
        [o,stored].forEach(function(t){if(!t)return;
          t.paid=true;t.payStatus='Paid';t.paidAt=at;t.payRef=k.res.ref;t.payTrx=k.res.trx;if(k.res.brand)t.payBrand=k.res.brand;
          if(!t.courierHistory)t.courierHistory=[];
          if(!t.courierHistory.some(function(h){return h.note&&h.note.indexOf(k.res.trx)>=0;}))t.courierHistory.push({status:'Pending',time:at,note:'অনলাইনে পেমেন্ট সম্পন্ন ('+k.res.trx+')',by:'সিস্টেম'});});
        save(KEYS.orders,DB.orders);
        try{addNotif('✅ '+'অনলাইন পেমেন্ট পাওয়া গেছে',name+' — '+fmt(o.total)+' — '+k.res.trx,'order');}catch(e){}
      }
      window._ckPaid=null;
    }catch(e){console.error(e);}
    return o;
  };

  // ── order success screen ──
  var os=window.showOrderSuccess;
  function row(l,v,cls){return v==null||v===''?'':'<div class="ckq-r '+(cls||'')+'"><span>'+l+'</span><b>'+v+'</b></div>';}
  window.ckqCopy=function(t){var ok=function(){toast('📋 '+L('অর্ডার নম্বর কপি হয়েছে','Order number copied'),'success');};try{navigator.clipboard.writeText(t).then(ok,function(){toast(t,'info');});}catch(e){toast(t,'info');}};
  window.ckqTrack=function(){var o=(typeof lastOrder!=='undefined')?lastOrder:null;closeOrderSuccess();setTimeout(function(){try{openTrackOrder(o&&o.id,o&&o.custPhone);}catch(e){try{openTrackOrder();}catch(e2){}}},150);};
  window.showOrderSuccess=function(o){
    var r=os.apply(this,arguments);
    try{
      var box=document.querySelector('#orderSuccess .success-box'),info=document.getElementById('orderSuccessInfo');
      if(!box||!info)return r;
      box.classList.add('ckq-box');
      var paid=!!o.paid,m=ON.filter(function(x){return 'ON-'+x.id===o.payMethod;})[0];
      var ic=box.querySelector('.success-icon');
      if(ic)ic.outerHTML='<div class="success-icon ckq-ok"><svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M14 27l8 8 16-17"/></svg><div class="ckq-conf"><i></i><i></i><i></i><i></i><i></i><i></i></div></div>';
      var h2=box.querySelector('h2');if(h2)h2.textContent=paid?L('পেমেন্ট ও অর্ডার সফল!','Payment & order successful!'):L('অর্ডার সফল হয়েছে!','Order placed!');
      var p=box.querySelector('h2+p');if(p){p.removeAttribute('style');p.className='ckq-sub';p.textContent=paid?L('আপনার টাকা পেয়েছি, এখন পণ্য প্রস্তুত করা হবে','We received your payment and will prepare your order'):L('ধন্যবাদ! আমরা শীঘ্রই কনফার্ম করব','Thank you! We will confirm it shortly');}
      var items=(o.items||[]).map(function(i){return '<li><span data-no-i18n>'+esc(i.name)+' <small>× '+(+i.qty||1)+'</small></span><b data-no-i18n>'+fmt(i.price*i.qty)+'</b></li>';}).join('');
      var tax=+o.tax||0;
      var due=paid?'':fmt(o.total);
      info.innerHTML=
        '<div class="ckq-pay '+(paid?'paid':'cod')+'" '+(m?'style="--pc:'+m.c+'"':'')+'><i aria-hidden="true">'+(paid?'✅':'💵')+'</i><div><b>'+(paid?L('অনলাইনে পরিশোধিত','Paid online'):L('ডেলিভারির সময় পরিশোধ করুন','Pay on delivery'))+'</b><small data-no-i18n>'+(paid?esc((m?(en()&&m.en?m.en:m.bn):'')+' · '+(o.payTrx||'')):L('পণ্য হাতে পেয়ে '+due+' দিন','Pay '+due+' when you receive it'))+'</small></div></div>'+
        '<div class="ckq-id"><span>'+L('অর্ডার নম্বর','Order number')+'</span><b data-no-i18n>'+esc(o.id)+'</b><button type="button" onclick="ckqCopy(\''+esc(o.id)+'\')" aria-label="'+L('কপি','Copy')+'">📋</button></div>'+
        '<ul class="ckq-items">'+items+'</ul>'+
        '<div class="ckq-tot">'+row(L('পণ্যের দাম','Subtotal'),'<span data-no-i18n>'+fmt(o.subtotal||0)+'</span>')+(tax?row(L('ট্যাক্স','Tax'),'<span data-no-i18n>'+fmt(tax)+'</span>'):'')+row(L('ডেলিভারি চার্জ','Delivery'),o.deliveryCharge?'<span data-no-i18n>'+fmt(o.deliveryCharge)+'</span>':L('ফ্রি','Free'))+row(paid?L('মোট পরিশোধিত','Total paid'):L('মোট প্রদেয়','Total due'),'<span data-no-i18n>'+fmt(o.total)+'</span>','big')+'</div>'+
        '<div class="ckq-del">'+(o.slot?'<div><i>🕐</i><span>'+esc(o.slot)+'</span></div>':'')+(o.address?'<div><i>📍</i><span data-no-i18n>'+esc(o.address)+(o.area?' · '+esc(o.area):'')+'</span></div>':'')+'<div><i>👤</i><span data-no-i18n>'+esc(o.custName)+' · '+esc(o.custPhone)+'</span></div></div>'+
        '<div class="track-box">'+(typeof trackerHtml==='function'?trackerHtml(o):'')+'</div>';
      var bt=box.querySelector('div[style*="margin-top:20px"]');
      if(bt){bt.removeAttribute('style');bt.className='ckq-btns';
        bt.innerHTML='<button class="btn btn-primary btn-full" onclick="ckqTrack()">🔎 '+L('অর্ডার ট্র্যাক করুন','Track order')+'</button><button class="btn btn-success" onclick="printLastOrder()">🖨️ '+L('রিসিপ্ট','Receipt')+'</button><button class="btn btn-info" onclick="if(lastOrder)downloadInvoicePDF(lastOrder)">📄 PDF</button><button class="btn btn-ghost btn-full" onclick="closeOrderSuccess()">🛍️ '+L('কেনাকাটা চালিয়ে যান','Continue shopping')+'</button>';}
      box.scrollTop=0;
      try{if(navigator.vibrate)navigator.vibrate(paid?[40,30,80]:40);}catch(e){}
    }catch(e){console.error(e);}
    return r;
  };
  try{build();}catch(e){}
})();
