// ══════════════════════════════════════
//  PRODUCTS
// ══════════════════════════════════════
let prodPage=1;const PERPAGE=10;

// ── পণ্যের মেয়াদ উত্তীর্ণ তারিখ ট্র্যাকিং ──
function getExpiryStatus(expiryDate){
  if(!expiryDate) return null;
  const today=new Date();today.setHours(0,0,0,0);
  const exp=new Date(expiryDate);
  const daysLeft=Math.round((exp-today)/86400000);
  if(daysLeft<0) return{level:'danger',label:`⛔ মেয়াদ উত্তীর্ণ`,daysLeft};
  if(daysLeft===0) return{level:'danger',label:`⛔ আজই শেষ`,daysLeft};
  if(daysLeft<=7) return{level:'danger',label:`⏳ ${daysLeft} দিন বাকি`,daysLeft};
  if(daysLeft<=30) return{level:'warn',label:`⏳ ${daysLeft} দিন বাকি`,daysLeft};
  return null; // not urgent enough to flag
}

function getExpiringProducts(daysAhead=30){
  return DB.products
    .filter(p=>p.expiryDate)
    .map(p=>({...p,_exp:getExpiryStatus(p.expiryDate)}))
    .filter(p=>p._exp&&p._exp.daysLeft<=daysAhead)
    .sort((a,b)=>a._exp.daysLeft-b._exp.daysLeft);
}

function showExpiringProducts(){
  const list=getExpiringProducts(60);
  openModal('📦 মেয়াদ উত্তীর্ণের তালিকা',`
    ${list.length?list.map(p=>`
      <div style="display:flex;align-items:center;gap:10px;background:var(--card2);border:1px solid var(--border);border-radius:9px;padding:10px 12px;margin-bottom:7px">
        <span style="font-size:22px">${p.icon||'📦'}</span>
        <div style="flex:1">
          <div style="font-size:13px;font-weight:600;color:var(--text)">${p.name}</div>
          <div style="font-size:11px;color:var(--text2)">স্টক: ${p.stock} ${p.unit||'পিস'} | মেয়াদ: ${new Date(p.expiryDate).toLocaleDateString('bn-BD')}</div>
        </div>
        <span class="badge badge-${p._exp.level}">${p._exp.label}</span>
      </div>`).join('')
    :'<div style="text-align:center;color:var(--text2);padding:20px">৬০ দিনের মধ্যে মেয়াদ উত্তীর্ণ হবে এমন কোনো পণ্য নেই ✅</div>'}
  `,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>
     <button class="btn btn-primary" onclick="closeModal();showPage('products',document.querySelector('.sidebar-item[onclick*=products]'))">পণ্য ব্যবস্থাপনায় যান</button>`);
}

// ══════════════════════════════════════
//  📦 REORDER SUGGESTIONS (based on low stock + sales velocity)
// ══════════════════════════════════════
function getReorderSuggestions(){
  const lowItems=DB.products.filter(p=>isLowOrOutStock(p));
  const cutoff=new Date(Date.now()-30*86400000).toISOString();
  return lowItems.map(p=>{
    let sold=0;
    (DB.sales||[]).forEach(s=>{
      if(s.time>=cutoff){
        const item=s.items.find(i=>i.productId===p.id);
        if(item) sold+=item.qty;
      }
    });
    const dailyAvg=sold/30;
    const threshold=_lowStockThreshold(p);
    const suggestedQty=Math.max(Math.ceil(dailyAvg*14),Math.ceil(threshold*2-p.stock),5);
    return {...p,dailyAvg,suggestedQty};
  }).sort((a,b)=>b.dailyAvg-a.dailyAvg);
}
function showReorderSuggestions(){
  const list=getReorderSuggestions();
  openModal('📦 রিঅর্ডার সাজেশন',`
    <p style="font-size:11px;color:var(--text2);margin-bottom:10px">গত ৩০ দিনের বিক্রয়ের গড় হিসাব করে কম স্টকের পণ্যের জন্য পরিমাণ সাজেস্ট করা হয়েছে।</p>
    ${list.length?list.map(p=>`
      <div style="display:flex;align-items:center;gap:10px;background:var(--card2);border:1px solid var(--border);border-radius:9px;padding:10px 12px;margin-bottom:7px">
        <span style="font-size:22px">${p.icon||'📦'}</span>
        <div style="flex:1">
          <div style="font-size:13px;font-weight:600;color:var(--text)">${p.name}</div>
          <div style="font-size:11px;color:var(--text2)">বর্তমান স্টক: ${p.stock} ${p.unit||'পিস'} ${p.dailyAvg>0?`| দৈনিক গড় বিক্রয়: ${p.dailyAvg.toFixed(1)}`:'| বিক্রয়ের তথ্য নেই'}</div>
          <div style="font-size:11px;color:var(--accent2);font-weight:600">সাজেস্টেড অর্ডার: ${p.suggestedQty} ${p.unit||'পিস'}</div>
        </div>
        <button class="btn btn-success btn-sm" onclick="closeModal();openGRNModal([{pid:'${p.id}',name:'${p.name.replace(/'/g,"\\'")}',qty:${p.suggestedQty},cost:${p.cost||0},unit:'${p.unit||'পিস'}'}])">📦 GRN তৈরি</button>
      </div>`).join('')
    :'<div style="text-align:center;color:var(--text2);padding:20px">এই মুহূর্তে কোনো পণ্যের রিঅর্ডার প্রয়োজন নেই ✅</div>'}
  `,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>`);
}

