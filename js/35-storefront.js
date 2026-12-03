// ══════════════════════════════════════
//  STOREFRONT (ক্রেতার হোম পেজ)
// ══════════════════════════════════════
function toggleStoreSide(open){
  const on=document.body.classList.toggle('side-open',open);
  $('catMenuBtn').setAttribute('aria-expanded',on);
}
function goStoreHome(){
  if(document.body.classList.contains('admin-mode')) return;
  toggleStoreSide(false);
  closeReviewsPage();
  resetShopFilters();
  window.scrollTo({top:0,behavior:'smooth'});
}
function onStoreSearch(){
  closeReviewsPage();
  renderShop();
  if(window.scrollY>60) window.scrollTo({top:0});
}
function openStoreWishlist(){toggleStoreSide(false);openWishlist();}
// সাইডবার, তালিকার শিরোনাম, আর খোঁজার সময় ব্যানার লুকানো
function renderStoreChrome(q,cat){
  $('shopPanel').classList.toggle('browsing',!!(q||cat));
  const active=DB.cats.find(c=>c.id===cat);
  $('listTitle').textContent=q?`“${$('shopSearch').value}” খোঁজার ফল`:cat===OFFERS?'ছাড়ের পণ্য':active?active.name:'সব পণ্য';
  renderStoreSide(cat);
  syncCatGrid();
  renderReviewViews();
}
function renderStoreSide(cat){
  const box=$('storeSide'),pos=box.scrollTop;
  const items=shopProducts();
  const row=(id,icon,name,n)=>`<li><button type="button" data-cat="${_esc(id)}" ${id===cat&&!_rvIsOpen()?'aria-current="true"':''} onclick="openHomeCat(this.dataset.cat)">
    <span class="side-icon" style="--tint:${_tint(id)}" aria-hidden="true">${_esc(icon)}</span><span class="side-name">${_esc(name)}</span><small>${n}</small></button></li>`;
  const offers=items.filter(_off).length;
  box.innerHTML=`<div class="side-actions">
      ${offers?`<button type="button" data-cat="${OFFERS}" onclick="openHomeCat(this.dataset.cat)">🏷️ ছাড়ের পণ্য (${offers})</button>`:''}
      <button type="button" onclick="toggleStoreSide(false);openTrackOrder()">🔎 অর্ডার ট্র্যাক করুন</button>
      <button type="button" onclick="openStoreWishlist()">❤️ আমার উইশলিস্ট</button>
      <button type="button" ${_rvIsOpen()?'aria-current="true"':''} onclick="openReviewsPage()">⭐ ক্রেতার রিভিউ</button>
    </div>
    <ul>${row('','🛍️','সব পণ্য',items.length)}${shopCats().map(c=>row(c.id,c.icon||'🏷️',c.name,items.filter(p=>p.cat===c.id).length)).join('')}</ul>`;
  box.scrollTop=pos;
}
document.addEventListener('keydown',e=>{if(e.key==='Escape') toggleStoreSide(false);});

function showAllProducts(){$('productGrid').scrollIntoView({behavior:'smooth'});}
function scrollRail(id,dir){const r=$(id);r.scrollBy({left:dir*r.clientWidth*.8,behavior:'smooth'});}

