// ══════════════════════════════════════
//  ⚡ দ্রুত কাজ: GRN · Cash Float · মাস তুলনা · ব্যাকআপ কেন্দ্র
//  সাইডবারের টাইলে লাইভ তথ্য; GRN-এ খোঁজা/স্টেপার/দ্রুত পরিশোধ; Float-এ নোট গণনা;
//  তুলনায় বার ও সপ্তাহ মোড; ব্যাকআপ কেন্দ্রে অবস্থা ও রিস্টোর
// ══════════════════════════════════════
const _qEn=()=>window.LANG==='en';
const _qLast=()=>localStorage.getItem('ss_last_backup');
const _qDaysSince=()=>{const l=_qLast();return l?Math.floor((Date.now()-new Date(l).getTime())/86400000):null;};

// ───────────── সাইডবারের টাইল ─────────────
function renderQuickActions(){
  const box=document.querySelector('.adm-quick>div');if(!box) return;
  const en=_qEn();
  let grnN=0,fl=0,cmp='',bk='';
  try{grnN=(DB.settings.grns||[]).filter(g=>g.date===today()).length;}catch(e){}
  try{fl=(JSON.parse(localStorage.getItem('ss_cash_float')||'{}')[today()]||{}).amount||0;}catch(e){}
  try{const c=getMonthComparison();cmp=`${c.revChange>=0?'▲':'▼'} ${Math.abs(c.revChange).toFixed(0)}%`;}catch(e){}
  const d=_qDaysSince();
  bk=d===null?(en?'Never':'নেওয়া হয়নি'):d===0?(en?'Today':'আজ'):(en?`${d}d ago`:`${d} দিন আগে`);
  const tile=(fn,t,sub,cls)=>`<button type="button" class="qa-tile ${cls||''}" onclick="${fn}"><span class="qa-t">${t}</span><small data-no-i18n>${sub}</small></button>`;
  box.innerHTML=tile('openGRNModal()','📦 GRN',grnN?(en?`${grnN} today`:`আজ ${grnN}টি`):(en?'Receive stock':'পণ্য গ্রহণ'))
    +tile('openCashFloatModal()','💰 Float',fl?fmt(fl):(en?'Set today':'আজ সেট করুন'),fl?'':'warn')
    +tile('showMonthComparison()','📈 তুলনা',cmp?`${en?'Sales':'বিক্রয়'} ${cmp}`:'—')
    +tile('openBackupCenter()','💾 ব্যাকআপ',bk,(d===null||d>=7)?'bad':'');
}
(function(){
  const r=window.realtimeUpdate;
  if(r) window.realtimeUpdate=function(){const x=r.apply(this,arguments);try{renderQuickActions();}catch(e){}return x;};
  ['saveCashFloat','exportAllData'].forEach(n=>{const o=window[n];if(o) window[n]=function(){const x=o.apply(this,arguments);try{renderQuickActions();}catch(e){}return x;};});
  const s=window.buildAdminSidebar;
  if(s) window.buildAdminSidebar=function(){const x=s.apply(this,arguments);try{renderQuickActions();}catch(e){}return x;};
  setTimeout(()=>{try{renderQuickActions();}catch(e){}},0);
})();

