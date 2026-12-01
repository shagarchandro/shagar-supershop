// ══════════════════════════════════════
//  PRODUCT REVIEWS / RATING
//  রিভিউ ডেটা: {id,productId,custId,custName,rating,comment,date, reply?,replyDate?,hidden?}
// ══════════════════════════════════════
const RV_LABELS=['','খুব খারাপ','খারাপ','মোটামুটি','ভালো','চমৎকার'];
const RV_PAGE_SIZE=10;
let _rvPage={star:0,sort:'new',limit:RV_PAGE_SIZE};
let _rvPop={pid:'',star:0,sort:'new',draft:0};
let _rvAdmin={filter:'all'};

function _rvRating(r){return Math.min(5,Math.max(1,Math.round(+r.rating)||1));}
function _rvAll(){return (DB.reviews||[]).filter(r=>r&&r.id&&r.productId);}
function _rvProduct(r){return DB.products.find(p=>p.id===r.productId);}
// ক্রেতাদের কাছে দেখানোর মতো রিভিউ (লুকানো রিভিউ ও লুকানো পণ্য বাদ)
function _rvPublic(){return _rvAll().filter(r=>{const p=_rvProduct(r);return !r.hidden&&p&&shopVisible(p);});}
function _rvSummary(list){
  const dist=[0,0,0,0,0,0];
  list.forEach(r=>dist[_rvRating(r)]++);
  const count=list.length;
  const avg=count?list.reduce((s,r)=>s+_rvRating(r),0)/count:0;
  return {avg,count,dist};
}
function _rvSort(list,mode){
  const newest=(a,b)=>String(b.date||'').localeCompare(String(a.date||''));
  return [...list].sort((a,b)=>mode==='high'?_rvRating(b)-_rvRating(a)||newest(a,b)
    :mode==='low'?_rvRating(a)-_rvRating(b)||newest(a,b):newest(a,b));
}
function _getProductRating(pid){
  const {avg,count}=_rvSummary(_rvAll().filter(r=>r.productId===pid&&!r.hidden));
  return {avg,count};
}
function _starHtml(avg,size=13){
  const full=Math.round(avg);
  let s='';
  for(let i=1;i<=5;i++) s+=`<span style="font-size:${size}px;color:${i<=full?'#f5a623':'var(--text3)'}">★</span>`;
  return `<span style="white-space:nowrap" role="img" aria-label="৫ এর মধ্যে ${(+avg||0).toFixed(1)} স্টার">${s}</span>`;
}
// এই ক্রেতা পণ্যটি সত্যিই কিনেছেন কি না (ডেলিভারি হওয়া অর্ডার বা দোকানের বিল)
function _rvBought(custId,pid){
  const u=(DB.custUsers||[]).find(c=>c.id===custId);
  const mine=o=>(custId&&o.custId===custId)||(u&&u.phone&&o.custPhone===u.phone);
  const has=o=>(o.items||[]).some(i=>i.productId===pid);
  return (DB.orders||[]).some(o=>o.status==='Delivered'&&mine(o)&&has(o))
    ||(DB.sales||[]).some(s=>!s.refunded&&s.status!=='Cancelled'&&mine(s)&&has(s));
}
function _rvDate(v){const d=new Date(v);return isNaN(d)?'':d.toLocaleDateString('bn-BD',{day:'numeric',month:'long',year:'numeric'});}
// অন্য ট্যাবের পরিবর্তন যেন হারিয়ে না যায়, লেখার আগে তাজা ডেটা পড়া
function _rvFresh(){DB.reviews=load(KEYS.reviews)||[];return DB.reviews;}
function _rvSaved(){
  save(KEYS.reviews,DB.reviews);
  renderShop();
  updateReviewBadge();
}

