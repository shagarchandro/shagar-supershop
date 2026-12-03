// ══════════════════════════════════════
//  🔐 অ্যাডমিন গেট
//  ১) Admin বাটন ক্রেতাদের পেজে দেখা যায় না; গোপন পথে লগইন খোলে
//  ২) সেশন সাইন করা টোকেন: কনসোলে ss_admin_session=1 বসিয়ে ঢোকা যায় না
//  ৩) ভুল পাসওয়ার্ডে সাময়িক লক
//  নোট: ব্যাকএন্ড নেই বলে এটি ক্রেতার চোখ থেকে লুকানো ও সাধারণ চেষ্টা আটকানোর স্তর;
//  কঠিন নিরাপত্তার জন্য সার্ভার-সাইড লগইন লাগবে
// ══════════════════════════════════════
const GATE_TTL=12*3600*1000;
const GATE_LOCK_KEY='ss_login_lock';
function _h53(str,seed=0){
  let h1=0xdeadbeef^seed,h2=0x41c6ce57^seed;
  for(let i=0;i<str.length;i++){const c=str.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677);}
  h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);
  h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
  return (4294967296*(2097151&h2)+(h1>>>0)).toString(36);
}
function _gateSig(ts,staffId){return _h53(`ss|${DB.adminPass}|${staffId||'owner'}|${ts}|gate1`,7)+_h53(`${ts}|${staffId||'owner'}|${DB.adminUser||''}`,13);}
function gateIssue(staffId){
  const ts=Date.now();
  try{sessionStorage.setItem('ss_admin_session',`${ts}.${_gateSig(ts,staffId)}`);}catch(e){}
}
function gateValid(){
  try{
    const v=sessionStorage.getItem('ss_admin_session')||'';
    const m=/^(\d{10,})\.([a-z0-9]+)$/.exec(v);if(!m) return false;
    const ts=+m[1];if(Date.now()-ts>GATE_TTL||ts>Date.now()+60000) return false;
    return m[2]===_gateSig(ts,sessionStorage.getItem('ss_staff_id')||'');
  }catch(e){return false;}
}
function gateKey(){return String((DB.settings&&DB.settings.adminKey)||'staff-login').trim()||'staff-login';}

// ── সেশন টোকেন বসানো ও মোছা ──
(function(){
  const p=window._postLoginSuccess;
  window._postLoginSuccess=function(){
    const r=p.apply(this,arguments);
    gateIssue(sessionStorage.getItem('ss_staff_id')||'');
    resetLoginFails();
    return r;
  };
  const sa=window._setAdminUI;
  window._setAdminUI=function(on){
    document.body.classList.toggle('adm-ok',!!on);
    return sa.apply(this,arguments);
  };
})();

// ── ভুল পাসওয়ার্ডে লক ──
function _lockState(){try{return JSON.parse(localStorage.getItem(GATE_LOCK_KEY)||'{}')||{};}catch(e){return {};}}
function _lockSave(s){try{localStorage.setItem(GATE_LOCK_KEY,JSON.stringify(s));}catch(e){}}
function resetLoginFails(){try{localStorage.removeItem(GATE_LOCK_KEY);}catch(e){}}
function loginLockLeft(){const s=_lockState();return Math.max(0,(s.until||0)-Date.now());}
let _lockTimer=null;
function _lockUi(){
  const left=loginLockLeft(),btn=$('loginBtn');if(!btn) return;
  clearInterval(_lockTimer);
  if(!left){btn.disabled=false;if(btn.dataset.locked){btn.textContent='প্রবেশ করুন';delete btn.dataset.locked;}return;}
  btn.dataset.locked='1';btn.disabled=true;
  const tick=()=>{
    const l=loginLockLeft();
    if(!l){_lockUi();const le=$('loginErr');if(le) le.style.display='none';return;}
    const tot=Math.ceil(l/1000),m=Math.floor(tot/60),s=tot%60;
    btn.textContent=`${m?m+' মিনিট ':''}${s||!m?s+' সেকেন্ড':''} পরে চেষ্টা করুন`.replace(/\s+/g,' ');
  };
  tick();_lockTimer=setInterval(tick,1000);
}
(function(){
  const se=window._showLoginError;
  window._showLoginError=function(msg){
    const wrong=/ভুল/.test(String(msg||''));
    if(wrong){
      const st=_lockState();st.n=(st.n||0)+1;
      if(st.n>=5){
        const round=Math.floor(st.n/5);
        st.until=Date.now()+Math.min(30,Math.pow(2,round-1))*60000;
        msg='অনেকবার ভুল হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।';
      }else msg=`ইউজারনেম বা পাসওয়ার্ড ভুল হয়েছে। আর ${5-st.n}বার চেষ্টা করা যাবে।`;
      _lockSave(st);
    }
    const r=se.call(this,msg);
    if(wrong) _lockUi();
    return r;
  };
  const dl=window.doLogin;
  window.doLogin=function(){
    if(loginLockLeft()){_lockUi();return;}
    return dl.apply(this,arguments);
  };
  const sl=window.showAdminLogin;
  window.showAdminLogin=function(){const r=sl.apply(this,arguments);_lockUi();return r;};
})();

