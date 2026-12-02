// ══════════════════════════════════════
//  AUTH
// ══════════════════════════════════════
let isAdmin=false;
let _loginTab='owner'; // 'owner' or 'staff'

function switchLoginTab(tab){
  _loginTab=tab;
  const owner=tab==='owner';
  $('loginTabOwner').setAttribute('aria-pressed',owner);
  $('loginTabStaff').setAttribute('aria-pressed',!owner);
  $('loginUserLabel').textContent=owner?'ইউজারনেম বা ইমেইল':'স্টাফ ইউজারনেম বা ফোন';
  $('loginUser').placeholder=owner?'যেমন: admin':'যেমন: 01XXXXXXXXX';
  $('loginErr').style.display='none';
  if(!_isTouch()) $('loginUser').focus();
}
// ফোনে নিজে থেকে কীবোর্ড না খোলার জন্য
function _isTouch(){return matchMedia('(pointer:coarse)').matches;}
function _checkCaps(e){
  if(e.getModifierState) $('capsWarn').hidden=!e.getModifierState('CapsLock');
}

function _setAdminUI(on){
  isAdmin=on;
  const na=$('navAdmin'),lb=$('logoutBtn'),ns=$('navShop'),qb=$('adminQuickBar'),db=$('dayCloseBtn');
  // লগইন অবস্থায়ও Admin বাটন থাকবে, যাতে Shop থেকে ফেরা যায়
  if(na) na.style.display='inline-flex';
  if(lb){
    lb.style.display=on?'inline-flex':'none';
    const displayName=currentStaff?`${currentStaff.name} (${staffRoleLabel(currentStaff.role)})`:(DB.adminUser||'admin');
    lb.innerHTML=on?`👤 ${displayName} <span style="opacity:.6;margin-left:4px;font-size:11px">▾</span>`:'🚪 Logout';
  }
  if(db) db.style.display=(on&&!currentStaff)?'inline-flex':'none';
  if(ns) ns.classList.toggle('active',!on);
  if(qb) qb.classList.toggle('show',on);
  const pbn=$('posBottomNav');if(pbn) pbn.style.display=(on&&window.innerWidth<=768)?'flex':'none';
  const calcFab=$('calcFab');if(calcFab) calcFab.classList.toggle('show',on);
  setTimeout(_checkTopnavScrollEnd,50);
}

function showAdminLogin(){
  const lo=$('loginOverlay');if(!lo)return;
  // Update login box with shop info
  const logoEl=$('loginLogo'),nameEl=$('loginShopName');
  if(logoEl) logoEl.innerHTML=DB.settings.logo?`<img src="${_esc(DB.settings.logo)}" alt="">`:'🛒';
  if(nameEl) nameEl.textContent=DB.settings.name||'SuperShop';
  // Restore remembered username
  const remembered=localStorage.getItem('ss_remember_user');
  $('loginUser').value=remembered||'';
  $('loginRemember').checked=!!remembered;
  // Clear error and password
  const le=$('loginErr');if(le){le.style.display='none';le.textContent='';}
  const lp=$('loginPass');lp.value='';lp.type='password';
  const eye=lp.nextElementSibling;eye.textContent='👁️';eye.title='দেখান';
  $('capsWarn').hidden=true;
  // ডিফল্ট পাসওয়ার্ড চালু থাকলেই কেবল সেটি দেখানো হয়
  $('loginHint').hidden=DB.adminPass!=='admin123';
  // Reset tab
  switchLoginTab('owner');
  lo.classList.add('show');
  // Focus username or password
  if(!_isTouch()) setTimeout(()=>($('loginUser').value?$('loginPass'):$('loginUser')).focus(),150);
}

function closeLogin(){
  const lo=$('loginOverlay');if(lo) lo.classList.remove('show');
}

let currentStaff=null;