// ───────────── GRN ─────────────
function _grnTotals(){
  const it=window._grnItems||[],tot=it.reduce((s,i)=>s+(i.cost||0)*i.qty,0),units=it.reduce((s,i)=>s+i.qty,0),en=_qEn();
  const te=$('grn_total');
  if(te) te.innerHTML=it.length?`<span class="grn-sum"><span>${it.length} ${en?'items':'টি পণ্য'} · ${units} ${en?'units':'একক'}</span><b>${tot>0?(en?'Total: ':'মোট ক্রয়: ')+fmt(tot):''}</b></span>`:'';
  const paid=$('grn_paid');if(paid) paid.max=tot||'';
}
function updateGRNItemsUI(){
  const el=$('grn_items');if(!el) return;
  const items=window._grnItems||[],en=_qEn();
  el.innerHTML=items.length?items.map((it,i)=>`<div class="grn-row">
    <div class="grn-nm"><b data-no-i18n>${_esc(it.name)}</b><small>${_esc(it.unit||'')}</small></div>
    <div class="grn-step" role="group"><button type="button" aria-label="−" onclick="grnQty(${i},-1)">−</button><input type="number" min="1" value="${it.qty}" aria-label="${en?'Quantity':'পরিমাণ'}" onchange="grnQtyIn(${i},this.value)"><button type="button" aria-label="+" onclick="grnQty(${i},1)">+</button></div>
    <input class="grn-cost" type="number" min="0" step="any" value="${it.cost||''}" placeholder="${en?'Cost':'ক্রয়দাম'}" aria-label="${en?'Unit cost':'ক্রয়দাম'}" oninput="grnCost(${i},this.value)">
    <span class="grn-line" id="grn_line_${i}" data-no-i18n>${it.cost>0?fmt(it.cost*it.qty):'—'}</span>
    <button type="button" class="grn-x" aria-label="${en?'Remove':'সরান'}" onclick="window._grnItems.splice(${i},1);updateGRNItemsUI()">✕</button></div>`).join('')
    :`<div class="grn-empty">${en?'No items added yet':'কোনো পণ্য যোগ হয়নি'}</div>`;
  _grnTotals();
}
function grnQty(i,d){const it=window._grnItems[i];if(!it) return;it.qty=Math.max(1,it.qty+d);updateGRNItemsUI();}
function grnQtyIn(i,v){const it=window._grnItems[i];if(!it) return;it.qty=Math.max(1,parseInt(v)||1);updateGRNItemsUI();}
function grnCost(i,v){const it=window._grnItems[i];if(!it) return;it.cost=Math.max(0,parseFloat(v)||0);const l=$('grn_line_'+i);if(l) l.textContent=it.cost>0?fmt(it.cost*it.qty):'—';_grnTotals();}
function grnAddLow(){
  const items=window._grnItems=window._grnItems||[];let n=0;
  DB.products.filter(p=>p.active!==false&&isLowOrOutStock(p)).forEach(p=>{
    if(items.some(i=>i.pid===p.id)) return;
    items.push({pid:p.id,name:p.name,qty:Math.max(1,_lowStockThreshold(p)*2-p.stock),cost:p.cost||0,unit:p.unit||'পিস'});n++;
  });
  updateGRNItemsUI();
  toast(n?(_qEn()?`${n} low-stock items added`:`${n}টি কম স্টক পণ্য যোগ হয়েছে`):(_qEn()?'No low-stock items':'কম স্টকের পণ্য নেই'),n?'success':'warn');
}
function grnPayAll(full){const t=(window._grnItems||[]).reduce((s,i)=>s+(i.cost||0)*i.qty,0);const p=$('grn_paid');if(p) p.value=full?t||'':'';}
function _grnFilter(){
  const q=($('grn_q').value||'').toLowerCase().trim(),sel=$('grn_prod'),cur=sel.value;
  sel.innerHTML=DB.products.filter(p=>!q||p.name.toLowerCase().includes(q)).map(p=>`<option value="${_esc(p.id)}">${_esc(p.name)} — ${_qEn()?'stock':'স্টক'} ${p.stock}</option>`).join('');
  if([...sel.options].some(o=>o.value===cur)) sel.value=cur;
  sel.dispatchEvent(new Event('change'));
}
(function(){
  const o=window.openGRNModal;
  window.openGRNModal=function(){
    const r=o.apply(this,arguments);
    try{
      const sel=$('grn_prod');if(!sel) return r;
      sel.insertAdjacentHTML('beforebegin','<input id="grn_q" type="search" class="grn-q" placeholder="🔍 পণ্য খুঁজুন" aria-label="পণ্য খুঁজুন" oninput="_grnFilter()">');
      sel.parentElement.style.flexWrap='wrap';
      sel.insertAdjacentHTML('afterend','');
      sel.parentElement.insertAdjacentHTML('afterend','<div class="grn-tools"><button type="button" class="btn btn-ghost btn-sm" onclick="grnAddLow()">⚠️ কম স্টক পণ্য যোগ করুন</button></div>');
      sel.onchange=()=>{const p=DB.products.find(x=>x.id===sel.value),c=$('grn_cost');if(p&&c&&!c.dataset.touched) c.value=p.cost>0?p.cost:'';};
      $('grn_cost').addEventListener('input',e=>e.target.dataset.touched='1');
      _grnFilter();
      const sup=$('grn_sup');
      sup.insertAdjacentHTML('afterend','<div id="grn_supdue" class="grn-supdue" hidden></div>');
      sup.addEventListener('change',()=>{
        const s=(DB.settings.suppliers||[])[sup.value],d=s?supplierTotalDue(s.name):0,b=$('grn_supdue');
        b.hidden=!d;b.textContent=d?(_qEn()?`Outstanding to this supplier: ${fmt(d)}`:`এই সাপ্লায়ারের কাছে বকেয়া: ${fmt(d)}`):'';
      });
      const paid=$('grn_paid');
      paid.insertAdjacentHTML('afterend','<div class="grn-tools"><button type="button" class="btn btn-ghost btn-sm" onclick="grnPayAll(true)">সম্পূর্ণ পরিশোধ</button><button type="button" class="btn btn-ghost btn-sm" onclick="grnPayAll(false)">সম্পূর্ণ বাকি</button></div>');
    }catch(e){console.error(e);}
    return r;
  };
})();