// ── ব্যানার স্লাইডার ──
let _slide=0,_slideSig='';
function _bannerUrls(){
  return (DB.settings.banners||[]).filter(u=>/^(https?:\/\/|data:image\/|(\.\/)?[\w-]+(\/[\w.-]+)*\.(png|jpe?g|webp|gif|svg)$)/i.test(u));
}
// ব্যানারের ভেতরের ছোট পণ্য কার্ড
function _dealCard(p){
  const off=_off(p),pct=off?Math.round(off/p.mrp*100):0;
  return `<button type="button" class="deal" style="--tint:${_tint(p.cat)}" data-id="${_esc(p.id)}" onclick="openProductQuickView(this.dataset.id)">
    <span class="deal-art">${p.img?`<img src="${_esc(p.img)}" alt="">`:`<span aria-hidden="true">${_esc(p.icon||'📦')}</span>`}</span>
    ${pct?`<em>${pct}% ছাড়</em>`:''}
    <small>${_esc(p.name)}</small><b>${_money(p.price)}${off?` <s>${_money(p.mrp)}</s>`:''}</b>
  </button>`;
}
function showFeatured(){$('featuredWrap').scrollIntoView({behavior:'smooth',block:'center'});}
function renderBanner(){
  const urls=_bannerUrls(),live=shopProducts().filter(p=>p.stock>0);
  const rate=p=>_off(p)/p.mrp;
  const offers=live.filter(_off).sort((a,b)=>rate(b)-rate(a));
  const maxPct=offers.length?Math.round(rate(offers[0])*100):0;
  const picks=live.filter(p=>p.featured);
  const card=p=>[p.id,p.name,p.price,p.mrp,p.img,p.icon,p.cat];
  const sig=JSON.stringify([urls,offers.length,offers.slice(0,3).map(card),picks.slice(0,3).map(card)]);
  if(sig!==_slideSig){
    _slideSig=sig;
    const track=$('slideTrack');
    track.querySelectorAll('.slide:not(.slide-brand)').forEach(el=>el.remove());
    track.insertAdjacentHTML('afterbegin',urls.map((u,i)=>`<div class="slide slide-img"><img src="${_esc(u)}" alt="ব্যানার ${i+1}"></div>`).join(''));
    const slide=(cls,title,text,btn,action,art)=>`<div class="slide ${cls}">
      <div class="slide-copy"><h2>${title}</h2><p>${text}</p><button type="button" class="btn slide-btn" onclick="${action}">${btn}</button></div>${art}</div>`;
    const cards=list=>`<div class="slide-art deals">${list.slice(0,3).map(_dealCard).join('')}</div>`;
    if(offers.length) track.insertAdjacentHTML('beforeend',slide('slide-offer',
      maxPct?`${maxPct}% পর্যন্ত ছাড়`:'ছাড় চলছে',`${offers.length}টি পণ্যে এখন আগের দামের চেয়ে কমে কিনুন।`,
      'ছাড়ের পণ্য দেখুন','openHomeCat(OFFERS)',cards(offers)));
    if(picks.length>=3) track.insertAdjacentHTML('beforeend',slide('slide-picks',
      'আমাদের বাছাই করা পণ্য','দোকানের পছন্দের পণ্যগুলো এক জায়গায় দেখে নিন।','বাছাই পণ্য দেখুন','showFeatured()',cards(picks)));
    const step=(icon,title,note)=>`<li><i aria-hidden="true">${icon}</i><span><b>${title}</b><small>${note}</small></span></li>`;
    track.insertAdjacentHTML('beforeend',slide('slide-delivery','ঘরে বসেই বাজার করুন','তিন ধাপে অর্ডার, টাকা দিন পণ্য হাতে পেয়ে।','পণ্য বাছুন','showAllProducts()',
      `<ol class="slide-art steps">${step('🛒','কার্টে যোগ করুন','পছন্দের পণ্য বাছুন')}${step('📝','অর্ডার দিন','নাম ও মোবাইল নম্বর')}${step('🚚','হাতে পেয়ে টাকা দিন','ক্যাশ অন ডেলিভারি')}</ol>`));
    $('slideDots').innerHTML=[...track.children].map((_,i)=>`<button type="button" onclick="goSlide(${i})" aria-label="ব্যানার ${i+1}"><i></i></button>`).join('');
    goSlide(0);
  }
  renderSideTiles();
}
function goSlide(i){
  const slides=[...$('slideTrack').children];
  _slide=(i+slides.length)%slides.length;
  $('slideTrack').style.transform=`translateX(-${_slide*100}%)`;
  slides.forEach((el,k)=>{el.inert=k!==_slide;el.classList.toggle('is-active',k===_slide);});
  [...$('slideDots').children].forEach((d,k)=>d.setAttribute('aria-current',k===_slide));
}
function stepSlide(d){goSlide(_slide+d);}
function toggleSlidePlay(){
  const off=$('slider').classList.toggle('paused'),btn=$('slidePlay');
  btn.textContent=off?'▶':'❚❚';
  btn.setAttribute('aria-label',off?'ব্যানার চালু করুন':'ব্যানার থামান');
}
function _sideTile(cls,icon,title,note,attrs){
  const tag=attrs.startsWith('href')?'a':'button';
  return `<${tag} ${tag==='button'?'type="button" ':''}class="side-tile ${cls}" ${attrs}><span class="st-text"><b>${_esc(title)}</b><small>${_esc(note)}</small><em>${attrs.startsWith('href')?'অর্ডার করুন':'দেখুন'}</em></span><span class="st-icon" aria-hidden="true">${_esc(icon)}</span></${tag}>`;
}
function renderSideTiles(){
  const s=DB.settings,tiles=[];
  const count=c=>shopProducts().filter(p=>p.cat===c.id).length;
  const cats=shopCats().filter(count);
  const catTile=(c,cls)=>_sideTile(cls,c.icon||'🏷️',c.name,`${count(c)}টি পণ্য দেখুন`,`data-cat="${_esc(c.id)}" onclick="openHomeCat(this.dataset.cat)"`);
  const offers=shopProducts().filter(p=>p.stock>0&&_off(p)).length;
  if(offers) tiles.push(_sideTile('warm','🏷️','ছাড়ের পণ্য',`${offers}টি পণ্যে ছাড় চলছে`,`data-cat="${OFFERS}" onclick="openHomeCat(this.dataset.cat)"`));
  else if(cats[0]) tiles.push(catTile(cats[0],'warm'));
  if(s.whatsapp) tiles.push(_sideTile('green','💬','WhatsApp-এ অর্ডার','মেসেজ পাঠিয়ে অর্ডার দিন',`href="https://wa.me/${_esc(waNumber(s.whatsapp))}" target="_blank" rel="noopener"`));
  else if(s.phone) tiles.push(_sideTile('green','📞','ফোনে অর্ডার',s.phone,`href="tel:${_esc(s.phone)}"`));
  else if(cats[1]) tiles.push(catTile(cats[1],'green'));
  $('sideTiles').innerHTML=tiles.join('');
}
(()=>{
  const box=$('slider');let x=null;
  box.addEventListener('touchstart',e=>x=e.touches[0].clientX,{passive:true});
  box.addEventListener('touchend',e=>{
    const d=e.changedTouches[0].clientX-x;
    if(Math.abs(d)>45) stepSlide(d<0?1:-1);
  },{passive:true});
  // নিজে নিজে বদলায়: চালু ডটের অগ্রগতি শেষ হলে পরের ব্যানার। থামানো CSS-এ (হোভার, ফোকাস, বিরতি বাটন, reduce motion)
  $('slideDots').addEventListener('animationend',()=>stepSlide(1));
})();

