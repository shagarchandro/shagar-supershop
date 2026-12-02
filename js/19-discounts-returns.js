// ══════════════════════════════════════
//  COUPONS
// ══════════════════════════════════════
if(!DB.settings.coupons) DB.settings.coupons=[];

function renderCoupons(){
  const tb=$('couponTableBody');if(!tb)return;
  const coupons=DB.settings.coupons||[];
  tb.innerHTML=coupons.length?coupons.map((c,i)=>`<tr>
    <td><code style="font-weight:700;color:var(--accent2)">${c.code}</code></td>
    <td style="font-weight:700;color:var(--success)">${c.type==='pct'?c.value+'%':fmt(c.value)}</td>
    <td><span class="badge badge-${c.type==='pct'?'info':'warn'}">${c.type==='pct'?'শতাংশ':'নির্দিষ্ট'}</span></td>
    <td>${c.limit||'∞'}</td>
    <td>${c.used||0}</td>
    <td style="display:flex;gap:4px">
      <button class="btn btn-warn btn-sm" onclick="openCouponModal(${i})">✏️</button>
      <button class="btn btn-danger btn-sm" onclick="deleteCoupon(${i})">🗑️</button>
    </td>
  </tr>`).join('')
  :'<tr><td colspan="6" style="text-align:center;color:var(--text2);padding:16px">কোনো কুপন নেই</td></tr>';
}

function openCouponModal(idx){
  const c=idx!=null?(DB.settings.coupons||[])[idx]:{};
  openModal(idx!=null?'কুপন সম্পাদনা':'নতুন কুপন',`
    <div class="form-group"><label>কুপন কোড *</label>
      <div style="display:flex;gap:8px">
        <input id="cp_code" value="${c?.code||''}" placeholder="যেমন: SAVE20" style="flex:1;text-transform:uppercase" oninput="this.value=this.value.toUpperCase()">
        <button type="button" class="btn btn-ghost btn-sm" onclick="$('cp_code').value='SAVE'+Math.floor(Math.random()*90+10)">⚡ তৈরি</button>
      </div>
    </div>
    <div class="two-col">
      <div class="form-group"><label>ছাড়ের পরিমাণ *</label><input id="cp_val" type="number" value="${c?.value||''}" min="0"></div>
      <div class="form-group"><label>ছাড়ের ধরন</label>
        <select id="cp_type">
          <option value="pct" ${c?.type==='pct'?'selected':''}>% শতাংশ</option>
          <option value="flat" ${c?.type==='flat'?'selected':''}>৳ নির্দিষ্ট</option>
        </select>
      </div>
    </div>
    <div class="form-group"><label>সর্বোচ্চ ব্যবহারের সীমা (0 = সীমাহীন)</label><input id="cp_limit" type="number" value="${c?.limit||0}" min="0"></div>
    <div class="form-group"><label>মেয়াদ শেষের তারিখ (ঐচ্ছিক)</label><input id="cp_exp" type="date" value="${c?.expiry||''}"></div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-primary" onclick="saveCoupon(${idx!=null?idx:'null'})">💾 সেভ করুন</button>`);
}

function saveCoupon(idx){
  const code=$('cp_code').value.trim().toUpperCase();
  const value=parseFloat($('cp_val').value);
  if(!code||isNaN(value)||value<=0){toast('কোড ও পরিমাণ দিন','warn');return;}
  if(!DB.settings.coupons) DB.settings.coupons=[];
  const entry={code,value,type:$('cp_type').value,limit:parseInt($('cp_limit').value)||0,expiry:$('cp_exp').value,used:0};
  if(idx!==null&&idx!==undefined&&idx!=='null'){
    entry.used=DB.settings.coupons[idx].used||0;
    DB.settings.coupons[idx]=entry;
  }else{
    // Check duplicate
    if(DB.settings.coupons.find(c=>c.code===code)){toast('এই কোড আগে থেকেই আছে','warn');return;}
    DB.settings.coupons.push(entry);
  }
  save(KEYS.settings,DB.settings);
  closeModal();renderCoupons();
  toast('কুপন সেভ হয়েছে ✅');
}

