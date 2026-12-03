// ══════════════════════════════════════
//  🛒❤️👤 কার্ট, উইশলিস্ট ও ক্রেতার প্রোফাইল আপডেট
// ══════════════════════════════════════
function _acPic(p){return p.img?`<img src="${_esc(p.img)}" alt="" loading="lazy">`:`<span>${_esc(p.icon||'📦')}</span>`;}

// ── কার্ট: ফ্রি ডেলিভারির প্রগ্রেস, সাশ্রয়, কার্ট খালি করুন ──
function clearCart(){
  if(!cart.length) return;
  confirm2('কার্টের সব পণ্য সরাবেন?',()=>{cart=[];updateCartUI();},'হ্যাঁ, সরান','btn-danger');
}
(function(){
  const orig=window.updateCartUI;
  window.updateCartUI=function(){
    const r=orig.apply(this,arguments);
    try{
      const list=$('cartItemsList');if(!list) return r;
      list.querySelectorAll('.cart-ext').forEach(e=>e.remove());
      if(!cart.length){
        const sug=shopProducts().filter(p=>p.stock>0&&!hasVariants(p)).slice(0,3);
        if(sug.length) list.insertAdjacentHTML('beforeend',`<div class="cart-ext cart-sug"><h5>এগুলো দেখতে পারেন</h5>${sug.map(p=>`<button type="button" data-id="${_esc(p.id)}" onclick="addToCart(this.dataset.id)"><i>${_acPic(p)}</i><span>${_esc(p.name)}</span><b>${_money(p.price)}</b><em>+</em></button>`).join('')}</div>`);
        return r;
      }
      const sub=cart.reduce((s,i)=>s+i.price*i.qty,0);
      let save=0;cart.forEach(i=>{const p=DB.products.find(x=>x.id===i.productId);if(p&&p.mrp>p.price) save+=(p.mrp-p.price)*i.qty;});
      const ff=sfFreeFrom();
      let top='';
      if(ff){
        const pct=Math.min(100,Math.round(sub/ff*100));
        top+=`<div class="cart-ext cart-prog"><p>${sub>=ff?'🎉 ডেলিভারি চার্জ ফ্রি!':`আর <b>${_money(ff-sub)}</b> কিনলে ডেলিভারি ফ্রি`}</p><div role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></div></div>`;
      }
      list.insertAdjacentHTML('afterbegin',top);
      list.insertAdjacentHTML('beforeend',`<div class="cart-ext cart-tools">${save>0?`<span class="cart-save">💚 আপনার মোট সাশ্রয় ${_money(save)}</span>`:'<span></span>'}<button type="button" onclick="clearCart()">কার্ট খালি করুন</button></div>`);
    }catch(e){console.error(e);}
    return r;
  };
})();

// ── উইশলিস্ট ──
function wishAddAll(){
  let n=0;
  wishlist.map(id=>DB.products.find(p=>p.id===id)).filter(p=>shopVisible(p)&&p.stock>0&&!hasVariants(p)).forEach(p=>{if(addToCart(p.id,true)) n++;});
  if(n){toast(`${n}টি পণ্য কার্টে যোগ হয়েছে`,'success');closeModal();toggleCart();}
  else toast('কার্টে দেওয়ার মতো পণ্য নেই','warn');
}
function wishClear(){wishlist.length=0;save(KEYS.wishlist,wishlist);renderWishlistBadge();renderShop();openWishlist();}
window.openWishlist=function(){
  const items=wishlist.map(pid=>DB.products.find(p=>p.id===pid)).filter(shopVisible);
  const body=items.length?`<div class="wl-grid">${items.map(p=>{
    const inStock=p.stock>0,off=inStock?_off(p):0,pct=off?Math.round(off/p.mrp*100):0;
    return `<article class="wl-card${inStock?'':' out'}">
      <button type="button" class="wl-pic" data-id="${_esc(p.id)}" onclick="closeModal();openProductQuickView(this.dataset.id)" aria-label="${_esc(p.name)} বিস্তারিত">${_acPic(p)}${pct?`<em>${pct}% ছাড়</em>`:''}${inStock?'':'<em class="o">স্টক শেষ</em>'}</button>
      <button type="button" class="wl-x" data-id="${_esc(p.id)}" onclick="toggleWishlist(this.dataset.id);openWishlist()" aria-label="উইশলিস্ট থেকে বাদ দিন">✕</button>
      <h4>${_esc(p.name)}</h4>
      <div class="wl-price"><b>${_money(p.price)}</b>${off?`<s>${_money(p.mrp)}</s>`:''}</div>
      <button type="button" class="wl-add" ${inStock?'':'disabled'} data-id="${_esc(p.id)}" onclick="addToCart(this.dataset.id)">${inStock?'🛒 কার্টে যোগ':'স্টক নেই'}</button>
    </article>`;}).join('')}</div>`
    :`<div class="empty-state"><div class="ei">🤍</div><p>উইশলিস্ট খালি</p><p style="font-size:12px;color:var(--text2)">পছন্দের পণ্যে ❤️ চাপুন</p></div>`;
  openModal(`❤️ আমার উইশলিস্ট (${items.length})`,body,items.length?`<button class="btn btn-ghost" onclick="wishClear()">সব মুছুন</button><button class="btn btn-primary" onclick="wishAddAll()">সব কার্টে দিন</button>`:`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>`);
};

