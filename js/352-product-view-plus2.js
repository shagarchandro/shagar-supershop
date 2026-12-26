// v334 — storefront product view: quantity picker (add / buy N at once) with live line total, delivery & payment card
// (area charge, free-delivery threshold, estimated arrival, payment options), remembered area.
(function(){
  'use strict';
  var en=function(){return window.LANG==='en';};
  var L=function(b,e){return en()?e:b;};
  var $=function(i){return document.getElementById(i);};
  var esc=function(s){return typeof _esc==='function'?_esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  var qty=1,curPid='';
  function eta(){
    var h=new Date().getHours();if(h>=20)return L('আগামীকাল সকালে','Tomorrow morning');
    var a=new Date(Date.now()+2*36e5),b=new Date(Date.now()+4*36e5),f=function(d){return d.toLocaleTimeString(en()?'en-GB':'bn-BD',{hour:'numeric',minute:'2-digit'});};
    return L('আজ ','Today ')+f(a)+' — '+f(b);
  }
  function pidOf(){var a=document.querySelector('#modalBox.pv-modal .pc-actions[data-pid]');return a?a.dataset.pid:'';}
  function max(p){return Math.max(0,p.stock-(typeof _cartQty==='function'?_cartQty(p.id):0));}
  function sel(){var s='';try{s=hasVariants(DB.products.find(function(x){return x.id===curPid;}))?pvSelected(curPid):'';}catch(e){}return s;}
  function bar(){
    var mb=$('modalBox');if(!mb||!mb.classList.contains('pv-modal'))return;
    var pid=pidOf();if(!pid)return;
    var p=DB.products.find(function(x){return x.id===pid;});if(!p)return;
    if(pid!==curPid){curPid=pid;qty=1;}
    var foot=mb.querySelector('.modal-footer'),old=mb.querySelector('.pvq-bar');
    var inCart=!!mb.querySelector('.pc-qty'),m=max(p);
    if(p.stock<1||inCart||m<1){if(old)old.remove();return;}
    if(qty>m)qty=m;
    var html='<div class="pvq-step" role="group" aria-label="'+L('পরিমাণ','Quantity')+'"><button type="button" data-d="-1" aria-label="'+L('কমান','Decrease')+'"'+(qty<=1?' disabled':'')+'>−</button><input type="number" inputmode="numeric" min="1" max="'+m+'" value="'+qty+'" aria-label="'+L('পরিমাণ','Quantity')+'"><button type="button" data-d="1" aria-label="'+L('বাড়ান','Increase')+'"'+(qty>=m?' disabled':'')+'>+</button></div>'+
      '<div class="pvq-tot"><small>'+L('মোট','Total')+(qty>1?' ('+qty+L(' টি',' pcs')+')':'')+'</small><b data-no-i18n>'+fmt(p.price*qty)+'</b></div>'+(m<=5?'<span class="pvq-low">⚡ '+L('মাত্র '+m+'টি নেওয়া যাবে','Only '+m+' available')+'</span>':'');
    if(!old){old=document.createElement('div');old.className='pvq-bar';if(foot)foot.parentNode.insertBefore(old,foot);else mb.appendChild(old);
      old.addEventListener('click',function(e){var b=e.target.closest('button[data-d]');if(!b||b.disabled)return;qty=Math.max(1,qty+(+b.dataset.d));bar();});
      old.addEventListener('change',function(e){if(e.target.tagName==='INPUT'){var pp=DB.products.find(function(x){return x.id===curPid;});qty=Math.min(max(pp),Math.max(1,Math.floor(+e.target.value)||1));bar();}});
    }
    if(old.dataset.h!==html){var had=document.activeElement&&old.contains(document.activeElement)&&document.activeElement.tagName==='INPUT';old.innerHTML=html;old.dataset.h=html;if(had){var i=old.querySelector('input');i.focus();i.setSelectionRange(i.value.length,i.value.length);}}
  }
  // add / buy N at once (capture so the original single-add handler is skipped only when N>1)
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('#modalBox.pv-modal .pc-add,#modalBox.pv-modal .pc-buy');
    if(!b||qty<=1||!$('modalBox').querySelector('.pvq-bar'))return;
    var pid=b.dataset.id;if(!pid)return;
    var p=DB.products.find(function(x){return x.id===pid;});if(!p)return;
    var v=b.dataset.v||'';
    if(hasVariants(p)&&!v)return; // let the original code ask for the option
    e.stopImmediatePropagation();e.preventDefault();
    var n=0;for(var i=0;i<qty;i++){if(addToCart(pid,true,v))n++;else break;}
    if(n){try{toast('✅ '+n+L(' টি "',' × "')+p.name+L('" কার্টে যোগ হয়েছে','" added to cart'));}catch(x){}}
    qty=1;
    if(b.classList.contains('pc-buy')&&n){closeModal();setTimeout(function(){try{toggleCart();}catch(x){}},200);}
    else setTimeout(bar,0);
  },true);
  // delivery & payment card
  function deliv(){
    var mb=$('modalBox');if(!mb||!mb.classList.contains('pv-modal'))return;
    if(mb.querySelector('.pvq-dl'))return;
    var anchor=mb.querySelector('.pv-stock')||mb.querySelector('.pv-pricebox');if(!anchor)return;
    var pid=pidOf(),p=DB.products.find(function(x){return x.id===pid;});if(!p||p.stock<1)return;
    var areas=[];try{areas=sfAreas();}catch(e){}
    var ff=0;try{ff=sfFreeFrom();}catch(e){}
    var d=document.createElement('section');d.className='pvq-dl';
    var last=+(localStorage.getItem('ss_pvq_area')||0)||0;if(last>=areas.length)last=0;
    d.innerHTML='<div class="pvq-h">🚚 '+L('ডেলিভারি ও পেমেন্ট','Delivery & payment')+'</div>'+
      (areas.length?'<label class="pvq-ar">'+L('এলাকা','Area')+'<select id="pvqArea">'+areas.map(function(a,i){return '<option value="'+i+'"'+(i===last?' selected':'')+'>'+esc(a.name)+'</option>';}).join('')+'</select></label>':'')+
      '<div class="pvq-ln" id="pvqLn"></div><div class="pvq-pay"><span>💵 '+L('ক্যাশ অন ডেলিভারি','Cash on delivery')+'</span><span>📱 bKash · Nagad · Rocket</span><span>💳 '+L('কার্ড','Card')+'</span></div>';
    anchor.insertAdjacentElement('afterend',d);
    function upd(){
      var s=$('pvqArea'),i=s?+s.value:0,a=areas[i]||areas[0],ch=a?Math.max(0,+a.charge||0):0;
      try{localStorage.setItem('ss_pvq_area',String(i));}catch(e){}
      var sub=p.price*Math.max(1,qty),free=ff&&sub>=ff;
      var ln='<div><i>💰</i><span>'+L('ডেলিভারি চার্জ','Delivery charge')+': <b data-no-i18n>'+(free||ch===0?L('ফ্রি','Free'):fmt(ch))+'</b></span></div>'+
        '<div><i>⏱️</i><span>'+L('আনুমানিক পৌঁছানো','Estimated arrival')+': <b data-no-i18n>'+esc(eta())+'</b></span></div>'+
        (ff?'<div><i>🎁</i><span>'+(free?L('এই অর্ডারে ডেলিভারি ফ্রি!','Free delivery on this order!'):L('আর ','Add ')+'<b data-no-i18n>'+fmt(ff-sub)+'</b>'+L(' টাকার পণ্য নিলে ফ্রি ডেলিভারি',' more for free delivery'))+'</span></div>':'');
      $('pvqLn').innerHTML=ln;
    }
    var s=$('pvqArea');if(s)s.addEventListener('change',upd);
    upd();d._upd=upd;
  }
  function refresh(){try{bar();deliv();var d=document.querySelector('.pvq-dl');if(d&&d._upd)d._upd();}catch(e){console.error(e);}}
  var mo=$('modalBox'),pend=false;
  if(mo)new MutationObserver(function(){if(pend)return;pend=true;requestAnimationFrame(function(){pend=false;refresh();});}).observe(mo,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
})();
