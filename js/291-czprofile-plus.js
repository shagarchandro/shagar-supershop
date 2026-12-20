/* ══ অ্যাডমিন "কাস্টমার প্রোফাইল" (নাম চাপলে খোলে) — v268: স্কোর, যোগাযোগ বাটন, তথ্য, আচরণ, চার্ট, সাম্প্রতিক অর্ডার ══ */
(function(){
  'use strict';
  const L=(b,e)=>window.LANG==='en'?e:b;
  const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const N=v=>String(v).replace(/\d/g,d=>window.LANG==='en'?d:'০১২৩৪৫৬৭৮৯'[d]);
  let idx=-1;
  const DN=['রবিবার','সোমবার','মঙ্গলবার','বুধবার','বৃহস্পতিবার','শুক্রবার','শনিবার'],DE=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const MN=['জানু','ফেব','মার্চ','এপ্রি','মে','জুন','জুলা','আগ','সেপ্টে','অক্টো','নভে','ডিসে'],ME=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const short=v=>v>=1e5?(v/1e5).toFixed(v>=1e6?0:1).replace(/\.0$/,'')+'L':v>=1e3?(v/1e3).toFixed(v>=1e4?0:1).replace(/\.0$/,'')+'k':String(Math.round(v));
  const dstr=d=>{const x=new Date(d);return isNaN(x)?'—':x.toLocaleDateString(window.LANG==='en'?'en-GB':'bn-BD',{day:'numeric',month:'short'});};

  /* কখন কেনেন: সবচেয়ে বেশি দিন ও দিনের অংশ */
  function habits(B){
    if(B.length<3)return null;
    const wd=Array(7).fill(0),part={m:0,a:0,e:0,n:0};
    B.forEach(o=>{const d=new Date(o.time);if(isNaN(d))return;wd[d.getDay()]++;const h=d.getHours();part[h>=5&&h<12?'m':h>=12&&h<17?'a':h>=17&&h<21?'e':'n']++;});
    const di=wd.indexOf(Math.max(...wd)),pk=Object.entries(part).sort((a,b)=>b[1]-a[1])[0][0];
    const pn={m:L('সকালে','mornings'),a:L('দুপুর–বিকালে','afternoons'),e:L('সন্ধ্যায়','evenings'),n:L('রাতে','at night')}[pk];
    return {day:window.LANG==='en'?DE[di]:DN[di],part:pn};
  }

  function enhance(){
    const body=document.getElementById('modalBody');if(!body)return;
    const head=body.querySelector('.cz-head');if(!head||body.querySelector('.czy-act'))return;
    const c=(window._custList||[])[idx];if(!c||typeof cvyAnalyse!=='function')return;
    const A=cvyAnalyse(c),H=habits(A.B);
    let bd='',pts=0;try{bd=getCustBirthday(c.phone,c.name)||'';}catch(e){}try{pts=getLoyaltyPoints(c.phone)||0;}catch(e){}
    const addr=c.addr||c.address||'';
    const months=A.first!=null?Math.max(0,Math.round((Date.now()-A.first)/2629800000)):null;

    /* ১. যোগাযোগ বাটন + তথ্য */
    const act=`<div class="czy-act">${c.phone?`<a class="czy-b" href="tel:${E(c.phone)}">📞 ${L('কল','Call')}</a><button type="button" class="czy-b wa" data-cz="msg">💬 ${L('বার্তা','Message')}</button><button type="button" class="czy-b" data-cz="copy">📋 ${L('নম্বর কপি','Copy number')}</button>`:`<span class="czy-none">${L('ফোন নম্বর নেই','No phone number')}</span>`}${c.email?`<a class="czy-b" href="mailto:${E(c.email)}">✉️ ${L('ইমেইল','Email')}</a>`:''}<button type="button" class="czy-b" data-cz="360">📋 ${L('পুরো ইতিহাস','Full history')}</button></div>
      <div class="czy-info" data-no-i18n>${pts?`<span>⭐ ${N(pts)} ${L('পয়েন্ট','pts')}</span>`:''}${bd?`<span>🎂 ${E(bd)}</span>`:''}${c.email?`<span>✉️ ${E(c.email)}</span>`:''}${addr?`<span>📍 ${E(addr)}</span>`:''}${months!=null&&A.n?`<span>🗓️ ${L(`${N(months)} মাস ধরে কাস্টমার`,`Customer for ${months} mo`)}</span>`:''}</div>`;
    head.insertAdjacentHTML('afterend',cvyHero(c,A,true,'data-cz','due')+act);

    /* ২. ৬ মাসের চার্ট: মাসের নাম + অঙ্ক */
    const tr=body.querySelector('.cz-trend');
    if(tr&&!tr.dataset.czy){
      tr.dataset.czy='1';
      const cells=[...tr.children],vals=cells.map(d=>{const m=/:\s*(\d+)/.exec(d.title||'');return m?+m[1]:0;}),mx=Math.max(...vals,0);
      cells.forEach((d,i)=>{
        const mo=+String(d.title||'').slice(5,7)-1,sm=d.querySelector('small');
        if(sm&&mo>=0)sm.textContent=window.LANG==='en'?ME[mo]:MN[mo];
        d.insertAdjacentHTML('afterbegin',`<em class="czy-v${vals[i]&&vals[i]===mx?' mx':''}" data-no-i18n>${vals[i]?short(vals[i]):''}</em>`);
      });
    }

    /* ৩. আচরণ + সাম্প্রতিক অর্ডার (ট্যাগের আগে) */
    const tagSec=[...body.querySelectorAll('.cz-sec')].find(x=>x.nextElementSibling&&x.nextElementSibling.id==='czTags');
    const rec=A.B.slice(0,3).map(o=>{
      const st={Pending:['warn',L('পেন্ডিং','Pending')],Confirmed:['info',L('কনফার্মড','Confirmed')],Delivered:['ok',L('ডেলিভারড','Delivered')],Shipped:['info',L('পথে','Shipped')]}[o.status];
      return `<div><span><b data-no-i18n>${E(o.id)}</b><small>${dstr(o.time)}</small></span><span data-no-i18n>${fmt(o.total)}${st?` <em class="cvy-st ${st[0]}">${st[1]}</em>`:''}${o.dueAmount>0?` <em class="cvy-st warn">${L('বাকি','Due')}</em>`:''}</span></div>`;}).join('');
    const extra=`${H?`<div class="czy-habit">🕒 ${L(`সাধারণত ${H.day} ${H.part} কেনেন`,`Usually buys on ${H.day}, ${H.part}`)}</div>`:''}
      ${rec?`<div class="cz-sec">${L('সাম্প্রতিক অর্ডার','Recent orders')}</div><div class="cvy-recent">${rec}${A.B.length>3?`<button type="button" class="cvy-all" data-cz="360">${L(`সব ${N(A.B.length)}টি দেখুন`,`View all ${A.B.length}`)}</button>`:''}</div>`:''}`;
    if(tagSec)tagSec.insertAdjacentHTML('beforebegin',extra);else body.insertAdjacentHTML('beforeend',extra);
  }

  /* একবারই ডেলিগেট করা ক্লিক হ্যান্ডলার */
  document.addEventListener('click',e=>{
    const b=e.target.closest('#modalBody [data-cz]');if(!b)return;
    const c=(window._custList||[])[idx];if(!c)return;
    const k=b.dataset.cz;
    if(k==='360'||k==='due'){viewCustHistory(idx);if(k==='due')c360Tab('due');}
    else if(k==='msg'&&c.phone){closeModal();openCustomerMessageModal(c.name,c.phone);}
    else if(k==='copy'&&c.phone){
      const done=()=>toast(L('নম্বর কপি হয়েছে','Number copied'));
      try{navigator.clipboard.writeText(c.phone).then(done,()=>toast(c.phone));}catch(x){toast(c.phone);}
    }
  });

  const o=window.czProfile;
  if(typeof o==='function')window.czProfile=function(i){
    idx=+i;
    const r=o.apply(this,arguments);
    try{enhance();}catch(e){console.error(e);}
    return r;
  };
})();
