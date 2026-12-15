/* ══ UI পলিশ (v209): বাটনে রিপল, আইকন-বাটন চেনা ও লেবেল, সেভ-সফল পালস ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const NAME={'pencil':['সম্পাদনা','Edit'],'pen':['সম্পাদনা','Edit'],'square-pen':['সম্পাদনা','Edit'],'trash-2':['মুছুন','Delete'],'trash':['মুছুন','Delete'],'eye':['দেখুন','View'],'printer':['প্রিন্ট','Print'],'copy':['কপি','Copy'],'download':['ডাউনলোড','Download'],'plus':['যোগ করুন','Add'],'save':['সেভ','Save'],'check':['ঠিক আছে','Confirm'],'x':['বন্ধ','Close'],'refresh-cw':['রিফ্রেশ','Refresh'],'share-2':['শেয়ার','Share'],'qr-code':['QR কোড','QR code']};
  const EM={'🗑':['মুছুন','Delete'],'✏':['সম্পাদনা','Edit'],'👁':['দেখুন','View'],'🖨':['প্রিন্ট','Print'],'📋':['কপি','Copy'],'↩':['ফেরত','Undo'],'♻':['ফেরান','Restore'],'➕':['যোগ করুন','Add'],'✕':['বন্ধ','Close']};
  const EMO=/^[\p{Extended_Pictographic}️‍\s]+$/u;
  function mark(root){
    (root||document).querySelectorAll('button.btn:not([data-ui]),button.icon-btn:not([data-ui])').forEach(b=>{
      const txt=(b.textContent||'').trim(),svgs=b.querySelectorAll(':scope>svg.adm-ic'),onlyIcon=!txt&&svgs.length===1&&b.children.length===1;
      const emojiOnly=txt&&txt.length<=4&&EMO.test(txt)&&!b.children.length;
      if(!emojiOnly)b.dataset.ui='1';
      if(onlyIcon||emojiOnly){
        if(b.classList.contains('btn'))b.classList.add('ui-ic');
        if(!b.getAttribute('aria-label')){
          let n=b.getAttribute('title');
          if(!n&&onlyIcon){const m=NAME[svgs[0].getAttribute('data-ic')];if(m)n=L(m[0],m[1]);}
          if(!n&&emojiOnly){const m=EM[txt.replace(/\uFE0F/g,'').trim()];if(m)n=L(m[0],m[1]);}
          if(n){b.setAttribute('aria-label',n);if(!b.title)b.title=n;}
        }
      }
    });
  }
  let t=null;const sched=()=>{if(t)return;t=setTimeout(()=>{t=null;try{mark();}catch(e){console.error(e);}},120);};
  new MutationObserver(sched).observe(document.body,{childList:true,subtree:true});
  document.addEventListener('DOMContentLoaded',()=>mark());mark();

  /* রিপল */
  document.addEventListener('pointerdown',e=>{
    if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    const b=e.target.closest&&e.target.closest('.btn,.icon-btn');if(!b||b.disabled)return;
    let w=b.querySelector(':scope>.ui-rw');if(!w){w=document.createElement('span');w.className='ui-rw';w.setAttribute('aria-hidden','true');b.appendChild(w);}
    const r=b.getBoundingClientRect(),d=Math.max(r.width,r.height)*2,s=document.createElement('span');s.className='ui-rip';
    s.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;w.appendChild(s);setTimeout(()=>s.remove(),650);
  },{passive:true});

  /* সেভ/ফেরান ইত্যাদি সফল হলে সবুজ পালস: toast 'success' এলে সর্বশেষ চাপা বাটনে */
  let last=null;document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.btn');if(b)last={b,t:Date.now()};},true);
  const ot=window.toast;
  if(typeof ot==='function')window.toast=function(msg,type){
    try{if(type==='success'&&last&&Date.now()-last.t<2500&&document.body.contains(last.b)){const b=last.b;b.classList.remove('ui-ok');void b.offsetWidth;b.classList.add('ui-ok');setTimeout(()=>b.classList.remove('ui-ok'),700);}}catch(e){}
    return ot.apply(this,arguments);
  };
})();
