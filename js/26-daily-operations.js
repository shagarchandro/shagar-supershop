// ══════════════════════════════════════
//  INVOICE AUTO SEQUENCE
// ══════════════════════════════════════
function nextInvNum(){
  const n=DB.invSeq||1;
  DB.invSeq=n+1;
  save(KEYS.invSeq,DB.invSeq);
  return String(n).padStart(5,'0');
}

// ══════════════════════════════════════
//  WHATSAPP SHARE
// ══════════════════════════════════════
function shareOrderWhatsApp(order){
  const s=DB.settings;
  const items=order.items.map(i=>`• ${i.name} ×${i.qty} = ${fmt(i.price*i.qty)}`).join('\n');
  const msg=`🛒 *${s.name||'SuperShop'}* — অর্ডার কনফার্মেশন\n\n`
    +`📋 অর্ডার ID: *${order.id}*\n`
    +`👤 কাস্টমার: ${order.custName}\n`
    +`📅 তারিখ: ${new Date(order.time).toLocaleDateString('bn-BD')}\n\n`
    +`*পণ্য:*\n${items}\n\n`
    +`💰 সর্বমোট: *${fmt(order.total)}*\n`
    +`💳 পেমেন্ট: ${order.payment||'Online'}\n`
    +`✅ স্ট্যাটাস: ${order.status}\n\n`
    +`ধন্যবাদ আমাদের থেকে কেনাকাটা করার জন্য! 🙏`;
  const phone=(order.custPhone||'').replace(/\D/g,'');
  const url=`https://wa.me/${waNumber(phone)}?text=${encodeURIComponent(msg)}`;
  window.open(url,'_blank');
}

// ══════════════════════════════════════
//  DAY CLOSE REPORT
// ══════════════════════════════════════
function showDayClose(){
  const todayStr=today();
  const todaySales=DB.sales.filter(s=>localDate(s.time)===todayStr);
  const todayOrders=DB.orders.filter(o=>localDate(o.time)===todayStr);
  const totalRev=todaySales.reduce((s,x)=>s+x.total,0);
  const cashRev=todaySales.filter(s=>s.payment==='Cash').reduce((s,x)=>s+x.total,0);
  const cardRev=todaySales.filter(s=>s.payment==='Card').reduce((s,x)=>s+x.total,0);
  const mobileRev=todaySales.filter(s=>['bKash','Nagad','Rocket','Mobile Banking'].includes(s.payment)).reduce((s,x)=>s+x.total,0);
  const todayExp=DB.expenses.filter(e=>e.date===todayStr).reduce((s,e)=>s+e.amount,0);
  const netProfit=totalRev-todayExp;
  const topItem=Object.entries(todaySales.reduce((m,s)=>{
    s.items.forEach(i=>{m[i.name]=(m[i.name]||0)+i.qty});return m;
  },{})).sort((a,b)=>b[1]-a[1])[0];

  openModal('📊 দিন বন্ধ রিপোর্ট — '+new Date().toLocaleDateString('bn-BD'),`
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px">
      <div class="day-close-card"><div class="dc-label">মোট বিক্রয়</div><div class="dc-val" style="color:var(--success)">${fmt(totalRev)}</div><div class="dc-sub">${todaySales.length}টি লেনদেন</div></div>
      <div class="day-close-card"><div class="dc-label">মোট অর্ডার</div><div class="dc-val">${todayOrders.length}</div><div class="dc-sub">আজকের সব অর্ডার</div></div>
      <div class="day-close-card"><div class="dc-label">💵 নগদ</div><div class="dc-val">${fmt(cashRev)}</div></div>
      <div class="day-close-card"><div class="dc-label">📱 মোবাইল ব্যাংকিং</div><div class="dc-val">${fmt(mobileRev)}</div></div>
      <div class="day-close-card"><div class="dc-label">💳 কার্ড</div><div class="dc-val">${fmt(cardRev)}</div></div>
      <div class="day-close-card"><div class="dc-label">💸 আজকের খরচ</div><div class="dc-val" style="color:var(--danger)">${fmt(todayExp)}</div></div>
    </div>
    <div class="day-close-card" style="background:rgba(0,212,168,.08);border-color:rgba(0,212,168,.3)">
      <div class="dc-label">নিট মুনাফা</div>
      <div class="dc-val" style="color:${netProfit>=0?'var(--success)':'var(--danger)'};font-size:26px">${fmt(netProfit)}</div>
      ${topItem?`<div class="dc-sub">🏆 সেরা পণ্য: ${topItem[0]} (${topItem[1]} পিস)</div>`:''}
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>
     <button class="btn btn-success" onclick="closeModal();printDayClose()">🖨️ প্রিন্ট</button>
     <button class="btn btn-info" onclick="closeModal();exportDayCloseCSV()">📥 এক্সপোর্ট</button>`);
  logActivity('📊','দিন বন্ধ রিপোর্ট দেখা হয়েছে',`মোট: ${fmt(totalRev)}`);
}

