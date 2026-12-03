// ══════════════════════════════════════
//  🏠 হোম পেজের নতুন সেকশন
//  আজকের ডিল · নতুন এসেছে · সম্প্রতি দেখেছেন · আবার কিনুন · কম্বো
//  সিজনাল ব্যানার · ডেলিভারি তথ্য · দোকান ও যোগাযোগ · প্রশ্নোত্তর · সাবস্ক্রাইব
// ══════════════════════════════════════
const RECENT_KEY='ss_recent';
const DEFAULT_FAQS=[
  {q:'অর্ডার দিলে কতক্ষণে পণ্য পাব?',a:'অর্ডার নিশ্চিত হওয়ার পর সাধারণত একই দিনে অথবা পরের দিনের মধ্যে পৌঁছে যায়।'},
  {q:'দাম কি দোকানের মতোই?',a:'হ্যাঁ, অনলাইনে দোকানের দামই দেখানো হয়। ডেলিভারি চার্জ আলাদা হতে পারে।'},
  {q:'কীভাবে টাকা দেব?',a:'পণ্য হাতে পেয়ে ক্যাশ, বিকাশ বা নগদে দিতে পারবেন।'},
  {q:'পণ্যে সমস্যা থাকলে কী করব?',a:'ডেলিভারির সময়ই দেখে নিন। কোনো সমস্যা থাকলে ফোন করে জানান, আমরা বদলে দেব।'}
];
const DEFAULT_AREAS=[{name:'শহরের ভেতরে',charge:40},{name:'শহরের বাইরে',charge:80}];

function sfCfg(){
  const s=(DB.settings.storefront=DB.settings.storefront||{});
  return s;
}
function sfFaqs(){const f=sfCfg().faqs;return f&&f.length?f:DEFAULT_FAQS;}
function sfAreas(){const a=sfCfg().areas;return a&&a.length?a:DEFAULT_AREAS;}
function sfFreeFrom(){const v=Number(sfCfg().freeFrom);return v>0?v:0;}

// ── সম্প্রতি দেখা পণ্য ──
function recentIds(){try{return JSON.parse(localStorage.getItem(RECENT_KEY)||'[]').filter(x=>typeof x==='string');}catch(e){return [];}}
function trackRecent(pid){
  try{
    const l=recentIds().filter(x=>x!==pid);l.unshift(pid);
    localStorage.setItem(RECENT_KEY,JSON.stringify(l.slice(0,12)));
  }catch(e){}
}
(function(){
  const orig=window.openProductQuickView;
  window.openProductQuickView=function(pid){
    const r=orig.apply(this,arguments);
    if(shopVisible(DB.products.find(x=>x.id===pid))){trackRecent(pid);renderRecentRail();}
    return r;
  };
})();

// ── সেকশনের কাঠামো ──
function _railBox(id,head,body){
  return `<section id="${id}Wrap" class="home-rail hs-rail" style="display:none" aria-labelledby="${id}Title">
    <div class="rail-head">${head}</div>
    <div class="rail-wrap">
      <button type="button" class="rail-arrow prev" onclick="scrollRail('${id}Strip',-1)" aria-label="আগে">‹</button>
      <div id="${id}Strip" class="shop-strip"></div>
      <button type="button" class="rail-arrow next" onclick="scrollRail('${id}Strip',1)" aria-label="পরে">›</button>
    </div>${body||''}
  </section>`;
}
function buildHomeSections(){
  const top=$('homeSections'),bot=$('homeBottom');
  if(!top||top.dataset.ready) return;
  top.dataset.ready='1';
  top.innerHTML=
    `<section id="seasonWrap" class="hs-season" hidden></section>`+
    `<section id="flashWrap" class="home-rail hs-rail hs-flash" style="display:none" aria-labelledby="flashTitle">
      <div class="rail-head">
        <span class="flash-bolt" aria-hidden="true">⚡</span>
        <div class="flash-title"><h2 id="flashTitle">আজকের ডিল</h2><p id="flashSub"></p></div>
        <div class="flash-clock" id="flashClock" role="timer" aria-label="ডিল শেষ হতে বাকি"></div>
      </div>
      <div class="rail-wrap">
        <button type="button" class="rail-arrow prev" onclick="scrollRail('flashStrip',-1)" aria-label="আগে">‹</button>
        <div id="flashStrip" class="shop-strip"></div>
        <button type="button" class="rail-arrow next" onclick="scrollRail('flashStrip',1)" aria-label="পরে">›</button>
      </div>
    </section>`+
    _railBox('reorder',`<h2 id="reorderTitle">আবার কিনুন</h2><button type="button" class="see-all" id="reorderAll" onclick="reorderLast()">শেষ অর্ডারটি কার্টে দিন</button>`)+
    `<section id="comboWrap" class="home-section hs-combo" hidden aria-labelledby="comboTitle">
      <h2 id="comboTitle">একসাথে কিনুন, কম দিন</h2>
      <div id="comboGrid" class="combo-grid"></div>
    </section>`+
    _railBox('newest',`<h2 id="newestTitle">নতুন এসেছে</h2>`)+
    _railBox('recent',`<h2 id="recentTitle">সম্প্রতি দেখেছেন</h2><button type="button" class="see-all" onclick="clearRecent()">মুছে ফেলুন</button>`);
  bot.innerHTML=`
    <section id="statsWrap" class="home-section hs-stats" aria-label="দোকানের পরিচিতি"></section>
    <section id="voicesWrap" class="home-section hs-voices" aria-labelledby="voicesTitle" hidden></section>
    <section id="deliveryInfo" class="home-section hs-info" aria-labelledby="deliveryTitle"></section>
    <section id="storeInfo" class="home-section hs-store" aria-labelledby="storeInfoTitle"></section>
    <section id="faqWrap" class="home-section hs-faq" aria-labelledby="faqTitle"></section>
    <section id="subscribeWrap" class="home-section hs-sub" aria-labelledby="subTitle"></section>`;
}

