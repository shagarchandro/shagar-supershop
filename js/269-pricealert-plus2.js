/* ══ দাম কমলে জানান প্লাস ২ (v245): হিরো (জানানোর অগ্রগতি রিং), টাইল, ফিল্টার ট্যাবে সংখ্যা, ক্রেতার অ্যাভাটার/ফোন/অপেক্ষার দিন, দাম কমার পিল, মোবাইল ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  const M=v=>E(fmt(Math.round(v)).replace(/\.\d+$/,''));
  const prod=id=>DB.products.find(p=>p.id===id);
  const dropped=(x,p)=>p&&x.base>0&&p.price<x.base;
  const sentOf=x=>x.sent&&x.sent.at&&(!x.ev||x.sent.price===Math.round(x.ev.to));
  const days=x=>Math.max(0,Math.floor((Date.now()-new Date(x.time))/864e5));
  const tile=(c,l,v,s)=>`<div class="pdy-t ${c||''}"><small>${l}</small><b data-no-i18n>${v}</b><span>${s||'&nbsp;'}</span></div>`;
  function data(){
    const A=_pdAll().map(x=>({x,p:prod(x.pid)})).filter(r=>r.p);
    const dr=A.filter(r=>dropped(r.x,r.p)),todo=dr.filter(r=>!sentOf(r.x)),done=dr.length-todo.length;
    const by={};A.forEach(r=>(by[r.p.id]=by[r.p.id]||[]).push(r));
    const st={all:0,drop:0,wait:0,sent:0};
    Object.values(by).forEach(a=>{const d=a.filter(r=>dropped(r.x,r.p));const pend=d.filter(r=>!sentOf(r.x)).length;st.all++;st[d.length?(pend?'drop':'sent'):'wait']++;});
    const avg=dr.length?dr.reduce((s,r)=>s+(r.x.base-r.p.price)/r.x.base*100,0)/dr.length:0;
    const old=A.length?Math.max(...A.map(r=>days(r.x))):0;
    return {A,dr,todo,done,st,avg,old,prods:Object.keys(by).length,pot:todo.reduce((s,r)=>s+r.p.price,0)};
  }
  function hero(box,D){
    const old=box.querySelector('.pdy-hero');if(old)old.remove();
    const ring=D.dr.length?Math.round(D.done/D.dr.length*100):0,hot=D.todo.length>0;
    const cls=hot?'hot':(D.dr.length?'ok':'idle');
    const pill=hot?'🔔 '+L(N(D.todo.length)+' জনকে এখনই জানান','Notify '+D.todo.length+' now'):D.dr.length?'✔ '+L('সবাইকে জানানো হয়েছে','Everyone notified'):'📉 '+L('দাম কমার অপেক্ষা','Waiting for drops');
    const big=hot?L('দাম কমেছে — ক্রেতারা অপেক্ষা করছেন। WhatsApp-এ জানিয়ে দিন।','Prices dropped — customers are waiting. Tell them on WhatsApp.'):D.dr.length?L('কমা দামের সব ক্রেতাকে জানানো হয়ে গেছে।','All customers of dropped prices were notified.'):D.A.length?L('কোনো পণ্যের দাম এখনো কমেনি। কমালেই এখানে সতর্কতা আসবে।','No price has dropped yet. You will be alerted here when one does.'):L('কেউ এখনো দাম কমলে জানতে চায়নি।','Nobody asked to be told about price drops yet.');
    const h=document.createElement('div');h.className='pdy-hero '+cls;
    h.innerHTML=`<div class="pdy-main"><div class="pdy-ring" style="--p:${ring}"><span>📉</span></div><div class="pdy-tx"><span class="pdy-pill">${pill}</span><div class="pdy-big">${big}</div><div class="pdy-act" id="pdy-act"></div></div></div>
    <div class="pdy-tiles">${tile('',L('অপেক্ষারত ক্রেতা','Waiting customers'),N(D.A.length),N(D.prods)+L('টি পণ্য',' products'))
      +tile(hot?'warn':'na',L('জানানো বাকি','To notify'),N(D.todo.length),D.dr.length?L('গড় দাম কমা ','avg drop ')+N(Math.round(D.avg))+'%':L('দাম কমেনি','no drop yet'))
      +tile(D.pot?'':'na',L('জানালে সম্ভাব্য বিক্রি','Potential sales'),M(D.pot),L('কমা দামে, প্রতিজনে ১ পিস','1 pc each at new price'))
      +tile(D.old>=14?'warn':'na',L('সবচেয়ে পুরনো অনুরোধ','Oldest request'),D.A.length?N(D.old)+L(' দিন',' d'):'—',D.A.length?L('আগে চেয়েছেন','waiting since'):'')}</div>`;
    box.insertAdjacentElement('afterbegin',h);
    const act=h.querySelector('#pdy-act');
    box.querySelectorAll('.pd3-hero .btn,.pa5-a .btn').forEach(b=>act.appendChild(b));
  }
  function tabs(box,D){
    box.querySelectorAll('.sr-tabs button').forEach(b=>{const m=(b.getAttribute('onclick')||'').match(/pd3Set\('(\w+)'\)/);if(!m||b.querySelector('b'))return;b.insertAdjacentHTML('beforeend',` <b class="pdy-n" data-no-i18n>${N(D.st[m[1]]||0)}</b>`);});
  }
  function cards(box){
    box.querySelectorAll('#pd3Body .po-card').forEach(c=>{
      c.querySelectorAll('.po-f').forEach(f=>{
        if(f.dataset.pdy)return;const m=(f.innerHTML.match(/pdDone\('([^']*)'/)||[]);const id=m[1]&&m[1].replace(/&#39;/g,"'");
        const x=_pdAll().find(y=>y.id===id);const sp=f.firstElementChild;if(!x||!sp)return;const p=prod(x.pid);if(!p)return;
        f.dataset.pdy='1';
        const d=dropped(x,p),pc=d?Math.round((x.base-p.price)/x.base*100):0,w=days(x),nm=(x.name||L('ক্রেতা','Customer')).trim();
        sp.className='pdy-q';
        sp.innerHTML=`<span class="pdy-av" aria-hidden="true">${E(nm.charAt(0).toUpperCase())}</span><span class="pdy-w"><b>${E(nm)}</b><a href="tel:${E(x.phone)}" data-no-i18n>${E(x.phone)}</a></span>
        <span class="pdy-chips" data-no-i18n><i class="pdy-c">${L('চাওয়ার সময়','Asked at')} ${M(x.base)}</i>${d?`<i class="pdy-c g">▼ ${N(pc)}% · ${M(x.base)} → ${M(p.price)}</i>`:''}<i class="pdy-c ${w>=14?'old':''}">⏳ ${N(w)} ${L('দিন','d')}</i>${sentOf(x)?`<i class="pdy-c ok">✔ ${L('জানানো হয়েছে','Notified')}</i>`:''}</span>`;
      });
    });
  }
  const oQ=window.pd3Q;if(oQ)window.pd3Q=function(){const r=oQ.apply(this,arguments);try{cards($('as-pricealert'));}catch(e){console.error(e);}return r;};
  const p=_asPages.find(x=>x.id==='pricealert');
  if(p){const o=p.render;p.render=function(box){box.classList.remove('pdy-pg');const r=o.apply(this,arguments);
    try{box.classList.add('pdy-pg');const D=data();hero(box,D);tabs(box,D);cards(box);}catch(e){console.error(e);}return r;};}
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},900);
})();
