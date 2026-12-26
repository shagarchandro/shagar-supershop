// v331 — checkout: delivery instruction chips, savings banner. Success page: live order status, savings, instructions,
// add-to-calendar (.ics) for the delivery window.
(function(){
  'use strict';
  var en=function(){return window.LANG==='en';};
  var L=function(b,e){return en()?e:b;};
  var esc=function(s){return typeof _esc==='function'?_esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  var LK='ss_ck_last';
  var OPTS=[['call','📞',L('আসার আগে কল করুন','Call before arrival')],['door','🚪',L('দরজার সামনে রাখুন','Leave at the door')],['hand','🤝',L('শুধু আমার হাতে দিন','Hand to me only')],['bell','🔕',L('বেল বাজাবেন না','Do not ring the bell')]];
  function lastGet(){try{return JSON.parse(localStorage.getItem(LK)||'{}')||{};}catch(e){return {};}}
  function lastSet(o){try{var c=lastGet();for(var k in o)c[k]=o[k];localStorage.setItem(LK,JSON.stringify(c));}catch(e){}}
  function saving(){
    var s=0;try{cart.forEach(function(i){var p=DB.products.find(function(x){return x.id===i.productId;});if(p&&p.mrp>i.price)s+=(p.mrp-i.price)*i.qty;});}catch(e){}
    return Math.round(s*100)/100;
  }
  function range(slot){
    var now=new Date(),S=typeof DELIVERY_SLOTS!=='undefined'?DELIVERY_SLOTS:[],i=S.indexOf(slot),h=now.getHours()+now.getMinutes()/60;
    var win=[null,[9,12],[12,16],[16,20]][i>0?i:0],a,b;
    if(!win){
      if(h>=20){a=new Date(now);a.setDate(a.getDate()+1);a.setHours(9,0,0,0);b=new Date(a);b.setHours(12);}
      else{a=new Date(now.getTime()+2*36e5);b=new Date(now.getTime()+4*36e5);}
    }else{
      a=new Date(now);a.setHours(win[0],0,0,0);b=new Date(now);b.setHours(win[1],0,0,0);
      if(h+1>=win[1]){a.setDate(a.getDate()+1);b.setDate(b.getDate()+1);}
    }
    return [a.toISOString(),b.toISOString()];
  }
  function build(){
    var box=document.getElementById('cartCheckout'),eta=document.getElementById('ckrEta');
    if(!box||!eta||document.getElementById('ckxOpts'))return;
    var d=document.createElement('div');d.id='ckxOpts';d.className='ckx-opts';
    var on=lastGet().opts||[];
    d.innerHTML='<div class="ckx-h">'+L('ডেলিভারি নির্দেশনা','Delivery instructions')+' <small>('+L('ঐচ্ছিক','optional')+')</small></div><div class="ckx-chips">'+OPTS.map(function(o){return '<label class="ckx-c"><input type="checkbox" value="'+o[0]+'"'+(on.indexOf(o[0])>=0?' checked':'')+'><span><i aria-hidden="true">'+o[1]+'</i>'+o[2]+'</span></label>';}).join('')+'</div>';
    eta.insertAdjacentElement('afterend',d);
    var sv=document.createElement('div');sv.id='ckxSave';sv.className='ckx-save';sv.hidden=true;eta.insertAdjacentElement('afterend',sv);
    d.addEventListener('change',function(){lastSet({opts:picked()});});
  }
  function picked(){return Array.prototype.map.call(document.querySelectorAll('#ckxOpts input:checked'),function(i){return i.value;});}
  function sync(){
    var sv=document.getElementById('ckxSave');if(!sv)return;
    var v=saving();sv.hidden=!v;
    if(v)sv.innerHTML='🎉 '+L('এই অর্ডারে আপনি সাশ্রয় করছেন','You are saving')+' <b data-no-i18n>'+fmt(v)+'</b>';
  }
  var ouc=window.updateCartUI;
  if(typeof ouc==='function')window.updateCartUI=function(){var r=ouc.apply(this,arguments);try{build();sync();}catch(e){console.error(e);}return r;};
  var occ=window.collectCheckout;
  if(typeof occ==='function')window.collectCheckout=function(){
    var r=occ.apply(this,arguments);
    if(r){var o=picked();if(o.length)r.dlvOpts=o;var v=saving();if(v>0)r.saved=v;var g=range(r.slot||DELIVERY_SLOTS[0]);r.etaFrom=g[0];r.etaTo=g[1];}
    return r;
  };
  var oc=window._createOnlineOrder;
  if(typeof oc==='function')window._createOnlineOrder=function(items,name,phone,extra){
    var o=oc.apply(this,arguments);
    try{if(o&&extra){var st=DB.orders.find(function(x){return x.id===o.id;});[o,st].forEach(function(t){if(!t)return;['dlvOpts','saved','etaFrom','etaTo'].forEach(function(k){if(extra[k]!=null)t[k]=extra[k];});});save(KEYS.orders,DB.orders);}}catch(e){console.error(e);}
    return o;
  };

  // ── success page ──
  var poll=null;
  function stop(){if(poll){clearInterval(poll);poll=null;}}
  var cl=window.closeOrderSuccess;
  if(typeof cl==='function')window.closeOrderSuccess=function(){stop();return cl.apply(this,arguments);};
  function stored(id){try{return (JSON.parse(localStorage.getItem(KEYS.orders)||'[]')||[]).find(function(x){return x.id===id;});}catch(e){return null;}}
  function stageOf(o){return o.status==='Cancelled'?'Cancelled':o.status==='Delivered'?'Delivered':(o.courierStatus||'Pending');}
  window.ckxIcs=function(){
    var o=(typeof lastOrder!=='undefined')?lastOrder:null;if(!o)return;
    var f=function(iso){return new Date(iso).toISOString().replace(/[-:]/g,'').replace(/\.\d+Z$/,'Z');};
    var a=o.etaFrom||range(o.slot)[0],b=o.etaTo||range(o.slot)[1];
    var t=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//SuperShop//Order//BN','BEGIN:VEVENT','UID:'+o.id+'@supershop','DTSTAMP:'+f(new Date().toISOString()),'DTSTART:'+f(a),'DTEND:'+f(b),
      'SUMMARY:'+(L('ডেলিভারি','Delivery'))+' — '+o.id,'DESCRIPTION:'+L('মোট','Total')+' '+(+o.total).toFixed(2)+(o.paid?' ('+L('পরিশোধিত','Paid')+')':' ('+L('ডেলিভারিতে পরিশোধ','Pay on delivery')+')'),
      'BEGIN:VALARM','TRIGGER:-PT30M','ACTION:DISPLAY','DESCRIPTION:'+L('ডেলিভারি আসছে','Delivery arriving soon'),'END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
    try{_saveBlob(new Blob([t],{type:'text/calendar'}),o.id+'.ics');toast('📅 '+L('ক্যালেন্ডার ফাইল তৈরি হয়েছে','Calendar file created'),'success');}catch(e){}
  };
  var os=window.showOrderSuccess;
  if(typeof os==='function')window.showOrderSuccess=function(o){
    var r=os.apply(this,arguments);
    try{
      stop();
      var info=document.getElementById('orderSuccessInfo'),box=document.querySelector('#orderSuccess .success-box');
      if(!info||!box)return r;
      var eta=info.querySelector('.ckr-s-eta');
      if(eta&&!info.querySelector('.ckx-live')){
        eta.insertAdjacentHTML('beforebegin','<div class="ckx-live" role="status"><span class="ckx-dot"></span>'+L('লাইভ স্ট্যাটাস — অর্ডারের অবস্থা বদলালে এখানেই দেখাবে','Live status — updates here when your order moves')+'</div>');
      }
      var anchor=info.querySelector('.ckq-tot');
      if(anchor&&o.saved>0&&!info.querySelector('.ckx-sv'))anchor.insertAdjacentHTML('afterend','<div class="ckx-sv">🎉 '+L('এই অর্ডারে সাশ্রয় হয়েছে','You saved')+' <b data-no-i18n>'+fmt(o.saved)+'</b></div>');
      var del=info.querySelector('.ckq-del');
      if(del&&o.dlvOpts&&o.dlvOpts.length)del.insertAdjacentHTML('beforeend','<div><i>📝</i><span>'+o.dlvOpts.map(function(k){var x=OPTS.filter(function(y){return y[0]===k;})[0];return x?esc(x[2]):'';}).filter(Boolean).join(' · ')+'</span></div>');
      var bt=box.querySelector('.ckq-btns');
      if(bt&&!bt.querySelector('.ckx-cal')){var first=bt.querySelector('.ckr-sh')||bt.lastElementChild;if(first)first.insertAdjacentHTML('beforebegin','<button type="button" class="btn btn-ghost ckx-cal" onclick="ckxIcs()">📅 '+L('রিমাইন্ডার','Reminder')+'</button>');}
      var cur=stageOf(o);
      poll=setInterval(function(){
        var ov=document.getElementById('orderSuccess');if(!ov||!ov.classList.contains('show')){stop();return;}
        var n=stored(o.id);if(!n)return;var s=stageOf(n);
        if(s!==cur){
          cur=s;var tb=info.querySelector('.track-box');
          if(tb&&typeof trackerHtml==='function'){tb.innerHTML=trackerHtml(n);tb.classList.remove('ckx-flash');void tb.offsetWidth;tb.classList.add('ckx-flash');}
          try{var m={Processing:L('পণ্য প্রস্তুত হচ্ছে','Your order is being prepared'),Shipped:L('অর্ডার পথে আছে','Your order is on the way'),Delivered:L('অর্ডার পৌঁছে গেছে','Your order was delivered'),Cancelled:L('অর্ডার বাতিল হয়েছে','Your order was cancelled')}[s];if(m)toast('🔔 '+m,s==='Cancelled'?'warn':'success');}catch(e){}
          try{if(navigator.vibrate)navigator.vibrate(60);}catch(e){}
        }
      },4000);
    }catch(e){console.error(e);}
    return r;
  };
  try{build();sync();}catch(e){}
})();
