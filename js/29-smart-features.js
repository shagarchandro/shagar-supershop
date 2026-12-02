// ══════════════════════════════════════
//  🧾 TAX-INCLUSIVE / EXCLUSIVE TOGGLE
// ══════════════════════════════════════
function isTaxInclusive(){return DB.settings.taxMode==='inclusive';}
// Returns {tax, total} accounting for tax mode given subtotal-after-discount
function calcTaxForAmount(amountAfterDiscount){
  const rate=taxRate();
  if(isTaxInclusive()){
    // Tax is already included in the price; back-calculate the tax portion
    const tax=amountAfterDiscount-(amountAfterDiscount/(1+rate/100));
    return{tax,total:amountAfterDiscount};
  }else{
    const tax=amountAfterDiscount*rate/100;
    return{tax,total:amountAfterDiscount+tax};
  }
}

// ══════════════════════════════════════
//  📇 vCARD EXPORT FOR CUSTOMERS
// ══════════════════════════════════════
function buildVCard(c){
  const shopName=DB.settings.name||'SuperShop';
  return`BEGIN:VCARD
VERSION:3.0
FN:${c.name}
N:${c.name};;;;
TEL;TYPE=CELL:${c.phone||''}
NOTE:${getCustNote(c.phone,c.name)||'SuperShop কাস্টমার'} | মোট ক্রয়: ${fmt(c.spent)} | অর্ডার: ${c.orders}
ORG:${shopName} কাস্টমার
END:VCARD`;
}
function exportCustVCard(idx){
  const c=(window._custList||[])[idx];if(!c||!c.phone){toast('ফোন নম্বর নেই','warn');return;}
  const vcard=buildVCard(c);
  const blob=new Blob([vcard],{type:'text/vcard;charset=utf-8'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download=`${c.name}.vcf`;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
  toast(`📇 ${c.name} এর contact ডাউনলোড হচ্ছে`);
  logActivity('📇','vCard এক্সপোর্ট',c.name);
}
function exportCustomersCSV(){
  const list=window._custList||[];
  if(!list.length){toast('কোনো ডেটা নেই','warn');return;}
  const rows=[['নাম','ফোন','ইমেইল','মোট অর্ডার','মোট খরচ','টায়ার','শেষ অর্ডার']];
  list.forEach(c=>rows.push([c.name,c.phone||'',c.email||'',c.orders,c.spent.toFixed(2),getCustomerTier(c.spent).name,c.last?localDate(c.last):'']));
  const csv=rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob=new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;a.download=`Customers-${today()}.csv`;
  document.body.appendChild(a);a.click();
  setTimeout(()=>{document.body.removeChild(a);URL.revokeObjectURL(url);},1000);
  toast('📥 CSV ডাউনলোড হচ্ছে...','success');
}
function exportAllVCards(){
  const list=(window._custList||[]).filter(c=>c.phone);
  if(!list.length){toast('কোনো ফোন নম্বর সহ কাস্টমার নেই','warn');return;}
  const allCards=list.map(c=>buildVCard(c)).join('\n');
  const blob=new Blob([allCards],{type:'text/vcard;charset=utf-8'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download=`SuperShop-Contacts-${today()}.vcf`;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
  toast(`📇 ${list.length}টি কাস্টমার contact ডাউনলোড হচ্ছে`);
  logActivity('📇','সব vCard এক্সপোর্ট',`${list.length}টি কন্টাক্ট`);
}

// ══════════════════════════════════════
//  💾 AUTO-SAVE DRAFT BILL
// ══════════════════════════════════════
const DRAFT_KEY='ss_pos_draft';
let _autoDraftTimer=null;

function saveDraftBill(){
  if(!posBill.length) return;
  const draft={
    items:posBill,
    cust:($('posCust')||{value:''}).value,
    phone:($('posCustPhone')||{value:''}).value,
    note:($('posNote')||{value:''}).value,
    disc:($('discInput')||{value:'0'}).value,
    discType:($('discType')||{value:'pct'}).value,
    time:new Date().toISOString()
  };
  localStorage.setItem(DRAFT_KEY,JSON.stringify(draft));
}
function loadDraftBill(){
  try{
    const raw=localStorage.getItem(DRAFT_KEY);
    if(!raw) return;
    const draft=JSON.parse(raw);
    if(!draft?.items?.length) return;
    const mins=Math.round((Date.now()-new Date(draft.time).getTime())/60000);
    if(mins>240){localStorage.removeItem(DRAFT_KEY);return;} // ignore drafts older than 4 hours
    // Ask user if they want to restore
    openModal('💾 অসম্পূর্ণ বিল পাওয়া গেছে',`
      <div style="background:rgba(255,209,102,.1);border:1px solid rgba(255,209,102,.3);border-radius:9px;padding:12px 14px;margin-bottom:12px">
        <div style="font-size:13px;font-weight:600;margin-bottom:4px">📋 ${draft.items.length}টি পণ্য সহ একটি অসম্পূর্ণ বিল আছে</div>
        <div style="font-size:11px;color:var(--text2)">${mins} মিনিট আগে সেভ হয়েছিল${draft.cust?' | কাস্টমার: '+draft.cust:''}</div>
      </div>
      <div style="font-size:12px;color:var(--text2)">আগের বিলটি কি পুনরুদ্ধার করবেন?</div>
    `,`<button class="btn btn-ghost" onclick="clearDraft();closeModal()">🗑️ না, বাদ দিন</button>
       <button class="btn btn-primary" onclick="restoreDraftBill()">✅ হ্যাঁ, পুনরুদ্ধার করুন</button>`);
  }catch(e){localStorage.removeItem(DRAFT_KEY);}
}
function restoreDraftBill(){
  try{
    const draft=JSON.parse(localStorage.getItem(DRAFT_KEY));
    if(!draft) return;
    posBill=[...draft.items];
    if($('posCust')&&draft.cust) $('posCust').value=draft.cust;
    if($('posCustPhone')&&draft.phone) $('posCustPhone').value=draft.phone;
    if($('posNote')&&draft.note) $('posNote').value=draft.note;
    if($('discInput')&&draft.disc) $('discInput').value=draft.disc;
    if($('discType')&&draft.discType) $('discType').value=draft.discType;
    localStorage.removeItem(DRAFT_KEY);
    closeModal();updatePosBill();renderPOS();
    toast('✅ অসম্পূর্ণ বিল পুনরুদ্ধার হয়েছে');
  }catch(e){closeModal();}
}
function startAutoDraft(){
  if(_autoDraftTimer) clearInterval(_autoDraftTimer);
  _autoDraftTimer=setInterval(()=>{if(posBill.length) saveDraftBill();},10000); // every 10s
}
function clearDraft(){localStorage.removeItem(DRAFT_KEY);}

// ══════════════════════════════════════
//  🔄 CROSS-TAB SYNC via Storage Event
// ══════════════════════════════════════
window.addEventListener('storage',e=>{
  if(!isAdmin) return;
  // Only react to our own DB keys changing in another tab
  const watchedKeys=Object.values(KEYS);
  if(!watchedKeys.includes(e.key)) return;
  // Force-refresh the DB and re-render current page
  try{
    if(e.newValue){
      const keyName=Object.entries(KEYS).find(([,v])=>v===e.key)?.[0];
      if(keyName) DB[keyName]=JSON.parse(e.newValue);
    }
  }catch(err){}
  // Clear hash cache for the changed key so realtimeTick sees it
  delete _dbHash[e.key];
  // Show brief indicator
  const chip=$('netStatusChip');
  if(chip){
    const prev=chip.textContent;
    chip.textContent='🔄 সিঙ্ক';chip.style.color='var(--accent3)';
    setTimeout(()=>{chip.textContent=prev;chip.style.color='';},1500);
  }
  // Re-render current active page
  const activeP=document.querySelector('.page.active');
  if(!activeP) return;
  const pid=activeP.id.replace('page-','');
  const map={dashboard:loadDash,products:renderProducts,orders:renderOrders,
    pos:()=>{updatePOSHeader();},
    sales:renderSales,customers:renderCustomers,
    due:renderDuePage,expenses:renderExp,activity:renderActivityLog};
  if(map[pid]) map[pid]();
  updateAdminQuickBar();updateDueSidebarBadge();
});

// ══════════════════════════════════════
//  🔒 PIN LOCKOUT (3 wrong attempts → 5 min block)
// ══════════════════════════════════════
let _pinAttempts=0;
let _pinLockedUntil=0;
function isPinLocked(){return Date.now()<_pinLockedUntil;}
function getPinLockRemaining(){return Math.ceil((_pinLockedUntil-Date.now())/1000);}
function recordPinFailure(){
  _pinAttempts++;
  if(_pinAttempts>=3){
    _pinLockedUntil=Date.now()+5*60*1000; // 5 minutes
    _pinAttempts=0;
    logActivity('🔒','PIN Lockout','৩বার ভুল PIN — ৫ মিনিটের জন্য lock');
    addNotif('🔒 PIN Lockout','৩বার ভুল PIN দেওয়া হয়েছে — ৫ মিনিটের জন্য block','danger');
    return true;
  }
  return false;
}
function resetPinAttempts(){_pinAttempts=0;}

// Patch runPinConfirm to use lockout
const _origRunPinConfirm=runPinConfirm;
window.runPinConfirm=function(){
  if(isPinLocked()){
    const secs=getPinLockRemaining();
    const err=$('pinConfirmErr');
    if(err){err.textContent=`${Math.ceil(secs/60)} মিনিট ${secs%60} সেকেন্ড পরে আবার চেষ্টা করুন`;err.style.display='block';}
    return;
  }
  const entered=($('pinConfirmInput')||{value:''}).value.trim();
  if(entered!==DB.voidPin){
    const locked=recordPinFailure();
    const err=$('pinConfirmErr');
    if(err){
      err.textContent=locked
        ?`৩ বার ভুল! ৫ মিনিটের জন্য block হয়েছে`
        :`ভুল PIN — আরও ${3-_pinAttempts} বার চেষ্টার সুযোগ আছে`;
      err.style.display='block';
    }
    const pi=$('pinConfirmInput');if(pi){pi.value='';pi.classList.remove('shake');void pi.offsetWidth;pi.classList.add('shake');pi.focus();}
    return;
  }
  resetPinAttempts();
  closeModal();
  if(typeof window._pinConfirmCb==='function'){window._pinConfirmCb();window._pinConfirmCb=null;}
  logActivity('🔐','PIN নিশ্চিতকরণ সফল');
};

// ══════════════════════════════════════
//  🔍 CTRL+K SEARCH — Customers + Sales
// ══════════════════════════════════════
function runQuickSearch(q){
  if(!q||q.length<2) return;
  const lower=q.toLowerCase();
  const results=[];
  // Products
  DB.products.filter(p=>p.name.toLowerCase().includes(lower)||(p.barcode||'').includes(lower)).slice(0,4).forEach(p=>{
    results.push({icon:p.icon||'📦',label:p.name,sub:`${fmt(p.price)} | স্টক: ${p.stock}`,action:()=>{closeModal();showPage('pos',null);setTimeout(()=>{const si=$('posSearch');if(si){si.value=p.name;si.dispatchEvent(new Event('input'));}},300);}});
  });
  // Orders
  DB.orders.filter(o=>o.id.toLowerCase().includes(lower)||(o.custName||'').toLowerCase().includes(lower)).slice(0,3).forEach(o=>{
    results.push({icon:'📋',label:o.id,sub:`${o.custName||''} — ${fmt(o.total)}`,action:()=>{closeModal();showPage('orders',null);setTimeout(()=>viewOrder(o.id),300);}});
  });
  // Sales
  DB.sales.filter(s=>s.id.toLowerCase().includes(lower)||(s.custName||'').toLowerCase().includes(lower)||(s.custPhone||'').includes(lower)).slice(0,3).forEach(s=>{
    results.push({icon:'💰',label:s.id,sub:`${s.custName||'সাধারণ'} — ${fmt(s.total)} — ${localDate(s.time)}`,action:()=>{closeModal();showPage('sales',null);}});
  });
  // Customers
  const custMap={};
  [...DB.orders,...DB.sales].forEach(o=>{
    const key=o.custPhone||o.custName;
    if(!key) return;
    if(!custMap[key]) custMap[key]={name:o.custName||'',phone:o.custPhone||'',total:0,count:0};
    custMap[key].total+=o.total;custMap[key].count++;
  });
  Object.values(custMap).filter(c=>(c.name||'').toLowerCase().includes(lower)||(c.phone||'').includes(lower)).slice(0,3).forEach(c=>{
    results.push({icon:'👤',label:c.name||c.phone,sub:`📞 ${c.phone} | ${c.count}টি অর্ডার | ${fmt(c.total)}`,action:()=>{closeModal();showPage('customers',null);}});
  });
  const rb=$('qsResults');
  if(!rb) return;
  if(!results.length){rb.innerHTML='<div style="text-align:center;color:var(--text2);padding:20px;font-size:13px">কোনো ফলাফল নেই</div>';return;}
  rb.innerHTML=results.map((r,i)=>`
    <div class="qs-result" onclick="window._qsActions[${i}]()" style="display:flex;align-items:center;gap:10px;padding:10px 14px;cursor:pointer;border-bottom:1px solid rgba(31,51,72,.5)">
      <span style="font-size:20px;flex-shrink:0">${r.icon}</span>
      <div style="flex:1;min-width:0">
        <div style="font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${r.label}</div>
        <div style="font-size:11px;color:var(--text2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${r.sub}</div>
      </div>
      <span style="font-size:10px;color:var(--text3)">↵</span>
    </div>`).join('');
  window._qsActions=results.map(r=>()=>{closeQuickSearch();r.action();});
}

// ══════════════════════════════════════
//  📦 RESTOCK REMINDER POPUP
// ══════════════════════════════════════
let _restockNotified=new Set();
function checkRestockReminders(){
  if(!isAdmin) return;
  const alerts=DB.products.filter(p=>p.reorderLevel>0&&p.stock<=p.reorderLevel&&p.stock>0&&!_restockNotified.has(p.id));
  if(!alerts.length) return;
  alerts.forEach(p=>_restockNotified.add(p.id));
  // Show popup toast for each (max 3)
  alerts.slice(0,3).forEach((p,i)=>{
    setTimeout(()=>{
      const t=document.createElement('div');
      t.style.cssText='position:fixed;bottom:'+(80+i*60)+'px;right:16px;z-index:800;background:linear-gradient(135deg,#e94560,#c0223d);color:#fff;padding:12px 16px;border-radius:12px;font-size:13px;font-weight:600;box-shadow:0 8px 24px rgba(233,69,96,.4);cursor:pointer;max-width:280px;animation:toastIn .3s ease;display:flex;align-items:center;gap:8px';
      t.innerHTML=`<span style="font-size:18px">${p.icon||'📦'}</span><div><div>${p.name}</div><div style="font-size:11px;opacity:.85">স্টক মাত্র ${p.stock} বাকি — রিঅর্ডার দরকার</div></div>`;
      t.onclick=()=>{document.body.removeChild(t);showPage('products',null);};
      document.body.appendChild(t);
      setTimeout(()=>{try{document.body.removeChild(t);}catch(e){}},6000);
    },i*800);
  });
  if(alerts.length>3) toast(`📦 ${alerts.length}টি পণ্যের রিঅর্ডার দরকার — পণ্য পেজ দেখুন`,'warn');
}
// Reset notified set daily so alerts re-appear next day
setInterval(()=>{
  const h=new Date().getHours();
  if(h===0) _restockNotified=new Set();
  if(isAdmin) checkRestockReminders();
},5*60*1000); // check every 5 mins

// ══════════════════════════════════════
//  💬 STAFF NOTES ON ORDERS
// ══════════════════════════════════════
function openOrderNoteModal(orderId){
  const o=DB.orders.find(x=>x.id===orderId);if(!o)return;
  const notes=o.staffNotes||[];
  openModal(`💬 স্টাফ নোট — ${o.id}`,`
    <div style="max-height:180px;overflow-y:auto;margin-bottom:12px">
      ${notes.length?notes.map(n=>`
        <div style="background:var(--card2);border-radius:8px;padding:9px 12px;margin-bottom:6px">
          <div style="font-size:12px;font-weight:600">${n.by||'Unknown'} <span style="color:var(--text2);font-weight:400;font-size:10px">${new Date(n.time).toLocaleString('bn-BD')}</span></div>
          <div style="font-size:12px;color:var(--text2);margin-top:3px">${n.text}</div>
        </div>`).join('')
      :'<div style="text-align:center;color:var(--text2);font-size:12px;padding:12px">কোনো নোট নেই</div>'}
    </div>
    <div class="form-group"><label>নতুন নোট যোগ করুন</label>
      <textarea id="orderNoteInput" rows="3" placeholder="অর্ডার সম্পর্কে আন্তরিক তথ্য লিখুন..."></textarea>
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>
     <button class="btn btn-primary" onclick="addOrderNote('${orderId}')">💬 নোট যোগ করুন</button>`);
  setTimeout(()=>{const ni=$('orderNoteInput');if(ni)ni.focus();},200);
}
function addOrderNote(orderId){
  const o=DB.orders.find(x=>x.id===orderId);if(!o)return;
  const text=($('orderNoteInput')||{value:''}).value.trim();
  if(!text){toast('নোট লিখুন','warn');return;}
  if(!o.staffNotes) o.staffNotes=[];
  o.staffNotes.push({text,time:new Date().toISOString(),by:currentStaff?currentStaff.name:(DB.adminUser||'Owner')});
  save(KEYS.orders,DB.orders);
  closeModal();renderOrders();
  toast('💬 নোট যোগ হয়েছে ✅');
  logActivity('💬','অর্ডার নোট',`${orderId} — ${text.slice(0,30)}`);
}

// ══════════════════════════════════════
//  🖌️ LOGO + LIVE COUNTER ON POS
// ══════════════════════════════════════
function updatePOSHeader(){
  // Logo
  const logoDiv=$('posLogoDisplay'),logoImg=$('posLogoImg');
  if(logoDiv&&logoImg){
    if(DB.settings.logo){logoDiv.style.display='block';logoImg.src=DB.settings.logo;}
    else logoDiv.style.display='none';
  }
  // Shop name
  const nameEl=$('posShopNameDisplay');
  if(nameEl) nameEl.textContent=`🖥️ ${DB.settings.name||'SuperShop'} — POS`;
  // Live today sales counter
  const todayStr=today();
  const todayRev=DB.sales.filter(s=>localDate(s.time)===todayStr).reduce((a,s)=>a+s.total,0);
  const todayCount=DB.sales.filter(s=>localDate(s.time)===todayStr).length;
  const el=$('posTodayTotal');
  if(el) el.textContent=todayCount>0?`আজ ${todayCount}টি বিল — ${fmt(todayRev)}`:'আজ কোনো বিক্রয় নেই';
}

// ══════════════════════════════════════
//  📱 SWIPE TO DELETE (bill items)
// ══════════════════════════════════════
let _swipeStartX={};let _swipeStartY={};
function swipeStart(e,pid){
  const t=e.touches[0];
  _swipeStartX[pid]=t.clientX;_swipeStartY[pid]=t.clientY;
}
function swipeMove(e,pid){
  if(!_swipeStartX[pid]) return;
  const t=e.touches[0];
  const dx=_swipeStartX[pid]-t.clientX;
  const dy=Math.abs(_swipeStartY[pid]-t.clientY);
  if(dy>20) return; // vertical scroll — ignore
  if(dx>30) e.currentTarget.classList.add('swipe-open');
  else if(dx<-10) e.currentTarget.classList.remove('swipe-open');
}
function swipeEnd(e,pid){delete _swipeStartX[pid];delete _swipeStartY[pid];}
// Close swipe on tap outside
document.addEventListener('touchstart',e=>{
  if(!e.target.closest('.pos-bill-item')){
    document.querySelectorAll('.pos-bill-item.swipe-open').forEach(el=>el.classList.remove('swipe-open'));
  }},{passive:true});

// ══════════════════════════════════════
//  💡 SMART DISCOUNT SUGGESTION
// ══════════════════════════════════════
function getSmartDiscountSuggestion(total){
  if(total<=0) return null;
  const roundTargets=[10,20,25,50,100,150,200,250,500,1000];
  for(const step of roundTargets){
    const remainder=total%step;
    if(remainder>0&&remainder<=step*0.12){ // within 12% of step
      const roundedDown=total-remainder;
      if(roundedDown>0&&remainder>=1) return{target:roundedDown,save:remainder};
    }
    const toNext=step-(total%step);
    if(toNext>0&&toNext<=step*0.08){ // within 8% above
      return{target:total+toNext,add:toNext};
    }
  }
  return null;
}
function renderSmartDiscountHint(){
  const totalEl=$('posTotal');if(!totalEl)return;
  const total=parseFloat(totalEl.textContent.replace(/[^\d.]/g,''))||0;
  let hintEl=$('smartDiscHint');
  const sug=getSmartDiscountSuggestion(total);
  if(!sug){if(hintEl)hintEl.style.display='none';return;}
  if(!hintEl){
    hintEl=document.createElement('div');
    hintEl.id='smartDiscHint';
    hintEl.style.cssText='margin-top:4px;padding:5px 10px;background:rgba(255,209,102,.1);border:1px solid rgba(255,209,102,.3);border-radius:8px;font-size:11px;color:var(--accent3);cursor:pointer;display:flex;align-items:center;gap:6px';
    totalEl.parentElement?.appendChild(hintEl);
  }
  hintEl.style.display='flex';
  if(sug.save){
    hintEl.innerHTML=`💡 ${fmt(sug.save)} ছাড় দিলে গোলমাল ৳${sug.target}`;
    hintEl.onclick=()=>{
      const di=$('discInput');const dt=$('discType');
      if(di&&dt){di.value=sug.save.toFixed(0);dt.value='flat';updatePosTotals&&updatePosTotals();}
      toast(`💡 ৳${sug.save} ছাড় প্রয়োগ করা হয়েছে`);
    };
  }else if(sug.add){
    hintEl.innerHTML=`💡 ৳${sug.add} বেশি নিলে গোলমাল ৳${sug.target}`;
    hintEl.onclick=null;
  }
}

// ══════════════════════════════════════
//  📋 PRINTABLE PRODUCT CATALOG
// ══════════════════════════════════════
function printProductCatalog(){
  const s=DB.settings;
  const cats=DB.cats;
  const byCat={};
  DB.products.filter(p=>p.stock>0).forEach(p=>{
    const catName=cats.find(c=>c.id===p.cat)?.name||'অন্যান্য';
    if(!byCat[catName]) byCat[catName]=[];
    byCat[catName].push(p);
  });
  const rows=Object.entries(byCat).map(([cat,prods])=>`
    <tr><td colspan="4" style="background:#f8f8f8;font-weight:700;padding:8px 10px;font-size:13px">${cat}</td></tr>
    ${prods.map(p=>`<tr>
      <td style="padding:7px 10px">${p.icon||'📦'} ${p.name}</td>
      <td style="padding:7px 10px;text-align:center">${p.unit||'পিস'}</td>
      <td style="padding:7px 10px;text-align:right;font-weight:600">${fmt(p.price)}</td>
      <td style="padding:7px 10px;text-align:center;color:${isLowOrOutStock(p)?'#e94560':'#155724'}">${p.stock}</td>
    </tr>`).join('')}`).join('');
  const html=`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>পণ্য তালিকা — ${s.name||'SuperShop'}</title>
<style>
@page{size:A4;margin:14mm}
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:Arial,sans-serif;font-size:12px;color:#1a2639}
.header{text-align:center;margin-bottom:16px;padding-bottom:12px;border-bottom:2px solid #e94560}
.header h1{font-size:20px;font-weight:800;color:#e94560}
.header p{font-size:11px;color:#666;margin-top:3px}
table{width:100%;border-collapse:collapse}
th{background:#1a2639;color:#fff;padding:9px 10px;text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:.5px}
th:nth-child(2),th:nth-child(3),th:nth-child(4){text-align:center}
td{border-bottom:1px solid #eee}
.footer{text-align:center;margin-top:16px;font-size:10px;color:#999;border-top:1px solid #eee;padding-top:8px}
@media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
</style></head>
<body>
<div class="header">
  ${s.logo?`<img src="${s.logo}" style="height:50px;margin-bottom:8px"><br>`:''}
  <h1>${s.name||'SuperShop'}</h1>
  <p>${s.addr||''} ${s.phone?'| 📞 '+s.phone:''} | তৈরি: ${new Date().toLocaleDateString('bn-BD')}</p>
</div>
<table>
  <thead><tr><th>পণ্যের নাম</th><th>একক</th><th>মূল্য</th><th>স্টক</th></tr></thead>
  <tbody>${rows}</tbody>
</table>
<div class="footer">মোট ${DB.products.filter(p=>p.stock>0).length}টি পণ্য | ${s.name||'SuperShop'} পণ্য তালিকা</div>
<script>window.addEventListener('load',()=>window.print())<\/script>
</body></html>`;
  const blob=new Blob([html],{type:'text/html;charset=utf-8'});
  const url=URL.createObjectURL(blob);
  window.open(url,'_blank');
  setTimeout(()=>URL.revokeObjectURL(url),3000);
  toast('📋 পণ্য তালিকা প্রস্তুত — প্রিন্ট ডায়ালগ খুলবে');
  logActivity('📋','পণ্য তালিকা প্রিন্ট',`${DB.products.filter(p=>p.stock>0).length}টি পণ্য`);
}

// ══════════════════════════════════════
//  🔢 BULK BARCODE GENERATE
// ══════════════════════════════════════
function bulkBarcodeGenerate(){
  const noBarcode=DB.products.filter(p=>!p.barcode);
  if(!noBarcode.length){toast('সব পণ্যে ইতিমধ্যে বারকোড আছে ✅');return;}
  confirm2(`${noBarcode.length}টি পণ্যে বারকোড নেই। সবগুলোতে স্বয়ংক্রিয়ভাবে বারকোড তৈরি করবেন?`,()=>{
    let count=0;
    noBarcode.forEach(p=>{
      p.barcode='BC'+Date.now().toString().slice(-8)+(count++).toString().padStart(3,'0');
    });
    save(KEYS.products,DB.products);
    renderProducts();
    toast(`✅ ${count}টি পণ্যে বারকোড তৈরি হয়েছে`);
    logActivity('🔢','Bulk বারকোড তৈরি',`${count}টি পণ্য`);
    realtimeUpdate();
  });
}

// ══════════════════════════════════════
//  ⏳ SESSION IDLE TIMER INDICATOR
// ══════════════════════════════════════
function getIdleMinutes(){
  return Math.floor((Date.now()-_lastActivity)/60000);
}
function renderIdleIndicator(){
  let el=$('idleIndicator');
  if(!el){
    el=document.createElement('span');
    el.id='idleIndicator';
    el.style.cssText='font-size:10px;color:var(--text3);margin-left:8px';
    const nb=$('netStatusChip');
    if(nb&&nb.parentElement) nb.parentElement.insertBefore(el,nb.nextSibling);
  }
  if(!isAdmin){el.textContent='';return;}
  const mins=getIdleMinutes();
  const autoMins=DB.settings.autoLogoutMinutes||0;
  if(mins<1){el.textContent='';return;}
  const remaining=autoMins>0?autoMins-mins:null;
  if(remaining!==null&&remaining<=5&&remaining>0){
    el.textContent=`⚠️ ${remaining}মিনিটে logout`;
    el.style.color='var(--warning)';
  }else if(mins>=5){
    el.textContent=`💤 ${mins}মিনিট নিষ্ক্রিয়`;
    el.style.color='var(--text3)';
  }else{
    el.textContent='';
  }
}
setInterval(()=>{if(isAdmin) renderIdleIndicator();},30000);

// ══════════════════════════════════════
//  📗 PAGE SCROLL POSITION PERSIST
// ══════════════════════════════════════
const _scrollPositions={};
function saveScrollPosition(pageId){
  const content=$('adminContent');
  if(content) _scrollPositions[pageId]=content.scrollTop;
}
function restoreScrollPosition(pageId){
  const content=$('adminContent');
  if(content&&_scrollPositions[pageId]!==undefined){
    setTimeout(()=>{content.scrollTop=_scrollPositions[pageId]||0;},80);
  }else if(content){
    content.scrollTop=0;
  }
}

// ══════════════════════════════════════
//  📱 WHATSAPP BILL SHARE FROM POS
// ══════════════════════════════════════
function generateBillWhatsApp(){
  if(!posBill.length){toast('বিলে কোনো পণ্য নেই','warn');return;}
  const sale=_buildSale();if(!sale)return;
  _commitSale(sale);
  const phone=($('posCustPhone')||{value:''}).value.trim();
  const s=DB.settings;
  const items=sale.items.map(i=>`  • ${i.name} × ${i.qty} = ${fmt(i.price*i.qty)}`).join('\n');
  const msg=`🧾 *${s.name||'SuperShop'} — বিল রসিদ*\n`+
    `━━━━━━━━━━━━━━━━\n`+
    `📋 বিল নং: *${sale.id}*\n`+
    `📅 তারিখ: ${new Date(sale.time).toLocaleDateString('bn-BD')}\n`+
    `👤 কাস্টমার: ${sale.custName}\n`+
    `━━━━━━━━━━━━━━━━\n`+
    `${items}\n`+
    `━━━━━━━━━━━━━━━━\n`+
    `💰 সাবটোটাল: ${fmt(sale.subtotal)}\n`+
    (sale.discount>0?`🎁 ছাড়: -${fmt(sale.discount)}\n`:'')+
    (sale.tax>0?`📊 ট্যাক্স: ${fmt(sale.tax)}\n`:'')+
    `✅ *মোট: ${fmt(sale.total)}*\n`+
    (sale.dueAmount>0?`⚠️ বাকি: ${fmt(sale.dueAmount)}\n`:'')+
    `💳 পেমেন্ট: ${sale.payment}\n`+
    `━━━━━━━━━━━━━━━━\n`+
    `🙏 ধন্যবাদ! আবার আসবেন\n`+
    (s.phone?`📞 ${s.phone}`:'');
  const cleanPhone=waNumber(phone);
  const url=`https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
  window.open(url,'_blank');
  toast('📱 WhatsApp খুলছে — বিল পাঠানো হচ্ছে');
  logActivity('📱','WhatsApp বিল শেয়ার',sale.id);
}

