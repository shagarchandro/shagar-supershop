// ══════════════════════════════════════
//  ORDERS
// ══════════════════════════════════════
let ordPage=1;
let _ordSelected=new Set();
function _ordQuickFilter(kind){
  const from=$('ordFrom'),to=$('ordTo'),st=$('ordStatus'),q=$('ordSearch');
  if(kind==='clear'){from.value='';to.value='';st.value='';q.value='';}
  else if(kind==='today'){const t=today();from.value=t;to.value=t;st.value='';}
  else if(kind==='week'){const d=new Date();const day=d.getDay();const monday=new Date(d);monday.setDate(d.getDate()-((day+6)%7));from.value=localDate(monday);to.value=today();st.value='';}
  else if(kind==='pending'){from.value='';to.value='';st.value='Pending';}
  renderOrders();
}
function renderOrders(){
  const q=($('ordSearch')||{value:''}).value.toLowerCase();
  const st=($('ordStatus')||{value:''}).value;
  const from=($('ordFrom')||{value:''}).value;
  const to=($('ordTo')||{value:''}).value;
  const list=DB.orders.filter(o=>
    (!q||o.id.toLowerCase().includes(q)||o.custName.toLowerCase().includes(q)||(o.custPhone||'').includes(q))&&
    (!st||o.status===st)&&
    (!from||localDate(o.time)>=from)&&
    (!to||localDate(o.time)<=to)
  );
  // Live stats
  const pending=DB.orders.filter(o=>o.status==='Pending').length;
  const confirmed=DB.orders.filter(o=>o.status==='Confirmed').length;
  const delivered=DB.orders.filter(o=>o.status==='Delivered').length;
  const cancelled=DB.orders.filter(o=>o.status==='Cancelled').length;
  const oldPending=DB.orders.filter(o=>o.status==='Pending'&&(Date.now()-new Date(o.time).getTime())>24*3600000).length;
  const ob=$('ordStatsBar');
  if(ob) ob.innerHTML=`
    <span style="color:var(--warning)">⏳ Pending: <b>${pending}</b></span>
    <span style="color:var(--info)">✅ Confirmed: <b>${confirmed}</b></span>
    <span style="color:var(--success)">📦 Delivered: <b>${delivered}</b></span>
    <span style="color:var(--danger)">❌ Cancelled: <b>${cancelled}</b></span>
    <span style="color:var(--text2)">📋 Total: <b>${DB.orders.length}</b></span>
    ${oldPending?`<span style="color:var(--warning);font-weight:700">⚠️ ২৪ ঘণ্টার বেশি পুরনো Pending: <b>${oldPending}</b></span>`:''}`;
  const pages=Math.max(1,Math.ceil(list.length/PERPAGE));
  if(ordPage>pages)ordPage=1;
  const slice=list.slice((ordPage-1)*PERPAGE,ordPage*PERPAGE);
  $('ordersBody').innerHTML=slice.map(o=>{
    const isOldPending=o.status==='Pending'&&(Date.now()-new Date(o.time).getTime())>24*3600000;
    return `<tr style="${isOldPending?'background:rgba(255,209,102,.06)':''}">
    <td><input type="checkbox" class="ord-chk" value="${o.id}" ${_ordSelected.has(o.id)?'checked':''} onchange="toggleOrderSelect('${o.id}',this)"></td>
    <td><code style="font-size:11px">${o.id}</code>${isOldPending?' <span class="badge badge-warn" style="font-size:9px" title="২৪ ঘণ্টার বেশি সময় ধরে Pending">⚠️ পুরনো</span>':''}</td>
    <td>${o.custName}</td><td class="hide-xs">${o.custPhone||'—'}</td><td>${fmt(o.total)}</td>
    <td><select onchange="updateOrderStatus('${o.id}',this.value)" style="background:var(--card2);border:1px solid var(--border);color:var(--text);padding:4px 8px;border-radius:6px;font-family:inherit;font-size:12px">
      ${['Pending','Confirmed','Delivered','Cancelled'].map(s=>`<option ${o.status===s?'selected':''}>${s}</option>`).join('')}
    </select></td>
    <td class="hide-xs">${new Date(o.time).toLocaleDateString('bn-BD')}</td>
    <td style="display:flex;gap:4px;flex-wrap:wrap">
      <button class="btn btn-info btn-sm" onclick="viewOrder('${o.id}')">👁️</button>
      <button class="btn btn-ghost btn-sm" title="ডেলিভারি ট্র্যাকিং" onclick="openCourierModal('${o.id}')">${o.courierStatus?COURIER_ICONS[o.courierStatus]:'🚚'}</button>
      <button class="btn btn-ghost btn-sm" title="স্টাফ নোট${o.staffNotes?.length?' ('+o.staffNotes.length+'টি)':''}" onclick="openOrderNoteModal('${o.id}')" style="${o.staffNotes?.length?'color:var(--accent3)':''}">💬${o.staffNotes?.length?`<span style="font-size:9px;background:var(--accent3);color:#000;border-radius:99px;padding:0 4px;margin-left:2px">${o.staffNotes.length}</span>`:''}</button>
      <button class="btn btn-ghost btn-sm" title="প্রিন্ট" onclick="printOrderById('${o.id}')">🖨️</button>
      <button class="btn btn-ghost btn-sm" title="A4 ইনভয়েস" onclick="a4OrderById('${o.id}')">📄A4</button>
      <button class="btn btn-warn btn-sm" title="PDF ডাউনলোড" onclick="pdfOrderById('${o.id}')">📥</button>
      <button class="btn btn-whatsapp btn-sm" title="PDF শেয়ার করুন" onclick="shareOrderById('${o.id}')">📤</button>
      ${canDo('canDelete')?`<button class="btn btn-danger btn-sm" onclick="deleteOrder('${o.id}')">🗑️</button>`:''}
    </td>
  </tr>`;
  }).join('');
  if(!slice.length) $('ordersBody').innerHTML='<tr><td colspan="8" style="text-align:center;color:var(--text2)">কোনো অর্ডার নেই</td></tr>';
  renderPagination('ordersPagination',pages,ordPage,p=>{ordPage=p;renderOrders();});
  updateOrderBulkBar();
}
function toggleOrderSelect(id,el){
  if(el.checked) _ordSelected.add(id); else _ordSelected.delete(id);
  updateOrderBulkBar();
}
function toggleAllOrderSelect(el){
  document.querySelectorAll('.ord-chk').forEach(c=>{
    c.checked=el.checked;
    if(el.checked) _ordSelected.add(c.value); else _ordSelected.delete(c.value);
  });
  updateOrderBulkBar();
}
function clearOrderSelection(){
  _ordSelected.clear();
  document.querySelectorAll('.ord-chk').forEach(c=>c.checked=false);
  const sa=$('ordSelectAll');if(sa)sa.checked=false;
  updateOrderBulkBar();
}
function updateOrderBulkBar(){
  const bar=$('ordBulkBar');if(!bar)return;
  bar.style.display=_ordSelected.size?'flex':'none';
  const cnt=$('ordBulkCount');if(cnt)cnt.textContent=`${_ordSelected.size}টি অর্ডার সিলেক্ট করা`;
}
function applyBulkOrderStatus(){
  if(!_ordSelected.size){toast('কোনো অর্ডার সিলেক্ট করা নেই','warn');return;}
  const status=($('ordBulkStatus')||{value:'Confirmed'}).value;
  confirm2(`${_ordSelected.size}টি অর্ডারের স্ট্যাটাস "${status}" করবেন?`,()=>{
    _ordSelected.forEach(id=>{
      const o=DB.orders.find(x=>x.id===id);
      if(o){
        o.status=status;
        if(status==='Delivered'&&!DB.sales.find(s=>s.id===id)) DB.sales.push({...o,payment:'Online'});
      }
    });
    save(KEYS.orders,DB.orders);save(KEYS.sales,DB.sales);
    toast(`✅ ${_ordSelected.size}টি অর্ডার আপডেট হয়েছে`,'success');
    logActivity('📋','বাল্ক অর্ডার স্ট্যাটাস',`${_ordSelected.size}টি অর্ডার → ${status}`);
    clearOrderSelection();
    renderOrders();realtimeUpdate();
  });
}
function exportOrdersCSV(){
  const q=($('ordSearch')||{value:''}).value.toLowerCase();
  const st=($('ordStatus')||{value:''}).value;
  const from=($('ordFrom')||{value:''}).value;
  const to=($('ordTo')||{value:''}).value;
  const list=DB.orders.filter(o=>
    (!q||o.id.toLowerCase().includes(q)||o.custName.toLowerCase().includes(q)||(o.custPhone||'').includes(q))&&
    (!st||o.status===st)&&(!from||localDate(o.time)>=from)&&(!to||localDate(o.time)<=to)
  );
  if(!list.length){toast('কোনো ডেটা নেই','warn');return;}
  const rows=[['অর্ডার ID','তারিখ','কাস্টমার','ফোন','পণ্য সংখ্যা','পেমেন্ট','স্ট্যাটাস','মোট']];
  list.forEach(o=>rows.push([o.id,localDate(o.time),o.custName,o.custPhone||'',(o.items||[]).length,o.payment||'',o.status,(+o.total||0).toFixed(2)]));
  _exportRows(rows,{file:`Orders-${today()}`,title:'অর্ডার তালিকা',sum:['মোট']});
}