function _showLoginLoading(loading){
  const btn=$('loginBtn');
  if(!btn) return;
  if(loading){
    btn.disabled=true;
    btn.textContent='প্রবেশ করছে…';
  }else{
    btn.disabled=false;
    btn.textContent='প্রবেশ করুন';
  }
}

function _showLoginError(msg){
  const le=$('loginErr');
  if(!le) return;
  le.textContent=msg||'ইউজারনেম বা পাসওয়ার্ড ভুল হয়েছে';
  le.style.display='block';
  // Shake animation
  le.style.animation='none';
  requestAnimationFrame(()=>{le.style.animation='shake .4s ease';});
  const lp=$('loginPass');if(lp){lp.value='';lp.focus();}
}

function _postLoginSuccess(name, role){
  _sessionStart=Date.now();
  closeLogin();
  _setAdminUI(true);
  applyStaffPermissions();
  switchPanel('admin');
  loadAdminData();
  updateAdminQuickBar();
  updateSidebarProfile();
  updateSidebarSessionTime();
  const roleLabel=role?staffRoleLabel(role):'Admin';
  toast(`✅ স্বাগতম, ${name}! (${roleLabel})`,'success');
  addNotif('🔐 লগইন সফল',`${name} (${roleLabel}) প্রবেশ করেছেন`,'success');
  startAutoLogoutTimer();
}

function doLogin(){
  if($('loginBtn').disabled) return;
  const u=($('loginUser')||{value:''}).value.trim();
  const p=($('loginPass')||{value:''}).value;
  const remember=($('loginRemember')||{checked:false}).checked;

  if(!u||!p){_showLoginError('ইউজারনেম ও পাসওয়ার্ড দুটোই দিন');return;}

  _showLoginLoading(true);

  // Small delay for UX (prevents brute-force feel)
  setTimeout(()=>{
    _showLoginLoading(false);
    const validOwner=u==='admin'||u===DB.adminUser||(DB.adminEmail&&u===DB.adminEmail);

    // Owner login
    if(validOwner&&p===DB.adminPass){
      currentStaff=null;
      if(remember) localStorage.setItem('ss_remember_user',u);
      else localStorage.removeItem('ss_remember_user');
      sessionStorage.setItem('ss_admin_session','1');
      sessionStorage.removeItem('ss_staff_id');
      sessionStorage.setItem('ss_admin_page',sessionStorage.getItem('ss_admin_page')||'dashboard');
      logActivity('🔐','Owner লগইন',`ব্যবহারকারী: ${u}`);
      _postLoginSuccess(DB.adminUser||'Admin','owner');
      if(DB.adminPass==='admin123') setTimeout(()=>toast('⚠️ ডিফল্ট পাসওয়ার্ড চালু আছে — Settings থেকে বদলে নিন','warn'),1500);
      return;
    }

    // Staff login
    const staffMatch=(DB.staff||[]).find(s=>
      (s.username===u||s.phone===u)&&s.password===p&&s.active!==false
    );
    if(staffMatch){
      currentStaff=staffMatch;
      staffMatch.lastLogin=new Date().toISOString();
      save(KEYS.staff,DB.staff);
      if(remember) localStorage.setItem('ss_remember_user',u);
      else localStorage.removeItem('ss_remember_user');
      sessionStorage.setItem('ss_admin_session','1');
      sessionStorage.setItem('ss_staff_id',staffMatch.id);
      sessionStorage.setItem('ss_admin_page',staffMatch.role==='pos'?'pos':'dashboard');
      logActivity('👤','স্টাফ লগইন',`${staffMatch.name} — ${staffRoleLabel(staffMatch.role)}`);
      _postLoginSuccess(staffMatch.name,staffMatch.role);
      return;
    }

    // Failed
    logActivity('⚠️','লগইন ব্যর্থ',`ব্যবহারকারী: ${u}`);
    _showLoginError('ইউজারনেম বা পাসওয়ার্ড ভুল হয়েছে। আবার চেষ্টা করুন।');
  }, 400);
}