// ── রিভিউ কার্ড ও সারাংশ (পপআপ ও পেজ দুই জায়গায়) ──
function _rvCard(r,{product=false}={}){
  const p=_rvProduct(r),n=_rvRating(r),name=String(r.custName||'ক্রেতা');
  const mine=!!currentCust&&r.custId===currentCust.id;
  const img=p?.img;
  return `<article class="rv-card${mine?' mine':''}">
    <header>
      <span class="rv-avatar" style="--tint:${_tint(String(r.custId||name))}" aria-hidden="true">${_esc(Array.from(name.trim())[0]||'?')}</span>
      <div class="rv-who"><b>${_esc(name)}${mine?' <em>(আপনি)</em>':''}</b>
        <small><time>${_rvDate(r.date)}</time>${_rvBought(r.custId,r.productId)?'<span class="rv-bought">✔ কিনেছেন</span>':''}</small></div>
    </header>
    <div class="rv-rate">${_starHtml(n,16)}<span>${RV_LABELS[n]}</span></div>
    ${r.comment?`<p class="rv-text">${_esc(r.comment)}</p>`:''}
    ${r.reply?`<div class="rv-reply"><b>🏪 ${_esc(DB.settings.name||'দোকান')} এর উত্তর</b><p>${_esc(r.reply)}</p></div>`:''}
    ${mine&&r.hidden?'<p class="rv-note">আপনার এই রিভিউটি দোকান থেকে লুকানো আছে, অন্যরা দেখতে পাচ্ছেন না।</p>':''}
    ${product&&p?`<button type="button" class="rv-product" data-pid="${_esc(p.id)}" onclick="openProductQuickView(this.dataset.pid)">
      <span aria-hidden="true">${img?`<img src="${_esc(img)}" alt="" loading="lazy">`:_esc(p.icon||'📦')}</span><b>${_esc(p.name)}</b><i>পণ্য দেখুন</i></button>`:''}
    ${mine?`<button type="button" class="rv-del" data-id="${_esc(r.id)}" onclick="deleteReview(this.dataset.id)">রিভিউ মুছুন</button>`:''}
  </article>`;
}
function _rvSummaryHtml(sum,active,fn){
  return `<div class="rv-summary">
    <div class="rv-score"><b>${sum.count?sum.avg.toFixed(1):'—'}</b>${_starHtml(sum.avg,18)}<small>${sum.count}টি রিভিউ</small></div>
    <div class="rv-bars" role="group" aria-label="স্টার অনুযায়ী বাছুন">${[5,4,3,2,1].map(i=>`
      <button type="button" aria-pressed="${active===i}" ${sum.dist[i]||active===i?'':'disabled'} onclick="${fn}(${i})">
        <span>${i} ★</span><i><u style="width:${sum.count?sum.dist[i]/sum.count*100:0}%"></u></i><em>${sum.dist[i]}</em></button>`).join('')}</div>
  </div>`;
}
function _rvToolbar(shown,star,sort,fn,sortFn){
  return `<div class="rv-tools">
    <span>${star?`${star} স্টারের ${shown}টি <button type="button" onclick="${fn}(${star})">✕ সব দেখুন</button>`:`${shown}টি রিভিউ`}</span>
    <select aria-label="রিভিউ সাজানোর ধরন" onchange="${sortFn}(this.value)">
      ${[['new','নতুন আগে'],['high','বেশি রেটিং আগে'],['low','কম রেটিং আগে']].map(([v,t])=>`<option value="${v}" ${v===sort?'selected':''}>${t}</option>`).join('')}
    </select></div>`;
}