function deleteOrder(id){
  if(!canDo('canDelete')){toast('⛔ আপনার অর্ডার মুছার অনুমতি নেই','warn');return;}
  confirmWithPin('এই অর্ডারটি মুছে ফেলবেন?',()=>{
    DB.orders=DB.orders.filter(x=>x.id!==id);
    save(KEYS.orders,DB.orders);
    renderOrders();toast('অর্ডার মুছে ফেলা হয়েছে','warn');realtimeUpdate();
  });
}

// Safe print/pdf for orders — ensures payment field exists
function getOrderForPrint(id){
  const o=DB.orders.find(x=>x.id===id);
  if(!o){toast('অর্ডার পাওয়া যায়নি','danger');return null;}
  return{...o, payment:o.payment||'Online', discount:o.discount||0};
}
function printOrderById(id){const o=getOrderForPrint(id);if(o)printReceipt(o);}
function pdfOrderById(id){const o=getOrderForPrint(id);if(o)downloadInvoicePDF(o);}
function shareOrderById(id){const o=getOrderForPrint(id);if(o)shareInvoicePDF(o);}
function a4OrderById(id){const o=getOrderForPrint(id);if(o)printA4Invoice(o);}

function updateOrderStatus(id,status){
  const o=DB.orders.find(x=>x.id===id);if(!o)return;
  o.status=status;
  if(typeof syncCourierWithStatus==='function') syncCourierWithStatus(o);
  save(KEYS.orders,DB.orders);
  if(status==='Delivered'&&!DB.sales.find(s=>s.id===id)){
    DB.sales.push({...o,payment:'Online'});save(KEYS.sales,DB.sales);
  }
  toast(`স্ট্যাটাস "${status}" করা হয়েছে`);
  realtimeUpdate();
  // ── Auto WhatsApp notify offer (Confirmed/Delivered/Cancelled অবস্থায়) ──
  if(['Confirmed','Delivered','Cancelled'].includes(status)&&o.custPhone){
    setTimeout(()=>{
      openModal('📱 কাস্টমারকে জানাবেন?',
        `<p style="font-size:14px;color:var(--text2);line-height:1.7">অর্ডার <b>${o.id}</b>-এর স্ট্যাটাস "<b>${status}</b>" করা হয়েছে। কাস্টমার (${o.custName}) কে এখনই WhatsApp-এ জানিয়ে দিতে চান?</p>`,
        `<button class="btn btn-ghost" onclick="closeModal()">না, থাক</button>
         <button class="btn btn-whatsapp" onclick="closeModal();shareOrderWhatsApp(DB.orders.find(x=>x.id==='${id}'))">📱 হ্যাঁ, পাঠান</button>`);
    },300);
  }
}

