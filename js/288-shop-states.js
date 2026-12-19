/* ══ স্টোরফ্রন্ট অবস্থা-স্ক্রিন (v265): না-পাওয়া সার্চ, অফলাইন ব্যানার ══ */
(function(){
  'use strict';
  const L=(b,e)=>window.LANG==='en'?e:b;
  const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const pic=p=>p.img?`<img src="${E(p.img)}" alt="" loading="lazy">`:`<span aria-hidden="true">${E(p.icon||'📦')}</span>`;

  /* জনপ্রিয় পণ্য: বাছাই করা → ছাড়ের → বাকি, স্টকে থাকাগুলো আগে */
  function picks(n,skip){
    const live=shopProducts().filter(p=>p.stock>0&&!(skip||[]).includes(p.id));
    const score=p=>(p.featured?4:0)+(_off(p)?2:0)+(p.stock>0?1:0);
    return live.sort((a,b)=>score(b)-score(a)).slice(0,n);
  }
  function mini(p){
    const off=_off(p);
    return `<div class="ssy-mini"><button type="button" class="ssy-pic" data-id="${E(p.id)}" aria-label="${E(p.name)}" onclick="openProductQuickView(this.dataset.id)">${pic(p)}</button>
      <div><b data-no-i18n>${E(p.name)}</b><span>${_money(p.price)}${off?` <s>${_money(p.mrp)}</s>`:''}</span></div>
      <button type="button" class="ssy-add" data-id="${E(p.id)}" aria-label="${L('কার্টে যোগ করুন','Add to cart')}" onclick="addToCart(this.dataset.id)">+</button></div>`;
  }

  /* ১. না-পাওয়া সার্চ / ফিল্টার */
  function emptySearch(){
    const grid=document.getElementById('productGrid');if(!grid)return;
    const box=grid.querySelector('.empty-state');if(!box||box.dataset.ssy)return;
    const q=((document.getElementById('shopSearch')||{}).value||'').trim();
    const nf=typeof filtersActive==='function'?filtersActive():0;
    const cat=(document.getElementById('shopCatFilter')||{}).value;
    const cats=shopCats().filter(c=>shopProducts().some(p=>p.cat===c.id&&p.stock>0)).slice(0,6);
    const title=q?L(`“${E(q)}” নামে কিছু পাওয়া যায়নি`,`Nothing found for “${E(q)}”`):nf?L('এই ফিল্টারে কোনো পণ্য নেই','No products match these filters'):L('এই ক্যাটাগরিতে এখন কোনো পণ্য নেই','No products here right now');
    const hint=q?L('বানান বদলে বা ছোট শব্দ দিয়ে খুঁজুন।','Try a different spelling or a shorter word.'):nf?L('দাম বা ছাড়ের শর্ত একটু ঢিলে করে দেখুন।','Loosen the price or discount filter.'):L('অন্য ক্যাটাগরি দেখুন।','Browse another category.');
    const s=DB.settings||{},wa=s.whatsapp?waNumber(s.whatsapp):'';
    const ask=q&&wa?`<a class="ssy-wa" target="_blank" rel="noopener" href="https://wa.me/${E(wa)}?text=${encodeURIComponent(L('আপনাদের কাছে "'+q+'" আছে কি?','Do you have "'+q+'"?'))}">💬 ${L('দোকানকে জিজ্ঞেস করুন','Ask the shop')}</a>`:'';
    box.dataset.ssy='1';box.style.gridColumn='1/-1';
    box.innerHTML=`<div class="ssy-empty"><div class="ssy-ic" aria-hidden="true">🔍</div>
      <h3 data-no-i18n>${title}</h3><p>${hint}</p>
      <div class="ssy-acts"><button type="button" class="btn btn-primary" onclick="resetShopFilters()">${L('সব পণ্য দেখুন','Show all products')}</button>${ask}</div>
      ${cats.length&&(q||cat)?`<div class="ssy-cats" role="group" aria-label="${L('ক্যাটাগরি','Categories')}">${cats.map(c=>`<button type="button" data-cat="${E(c.id)}" onclick="openHomeCat(this.dataset.cat)"><span aria-hidden="true">${E(c.icon||'🏷️')}</span> <span data-no-i18n>${E(c.name)}</span></button>`).join('')}</div>`:''}
      <h4>${L('এগুলো দেখতে পারেন','You may like')}</h4><div class="ssy-list">${picks(4).map(mini).join('')}</div></div>`;
  }

  /* ২. অফলাইন ব্যানার */
  let bar=null,tm=0;
  function net(first){
    if(!bar){bar=document.createElement('div');bar.id='ssyNet';bar.setAttribute('role','status');bar.setAttribute('aria-live','polite');bar.hidden=true;document.body.appendChild(bar);}
    clearTimeout(tm);
    if(!navigator.onLine){
      bar.className='ssy-net off';bar.hidden=false;
      bar.innerHTML=`<i aria-hidden="true">📡</i><span>${L('ইন্টারনেট নেই। দোকানের তথ্য এই ডিভাইসে আছে, কেনাকাটা চালিয়ে যেতে পারেন।','You are offline. Shop data is saved on this device, so you can keep browsing.')}</span>`;
    }else if(!first&&!bar.hidden){
      bar.className='ssy-net on';bar.innerHTML=`<i aria-hidden="true">✅</i><span>${L('আবার অনলাইনে এসেছেন','Back online')}</span>`;
      tm=setTimeout(()=>{bar.hidden=true;},2600);
    }
  }
  window.addEventListener('offline',()=>net(false));
  window.addEventListener('online',()=>net(false));

  /* wrapper: নিজের পরে লোড হওয়া ফাংশনকে মোড়ানো */
  const rs=window.renderShop;
  if(typeof rs==='function')window.renderShop=function(){const r=rs.apply(this,arguments);try{emptySearch();}catch(e){console.error(e);}return r;};
  window.addEventListener('load',()=>setTimeout(()=>{try{net(true);emptySearch();}catch(e){console.error(e);}},400));
})();
