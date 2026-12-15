/* ══ স্টোর পলিশ (v211): কার্টে ওড়ার অ্যানিমেশন, উইশলিস্ট হার্ট পপ, সেকশন স্ক্রল-রিভিল, স্ক্রল প্রগ্রেস বার, স্মুথ থিম বদল ══ */
(function(){
  'use strict';
  const reduce=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ── কার্টে ওড়া ── */
  let last=null;
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button,[onclick]');if(!b)return;
    const r=b.getBoundingClientRect(),card=b.closest('.product-card,.po-card,[class*=card]'),th=card&&card.querySelector('img,.pc-emoji,[class*=pc-img],[class*=emoji]');
    last={b,t:Date.now(),r,img:th&&th.tagName==='IMG'?(th.currentSrc||th.src):'',txt:th&&th.tagName!=='IMG'?th.textContent.trim().slice(0,2):''};},true);
  function target(){
    const vis=el=>{if(!el)return false;const r=el.getBoundingClientRect();return r.width>0&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth;};
    const f=document.getElementById('floatCart');return vis(f)?f:(document.getElementById('cartBtn')||f);
  }
  function bump(){
    [document.getElementById('floatCart'),document.getElementById('cartBtn'),document.getElementById('cartCount')].forEach(el=>{if(!el)return;el.classList.remove('ui-bump');void el.offsetWidth;el.classList.add('ui-bump');setTimeout(()=>el.classList.remove('ui-bump'),700);});
  }
  function fly(L){
    const to=target();if(!to){return;}
    if(reduce()||!L||!L.r||!L.r.width){bump();return;}
    const a=L.r,b=to.getBoundingClientRect();
    if(!b.width){bump();return;}
    const el=document.createElement('div');el.className='ui-fly';el.setAttribute('aria-hidden','true');
    if(L.img)el.style.backgroundImage=`url("${L.img}")`;else el.textContent=L.txt||'🛒';
    const sx=a.left+a.width/2-23,sy=a.top+a.height/2-23,ex=b.left+b.width/2-23,ey=b.top+b.height/2-23;
    el.style.left=sx+'px';el.style.top=sy+'px';document.body.appendChild(el);
    const mx=(sx+ex)/2,my=Math.min(sy,ey)-70;
    const an=el.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${mx-sx}px,${my-sy}px) scale(.85)`,opacity:1,offset:.5},{transform:`translate(${ex-sx}px,${ey-sy}px) scale(.25)`,opacity:.4}],{duration:720,easing:'cubic-bezier(.45,.05,.55,.95)'});
    an.onfinish=()=>{el.remove();bump();};an.oncancel=()=>el.remove();
  }
  const oa=window.addToCart;
  if(typeof oa==='function')window.addToCart=function(pid,silent){
    const r=oa.apply(this,arguments);
    try{if(r!==false&&!silent&&last&&Date.now()-last.t<600&&/addToCart|pc-add|pc-qty|plus|\+/.test((last.b.getAttribute('onclick')||'')+last.b.className+last.b.textContent))fly(last);else if(r!==false&&!silent)bump();}catch(e){console.error(e);}
    return r;
  };

  /* ── হার্ট পপ ── */
  const ow=window.toggleWishlist;
  if(typeof ow==='function')window.toggleWishlist=function(pid){
    const r=ow.apply(this,arguments);
    setTimeout(()=>{try{document.querySelectorAll('.pc-wish').forEach(b=>{if(b.dataset.id===String(pid)&&b.getAttribute('aria-pressed')==='true'){b.classList.remove('ui-heart');void b.offsetWidth;b.classList.add('ui-heart');}});}catch(e){}},40);
    return r;
  };

  /* ── সেকশন স্ক্রল-রিভিল (ফোল্ডের নিচের সেকশন শুধু) ── */
  function reveal(){
    if(reduce()||!('IntersectionObserver' in window))return;
    const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('ui-in');io.unobserve(en.target);}}),{threshold:.08,rootMargin:'0px 0px -40px 0px'});
    document.querySelectorAll('#storeMain>section,#storeMain>.trust-badges-bar,#homeSections>section').forEach(el=>{
      if(el.dataset.rev)return;el.dataset.rev='1';
      if(el.getBoundingClientRect().top<innerHeight)return;
      el.classList.add('ui-rev');io.observe(el);setTimeout(()=>el.classList.add('ui-in'),9000);
    });
  }
  setTimeout(reveal,900);setTimeout(reveal,2500);
  new MutationObserver(()=>{clearTimeout(reveal._t);reveal._t=setTimeout(reveal,400);}).observe(document.getElementById('storeMain')||document.body,{childList:true});

  /* ── স্ক্রল প্রগ্রেস ── */
  const bar=document.createElement('div');bar.id='uiProg';bar.setAttribute('aria-hidden','true');document.body.appendChild(bar);
  let tick=false;const upd=()=>{tick=false;const h=document.documentElement.scrollHeight-innerHeight;bar.style.transform=`scaleX(${h>20?Math.min(1,scrollY/h):0})`;};
  addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(upd);}},{passive:true});

  /* ── থিম বদলে স্মুথ ট্রানজিশন ── */
  const ot=window.toggleTheme;
  if(typeof ot==='function')window.toggleTheme=function(){
    document.body.classList.add('ui-theme-t');
    const r=ot.apply(this,arguments);setTimeout(()=>document.body.classList.remove('ui-theme-t'),500);return r;
  };
})();
