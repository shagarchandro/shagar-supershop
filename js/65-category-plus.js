// ══════════════════════════════════════
//  🏷️ ক্যাটাগরি প্লাস: বিস্তারিত (৬ মাসের বিক্রয়, সেরা পণ্য), পণ্য যোগ,
//  মার্জ, ডুপ্লিকেট, ড্র্যাগ করে সাজানো, লিস্ট ভিউ, ফাঁকা পরিষ্কার, রপ্তানি
// ══════════════════════════════════════
const _cxEn=()=>window.LANG==='en';
const _cxv=(()=>{let v='cards';try{v=localStorage.getItem('ss_cat_view')||'cards';}catch(e){}return {view:v};})();
function cxView(v){_cxv.view=v;try{localStorage.setItem('ss_cat_view',v);}catch(e){}renderCats();}
function _cxProds(id){return DB.products.filter(p=>p.cat===id);}

// ───────────── বিস্তারিত ─────────────
function cxDetail(id){
  const c=DB.cats.find(x=>x.id===id);if(!c) return;const en=_cxEn();
  const ps=_cxProds(id),ids=new Set(ps.map(p=>p.id));
  const months=[];for(let i=5;i>=0;i--){const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-i);months.push(localMonth(d));}
  const rev=Object.fromEntries(months.map(m=>[m,0])),qty={};let all=0;
  DB.sales.forEach(s=>{const m=localMonth(s.time);(s.items||[]).forEach(i=>{if(!ids.has(i.productId)) return;const v=i.price*i.qty;if(m in rev) rev[m]+=v;all+=v;qty[i.productId]=(qty[i.productId]||0)+i.qty;});});
  const mx=Math.max(...Object.values(rev),1);
  const top=Object.entries(qty).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([pid,q])=>({p:DB.products.find(x=>x.id===pid),q})).filter(x=>x.p);
  const act=ps.filter(p=>p.active!==false),withCost=act.filter(p=>p.cost>0&&p.price>0);
  const mg=withCost.length?withCost.reduce((s,p)=>s+(p.price-p.cost)/p.price*100,0)/withCost.length:null;
  const val=act.reduce((s,p)=>s+(p.cost>0?p.cost:p.price||0)*p.stock,0);
  const low=act.filter(p=>isLowOrOutStock(p)).sort((a,b)=>a.stock-b.stock).slice(0,5);
  const mn=m=>new Date(m+'-01T00:00:00').toLocaleDateString(en?'en-GB':'bn-BD',{month:'short'});
  openModal(`${_esc(c.icon||'🏷️')} ${_esc(c.name)}`,`
    <div class="cx-kpis"><div><b>${ps.length}</b><small>${en?'Products':'পণ্য'}</small></div><div><b data-no-i18n>${_money(val)}</b><small>${en?'Stock value':'স্টক মূল্য'}</small></div><div><b data-no-i18n>${mg===null?'—':mg.toFixed(0)+'%'}</b><small>${en?'Avg margin':'গড় মার্জিন'}</small></div><div><b data-no-i18n>${_money(all)}</b><small>${en?'All-time sales':'মোট বিক্রয়'}</small></div></div>
    <h4 class="cx-h">${en?'Sales, last 6 months':'গত ৬ মাসের বিক্রয়'}</h4>
    <div class="cx-bars" role="img" aria-label="${en?'Monthly sales':'মাসিক বিক্রয়'}">${months.map(m=>`<div title="${mn(m)}: ${fmt(rev[m])}"><i style="height:${Math.max(rev[m]/mx*100,rev[m]>0?5:1)}%"></i><small data-no-i18n>${mn(m)}</small></div>`).join('')}</div>
    <div class="cx-two"><section><h4 class="cx-h">🏆 ${en?'Top sellers':'সেরা বিক্রিত পণ্য'}</h4>${top.length?`<ul class="cx-list" data-no-i18n>${top.map(t=>`<li><span>${_esc(t.p.name)}</span><b>×${t.q}</b></li>`).join('')}</ul>`:`<p class="cx-note">${en?'No sales yet':'এখনো বিক্রয় নেই'}</p>`}</section>
    <section><h4 class="cx-h">⚠️ ${en?'Low stock':'কম স্টক'}</h4>${low.length?`<ul class="cx-list" data-no-i18n>${low.map(p=>`<li class="${p.stock<=0?'out':''}"><span>${_esc(p.name)}</span><b>${p.stock<=0?(en?'Out':'শেষ'):p.stock}</b></li>`).join('')}</ul>`:`<p class="cx-note">✅ ${en?'All good':'সব ঠিক আছে'}</p>`}</section></div>`,
    `<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button><button class="btn btn-primary" onclick="closeModal();cmView('${_esc(id)}')" ${ps.length?'':'disabled'}>📦 ${en?'View products':'পণ্য দেখুন'}</button>`);
}

