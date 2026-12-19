/* ══ কম্বো ম্যানেজার প্লাস ২ (v251): হিরো (সুস্থ কম্বোর রিং, অ্যাকশন), টাইল, কম্বো-কার্ডে দাম/সাশ্রয় ব্লক, মার্জিন বার, উপাদানের স্টক-রঙ, অবস্থা-রঙিন কার্ড, মোবাইল ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  const M=v=>E(fmt(Math.round(v)).replace(/\.\d+$/,''));
  const pr=id=>DB.products.find(p=>p.id===id);
  const tile=(c,l,v,s)=>`<div class="cby-t ${c||''}"><small>${l}</small><b data-no-i18n>${v}</b><span data-no-i18n>${s||'&nbsp;'}</span></div>`;
  const issues=x=>x.gone||(x.b.price>x.normal&&x.normal>0)||(x.m!==null&&x.m<0);
  function data(){
    const A=_cbData(),on=A.filter(x=>x.b.active!==false),bad=on.filter(issues),idle=on.filter(x=>x.sv.q===0),nostock=on.filter(x=>x.poss===0);
    const sv=A.filter(x=>x.normal>0&&x.save>0),avgSave=sv.length?sv.reduce((s,x)=>s+x.save/x.normal*100,0)/sv.length:0;
    const ms=A.filter(x=>x.m!==null),avgM=ms.length?ms.reduce((s,x)=>s+x.m,0)/ms.length:null;
    const healthy=on.filter(x=>!issues(x)&&x.poss>0).length;
    return {A,on,bad,idle,nostock,avgSave,avgM,sets:A.reduce((a,x)=>a+x.sv.q,0),rev:A.reduce((a,x)=>a+x.sv.r,0),ring:on.length?Math.round(healthy/on.length*100):0};
  }
  function hero(box,D){
    const old=box.querySelector('.cby-hero');if(old)old.remove();
    const cls=!D.A.length?'idle':D.bad.length?'bad':(D.nostock.length||D.idle.length)?'warn':'ok';
    const pill='🎁 '+(D.A.length?L(N(D.on.length)+'টি কম্বো চালু',D.on.length+' combos live'):L('এখনো কম্বো নেই','No combos yet'));
    const big=!D.A.length?L('"নতুন কম্বো" চেপে কয়েকটি পণ্যের ছাড়ের প্যাক বানান।','Create a discount pack of several products with “New combo”.'):D.bad.length?L(N(D.bad.length)+'টি কম্বোতে সমস্যা (লোকসান, আলাদা কিনলে সস্তা বা পণ্য মুছে গেছে) — আগে ঠিক করুন।',D.bad.length+' combos have problems (loss, cheaper separately, deleted product) — fix first.'):D.nostock.length?L(N(D.nostock.length)+'টি চালু কম্বোর স্টক নেই।',D.nostock.length+' live combos are out of stock.'):D.idle.length?L(N(D.idle.length)+'টি কম্বো এখনো বিক্রি হয়নি — শেয়ার করে দেখুন।',D.idle.length+' combos have not sold yet — try sharing them.'):L('সব চালু কম্বো ঠিকঠাক আছে 🎉','All live combos look healthy 🎉');
    const h=document.createElement('div');h.className='cby-hero '+cls;
    h.innerHTML=`<div class="cby-main"><div class="cby-ring" style="--p:${D.ring}"><span>🎁</span></div><div class="cby-tx"><span class="cby-pill">${pill}</span><div class="cby-big">${big}</div><div class="cby-act" id="cby-act"></div></div></div>
    <div class="cby-tiles">${tile('',L('মোট কম্বো','Total combos'),N(D.A.length),L('চালু ','live ')+N(D.on.length)+L(' · বন্ধ ',' · off ')+N(D.A.length-D.on.length))
      +tile(D.sets?'':'na',L('বিক্রি হয়েছে','Sold'),N(D.sets)+L(' সেট',' sets'),L('আয় ','revenue ')+M(D.rev))
      +tile(D.A.length?'':'na',L('গড় সাশ্রয় / মার্জিন','Avg. saving / margin'),N(Math.round(D.avgSave))+'%',D.avgM==null?L('ক্রয়দাম নেই','no cost data'):L('মার্জিন ','margin ')+N(Math.round(D.avgM))+'%')
      +tile(D.bad.length?'bad':D.idle.length?'warn':'na',L('সমস্যা / বিক্রি নেই','Issues / unsold'),N(D.bad.length)+' / '+N(D.idle.length),L('স্টক নেই ','out of stock ')+N(D.nostock.length))}</div>`;
    box.insertAdjacentElement('afterbegin',h);
    const act=h.querySelector('#cby-act');box.querySelectorAll('.toolbar .btn,.cb5-bar>.btn').forEach(b=>act.appendChild(b));
  }
  function cards(box,D){
    [...box.querySelectorAll('#cb5-list .po-card')].forEach((c,k)=>{
      const x=D.A[k];if(!x||c.dataset.cby)return;c.dataset.cby='1';
      const off=x.b.active===false,bad=issues(x),idle=!off&&x.sv.q===0;
      c.classList.add('cby-c',off?'cby-off':bad?'cby-bad':(x.poss===0?'cby-warn':'cby-ok'));
      const pc=x.normal>0?Math.round(x.save/x.normal*100):0;
      const mg=x.m===null?`<div class="cby-mg na"><small>${L('মার্জিন','Margin')}</small><span>${L('ক্রয়দাম নেই','No cost data')}</span></div>`:`<div class="cby-mg ${x.m<0?'bad':x.m<10?'warn':'ok'}"><small>${L('মার্জিন','Margin')} <b data-no-i18n>${N(Math.round(x.m))}%</b></small><div class="cby-bar"><i style="width:${Math.max(3,Math.min(100,x.m))}%"></i></div></div>`;
      const vis=document.createElement('div');vis.className='cby-vis';
      vis.innerHTML=`<div class="cby-pr"><b data-no-i18n>${M(x.b.price)}</b>${x.normal>0?`<s data-no-i18n>${M(x.normal)}</s>`:''}<span class="cby-sv ${x.save>0?'ok':'bad'}" data-no-i18n>${x.save>0?L('সাশ্রয় ','Save ')+M(x.save)+' ('+N(pc)+'%)':L('ছাড় নেই','No saving')}</span></div>${mg}
      <div class="cby-st" data-no-i18n><span class="${x.poss===0?'bad':x.poss<=3?'warn':''}">📦 ${N(x.poss)}${L(' সেট বানানো সম্ভব',' sets possible')}</span><span>🛒 ${N(x.sv.q)}${L(' সেট বিক্রি',' sets sold')}${x.sv.r?' · '+M(x.sv.r):''}</span></div>`;
      const nums=c.querySelector('.cb-nums');if(nums)nums.replaceWith(vis);
      [...c.querySelectorAll('.po-it>span')].forEach((s,i)=>{const it=(x.b.items||[])[i];if(!it)return;const p=pr(it.id);s.classList.add('cby-ch');if(!p){s.classList.add('bad');return;}const sets=Math.floor((+p.stock||0)/it.qty);if(sets<1)s.classList.add('bad');else if(sets<=3)s.classList.add('warn');s.title=L('স্টক ','Stock ')+(+p.stock||0);});
    });
  }
  const p=_asPages.find(x=>x.id==='combos');
  if(p){const o=p.render;p.render=function(box){box.classList.remove('cby-pg');const r=o.apply(this,arguments);
    try{box.classList.add('cby-pg');const D=data();hero(box,D);cards(box,D);}catch(e){console.error(e);}return r;};}
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},900);
})();
