// ══════════════════════════════════════
//  SPLASH SCREEN
// ══════════════════════════════════════
const splashScreen={
  _progress:0,
  _msgs:['পণ্য লোড হচ্ছে...','বিক্রয় ডেটা...','সেটিংস প্রস্তুত...','প্রায় সম্পন্ন...','স্বাগতম! 🎉'],
  set(pct,msgIdx){
    const bar=$('splashBar');if(bar) bar.style.width=pct+'%';
    const msg=$('splashMsg');if(msg) msg.textContent=this._msgs[msgIdx]||'';
  },
  hide(){
    const el=$('splashScreen');if(!el)return;
    el.style.transition='opacity .6s ease, transform .6s ease';
    el.style.opacity='0';el.style.transform='scale(1.03)';
    setTimeout(()=>{el.style.display='none';},650);
  }
};

// Simulate loading steps before DOMContentLoaded completes
(()=>{
  let p=0;
  const steps=[
    [20,0,80],[45,1,120],[65,2,180],[85,3,250],[100,4,350]
  ];
  steps.forEach(([pct,msg,delay])=>{
    setTimeout(()=>splashScreen.set(pct,msg),delay);
  });
})();

(function initPWA(){
  // Inline manifest (no separate file needed)
  const manifest={
    name:'SuperShop Management System',
    short_name:'SuperShop',
    description:'প্রফেশনাল শপ ম্যানেজমেন্ট সিস্টেম',
    start_url:'.',
    display:'standalone',
    background_color:'#0d1b2a',
    theme_color:'#ff4d6d',
    orientation:'any',
    icons:[
      {src:"data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 192 192'><rect width='192' height='192' rx='32' fill='%23ff4d6d'/><text y='150' font-size='140' x='16'>🛒</text></svg>",sizes:'192x192',type:'image/svg+xml'},
      {src:"data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'><rect width='512' height='512' rx='80' fill='%23ff4d6d'/><text y='400' font-size='380' x='40'>🛒</text></svg>",sizes:'512x512',type:'image/svg+xml'}
    ]
  };
  const blob=new Blob([JSON.stringify(manifest)],{type:'application/json'});
  const url=URL.createObjectURL(blob);
  const el=document.getElementById('pwaManifest');
  if(el) el.href=url;

  // Install prompt
  let _deferredInstallPrompt=null;
  window.addEventListener('beforeinstallprompt',e=>{
    e.preventDefault();
    _deferredInstallPrompt=e;
    const btn=$('pwaInstallBtn');
    if(btn) btn.style.display='inline-flex';
  });
  window.addEventListener('appinstalled',()=>{
    const btn=$('pwaInstallBtn');
    if(btn) btn.style.display='none';
    toast('✅ SuperShop আপনার ডিভাইসে ইনস্টল হয়েছে!');
    logActivity('📱','PWA ইনস্টল','SuperShop মোবাইল অ্যাপ হিসেবে ইনস্টল হয়েছে');
  });
  window._triggerPWAInstall=()=>{
    if(_deferredInstallPrompt){
      _deferredInstallPrompt.prompt();
      _deferredInstallPrompt.userChoice.then(r=>{
        if(r.outcome==='accepted') toast('✅ ইনস্টল করা হচ্ছে...');
        _deferredInstallPrompt=null;
      });
    }else{
      openModal('📱 App ইনস্টল করুন',`
        <div style="text-align:center;padding:10px 0">
          <div style="font-size:48px;margin-bottom:12px">📱</div>
          <p style="font-size:13px;color:var(--text2);line-height:1.8;margin-bottom:14px">
            SuperShop মোবাইল App হিসেবে ইনস্টল করতে:
          </p>
          <div style="background:var(--card2);border-radius:9px;padding:12px;text-align:left;font-size:12px;line-height:2">
            <b>Android (Chrome):</b> মেনু → "Add to Home Screen" বা "Install App"<br>
            <b>iPhone (Safari):</b> Share বাটন → "Add to Home Screen"<br>
            <b>Desktop:</b> Address bar-এ ইনস্টল আইকন
          </div>
        </div>
      `,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>`);
    }
  };

  // Service Worker — offline support
  if('serviceWorker' in navigator){
    const swCode=`const CACHE='supershop-v1';
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(
  caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
  .then(()=>self.clients.claim())
));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith('http')) return;
  e.respondWith(
    caches.match(e.request).then(cached=>{
      const fetchPromise=fetch(e.request).then(res=>{
        if(res&&res.status===200&&res.type!=='opaque'){
          const clone=res.clone();
          caches.open(CACHE).then(c=>c.put(e.request,clone));
        }
        return res;
      }).catch(()=>cached);
      return cached||fetchPromise;
    })
  );
});`;
    try{
      const swBlob=new Blob([swCode],{type:'application/javascript'});
      const swUrl=URL.createObjectURL(swBlob);
      navigator.serviceWorker.register(swUrl).then(()=>{}).catch(()=>{});
    }catch(e){}
  }
})();

document.addEventListener('DOMContentLoaded', ()=>{
  // Keyboard shortcuts — unified
  document.addEventListener('keydown',e=>{
    const mod=e.ctrlKey||e.metaKey;
    if(e.key==='F2'){e.preventDefault();if(isAdmin){showPage('pos',document.querySelector('.sidebar-item[onclick*="pos"]'));setTimeout(()=>{const ps=$('posSearch');if(ps)ps.focus();},200);}}
    if(mod&&e.key==='k'){e.preventDefault();toggleQuickSearch();}
    if(mod&&e.key==='d'&&isAdmin){e.preventDefault();showPage('dashboard',document.querySelector('.sidebar-item[onclick*=dashboard]'));}
    if(mod&&e.key==='o'&&isAdmin){e.preventDefault();showPage('orders',document.querySelector('.sidebar-item[onclick*=orders]'));}
    if(mod&&e.key==='p'&&isAdmin){e.preventDefault();if($('page-products').classList.contains('active'))openProductModal();}
    if(mod&&e.key==='f'&&isAdmin){e.preventDefault();openAdvancedSearch();}
    if(mod&&e.key==='m'&&isAdmin){e.preventDefault();toggleCalculator();}
    if(mod&&e.key==='b'&&isAdmin){e.preventDefault();if($('page-pos').classList.contains('active'))openScanner();}
    if(mod&&e.key==='Enter'&&isAdmin){if($('page-pos')&&$('page-pos').classList.contains('active')){e.preventDefault();generateBill();}}
    if(e.key==='F4'&&isAdmin){if($('page-pos')&&$('page-pos').classList.contains('active')){e.preventDefault();holdBill();}}
    if(mod&&e.key==='r'){e.preventDefault();realtimeTick();toast('🔄 রিফ্রেশ হয়েছে');}
    if(mod&&e.key==='/'&&!e.shiftKey){e.preventDefault();$('shortcutPanel').classList.toggle('show');}
    if(mod&&e.key==='l'&&isAdmin){e.preventDefault();if(confirm('লগআউট করবেন?'))logoutAdmin();}
    if(e.key==='Escape'){
      closeModal();closeCustAuth();closeCustDropdown();closeSidebar();
      closeScanner();closeQuickSearch();
      $('shortcutPanel').classList.remove('show');
      $('notifPanel')&&$('notifPanel').classList.remove('show');
    }
  });

  // Enter key on password fields
  const lp=$('loginPass');if(lp)lp.addEventListener('keydown',e=>{if(e.key==='Enter')doLogin();});
  const cp=$('cLoginPass');if(cp)cp.addEventListener('keydown',e=>{if(e.key==='Enter')doCustLogin();});

  // Close dropdown on outside click
  document.addEventListener('click',e=>{
    if(!e.target.closest('#custUserBtn')&&!e.target.closest('#custDropdown'))closeCustDropdown();
  });

  // Theme, notifications
  loadTheme();
  renderNotifDot();renderNotifList();
  // Sound button initial state
  const sb=$('soundBtn');
  if(sb){sb.textContent=_soundEnabled?'🔊':'🔇';}
  // Brand color
  loadBrandColor();
  // Online/offline status
  updateNetStatus();
  // Idle timer indicator
  renderIdleIndicator();
  // Branch selector (multi-branch)
  if(!DB.settings.branches) DB.settings.branches=[];
  updateBranchSelector();
  // Push notification permission check (restore state)
  if(typeof Notification!=='undefined'&&Notification.permission==='granted') _pushGranted=true;

  // Dashboard date
  const dd=$('dashDate');if(dd) dd.textContent=new Date().toLocaleDateString('bn-BD',{weekday:'long',year:'numeric',month:'long',day:'numeric'});
  const fy=$('footerYear');if(fy) fy.textContent=new Date().getFullYear();

  function updateFooter(){
    const s=DB.settings;
    // Basic footer info
    const fn=$('footerName');if(fn) fn.textContent=s.name||'SuperShop';
    const fd=$('footerDesc');if(fd) fd.textContent=s.footerdesc||`${s.name||'SuperShop'} — সেরা পণ্য, সেরা দামে। আমাদের দোকান থেকে কেনাকাটা করুন।`;
    const fp=$('footerPhone');if(fp) fp.textContent=`📞 ${s.phone||'01700000000'}`;
    const fa=$('footerAddr');if(fa) fa.textContent=`📍 ${s.addr||'ঢাকা, বাংলাদেশ'}`;
    // Hours
    const fh=$('footerHours');if(fh) fh.textContent=s.hours?`🕐 ${s.hours}`:'🕐 সকাল ৯টা — রাত ১০টা';
    // Email
    const fe=$('footerEmail');
    if(fe){if(s.email){fe.style.display='';fe.innerHTML=`<a href="mailto:${s.email}" style="color:inherit;text-decoration:none">✉️ ${s.email}</a>`;}else fe.style.display='none';}
    // Website
    const fw=$('footerWebsite');
    if(fw){if(s.website){fw.style.display='';fw.innerHTML=`<a href="${s.website}" target="_blank" style="color:inherit;text-decoration:none">🌐 ${s.website.replace(/^https?:\/\//,'')}</a>`;}else fw.style.display='none';}
    // Footer social icons
    const fs=$('footerSocial');
    if(fs){
      const socials=[];
      if(s.facebook) socials.push(`<a href="${s.facebook}" target="_blank" style="background:#1877f2;color:#fff;padding:5px 10px;border-radius:7px;font-size:12px;font-weight:600;text-decoration:none;display:inline-flex;align-items:center;gap:4px">📘 Facebook</a>`);
      if(s.instagram) socials.push(`<a href="${s.instagram}" target="_blank" style="background:linear-gradient(45deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888);color:#fff;padding:5px 10px;border-radius:7px;font-size:12px;font-weight:600;text-decoration:none;display:inline-flex;align-items:center;gap:4px">📸 Instagram</a>`);
      if(s.whatsapp) socials.push(`<a href="https://wa.me/88${s.whatsapp.replace(/^0/,'')}" target="_blank" style="background:#25d366;color:#fff;padding:5px 10px;border-radius:7px;font-size:12px;font-weight:600;text-decoration:none;display:inline-flex;align-items:center;gap:4px">📱 WhatsApp</a>`);
      fs.innerHTML=socials.join('');
    }
    // Footer rating summary
    const fr=$('footerRating');
    if(fr){
      const allR=(DB.reviews||[]).map(r=>r.rating);
      if(allR.length){
        const avg=allR.reduce((a,b)=>a+b,0)/allR.length;
        fr.style.display='flex';
        fr.innerHTML=`${_starHtml(avg,13)} <b style="color:var(--text)">${avg.toFixed(1)}</b> <span>(${allR.length}টি রিভিউ)</span>`;
      }else{fr.style.display='none';}
    }
    // Footer category quick-links
    const fcl=$('footerCatLinks');
    if(fcl){
      const cats=(DB.cats||[]).slice(0,6);
      fcl.innerHTML=cats.length?cats.map(c=>`<li onclick="switchPanel('shop');filterShopByCat('${c.id}')">${c.icon||'🏷️'} ${c.name}</li>`).join('')
        :'<li style="opacity:.5;cursor:default">কোনো ক্যাটাগরি নেই</li>';
    }
    // Footer brand name
    const fb=$('footerBrand');
    if(fb) fb.innerHTML=`🛒 ${(s.name||'SuperShop').replace(/(\S+)$/,'<span>$1</span>')}`;
    // Quick links
    refreshFooterAuthLinks();

    // ── SHOP PAGE contact bar & hero ──
    // Contact bar — phone
    const sbPhone=$('shopBarPhone'),sbPhoneLink=$('shopBarPhoneLink');
    if(sbPhone&&sbPhoneLink){
      if(s.phone){sbPhone.style.display='inline-flex';sbPhoneLink.href=`tel:${s.phone}`;sbPhoneLink.textContent=s.phone;}
      else sbPhone.style.display='none';
    }
    // Contact bar — email
    const sbEmail=$('shopBarEmail'),sbEmailLink=$('shopBarEmailLink');
    if(sbEmail&&sbEmailLink){
      if(s.email){sbEmail.style.display='inline-flex';sbEmailLink.href=`mailto:${s.email}`;sbEmailLink.textContent=s.email;}
      else sbEmail.style.display='none';
    }
    // Contact bar — hours
    const sbHours=$('shopBarHours'),sbHoursText=$('shopBarHoursText');
    if(sbHours&&sbHoursText){
      if(s.hours){sbHours.style.display='inline-flex';sbHoursText.textContent=s.hours;}
      else sbHours.style.display='none';
    }
    // Contact bar — social
    const sbSocial=$('shopBarSocial');
    if(sbSocial){
      const soc=[];
      if(s.facebook) soc.push(`<a href="${s.facebook}" target="_blank" style="background:#1877f2;color:#fff;padding:3px 8px;border-radius:5px;font-size:11px;font-weight:600;text-decoration:none">📘 FB</a>`);
      if(s.instagram) soc.push(`<a href="${s.instagram}" target="_blank" style="background:linear-gradient(45deg,#f09433,#dc2743,#bc1888);color:#fff;padding:3px 8px;border-radius:5px;font-size:11px;font-weight:600;text-decoration:none">📸 IG</a>`);
      if(s.whatsapp) soc.push(`<a href="https://wa.me/88${s.whatsapp.replace(/^0/,'')}" target="_blank" style="background:#25d366;color:#fff;padding:3px 8px;border-radius:5px;font-size:11px;font-weight:600;text-decoration:none">📱 WA</a>`);
      if(s.website) soc.push(`<a href="${s.website}" target="_blank" style="background:var(--card2);color:var(--text2);padding:3px 8px;border-radius:5px;font-size:11px;font-weight:600;text-decoration:none;border:1px solid var(--border)">🌐 Web</a>`);
      sbSocial.innerHTML=soc.join('');
    }
    // Hero logo
    const heroLogo=$('shopHeroLogo'),heroLogoImg=$('shopHeroLogoImg');
    if(heroLogo&&heroLogoImg){
      if(s.logo){heroLogo.style.display='block';heroLogoImg.src=s.logo;}
      else heroLogo.style.display='none';
    }
    // Hero description
    const heroDesc=$('shopHeroDesc');
    if(heroDesc){
      if(s.footerdesc){heroDesc.style.display='block';heroDesc.textContent=s.footerdesc;}
      else heroDesc.style.display='none';
    }
    // WhatsApp hero button
    const waBtn=$('shopWhatsappBtn');
    if(waBtn){
      if(s.whatsapp){
        waBtn.style.display='inline-flex';
        waBtn.style.cssText='background:#25d366;color:#fff;border:none;padding:8px 16px;border-radius:9px;cursor:pointer;font-size:13px;font-weight:600;font-family:inherit;display:inline-flex;align-items:center;gap:6px';
        waBtn.onclick=()=>window.open(`https://wa.me/88${s.whatsapp.replace(/^0/,'')}?text=${encodeURIComponent(`হ্যালো ${s.name||'SuperShop'}! আমি কিছু জানতে চাই।`)}`,'_blank');
      }else waBtn.style.display='none';
    }
    // Hide contact bar if nothing to show
    const bar=$('shopContactBar');
    if(bar) bar.style.display=(s.phone||s.email||s.hours||s.facebook||s.instagram||s.whatsapp||s.website)?'flex':'none';
  }
  updateFooter();
  window._updateFooter=updateFooter;

  // Init held bills count
  updateHeldCount();
  // Init coupon state
  window._appliedCoupon=null;

  // ── COMMON INIT ──
  $('shopNameDisplay').textContent=DB.settings.name;
  $('shopSubDisplay').textContent=DB.settings.addr;
  updateCustUI();
  renderWishlistBadge();
  setTimeout(_checkTopnavScrollEnd,300);
  window.addEventListener('resize',_checkTopnavScrollEnd);

  // ── SESSION RESTORE ──
  if(sessionStorage.getItem('ss_admin_session')==='1'){
    isAdmin=true;
    const staffId=sessionStorage.getItem('ss_staff_id');
    currentStaff=staffId?(DB.staff||[]).find(s=>s.id===staffId)||null:null;
    _setAdminUI(true);
    switchPanel('admin');
    loadAdminData();
    if(currentStaff) applyStaffPermissions();
    updateAdminQuickBar();
    updateSidebarProfile();
    updateSidebarSessionTime();
    const savedPage=sessionStorage.getItem('ss_admin_page')||'dashboard';
    const sideBtn=document.querySelector(`.sidebar-item[onclick*="'${savedPage}'"]`);
    showPage(savedPage, sideBtn);
  }else{
    populateCatFilters();
    renderShop();
  }
  // Render flash sale bar if active (visible on shop page)
  renderFlashSaleBar();

  // Set default dates for cashbook and appointments
  const cbD=$('cbDate');if(cbD) cbD.value=today();
  const apD=$('apptDate');if(apD) apD.value=today();
  // Start appointment reminder check
  if(isAdmin) checkApptReminders();
  // Start realtime after all init done
  realtimeTick();
  // Auto-check recurring expenses on load
  if(isAdmin) checkAutoRecurringExpenses();
  // Reorder level check
  if(isAdmin) setTimeout(()=>{reorderCheckIfNeeded();checkRestockReminders();}, 4000);
  // Scheduled discount check every minute
  if(isAdmin){checkScheduledDiscounts();setInterval(checkScheduledDiscounts,60000);}
  // Auto-logout timer
  if(isAdmin) startAutoLogoutTimer();
  // Auto-save draft bill
  startAutoDraft();
  // Restore draft bill if POS was open
  if(isAdmin) setTimeout(()=>{
    if(localStorage.getItem(DRAFT_KEY)) loadDraftBill();
  },1500);
  // Hide splash screen
  setTimeout(()=>splashScreen.hide(), 500);
  // Back-to-top button (shop page only)
  window.addEventListener('scroll',()=>{
    const btn=$('backToTopBtn');
    if(!btn) return;
    const inShop=!document.body.classList.contains('admin-mode');
    btn.style.display=(inShop&&window.scrollY>400)?'flex':'none';
  },{passive:true});
});
