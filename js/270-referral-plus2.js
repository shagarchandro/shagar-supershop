/* ══ রেফারেল প্লাস ২ (v246): হিরো (রেফারেলের অংশ রিং, চালু/বন্ধ), টাইল, অফার সেটিং কার্ড (দ্রুত বাছাই, অফার প্রিভিউ, ছাড় %), লগ টেবিলে অর্ডার মূল্য ও অ্যাভাটার, মোবাইল কার্ড ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  const M=v=>E(fmt(Math.round(v)).replace(/\.\d+$/,''));
  const CK='ss_ref_cfg',LK='ss_ref_log';
  const cfg=()=>Object.assign({on:true,friend:50,referrer:50},_asLS(CK,{}));
  const ordTotal=id=>{const o=(DB.orders||[]).find(x=>x.id===id);return o?+o.total||0:0;};
  const tile=(c,l,v,s)=>`<div class="rfy-t ${c||''}"><small>${l}</small><b data-no-i18n>${v}</b><span data-no-i18n>${s||'&nbsp;'}</span></div>`;
  function data(){
    const lg=_asLS(LK,[]),c=cfg();
    const rev=lg.reduce((a,x)=>a+ordTotal(x.order),0),disc=lg.reduce((a,x)=>a+(+x.disc||0),0),pts=lg.reduce((a,x)=>a+(+x.pts||0),0);
    const mk=new Date().toISOString().slice(0,7),thisM=lg.filter(x=>String(x.time).slice(0,7)===mk).length;
    const top={};lg.forEach(x=>{const k=x.ref;top[k]=(top[k]||0)+1;});const tp=Object.entries(top).sort((a,b)=>b[1]-a[1])[0];
    const ords=(DB.orders||[]).filter(o=>o.status!=='Cancelled').length;
    return {lg,c,rev,disc,pts,thisM,tp,share:ords?Math.round(lg.length/ords*100):0,roi:disc>0?rev/disc:0};
  }
  function hero(box,D){
    const old=box.querySelector('.rfy-hero');if(old)old.remove();
    const c=D.c,cls=c.on?'on':'off';
    const h=document.createElement('div');h.className='rfy-hero '+cls;
    h.innerHTML=`<div class="rfy-main"><div class="rfy-ring" style="--p:${Math.min(100,D.share)}"><span>👥</span></div><div class="rfy-tx"><span class="rfy-pill">${c.on?'✅ '+L('রেফারেল চালু','Referral on'):'⏸ '+L('রেফারেল বন্ধ','Referral off')}</span>
      <div class="rfy-big">${L('বন্ধু পায়','Friend gets')} <b data-no-i18n>${M(c.friend)}</b> ${L('ছাড়','off')} · ${L('রেফারার পায়','referrer gets')} <b data-no-i18n>${N(c.referrer)}</b> ${L('পয়েন্ট','pts')}<br><small>${L('রিং: মোট অর্ডারের মধ্যে রেফারেলের অংশ ','Ring: referral share of all orders ')}${N(D.share)}%</small></div><div class="rfy-act" id="rfy-act"></div></div></div>
    <div class="rfy-tiles">${tile('',L('মোট রেফারেল','Total referrals'),N(D.lg.length),L('এ মাসে ','this month ')+N(D.thisM))
      +tile(D.rev?'':'na',L('রেফারেল থেকে আয়','Revenue'),M(D.rev),D.disc?L('প্রতি ১ টাকা ছাড়ে ৳','per 1 discount ৳')+N(Math.round(D.roi*10)/10):L('এখনো আয় নেই','none yet'))
      +tile(D.disc?'warn':'na',L('দেওয়া ছাড়','Discount given'),M(D.disc),L('পয়েন্ট ','points ')+N(D.pts))
      +tile(D.tp?'':'na',L('সেরা রেফারার','Top referrer'),D.tp?E(D.tp[0]):'—',D.tp?N(D.tp[1])+L('টি রেফার',' referrals'):'')}</div>`;
    box.insertAdjacentElement('afterbegin',h);
    const act=h.querySelector('#rfy-act');box.querySelectorAll('.rf5-a .btn').forEach(b=>act.appendChild(b));
  }
  /* ── অফার সেটিং ── */
  window.rfyPick=function(id,v){const i=$(id);if(i){i.value=v;rfyPrev();}};
  function rfyPrev(){
    const el=$('rfy-prev');if(!el)return;const f=Math.max(0,+($('rfF')||{}).value||0),r=Math.max(0,+($('rfR')||{}).value||0);
    const o=(DB.orders||[]);const avg=o.length?o.reduce((a,x)=>a+(+x.total||0),0)/o.length:0,pc=avg>0?Math.round(f/avg*100):0;
    const sh=(DB.settings&&DB.settings.name)||L('আমাদের দোকান','our shop');
    el.innerHTML=`<div class="rfy-bub" data-no-i18n>${E(sh)}${L('-এ প্রথম অর্ডারে ',': ')}${M(f)}${L(' ছাড় পেতে কার্টে এই কোড দিন: ',' off your first order — use code ')}<b>REF12345</b></div>
    <div class="rfy-meta" data-no-i18n><span class="rfy-c">${L('প্রতি রেফারেলে খরচ','Cost per referral')}: ${M(f)} + ${N(r)} ${L('পয়েন্ট','pts')}</span>${avg>0?`<span class="rfy-c ${pc>15?'warn':'ok'}">${pc>15?'⚠ ':''}${L('গড় অর্ডারের ','of avg order ')}${N(pc)}%</span>`:''}</div>`;
  }
  function setup(box){
    const f=box.querySelector('.op-form');if(!f||f.querySelector('.rfy-pre'))return;f.classList.add('rfy-form');
    const chips=(id,arr)=>arr.map(v=>`<button type="button" class="rfy-ch" onclick="rfyPick('${id}',${v})">${v}</button>`).join('');
    f.insertAdjacentHTML('afterbegin',`<div class="rfy-hd">⚙️ ${L('অফার সেটিং','Offer settings')}</div>`);
    f.insertAdjacentHTML('beforeend',`<div class="rfy-pre"><div class="rfy-qr"><span>${L('বন্ধুর ছাড়','Friend discount')}:</span>${chips('rfF',[20,50,100,150])}<span>${L('পয়েন্ট','Points')}:</span>${chips('rfR',[25,50,100])}</div><div id="rfy-prev"></div></div>`);
    ['rfF','rfR'].forEach(id=>{const i=$(id);if(i)i.addEventListener('input',rfyPrev);});rfyPrev();
  }
  /* ── লগ টেবিল ── */
  function log(box){
    const tb=box.querySelector('table.as-tbl');if(!tb)return;tb.classList.add('rfy-lt');
    const lg=_asLS(LK,[]),hr=tb.querySelector('thead tr');if(hr){const th=document.createElement('th');th.textContent=L('অর্ডার মূল্য','Order total');hr.appendChild(th);}
    [...tb.querySelectorAll('tbody tr')].forEach((tr,i)=>{const x=lg[i];if(!x)return;
      const td=document.createElement('td');td.setAttribute('data-l',L('অর্ডার মূল্য','Order total'));const t=ordTotal(x.order);td.innerHTML=t?`<b data-no-i18n>${M(t)}</b>`:'<small>—</small>';tr.appendChild(td);
      const r=tr.children[1];if(r&&!r.querySelector('.rfy-av'))r.innerHTML=`<span class="rfy-av" aria-hidden="true">${E(String(x.ref||'?').trim().charAt(0).toUpperCase())}</span> ${r.innerHTML}`;});
  }
  const p=_asPages.find(x=>x.id==='referral');
  if(p){const o=p.render;p.render=function(box){box.classList.remove('rfy-pg');const r=o.apply(this,arguments);
    try{box.classList.add('rfy-pg');hero(box,data());setup(box);log(box);}catch(e){console.error(e);}return r;};}
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},900);
})();
