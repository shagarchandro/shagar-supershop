/* ══ কুপন কেন্দ্র প্লাস ২ (v249): হিরো (সক্রিয় কুপনের রিং, অ্যাকশন বোতাম), টাইল, ট্যাবে সংখ্যা, কুপন-টিকিট সারি (ছাড়, আসল ব্যবহার ও ছাড়, মেয়াদের বাকি দিন, অবস্থা-রঙ), মোবাইল কার্ড ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  const M=v=>E(fmt(Math.round(v)).replace(/\.\d+$/,''));
  const tile=(c,l,v,s)=>`<div class="cpy-t ${c||''}"><small>${l}</small><b data-no-i18n>${v}</b><span data-no-i18n>${s||'&nbsp;'}</span></div>`;
  const stOf=c=>_cpState(c);
  function usage(){
    const m={};const add=(code,disc,total)=>{if(!code)return;const e=m[code]||(m[code]={n:0,d:0,r:0});e.n++;e.d+=+disc||0;e.r+=+total||0;};
    (DB.sales||[]).forEach(s=>{if(s.status!=='Cancelled')add(s.couponCode,s.discount,s.total);});
    (DB.orders||[]).forEach(o=>{if(o.status!=='Cancelled')add(o.couponCode,o.couponDiscount,o.total);});
    return m;
  }
  function data(){
    const all=DB.settings.coupons||[],U=usage(),st=all.map(stOf);
    const live=st.filter(s=>s[1]==='ok'||s[1]==='warn').length,soon=st.filter(s=>s[1]==='warn').length,off=all.filter(c=>c.off).length;
    let d=0,r=0,n=0;all.forEach(c=>{const u=U[c.code];if(u){d+=u.d;r+=u.r;n+=u.n;}});
    return {all,U,live,soon,off,dead:all.length-live,d,r,n,ring:all.length?Math.round(live/all.length*100):0};
  }
  function hero(box,D){
    const old=box.querySelector('.cpy-hero');if(old)old.remove();
    const cls=!D.all.length?'idle':D.live?(D.soon?'warn':'ok'):'bad';
    const pill=!D.all.length?'🎟️ '+L('এখনো কুপন নেই','No coupons yet'):D.live?'🎟️ '+L(N(D.live)+'টি কুপন চালু',D.live+' coupons live'):'⏸ '+L('কোনো কুপন চালু নেই','No live coupon');
    const big=!D.all.length?L('"নতুন কুপন" বা "ব্যাচ তৈরি" চেপে প্রথম কুপন বানান।','Create your first coupon with “New coupon” or “Batch”.'):`${D.soon?`<b>${N(D.soon)}</b>${L('টির মেয়াদ শিগগির শেষ',' expiring soon')} · `:''}<b>${N(D.dead)}</b>${L('টি শেষ/বন্ধ',' finished or off')}`;
    const h=document.createElement('div');h.className='cpy-hero '+cls;
    h.innerHTML=`<div class="cpy-main"><div class="cpy-ring" style="--p:${D.ring}"><span>🎟️</span></div><div class="cpy-tx"><span class="cpy-pill">${pill}</span><div class="cpy-big">${big}</div><div class="cpy-act" id="cpy-act"></div></div></div>
    <div class="cpy-tiles">${tile('',L('মোট কুপন','Total coupons'),N(D.all.length),L('চালু ','live ')+N(D.live)+L(' · বন্ধ ',' · off ')+N(D.off))
      +tile(D.d?'bad':'na',L('কুপনে দেওয়া ছাড়','Discount given'),M(D.d),L('বিল ও অনলাইন অর্ডার মিলিয়ে','POS + online'))
      +tile(D.r?'':'na',L('কুপনসহ বিলের আয়','Revenue with coupons'),M(D.r),L('আসল ব্যবহার ','real uses ')+N(D.n))
      +tile(D.soon?'warn':'na',L('শিগগির শেষ','Expiring soon'),N(D.soon),L('৩ দিনের মধ্যে','within 3 days'))}</div>`;
    box.insertAdjacentElement('afterbegin',h);
    const act=h.querySelector('#cpy-act');
    box.querySelectorAll('.toolbar .btn-primary,.toolbar .btn-ghost,.cp5-bar .btn').forEach(b=>act.appendChild(b));
  }
  function tabs(box,D){
    const st=D.all.map(stOf),m={all:D.all.length,ok:st.filter(s=>s[1]==='ok'||s[1]==='warn').length,dead:st.filter(s=>s[1]==='bad'||s[1]==='na').length};
    box.querySelectorAll('.sr-tabs button').forEach(b=>{const k=((b.getAttribute('onclick')||'').match(/cpSet\('(\w+)'\)/)||[])[1];if(!k||b.querySelector('.cpy-n'))return;b.insertAdjacentHTML('beforeend',` <b class="cpy-n" data-no-i18n>${N(m[k]||0)}</b>`);});
  }
  function rows(box,D){
    const tb=box.querySelector('table.as-tbl');if(!tb)return;tb.classList.add('cpy-tb');
    [...tb.querySelectorAll('tbody tr')].forEach(tr=>{
      const code=(tr.querySelector('.as-code')||{}).textContent;const c=D.all.find(x=>x.code===code);if(!c)return;
      const s=stOf(c),u=D.U[c.code];tr.classList.add('cpy-row','cpy-'+s[1]);
      const cd=tr.children[0];cd.insertAdjacentHTML('beforeend',`<div class="cpy-sub" data-no-i18n>${u?L('আসল ব্যবহার ','Real uses ')+N(u.n)+' · '+L('ছাড় ','off ')+M(u.d):L('এখনো ব্যবহার হয়নি','Not used yet')}</div>`);
      const dc=tr.children[1];if(dc)dc.innerHTML=`<span class="cpy-off" data-no-i18n>${c.type==='pct'?N(c.value)+'%':M(c.value)}</span>`;
      const ex=tr.children[3];if(ex&&c.expiry){const dl=Math.ceil((new Date(c.expiry+'T23:59:59')-Date.now())/864e5);ex.insertAdjacentHTML('beforeend',`<div class="cpy-sub ${dl<=3?'w':''}" data-no-i18n>${dl<0?L('মেয়াদ শেষ','expired'):dl===0?L('আজ শেষ','ends today'):N(dl)+L(' দিন বাকি',' d left')}</div>`);}
    });
  }
  const p=_asPages.find(x=>x.id==='coupons');
  if(p){const o=p.render;p.render=function(box){box.classList.remove('cpy-pg');const r=o.apply(this,arguments);
    try{box.classList.add('cpy-pg');const D=data();hero(box,D);tabs(box,D);rows(box,D);}catch(e){console.error(e);}return r;};}
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},900);
})();
