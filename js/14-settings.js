// ══════════════════════════════════════
//  SETTINGS
// ══════════════════════════════════════
function switchSettingsTab(tab,btn){
  document.querySelectorAll('.settings-tab-content').forEach(el=>{el.style.display='none';el.classList.remove('active')});
  document.querySelectorAll('.settings-tab-btn').forEach(b=>b.classList.remove('active'));
  const target=$('stab-'+tab);
  if(target){target.style.display='block';target.classList.add('active');}
  if(btn) btn.classList.add('active');
}

function loadSettings(){
  const s=DB.settings;
  $('setName').value=s.name||'';
  $('setAddr').value=s.addr||'';
  $('setPhone').value=s.phone||'';
  $('setTax').value=s.tax??5;
  const tm=$('setTaxMode');if(tm) tm.value=s.taxMode||'exclusive';
  $('setCurrency').value=s.currency||'৳';
  const mt=$('setMonthlyTarget');if(mt) mt.value=s.monthlyTarget||'';
  const rf=$('setReceiptFooter');if(rf) rf.value=s.receiptFooter||'';
  const al=$('setAutoLogout');if(al) al.value=s.autoLogoutMinutes||0;
  const eci=$('setExpectedCheckIn');if(eci) eci.value=s.expectedCheckIn||'09:00';
  const lst=$('setLowStockThreshold');if(lst) lst.value=s.lowStockThreshold||5;
  const lg=$('setLateGrace');if(lg) lg.value=s.lateGraceMinutes??15;
  // Contact & social
  const fields=['Email','Website','Facebook','Instagram','Whatsapp','Hours','FooterDesc','QuickLink1','QuickLink2'];
  fields.forEach(f=>{const el=$('set'+f);if(el) el.value=s[f.toLowerCase()]||'';});
  const bn=$('setBanners');if(bn) bn.value=(s.banners||[]).join('\n');
  // Apply saved brand color to picker UI
  if(s.brandColor){
    const cl=$('currentColorLabel');if(cl){cl.textContent=s.brandColor;cl.style.color=s.brandColor;}
    const cp=$('customColorPicker');if(cp) cp.value=s.brandColor;
  }
  // Clear change fields (don't pre-fill for security)
  const su=$('setAdminUser');if(su) su.value='';
  const se=$('setAdminEmail');if(se) se.value='';
  const sp=$('setPass');if(sp) sp.value='';
  const sc=$('setPassConfirm');if(sc) sc.value='';
  // Update admin info card
  const cu=$('adminCardUser');
  if(cu) cu.textContent=DB.adminUser||'admin';
  const ce=$('adminCardEmail');
  if(ce) ce.textContent=DB.adminEmail?`📧 ${DB.adminEmail}`:'📧 ইমেইল সেট করা হয়নি';
  // Coupon list
  if(!DB.settings.coupons) DB.settings.coupons=[];
  renderCoupons();
  // Logo + Staff
  renderLogoPreview();
  if(!DB.staff) DB.staff=[];
  renderStaffTable();
  // Void PIN status
  renderVoidPinStatus();
  // Loyalty settings
  if(!DB.loyalty) DB.loyalty={points:{},rate:1,minRedeem:100,redeemValue:1};
  renderLoyaltySettings();
  // Supplier
  if(!DB.settings.suppliers) DB.settings.suppliers=[];
  renderSuppliersTable();
  // Bundles
  if(!DB.settings.bundles) DB.settings.bundles=[];
  renderBundlesTable();
  // Recurring expenses
  if(!DB.settings.recurringExp) DB.settings.recurringExp=[];
  renderRecurringExp();
  // Scheduled discounts
  if(!DB.settings.scheduledDiscounts) DB.settings.scheduledDiscounts=[];
  renderScheduledDiscounts();
  // Branches
  if(!DB.settings.branches) DB.settings.branches=[];
  renderBranchTable();
  // Stock transfers
  if(!DB.settings.stockTransfers) DB.settings.stockTransfers=[];
  renderStockTransfers();
  // Discount rules
  if(!DB.settings.discountRules) DB.settings.discountRules=[];
  renderDiscountRules();
  // Backup reminder
  renderBackupReminder();
}

function renderVoidPinStatus(){
  const vs=$('voidPinStatus');
  const rb=$('removeVoidPinBtn');
  if(vs) vs.innerHTML=DB.voidPin
    ?`<span style="color:var(--success)">🔒 PIN চালু আছে — সব ডিলিট/রিফান্ডে PIN চাইবে</span>`
    :`<span style="color:var(--text2)">🔓 কোনো PIN সেট করা নেই — যেকোনো ডিলিট/রিফান্ড সরাসরি হবে</span>`;
  if(rb) rb.style.display=DB.voidPin?'inline-flex':'none';
  const sp=$('setVoidPin');if(sp) sp.value='';
  const spc=$('setVoidPinConfirm');if(spc) spc.value='';
}

