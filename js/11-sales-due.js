// ══════════════════════════════════════
//  SALES
// ══════════════════════════════════════
let salePage=1;
function renderSales(){
  const q=($('salesSearch')||{value:''}).value.toLowerCase();
  const from=($('salesFrom')||{value:''}).value;
  const to=($('salesTo')||{value:''}).value;
  const type=($('salesType')||{value:''}).value;
  const pay=($('salesPayment')||{value:''}).value;
  const branch=($('salesBranch')||{value:''}).value;
  // Populate branch filter dropdown if branches exist
  const branchSel=$('salesBranch');
  if(branchSel&&(DB.settings.branches||[]).length){
    branchSel.style.display='inline-block';
    if(branchSel.options.length<=1){
      branchSel.innerHTML='<option value="">সব শাখা</option>'+DB.settings.branches.map(b=>`<option value="${b.id}">🏪 ${b.name}</option>`).join('');
    }
  }
  const list=DB.sales.filter(s=>
    (!q||s.id.toLowerCase().includes(q)||(s.custName||'').toLowerCase().includes(q)||(s.custPhone||'').includes(q))&&
    (!from||s.time.slice(0,10)>=from)&&
    (!to||s.time.slice(0,10)<=to)&&
    (!type||s.type===type)&&
    (!pay||s.payment===pay)&&
    (!branch||s.branchId===branch)
  );
  const totalRev=list.reduce((s,x)=>s+x.total,0);
  const onlineRev=list.filter(x=>x.type==='online').reduce((s,x)=>s+x.total,0);
  const offlineRev=list.filter(x=>x.type==='offline').reduce((s,x)=>s+x.total,0);
  // Growth vs previous equal-length period (only when a date range is explicitly set)
  let growthHtml='';
  if(from&&to){
    const d1=new Date(from),d2=new Date(to);
    const days=Math.max(1,Math.round((d2-d1)/86400000)+1);
    const prevTo=new Date(d1.getTime()-86400000);
    const prevFrom=new Date(prevTo.getTime()-(days-1)*86400000);
    const prevFromStr=prevFrom.toISOString().slice(0,10), prevToStr=prevTo.toISOString().slice(0,10);
    const prevRev=DB.sales.filter(s=>s.time.slice(0,10)>=prevFromStr&&s.time.slice(0,10)<=prevToStr).reduce((s,x)=>s+x.total,0);
    if(prevRev>0){
      const growth=((totalRev-prevRev)/prevRev*100);
      const up=growth>=0;
      growthHtml=`<span style="font-size:11px;color:${up?'var(--success)':'var(--danger)'}">${up?'▲':'▼'} ${Math.abs(growth).toFixed(1)}% আগের সমপরিমাণ সময়ের তুলনায়</span>`;
    }
  }
  $('salesStats').innerHTML=`
    <div class="stat-card s1"><div class="icon">💰</div><div class="value">${fmt(totalRev)}</div><div class="label">মোট রাজস্ব</div>${growthHtml?`<div style="margin-top:4px">${growthHtml}</div>`:''}</div>
    <div class="stat-card s2"><div class="icon">🌐</div><div class="value">${fmt(onlineRev)}</div><div class="label">অনলাইন বিক্রয়</div></div>
    <div class="stat-card s3"><div class="icon">🏪</div><div class="value">${fmt(offlineRev)}</div><div class="label">অফলাইন বিক্রয়</div></div>
    <div class="stat-card s4"><div class="icon">📊</div><div class="value">${list.length}</div><div class="label">মোট বিক্রয়</div></div>
  `;
  const pages=Math.max(1,Math.ceil(list.length/PERPAGE));
  if(salePage>pages)salePage=1;
  const slice=list.slice((salePage-1)*PERPAGE,salePage*PERPAGE);
  $('salesBody').innerHTML=slice.map(s=>`<tr>
    <td><code style="font-size:11px">${s.id}</code></td>
    <td>${s.custName||'—'}</td>
    <td class="hide-xs">${payBadge(s.payment)}${s.dueAmount>0?`<span class="badge badge-danger" style="margin-left:4px;font-size:10px">📒 বাকি ${fmt(s.dueAmount)}</span>`:''}${s.branchName?`<span class="badge badge-info" style="margin-left:4px;font-size:10px">🏪 ${s.branchName}</span>`:''}</td>
    <td><span class="badge badge-${s.type==='online'?'info':'gray'}">${s.type}</span></td>
    <td style="font-weight:600;color:var(--success)">${fmt(s.total)}</td>
    <td class="hide-xs">${new Date(s.time).toLocaleDateString('bn-BD')}</td>
    <td style="display:flex;gap:4px">
      <button class="btn btn-ghost btn-sm" onclick="printReceipt(DB.sales.find(x=>x.id==='${s.id}'))" title="রিসিপ্ট">🖨️</button>
      <button class="btn btn-ghost btn-sm" onclick="printA4Invoice(DB.sales.find(x=>x.id==='${s.id}'))" title="A4 ইনভয়েস">📄A4</button>
      <button class="btn btn-info btn-sm" onclick="downloadInvoicePDF(DB.sales.find(x=>x.id==='${s.id}'))" title="ডাউনলোড">📥</button>
      ${s.dueAmount>0?`<button class="btn btn-success btn-sm" onclick="openCollectDueModal('${s.id}')" title="বাকি আদায়">💰</button>`:''}
      ${canDo('canRefund')?(s.refunded?`<span class="badge badge-danger" style="font-size:10px">↩️ রিটার্ন</span>`:`<button class="btn btn-warn btn-sm" onclick="openRefundModal('${s.id}')">↩️</button>`):''}
      ${canDo('canDelete')?`<button class="btn btn-danger btn-sm" onclick="deleteSale('${s.id}')">🗑️</button>`:''}
    </td>
  </tr>`).join('');
  if(!slice.length) $('salesBody').innerHTML='<tr><td colspan="7" style="text-align:center;color:var(--text2)">কোনো বিক্রয় নেই</td></tr>';
  renderPagination('salesPagination',pages,salePage,p=>{salePage=p;renderSales();});
}