function deleteCoupon(idx){
  confirm2('এই কুপন মুছে ফেলবেন?',()=>{
    DB.settings.coupons.splice(idx,1);
    save(KEYS.settings,DB.settings);
    renderCoupons();toast('কুপন মুছে ফেলা হয়েছে','warn');
  });
}

function applyCoupon(){
  const code=($('couponInput')||{value:''}).value.trim().toUpperCase();
  const msgEl=$('couponMsg');
  if(!code){if(msgEl){msgEl.textContent='';} return;}
  const coupons=DB.settings.coupons||[];
  const c=coupons.find(x=>x.code===code);
  if(!c){
    if(msgEl){msgEl.textContent='❌ কুপন পাওয়া যায়নি';msgEl.style.color='var(--danger)';}
    window._appliedCoupon=null;updatePosTotals();return;
  }
  if(c.expiry&&new Date(c.expiry)<new Date()){
    if(msgEl){msgEl.textContent='❌ কুপনের মেয়াদ শেষ হয়েছে';msgEl.style.color='var(--danger)';}
    window._appliedCoupon=null;updatePosTotals();return;
  }
  if(c.limit>0&&(c.used||0)>=c.limit){
    if(msgEl){msgEl.textContent='❌ কুপনের ব্যবহারসীমা শেষ';msgEl.style.color='var(--danger)';}
    window._appliedCoupon=null;updatePosTotals();return;
  }
  window._appliedCoupon=c;
  if(msgEl){msgEl.textContent=`✅ কুপন প্রয়োগ — ${c.type==='pct'?c.value+'% ছাড়':fmt(c.value)+' ছাড়'}`;msgEl.style.color='var(--success)';}
  updatePosTotals();
  toast(`🎟️ "${code}" কুপন প্রয়োগ হয়েছে`);
}

