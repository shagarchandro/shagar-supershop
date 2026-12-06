/* ══ ফ্রন্টএন্ড সাইডবার প্লাস (v76) ══ */
let _sdQ='';
function _sdCartN(){return cart.reduce((s,i)=>s+i.qty,0);}
function sdFilter(v){_sdQ=v||'';renderStoreSide(($('shopCatFilter')||{}).value||'');const i=$('sdSearch');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length);}}
function sdGo(fn){toggleStoreSide(false);setTimeout(fn,60);}
function renderStoreSide(cat){
  const box=$('storeSide');if(!box)return;const pos=box.scrollTop,items=shopProducts(),s=DB.settings||{};
  const row=(id,icon,name,n)=>`<li><button type="button" data-cat="${_esc(id)}" ${id===cat&&!_rvIsOpen()?'aria-current="true"':''} onclick="openHomeCat(this.dataset.cat)"><span class="side-icon" style="--tint:${_tint(id)}" aria-hidden="true">${_esc(icon)}</span><span class="side-name">${_esc(name)}</span><small>${n}</small></button></li>`;
  const offers=items.filter(_off).length,cats=shopCats(),q=_sdQ.trim().toLowerCase();
  const list=cats.map(c=>({c,n:items.filter(p=>p.cat===c.id).length})).filter(x=>!q||x.c.name.toLowerCase().includes(q));
  const u=(typeof currentCust!=='undefined')&&currentCust,cn=_sdCartN();
  const tile=(ic,t,sub,act,cls='')=>`<button type="button" class="sd-t ${cls}" onclick="${act}"><i aria-hidden="true">${ic}</i><b>${t}</b>${sub?`<small>${sub}</small>`:''}</button>`;
  const wa=s.whatsapp?`https://wa.me/${_esc(waNumber(s.whatsapp))}`:'';
  box.innerHTML=`<div class="sd-head"><span class="sd-shop">${_esc(s.name||'SuperShop')}</span><button type="button" class="sd-x" onclick="toggleStoreSide(false)" aria-label="মেনু বন্ধ">✕</button></div>
  <div class="sd-acc">${u?`<span class="sd-av" aria-hidden="true">${_esc((u.name||'?').trim().charAt(0).toUpperCase())}</span><div class="sd-who"><b>${_esc(u.name)}</b><small>স্বাগতম! 👋</small></div><button type="button" onclick="sdGo(showMyOrders)">আমার অর্ডার</button>`
   :`<span class="sd-av" aria-hidden="true">👤</span><div class="sd-who"><b>স্বাগতম!</b><small>লগইন করলে অর্ডার ট্র্যাক সহজ</small></div><button type="button" onclick="sdGo(()=>showCustAuth('login'))">লগইন</button>`}</div>
  <div class="sd-tiles">
    ${offers?tile('🏷️',`ছাড়ের পণ্য`,`${offers}টি`,`openHomeCat('${OFFERS}')`,'warm'):''}
    ${tile('🛒','কার্ট',cn?`${cn}টি পণ্য`:'খালি','sdGo(toggleCart)',cn?'on':'')}
    ${tile('❤️','উইশলিস্ট',wishlist.length?`${wishlist.length}টি`:'','openStoreWishlist()')}
    ${tile('🔎','অর্ডার ট্র্যাক','','toggleStoreSide(false);openTrackOrder()')}
    ${tile('⭐','রিভিউ','','openReviewsPage()',_rvIsOpen()?'cur':'')}
  </div>
  <div class="sd-sec"><span>ক্যাটাগরি</span><em>${cats.length}</em></div>
  ${cats.length>6?`<div class="sd-find"><input id="sdSearch" type="search" placeholder="ক্যাটাগরি খুঁজুন…" value="${_esc(_sdQ)}" oninput="sdFilter(this.value)" aria-label="ক্যাটাগরি খুঁজুন" autocomplete="off"></div>`:''}
  <ul>${!q?row('','🛍️','সব পণ্য',items.length):''}${list.map(x=>row(x.c.id,x.c.icon||'🏷️',x.c.name,x.n)).join('')}${q&&!list.length?'<li class="sd-none">কোনো ক্যাটাগরি মেলেনি</li>':''}</ul>
  ${(s.phone||wa||s.hours)?`<div class="sd-foot">${s.hours?`<span>🕐 ${_esc(s.hours)}</span>`:''}<div>${s.phone?`<a href="tel:${_esc(s.phone)}">📞 কল করুন</a>`:''}${wa?`<a href="${wa}" target="_blank" rel="noopener">💬 WhatsApp</a>`:''}</div></div>`:''}`;
  box.scrollTop=pos;
}
/* কার্ট/উইশলিস্ট/লগইন বদলালে সাইডবার হালনাগাদ */
(function(){
  const re=()=>{try{if(!document.body.classList.contains('admin-mode'))renderStoreSide(($('shopCatFilter')||{}).value||'');}catch(e){}};
  ['updateCartUI','renderWishlistBadge','updateCustUI'].forEach(n=>{const o=window[n];if(typeof o!=='function')return;window[n]=function(){const r=o.apply(this,arguments);re();return r;};});
  /* মোবাইলে বাঁ দিকে সোয়াইপ করলে বন্ধ */
  let x0=null;document.addEventListener('touchstart',e=>{x0=document.body.classList.contains('side-open')?e.touches[0].clientX:null;},{passive:true});
  document.addEventListener('touchend',e=>{if(x0!=null&&x0-e.changedTouches[0].clientX>70)toggleStoreSide(false);x0=null;},{passive:true});
})();