// ── ক্রেতার প্রোফাইল ও অর্ডারের তালিকা ──
function _myAll(){
  if(!currentCust) return [];
  return [...DB.orders,...DB.sales].filter(o=>o.custPhone===currentCust.phone||o.custName===currentCust.name);
}
(function(){
  const sp=window.showMyProfile;
  window.showMyProfile=function(){
    const r=sp.apply(this,arguments);
    try{
      if(!currentCust) return r;
      const all=_myAll(),spend=all.reduce((s,o)=>s+(o.total||0),0);
      const tier=window.tierBadgeHtml?tierBadgeHtml(spend,'12px'):'';
      const body=$('modalBody');
      body.insertAdjacentHTML('afterbegin',`<div class="pf-head">
        <span class="pf-av" aria-hidden="true" data-no-i18n>${_esc((currentCust.name||'?').trim().charAt(0).toUpperCase())}</span>
        <div><b data-no-i18n>${_esc(currentCust.name||'')}</b><span>${_esc(currentCust.phone||'')}</span>${tier?`<div class="pf-tier">${tier}</div>`:''}</div>
      </div>
      <div class="pf-stats"><div><b>${all.length}</b><span>মোট অর্ডার</span></div><div><b>${_money(spend)}</b><span>মোট কেনাকাটা</span></div><div><b>${wishlist.length}</b><span>উইশলিস্ট</span></div></div>
      <div class="pf-links"><button type="button" onclick="closeModal();showMyOrders()">📋 আমার অর্ডার</button><button type="button" onclick="closeModal();openWishlist()">❤️ উইশলিস্ট</button><button type="button" onclick="closeModal();window.openTrackOrder&&openTrackOrder()">🔎 ট্র্যাক করুন</button></div>`);
    }catch(e){console.error(e);}
    return r;
  };
  const so=window.showMyOrders;
  window.showMyOrders=function(){
    const r=so.apply(this,arguments);
    try{
      const items=[...document.querySelectorAll('#modalBody .order-history-item')];
      if(!items.length) return r;
      const grp=o=>o.status==='Cancelled'?'x':o.status==='Delivered'?'d':'a';
      items.forEach(el=>{
        const id=(el.querySelector('.oh-id')||{}).textContent;
        const o=DB.orders.find(x=>x.id===id);if(!o) return;
        el.dataset.g=grp(o);
        const bar=el.lastElementChild;
        if(bar&&o.status!=='Cancelled') bar.insertAdjacentHTML('beforeend',`<button class="btn btn-primary btn-sm" data-id="${_esc(o.id)}" onclick="reorderOne(this.dataset.id)">🔁 আবার অর্ডার</button>`);
      });
      const cnt=g=>items.filter(e=>e.dataset.g===g).length;
      $('modalBody').insertAdjacentHTML('afterbegin',`<div class="oh-filter" role="group" aria-label="অর্ডার ফিল্টার">${[['all','সব',items.length],['a','চলমান',cnt('a')],['d','পৌঁছেছে',cnt('d')],['x','বাতিল',cnt('x')]].map(([k,l,n],i)=>`<button type="button" data-k="${k}" aria-pressed="${i===0}" onclick="ohFilter(this)">${l} <i>${n}</i></button>`).join('')}</div>`);
    }catch(e){console.error(e);}
    return r;
  };
})();
function ohFilter(btn){
  const k=btn.dataset.k;
  btn.parentElement.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===btn));
  document.querySelectorAll('#modalBody .order-history-item').forEach(e=>{e.hidden=!(k==='all'||e.dataset.g===k);});
}
function reorderOne(id){
  const o=DB.orders.find(x=>x.id===id);if(!o) return;
  let n=0;
  (o.items||[]).forEach(i=>{
    if(i.bundle||String(i.productId).startsWith('bundle:')) return;
    const p=DB.products.find(x=>x.id===i.productId);
    if(!shopVisible(p)||p.stock<1) return;
    for(let k=0;k<i.qty;k++){if(addToCart(i.productId,true,i.variant||'')) n++; else break;}
  });
  if(n){closeModal();toast('পণ্যগুলো কার্টে যোগ হয়েছে','success');toggleCart();}
  else toast('এই পণ্যগুলো এখন স্টকে নেই','warn');
}