function printDayClose(){
  const todayStr=today();
  const todaySales=DB.sales.filter(s=>localDate(s.time)===todayStr);
  const totalRev=todaySales.reduce((s,x)=>s+x.total,0);
  const pa=$('printArea');
  const s=DB.settings;
  pa.innerHTML=`
    <div class="print-shop-name">${s.name||'SuperShop'} — দিন বন্ধ রিপোর্ট</div>
    <div class="print-shop-sub">${new Date().toLocaleDateString('bn-BD',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}</div>
    <div class="print-divider-solid"></div>
    <div class="print-row"><span>মোট বিক্রয়</span><span>${fmt(totalRev)}</span></div>
    <div class="print-row"><span>লেনদেন সংখ্যা</span><span>${todaySales.length}</span></div>
    <div class="print-row"><span>নগদ</span><span>${fmt(todaySales.filter(s=>s.payment==='Cash').reduce((a,x)=>a+x.total,0))}</span></div>
    <div class="print-row"><span>কার্ড</span><span>${fmt(todaySales.filter(s=>s.payment==='Card').reduce((a,x)=>a+x.total,0))}</span></div>
    <div class="print-divider"></div>
    <div class="print-row bold"><span>প্রস্তুতকারী</span><span>${DB.adminUser||'Admin'}</span></div>
    <div class="print-thanks">তারিখ: ${new Date().toLocaleString('bn-BD')}</div>`;
  pa.style.display='block';
  setTimeout(()=>{window.print();pa.style.display='none';},300);
}

function exportDayCloseCSV(){
  const todayStr=today();
  const todaySales=DB.sales.filter(s=>localDate(s.time)===todayStr);
  if(!todaySales.length){toast('আজ কোনো বিক্রয় নেই','warn');return;}
  const rows=[['ID','কাস্টমার','পেমেন্ট','মোট','সময়']];
  todaySales.forEach(s=>rows.push([s.id,s.custName||'সাধারণ',s.payment||'',(+s.total||0).toFixed(2),new Date(s.time).toLocaleTimeString('bn-BD',{hour:'numeric',minute:'2-digit'})]));
  _exportRows(rows,{file:`DayClose-${todayStr}`,title:`দিন বন্ধ — ${todayStr}`,sum:['মোট']});
}

// ══════════════════════════════════════
//  ADMIN ACTIVITY LOG PAGE
// ══════════════════════════════════════
function renderActivityLog(){
  const el=$('actLogBody');if(!el) return;
  const logs=DB.actLog.slice(0,30);
  el.innerHTML=logs.length?logs.map(l=>`
    <div class="activity-log-item">
      <div class="al-icon">${l.icon||'📝'}</div>
      <div class="al-body">
        <div class="al-title">${l.title} ${l.by?`<span style="font-size:11px;color:var(--text2);font-weight:400">— ${l.by}</span>`:''}</div>
        ${l.detail?`<div style="font-size:12px;color:var(--text2)">${l.detail}</div>`:''}
        <div class="al-time">🕐 ${new Date(l.time).toLocaleString('bn-BD')}</div>
      </div>
    </div>`).join('')
  :'<div style="text-align:center;color:var(--text2);padding:24px;font-size:13px">কোনো কার্যক্রম নেই</div>';
}