// ── পণ্যের রিভিউ পপআপ ──
function openProductReviews(pid){
  const p=DB.products.find(x=>x.id===pid);if(!p)return;
  const mine=currentCust?_rvAll().find(r=>r.productId===pid&&r.custId===currentCust.id):null;
  _rvPop={pid,star:0,sort:'new',draft:mine?_rvRating(mine):0};
  const form=currentCust?`
    <form class="rv-form" onsubmit="event.preventDefault();submitReview(_rvPop.pid)">
      <h4>${mine?'আপনার রিভিউ বদলান':'রিভিউ লিখুন'}</h4>
      <div id="reviewStarInput" role="radiogroup" aria-label="রেটিং">${[1,2,3,4,5].map(i=>`<button type="button" role="radio" data-i="${i}" aria-label="${i} স্টার, ${RV_LABELS[i]}" onclick="_setReviewStar(${i})">★</button>`).join('')}</div>
      <div id="reviewStarLabel" aria-live="polite"></div>
      <textarea id="reviewComment" maxlength="500" rows="3" aria-label="মন্তব্য" placeholder="পণ্যটি কেমন লাগল? (ঐচ্ছিক)" oninput="_rvCount()">${_esc(mine?.comment||'')}</textarea>
      <div class="rv-form-foot"><small id="reviewCount"></small><button type="submit" class="btn btn-primary">${mine?'পরিবর্তন সেভ করুন':'রিভিউ জমা দিন'}</button></div>
      ${mine?.reply?'<small class="rv-hint">রিভিউ বদলালে দোকানের আগের উত্তরটি সরে যাবে।</small>':''}
    </form>`
    :`<div class="rv-login"><p>রিভিউ দিতে আগে লগইন করুন।</p><button type="button" class="btn btn-primary" onclick="closeModal();showCustAuth('login')">লগইন করুন</button></div>`;
  openModal(`${_esc(p.name)} — রিভিউ`,`<div class="rv rv-pop"><div id="rvPopTop"></div>${form}<div id="rvPopList"></div></div>`,
    `<button type="button" class="btn btn-ghost" data-pid="${_esc(pid)}" onclick="openProductQuickView(this.dataset.pid)">পণ্য দেখুন</button><button type="button" class="btn btn-ghost" onclick="closeModal()">বন্ধ করুন</button>`);
  $('modalBox').classList.add('rv-modal');
  $('modalBox').scrollTop=0;$('modalBody').scrollTop=0;
  _rvRenderPop();
  if(currentCust){_setReviewStar(_rvPop.draft);_rvCount();}
}
// ফর্মে লেখা অক্ষত রেখে শুধু সারাংশ ও তালিকা নতুন করে আঁকা
function _rvRenderPop(){
  const top=$('rvPopTop'),box=$('rvPopList');if(!top||!box)return;
  const all=_rvAll().filter(r=>r.productId===_rvPop.pid);
  const pub=all.filter(r=>!r.hidden);
  const own=currentCust?all.filter(r=>r.hidden&&r.custId===currentCust.id):[];
  const list=_rvSort([...pub,...own],_rvPop.sort).filter(r=>!_rvPop.star||_rvRating(r)===_rvPop.star);
  top.innerHTML=_rvSummaryHtml(_rvSummary(pub),_rvPop.star,'_rvPopStar');
  box.innerHTML=pub.length||own.length
    ?_rvToolbar(list.length,_rvPop.star,_rvPop.sort,'_rvPopStar','_rvPopSort')+list.map(r=>_rvCard(r)).join('')
    :'<p class="rv-empty">এখনো কোনো রিভিউ নেই। প্রথম রিভিউ আপনিই দিন!</p>';
}
function _rvPopStar(i){_rvPop.star=_rvPop.star===i?0:i;_rvRenderPop();}
function _rvPopSort(v){_rvPop.sort=v;_rvRenderPop();}
function _rvCount(){const t=$('reviewComment'),c=$('reviewCount');if(t&&c)c.textContent=`${t.value.length}/500`;}
function _setReviewStar(i){
  _rvPop.draft=i;
  document.querySelectorAll('#reviewStarInput button').forEach(el=>{
    el.classList.toggle('on',+el.dataset.i<=i);
    el.setAttribute('aria-checked',+el.dataset.i===i);
  });
  const l=$('reviewStarLabel');if(l)l.textContent=i?`${i} স্টার: ${RV_LABELS[i]}`:'স্টারে চাপ দিয়ে রেটিং দিন';
}
function submitReview(pid){
  if(!currentCust){toast('রিভিউ দিতে লগইন করুন','warn');return;}
  if(!DB.products.some(p=>p.id===pid))return;
  const rating=_rvPop.draft;
  if(!rating){toast('স্টার রেটিং দিন','warn');return;}
  const comment=($('reviewComment')||{value:''}).value.trim().slice(0,500);
  const list=_rvFresh(),now=new Date().toISOString();
  const old=list.find(r=>r.productId===pid&&r.custId===currentCust.id);
  if(old){
    if(old.rating!==rating||(old.comment||'')!==comment){
      Object.assign(old,{rating,comment,date:now,custName:currentCust.name});
      delete old.reply;delete old.replyDate;
    }
  }else{
    list.push({id:`rv${uid()}`,productId:pid,custId:currentCust.id,custName:currentCust.name,rating,comment,date:now});
  }
  _rvSaved();
  toast(old?'রিভিউ সেভ হয়েছে':'রিভিউ জমা হয়েছে, ধন্যবাদ!','success');
  openProductReviews(pid);
}
// ক্রেতা নিজের রিভিউ, আর অনুমতি থাকা অ্যাডমিন যেকোনো রিভিউ মুছতে পারেন
function deleteReview(id){
  const r=_rvAll().find(x=>x.id===id);if(!r)return;
  const own=!!currentCust&&r.custId===currentCust.id;
  const asAdmin=document.body.classList.contains('admin-mode')&&_rvCanManage();
  if(!own&&!asAdmin)return;
  confirm2('এই রিভিউটি স্থায়ীভাবে মুছে ফেলবেন?',()=>{
    DB.reviews=_rvFresh().filter(x=>x.id!==id);
    _rvSaved();
    toast('রিভিউ মুছে ফেলা হয়েছে','warn');
    if(asAdmin){logActivity('🗑️','রিভিউ মুছে ফেলা',`${r.custName||''} · ${_rvProduct(r)?.name||''}`);renderAdminReviews();}
    else openProductReviews(r.productId);
  });
}

