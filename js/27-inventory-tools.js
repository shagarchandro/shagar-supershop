// ══════════════════════════════════════
//  📦 GRN — GOODS RECEIVED NOTE
// ══════════════════════════════════════
if(!DB.settings.grns) DB.settings.grns=[];
function openGRNModal(prefillItems){
  window._grnPrefill=prefillItems||null;
  if(!canDo('canGRN')){toast('⛔ আপনার GRN-এর অনুমতি নেই','warn');return;}
  const supOpts=`<option value="">সাপ্লায়ার নির্বাচন করুন</option>`+(DB.settings.suppliers||[]).map((s,i)=>`<option value="${i}">${s.name}</option>`).join('');
  const prodOpts=DB.products.map(p=>`<option value="${p.id}">${p.name} (${fmt(p.price)})</option>`).join('');
  openModal('📦 Goods Received Note (GRN)',`
    <div class="two-col">
      <div class="form-group"><label>সাপ্লায়ার</label>
        <select id="grn_sup" style="background:var(--card2);border:1px solid var(--border);color:var(--text);padding:8px;border-radius:8px;width:100%;font-family:inherit">${supOpts}</select>
      </div>
      <div class="form-group"><label>চালান/Invoice নম্বর</label><input id="grn_inv" placeholder="INV-001"></div>
    </div>
    <div class="form-group"><label>পণ্য যোগ করুন</label>
      <div style="display:flex;gap:6px;margin-bottom:8px">
        <select id="grn_prod" style="flex:1;background:var(--card2);border:1px solid var(--border);color:var(--text);padding:7px;border-radius:7px;font-family:inherit">${prodOpts}</select>
        <input id="grn_qty" type="number" min="1" value="1" style="width:70px;background:var(--card2);border:1px solid var(--border);color:var(--text);padding:7px;border-radius:7px;font-family:inherit">
        <input id="grn_cost" type="number" min="0" placeholder="ক্রয়দাম" style="width:90px;background:var(--card2);border:1px solid var(--border);color:var(--text);padding:7px;border-radius:7px;font-family:inherit">
        <button class="btn btn-primary btn-sm" onclick="addGRNItem()">যোগ</button>
      </div>
      <div id="grn_items" style="max-height:160px;overflow-y:auto"></div>
    </div>
    <div class="form-group"><label>নোট</label><input id="grn_note" placeholder="ঐচ্ছিক মন্তব্য"></div>
    <div id="grn_total" style="text-align:right;font-weight:700;font-size:14px;color:var(--accent2)"></div>
    <div class="form-group"><label>💰 এখনই পরিশোধিত পরিমাণ (৳) — খালি রাখলে সম্পূর্ণ বাকি ধরা হবে</label><input id="grn_paid" type="number" min="0" placeholder="0.00"></div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-success" onclick="saveGRN()">📦 GRN সেভ ও স্টক আপডেট</button>`);
  window._grnItems=window._grnPrefill||[];
  updateGRNItemsUI();
}
function addGRNItem(){
  const pid=($('grn_prod')||{value:''}).value;
  const qty=parseInt(($('grn_qty')||{value:1}).value)||1;
  const cost=parseFloat(($('grn_cost')||{value:0}).value)||0;
  const p=DB.products.find(x=>x.id===pid);if(!p)return;
  const ex=window._grnItems.find(i=>i.pid===pid);
  if(ex){ex.qty+=qty;ex.cost=cost||ex.cost;}
  else window._grnItems.push({pid,name:p.name,qty,cost,unit:p.unit||'পিস'});
  updateGRNItemsUI();
}
function updateGRNItemsUI(){
  const el=$('grn_items');if(!el)return;
  const items=window._grnItems||[];
  el.innerHTML=items.length?items.map((it,i)=>`
    <div style="display:flex;align-items:center;gap:8px;background:var(--card2);border-radius:7px;padding:7px 10px;margin-bottom:5px">
      <span style="flex:1;font-size:12px;font-weight:600">${it.name}</span>
      <span style="font-size:12px;color:var(--text2)">×${it.qty} ${it.unit}</span>
      <span style="font-size:12px;color:var(--accent2)">${it.cost>0?fmt(it.cost*it.qty):''}</span>
      <button onclick="window._grnItems.splice(${i},1);updateGRNItemsUI()" style="background:none;border:none;color:var(--danger);cursor:pointer;font-size:14px">✕</button>
    </div>`).join(''):'<div style="text-align:center;color:var(--text2);font-size:12px;padding:10px">কোনো পণ্য যোগ হয়নি</div>';
  const total=(window._grnItems||[]).reduce((s,i)=>s+i.cost*i.qty,0);
  const te=$('grn_total');if(te) te.textContent=total>0?`মোট ক্রয়: ${fmt(total)}`:'';
}
function saveGRN(){
  if(!(window._grnItems||[]).length){toast('অন্তত একটি পণ্য যোগ করুন','warn');return;}
  const supIdx=($('grn_sup')||{value:''}).value;
  const supName=supIdx!==''?(DB.settings.suppliers||[])[supIdx]?.name||'অজানা':'অজানা';
  const invNo=($('grn_inv')||{value:''}).value;
  const note=($('grn_note')||{value:''}).value;
  const grnId=`GRN-${Date.now().toString().slice(-8)}`;
  // Update stock
  window._grnItems.forEach(it=>{
    const p=DB.products.find(x=>x.id===it.pid);
    if(p){
      p.stock+=it.qty;
      if(it.cost>0) p.cost=it.cost;
      logStockMovement(it.pid,'in',it.qty,`GRN ${grnId} — ${supName}`);
    }
  });
  save(KEYS.products,DB.products);
  // Save GRN record
  const grnTotal=(window._grnItems||[]).reduce((s,i)=>s+i.cost*i.qty,0);
  const paidNow=Math.min(parseFloat(($('grn_paid')||{value:''}).value)||0,grnTotal);
  if(!DB.settings.grns) DB.settings.grns=[];
  DB.settings.grns.unshift({id:grnId,supplier:supName,invoice:invNo,items:[...window._grnItems],note,date:today(),total:grnTotal,paid:paidNow});
  if(DB.settings.grns.length>100) DB.settings.grns=DB.settings.grns.slice(0,100);
  save(KEYS.settings,DB.settings);
  if(paidNow>0) recordSupplierPayment(grnId,supName,paidNow,'GRN তৈরির সময় পরিশোধ');
  closeModal();renderProducts();
  logActivity('📦','GRN রেকর্ড',`${grnId} — ${supName} — ${window._grnItems.length}টি পণ্য`);
  addNotif('📦 পণ্য গ্রহণ',`${supName} থেকে ${window._grnItems.length}টি পণ্যের স্টক আপডেট হয়েছে`,'info');
  const due=grnTotal-paidNow;
  toast(due>0?`✅ ${grnId} — স্টক আপডেট হয়েছে (বাকি: ${fmt(due)})`:`✅ ${grnId} — স্টক আপডেট হয়েছে (সম্পূর্ণ পরিশোধিত)`);
  realtimeUpdate();
}
// ── Supplier due/payment tracking ──
function grnDue(g){ return Math.max(0,(g.total||0)-(g.paid||0)); }
function supplierTotalDue(supName){
  return (DB.settings.grns||[]).filter(g=>g.supplier===supName).reduce((s,g)=>s+grnDue(g),0);
}
function recordSupplierPayment(grnId,supName,amount,note){
  if(!DB.supPayments) DB.supPayments=[];
  DB.supPayments.unshift({id:`sp${uid()}`,grnId,supplier:supName,amount,note:note||'',date:new Date().toISOString()});
  save(KEYS.supPayments,DB.supPayments);
}
function openPaySupplierModal(grnId){
  const g=(DB.settings.grns||[]).find(x=>x.id===grnId);if(!g)return;
  const due=grnDue(g);
  openModal(`💰 পরিশোধ — ${g.id}`,`
    <div style="font-size:12px;color:var(--text2);margin-bottom:10px">সাপ্লায়ার: <b style="color:var(--text)">${g.supplier}</b> &nbsp;|&nbsp; মোট: ${fmt(g.total)} &nbsp;|&nbsp; পরিশোধিত: ${fmt(g.paid||0)} &nbsp;|&nbsp; বাকি: <b style="color:var(--warning)">${fmt(due)}</b></div>
    <div class="form-group"><label>পরিশোধের পরিমাণ (৳) *</label><input id="pay_amt" type="number" min="0" max="${due}" value="${due}"></div>
    <div class="form-group"><label>নোট (ঐচ্ছিক)</label><input id="pay_note" placeholder="যেমন: নগদ পরিশোধ"></div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-success" onclick="submitSupplierPayment('${grnId}')">💾 পরিশোধ রেকর্ড করুন</button>`);
}
function submitSupplierPayment(grnId){
  const g=(DB.settings.grns||[]).find(x=>x.id===grnId);if(!g)return;
  const due=grnDue(g);
  let amt=parseFloat(($('pay_amt')||{value:0}).value)||0;
  if(amt<=0){toast('সঠিক পরিমাণ দিন','warn');return;}
  if(amt>due) amt=due;
  const note=($('pay_note')||{value:''}).value.trim();
  g.paid=(g.paid||0)+amt;
  save(KEYS.settings,DB.settings);
  recordSupplierPayment(grnId,g.supplier,amt,note);
  closeModal();showGRNHistory();renderSuppliersTable();
  toast(`✅ ${fmt(amt)} পরিশোধ রেকর্ড হয়েছে`,'success');
  logActivity('💰','সাপ্লায়ার পরিশোধ',`${g.supplier} — ${g.id} — ${fmt(amt)}`);
}
function showGRNHistory(){
  const list=DB.settings.grns||[];
  openModal('📦 GRN ইতিহাস',`
    ${list.length?list.slice(0,15).map(g=>{
      const due=grnDue(g);
      return `
      <div style="background:var(--card2);border:1px solid var(--border);border-radius:9px;padding:10px 12px;margin-bottom:7px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
          <span style="font-size:12px;font-weight:700;color:var(--text)">${g.id}</span>
          <span style="font-size:11px;color:var(--text2)">${new Date(g.date).toLocaleDateString('bn-BD')}</span>
        </div>
        <div style="font-size:12px;color:var(--text2)">${g.supplier} ${g.invoice?'| '+g.invoice:''}</div>
        <div style="font-size:11px;color:var(--text2)">${g.items.map(i=>`${i.name}(${i.qty})`).join(', ')}</div>
        ${g.total>0?`<div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px">
          <div style="font-size:12px;font-weight:600;color:var(--accent2)">মোট: ${fmt(g.total)} ${g.paid>0?`| পরিশোধিত: ${fmt(g.paid)}`:''}</div>
          ${due>0?`<span class="badge badge-warn" style="font-size:10px">বাকি ${fmt(due)}</span>`:'<span class="badge badge-success" style="font-size:10px">✓ পরিশোধিত</span>'}
        </div>`:''}
        ${due>0?`<button class="btn btn-success btn-sm" style="margin-top:6px;width:100%" onclick="openPaySupplierModal('${g.id}')">💰 পরিশোধ করুন</button>`:''}
      </div>`;}).join('')
    :'<div style="text-align:center;color:var(--text2);padding:20px">কোনো GRN নেই</div>'}
  `,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>
     <button class="btn btn-primary" onclick="closeModal();openGRNModal()">➕ নতুন GRN</button>`);
}

// ══════════════════════════════════════
//  🔗 PRODUCT QR CODE
// ══════════════════════════════════════
function generateQRCode(text,size=150){
  // Use QR Server API (free, no auth needed)
  const url=`https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(text)}&format=svg&color=1a2639&bgcolor=ffffff`;
  return url;
}
function showProductQR(productId){
  const p=DB.products.find(x=>x.id===productId);if(!p)return;
  const shopName=DB.settings.name||'SuperShop';
  const qrData=JSON.stringify({id:p.id,name:p.name,price:p.price,barcode:p.barcode||'',shop:shopName});
  const qrUrl=generateQRCode(qrData,200);
  openModal(`🔗 QR Code — ${p.name}`,`
    <div style="text-align:center;padding:10px 0">
      <div class="qr-container" style="margin:0 auto;display:inline-block">
        <img src="${qrUrl}" alt="QR Code" style="width:200px;height:200px;display:block" onerror="this.src='data:image/svg+xml,<svg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'200\\' height=\\'200\\'><rect fill=\\'%23f0f0f0\\' width=\\'200\\' height=\\'200\\'/><text x=\\'100\\' y=\\'100\\' text-anchor=\\'middle\\' fill=\\'%23999\\' font-size=\\'14\\'>QR (offline)</text></svg>'">
        <div style="font-size:11px;color:#666;margin-top:6px;font-family:Arial">${p.name}</div>
        <div style="font-size:13px;font-weight:700;color:#e94560">${fmt(p.price)}</div>
        <div style="font-size:10px;color:#999">${shopName}</div>
      </div>
      <div style="margin-top:12px;font-size:12px;color:var(--text2)">স্ক্যান করলে পণ্যের তথ্য দেখাবে</div>
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>
     <button class="btn btn-primary" onclick="downloadQR('${productId}')">⬇️ ডাউনলোড</button>`);
}
function downloadQR(productId){
  const p=DB.products.find(x=>x.id===productId);if(!p)return;
  const shopName=DB.settings.name||'SuperShop';
  const qrData=JSON.stringify({id:p.id,name:p.name,price:p.price,barcode:p.barcode||'',shop:shopName});
  const url=generateQRCode(qrData,300);
  const a=document.createElement('a');a.href=url;a.download=`QR-${p.name}.png`;a.target='_blank';a.click();
  toast('⬇️ QR Code ডাউনলোড হচ্ছে');
}

// ══════════════════════════════════════
//  🎯 PER-STAFF SALES TARGET
// ══════════════════════════════════════
function openStaffTargetModal(){
  const list=DB.staff||[];
  if(!list.length){toast('কোনো স্টাফ নেই — Settings-এ যোগ করুন','warn');return;}
  const thisMonth=today().slice(0,7);
  const targets=JSON.parse(localStorage.getItem('ss_staff_targets')||'{}');
  openModal('🎯 স্টাফ মাসিক বিক্রয় লক্ষ্য',`
    <div style="margin-bottom:12px;font-size:12px;color:var(--text2)">প্রতিটি স্টাফের মাসিক বিক্রয় লক্ষ্য নির্ধারণ করুন</div>
    ${list.map(s=>{
      const staffSales=DB.sales.filter(x=>x.staffId===s.id&&x.time.slice(0,7)===thisMonth).reduce((a,x)=>a+x.total,0);
      const target=targets[s.id]||0;
      const pct=target>0?Math.min(100,(staffSales/target)*100).toFixed(0):0;
      return`<div style="background:var(--card2);border:1px solid var(--border);border-radius:9px;padding:12px;margin-bottom:8px">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
          <div style="width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,var(--accent),var(--accent2));display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:14px;flex-shrink:0">${s.name.charAt(0)}</div>
          <div style="flex:1"><div style="font-size:13px;font-weight:600">${s.name}</div><div style="font-size:11px;color:var(--text2)">${staffRoleLabel(s.role)} • বিক্রয়: ${fmt(staffSales)}</div></div>
          <input type="number" value="${target||''}" placeholder="লক্ষ্য" data-sid="${s.id}" class="staff-target-input" style="width:100px;background:var(--card);border:1px solid var(--border);color:var(--text);padding:6px 8px;border-radius:7px;font-family:inherit;text-align:center">
        </div>
        ${target>0?`<div style="background:var(--border);border-radius:99px;height:7px;overflow:hidden"><div style="background:${pct>=100?'var(--success)':pct>=50?'var(--accent2)':'var(--accent)'};height:100%;width:${pct}%;border-radius:99px;transition:width .4s"></div></div>
        <div style="font-size:10px;color:var(--text2);margin-top:3px;text-align:right">${pct}% অর্জিত</div>`:''}
      </div>`;
    }).join('')}
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-primary" onclick="saveStaffTargets()">💾 সেভ করুন</button>`);
}
function saveStaffTargets(){
  const targets=JSON.parse(localStorage.getItem('ss_staff_targets')||'{}');
  document.querySelectorAll('.staff-target-input').forEach(inp=>{
    const sid=inp.dataset.sid;
    const val=parseFloat(inp.value)||0;
    if(sid) targets[sid]=val;
  });
  localStorage.setItem('ss_staff_targets',JSON.stringify(targets));
  closeModal();
  toast('🎯 স্টাফ টার্গেট সেভ হয়েছে ✅');
  logActivity('🎯','স্টাফ টার্গেট আপডেট');
}