// ══════════════════════════════════════
//  💰 CASH FLOAT / OPENING BALANCE
// ══════════════════════════════════════
function openCashFloatModal(){
  if(!canDo('canCashFloat')){toast('⛔ আপনার Cash Float-এর অনুমতি নেই','warn');return;}
  const todayKey=today();
  const existing=JSON.parse(localStorage.getItem('ss_cash_float')||'{}');
  const todayFloat=existing[todayKey]||{amount:0,note:'',time:null};
  const todaySales=DB.sales.filter(s=>localDate(s.time)===todayKey&&(s.payment==='Cash'||s.splitCash>0));
  const cashIn=todaySales.reduce((s,x)=>s+(x.splitCash>0?x.splitCash:x.payment==='Cash'?x.total:0),0);
  const cashRefunds=DB.expenses.filter(e=>e.date===todayKey&&e.title.includes('রিফান্ড')).reduce((s,e)=>s+e.amount,0);
  const expectedCash=(todayFloat.amount||0)+cashIn-cashRefunds;
  openModal('💰 ক্যাশ ড্রয়ার — '+new Date().toLocaleDateString('bn-BD'),`
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-bottom:14px">
      <div class="day-close-card">
        <div class="dc-label">শুরুর ব্যালেন্স</div>
        <div class="dc-val" style="color:var(--accent2)">${fmt(todayFloat.amount||0)}</div>
        ${todayFloat.time?`<div class="dc-sub">${new Date(todayFloat.time).toLocaleTimeString('bn-BD',{hour:'2-digit',minute:'2-digit'})}</div>`:'<div class="dc-sub">সেট করা হয়নি</div>'}
      </div>
      <div class="day-close-card">
        <div class="dc-label">নগদ বিক্রয়</div>
        <div class="dc-val" style="color:var(--success)">${fmt(cashIn)}</div>
      </div>
      <div class="day-close-card" style="background:rgba(0,212,168,.08);border-color:rgba(0,212,168,.3)">
        <div class="dc-label">প্রত্যাশিত ক্যাশ</div>
        <div class="dc-val" style="color:var(--success)">${fmt(expectedCash)}</div>
      </div>
    </div>
    <div class="form-group"><label>আজকের শুরুর ব্যালেন্স (৳)</label>
      <input id="cf_amount" type="number" value="${todayFloat.amount||''}" placeholder="যেমন: 5000" style="font-size:18px;font-weight:700;text-align:center">
    </div>
    <div class="form-group"><label>নোট</label><input id="cf_note" value="${todayFloat.note||''}" placeholder="যেমন: গতকালের বাকি টাকা"></div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-success" onclick="saveCashFloat()">💰 সেভ করুন</button>`);
  setTimeout(()=>{const a=$('cf_amount');if(a){a.focus();a.select();}},200);
}
function saveCashFloat(){
  const amount=parseFloat(($('cf_amount')||{value:0}).value)||0;
  const note=($('cf_note')||{value:''}).value;
  const todayKey=today();
  const floats=JSON.parse(localStorage.getItem('ss_cash_float')||'{}');
  floats[todayKey]={amount,note,time:new Date().toISOString()};
  localStorage.setItem('ss_cash_float',JSON.stringify(floats));
  closeModal();
  toast(`💰 শুরুর ব্যালেন্স ${fmt(amount)} সেট হয়েছে`);
  logActivity('💰','Cash Float সেট',`${fmt(amount)}${note?' — '+note:''}`);
}

// ══════════════════════════════════════
//  🔄 UNDO LAST SALE
// ══════════════════════════════════════
function undoLastSale(){
  if(!canDo('canUndo')){toast('⛔ আপনার Undo-এর অনুমতি নেই','warn');return;}
  const lastSale=DB.sales.find(s=>s.type==='offline');
  if(!lastSale){toast('কোনো বিক্রয় নেই','warn');return;}
  const minsAgo=Math.round((Date.now()-new Date(lastSale.time).getTime())/60000);
  if(minsAgo>30){toast(`শেষ বিক্রয় ${minsAgo} মিনিট আগে — Undo শুধু ৩০ মিনিটের মধ্যে সম্ভব`,'warn');return;}
  confirm2(`⚠️ শেষ বিক্রয় Undo করবেন?\n\n${lastSale.custName} — ${fmt(lastSale.total)}\n${minsAgo} মিনিট আগে`,()=>{
    // Restore stock
    (lastSale.items||[]).forEach(i=>{
      const p=DB.products.find(x=>x.id===i.productId);
      if(p){p.stock+=i.qty;logStockMovement(i.productId,'in',i.qty,`Undo — ${lastSale.id}`);}
    });
    save(KEYS.products,DB.products);
    DB.sales=DB.sales.filter(s=>s.id!==lastSale.id);
    save(KEYS.sales,DB.sales);
    logActivity('🔄','Undo বিক্রয়',`${lastSale.id} — ${fmt(lastSale.total)}`);
    addNotif('🔄 Undo','শেষ বিক্রয় বাতিল করা হয়েছে','warn');
    renderSales&&renderSales();
    toast(`🔄 "${lastSale.id}" বিক্রয় Undo হয়েছে`,'warn');
    realtimeUpdate();
  });
}