let _prodSelected=new Set();
function renderProducts(){
  const q=($('prodSearch')||{value:''}).value.toLowerCase();
  const cat=($('prodCatFilter')||{value:''}).value;
  const statusF=($('prodStatusFilter')||{value:'active'}).value;
  populateCatFilters();
  const list=DB.products.filter(p=>{
    const isActive=p.active!==false;
    const statusMatch=statusF==='all'||(statusF==='active'?isActive:!isActive);
    return(!q||p.name.toLowerCase().includes(q))&&(!cat||p.cat===cat)&&statusMatch;
  });
  const pages=Math.max(1,Math.ceil(list.length/PERPAGE));
  if(prodPage>pages)prodPage=1;
  const slice=list.slice((prodPage-1)*PERPAGE,prodPage*PERPAGE);
  const body=$('productsBody');
  body.innerHTML=slice.map((p,i)=>{
    const c=DB.cats.find(x=>x.id===p.cat)||{};
    const low=isLowOrOutStock(p);
    const expInfo=getExpiryStatus(p.expiryDate);
    const reorderAlert=p.reorderLevel>0&&p.stock<=p.reorderLevel;
    return`<tr class="${low?'low-stock':''}" style="${p.active===false?'opacity:.55':''}">
      <td><input type="checkbox" class="prod-chk" value="${p.id}" ${_prodSelected.has(p.id)?'checked':''} onchange="toggleProductSelect('${p.id}',this)"></td>
      <td>${(prodPage-1)*PERPAGE+i+1}</td>
      <td><span style="margin-right:6px">${p.icon||'📦'}</span>${p.name}${p.active===false?`<span class="badge badge-gray" style="margin-left:6px;font-size:10px">🗄️ আর্কাইভড</span>`:''}${expInfo?`<span class="badge badge-${expInfo.level}" style="margin-left:6px;font-size:10px">${expInfo.label}</span>`:''}${reorderAlert?`<span class="reorder-badge" style="margin-left:6px">📦 রিঅর্ডার</span>`:''}</td>
      <td class="hide-xs">${c.icon||''} ${c.name||'—'}${p.supplierId?`<br><span style="font-size:9px;color:var(--text2)">🏭 ${p.supplierId}</span>`:''}</td>
      <td class="hide-xs"><code style="font-size:11px;color:var(--text2)">${p.barcode||'—'}</code></td>
      <td>${fmt(p.price)}<br><span style="font-size:10px;color:var(--text2)">${p.unit||'পিস'}</span></td>
      <td class="hide-xs">${p.cost?`<span style="font-size:11px;color:${p.price>p.cost?'var(--success)':'var(--danger)'};font-weight:600">${p.price>p.cost?'+':''} ${(((p.price-p.cost)/p.price)*100).toFixed(0)}%</span>`:'<span style="color:var(--text2);font-size:11px">—</span>'}</td>
      <td>
        <span class="badge badge-${p.stock===0?'danger':low?'warn':'success'}">
          ${p.stock===0?'⛔ শেষ':p.stock+(low?' ⚠️':'')}
        </span>
      </td>
      <td style="display:flex;gap:4px;flex-wrap:wrap">
        ${canDo('canEditProduct')?`<button class="btn btn-warn btn-sm" onclick="openProductModal('${p.id}')">✏️</button>`:''}
        ${canDo('canGRN')?`<button class="btn btn-info btn-sm" onclick="quickRestock('${p.id}')" title="স্টক যোগ">📦+</button>`:''}
        <button class="btn btn-ghost btn-sm" onclick="showStockHistory('${p.id}')" title="স্টক ইতিহাস">📜</button>
        ${p.priceHistory?.length?`<button class="btn btn-ghost btn-sm" onclick="showPriceHistory('${p.id}')" title="মূল্য পরিবর্তনের ইতিহাস">📈</button>`:''}
        <button class="btn btn-ghost btn-sm" onclick="showProductQR('${p.id}')" title="QR Code">🔳</button>
        ${canDo('canEditProduct')?`<button class="btn btn-ghost btn-sm" onclick="openVariantModal('${p.id}')" title="ভ্যারিয়েন্ট (রঙ/সাইজ)"${p.variants?.length?` style="color:var(--accent2)"`:''}>🗃️${p.variants?.length?`<b style="font-size:9px;background:var(--accent);color:#fff;border-radius:99px;padding:0 3px;margin-left:1px">${p.variants.length}</b>`:''}</button>`:''  }
        ${canDo('canEditProduct')?`<button class="btn btn-ghost btn-sm" onclick="cloneProduct('${p.id}')" title="পণ্য কপি করুন">📑</button>`:''}
        ${p.barcode?`<button class="btn btn-ghost btn-sm" onclick="printBarcodeLabel('${p.id}')" title="বারকোড লেবেল প্রিন্ট">🏷️</button>`:''}
        ${canDo('canEditProduct')?`<button class="btn btn-ghost btn-sm" onclick="toggleProductActive('${p.id}')" title="${p.active===false?'সক্রিয় করুন':'আর্কাইভ করুন (মুছবে না, শুধু লুকাবে)'}">${p.active===false?'♻️':'🗄️'}</button>`:''}
        ${canDo('canDelete')?`<button class="btn btn-danger btn-sm" onclick="deleteProduct('${p.id}')" title="স্থায়ীভাবে মুছুন">🗑️</button>`:''}
      </td>
    </tr>`;
  }).join('');
  if(!slice.length) body.innerHTML='<tr><td colspan="9" style="text-align:center;color:var(--text2)">কোনো পণ্য নেই</td></tr>';
  renderPagination('productsPagination',pages,prodPage,p=>{prodPage=p;renderProducts();});
  updateProductBulkBar();
}
function toggleProductSelect(id,el){
  if(el.checked) _prodSelected.add(id); else _prodSelected.delete(id);
  updateProductBulkBar();
}
function toggleAllProductSelect(el){
  document.querySelectorAll('.prod-chk').forEach(c=>{
    c.checked=el.checked;
    if(el.checked) _prodSelected.add(c.value); else _prodSelected.delete(c.value);
  });
  updateProductBulkBar();
}
function clearProductSelection(){
  _prodSelected.clear();
  document.querySelectorAll('.prod-chk').forEach(c=>c.checked=false);
  const sa=$('prodSelectAll');if(sa)sa.checked=false;
  updateProductBulkBar();
}
function updateProductBulkBar(){
  const bar=$('prodBulkBar');if(!bar)return;
  bar.style.display=_prodSelected.size?'flex':'none';
  const cnt=$('prodBulkCount');if(cnt)cnt.textContent=`${_prodSelected.size}টি পণ্য সিলেক্ট করা`;
  const sel=$('prodBulkCat');
  if(sel&&sel.options.length<=1){
    sel.innerHTML='<option value="">ক্যাটাগরি বদলান...</option>'+DB.cats.map(c=>`<option value="${c.id}">${c.icon||''} ${c.name}</option>`).join('');
  }
}
function applyBulkProductCat(){
  if(!_prodSelected.size){toast('কোনো পণ্য সিলেক্ট করা নেই','warn');return;}
  const catId=($('prodBulkCat')||{value:''}).value;
  if(!catId){toast('একটি ক্যাটাগরি বেছে নিন','warn');return;}
  const catName=DB.cats.find(c=>c.id===catId)?.name||'';
  confirm2(`${_prodSelected.size}টি পণ্যের ক্যাটাগরি "${catName}" করবেন?`,()=>{
    _prodSelected.forEach(id=>{
      const p=DB.products.find(x=>x.id===id);
      if(p) p.cat=catId;
    });
    save(KEYS.products,DB.products);
    logActivity('📦','বাল্ক ক্যাটাগরি আপডেট',`${_prodSelected.size}টি পণ্য → ${catName}`);
    clearProductSelection();renderProducts();
    toast(`✅ ${_prodSelected.size}টি পণ্যের ক্যাটাগরি আপডেট হয়েছে`,'success');
  });
}
function applyBulkProductDelete(){
  if(!_prodSelected.size){toast('কোনো পণ্য সিলেক্ট করা নেই','warn');return;}
  if(!canDo('canDelete')){toast('⛔ আপনার পণ্য মুছার অনুমতি নেই','warn');return;}
  confirm2(`⚠️ ${_prodSelected.size}টি পণ্য স্থায়ীভাবে মুছে ফেলবেন? এটি ফিরিয়ে আনা যাবে না।`,()=>{
    const count=_prodSelected.size;
    DB.products=DB.products.filter(p=>!_prodSelected.has(p.id));
    save(KEYS.products,DB.products);
    logActivity('🗑️','বাল্ক পণ্য মুছে ফেলা',`${count}টি পণ্য মুছে ফেলা হয়েছে`);
    clearProductSelection();renderProducts();
    toast(`🗑️ ${count}টি পণ্য মুছে ফেলা হয়েছে`,'warn');
  });
}