// ══════════════════════════════════════
//  🗃️ PRODUCT COLOR/SIZE VARIANTS
// ══════════════════════════════════════
function openVariantModal(productId){
  const p=DB.products.find(x=>x.id===productId);if(!p)return;
  const variants=p.variants||[];
  openModal(`🗃️ ভ্যারিয়েন্ট — ${p.name}`,`
    <div style="font-size:12px;color:var(--text2);margin-bottom:12px">রঙ, সাইজ বা অন্য ভ্যারিয়েন্ট যোগ করুন</div>
    <div style="display:flex;gap:6px;margin-bottom:8px;flex-wrap:wrap">
      <input id="var_type" placeholder="ধরন (রঙ/সাইজ)" style="flex:1;min-width:80px;background:var(--card2);border:1px solid var(--border);color:var(--text);padding:7px;border-radius:7px;font-family:inherit">
      <input id="var_value" placeholder="মান (লাল/XL)" style="flex:1;min-width:80px;background:var(--card2);border:1px solid var(--border);color:var(--text);padding:7px;border-radius:7px;font-family:inherit">
      <input id="var_stock" type="number" min="0" value="0" placeholder="স্টক" style="width:70px;background:var(--card2);border:1px solid var(--border);color:var(--text);padding:7px;border-radius:7px;font-family:inherit">
      <input id="var_extra" type="number" value="0" placeholder="±দাম" style="width:70px;background:var(--card2);border:1px solid var(--border);color:var(--text);padding:7px;border-radius:7px;font-family:inherit">
      <button class="btn btn-primary btn-sm" onclick="addVariantItem('${productId}')">যোগ</button>
    </div>
    <div id="variantList">
      ${variants.length?variants.map((v,i)=>`
        <div style="display:flex;align-items:center;gap:8px;background:var(--card2);border:1px solid var(--border);border-radius:8px;padding:8px 12px;margin-bottom:5px">
          <span class="variant-chip selected" style="pointer-events:none">${v.type}: ${v.value}</span>
          <span style="font-size:12px;color:var(--text2)">স্টক: ${v.stock}</span>
          ${v.extra!==0?`<span style="font-size:11px;color:var(--accent2)">${v.extra>0?'+':''} ৳${v.extra}</span>`:''}
          <button onclick="removeVariant('${productId}',${i})" style="margin-left:auto;background:none;border:none;color:var(--danger);cursor:pointer">✕</button>
        </div>`).join('')
      :'<div style="text-align:center;color:var(--text2);font-size:12px;padding:12px">কোনো ভ্যারিয়েন্ট নেই</div>'}
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>`);
}
function addVariantItem(productId){
  const p=DB.products.find(x=>x.id===productId);if(!p)return;
  const type=($('var_type')||{value:''}).value.trim();
  const value=($('var_value')||{value:''}).value.trim();
  const stock=parseInt(($('var_stock')||{value:0}).value)||0;
  const extra=parseFloat(($('var_extra')||{value:0}).value)||0;
  if(!type||!value){toast('ধরন ও মান দিন','warn');return;}
  if(!p.variants) p.variants=[];
  p.variants.push({type,value,stock,extra});
  save(KEYS.products,DB.products);
  closeModal();openVariantModal(productId);
  toast(`✅ "${type}: ${value}" যোগ হয়েছে`);
}
function removeVariant(productId,idx){
  const p=DB.products.find(x=>x.id===productId);if(!p)return;
  p.variants.splice(idx,1);
  save(KEYS.products,DB.products);
  closeModal();openVariantModal(productId);
  toast('ভ্যারিয়েন্ট মুছে ফেলা হয়েছে','warn');
}