// ───────────── Cash Float ─────────────
const _CF_DENOM=[1000,500,200,100,50,20,10,5,2,1];
function cfSet(v){const a=$('cf_amount');if(a){a.value=v;a.focus();}}
function cfCount(){
  let t=0;document.querySelectorAll('#cfDenom input').forEach(i=>{t+=(parseInt(i.value)||0)*(+i.dataset.d);});
  $('cfCountTotal').textContent=fmt(t);$('cfUse').dataset.v=t;$('cfUse').disabled=!t;
}
function _cfExpected(day){
  const fl=(JSON.parse(localStorage.getItem('ss_cash_float')||'{}')[day]||{}).amount||0;
  const cash=DB.sales.filter(s=>localDate(s.time)===day).reduce((a,s)=>a+(s.splitCash>0?s.splitCash:s.payment==='Cash'?s.total:0),0);
  const ref=DB.expenses.filter(e=>e.date===day&&e.title.includes('রিফান্ড')).reduce((a,e)=>a+e.amount,0);
  return fl+cash-ref;
}
(function(){
  const o=window.openCashFloatModal;
  window.openCashFloatModal=function(){
    const r=o.apply(this,arguments);
    try{
      const amt=$('cf_amount');if(!amt||$('cfChips')) return r;
      const en=_qEn(),y=localDate(new Date(Date.now()-86400000)),yv=_cfExpected(y);
      const g=amt.closest('.form-group');
      g.insertAdjacentHTML('beforeend',`<div id="cfChips" class="cf-chips" role="group" aria-label="${en?'Quick amounts':'দ্রুত পরিমাণ'}">${[500,1000,2000,5000,10000].map(v=>`<button type="button" onclick="cfSet(${v})">${fmt(v)}</button>`).join('')}${yv>0?`<button type="button" class="y" onclick="cfSet(${Math.round(yv)})">${en?'Yesterday close':'গতকালের শেষ ক্যাশ'} ${fmt(yv)}</button>`:''}</div>`);
      g.insertAdjacentHTML('afterend',`<details class="cf-notes"><summary>🧮 ${en?'Count notes':'নোট গণনা করে দিন'}</summary><div id="cfDenom" class="cf-denom">${_CF_DENOM.map(d=>`<label><span>৳${d}</span><input type="number" min="0" data-d="${d}" placeholder="0" oninput="cfCount()"></label>`).join('')}</div><div class="cf-total"><span>${en?'Counted total':'গণনার মোট'}: <b id="cfCountTotal">${fmt(0)}</b></span><button type="button" id="cfUse" class="btn btn-primary btn-sm" disabled onclick="cfSet(this.dataset.v)">${en?'Use this amount':'এই পরিমাণ বসান'}</button></div></details>`);
      const fl=JSON.parse(localStorage.getItem('ss_cash_float')||'{}'),days=Object.keys(fl).sort().reverse().filter(d=>d!==today()).slice(0,5);
      if(days.length) $('cfDenom').parentElement.insertAdjacentHTML('afterend',`<div class="cf-hist"><h4>${en?'Recent days':'আগের দিনগুলো'}</h4>${days.map(d=>`<div><span data-no-i18n>${new Date(d+'T00:00:00').toLocaleDateString(en?'en-GB':'bn-BD',{day:'numeric',month:'short'})}</span><b data-no-i18n>${fmt(fl[d].amount||0)}</b><small data-no-i18n>${_esc(fl[d].note||'')}</small></div>`).join('')}</div>`);
    }catch(e){console.error(e);}
    return r;
  };
})();

