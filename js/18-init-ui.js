// ══════════════════════════════════════
//  INIT
// ══════════════════════════════════════
// ══════════════════════════════════════
//  THEME TOGGLE
// ══════════════════════════════════════
function toggleTheme(){
  const body=document.body;
  const isLight=body.classList.contains('light-theme');
  const isAmoled=body.classList.contains('amoled-theme');
  body.classList.remove('light-theme','amoled-theme');
  let nextTheme,icon;
  if(!isLight&&!isAmoled){nextTheme='light';icon='☀️';}
  else if(isLight){nextTheme='amoled';icon='⬛';}
  else{nextTheme='dark';icon='🌙';}
  if(nextTheme==='light') body.classList.add('light-theme');
  if(nextTheme==='amoled') body.classList.add('amoled-theme');
  const tb=$('themeBtn');if(tb) tb.textContent=icon;
  localStorage.setItem('ss_theme',nextTheme);
  if(isAdmin&&$('page-dashboard').classList.contains('active')){
    drawBarChart();drawPieChart();
  }
  toast(`${icon} ${nextTheme==='light'?'লাইট':nextTheme==='amoled'?'AMOLED':'ডার্ক'} থিম`);
}
function loadTheme(){
  const t=localStorage.getItem('ss_theme')||'dark';
  document.body.classList.remove('light-theme','amoled-theme');
  const tb=$('themeBtn');
  if(t==='light'){document.body.classList.add('light-theme');if(tb)tb.textContent='☀️';}
  else if(t==='amoled'){document.body.classList.add('amoled-theme');if(tb)tb.textContent='⬛';}
  else{if(tb)tb.textContent='🌙';}
}

// ══════════════════════════════════════
//  NOTIFICATIONS
// ══════════════════════════════════════
let _notifs=JSON.parse(localStorage.getItem('ss_notifs')||'[]');
function addNotif(title,msg,type='info'){
  _notifs.unshift({id:uid(),title,msg,type,time:new Date().toISOString(),read:false});
  if(_notifs.length>30) _notifs=_notifs.slice(0,30);
  localStorage.setItem('ss_notifs',JSON.stringify(_notifs));
  renderNotifDot();renderNotifList();
  if(type==='order'||type==='sale') playNotifSound(type);
}
function renderNotifDot(){
  const unread=_notifs.filter(n=>!n.read).length;
  const dot=$('notifDot');if(dot) dot.className='notif-dot'+(unread>0?' show':'');
}
function renderNotifList(){
  const list=$('notifList');if(!list)return;
  if(!_notifs.length){list.innerHTML='<div class="qs-empty">কোনো নোটিফিকেশন নেই</div>';return;}
  const icons={info:'ℹ️',success:'✅',warn:'⚠️',danger:'🚨',order:'📋',sale:'💰'};
  list.innerHTML=_notifs.map(n=>`
    <div class="notif-item ${n.read?'':'unread'}" onclick="markNotifRead('${n.id}')">
      <div class="ni-title">${icons[n.type]||'🔔'} ${n.title}</div>
      <div style="font-size:12px;color:var(--text2);margin:2px 0">${n.msg}</div>
      <div class="ni-time">${new Date(n.time).toLocaleString('bn-BD')}</div>
    </div>`).join('');
}
function markNotifRead(id){
  const n=_notifs.find(x=>x.id===id);if(n) n.read=true;
  localStorage.setItem('ss_notifs',JSON.stringify(_notifs));
  renderNotifDot();renderNotifList();
}
function clearNotifs(){_notifs=[];localStorage.setItem('ss_notifs','[]');renderNotifDot();renderNotifList();}
function toggleNotif(){
  const p=$('notifPanel');
  const show=!p.classList.contains('show');
  p.classList.toggle('show',show);
  if(show){_notifs.forEach(n=>n.read=true);localStorage.setItem('ss_notifs',JSON.stringify(_notifs));renderNotifDot();renderNotifList();}
}
document.addEventListener('click',e=>{
  if(!e.target.closest('#notifBtn')&&!e.target.closest('#notifPanel')) $('notifPanel')&&$('notifPanel').classList.remove('show');
});

// ══════════════════════════════════════
//  QUICK SEARCH
// ══════════════════════════════════════
function toggleQuickSearch(){
  const qs=$('quickSearch');
  qs.classList.toggle('show');
  if(qs.classList.contains('show')) setTimeout(()=>$('qsInput')&&$('qsInput').focus(),100);
}
function closeQuickSearch(){$('quickSearch').classList.remove('show');}
function doQuickSearch(q){
  const res=$('qsResults');if(!res)return;
  q=q.trim();
  if(!q||q.length<1){res.innerHTML='<div class="qs-empty">পণ্য, অর্ডার, কাস্টমার, বিক্রয় খুঁজুন...</div>';return;}
  // Use the enhanced runQuickSearch that covers products + orders + sales + customers
  runQuickSearch(q);
}

