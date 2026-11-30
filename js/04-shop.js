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
  strip.innerHTML=top.map(({p,qty})=>`
    <div onclick="scrollToProduct('${p.id}')" style="flex:0 0 130px;scroll-snap-align:start;background:var(--card);border:1px solid var(--border);border-radius:10px;padding:10px;cursor:pointer;transition:.15s" onmouseover="this.style.borderColor='var(--accent)'" onmouseout="this.style.borderColor='var(--border)'">
      <div style="width:100%;height:70px;background:var(--card2);border-radius:7px;display:flex;align-items:center;justify-content:center;overflow:hidden;margin-bottom:6px">
        ${p.img?`<img src="${p.img}" style="width:100%;height:100%;object-fit:cover">`:`<span style="font-size:30px">${p.icon||'📦'}</span>`}
      </div>
      <div style="font-size:11px;font-weight:600;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.name}</div>
      <div style="font-size:12px;font-weight:800;color:var(--accent)">${fmt(p.price)}</div>
      <div style="font-size:9px;color:var(--text2)">🔥 ${qty} বিক্রি</div>
    </div>`).join('');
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
  strip.innerHTML=list.map(p=>`
    <div onclick="scrollToProduct('${p.id}')" style="flex:0 0 130px;scroll-snap-align:start;background:var(--card);border:1px solid #ffd16655;border-radius:10px;padding:10px;cursor:pointer;transition:.15s;position:relative" onmouseover="this.style.borderColor='#ffd166'" onmouseout="this.style.borderColor='#ffd16655'">
      <span style="position:absolute;top:4px;right:4px;font-size:13px">✨</span>
      <div style="width:100%;height:70px;background:var(--card2);border-radius:7px;display:flex;align-items:center;justify-content:center;overflow:hidden;margin-bottom:6px">
        ${p.img?`<img src="${p.img}" style="width:100%;height:100%;object-fit:cover">`:`<span style="font-size:30px">${p.icon||'📦'}</span>`}
      </div>
      <div style="font-size:11px;font-weight:600;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.name}</div>
      <div style="font-size:12px;font-weight:800;color:var(--accent)">${fmt(p.price)}</div>
    </div>`).join('');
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
function renderShop(){
  const q=$('shopSearch').value.toLowerCase();
  const cat=$('shopCatFilter').value;
  const grid=$('productGrid');
  renderBestSellersStrip();
  renderFeaturedStrip();
  renderHeroStats();
  // Populate cat filter
  $('shopCatFilter').innerHTML='<option value="">সব ক্যাটাগরি</option>'+DB.cats.map(c=>`<option value="${c.id}">${c.name}</option>`).join('');
  $('shopCatFilter').value=cat;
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
  if(!products.length){grid.innerHTML='<div class="empty-state" style="grid-column:1/-1"><div class="ei">🔍</div><p>কোনো পণ্য পাওয়া যায়নি</p></div>';return;}
  grid.innerHTML=products.map(p=>{
    const c=DB.cats.find(x=>x.id===p.cat)||{};
    const inStock=p.stock>0;
    const isLowStock=inStock&&isLowOrOutStock(p);
    const imgHtml=p.img
      ?`<img src="${p.img}" class="zoomable-img" onclick="event.stopPropagation();openLightbox('${p.img}')" style="width:100%;height:100%;object-fit:cover" title="বড় করে দেখতে ক্লিক করুন">`
      :`<span style="font-size:48px">${p.icon||'📦'}</span>`;
    const rt=_getProductRating(p.id);
    return`<div class="product-card" data-pid="${p.id}">
      <div class="product-img" style="${p.img?'padding:0;overflow:hidden':''}" onclick="openProductQuickView('${p.id}')" title="বিস্তারিত দেখতে ক্লিক করুন">${imgHtml}
        <span class="stock-badge ${inStock?'in':'out'}" style="z-index:2">${inStock?`স্টক: ${p.stock}`:'শেষ'}</span>
        ${isLowStock?`<span style="position:absolute;bottom:6px;left:6px;z-index:2;font-size:10px;font-weight:700;background:#ff6b3522;color:#ff6b35;border:1px solid #ff6b3555;padding:2px 8px;border-radius:99px;animation:urgencyPulse 1.5s ease-in-out infinite">🔥 মাত্র ${p.stock}টি বাকি!</span>`:''}
        ${p.featured?`<span style="position:absolute;top:32px;right:6px;z-index:2;font-size:10px;font-weight:700;background:#ffd166;color:#1a2639;padding:2px 8px;border-radius:20px">✨ ফিচার্ড</span>`:''}
        <span onclick="event.stopPropagation();toggleWishlist('${p.id}')" title="উইশলিস্টে যোগ/বাদ দিন" style="position:absolute;top:6px;left:6px;z-index:2;cursor:pointer;font-size:16px;filter:drop-shadow(0 1px 3px rgba(0,0,0,.5))">${wishlist.includes(p.id)?'❤️':'🤍'}</span>
      </div>
      <div class="product-info">
        <h3 title="${p.name}" style="cursor:pointer" onclick="openProductQuickView('${p.id}')">${p.name}</h3>
        <div class="cat" style="${c.color?`color:${c.color}`:''}">${c.icon||''} ${c.name||'অন্যান্য'}</div>
        <div class="price">${fmt(p.price)} <small>/ ${p.unit||'পিস'}</small></div>
        <div style="cursor:pointer" onclick="openProductReviews('${p.id}')" title="রিভিউ দেখুন">${_starHtml(rt.avg)} <small style="color:var(--text2);font-size:11px">${rt.count?`(${rt.count})`:'রিভিউ দিন'}</small></div>
        ${inStock?`<div class="pc-actions">
          <button class="btn btn-ghost" onclick="addToCart('${p.id}')" title="কার্টে যোগ করুন">🛒 কার্ট</button>
          <button class="btn btn-primary" onclick="buyNow('${p.id}')" title="সরাসরি কিনুন">⚡ কিনুন</button>
        </div>`
        :`<button class="btn btn-ghost btn-full" disabled style="opacity:.5">স্টক শেষ</button>`}
      </div>
    </div>`;
  }).join('');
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