function openProductModal(id){
  if(id&&!canDo('canEditProduct')){toast('⛔ আপনার পণ্য সম্পাদনার অনুমতি নেই','warn');return;}
  const p=id?DB.products.find(x=>x.id===id):{};
  const catOpts=DB.cats.map(c=>`<option value="${c.id}" ${p?.cat===c.id?'selected':''}>${c.name}</option>`).join('');
  openModal(id?'পণ্য সম্পাদনা':'নতুন পণ্য যোগ',`
    <div class="form-group"><label>পণ্যের নাম *</label><input id="mp_name" value="${p?.name||''}"></div>
    <div class="two-col">
      <div class="form-group"><label>ক্যাটাগরি</label><select id="mp_cat"><option value="">বেছে নিন</option>${catOpts}</select></div>
      <div class="form-group"><label>আইকন (ইমোজি)</label><input id="mp_icon" value="${p?.icon||'📦'}" style="font-size:18px"></div>
    </div>
    <div class="two-col">
      <div class="form-group"><label>বিক্রয় দাম (৳) *</label><input id="mp_price" type="number" value="${p?.price||''}"></div>
      <div class="form-group"><label>ক্রয় দাম / খরচ (৳)</label><input id="mp_cost" type="number" value="${p?.cost||''}" placeholder="0"></div>
    </div>
    <div class="form-group"><label>আগের দাম / MRP (৳) <span style="color:var(--text2);font-size:11px">(বিক্রয় দামের চেয়ে বেশি দিলে শপে ছাড় দেখাবে)</span></label>
      <input id="mp_mrp" type="number" min="0" value="${p?.mrp||''}" placeholder="ঐচ্ছিক"></div>
    ${id&&p?.priceHistory?.length?`<div style="text-align:right;margin-top:-8px;margin-bottom:8px"><span onclick="closeModal();showPriceHistory('${id}')" style="font-size:11px;color:var(--accent2);cursor:pointer;text-decoration:underline">📈 মূল্য পরিবর্তনের ইতিহাস দেখুন (${p.priceHistory.length})</span></div>`:''}
    <div class="two-col">
      <div class="form-group"><label>স্টক পরিমাণ *</label><input id="mp_stock" type="number" value="${p?.stock||''}"></div>
      <div class="form-group"><label>একক</label>
        <select id="mp_unit">
          ${['পিস','কেজি','গ্রাম','লিটার','মিলি','বাক্স','ডজন','মিটার','ইঞ্চি'].map(u=>`<option ${(p?.unit||'পিস')===u?'selected':''}>${u}</option>`).join('')}
        </select>
      </div>
    </div>
    <div class="form-group"><label>📦 রিঅর্ডার লেভেল <span style="color:var(--text2);font-size:11px">(স্টক এই সংখ্যার নিচে গেলে alert)</span></label>
      <input id="mp_reorder" type="number" min="0" value="${p?.reorderLevel||''}" placeholder="যেমন: 5">
    </div>
    <div class="form-group">
      <label>🔢 বারকোড / SKU <span style="color:var(--text2);font-size:11px">(POS স্ক্যানে ব্যবহার হবে)</span></label>
      <div style="display:flex;gap:8px;align-items:center">
        <input id="mp_barcode" value="${p?.barcode||''}" placeholder="বারকোড নম্বর বা SKU" style="flex:1">
        <button type="button" class="btn btn-ghost btn-sm" onclick="const b='BC'+Date.now().toString().slice(-8);document.getElementById('mp_barcode').value=b;toast('বারকোড তৈরি: '+b)">⚡ তৈরি</button>
      </div>
    </div>
    <div class="form-group">
      <label>🏭 পছন্দের সাপ্লায়ার <span style="color:var(--text2);font-size:11px">(ঐচ্ছিক — GRN/রিঅর্ডারে সহজে চেনার জন্য)</span></label>
      <select id="mp_supplier" style="background:var(--card2);border:1px solid var(--border);color:var(--text);padding:8px;border-radius:8px;width:100%">
        <option value="">— নির্বাচন করুন —</option>
        ${(DB.settings.suppliers||[]).map(s=>`<option value="${s.name}" ${p?.supplierId===s.name?'selected':''}>${s.name}</option>`).join('')}
      </select>
    </div>
    <div class="form-group">
      <label>📦 মেয়াদ উত্তীর্ণের তারিখ <span style="color:var(--text2);font-size:11px">(ঐচ্ছিক — পচনশীল/মেয়াদযুক্ত পণ্যের জন্য)</span></label>
      <input id="mp_expiry" type="date" value="${p?.expiryDate||''}">
    </div>
    <div class="form-group"><label>পণ্যের ছবি</label>
      <div class="img-upload-box" onclick="document.getElementById('mp_imgFile').click()" id="mp_imgBox">
        ${p?.img?`<img src="${p.img}" id="mp_imgPreview"><div class="img-overlay">📷 পরিবর্তন</div>`
        :`<span style="font-size:28px">📷</span><span>ছবি আপলোড করুন</span><span style="font-size:11px;color:var(--text2)">JPG, PNG, WEBP</span>`}
      </div>
      <input type="file" id="mp_imgFile" accept="image/*" style="display:none" onchange="previewProductImg(this)">
      ${p?.img?`<button class="btn btn-ghost btn-sm" style="margin-top:6px;width:100%" onclick="removeProductImg()">🗑️ ছবি সরান</button>`:''}
    </div>
    <div class="form-group"><label>বিবরণ</label><textarea id="mp_desc">${p?.desc||''}</textarea></div>
    <div class="form-group"><label>ব্র্যান্ড <span style="color:var(--text2);font-size:11px">(ঐচ্ছিক, শপের ফিল্টারে আসবে)</span></label><input id="mp_brand" value="${_esc(p?.brand||'')}" placeholder="যেমন: Pran, Fresh"></div>
    <div class="form-group"><label>অতিরিক্ত ছবির লিংক <span style="color:var(--text2);font-size:11px">(প্রতি লাইনে একটি)</span></label><textarea id="mp_gallery" rows="2" placeholder="https://…/ছবি২.jpg">${_esc((p?.gallery||[]).join('\n'))}</textarea></div>
    <div class="form-group"><label>ভ্যারিয়েন্ট <span style="color:var(--text2);font-size:11px">(প্রতি লাইনে একটি: নাম: অপশন, অপশন)</span></label><textarea id="mp_variants" rows="2" placeholder="সাইজ: S, M, L&#10;রং: লাল, নীল">${_esc((p?.variants||[]).map(g=>g.name+': '+g.options.join(', ')).join('\n'))}</textarea></div>
    <div class="form-group"><label>🏷️ সার্চ ট্যাগ <span style="color:var(--text2);font-size:11px">(কমা দিয়ে আলাদা করুন — অতিরিক্ত সার্চ শব্দ, যেমন সমার্থক নাম)</span></label>
      <input id="mp_tags" value="${(p?.tags||[]).join(', ')}" placeholder="যেমন: কোল্ড ড্রিংক, সফট ড্রিংক">
    </div>
    <div class="form-group" style="background:rgba(255,209,102,.08);border:1px solid rgba(255,209,102,.25);border-radius:8px;padding:10px 12px">
      <label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-weight:600"><input type="checkbox" id="mp_featured" ${p?.featured?'checked':''}> ✨ ফিচার্ড পণ্য (শপ হোমপেজে বিশেষভাবে দেখাবে)</label>
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-primary" onclick="saveProduct('${id||''}')">💾 সেভ করুন</button>`);
  window.mp_imgData = p?.img||null;
}

