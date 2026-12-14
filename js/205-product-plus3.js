// ══════════════════════════════════════
//  🛍️ পণ্য বিস্তারিত v179: দাম কমার চিপ, সাপ্তাহিক বিক্রির প্রমাণ, ছবিতে সোয়াইপ ও কাউন্টার,
//     "সব একসাথে কার্টে" বান্ডল বাটন
// ══════════════════════════════════════
(function(){
  const L=(b,e)=>window.LANG==='en'?e:b;
  const bn=n=>window.LANG==='en'?String(n):String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
  function weekSold(pid){
    let n=0;const lim=Date.now()-7*864e5;
    [...(DB.sales||[]),...(DB.orders||[])].forEach(s=>{
      if(s.status==='Cancelled') return;const t=new Date(s.time).getTime();if(!(t>=lim)) return;
      (s.items||[]).forEach(i=>{if(i.productId===pid||i.id===pid) n+=(+i.qty||1);});
    });
    return n;
  }
  function drop(p){
    const h=(p.priceHistory||[]).slice().reverse().find(x=>+x.newPrice<+x.oldPrice&&+x.newPrice===+p.price);
    if(!h) return null;
    const t=new Date(h.date||h.time||0).getTime();if(!t||Date.now()-t>21*864e5) return null;
    return {by:+h.oldPrice-+h.newPrice,old:+h.oldPrice,t};
  }
  function decorate(pid){
    const p=DB.products.find(x=>x.id===pid);if(!p||!document.querySelector('#modalBody .pv-info')) return;
    const body=document.getElementById('modalBody');
    if(body.querySelector('.pq3-chips')) return;
    const chips=[];
    const d=drop(p);if(d) chips.push(`<span class="pq3-c dn" data-no-i18n>📉 ${L('দাম কমেছে','Price dropped')} ${fmt(d.by)}</span>`);
    const n=weekSold(pid);if(n>=2) chips.push(`<span class="pq3-c hot" data-no-i18n>🔥 ${L('গত ৭ দিনে','Last 7 days:')} ${bn(n)} ${L('টি বিক্রি','sold')}</span>`);
    const pb=body.querySelector('.pv-pricebox');
    if(chips.length&&pb) pb.insertAdjacentHTML('afterend',`<div class="pq3-chips">${chips.join('')}</div>`);
    // সোয়াইপ গ্যালারি
    const thumbs=[...body.querySelectorAll('.pv-thumbs button')];
    const pic=body.querySelector('.pv-media');
    if(thumbs.length>1&&pic&&!pic.querySelector('.pq3-ct')){
      const idx=()=>Math.max(0,thumbs.findIndex(b=>b.getAttribute('aria-pressed')==='true'));
      const ct=document.createElement('span');ct.className='pq3-ct';ct.setAttribute('aria-hidden','true');pic.appendChild(ct);
      const upd=()=>{ct.textContent=`${bn(idx()+1)}/${bn(thumbs.length)}`;};upd();
      const go=d=>{const i=(idx()+d+thumbs.length)%thumbs.length;pvThumb(thumbs[i]);upd();};
      thumbs.forEach(b=>b.addEventListener('click',()=>setTimeout(upd,0)));
      let x0=null,y0=null;
      pic.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY;},{passive:true});
      pic.addEventListener('touchend',e=>{if(x0==null) return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.5) go(dx<0?1:-1);},{passive:true});
      pic.insertAdjacentHTML('beforeend',`<button type="button" class="pq3-ar l" aria-label="${L('আগের ছবি','Previous image')}">‹</button><button type="button" class="pq3-ar r" aria-label="${L('পরের ছবি','Next image')}">›</button>`);
      pic.querySelector('.pq3-ar.l').onclick=e=>{e.stopPropagation();go(-1);};pic.querySelector('.pq3-ar.r').onclick=e=>{e.stopPropagation();go(1);};
    }
    // বান্ডল বাটন
    const fb=body.querySelector('.sp-fbt');
    if(fb&&!fb.querySelector('.pq3-bun')){
      const ids=[...fb.querySelectorAll('.sp-fb button[data-id]')].map(b=>b.dataset.id);
      const ps=ids.map(i=>DB.products.find(x=>x.id===i)).filter(x=>x&&x.stock>0&&!(typeof hasVariants==='function'&&hasVariants(x)));
      const me=(p.stock>0&&!(typeof hasVariants==='function'&&hasVariants(p)))?[p]:[];
      const all=[...me,...ps];
      if(all.length>=2){const tot=all.reduce((s,x)=>s+(+x.price||0),0);
        fb.insertAdjacentHTML('beforeend',`<button type="button" class="pq3-bun" data-ids="${all.map(x=>_esc(x.id)).join(',')}" onclick="pq3Bundle(this)">🛒 ${L('সবগুলো কার্টে নিন','Add all to cart')} <b data-no-i18n>${fmt(tot)}</b> <small>(${bn(all.length)}${L('টি পণ্য',' items')})</small></button>`);}
    }
  }
  window.pq3Bundle=function(b){
    const ids=(b.dataset.ids||'').split(',').filter(Boolean);let ok=0;
    ids.forEach(i=>{try{if(addToCart(i,true)!==false) ok++;}catch(e){}});
    toast(ok?L(`${bn(ok)}টি পণ্য কার্টে যোগ হয়েছে ✅`,`${ok} items added to cart ✅`):L('কার্টে যোগ করা যায়নি','Could not add'),ok?'success':'danger');
    try{updateCartUI();}catch(e){}
  };
  const o=window.openProductQuickView;
  window.openProductQuickView=function(pid){const r=o.apply(this,arguments);try{setTimeout(()=>decorate(pid),30);}catch(e){console.error(e);}return r;};
  document.addEventListener('keydown',e=>{});
})();
