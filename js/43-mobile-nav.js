// ══════════════════════════════════════
//  📱 মোবাইলের নিচের নেভিগেশন (শুধু শপ পেজে, ছোট পর্দায়)
//  হোম · ক্যাটাগরি · কার্ট · উইশলিস্ট · আমি
// ══════════════════════════════════════
function buildMobNav(){
  if($('mobNav')) return;
  const b=(id,icon,label,act)=>`<button type="button" id="mn_${id}" onclick="${act}" aria-label="${label}"><span class="mn-ic" aria-hidden="true">${icon}<i id="mn_${id}_n" hidden></i></span><span class="mn-l">${label}</span></button>`;
  const nav=document.createElement('nav');
  nav.id='mobNav';nav.setAttribute('aria-label','নিচের মেনু');
  nav.innerHTML=
    b('home','<svg viewBox="0 0 24 24"><path d="M3 11.5 12 4l9 7.5M5.5 10v10h13V10"/></svg>','হোম','mobHome()')+
    b('cats','<svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>','ক্যাটাগরি','mobCats()')+
    b('cart','<svg viewBox="0 0 24 24"><path d="M3 4h2.5l2 11h10.5l2-8H7"/><circle cx="9.5" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/></svg>','কার্ট','event.stopPropagation();toggleCart()')+
    b('wish','<svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20Z"/></svg>','উইশলিস্ট','openWishlist()')+
    b('me','<svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c.8-4 3.7-6 7.5-6s6.7 2 7.5 6"/></svg>','আমি','mobMe()');
  document.body.appendChild(nav);
}
function mobHome(){
  if($('cartSidebar').classList.contains('open')) toggleCart();
  goStoreHome();
}
function mobCats(){
  if($('cartSidebar').classList.contains('open')) toggleCart();
  toggleStoreSide(!document.body.classList.contains('side-open'));
}
function mobMe(){
  if($('cartSidebar').classList.contains('open')) toggleCart();
  if(!currentCust){showCustAuth('login');return;}
  const row=(ic,l,a)=>`<button type="button" class="mob-me-row" onclick="closeModal();${a}"><span aria-hidden="true">${ic}</span>${l}<i aria-hidden="true">›</i></button>`;
  const ph=String(currentCust.phone||'').replace(/\D/g,'').slice(-10);
  const mine=ph?DB.orders.filter(x=>x.type==='online'&&String(x.custPhone).replace(/\D/g,'').slice(-10)===ph):[];
  const last=mine[0];
  openModal(_esc(currentCust.name||'আমার অ্যাকাউন্ট'),`
    <div class="mob-me"><div class="mob-me-head"><span class="mob-av" aria-hidden="true" data-no-i18n>${_esc((currentCust.name||'?').trim().charAt(0).toUpperCase())}</span><div><b data-no-i18n>${_esc(currentCust.name||'')}</b><p>${_esc(currentCust.phone||'')}</p></div></div>
      <div class="mob-me-stats"><div><b>${mine.length}</b><span>মোট অর্ডার</span></div><div><b>${wishlist.length}</b><span>উইশলিস্ট</span></div></div>
      ${last?`<button type="button" class="mob-me-last" onclick="closeModal();window.openTrackOrder&&openTrackOrder()"><span aria-hidden="true">📦</span><span>সর্বশেষ অর্ডার <b>${_esc(last.id)}</b></span><i aria-hidden="true">${(window.COURIER_LABELS&&COURIER_LABELS[last.status==='Delivered'?'Delivered':(last.courierStatus||'Pending')])||''}</i></button>`:''}
      ${row('📋','আমার অর্ডার','showMyOrders()')}
      ${row('🔎','অর্ডার ট্র্যাক করুন','window.openTrackOrder&&openTrackOrder()')}
      ${row('❤️','উইশলিস্ট','openWishlist()')}
      ${row('⭐','ক্রেতার রিভিউ','openReviewsPage()')}
      ${row('🚪','লগআউট','doCustLogout()')}
    </div>`,'<button class="btn btn-ghost" onclick="closeModal()">বন্ধ করুন</button>');
}
function syncMobNav(){
  const nav=$('mobNav');if(!nav) return;
  const badge=(id,n)=>{window._mnBump&&_mnBump(id,n);const e=$(id);if(e){e.hidden=!n;e.textContent=n>99?'99+':n;}};
  badge('mn_cart_n',cart.reduce((s,i)=>s+i.qty,0));
  badge('mn_wish_n',wishlist.length);
  const side=document.body.classList.contains('side-open'),cartOpen=$('cartSidebar').classList.contains('open');
  const browsing=$('shopPanel').classList.contains('browsing');
  const set=(id,on)=>{const b=$(id);if(b){b.classList.toggle('on',!!on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}};
  set('mn_cats',side||browsing&&!cartOpen);
  set('mn_cart',cartOpen);
  set('mn_home',!side&&!cartOpen&&!browsing);
}
// ── স্ক্রল করে নামলে মেনু লুকায়, উপরে উঠলে ফিরে আসে; ট্যাপে হালকা ভাইব্রেশন ──
(function(){
  let lastY=window.scrollY,tick=false;
  window.addEventListener('scroll',()=>{
    if(tick) return;tick=true;
    requestAnimationFrame(()=>{
      tick=false;const y=window.scrollY,nav=$('mobNav');if(!nav) return;
      const busy=$('cartSidebar').classList.contains('open')||document.body.classList.contains('side-open')||/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||'');
      if(busy||y<80||y<lastY-6) nav.classList.remove('mn-hide');
      else if(y>lastY+10) nav.classList.add('mn-hide');
      lastY=y;
    });
  },{passive:true});
  document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#mobNav button')&&navigator.vibrate){try{navigator.vibrate(8);}catch(_){}}});
  // ব্যাজ বদলালে একটু লাফায়
  const old={};
  window._mnBump=function(id,n){if(old[id]!==undefined&&old[id]!==n){const e=$(id);if(e){e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump');}}old[id]=n;};
})();
(function(){
  buildMobNav();
  ['updateCartUI','renderWishlistBadge','toggleCart','toggleStoreSide','renderShop'].forEach(n=>{
    const orig=window[n];if(typeof orig!=='function') return;
    window[n]=function(){const r=orig.apply(this,arguments);try{syncMobNav();}catch(e){}return r;};
  });
  document.addEventListener('DOMContentLoaded',syncMobNav);
  document.addEventListener('click',()=>setTimeout(syncMobNav,0));
  syncMobNav();
})();