// ───────────── পণ্য যোগ (বাছাই করে স্থানান্তর) ─────────────
function cxAssign(id){
  const c=DB.cats.find(x=>x.id===id);if(!c) return;
  window._cxAssignId=id;_cxAssignRender();
}
function _cxAssignRender(){
  const id=window._cxAssignId,c=DB.cats.find(x=>x.id===id);if(!c) return;const en=_cxEn();
  const q=(($('cxQ')||{}).value||'').toLowerCase(),only=window._cxNoneFirst?true:!!($('cxNone')&&$('cxNone').checked);window._cxNoneFirst=false;const keep=new Set([...document.querySelectorAll('.cx-pick input:checked')].map(i=>i.value));
  const none=p=>!p.cat||!DB.cats.some(x=>x.id===p.cat);
  const list=DB.products.filter(p=>p.cat!==id&&p.active!==false&&(!q||p.name.toLowerCase().includes(q))&&(!only||none(p))).slice(0,80);
  openModal(`➕ ${en?'Add products to':'পণ্য যোগ করুন:'} ${_esc(c.name)}`,`
    <div class="cx-tools"><label class="cx-dest">${en?'Move to':'যে ক্যাটাগরিতে'} <select id="cxDest" onchange="window._cxAssignId=this.value;_cxAssignRender()">${DB.cats.map(x=>`<option value="${_esc(x.id)}"${x.id===id?' selected':''}>${_esc(x.icon||'')} ${_esc(x.name)}</option>`).join('')}</select></label><input id="cxQ" type="search" placeholder="🔍 ${en?'Search products':'পণ্য খুঁজুন'}" value="${_esc(q)}" oninput="_cxAssignRender()"><label><input id="cxNone" type="checkbox" ${only?'checked':''} onchange="_cxAssignRender()"> ${en?'Uncategorised only':'শুধু ক্যাটাগরিহীন'}</label></div>
    <div class="cx-pick">${list.map(p=>{const from=DB.cats.find(x=>x.id===p.cat);return `<label><input type="checkbox" value="${_esc(p.id)}" ${keep.has(p.id)?'checked':''}><span data-no-i18n>${_esc(p.icon||'📦')} ${_esc(p.name)}</span><small data-no-i18n>${from?_esc(from.name):(en?'None':'নেই')}</small></label>`;}).join('')||`<p class="cx-note">${en?'No products to add':'যোগ করার মতো পণ্য নেই'}</p>`}</div>`,
    `<button class="btn btn-ghost" onclick="closeModal()">${en?'Cancel':'বাতিল'}</button><button class="btn btn-primary" onclick="cxAssignSave()">✅ ${en?'Move selected':'নির্বাচিত পণ্য আনুন'}</button>`);
  const qi=$('cxQ');if(qi&&q){qi.focus();qi.setSelectionRange(q.length,q.length);}
}
function cxAssignSave(){
  const ids=[...document.querySelectorAll('.cx-pick input:checked')].map(i=>i.value);
  if(!ids.length){toast(_cxEn()?'Select products':'পণ্য বেছে নিন','warn');return;}
  const c=DB.cats.find(x=>x.id===window._cxAssignId);
  DB.products.forEach(p=>{if(ids.includes(p.id)) p.cat=c.id;});
  save(KEYS.products,DB.products);logActivity('🏷️','ক্যাটাগরিতে পণ্য যোগ',`${ids.length}টি → ${c.name}`);
  closeModal();renderCats();try{populateCatFilters();renderProducts();realtimeUpdate();}catch(e){}
  toast(_cxEn()?`${ids.length} products moved`:`${ids.length}টি পণ্য সরানো হয়েছে`,'success');
}

