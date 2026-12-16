/* ══ "অর্ডার করবেন যেভাবে" (v217): স্ক্রলে অ্যানিমেশন + অর্ডারের বাটন ══ */
(function(){
  'use strict';
  const L=(b,e)=>window.LANG==='en'?e:b;
  const sec=document.querySelector('.order-section');if(!sec)return;
  [...sec.querySelectorAll('.order-steps li')].forEach((li,i)=>li.style.setProperty('--i',i));
  function cta(){
    const c=document.getElementById('orderCta');if(!c)return;
    const s=(typeof DB!=='undefined'&&DB.settings)||{};
    let h=`<button type="button" class="os-b p" onclick="window.scrollTo({top:0,behavior:'smooth'})">🛍️ ${L('কেনাকাটা শুরু করুন','Start shopping')}</button>`;
    try{
      if(s.whatsapp)h+=`<a class="os-b w" href="https://wa.me/${_esc(waNumber(s.whatsapp))}" target="_blank" rel="noopener">💬 ${L('WhatsApp-এ অর্ডার','Order on WhatsApp')}</a>`;
      else if(s.phone)h+=`<a class="os-b" href="tel:${_esc(String(s.phone).replace(/[^0-9+]/g,''))}">📞 ${L('ফোনে অর্ডার','Order by phone')}</a>`;
    }catch(e){}
    c.innerHTML=h;
  }
  cta();
  const oc=window.renderBanner;if(typeof oc==='function')window.renderBanner=function(){const r=oc.apply(this,arguments);try{cta();}catch(e){}return r;};
  if(!window.matchMedia||!matchMedia('(prefers-reduced-motion: reduce)').matches&&'IntersectionObserver' in window){
    sec.classList.add('os-pre');
    new IntersectionObserver((es,ob)=>{es.forEach(e=>{if(e.isIntersecting){sec.classList.add('os-go');ob.disconnect();}});},{threshold:.2}).observe(sec);
  }
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"মাত্র ৪টি সহজ ধাপে ঘরে বসেই বাজার":"Shop from home in just 4 easy steps","পণ্য হাতে পান":"Receive your order","ডেলিভারির সময় পণ্য দেখে টাকা দিন।":"Pay when your order arrives.","কেনাকাটা শুরু করুন":"Start shopping"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
