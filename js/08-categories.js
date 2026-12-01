// ══════════════════════════════════════
//  CATEGORIES
// ══════════════════════════════════════
function renderCats(){
  const body=$('catsBody');
  const q=($('catSearch')||{value:''}).value.toLowerCase();
  const list=DB.cats.map((c,i)=>({...c,_idx:i})).filter(c=>!q||c.name.toLowerCase().includes(q));
  // Precompute this-month sales revenue per category (from sale line-items)
  const thisMonth=today().slice(0,7);
  const catRevenue={};
  (DB.sales||[]).forEach(s=>{
    if(localMonth(s.time)!==thisMonth) return;
    (s.items||[]).forEach(i=>{
      const p=DB.products.find(x=>x.id===i.productId);
      if(p&&p.cat){catRevenue[p.cat]=(catRevenue[p.cat]||0)+(i.price*i.qty);}
    });
  });
  const hiddenN=DB.cats.filter(c=>c.hidden).length;
  $('catFilter').innerHTML=[['all','সব',DB.cats.length],['shown','দোকানে আছে',DB.cats.length-hiddenN],['hidden','লুকানো',hiddenN]]
    .map(([k,label,n])=>`<button type="button" aria-pressed="${_catView===k}" onclick="setCatView('${k}')">${label} <b>${n}</b></button>`).join('');
  $('catShowAll').hidden=!hiddenN;
  $('demoRemoveBtn').hidden=!(DB.products.some(p=>p.demo)||DB.cats.some(c=>c.demo));
  document.querySelectorAll('#page-categories .owner-only').forEach(b=>{if(currentStaff) b.hidden=true;else if(b.id!=='demoRemoveBtn') b.hidden=false;});
  const shown=list.filter(c=>_catView==='all'||(_catView==='hidden')===!!c.hidden);
  body.innerHTML=shown.map(c=>{
    const catProducts=DB.products.filter(p=>p.cat===c.id);
    const stockValue=catProducts.reduce((s,p)=>s+(p.price*p.stock),0);
    const revenue=catRevenue[c.id]||0;
    const id=_esc(c.id),name=_esc(c.name);
    return`<article class="cat-card${c.hidden?' is-hidden':''}" style="--tint:${_tint(c.id)}">
      <div class="cc-head">
        <span class="cc-icon" aria-hidden="true">${_esc(c.icon||'🏷️')}</span>
        <div class="cc-title"><h3>${name}</h3><p>${_esc(c.desc||`${catProducts.length}টি পণ্য`)}</p></div>
      </div>
      <dl class="cc-stats">
        <div><dt>পণ্য</dt><dd>${catProducts.length}</dd></div>
        <div><dt>স্টক মূল্য</dt><dd>${stockValue>0?_money(stockValue):'—'}</dd></div>
        <div><dt>এ মাসের বিক্রয়</dt><dd>${revenue>0?_money(revenue):'—'}</dd></div>
      </dl>
      <label class="cc-switch">
        <input type="checkbox" role="switch" data-id="${id}" ${c.hidden?'':'checked'} onchange="toggleCatHidden(this.dataset.id)" aria-label="${name} দোকানে দেখান">
        <span aria-hidden="true"></span>${c.hidden?'দোকানে লুকানো':'দোকানে দেখাচ্ছে'}
      </label>
      <div class="cc-actions">
        <button type="button" class="btn btn-ghost btn-sm" data-id="${id}" onclick="moveCat(this.dataset.id,-1)" ${c._idx===0?'disabled':''} aria-label="${name} আগে আনুন">◀</button>
        <button type="button" class="btn btn-ghost btn-sm" data-id="${id}" onclick="moveCat(this.dataset.id,1)" ${c._idx===DB.cats.length-1?'disabled':''} aria-label="${name} পরে নিন">▶</button>
        <span class="spacer"></span>
        <button type="button" class="btn btn-warn btn-sm" data-id="${id}" onclick="openCatModal(this.dataset.id)">✏️ সম্পাদনা</button>
        <button type="button" class="btn btn-danger btn-sm" data-id="${id}" onclick="deleteCat(this.dataset.id)" aria-label="${name} মুছুন">🗑️</button>
      </div>
    </article>`;
  }).join('');
  if(!shown.length) body.innerHTML=`<p class="cc-empty">${q?'এই নামে কোনো ক্যাটাগরি নেই':_catView==='hidden'?'কোনো ক্যাটাগরি লুকানো নেই':'কোনো ক্যাটাগরি নেই। "নতুন ক্যাটাগরি" চেপে যোগ করুন'}</p>`;
}
let _catView='all';
function setCatView(v){_catView=v;renderCats();}
// দোকানে দেখানো/লুকানো বদলালে সব জায়গা হালনাগাদ
function _applyCatVisibility(){
  save(KEYS.cats,DB.cats);
  cart=cart.filter(i=>!DB.products.some(p=>p.id===i.productId&&catHidden(p.cat)));
  updateCartUI();renderCats();renderShop();_updateFooter();realtimeUpdate();
}
function toggleCatHidden(id){
  const c=DB.cats.find(x=>x.id===id);if(!c)return;
  c.hidden=!c.hidden;
  _applyCatVisibility();
  toast(c.hidden?`"${c.name}" ও এর পণ্য দোকানে লুকানো হলো`:`"${c.name}" এখন দোকানে দেখাচ্ছে`,c.hidden?'warn':'success');
  logActivity(c.hidden?'🙈':'👁️',c.hidden?'ক্যাটাগরি লুকানো':'ক্যাটাগরি দেখানো',c.name);
  document.querySelector(`#catsBody input[data-id="${CSS.escape(id)}"]`)?.focus({preventScroll:true});
}
function showAllCats(){
  DB.cats.forEach(c=>c.hidden=false);
  _applyCatVisibility();
  toast('সব ক্যাটাগরি দোকানে দেখাচ্ছে');
}
function moveCat(id,dir){
  const i=DB.cats.findIndex(c=>c.id===id);
  const j=i+dir;
  if(i<0||j<0||j>=DB.cats.length)return;
  [DB.cats[i],DB.cats[j]]=[DB.cats[j],DB.cats[i]];
  save(KEYS.cats,DB.cats);renderCats();populateCatFilters();
}
function openCatModal(id){
  const c=id?DB.cats.find(x=>x.id===id):{};
  openModal(id?'ক্যাটাগরি সম্পাদনা':'নতুন ক্যাটাগরি',`
    <div class="form-group"><label>ক্যাটাগরির নাম *</label><input id="mc_name" value="${c?.name||''}"></div>
    <div class="two-col">
      <div class="form-group"><label>আইকন (ইমোজি)</label><input id="mc_icon" value="${c?.icon||'🏷️'}" style="font-size:18px"></div>
      <div class="form-group"><label>রঙ (শপে দেখানোর জন্য)</label><input id="mc_color" type="color" value="${c?.color||_tint(c?.id)}" style="height:40px;padding:2px;cursor:pointer"></div>
    </div>
    <label class="cc-check"><input id="mc_show" type="checkbox" ${c?.hidden?'':'checked'}> দোকানে দেখান</label>
    <div class="form-group"><label>সংক্ষিপ্ত বিবরণ (ঐচ্ছিক — শপ পেজে দেখাবে)</label><input id="mc_desc" value="${c?.desc||''}" placeholder="যেমন: তাজা ফলমূল ও শাকসবজি"></div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-primary" onclick="saveCat('${id||''}')">💾 সেভ করুন</button>`);
}

