/* ══ রিটার্ন বিশ্লেষণ প্লাস ২ (v240): হিরো (রিটার্ন-হার রিং + টাইল), কারণের ডোনাট, ট্রেন্ড রিস্টাইল, কারণ-পিল, মোবাইল কার্ড ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=v=>en()?String(v):_asBn(v);
  const E=s=>_asE(String(s==null?'':s));
  const P1=v=>Math.round(v*10)/10;
  const M=v=>E(fmt(Math.abs(v)).replace(/\.\d+$/,''));
  const COL=['#d33','#e08a00','#6b5bd6','#0b8fb5','#d33a7a','#7a8b00','#8a94a0'];
  const mo=s=>String(s.time||s.date).slice(0,7);
  function get(){
    const all=(DB.sales||[]).filter(s=>s.status!=='Cancelled'),live=_rta.m==='all'?all:all.filter(s=>mo(s)===_rta.m),R=live.filter(s=>s.refunded);
    const rev=live.reduce((a,s)=>a+(+s.total||0),0),amt=R.reduce((a,s)=>a+(+s.refundAmount||+s.total||0),0);
    const lags=R.map(s=>(new Date(s.refundTime)-new Date(s.time||s.date))/864e5).filter(x=>x>=0&&isFinite(x));
    const rs={};R.forEach(s=>{const k=s.refundReason||L('অন্যান্য','Other');rs[k]=(rs[k]||0)+1;});
    return {all,live,R,rev,amt,lag:lags.length?lags.reduce((a,x)=>a+x,0)/lags.length:null,rs:Object.entries(rs).sort((a,b)=>b[1]-a[1])};
  }
  function hero(box,d){
    const old=box.querySelector('.rx6-hero');if(old)old.remove();
    const rate=d.live.length?d.R.length/d.live.length*100:0,pct=d.rev?d.amt/d.rev*100:0;
    const cl=rate>=15?'bad':rate>=8?'warn':'ok';
    const lb=!d.R.length?L('কোনো রিটার্ন নেই 🎉','No returns 🎉'):rate>=15?L('রিটার্ন হার বেশি — নজর দিন','High return rate'):rate>=8?L('মাঝারি রিটার্ন হার','Moderate return rate'):L('রিটার্ন হার নিয়ন্ত্রণে','Return rate under control');
    const t=(i,l,v,s)=>`<div class="rx6-t"><small>${i} ${l}</small><b data-no-i18n>${v}</b><span>${s}</span></div>`;
    const h=document.createElement('div');h.className='rx6-hero '+cl;
    h.innerHTML=`<div class="rx6-main"><div class="rx6-ring" style="--p:${Math.min(100,rate)}"><b data-no-i18n>${N(P1(rate))}%</b><small>${L('বিলের','of bills')}</small></div>
      <div><span class="rx6-pill">${E(lb)}</span><div class="rx6-big"><b>${N(d.R.length)}</b> ${L('টি বিল ফেরত','bills returned')}</div><small class="rx6-sub">${L('মোট','of')} ${N(d.live.length)} ${L('টি বিলের মধ্যে','bills')}</small></div></div>
    <div class="rx6-tiles">${t('💸',L('ফেরত দেওয়া টাকা','Refunded'),M(d.amt),L('সব রিটার্ন মিলিয়ে','all returns'))}${t('📉',L('বিক্রির তুলনায়','vs revenue'),N(P1(pct))+'%',L('ফেরত টাকার ভাগ','refund share'))}${t('⏱️',L('গড় ফেরতের সময়','Avg time to return'),d.lag==null?'—':N(P1(d.lag))+' '+L('দিন','d'),L('কেনার পর','after purchase'))}${t('🏷️',L('প্রধান কারণ','Top reason'),d.rs[0]?E(d.rs[0][0]):'—',d.rs[0]?N(d.rs[0][1])+' '+L('বার','times'):'')}</div>`;
    const tb=box.querySelector('.toolbar');tb?tb.insertAdjacentElement('afterend',h):box.prepend(h);
  }
  function reasons(box,d){
    const old=box.querySelector('.rx6-rs');if(old)old.remove();
    const c=box.querySelector('#rt5');if(!c||!d.rs.length)return;
    const tot=d.R.length;let acc=0;const seg=d.rs.slice(0,7).map(([k,v],i)=>{const a=acc/tot*100;acc+=v;return `${COL[i]} ${a}% ${acc/tot*100}%`;}).join(',');
    const card=document.createElement('div');card.className='rt5-c rx6-rs';
    card.innerHTML=`<h4>🏷️ ${L('কী কারণে ফেরত','Return reasons')}</h4><div class="rx6-dn"><div class="rx6-d" style="background:conic-gradient(${seg})"><span data-no-i18n>${N(tot)}</span></div><div class="rx6-dl">${d.rs.slice(0,7).map(([k,v],i)=>`<div><u style="background:${COL[i]}"></u><span data-no-i18n>${E(k)}</span><b>${N(v)}</b><small>${N(Math.round(v/tot*100))}%</small></div>`).join('')}</div></div>`;
    const trend=[...c.querySelectorAll(':scope>.rt5-c')].find(x=>x.querySelector('.rt5-tr'));
    const g=document.createElement('div');g.className='rx6-g';
    const ref=c.querySelector('.rt5-g');if(!ref)return;
    ref.insertAdjacentElement('beforebegin',g);g.appendChild(card);if(trend)g.appendChild(trend);
  }
  function rows(box,d){
    const trs=box.querySelectorAll('.rt5-row');
    trs.forEach(tr=>{const td=tr.children[2];if(td&&!td.querySelector('.rx6-rp')){const t=td.textContent.trim();td.innerHTML=`<span class="rx6-rp" data-no-i18n>${E(t)}</span>`;}});
    const tb=box.querySelector('.toolbar'),a=box.querySelector('.rt5-a');if(tb&&a&&!tb.querySelector('.rt5-a')){tb.appendChild(a);}
  }
  const p=_asPages.find(x=>x.id==='returns');
  if(p){const o=p.render;p.render=function(box){box.classList.remove('rx6-pg');const r=o.apply(this,arguments);try{box.classList.add('rx6-pg');const d=get();if(d.live.length){hero(box,d);reasons(box,d);rows(box,d);}}catch(e){console.error(e);}return r;};}
})();
