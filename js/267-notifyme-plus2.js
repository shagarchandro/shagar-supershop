/* ══ স্টকে এলে জানান প্লাস ২ (v243): হিরো (এখনই জানান + হারানো বিক্রি), ফিল্টার পিল, চাহিদা-কার্ড, অপেক্ষার দিন ব্যাজ, জানানো-হয়েছে চিহ্ন ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=v=>en()?String(v):_asBn(v);
  const E=s=>_asE(String(s==null?'':s));
  const M=v=>E(fmt(v).replace(/\.\d+$/,''));
  const st={f:'all'};
  const days=x=>Math.max(0,Math.floor((Date.now()-new Date(x.time))/864e5));
  window.nmyF=function(k){st.f=k;asRender('notifyme');};
  window.nmyGo=function(){const e=document.querySelector('#nf5 .nf5-c.ready');if(e)e.scrollIntoView({behavior:'smooth',block:'center'});};
  function groups(){
    const by={};_spNF().forEach(x=>(by[x.pid]=by[x.pid]||[]).push(x));
    return Object.entries(by).map(([pid,a])=>({p:DB.products.find(q=>q.id===pid),a})).filter(r=>r.p).sort((x,y)=>(y.p.stock>0)-(x.p.stock>0)||y.a.length-x.a.length);
  }
  function hero(box,G){
    const old=box.querySelector('.nmy-hero');if(old)old.remove();
    const all=G.reduce((s,r)=>s+r.a.length,0),readyG=G.filter(r=>r.p.stock>0),ready=readyG.reduce((s,r)=>s+r.a.filter(x=>!x.sent).length,0);
    const out=G.filter(r=>r.p.stock<1),lost=out.reduce((s,r)=>s+r.a.length*(+r.p.price||0),0),oldest=G.reduce((m,r)=>r.a.reduce((mm,x)=>Math.max(mm,days(x)),m),0);
    const cl=ready?'ok':out.length?'bad':'na';
    const t=(i,l,v,s,c)=>`<div class="nmy-t ${c||''}"><small>${i} ${l}</small><b data-no-i18n>${v}</b><span>${s}</span></div>`;
    const h=document.createElement('div');h.className='nmy-hero '+cl;
    h.innerHTML=`<div class="nmy-main"><div class="nmy-bell" aria-hidden="true">🔔<i data-no-i18n>${N(all)}</i></div><div>
      <span class="nmy-pill">${ready?L('স্টকে এসেছে — এখনই জানান','Back in stock — notify now'):out.length?L('স্টক শেষ — ক্রেতারা অপেক্ষায়','Out of stock — customers waiting'):L('কোনো অপেক্ষা নেই','Nothing waiting')}</span>
      <div class="nmy-big"><b>${N(ready)}</b> ${L('জনকে এখনই জানানো যায়','customers can be notified now')}</div>
      <div class="nmy-act">${ready?`<button class="btn btn-primary btn-sm" onclick="nmyGo()">💬 ${L('জানানোর তালিকায় যান','Go to notify list')}</button>`:''}</div></div></div>
    <div class="nmy-tiles">${t('👥',L('অপেক্ষারত ক্রেতা','Waiting customers'),N(all)+L(' জন',''),N(G.length)+' '+L('টি পণ্যে','products'))}${t('📦',L('স্টক শেষ পণ্য','Out of stock'),N(out.length)+L('টি',''),L('রিস্টক করলে বিক্রি হবে','restock to sell'),out.length?'bad':'')}${t('💸',L('সম্ভাব্য হারানো বিক্রি','Potential lost sales'),M(lost),L('প্রতি অনুরোধে এক পিস ধরে','1 unit per request'),lost?'bad':'')}${t('⏳',L('সবচেয়ে পুরনো অপেক্ষা','Longest wait'),N(oldest)+' '+L('দিন','days'),L('প্রথম অনুরোধ থেকে',''),oldest>=14?'warn':'')}</div>`;
    box.prepend(h);
    const top=box.querySelector('.nf5-top .nf5-a'),act=h.querySelector('.nmy-act');if(top&&act)act.appendChild(top);
  }
  function cards(box,G){
    const cs=[...box.querySelectorAll(':scope>.po-card')];
    if(!box.querySelector('.nmy-f')&&cs.length){const r=G.filter(g=>g.p.stock>0).length,o=G.length-r;cs[0].insertAdjacentHTML('beforebegin',`<div class="nmy-f" role="group">${[['all',L('সব','All'),G.length],['in',L('স্টকে এসেছে','In stock'),r],['out',L('স্টক শেষ','Out of stock'),o]].map(([k,l,n])=>`<button type="button" class="${st.f===k?'on':''}" onclick="nmyF('${k}')">${l} <b data-no-i18n>${N(n)}</b></button>`).join('')}</div>`);}
    cs.forEach((c,i)=>{
      const g=G[i];if(!g)return;const inS=g.p.stock>0;c.classList.add('nmy-c',inS?'nmy-in':'nmy-out');
      if((st.f==='in'&&!inS)||(st.f==='out'&&inS)){c.style.display='none';return;}
      const h=c.querySelector('.po-h');
      if(h&&!h.querySelector('.nmy-n'))h.insertAdjacentHTML('beforeend',`<span class="nmy-n" data-no-i18n>👥 ${N(g.a.length)} ${L('জন চাইছেন','waiting')}</span>${!inS?`<span class="nmy-ls" data-no-i18n>${L('হারানো','Lost')} ${M(g.a.length*(+g.p.price||0))}</span>`:''}`);
      c.querySelectorAll('.po-f').forEach((f,j)=>{
        const x=g.a[j];if(!x||f.querySelector('.nmy-av'))return;f.classList.add('nmy-q');
        const sp=f.querySelector(':scope>span:first-child');if(!sp)return;
        const d=days(x),nm=x.name||L('ক্রেতা','Customer');
        sp.innerHTML=`<span class="nmy-av" aria-hidden="true" data-no-i18n>${E(Array.from(nm)[0]||'?')}</span><span class="nmy-w"><b data-no-i18n>${E(nm)}</b><a href="tel:${E(x.phone)}" data-no-i18n>${E(x.phone)}</a></span><span class="nmy-d ${d>=14?'old':''}" data-no-i18n>⏳ ${N(d)} ${L('দিন','d')}</span>${x.sent?`<span class="nmy-s">✓ ${L('জানানো হয়েছে','Notified')}</span>`:''}`;
      });
    });
  }
  const p=_asPages.find(x=>x.id==='notifyme');
  if(p){const o=p.render;p.render=function(box){box.classList.remove('nmy-pg');const r=o.apply(this,arguments);try{const G=groups();if(G.length){box.classList.add('nmy-pg');hero(box,G);cards(box,G);}}catch(e){console.error(e);}return r;};}
})();