// ───────────── মার্জ ও ডুপ্লিকেট ─────────────
function cxMerge(id){
  const c=DB.cats.find(x=>x.id===id);if(!c) return;const en=_cxEn(),n=_cxProds(id).length;
  openModal(`🔀 ${en?'Merge':'মার্জ'}: ${_esc(c.name)}`,`<p class="cx-note">${en?`All ${n} products of this category move to the one you pick, then this category is removed.`:`এই ক্যাটাগরির ${n}টি পণ্য আপনার বাছাই করা ক্যাটাগরিতে চলে যাবে, তারপর এটি মুছে যাবে।`}</p>
    <div class="form-group"><label>${en?'Merge into':'যে ক্যাটাগরিতে মার্জ হবে'}</label><select id="cxTarget">${DB.cats.filter(x=>x.id!==id).map(x=>`<option value="${_esc(x.id)}">${_esc(x.icon||'')} ${_esc(x.name)}</option>`).join('')}</select></div>`,
    `<button class="btn btn-ghost" onclick="closeModal()">${en?'Cancel':'বাতিল'}</button><button class="btn btn-danger" onclick="cxMergeGo('${_esc(id)}')">🔀 ${en?'Merge':'মার্জ করুন'}</button>`);
}
function cxMergeGo(id){
  const t=$('cxTarget')&&$('cxTarget').value,tc=DB.cats.find(x=>x.id===t),c=DB.cats.find(x=>x.id===id);if(!tc||!c) return;
  DB.products.forEach(p=>{if(p.cat===id) p.cat=t;});
  DB.cats=DB.cats.filter(x=>x.id!==id);
  save(KEYS.products,DB.products);save(KEYS.cats,DB.cats);logActivity('🔀','ক্যাটাগরি মার্জ',`${c.name} → ${tc.name}`);
  closeModal();renderCats();try{populateCatFilters();renderProducts();renderShop();realtimeUpdate();}catch(e){}
  toast(_cxEn()?'Categories merged':'ক্যাটাগরি মার্জ হয়েছে','success');
}
function cxDup(id){
  const c=DB.cats.find(x=>x.id===id);if(!c) return;
  const name=c.name+(_cxEn()?' (copy)':' (কপি)');
  DB.cats.splice(DB.cats.findIndex(x=>x.id===id)+1,0,{...c,id:`c${uid()}`,name,demo:undefined});
  save(KEYS.cats,DB.cats);renderCats();populateCatFilters();toast(_cxEn()?'Category duplicated':'ক্যাটাগরি কপি হয়েছে','success');
}
function cxCleanEmpty(){
  const e=DB.cats.filter(c=>!_cxProds(c.id).length);if(!e.length) return;
  confirm2(_cxEn()?`Delete ${e.length} empty categories?`:`${e.length}টি পণ্যহীন ক্যাটাগরি মুছবেন?`,()=>{
    DB.cats=DB.cats.filter(c=>!e.includes(c));save(KEYS.cats,DB.cats);logActivity('🧹','পণ্যহীন ক্যাটাগরি মুছে ফেলা',`${e.length}টি`);
    renderCats();try{populateCatFilters();renderShop();realtimeUpdate();}catch(x){}toast(_cxEn()?'Cleaned up':'পরিষ্কার হয়েছে','success');
  });
}
function cxExport(){
  const d=_cmData();
  const rows=[['ক্যাটাগরি','পণ্য','স্টক মূল্য','এ মাসের বিক্রয়','কম স্টক','শেষ স্টক','দোকানে']].concat(d.rows.map(r=>[r.c.name,r.n,Math.round(r.val),Math.round(r.rev),r.low,r.out,r.c.hidden?'না':'হ্যাঁ']));
  _exportRows(rows,{file:'categories',title:'ক্যাটাগরি রিপোর্ট'});
}

// ───────────── ড্র্যাগ করে সাজানো ─────────────
let _cxDrag=null;
function _cxDnD(){
  const body=$('catsBody');if(!body) return;
  const ok=!_cm.sort&&!($('catSearch')||{}).value&&_catView==='all'&&_cxv.view==='cards';
  body.querySelectorAll('.cat-card').forEach(card=>{
    const id=card.dataset.cid;if(!id) return;
    card.draggable=!!ok;card.classList.toggle('cx-drag',!!ok);
    if(!ok) return;
    card.ondragstart=e=>{_cxDrag=id;card.classList.add('cx-dragging');e.dataTransfer.effectAllowed='move';try{e.dataTransfer.setData('text/plain',id);}catch(x){}};
    card.ondragend=()=>{_cxDrag=null;body.querySelectorAll('.cx-dragging,.cx-over').forEach(c=>c.classList.remove('cx-dragging','cx-over'));};
    card.ondragover=e=>{if(_cxDrag&&_cxDrag!==id){e.preventDefault();card.classList.add('cx-over');}};
    card.ondragleave=()=>card.classList.remove('cx-over');
    card.ondrop=e=>{
      e.preventDefault();if(!_cxDrag||_cxDrag===id) return;
      const a=DB.cats.findIndex(c=>c.id===_cxDrag),b=DB.cats.findIndex(c=>c.id===id);if(a<0||b<0) return;
      const [m]=DB.cats.splice(a,1);DB.cats.splice(b,0,m);save(KEYS.cats,DB.cats);_cxDrag=null;renderCats();try{populateCatFilters();}catch(x){}
    };
  });
}