function deleteSale(id){
  if(!canDo('canDelete')){toast('⛔ আপনার বিক্রয় মুছার অনুমতি নেই','warn');return;}
  confirmWithPin('এই বিক্রয় রেকর্ডটি মুছে ফেলবেন? (Void)',()=>{
    DB.sales=DB.sales.filter(x=>x.id!==id);
    save(KEYS.sales,DB.sales);
    logActivity('🗑️','বিক্রয় রেকর্ড ভয়েড',`বিল: ${id}`);
    renderSales();toast('মুছে ফেলা হয়েছে','warn');realtimeUpdate();
  });
}

// ══════════════════════════════════════
//  বাকি / DUE PAYMENT MANAGEMENT
// ══════════════════════════════════════
function getDueSales(){
  return DB.sales.filter(s=>s.dueAmount>0);
}

function updateDueSidebarBadge(){
  const due=getDueSales();
  const badge=$('dueSidebarBadge');
  if(badge){
    if(due.length){badge.textContent=due.length;badge.style.display='inline-block';}
    else badge.style.display='none';
  }
}

function renderDuePage(){
  const q=($('dueSearch')||{value:''}).value.toLowerCase();
  const filter=($('dueFilterStatus')||{value:'pending'}).value;
  let list=DB.sales.filter(s=>typeof s.dueAmount==='number'&&s.dueAmount>=0&&s.paidAmount!==undefined&&s.dueHistory);
  if(filter==='pending') list=list.filter(s=>s.dueAmount>0);
  else if(filter==='cleared') list=list.filter(s=>s.dueAmount===0&&s.paidAmount<s.total);
  if(q) list=list.filter(s=>(s.custName||'').toLowerCase().includes(q)||(s.custPhone||'').includes(q));
  list.sort((a,b)=>new Date(b.time)-new Date(a.time));

  const totalDue=getDueSales().reduce((s,x)=>s+x.dueAmount,0);
  const totalCollected=DB.sales.filter(s=>s.dueHistory?.length).reduce((s,x)=>s+(x.total-x.dueAmount),0);
  const dueCustCount=new Set(getDueSales().map(s=>s.custPhone)).size;

  $('dueStats').innerHTML=`
    <div class="stat-card s4"><div class="icon">📒</div><div class="value" style="color:var(--danger)">${fmt(totalDue)}</div><div class="label">মোট বাকি</div><div class="sub dm-neu">${getDueSales().length}টি বিল</div></div>
    <div class="stat-card s2"><div class="icon">👥</div><div class="value">${dueCustCount}</div><div class="label">বাকিদার কাস্টমার</div></div>
    <div class="stat-card s1"><div class="icon">💰</div><div class="value" style="color:var(--success)">${fmt(totalCollected)}</div><div class="label">আদায়কৃত (সর্বমোট)</div></div>
  `;

  // Aging summary buckets (0-15 / 15-30 / 30+ days)
  const agingEl=$('dueAgingSummary');
  if(agingEl){
    const dueList=getDueSales();
    const buckets={fresh:0,mid:0,old:0};
    dueList.forEach(s=>{
      const ageDays=Math.floor((Date.now()-new Date(s.time).getTime())/86400000);
      if(ageDays>30) buckets.old+=s.dueAmount;
      else if(ageDays>15) buckets.mid+=s.dueAmount;
      else buckets.fresh+=s.dueAmount;
    });
    agingEl.innerHTML=dueList.length?`
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px">
        <div style="background:var(--card2);border:1px solid var(--border);border-left:3px solid var(--success);border-radius:8px;padding:10px 12px">
          <div style="font-size:11px;color:var(--text2)">০–১৫ দিন</div>
          <div style="font-size:16px;font-weight:800;color:var(--success)">${fmt(buckets.fresh)}</div>
        </div>
        <div style="background:var(--card2);border:1px solid var(--border);border-left:3px solid var(--warning);border-radius:8px;padding:10px 12px">
          <div style="font-size:11px;color:var(--text2)">১৫–৩০ দিন</div>
          <div style="font-size:16px;font-weight:800;color:var(--warning)">${fmt(buckets.mid)}</div>
        </div>
        <div style="background:var(--card2);border:1px solid var(--border);border-left:3px solid var(--danger);border-radius:8px;padding:10px 12px">
          <div style="font-size:11px;color:var(--text2)">৩০+ দিন (ঝুঁকিপূর্ণ)</div>
          <div style="font-size:16px;font-weight:800;color:var(--danger)">${fmt(buckets.old)}</div>
        </div>
      </div>`:'';
  }

  $('dueTableBody').innerHTML=list.length?list.map(s=>{
    const ageDays=Math.floor((Date.now()-new Date(s.time).getTime())/86400000);
    const ageColor=ageDays>30?'var(--danger)':ageDays>14?'var(--warning)':'var(--text2)';
    return `
    <tr>
      <td><code style="font-size:11px;color:var(--text2)">${s.id.slice(-8)}</code></td>
      <td style="font-weight:600">${s.custName}</td>
      <td class="hide-xs">${s.custPhone||'—'}</td>
      <td>${fmt(s.total)}</td>
      <td class="hide-xs" style="color:var(--success)">${fmt(s.paidAmount)}</td>
      <td style="color:${s.dueAmount>0?'var(--danger)':'var(--text2)'};font-weight:700">${fmt(s.dueAmount)}</td>
      <td>${s.dueAmount>0?`<span style="color:${ageColor};font-size:11px;font-weight:600">${ageDays} দিন</span>`:'—'}</td>
      <td style="display:flex;gap:4px;flex-wrap:wrap">
        ${s.dueAmount>0?`<button class="btn btn-success btn-sm" onclick="openCollectDueModal('${s.id}')">💰 আদায়</button>`:'<span class="badge badge-success" style="font-size:10px">✅ পরিশোধিত</span>'}
        ${s.dueAmount>0&&s.custPhone?`<button class="btn btn-whatsapp btn-sm" onclick="sendWhatsAppToCustomer('${s.custPhone}','${s.custName}','due')" title="বাকি পরিশোধের রিমাইন্ডার পাঠান">📱</button>`:''}
        <button class="btn btn-ghost btn-sm" onclick="viewDueHistory('${s.id}')" title="ইতিহাস">📋</button>
        ${s.custPhone?`<button class="btn btn-ghost btn-sm" onclick="showCustomerDueStatement('${s.custPhone}','${s.custName.replace(/'/g,"\\'")}')" title="কাস্টমার স্টেটমেন্ট">📄</button>`:''}
        ${s.dueAmount>0&&canDo('canDelete')?`<button class="btn btn-danger btn-sm" onclick="openWriteOffModal('${s.id}')" title="বাকি রাইট-অফ করুন (আদায়যোগ্য নয় বলে চিহ্নিত)">❌</button>`:''}
      </td>
    </tr>`;
  }).join('')
  :'<tr><td colspan="8" style="text-align:center;color:var(--text2);padding:24px">কোনো বাকি বিক্রয় নেই ✅</td></tr>';

  updateDueSidebarBadge();
}
// ══════════════════════════════════════
//  📄 CUSTOMER DUE STATEMENT (combined, printable/shareable)
// ══════════════════════════════════════
function _buildDueStatementHTML(custPhone,custName){
  const s=DB.settings;
  const brand=s.brandColor||'#e94560';
  const bills=getDueSales().filter(x=>x.custPhone===custPhone);
  const totalDue=bills.reduce((sum,b)=>sum+b.dueAmount,0);
  const rows=bills.map(b=>{
    const ageDays=Math.floor((Date.now()-new Date(b.time).getTime())/86400000);
    return`<tr>
      <td style="padding:8px;border-bottom:1px solid #eee;font-size:12px">${b.id}</td>
      <td style="padding:8px;border-bottom:1px solid #eee;font-size:12px">${new Date(b.time).toLocaleDateString('bn-BD')}</td>
      <td style="padding:8px;border-bottom:1px solid #eee;font-size:12px;text-align:right">${fmt(b.total)}</td>
      <td style="padding:8px;border-bottom:1px solid #eee;font-size:12px;text-align:right;color:#00875a">${fmt(b.paidAmount)}</td>
      <td style="padding:8px;border-bottom:1px solid #eee;font-size:12px;text-align:right;font-weight:700;color:${brand}">${fmt(b.dueAmount)}</td>
      <td style="padding:8px;border-bottom:1px solid #eee;font-size:11px;text-align:center;color:${ageDays>30?'#c0223d':'#888'}">${ageDays} দিন</td>
    </tr>`;
  }).join('');
  return`<!DOCTYPE html><html lang="bn"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>বাকির স্টেটমেন্ট — ${custName}</title>
  <style>
  *{margin:0;padding:0;box-sizing:border-box}
  @page{size:A4;margin:14mm}
  body{font-family:Arial,sans-serif;font-size:13px;color:#1a2639;padding:30px;background:#fff}
  @media(max-width:600px){body{padding:16px}}
  .top{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid ${brand};padding-bottom:14px;margin-bottom:20px;flex-wrap:wrap;gap:10px}
  .shop-name{font-size:22px;font-weight:900;color:${brand}}
  .stmt-label{font-size:18px;font-weight:900;text-align:right}
  table{width:100%;border-collapse:collapse;margin-bottom:16px}
  thead th{background:#1a2639;color:#fff;padding:9px 8px;font-size:11px;text-align:left}
  .cust-box{background:#f8fafc;border:1px solid #e2eaf4;border-radius:8px;padding:12px 14px;margin-bottom:18px}
  .total-box{text-align:right;font-size:20px;font-weight:900;color:${brand};padding:14px;background:#fff5f5;border-radius:9px;border:1px solid ${brand}33}
  </style></head><body>
  <div class="top">
    <div><div class="shop-name">${s.name||'SuperShop'}</div><div style="font-size:11px;color:#666;margin-top:4px">${s.addr||''}<br>📞 ${s.phone||''}</div></div>
    <div><div class="stmt-label">বাকির স্টেটমেন্ট</div><div style="font-size:11px;color:#888;text-align:right;margin-top:4px">তারিখ: ${new Date().toLocaleDateString('bn-BD')}</div></div>
  </div>
  <div class="cust-box"><b>কাস্টমার:</b> ${custName} ${custPhone?`| 📞 ${custPhone}`:''}</div>
  <table>
    <thead><tr><th>বিল আইডি</th><th>তারিখ</th><th style="text-align:right">মোট বিল</th><th style="text-align:right">জমা</th><th style="text-align:right">বাকি</th><th style="text-align:center">বয়স</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <div class="total-box">সর্বমোট বাকি: ${fmt(totalDue)}</div>
  <div style="text-align:center;margin-top:24px;font-size:11px;color:#aaa">${s.name||'SuperShop'} থেকে অনুরোধ — অনুগ্রহ করে যত দ্রুত সম্ভব বাকি পরিশোধ করুন। ধন্যবাদ।</div>
  </body></html>`;
}
function showCustomerDueStatement(custPhone,custName){
  const bills=getDueSales().filter(x=>x.custPhone===custPhone);
  if(!bills.length){toast('এই কাস্টমারের কোনো বাকি বিল নেই','warn');return;}
  const totalDue=bills.reduce((sum,b)=>sum+b.dueAmount,0);
  openModal(`📄 বাকির স্টেটমেন্ট — ${custName}`,`
    <div style="text-align:center;padding:10px 0 16px">
      <div style="font-size:12px;color:var(--text2)">মোট ${bills.length}টি বিল</div>
      <div style="font-size:26px;font-weight:900;color:var(--danger)">${fmt(totalDue)}</div>
    </div>
    <div style="font-size:12px;color:var(--text2);text-align:center">নিচের বাটন দিয়ে PDF ডাউনলোড অথবা সরাসরি WhatsApp-এ শেয়ার করতে পারবেন।</div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>
     <button class="btn btn-info" onclick="exportHtmlToPDF(_buildDueStatementHTML('${custPhone}','${custName.replace(/'/g,"\\'")}'),'Due-Statement-${custName.replace(/[^A-Za-z0-9]/g,'')}.pdf',{landscape:false})">📥 PDF</button>
     ${navigator.share?`<button class="btn btn-whatsapp" onclick="exportHtmlToPDF(_buildDueStatementHTML('${custPhone}','${custName.replace(/'/g,"\\'")}'),'Due-Statement.pdf',{landscape:false,share:true})">📤 শেয়ার</button>`:''}`);
}

// ══════════════════════════════════════
//  ❌ WRITE-OFF (bad debt) — mark uncollectible due as closed
// ══════════════════════════════════════
function openWriteOffModal(saleId){
  const s=DB.sales.find(x=>x.id===saleId);if(!s)return;
  openModal(`❌ বাকি রাইট-অফ — ${s.custName}`,`
    <div style="font-size:12px;color:var(--text2);background:rgba(255,77,109,.08);border:1px solid rgba(255,77,109,.25);border-radius:8px;padding:10px 12px;margin-bottom:14px">
      ⚠️ এটা এই বিলের বাকি ${fmt(s.dueAmount)} টাকাকে "আদায়যোগ্য নয়" (Bad Debt) হিসেবে চিহ্নিত করবে। এই বাকি আর অ্যাকশন সেন্টার/রিমাইন্ডারে দেখাবে না, তবে হিসাবের জন্য রেকর্ড থেকে যাবে। এটা সাধারণত শুধু তখনই করা উচিত যখন টাকা আদায়ের সম্ভাবনা নেই।
    </div>
    <div class="form-group"><label>কারণ (ঐচ্ছিক)</label><input id="wo_reason" placeholder="যেমন: কাস্টমার যোগাযোগ করা যাচ্ছে না"></div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-danger" onclick="confirmWriteOff('${saleId}')">❌ রাইট-অফ নিশ্চিত করুন</button>`);
}
function confirmWriteOff(saleId){
  const s=DB.sales.find(x=>x.id===saleId);if(!s)return;
  const reason=($('wo_reason')||{value:''}).value.trim();
  const amount=s.dueAmount;
  if(!DB.settings.writeOffs) DB.settings.writeOffs=[];
  DB.settings.writeOffs.push({id:`wo${uid()}`,saleId,custName:s.custName,custPhone:s.custPhone||'',amount,reason,date:new Date().toISOString(),by:currentStaff?currentStaff.name:(DB.adminUser||'Owner')});
  save(KEYS.settings,DB.settings);
  s.writtenOff=true;
  s.dueAmount=0;
  if(!s.dueHistory) s.dueHistory=[];
  s.dueHistory.push({amount:0,time:new Date().toISOString(),note:`❌ রাইট-অফ (Bad Debt): ${reason||'কারণ উল্লেখ করা হয়নি'} — ${fmt(amount)}`,by:currentStaff?currentStaff.name:(DB.adminUser||'Owner')});
  save(KEYS.sales,DB.sales);
  closeModal();renderDuePage();
  toast(`❌ ${fmt(amount)} রাইট-অফ করা হয়েছে`,'warn');
  logActivity('❌','বাকি রাইট-অফ',`${s.custName} — ${fmt(amount)}${reason?' — '+reason:''}`);
  realtimeUpdate();
}
// ══════════════════════════════════════
//  📱 DUE REMINDER QUEUE — go through all overdue customers one by one
// ══════════════════════════════════════
function openDueReminderQueue(){
  const dueList=getDueSales().filter(s=>s.custPhone);
  if(!dueList.length){toast('বাকি আছে এমন কোনো কাস্টমারের ফোন নম্বর নেই','warn');return;}
  // Group by phone so one customer with multiple due bills gets one combined entry
  const byPhone={};
  dueList.forEach(s=>{
    if(!byPhone[s.custPhone]) byPhone[s.custPhone]={name:s.custName,phone:s.custPhone,total:0,count:0,sales:[]};
    byPhone[s.custPhone].total+=s.dueAmount;
    byPhone[s.custPhone].count++;
    byPhone[s.custPhone].sales.push(s.id);
  });
  const rows=Object.values(byPhone).sort((a,b)=>b.total-a.total);
  openModal(`📱 রিমাইন্ডার কিউ (${rows.length}জন বাকিদার)`,`
    <p style="font-size:11px;color:var(--text2);margin-bottom:10px">একজন একজন করে WhatsApp রিমাইন্ডার পাঠান — প্রতিটায় ক্লিক করলে WhatsApp খুলবে, পাঠানোর পর তালিকা থেকে সরে যাবে।</p>
    <div id="dueQueueList">
      ${rows.map(r=>`
        <div id="dq_${r.phone.replace(/\D/g,'')}" style="display:flex;align-items:center;gap:10px;background:var(--card2);border:1px solid var(--border);border-radius:9px;padding:10px 12px;margin-bottom:7px">
          <div style="flex:1">
            <div style="font-size:13px;font-weight:600;color:var(--text)">${r.name}</div>
            <div style="font-size:11px;color:var(--text2)">${r.count}টি বিল — মোট বাকি: <b style="color:var(--danger)">${fmt(r.total)}</b></div>
          </div>
          <button class="btn btn-whatsapp btn-sm" onclick="sendWhatsAppToCustomer('${r.phone}','${r.name.replace(/'/g,"\\'")}','due');document.getElementById('dq_${r.phone.replace(/\D/g,'')}').style.opacity='0.35';document.getElementById('dq_${r.phone.replace(/\D/g,'')}').querySelector('button').disabled=true">📱 পাঠান</button>
        </div>`).join('')}
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>`);
}
function exportDueCSV(){
  const q=($('dueSearch')||{value:''}).value.toLowerCase();
  const filter=($('dueFilterStatus')||{value:'pending'}).value;
  let list=DB.sales.filter(s=>typeof s.dueAmount==='number'&&s.dueAmount>=0&&s.paidAmount!==undefined&&s.dueHistory);
  if(filter==='pending') list=list.filter(s=>s.dueAmount>0);
  else if(filter==='cleared') list=list.filter(s=>s.dueAmount===0&&s.paidAmount<s.total);
  if(q) list=list.filter(s=>(s.custName||'').toLowerCase().includes(q)||(s.custPhone||'').includes(q));
  if(!list.length){toast('কোনো ডেটা নেই','warn');return;}
  const rows=[['বিল ID','কাস্টমার','ফোন','মোট বিল','জমা','বাকি','বয়স (দিন)']];
  list.forEach(s=>{
    const ageDays=Math.floor((Date.now()-new Date(s.time).getTime())/86400000);
    rows.push([s.id,s.custName,s.custPhone||'',s.total.toFixed(2),s.paidAmount.toFixed(2),s.dueAmount.toFixed(2),s.dueAmount>0?ageDays:'']);
  });
  const csv=rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob=new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;a.download=`Due-${today()}.csv`;
  document.body.appendChild(a);a.click();
  setTimeout(()=>{document.body.removeChild(a);URL.revokeObjectURL(url);},1000);
  toast('📥 CSV ডাউনলোড হচ্ছে...','success');
}

function openCollectDueModal(saleId){
  const s=DB.sales.find(x=>x.id===saleId);if(!s)return;
  openModal(`💰 বাকি আদায় — ${s.custName}`,`
    <div style="background:var(--card2);border-radius:9px;padding:10px 12px;margin-bottom:12px;display:flex;justify-content:space-between;font-size:13px">
      <span>মোট বিল: <b>${fmt(s.total)}</b></span>
      <span>বাকি: <b style="color:var(--danger)">${fmt(s.dueAmount)}</b></span>
    </div>
    <div class="form-group"><label>আদায়ের পরিমাণ (৳) *</label>
      <input id="dc_amount" type="number" min="0" max="${s.dueAmount}" value="${s.dueAmount.toFixed(2)}" style="font-size:18px;font-weight:700;text-align:center">
    </div>
    <div class="form-group"><label>নোট (ঐচ্ছিক)</label><input id="dc_note" placeholder="যেমন: নগদ আদায়"></div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-success" onclick="collectDuePayment('${saleId}')">✅ আদায় নিশ্চিত করুন</button>`);
  setTimeout(()=>{const ai=$('dc_amount');if(ai){ai.focus();ai.select();}},200);
}

function collectDuePayment(saleId){
  const s=DB.sales.find(x=>x.id===saleId);if(!s)return;
  const amount=parseFloat(($('dc_amount')||{value:0}).value);
  const note=($('dc_note')||{value:''}).value.trim();
  if(isNaN(amount)||amount<=0||amount>s.dueAmount){toast('সঠিক পরিমাণ দিন (সর্বোচ্চ '+fmt(s.dueAmount)+')','warn');return;}
  s.paidAmount=(s.paidAmount||0)+amount;
  s.dueAmount=Math.max(0,s.dueAmount-amount);
  if(!s.dueHistory) s.dueHistory=[];
  s.dueHistory.push({amount,time:new Date().toISOString(),note:note||'আদায়',by:currentStaff?currentStaff.name:(DB.adminUser||'Owner')});
  save(KEYS.sales,DB.sales);
  closeModal();renderDuePage();
  addNotif('💰 বাকি আদায়',`${s.custName} থেকে ${fmt(amount)} আদায় হয়েছে${s.dueAmount>0?` (বাকি আছে ${fmt(s.dueAmount)})`:' — সম্পূর্ণ পরিশোধিত ✅'}`,'sale');
  logActivity('💰','বাকি আদায়',`${s.custName} — ${fmt(amount)}`);
  toast(s.dueAmount>0?`✅ ${fmt(amount)} আদায় হয়েছে — আরও বাকি ${fmt(s.dueAmount)}`:'✅ সম্পূর্ণ পরিশোধিত হয়েছে!');
  realtimeUpdate();
}

function viewDueHistory(saleId){
  const s=DB.sales.find(x=>x.id===saleId);if(!s)return;
  const hist=s.dueHistory||[];
  openModal(`📋 পেমেন্ট ইতিহাস — ${s.custName}`,`
    <div style="background:var(--card2);border-radius:9px;padding:10px 12px;margin-bottom:12px;font-size:12px;display:flex;justify-content:space-between">
      <span>বিল: ${s.id}</span><span>মোট: ${fmt(s.total)}</span>
    </div>
    ${hist.length?hist.map(h=>`
      <div style="display:flex;justify-content:space-between;align-items:center;background:var(--card2);border:1px solid var(--border);border-radius:8px;padding:9px 12px;margin-bottom:6px">
        <div>
          <div style="font-size:13px;font-weight:600;color:var(--success)">${fmt(h.amount)}</div>
          <div style="font-size:11px;color:var(--text2)">${h.note||''} ${h.by?'— '+h.by:''}</div>
        </div>
        <div style="font-size:11px;color:var(--text2)">${new Date(h.time).toLocaleString('bn-BD')}</div>
      </div>`).join('')
    :'<div style="text-align:center;color:var(--text2);padding:16px">কোনো জমার রেকর্ড নেই</div>'}
    <div style="margin-top:10px;padding-top:10px;border-top:1px solid var(--border);display:flex;justify-content:space-between;font-weight:700">
      <span>বর্তমান বাকি</span><span style="color:${s.dueAmount>0?'var(--danger)':'var(--success)'}">${fmt(s.dueAmount)}</span>
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>
     ${s.dueAmount>0?`<button class="btn btn-success" onclick="closeModal();openCollectDueModal('${saleId}')">💰 আদায় করুন</button>`:''}`);
}

function exportSalesPDF(){
  const list=_getFilteredSalesList();
  if(!list.length){toast('কোনো ডেটা নেই','warn');return;}
  const html=buildSalesReportHTML(list);
  exportHtmlToPDF(html,`Sales-Report-${today()}.pdf`,{landscape:true});
  logActivity('📕','সেলস রিপোর্ট এক্সপোর্ট','PDF রিপোর্ট জেনারেট করা হয়েছে');
}
function buildSalesReportHTML(list){
  const s=DB.settings;
  const cur=s.currency||'৳';
  const totalRev=list.reduce((sum,x)=>sum+(x.total||0),0);
  const totalDue=list.reduce((sum,x)=>sum+(x.dueAmount||0),0);
  const avgSale=totalRev/list.length;
  const byPayment={};
  list.forEach(x=>{const p=x.payment||'অজানা';byPayment[p]=(byPayment[p]||0)+(x.total||0);});
  const paymentRows=Object.entries(byPayment).sort((a,b)=>b[1]-a[1])
    .map(([p,amt])=>`<div class="pm-row"><span>${p}</span><span>${cur}${amt.toLocaleString('en-IN',{minimumFractionDigits:2})}</span></div>`).join('');
  const dates=list.map(x=>x.time.slice(0,10)).sort();
  const rangeText=dates[0]===dates[dates.length-1]?dates[0]:`${dates[0]} — ${dates[dates.length-1]}`;
  const rows=list.map(x=>`
    <tr>
      <td style="font-weight:700">${x.id}</td>
      <td>${x.custName||'সাধারণ কাস্টমার'}</td>
      <td>${x.payment||'-'}</td>
      <td>${x.type==='online'?'🌐 Online':'🏪 Offline'}</td>
      <td style="text-align:right;font-weight:700">${cur}${(x.total||0).toLocaleString('en-IN',{minimumFractionDigits:2})}</td>
      <td style="text-align:right;color:${x.dueAmount>0?'#e94560':'#888'}">${x.dueAmount>0?cur+x.dueAmount.toLocaleString('en-IN',{minimumFractionDigits:2}):'—'}</td>
      <td>${new Date(x.time).toLocaleDateString('bn-BD')}</td>
    </tr>`).join('');
  return `<!DOCTYPE html>
<html lang="bn"><head><meta charset="UTF-8"><title>বিক্রয় রিপোর্ট — ${today()}</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
@page{size:A4 landscape;margin:12mm}
body{font-family:Arial,sans-serif;font-size:12px;color:#1a2639;padding:28px;background:#fff}
.top{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:20px;padding-bottom:16px;border-bottom:2px solid #e94560}
.shop-name{font-size:24px;font-weight:900;color:#e94560}
.shop-info{font-size:11px;color:#666;margin-top:4px;line-height:1.7}
.rep-label{font-size:24px;font-weight:900;color:#1a2639;text-align:right}
.rep-sub{font-size:11px;color:#888;text-align:right;margin-top:4px;line-height:1.7}
.stat-row{display:flex;gap:12px;margin-bottom:18px}
.stat-box{flex:1;background:#f8fafc;border-radius:8px;padding:12px 14px;border:1px solid #e2eaf4}
.stat-lbl{font-size:9px;color:#888;font-weight:700;text-transform:uppercase;letter-spacing:.6px;margin-bottom:4px}
.stat-val{font-size:17px;color:#1a2639;font-weight:900}
.stat-val.accent{color:#e94560}
.stat-val.green{color:#00b48c}
.pm-box{background:#f8fafc;border-radius:8px;padding:12px 14px;border:1px solid #e2eaf4;margin-bottom:18px}
.pm-title{font-size:9px;color:#888;font-weight:700;text-transform:uppercase;letter-spacing:.6px;margin-bottom:8px}
.pm-row{display:flex;justify-content:space-between;padding:4px 0;font-size:12px;border-bottom:1px dashed #e2eaf4}
.pm-row:last-child{border:none}
table{width:100%;border-collapse:collapse}
thead tr{background:#1a2639}
thead th{padding:9px 8px;text-align:left;font-size:10px;font-weight:700;color:#fff;letter-spacing:.3px}
thead th:not(:first-child){text-align:right}
thead th:nth-child(2),thead th:nth-child(3),thead th:nth-child(4){text-align:left}
tbody td{padding:7px 8px;border-bottom:1px solid #eee;font-size:11px}
tbody tr:nth-child(even){background:#f8fafc}
.footer-note{text-align:center;margin-top:18px;padding-top:12px;border-top:1px dashed #ccc;font-size:10px;color:#aaa}
@media print{.no-print{display:none}}
</style></head><body>
<div class="top">
  <div style="display:flex;gap:12px;align-items:flex-start">
    ${s.logo?`<img src="${s.logo}" style="width:44px;height:44px;border-radius:8px;object-fit:cover;flex-shrink:0">`:''}
    <div><div class="shop-name">${s.logo?'':'🛒 '}${s.name||'SuperShop'}</div>
    <div class="shop-info">${s.addr||''}<br>📞 ${s.phone||''}</div></div>
  </div>
  <div><div class="rep-label">বিক্রয় রিপোর্ট</div>
    <div class="rep-sub">তারিখ: ${rangeText}<br>তৈরি হয়েছে: ${new Date().toLocaleString('bn-BD')}</div></div>
</div>
<div class="stat-row">
  <div class="stat-box"><div class="stat-lbl">মোট বিক্রয়</div><div class="stat-val">${list.length}টি</div></div>
  <div class="stat-box"><div class="stat-lbl">মোট রাজস্ব</div><div class="stat-val accent">${cur}${totalRev.toLocaleString('en-IN',{minimumFractionDigits:2})}</div></div>
  <div class="stat-box"><div class="stat-lbl">গড় বিক্রয়</div><div class="stat-val">${cur}${avgSale.toLocaleString('en-IN',{minimumFractionDigits:2})}</div></div>
  <div class="stat-box"><div class="stat-lbl">মোট বাকি</div><div class="stat-val ${totalDue>0?'accent':'green'}">${cur}${totalDue.toLocaleString('en-IN',{minimumFractionDigits:2})}</div></div>
</div>
<div class="pm-box">
  <div class="pm-title">পেমেন্ট পদ্ধতি অনুযায়ী বিভাজন</div>
  ${paymentRows}
</div>
<table>
  <thead><tr><th>বিল ID</th><th>কাস্টমার</th><th>পেমেন্ট</th><th>ধরন</th><th>মোট</th><th>বাকি</th><th>তারিখ</th></tr></thead>
  <tbody>${rows}</tbody>
</table>
<div class="footer-note">${s.name||'SuperShop'} — স্বয়ংক্রিয়ভাবে তৈরি রিপোর্ট | ${s.addr||''}</div>
<script>window.addEventListener("load",()=>{window.print();});<\/script>
</body></html>`;
}

function _getFilteredSalesList(){
  const q=($('salesSearch')||{value:''}).value.toLowerCase();
  const from=($('salesFrom')||{value:''}).value;
  const to=($('salesTo')||{value:''}).value;
  const type=($('salesType')||{value:''}).value;
  const pay=($('salesPayment')||{value:''}).value;
  const branch=($('salesBranch')||{value:''}).value;
  return DB.sales.filter(s=>
    (!q||s.id.toLowerCase().includes(q)||(s.custName||'').toLowerCase().includes(q)||(s.custPhone||'').includes(q))&&
    (!from||s.time.slice(0,10)>=from)&&
    (!to||s.time.slice(0,10)<=to)&&
    (!type||s.type===type)&&
    (!pay||s.payment===pay)&&
    (!branch||s.branchId===branch)
  );
}
function exportCSV(){
  const list=_getFilteredSalesList();
  if(!list.length){toast('কোনো ডেটা নেই','warn');return;}
  const rows=[['ID','কাস্টমার','পেমেন্ট','ধরন','মোট','তারিখ']];
  list.forEach(s=>rows.push([s.id,s.custName||'সাধারণ',s.payment||'',s.type,s.total.toFixed(2),s.time.slice(0,10)]));
  _downloadCSV(rows,`sales_${today()}.csv`);
  toast('CSV ডাউনলোড হচ্ছে 📥');
}
function exportSalesExcel(){
  if(typeof XLSX==='undefined'){toast('Excel লাইব্রেরি লোড হয়নি, ইন্টারনেট চেক করুন','danger');return;}
  const list=_getFilteredSalesList();
  if(!list.length){toast('কোনো ডেটা নেই','warn');return;}
  const rows=list.map(s=>({
    'বিল ID':s.id,
    'কাস্টমার':s.custName||'সাধারণ',
    'ফোন':s.custPhone||'',
    'পেমেন্ট':s.payment||'',
    'ধরন':s.type,
    'মোট':s.total,
    'বাকি':s.dueAmount||0,
    'তারিখ':s.time.slice(0,10),
    'সময়':new Date(s.time).toLocaleTimeString('bn-BD')
  }));
  const ws=XLSX.utils.json_to_sheet(rows);
  ws['!cols']=[{wch:16},{wch:18},{wch:14},{wch:14},{wch:10},{wch:12},{wch:10},{wch:12},{wch:10}];
  const wb=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb,ws,'বিক্রয় রিপোর্ট');
  XLSX.writeFile(wb,`Sales-Report-${today()}.xlsx`);
  toast('📊 Excel ডাউনলোড হচ্ছে...','success');
  logActivity('📊','সেলস রিপোর্ট এক্সপোর্ট','Excel ফরম্যাটে ডাউনলোড করা হয়েছে');
}