// ── আজকের ডিল ──
let _flashTimer=null,_flashEnd=0;
function _activeFlash(){
  const now=Date.now();
  return (DB.settings.scheduledDiscounts||[]).find(d=>now>=new Date(d.startTime)&&now<=new Date(d.endTime));
}
function renderFlash(){
  const wrap=$('flashWrap');if(!wrap) return;
  const d=_activeFlash();
  const list=shopProducts().filter(p=>p.stock>0&&_off(p)).sort((a,b)=>_off(b)/b.mrp-_off(a)/a.mrp).slice(0,12);
  if(!d||!list.length){wrap.style.display='none';clearInterval(_flashTimer);_flashTimer=null;return;}
  _flashEnd=new Date(d.endTime).getTime();
  $('flashTitle').textContent=d.name||'আজকের ডিল';
  $('flashSub').textContent=`${d.type==='pct'?d.value+'%':_money(d.value)} ছাড়ের ক্যাম্পেইন চলছে, সীমিত সময়`;
  wrap.style.display='';
  const strip=$('flashStrip'),pos=strip.scrollLeft;
  strip.innerHTML=list.map(_offerCardHtml).join('');strip.scrollLeft=pos;
  tickFlash();
  if(!_flashTimer) _flashTimer=setInterval(tickFlash,1000);
}
function tickFlash(){
  const el=$('flashClock');if(!el) return;
  let s=Math.max(0,Math.floor((_flashEnd-Date.now())/1000));
  if(!s&&_flashTimer){renderFlash();return;}
  const days=Math.floor(s/86400);s%=86400;
  const h=Math.floor(s/3600),m=Math.floor(s%3600/60),sec=s%60;
  const cell=(n,l)=>`<span><b>${String(n).padStart(2,'0')}</b><small>${l}</small></span>`;
  el.innerHTML=(days?cell(days,'দিন'):'')+cell(h,'ঘণ্টা')+cell(m,'মিনিট')+cell(sec,'সেকেন্ড');
}

