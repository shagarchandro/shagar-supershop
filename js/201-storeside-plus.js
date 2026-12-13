// ══════════════════════════════════════
//  🛍️ স্টোরফ্রন্ট সাইডবার v174: লয়ালটি পয়েন্ট, ফ্রি-ডেলিভারি প্রগ্রেস, ফ্ল্যাশ কাউন্টডাউন, সম্প্রতি দেখা পণ্য
// ══════════════════════════════════════
(function(){
  const L=(b,e)=>window.LANG==='en'?e:b;
  const N=v=>window.LANG==='en'?String(v):String(v).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
  const RV='ss_rv5';
  const ls=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}};
  const pad=n=>String(n).padStart(2,'0');
  function track(pid){const a=ls(RV,[]).filter(x=>x!==pid);a.unshift(pid);try{localStorage.setItem(RV,JSON.stringify(a.slice(0,10)));}catch(e){}}
  const q=window.openProductQuickView;
  if(typeof q==='function') window.openProductQuickView=function(pid){const r=q.apply(this,arguments);try{track(pid);setTimeout(()=>renderStoreSide(($('shopCatFilter')||{}).value||''),400);}catch(e){}return r;};
  function left(){const c=ls('ss_flash',{on:false});return c.on&&c.end>Date.now()?c.end-Date.now():null;}
  const fl=ms=>{const s=Math.floor(ms/1000);return `${pad(Math.floor(s/3600))}:${pad(Math.floor(s%3600/60))}:${pad(s%60)}`;};
  function cartSub(){try{return cart.reduce((s,i)=>s+i.price*i.qty,0);}catch(e){return 0;}}
  function info(){
    const out=[];
    let ff=0;try{ff=sfFreeFrom();}catch(e){}
    if(ff>0){const s=cartSub(),pc=Math.min(100,s/ff*100);
      out.push(`<button type="button" class="sd9-d ${s>=ff?'ok':''}" onclick="sdGo(toggleCart)"><span>🚚 ${s<=0?L(`${fmt(ff)}+ কিনলে ডেলিভারি ফ্রি`,`Free delivery over ${fmt(ff)}`):s>=ff?L('ফ্রি ডেলিভারি পেয়েছেন ✓','Free delivery unlocked ✓'):L(`আর ${fmt(ff-s)} কিনলে ডেলিভারি ফ্রি`,`${fmt(ff-s)} more for free delivery`)}</span><i><u style="width:${pc}%"></u></i></button>`);}
    const f=left();
    if(f!=null) out.push(`<button type="button" class="sd9-f" onclick="toggleStoreSide(false);window.scrollTo({top:0,behavior:'smooth'})">⚡ <span>${L('ফ্ল্যাশ সেল শেষ হতে','Flash sale ends in')}</span><b id="sd9T">${fl(f)}</b></button>`);
    return out.join('');
  }
  function loyalty(){
    const u=(typeof currentCust!=='undefined')&&currentCust;if(!u||!u.phone) return '';
    let pts=0,min=100,val=1;try{pts=getLoyaltyPoints(u.phone);min=DB.loyalty.minRedeem||100;val=DB.loyalty.redeemValue||1;}catch(e){return '';}
    const can=pts>=min,pc=Math.min(100,pts/min*100);
    return `<div class="sd9-l ${can?'ok':''}"><div><b>⭐ ${N(Math.floor(pts))} ${L('পয়েন্ট','points')}</b><small>${can?L(`এখন ${fmt(pts*val)} ছাড় নিতে পারবেন`,`Worth ${fmt(pts*val)} off right now`):L(`আর ${N(Math.ceil(min-pts))} পয়েন্টে ছাড় নেওয়া যাবে`,`${Math.ceil(min-pts)} more points to redeem`)}</small></div><i><u style="width:${pc}%"></u></i></div>`;
  }
  function recent(){
    const ids=ls(RV,[]);const list=ids.map(id=>DB.products.find(p=>p.id===id)).filter(p=>{try{return p&&shopVisible(p);}catch(e){return false;}}).slice(0,4);
    if(!list.length) return '';
    return `<div class="sd-sec sd9-h"><span>${L('সম্প্রতি দেখা','Recently viewed')}</span><button type="button" class="sd9-c" onclick="sd9Clear()">${L('মুছুন','Clear')}</button></div><div class="sd9-r">${list.map(p=>`<button type="button" onclick="toggleStoreSide(false);openProductQuickView('${_esc(p.id)}')"><span class="sd9-p">${p.img?`<img src="${_esc(p.img)}" alt="" loading="lazy">`:(p.icon||'📦')}</span><span class="sd9-n" data-no-i18n>${_esc(p.name)}</span><b data-no-i18n>${fmt(p.price)}</b></button>`).join('')}</div>`;
  }
  window.sd9Clear=function(){try{localStorage.removeItem(RV);}catch(e){}renderStoreSide(($('shopCatFilter')||{}).value||'');};
  const o=window.renderStoreSide;
  window.renderStoreSide=function(){
    const r=o.apply(this,arguments);
    try{
      const box=document.getElementById('storeSide');if(!box) return r;
      const t=box.querySelector('.sd-tiles');
      if(t){const h=loyalty()+info();if(h)t.insertAdjacentHTML('afterend',`<div class="sd9">${h}</div>`);}
      const ft=box.querySelector('.sd-foot'),rc=recent();
      if(rc){if(ft)ft.insertAdjacentHTML('beforebegin',rc);else box.insertAdjacentHTML('beforeend',rc);}
    }catch(e){console.error(e);}
    return r;
  };
  setInterval(()=>{const el=document.getElementById('sd9T');if(!el) return;const f=left();if(f==null){renderStoreSide(($('shopCatFilter')||{}).value||'');return;}el.textContent=fl(f);},1000);
  setTimeout(()=>{try{renderStoreSide(($('shopCatFilter')||{}).value||'');}catch(e){}},900);
})();
