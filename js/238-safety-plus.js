/* ══ নিরাপত্তা ও ডেটা সুরক্ষা (v214): লগআউটের আগে ব্যাকআপ, ডিফল্ট পাসওয়ার্ড বদলের তাগিদ ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;

  /* ১) লগআউট ডায়ালগে "আজকের ব্যাকআপ নামান" টিক */
  const oLo=window.logoutAdmin;
  if(typeof oLo==='function')window.logoutAdmin=function(){
    const r=oLo.apply(this,arguments);
    try{
      const t=document.querySelector('#modalBox .cf-text');if(!t||document.getElementById('loBk'))return r;
      let d=null;try{d=typeof _bkDays==='function'?_bkDays():null;}catch(e){}
      const old=d===null||d>=1;
      t.insertAdjacentHTML('afterend',`<label class="lo-bk lo-i" style="--d:.12s;display:flex;gap:8px;align-items:center;justify-content:center;margin:8px 0;font-size:.9rem;cursor:pointer"><input type="checkbox" id="loBk" ${old?'checked':''}><span>${L('লগআউটের আগে ব্যাকআপ নামান','Download a backup before logout')}${d===null?` <small>(${L('এখনো ব্যাকআপ নেওয়া হয়নি','no backup yet')})</small>`:` <small>(${L('শেষ ব্যাকআপ','last backup')}: ${d===0?L('আজ','today'):d+L(' দিন আগে',' d ago')})</small>`}</span></label>`);
      const cb=window._confirmCb;
      window._confirmCb=function(){
        try{const c=document.getElementById('loBk');if(c&&c.checked&&typeof exportAllData==='function')exportAllData();}catch(e){console.error(e);}
        return cb&&cb.apply(this,arguments);
      };
    }catch(e){console.error(e);}
    return r;
  };

  /* ২) ডিফল্ট পাসওয়ার্ড বদলের তাগিদ (মালিক লগইনের পর) */
  function pwModal(){
    if(typeof DB==='undefined'||DB.adminPass!=='admin123'||typeof currentStaff!=='undefined'&&currentStaff)return;
    try{if(sessionStorage.getItem('ss_pw_later'))return;}catch(e){}
    openModal(L('🔐 পাসওয়ার্ড বদলে নিন','🔐 Change your password'),
      `<p style="margin:0 0 10px;font-size:.92rem">${L('এখনো ডিফল্ট পাসওয়ার্ড (admin123) চালু — যে কেউ অনুমান করে ঢুকতে পারে। এখনই নতুন পাসওয়ার্ড দিন।','The default password is still active — anyone can guess it. Set a new one now.')}</p>
       <div class="form-group"><label>${L('নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)','New password (min 6 chars)')}</label><input id="pwNew" type="password" autocomplete="new-password"></div>
       <div class="form-group"><label>${L('আবার লিখুন','Confirm')}</label><input id="pwNew2" type="password" autocomplete="new-password"></div>
       <div id="pwErr" style="color:var(--danger,#dc2626);font-size:.85rem;min-height:1.2em" role="alert"></div>`,
      `<button class="btn btn-ghost" id="pwLater" onclick="pwLater()">${L('পরে','Later')}</button><button class="btn btn-primary" id="pwSave" onclick="pwSave()">${L('পাসওয়ার্ড বদলান','Change password')}</button>`);
    setTimeout(()=>{const i=document.getElementById('pwNew');if(i)i.focus();},120);
  }
  window.pwLater=function(){try{sessionStorage.setItem('ss_pw_later','1');}catch(e){}closeModal();};
  window.pwSave=function(){
    const a=(document.getElementById('pwNew')||{}).value||'',b=(document.getElementById('pwNew2')||{}).value||'',er=document.getElementById('pwErr');
    const bad=m=>{if(er)er.textContent=m;};
    if(a.length<6)return bad(L('কমপক্ষে ৬ অক্ষর দিন','Use at least 6 characters'));
    if(a==='admin123')return bad(L('ডিফল্ট পাসওয়ার্ড আবার দেওয়া যাবে না','Do not reuse the default password'));
    if(a!==b)return bad(L('দুটি পাসওয়ার্ড মিলছে না','Passwords do not match'));
    DB.adminPass=a;save(KEYS.adminPass,a);
    try{logActivity('🔐','পাসওয়ার্ড বদল','ডিফল্ট পাসওয়ার্ড পরিবর্তন করা হয়েছে');}catch(e){}
    closeModal();toast(L('✅ পাসওয়ার্ড বদলানো হয়েছে','✅ Password changed'),'success');
    try{const h=document.getElementById('loginHint');if(h)h.hidden=true;}catch(e){}
  };
  const oPl=window._postLoginSuccess;
  if(typeof oPl==='function')window._postLoginSuccess=function(n,role){
    const r=oPl.apply(this,arguments);
    if(role==='owner')setTimeout(pwModal,1100);
    return r;
  };
  window._pwModal=pwModal;
})();