// ── নতুন এসেছে ──
function renderNewest(){
  const live=shopProducts().filter(p=>p.stock>0);
  if(live.length<5){$('newestWrap').style.display='none';return;}
  const stamp=p=>{const t=Date.parse(p.createdAt||p.addedAt||'');return isNaN(t)?0:t;};
  const idx=new Map(DB.products.map((p,i)=>[p.id,i]));
  const list=live.slice().sort((a,b)=>(stamp(b)-stamp(a))||(idx.get(b.id)-idx.get(a.id))).slice(0,10);
  _renderRail('newestWrap','newestStrip',list);
  document.querySelectorAll('#newestStrip .product-card').forEach(c=>{
    if(!c.querySelector('.new-tag')) (c.querySelector('.product-img')||c).insertAdjacentHTML('beforeend','<span class="new-tag">নতুন</span>');
  });
}
// ── সম্প্রতি দেখেছেন ──
function renderRecentRail(){
  if(!$('recentWrap')) return;
  const list=recentIds().map(id=>DB.products.find(p=>p.id===id)).filter(p=>shopVisible(p)&&p.stock>0).slice(0,10);
  _renderRail('recentWrap','recentStrip',list);
}
function clearRecent(){try{localStorage.removeItem(RECENT_KEY);}catch(e){}renderRecentRail();}
// ── আবার কিনুন ──
function myOrders(){
  return currentCust?DB.orders.filter(o=>o.status!=='Cancelled'&&(o.custPhone===currentCust.phone||o.custName===currentCust.name)):[];
}
function renderReorder(){
  const orders=myOrders();
  const seen=new Set(),list=[];
  orders.forEach(o=>(o.items||[]).forEach(i=>{
    if(seen.has(i.productId)) return;seen.add(i.productId);
    const p=DB.products.find(x=>x.id===i.productId);
    if(shopVisible(p)&&p.stock>0) list.push(p);
  }));
  _renderRail('reorderWrap','reorderStrip',list.slice(0,10));
  const t=$('reorderTitle');
  if(t&&currentCust) t.textContent=`আবার কিনুন, ${(currentCust.name||'').split(' ')[0]}`;
}
function reorderLast(){
  const o=myOrders()[0];if(!o) return;
  let added=0;
  (o.items||[]).forEach(i=>{
    const p=DB.products.find(x=>x.id===i.productId);
    if(!shopVisible(p)||p.stock<1) return;
    for(let k=0;k<i.qty;k++){if(addToCart(i.productId,true)) added++; else break;}
  });
  if(added){toast('আগের অর্ডারের পণ্য কার্টে যোগ হয়েছে','success');toggleCart();}
  else toast('এই পণ্যগুলো এখন স্টকে নেই','warn');
}

// ── কম্বো ──
function _comboData(){
  return (DB.settings.bundles||[]).map((b,i)=>({b,i})).filter(({b})=>{
    if(b.active===false||!b.items||!b.items.length) return false;
    return b.items.every(it=>{const p=DB.products.find(x=>x.id===it.id);return shopVisible(p)&&p.stock>=it.qty;});
  });
}
function renderCombos(){
  const wrap=$('comboWrap'),grid=$('comboGrid');
  const list=_comboData();
  wrap.hidden=!list.length;
  grid.innerHTML=list.map(({b,i})=>{
    const ps=b.items.map(it=>({p:DB.products.find(x=>x.id===it.id),qty:it.qty}));
    const sum=ps.reduce((s,x)=>s+x.p.price*x.qty,0);
    const save=Math.max(0,Math.round((sum-b.price)*100)/100);
    return `<article class="combo-card" style="--tint:${_tint(ps[0].p.cat)}">
      <div class="combo-pics">${ps.slice(0,4).map(x=>`<span title="${_esc(x.p.name)}">${x.p.img?`<img src="${_esc(x.p.img)}" alt="" loading="lazy">`:_esc(x.p.icon||'📦')}</span>`).join('<i aria-hidden="true">+</i>')}</div>
      <h3>${_esc(b.name)}</h3>
      <p>${ps.map(x=>`${_esc(x.p.name)}${x.qty>1?` ×${x.qty}`:''}`).join(', ')}</p>
      <div class="combo-price"><b>${_money(b.price)}</b>${save?`<s>${_money(sum)}</s><em>${_money(save)} সাশ্রয়</em>`:''}</div>
      <button type="button" class="btn btn-primary" data-i="${i}" onclick="addComboToCart(+this.dataset.i)">কার্টে যোগ করুন</button>
    </article>`;}).join('');
}
function addComboToCart(i){
  const b=(DB.settings.bundles||[])[i];if(!b||b.active===false) return;
  const ok=b.items.every(it=>{const p=DB.products.find(x=>x.id===it.id);return shopVisible(p)&&p.stock>=it.qty;});
  if(!ok){toast('এই কম্বোর পণ্য এখন স্টকে নেই','warn');return;}
  const key=`bundle:${i}`;
  const ex=cart.find(x=>x.productId===key);
  const maxSets=Math.min(...b.items.map(it=>Math.floor(DB.products.find(x=>x.id===it.id).stock/it.qty)));
  if(ex){if(ex.qty>=maxSets){toast('সর্বোচ্চ স্টক যোগ হয়েছে','warn');return;}ex.qty++;}
  else cart.push({productId:key,name:`${b.name} (কম্বো)`,price:b.price,qty:1,icon:'🎁',bundle:b.items.map(it=>({id:it.id,qty:it.qty}))});
  updateCartUI();
  toast(`"${b.name}" কার্টে যোগ হয়েছে`);
}

