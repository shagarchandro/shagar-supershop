// ══════════════════════════════════════
//  ⚡ পারফরম্যান্স v186: স্ক্রিনের অনেক নিচের হোম রেইল স্ক্রল করে কাছে এলে রেন্ডার (শুরুর লোড হালকা)
// ══════════════════════════════════════
(function(){
  if(!('IntersectionObserver' in window)||typeof window._renderRail!=='function') return;
  const orig=window._renderRail,pending=new Map(),done=new Set();
  const io=new IntersectionObserver(es=>{
    es.forEach(e=>{
      if(!e.isIntersecting) return;
      const id=e.target.id,a=pending.get(id);io.unobserve(e.target);
      if(a){pending.delete(id);run(id,a);}
    });
  },{rootMargin:'800px 0px'});
  function run(id,a){
    done.add(id);orig.apply(null,a);const s0=document.getElementById(a[1]);if(s0)s0.style.minHeight='';
    try{
      if(id==='newestWrap') document.querySelectorAll('#newestStrip .product-card').forEach(c=>{if(!c.querySelector('.new-tag'))(c.querySelector('.product-img')||c).insertAdjacentHTML('beforeend','<span class="new-tag">নতুন</span>');});
      if(typeof syncCardActions==='function') syncCardActions();
    }catch(e){}
  }
  window._renderRail=function(wrapId,stripId,list){
    const w=document.getElementById(wrapId);
    if(!w||done.has(wrapId)||!list||!list.length||w.dataset.noLazy) return orig.apply(this,arguments);
    const wasHidden=w.style.display==='none';
    if(wasHidden){w.style.display='';}
    const r=w.getBoundingClientRect();
    if(r.top<window.innerHeight+800||r.height===0&&false){done.add(wrapId);return orig.apply(this,arguments);}
    // দূরে: তালিকা মনে রাখি, কাছে এলে আঁকি; জায়গা ধরে রাখতে হালকা প্লেসহোল্ডার
    const strip=document.getElementById(stripId);
    if(strip&&!strip.firstChild){strip.style.minHeight='260px';}
    pending.set(wrapId,Array.from(arguments));
    io.observe(w);
  };
})();