function staffRoleLabel(role){
  return{owner:'মালিক',manager:'ম্যানেজার',cashier:'ক্যাশিয়ার',pos:'POS অপারেটর'}[role]||role;
}

// ══════════════════════════════════════
//  STAFF PERMISSION SYSTEM
//  Owner > Manager > Cashier > POS Operator
// ══════════════════════════════════════
const ROLE_PERMISSIONS={
  // Manager: সব কিছু দেখতে ও করতে পারবে, শুধু মালিকানা-পর্যায়ের settings পরিবর্তন করতে পারবে না
  manager:{
    pages:['dashboard','products','categories','orders','reviews','pos','sales','customers','due','expenses','activity'],
    hideSidebarPages:['settings'],
    posAdvanced:'all',       // Cash Float, Undo, Flash Sale, GRN, Day Close সব পারবে
    mobileNav:['dashboard','sales','products','search'],
    canDelete:true,          // PIN থাকলে PIN দিয়ে
    canRefund:true,
    canEditProduct:true,
    canBatchPrice:true,
    canGRN:true,
    canCashFloat:true,
    canFlashSale:true,
    canDayClose:true,
    canUndo:true,
    canViewReports:true,
  },
  // Cashier: দৈনিক বিক্রয় কাজ — POS, অর্ডার, বিক্রয়, বাকি আদায়। স্টক/মূল্য/ব্যবসায়িক তথ্য পরিবর্তন করতে পারবে না
  cashier:{
    pages:['pos','orders','sales','due'],
    hideSidebarPages:['reviews','products','categories','customers','expenses','activity','settings','cashbook','ai'],
    posAdvanced:'limited',   // শুধু Day Close + Undo
    mobileNav:['sales','search'],
    canDelete:false,         // ডিলিট করতে পারবে না
    canRefund:false,         // রিফান্ড করতে পারবে না
    canEditProduct:false,
    canBatchPrice:false,
    canGRN:false,
    canCashFloat:false,
    canFlashSale:false,
    canDayClose:true,        // নিজের দিনের হিসাব মিলাতে পারবে
    canUndo:true,            // ভুল বিল বাতিল করতে পারবে (30 মিনিটের মধ্যে)
    canViewReports:false,
  },
  // POS Operator: শুধুমাত্র বিল বানানো — আর কিছুই না
  pos:{
    pages:['pos'],
    hideSidebarPages:['reviews','dashboard','products','categories','orders','sales','customers','due','expenses','activity','settings','cashbook','appointments','ai'],
    posAdvanced:'none',      // কোনো advanced বাটন নেই
    mobileNav:[],            // শুধু POS নিজেই
    canDelete:false,
    canRefund:false,
    canEditProduct:false,
    canBatchPrice:false,
    canGRN:false,
    canCashFloat:false,
    canFlashSale:false,
    canDayClose:false,
    canUndo:false,
    canViewReports:false,
  }
};