// ── সিজনাল ব্যানার ──
function renderSeason(){
  const el=$('seasonWrap');const s=sfCfg().season;
  if(!s||!s.on||!s.title){el.hidden=true;return;}
  const color=/^#[0-9a-f]{6}$/i.test(s.color||'')?s.color:'#7a2e8e';
  el.hidden=false;el.style.setProperty('--sc',color);
  const cat=s.catId?DB.cats.find(c=>c.id===s.catId):null;
  el.innerHTML=`<span class="season-emoji" aria-hidden="true">${_esc(s.emoji||'🎉')}</span>
    <div><h2>${_esc(s.title)}</h2>${s.sub?`<p>${_esc(s.sub)}</p>`:''}</div>
    <button type="button" class="season-go" data-cat="${_esc(cat?cat.id:OFFERS)}" onclick="openHomeCat(this.dataset.cat)">${cat?_esc(cat.name)+' দেখুন':'ছাড়ের পণ্য দেখুন'}</button>`;
}

// ── ডেলিভারি তথ্য ──
function renderDeliveryInfo(){
  const el=$('deliveryInfo');
  const ff=sfFreeFrom();
  el.innerHTML=`<h2 id="deliveryTitle">ডেলিভারি তথ্য</h2>
    <div class="info-cards">
      ${sfAreas().map(a=>`<div class="info-card"><span class="ic" aria-hidden="true">🚚</span><b>${_esc(a.name)}</b><span>ডেলিভারি চার্জ ${Number(a.charge)?_money(Number(a.charge)):'ফ্রি'}</span></div>`).join('')}
      ${ff?`<div class="info-card hl"><span class="ic" aria-hidden="true">🎁</span><b>${_money(ff)} এর বেশি কিনলে</b><span>ডেলিভারি চার্জ ফ্রি</span></div>`:''}
      <div class="info-card"><span class="ic" aria-hidden="true">💵</span><b>পণ্য হাতে পেয়ে টাকা দিন</b><span>ক্যাশ, বিকাশ বা নগদ</span></div>
    </div>`;
}
// ── দোকান ও যোগাযোগ ──
function renderStoreInfo(){
  const s=DB.settings,el=$('storeInfo');
  const addr=s.addr||'',phone=s.phone||'';
  const mapHref=addr?`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addr)}`:'';
  const branches=(s.branches||[]).filter(b=>b.name);
  const row=(ic,l,v)=>v?`<li><span aria-hidden="true">${ic}</span><div><small>${l}</small><b>${v}</b></div></li>`:'';
  el.innerHTML=`<h2 id="storeInfoTitle">দোকান ও যোগাযোগ</h2>
    <div class="store-card">
      <ul class="store-rows">
        ${row('📍','ঠিকানা',_esc(addr||'ঠিকানা এখনো দেওয়া হয়নি'))}
        ${row('🕐','খোলা থাকে',_esc(s.hours||'সকাল ৯টা — রাত ১০টা'))}
        ${row('📞','ফোন',phone?`<a href="tel:${_esc(phone.replace(/[^0-9+]/g,''))}">${_esc(phone)}</a>`:'')}
      </ul>
      <div class="store-actions">
        ${mapHref?`<a class="btn btn-primary" href="${_esc(mapHref)}" target="_blank" rel="noopener">ম্যাপে দেখুন</a>`:''}
        ${phone?`<a class="btn btn-ghost" href="tel:${_esc(phone.replace(/[^0-9+]/g,''))}">ফোন করুন</a>`:''}
      </div>
    </div>
    ${branches.length?`<div class="branch-list">${branches.map(b=>`<div class="info-card"><span class="ic" aria-hidden="true">🏬</span><b>${_esc(b.name)}</b><span>${_esc(b.addr||'')}</span></div>`).join('')}</div>`:''}`;
}
// ── প্রশ্নোত্তর ──
function renderFaq(){
  $('faqWrap').innerHTML=`<h2 id="faqTitle">সাধারণ প্রশ্ন</h2>
    <div class="faq-list">${sfFaqs().map((f,i)=>`<details${i===0?' open':''}><summary>${_esc(f.q)}</summary><p>${_esc(f.a)}</p></details>`).join('')}</div>`;
}
// ── সাবস্ক্রাইব ──
function renderSubscribe(){
  const s=DB.settings,wa=s.whatsapp?`https://wa.me/${waNumber(s.whatsapp)}?text=${encodeURIComponent('আমি নতুন অফারের খবর পেতে চাই।')}`:'';
  $('subscribeWrap').innerHTML=`<div class="sub-card">
    <div><h2 id="subTitle">অফারের খবর সবার আগে পান</h2><p>মোবাইল নম্বর দিন, নতুন অফার এলে জানাব।</p></div>
    <form class="sub-form" onsubmit="subscribeOffers(event)">
      <input id="subPhone" type="tel" inputmode="tel" autocomplete="tel" placeholder="01XXXXXXXXX" aria-label="মোবাইল নম্বর" required>
      <button type="submit" class="btn btn-primary">জানাবেন</button>
      ${wa?`<a class="btn btn-ghost" href="${_esc(wa)}" target="_blank" rel="noopener">WhatsApp-এ জানান</a>`:''}
    </form>
  </div>`;
}
function subscribeOffers(e){
  e.preventDefault();
  const v=$('subPhone').value.trim().replace(/[\s-]/g,'');
  if(!/^(\+?88)?01[3-9]\d{8}$/.test(v)){toast('সঠিক মোবাইল নম্বর দিন','warn');return;}
  const list=(DB.settings.subscribers=DB.settings.subscribers||[]);
  if(list.some(x=>x.phone===v)){toast('এই নম্বর আগেই যোগ করা আছে','info');return;}
  list.push({phone:v,time:new Date().toISOString()});
  save(KEYS.settings,DB.settings);
  addNotif('নতুন সাবস্ক্রাইবার',`${v} অফারের খবর চেয়েছেন`,'info');
  $('subPhone').value='';
  toast('ধন্যবাদ! নতুন অফারের খবর পাবেন','success');
}

