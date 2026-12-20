/* ══ অ্যাডমিন কাস্টমার প্রোফাইল (v267): স্কোর, ধরন, টায়ার অগ্রগতি, সুপারিশ, মাসের চার্ট, সাম্প্রতিক অর্ডার ══ */
(function(){
  'use strict';
  const L=(b,e)=>window.LANG==='en'?e:b;
  const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const N=v=>String(v).replace(/\d/g,d=>window.LANG==='en'?d:'০১২৩৪৫৬৭৮৯'[d]);
  const money=v=>typeof _money==='function'?_money(v):fmt(v);
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const DAY=864e5;
  let idx=-1;

  const bills=c=>[...DB.orders,...DB.sales].filter(o=>o.status!=='Cancelled'&&((o.custPhone&&o.custPhone===c.phone)||(!c.phone&&o.custName===c.name)||(o.custName===c.name&&!o.custPhone)))
    .sort((a,b)=>new Date(b.time)-new Date(a.time));

  function birthdayIn(c){
    let bd='';try{bd=getCustBirthday(c.phone,c.name)||'';}catch(e){}
    const m=/(\d{1,2})[-\/](\d{1,2})$/.exec(String(bd));if(!m)return null;
    const mo=+m[1]>12?+m[2]:+m[1],da=+m[1]>12?+m[1]:+m[2];
    const now=new Date(),t0=new Date(now.getFullYear(),now.getMonth(),now.getDate());
    let nx=new Date(now.getFullYear(),mo-1,da);if(nx<t0)nx=new Date(now.getFullYear()+1,mo-1,da);
    return Math.round((nx-t0)/DAY);
  }

  function analyse(c){
    const B=bills(c),n=B.length,spent=B.reduce((s,o)=>s+(+o.total||0),0);
    const due=B.reduce((s,o)=>s+(+o.dueAmount||0),0);
    const times=B.map(o=>new Date(o.time).getTime()).filter(x=>!isNaN(x));
    const last=times.length?Math.max(...times):null,first=times.length?Math.min(...times):null;
    const d=last==null?null:Math.max(0,Math.floor((Date.now()-last)/DAY));
    const gap=n>1&&last!=null&&first!=null?(last-first)/(n-1)/DAY:null;
    const T=(DB.loyalty&&DB.loyalty.tiers)||{silver:5000,gold:15000,platinum:40000};
    const R=d==null?0:clamp(100-(d-14)/166*100,0,100),F=clamp(n*12.5,0,100),M=clamp(spent/Math.max(T.platinum,1)*100,0,100);
    const score=n?Math.round(R*.4+F*.3+M*.3):0;
    let seg;
    if(!n)seg=['🆕',L('নতুন, এখনো কেনেননি','New, no orders yet'),'idle'];
    else if(d>120)seg=['💤',L('ঘুমন্ত','Dormant'),'bad'];
    else if(d>60)seg=['⚠️',L('ঝুঁকিতে','At risk'),'warn'];
    else if(spent>=T.gold)seg=['👑','VIP','ok'];
    else if(n>=5&&d<=45)seg=['🔁',L('নিয়মিত','Regular'),'ok'];
    else if(n<=2&&d<=30)seg=['🌱',L('নতুন','New'),'ok'];
    else seg=['✅',L('সক্রিয়','Active'),'ok'];
    const tiers=[['silver',T.silver,'🥈',L('সিলভার','Silver')],['gold',T.gold,'🥇',L('গোল্ড','Gold')],['platinum',T.platinum,'💎',L('প্লাটিনাম','Platinum')]];
    const cur=getCustomerTier(spent),nx=tiers.find(t=>spent<t[1]);
    const prevMin=cur.min||0;
    const tier={cur,next:nx,left:nx?nx[1]-spent:0,pct:nx?clamp((spent-prevMin)/Math.max(nx[1]-prevMin,1)*100,0,100):100};
    return {B,n,spent,due,last,d,gap,score,seg,tier,bd:birthdayIn(c)};
  }

  function tips(c,A){
    const t=[];
    if(A.due>0)t.push({s:2,i:'📒',x:L(`${money(A.due)} বাকি আছে`,`${money(A.due)} outstanding`),b:L('বাকি দেখুন','View dues'),go:'due'});
    if(A.n&&A.d>=45&&c.phone)t.push({s:A.d>120?2:1,i:'💬',x:L(`${N(A.d)} দিন ধরে কেনেননি`,`No purchase for ${A.d} days`),b:L('ফিরে আসার বার্তা','Send message'),go:'msg'});
    else if(A.n>=3&&A.gap&&A.d>A.gap*1.5&&A.d-A.gap>=7)t.push({s:1,i:'⏰',x:L(`সাধারণত প্রতি ${N(Math.round(A.gap))} দিনে কেনেন, এবার ${N(A.d)} দিন হয়ে গেছে`,`Usually buys every ${Math.round(A.gap)} days, now ${A.d} days since last order`),b:c.phone?L('বার্তা পাঠান','Send message'):'',go:'msg'});
    if(A.bd!=null&&A.bd<=14)t.push({s:0,i:'🎂',x:A.bd===0?L('আজ জন্মদিন','Birthday today'):L(`জন্মদিন ${N(A.bd)} দিন পরে`,`Birthday in ${A.bd} days`),b:c.phone?L('শুভেচ্ছা','Wish'):'',go:'msg'});
    if(A.tier.next&&A.n&&A.tier.left<=A.tier.next[1]*.25)t.push({s:0,i:A.tier.next[2],x:L(`আর ${money(A.tier.left)} কিনলে ${A.tier.next[3]} টায়ার`,`${money(A.tier.left)} more to reach ${A.tier.next[3]}`),b:'',go:''});
    if(!t.length)t.push({s:0,i:A.n?'👍':'🆕',x:A.n?L('এখন আলাদা কোনো কাজ নেই','Nothing to act on right now'):L('এই কাস্টমারের এখনো কোনো অর্ডার নেই','This customer has no orders yet'),b:'',go:''});
    return t.sort((a,b)=>b.s-a.s).slice(0,3);
  }

  const MN=['জানু','ফেব','মার্চ','এপ্রি','মে','জুন','জুলা','আগ','সেপ্টে','অক্টো','নভে','ডিসে'],MNE=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const short=v=>v>=1e5?(v/1e5).toFixed(v>=1e6?0:1).replace(/\.0$/,'')+'L':v>=1e3?(v/1e3).toFixed(v>=1e4?0:1).replace(/\.0$/,'')+'k':String(Math.round(v));

  function chart(body){
    const bars=body.querySelector('.c3-bars');if(!bars||bars.dataset.cvy)return;
    bars.dataset.cvy='1';
    const cells=[...bars.children],vals=cells.map(d=>{const m=/:\s*(.*)$/.exec(d.title||'');return m?parseFloat(m[1].replace(/[^\d.]/g,''))||0:0;});
    const mx=Math.max(...vals,0);
    const row=document.createElement('div');row.className='cvy-vals';row.setAttribute('aria-hidden','true');
    row.innerHTML=cells.map((d,i)=>`<span class="${vals[i]&&vals[i]===mx?'mx':''}" data-no-i18n>${vals[i]?short(vals[i]):''}</span>`).join('');
    bars.parentNode.insertBefore(row,bars);
    cells.forEach((d,i)=>{
      const k=(d.title||'').split(':')[0],mo=+k.slice(5,7)-1,sm=d.querySelector('small');
      if(sm&&mo>=0)sm.textContent=window.LANG==='en'?MNE[mo]:MN[mo];
      if(vals[i]&&vals[i]===mx)d.classList.add('cvy-mx');
    });
  }

  function statusChip(s){
    const m={Pending:['warn',L('পেন্ডিং','Pending')],Confirmed:['info',L('কনফার্মড','Confirmed')],Delivered:['ok',L('ডেলিভারড','Delivered')],Shipped:['info',L('পথে','Shipped')],Cancelled:['bad',L('বাতিল','Cancelled')]}[s];
    return m?`<em class="cvy-st ${m[0]}">${m[1]}</em>`:'';
  }
  const dstr=d=>{const x=new Date(d);return isNaN(x)?'—':x.toLocaleDateString(window.LANG==='en'?'en-GB':'bn-BD',{day:'numeric',month:'short'});};

  function heroHtml(c,A,withTips,attr,skip){
    const tone=A.seg[2],TP=withTips?tips(c,A).filter(t=>!skip||t.go!==skip):[];
    const tierLine=A.tier.next?`<span>${A.tier.cur.icon} ${A.tier.cur.name} → ${A.tier.next[2]} ${A.tier.next[3]}</span><i role="img" aria-label="${L('পরের টায়ারের অগ্রগতি','Progress to next tier')} ${Math.round(A.tier.pct)}%"><u style="width:${A.tier.pct.toFixed(0)}%"></u></i><small data-no-i18n>${L(`আর ${money(A.tier.left)} বাকি`,`${money(A.tier.left)} to go`)}</small>`
      :`<span>${A.tier.cur.icon} ${A.tier.cur.name} (${L('সর্বোচ্চ টায়ার','top tier')})</span><i><u style="width:100%"></u></i><small>✓</small>`;
    const sentence=!A.n?L('কেনাকাটা শুরু করলে এখানে স্কোর দেখা যাবে।','The score appears after the first order.')
      :A.d===0?L('আজই কিনেছেন','Bought today'):L(`শেষ কেনা ${N(A.d)} দিন আগে, মোট ${N(A.n)}টি অর্ডার`,`Last order ${A.d} days ago, ${A.n} orders in total`);
    return `<div class="cvy-hero ${tone}"><div class="cvy-ring" style="--p:${A.score}" role="img" aria-label="${L('কাস্টমার স্কোর','Customer score')} ${A.score}/100"><b data-no-i18n>${N(A.score)}</b><small>${L('স্কোর','score')}</small></div>
      <div class="cvy-info"><span class="cvy-seg">${A.seg[0]} ${A.seg[1]}</span><p data-no-i18n>${sentence}</p><div class="cvy-tier">${tierLine}</div></div></div>
      ${TP.length?`<ul class="cvy-tips">${TP.map(t=>`<li class="s${t.s}"><span aria-hidden="true">${t.i}</span><p data-no-i18n>${t.x}</p>${t.b?`<button type="button" ${attr}="${t.go}">${t.b}</button>`:''}</li>`).join('')}</ul>`:''}`;
  }

  function enhance(){
    const body=document.getElementById('modalBody');if(!body)return;
    const head=body.querySelector('.c3-head');if(!head||body.querySelector('.cvy-hero'))return;
    const c=(window._custList||[])[idx];if(!c)return;
    const A=analyse(c),isOv=(()=>{const b=body.querySelector('.c3-tabs button');return b&&b.getAttribute('aria-selected')==='true';})();
    const anchor=body.querySelector('.c3-note')||head;
    const html=heroHtml(c,A,isOv,'data-go');
    anchor.insertAdjacentHTML('afterend',html);
    if(isOv){
      const cb=body.querySelector('.c3-body');
      if(cb){chart(cb);
        if(A.B.length&&!cb.querySelector('.cvy-recent')){
          cb.insertAdjacentHTML('beforeend',`<div class="c3-sec">${L('সাম্প্রতিক অর্ডার','Recent orders')}</div><div class="cvy-recent">${A.B.slice(0,3).map(o=>`<div><span><b data-no-i18n>${E(o.id)}</b><small>${dstr(o.time)}</small></span><span data-no-i18n>${fmt(o.total)} ${statusChip(o.status)}${o.dueAmount>0?`<em class="cvy-st warn">${L('বাকি','Due')}</em>`:''}</span></div>`).join('')}${A.B.length>3?`<button type="button" class="cvy-all" onclick="c360Tab('ord')">${L(`সব ${N(A.B.length)}টি দেখুন`,`View all ${A.B.length}`)}</button>`:''}</div>`);
        }
      }
    }
  }

  window.cvyAnalyse=analyse;window.cvyTips=tips;window.cvyHero=heroHtml;
  document.addEventListener('click',e=>{
    const b=e.target.closest('.cvy-tips [data-go]');if(!b)return;
    const c=(window._custList||[])[idx];if(!c)return;
    if(b.dataset.go==='due')c360Tab('due');
    else if(b.dataset.go==='msg'&&c.phone){closeModal();openCustomerMessageModal(c.name,c.phone);}
  });

  ['viewCustHistory','c360Tab','c360More'].forEach(n=>{
    const o=window[n];if(typeof o!=='function')return;
    window[n]=function(){
      if(n==='viewCustHistory')idx=+arguments[0];
      const r=o.apply(this,arguments);
      try{enhance();}catch(e){console.error(e);}
      return r;
    };
  });
})();