function previewProductImg(input){
  const file=input.files[0];if(!file)return;
  if(file.size>2*1024*1024){toast('ছবি ২MB এর কম হতে হবে','warn');return;}
  const reader=new FileReader();
  reader.onload=e=>{
    window.mp_imgData=e.target.result;
    const box=$('mp_imgBox');
    if(box) box.innerHTML=`<img src="${e.target.result}" id="mp_imgPreviewNew"><div class="img-overlay">📷 পরিবর্তন</div>`;
  };
  reader.readAsDataURL(file);
}

function removeProductImg(){
  window.mp_imgData=null;
  const box=$('mp_imgBox');
  if(box) box.innerHTML=`<span style="font-size:28px">📷</span><span>ছবি আপলোড করুন</span><span style="font-size:11px;color:var(--text2)">JPG, PNG, WEBP</span>`;
}

function saveProduct(id){
  const name=$('mp_name').value.trim();
  const price=parseFloat($('mp_price').value);
  const stock=parseInt($('mp_stock').value);
  if(!name||isNaN(price)||isNaN(stock)){toast('সব তথ্য পূরণ করুন','warn');return;}
  const imgData=window.mp_imgData||null;
  const barcode=($('mp_barcode')||{value:''}).value.trim();
  if(barcode){
    const dup=DB.products.find(x=>x.barcode===barcode&&x.id!==id);
    if(dup){toast(`বারকোড "${barcode}" আগে থেকেই "${dup.name}" তে আছে`,'warn');return;}
  }
  const cost=parseFloat(($('mp_cost')||{value:0}).value)||0;
  const unit=($('mp_unit')||{value:'পিস'}).value;
  const expiryDate=($('mp_expiry')||{value:''}).value;
  const reorderLevel=parseInt(($('mp_reorder')||{value:0}).value)||0;
  const tags=($('mp_tags')||{value:''}).value.split(',').map(t=>t.trim()).filter(Boolean);
  const mrp=parseFloat(($('mp_mrp')||{value:0}).value)||0;
  const featured=($('mp_featured')||{checked:false}).checked;
  const supplierId=($('mp_supplier')||{value:''}).value;
  const brand=($('mp_brand')||{value:''}).value.trim();
  const gallery=($('mp_gallery')||{value:''}).value.split('\n').map(x=>x.trim()).filter(x=>/^https?:\/\//i.test(x));
  const variants=($('mp_variants')||{value:''}).value.split('\n').map(l=>{const i=l.indexOf(':');if(i<1) return null;const options=l.slice(i+1).split(',').map(x=>x.trim()).filter(Boolean);return options.length?{name:l.slice(0,i).trim(),options}:null;}).filter(Boolean);
  if(id){
    const p=DB.products.find(x=>x.id===id);
    if(p.price!==price){
      if(!p.priceHistory) p.priceHistory=[];
      p.priceHistory.unshift({oldPrice:p.price,newPrice:price,date:new Date().toISOString()});
      if(p.priceHistory.length>30) p.priceHistory=p.priceHistory.slice(0,30);
    }
    Object.assign(p,{name,cat:$('mp_cat').value,price,cost,unit,stock,desc:$('mp_desc').value,icon:$('mp_icon').value,img:imgData,barcode,expiryDate,reorderLevel,tags,featured,supplierId,mrp,brand,gallery,variants});
    delete p.demo;
  }else{
    DB.products.push({id:`p${uid()}`,name,cat:$('mp_cat').value,price,cost,unit,stock,desc:$('mp_desc').value,icon:$('mp_icon').value,img:imgData,barcode,expiryDate,reorderLevel,tags,featured,supplierId,mrp,brand,gallery,variants});
  }
  save(KEYS.products,DB.products);closeModal();renderProducts();renderShop();
  toast(id?'পণ্য আপডেট হয়েছে':'নতুন পণ্য যোগ হয়েছে');
  realtimeUpdate();
}

function showPriceHistory(id){
  const p=DB.products.find(x=>x.id===id);if(!p)return;
  const hist=p.priceHistory||[];
  openModal(`📈 মূল্য পরিবর্তনের ইতিহাস — ${p.name}`,`
    ${hist.length?hist.map(h=>`
      <div style="display:flex;justify-content:space-between;align-items:center;background:var(--card2);border:1px solid var(--border);border-radius:8px;padding:9px 12px;margin-bottom:6px">
        <div style="font-size:13px">
          <s style="color:var(--text2)">${fmt(h.oldPrice)}</s> → <b style="color:${h.newPrice>h.oldPrice?'var(--danger)':'var(--success)'}">${fmt(h.newPrice)}</b>
        </div>
        <div style="font-size:11px;color:var(--text2)">${new Date(h.date).toLocaleDateString('bn-BD')}</div>
      </div>`).join('')
    :'<div style="text-align:center;color:var(--text2);padding:16px">কোনো মূল্য পরিবর্তনের রেকর্ড নেই</div>'}
  `,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>
     <button class="btn btn-warn" onclick="closeModal();openProductModal('${id}')">✏️ পণ্য সম্পাদনা</button>`);
}
function quickRestock(id){
  const p=DB.products.find(x=>x.id===id);if(!p)return;
  openModal(`📦 স্টক যোগ — ${p.name}`,`
    <div style="text-align:center;margin-bottom:14px">
      <div style="font-size:32px">${p.icon||'📦'}</div>
      <div style="font-size:13px;color:var(--text2);margin-top:4px">বর্তমান স্টক: <b style="color:var(--text)">${p.stock} ${p.unit||'পিস'}</b></div>
    </div>
    <div class="form-group"><label>যোগ করার পরিমাণ *</label>
      <input id="rs_qty" type="number" min="1" placeholder="0" style="text-align:center;font-size:18px;font-weight:700">
    </div>
    <div class="form-group"><label>নোট (ঐচ্ছিক)</label>
      <input id="rs_note" placeholder="যেমন: নতুন চালান">
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-success" onclick="saveRestock('${id}')">📦 স্টক যোগ করুন</button>`);
  setTimeout(()=>{const qi=$('rs_qty');if(qi)qi.focus();},200);
}

function saveRestock(id){
  const qty=parseInt(($('rs_qty')||{value:0}).value)||0;
  if(qty<=0){toast('পরিমাণ দিন','warn');return;}
  const p=DB.products.find(x=>x.id===id);if(!p)return;
  const prev=p.stock;
  const note=($('rs_note')||{value:''}).value;
  p.stock+=qty;
  logStockMovement(id,'in',qty,note||'রিস্টক');
  save(KEYS.products,DB.products);
  closeModal();renderProducts();
  logActivity('📦','স্টক রিস্টক',`${p.name}: ${prev}→${p.stock} ${p.unit||'পিস'}${note?' | '+note:''}`);
  addNotif('📦 স্টক আপডেট',`${p.name} — ${qty}টি যোগ হয়েছে (মোট: ${p.stock})`,'success');
  toast(`✅ ${p.name}-এ ${qty}টি স্টক যোগ হয়েছে`);
  realtimeUpdate();
}

function toggleProductActive(id){
  const p=DB.products.find(x=>x.id===id);if(!p)return;
  p.active=p.active===false?true:false;
  save(KEYS.products,DB.products);renderProducts();renderShop();
  toast(p.active?'✅ পণ্য সক্রিয় করা হয়েছে':'🗄️ পণ্য আর্কাইভ করা হয়েছে — POS ও শপে দেখাবে না, তবে ডেটা/ইতিহাস সংরক্ষিত থাকবে','success');
  logActivity('🗄️','পণ্য স্ট্যাটাস',`${p.name} — ${p.active?'সক্রিয়':'আর্কাইভড'}`);
  realtimeUpdate();
}
function deleteProduct(id){
  if(!canDo('canDelete')){toast('⛔ আপনার পণ্য মুছার অনুমতি নেই','warn');return;}
  confirmWithPin('এই পণ্যটি মুছে ফেলবেন?',()=>{
    DB.products=DB.products.filter(x=>x.id!==id);
    save(KEYS.products,DB.products);renderProducts();renderShop();
    toast('পণ্য মুছে ফেলা হয়েছে','warn');realtimeUpdate();
  });
}