// ══════════════════════════════════════
//  ADMIN QUICK BAR UPDATE
// ══════════════════════════════════════
// ══════════════════════════════════════
//  SIDEBAR FUNCTIONS
// ══════════════════════════════════════
function updateSidebarProfile(){
  if(!isAdmin) return;
  const name=currentStaff?currentStaff.name:(DB.adminUser||'Admin');
  const role=currentStaff?staffRoleLabel(currentStaff.role):'Owner';
  const roleIcon=currentStaff?({'manager':'🧑‍💼','cashier':'🧾','pos':'🖥️'}[currentStaff.role]||'👤'):'👑';
  // Avatar
  const av=$('sidebarAvatar');
  if(av){
    if(DB.settings.logo){
      av.innerHTML=`<img src="${DB.settings.logo}" style="width:100%;height:100%;object-fit:cover;border-radius:12px">`;
    }else{
      av.textContent=name.charAt(0).toUpperCase();
      av.style.background=currentStaff?'linear-gradient(135deg,#748ffc,#4a6cf7)':'linear-gradient(135deg,var(--accent),#c0223d)';
    }
  }
  const un=$('sidebarUserName');if(un) un.textContent=name;
  const ur=$('sidebarUserRole');if(ur) ur.textContent=`${roleIcon} ${role}`;
  // Date
  const sd=$('sidebarDate');if(sd) sd.textContent=new Date().toLocaleDateString('bn-BD',{day:'numeric',month:'short'});
}

// Sidebar menu search/filter
function filterSidebar(q){
  q=(q||'').toLowerCase().trim();
  // Filter items
  document.querySelectorAll('#sidebar .sidebar-item').forEach(btn=>{
    const label=(btn.dataset.label||btn.textContent||'').toLowerCase();
    btn.style.display=(!q||label.includes(q))?'flex':'none';
  });
  // Show/hide section groups
  document.querySelectorAll('#sidebar .sidebar-section').forEach(sec=>{
    const hasVisible=[...sec.querySelectorAll('.sidebar-item')].some(b=>b.style.display!=='none');
    sec.style.display=hasVisible?'':'none';
  });
  // Clear search — restore all if empty
  if(!q){
    document.querySelectorAll('#sidebar .sidebar-section').forEach(sec=>sec.style.display='');
    document.querySelectorAll('#sidebar .sidebar-item').forEach(btn=>btn.style.display='');
    applyStaffPermissions(); // Re-apply role restrictions after clear
  }
}

// Session timer in sidebar
let _sessionStart=Date.now();
function updateSidebarSessionTime(){
  const el=$('sidebarSessionTime');if(!el||!isAdmin) return;
  const mins=Math.floor((Date.now()-_sessionStart)/60000);
  if(mins<1) el.textContent='সেশন শুরু হয়েছে';
  else if(mins<60) el.textContent=`${mins} মিনিট ধরে সক্রিয়`;
  else{const h=Math.floor(mins/60),m=mins%60;el.textContent=`${h} ঘণ্টা ${m} মিনিট`;}
}
setInterval(()=>{if(isAdmin)updateSidebarSessionTime();},60000);

function updateAdminQuickBar(){
  const bar=$('adminQuickBar');if(!bar)return;
  if(!isAdmin){bar.classList.remove('show');return;}
  bar.classList.add('show');
  const todayStr=today();
  const todayOrders=DB.orders.filter(o=>o.time.slice(0,10)===todayStr).length;
  const todaySales=DB.sales.filter(s=>s.time.slice(0,10)===todayStr).reduce((s,x)=>s+x.total,0);
  const lowStock=DB.products.filter(p=>isLowOrOutStock(p)).length;
  const qbP=$('qbProducts');if(qbP) qbP.textContent=DB.products.length;
  const qbO=$('qbOrders');if(qbO) qbO.textContent=todayOrders;
  const qbS=$('qbSales');if(qbS) qbS.textContent=fmt(todaySales);
  const qbL=$('qbLow');if(qbL) qbL.textContent=lowStock;
  const qbC=$('qbCusts');if(qbC) qbC.textContent=DB.custUsers.length;
  // Due payments
  const totalDueAmt=getDueSales().reduce((s,x)=>s+x.dueAmount,0);
  const qbDw=$('qbDueWrap'),qbD=$('qbDue');
  if(qbDw) qbDw.style.display=totalDueAmt>0?'inline-flex':'none';
  if(qbD) qbD.textContent=fmt(totalDueAmt);
  // Stock alert on dashboard
  if(lowStock>0){
    const sab=$('stockAlertBar');
    if(sab){
      const lowItems=DB.products.filter(p=>isLowOrOutStock(p)).map(p=>`${p.name}(${p.stock})`).join(', ');
      sab.innerHTML=`⚠️ <b>${lowStock}টি পণ্যের স্টক কম:</b> ${lowItems}`;
      sab.classList.add('show');
    }
    // Send notification if new
    if(lowStock>0) addNotif('⚠️ কম স্টক সতর্কতা',`${lowStock}টি পণ্যের স্টক থ্রেশহোল্ডের নিচে নেমেছে`,'warn');
  }
}

