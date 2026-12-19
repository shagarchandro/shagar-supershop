/* v264 — Shopper "My profile": tabs (overview / info / addresses / security), order status pills, unsaved-change dot, live field checks */
(function(){
  'use strict';
  const sp=window.showMyProfile;if(typeof sp!=='function')return;
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const ST={Pending:['⏳','পেন্ডিং','Pending','w'],Processing:['📦','প্রস্তুত হচ্ছে','Preparing','w'],Shipped:['🚚','পথে আছে','On the way','i'],Delivered:['✅','পৌঁছেছে','Delivered','ok'],Cancelled:['✖️','বাতিল','Cancelled','b']};
  function tag(el,t){if(el&&!el.dataset.mfy)el.dataset.mfy=t;}
  function build(){
    const b=document.getElementById('modalBody');if(!b||b.querySelector('.mfy-tabs')||!currentCust)return;
    const pfx=b.querySelector('.pfx');if(!pfx)return;tag(pfx,'all');
    // always-visible header parts
    ['.pfx-hero','.mpy-chips','.mpy-next','.pfx-stats','.pfx-links'].forEach(s=>tag(pfx.querySelector(s)||b.querySelector(s),'all'));
    [...pfx.children].forEach(c=>tag(c,'ov'));
    const kids=[...b.children];
    kids.forEach(c=>{
      if(c===pfx||c.dataset.mfy)return;
      if(c.classList.contains('pf-card')||c.id==='pfTrend'||(!c.querySelector('input,select,textarea')&&!c.matches('details,.au-info,#pxAddrBox,label.au-chk,.form-group')))tag(c,'ov');
    });
    const info=['pp_name','pp_phone','pp_email','pp_addr','pp_bd'].map(i=>document.getElementById(i)&&document.getElementById(i).closest('.form-group'));
    info.forEach(g=>tag(g,'info'));tag(b.querySelector('label.au-chk'),'info');
    tag(document.getElementById('pxAddrBox'),'addr');
    b.querySelectorAll('details.au-sec,.au-info').forEach(e=>tag(e,'sec'));
    // anything else untagged inside body (excluding tabs) -> info
    [...b.children].forEach(c=>{if(!c.dataset.mfy)tag(c,'info');});
    const bar=document.createElement('div');bar.className='mfy-tabs';bar.setAttribute('role','tablist');
    const T=[['ov','🏠',L('ওভারভিউ','Overview')],['info','✏️',L('আমার তথ্য','My info')],['addr','📍',L('ঠিকানা','Addresses')],['sec','🔐',L('নিরাপত্তা','Security')]];
    bar.innerHTML=T.map(([k,i,l])=>'<button type="button" role="tab" data-t="'+k+'" aria-selected="'+(k==='ov')+'" class="'+(k==='ov'?'on':'')+'">'+i+' <span>'+l+'</span><u class="mfy-dot" hidden></u></button>').join('');
    const lk=pfx.querySelector('.pfx-links')||pfx;lk.after(bar);
    const set=t=>{b.dataset.mt=t;bar.querySelectorAll('button').forEach(x=>{const on=x.dataset.t===t;x.classList.toggle('on',on);x.setAttribute('aria-selected',on);});};
    bar.onclick=e=>{const x=e.target.closest('button');if(x)set(x.dataset.t);};
    window.mfyGo=function(t,fid){set(t);if(fid){const f=document.getElementById(fid);if(f)setTimeout(()=>{f.scrollIntoView({behavior:'smooth',block:'center'});f.focus();f.classList.add('mpy-flash');setTimeout(()=>f.classList.remove('mpy-flash'),1500);},60);}};
    set('ov');
    // missing-field chips should switch tab first
    b.querySelectorAll('.mpy-miss').forEach(x=>{x.onclick=()=>mfyGo(x.dataset.f==='pp_bd'||x.dataset.f==='pp_addr'||x.dataset.f==='pp_email'||x.dataset.f==='pp_phone'?'info':'info',x.dataset.f);});
    // order status pills
    b.querySelectorAll('.pfx-ord').forEach(r=>{
      const id=(r.querySelector('b[data-no-i18n]')||{}).textContent;const o=id&&[...DB.orders,...DB.sales].find(x=>x.id===id);if(!o)return;
      const s=ST[o.status==='Delivered'?'Delivered':(o.courierStatus&&o.status!=='Cancelled'?o.courierStatus:o.status)]||ST[o.status];if(!s)return;
      const p=document.createElement('em');p.className='mfy-st '+s[3];p.setAttribute('data-no-i18n','');p.textContent=s[0]+' '+L(s[1],s[2]);
      const sm=r.querySelector('small');if(sm)sm.after(p);
    });
    // dirty tracking + live checks
    const F=['pp_name','pp_phone','pp_email','pp_addr','pp_bd','pp_mkt'].map(i=>document.getElementById(i)).filter(Boolean);
    const snap=()=>F.map(f=>f.type==='checkbox'?f.checked:f.value).join('|'),base=snap();
    const chk=()=>{
      const d=snap()!==base;bar.querySelector('[data-t="info"] .mfy-dot').hidden=!d;
      const em=document.getElementById('pp_email'),ph=document.getElementById('pp_phone');
      const mark=(el,ok)=>{if(!el)return;el.classList.toggle('mfy-ok',ok===true);el.classList.toggle('mfy-bad',ok===false);};
      if(em)mark(em,em.value?/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.value):null);
      if(ph)mark(ph,ph.value?/^(\+?88)?01\d{9}$/.test(ph.value.replace(/[\s-]/g,'')):null);
    };
    F.forEach(f=>{f.addEventListener('input',chk);f.addEventListener('change',chk);});chk();
  }
  window.showMyProfile=function(){
    const r=sp.apply(this,arguments);
    try{build();}catch(e){console.error(e);}
    return r;
  };
})();