// ── দোকানের রিভিউ পেজ ──
function _rvIsOpen(){return $('shopPanel').classList.contains('reviews-open');}
function openReviewsPage(){
  closeModal();
  toggleStoreSide(false);
  $('shopSearch').value='';$('shopSort').value='';
  _rvPage={star:0,sort:'new',limit:RV_PAGE_SIZE};
  $('shopPanel').classList.add('reviews-open');
  if(location.hash!=='#reviews') history.pushState(null,'','#reviews');
  setShopCat('');
  window.scrollTo({top:0});
}
function closeReviewsPage(){
  if(location.hash==='#reviews') history.replaceState(null,'',location.pathname+location.search);
  if(!_rvIsOpen())return;
  $('shopPanel').classList.remove('reviews-open');
  renderStoreSide($('shopCatFilter').value);
}
function syncReviewsRoute(){
  const want=location.hash==='#reviews';
  if(want===_rvIsOpen())return;
  $('shopPanel').classList.toggle('reviews-open',want);
  renderShop();
  window.scrollTo({top:0});
}
window.addEventListener('popstate',syncReviewsRoute);
window.addEventListener('hashchange',syncReviewsRoute);

function renderReviewsPage(){
  const box=$('reviewsPage');if(!box||!_rvIsOpen())return;
  const pub=_rvPublic();
  const list=_rvSort(pub,_rvPage.sort).filter(r=>!_rvPage.star||_rvRating(r)===_rvPage.star);
  const left=list.length-_rvPage.limit;
  box.innerHTML=`<div class="rv">
    <div class="rv-head">
      <div><button type="button" class="rv-back" onclick="goStoreHome()">‹ দোকানে ফিরুন</button>
        <h1 id="reviewsTitle">ক্রেতার রিভিউ</h1><p>আমাদের পণ্য নিয়ে ক্রেতারা যা লিখেছেন</p></div>
      <button type="button" class="btn btn-primary rv-write" onclick="openReviewPicker()">✍️ রিভিউ লিখুন</button>
    </div>
    ${pub.length?`${_rvSummaryHtml(_rvSummary(pub),_rvPage.star,'_rvPageStar')}
      ${_rvToolbar(list.length,_rvPage.star,_rvPage.sort,'_rvPageStar','_rvPageSort')}
      <div class="rv-grid">${list.slice(0,_rvPage.limit).map(r=>_rvCard(r,{product:true})).join('')}</div>
      ${left>0?`<button type="button" class="btn btn-ghost rv-more" onclick="_rvPageMore()">আরও দেখুন (${left}টি বাকি)</button>`:''}`
    :`<div class="rv-empty big"><span aria-hidden="true">⭐</span><p>এখনো কোনো রিভিউ নেই।<br>কোনো পণ্য কিনে থাকলে প্রথম রিভিউটি লিখুন।</p></div>`}
  </div>`;
}
function _rvPageStar(i){_rvPage.star=_rvPage.star===i?0:i;_rvPage.limit=RV_PAGE_SIZE;renderReviewsPage();}
function _rvPageSort(v){_rvPage.sort=v;_rvPage.limit=RV_PAGE_SIZE;renderReviewsPage();}
function _rvPageMore(){_rvPage.limit+=RV_PAGE_SIZE;renderReviewsPage();}