// সারিতে যথেষ্ট জিনিস না থাকলে তীর বাটন লুকানো
function syncRails(){
  document.querySelectorAll('#shopPanel .rail-wrap').forEach(w=>{
    const r=w.children[1];w.classList.toggle('scrolls',r.scrollWidth>r.clientWidth+4);
  });
}
window.addEventListener('resize',syncRails);

// হোমে প্রথমে দুই সারি ক্যাটাগরি, বাটন চাপলে সব
let _catsOpen=false;
function syncCatGrid(){
  const grid=$('homeCatGrid'),btn=$('homeCatMore');
  const items=[...grid.children];
  if(!grid.offsetParent) return;
  items.forEach(el=>el.hidden=false);
  const cols=getComputedStyle(grid).gridTemplateColumns.split(' ').length;
  const limit=cols*2,extra=items.length-limit;
  items.forEach((el,i)=>el.hidden=!_catsOpen&&i>=limit);
  btn.hidden=extra<=0;
  btn.textContent=_catsOpen?'কম দেখান':`আরও ${extra}টি ক্যাটাগরি দেখুন`;
  btn.setAttribute('aria-expanded',_catsOpen);
}
function toggleHomeCats(){_catsOpen=!_catsOpen;syncCatGrid();}
window.addEventListener('resize',syncCatGrid);

// ── ভাসমান কার্ট ──
let _floatQty=null;
function renderFloatCart(qty,total){
  const btn=$('floatCart');
  const pic=i=>{
    const img=DB.products.find(p=>p.id===i.productId)?.img;
    return img?`<img src="${_esc(img)}" alt="">`:_esc(i.icon||'📦');
  };
  const latest=[...cart].reverse();
  btn.classList.toggle('has-items',qty>0);
  btn.setAttribute('aria-label',qty?`কার্ট দেখুন: ${qty}টি পণ্য, মোট ${_money(total)}`:'কার্ট খালি, কার্ট খুলুন');
  $('floatCount').textContent=qty?`${qty}টি পণ্য`:'কার্ট খালি';
  const sum=$('floatTotal');sum.textContent=_money(total);
  sum.classList.toggle('long',sum.textContent.length>8);
  sum.classList.toggle('xlong',sum.textContent.length>12);
  const badge=$('floatBadge');badge.hidden=!qty;badge.textContent=qty>99?'99+':qty;
  const thumbs=$('floatThumbs');thumbs.hidden=!qty;
  thumbs.innerHTML=latest.slice(0,3).map(i=>`<span>${pic(i)}</span>`).join('')+(latest.length>3?`<span class="more">+${latest.length-3}</span>`:'');
  // মাউস রাখলে ছোট তালিকা
  $('floatPeek').innerHTML=qty?`<h4>আপনার কার্ট</h4>
    <ul>${latest.slice(0,4).map(i=>`<li><span class="fp-pic">${pic(i)}</span><span class="fp-name">${_esc(i.name)}<small>${_money(i.price)} × ${i.qty}</small></span><b>${_money(i.price*i.qty)}</b></li>`).join('')}</ul>
    ${latest.length>4?`<p>আরও ${latest.length-4}টি পণ্য আছে</p>`:''}
    <div><span>${taxRate()?'ট্যাক্সসহ মোট':'মোট'}</span><b>${_money(total)}</b></div>`:'';
  // পরিমাণ বদলালে ছোট ঝাঁকুনি
  if(_floatQty!==null&&qty!==_floatQty){btn.classList.remove('bump');void btn.offsetWidth;btn.classList.add('bump');}
  _floatQty=qty;
}
