// ══════════════════════════════════════
//  🦶 ফুটার: সঠিক পেমেন্ট মাধ্যম, ডেলিভারি তথ্য, ম্যাপ লিংক, অ্যাপ ইনস্টল, উপরে যান
// ══════════════════════════════════════
let _ftCanInstall=false;
window.addEventListener('beforeinstallprompt',()=>{_ftCanInstall=true;const b=$('ftInstall');if(b) b.hidden=false;});
window.addEventListener('appinstalled',()=>{_ftCanInstall=false;const b=$('ftInstall');if(b) b.hidden=true;});
function renderFooterExtras(){
  const f=$('siteFooter');if(!f) return;
  const s=DB.settings||{};
  // ১) পেমেন্ট মাধ্যম: চেকআউটের সাথে মিল রেখে
  const pay=f.querySelector('.footer-pay-icons');
  if(pay&&!pay.dataset.v34){
    pay.dataset.v34='1';
    pay.innerHTML=`<b>পেমেন্ট (পণ্য হাতে পেয়ে)</b>${PAY_METHODS.map(m=>`<span class="pay-chip"><span aria-hidden="true">${m.ic}</span> ${m.id==='COD'?_esc(m.label):`<span data-no-i18n>${window.LANG==='en'?m.id:_esc(m.label)}</span>`}</span>`).join('')}`;
  }
  // ২) ডেলিভারি তথ্যের স্ট্রিপ
  let st=$('ftDelivery');
  if(!st){
    st=document.createElement('div');st.id='ftDelivery';
    const grid=f.querySelector('.footer-grid');if(grid) grid.insertAdjacentElement('afterend',st);
  }
  const ff=sfFreeFrom();
  st.innerHTML=`<span class="ftd-h"><span aria-hidden="true">🚚</span> ডেলিভারি</span>`+
    sfAreas().map(a=>`<span class="ftd-i">${_esc(a.name)}: <b>${Number(a.charge)?_money(Number(a.charge)):'ফ্রি'}</b></span>`).join('')+
    (ff?`<span class="ftd-i hl">${_money(ff)}+ কিনলে <b>ফ্রি</b></span>`:'');
  // ৩) ঠিকানায় ম্যাপ লিংক
  const addr=(s.addr||'').trim(),li=$('footerAddr');
  if(li&&addr){
    const v=li.querySelector('.ft-val');
    if(v&&!v.querySelector('.ft-map')) v.insertAdjacentHTML('beforeend',` <a class="ft-map" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addr)}">ম্যাপে দেখুন</a>`);
  }
  // ৪) অ্যাপ ইনস্টল বাটন (ব্রাউজার সাপোর্ট করলে)
  const soc=$('footerSocial');
  if(soc&&!$('ftInstall')){
    const b=document.createElement('button');b.type='button';b.id='ftInstall';b.hidden=!_ftCanInstall;
    b.innerHTML='<span aria-hidden="true">📲</span> অ্যাপ ইনস্টল করুন';
    b.onclick=()=>{window._triggerPWAInstall&&window._triggerPWAInstall();};
    soc.insertAdjacentElement('afterend',b);
  }
  // ৫) নিচের লাইন
  const bot=f.querySelector('.footer-bottom');
  if(bot&&!$('ftTop')){
    const t=document.createElement('button');t.type='button';t.id='ftTop';t.innerHTML='<span aria-hidden="true">↑</span> উপরে যান';
    t.onclick=()=>window.scrollTo({top:0,behavior:'smooth'});
    bot.appendChild(t);
  }
}
(function(){
  const orig=window.renderShop;
  window.renderShop=function(){const r=orig.apply(this,arguments);try{renderFooterExtras();}catch(e){console.error(e);}return r;};
  document.addEventListener('DOMContentLoaded',()=>setTimeout(()=>{try{renderFooterExtras();}catch(e){}},0));
})();