// ───────────── তুলনা ─────────────
window._cmpMode=window._cmpMode||'month';
function _cmpData(mode){
  const now=new Date(),en=_qEn();
  let a,b,la,lb;const sd=n=>localDate(new Date(Date.now()-n*86400000));
  if(mode==='week'){
    a=d=>d>=sd(6)&&d<=sd(0);b=d=>d>=sd(13)&&d<=sd(7);la=en?'Last 7 days':'গত ৭ দিন';lb=en?'Previous 7 days':'তার আগের ৭ দিন';
  }else{
    const tm=localMonth(now),pd=new Date(now.getFullYear(),now.getMonth()-1,1),pm=localMonth(pd);
    a=d=>d.slice(0,7)===tm;b=d=>d.slice(0,7)===pm;
    const f=x=>x.toLocaleDateString(en?'en-GB':'bn-BD',{month:'long'});la=f(now);lb=f(pd);
  }
  const m=(w)=>{
    const sales=DB.sales.filter(s=>w(localDate(s.time))),rev=sales.reduce((s,x)=>s+x.total,0);
    const orders=sales.length+DB.orders.filter(o=>w(localDate(o.time))).length;
    const exp=DB.expenses.filter(e=>w(e.date)).reduce((s,e)=>s+e.amount,0);
    return {rev,orders,aov:orders?rev/orders:0,exp,net:rev-exp};
  };
  return {t:m(a),p:m(b),la,lb};
}
function cmpMode(m){window._cmpMode=m;showMonthComparison(true);}
function showMonthComparison(silent){
  const mode=window._cmpMode,d=_cmpData(mode),en=_qEn();
  const rows=[['💰',en?'Sales':'বিক্রয়','rev',1,1],['📋',en?'Orders':'অর্ডার সংখ্যা','orders',0,1],['🧾',en?'Avg order':'গড় অর্ডার মূল্য','aov',1,1],['💸',en?'Expenses':'খরচ','exp',1,0],['📈',en?'Net profit':'নিট মুনাফা','net',1,1]];
  const ch=(t,p)=>p>0?(t-p)/p*100:t>0?100:0;
  const row=([ic,l,k,money,goodUp])=>{
    const t=d.t[k],p=d.p[k],c=ch(t,p),up=c>=0,good=goodUp?up:!up,mx=Math.max(Math.abs(t),Math.abs(p),1),f=v=>money?fmt(v):v;
    return `<div class="cmp-row"><div class="cmp-h"><span>${ic} ${l}</span><em class="${c===0?'':good?'good':'bad'}">${c===0?'—':(up?'▲':'▼')+' '+Math.abs(c).toFixed(1)+'%'}</em></div>
      <div class="cmp-bar"><small data-no-i18n>${_esc(d.la)}</small><i><span style="width:${Math.abs(t)/mx*100}%"></span></i><b data-no-i18n>${f(t)}</b></div>
      <div class="cmp-bar old"><small data-no-i18n>${_esc(d.lb)}</small><i><span style="width:${Math.abs(p)/mx*100}%"></span></i><b data-no-i18n>${f(p)}</b></div></div>`;
  };
  const rc=ch(d.t.rev,d.p.rev);
  const sum=d.p.rev===0&&d.t.rev===0?(en?'No sales in either period yet.':'দুই সময়েই এখনো কোনো বিক্রয় নেই।'):
    en?`Sales ${rc>=0?'rose':'fell'} ${Math.abs(rc).toFixed(1)}% versus ${d.lb}.`:`${d.lb}-এর তুলনায় বিক্রয় ${Math.abs(rc).toFixed(1)}% ${rc>=0?'বেড়েছে':'কমেছে'}।`;
  openModal(`📈 ${d.la} ${en?'vs':'বনাম'} ${d.lb}`,`<div class="cmp-tabs" role="group"><button type="button" class="${mode==='month'?'on':''}" aria-pressed="${mode==='month'}" onclick="cmpMode('month')">${en?'Month':'মাস'}</button><button type="button" class="${mode==='week'?'on':''}" aria-pressed="${mode==='week'}" onclick="cmpMode('week')">${en?'Week':'সপ্তাহ'}</button></div>
    <p class="cmp-sum" data-no-i18n>${sum}</p>${rows.map(row).join('')}`,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>`);
  if(silent!==true) logActivity('📈','তুলনা দেখা হয়েছে');
}

// ───────────── ব্যাকআপ কেন্দ্র ─────────────
function _bkSize(){
  let n=0;try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('ss_')) n+=k.length+(localStorage.getItem(k)||'').length;}}catch(e){}
  return n*2/1024;
}
function openBackupCenter(){
  const en=_qEn(),d=_qDaysSince(),l=_qLast();
  const st=d===null?'bad':d>=7?'bad':d>=3?'warn':'ok';
  const msg=d===null?(en?'No backup has been taken yet':'এখনো কোনো ব্যাকআপ নেওয়া হয়নি'):d===0?(en?'Backed up today':'আজ ব্যাকআপ নেওয়া হয়েছে'):(en?`Last backup ${d} day${d>1?'s':''} ago`:`শেষ ব্যাকআপ ${d} দিন আগে`);
  const cnt=[['📦',en?'Products':'পণ্য',DB.products.length],['💰',en?'Sales':'বিক্রয়',DB.sales.length],['🛒',en?'Online orders':'অনলাইন অর্ডার',DB.orders.length],['👥',en?'Customers':'কাস্টমার',(DB.custUsers||[]).length],['👷',en?'Staff':'স্টাফ',(DB.staff||[]).length],['💸',en?'Expenses':'খরচ',DB.expenses.length],['⭐',en?'Reviews':'রিভিউ',(DB.reviews||[]).length],['📥','GRN',(DB.settings.grns||[]).length]];
  const kb=_bkSize();
  openModal('💾 '+(en?'Backup & restore':'ব্যাকআপ ও রিস্টোর'),`
    <div class="bk-status ${st}"><span class="bk-dot"></span><div><b data-no-i18n>${msg}</b><small data-no-i18n>${l?new Date(l).toLocaleString(en?'en-GB':'bn-BD'):(en?'Download a backup now to protect your data':'এখনই একটি ব্যাকআপ নামিয়ে ডেটা সুরক্ষিত করুন')}</small></div></div>
    <div class="bk-grid">${cnt.map(([ic,t,n])=>`<div><span aria-hidden="true">${ic}</span><b data-no-i18n>${n}</b><small>${t}</small></div>`).join('')}</div>
    <p class="bk-size" data-no-i18n>${en?'Approx. data size':'ডেটার আনুমানিক আকার'}: <b>${kb>=1024?(kb/1024).toFixed(1)+' MB':Math.round(kb)+' KB'}</b></p>
    <div class="bk-acts">
      <button type="button" class="btn btn-success" onclick="exportAllData();closeModal()">📥 ${en?'Download backup':'ব্যাকআপ ডাউনলোড'}</button>
      <button type="button" class="btn btn-ghost" onclick="closeModal();$('restoreFileInput').click()">📤 ${en?'Restore from file':'ফাইল থেকে রিস্টোর'}</button>
    </div>
    <ul class="bk-tips"><li>${en?'Keep the file somewhere safe (phone, Google Drive). Restoring replaces all current data.':'ফাইলটি নিরাপদ জায়গায় (ফোন, Google Drive) রাখুন। রিস্টোর করলে বর্তমান সব ডেটা প্রতিস্থাপিত হয়।'}</li><li>${en?'The file also contains the admin password, so do not share it.':'ফাইলে অ্যাডমিন পাসওয়ার্ডও থাকে, তাই অন্যকে দেবেন না।'}</li></ul>`,
    `<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>`);
}