// ══════════════════════════════════════
//  🎊 FLASH SALE COUNTDOWN TIMER
// ══════════════════════════════════════
let _flashSaleTimer=null;
function openFlashSaleModal(){
  if(!canDo('canFlashSale')){toast('⛔ আপনার Flash Sale-এর অনুমতি নেই','warn');return;}
  openModal('🎊 Flash Sale Countdown Timer',`
    <div class="form-group"><label>অফারের নাম</label><input id="fs_name" value="${DB.settings.flashSale?.name||''}" placeholder="যেমন: রাতের বিশেষ অফার!"></div>
    <div class="two-col">
      <div class="form-group"><label>ছাড় (%)</label><input id="fs_disc" type="number" min="0" max="99" value="${DB.settings.flashSale?.disc||10}"></div>
      <div class="form-group"><label>সময় (মিনিট)</label><input id="fs_mins" type="number" min="1" max="1440" value="60"></div>
    </div>
    <div style="font-size:12px;color:var(--text2);background:var(--card2);padding:8px 10px;border-radius:7px">💡 Timer চালু থাকলে Shop page-এ countdown দেখাবে ও POS-এ discount auto-apply হবে</div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-danger btn-sm" onclick="stopFlashSale()">⏹️ বন্ধ করুন</button>
     <button class="btn btn-primary" onclick="startFlashSale()">🎊 শুরু করুন</button>`);
}
function startFlashSale(){
  const name=($('fs_name')||{value:'Flash Sale'}).value||'Flash Sale';
  const disc=parseFloat(($('fs_disc')||{value:10}).value)||10;
  const mins=parseInt(($('fs_mins')||{value:60}).value)||60;
  const endTime=Date.now()+mins*60000;
  DB.settings.flashSale={name,disc,endTime,active:true};
  save(KEYS.settings,DB.settings);
  closeModal();
  renderFlashSaleBar();
  toast(`🎊 "${name}" — ${disc}% ছাড় ${mins} মিনিটের জন্য শুরু হয়েছে!`);
  logActivity('🎊','Flash Sale শুরু',`${name} — ${disc}% ছাড় ${mins} মিনিট`);
  addNotif('🎊 Flash Sale!',`${name} — ${disc}% ছাড়! দ্রুত কিনুন`,'sale');
}
function stopFlashSale(){
  DB.settings.flashSale={active:false};
  save(KEYS.settings,DB.settings);
  const bar=$('flashSaleBar');if(bar) bar.style.display='none';
  closeModal();
  toast('Flash Sale বন্ধ করা হয়েছে','warn');
}
function renderFlashSaleBar(){
  const fs=DB.settings.flashSale;
  const bar=$('flashSaleBar');if(!bar)return;
  if(!fs?.active||!fs.endTime){bar.style.display='none';return;}
  const remaining=fs.endTime-Date.now();
  if(remaining<=0){stopFlashSale();return;}
  bar.style.display='block';
  const h=Math.floor(remaining/3600000);
  const m=Math.floor((remaining%3600000)/60000);
  const s=Math.floor((remaining%60000)/1000);
  bar.innerHTML=`<div style="background:linear-gradient(135deg,#ff4d6d,#c0223d);color:#fff;text-align:center;padding:10px 16px">
    <div style="font-size:14px;font-weight:700;margin-bottom:6px">🎊 ${fs.name} — ${fs.disc}% ছাড়!</div>
    <div class="flash-timer" style="justify-content:center;background:rgba(0,0,0,.2);border-color:rgba(255,255,255,.3)">
      <div class="flash-digit">${String(h).padStart(2,'0')}</div><span class="flash-sep">:</span>
      <div class="flash-digit">${String(m).padStart(2,'0')}</div><span class="flash-sep">:</span>
      <div class="flash-digit">${String(s).padStart(2,'0')}</div>
    </div>
    <div style="font-size:11px;opacity:.85;margin-top:4px">ঘন্টা : মিনিট : সেকেন্ড বাকি</div>
  </div>`;
}
// Start flash sale timer interval
setInterval(()=>{
  renderFlashSaleBar();
  // Auto-apply discount in POS if active
  if(DB.settings.flashSale?.active&&$('page-pos')?.classList.contains('active')){
    const remaining=DB.settings.flashSale.endTime-Date.now();
    if(remaining>0){
      const di=$('discInput');const dt=$('discType');
      if(di&&dt&&parseFloat(di.value)!==DB.settings.flashSale.disc){
        di.value=DB.settings.flashSale.disc;dt.value='pct';
        updatePosTotals&&updatePosTotals();
      }
    }
  }
},1000);

