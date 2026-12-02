// ══════════════════════════════════════
//  🎨 CUSTOM BRAND COLOR PICKER
// ══════════════════════════════════════
function applyBrandColor(hex,swatchEl){
  // Update CSS variable
  document.documentElement.style.setProperty('--accent',hex);
  document.documentElement.style.setProperty('--brand',hex);
  // Derive a darker shade for gradients
  const darker=hex.replace(/^#/,'').match(/../g).map(h=>Math.max(0,parseInt(h,16)-40).toString(16).padStart(2,'0')).join('');
  document.documentElement.style.setProperty('--accent-dark','#'+darker);
  // Update scanner button & generate button color
  const sBtn=$('scannerBtn');if(sBtn) sBtn.style.background=`linear-gradient(135deg,${hex},#${darker})`;
  // Mark active swatch
  document.querySelectorAll('.color-swatch').forEach(s=>s.classList.remove('active'));
  if(swatchEl) swatchEl.classList.add('active');
  const cl=$('currentColorLabel');if(cl) cl.textContent=hex;
  cl&&(cl.style.color=hex);
  // Save to settings
  DB.settings.brandColor=hex;
  save(KEYS.settings,DB.settings);
}
function loadBrandColor(){
  const color=DB.settings.brandColor;
  if(color){
    document.documentElement.style.setProperty('--accent',color);
    document.documentElement.style.setProperty('--brand',color);
    const cl=$('currentColorLabel');if(cl){cl.textContent=color;cl.style.color=color;}
    // Mark active swatch
    setTimeout(()=>{
      document.querySelectorAll('.color-swatch').forEach(s=>{
        if(s.style.background===color||s.title&&s.style.background.includes(color)) s.classList.add('active');
      });
    },100);
  }
}

// ══════════════════════════════════════
//  📦 PRODUCT REORDER LEVEL ALERTS
// ══════════════════════════════════════
function checkReorderAlerts(){
  const alerts=DB.products.filter(p=>p.reorderLevel>0&&p.stock<=p.reorderLevel&&p.stock>0);
  const outOfStock=DB.products.filter(p=>p.stock===0&&p.reorderLevel>0);
  if(alerts.length){
    addNotif('📦 রিঅর্ডার দরকার',`${alerts.map(p=>`${p.name}(${p.stock})`).join(', ')} — রিঅর্ডার লেভেলে পৌঁছেছে`,'warn');
    if(_pushGranted) sendPushNotif('রিঅর্ডার দরকার',`${alerts.length}টি পণ্যের স্টক কম`,'📦');
  }
  if(outOfStock.length){
    addNotif('⛔ স্টক শেষ',`${outOfStock.map(p=>p.name).join(', ')} — স্টক সম্পূর্ণ শেষ`,'danger');
  }
}
let _lastReorderCheck='';
function reorderCheckIfNeeded(){
  const today_=today();
  if(_lastReorderCheck===today_) return;
  _lastReorderCheck=today_;
  checkReorderAlerts();
}

// ══════════════════════════════════════
//  💡 SMART PRODUCT SUGGESTION
// ══════════════════════════════════════
function getSmartSuggestions(phone,limit=6){
  if(!phone||phone.length<8) return getPopularProductIds(limit).map(id=>DB.products.find(p=>p.id===id)).filter(Boolean);
  // Build per-customer product frequency from sales
  const custSales=DB.sales.filter(s=>s.custPhone===phone);
  const freq={};
  custSales.forEach(s=>s.items?.forEach(i=>{freq[i.productId]=(freq[i.productId]||0)+i.qty;}));
  const custProdIds=Object.entries(freq).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
  // Products customer buys + fallback to popular
  const popular=getPopularProductIds(20);
  const combined=[...new Set([...custProdIds,...popular])].slice(0,limit);
  return combined.map(id=>DB.products.find(p=>p.id===id&&p.stock>0)).filter(Boolean).slice(0,limit);
}
function renderSmartSuggestions(){
  const phone=($('posCustPhone')||{value:''}).value.trim();
  const wrap=$('smartSuggestWrap');
  const strip=$('smartSuggestStrip');
  if(!wrap||!strip) return;
  const sugs=getSmartSuggestions(phone,8);
  if(!sugs.length){wrap.style.display='none';return;}
  wrap.style.display='block';
  const inBill=new Set(posBill.map(x=>x.productId));
  strip.innerHTML=sugs.map(p=>`
    <div class="suggest-chip${inBill.has(p.id)?' active':''}" onclick="addToPOS('${p.id}')" title="${p.name}">
      <span class="sc-icon">${p.img?`<img src="${p.img}" style="width:16px;height:16px;border-radius:3px;object-fit:cover">`:(p.icon||'📦')}</span>
      <span>${p.name}</span>
      <span style="color:var(--accent2);font-weight:700;font-size:11px">${fmt(p.price)}</span>
    </div>`).join('');
}

// ══════════════════════════════════════
//  📊 CATEGORY PROFIT MARGIN CHART
// ══════════════════════════════════════
function showCategoryMarginChart(){
  // Calculate per-category: revenue, COGS, gross margin
  const catData={};
  DB.sales.forEach(s=>s.items?.forEach(i=>{
    const p=DB.products.find(x=>x.id===i.productId);if(!p)return;
    const cat=DB.cats.find(c=>c.id===p.cat);
    const key=cat?.name||'অন্যান্য';
    if(!catData[key]) catData[key]={rev:0,cogs:0,qty:0,icon:cat?.icon||'📦'};
    catData[key].rev+=i.price*i.qty;
    catData[key].cogs+=(p.cost||0)*i.qty;
    catData[key].qty+=i.qty;
  }));
  const entries=Object.entries(catData).map(([name,d])=>({
    name,icon:d.icon,rev:d.rev,cogs:d.cogs,qty:d.qty,
    profit:d.rev-d.cogs,
    margin:d.rev>0?(((d.rev-d.cogs)/d.rev)*100).toFixed(1):0
  })).sort((a,b)=>b.profit-a.profit);
  const maxProfit=Math.max(...entries.map(e=>e.profit),1);

  if(!entries.length){toast('যথেষ্ট বিক্রয় ডেটা নেই','warn');return;}

  openModal('📊 ক্যাটাগরি ভিত্তিক মুনাফা বিশ্লেষণ',`
    <div style="margin-bottom:12px;font-size:12px;color:var(--text2)">সর্বোচ্চ মুনাফার ক্যাটাগরি শীর্ষে</div>
    ${entries.map((e,i)=>`
      <div style="margin-bottom:14px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
          <span style="font-size:13px;font-weight:600">${i<3?['🥇','🥈','🥉'][i]:''} ${e.icon} ${e.name}</span>
          <div style="text-align:right">
            <span style="font-size:13px;font-weight:700;color:${e.profit>=0?'var(--success)':'var(--danger)'}">${fmt(e.profit)}</span>
            <span style="font-size:11px;color:var(--text2);margin-left:8px">${e.margin}% মার্জিন</span>
          </div>
        </div>
        <div class="cat-margin-bar">
          <div class="cat-margin-fill" style="width:${Math.max(4,(e.profit/maxProfit)*100)}%;background:${parseFloat(e.margin)>=30?'var(--success)':parseFloat(e.margin)>=15?'var(--accent2)':'var(--danger)'}"></div>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:10px;color:var(--text2);margin-top:2px">
          <span>বিক্রয়: ${fmt(e.rev)} | খরচ: ${fmt(e.cogs)}</span>
          <span>${e.qty} পিস বিক্রয়</span>
        </div>
      </div>`).join('')}
  `,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>
     <button class="btn btn-info" onclick="exportCatMarginCSV()">📥 এক্সপোর্ট</button>`);
  logActivity('📊','ক্যাটাগরি মার্জিন চার্ট দেখা হয়েছে');
}
function exportCatMarginCSV(){
  const rows=[['ক্যাটাগরি','বিক্রয়','খরচ','মুনাফা','মার্জিন%','পরিমাণ']];
  const catData={};
  DB.sales.forEach(s=>s.items?.forEach(i=>{
    const p=DB.products.find(x=>x.id===i.productId);if(!p)return;
    const cat=DB.cats.find(c=>c.id===p.cat)?.name||'অন্যান্য';
    if(!catData[cat]) catData[cat]={rev:0,cogs:0,qty:0};
    catData[cat].rev+=i.price*i.qty;catData[cat].cogs+=(p.cost||0)*i.qty;catData[cat].qty+=i.qty;
  }));
  Object.entries(catData).forEach(([name,d])=>{
    const profit=d.rev-d.cogs;
    const margin=d.rev>0?((profit/d.rev)*100).toFixed(1):'0';
    rows.push([name,d.rev.toFixed(2),d.cogs.toFixed(2),profit.toFixed(2),margin,d.qty]);
  });
  if(!Object.keys(catData).length){toast('কোনো বিক্রয় ডেটা নেই','warn');return;}
  _exportRows(rows,{file:`CategoryMargin-${today()}`,title:'ক্যাটাগরি অনুযায়ী মার্জিন',sum:['বিক্রয়','খরচ','মুনাফা','পরিমাণ']});
}

// ══════════════════════════════════════
//  🖨️ THERMAL RECEIPT (58mm / 80mm)
// ══════════════════════════════════════
function printThermalReceipt(sale,width='80mm'){
  if(!sale){toast('ডেটা পাওয়া যায়নি','danger');return;}
  const s=DB.settings;
  const mmWidth=width==='58mm'?'58mm':'80mm';
  const pxWidth=width==='58mm'?'220px':'302px';
  const items=sale.items.map(i=>`
    <div style="display:flex;justify-content:space-between;margin-bottom:2px">
      <span style="flex:1">${i.name}${i.qty>1?` x${i.qty}${i.unit?' '+i.unit:''}`:(i.unit&&i.unit!=='পিস'?` (${i.qty} ${i.unit})`:'')}</span>
      <span>${fmt(i.price*i.qty)}</span>
    </div>`).join('');
  const barcodeSvg=_renderBarcodeSVG(sale.id,{height:32,width:1.3,fontSize:9,margin:2});
  const html=`<!DOCTYPE html><html><head><meta charset="UTF-8">
<title>Receipt</title>
<style>
@page{size:${mmWidth} auto;margin:0}
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Courier New',monospace;font-size:12px;width:${pxWidth};padding:6px}
.center{text-align:center}.bold{font-weight:bold}.line{border-top:1px dashed #000;margin:5px 0}
.row{display:flex;justify-content:space-between}
.shop-name{font-size:15px;font-weight:bold;text-align:center;margin-bottom:2px}
.total{font-size:14px;font-weight:bold}
.barcode-wrap svg{max-width:100%;height:auto}
</style></head>
<body>
${s.logo?`<div class="center" style="margin-bottom:4px"><img src="${s.logo}" style="max-width:${mmWidth==='58mm'?'40px':'60px'};max-height:${mmWidth==='58mm'?'40px':'60px'}"></div>`:''}
<div class="shop-name">${s.name||'SuperShop'}</div>
<div class="center" style="font-size:10px">${s.addr||''}</div>
<div class="center" style="font-size:10px">📞 ${s.phone||''}</div>
<div class="line"></div>
<div class="row"><span>বিল: ${sale.id}</span><span>${new Date(sale.time).toLocaleDateString('bn-BD')}</span></div>
<div style="font-size:10px">${new Date(sale.time).toLocaleTimeString('bn-BD')}</div>
${sale.custName?`<div style="font-size:10px">কাস্টমার: ${sale.custName}${sale.custPhone?' — '+sale.custPhone:''}</div>`:''}
<div class="line"></div>
${items}
<div class="line"></div>
<div class="row"><span>সাবটোটাল</span><span>${fmt(sale.subtotal||sale.total)}</span></div>
${sale.discount>0?`<div class="row"><span>ছাড়</span><span>-${fmt(sale.discount)}</span></div>`:''}
${sale.tax>0?`<div class="row"><span>ট্যাক্স</span><span>${fmt(sale.tax)}</span></div>`:''}
<div class="line"></div>
<div class="row total"><span>মোট</span><span>${fmt(sale.total)}</span></div>
${sale.dueAmount>0?`<div class="row" style="color:#e94560;font-weight:bold"><span>📒 বাকি</span><span>${fmt(sale.dueAmount)}</span></div>`:''}
<div class="line"></div>
${(sale.splitCash>0||sale.splitMobile>0)?`
${sale.splitCash>0?`<div class="row"><span>💵 নগদ</span><span>${fmt(sale.splitCash)}</span></div>`:''}
${sale.splitMobile>0?`<div class="row"><span>📱 মোবাইল ব্যাংকিং</span><span>${fmt(sale.splitMobile)}</span></div>`:''}
`:`<div class="row"><span>পেমেন্ট</span><span>${sale.payment||'Cash'}</span></div>`}
${sale.staffName?`<div class="row"><span>বিক্রেতা</span><span>${sale.staffName}</span></div>`:''}
<div class="line"></div>
<div class="center" style="margin-top:4px">${s.receiptFooter?s.receiptFooter:'ধন্যবাদ! আবার আসবেন 🙏'}</div>
<div class="center barcode-wrap" style="margin-top:6px">${barcodeSvg}</div>
<script>window.addEventListener('load',()=>window.print())<\/script>
</body></html>`;
  const blob=new Blob([html],{type:'text/html;charset=utf-8'});
  const url=URL.createObjectURL(blob);
  const win=window.open(url,'_blank','width=400,height=600');
  setTimeout(()=>URL.revokeObjectURL(url),3000);
  toast(`🖨️ ${width} থার্মাল রিসিপ্ট প্রস্তুত`);
}

// POS-এ থার্মাল প্রিন্ট বাটন
function generateBillThermal58(){const sale=_buildSale();if(!sale)return;_commitSale(sale);setTimeout(()=>printThermalReceipt(sale,'58mm'),400);}
function generateBillThermal80(){const sale=_buildSale();if(!sale)return;_commitSale(sale);setTimeout(()=>printThermalReceipt(sale,'80mm'),400);}

// ══════════════════════════════════════
//  💳 SPLIT PAYMENT (নগদ + মোবাইল)
// ══════════════════════════════════════
let _splitMode=false;
function toggleSplitPayment(){
  _splitMode=!_splitMode;
  const wrap=$('splitPaymentWrap');
  if(wrap) wrap.style.display=_splitMode?'block':'none';
  const btn=$('splitPayBtn');
  if(btn){btn.textContent=_splitMode?'✕ Split বন্ধ':'💳 Split Payment';btn.style.color=_splitMode?'var(--danger)':'var(--text2)';}
  if(_splitMode) calcSplitRemaining();
}
function calcSplitRemaining(){
  const total=parseFloat(($('posTotal')||{textContent:'0'}).textContent.replace(/[^\d.]/g,''))||0;
  const cash=parseFloat(($('splitCash')||{value:0}).value)||0;
  const remaining=Math.max(0,total-cash);
  const rm=$('splitRemaining');if(rm) rm.textContent=fmt(remaining);
  const mm=$('splitMobile');if(mm&&!mm._manualEdit) mm.value=remaining>0?remaining.toFixed(2):'';
}

// ══════════════════════════════════════
//  ⚡ ONE-CLICK REPEAT LAST SALE
// ══════════════════════════════════════
function repeatLastSale(){
  const lastSale=DB.sales.find(s=>s.type==='offline');
  if(!lastSale||!lastSale.items?.length){toast('কোনো আগের বিল নেই','warn');return;}
  // Check stock availability
  const unavail=lastSale.items.filter(i=>{
    const p=DB.products.find(x=>x.id===i.productId);
    return p&&p.stock<i.qty;
  });
  if(unavail.length){toast(`স্টক কম: ${unavail.map(i=>i.name).join(', ')}`, 'warn');return;}
  // Load to POS
  clearPOS();
  lastSale.items.forEach(i=>{
    const p=DB.products.find(x=>x.id===i.productId);
    if(p&&p.stock>=i.qty){
      posBill.push({productId:i.productId,name:i.name,price:i.price,qty:i.qty,icon:p.icon||'📦',img:p.img||null,unit:i.unit||p.unit||'পিস'});
    }
  });
  if($('posCust')&&lastSale.custName&&lastSale.custName!=='সাধারণ কাস্টমার') $('posCust').value=lastSale.custName;
  if($('posCustPhone')&&lastSale.custPhone) $('posCustPhone').value=lastSale.custPhone;
  updatePosBill();renderPOS();
  toast(`⚡ আগের বিল লোড হয়েছে — ${lastSale.items.length}টি পণ্য`);
}

// ══════════════════════════════════════
//  🔢 POS DIRECT QTY INPUT
// ══════════════════════════════════════
function openQtyInputModal(pid){
  const p=DB.products.find(x=>x.id===pid);if(!p||p.stock<1) return;
  const existing=posBill.find(x=>x.productId===pid);
  const currentQty=existing?.qty||0;
  const isWeighted=['কেজি','কেজি.','কে.জি','kg','Kg','লিটার','লি.','গ্রাম','গ্রা.'].some(u=>(p.unit||'').includes(u));
  openModal(`🔢 পরিমাণ — ${p.name}`,`
    <div style="text-align:center;padding:8px 0">
      <div style="font-size:28px;margin-bottom:8px">${p.img?`<img src="${p.img}" style="width:60px;height:60px;border-radius:10px;object-fit:cover">`:(p.icon||'📦')}</div>
      <div style="font-size:14px;font-weight:600;color:var(--text);margin-bottom:4px">${p.name}</div>
      <div style="font-size:12px;color:var(--text2)">স্টক: ${p.stock} ${p.unit||'পিস'} | দাম: ${fmt(p.price)}</div>
    </div>
    <div class="form-group">
      <label>পরিমাণ (সর্বোচ্চ ${p.stock})${isWeighted?' — দশমিক চলবে (যেমন: ১.৫)':''}</label>
      <input id="directQtyInput" type="number" min="0" max="${p.stock}" step="${isWeighted?'0.01':'1'}" value="${currentQty||1}" style="text-align:center;font-size:28px;font-weight:800" autofocus>
    </div>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:4px">
      ${(isWeighted?[0.25,0.5,0.75,1,1.5,2,2.5,5]:[1,2,3,5,10,12,24,50]).map(n=>`<button onclick="$('directQtyInput').value=Math.min(${p.stock},${n})" style="background:var(--card2);border:1px solid var(--border);color:var(--text);padding:8px;border-radius:7px;cursor:pointer;font-size:13px;font-weight:600;font-family:inherit">${n}</button>`).join('')}
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-danger btn-sm" onclick="removePOS('${pid}');closeModal()" ${!currentQty?'style="display:none"':''}>🗑️ সরান</button>
     <button class="btn btn-primary" onclick="setDirectQty('${pid}')">✅ সেট করুন</button>`);
  setTimeout(()=>{const di=$('directQtyInput');if(di){di.focus();di.select();}},150);
}
function setDirectQty(pid){
  const qty=parseFloat(($('directQtyInput')||{value:1}).value)||0;
  const p=DB.products.find(x=>x.id===pid);if(!p)return;
  if(qty<=0){removePOS(pid);closeModal();return;}
  if(qty>p.stock){toast(`সর্বোচ্চ স্টক ${p.stock}`,'warn');return;}
  const existing=posBill.find(x=>x.productId===pid);
  if(existing) existing.qty=qty;
  else posBill.push({productId:pid,name:p.name,price:p.price,qty,icon:p.icon||'📦',img:p.img||null,unit:p.unit||'পিস'});
  updatePosBill();renderPOS();closeModal();
}

// ══════════════════════════════════════
//  🏷️ SHELF PRICE TAG PRINT
// ══════════════════════════════════════
function openPriceTagModal(){
  const prodOpts=DB.products.map(p=>`<option value="${p.id}">${p.name} — ${fmt(p.price)}</option>`).join('');
  openModal('🏷️ শেলফ মূল্য ট্যাগ প্রিন্ট',`
    <div class="form-group"><label>পণ্য বেছে নিন</label>
      <select id="ptg_prod" style="background:var(--card2);border:1px solid var(--border);color:var(--text);padding:8px;border-radius:8px;width:100%;font-family:inherit">${prodOpts}</select>
    </div>
    <div class="two-col">
      <div class="form-group"><label>ট্যাগ সংখ্যা</label><input id="ptg_count" type="number" value="4" min="1" max="50"></div>
      <div class="form-group"><label>ট্যাগ সাইজ</label>
        <select id="ptg_size" style="background:var(--card2);border:1px solid var(--border);color:var(--text);padding:8px;border-radius:8px;width:100%;font-family:inherit">
          <option value="small">ছোট (4×3cm)</option>
          <option value="medium" selected>মাঝারি (6×4cm)</option>
          <option value="large">বড় (8×5cm)</option>
        </select>
      </div>
    </div>
    <div class="form-group"><label>অতিরিক্ত টেক্সট (ঐচ্ছিক)</label><input id="ptg_extra" placeholder="যেমন: নতুন, বিশেষ অফার"></div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-primary" onclick="printPriceTags()">🖨️ প্রিন্ট করুন</button>`);
}
function printPriceTags(){
  const pid=($('ptg_prod')||{value:''}).value;
  const count=parseInt(($('ptg_count')||{value:4}).value)||4;
  const size=($('ptg_size')||{value:'medium'}).value;
  const extra=($('ptg_extra')||{value:''}).value;
  const p=DB.products.find(x=>x.id===pid);if(!p)return;
  const s=DB.settings;
  const dims={small:['90px','65px','11px','18px'],medium:['140px','95px','12px','22px'],large:['185px','125px','13px','28px']};
  const [w,h,fs,pfs]=dims[size]||dims.medium;
  const tagHtml=Array(count).fill(0).map(()=>`
    <div style="width:${w};height:${h};border:1.5px solid #333;border-radius:6px;padding:6px;display:inline-flex;flex-direction:column;justify-content:space-between;margin:4px;font-family:Arial;break-inside:avoid">
      <div style="font-size:${fs};color:#666;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${s.name||'SuperShop'}</div>
      <div style="font-size:${fs};font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${p.name}</div>
      ${extra?`<div style="font-size:10px;color:#e94560;font-weight:bold">${extra}</div>`:''}
      <div style="font-size:${pfs};font-weight:900;color:#e94560">${fmt(p.price)}<span style="font-size:${fs}"> / ${p.unit||'পিস'}</span></div>
      ${p.barcode?`<div style="font-size:9px;color:#999;font-family:'Courier New',monospace">${p.barcode}</div>`:''}
    </div>`).join('');
  const html=`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Price Tags</title>
<style>@page{margin:10mm}body{margin:0;padding:0}@media print{.no-print{display:none}}</style>
</head><body>
<div class="no-print" style="padding:10px;background:#f0f0f0;margin-bottom:10px;font-family:Arial;font-size:12px">
  ${count}টি মূল্য ট্যাগ — ${p.name} | <button onclick="window.print()">🖨️ প্রিন্ট করুন</button>
</div>
${tagHtml}
<script>window.addEventListener('load',()=>window.print())<\/script>
</body></html>`;
  const blob=new Blob([html],{type:'text/html;charset=utf-8'});
  const url=URL.createObjectURL(blob);
  window.open(url,'_blank');
  setTimeout(()=>URL.revokeObjectURL(url),3000);
  closeModal();toast(`🏷️ ${count}টি ট্যাগ প্রস্তুত`);
}

// ══════════════════════════════════════
//  📊 DASHBOARD COUNTER ANIMATION
// ══════════════════════════════════════
function animateCount(el,target,duration=600,prefix='',suffix=''){
  if(!el) return;
  const start=performance.now();
  const startVal=0;
  function step(now){
    const pct=Math.min((now-start)/duration,1);
    const ease=1-Math.pow(1-pct,3);
    const cur=Math.round(startVal+(target-startVal)*ease);
    el.textContent=prefix+cur.toLocaleString('bn-BD')+suffix;
    if(pct<1) requestAnimationFrame(step);
    else el.textContent=prefix+target.toLocaleString('bn-BD')+suffix;
  }
  requestAnimationFrame(step);
}
function animateMoney(el,target,duration=700){
  if(!el) return;
  const start=performance.now();
  function step(now){
    const pct=Math.min((now-start)/duration,1);
    const ease=1-Math.pow(1-pct,3);
    const cur=target*ease;
    el.textContent=fmt(cur);
    if(pct<1) requestAnimationFrame(step);
    else el.textContent=fmt(target);
  }
  requestAnimationFrame(step);
}

// ══════════════════════════════════════
//  📦 BATCH PRICE UPDATE
// ══════════════════════════════════════
function openBatchPriceModal(){
  if(!canDo('canBatchPrice')){toast('⛔ আপনার এই কাজের অনুমতি নেই','warn');return;}
  const catOpts=`<option value="">সব ক্যাটাগরি</option>`+DB.cats.map(c=>`<option value="${c.id}">${c.icon||''} ${c.name}</option>`).join('');
  openModal('📦 পণ্যের দাম একসাথে আপডেট',`
    <div style="background:var(--card2);border-radius:8px;padding:10px 12px;margin-bottom:12px;font-size:12px;color:var(--text2)">
      ⚠️ এই কাজটি অপরিবর্তনীয়। সাবধানে ব্যবহার করুন।
    </div>
    <div class="form-group"><label>ক্যাটাগরি ফিল্টার</label>
      <select id="bp_cat" style="background:var(--card2);border:1px solid var(--border);color:var(--text);padding:8px;border-radius:8px;width:100%;font-family:inherit">${catOpts}</select>
    </div>
    <div class="two-col">
      <div class="form-group"><label>পরিবর্তনের ধরন</label>
        <select id="bp_type" style="background:var(--card2);border:1px solid var(--border);color:var(--text);padding:8px;border-radius:8px;width:100%;font-family:inherit">
          <option value="pct_increase">% বৃদ্ধি করুন</option>
          <option value="pct_decrease">% কমিয়ে দিন</option>
          <option value="flat_increase">৳ বাড়ান</option>
          <option value="flat_decrease">৳ কমান</option>
          <option value="set_margin">মার্জিন % সেট করুন (cost থেকে)</option>
        </select>
      </div>
      <div class="form-group"><label>মান *</label>
        <input id="bp_value" type="number" min="0" placeholder="যেমন: 10">
      </div>
    </div>
    <div id="bp_preview" style="background:var(--card2);border-radius:8px;padding:10px;font-size:12px;color:var(--text2);margin-top:4px">প্রথমে মান দিন</div>
    <div class="form-group" style="margin-top:10px"><label>নিশ্চিতকরণ</label>
      <input id="bp_confirm" placeholder="নিশ্চিত করতে CONFIRM লিখুন">
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-danger" onclick="executeBatchPriceUpdate()">📦 দাম আপডেট করুন</button>`);
  // Live preview
  setTimeout(()=>{
    ['bp_type','bp_value','bp_cat'].forEach(id=>{
      const el=$(id);if(el) el.addEventListener('input',previewBatchUpdate);
    });
  },200);
}
function previewBatchUpdate(){
  const cat=($('bp_cat')||{value:''}).value;
  const type=($('bp_type')||{value:'pct_increase'}).value;
  const val=parseFloat(($('bp_value')||{value:0}).value)||0;
  const prev=$('bp_preview');if(!prev)return;
  let products=DB.products.filter(p=>!cat||p.cat===cat);
  if(!val||!products.length){prev.textContent='মান দিন';return;}
  const sample=products.slice(0,3);
  const lines=sample.map(p=>{
    let newPrice=p.price;
    if(type==='pct_increase') newPrice=p.price*(1+val/100);
    else if(type==='pct_decrease') newPrice=p.price*(1-val/100);
    else if(type==='flat_increase') newPrice=p.price+val;
    else if(type==='flat_decrease') newPrice=p.price-val;
    else if(type==='set_margin'&&p.cost) newPrice=p.cost/(1-val/100);
    newPrice=Math.max(0,Math.round(newPrice*100)/100);
    return `${p.name}: ${fmt(p.price)} → <b style="color:var(--accent2)">${fmt(newPrice)}</b>`;
  }).join('<br>');
  prev.innerHTML=`${products.length}টি পণ্য আপডেট হবে:<br>${lines}${products.length>3?`<br>...এবং আরও ${products.length-3}টি`:''}`;
}
function executeBatchPriceUpdate(){
  const confirmText=($('bp_confirm')||{value:''}).value.trim();
  if(confirmText!=='CONFIRM'){toast('CONFIRM লিখুন নিশ্চিতকরণ বক্সে','warn');return;}
  const cat=($('bp_cat')||{value:''}).value;
  const type=($('bp_type')||{value:'pct_increase'}).value;
  const val=parseFloat(($('bp_value')||{value:0}).value)||0;
  if(!val){toast('মান দিন','warn');return;}
  let count=0;
  DB.products.forEach(p=>{
    if(cat&&p.cat!==cat) return;
    let newPrice=p.price;
    if(type==='pct_increase') newPrice=p.price*(1+val/100);
    else if(type==='pct_decrease') newPrice=p.price*(1-val/100);
    else if(type==='flat_increase') newPrice=p.price+val;
    else if(type==='flat_decrease') newPrice=Math.max(0,p.price-val);
    else if(type==='set_margin'&&p.cost) newPrice=p.cost/(1-val/100);
    p.price=Math.max(0,Math.round(newPrice*100)/100);
    count++;
  });
  save(KEYS.products,DB.products);
  closeModal();renderProducts();renderShop();
  toast(`✅ ${count}টি পণ্যের দাম আপডেট হয়েছে`);
  logActivity('📦','Batch মূল্য আপডেট',`${count}টি পণ্য — ${type}: ${val}`);
  realtimeUpdate();
}

