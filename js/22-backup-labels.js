// ══════════════════════════════════════
//  SHOP LOGO UPLOAD
// ══════════════════════════════════════
function previewShopLogo(input){
  const file=input.files[0];if(!file)return;
  if(file.size>1024*1024){toast('লোগো ১MB এর কম হতে হবে','warn');return;}
  const reader=new FileReader();
  reader.onload=e=>{
    DB.settings.logo=e.target.result;
    save(KEYS.settings,DB.settings);
    renderLogoPreview();
    if(window._updateFooter) window._updateFooter();
    toast('✅ লোগো আপলোড হয়েছে');
    realtimeUpdate();
  };
  reader.readAsDataURL(file);
}
function removeShopLogo(){
  DB.settings.logo='';
  save(KEYS.settings,DB.settings);
  renderLogoPreview();
  toast('লোগো সরানো হয়েছে','warn');
}
function renderLogoPreview(){
  const box=$('logoPreviewBox');const rb=$('removeLogoBtn');
  if(!box)return;
  if(DB.settings.logo){
    box.innerHTML=`<img src="${DB.settings.logo}" style="width:100%;height:100%;object-fit:cover">`;
    if(rb) rb.style.display='inline-flex';
  }else{
    box.innerHTML=`<span style="font-size:26px">🛒</span>`;
    if(rb) rb.style.display='none';
  }
}