// ───────────── কার্ড সাজসজ্জা ও লিস্ট ভিউ ─────────────
function _cxDecorate(){
  const body=$('catsBody');if(!body) return;const en=_cxEn();
  const d=_cmData(),byId=Object.fromEntries(d.rows.map(r=>[r.c.id,r]));
  body.querySelectorAll('.cat-card').forEach(card=>{
    const b=card.querySelector('.cc-actions [data-id]');if(!b) return;const id=b.dataset.id;card.dataset.cid=id;
    const r=byId[id];if(!r||card.querySelector('.cx-more-wrap')) return;
    // গড় মার্জিন
    const wc=_cxProds(id).filter(p=>p.active!==false&&p.cost>0&&p.price>0);
    if(wc.length){const mg=wc.reduce((s,p)=>s+(p.price-p.cost)/p.price*100,0)/wc.length,dl=card.querySelector('.cc-stats');
      if(dl) dl.insertAdjacentHTML('beforeend',`<div><dt>${en?'Avg margin':'গড় মার্জিন'}</dt><dd class="${mg<10?'cx-bad':''}" data-no-i18n>${mg.toFixed(0)}%</dd></div>`);}
    // শিরোনামে ক্লিক = বিস্তারিত
    const h=card.querySelector('.cc-title h3');if(h){h.tabIndex=0;h.setAttribute('role','button');h.classList.add('cx-link');h.onclick=()=>cxDetail(id);h.onkeydown=e=>{if(e.key==='Enter') cxDetail(id);};}
    // ⋯ মেনু
    const act=card.querySelector('.cc-actions'),del=act.querySelector('.btn-danger');
    const wrap=document.createElement('span');wrap.className='pm-more-wrap cx-more-wrap';
    wrap.innerHTML=`<button type="button" class="btn btn-ghost btn-sm pm-more" aria-haspopup="true" aria-label="${en?'More actions':'আরও অ্যাকশন'}" onclick="pmMenu(this)">⋯</button><div class="pm-menu" role="menu">
      <button type="button" class="btn" role="menuitem" onclick="cxDetail('${_esc(id)}')">📊 ${en?'Details':'বিস্তারিত'}</button>
      <button type="button" class="btn" role="menuitem" onclick="cxAssign('${_esc(id)}')">➕ ${en?'Add products':'পণ্য যোগ করুন'}</button>
      <button type="button" class="btn" role="menuitem" onclick="cxDup('${_esc(id)}')">📑 ${en?'Duplicate':'ডুপ্লিকেট'}</button>
      <button type="button" class="btn" role="menuitem" onclick="cxMerge('${_esc(id)}')" ${DB.cats.length<2?'disabled':''}>🔀 ${en?'Merge into…':'অন্যটির সাথে মার্জ'}</button></div>`;
    act.insertBefore(wrap,del);
  });
}
function _cxBar(){
  const bar=document.querySelector('#page-categories .cat-bar');if(!bar) return;const en=_cxEn(),d=_cmData();
  let t=$('cxTools');
  if(!t){t=document.createElement('div');t.id='cxTools';t.className='cx-bar';bar.insertAdjacentElement('afterend',t);}
  const emptyN=d.rows.filter(r=>!r.n).length;
  t.innerHTML=`${d.none?`<button type="button" class="cx-warn" onclick="cxUncat()">⚠️ ${en?`${d.none} products have no category`:`${d.none}টি পণ্যের ক্যাটাগরি নেই`} <u>${en?'Assign':'ঠিক করুন'}</u></button>`:''}
    <span class="spacer"></span>
    ${emptyN?`<button type="button" class="btn btn-ghost btn-sm" onclick="cxCleanEmpty()">🧹 ${en?'Remove empty':'পণ্যহীন মুছুন'} (${emptyN})</button>`:''}
    <button type="button" class="btn btn-ghost btn-sm" onclick="cxExport()">📤 ${en?'Export':'রপ্তানি'}</button>
    <span class="pp-view" role="group"><button type="button" data-v="cards" class="${_cxv.view==='cards'?'on':''}" aria-pressed="${_cxv.view==='cards'}" aria-label="${en?'Card view':'কার্ড ভিউ'}" onclick="cxView('cards')">▦</button><button type="button" data-v="list" class="${_cxv.view==='list'?'on':''}" aria-pressed="${_cxv.view==='list'}" aria-label="${en?'List view':'লিস্ট ভিউ'}" onclick="cxView('list')">☰</button></span>`;
  $('catsBody').classList.toggle('cx-list-view',_cxv.view==='list');
}
function cxUncat(){
  const first=DB.cats[0];if(!first){toast(_cxEn()?'Create a category first':'আগে একটি ক্যাটাগরি বানান','warn');return;}
  window._cxAssignId=first.id;window._cxNoneFirst=true;_cxAssignRender();
}
(function(){
  const o=window.renderCats;
  window.renderCats=function(){const r=o.apply(this,arguments);try{_cxBar();_cxDecorate();_cxDnD();}catch(e){console.error(e);}return r;};
})();
