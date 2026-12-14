// ══════════════════════════════════════
//  🛒 কার্ট v182: ধাপ-সূচক, "পরে কিনব", কুপন সাজেশন, মোবাইলে এক স্ক্রলে পুরো কার্ট + স্টিকি অর্ডার বার
// ══════════════════════════════════════
(function(){
  const L=(b,e)=>window.LANG==='en'?e:b;
  const E=s=>_esc(String(s==null?'':s));
  const bn=n=>window.LANG==='en'?String(n):String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
  const KEY='ss_saved_later';
  const LS=()=>{try{const v=JSON.parse(localStorage.getItem(KEY));return Array.isArray(v)?v:[]}catch(e){return []}};
  const SV=v=>{try{localStorage.setItem(KEY,JSON.stringify(v.slice(0,20)))}catch(e){}};
  const total=()=>{const sub=cart.reduce((s,i)=>s+i.price*i.qty,0);return sub;};

  function ensureUI(){
    const sb=document.getElementById('cartSidebar');if(!sb) return;
    if(!document.getElementById('ct3Steps')){
      const h=sb.querySelector('.cart-header');
      h.insertAdjacentHTML('afterend','<ol id="ct3Steps" class="ct3-steps" aria-label=""></ol>');
    }
    if(!document.getElementById('ct3Later')){
      const li=document.getElementById('cartItemsList');
      li.insertAdjacentHTML('afterend','<section id="ct3Later" class="ct3-later" hidden></section><div id="ct3Sug" class="ct3-sug" hidden></div>');
    }
    if(!document.getElementById('ct3Bar')){
      sb.insertAdjacentHTML('beforeend','<div id="ct3Bar" class="ct3-bar" hidden><div><small></small><b></b></div><button type="button" class="btn btn-primary" onclick="placeOrder()">✅ <span></span></button></div>');
    }
  }
  function steps(){
    const st=document.getElementById('ct3Steps');if(!st) return;
    const has=cart.length>0;
    const nm=((document.getElementById('custName')||{}).value||'').trim()||(window.currentCust&&currentCust.name)||'';
    const ph=((document.getElementById('custPhone')||{}).value||'').trim()||(window.currentCust&&currentCust.phone)||'';
    const info=has&&nm&&ph;
    const S=[[L('কার্ট','Cart'),has],[L('তথ্য','Details'),info],[L('কনফার্ম','Confirm'),false]];
    const cur=!has?0:(!info?1:2);
    st.setAttribute('aria-label',L('অর্ডারের ধাপ','Order steps'));
    const h=S.map((s,i)=>`<li class="${s[1]?'done':i===cur?'cur':''}"${i===cur?' aria-current="step"':''}><i>${s[1]?'✓':bn(i+1)}</i><span>${s[0]}</span></li>`).join('');
    if(st.dataset.h!==h){st.dataset.h=h;st.innerHTML=h;}
    st.hidden=!has;
  }
  // পরে কিনব
  window.ct3Save=function(pid,v){
    const it=cart.find(x=>x.productId===pid&&(x.variant||'')===(v||''));if(!it) return;
    const l=LS().filter(x=>!(x.pid===pid&&(x.v||'')===(v||'')));l.unshift({pid,v:v||'',qty:it.qty});SV(l);
    removeFromCart(pid,v||'');toast(L('🔖 "পরে কিনব" তালিকায় রাখা হলো','🔖 Saved for later'));later();
  };
  window.ct3Back=function(i){
    const l=LS(),x=l[i];if(!x) return;
    const p=DB.products.find(y=>y.id===x.pid);
    if(!p||p.stock<1){toast(L('এখন স্টকে নেই','Out of stock'),'warn');return;}
    let ok=addToCart(x.pid,true,x.v||undefined);
    if(ok!==false&&x.qty>1){try{const it=cart.find(c=>c.productId===x.pid&&(c.variant||'')===(x.v||''));if(it){it.qty=Math.min(x.qty,p.stock);updateCartUI();}}catch(e){}}
    l.splice(i,1);SV(l);later();
  };
  window.ct3Del=function(i){const l=LS();l.splice(i,1);SV(l);later();};
  function later(){
    const box=document.getElementById('ct3Later');if(!box) return;
    const l=LS().filter(x=>DB.products.find(p=>p.id===x.pid));
    if(!l.length){box.hidden=true;box.innerHTML='';return;}
    box.hidden=false;
    box.innerHTML=`<h4>🔖 ${L('পরে কিনব','Saved for later')} <small>(${bn(l.length)})</small></h4>`+l.map((x,i)=>{const p=DB.products.find(y=>y.id===x.pid);
      return `<div class="ct3-l"><span data-no-i18n>${E(p.name)}${x.v?` <small>(${E(x.v)})</small>`:''}<b>${fmt(p.price)}</b></span><button type="button" onclick="ct3Back(${i})">${L('কার্টে আনুন','Add to cart')}</button><button type="button" class="x" onclick="ct3Del(${i})" aria-label="${L('মুছুন','Remove')}">✕</button></div>`;}).join('');
  }
  function decorateItems(){
    document.querySelectorAll('#cartItemsList .cart-item').forEach(el=>{
      if(el.querySelector('.ct3-sv')) return;
      const rm=[...el.querySelectorAll('button[data-id]')].find(b=>/removeFromCart\(/.test(b.getAttribute('onclick')||''));
      if(!rm) return;
      const m=[null,rm.dataset.id,rm.dataset.v||''];
      const info=el.querySelector('.cart-item-info');
      if(info) info.insertAdjacentHTML('beforeend',`<button type="button" class="ct3-sv" data-p="${E(m[1])}" data-v="${E(m[2]||'')}" onclick="ct3Save(this.dataset.p,this.dataset.v)">🔖 ${L('পরে কিনব','Save for later')}</button>`);
    });
  }
  // কুপন সাজেশন
  function suggest(){
    const box=document.getElementById('ct3Sug');if(!box) return;
    if(!cart.length||typeof _spCoupon!=='function'||typeof _spD==='undefined'){box.hidden=true;return;}
    const sub=total();
    const cs=(DB.settings.coupons||[]).map(c=>{const r=_spCoupon(c.code);if(!r||r.err) return null;const d=Math.min(sub,c.type==='pct'?Math.round(sub*c.value/100):+c.value||0);return d>0?{c,d}:null;}).filter(Boolean).sort((a,b)=>b.d-a.d);
    const cur=(_spD.code||'').toUpperCase();
    const best=cs.find(x=>x.c.code!==cur);
    if(!best||(cs[0]&&cs[0].c.code===cur)){box.hidden=true;box.innerHTML='';return;}
    box.hidden=false;
    box.innerHTML=`<span>🎟️ <b data-no-i18n>${E(best.c.code)}</b> ${L('দিয়ে','saves')} <b data-no-i18n>${fmt(best.d)}</b> ${L('সাশ্রয়','')}</span><button type="button" data-c="${E(best.c.code)}" onclick="ct3Coupon(this.dataset.c)">${L('প্রয়োগ করুন','Apply')}</button>`;
  }
  window.ct3Coupon=function(code){const i=document.getElementById('spCode');if(i)i.value=code;try{spApply();}catch(e){}};
  // স্টিকি বার
  function bar(){
    const b=document.getElementById('ct3Bar');if(!b) return;
    b.hidden=!cart.length;if(!cart.length) return;
    const t=(document.getElementById('cartTotal')||{}).textContent||fmt(total());
    b.querySelector('small').textContent=L('মোট','Total');b.querySelector('b').textContent=t;
    b.querySelector('button span').textContent=L('অর্ডার দিন','Place order');
  }
  function all(){try{ensureUI();steps();later();decorateItems();suggest();bar();}catch(e){console.error(e);}}
  const u=window.updateCartUI;
  window.updateCartUI=function(){const r=u.apply(this,arguments);all();return r;};
  document.addEventListener('input',e=>{if(e.target&&(e.target.id==='custName'||e.target.id==='custPhone'))steps();});
  setTimeout(all,1200);
})();
