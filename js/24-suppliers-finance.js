// ══════════════════════════════════════
//  SUPPLIER MANAGEMENT
// ══════════════════════════════════════
if(!DB.settings.suppliers) DB.settings.suppliers=[];

function renderSuppliersTable(){
  const tb=$('supplierTableBody');if(!tb)return;
  const list=DB.settings.suppliers||[];
  tb.innerHTML=list.length?list.map((s,i)=>{
    const due=(typeof supplierTotalDue==='function')?supplierTotalDue(s.name):0;
    return `<tr>
    <td style="font-weight:600">${s.name}</td>
    <td>${s.phone||'—'}</td>
    <td class="hide-xs">${s.email||'—'}</td>
    <td class="hide-xs">${s.products||'—'}</td>
    <td>${due>0?`<span class="badge badge-warn" title="সাপ্লায়ারকে মোট বাকি">৳${due.toLocaleString('bn-BD')}</span>`:'<span class="badge badge-success">✓ পরিশোধিত</span>'}</td>
    <td style="display:flex;gap:4px">
      <button class="btn btn-ghost btn-sm" onclick="sendSupplierWhatsApp(${i})" title="WhatsApp">📱</button>
      <button class="btn btn-warn btn-sm" onclick="openSupplierModal(${i})">✏️</button>
      <button class="btn btn-danger btn-sm" onclick="deleteSupplier(${i})">🗑️</button>
    </td>
  </tr>`;}).join('')
  :'<tr><td colspan="6" style="text-align:center;color:var(--text2);padding:16px">কোনো সাপ্লায়ার নেই</td></tr>';
}

function openSupplierModal(idx){
  const s=idx!=null&&idx!==undefined?(DB.settings.suppliers||[])[idx]:{};
  openModal(idx!=null?'সাপ্লায়ার সম্পাদনা':'নতুন সাপ্লায়ার',`
    <div class="form-group"><label>নাম *</label><input id="sup_name" value="${s?.name||''}" placeholder="যেমন: ঢাকা ট্রেডার্স"></div>
    <div class="two-col">
      <div class="form-group"><label>ফোন</label><input id="sup_phone" value="${s?.phone||''}" placeholder="01XXXXXXXXX"></div>
      <div class="form-group"><label>ইমেইল</label><input id="sup_email" value="${s?.email||''}" placeholder="example@email.com"></div>
    </div>
    <div class="form-group"><label>ঠিকানা</label><input id="sup_addr" value="${s?.addr||''}" placeholder="সাপ্লায়ারের ঠিকানা"></div>
    <div class="form-group"><label>সরবরাহকৃত পণ্য</label><input id="sup_products" value="${s?.products||''}" placeholder="যেমন: চাল, ডাল, তেল"></div>
    <div class="form-group"><label>নোট</label><input id="sup_note" value="${s?.note||''}" placeholder="অতিরিক্ত তথ্য"></div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-primary" onclick="saveSupplier(${idx!=null?idx:'null'})">💾 সেভ</button>`);
}
function saveSupplier(idx){
  const name=($('sup_name')||{value:''}).value.trim();
  if(!name){toast('নাম দিন','warn');return;}
  const entry={name,phone:$('sup_phone').value,email:$('sup_email').value,addr:$('sup_addr').value,products:$('sup_products').value,note:$('sup_note').value};
  if(!DB.settings.suppliers) DB.settings.suppliers=[];
  if(idx!==null&&idx!==undefined&&idx!=='null') DB.settings.suppliers[idx]=entry;
  else DB.settings.suppliers.push(entry);
  save(KEYS.settings,DB.settings);
  closeModal();renderSuppliersTable();
  toast('সাপ্লায়ার সেভ হয়েছে ✅');
  logActivity('🏭','সাপ্লায়ার আপডেট',name);
}
function deleteSupplier(idx){
  confirm2('এই সাপ্লায়ার মুছে ফেলবেন?',()=>{
    DB.settings.suppliers.splice(idx,1);
    save(KEYS.settings,DB.settings);renderSuppliersTable();
    toast('মুছে ফেলা হয়েছে','warn');
  });
}
function sendSupplierWhatsApp(idx){
  const s=(DB.settings.suppliers||[])[idx];if(!s||!s.phone)return;
  const shop=DB.settings.name||'SuperShop';
  const msg=`🏪 *${shop}* থেকে বার্তা\n\nপ্রিয় ${s.name},\n\nআমাদের সাথে যোগাযোগের জন্য ধন্যবাদ।\n\nযোগাযোগ করুন: ${DB.settings.phone||''}\n\n*${shop}*`;
  window.open(`https://wa.me/${waNumber(s.phone)}?text=${encodeURIComponent(msg)}`,'_blank');
}

