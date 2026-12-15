/* ══ লগআউট প্লাস (v207): অ্যানিমেটেড লগআউট ওয়ার্নিং — সেশনের সারসংক্ষেপ, বাকি কাজের সতর্কতা, বিদায়-অ্যানিমেশন; অটো-লগআউটের কাউন্টডাউনে জরুরি ভাব ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_esc(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  const reduce=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  const LT='ss_login_t';

  /* লগইনের সময় মনে রাখা (admin-mode ক্লাস যোগ হলেই) */
  function stamp(){try{if(document.body.classList.contains('admin-mode')){if(!sessionStorage.getItem(LT))sessionStorage.setItem(LT,String(Date.now()));}else sessionStorage.removeItem(LT);}catch(e){}}
  new MutationObserver(stamp).observe(document.body,{attributes:true,attributeFilter:['class']});stamp();

  const me=()=>currentStaff?currentStaff.id:'owner';
  function session(){
    let t=+sessionStorage.getItem(LT)||Date.now();const m=Math.max(0,Math.round((Date.now()-t)/6e4));
    return m<60?L(`${N(m)} মিনিট`,`${m} min`):L(`${N(Math.floor(m/60))} ঘণ্টা ${N(m%60)} মিনিট`,`${Math.floor(m/60)} h ${m%60} min`);
  }
  function mine(){
    const d=today(),S=(DB.sales||[]).filter(s=>localDate(s.time)===d&&(s.staffId||'owner')===me());
    return {n:S.length,tot:S.reduce((t,s)=>t+(+s.total||0),0)};
  }
  function warnings(){
    const w=[],billN=typeof posBill!=='undefined'?posBill.length:0,heldN=typeof _heldBills!=='undefined'?_heldBills.length:0;
    if(billN)w.push(['red','🛒',L(`POS-এ ${N(billN)}টি পণ্যের একটি অসম্পূর্ণ বিল আছে — লগআউট করলে মুছে যাবে।`,`The POS has an unfinished bill with ${billN} item(s) — it will be lost.`),L('বিল দেখুন','Open POS'),"showPage('pos');closeModal()"]);
    try{const sh=(_sftList()||[]).find(s=>!s.close);if(sh)w.push(['red','🕒',L(`ক্যাশ শিফট এখনো চালু (${sh.who||''}) — আগে শিফট বন্ধ করে ক্যাশ মিলিয়ে নিন।`,`A cash shift is still open (${sh.who||''}) — close it and count the cash first.`),L('শিফট','Shifts'),"admGo('shifts');closeModal()"]);}catch(e){}
    try{const t=_attTodayKey(),r=(DB.attendance||[]).find(a=>a.staffId===me()&&a.date===t&&a.checkIn&&!a.checkOut);
      if(r)w.push(['','⏱️',L('আপনার আজকের হাজিরায় চেক-আউট বাকি আছে।','You have not checked out for today yet.'),L('চেক-আউট','Check out'),"staffCheckOut();closeModal();setTimeout(logoutAdmin,350)"]);}catch(e){}
    if(heldN)w.push(['','⏸️',L(`${N(heldN)}টি হোল্ড করা বিল আছে — নিরাপদে সংরক্ষিত থাকবে।`,`${heldN} held bill(s) — they stay saved.`)]);
    try{const lb=localStorage.getItem('ss_last_backup'),days=lb?Math.floor((Date.now()-new Date(lb))/864e5):null;
      if(own()&&(days===null||days>=7))w.push(['','💾',days===null?L('এখনো কোনো ব্যাকআপ নেওয়া হয়নি।','No backup has been taken yet.'):L(`শেষ ব্যাকআপ ${N(days)} দিন আগে।`,`Last backup was ${days} days ago.`),L('ব্যাকআপ','Backup'),"typeof exportAllData==='function'&&exportAllData()"]);}catch(e){}
    return w;
  }
  const own=()=>!currentStaff;
  function countUp(){
    document.querySelectorAll('.lo-num').forEach(el=>{const to=+el.dataset.to||0,money=el.dataset.m==='1';if(reduce()){el.textContent=money?fmt(to):N(to);return;}
      const t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/700),v=Math.round(to*(1-Math.pow(1-k,3)));el.textContent=money?fmt(v):N(v);if(k<1)requestAnimationFrame(f);})(t0);});
  }

  /* বিদায় অ্যানিমেশন */
  function bye(name){
    const run=()=>{try{_doLogout();}catch(e){console.error(e);}};
    if(reduce()){run();return;}
    const o=document.createElement('div');o.className='lo-bye';o.setAttribute('role','status');
    o.innerHTML=`<div class="lo-bye-c"><div class="lo-wave" aria-hidden="true">👋</div><b data-no-i18n>${L('আবার দেখা হবে','See you soon')}, ${E(name)}</b><span>${L('নিরাপদে লগআউট হচ্ছে…','Signing out safely…')}</span><i class="lo-bar"></i></div>`;
    document.body.appendChild(o);
    setTimeout(()=>{run();o.classList.add('out');setTimeout(()=>o.remove(),520);},950);
  }

  window.logoutAdmin=function(){
    const name=currentStaff?currentStaff.name:(DB.adminUser||'Admin');
    const role=currentStaff?staffRoleLabel(currentStaff.role):L('মালিক','Owner');
    const w=warnings(),m=mine(),blocking=w.some(x=>x[0]==='red');
    window._confirmCb=()=>bye(name);
    openModal(L('লগআউট','Logout'),
      `<div class="cf-warn lo"><div class="cf-ic lo-door ${blocking?'lo-alert':''}" aria-hidden="true"><span class="lo-frame">🚪</span><span class="lo-arrow">➜</span></div>
       <div class="cf-title">${blocking?L('একটু দাঁড়ান — কিছু কাজ বাকি','Hold on — something is unfinished'):L('লগআউট করবেন?','Log out?')}</div>
       <div class="cf-text">${L('লগআউটের পর আবার পাসওয়ার্ড দিয়ে ঢুকতে হবে।','You will need your password to sign in again.')}</div>
       <div class="cf-me lo-i"><i>${E(Array.from(String(name).trim())[0]||'A')}</i><div><b data-no-i18n>${E(name)}</b><span data-no-i18n>${E(role)} · ${L('সেশন','Session')} ${session()}</span></div></div>
       <div class="lo-stats lo-i" style="--d:.08s"><div><small>${L('আজ আপনার বিল','Your bills today')}</small><b class="lo-num" data-to="${m.n}" data-no-i18n>0</b></div><div><small>${L('আজ আপনার বিক্রি','Your sales today')}</small><b class="lo-num" data-to="${Math.round(m.tot)}" data-m="1" data-no-i18n>0</b></div></div>
       ${w.map((x,i)=>`<div class="cf-note ${x[0]} lo-i" style="--d:${(.16+i*.08).toFixed(2)}s"><b>${x[1]}</b><span data-no-i18n>${E(x[2])}</span>${x[3]?`<button type="button" class="btn btn-ghost btn-sm lo-go" onclick="${x[4]}">${x[3]}</button>`:''}</div>`).join('')}
       ${!w.length?`<div class="cf-note ok lo-i" style="--d:.16s"><b>✅</b><span>${L('কোনো অসম্পূর্ণ কাজ নেই — নিশ্চিন্তে লগআউট করতে পারেন।','Nothing unfinished — safe to log out.')}</span></div>`:''}</div>`,
      `<button class="btn btn-danger" id="cfOk" onclick="runConfirm()">${blocking?L('তবুও লগআউট','Log out anyway'):L('লগআউট','Log out')}</button>
       <button class="btn btn-ghost" id="cfNo" onclick="closeModal()">${L('থেকে যান','Stay')}</button>`);
    const box=$('modalBox');box.classList.add('cf-modal','lo-modal');box.setAttribute('role','alertdialog');
    setTimeout(()=>{const b=$('cfNo');if(b)b.focus();countUp();},80);
  };

  /* অটো-লগআউট কাউন্টডাউনে জরুরি ভাব: শেষ ১০ সেকেন্ডে লাল + কাঁপুনি, নিচে সেকেন্ডের লেখা */
  new MutationObserver(ms=>{ms.forEach(m=>m.addedNodes.forEach(n=>{
    if(!(n.nodeType===1)||!n.querySelector)return;const c=n.querySelector('#idleCount');if(!c)return;
    n.classList.add('lo-idle');const tx=n.querySelector('.cf-text');
    const upd=()=>{const s=+c.dataset.n||0;c.classList.toggle('urgent',s<=10);if(tx&&s)tx.textContent=L(`নিরাপত্তার জন্য ${N(s)} সেকেন্ড পর স্বয়ংক্রিয়ভাবে লগআউট হবে। থাকতে চাইলে যেকোনো বোতামে চাপুন।`,`For security you'll be signed out automatically in ${s} second(s). Press any button to stay.`);};
    new MutationObserver(upd).observe(c,{attributes:true,attributeFilter:['data-n']});upd();
    const key=e=>{if(e.key==='Escape'){const b=n.querySelector('#idleStay');b&&b.click();document.removeEventListener('keydown',key);}};document.addEventListener('keydown',key);
  }));}).observe(document.body,{childList:true});
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"লগআউট":"Logout","থেকে যান":"Stay"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
