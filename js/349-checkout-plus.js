// v329 — storefront checkout extras: delivery ETA, "cash you will hand over" (change due), remembered payment choice,
// double-submit guard; order-success extras: ETA, change/exact-cash note, share + call buttons, auto-remember for tracking.
(function(){
  'use strict';
  var en=function(){return window.LANG==='en';};
  var L=function(b,e){return en()?e:b;};
  var esc=function(s){return typeof _esc==='function'?_esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  var LK='ss_ck_last';
  function lastGet(){try{return JSON.parse(localStorage.getItem(LK)||'{}')||{};}catch(e){return {};}}
  function lastSet(o){try{var c=lastGet();for(var k in o)c[k]=o[k];localStorage.setItem(LK,JSON.stringify(c));}catch(e){}}
  function mode(){var r=document.querySelector('input[name=ckqMode]:checked');return r?r.value:'cod';}
  function codPay(){var r=document.querySelector('input[name=chkPayR]:checked');return r?r.value:'COD';}
  function cartTotal(){
    try{var sub=cart.reduce(function(s,i){return s+i.price*i.qty;},0),idx=typeof _chkAreaIdx==='function'?_chkAreaIdx():0;return sub+sub*taxRate()/100+deliveryFor(sub,idx);}catch(e){return 0;}
  }
  // ETA text for a slot (today / tomorrow)
  function eta(slot,now){
    now=now||new Date();var h=now.getHours()+now.getMinutes()/60;
    var S=typeof DELIVERY_SLOTS!=='undefined'?DELIVERY_SLOTS:[],i=S.indexOf(slot);
    var ends=[0,12,16,20];
    if(i<=0){
      if(h>=20)return L('আগামীকাল সকালে','Tomorrow morning');
      var a=new Date(now.getTime()+2*36e5),b=new Date(now.getTime()+4*36e5);
      var f=function(d){return d.toLocaleTimeString(en()?'en-GB':'bn-BD',{hour:'numeric',minute:'2-digit'});};
      return L('আজ ','Today ')+f(a)+' — '+f(b);
    }
    var tom=h+1>=ends[i];
    return (tom?L('আগামীকাল, ','Tomorrow, '):L('আজ, ','Today, '))+slot;
  }
  function build(){
    var box=document.getElementById('cartCheckout');if(!box||document.getElementById('ckrEta'))return;
    var slotRow=box.querySelector('.chk-row');if(!slotRow)return;
    var e=document.createElement('div');e.id='ckrEta';e.className='ckr-eta';e.setAttribute('aria-live','polite');
    slotRow.insertAdjacentElement('afterend',e);
    var seg=document.getElementById('ckqMode');
    var cod=document.createElement('div');cod.id='ckrCod';cod.className='ckr-cod';
    cod.innerHTML='<label for="ckrCash">💵 '+L('কত টাকা দেবেন? (খুচরা ফেরতের জন্য, ঐচ্ছিক)','How much will you hand over? (for change, optional)')+'</label><div class="ckr-chips" id="ckrChips"></div><input id="ckrCash" type="number" inputmode="numeric" min="0" placeholder="'+L('যেমন ১০০০','e.g. 1000')+'" data-no-i18n><p id="ckrChg" class="ckr-chg" aria-live="polite"></p>';
    var note=document.getElementById('chkPayNote');(note||box).insertAdjacentElement(note?'afterend':'beforeend',cod);
    var sec=document.createElement('p');sec.id='ckrSec';sec.className='ckr-sec';sec.hidden=true;sec.innerHTML='🔒 '+L('পেমেন্টের পিন সংরক্ষণ করা হয় না। সফল হলেই অর্ডার নিশ্চিত হবে।','Your PIN is never stored. The order is placed only after the payment succeeds.');
    var on=document.getElementById('ckqOn');if(on)on.appendChild(sec);
    box.addEventListener('change',function(ev){
      var n=ev.target&&ev.target.name;
      if(n==='ckqMode'){lastSet({mode:ev.target.value});sync();}
      else if(n==='ckqOnR'){lastSet({on:ev.target.value});}
      else if(n==='chkPayR'){lastSet({cod:ev.target.value});sync();}
      else if(ev.target&&ev.target.id==='chkSlot')sync();
    });
    box.addEventListener('input',function(ev){if(ev.target&&ev.target.id==='ckrCash')sync(true);});
    box.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('[data-cash]');if(b){var i=document.getElementById('ckrCash');i.value=b.getAttribute('data-cash');sync(true);}});
    // restore last choice
    var l=lastGet();
    try{
      if(l.mode==='online'){var r=box.querySelector('input[name=ckqMode][value=online]');if(r){r.checked=true;}}
      if(l.on){var o=box.querySelector('input[name=ckqOnR][value="'+l.on+'"]');if(o)o.checked=true;}
      if(l.cod){var c=box.querySelector('input[name=chkPayR][value="'+l.cod+'"]');if(c)c.checked=true;}
    }catch(x){}
    sync();
    var s0=box.querySelector('input[name=ckqMode]:checked');if(s0)s0.dispatchEvent(new Event('change',{bubbles:true}));
  }
  function sync(keepInput){
    var box=document.getElementById('cartCheckout');if(!box)return;
    var e=document.getElementById('ckrEta'),slot=document.getElementById('chkSlot'),S=typeof DELIVERY_SLOTS!=='undefined'?DELIVERY_SLOTS:[];
    if(e&&slot)e.innerHTML='<i aria-hidden="true">🚚</i><span>'+L('আনুমানিক পৌঁছানো','Estimated arrival')+': <b data-no-i18n>'+esc(eta(S[+slot.value]||S[0]))+'</b></span>';
    var on=mode()==='online',cod=document.getElementById('ckrCod'),sec=document.getElementById('ckrSec');
    if(sec)sec.hidden=!on;
    if(cod){
      var show=!on&&codPay()==='COD'&&cart.length>0;cod.hidden=!show;
      if(show){
        var t=Math.ceil(cartTotal()),opts=[t];[500,1000,5000].forEach(function(st){var v=Math.ceil((t+1)/st)*st;if(opts.indexOf(v)<0&&opts.length<3)opts.push(v);});
        var ch=document.getElementById('ckrChips');
        if(ch&&ch.getAttribute('data-t')!==String(t)){ch.setAttribute('data-t',t);ch.innerHTML=opts.map(function(v,i){return '<button type="button" data-cash="'+v+'" class="ckr-chip">'+(i?'':L('ঠিক ','Exact '))+'<span data-no-i18n>'+(typeof fmt==='function'?fmt(v):v)+'</span></button>';}).join('');}
        var inp=document.getElementById('ckrCash'),v=+(inp&&inp.value)||0,g=document.getElementById('ckrChg');
        if(g){if(v&&v<cartTotal()){g.textContent='⚠️ '+L('মোটের চেয়ে কম','Less than the total');g.className='ckr-chg bad';}
          else if(v&&v>cartTotal()){g.innerHTML='🔁 '+L('খুচরা ফেরত পাবেন','Change due')+': <b data-no-i18n>'+fmt(v-cartTotal())+'</b>';g.className='ckr-chg';}
          else{g.textContent='';g.className='ckr-chg';}}
      }
    }
  }
  var ouc=window.updateCartUI;
  if(typeof ouc==='function')window.updateCartUI=function(){var r=ouc.apply(this,arguments);try{build();sync(true);}catch(e){console.error(e);}return r;};
  var occ=window.collectCheckout;
  if(typeof occ==='function')window.collectCheckout=function(){
    var r=occ.apply(this,arguments);
    if(r){
      var S=DELIVERY_SLOTS;r.eta=eta(r.slot||S[0]);
      if(!r.online&&codPay()==='COD'){var v=Math.round(+((document.getElementById('ckrCash')||{}).value)||0);if(v>0){if(v<cartTotal()){toast(L('দেওয়া টাকা মোটের চেয়ে কম','The amount is less than the total'),'warn');return null;}r.cashFor=v;}}
    }
    return r;
  };
  var oc=window._createOnlineOrder;
  if(typeof oc==='function')window._createOnlineOrder=function(items,name,phone,extra){
    var o=oc.apply(this,arguments);
    try{if(o&&extra){var st=DB.orders.find(function(x){return x.id===o.id;});[o,st].forEach(function(t){if(!t)return;if(extra.eta)t.eta=extra.eta;if(extra.cashFor)t.cashFor=extra.cashFor;});save(KEYS.orders,DB.orders);}}catch(e){console.error(e);}
    return o;
  };
  // double-tap guard
  var op=window.placeOrder,lastT=0;
  if(typeof op==='function')window.placeOrder=function(){
    var n=Date.now();if(n-lastT<1200)return;lastT=n;
    var btn=document.querySelector('#cartSidebar button.btn-full[onclick*="placeOrder"]');
    if(btn){btn.classList.add('ckr-busy');setTimeout(function(){btn.classList.remove('ckr-busy');},1200);}
    return op.apply(this,arguments);
  };
  // ── success screen extras ──
  var os=window.showOrderSuccess;
  if(typeof os==='function')window.showOrderSuccess=function(o){
    var r=os.apply(this,arguments);
    try{
      var info=document.getElementById('orderSuccessInfo'),box=document.querySelector('#orderSuccess .success-box');
      if(!info||!box)return r;
      try{if(typeof _otRemember==='function')_otRemember(o);}catch(e){}
      var paid=!!o.paid,at=info.querySelector('.ckq-pay');
      var etaH='<div class="ckr-s-eta"><i aria-hidden="true">🚚</i><div><small>'+L('আনুমানিক পৌঁছানো','Estimated arrival')+'</small><b data-no-i18n>'+esc(o.eta||eta(o.slot))+'</b></div></div>';
      var cashH='';
      if(!paid){
        cashH=o.cashFor&&o.cashFor>o.total
          ?'<div class="ckr-s-note">💵 '+L('আপনি ','You will hand over ')+'<b data-no-i18n>'+fmt(o.cashFor)+'</b>'+L(' দেবেন — খুচরা ফেরত ',' — change due ')+'<b data-no-i18n>'+fmt(o.cashFor-o.total)+'</b></div>'
          :'<div class="ckr-s-note">💵 '+L('ঠিক ','Please keep exactly ')+'<b data-no-i18n>'+fmt(o.total)+'</b>'+L(' টাকা তৈরি রাখুন',' ready')+'</div>';
      }
      if(at)at.insertAdjacentHTML('afterend',etaH+cashH);
      var bt=box.querySelector('.ckq-btns');
      if(bt&&!bt.querySelector('.ckr-sh')){
        var shop=(DB.settings.phone||'').replace(/\D/g,'');
        var txt=L('আমার অর্ডার','My order')+' '+o.id+'\n'+(o.items||[]).map(function(i){return '• '+i.name+' × '+i.qty;}).join('\n')+'\n'+L('মোট','Total')+': '+fmt(o.total)+(paid?' ('+L('পরিশোধিত','Paid')+')':'');
        var html='<a class="btn btn-ghost ckr-sh" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(txt)+'">💬 '+L('শেয়ার','Share')+'</a>'+(shop?'<a class="btn btn-ghost ckr-sh" href="tel:+'+(shop.length===11?'88':'')+shop+'">📞 '+L('সাহায্য','Help')+'</a>':'');
        var last=bt.lastElementChild;if(last)last.insertAdjacentHTML('beforebegin',html);
      }
    }catch(e){console.error(e);}
    return r;
  };
  try{build();sync(true);}catch(e){}
})();