// ══════════════════════════════════════
//  📐 AUTO DISCOUNT RULES (tiered, based on bill subtotal)
// ══════════════════════════════════════
if(!DB.settings.discountRules) DB.settings.discountRules=[];
function renderDiscountRules(){
  const tb=$('discRuleTableBody');if(!tb)return;
  const list=DB.settings.discountRules||[];
  tb.innerHTML=list.length?list.map((r,i)=>`<tr>
    <td style="font-weight:600">${r.name}</td>
    <td>${fmt(r.minAmount)}+</td>
    <td>${r.discType==='pct'?r.discValue+'%':fmt(r.discValue)}</td>
    <td>${r.active!==false?'<span class="badge badge-success">✓ চালু</span>':'<span class="badge badge-gray">বন্ধ</span>'}</td>
    <td style="display:flex;gap:4px">
      <button class="btn btn-warn btn-sm" onclick="openDiscountRuleModal(${i})">✏️</button>
      <button class="btn btn-danger btn-sm" onclick="deleteDiscountRule(${i})">🗑️</button>
    </td>
  </tr>`).join('')
  :'<tr><td colspan="5" style="text-align:center;color:var(--text2);padding:16px">কোনো অটো ডিসকাউন্ট রুল নেই</td></tr>';
}
function openDiscountRuleModal(idx){
  const r=idx!=null&&idx!==undefined?(DB.settings.discountRules||[])[idx]:{};
  openModal(idx!=null?'✏️ রুল সম্পাদনা':'➕ নতুন অটো ডিসকাউন্ট রুল',`
    <div class="form-group"><label>রুলের নাম *</label><input id="dr_name" value="${r?.name||''}" placeholder="যেমন: বাল্ক ক্রয় ছাড়"></div>
    <div class="two-col">
      <div class="form-group"><label>ন্যূনতম বিল (৳) *</label><input id="dr_min" type="number" min="0" value="${r?.minAmount||''}"></div>
      <div class="form-group"><label>অবস্থা</label>
        <select id="dr_active"><option value="1" ${r?.active!==false?'selected':''}>✓ চালু</option><option value="0" ${r?.active===false?'selected':''}>বন্ধ</option></select>
      </div>
    </div>
    <div class="two-col">
      <div class="form-group"><label>ছাড়ের পরিমাণ *</label><input id="dr_value" type="number" min="0" value="${r?.discValue||''}"></div>
      <div class="form-group"><label>ধরন</label>
        <select id="dr_type"><option value="pct" ${r?.discType==='pct'?'selected':''}>শতাংশ (%)</option><option value="flat" ${r?.discType==='flat'?'selected':''}>নির্দিষ্ট টাকা (৳)</option></select>
      </div>
    </div>
    <div style="font-size:11px;color:var(--text2);background:var(--card2);padding:8px 10px;border-radius:7px">
      ℹ️ POS-এ বিলের সাবটোটাল ন্যূনতম পরিমাণ ছাড়ালে সবচেয়ে বেশি সুবিধাজনক রুলটি স্বয়ংক্রিয়ভাবে প্রয়োগ হবে (ক্যাশিয়ার ম্যানুয়ালি ছাড় না দিলে)।
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-primary" onclick="saveDiscountRule(${idx!=null?idx:'null'})">💾 সেভ</button>`);
}
function saveDiscountRule(idx){
  const name=($('dr_name')||{value:''}).value.trim();
  const minAmount=parseFloat(($('dr_min')||{value:0}).value)||0;
  const discValue=parseFloat(($('dr_value')||{value:0}).value)||0;
  const discType=($('dr_type')||{value:'pct'}).value;
  const active=($('dr_active')||{value:'1'}).value==='1';
  if(!name||discValue<=0){toast('নাম ও ছাড়ের পরিমাণ দিন','warn');return;}
  const entry={name,minAmount,discValue,discType,active};
  if(!DB.settings.discountRules) DB.settings.discountRules=[];
  if(idx!==null&&idx!==undefined&&idx!=='null') DB.settings.discountRules[idx]=entry;
  else DB.settings.discountRules.push(entry);
  save(KEYS.settings,DB.settings);
  closeModal();renderDiscountRules();
  toast('✅ ডিসকাউন্ট রুল সেভ হয়েছে');
  logActivity('📐','ডিসকাউন্ট রুল আপডেট',name);
}
function deleteDiscountRule(idx){
  confirm2('এই রুল মুছে ফেলবেন?',()=>{
    DB.settings.discountRules.splice(idx,1);
    save(KEYS.settings,DB.settings);renderDiscountRules();
    toast('মুছে ফেলা হয়েছে','warn');
  });
}
function getBestDiscountRule(subtotal){
  const rules=(DB.settings.discountRules||[]).filter(r=>r.active!==false&&subtotal>=r.minAmount);
  if(!rules.length) return null;
  // Pick the rule giving the biggest actual discount amount
  let best=null,bestAmt=0;
  rules.forEach(r=>{
    const amt=r.discType==='pct'?subtotal*r.discValue/100:r.discValue;
    if(amt>bestAmt){bestAmt=amt;best=r;}
  });
  return best;
}
// Applies/removes the auto discount rule into discInput, without touching a manually-entered value.
window._autoDiscRuleName=null;
function applyAutoDiscountRule(subtotal){
  const di=$('discInput'),dt=$('discType');
  if(!di||!dt) return;
  const manuallySet=di.dataset.manual==='1';
  const rule=getBestDiscountRule(subtotal);
  if(manuallySet){
    // User is controlling the discount manually — don't override.
    return;
  }
  if(rule){
    di.value=rule.discValue;
    dt.value=rule.discType;
    window._autoDiscRuleName=rule.name;
  }else if(window._autoDiscRuleName){
    // Previously auto-applied but no longer qualifies
    di.value='0';
    window._autoDiscRuleName=null;
  }
}

// ══════════════════════════════════════
//  POS HOLD/RECALL BILL
// ══════════════════════════════════════
let _heldBills=JSON.parse(localStorage.getItem('ss_held_bills')||'[]');

function holdBill(){
  if(!posBill.length){toast('বিলে কোনো পণ্য নেই','warn');return;}
  const held={id:`HOLD-${Date.now()}`,items:[...posBill],cust:($('posCust')||{value:''}).value,phone:($('posCustPhone')||{value:''}).value,note:($('posNote')||{value:''}).value,payment:_posPayment,time:new Date().toLocaleTimeString('bn-BD',{hour:'2-digit',minute:'2-digit'})};
  _heldBills.push(held);
  localStorage.setItem('ss_held_bills',JSON.stringify(_heldBills));
  updateHeldCount();
  clearPOS();
  toast(`⏸️ বিল হোল্ড করা হয়েছে — ${held.items.length}টি পণ্য`);
}