// ══════════════════════════════════════
//  DATA BACKUP / RESTORE
// ══════════════════════════════════════
// ══════════════════════════════════════
//  💾 BACKUP REMINDER
// ══════════════════════════════════════
function renderBackupReminder(){
  const banner=$('backupReminderBanner'),info=$('lastBackupInfo');
  const last=localStorage.getItem('ss_last_backup');
  if(info){
    info.textContent=last?`সর্বশেষ ব্যাকআপ: ${new Date(last).toLocaleDateString('bn-BD')} ${new Date(last).toLocaleTimeString('bn-BD',{hour:'2-digit',minute:'2-digit'})}`:'⚠️ এখনো কোনো ব্যাকআপ নেওয়া হয়নি';
  }
  if(!banner) return;
  const daysSince=last?Math.floor((Date.now()-new Date(last).getTime())/86400000):999;
  if(daysSince>=7){
    banner.style.display='block';
    banner.innerHTML=`<div style="background:rgba(255,209,102,.1);border:1px solid rgba(255,209,102,.3);border-radius:8px;padding:10px 14px;font-size:12px;color:#ffd166;display:flex;align-items:center;gap:8px">
      ⚠️ <span>${last?`প্রায় ${daysSince} দিন ধরে ব্যাকআপ নেওয়া হয়নি — ডেটা সুরক্ষার জন্য নিয়মিত ব্যাকআপ নিন।`:'আপনি এখনো কোনো ব্যাকআপ নেননি — আজই একটা নিরাপদ কপি ডাউনলোড করে রাখুন।'}</span>
    </div>`;
  }else{
    banner.style.display='none';
  }
}
function exportAllData(){
  const backup={
    version:3,exportedAt:new Date().toISOString(),
    products:DB.products,cats:DB.cats,orders:DB.orders,sales:DB.sales,
    expenses:DB.expenses,settings:DB.settings,custUsers:DB.custUsers,
    staff:DB.staff,actLog:DB.actLog,invSeq:DB.invSeq,
    loyalty:DB.loyalty,
    adminUser:DB.adminUser,adminEmail:DB.adminEmail,
    adminPass:DB.adminPass,voidPin:DB.voidPin,
    // New data stores
    cashbook:JSON.parse(localStorage.getItem(CB_KEY)||'[]'),
    appointments:JSON.parse(localStorage.getItem(APPT_KEY)||'[]'),
    stickyNotes:JSON.parse(localStorage.getItem('ss_sticky_notes')||'[]'),
    cashFloat:JSON.parse(localStorage.getItem('ss_cash_float')||'{}'),
    custNotes:JSON.parse(localStorage.getItem('ss_cust_notes')||'{}'),
    staffTargets:JSON.parse(localStorage.getItem('ss_staff_targets')||'{}'),
    custBirthdays:JSON.parse(localStorage.getItem('ss_cust_birthdays')||'{}'),
    favProducts:JSON.parse(localStorage.getItem('ss_fav_products')||'[]'),
    heldBills:JSON.parse(localStorage.getItem('ss_held_bills')||'[]'),
    labelPrefs:JSON.parse(localStorage.getItem('ss_label_prefs')||'{}'),
    attendance:DB.attendance,
    reviews:DB.reviews,
    payroll:DB.payroll,
    wishlist:wishlist,
    leaves:DB.leaves,
    supPayments:DB.supPayments,
    labelSerials:DB.settings.labelSerials,
    advances:DB.settings.advances,
    custCreditLimits:DB.settings.custCreditLimits,
    writeOffs:DB.settings.writeOffs,
  };
  // v191: বাকি সব ss_* ডেটা (ব্যাচ, কুরিয়ার, ওয়ারেন্টি ইত্যাদি) + অক্ষত থাকার চেকসাম
  backup.version=4;
  try{if(typeof _bkExtras==='function')backup.extras=_bkExtras();}catch(e){console.error(e);}
  try{if(typeof _h53==='function')backup.checksum=_h53(JSON.stringify(backup),3);}catch(e){}
  const json=JSON.stringify(backup,null,2);
  const blob=new Blob([json],{type:'application/json'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;a.download=`SuperShop-Backup-${today()}.json`;
  document.body.appendChild(a);a.click();
  setTimeout(()=>{document.body.removeChild(a);URL.revokeObjectURL(url);},1000);
  toast('📥 সম্পূর্ণ ব্যাকআপ ডাউনলোড হচ্ছে');
  logActivity('💾','ডেটা ব্যাকআপ (v3)','সম্পূর্ণ ডেটা এক্সপোর্ট করা হয়েছে');
  localStorage.setItem('ss_last_backup',new Date().toISOString());
  renderBackupReminder();
}

function importAllData(input){
  const file=input.files[0];if(!file)return;
  confirm2('রিস্টোর করলে বর্তমান সব ডেটা প্রতিস্থাপিত হবে।\n\nআগে বর্তমান ডেটার একটি ব্যাকআপ নামিয়ে রাখা ভালো।',()=>_importAllDataRun(input,file),'হ্যাঁ, রিস্টোর করুন','btn-danger',{danger:true,icon:'♻️',onCancel:()=>{input.value='';}});
}
function _importAllDataRun(input,file){
  const reader=new FileReader();
  reader.onload=e=>{
    try{
      const data=JSON.parse(e.target.result);
      if(!data.products&&!data.orders){toast('অবৈধ ব্যাকআপ ফাইল','danger');return;}
      DB.products=data.products||[];save(KEYS.products,DB.products);
      DB.cats=data.cats||[];save(KEYS.cats,DB.cats);
      DB.orders=data.orders||[];save(KEYS.orders,DB.orders);
      DB.sales=data.sales||[];save(KEYS.sales,DB.sales);
      DB.expenses=data.expenses||[];save(KEYS.expenses,DB.expenses);
      DB.settings=data.settings||DB.settings;save(KEYS.settings,DB.settings);
      DB.custUsers=data.custUsers||[];save(KEYS.custUsers,DB.custUsers);
      DB.staff=data.staff||[];save(KEYS.staff,DB.staff);
      DB.actLog=data.actLog||[];save(KEYS.actLog,DB.actLog);
      DB.invSeq=data.invSeq||1;save(KEYS.invSeq,DB.invSeq);
      if(data.loyalty){DB.loyalty=data.loyalty;save(KEYS.loyalty,DB.loyalty);}
      if(data.attendance){DB.attendance=data.attendance;save(KEYS.attendance,DB.attendance);}
      if(data.reviews){DB.reviews=data.reviews;save(KEYS.reviews,DB.reviews);}
      if(data.payroll){DB.payroll=data.payroll;save(KEYS.payroll,DB.payroll);}
      if(data.wishlist){wishlist=data.wishlist;save(KEYS.wishlist,wishlist);}
      if(data.leaves){DB.leaves=data.leaves;save(KEYS.leaves,DB.leaves);}
      if(data.supPayments){DB.supPayments=data.supPayments;save(KEYS.supPayments,DB.supPayments);}
      if(data.labelSerials){DB.settings.labelSerials=data.labelSerials;save(KEYS.settings,DB.settings);}
      if(data.advances){DB.settings.advances=data.advances;save(KEYS.settings,DB.settings);}
      if(data.custCreditLimits){DB.settings.custCreditLimits=data.custCreditLimits;save(KEYS.settings,DB.settings);}
      if(data.writeOffs){DB.settings.writeOffs=data.writeOffs;save(KEYS.settings,DB.settings);}
      if(data.adminUser){DB.adminUser=data.adminUser;save(KEYS.adminUser,DB.adminUser);}
      if(data.adminEmail){DB.adminEmail=data.adminEmail;save(KEYS.adminEmail,DB.adminEmail);}
      if(data.adminPass){DB.adminPass=data.adminPass;save(KEYS.adminPass,DB.adminPass);}
      if(data.voidPin!==undefined){DB.voidPin=data.voidPin;save(KEYS.voidPin,DB.voidPin);}
      // v3 new stores
      if(data.cashbook) localStorage.setItem(CB_KEY,JSON.stringify(data.cashbook));
      if(data.appointments) localStorage.setItem(APPT_KEY,JSON.stringify(data.appointments));
      if(data.stickyNotes) localStorage.setItem('ss_sticky_notes',JSON.stringify(data.stickyNotes));
      if(data.cashFloat) localStorage.setItem('ss_cash_float',JSON.stringify(data.cashFloat));
      if(data.custNotes) localStorage.setItem('ss_cust_notes',JSON.stringify(data.custNotes));
      if(data.staffTargets) localStorage.setItem('ss_staff_targets',JSON.stringify(data.staffTargets));
      if(data.custBirthdays) localStorage.setItem('ss_cust_birthdays',JSON.stringify(data.custBirthdays));
      if(data.favProducts) localStorage.setItem('ss_fav_products',JSON.stringify(data.favProducts));
      if(data.heldBills) localStorage.setItem('ss_held_bills',JSON.stringify(data.heldBills));
      if(data.labelPrefs) localStorage.setItem('ss_label_prefs',JSON.stringify(data.labelPrefs));
      try{if(data.extras&&typeof _bkRestoreExtras==='function')_bkRestoreExtras(data.extras);}catch(e){console.error(e);}
      toast('✅ ডেটা রিস্টোর সম্পন্ন হয়েছে! পেজ রিফ্রেশ হচ্ছে...');
      logActivity('💾','ডেটা রিস্টোর','ব্যাকআপ ফাইল থেকে ডেটা পুনরুদ্ধার করা হয়েছে');
      setTimeout(()=>location.reload(),1500);
    }catch(err){
      toast('ফাইল পড়তে সমস্যা: '+err.message,'danger');
    }
  };
  reader.readAsText(file);
}

// ══════════════════════════════════════
//  SALES TREND ANALYSIS (weekly/monthly)
// ══════════════════════════════════════
function getSalesTrend(period='week'){
  const now=new Date();
  const buckets=[];
  if(period==='week'){
    for(let i=6;i>=0;i--){
      const d=new Date(now);d.setDate(d.getDate()-i);
      const key=localDate(d);
      const rev=DB.sales.filter(s=>localDate(s.time)===key).reduce((a,s)=>a+s.total,0);
      buckets.push({label:d.toLocaleDateString('en',{weekday:'short'}),value:rev,key});
    }
  }else{
    for(let i=5;i>=0;i--){
      const d=new Date(now.getFullYear(),now.getMonth()-i,1);
      const key=localMonth(d);
      const rev=DB.sales.filter(s=>localMonth(s.time)===key).reduce((a,s)=>a+s.total,0);
      buckets.push({label:d.toLocaleDateString('bn-BD',{month:'short'}),value:rev,key});
    }
  }
  // % change vs previous bucket
  const cur=buckets[buckets.length-1]?.value||0;
  const prev=buckets[buckets.length-2]?.value||0;
  const changePct=prev>0?(((cur-prev)/prev)*100).toFixed(1):(cur>0?'100.0':'0.0');
  return{buckets,changePct,trending:cur>=prev};
}

function renderSalesTrendChart(period='week'){
  const c=$('trendChart');if(!c)return;
  const {buckets,changePct,trending}=getSalesTrend(period);
  c.width=c.parentElement.clientWidth-24;c.height=140;
  const ctx=c.getContext('2d');
  const isLight=document.body.classList.contains('light-theme');
  const textColor=isLight?'#5a7a96':'rgba(221,230,240,.6)';
  ctx.clearRect(0,0,c.width,c.height);
  const max=Math.max(...buckets.map(b=>b.value),1);
  const padX=10,padT=10,padB=22;
  const w=c.width-padX*2,h=c.height-padT-padB;
  const stepX=w/(buckets.length-1||1);
  // Line path
  ctx.beginPath();
  buckets.forEach((b,i)=>{
    const x=padX+i*stepX;
    const y=padT+h-(b.value/max)*h;
    if(i===0) ctx.moveTo(x,y);else ctx.lineTo(x,y);
  });
  ctx.strokeStyle=trending?'#00d4a8':'#ff4d6d';
  ctx.lineWidth=2.5;ctx.stroke();
  // Fill under line
  ctx.lineTo(padX+(buckets.length-1)*stepX,padT+h);
  ctx.lineTo(padX,padT+h);
  ctx.closePath();
  const grad=ctx.createLinearGradient(0,padT,0,padT+h);
  grad.addColorStop(0,trending?'rgba(0,212,168,.2)':'rgba(255,77,109,.2)');
  grad.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=grad;ctx.fill();
  // Points + labels
  buckets.forEach((b,i)=>{
    const x=padX+i*stepX;
    const y=padT+h-(b.value/max)*h;
    ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);
    ctx.fillStyle=trending?'#00d4a8':'#ff4d6d';ctx.fill();
    ctx.fillStyle=textColor;ctx.font='9px Poppins';ctx.textAlign='center';
    ctx.fillText(b.label,x,c.height-6);
  });
  const elChange=$('trendChangeLabel');
  if(elChange){
    elChange.innerHTML=`${trending?'📈':'📉'} <span style="color:${trending?'var(--success)':'var(--danger)'}">${trending?'+':''}${changePct}%</span> ${period==='week'?'গত সপ্তাহের তুলনায়':'গত মাসের তুলনায়'}`;
  }
}

let _trendPeriod='week';
function switchTrendPeriod(p){
  _trendPeriod=p;
  document.querySelectorAll('.trend-tab').forEach(b=>b.classList.toggle('active',b.dataset.period===p));
  renderSalesTrendChart(p);
}

// ══════════════════════════════════════
//  BARCODE LABEL PRINT
// ══════════════════════════════════════
function _renderBarcodeSVG(text,opts={}){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  try{
    JsBarcode(svg,text,{
      format:opts.format||'CODE128',width:opts.width||2,height:opts.height||45,
      displayValue:opts.displayValue!==false,fontSize:opts.fontSize||12,
      margin:opts.margin??4,background:'#ffffff',lineColor:'#000000'
    });
  }catch(e){
    return `<div style="font-size:9px;color:red;padding:4px">⚠️ অবৈধ বারকোড: ${text}</div>`;
  }
  return svg.outerHTML;
}

function printBarcodeLabel(id){
  const p=DB.products.find(x=>x.id===id);if(!p)return;
  if(!p.barcode){toast('এই পণ্যের কোনো বারকোড নেই','warn');return;}
  openModal(`🏷️ বারকোড লেবেল — ${p.name}`,`
    <div class="form-group"><label>লেবেল সংখ্যা</label><input id="lbl_count" type="number" value="6" min="1" max="200"></div>
    <div style="background:#fff;border-radius:8px;padding:12px;text-align:center;margin-top:8px">
      <div style="font-size:11px;color:#555;margin-bottom:4px">${p.name}</div>
      <div>${_renderBarcodeSVG(p.barcode,{height:50})}</div>
      <div style="font-size:14px;font-weight:700;color:#e94560;margin-top:2px">${fmt(p.price)}</div>
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-primary" onclick="doPrintBarcodeLabel('${id}')">🖨️ প্রিন্ট করুন</button>`);
}

function doPrintBarcodeLabel(id){
  const p=DB.products.find(x=>x.id===id);if(!p)return;
  const count=parseInt(($('lbl_count')||{value:6}).value)||6;
  const s=DB.settings;
  const barcodeSvg=_renderBarcodeSVG(p.barcode,{height:40,fontSize:11});
  const labelsHtml=Array(count).fill(0).map(()=>`
    <div style="display:inline-flex;flex-direction:column;align-items:center;width:180px;border:1px dashed #999;border-radius:6px;padding:8px;margin:4px;text-align:center;font-family:Arial">
      <div style="font-size:10px;color:#666;margin-bottom:2px">${s.name||'SuperShop'}</div>
      <div style="font-size:11px;font-weight:600;margin-bottom:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%">${p.name}</div>
      <div style="max-width:100%">${barcodeSvg}</div>
      <div style="font-size:14px;font-weight:800;margin-top:4px">${fmt(p.price)}</div>
    </div>`).join('');
  const html=`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Barcode Labels</title>
  <style>body{font-family:Arial;padding:10px}@media print{body{padding:0}}</style></head>
  <body>${labelsHtml}<script>window.addEventListener("load",()=>{window.print();});<\/script></body></html>`;
  try{
    const blob=new Blob([html],{type:'text/html;charset=utf-8'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;a.target='_blank';a.rel='noopener';
    document.body.appendChild(a);a.click();
    setTimeout(()=>{try{document.body.removeChild(a);}catch(e){}URL.revokeObjectURL(url);},2000);
    closeModal();
    toast('🏷️ লেবেল খুলছে — প্রিন্ট ডায়ালগ ব্যবহার করুন');
  }catch(e){toast('লেবেল তৈরি করতে সমস্যা হয়েছে','danger');}
}

// ══════════════════════════════════════
//  🏷️ LABEL / BARCODE / STICKER PRINT STUDIO
// ══════════════════════════════════════
const LABEL_SIZES={
  small:{w:38,h:25,fs:8,label:'ছোট (৩৮×২৫মিমি)'},
  medium:{w:50,h:30,fs:9,label:'মাঝারি (৫০×৩০মিমি)'},
  large:{w:70,h:37,fs:11,label:'বড় (৭০×৩৭মিমি)'},
  custom:{w:50,h:30,fs:9,label:'✏️ কাস্টম (নিজে মাপ দিন)'},
};
const BARCODE_FORMATS={
  CODE128:'CODE128 (সব ধরনের টেক্সট/সংখ্যা)',
  EAN13:'EAN-13 (১৩ ডিজিট — রিটেইল স্ট্যান্ডার্ড)',
  CODE39:'CODE39 (ওয়্যারহাউজ/ইন্ডাস্ট্রি)',
};
// ── Unique per-label barcode generator (for serial/unit-level tracking) ──
function _ean13CheckDigit(digits12){
  let sum=0;
  for(let i=0;i<12;i++){
    sum+=parseInt(digits12[i])*(i%2===0?1:3);
  }
  return (10-(sum%10))%10;
}
function _genUniqueBarcodeCode(baseBarcode,format,seq){
  if(format==='EAN13'){
    // Build a valid, unique 13-digit EAN using base digits as prefix + sequence
    const baseDigits=(baseBarcode||'').replace(/\D/g,'').padEnd(6,'0').slice(0,6);
    const seqPart=String(seq).padStart(6,'0');
    const digits12=(baseDigits+seqPart).slice(0,12);
    return digits12+_ean13CheckDigit(digits12);
  }
  // CODE128 / CODE39: base barcode + zero-padded serial suffix
  return `${baseBarcode}-${String(seq).padStart(4,'0')}`;
}
function _lblLoadPrefs(){
  try{return JSON.parse(localStorage.getItem('ss_label_prefs')||'{}');}catch(e){return{};}
}
function _lblSavePrefs(){
  const prefs={
    size:($('lblSize')||{value:'medium'}).value,
    format:($('lblFormat')||{value:'CODE128'}).value,
    showShop:($('lblShowShop')||{value:'1'}).value,
    showPrice:($('lblShowPrice')||{value:'1'}).value,
    showCode:($('lblShowCode')||{value:'1'}).value,
    customW:($('lblCustomW')||{value:50}).value,
    customH:($('lblCustomH')||{value:30}).value,
    footer:($('lblFooter')||{value:''}).value,
    unique:($('lblUnique')||{checked:false}).checked?'1':'0',
  };
  localStorage.setItem('ss_label_prefs',JSON.stringify(prefs));
}
function openLabelPrintStudio(){
  if(typeof JsBarcode==='undefined'){toast('বারকোড লাইব্রেরি লোড হয়নি, ইন্টারনেট চেক করুন','danger');return;}
  const prefs=_lblLoadPrefs();
  const withoutBarcode=DB.products.filter(p=>!p.barcode);
  const cats=[...new Map(DB.cats.map(c=>[c.id,c])).values()];
  const rows=DB.products.map(p=>`
    <tr data-pid="${p.id}" data-cat="${p.cat||''}">
      <td style="text-align:center"><input type="checkbox" class="lbl-chk" value="${p.id}" ${p.barcode?'':'disabled'} onchange="_lblUpdateCount()"></td>
      <td>${p.name}${!p.barcode?' <span style="color:var(--danger);font-size:10px">(বারকোড নেই)</span>':''}</td>
      <td style="font-family:monospace;font-size:11px;color:var(--text2)">${p.barcode||'—'}</td>
      <td><input type="number" class="lbl-qty" data-pid="${p.id}" value="${Math.max(1,Math.min(p.stock||1,20))}" min="1" max="200" style="width:64px;padding:5px" ${p.barcode?'':'disabled'}></td>
    </tr>`).join('');
  openModal('🏷️ বারকোড / লেবেল / স্টিকার প্রিন্ট স্টুডিও',`
    ${withoutBarcode.length?`<div style="background:rgba(255,209,102,.1);border:1px solid rgba(255,209,102,.3);border-radius:8px;padding:8px 12px;margin-bottom:10px;font-size:12px">
      ⚠️ ${withoutBarcode.length}টি পণ্যে বারকোড নেই, তাই সিলেক্ট করা যাবে না। <a href="#" onclick="closeModal();bulkBarcodeGenerate();return false" style="color:var(--accent)">এখনই সবার জন্য তৈরি করুন</a>
    </div>`:''}
    <div style="display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap;align-items:center">
      <input type="text" id="lblSearch" placeholder="🔍 পণ্য খুঁজুন..." oninput="_lblFilterTable()" style="flex:1;min-width:130px">
      <select id="lblCatFilter" onchange="_lblSelectCategory()" style="background:var(--card2);border:1px solid var(--border);color:var(--text);padding:8px;border-radius:8px">
        <option value="">📂 ক্যাটাগরি বেছে সিলেক্ট করুন</option>
        ${cats.map(c=>`<option value="${c.id}">${c.icon||''} ${c.name}</option>`).join('')}
      </select>
      <button class="btn btn-ghost btn-sm" onclick="_lblSelectAll(true)">✅ সব সিলেক্ট</button>
      <button class="btn btn-ghost btn-sm" onclick="_lblSelectAll(false)">❌ বাদ দিন</button>
    </div>
    <div style="max-height:180px;overflow-y:auto;border:1px solid var(--border);border-radius:8px;margin-bottom:14px">
      <table style="width:100%">
        <thead><tr style="position:sticky;top:0;background:var(--card2)"><th style="width:36px"></th><th>পণ্য</th><th>বারকোড</th><th style="width:74px">পরিমাণ</th></tr></thead>
        <tbody id="lblProductTable">${rows}</tbody>
      </table>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
      <div>
        <div class="form-group"><label>লেবেল সাইজ</label>
          <select id="lblSize" onchange="_lblSizeChange();_lblUpdatePreview()" style="background:var(--card2);border:1px solid var(--border);color:var(--text);padding:8px;border-radius:8px;width:100%">
            ${Object.entries(LABEL_SIZES).map(([k,v])=>`<option value="${k}" ${(prefs.size||'medium')===k?'selected':''}>${v.label}</option>`).join('')}
          </select>
        </div>
        <div class="two-col" id="lblCustomSizeWrap" style="display:${prefs.size==='custom'?'grid':'none'}">
          <div class="form-group"><label>চওড়া (মিমি)</label><input id="lblCustomW" type="number" value="${prefs.customW||50}" min="20" max="150" oninput="_lblUpdatePreview()"></div>
          <div class="form-group"><label>উঁচু (মিমি)</label><input id="lblCustomH" type="number" value="${prefs.customH||30}" min="15" max="100" oninput="_lblUpdatePreview()"></div>
        </div>
        <div class="form-group"><label>বারকোড ফরম্যাট</label>
          <select id="lblFormat" onchange="_lblUpdatePreview()" style="background:var(--card2);border:1px solid var(--border);color:var(--text);padding:8px;border-radius:8px;width:100%">
            ${Object.entries(BARCODE_FORMATS).map(([k,v])=>`<option value="${k}" ${(prefs.format||'CODE128')===k?'selected':''}>${v}</option>`).join('')}
          </select>
          <div style="font-size:10px;color:var(--text2);margin-top:3px">ℹ️ EAN-13 বাছলে বারকোড অবশ্যই ১৩ ডিজিটের হতে হবে, নাহলে সেই পণ্য বাদ যাবে</div>
        </div>
        <div class="form-group"><label>নিচে অতিরিক্ত লেখা (ঐচ্ছিক)</label><input id="lblFooter" placeholder="যেমন: Made in Bangladesh" value="${prefs.footer||''}" oninput="_lblUpdatePreview()"></div>
        <div style="background:rgba(0,212,168,.08);border:1px solid rgba(0,212,168,.25);border-radius:8px;padding:8px 10px;margin-top:8px">
          <label style="display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer;font-weight:600"><input type="checkbox" id="lblUnique" ${prefs.unique==='1'?'checked':''}> 🔢 প্রতিটি লেবেলে আলাদা ইউনিক বারকোড দিন (সিরিয়াল/ইউনিট ট্র্যাকিং)</label>
          <div style="font-size:10px;color:var(--text2);margin-top:3px">চালু থাকলে একই পণ্যের প্রতিটি প্রিন্ট কপিতে ভিন্ন ভিন্ন বারকোড বসবে (যেমন উচ্চমূল্যের পণ্য যেগুলো আলাদাভাবে ট্র্যাক করতে চান — TV, ফ্রিজ, ওভেন ইত্যাদি)। বন্ধ থাকলে সবগুলো কপিতে পণ্যের মূল বারকোডই থাকবে (সাধারণ রিটেইল পণ্যের জন্য প্রযোজ্য)।</div>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px">
          <label style="display:flex;align-items:center;gap:5px;font-size:12px;cursor:pointer"><input type="checkbox" id="lblShowShop" onchange="_lblUpdatePreview()" ${prefs.showShop!=='0'?'checked':''}> দোকানের নাম</label>
          <label style="display:flex;align-items:center;gap:5px;font-size:12px;cursor:pointer"><input type="checkbox" id="lblShowPrice" onchange="_lblUpdatePreview()" ${prefs.showPrice!=='0'?'checked':''}> দাম</label>
          <label style="display:flex;align-items:center;gap:5px;font-size:12px;cursor:pointer"><input type="checkbox" id="lblShowCode" onchange="_lblUpdatePreview()" ${prefs.showCode!=='0'?'checked':''}> বারকোড নম্বর</label>
        </div>
      </div>
      <div>
        <label style="font-size:12px;color:var(--text2);font-weight:600">লাইভ প্রিভিউ</label>
        <div style="background:#fff;border-radius:8px;padding:14px;display:flex;align-items:center;justify-content:center;min-height:140px;margin-top:6px">
          <div id="lblPreviewBox"></div>
        </div>
      </div>
    </div>
    <div style="font-size:12px;color:var(--text2);margin-top:10px" id="lblSelectedCount">০টি পণ্য সিলেক্ট করা আছে</div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-ghost" onclick="showLabelSerialHistory()">📜 সিরিয়াল ইতিহাস</button>
     <button class="btn btn-primary" onclick="generateLabelSheet()">🖨️ প্রিন্ট শিট তৈরি করুন</button>`);
  setTimeout(()=>{_lblUpdateCount();_lblUpdatePreview();document.querySelectorAll('.lbl-chk').forEach(c=>c.addEventListener('change',_lblUpdatePreview));},50);
}
function _lblSizeChange(){
  const wrap=$('lblCustomSizeWrap');
  if(wrap) wrap.style.display=($('lblSize').value==='custom')?'grid':'none';
}
function _lblSelectCategory(){
  const catId=$('lblCatFilter').value;
  if(!catId)return;
  document.querySelectorAll('#lblProductTable tr').forEach(tr=>{
    if(tr.dataset.cat===catId){
      const chk=tr.querySelector('.lbl-chk');
      if(chk&&!chk.disabled) chk.checked=true;
    }
  });
  _lblUpdateCount();_lblUpdatePreview();
  toast('ক্যাটাগরির সব পণ্য সিলেক্ট হয়েছে ✅');
}
function _lblCurrentSize(){
  const key=($('lblSize')||{value:'medium'}).value;
  if(key==='custom'){
    return {w:parseFloat(($('lblCustomW')||{value:50}).value)||50,h:parseFloat(($('lblCustomH')||{value:30}).value)||30,fs:9};
  }
  return LABEL_SIZES[key]||LABEL_SIZES.medium;
}
function _lblUpdatePreview(){
  const box=$('lblPreviewBox');if(!box)return;
  const selected=[...document.querySelectorAll('.lbl-chk:checked')];
  const pid=selected.length?selected[0].value:(document.querySelector('.lbl-chk:not(:disabled)')||{}).value;
  const p=DB.products.find(x=>x.id===pid);
  if(!p||!p.barcode){box.innerHTML='<div style="color:#999;font-size:12px">প্রিভিউ দেখতে একটি পণ্য সিলেক্ট করুন</div>';return;}
  const sz=_lblCurrentSize();
  const format=($('lblFormat')||{value:'CODE128'}).value;
  const showShop=($('lblShowShop')||{checked:true}).checked;
  const showPrice=($('lblShowPrice')||{checked:true}).checked;
  const showCode=($('lblShowCode')||{checked:true}).checked;
  const footer=($('lblFooter')||{value:''}).value;
  const shopName=DB.settings.name||'SuperShop';
  const barcodeSvg=_renderBarcodeSVG(p.barcode,{format,height:Math.round(sz.h*0.85*3),width:3,fontSize:(sz.fs+2)*2,displayValue:showCode});
  box.innerHTML=`<div style="width:${sz.w*3}px;height:${sz.h*3}px;border:1px dashed #ccc;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:4px;font-family:Arial;overflow:hidden">
    ${showShop?`<div style="font-size:20px;color:#666;white-space:nowrap">${shopName}</div>`:''}
    <div style="font-size:${(sz.fs+2)*2.2}px;font-weight:700;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;color:#111">${p.name}</div>
    <div style="max-width:100%">${barcodeSvg}</div>
    ${showPrice?`<div style="font-size:${(sz.fs+3)*2.2}px;font-weight:900;color:#111">${fmt(p.price)}</div>`:''}
    ${footer?`<div style="font-size:16px;color:#888;white-space:nowrap">${footer}</div>`:''}
  </div>`;
}
function _lblFilterTable(){
  const q=($('lblSearch')||{value:''}).value.toLowerCase();
  document.querySelectorAll('#lblProductTable tr').forEach(tr=>{
    tr.style.display=tr.textContent.toLowerCase().includes(q)?'':'none';
  });
}
function _lblSelectAll(state){
  document.querySelectorAll('.lbl-chk:not(:disabled)').forEach(c=>{
    if(c.closest('tr').style.display!=='none') c.checked=state;
  });
  _lblUpdateCount();_lblUpdatePreview();
}
function _lblUpdateCount(){
  const n=document.querySelectorAll('.lbl-chk:checked').length;
  const el=$('lblSelectedCount');if(el) el.textContent=`${n}টি পণ্য সিলেক্ট করা আছে`;
}
function generateLabelSheet(){
  const selected=[...document.querySelectorAll('.lbl-chk:checked')].map(c=>c.value);
  if(!selected.length){toast('কমপক্ষে একটি পণ্য সিলেক্ট করুন','warn');return;}
  _lblSavePrefs();
  const sz=_lblCurrentSize();
  const format=($('lblFormat')||{value:'CODE128'}).value;
  const showShop=($('lblShowShop')||{checked:true}).checked;
  const showPrice=($('lblShowPrice')||{checked:true}).checked;
  const showCode=($('lblShowCode')||{checked:true}).checked;
  const footer=($('lblFooter')||{value:''}).value;
  const uniqueMode=($('lblUnique')||{checked:false}).checked;
  const shopName=DB.settings.name||'SuperShop';
  let labelsHtml='',totalLabels=0,skipped=0;
  const printBatch=[];
  const printTime=new Date().toISOString();
  selected.forEach(pid=>{
    const p=DB.products.find(x=>x.id===pid);if(!p||!p.barcode)return;
    if(format==='EAN13'&&!/^\d{12,13}$/.test(p.barcode)){skipped++;return;}
    const qtyInput=document.querySelector(`.lbl-qty[data-pid="${pid}"]`);
    const qty=Math.max(1,Math.min(200,parseInt(qtyInput?.value)||1));
    const sharedSvg=uniqueMode?null:_renderBarcodeSVG(p.barcode,{format,height:Math.round(sz.h*0.8),width:1.5,fontSize:Math.max(7,sz.fs-1),displayValue:showCode});
    for(let i=0;i<qty;i++){
      totalLabels++;
      let codeToShow=p.barcode,svgToUse=sharedSvg;
      if(uniqueMode){
        codeToShow=_genUniqueBarcodeCode(p.barcode,format,i+1);
        svgToUse=_renderBarcodeSVG(codeToShow,{format,height:Math.round(sz.h*0.8),width:1.5,fontSize:Math.max(7,sz.fs-1),displayValue:showCode});
        printBatch.push({productId:p.id,productName:p.name,code:codeToShow,seq:i+1});
      }
      labelsHtml+=`<div class="lbl-item" style="width:${sz.w}mm;height:${sz.h}mm">
        ${showShop?`<div class="lbl-shop">${shopName}</div>`:''}
        <div class="lbl-name">${p.name}</div>
        <div class="lbl-barcode">${svgToUse}</div>
        ${showPrice?`<div class="lbl-price">${fmt(p.price)}</div>`:''}
        ${footer?`<div class="lbl-footer">${footer}</div>`:''}
      </div>`;
    }
  });
  if(!totalLabels){toast(skipped?'সিলেক্ট করা পণ্যের বারকোড EAN-13 ফরম্যাটের সাথে মেলেনি':'বৈধ বারকোডসহ কোনো পণ্য পাওয়া যায়নি','warn');return;}
  if(uniqueMode&&printBatch.length){
    if(!DB.settings.labelSerials) DB.settings.labelSerials=[];
    DB.settings.labelSerials.unshift({id:`lb${uid()}`,date:printTime,items:printBatch});
    if(DB.settings.labelSerials.length>50) DB.settings.labelSerials=DB.settings.labelSerials.slice(0,50);
    save(KEYS.settings,DB.settings);
  }
  const html=`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Labels — ${today()}</title>
  <style>
  *{margin:0;padding:0;box-sizing:border-box}
  @page{size:A4;margin:8mm}
  body{font-family:Arial,sans-serif;display:flex;flex-wrap:wrap;gap:2mm;align-content:flex-start;background:#fff}
  .lbl-item{border:1px dashed #bbb;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:1.2mm;overflow:hidden;page-break-inside:avoid}
  .lbl-shop{font-size:7px;color:#666;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
  .lbl-name{font-size:${sz.fs}px;font-weight:700;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;line-height:1.15;color:#111}
  .lbl-barcode svg{max-width:100%;height:auto}
  .lbl-price{font-size:${sz.fs+1}px;font-weight:900;margin-top:0.5mm;color:#111}
  .lbl-footer{font-size:${Math.max(6,sz.fs-2)}px;color:#888;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
  @media print{.lbl-item{border:none}}
  </style></head>
  <body>${labelsHtml}
  <script>window.addEventListener("load",()=>{window.print();});<\/script>
  </body></html>`;
  try{
    const blob=new Blob([html],{type:'text/html;charset=utf-8'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;a.target='_blank';a.rel='noopener';
    document.body.appendChild(a);a.click();
    setTimeout(()=>{try{document.body.removeChild(a);}catch(e){}URL.revokeObjectURL(url);},2000);
    closeModal();
    toast(`🏷️ ${totalLabels}টি লেবেল খুলছে${uniqueMode?' (প্রতিটি ইউনিক বারকোড সহ)':''}${skipped?` (${skipped}টি বাদ গেছে — EAN-13 অমিল)`:''} — প্রিন্ট ডায়ালগ ব্যবহার করুন`);
    logActivity('🏷️','লেবেল প্রিন্ট',`${selected.length}টি পণ্যের মোট ${totalLabels}টি লেবেল${uniqueMode?' (ইউনিক বারকোড)':''}`);
  }catch(e){
    toast('লেবেল তৈরি করতে সমস্যা হয়েছে: '+e.message,'danger');
  }
}
function showLabelSerialHistory(){
  const list=DB.settings.labelSerials||[];
  openModal('📜 ইউনিক সিরিয়াল বারকোড ইতিহাস',`
    <p style="font-size:11px;color:var(--text2);margin-bottom:10px">যেসব প্রিন্ট জবে ইউনিক বারকোড ব্যবহার হয়েছে তার তালিকা (সর্বশেষ ৫০টি জব)।</p>
    ${list.length?list.map(batch=>`
      <div style="background:var(--card2);border:1px solid var(--border);border-radius:9px;padding:10px 12px;margin-bottom:8px">
        <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--text2);margin-bottom:6px">
          <span>${new Date(batch.date).toLocaleString('bn-BD')}</span><span>${batch.items.length}টি লেবেল</span>
        </div>
        <div style="max-height:120px;overflow-y:auto;font-family:monospace;font-size:11px;color:var(--text)">
          ${batch.items.map(it=>`<div>${it.productName} — <b style="color:var(--accent2)">${it.code}</b></div>`).join('')}
        </div>
      </div>`).join('')
    :'<div style="text-align:center;color:var(--text2);padding:20px">এখনো কোনো ইউনিক বারকোড জেনারেট হয়নি</div>'}
  `,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>`);
}

