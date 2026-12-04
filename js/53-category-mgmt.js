// ══════════════════════════════════════
//  🏷️ ক্যাটাগরি আপডেট: সারাংশ কার্ড, ফিল্টার ও সাজানো, বিক্রয় অংশ বার,
//  কম স্টক সতর্কতা, "পণ্য দেখুন" শর্টকাট, আইকন বাছাই
// ══════════════════════════════════════
const _cm={sort:''};
const _CM_ICONS=['🥬','🍎','🥛','🍞','🥩','🐟','🥚','🍚','🧂','🥤','🍪','🍫','🧴','🧼','🧹','👶','💊','🏠','📱','👕','✏️','🏷️'];
function _cmMoney(p){return (p.cost>0?p.cost:(p.price||0))*(p.stock||0);}
function _cmData(){
  const month=today().slice(0,7),rev={};let total=0;
  (DB.sales||[]).forEach(s=>{
    if(localMonth(s.time)!==month) return;
    (s.items||[]).forEach(i=>{
      const p=DB.products.find(x=>x.id===i.productId);
      if(p&&p.cat){const v=i.price*i.qty;rev[p.cat]=(rev[p.cat]||0)+v;total+=v;}
    });
  });
  const rows=DB.cats.map((c,i)=>{
    const ps=DB.products.filter(p=>p.cat===c.id);
    return {c,i,n:ps.length,val:ps.reduce((s,p)=>s+_cmMoney(p),0),rev:rev[c.id]||0,
      low:ps.filter(p=>p.active!==false&&p.stock>0&&isLowOrOutStock(p)).length,out:ps.filter(p=>p.active!==false&&p.stock===0).length};
  });
  return {rows,total,none:DB.products.filter(p=>!p.cat||!DB.cats.some(c=>c.id===p.cat)).length};
}
function cmSort(v){_cm.sort=v;renderCats();}
function cmView(id){
  // সংশ্লিষ্ট ক্যাটাগরির পণ্য তালিকায় যান
  const btn=document.querySelector('.sidebar-item[onclick*="showPage(\'products\'"]');
  showPage('products',btn);
  populateCatFilters();
  const sel=$('prodCatFilter');if(sel) sel.value=id;
  prodPage=1;
  renderProducts();
}
function renderCats(){
  const body=$('catsBody');if(!body) return;
  const q=($('catSearch')||{value:''}).value.toLowerCase().trim();
  const d=_cmData(),hiddenN=DB.cats.filter(c=>c.hidden).length,emptyN=d.rows.filter(r=>!r.n).length;
  const topRev=Math.max(0,...d.rows.map(r=>r.rev));
  const lowN=d.rows.reduce((s,r)=>s+r.low+r.out,0);
  // সারাংশ
  let sum=$('cmSummary');
  if(!sum){sum=document.createElement('div');sum.id='cmSummary';const tb=$('page-categories').querySelector('.toolbar');tb.insertAdjacentElement('beforebegin',sum);}
  const card=(ic,n,l,cls)=>`<div class="cm-card ${cls||''}"><span class="cm-ic" aria-hidden="true">${ic}</span><span><b>${n}</b><small>${l}</small></span></div>`;
  sum.innerHTML=`<div class="cm-cards">${card('🏷️',DB.cats.length,'মোট ক্যাটাগরি')}${card('🏪',DB.cats.length-hiddenN,'দোকানে আছে','ok')}${card('📦',DB.products.length,'মোট পণ্য')}${card('⚠️',lowN,'কম/শেষ স্টক পণ্য',lowN?'warn':'')}${d.none?card('❓',d.none,'ক্যাটাগরিহীন পণ্য','bad'):''}</div>`;
  // ফিল্টার
  $('catFilter').innerHTML=[['all','সব',DB.cats.length],['shown','দোকানে আছে',DB.cats.length-hiddenN],['hidden','লুকানো',hiddenN],['empty','পণ্যহীন',emptyN]]
    .map(([k,label,n])=>`<button type="button" aria-pressed="${_catView===k}" onclick="setCatView('${k}')">${label} <b>${n}</b></button>`).join('');
  $('catShowAll').hidden=!hiddenN;
  $('demoRemoveBtn').hidden=!(DB.products.some(p=>p.demo)||DB.cats.some(c=>c.demo));
  document.querySelectorAll('#page-categories .owner-only').forEach(b=>{if(currentStaff) b.hidden=true;else if(b.id!=='demoRemoveBtn') b.hidden=false;});
  // সাজানো বাছাই
  let so=$('cmSortWrap');
  if(!so){
    so=document.createElement('label');so.id='cmSortWrap';so.className='cm-sort';
    so.innerHTML='<span>সাজান</span><select id="cmSortSel" onchange="cmSort(this.value)"><option value="">আমার ক্রম</option><option value="name">নাম (অ-ঔ)</option><option value="n">পণ্য বেশি আগে</option><option value="rev">বিক্রয় বেশি আগে</option><option value="val">স্টক মূল্য বেশি আগে</option></select>';
    $('catFilter').insertAdjacentElement('afterend',so);
  }
  $('cmSortSel').value=_cm.sort;
  let rows=d.rows.filter(r=>(!q||r.c.name.toLowerCase().includes(q))&&
    (_catView==='all'||(_catView==='empty'?!r.n:(_catView==='hidden')===!!r.c.hidden)));
  const S={name:(a,b)=>String(a.c.name).localeCompare(String(b.c.name),'bn'),n:(a,b)=>b.n-a.n,rev:(a,b)=>b.rev-a.rev,val:(a,b)=>b.val-a.val}[_cm.sort];
  if(S) rows.sort(S);
  body.innerHTML=rows.map(r=>{
    const c=r.c,id=_esc(c.id),name=_esc(c.name);
    const share=d.total>0?Math.round(r.rev/d.total*100):0;
    const top=r.rev>0&&r.rev===topRev;
    const chips=(top?'<span class="cm-chip top">🏆 সেরা বিক্রয়</span>':'')+(r.out?`<span class="cm-chip bad">${r.out}টি শেষ</span>`:'')+(r.low?`<span class="cm-chip warn">${r.low}টি কম স্টক</span>`:'')+(!r.n?'<span class="cm-chip">পণ্যহীন</span>':'');
    return`<article class="cat-card${c.hidden?' is-hidden':''}" style="--tint:${c.color||_tint(c.id)}">
      <div class="cc-head">
        <span class="cc-icon" aria-hidden="true">${_esc(c.icon||'🏷️')}</span>
        <div class="cc-title"><h3>${name}</h3><p>${_esc(c.desc||`${r.n}টি পণ্য`)}</p></div>
      </div>
      ${chips?`<div class="cm-chips">${chips}</div>`:''}
      <dl class="cc-stats">
        <div><dt>পণ্য</dt><dd>${r.n}</dd></div>
        <div><dt>স্টক মূল্য</dt><dd>${r.val>0?_money(r.val):'—'}</dd></div>
        <div><dt>এ মাসের বিক্রয়</dt><dd>${r.rev>0?_money(r.rev):'—'}</dd></div>
      </dl>
      <div class="cm-share" title="এ মাসের মোট বিক্রয়ে অংশ"><span style="width:${share}%"></span><em>${r.rev>0?share+'% বিক্রয় অংশ':'এ মাসে বিক্রয় নেই'}</em></div>
      <label class="cc-switch">
        <input type="checkbox" role="switch" data-id="${id}" ${c.hidden?'':'checked'} onchange="toggleCatHidden(this.dataset.id)" aria-label="${name} দোকানে দেখান">
        <span aria-hidden="true"></span>${c.hidden?'দোকানে লুকানো':'দোকানে দেখাচ্ছে'}
      </label>
      <div class="cc-actions">
        <button type="button" class="btn btn-ghost btn-sm" data-id="${id}" onclick="moveCat(this.dataset.id,-1)" ${r.i===0||_cm.sort?'disabled':''} aria-label="${name} আগে আনুন">◀</button>
        <button type="button" class="btn btn-ghost btn-sm" data-id="${id}" onclick="moveCat(this.dataset.id,1)" ${r.i===DB.cats.length-1||_cm.sort?'disabled':''} aria-label="${name} পরে নিন">▶</button>
        <span class="spacer"></span>
        <button type="button" class="btn btn-ghost btn-sm" data-id="${id}" onclick="cmView(this.dataset.id)" ${r.n?'':'disabled'}>📦 পণ্য দেখুন</button>
        <button type="button" class="btn btn-warn btn-sm" data-id="${id}" onclick="openCatModal(this.dataset.id)" aria-label="${name} সম্পাদনা">✏️</button>
        <button type="button" class="btn btn-danger btn-sm" data-id="${id}" onclick="deleteCat(this.dataset.id)" aria-label="${name} মুছুন">🗑️</button>
      </div>
    </article>`;
  }).join('');
  if(!rows.length) body.innerHTML=`<p class="cc-empty">${q?'এই নামে কোনো ক্যাটাগরি নেই':_catView==='hidden'?'কোনো ক্যাটাগরি লুকানো নেই':_catView==='empty'?'সব ক্যাটাগরিতেই পণ্য আছে':'কোনো ক্যাটাগরি নেই। "নতুন ক্যাটাগরি" চেপে যোগ করুন'}</p>`;
}
// মডালে আইকন বাছাই
(function(){
  const orig=window.openCatModal;
  window.openCatModal=function(){
    const r=orig.apply(this,arguments);
    const inp=$('mc_icon');
    if(inp&&!$('cmIcons')){
      const row=document.createElement('div');row.id='cmIcons';row.className='cm-icons';row.setAttribute('role','group');row.setAttribute('aria-label','আইকন বাছাই');
      row.innerHTML=_CM_ICONS.map(e=>`<button type="button" aria-label="${e}" onclick="$('mc_icon').value='${e}'">${e}</button>`).join('');
      inp.closest('.two-col').insertAdjacentElement('afterend',row);
    }
    return r;
  };
})();
// ফিল্টার তালিকা নতুন করে সাজালেও আগের বাছাই ক্যাটাগরি ঠিক থাকবে
(function(){
  const orig=window.populateCatFilters;
  window.populateCatFilters=function(){
    const els=[$('prodCatFilter'),$('shopCatFilter')],old=els.map(e=>e?e.value:'');
    const r=orig.apply(this,arguments);
    els.forEach((e,i)=>{if(e&&old[i]&&[...e.options].some(o=>o.value===old[i])) e.value=old[i];});
    return r;
  };
})();