// ══════════════════════════════════════
//  📋 CLONE / DUPLICATE PRODUCT
// ══════════════════════════════════════
function cloneProduct(id){
  const p=DB.products.find(x=>x.id===id);if(!p)return;
  confirm2(`"${p.name}" পণ্যের একটি কপি তৈরি করবেন?`,()=>{
    const clone={...p,id:`p${uid()}`,name:p.name+' (কপি)',barcode:'',stockLog:[]};
    DB.products.push(clone);
    save(KEYS.products,DB.products);
    renderProducts();renderShop();
    toast(`✅ "${p.name}" কপি হয়েছে`);
    logActivity('📋','পণ্য কপি',`${p.name} → ${clone.name}`);
    realtimeUpdate();
  });
}

// ══════════════════════════════════════
//  🚚 DELIVERY / COURIER TRACKING
// ══════════════════════════════════════
const COURIER_STAGES=['Pending','Processing','Shipped','Delivered'];
const COURIER_ICONS={Pending:'📝',Processing:'📦',Shipped:'🚚',Delivered:'✅'};
function openCourierModal(orderId){
  const o=DB.orders.find(x=>x.id===orderId);if(!o)return;
  const currentStage=o.courierStatus||'Pending';
  const stageIdx=COURIER_STAGES.indexOf(currentStage);
  openModal(`🚚 ডেলিভারি ট্র্যাকিং — ${o.custName}`,`
    <div class="courier-status-track">
      ${COURIER_STAGES.map((s,i)=>`
        <div class="cst-step ${i<stageIdx?'done':i===stageIdx?'active':''}">
          <div class="cst-dot">${i<stageIdx?'✓':COURIER_ICONS[s]}</div>
          <div class="cst-label">${s==='Pending'?'অপেক্ষমান':s==='Processing'?'প্রসেসিং':s==='Shipped'?'পাঠানো হয়েছে':'ডেলিভার্ড'}</div>
        </div>`).join('')}
    </div>
    <div class="form-group"><label>কুরিয়ার সার্ভিস</label><input id="cr_service" value="${o.courierService||''}" placeholder="যেমন: পাঠাও, সুন্দরবন, স্টিডফাস্ট"></div>
    <div class="form-group"><label>ট্র্যাকিং নম্বর</label><input id="cr_track" value="${o.courierTrackingNo||''}" placeholder="ট্র্যাকিং আইডি"></div>
    <div class="form-group"><label>স্ট্যাটাস আপডেট করুন</label>
      <select id="cr_status" style="background:var(--card2);border:1px solid var(--border);color:var(--text);padding:8px;border-radius:8px;width:100%;font-family:inherit">
        ${COURIER_STAGES.map(s=>`<option value="${s}" ${s===currentStage?'selected':''}>${COURIER_ICONS[s]} ${s==='Pending'?'অপেক্ষমান':s==='Processing'?'প্রসেসিং':s==='Shipped'?'পাঠানো হয়েছে':'ডেলিভার্ড'}</option>`).join('')}
      </select>
    </div>
    <div class="form-group"><label>নোট</label><input id="cr_note" placeholder="ঐচ্ছিক মন্তব্য"></div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-primary" onclick="saveCourierStatus('${orderId}')">💾 সেভ করুন</button>`);
}
function saveCourierStatus(orderId){
  const o=DB.orders.find(x=>x.id===orderId);if(!o)return;
  o.courierService=($('cr_service')||{value:''}).value;
  o.courierTrackingNo=($('cr_track')||{value:''}).value;
  o.courierStatus=($('cr_status')||{value:'Pending'}).value;
  if(!o.courierHistory) o.courierHistory=[];
  const note=($('cr_note')||{value:''}).value;
  o.courierHistory.push({status:o.courierStatus,time:new Date().toISOString(),note,by:currentStaff?currentStaff.name:(DB.adminUser||'Owner')});
  // Auto-sync order status if delivered
  if(o.courierStatus==='Delivered') o.status='Delivered';
  save(KEYS.orders,DB.orders);
  closeModal();renderOrders();
  toast(`🚚 ডেলিভারি স্ট্যাটাস: ${o.courierStatus}`);
  logActivity('🚚','ডেলিভারি আপডেট',`${o.id} — ${o.courierStatus}`);
  addNotif('🚚 ডেলিভারি আপডেট',`${o.custName} — ${o.courierStatus}`,'info');
  realtimeUpdate();
}

