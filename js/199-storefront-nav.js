// ══════════════════════════════════════
//  🛍️ স্টোরফ্রন্ট নেভবার v172: ফ্রি-ডেলিভারি প্রগ্রেস, ফ্ল্যাশ সেল কাউন্টডাউন, কার্টের মোট, অর্ডার ট্র্যাক, স্ক্রলে লুকানো (মোবাইল)
// ══════════════════════════════════════
(function(){
  const L=(b,e)=>window.LANG==='en'?e:b;
  const N=v=>window.LANG==='en'?String(v):String(v).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
  const ls=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}};
  const pad=n=>String(n).padStart(2,'0');
  function sub(){try{return cart.reduce((s,i)=>s+i.price*i.qty,0);}catch(e){return 0;}}
  function ensure(){
    let b=document.getElementById('nb7');
    if(!b){const ref=document.getElementById('headCall')||document.querySelector('#topbar .store-search');if(!ref) return null;
      b=document.createElement('div');b.id='nb7';b.className='nb7';ref.insertAdjacentElement('afterend',b);}
    return b;
  }
  function flash(){
    const c=ls('ss_flash',{on:false});
    if(!c.on||!(c.end>Date.now())) return null;
    return c.end-Date.now();
  }
  function fmtLeft(ms){const s=Math.floor(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return `${pad(h)}:${pad(m)}:${pad(x)}`;}
  function render(){
    const b=ensure();if(!b) return;
    if(document.body.classList.contains('admin-mode')){b.style.display='none';return;}
    b.style.display='';
    let h='';
    let ff=0;try{ff=sfFreeFrom();}catch(e){}
    if(ff>0){
      const s=sub(),left=Math.max(0,ff-s),pc=Math.min(100,s/ff*100);
      h+=`<button type="button" class="nb7-d ${s>=ff?'ok':''}" onclick="toggleCart()" title="${L('ফ্রি ডেলিভারি','Free delivery')}" data-no-i18n><span class="nb7-t">🚚 ${s<=0?L(`${fmt(ff)}+ কিনলে ফ্রি`,`Free over ${fmt(ff)}`):s>=ff?L('ফ্রি ডেলিভারি পেয়েছেন ✓','Free delivery unlocked ✓'):L(`আর ${fmt(left)} কিনলে ফ্রি`,`${fmt(left)} more for free`)}</span><i style="width:${pc}%"></i></button>`;
    }
    const fl=flash();
    if(fl!=null) h+=`<button type="button" class="nb7-f" onclick="try{showStoreHome&&showStoreHome()}catch(e){};window.scrollTo({top:0,behavior:'smooth'})" title="${L('ফ্ল্যাশ সেল চলছে','Flash sale is on')}" data-no-i18n>⚡ <b id="nb7T">${fmtLeft(fl)}</b></button>`;
    h+=`<button type="button" class="nb7-k" onclick="openTrackOrder()" title="${L('অর্ডার ট্র্যাক করুন','Track order')}" aria-label="${L('অর্ডার ট্র্যাক','Track order')}">📦<span>${L('ট্র্যাক','Track')}</span></button>`;
    b.innerHTML=h;
    // কার্টের মোট
    const cb=document.getElementById('cartBtn');
    if(cb){let a=cb.querySelector('.nb7-amt');const s=sub();
      if(s>0){if(!a){a=document.createElement('span');a.className='nb7-amt';a.setAttribute('data-no-i18n','');cb.appendChild(a);}a.textContent=fmt(s);}else if(a)a.remove();}
  }
  function tick(){const el=document.getElementById('nb7T');if(!el) return;const fl=flash();if(fl==null){render();return;}el.textContent=fmtLeft(fl);}
  // কার্ট বদলালে
  const u=window.updateCartUI;
  if(typeof u==='function') window.updateCartUI=function(){const r=u.apply(this,arguments);try{render();}catch(e){}return r;};
  // মোবাইলে নিচে স্ক্রলে নেভবার লুকানো, ওপরে স্ক্রলে ফেরা
  let last=window.scrollY||0;
  window.addEventListener('scroll',()=>{
    const bar=document.getElementById('topbar');if(!bar) return;
    const y=window.scrollY||0;
    if(window.innerWidth>768||document.body.classList.contains('admin-mode')||bar.contains(document.activeElement)){bar.classList.remove('nb7-hide');last=y;return;}
    if(y>140&&y>last+8) bar.classList.add('nb7-hide');else if(y<last-6||y<60) bar.classList.remove('nb7-hide');
    last=y;
  },{passive:true});
  setInterval(tick,1000);setInterval(render,30000);
  setTimeout(render,700);window.addEventListener('load',()=>setTimeout(render,500));
})();