function updateHeldCount(){
  const hc=$('heldCount');if(hc) hc.textContent=_heldBills.length;
  const hb=$('heldBillsBtn');
  if(hb) hb.style.color=_heldBills.length>0?'var(--warning)':'var(--text2)';
}

function showHeldBills(){
  if(!_heldBills.length){toast('কোনো হোল্ড বিল নেই','warn');return;}
  openModal('📂 হোল্ড করা বিল',
    _heldBills.map((h,i)=>`
      <div style="background:var(--card2);border:1px solid var(--border);border-radius:9px;padding:12px;margin-bottom:8px;display:flex;align-items:center;gap:10px">
        <div style="flex:1">
          <div style="font-weight:600;font-size:13px">${h.cust||'সাধারণ কাস্টমার'}</div>
          <div style="font-size:12px;color:var(--text2)">${h.items.length}টি পণ্য • ${h.time}</div>
          <div style="font-size:11px;color:var(--text2)">${h.items.map(x=>x.name).join(', ').slice(0,50)}</div>
        </div>
        <div style="display:flex;gap:5px">
          <button class="btn btn-success btn-sm" onclick="recallBill(${i})">▶️ চালু করুন</button>
          <button class="btn btn-danger btn-sm" onclick="deleteHeld(${i})">🗑️</button>
        </div>
      </div>`).join(''),
    `<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>`);
}

function recallBill(idx){
  const h=_heldBills[idx];if(!h)return;
  if(posBill.length>0){
    confirm2('বর্তমান বিল সরিয়ে হোল্ড বিল চালু করবেন?\n\nবর্তমান বিলের পণ্যগুলো বাদ যাবে।',()=>_recallBillApply(idx),'হ্যাঁ, চালু করুন','btn-primary',{icon:'▶️'});
    return;
  }
  _recallBillApply(idx);
}
function _recallBillApply(idx){
  const h=_heldBills[idx];if(!h)return;
  posBill=[...h.items];
  if($('posCust')) $('posCust').value=h.cust||'';
  if($('posCustPhone')) $('posCustPhone').value=h.phone||'';
  if($('posNote')) $('posNote').value=h.note||'';
  selectPayment(h.payment||'Cash',document.querySelector(`.pay-method-btn[onclick*="${h.payment||'Cash'}"]`));
  _heldBills.splice(idx,1);
  localStorage.setItem('ss_held_bills',JSON.stringify(_heldBills));
  updateHeldCount();
  closeModal();updatePosBill();renderPOS();
  toast('▶️ হোল্ড বিল চালু হয়েছে');
}

function deleteHeld(idx){
  _heldBills.splice(idx,1);
  localStorage.setItem('ss_held_bills',JSON.stringify(_heldBills));
  updateHeldCount();
  closeModal();
  toast('হোল্ড বিল মুছে ফেলা হয়েছে','warn');
}

// ══════════════════════════════════════
//  BULK CSV IMPORT / EXPORT PRODUCTS
// ══════════════════════════════════════
function bulkImportCSV(){
  openModal('📥 CSV থেকে পণ্য আমদানি',`
    <div style="background:var(--card2);border:1px solid var(--border);border-radius:9px;padding:12px;margin-bottom:12px;font-size:12px;color:var(--text2);line-height:1.8">
      <b style="color:var(--text)">CSV ফরম্যাট:</b><br>
      নাম, ক্যাটাগরি, দাম, ক্রয়দাম, স্টক, একক, বারকোড<br>
      <code style="font-size:10px;color:var(--accent2)">পণ্য১, Electronics, 500, 350, 20, পিস, BC001</code>
    </div>
    <div class="form-group"><label>CSV ফাইল নির্বাচন করুন</label><input type="file" id="csvImportFile" accept=".csv,.txt" style="background:var(--card2);border:1px solid var(--border);color:var(--text);padding:8px;border-radius:8px;width:100%"></div>
    <div id="csvPreview" style="font-size:12px;color:var(--text2);margin-top:8px"></div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-primary" onclick="processCSVImport()">📥 আমদানি করুন</button>`);
  setTimeout(()=>{
    const fi=$('csvImportFile');
    if(fi) fi.addEventListener('change',e=>{
      const f=e.target.files[0];if(!f)return;
      const r=new FileReader();
      r.onload=ev=>{
        const lines=ev.target.result.split('\n').filter(l=>l.trim()).slice(0,5);
        $('csvPreview').innerHTML=`<b style="color:var(--text)">প্রিভিউ (প্রথম ৫ লাইন):</b><br>`+lines.map(l=>`<div style="padding:2px 0;border-bottom:1px solid var(--border)">${l}</div>`).join('');
      };r.readAsText(f);
    });
  },200);
}