// "রিভিউ লিখুন": আগে পণ্য বাছাই
function openReviewPicker(){
  if(!currentCust){toast('রিভিউ দিতে আগে লগইন করুন','warn');showCustAuth('login');return;}
  openModal('কোন পণ্যের রিভিউ দেবেন?',`<div class="rv rv-pick">
    <input type="search" id="rvPickSearch" placeholder="পণ্যের নাম লিখুন" aria-label="পণ্য খুঁজুন" oninput="_rvPickList()">
    <div id="rvPickList"></div></div>`,'<button type="button" class="btn btn-ghost" onclick="closeModal()">বন্ধ করুন</button>');
  $('modalBox').classList.add('rv-modal');
  _rvPickList();
}
function _rvPickList(){
  const box=$('rvPickList');if(!box)return;
  const q=$('rvPickSearch').value.trim().toLowerCase();
  const done=new Set(_rvAll().filter(r=>r.custId===currentCust.id).map(r=>r.productId));
  const items=shopProducts().filter(p=>!q||p.name.toLowerCase().includes(q))
    .map(p=>({p,bought:_rvBought(currentCust.id,p.id)})).sort((a,b)=>b.bought-a.bought);
  box.innerHTML=items.slice(0,30).map(({p,bought})=>`<button type="button" data-pid="${_esc(p.id)}" onclick="openProductReviews(this.dataset.pid)">
      <span aria-hidden="true">${_esc(p.icon||'📦')}</span><b>${_esc(p.name)}</b><small>${done.has(p.id)?'রিভিউ দিয়েছেন':bought?'আপনি কিনেছেন':''}</small></button>`).join('')
    +(items.length>30?'<p class="rv-hint">আরও পণ্য পেতে নাম লিখে খুঁজুন।</p>':'')
    ||'<p class="rv-empty">এই নামে কোনো পণ্য পাওয়া যায়নি।</p>';
}