// ══════════════════════════════════════
//  PRODUCT BUNDLE / COMBO DEAL
// ══════════════════════════════════════
if(!DB.settings.bundles) DB.settings.bundles=[];

function renderBundlesTable(){
  const tb=$('bundleTableBody');if(!tb)return;
  const list=DB.settings.bundles||[];
  tb.innerHTML=list.length?list.map((b,i)=>`<tr>
    <td style="font-weight:600">${b.name}</td>
    <td>${b.items?.map(it=>{const p=DB.products.find(x=>x.id===it.id);return p?`${p.name}×${it.qty}`:it.id}).join(', ')}</td>
    <td style="color:var(--success);font-weight:700">${fmt(b.price)}</td>
    <td>${b.active!==false?'<span class="badge badge-success">✓ চালু</span>':'<span class="badge badge-gray">বন্ধ</span>'}</td>
    <td style="display:flex;gap:4px">
      <button class="btn btn-ghost btn-sm" onclick="addBundleToPOS(${i})" title="POS-এ যোগ">🛒</button>
      <button class="btn btn-warn btn-sm" onclick="openBundleModal(${i})">✏️</button>
      <button class="btn btn-danger btn-sm" onclick="deleteBundle(${i})">🗑️</button>
    </td>
  </tr>`).join('')
  :'<tr><td colspan="5" style="text-align:center;color:var(--text2);padding:16px">কোনো বান্ডেল নেই</td></tr>';
}
function openBundleModal(idx){
  const b=idx!=null&&idx!==undefined&&idx!=='null'?(DB.settings.bundles||[])[idx]:{};
  const prodOpts=DB.products.map(p=>`<option value="${p.id}">${p.name} (${fmt(p.price)})</option>`).join('');
  openModal(idx!=null&&idx!=='null'?'বান্ডেল সম্পাদনা':'নতুন বান্ডেল / কম্বো ডিল',`
    <div class="form-group"><label>বান্ডেলের নাম *</label><input id="bun_name" value="${b?.name||''}" placeholder="যেমন: পারিবারিক প্যাক"></div>
    <div class="two-col">
      <div class="form-group"><label>বান্ডেল দাম (৳) *</label><input id="bun_price" type="number" value="${b?.price||''}"></div>
      <div class="form-group"><label>অবস্থা</label>
        <select id="bun_active"><option value="1" ${b?.active!==false?'selected':''}>✓ চালু</option><option value="0" ${b?.active===false?'selected':''}>বন্ধ</option></select>
      </div>
    </div>
    <div class="form-group"><label>পণ্য যোগ করুন</label>
      <div style="display:flex;gap:6px;margin-bottom:8px">
        <select id="bun_prod_sel" style="flex:1;background:var(--card2);border:1px solid var(--border);color:var(--text);padding:7px;border-radius:7px;font-family:inherit">${prodOpts}</select>
        <input id="bun_qty" type="number" min="1" value="1" style="width:60px;border-radius:7px;border:1px solid var(--border);background:var(--card2);color:var(--text);padding:7px;font-family:inherit">
        <button class="btn btn-primary btn-sm" onclick="addBundleItem()">যোগ</button>
      </div>
      <div id="bun_items_list" style="display:flex;flex-direction:column;gap:5px">${(b?.items||[]).map((it,i)=>{const p=DB.products.find(x=>x.id===it.id);return`<div style="display:flex;align-items:center;gap:8px;background:var(--card2);border-radius:7px;padding:6px 10px"><span style="flex:1;font-size:12px">${p?.name||it.id} × ${it.qty}</span><button onclick="this.parentElement.remove()" style="background:none;border:none;color:var(--danger);cursor:pointer">✕</button></div>`;}).join('')}</div>
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-primary" onclick="saveBundle('${idx!=null?idx:'null'}')">💾 সেভ</button>`);
}
function addBundleItem(){
  const sel=$('bun_prod_sel');const qty=parseInt(($('bun_qty')||{value:1}).value)||1;
  if(!sel) return;
  const pid=sel.value;const p=DB.products.find(x=>x.id===pid);if(!p) return;
  const list=$('bun_items_list');
  const div=document.createElement('div');
  div.style.cssText='display:flex;align-items:center;gap:8px;background:var(--card2);border-radius:7px;padding:6px 10px';
  div.dataset.pid=pid;div.dataset.qty=qty;
  div.innerHTML=`<span style="flex:1;font-size:12px">${p.name} × ${qty}</span><button onclick="this.parentElement.remove()" style="background:none;border:none;color:var(--danger);cursor:pointer">✕</button>`;
  list.appendChild(div);
}
function saveBundle(idx){
  const name=($('bun_name')||{value:''}).value.trim();
  const price=parseFloat(($('bun_price')||{value:0}).value);
  if(!name||!price){toast('নাম ও দাম দিন','warn');return;}
  const items=[...$('bun_items_list').children].map(d=>({id:d.dataset.pid,qty:parseInt(d.dataset.qty)||1})).filter(it=>it.id);
  if(!items.length){toast('অন্তত একটি পণ্য যোগ করুন','warn');return;}
  if(!DB.settings.bundles) DB.settings.bundles=[];
  const entry={name,price,items,active:$('bun_active').value==='1'};
  if(idx!=='null'&&idx!=null) DB.settings.bundles[idx]=entry;
  else DB.settings.bundles.push(entry);
  save(KEYS.settings,DB.settings);closeModal();renderBundlesTable();
  toast('বান্ডেল সেভ হয়েছে ✅');
}
function deleteBundle(idx){
  confirm2('এই বান্ডেল মুছে ফেলবেন?',()=>{
    DB.settings.bundles.splice(idx,1);save(KEYS.settings,DB.settings);renderBundlesTable();
    toast('মুছে ফেলা হয়েছে','warn');
  });
}
function addBundleToPOS(idx){
  const b=(DB.settings.bundles||[])[idx];if(!b||b.active===false){toast('বান্ডেল চালু নেই','warn');return;}
  if(!$('page-pos').classList.contains('active')){showPage('pos',document.querySelector('.sidebar-item[onclick*=pos]'));setTimeout(()=>addBundleToPOS(idx),500);return;}
  posBill.push({productId:`bundle_${idx}_${Date.now()}`,name:b.name+' (বান্ডেল)',price:b.price,qty:1,icon:'🎁',img:null,unit:'সেট',isCustom:true});
  updatePosBill();renderPOS();
  toast(`🎁 "${b.name}" বিলে যোগ হয়েছে`);
}