// ── Robust CSV line parser (handles quoted fields with embedded commas) ──
function _parseCSVLine(line){
  const result=[];
  let cur='',inQuotes=false;
  for(let i=0;i<line.length;i++){
    const ch=line[i];
    if(inQuotes){
      if(ch==='"'){
        if(line[i+1]==='"'){cur+='"';i++;}
        else inQuotes=false;
      }else cur+=ch;
    }else{
      if(ch==='"') inQuotes=true;
      else if(ch===','){result.push(cur);cur='';}
      else cur+=ch;
    }
  }
  result.push(cur);
  return result.map(s=>s.trim());
}
function processCSVImport(){
  const fi=$('csvImportFile');
  if(!fi||!fi.files[0]){toast('ফাইল নির্বাচন করুন','warn');return;}
  const r=new FileReader();
  r.onload=e=>{
    // Strip UTF-8 BOM if present (common when the CSV was exported from Excel/this app)
    const raw=String(e.target.result).replace(/^\uFEFF/,'');
    let lines=raw.split(/\r?\n/).filter(l=>l.trim());
    // Auto-skip header row if it looks like our template header
    if(lines.length&&/^["]?নাম["]?\s*,/.test(lines[0])) lines=lines.slice(1);
    let added=0,errors=0,catsCreated=0;
    lines.forEach(line=>{
      const cols=_parseCSVLine(line);
      if(cols.length<3)return;
      const [name,catName,priceStr,costStr,stockStr,unit,barcode]=cols;
      const price=parseFloat(priceStr)||0;
      const cost=parseFloat(costStr)||0;
      const stock=parseInt(stockStr)||0;
      if(!name||!price){errors++;return;}
      let cat=catName?DB.cats.find(c=>c.name.toLowerCase()===catName.toLowerCase()):null;
      if(!cat&&catName){
        cat={id:`c${uid()}`,name:catName,icon:'🏷️',color:'#e94560'};
        DB.cats.push(cat);catsCreated++;
      }
      if(!cat) cat=DB.cats[0];
      if(!DB.products.find(p=>p.barcode===barcode&&barcode)){
        DB.products.push({id:`p${uid()}`,name,cat:cat?.id||'',price,cost,stock,unit:unit||'পিস',barcode:barcode||'',icon:'📦',img:null,desc:''});
        added++;
      }else{errors++;}
    });
    if(catsCreated) save(KEYS.cats,DB.cats);
    save(KEYS.products,DB.products);
    closeModal();renderProducts();renderCats();renderShop();
    toast(`✅ ${added}টি পণ্য আমদানি হয়েছে${catsCreated?`, ${catsCreated}টি নতুন ক্যাটাগরি তৈরি হয়েছে`:''}${errors>0?` (${errors}টি বাদ — দাম/নাম/ডুপ্লিকেট বারকোড)`:''}`);
    logActivity('📥','CSV আমদানি',`${added}টি পণ্য যোগ হয়েছে`);
    realtimeUpdate();
  };
  r.readAsText(fi.files[0]);
}