function saveVoidPin(){
  const pin=($('setVoidPin')||{value:''}).value.trim();
  const confirm=($('setVoidPinConfirm')||{value:''}).value.trim();
  if(!/^\d{4,6}$/.test(pin)){toast('PIN অবশ্যই ৪-৬ সংখ্যার হতে হবে','warn');return;}
  if(pin!==confirm){toast('PIN দুটি মিলছে না','danger');return;}
  DB.voidPin=pin;
  save(KEYS.voidPin,pin);
  renderVoidPinStatus();
  toast('🔐 নিরাপত্তা PIN সেট হয়েছে ✅');
  logActivity('🔐','নিরাপত্তা PIN পরিবর্তন','ডিলিট/ভয়েড PIN আপডেট হয়েছে');
}

function removeVoidPin(){
  confirm2('PIN নিরাপত্তা বন্ধ করবেন? এরপর ডিলিট/রিফান্ডে PIN লাগবে না।',()=>{
    DB.voidPin='';
    save(KEYS.voidPin,'');
    renderVoidPinStatus();
    toast('PIN নিরাপত্তা বন্ধ করা হয়েছে','warn');
    logActivity('🔓','নিরাপত্তা PIN বন্ধ');
  });
}

function saveSettings(){
  DB.settings={
    ...DB.settings,
    name:$('setName').value,
    addr:$('setAddr').value,
    phone:$('setPhone').value,
    tax:Number.isFinite(parseFloat($('setTax').value))?parseFloat($('setTax').value):5,
    currency:$('setCurrency').value||'৳',
    monthlyTarget:parseFloat(($('setMonthlyTarget')||{value:0}).value)||0,
    taxMode:($('setTaxMode')||{value:'exclusive'}).value,
    email:($('setEmail')||{value:''}).value,
    website:($('setWebsite')||{value:''}).value,
    facebook:($('setFacebook')||{value:''}).value,
    instagram:($('setInstagram')||{value:''}).value,
    whatsapp:($('setWhatsapp')||{value:''}).value,
    hours:($('setHours')||{value:''}).value,
    footerdesc:($('setFooterDesc')||{value:''}).value,
    quicklink1:($('setQuickLink1')||{value:''}).value,
    quicklink2:($('setQuickLink2')||{value:''}).value,
    banners:($('setBanners')||{value:''}).value.split('\n').map(v=>v.trim()).filter(Boolean),
    receiptFooter:($('setReceiptFooter')||{value:''}).value,
    autoLogoutMinutes:parseInt(($('setAutoLogout')||{value:0}).value)||0,
    lowStockThreshold:parseInt(($('setLowStockThreshold')||{value:5}).value)||5
  };
  save(KEYS.settings,DB.settings);

  // Admin username
  const newUser=($('setAdminUser')||{value:''}).value.trim();
  if(newUser){
    DB.adminUser=newUser;
    save(KEYS.adminUser,newUser);
  }

  // Admin email
  const newEmail=($('setAdminEmail')||{value:''}).value.trim().toLowerCase();
  if(newEmail){
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)){
      toast('সঠিক ইমেইল ঠিকানা দিন','warn');return;
    }
    DB.adminEmail=newEmail;
    save(KEYS.adminEmail,newEmail);
  }

  // Password change
  const np=($('setPass')||{value:''}).value;
  const nc=($('setPassConfirm')||{value:''}).value;
  if(np){
    if(np.length<6){toast('পাসওয়ার্ড কমপক্ষে ৬ অক্ষর হতে হবে','warn');return;}
    if(np!==nc){toast('পাসওয়ার্ড মিলছে না','danger');return;}
    DB.adminPass=np;
    save(KEYS.adminPass,np);
  }

  // Update admin info card
  const cu=$('adminCardUser');if(cu) cu.textContent=DB.adminUser||'admin';
  const ce=$('adminCardEmail');if(ce) ce.textContent=DB.adminEmail?`📧 ${DB.adminEmail}`:'📧 ইমেইল সেট করা হয়নি';
  // Clear sensitive fields
  const fields=['setAdminUser','setAdminEmail','setPass','setPassConfirm'];
  fields.forEach(id=>{const el=$(id);if(el)el.value='';});

  $('shopNameDisplay').textContent=DB.settings.name;
  $('shopSubDisplay').textContent=DB.settings.addr;
  if(window._updateFooter) window._updateFooter();
  toast('সেটিংস সেভ হয়েছে ✅');
  realtimeUpdate();
}

// ══════════════════════════════════════
//  PAGINATION
// ══════════════════════════════════════
window._pageCallbacks={};
function renderPagination(containerId,pages,current,callback){
  const c=$(containerId);if(!c)return;
  if(pages<=1){c.innerHTML='';return;}
  window._pageCallbacks[containerId]=callback;
  let html='';
  for(let i=1;i<=pages;i++){
    html+=`<button class="${i===current?'active':''}" onclick="window._pageCallbacks['${containerId}'](${i})">${i}</button>`;
  }
  c.innerHTML=html;
}

