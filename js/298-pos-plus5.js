/* ══ POS প্লাস ৫ (v275): নতুন যোগ হওয়া আইটেম তালিকায় দৃশ্যমান ও হালকা হাইলাইট ══ */
(function(){
  'use strict';
  let last=0;
  function after(){
    const box=document.getElementById('posBillItems');if(!box)return;
    const rows=box.querySelectorAll('.pos-bill-item'),n=rows.length;
    if(n>last&&n>0){
      const row=rows[n-1];
      try{box.scrollTo({top:box.scrollHeight,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});}catch(e){box.scrollTop=box.scrollHeight;}
      row.classList.remove('psy-new');void row.offsetWidth;row.classList.add('psy-new');
    }
    last=n;
  }
  /* পেজের উপরের অংশের উচ্চতা মেপে বিল প্যানেল ভিউপোর্টে ঠিকভাবে বসানো */
  function fit(){
    const w=document.querySelector('#page-pos .pos-wrap');if(!w||!w.offsetParent)return;
    const top=Math.ceil(w.getBoundingClientRect().top+(window.scrollY||0));
    if(top>0&&top<400)document.documentElement.style.setProperty('--psy-top',top+'px');
  }
  window.addEventListener('resize',fit);
  const ro=window.renderPOS;
  if(typeof ro==='function')window.renderPOS=function(){const r=ro.apply(this,arguments);setTimeout(fit,50);setTimeout(fit,700);return r;};
  setTimeout(fit,1200);
  const o=window.updatePosBill;
  if(typeof o==='function'){
    window.updatePosBill=function(){const r=o.apply(this,arguments);try{after();fit();}catch(e){console.error(e);}return r;};
  }
})();