function exportProductsCSV(){
  if(!DB.products.length){toast('কোনো পণ্য নেই','warn');return;}
  const rows=[['নাম','ক্যাটাগরি','বিক্রয়দাম','ক্রয়দাম','স্টক','একক','বারকোড']];
  DB.products.forEach(p=>{
    const cat=DB.cats.find(c=>c.id===p.cat);
    rows.push([p.name,cat?.name||'',(+p.price||0).toFixed(2),(+p.cost||0).toFixed(2),p.stock,p.unit||'পিস',p.barcode||'']);
  });
  _exportRows(rows,{file:`Products-${today()}`,title:'পণ্য তালিকা'});
}

// ══════════════════════════════════════
//  RETURN / REFUND
// ══════════════════════════════════════
function openRefundModal(saleId){
  if(!canDo('canRefund')){toast('⛔ আপনার রিফান্ড করার অনুমতি নেই','warn');return;}
  const s=DB.sales.find(x=>x.id===saleId);if(!s)return;
  openModal('↩️ রিটার্ন / রিফান্ড',`
    <div style="background:var(--card2);border-radius:9px;padding:10px;margin-bottom:12px">
      <div style="font-size:12px;font-weight:600">বিল: ${s.id} | ${s.custName||'সাধারণ'} | ${fmt(s.total)}</div>
    </div>
    <div class="form-group"><label>রিটার্নের কারণ</label>
      <select id="rf_reason">
        <option>পণ্য ক্ষতিগ্রস্ত</option>
        <option>ভুল পণ্য</option>
        <option>কাস্টমার পরিবর্তন মন</option>
        <option>মেয়াদ উত্তীর্ণ</option>
        <option>অন্যান্য</option>
      </select>
    </div>
    <div class="form-group"><label>রিফান্ড পরিমাণ (৳)</label>
      <input id="rf_amount" type="number" value="${s.total.toFixed(2)}" max="${s.total}">
    </div>
    <div class="form-group"><label>নোট</label><input id="rf_note" placeholder="অতিরিক্ত তথ্য"></div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-danger" onclick="processRefund('${saleId}')">↩️ রিটার্ন নিশ্চিত করুন</button>`);
}

function processRefund(saleId){
  const s=DB.sales.find(x=>x.id===saleId);if(!s)return;
  const amount=parseFloat($('rf_amount').value)||0;
  const reason=$('rf_reason').value;
  const note=$('rf_note').value;
  if(amount<=0||amount>s.total){toast('সঠিক পরিমাণ দিন','warn');return;}
  // PIN-protected confirmation (refund money-back action)
  const doRefund=()=>{
    // Restore stock
    s.items.forEach(item=>{
      const p=DB.products.find(x=>x.id===item.productId);
      if(p) p.stock+=item.qty;
    });
    save(KEYS.products,DB.products);
    // Mark sale as refunded
    s.refunded=true;s.refundAmount=amount;s.refundReason=reason;s.refundNote=note;s.refundTime=new Date().toISOString();
    save(KEYS.sales,DB.sales);
    // Add expense entry for refund
    DB.expenses.unshift({id:`e${uid()}`,title:`রিফান্ড — ${s.id}`,cat:'Other',amount,date:today(),note:`${reason}${note?' | '+note:''}`});
    save(KEYS.expenses,DB.expenses);
    closeModal();renderSales();
    addNotif('↩️ রিটার্ন প্রসেস','বিল '+saleId+' — '+fmt(amount)+' রিফান্ড','warn');
    logActivity('↩️','রিটার্ন প্রসেস',`${saleId} — ${fmt(amount)}`);
    toast('↩️ রিটার্ন সম্পন্ন হয়েছে');realtimeUpdate();
  };
  if(DB.voidPin){
    confirmWithPin(`${fmt(amount)} রিফান্ড নিশ্চিত করতে PIN দিন`,doRefund);
  }else{
    doRefund();
  }
}