// ── সংখ্যায় আমরা ──
function renderStats(){
  const el=$('statsWrap');if(!el) return;
  const prods=shopProducts().length,cats=shopCats().length;
  const orders=(DB.sales||[]).length+(DB.orders||[]).filter(o=>o.status==='Delivered').length;
  const all=_rvPublic?_rvSummary(_rvPublic()):{count:0,avg:0};
  const cell=(n,l)=>`<div><b>${n}</b><span>${l}</span></div>`;
  el.innerHTML=cell(prods,'পণ্য')+cell(cats,'ক্যাটাগরি')+(orders>=10?cell(orders+'+','সফল অর্ডার'):'')+(all.count?cell(all.avg.toFixed(1)+' ★',`${all.count}টি রিভিউ`):'');
}
// ── ক্রেতারা কী বলছেন ──
function renderVoices(){
  const el=$('voicesWrap');if(!el||!window._rvPublic) return;
  const list=_rvPublic().filter(r=>_rvRating(r)>=4&&String(r.comment||'').trim().length>=8).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))).slice(0,3);
  el.hidden=!list.length;if(!list.length) return;
  el.innerHTML=`<h2 id="voicesTitle">ক্রেতারা কী বলছেন</h2><div class="voice-grid">${list.map(r=>{const p=_rvProduct(r);return `<figure class="voice-card">
    <div>${_starHtml(_rvRating(r),15)}</div>
    <blockquote data-no-i18n>${_esc(r.comment)}</blockquote>
    <figcaption><b data-no-i18n>${_esc(r.custName||'ক্রেতা')}</b><button type="button" data-id="${_esc(p.id)}" onclick="openProductQuickView(this.dataset.id)" data-no-i18n>${_esc(p.name)}</button></figcaption></figure>`;}).join('')}</div>
    <button type="button" class="see-all voice-all" onclick="openReviewsPage()">সব রিভিউ দেখুন</button>`;
}

// ── সব একসাথে আঁকা ──
function renderHomeSections(){
  buildHomeSections();
  if(!$('homeSections')) return;
  renderSeason();renderFlash();renderReorder();renderCombos();renderNewest();renderRecentRail();
  renderStats();renderVoices();renderDeliveryInfo();renderStoreInfo();renderFaq();renderSubscribe();
}
(function(){
  const orig=window.renderShop;
  window.renderShop=function(){
    const r=orig.apply(this,arguments);
    try{renderHomeSections();}catch(e){console.error(e);}
    return r;
  };
})();

