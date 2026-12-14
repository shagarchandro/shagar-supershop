// ══════════════════════════════════════
//  ✨ হোম v184: "আপনার জন্য" সাজেশন (দেখা/কার্ট/উইশলিস্ট/আগের অর্ডারের ক্যাটাগরি ধরে),
//     ছবি লেজি-লোড + শিমার, ফুটারে দ্রুত লিংক (প্রশ্নোত্তর, ডেলিভারি, যোগাযোগ)
// ══════════════════════════════════════
(function(){
  const L=(b,e)=>window.LANG==='en'?e:b;
  function ensureRail(){
    if(document.getElementById('foryouWrap')) return true;
    const anchor=document.getElementById('recentWrap');if(!anchor||typeof _railBox!=='function') return false;
    anchor.insertAdjacentHTML('beforebegin',_railBox('foryou',`<h2 id="foryouTitle">${L('আপনার জন্য','For you')}</h2>`));
    return !!document.getElementById('foryouWrap');
  }
  function wishIds(){try{return (typeof wishlist!=='undefined'&&Array.isArray(wishlist)?wishlist:[]).map(x=>typeof x==='string'?x:(x&&x.id)).filter(Boolean);}catch(e){return [];}}
  function renderForYou(){
    if(!ensureRail()) return;
    const w=document.getElementById('foryouWrap');
    const t=document.getElementById('foryouTitle');if(t) t.textContent=L('আপনার জন্য','For you');
    const wt={};const bump=(id,v)=>{const p=DB.products.find(x=>x.id===id);if(p&&p.cat) wt[p.cat]=(wt[p.cat]||0)+v;};
    let sig=0;
    try{(typeof recentIds==='function'?recentIds():[]).forEach(i=>{bump(i,3);sig++;});}catch(e){}
    (typeof cart!=='undefined'?cart:[]).forEach(i=>{bump(i.productId,3);sig++;});
    wishIds().forEach(i=>{bump(i,2);sig++;});
    try{if(window.currentCust&&typeof myOrders==='function') myOrders().forEach(o=>(o.items||[]).forEach(i=>{bump(i.productId||i.id,2);sig++;}));}catch(e){}
    if(!sig){w.style.display='none';return;}
    const have=new Set([...(typeof cart!=='undefined'?cart:[]).map(i=>i.productId)]);
    try{(typeof recentIds==='function'?recentIds():[]).slice(0,4).forEach(i=>have.add(i));}catch(e){}
    const pop={};[...(DB.sales||[]),...(DB.orders||[])].forEach(s=>(s.items||[]).forEach(i=>{const k=i.productId||i.id;pop[k]=(pop[k]||0)+(+i.qty||1);}));
    const all=shopProducts().filter(p=>p.stock>0&&!have.has(p.id));
    const sc=p=>(wt[p.cat]||0)*10+Math.min(20,pop[p.id]||0)+(typeof _off==='function'&&_off(p)>0?3:0);
    const mine=all.filter(p=>wt[p.cat]).sort((a,b)=>sc(b)-sc(a)).slice(0,10);
    const ids=new Set(mine.map(p=>p.id));
    const fill=all.filter(p=>!ids.has(p.id)&&(pop[p.id]||0)>0).sort((a,b)=>sc(b)-sc(a)).slice(0,Math.max(0,8-mine.length));
    const list=[...mine,...fill];
    if(list.length<4){w.style.display='none';return;}
    _renderRail('foryouWrap','foryouStrip',list);
  }
  const o=window.renderRecentRail;
  if(typeof o==='function') window.renderRecentRail=function(){const r=o.apply(this,arguments);try{renderForYou();}catch(e){console.error(e);}return r;};
  const u=window.updateCartUI;
  if(typeof u==='function'){let tm=0;window.updateCartUI=function(){const r=u.apply(this,arguments);clearTimeout(tm);tm=setTimeout(()=>{try{renderForYou();}catch(e){}},400);return r;};}
  // ছবি লেজি-লোড + শিমার
  function lazy(root){
    (root||document).querySelectorAll('.product-card img:not([data-lz]),.shop-strip img:not([data-lz])').forEach(im=>{
      im.dataset.lz='1';if(!im.hasAttribute('loading'))im.loading='lazy';if(!im.hasAttribute('decoding'))im.decoding='async';
      if(!im.complete){im.classList.add('lz-w');const done=()=>im.classList.remove('lz-w');im.addEventListener('load',done,{once:true});im.addEventListener('error',done,{once:true});}
    });
  }
  new MutationObserver(m=>{if(m.some(x=>x.addedNodes.length)) lazy();}).observe(document.body,{childList:true,subtree:true});
  // ফুটার দ্রুত লিংক
  function jump(id){try{goStoreHome();}catch(e){}setTimeout(()=>{const e=document.getElementById(id);if(e)e.scrollIntoView({behavior:'smooth',block:'start'});},250);}
  window.ft9Go=jump;
  const rf=window.refreshFooterAuthLinks;
  if(typeof rf==='function') window.refreshFooterAuthLinks=function(){
    const r=rf.apply(this,arguments);
    try{const fq=document.getElementById('footerQuickLinks');if(fq&&!fq.querySelector('.ft9')){
      fq.insertAdjacentHTML('beforeend',[['faqWrap','❓ '+L('প্রশ্নোত্তর','FAQ')],['deliveryInfo','🚚 '+L('ডেলিভারি তথ্য','Delivery info')],['storeInfo','📍 '+L('যোগাযোগ ও ঠিকানা','Contact & address')]].map(x=>`<li class="ft9"><button type="button" onclick="ft9Go('${x[0]}')">${x[1]}</button></li>`).join(''));}}catch(e){}
    return r;};
  setTimeout(()=>{try{refreshFooterAuthLinks();renderForYou();lazy();}catch(e){}},1400);
})();