// ══════════════════════════════════════
//  🗒️ DASHBOARD STICKY NOTES / REMINDERS
// ══════════════════════════════════════
function getStickyNotes(){
  try{return JSON.parse(localStorage.getItem('ss_sticky_notes')||'[]');}catch(e){return[];}
}
function renderStickyNotes(){
  const el=$('stickyNotesGrid');if(!el)return;
  const notes=getStickyNotes();
  el.innerHTML=notes.map((n,i)=>`
    <div class="sticky-note">
      <span class="sn-del" onclick="deleteStickyNote(${i})">✕</span>
      ${n.text}
      <div style="font-size:9px;opacity:.6;margin-top:6px">${new Date(n.time).toLocaleDateString('bn-BD')}</div>
    </div>`).join('')+`
    <div class="sticky-note" style="background:var(--card2);color:var(--text2);display:flex;align-items:center;justify-content:center;cursor:pointer;transform:none;border:2px dashed var(--border)" onclick="addStickyNote()">
      <span style="font-size:24px">➕</span>
    </div>`;
}
function addStickyNote(){
  openModal('🗒️ নতুন নোট/রিমাইন্ডার',`
    <div class="form-group"><label>নোট লিখুন</label>
      <textarea id="sn_text" rows="4" placeholder="যেমন: আগামীকাল সাপ্লায়ারকে কল করতে হবে" autofocus></textarea>
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-primary" onclick="saveStickyNote()">📌 যোগ করুন</button>`);
  setTimeout(()=>{const ta=$('sn_text');if(ta)ta.focus();},150);
}
function saveStickyNote(){
  const text=($('sn_text')||{value:''}).value.trim();
  if(!text){toast('নোট লিখুন','warn');return;}
  const notes=getStickyNotes();
  notes.unshift({text,time:new Date().toISOString()});
  if(notes.length>12) notes.pop();
  localStorage.setItem('ss_sticky_notes',JSON.stringify(notes));
  closeModal();renderStickyNotes();
  toast('📌 নোট যোগ হয়েছে');
}
function deleteStickyNote(idx){
  const notes=getStickyNotes();
  notes.splice(idx,1);
  localStorage.setItem('ss_sticky_notes',JSON.stringify(notes));
  renderStickyNotes();
}

