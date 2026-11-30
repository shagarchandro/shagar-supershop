// ══════════════════════════════════════
//  SHOP
// ══════════════════════════════════════
let cart=[];
let wishlist=load(KEYS.wishlist)||[];

function filterShopByCat(catId){
  const sel=$('shopCatFilter');
  if(sel){sel.value=catId;renderShop();}
  const grid=$('productGrid');
  if(grid) setTimeout(()=>grid.scrollIntoView({behavior:'smooth',block:'start'}),100);
}
// ══════════════════════════════════════
//  🔥 BEST SELLERS STRIP (shop page)
// ══════════════════════════════════════
function renderBestSellersStrip(){
  const wrap=$('bestSellersWrap'),strip=$('bestSellersStrip');
  if(!wrap||!strip) return;
  const salesCount={};
  (DB.sales||[]).forEach(s=>{
    (s.items||[]).forEach(i=>{salesCount[i.productId]=(salesCount[i.productId]||0)+i.qty;});
  });
  const top=Object.entries(salesCount)
    .map(([pid,qty])=>({p:DB.products.find(x=>x.id===pid),qty}))
    .filter(x=>x.p&&x.p.stock>0)
    .sort((a,b)=>b.qty-a.qty)
    .slice(0,10);
  if(!top.length){wrap.style.display='none';return;}
  wrap.style.display='block';
  strip.innerHTML=top.map(({p,qty})=>_stripCard(p,`${qty}টি বিক্রি`)).join('');
}
function scrollToProduct(pid){
  $('shopSearch').value='';$('shopCatFilter').value='';
  renderShop();
  setTimeout(()=>{
    const card=document.querySelector(`[data-pid="${pid}"]`);
    if(card){card.scrollIntoView({behavior:'smooth',block:'center'});card.style.outline='2px solid var(--accent)';setTimeout(()=>card.style.outline='',1500);}
  },100);
}
// ══════════════════════════════════════
//  ✨ FEATURED PRODUCTS STRIP (shop page)
// ══════════════════════════════════════
function renderFeaturedStrip(){
  const wrap=$('featuredWrap'),strip=$('featuredStrip');
  if(!wrap||!strip) return;
  const list=DB.products.filter(p=>p.featured&&p.stock>0);
  if(!list.length){wrap.style.display='none';return;}
  wrap.style.display='block';
  strip.innerHTML=list.map(p=>_stripCard(p,'')).join('');
}
function _stripCard(p,note){
  return `<button type="button" class="strip-card" data-id="${_esc(p.id)}" onclick="scrollToProduct(this.dataset.id)">
    <span class="strip-img">${p.img?`<img src="${_esc(p.img)}" alt="">`:_esc(p.icon||'📦')}</span>
    <span class="strip-text"><span class="strip-name">${_esc(p.name)}</span><b>${fmt(p.price)}</b>${note?`<small>${note}</small>`:''}</span>
  </button>`;
}
// ══════════════════════════════════════
//  🏆 HERO LIVE STATS (social proof)
// ══════════════════════════════════════
function renderHeroStats(){
  const el=$('heroStats');if(!el)return;
  const totalProducts=DB.products.filter(p=>p.stock>0).length;
  const totalCats=DB.cats.length;
  const custPhones=new Set();
  (DB.sales||[]).forEach(s=>{if(s.custPhone)custPhones.add(s.custPhone);});
  (DB.orders||[]).forEach(o=>{if(o.custPhone)custPhones.add(o.custPhone);});
  const allRatings=(DB.reviews||[]).map(r=>r.rating);
  const avgRating=allRatings.length?(allRatings.reduce((a,b)=>a+b,0)/allRatings.length):0;
  const stats=[
    {num:totalProducts+'+',lbl:'পণ্য'},
    {num:totalCats,lbl:'ক্যাটাগরি'},
    {num:custPhones.size+'+',lbl:'সন্তুষ্ট কাস্টমার'},
  ];
  if(avgRating>0) stats.push({num:avgRating.toFixed(1)+' ★',lbl:`${allRatings.length}টি রিভিউ`});
  el.innerHTML=stats.map(s=>`<div class="hero-stat"><div class="hs-num">${s.num}</div><div class="hs-lbl">${s.lbl}</div></div>`).join('');
}
// HTML-এ বসানোর আগে লেখা নিরাপদ করা
function _esc(v){return String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function setShopCat(id){$('shopCatFilter').value=id;renderShop();}
function renderShopCatChips(active){
  const box=$('shopCatChips');if(!box)return;
  const pos=box.scrollLeft;
  box.innerHTML=[{id:'',name:'সব পণ্য',icon:''},...DB.cats].map(c=>
    `<button type="button" class="cat-chip" aria-pressed="${c.id===active}" data-cat="${_esc(c.id)}" onclick="setShopCat(this.dataset.cat)">${_esc(c.icon||'')} ${_esc(c.name)}</button>`).join('');
  box.scrollLeft=pos;
}
function _productCardHtml(p){
  const c=DB.cats.find(x=>x.id===p.cat)||{};
  const inStock=p.stock>0;
  const low=inStock&&isLowOrOutStock(p);
  const wished=wishlist.includes(p.id);
  const rt=_getProductRating(p.id);
  const id=_esc(p.id),name=_esc(p.name);
  const badge=!inStock?'<span class="pc-badge out">স্টক শেষ</span>'
    :low?`<span class="pc-badge low">মাত্র ${p.stock}টি বাকি</span>`
    :p.featured?'<span class="pc-badge featured">ফিচার্ড</span>':'';
  return `<article class="product-card${inStock?'':' is-out'}" data-pid="${id}">
    <div class="product-img">
      <button type="button" class="pc-media" data-id="${id}" onclick="openProductQuickView(this.dataset.id)" aria-label="${name} — বিস্তারিত দেখুন">
        ${p.img?`<img src="${_esc(p.img)}" alt="" loading="lazy">`:`<span>${_esc(p.icon||'📦')}</span>`}
      </button>
      ${badge}
      <button type="button" class="pc-wish" data-id="${id}" onclick="toggleWishlist(this.dataset.id)" aria-pressed="${wished}" aria-label="উইশলিস্টে যোগ বা বাদ দিন">${wished?'❤️':'🤍'}</button>
    </div>
    <div class="product-info">
      <div class="cat">${_esc(c.icon||'')} ${_esc(c.name||'অন্যান্য')}</div>
      <h3 title="${name}" data-id="${id}" onclick="openProductQuickView(this.dataset.id)">${name}</h3>
      <button type="button" class="pc-rating" data-id="${id}" onclick="openProductReviews(this.dataset.id)">${rt.count?`${_starHtml(rt.avg)} (${rt.count})`:'রিভিউ দিন'}</button>
      <div class="price">${fmt(p.price)} <small>/ ${_esc(p.unit||'পিস')}</small></div>
      <div class="pc-actions">${inStock?`
        <button type="button" class="btn btn-primary" data-id="${id}" onclick="addToCart(this.dataset.id)">🛒 কার্টে যোগ</button>
        <button type="button" class="btn btn-ghost" data-id="${id}" onclick="buyNow(this.dataset.id)">কিনুন</button>`
        :'<button type="button" class="btn btn-ghost" disabled>স্টক শেষ</button>'}
      </div>
    </div>
  </article>`;
}
function renderHomeCats(){
  const box=$('homeCatGrid');if(!box)return;
  const list=DB.cats.map(c=>({c,n:DB.products.filter(p=>p.cat===c.id&&p.active!==false).length})).filter(x=>x.n);
  $('homeCats').hidden=!list.length;
  box.innerHTML=list.map(({c,n})=>`<button type="button" class="home-cat" data-cat="${_esc(c.id)}" onclick="openHomeCat(this.dataset.cat)">
    <span class="home-cat-icon" aria-hidden="true">${_esc(c.icon||'🏷️')}</span>
    <span class="home-cat-text"><b>${_esc(c.name)}</b><small>${n}টি পণ্য</small></span>
  </button>`).join('');
}
function openHomeCat(id){
  $('shopSearch').value='';
  setShopCat(id);
  $('productGrid').scrollIntoView({behavior:'smooth'});
}
function resetShopFilters(){
  $('shopSearch').value='';$('shopSort').value='';
  setShopCat('');
}
function renderShop(){
  const q=$('shopSearch').value.toLowerCase();
  const cat=$('shopCatFilter').value;
  const grid=$('productGrid');
  renderBestSellersStrip();
  renderFeaturedStrip();
  renderHeroStats();
  renderHomeCats();
  // Populate cat filter
  $('shopCatFilter').innerHTML='<option value="">সব ক্যাটাগরি</option>'+DB.cats.map(c=>`<option value="${c.id}">${c.name}</option>`).join('');
  $('shopCatFilter').value=cat;
  renderShopCatChips(cat);
  // Category description banner
  const catDescBanner=$('shopCatDescBanner');
  if(catDescBanner){
    const activeCat=cat?DB.cats.find(c=>c.id===cat):null;
    if(activeCat&&activeCat.desc){
      catDescBanner.style.display='block';
      catDescBanner.innerHTML=`<div style="margin:0 16px 12px;padding:10px 14px;background:${activeCat.color||'var(--accent)'}18;border:1px solid ${activeCat.color||'var(--accent)'}44;border-radius:9px;font-size:12px;color:var(--text2)">${activeCat.icon||'🏷️'} <b style="color:var(--text)">${activeCat.name}</b> — ${activeCat.desc}</div>`;
    }else{catDescBanner.style.display='none';}
  }
  const products=DB.products.filter(p=>{
    if(p.active===false) return false;
    const c=DB.cats.find(x=>x.id===p.cat)||{};
    const tagMatch=(p.tags||[]).some(t=>t.toLowerCase().includes(q));
    return(!q||p.name.toLowerCase().includes(q)||c.name?.toLowerCase().includes(q)||tagMatch)&&(!cat||p.cat===cat);
  });
  const sort=($('shopSort')||{value:''}).value;
  if(sort==='low') products.sort((a,b)=>a.price-b.price);
  else if(sort==='high') products.sort((a,b)=>b.price-a.price);
  else if(sort==='name') products.sort((a,b)=>a.name.localeCompare(b.name,'bn'));
  if(!products.length){grid.innerHTML='<div class="empty-state" style="grid-column:1/-1"><div class="ei">🔍</div><p>কোনো পণ্য পাওয়া যায়নি</p><button type="button" class="btn btn-primary" onclick="resetShopFilters()">সব পণ্য দেখুন</button></div>';return;}
  grid.innerHTML=products.map(p=>_productCardHtml(p)).join('');
  // Update realtime bar
  const rtP=$('rtProductCount');
  if(rtP) rtP.textContent=DB.products.filter(p=>p.stock>0).length;
}

// ══════════════════════════════════════
//  👁️ PRODUCT QUICK VIEW
// ══════════════════════════════════════
function openProductQuickView(pid){
  const p=DB.products.find(x=>x.id===pid);if(!p)return;
  const c=DB.cats.find(x=>x.id===p.cat)||{};
  const inStock=p.stock>0;
  const rt=_getProductRating(p.id);
  openModal(p.name,`
    <div style="display:flex;flex-direction:column;gap:14px">
      <div style="width:100%;height:200px;background:var(--card2);border-radius:10px;display:flex;align-items:center;justify-content:center;overflow:hidden">
        ${p.img?`<img src="${p.img}" style="width:100%;height:100%;object-fit:cover;cursor:zoom-in" onclick="openLightbox('${p.img}')">`:`<span style="font-size:64px">${p.icon||'📦'}</span>`}
      </div>
      <div>
        <div style="font-size:12px;color:${c.color||'var(--text2)'}">${c.icon||''} ${c.name||'অন্যান্য'}</div>
        <div style="font-size:22px;font-weight:900;color:var(--accent);margin-top:4px">${fmt(p.price)} <small style="font-size:13px;font-weight:500;color:var(--text2)">/ ${p.unit||'পিস'}</small></div>
        <div style="margin-top:4px;cursor:pointer" onclick="closeModal();openProductReviews('${p.id}')">${_starHtml(rt.avg,15)} <small style="color:var(--text2);font-size:12px">${rt.count?`(${rt.count}টি রিভিউ)`:'এখনো রিভিউ নেই'}</small></div>
        ${p.desc?`<p style="font-size:13px;color:var(--text2);margin-top:10px;line-height:1.6">${p.desc}</p>`:''}
        <div style="font-size:12px;margin-top:10px;color:var(--text2)">${inStock?`✅ স্টকে আছে — ${p.stock} ${p.unit||'পিস'}`:'⛔ স্টক শেষ'}</div>
      </div>
    </div>
  `,inStock?`<button class="btn btn-ghost" onclick="closeModal();addToCart('${p.id}')">🛒 কার্টে যোগ</button>
     <button class="btn btn-primary" onclick="closeModal();buyNow('${p.id}')">⚡ সরাসরি কিনুন</button>
     <button class="btn btn-whatsapp" onclick="shareProductWhatsApp('${p.id}')" title="কাস্টমারকে পণ্যটি শেয়ার করুন">📤</button>`
    :`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>`);
}
function shareProductWhatsApp(pid){
  const p=DB.products.find(x=>x.id===pid);if(!p)return;
  const s=DB.settings;
  const msg=`🛍️ *${p.name}*\n\n💰 দাম: ${fmt(p.price)} / ${p.unit||'পিস'}\n${p.desc?`📝 ${p.desc}\n\n`:''}${p.stock>0?'✅ স্টকে আছে':'⛔ স্টক শেষ'}\n\n🏪 ${s.name||'SuperShop'}\n📞 ${s.phone||''}`;
  window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`,'_blank');
}

// ══════════════════════════════════════
//  PRODUCT REVIEWS / RATING
// ══════════════════════════════════════
function _getProductRating(pid){
  const list=(DB.reviews||[]).filter(r=>r.productId===pid);
  if(!list.length) return {avg:0,count:0};
  const avg=list.reduce((s,r)=>s+r.rating,0)/list.length;
  return {avg,count:list.length};
}
function _starHtml(avg,size=13){
  const full=Math.round(avg);
  let s='';
  for(let i=1;i<=5;i++) s+=`<span style="font-size:${size}px;color:${i<=full?'#ffd166':'var(--text3)'}">★</span>`;
  return `<span style="white-space:nowrap">${s}</span>`;
}
function openProductReviews(pid){
  const p=DB.products.find(x=>x.id===pid);if(!p)return;
  const list=(DB.reviews||[]).filter(r=>r.productId===pid).sort((a,b)=>b.date.localeCompare(a.date));
  const rt=_getProductRating(pid);
  const myReview=currentCust?list.find(r=>r.custId===currentCust.id):null;
  const formHtml=currentCust?`
    <div style="background:var(--card2);border:1px solid var(--border);border-radius:10px;padding:12px;margin-bottom:14px">
      <div style="font-size:12px;font-weight:600;margin-bottom:8px">${myReview?'✏️ আপনার রিভিউ সম্পাদনা করুন':'⭐ রিভিউ লিখুন'}</div>
      <div id="reviewStarInput" style="font-size:24px;letter-spacing:4px;margin-bottom:8px;cursor:pointer">${[1,2,3,4,5].map(i=>`<span onclick="_setReviewStar(${i})" data-i="${i}" style="color:${myReview&&i<=myReview.rating?'#ffd166':'var(--text3)'}">★</span>`).join('')}</div>
      <textarea id="reviewComment" placeholder="আপনার অভিজ্ঞতা লিখুন (ঐচ্ছিক)" style="width:100%;min-height:60px;background:var(--card);border:1px solid var(--border);color:var(--text);border-radius:8px;padding:8px;font-family:inherit;font-size:12px">${myReview?.comment||''}</textarea>
      <button class="btn btn-primary btn-sm btn-full" style="margin-top:8px" onclick="submitReview('${pid}')">💾 রিভিউ জমা দিন</button>
    </div>`
    :`<div style="background:var(--card2);border:1px solid var(--border);border-radius:10px;padding:12px;margin-bottom:14px;text-align:center;font-size:12px;color:var(--text2)">
      রিভিউ দিতে হলে <a href="#" onclick="closeModal();showCustAuth('login');return false" style="color:var(--accent)">লগইন করুন</a>
    </div>`;
  window._reviewStarSelected=myReview?.rating||0;
  const reviewsHtml=list.length?list.map(r=>`
    <div style="border-bottom:1px solid var(--border);padding:10px 0">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <b style="font-size:13px">${r.custName}</b>
        <span style="font-size:10px;color:var(--text2)">${new Date(r.date).toLocaleDateString('bn-BD')}</span>
      </div>
      <div style="margin:3px 0">${_starHtml(r.rating,13)}</div>
      ${r.comment?`<p style="font-size:12px;color:var(--text2);margin-top:3px">${r.comment}</p>`:''}
    </div>`).join(''):'<p style="text-align:center;color:var(--text2);font-size:12px;padding:16px">এখনো কোনো রিভিউ নেই। প্রথম রিভিউ আপনিই দিন!</p>';
  openModal(`⭐ ${p.name} — রিভিউ`,`
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px">
      <div style="font-size:28px;font-weight:800">${rt.avg.toFixed(1)}</div>
      <div>${_starHtml(rt.avg,16)}<div style="font-size:11px;color:var(--text2)">${rt.count} টি রিভিউ</div></div>
    </div>
    ${formHtml}
    <div>${reviewsHtml}</div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>`);
}
function _setReviewStar(i){
  window._reviewStarSelected=i;
  document.querySelectorAll('#reviewStarInput span').forEach(el=>{
    el.style.color=(+el.dataset.i<=i)?'#ffd166':'var(--text3)';
  });
}
function submitReview(pid){
  if(!currentCust){toast('রিভিউ দিতে লগইন করুন','warn');return;}
  const rating=window._reviewStarSelected||0;
  if(!rating){toast('স্টার রেটিং দিন','warn');return;}
  const comment=($('reviewComment')||{value:''}).value.trim();
  if(!DB.reviews) DB.reviews=[];
  const existing=DB.reviews.find(r=>r.productId===pid&&r.custId===currentCust.id);
  if(existing){
    existing.rating=rating;existing.comment=comment;existing.date=new Date().toISOString();
  }else{
    DB.reviews.push({id:`rv${uid()}`,productId:pid,custId:currentCust.id,custName:currentCust.name,rating,comment,date:new Date().toISOString()});
  }
  save(KEYS.reviews,DB.reviews);
  toast('✅ রিভিউ জমা হয়েছে, ধন্যবাদ!','success');
  closeModal();
  renderShop();
}
function deleteReview(id){
  confirm2('এই রিভিউটি মুছে ফেলবেন?',()=>{
    DB.reviews=(DB.reviews||[]).filter(r=>r.id!==id);
    save(KEYS.reviews,DB.reviews);
    toast('রিভিউ মুছে ফেলা হয়েছে','warn');
    renderShop();
  });
}

// ══════════════════════════════════════
//  WISHLIST
// ══════════════════════════════════════
function toggleWishlist(pid){
  const p=DB.products.find(x=>x.id===pid);if(!p)return;
  const idx=wishlist.indexOf(pid);
  if(idx>=0){
    wishlist.splice(idx,1);
    toast(`💔 "${p.name}" উইশলিস্ট থেকে বাদ দেওয়া হয়েছে`,'warn');
  }else{
    wishlist.push(pid);
    toast(`❤️ "${p.name}" উইশলিস্টে যোগ হয়েছে`,'success');
  }
  save(KEYS.wishlist,wishlist);
  renderWishlistBadge();
  renderShop();
}
function renderWishlistBadge(){
  const el=$('wishlistCount');
  if(el){el.textContent=wishlist.length;el.style.display=wishlist.length>0?'inline-flex':'none';}
}
function openWishlist(){
  const items=wishlist.map(pid=>DB.products.find(p=>p.id===pid)).filter(Boolean);
  const body=items.length?items.map(p=>{
    const inStock=p.stock>0;
    return `<div style="display:flex;align-items:center;gap:10px;border-bottom:1px solid var(--border);padding:10px 0">
      <div style="width:48px;height:48px;background:var(--card2);border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:24px;flex-shrink:0;overflow:hidden">
        ${p.img?`<img src="${p.img}" style="width:100%;height:100%;object-fit:cover">`:(p.icon||'📦')}
      </div>
      <div style="flex:1;min-width:0">
        <div style="font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.name}</div>
        <div style="font-size:12px;color:var(--accent);font-weight:700">${fmt(p.price)}</div>
      </div>
      <button class="btn btn-sm ${inStock?'btn-primary':'btn-ghost'}" ${inStock?'':'disabled'} onclick="addToCart('${p.id}')">🛒</button>
      <button class="btn btn-danger btn-sm" onclick="toggleWishlist('${p.id}');openWishlist()">🗑️</button>
    </div>`;
  }).join(''):'<p style="text-align:center;color:var(--text2);font-size:12px;padding:24px">উইশলিস্ট খালি — পছন্দের পণ্যে ❤️ চাপুন</p>';
  openModal(`❤️ আমার উইশলিস্ট (${items.length})`, body, `<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>`);
}

function addToCart(pid,silent){
  const p=DB.products.find(x=>x.id===pid);
  if(!p||p.stock<1){toast('স্টক নেই!','danger');return false;}
  const existing=cart.find(x=>x.productId===pid);
  if(existing){
    if(existing.qty>=p.stock){toast('সর্বোচ্চ স্টক যোগ হয়েছে','warn');return false;}
    existing.qty++;
  }else{cart.push({productId:pid,name:p.name,price:p.price,qty:1,icon:p.icon||'📦'});}
  updateCartUI();
  if(!silent) toast(`"${p.name}" কার্টে যোগ হয়েছে ✅`);
  return true;
}

function updateCartUI(){
  const total=cart.reduce((s,i)=>s+i.qty,0);
  $('cartCount').textContent=total;
  $('cartCount').style.display=total>0?'inline-flex':'none';
  const sub=cart.reduce((s,i)=>s+i.price*i.qty,0);
  const tax=sub*taxRate()/100;
  $('cartSubtotal').textContent=fmt(sub);
  $('cartTaxLabel').textContent=`ট্যাক্স (${taxRate()}%)`;
  $('cartTax').textContent=fmt(tax);
  $('cartTotal').textContent=fmt(sub+tax);
  const list=$('cartItemsList');
  if(!cart.length){list.innerHTML='<div class="empty-state"><div class="ei">🛒</div><p>কার্ট খালি</p></div>';return;}
  list.innerHTML=cart.map(item=>{
    const p=DB.products.find(x=>x.productId===item.productId)||DB.products.find(x=>x.id===item.productId);
    const thumb=p?.img?`<img src="${p.img}" style="width:46px;height:46px;object-fit:cover;border-radius:8px">`:`<span style="font-size:28px">${item.icon}</span>`;
    return`<div class="cart-item">
      ${thumb}
      <div class="cart-item-info">
        <h4>${item.name}</h4>
        <p>${fmt(item.price)} × ${item.qty} = ${fmt(item.price*item.qty)}</p>
      </div>
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px">
        <div class="qty-ctrl">
          <button onclick="changeQty('${item.productId}',-1)">-</button>
          <span>${item.qty}</span>
          <button onclick="changeQty('${item.productId}',1)">+</button>
        </div>
        <button style="background:none;border:none;color:var(--danger);cursor:pointer;font-size:18px" onclick="removeFromCart('${item.productId}')">🗑️</button>
      </div>
    </div>`;
  }).join('');
}

function changeQty(pid,d){
  const item=cart.find(x=>x.productId===pid);
  const p=DB.products.find(x=>x.id===pid);
  if(!item)return;
  item.qty+=d;
  if(item.qty<1)removeFromCart(pid);
  else if(item.qty>p.stock){item.qty=p.stock;toast('সর্বোচ্চ স্টক','warn');}
  else updateCartUI();
}
function removeFromCart(pid){cart=cart.filter(x=>x.productId!==pid);updateCartUI();}
function toggleCart(){$('cartSidebar').classList.toggle('open')}

function placeOrder(){
  if(!cart.length){toast('কার্ট খালি!','danger');return;}
  const name=$('custName').value.trim()||(currentCust?.name||'');
  const phone=$('custPhone').value.trim()||(currentCust?.phone||'');
  if(!name||!phone){
    if(!currentCust){toast('লগইন করুন অথবা নাম ও ফোন দিন','warn');showCustAuth('login');return;}
    toast('নাম ও ফোন নম্বর দিন','warn');return;
  }
  const items=cart.map(i=>({productId:i.productId,name:i.name,price:i.price,qty:i.qty}));
  const order=_createOnlineOrder(items,name,phone);
  cart=[];updateCartUI();
  $('cartSidebar').classList.remove('open');
  $('custName').value='';$('custPhone').value='';
  showOrderSuccess(order);
}
// Shared order-creation core — used by both the cart checkout and direct "কিনুন" buy-now flow.
function _createOnlineOrder(items,name,phone){
  const sub=items.reduce((s,i)=>s+i.price*i.qty,0);
  const tax=sub*taxRate()/100;
  const total=sub+tax;
  const order={
    id:`ORD-${nextInvNum()}`,custName:name,custPhone:phone,
    custId:currentCust?.id||null,
    items,subtotal:sub,tax,total,status:'Pending',time:new Date().toISOString(),type:'online',payment:'Online'
  };
  items.forEach(ci=>{const p=DB.products.find(x=>x.id===ci.productId);if(p)p.stock-=ci.qty;});
  save(KEYS.products,DB.products);
  DB.orders.unshift(order);
  save(KEYS.orders,DB.orders);
  realtimeUpdate();
  addNotif('📋 নতুন অর্ডার',`${name} — ${fmt(total)} — অর্ডার ID: ${order.id}`,'order');
  logActivity('📋','নতুন অনলাইন অর্ডার',`${name} — ${fmt(total)}`);
  sendPushNotif('নতুন অনলাইন অর্ডার!',`${name} — ${fmt(total)}`,'📋');
  return order;
}

// ══════════════════════════════════════
//  ⚡ BUY NOW — direct one-item order, bypassing the cart entirely
// ══════════════════════════════════════
function buyNow(pid){
  const p=DB.products.find(x=>x.id===pid);
  if(!p||p.stock<1){toast('স্টক নেই!','danger');return;}
  const name=(currentCust?.name)||'';
  const phone=(currentCust?.phone)||'';
  if(name&&phone){
    // Already known customer — place the order immediately, no extra steps.
    const order=_createOnlineOrder([{productId:p.id,name:p.name,price:p.price,qty:1}],name,phone);
    showOrderSuccess(order);
    return;
  }
  // Not logged in / no saved info — ask just name & phone, then order immediately on submit.
  openModal(`⚡ সরাসরি অর্ডার — ${p.name}`,`
    <div style="display:flex;gap:10px;align-items:center;background:var(--card2);border:1px solid var(--border);border-radius:9px;padding:10px 12px;margin-bottom:14px">
      <div style="width:44px;height:44px;background:var(--card);border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0;overflow:hidden">
        ${p.img?`<img src="${p.img}" style="width:100%;height:100%;object-fit:cover">`:(p.icon||'📦')}
      </div>
      <div style="flex:1;min-width:0">
        <div style="font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.name}</div>
        <div style="font-size:13px;color:var(--accent);font-weight:700">${fmt(p.price)}</div>
      </div>
    </div>
    <div class="form-group"><label>আপনার নাম *</label><input id="bn_name" placeholder="পুরো নাম"></div>
    <div class="form-group"><label>ফোন নম্বর *</label><input id="bn_phone" type="tel" placeholder="01XXXXXXXXX"></div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-primary" onclick="confirmBuyNow('${pid}')">⚡ অর্ডার নিশ্চিত করুন</button>`);
}
function confirmBuyNow(pid){
  const p=DB.products.find(x=>x.id===pid);if(!p||p.stock<1){toast('স্টক নেই!','danger');closeModal();return;}
  const name=($('bn_name')||{value:''}).value.trim();
  const phone=($('bn_phone')||{value:''}).value.trim();
  if(!name||!phone){toast('নাম ও ফোন নম্বর দিন','warn');return;}
  const order=_createOnlineOrder([{productId:p.id,name:p.name,price:p.price,qty:1}],name,phone);
  closeModal();
  showOrderSuccess(order);
}

let lastOrder=null;
function showOrderSuccess(o){
  lastOrder=o;
  const info=$('orderSuccessInfo');
  info.innerHTML=`
    <div class="order-detail-row"><span>অর্ডার ID</span><span>${o.id}</span></div>
    <div class="order-detail-row"><span>কাস্টমার</span><span>${o.custName}</span></div>
    <div class="order-detail-row"><span>মোট আইটেম</span><span>${o.items.length}টি</span></div>
    <div class="order-detail-row"><span>মোট মূল্য</span><span>${fmt(o.total)}</span></div>
    <div class="order-detail-row"><span>স্ট্যাটাস</span><span>Pending</span></div>
  `;
  $('orderSuccess').classList.add('show');
}
function closeOrderSuccess(){$('orderSuccess').classList.remove('show');}