// ══════════════════════════════════════
//  STOCK MOVEMENT HISTORY
// ══════════════════════════════════════
// Stock movement is logged on product save, restock, and sale commit
// We piggyback on existing stockLog array on each product
function logStockMovement(productId,type,qty,note=''){
  const p=DB.products.find(x=>x.id===productId);if(!p)return;
  if(!p.stockLog) p.stockLog=[];
  p.stockLog.unshift({type,qty,note,time:new Date().toISOString(),by:currentStaff?currentStaff.name:(DB.adminUser||'Owner')});
  if(p.stockLog.length>50) p.stockLog=p.stockLog.slice(0,50);
  // Don't save here — caller should save after calling this
}

function showStockHistory(productId){
  const p=DB.products.find(x=>x.id===productId);if(!p)return;
  const log=p.stockLog||[];
  openModal(`📦 স্টক ইতিহাস — ${p.name}`,`
    <div style="background:var(--card2);border-radius:9px;padding:10px 12px;margin-bottom:12px;display:flex;gap:14px;font-size:12px">
      <span>বর্তমান স্টক: <b style="color:var(--success)">${p.stock}</b></span>
      <span>মোট লগ: <b>${log.length}</b></span>
    </div>
    ${log.length?log.map(l=>`
      <div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid rgba(42,58,80,.4)">
        <span style="font-size:18px">${l.type==='in'?'📦➕':l.type==='out'?'📦➖':'🔄'}</span>
        <div style="flex:1">
          <div style="font-size:12px;font-weight:600;color:${l.type==='in'?'var(--success)':'var(--danger)'}">
            ${l.type==='in'?'+':'−'}${l.qty} ${p.unit||'পিস'}
            <span style="color:var(--text2);font-weight:400"> — ${l.note||l.type}</span>
          </div>
          <div style="font-size:10px;color:var(--text2)">${l.by||''} • ${new Date(l.time).toLocaleString('bn-BD')}</div>
        </div>
      </div>`).join('')
    :'<div style="text-align:center;color:var(--text2);padding:20px">কোনো স্টক লগ নেই</div>'}
  `,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>`);
}

// ══════════════════════════════════════
//  PROFIT & LOSS STATEMENT
// ══════════════════════════════════════
function showProfitLoss(){
  const now=new Date();
  const months=[];
  for(let i=5;i>=0;i--){
    const d=new Date(now.getFullYear(),now.getMonth()-i,1);
    const key=localMonth(d);
    const label=d.toLocaleDateString('bn-BD',{year:'numeric',month:'short'});
    const rev=DB.sales.filter(s=>localMonth(s.time)===key).reduce((a,s)=>a+s.total,0);
    const exp=DB.expenses.filter(e=>e.date.slice(0,7)===key).reduce((a,e)=>a+e.amount,0);
    let cogs=0;
    DB.sales.filter(s=>localMonth(s.time)===key).forEach(s=>s.items?.forEach(it=>{
      const p=DB.products.find(x=>x.id===it.productId);
      if(p?.cost) cogs+=p.cost*it.qty;
    }));
    const gross=rev-cogs;
    const net=gross-exp;
    months.push({label,rev,exp,cogs,gross,net});
  }
  const totalRev=months.reduce((a,m)=>a+m.rev,0);
  const totalExp=months.reduce((a,m)=>a+m.exp,0);
  const totalNet=months.reduce((a,m)=>a+m.net,0);

  openModal('📊 Profit & Loss Statement (৬ মাস)',`
    <div style="overflow-x:auto">
    <table style="width:100%;border-collapse:collapse;font-size:12px">
      <thead><tr style="background:var(--card2)">
        <th style="padding:8px;text-align:left">মাস</th>
        <th style="padding:8px;text-align:right">বিক্রয়</th>
        <th style="padding:8px;text-align:right">ক্রয়খরচ</th>
        <th style="padding:8px;text-align:right">গ্রস মুনাফা</th>
        <th style="padding:8px;text-align:right">পরিচালন খরচ</th>
        <th style="padding:8px;text-align:right;font-weight:700">নিট মুনাফা</th>
      </tr></thead>
      <tbody>
        ${months.map(m=>`<tr style="border-bottom:1px solid var(--border)">
          <td style="padding:8px;font-weight:600">${m.label}</td>
          <td style="padding:8px;text-align:right;color:var(--accent2)">${fmt(m.rev)}</td>
          <td style="padding:8px;text-align:right;color:var(--text2)">${fmt(m.cogs)}</td>
          <td style="padding:8px;text-align:right;color:var(--success)">${fmt(m.gross)}</td>
          <td style="padding:8px;text-align:right;color:var(--danger)">${fmt(m.exp)}</td>
          <td style="padding:8px;text-align:right;font-weight:700;color:${m.net>=0?'var(--success)':'var(--danger)'}">${fmt(m.net)}</td>
        </tr>`).join('')}
        <tr style="background:var(--card2);font-weight:800">
          <td style="padding:8px">মোট</td>
          <td style="padding:8px;text-align:right;color:var(--accent2)">${fmt(totalRev)}</td>
          <td style="padding:8px;text-align:right"></td>
          <td style="padding:8px;text-align:right"></td>
          <td style="padding:8px;text-align:right;color:var(--danger)">${fmt(totalExp)}</td>
          <td style="padding:8px;text-align:right;color:${totalNet>=0?'var(--success)':'var(--danger)'};font-size:15px">${fmt(totalNet)}</td>
        </tr>
      </tbody>
    </table>
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>
     <button class="btn btn-info" onclick="exportPLCSV()">📥 এক্সপোর্ট</button>`);
  logActivity('📊','P&L স্টেটমেন্ট দেখা হয়েছে');
}
function exportPLCSV(){
  closeModal();
  const now=new Date();
  const rows=[['মাস','বিক্রয়','ক্রয়খরচ','গ্রস মুনাফা','পরিচালন খরচ','নিট মুনাফা']];
  for(let i=5;i>=0;i--){
    const d=new Date(now.getFullYear(),now.getMonth()-i,1);
    const key=localMonth(d);
    const label=d.toLocaleDateString('en',{year:'numeric',month:'short'});
    const rev=DB.sales.filter(s=>localMonth(s.time)===key).reduce((a,s)=>a+s.total,0);
    const exp=DB.expenses.filter(e=>e.date.slice(0,7)===key).reduce((a,e)=>a+e.amount,0);
    let cogs=0;
    DB.sales.filter(s=>localMonth(s.time)===key).forEach(s=>s.items?.forEach(it=>{
      const p=DB.products.find(x=>x.id===it.productId);
      if(p?.cost) cogs+=p.cost*it.qty;
    }));
    rows.push([label,rev.toFixed(2),cogs.toFixed(2),(rev-cogs).toFixed(2),exp.toFixed(2),(rev-cogs-exp).toFixed(2)]);
  }
  _exportRows(rows,{file:`ProfitLoss-${today()}`,title:'লাভ-ক্ষতির হিসাব (শেষ ৬ মাস)',sum:['বিক্রয়','ক্রয়খরচ','গ্রস মুনাফা','পরিচালন খরচ','নিট মুনাফা']});
}

// ══════════════════════════════════════
//  RECURRING EXPENSE TEMPLATES
// ══════════════════════════════════════
if(!DB.settings.recurringExp) DB.settings.recurringExp=[];

function renderRecurringExp(){
  const tb=$('recurringExpBody');if(!tb)return;
  const list=DB.settings.recurringExp||[];
  const todayD=today();const thisMonth=todayD.slice(0,7);
  tb.innerHTML=list.length?list.map((r,i)=>{
    const alreadyAdded=DB.expenses.some(e=>e.recurringId===r.id&&e.date.slice(0,7)===thisMonth);
    return`<tr>
      <td style="font-weight:600">${r.title}</td>
      <td style="color:var(--danger);font-weight:700">${fmt(r.amount)}</td>
      <td><span class="badge badge-info">${r.cat}</span></td>
      <td>${r.dayOfMonth}তারিখ</td>
      <td>${alreadyAdded?'<span class="badge badge-success">✅ এই মাসে যোগ হয়েছে</span>':'<span class="badge badge-gray">⏳ বাকি</span>'}</td>
      <td style="display:flex;gap:4px">
        ${!alreadyAdded?`<button class="btn btn-success btn-sm" onclick="addRecurringNow(${i})">➕ যোগ করুন</button>`:''}
        <button class="btn btn-danger btn-sm" onclick="deleteRecurring(${i})">🗑️</button>
      </td>
    </tr>`;}).join('')
  :'<tr><td colspan="6" style="text-align:center;color:var(--text2);padding:16px">কোনো রিকারিং খরচ নেই</td></tr>';
}
function openRecurringModal(){
  openModal('➕ নতুন রিকারিং খরচ',`
    <div class="form-group"><label>খরচের নাম *</label><input id="rec_title" placeholder="যেমন: মাসিক ভাড়া, কর্মচারীর বেতন"></div>
    <div class="two-col">
      <div class="form-group"><label>পরিমাণ (৳) *</label><input id="rec_amount" type="number" min="0"></div>
      <div class="form-group"><label>মাসের কত তারিখে</label><input id="rec_day" type="number" min="1" max="31" value="1"></div>
    </div>
    <div class="form-group"><label>ক্যাটাগরি</label>
      <select id="rec_cat" style="background:var(--card2);border:1px solid var(--border);color:var(--text);padding:8px;border-radius:8px;width:100%;font-family:inherit">
        <option>Rent</option><option>Salary</option><option>Utilities</option><option>Other</option>
      </select>
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-primary" onclick="saveRecurring()">💾 সেভ</button>`);
}
function saveRecurring(){
  const title=($('rec_title')||{value:''}).value.trim();
  const amount=parseFloat(($('rec_amount')||{value:0}).value);
  if(!title||!amount){toast('নাম ও পরিমাণ দিন','warn');return;}
  if(!DB.settings.recurringExp) DB.settings.recurringExp=[];
  DB.settings.recurringExp.push({id:`rec${uid()}`,title,amount,cat:$('rec_cat').value,dayOfMonth:parseInt($('rec_day').value)||1});
  save(KEYS.settings,DB.settings);closeModal();renderRecurringExp();
  toast('রিকারিং খরচ সেভ হয়েছে ✅');
}
function addRecurringNow(idx){
  const r=(DB.settings.recurringExp||[])[idx];if(!r)return;
  DB.expenses.unshift({id:`e${uid()}`,title:r.title,cat:r.cat,amount:r.amount,date:today(),note:'রিকারিং — অটো যোগ',recurringId:r.id});
  save(KEYS.expenses,DB.expenses);renderRecurringExp();renderExp();
  toast(`✅ "${r.title}" এই মাসের খরচে যোগ হয়েছে`);
  logActivity('🔄','রিকারিং খরচ যোগ',`${r.title} — ${fmt(r.amount)}`);
  realtimeUpdate();
}
function deleteRecurring(idx){
  confirm2('এই রিকারিং টেমপ্লেট মুছে ফেলবেন?',()=>{
    DB.settings.recurringExp.splice(idx,1);save(KEYS.settings,DB.settings);renderRecurringExp();
    toast('মুছে ফেলা হয়েছে','warn');
  });
}
// Auto-check recurring expenses on load
function checkAutoRecurringExpenses(){
  const todayD=today();const d=new Date().getDate();const thisMonth=todayD.slice(0,7);
  let added=0;
  (DB.settings.recurringExp||[]).forEach(r=>{
    if(r.dayOfMonth<=d){
      const alreadyAdded=DB.expenses.some(e=>e.recurringId===r.id&&e.date.slice(0,7)===thisMonth);
      if(!alreadyAdded){
        DB.expenses.unshift({id:`e${uid()}`,title:r.title,cat:r.cat,amount:r.amount,date:todayD,note:'রিকারিং — অটো যোগ',recurringId:r.id});
        added++;
      }
    }
  });
  if(added>0){save(KEYS.expenses,DB.expenses);addNotif('🔄 রিকারিং খরচ',`${added}টি মাসিক খরচ স্বয়ংক্রিয়ভাবে যোগ হয়েছে`,'info');}
}