// ড্যাশবোর্ডের শর্টকাট থেকে পেজ খোলা
function admGo(id){showPage(id,document.querySelector(`.sidebar-item[onclick*="'${id}'"]`));}
function applyStaffPermissions(){
  document.querySelectorAll('[data-adm]').forEach(b=>b.style.display='');
  // ── Step 1: সব কিছু reset করো (owner/no-staff দেখছে assumed) ──
  document.querySelectorAll('.sidebar-item').forEach(btn=>btn.style.display='');
  const posAdv=$('posAdvancedBtns');
  if(posAdv){
    posAdv.style.display='flex';
    posAdv.querySelectorAll('button').forEach(b=>b.style.display='');
  }
  ['pbnDashboard','pbnSales','pbnProducts','pbnSearch'].forEach(id=>{
    const el=$(id);if(el) el.style.display='';
  });

  if(!currentStaff) return; // Owner — সব কিছু দেখে, কোনো সীমা নেই

  const role=currentStaff.role;
  const perms=ROLE_PERMISSIONS[role]||ROLE_PERMISSIONS.pos;

  document.querySelectorAll('[data-adm]').forEach(b=>{
    const k=b.dataset.adm;
    const blocked=k==='addProduct'?!perms.canEditProduct||perms.hideSidebarPages.includes('products'):perms.hideSidebarPages.includes(k);
    if(blocked) b.style.display='none';
  });

  // ── Step 2: Sidebar pages hide করো ──
  document.querySelectorAll('.sidebar-item').forEach(btn=>{
    const m=btn.getAttribute('onclick')?.match(/showPage\('(\w+)'/);
    if(m&&perms.hideSidebarPages.includes(m[1])) btn.style.display='none';
  });

  // ── Step 3: POS Topbar advanced buttons ──
  if(posAdv){
    if(perms.posAdvanced==='none'){
      // POS Operator — সব লুকাও
      posAdv.style.display='none';
    }else if(perms.posAdvanced==='limited'){
      // Cashier — শুধু Day Close + Undo রাখো
      posAdv.querySelectorAll('button').forEach(btn=>{
        const oc=btn.getAttribute('onclick')||'';
        const allowed=oc.includes('showDayClose')||oc.includes('undoLastSale');
        btn.style.display=allowed?'':'none';
      });
    }
    // 'all' → সব দেখাও (already reset above)
  }

  // ── Step 4: Mobile Bottom Nav ──
  const allMobileIds=['pbnDashboard','pbnSales','pbnProducts','pbnSearch'];
  allMobileIds.forEach(id=>{
    if(!perms.mobileNav.includes(id.replace('pbn','').toLowerCase())){
      const el=$(id);if(el) el.style.display='none';
    }
  });

  // ── Step 5: Sales/Products table-এ sensitive বাটন hide ──
  // Delete বাটন (Sales, Products, Orders table-এ)
  // এগুলো dynamically render হয় তাই renderXXX functions-এ গিয়ে check করে

  // ── Step 6: POS-এ split payment, custom item, barcode scan allow (সবার জন্য) ──
  // এগুলো সব roles-এর জন্য allow — POS-এর core functionality

  // ── Step 7: Toast — কে লগইন করেছে জানাও ──
  const roleLabel={'manager':'ম্যানেজার','cashier':'ক্যাশিয়ার','pos':'POS অপারেটর'}[role]||role;
  toast(`👤 ${currentStaff.name} (${roleLabel}) লগইন — সীমিত অ্যাক্সেসে কাজ করছেন`,'info');
}

// Permission check helper — যেকোনো জায়গা থেকে call করা যাবে
function canDo(action){
  if(!currentStaff) return true; // Owner — সব পারে
  const perms=ROLE_PERMISSIONS[currentStaff.role]||ROLE_PERMISSIONS.pos;
  return perms[action]===true;
}


function logoutAdmin(){
  const name=currentStaff?currentStaff.name:(DB.adminUser||'Admin');
  const role=currentStaff?staffRoleLabel(currentStaff.role):'Owner';
  const billN=typeof posBill!=='undefined'?posBill.length:0;
  const heldN=typeof _heldBills!=='undefined'?_heldBills.length:0;
  const notes=(billN?`<div class="cf-note red"><b>⚠️</b><span>POS-এ ${billN}টি পণ্যের একটি অসম্পূর্ণ বিল আছে। আগে বিলটি সম্পন্ন করুন বা হোল্ড করুন।</span></div>`:'')
    +(heldN?`<div class="cf-note"><b>⏸️</b><span>${heldN}টি হোল্ড করা বিল আছে। এগুলো নিরাপদে সংরক্ষিত থাকবে।</span></div>`:'');
  window._confirmCb=_doLogout;
  openModal('লগআউট',
    `<div class="cf-warn"><div class="cf-ic" aria-hidden="true">🚪</div>
     <div class="cf-title">লগআউট করবেন?</div>
     <div class="cf-text">লগআউটের পর আবার পাসওয়ার্ড দিয়ে ঢুকতে হবে।</div>
     <div class="cf-me"><i>${_esc(Array.from(String(name).trim())[0]||'A')}</i><div><b>${_esc(name)}</b><span>${_esc(role)}</span></div></div>
     ${notes}</div>`,
    `<button class="btn btn-danger" id="cfOk" onclick="runConfirm()">লগআউট</button>
     <button class="btn btn-ghost" id="cfNo" onclick="closeModal()">থেকে যান</button>`);
  $('modalBox').classList.add('cf-modal');
  $('modalBox').setAttribute('role','alertdialog');
  setTimeout(()=>{const b=$('cfNo');if(b) b.focus();},60);
}
function _doLogout(){
  const name=currentStaff?currentStaff.name:(DB.adminUser||'Admin');
  logActivity('🚪','লগআউট',`${name} সেশন শেষ করেছেন`);
  isAdmin=false;currentStaff=null;
  sessionStorage.removeItem('ss_admin_session');
  sessionStorage.removeItem('ss_admin_page');
  sessionStorage.removeItem('ss_staff_id');
  stopAutoLogoutTimer();
  closeSidebar();
  _setAdminUI(false);
  document.body.classList.remove('admin-mode');
  switchPanel('shop');
  toast('👋 লগআউট সফল','info');
}

// ══════════════════════════════════════
//  PANEL SWITCH
// ══════════════════════════════════════
function switchPanel(p){
  if(p==='admin'&&!isAdmin){showAdminLogin();return;}
  document.querySelectorAll('.panel').forEach(el=>el.classList.remove('active'));
  const footer=$('siteFooter');
  if(p==='admin'){
    $('adminPanel').style.display='flex';
    $('adminPanel').classList.add('active');
    document.body.classList.add('admin-mode');
    if(footer) footer.style.display='none';
  }else{
    $('shopPanel').classList.add('active');
    $('adminPanel').style.display='none';
    document.body.classList.remove('admin-mode');
    if(footer) footer.style.display='';
  }
}

function showPage(id,btn){
  if(!isAdmin){showAdminLogin();return;}
  // Staff permission guard
  if(currentStaff){
    const perms=ROLE_PERMISSIONS[currentStaff.role]||ROLE_PERMISSIONS.pos;
    if(perms.hideSidebarPages.includes(id)){
      toast('⛔ আপনার এই পেজে অ্যাক্সেস নেই','warn');return;
    }
  }
  // Save scroll position of current page before switching
  const curActive=document.querySelector('.page.active');
  if(curActive) saveScrollPosition(curActive.id.replace('page-',''));
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  $(`page-${id}`).classList.add('active');
  document.querySelectorAll('.sidebar-item').forEach(b=>b.classList.remove('active'));
  if(btn) btn.classList.add('active');
  document.querySelectorAll('#posBottomNav .pbn-item').forEach(b=>b.classList.toggle('active',!!b.getAttribute('onclick')?.includes(`showPage('${id}'`)));
  const renderers={dashboard:loadDash,products:renderProducts,categories:renderCats,orders:renderOrders,reviews:renderAdminReviews,pos:renderPOS,sales:renderSales,customers:renderCustomers,due:renderDuePage,expenses:renderExp,activity:renderActivityLog,settings:loadSettings,cashbook:renderCashbook,appointments:renderAppointments,attendance:renderAttendance,payroll:renderPayroll,ai:()=>{loadAiKeyField();}};
  if(renderers[id]) renderers[id]();
  // Restore scroll position for this page
  restoreScrollPosition(id);
  if(window.innerWidth<=768) closeSidebar();
  sessionStorage.setItem('ss_admin_page', id);
}