// হোম পেজের সাম্প্রতিক রিভিউ ও ফুটারের রেটিং
function renderHomeReviews(){
  const box=$('homeReviews');if(!box)return;
  const pub=_rvPublic();
  box.hidden=!pub.length;
  if(!pub.length){box.innerHTML='';return;}
  const sum=_rvSummary(pub);
  const latest=_rvSort(pub,'new').sort((a,b)=>!!b.comment-!!a.comment).slice(0,3);
  box.innerHTML=`<div class="rv">
    <div class="rv-home-head"><div><h2 id="homeReviewsTitle">ক্রেতারা যা বলছেন</h2><p>${_starHtml(sum.avg,15)} <b>${sum.avg.toFixed(1)}</b> · ${sum.count}টি রিভিউ</p></div>
      <button type="button" class="see-all" onclick="openReviewsPage()">সব রিভিউ</button></div>
    <div class="rv-grid">${latest.map(r=>_rvCard(r,{product:true})).join('')}</div></div>`;
}
function renderFooterRating(){
  const fr=$('footerRating');if(!fr)return;
  const sum=_rvSummary(_rvPublic());
  fr.hidden=!sum.count;
  fr.innerHTML=sum.count?`<button type="button" onclick="openReviewsPage()">${_starHtml(sum.avg,14)} <b>${sum.avg.toFixed(1)}</b> <span>(${sum.count}টি রিভিউ)</span></button>`:'';
}
function renderReviewViews(){renderHomeReviews();renderReviewsPage();renderFooterRating();}

