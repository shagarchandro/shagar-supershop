/* ══ হোম ব্যানার প্লাস (v216): স্লাইড কাউন্টার, কীবোর্ড তীর, অফার ব্যাজ ══ */
(function(){
  'use strict';
  const L=(b,e)=>window.LANG==='en'?e:b;
  const bn=n=>window.LANG==='en'?String(n):String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
  function count(){
    const s=document.getElementById('slider'),t=document.getElementById('slideTrack');if(!s||!t)return;
    let c=s.querySelector('.bx-count');if(!c){c=document.createElement('div');c.className='bx-count';c.setAttribute('aria-hidden','true');c.setAttribute('data-no-i18n','');s.appendChild(c);}
    const i=[...t.children].findIndex(x=>x.classList.contains('is-active'));
    c.textContent=bn(i+1)+' / '+bn(t.children.length);c.classList.remove('tick');void c.offsetWidth;c.classList.add('tick');
  }
  function badges(){
    document.querySelectorAll('#slideTrack .slide-offer .slide-copy').forEach(c=>{
      if(c.querySelector('.bx-live'))return;c.insertAdjacentHTML('afterbegin',`<span class="bx-live"><i></i>${L('অফার চলছে','Offer is live')}</span>`);
    });
  }
  const g=window.goSlide;
  if(typeof g==='function')window.goSlide=function(){const r=g.apply(this,arguments);try{badges();count();}catch(e){console.error(e);}return r;};
  const s=document.getElementById('slider');
  if(s){
    s.setAttribute('role','region');s.setAttribute('aria-roledescription','carousel');
    s.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();stepSlide(-1);}else if(e.key==='ArrowRight'){e.preventDefault();stepSlide(1);}});
  }
  try{badges();count();}catch(e){}
})();