function saveCat(id){
  const name=$('mc_name').value.trim();
  if(!name){toast('নাম দিন','warn');return;}
  if(DB.cats.find(x=>x.name.toLowerCase()===name.toLowerCase()&&x.id!==id)){toast('এই নামে আরেকটা ক্যাটাগরি আগে থেকেই আছে','warn');return;}
  const color=($('mc_color')||{value:'#e94560'}).value;
  const desc=($('mc_desc')||{value:''}).value.trim();
  const hidden=!$('mc_show').checked;
  if(id){const c=DB.cats.find(x=>x.id===id);c.name=name;c.icon=$('mc_icon').value;c.color=color;c.desc=desc;c.hidden=hidden;delete c.demo;}
  else DB.cats.push({id:`c${uid()}`,name,icon:$('mc_icon').value,color,desc,hidden});
  closeModal();populateCatFilters();_applyCatVisibility();
  toast('ক্যাটাগরি সেভ হয়েছে');
}

function deleteCat(id){
  const cnt=DB.products.filter(p=>p.cat===id).length;
  if(cnt===0){
    confirm2('এই ক্যাটাগরি মুছে ফেলবেন?',()=>{
      DB.cats=DB.cats.filter(x=>x.id!==id);
      save(KEYS.cats,DB.cats);renderCats();populateCatFilters();
      toast('মুছে ফেলা হয়েছে','warn');realtimeUpdate();
    });
    return;
  }
  const otherCats=DB.cats.filter(c=>c.id!==id);
  openModal('⚠️ ক্যাটাগরি মুছুন',`
    <p style="font-size:13px;color:var(--text);margin-bottom:12px">এই ক্যাটাগরিতে <b>${cnt}টি পণ্য</b> আছে। মুছে ফেলার আগে সেগুলো কোন ক্যাটাগরিতে সরাবেন?</p>
    <div class="form-group"><label>পণ্যগুলো স্থানান্তর করুন</label>
      <select id="dc_target" style="background:var(--card2);border:1px solid var(--border);color:var(--text);padding:8px;border-radius:8px;width:100%">
        <option value="">— অন্যান্য (কোনো ক্যাটাগরি নেই) —</option>
        ${otherCats.map(c=>`<option value="${c.id}">${c.icon||''} ${c.name}</option>`).join('')}
      </select>
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-danger" onclick="confirmDeleteCatWithReassign('${id}')">🗑️ মুছে ফেলুন</button>`);
}
function confirmDeleteCatWithReassign(id){
  const targetCat=($('dc_target')||{value:''}).value;
  const cnt=DB.products.filter(p=>p.cat===id).length;
  DB.cats=DB.cats.filter(x=>x.id!==id);
  DB.products.forEach(p=>{if(p.cat===id)p.cat=targetCat;});
  save(KEYS.products,DB.products);
  save(KEYS.cats,DB.cats);
  closeModal();renderCats();populateCatFilters();renderProducts();
  const targetName=targetCat?(DB.cats.find(c=>c.id===targetCat)?.name||''):'অন্যান্য';
  toast(`🗑️ ক্যাটাগরি মুছে ফেলা হয়েছে, ${cnt}টি পণ্য "${targetName}"-এ সরানো হয়েছে`,'warn');
  logActivity('🗑️','ক্যাটাগরি মুছে ফেলা',`${cnt}টি পণ্য → ${targetName}`);
  realtimeUpdate();
}