// ══════════════════════════════════════
//  ⚙️ অ্যাডমিন: স্টোর কনটেন্ট সম্পাদনা
// ══════════════════════════════════════
function openStoreContentModal(){
  const c=sfCfg(),s=c.season||{};
  const catOpts=`<option value="">ছাড়ের পণ্য</option>`+DB.cats.map(x=>`<option value="${_esc(x.id)}" ${s.catId===x.id?'selected':''}>${_esc(x.name)}</option>`).join('');
  openModal('স্টোর কনটেন্ট',`
    <div class="section-title">সিজনাল ব্যানার (ঈদ, রমজান, পহেলা বৈশাখ…)</div>
    <div class="form-group"><label><input type="checkbox" id="sc_on" ${s.on?'checked':''}> হোম পেজে দেখান</label></div>
    <div class="two-col">
      <div class="form-group"><label>ইমোজি</label><input id="sc_emoji" value="${_esc(s.emoji||'🌙')}" maxlength="4"></div>
      <div class="form-group"><label>রং</label><input id="sc_color" type="color" value="${_esc(s.color||'#7a2e8e')}"></div>
    </div>
    <div class="form-group"><label>শিরোনাম</label><input id="sc_title" value="${_esc(s.title||'')}" placeholder="যেমন: ঈদ বাজার শুরু"></div>
    <div class="form-group"><label>ছোট বিবরণ</label><input id="sc_sub" value="${_esc(s.sub||'')}" placeholder="যেমন: সেমাই, চিনি, ঘি এখন কম দামে"></div>
    <div class="form-group"><label>বাটন কোন ক্যাটাগরিতে নিয়ে যাবে</label><select id="sc_cat">${catOpts}</select></div>
    <div class="section-title" style="margin-top:14px">ডেলিভারি</div>
    <div class="form-group"><label>এলাকা ও চার্জ (প্রতি লাইনে একটি: এলাকা | চার্জ)</label><textarea id="sc_areas" rows="3" placeholder="শহরের ভেতরে | 40">${_esc(sfAreas().map(a=>`${a.name} | ${a.charge}`).join('\n'))}</textarea></div>
    <div class="form-group"><label>এত টাকার বেশি কিনলে ডেলিভারি ফ্রি (০ হলে বন্ধ)</label><input id="sc_free" type="number" min="0" value="${_esc(c.freeFrom||0)}"></div>
    <div class="section-title" style="margin-top:14px">সাধারণ প্রশ্ন</div>
    <div class="form-group"><label>প্রতি লাইনে একটি: প্রশ্ন | উত্তর (খালি রাখলে ডিফল্ট প্রশ্ন দেখাবে)</label><textarea id="sc_faq" rows="5">${_esc((c.faqs||[]).map(f=>`${f.q} | ${f.a}`).join('\n'))}</textarea></div>
    <div style="font-size:11px;color:var(--text2)">দোকানের ঠিকানা, সময় ও ফোন সাধারণ সেটিংস থেকে আসে। শাখার তালিকা “শাখা ও ব্র্যান্ড” ট্যাব থেকে আসে।</div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button><button class="btn btn-primary" onclick="saveStoreContent()">সেভ করুন</button>`);
}
function saveStoreContent(){
  const lines=id=>($(id).value||'').split('\n').map(x=>x.trim()).filter(Boolean);
  const pairs=id=>lines(id).map(l=>{const i=l.indexOf('|');return i<0?null:[l.slice(0,i).trim(),l.slice(i+1).trim()];}).filter(p=>p&&p[0]&&p[1]!=='');
  const c=sfCfg();
  c.season={on:$('sc_on').checked,emoji:$('sc_emoji').value.trim(),color:$('sc_color').value,title:$('sc_title').value.trim(),sub:$('sc_sub').value.trim(),catId:$('sc_cat').value};
  c.areas=pairs('sc_areas').map(([name,ch])=>({name,charge:Math.max(0,parseFloat(ch)||0)}));
  c.freeFrom=Math.max(0,parseFloat($('sc_free').value)||0);
  c.faqs=pairs('sc_faq').map(([q,a])=>({q,a})).filter(f=>f.a);
  save(KEYS.settings,DB.settings);
  closeModal();renderShop();
  toast('স্টোর কনটেন্ট সেভ হয়েছে','success');
}