// ══════════════════════════════════════
//  🔍 CUSTOMER FILTER BY SPEND RANGE
// ══════════════════════════════════════
function applyCustSpendFilter(){
  const min=parseFloat(($('custSpendMin')||{value:0}).value)||0;
  const max=parseFloat(($('custSpendMax')||{value:Infinity}).value)||Infinity;
  window._custSpendFilter={min,max};
  renderCustomers();
}
function clearCustSpendFilter(){
  window._custSpendFilter=null;
  const a=$('custSpendMin');if(a)a.value='';
  const b=$('custSpendMax');if(b)b.value='';
  renderCustomers();
}

// ══════════════════════════════════════
//  🖼️ IMAGE LIGHTBOX / ZOOM
// ══════════════════════════════════════
function openLightbox(src){
  if(!src) return;
  const lb=$('imgLightbox');const img=$('lightboxImg');
  if(!lb||!img) return;
  img.src=src;
  lb.classList.add('show');
}
function closeLightbox(){
  const lb=$('imgLightbox');if(lb)lb.classList.remove('show');
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeLightbox();});

// ══════════════════════════════════════
//  📈 MONTH vs LAST MONTH COMPARISON
// ══════════════════════════════════════
function getMonthComparison(){
  const now=new Date();
  const thisMonth=now.toISOString().slice(0,7);
  const lastMonthDate=new Date(now.getFullYear(),now.getMonth()-1,1);
  const lastMonth=lastMonthDate.toISOString().slice(0,7);
  const thisRev=DB.sales.filter(s=>s.time.slice(0,7)===thisMonth).reduce((a,s)=>a+s.total,0);
  const lastRev=DB.sales.filter(s=>s.time.slice(0,7)===lastMonth).reduce((a,s)=>a+s.total,0);
  const thisOrders=DB.orders.filter(o=>o.time.slice(0,7)===thisMonth).length+DB.sales.filter(s=>s.time.slice(0,7)===thisMonth).length;
  const lastOrders=DB.orders.filter(o=>o.time.slice(0,7)===lastMonth).length+DB.sales.filter(s=>s.time.slice(0,7)===lastMonth).length;
  const thisExp=DB.expenses.filter(e=>e.date.slice(0,7)===thisMonth).reduce((a,e)=>a+e.amount,0);
  const lastExp=DB.expenses.filter(e=>e.date.slice(0,7)===lastMonth).reduce((a,e)=>a+e.amount,0);
  const revChange=lastRev>0?(((thisRev-lastRev)/lastRev)*100):thisRev>0?100:0;
  const orderChange=lastOrders>0?(((thisOrders-lastOrders)/lastOrders)*100):thisOrders>0?100:0;
  const expChange=lastExp>0?(((thisExp-lastExp)/lastExp)*100):thisExp>0?100:0;
  return{thisRev,lastRev,revChange,thisOrders,lastOrders,orderChange,thisExp,lastExp,expChange,
    thisLabel:now.toLocaleDateString('bn-BD',{month:'long'}),lastLabel:lastMonthDate.toLocaleDateString('bn-BD',{month:'long'})};
}
function showMonthComparison(){
  const c=getMonthComparison();
  const renderRow=(label,thisV,lastV,change,isMoney=true)=>{
    const up=change>=0;
    return`<div style="display:flex;justify-content:space-between;align-items:center;background:var(--card2);border-radius:9px;padding:12px 14px;margin-bottom:8px">
      <div>
        <div style="font-size:12px;color:var(--text2)">${label}</div>
        <div style="font-size:16px;font-weight:800;color:var(--text)">${isMoney?fmt(thisV):thisV}</div>
        <div style="font-size:10px;color:var(--text2)">গত মাস: ${isMoney?fmt(lastV):lastV}</div>
      </div>
      <div style="text-align:right">
        <div style="font-size:18px;font-weight:900;color:${up?'var(--success)':'var(--danger)'}">${up?'▲':'▼'} ${Math.abs(change).toFixed(1)}%</div>
      </div>
    </div>`;
  };
  openModal(`📈 ${c.thisLabel} বনাম ${c.lastLabel}`,`
    ${renderRow('💰 বিক্রয়',c.thisRev,c.lastRev,c.revChange)}
    ${renderRow('📋 অর্ডার সংখ্যা',c.thisOrders,c.lastOrders,c.orderChange,false)}
    ${renderRow('💸 খরচ',c.thisExp,c.lastExp,c.expChange)}
    <div style="background:rgba(0,212,168,.08);border:1px solid rgba(0,212,168,.3);border-radius:9px;padding:12px 14px;margin-top:4px">
      <div style="font-size:12px;color:var(--text2)">নিট মুনাফা পরিবর্তন</div>
      <div style="font-size:16px;font-weight:800;color:${(c.thisRev-c.thisExp)>=(c.lastRev-c.lastExp)?'var(--success)':'var(--danger)'}">${fmt((c.thisRev-c.thisExp)-(c.lastRev-c.lastExp))}</div>
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>`);
  logActivity('📈','মাস তুলনা দেখা হয়েছে');
}

