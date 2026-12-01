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
  resetShopFilters();
  window.scrollTo({top:0,behavior:'smooth'});
}
function onStoreSearch(){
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
}
function renderStoreSide(cat){
  const box=$('storeSide'),pos=box.scrollTop;
  const items=shopProducts();
  const row=(id,icon,name,n)=>`<li><button type="button" data-cat="${_esc(id)}" ${id===cat?'aria-current="true"':''} onclick="openHomeCat(this.dataset.cat)">
    <span class="side-icon" style="--tint:${_tint(id)}" aria-hidden="true">${_esc(icon)}</span><span class="side-name">${_esc(name)}</span><small>${n}</small></button></li>`;
  const offers=items.filter(_off).length;
  box.innerHTML=`<div class="side-actions">
      ${offers?`<button type="button" data-cat="${OFFERS}" onclick="openHomeCat(this.dataset.cat)">🏷️ ছাড়ের পণ্য (${offers})</button>`:''}
      <button type="button" onclick="openStoreWishlist()">❤️ আমার উইশলিস্ট</button>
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
function renderBanner(){
  const s=DB.settings,urls=_bannerUrls();
  const icons=shopCats().slice(0,4).map(c=>c.icon||'🏷️');
  const offers=shopProducts().filter(p=>p.stock>0&&_off(p));
  const maxOff=Math.max(0,...offers.map(_off));
  const sig=JSON.stringify([urls,icons,offers.length,maxOff]);
  if(sig!==_slideSig){
    _slideSig=sig;
    const track=$('slideTrack');
    track.querySelectorAll('.slide:not(.slide-brand)').forEach(el=>el.remove());
    track.insertAdjacentHTML('afterbegin',urls.map((u,i)=>`<div class="slide slide-img"><img src="${_esc(u)}" alt="ব্যানার ${i+1}"></div>`).join(''));
    if(offers.length) track.insertAdjacentHTML('beforeend',`<div class="slide slide-offer">
      <div class="slide-copy"><h2>${_money(maxOff)} পর্যন্ত ছাড়</h2><p>${offers.length}টি পণ্যে এখন আগের দামের চেয়ে কমে কিনুন।</p>
        <button type="button" class="btn slide-btn" onclick="openHomeCat(OFFERS)">ছাড়ের পণ্য দেখুন</button></div>
      <div class="slide-art" aria-hidden="true">${offers.slice(0,4).map(p=>`<span>${_esc(p.icon||'📦')}</span>`).join('')}</div>
    </div>`);
    track.insertAdjacentHTML('beforeend',`<div class="slide slide-delivery">
      <div class="slide-copy"><h2>ঘরে বসেই বাজার করুন</h2><p>পছন্দের পণ্য কার্টে দিন, নাম ও মোবাইল নম্বর লিখে অর্ডার করুন। ক্যাশ অন ডেলিভারি।</p>
        <button type="button" class="btn slide-btn" onclick="showAllProducts()">পণ্য বাছুন</button></div>
      <div class="slide-art" aria-hidden="true">${icons.map(i=>`<span>${_esc(i)}</span>`).join('')}</div>
    </div>`);
    $('slideDots').innerHTML=[...track.children].map((_,i)=>`<button type="button" onclick="goSlide(${i})" aria-label="ব্যানার ${i+1}"></button>`).join('');
    goSlide(0);
  }
  renderSideTiles();
}
function goSlide(i){
  const slides=[...$('slideTrack').children];
  _slide=(i+slides.length)%slides.length;
  $('slideTrack').style.transform=`translateX(-${_slide*100}%)`;
  slides.forEach((el,k)=>el.inert=k!==_slide);
  [...$('slideDots').children].forEach((d,k)=>d.setAttribute('aria-current',k===_slide));
}
function stepSlide(d){goSlide(_slide+d);}
function _sideTile(cls,icon,title,note,attrs){
  const tag=attrs.startsWith('href')?'a':'button';
  return `<${tag} ${tag==='button'?'type="button" ':''}class="side-tile ${cls}" ${attrs}><span class="st-text"><b>${_esc(title)}</b><small>${_esc(note)}</small></span><span class="st-icon" aria-hidden="true">${_esc(icon)}</span></${tag}>`;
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
  // নিজে নিজে বদলায়; মাউস/ফোকাস থাকলে বা "reduce motion" চালু থাকলে থেমে থাকে
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  setInterval(()=>{
    if(!document.hidden&&box.offsetParent&&!box.matches(':hover')&&!box.querySelector(':focus-visible')) stepSlide(1);
  },5500);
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