// ══════════════════════════════════════
//  CUSTOMER PURCHASE HISTORY (in customer modal)
// ══════════════════════════════════════
function viewCustHistory(idx){
  const c=(window._custList||[])[idx];if(!c)return;
  const orders=[...DB.orders,...DB.sales].filter(o=>
    (o.custPhone&&o.custPhone===c.phone)||(o.custName===c.name)
  ).sort((a,b)=>new Date(b.time)-new Date(a.time)).slice(0,15);
  const total=orders.reduce((s,o)=>s+o.total,0);
  const custDue=orders.reduce((s,o)=>s+(o.dueAmount||0),0);
  openModal(`📋 ${c.name}-এর ক্রয় ইতিহাস`,`
    ${custDue>0?`<div style="background:rgba(255,77,109,.1);border:1px solid var(--danger);border-radius:8px;padding:10px 14px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center">
      <span style="font-size:13px;color:var(--danger);font-weight:600">📒 মোট বাকি আছে</span>
      <span style="font-size:16px;font-weight:800;color:var(--danger)">${fmt(custDue)}</span>
    </div>`:''}
    <div style="display:flex;gap:12px;margin-bottom:14px;flex-wrap:wrap">
      <div style="background:var(--card2);border-radius:8px;padding:10px 14px;flex:1;min-width:100px">
        <div style="font-size:11px;color:var(--text2)">মোট ক্রয়</div>
        <div style="font-size:18px;font-weight:800;color:var(--success)">${fmt(total)}</div>
      </div>
      <div style="background:var(--card2);border-radius:8px;padding:10px 14px;flex:1;min-width:100px">
        <div style="font-size:11px;color:var(--text2)">অর্ডার সংখ্যা</div>
        <div style="font-size:18px;font-weight:800;color:var(--info)">${orders.length}</div>
      </div>
      <div style="background:var(--card2);border-radius:8px;padding:10px 14px;flex:1;min-width:100px">
        <div style="font-size:11px;color:var(--text2)">গড় অর্ডার</div>
        <div style="font-size:18px;font-weight:800">${orders.length?fmt(total/orders.length):'৳0'}</div>
      </div>
    </div>
    ${orders.map(o=>`
      <div style="background:var(--card2);border:1px solid var(--border);border-radius:8px;padding:10px;margin-bottom:7px;display:flex;justify-content:space-between;align-items:center;gap:8px">
        <div>
          <div style="font-size:12px;font-weight:600;color:var(--text)">${o.id}</div>
          <div style="font-size:11px;color:var(--text2)">${new Date(o.time).toLocaleDateString('bn-BD')} • ${o.items?.length||0}টি পণ্য</div>
        </div>
        <div style="text-align:right">
          <div style="font-weight:700;color:var(--accent2)">${fmt(o.total)}</div>
          ${o.dueAmount>0?`<span class="badge badge-danger" style="font-size:10px">📒 বাকি ${fmt(o.dueAmount)}</span>`:statusBadge(o.status)}
        </div>
      </div>`).join('')||'<div style="text-align:center;color:var(--text2);padding:16px">কোনো ক্রয় নেই</div>'}
  `,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>
     <button class="btn btn-whatsapp btn-sm" onclick="closeModal()">📱 WhatsApp</button>`);
}

// ══════════════════════════════════════
//  UPDATE COUPON IN POS TOTALS
// ══════════════════════════════════════
// Patch updatePosTotals to include coupon
const _origUpdatePosTotals=updatePosTotals;
updatePosTotals=function(){
  _origUpdatePosTotals();
  // Apply coupon on top of existing discount
  const c=window._appliedCoupon;
  if(!c) return;
  const sub=posBill.reduce((s,i)=>s+i.price*i.qty,0);
  const dv=parseFloat(($('discInput')||{value:0}).value)||0;
  const dt=($('discType')||{value:'pct'}).value;
  const baseDisc=dt==='pct'?sub*dv/100:Math.min(dv,sub);
  const afterDisc=sub-baseDisc;
  const couponDisc=c.type==='pct'?afterDisc*c.value/100:Math.min(c.value,afterDisc);
  const tax=(afterDisc-couponDisc)*taxRate()/100;
  const total=afterDisc-couponDisc+tax;
  const pd=$('posDisc');
  if(pd) pd.textContent=`-${fmt(baseDisc+couponDisc)} 🎟️`;
  const pt=$('posTotal');
  if(pt) pt.textContent=fmt(total);
  const ptax=$('posTax');
  if(ptax) ptax.textContent=fmt(tax);
};

