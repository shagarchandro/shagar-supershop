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
//  হোম পেজের পণ্যের সারি
// ══════════════════════════════════════
const OFFERS='__offers';
// আগের দাম (MRP) বিক্রয় দামের চেয়ে বেশি হলে ছাড়ের পরিমাণ
function _off(p){return p.mrp>p.price?Math.round((p.mrp-p.price)*100)/100:0;}
function _money(v){return fmt(v).replace(/\.00$/,'');}
function _renderRail(wrapId,stripId,list,card=_productCardHtml){
  const wrap=$(wrapId),strip=$(stripId);if(!wrap||!strip)return;
  wrap.style.display=list.length?'':'none';
  const pos=strip.scrollLeft;
  strip.innerHTML=list.map(p=>card(p)).join('');
  strip.scrollLeft=pos;
}
function renderHomeRails(){
  const live=shopProducts().filter(p=>p.stock>0);
  const sold={};
  (DB.sales||[]).forEach(s=>(s.items||[]).forEach(i=>{sold[i.productId]=(sold[i.productId]||0)+i.qty;}));
  const offers=live.filter(_off).sort((a,b)=>_off(b)/b.mrp-_off(a)/a.mrp);
  if(offers.length) $('offersSub').textContent=`${offers.length}টি পণ্যে ছাড়, সর্বোচ্চ ${Math.round(_off(offers[0])/offers[0].mrp*100)}%`;
  _renderRail('offersWrap','offersStrip',offers.slice(0,12),_offerCardHtml);
  _renderRail('bestSellersWrap','bestSellersStrip',live.filter(p=>sold[p.id]).sort((a,b)=>sold[b.id]-sold[a.id]).slice(0,10));
  _renderRail('featuredWrap','featuredStrip',live.filter(p=>p.featured));
}
// অফার সারির কুপন-ধাঁচের কার্ড
function _offerCardHtml(p){
  const off=_off(p),pct=Math.round(off/p.mrp*100);
  const id=_esc(p.id),name=_esc(p.name),wished=wishlist.includes(p.id);
  return `<article class="offer-card" style="--tint:${_tint(p.cat)}" data-pid="${id}">
    <button type="button" class="oc-stub" data-id="${id}" onclick="openProductQuickView(this.dataset.id)" aria-label="${name} — বিস্তারিত দেখুন">
      <span class="oc-art">${p.img?`<img src="${_esc(p.img)}" alt="" loading="lazy">`:`<span aria-hidden="true">${_esc(p.icon||'📦')}</span>`}</span>
      <span class="oc-pct"><b>${pct?`${pct}%`:_money(off)}</b> ছাড়</span>
    </button>
    <div class="oc-body">
      <h3 title="${name}" data-id="${id}" onclick="openProductQuickView(this.dataset.id)">${name}</h3>
      <div class="oc-unit">প্রতি ${_esc(p.unit||'পিস')}${isLowOrOutStock(p)?`<em>মাত্র ${p.stock}টি বাকি</em>`:''}</div>
      <div class="oc-price"><b>${_money(p.price)}</b> <s>${_money(p.mrp)}</s></div>
      <div class="oc-save">${_money(off)} সাশ্রয়</div>
      <div class="pc-actions" data-pid="${id}">${_cardActions(p)}</div>
    </div>
    <button type="button" class="pc-wish" data-id="${id}" onclick="toggleWishlist(this.dataset.id)" aria-pressed="${wished}" aria-label="উইশলিস্টে যোগ বা বাদ দিন">${wished?'❤️':'🤍'}</button>
  </article>`;
}
// HTML-এ বসানোর আগে লেখা নিরাপদ করা
function _esc(v){return String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function setShopCat(id){$('shopCatFilter').value=id;renderShop();}
function renderShopCatChips(active){
  const box=$('shopCatChips');if(!box)return;
  const pos=box.scrollLeft;
  const offer=shopProducts().some(_off)?[{id:OFFERS,name:'অফার',icon:'🏷️'}]:[];
  box.innerHTML=[{id:'',name:'সব পণ্য',icon:''},...offer,...shopCats()].map(c=>
    `<button type="button" class="cat-chip" aria-pressed="${c.id===active}" data-cat="${_esc(c.id)}" onclick="setShopCat(this.dataset.cat)">${_esc(c.icon||'')} ${_esc(c.name)}</button>`).join('');
  box.scrollLeft=pos;
  const on=box.querySelector('[aria-pressed="true"]');
  if(on&&box.clientWidth) box.scrollLeft+=Math.max(0,on.getBoundingClientRect().right-box.getBoundingClientRect().right)
    +Math.min(0,on.getBoundingClientRect().left-box.getBoundingClientRect().left);
}
function _cardActions(p){
  if(p.stock<1) return '<button type="button" class="pc-add" disabled>স্টক শেষ</button>';
  const id=_esc(p.id),qty=cart.find(x=>x.productId===p.id)?.qty;
  const main=qty?`<div class="pc-qty">
      <button type="button" data-id="${id}" onclick="changeQty(this.dataset.id,-1)" aria-label="একটি কমান">−</button>
      <span><i>কার্টে </i>${qty}টি</span>
      <button type="button" data-id="${id}" onclick="changeQty(this.dataset.id,1)" aria-label="একটি বাড়ান">+</button>
    </div>`:`<button type="button" class="pc-add" data-id="${id}" onclick="addToCart(this.dataset.id)"><span aria-hidden="true">🛒</span> কার্টে যোগ</button>`;
  return `${main}<button type="button" class="pc-buy" data-id="${id}" onclick="closeModal();buyNow(this.dataset.id)" aria-label="এখনই কিনুন" title="এখনই কিনুন"><i>এখনই </i>কিনুন</button>`;
}
// কার্টের পরিমাণ বদলালে কার্ডের বাটনগুলো হালনাগাদ
function syncCardActions(){
  document.querySelectorAll('#shopPanel .pc-actions[data-pid],#modalBox.pv-modal .pc-actions[data-pid]').forEach(box=>{
    const p=DB.products.find(x=>x.id===box.dataset.pid);if(!p)return;
    const html=_cardActions(p);
    if(box._html===html) return;
    // কীবোর্ড ব্যবহারকারীর ফোকাস একই বাটনে রাখা
    const had=box.contains(document.activeElement)&&(document.activeElement.getAttribute('aria-label')||'');
    box.innerHTML=html;box._html=html;
    if(had!==false) (box.querySelector(`[aria-label="${had||'একটি বাড়ান'}"]`)||box.querySelector('button'))?.focus({preventScroll:true});
  });
}
function _productCardHtml(p){
  const inStock=p.stock>0;
  const low=inStock&&isLowOrOutStock(p);
  const wished=wishlist.includes(p.id);
  const rt=_getProductRating(p.id);
  const off=inStock?_off(p):0,pct=off?Math.round(off/p.mrp*100):0;
  const id=_esc(p.id),name=_esc(p.name);
  const badge=!inStock?'<span class="pc-badge out">স্টক শেষ</span>'
    :low?`<span class="pc-badge low">মাত্র ${p.stock}টি বাকি</span>`
    :p.featured?'<span class="pc-badge featured">⭐ ফিচার্ড</span>':'';
  return `<article class="product-card${inStock?'':' is-out'}" style="--tint:${_tint(p.cat)}" data-pid="${id}">
    <div class="product-img">
      <button type="button" class="pc-media" data-id="${id}" onclick="openProductQuickView(this.dataset.id)" aria-label="${name} — বিস্তারিত দেখুন">
        ${p.img?`<img src="${_esc(p.img)}" alt="" loading="lazy">`:`<span>${_esc(p.icon||'📦')}</span>`}
        <em class="pc-view" aria-hidden="true">বিস্তারিত দেখুন</em>
      </button>
      ${off?`<span class="pc-off">${pct?`${pct}%`:_money(off)} ছাড়</span>`:''}
      ${badge}
      <button type="button" class="pc-wish" data-id="${id}" onclick="toggleWishlist(this.dataset.id)" aria-pressed="${wished}" aria-label="উইশলিস্টে যোগ বা বাদ দিন">${wished?'❤️':'🤍'}</button>
    </div>
    <div class="product-info">
      <div class="pc-meta">
        <span class="pc-unit">প্রতি ${_esc(p.unit||'পিস')}</span>
        <button type="button" class="pc-rating" data-id="${id}" onclick="openProductReviews(this.dataset.id)" aria-label="${rt.count?`রেটিং ${rt.avg.toFixed(1)}, ${rt.count}টি রিভিউ`:'রিভিউ দিন'}"><i aria-hidden="true">★</i> ${rt.count?`${rt.avg.toFixed(1)} (${rt.count})`:'রিভিউ'}</button>
      </div>
      <h3 title="${name}" data-id="${id}" onclick="openProductQuickView(this.dataset.id)">${name}</h3>
      <div class="pc-desc">${_esc(p.desc||'')}</div>
      <div class="price"><b>${_money(p.price)}</b>${off?` <s>${_money(p.mrp)}</s>`:''}</div>
      <div class="pc-save">${off?`<span>${_money(off)} সাশ্রয়</span>`:''}</div>
      <div class="pc-actions" data-pid="${id}">${_cardActions(p)}</div>
    </div>
  </article>`;
}
// ক্যাটাগরির রং: Settings-এ দেওয়া রং, না থাকলে তালিকা থেকে
const CAT_TINTS=['#4f8cff','#e8589b','#f59f00','#20b486','#8b6cf0','#ef6c4a','#14a9c9'];
function _tint(catId){
  const i=DB.cats.findIndex(c=>c.id===catId),c=DB.cats[i];
  if(c&&/^#[0-9a-f]{6}$/i.test(c.color||'')) return c.color;
  return CAT_TINTS[(i<0?0:i)%CAT_TINTS.length];
}
// হিরোর তাক: বেশি বিক্রিত ৩টি পণ্য (বিক্রি না থাকলে প্রথম ৩টি)
function renderHeroShelf(){
  const box=$('heroShelf');if(!box)return;
  const sold={};
  (DB.sales||[]).forEach(s=>(s.items||[]).forEach(i=>{sold[i.productId]=(sold[i.productId]||0)+i.qty;}));
  const list=shopProducts().filter(p=>p.stock>0).sort((a,b)=>(sold[b.id]||0)-(sold[a.id]||0)).slice(0,3);
  box.innerHTML=list.map(p=>`<button type="button" class="shelf-item" style="--tint:${_tint(p.cat)}" data-id="${_esc(p.id)}" onclick="openProductQuickView(this.dataset.id)">
    <span class="shelf-art">${p.img?`<img src="${_esc(p.img)}" alt="">`:`<span aria-hidden="true">${_esc(p.icon||'📦')}</span>`}</span>
    <span class="shelf-tag"><small>${_esc(p.name)}</small><b>${fmt(p.price)}</b></span>
  </button>`).join('');
}
function renderHomeCats(){
  const box=$('homeCatGrid');if(!box)return;
  const list=shopCats().map(c=>({c,n:shopProducts().filter(p=>p.cat===c.id).length})).filter(x=>x.n);
  $('homeCats').hidden=!list.length;
  box.innerHTML=list.map(({c,n})=>{
    const img=shopProducts().find(p=>p.cat===c.id&&p.img)?.img;
    return `<button type="button" class="home-cat" style="--tint:${_tint(c.id)}" data-cat="${_esc(c.id)}" onclick="openHomeCat(this.dataset.cat)">
    <span class="home-cat-icon" aria-hidden="true">${img?`<img src="${_esc(img)}" alt="" loading="lazy">`:_esc(c.icon||'🏷️')}</span>
    <b>${_esc(c.name)}</b><small>${n}টি পণ্য</small>
  </button>`;}).join('');
  syncCatGrid();
}
function openHomeCat(id){
  $('shopSearch').value='';
  setShopCat(id);
  toggleStoreSide(false);
  window.scrollTo({top:0,behavior:'smooth'});
}
function resetShopFilters(){
  $('shopSearch').value='';$('shopSort').value='';
  setShopCat('');
}
function renderShop(){
  const q=$('shopSearch').value.toLowerCase();
  let cat=$('shopCatFilter').value;
  if(catHidden(cat)) cat='';
  const grid=$('productGrid');
  renderHomeRails();
  renderHomeCats();
  renderHeroShelf();
  renderBanner();
  syncRails();
  // Populate cat filter
  $('shopCatFilter').innerHTML=`<option value="">সব ক্যাটাগরি</option><option value="${OFFERS}">অফার</option>`+shopCats().map(c=>`<option value="${c.id}">${c.name}</option>`).join('');
  $('shopCatFilter').value=cat;
  renderShopCatChips(cat);
  renderStoreChrome(q,cat);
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
    if(!shopVisible(p)) return false;
    const c=DB.cats.find(x=>x.id===p.cat)||{};
    const tagMatch=(p.tags||[]).some(t=>t.toLowerCase().includes(q));
    return(!q||p.name.toLowerCase().includes(q)||c.name?.toLowerCase().includes(q)||tagMatch)&&(!cat||(cat===OFFERS?_off(p)>0:p.cat===cat));
  });
  const sort=($('shopSort')||{value:''}).value;
  if(sort==='low') products.sort((a,b)=>a.price-b.price);
  else if(sort==='high') products.sort((a,b)=>b.price-a.price);
  else if(sort==='name') products.sort((a,b)=>a.name.localeCompare(b.name,'bn'));
  $('listCount').textContent=`${products.length}টি পণ্য`;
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
  const p=DB.products.find(x=>x.id===pid);if(!shopVisible(p))return;
  const c=DB.cats.find(x=>x.id===p.cat);
  const inStock=p.stock>0,low=inStock&&isLowOrOutStock(p);
  const rt=_getProductRating(p.id);
  const off=inStock?_off(p):0,pct=off?Math.round(off/p.mrp*100):0;
  const id=_esc(p.id),name=_esc(p.name),unit=_esc(p.unit||'পিস');
  const wished=wishlist.includes(p.id);
  const phone=(DB.settings.phone||'').trim();
  const related=shopProducts().filter(x=>x.cat===p.cat&&x.id!==p.id&&x.stock>0).slice(0,4);
  const pic=x=>x.img?`<img src="${_esc(x.img)}" alt="" loading="lazy">`:`<span>${_esc(x.icon||'📦')}</span>`;
  openModal('পণ্যের বিস্তারিত',`
    <div class="pv" style="--tint:${_tint(p.cat)}">
      <div class="pv-media${inStock?'':' is-out'}">
        ${p.img?`<button type="button" class="pv-pic zoom" data-src="${_esc(p.img)}" onclick="openLightbox(this.dataset.src)" aria-label="ছবি বড় করে দেখুন">${pic(p)}</button>`:`<div class="pv-pic">${pic(p)}</div>`}
        ${off?`<span class="pv-off">${pct?`${pct}%`:_money(off)} ছাড়</span>`:''}
        <button type="button" class="pv-wish" data-id="${id}" onclick="pvWish(this)" aria-pressed="${wished}" aria-label="উইশলিস্টে যোগ বা বাদ দিন">${wished?'❤️':'🤍'}</button>
      </div>
      <div class="pv-info">
        ${c?`<button type="button" class="pv-cat" data-cat="${_esc(c.id)}" onclick="closeModal();openHomeCat(this.dataset.cat)">${_esc(c.icon||'🏷️')} ${_esc(c.name)}</button>`:''}
        <h2>${name}</h2>
        <button type="button" class="pv-rating" data-id="${id}" onclick="openProductReviews(this.dataset.id)">${_starHtml(rt.avg,16)} <span>${rt.count?`${rt.avg.toFixed(1)} (${rt.count}টি রিভিউ)`:'প্রথম রিভিউ দিন'}</span></button>
        <div class="pv-pricebox">
          <div class="pv-price"><b>${_money(p.price)}</b>${off?` <s>${_money(p.mrp)}</s>`:''} <small>/ ${unit}</small></div>
          ${off?`<div class="pv-save">আপনার সাশ্রয় ${_money(off)}</div>`:''}
        </div>
        <div class="pv-stock ${!inStock?'out':low?'low':''}">${!inStock?'স্টক শেষ':low?`মাত্র ${p.stock} ${unit} বাকি`:`স্টকে আছে: ${p.stock} ${unit}`}</div>
        ${p.desc?`<p class="pv-desc">${_esc(p.desc)}</p>`:''}
        ${phone?`<a class="pv-call" href="tel:${_esc(phone.replace(/[^0-9+]/g,''))}"><span aria-hidden="true">📞</span><span>ফোনে অর্ডার করুন<b>${_esc(phone)}</b></span></a>`:''}
      </div>
    </div>
    ${related.length?`<section class="pv-related"><h4>একই ক্যাটাগরির আরও পণ্য</h4><div>${related.map(x=>
      `<button type="button" style="--tint:${_tint(x.cat)}" data-id="${_esc(x.id)}" onclick="openProductQuickView(this.dataset.id)"><i>${pic(x)}</i><span>${_esc(x.name)}</span><b>${_money(x.price)}</b></button>`).join('')}</div></section>`:''}
  `,`<div class="pc-actions" data-pid="${id}">${_cardActions(p)}</div>
     <button type="button" class="pv-share" data-id="${id}" onclick="shareProductWhatsApp(this.dataset.id)" title="WhatsApp-এ শেয়ার করুন">📤 <span>শেয়ার</span></button>`);
  $('modalBox').classList.add('pv-modal');
  $('modalBox').scrollTop=0;$('modalBody').scrollTop=0;
}
// ভিউ কার্ড থেকে উইশলিস্ট: পপ-আপ খোলা রেখেই আইকন বদলানো
function pvWish(btn){
  toggleWishlist(btn.dataset.id);
  const on=wishlist.includes(btn.dataset.id);
  btn.textContent=on?'❤️':'🤍';btn.setAttribute('aria-pressed',on);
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
  const items=wishlist.map(pid=>DB.products.find(p=>p.id===pid)).filter(shopVisible);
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
  if(!shopVisible(p)||p.stock<1){toast('স্টক নেই!','danger');return false;}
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
  syncCardActions();
  const total=cart.reduce((s,i)=>s+i.qty,0);
  $('cartCount').textContent=total;
  $('cartCount').style.display=total>0?'inline-flex':'none';
  const sub=cart.reduce((s,i)=>s+i.price*i.qty,0);
  const tax=sub*taxRate()/100;
  $('cartSubtotal').textContent=fmt(sub);
  $('cartTaxLabel').textContent=`ট্যাক্স (${taxRate()}%)`;
  $('cartTax').textContent=fmt(tax);
  $('cartTotal').textContent=fmt(sub+tax);
  renderFloatCart(total,sub+tax);
  const list=$('cartItemsList');
  if(!cart.length){list.innerHTML='<div class="empty-state"><div class="ei">🛒</div><p>কার্ট খালি</p><button type="button" class="btn btn-primary" onclick="toggleCart()">কেনাকাটা করুন</button></div>';return;}
  list.innerHTML=cart.map(item=>{
    const p=DB.products.find(x=>x.productId===item.productId)||DB.products.find(x=>x.id===item.productId);
    const thumb=p?.img?`<img src="${_esc(p.img)}" alt="" style="width:46px;height:46px;object-fit:cover;border-radius:8px">`:`<span style="font-size:28px">${_esc(item.icon)}</span>`;
    return`<div class="cart-item">
      ${thumb}
      <div class="cart-item-info">
        <h4>${_esc(item.name)}</h4>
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
  if(!shopVisible(p)||p.stock<1){toast('স্টক নেই!','danger');return;}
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

