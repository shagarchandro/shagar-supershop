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
  const t=localStorage.getItem('ss_theme')||'light';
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
let _notifFilter='all';
const _NF_ICON={info:'ℹ️',success:'✅',warn:'⚠️',danger:'🚨',order:'📋',sale:'💰'};
const _NF_LEAD=/^[\p{Extended_Pictographic}️‍\s]+/u;
// নোটিফিকেশনে ক্লিক করলে কোন পেজে যাবে (অ্যাডমিন)
function _nfTarget(n){
  if(n.go) return n.go;
  const t=n.title||'';
  if(/অর্ডার|ডেলিভারি/.test(t)) return 'orders';
  if(/স্টক|রিঅর্ডার|পণ্য গ্রহণ/.test(t)) return 'products';
  if(/বাকি আদায়|বাকি বিক্রয়/.test(t)) return 'due';
  if(/বিক্রয়|রিটার্ন|Undo|Flash|Discount/.test(t)) return 'sales';
  if(/অ্যাপয়েন্টমেন্ট/.test(t)) return 'appointments';
  if(/খরচ/.test(t)) return 'expenses';
  if(/ছুটি/.test(t)) return 'attendance';
  if(/লগইন|PIN|লগআউট/.test(t)) return 'activity';
  return '';
}
function _nfSave(){localStorage.setItem('ss_notifs',JSON.stringify(_notifs));renderNotifDot();renderNotifList();}
function addNotif(title,msg,type='info',go=''){
  // একই বার্তা অপঠিত থাকলে নতুন করে না জমিয়ে সবার ওপরে তুলে আনা হয়
  const same=_notifs.findIndex(n=>!n.read&&n.title===title&&n.msg===msg);
  if(same>=0){const [n]=_notifs.splice(same,1);n.time=new Date().toISOString();_notifs.unshift(n);_nfSave();return;}
  _notifs.unshift({id:uid(),title,msg,type,go,time:new Date().toISOString(),read:false});
  if(_notifs.length>50) _notifs=_notifs.slice(0,50);
  _nfSave();
  const b=$('notifBtn');if(b){b.classList.remove('ring');void b.offsetWidth;b.classList.add('ring');}
  if(type==='order'||type==='sale') playNotifSound(type);
}
function renderNotifDot(){
  const unread=_notifs.filter(n=>!n.read).length;
  const dot=$('notifDot');
  if(dot){
    dot.className='notif-dot'+(unread>0?' show':'');
    dot.textContent=unread>9?'৯+':unread.toLocaleString('bn-BD');
  }
  const chip=$('nfCount');
  if(chip){chip.textContent=unread.toLocaleString('bn-BD')+' নতুন';chip.classList.toggle('show',unread>0);}
}
function _nfAgo(iso){
  const d=new Date(iso),s=Math.floor((Date.now()-d)/1000);
  if(isNaN(d)) return '';
  if(s<45) return 'এইমাত্র';
  const m=Math.floor(s/60);
  if(m<60) return m.toLocaleString('bn-BD')+' মিনিট আগে';
  const h=Math.floor(m/60);
  if(h<24) return h.toLocaleString('bn-BD')+' ঘণ্টা আগে';
  return d.toLocaleString('bn-BD',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
}
function _nfDay(iso){
  const d=new Date(iso),t=new Date();
  const k=x=>x.getFullYear()*400+x.getMonth()*32+x.getDate();
  const diff=Math.round((new Date(t.getFullYear(),t.getMonth(),t.getDate())-new Date(d.getFullYear(),d.getMonth(),d.getDate()))/864e5);
  return diff<=0?'আজ':diff===1?'গতকাল':'আগের';
}
function setNotifFilter(f){
  _notifFilter=f;
  document.querySelectorAll('#nfTabs button').forEach(b=>b.classList.toggle('on',b.dataset.f===f));
  renderNotifList();
}
function renderNotifList(){
  const list=$('notifList');if(!list)return;
  const pass={all:()=>true,unread:n=>!n.read,sales:n=>n.type==='order'||n.type==='sale',alert:n=>n.type==='warn'||n.type==='danger'}[_notifFilter]||(()=>true);
  const rows=_notifs.filter(pass);
  const ra=$('nfReadAll');if(ra) ra.style.display=_notifs.some(n=>!n.read)?'':'none';
  const cl=document.querySelector('#notifPanel .nf-act .red');if(cl) cl.style.display=_notifs.length?'':'none';
  if(!rows.length){
    const empty=!_notifs.length;
    list.innerHTML=`<div class="nf-empty"><i>🔔</i><b>${empty?'কোনো নোটিফিকেশন নেই':'এই তালিকায় কিছু নেই'}</b><span>${empty?'নতুন অর্ডার, বিক্রয় বা সতর্কতা এলে এখানে দেখা যাবে।':'অন্য ট্যাব দেখুন।'}</span></div>`;
    return;
  }
  let day='',html='';
  rows.forEach(n=>{
    const g=_nfDay(n.time);
    if(g!==day){day=g;html+=`<div class="nf-day">${g}</div>`;}
    const lead=(String(n.title||'').match(_NF_LEAD)||[''])[0].replace(/\s/g,'');
    const title=String(n.title||'').replace(_NF_LEAD,'')||n.title||'';
    const type=_NF_ICON[n.type]?n.type:'info';
    html+=`<div class="nf-item t-${type}${n.read?'':' unread'}" data-id="${_esc(n.id)}" role="button" tabindex="0">
      <span class="nf-ic" aria-hidden="true">${lead||_NF_ICON[type]}</span>
      <div class="nf-body"><b>${_esc(title)}</b><p>${_esc(n.msg)}</p><time>${_nfAgo(n.time)}</time></div>
      <button type="button" class="nf-x" data-del="1" aria-label="মুছুন">✕</button></div>`;
  });
  list.innerHTML=html;
}
function markNotifRead(id){
  const n=_notifs.find(x=>x.id===id);if(n) n.read=true;
  _nfSave();
}
function markAllNotifsRead(){_notifs.forEach(n=>n.read=true);_nfSave();}
function deleteNotif(id){_notifs=_notifs.filter(n=>n.id!==id);_nfSave();}
function clearNotifs(){_notifs=[];_nfSave();}
function openNotif(id){
  const n=_notifs.find(x=>x.id===id);if(!n) return;
  n.read=true;_nfSave();
  const go=_nfTarget(n);
  if(go&&typeof isAdmin!=='undefined'&&isAdmin&&$('page-'+go)){
    $('notifPanel').classList.remove('show');
    (typeof admGo==='function'?admGo:showPage)(go);
  }
}
function toggleNotif(){
  const p=$('notifPanel');
  const show=!p.classList.contains('show');
  p.classList.toggle('show',show);
  if(show){
    const r=$('notifBtn').getBoundingClientRect();
    p.style.top=Math.round(r.bottom+8)+'px';
    p.style.right=Math.max(10,Math.round(innerWidth-r.right-8))+'px';
    renderNotifDot();renderNotifList();
  }
}
document.addEventListener('click',e=>{
  const p=$('notifPanel');if(!p) return;
  const path=e.composedPath?e.composedPath():[];
  if(!path.includes(p)&&!path.includes($('notifBtn'))) p.classList.remove('show');
});
document.addEventListener('click',e=>{
  const it=e.target.closest&&e.target.closest('#notifList .nf-item');if(!it) return;
  if(e.target.closest('[data-del]')) deleteNotif(it.dataset.id); else openNotif(it.dataset.id);
});
document.addEventListener('keydown',e=>{
  const it=e.target.closest&&e.target.closest('#notifList .nf-item');
  if(it&&(e.key==='Enter'||e.key===' ')&&e.target===it){e.preventDefault();openNotif(it.dataset.id);}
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
  const todayOrders=DB.orders.filter(o=>localDate(o.time)===todayStr).length;
  const todaySales=DB.sales.filter(s=>localDate(s.time)===todayStr).reduce((s,x)=>s+x.total,0);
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

