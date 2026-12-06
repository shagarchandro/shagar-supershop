/* ══ নেভবার প্লাস (v77) — ক্লিয়ার বাটন, স্ক্রল ছায়া ══ */
function _nbInit(){
  const wrap=document.querySelector('.store-search'),inp=$('shopSearch');if(!wrap||!inp||wrap.dataset.nb)return;wrap.dataset.nb=1;
  inp.insertAdjacentHTML('afterend','<button type="button" id="nbClear" class="nb-clear" aria-label="মুছুন" hidden>✕</button>');
  const upd=()=>{$('nbClear').hidden=!inp.value;};
  $('nbClear').onclick=()=>{inp.value='';onStoreSearch();upd();if(typeof hideSuggestions==='function')hideSuggestions();inp.focus();};
  inp.addEventListener('input',upd);upd();
}
window.addEventListener('load',()=>setTimeout(_nbInit,300));
/* স্ক্রল করলে নেভবারে ছায়া */
(function(){let t=0;window.addEventListener('scroll',()=>{if(t)return;t=requestAnimationFrame(()=>{t=0;document.body.classList.toggle('nb-scrolled',window.scrollY>8);});},{passive:true});})();