function viewOrder(id){
  const o=DB.orders.find(x=>x.id===id);if(!o)return;
  openModal(`📋 অর্ডার — ${o.id}`,`
    <div class="order-detail-row"><span>কাস্টমার</span><span><b>${o.custName}</b></span></div>
    <div class="order-detail-row"><span>ফোন</span><span>${o.custPhone||'—'}</span></div>
    <div class="order-detail-row"><span>স্ট্যাটাস</span><span>${statusBadge(o.status)}</span></div>
    <div class="order-detail-row"><span>পেমেন্ট</span><span>${payBadge(o.payment)}</span></div>
    <div class="order-detail-row"><span>ধরন</span><span><span class="badge badge-${o.type==='online'?'info':'gray'}">${o.type==='online'?'🌐 Online':'🏪 Offline'}</span></span></div>
    <div class="order-detail-row"><span>সময়</span><span>${new Date(o.time).toLocaleString('bn-BD')}</span></div>
    ${o.address?`<div class="order-detail-row"><span>ঠিকানা</span><span data-no-i18n>${_esc(o.address)}</span></div>`:''}
    ${o.area?`<div class="order-detail-row"><span>এলাকা</span><span data-no-i18n>${_esc(o.area)}</span></div>`:''}
    ${o.slot?`<div class="order-detail-row"><span>ডেলিভারির সময়</span><span>${_esc(o.slot)}</span></div>`:''}
    ${o.payMethod?`<div class="order-detail-row"><span>পেমেন্ট পদ্ধতি</span><span>${_esc(payLabel(o.payMethod))}</span></div>`:''}${o.dlvOpts&&o.dlvOpts.length?`<div class="order-detail-row"><span>ডেলিভারি নির্দেশনা</span><span>${o.dlvOpts.map(k=>({call:'📞 আসার আগে কল',door:'🚪 দরজার সামনে রাখুন',hand:'🤝 শুধু হাতে দিন',bell:'🔕 বেল বাজাবেন না'}[k]||'')).filter(Boolean).join(' · ')}</span></div>`:''}${o.cashFor?`<div class="order-detail-row"><span>গ্রাহক দেবেন (খুচরা)</span><span data-no-i18n>${fmt(o.cashFor)} → ফেরত ${fmt(o.cashFor-o.total)}</span></div>`:''}${o.eta?`<div class="order-detail-row"><span>আনুমানিক পৌঁছানো</span><span data-no-i18n>${_esc(o.eta)}</span></div>`:''}${o.payTrx?`<div class="order-detail-row"><span>পেমেন্ট রেফারেন্স</span><span data-no-i18n>${_esc(o.payTrx)} · ${_esc(o.payRef||'')}</span></div>`:''}
    ${o.note?`<div class="order-detail-row"><span>নোট</span><span data-no-i18n>${_esc(o.note)}</span></div>`:''}
    ${o.type==='online'?`<div class="track-box" style="border-top:0">${trackerHtml(o)}</div>`:''}
    <div style="margin:14px 0 8px;font-size:13px;color:var(--text2);font-weight:600;border-top:1px solid var(--border);padding-top:12px">🛍️ পণ্য তালিকা</div>
    ${o.items.map(i=>`<div class="order-detail-row"><span>${i.name} ×${i.qty}</span><span>${fmt(i.price*i.qty)}</span></div>`).join('')}
    <div style="margin-top:10px;padding-top:10px;border-top:1px solid var(--border)">
      <div class="order-detail-row"><span>সাবটোটাল</span><span>${fmt(o.subtotal)}</span></div>
      <div class="order-detail-row"><span>ট্যাক্স (${taxRate()}%)</span><span>${fmt(o.tax)}</span></div>
      ${o.deliveryCharge!=null?`<div class="order-detail-row"><span>ডেলিভারি চার্জ</span><span>${o.deliveryCharge?fmt(o.deliveryCharge):'ফ্রি'}</span></div>`:''}
      <div class="order-detail-row" style="font-weight:700;font-size:15px;color:var(--success)"><span>মোট</span><span>${fmt(o.total)}</span></div>
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>
     <button class="btn btn-info btn-sm" onclick="closeModal();openCourierModal('${id}')" title="ডেলিভারি ট্র্যাকিং">🚚 ডেলিভারি</button>
     <button class="btn btn-whatsapp btn-sm" onclick="closeModal();shareOrderWhatsApp(DB.orders.find(x=>x.id==='${id}'))">📱 WhatsApp</button>
     <button class="btn btn-warn" onclick="closeModal();editOrder('${id}')">✏️</button>
     <button class="btn btn-success" onclick="closeModal();printOrderById('${id}')" title="রিসিপ্ট প্রিন্ট">🖨️</button>
     <button class="btn btn-info" onclick="closeModal();a4OrderById('${id}')" title="A4 ইনভয়েস প্রিন্ট">📄 A4</button>
     <button class="btn btn-ghost btn-sm" onclick="closeModal();pdfOrderById('${id}')" title="PDF ডাউনলোড">📥</button>
     <button class="btn btn-ghost btn-sm" onclick="closeModal();shareOrderById('${id}')" title="PDF শেয়ার করুন">📤</button>`);
}