// ── গোপন প্রবেশ ──
function adminEntry(){
  if(isAdmin){switchPanel('admin');return;}
  showAdminLogin();
}
(function(){
  // ক) লোগোতে ৫ বার দ্রুত ট্যাপ
  let taps=[];
  document.addEventListener('click',e=>{
    if(!e.target.closest||!e.target.closest('#topbar .logo')) return;
    const n=Date.now();taps=taps.filter(t=>n-t<3000);taps.push(n);
    if(taps.length>=5){taps=[];adminEntry();}
  });
  // খ) Ctrl+Shift+L
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.shiftKey&&e.key.toLowerCase()==='l'){e.preventDefault();adminEntry();}
  });
  // গ) গোপন লিংক: index.html#<গোপন-শব্দ>
  function hashEntry(){
    const h=decodeURIComponent((location.hash||'').replace(/^#/,''));
    if(h&&h===gateKey()){
      history.replaceState(null,'',location.pathname+location.search);
      setTimeout(adminEntry,300);
    }
  }
  window.addEventListener('hashchange',hashEntry);
  document.addEventListener('DOMContentLoaded',()=>setTimeout(hashEntry,500));
})();

// ── সেটিংসে প্রবেশের নিয়ন্ত্রণ ──
function adminAccessUrl(){return `${location.origin}${location.pathname}#${encodeURIComponent(gateKey())}`;}
function openAdminAccessModal(){
  const s=DB.settings;
  openModal('🔐 অ্যাডমিন প্রবেশ',`
    <p style="font-size:13px;color:var(--text2);line-height:1.7;margin-bottom:12px">ক্রেতারা দোকানের পেজে Admin বাটন দেখতে পায় না। শুধু আপনি জানেন এমন পথে লগইন খোলে।</p>
    <div class="form-group"><label>গোপন লিংকের শব্দ</label><input id="ag_key" value="${_esc(gateKey())}" maxlength="30" autocomplete="off" oninput="$('ag_url').textContent=location.origin+location.pathname+'#'+encodeURIComponent(this.value.trim()||'staff-login')"></div>
    <div class="form-group"><label>আপনার গোপন লিংক</label><div id="ag_url" style="padding:10px 12px;border-radius:10px;background:var(--card2);font-size:12.5px;overflow-wrap:anywhere">${_esc(adminAccessUrl())}</div></div>
    <ul style="font-size:12.5px;color:var(--text2);line-height:1.9;padding-left:18px;margin:0 0 12px">
      <li>লোগোতে ৫ বার দ্রুত ট্যাপ করলে লগইন খোলে</li>
      <li>কিবোর্ডে <b>Ctrl+Shift+L</b> চাপলেও খোলে</li>
      <li>লিংকটি বুকমার্ক করে রাখতে পারেন</li>
    </ul>
    <label class="flt-sw" style="display:flex;gap:8px;align-items:center;font-size:13px"><input type="checkbox" id="ag_btn" ${s.showAdminBtn?'checked':''}> <span>Admin বাটন সবার জন্য দেখান (প্রস্তাবিত নয়)</span></label>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button><button class="btn btn-primary" onclick="saveAdminAccess()">সেভ করুন</button>`);
}
function saveAdminAccess(){
  const k=($('ag_key').value||'').trim().replace(/[^\p{L}\p{N}_-]/gu,'');
  if(k.length<4){toast('গোপন শব্দ অন্তত ৪ অক্ষরের দিন (শুধু অক্ষর, সংখ্যা, - ও _)','warn');return;}
  DB.settings.adminKey=k;DB.settings.showAdminBtn=$('ag_btn').checked;
  save(KEYS.settings,DB.settings);
  document.body.classList.toggle('adm-show',!!DB.settings.showAdminBtn);
  closeModal();toast('অ্যাডমিন প্রবেশের সেটিং সেভ হয়েছে','success');
}
(function(){
  const sp=window.showPage;
  window.showPage=function(id){
    const r=sp.apply(this,arguments);
    try{
      if(id==='settings'&&!currentStaff&&!$('agCard')){
        const hdr=document.querySelector('#page-settings .page-header');
        if(hdr) hdr.insertAdjacentHTML('afterend',`<button type="button" id="agCard" class="ag-card" onclick="openAdminAccessModal()"><span aria-hidden="true">🔐</span><span><b>অ্যাডমিন প্রবেশ ও গোপন লিংক</b><small>ক্রেতারা Admin বাটন দেখে না — আপনার গোপন লিংক দেখুন বা বদলান</small></span><i aria-hidden="true">›</i></button>`);
      }
    }catch(e){console.error(e);}
    return r;
  };
  document.addEventListener('DOMContentLoaded',()=>document.body.classList.toggle('adm-show',!!(DB.settings&&DB.settings.showAdminBtn)));
})();
