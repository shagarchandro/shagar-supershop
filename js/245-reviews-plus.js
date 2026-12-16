/* ══ ক্রেতার রিভিউ (স্টোর) v221: সুপারিশের হার, যাচাইকৃত ক্রেতা, রেটিং-রঙ, "আরও পড়ুন", অ্যানিমেশন ══ */
(function(){
  'use strict';
  const L=(b,e)=>window.LANG==='en'?e:b;
  const bn=n=>window.LANG==='en'?String(n):String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
  const reduce=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

  function chips(){
    let pub=[];try{pub=_rvPublic();}catch(e){}
    if(!pub.length)return '';
    const good=pub.filter(r=>_rvRating(r)>=4).length,pc=Math.round(good/pub.length*100);
    const ver=pub.filter(r=>{try{return _rvBought(r.custId,r.productId);}catch(e){return false;}}).length;
    const rep=pub.filter(r=>r.reply).length;
    const c=(ic,t,cls)=>`<span class="rvx-c ${cls||''}"><i aria-hidden="true">${ic}</i>${t}</span>`;
    return `<div class="rvx-chips">${c('👍',`<b>${bn(pc)}%</b> ${L('ক্রেতা সুপারিশ করেন','of customers recommend us')}`,pc>=80?'g':'')}${ver?c('✔',`<b>${bn(ver)}</b> ${L('জন যাচাইকৃত ক্রেতা','verified buyers')}`):''}${rep?c('💬',`<b>${bn(rep)}</b> ${L('টিতে দোকানের উত্তর','shop replies')}`):''}</div>`;
  }
  function decorate(root){
    if(!root)return;
    const sm=root.querySelector('.rv-summary');
    if(sm&&!root.querySelector('.rvx-chips'))sm.insertAdjacentHTML('afterend',chips());
    root.querySelectorAll('.rv-card').forEach((c,i)=>{
      if(c.dataset.x)return;c.dataset.x='1';
      const st=c.querySelector('.rv-rate');const n=st?(st.querySelectorAll('[style*="f5a623"]').length):0;
      c.dataset.r=n>=4?'hi':n===3?'mid':'lo';
      const t=c.querySelector('.rv-text');
      if(t&&t.textContent.length>140){t.classList.add('rvx-clamp');t.insertAdjacentHTML('afterend',`<button type="button" class="rvx-more" aria-expanded="false" onclick="rvxMore(this)">${L('আরও পড়ুন','Read more')}</button>`);}
      if(!reduce()){c.classList.add('rvx-in');c.style.setProperty('--i',Math.min(i,8));}
    });
  }
  window.rvxMore=function(b){const t=b.previousElementSibling,o=t.classList.toggle('rvx-clamp')===false;b.textContent=o?L('কম দেখুন','Show less'):L('আরও পড়ুন','Read more');b.setAttribute('aria-expanded',o);};
  const a=window.renderReviewsPage;
  if(typeof a==='function')window.renderReviewsPage=function(){const r=a.apply(this,arguments);try{decorate(document.getElementById('reviewsPage'));}catch(e){console.error(e);}return r;};
  const h=window.renderHomeReviews;
  if(typeof h==='function')window.renderHomeReviews=function(){const r=h.apply(this,arguments);try{decorate(document.getElementById('homeReviews'));}catch(e){console.error(e);}return r;};
  try{decorate(document.getElementById('homeReviews'));}catch(e){}
})();