function editOrder(id){
  const o=DB.orders.find(x=>x.id===id);if(!o)return;
  openModal('✏️ অর্ডার সম্পাদনা',`
    <div class="form-group"><label>কাস্টমার নাম</label><input id="eo_name" value="${o.custName}"></div>
    <div class="form-group"><label>ফোন</label><input id="eo_phone" value="${o.custPhone||''}"></div>
    <div class="form-group"><label>স্ট্যাটাস</label>
      <select id="eo_status">
        ${['Pending','Confirmed','Delivered','Cancelled'].map(s=>`<option ${o.status===s?'selected':''}>${s}</option>`).join('')}
      </select>
    </div>
    <div class="form-group"><label>পেমেন্ট পদ্ধতি</label>
      <select id="eo_payment">
        ${['Online','Cash','Card','Mobile Banking'].map(p=>`<option ${o.payment===p?'selected':''}>${p}</option>`).join('')}
      </select>
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-primary" onclick="saveOrderEdit('${id}')">💾 সেভ করুন</button>`);
}

function saveOrderEdit(id){
  const o=DB.orders.find(x=>x.id===id);if(!o)return;
  const prevStatus=o.status;
  o.custName=$('eo_name').value.trim()||o.custName;
  o.custPhone=$('eo_phone').value.trim();
  o.status=$('eo_status').value;
  o.payment=$('eo_payment').value;
  if(typeof syncCourierWithStatus==='function') syncCourierWithStatus(o);
  save(KEYS.orders,DB.orders);
  if(o.status==='Delivered'&&prevStatus!=='Delivered'&&!DB.sales.find(s=>s.id===id)){
    DB.sales.push({...o});save(KEYS.sales,DB.sales);
  }
  closeModal();renderOrders();
  toast('অর্ডার আপডেট হয়েছে ✅');realtimeUpdate();
}