// ── অ্যাডমিন: রিভিউ ব্যবস্থাপনা ──
function _rvCanManage(){
  if(!isAdmin)return false;
  if(!currentStaff)return true;
  return !(ROLE_PERMISSIONS[currentStaff.role]||ROLE_PERMISSIONS.pos).hideSidebarPages.includes('reviews');
}
function updateReviewBadge(){
  const b=$('reviewSidebarBadge');if(!b)return;
  const n=_rvAll().filter(r=>!r.reply&&!r.hidden).length;
  b.hidden=!n;b.textContent=n;
}
function renderAdminReviews(){
  const box=$('admRvList');if(!box||!_rvCanManage())return;
  const all=_rvAll(),visible=all.filter(r=>!r.hidden),sum=_rvSummary(visible);
  const tests={all:()=>true,unreplied:r=>!r.reply&&!r.hidden,low:r=>_rvRating(r)<=2,hidden:r=>!!r.hidden};
  const stat=(label,val)=>`<div><small>${label}</small><b>${val}</b></div>`;
  $('admRvStats').innerHTML=stat('গড় রেটিং',sum.count?`${sum.avg.toFixed(1)} ★`:'—')+stat('মোট রিভিউ',all.length)
    +stat('উত্তর বাকি',all.filter(tests.unreplied).length)+stat('লুকানো',all.filter(tests.hidden).length);
  $('admRvFilters').innerHTML=[['all','সব'],['unreplied','উত্তর বাকি'],['low','১–২ স্টার'],['hidden','লুকানো']].map(([k,t])=>
    `<button type="button" class="btn btn-sm ${_rvAdmin.filter===k?'btn-primary':'btn-ghost'}" aria-pressed="${_rvAdmin.filter===k}" onclick="_rvAdminFilter('${k}')">${t} (${all.filter(tests[k]).length})</button>`).join('');
  const q=($('admRvSearch').value||'').trim().toLowerCase();
  const list=_rvSort(all.filter(tests[_rvAdmin.filter]),$('admRvSort').value).filter(r=>!q||
    `${r.custName||''} ${r.comment||''} ${_rvProduct(r)?.name||''}`.toLowerCase().includes(q));
  box.innerHTML=list.map(r=>{
    const p=_rvProduct(r),n=_rvRating(r),id=_esc(r.id);
    const phone=(DB.custUsers||[]).find(c=>c.id===r.custId)?.phone||'';
    return `<article class="adm-rv${r.hidden?' off':''}${n<=2?' low':''}">
      <header><div><b>${_esc(r.custName||'ক্রেতা')}</b><small>${_esc(phone)}${phone?' · ':''}${_rvDate(r.date)}${_rvBought(r.custId,r.productId)?' · ✔ কিনেছেন':''}</small></div>
        <div class="adm-rv-rate">${_starHtml(n,15)}${r.hidden?'<span class="badge badge-danger">লুকানো</span>':''}</div></header>
      <div class="adm-rv-product">${_esc(p?.icon||'📦')} ${p?_esc(p.name):'মুছে ফেলা পণ্য'}</div>
      <p>${r.comment?_esc(r.comment):'<i>কোনো মন্তব্য লেখেননি</i>'}</p>
      ${r.reply?`<div class="rv-reply"><b>আপনার উত্তর</b><p>${_esc(r.reply)}</p></div>`:''}
      <footer>
        <button type="button" class="btn btn-primary btn-sm" data-id="${id}" onclick="openReviewReply(this.dataset.id)">${r.reply?'উত্তর বদলান':'উত্তর দিন'}</button>
        <button type="button" class="btn btn-ghost btn-sm" data-id="${id}" onclick="toggleReviewHidden(this.dataset.id)">${r.hidden?'👁️ দেখান':'🙈 লুকান'}</button>
        <button type="button" class="btn btn-danger btn-sm" data-id="${id}" onclick="deleteReview(this.dataset.id)">মুছুন</button>
      </footer></article>`;}).join('')
    ||`<div class="adm-rv-empty">${all.length?'এই ফিল্টারে কোনো রিভিউ নেই।':'এখনো কোনো রিভিউ আসেনি।'}</div>`;
  updateReviewBadge();
}
function _rvAdminFilter(k){_rvAdmin.filter=k;renderAdminReviews();}
function openReviewReply(id){
  const r=_rvAll().find(x=>x.id===id);if(!r||!_rvCanManage())return;
  openModal('রিভিউয়ের উত্তর',`<div class="rv rv-answer">
    <blockquote><b>${_esc(r.custName||'ক্রেতা')}</b> ${_starHtml(_rvRating(r),13)}<p>${_esc(r.comment||'কোনো মন্তব্য নেই')}</p></blockquote>
    <textarea id="rvReplyText" rows="4" maxlength="500" aria-label="আপনার উত্তর" placeholder="ক্রেতাকে ভদ্রভাবে উত্তর লিখুন">${_esc(r.reply||'')}</textarea>
    <p class="rv-hint">উত্তরটি ক্রেতারা রিভিউয়ের নিচে দেখবেন। খালি রেখে সেভ করলে উত্তর মুছে যাবে।</p></div>`,
    `<button type="button" class="btn btn-ghost" onclick="closeModal()">বাতিল</button><button type="button" class="btn btn-primary" data-id="${_esc(id)}" onclick="saveReviewReply(this.dataset.id)">উত্তর সেভ করুন</button>`);
  $('modalBox').classList.add('rv-modal');
}
function saveReviewReply(id){
  if(!_rvCanManage())return;
  const text=$('rvReplyText').value.trim().slice(0,500);
  const r=_rvFresh().find(x=>x.id===id);
  if(!r){toast('রিভিউটি আর নেই','warn');closeModal();renderAdminReviews();return;}
  if(text){r.reply=text;r.replyDate=new Date().toISOString();}
  else{delete r.reply;delete r.replyDate;}
  _rvSaved();closeModal();renderAdminReviews();
  logActivity('💬',text?'রিভিউয়ের উত্তর':'রিভিউয়ের উত্তর মুছে ফেলা',`${r.custName||''} · ${_rvProduct(r)?.name||''}`);
  toast(text?'উত্তর সেভ হয়েছে':'উত্তর মুছে ফেলা হয়েছে','success');
}
function toggleReviewHidden(id){
  if(!_rvCanManage())return;
  const r=_rvFresh().find(x=>x.id===id);if(!r)return;
  r.hidden=!r.hidden;
  _rvSaved();renderAdminReviews();
  logActivity(r.hidden?'🙈':'👁️',r.hidden?'রিভিউ লুকানো':'রিভিউ দেখানো',`${r.custName||''} · ${_rvProduct(r)?.name||''}`);
  toast(r.hidden?'রিভিউ লুকানো হয়েছে':'রিভিউ আবার দেখানো হচ্ছে','success');
}
