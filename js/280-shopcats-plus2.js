/* v256 — Storefront categories: counts on chips, price-from / offer / popular badges on home tiles */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=n=>en()?String(n):(typeof _asBn==='function'?_asBn(n):String(n));
  const money=n=>'৳'+Math.round(n).toLocaleString(en()?'en-US':'bn-BD');
  function stats(){
    const S={},sold={};
    (DB.sales||[]).forEach(s=>(s.items||[]).forEach(i=>{sold[i.productId]=(sold[i.productId]||0)+(+i.qty||0);}));
    shopProducts().forEach(p=>{
      const c=S[p.cat]=S[p.cat]||{n:0,min:Infinity,off:0,sold:0,stock:0};
      c.n++;if(p.price>0)c.min=Math.min(c.min,p.price);if(_off(p))c.off++;c.sold+=sold[p.id]||0;c.stock+=Math.max(0,+p.stock||0);
    });
    return S;
  }
  const oc=window.renderShopCatChips;
  if(typeof oc==='function')window.renderShopCatChips=function(active){
    const r=oc.apply(this,arguments);
    try{
      const box=document.getElementById('shopCatChips');if(!box)return r;
      const S=stats(),all=shopProducts().length,off=shopProducts().filter(_off).length;
      box.querySelectorAll('.cat-chip').forEach(b=>{
        const id=b.dataset.cat;let n=id===''?all:id===OFFERS?off:(S[id]||{n:0}).n;
        const s=document.createElement('span');s.className='cfy-n';s.setAttribute('data-no-i18n','');s.textContent=N(n);b.appendChild(s);
      });
    }catch(e){console.error(e);}
    return r;
  };
  const oh=window.renderHomeCats;
  if(typeof oh==='function')window.renderHomeCats=function(){
    const r=oh.apply(this,arguments);
    try{
      const grid=document.getElementById('homeCatGrid');if(!grid)return r;
      const S=stats();
      let top=null,tm=0;Object.keys(S).forEach(k=>{if(S[k].sold>tm){tm=S[k].sold;top=k;}});
      grid.querySelectorAll('.home-cat').forEach(b=>{
        const c=S[b.dataset.cat];if(!c)return;
        const ic=b.querySelector('.home-cat-icon');
        if(ic){
          ic.style.position='relative';
          if(c.off){const o=document.createElement('span');o.className='cfy-b cfy-off';o.setAttribute('data-no-i18n','');o.textContent='🏷️ '+N(c.off)+L(' ছাড়',' off');ic.appendChild(o);}
          if(top&&b.dataset.cat===top&&Object.keys(S).length>1){const h=document.createElement('span');h.className='cfy-b cfy-hot';h.textContent='🔥 '+L('জনপ্রিয়','Popular');ic.appendChild(h);}
        }
        if(c.min<Infinity){const m=document.createElement('em');m.className='cfy-from';m.setAttribute('data-no-i18n','');m.textContent=money(c.min)+L(' থেকে',' up');b.appendChild(m);}
        if(!c.stock)b.classList.add('cfy-out');
      });
      const t=document.getElementById('homeCatsTitle');
      if(t&&t.parentNode){
        let s=document.getElementById('cfySub');
        if(!s){s=document.createElement('p');s.id='cfySub';s.className='cfy-sub';s.setAttribute('data-no-i18n','');t.after(s);}
        s.textContent=N(grid.children.length)+L(' টি ক্যাটাগরি · ',' categories · ')+N(shopProducts().length)+L(' টি পণ্য',' products');
      }
    }catch(e){console.error(e);}
    return r;
  };
  try{if(typeof renderShop==='function'&&document.getElementById('shopCatChips')){renderShopCatChips(document.getElementById('shopCatFilter')?.value||'');renderHomeCats();}}catch(e){}
})();
