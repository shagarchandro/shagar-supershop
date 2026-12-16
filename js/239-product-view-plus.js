/* ══ পণ্যের বিস্তারিত পেজ প্লাস (v215): রিভিউ সারাংশ, বিবরণ শিরোনাম, জুম, এন্ট্রি অ্যানিমেশন, ফোকাস ঠিক ══ */
(function(){
  'use strict';
  const L=(b,e)=>window.LANG==='en'?e:b;
  const E=s=>_esc(String(s==null?'':s));
  const bn=n=>window.LANG==='en'?String(n):String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
  const reduce=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

  function reviews(pid){
    let list=[];try{list=_rvAll().filter(r=>r.productId===pid&&!r.hidden);}catch(e){}
    if(!list.length)return `<section class="pvx-rv pvx-in"><div class="pvx-h">${L('ক্রেতাদের মতামত','Customer reviews')}</div><div class="pvx-empty"><span aria-hidden="true">💬</span><div><b>${L('এখনো কোনো রিভিউ নেই','No reviews yet')}</b><small>${L('কিনে থাকলে প্রথম রিভিউটি আপনিই দিন।','Bought it? Be the first to review.')}</small></div><button type="button" class="btn btn-ghost btn-sm" data-id="${E(pid)}" onclick="openProductReviews(this.dataset.id)">${L('রিভিউ দিন','Write review')}</button></div></section>`;
    const s=_rvSummary(list),top=_rvSort(list,'new').slice(0,2);
    const bars=[5,4,3,2,1].map(k=>{const c=s.dist[k],pc=s.count?Math.round(c/s.count*100):0;return `<div class="pvx-bar"><span>${bn(k)}★</span><i><u style="--w:${pc}%"></u></i><em>${bn(c)}</em></div>`;}).join('');
    const cards=top.map(r=>`<article class="pvx-rc"><header><i aria-hidden="true">${E(Array.from(String(r.custName||'?').trim())[0]||'?')}</i><div><b data-no-i18n>${E(r.custName||L('ক্রেতা','Customer'))}</b><span>${_starHtml(_rvRating(r),12)}</span></div></header>${r.comment?`<p data-no-i18n>${E(String(r.comment).slice(0,160))}${String(r.comment).length>160?'…':''}</p>`:''}${r.reply?`<p class="pvx-rp"><b>${L('দোকানের উত্তর','Shop reply')}:</b> <span data-no-i18n>${E(String(r.reply).slice(0,100))}</span></p>`:''}</article>`).join('');
    return `<section class="pvx-rv pvx-in"><div class="pvx-h">${L('ক্রেতাদের মতামত','Customer reviews')}</div>
      <div class="pvx-sum"><div class="pvx-avg"><b>${bn(s.avg.toFixed(1))}</b>${_starHtml(s.avg,14)}<small>${bn(s.count)} ${L('টি রিভিউ','reviews')}</small></div><div class="pvx-bars">${bars}</div></div>
      ${cards}<button type="button" class="pvx-all" data-id="${E(pid)}" onclick="openProductReviews(this.dataset.id)">${L('সব রিভিউ দেখুন','See all reviews')} ›</button></section>`;
  }

  function zoom(box){
    const pic=box.querySelector('.pv-pic.zoom'),img=pic&&pic.querySelector('img');if(!img||!window.matchMedia||!matchMedia('(hover:hover)').matches)return;
    pic.addEventListener('mousemove',e=>{const r=pic.getBoundingClientRect();img.style.transformOrigin=((e.clientX-r.left)/r.width*100)+'% '+((e.clientY-r.top)/r.height*100)+'%';img.classList.add('pvx-z');});
    pic.addEventListener('mouseleave',()=>img.classList.remove('pvx-z'));
  }

  function decorate(pid){
    const body=document.getElementById('modalBody'),info=body&&body.querySelector('.pv-info');
    if(!info||info.dataset.pvx)return;info.dataset.pvx='1';
    // শুরুতেই ব্রেডক্রাম্বে কালো ফোকাস-রিং — সরানো
    try{const a=document.activeElement,mb=document.getElementById('modalBox');if(a&&a.closest&&a.closest('.pq-crumb')&&mb){mb.setAttribute('tabindex','-1');mb.focus({preventScroll:true});}}catch(e){}
    const d=info.querySelector('.pv-desc');
    if(d&&!d.previousElementSibling.classList.contains('pvx-h'))d.insertAdjacentHTML('beforebegin',`<div class="pvx-h">${L('বিবরণ','Description')}</div>`);
    const sp=info.querySelector('.pv-specs');
    if(sp&&!sp.previousElementSibling.classList.contains('pvx-h'))sp.insertAdjacentHTML('beforebegin',`<div class="pvx-h">${L('তথ্য','Details')}</div>`);
    const tr=info.querySelector('.pv-trust');
    if(tr)tr.insertAdjacentHTML('beforebegin',reviews(pid));else info.insertAdjacentHTML('beforeend',reviews(pid));
    // ধাপে ধাপে ঢোকা + দাম ও বারের অ্যানিমেশন
    if(!reduce()){[...info.children].forEach((c,i)=>{c.classList.add('pvx-st');c.style.setProperty('--i',Math.min(i,10));});}
    requestAnimationFrame(()=>requestAnimationFrame(()=>info.classList.add('pvx-go')));
    zoom(body);
  }
  const o=window.openProductQuickView;
  if(typeof o==='function')window.openProductQuickView=function(pid){const r=o.apply(this,arguments);try{setTimeout(()=>decorate(pid),90);setTimeout(()=>{const a=document.activeElement,mb=document.getElementById('modalBox');if(a&&a.closest&&a.closest('.pq-crumb')&&mb){mb.setAttribute('tabindex','-1');mb.focus({preventScroll:true});}},500);}catch(e){console.error(e);}return r;};
})();
