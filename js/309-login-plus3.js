/* v286: লগইন — ভুল-চেষ্টার সতর্কতা, Esc, পাসওয়ার্ড-ভুলে-গেলে গাইড, ক্রেতার লাইভ হিন্ট ও লক-কাউন্টডাউন (prefix lgz-) */
(function(){
  'use strict';
  const en=()=>window.LANG==='en';
  const L=(b,e)=>en()?e:b;
  const $=id=>document.getElementById(id);

  /* ১) লগইনের পর: শেষ সফল প্রবেশের পর কতবার ভুল চেষ্টা হয়েছে */
  function failedSince(){
    const log=(typeof DB!=='undefined'&&DB.actLog)||[];
    let n=0,last=null;
    for(let i=1;i<log.length;i++){
      const t=log[i]&&log[i].title||'';
      if(/লগইন$/.test(t)&&/Owner|স্টাফ/.test(t))break;
      if(t==='লগইন ব্যর্থ'){n++;if(!last)last=log[i].time;}
    }
    return {n:n,last:last};
  }
  function showAlert(f){
    const old=$('lgzAlert');if(old)old.remove();
    const el=document.createElement('div');el.id='lgzAlert';el.className='lgz-alert';el.setAttribute('role','alert');
    const when=new Date(f.last).toLocaleString(en()?'en-GB':'bn-BD',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
    const nn=(typeof _asBn==='function'&&!en())?_asBn(f.n):f.n;
    el.innerHTML='<i aria-hidden="true">🛡️</i><div data-no-i18n><b>'+L('সতর্কতা: ','Heads up: ')+nn+L('টি ভুল লগইন চেষ্টা','failed sign-in attempt(s)')+'</b><small>'+L('শেষ প্রবেশের পর, সর্বশেষ ','since your last sign-in, latest ')+when+'</small></div>'
      +'<button type="button" data-a="log">'+L('লগ দেখুন','View log')+'</button><button type="button" data-a="x" aria-label="'+L('বন্ধ','Close')+'">✕</button>';
    el.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.a==='log'&&window.admGo)try{admGo('activity');}catch(x){}el.remove();};
    document.body.appendChild(el);
    setTimeout(()=>{if(el.isConnected)el.remove();},20000);
  }
  const ps=window._postLoginSuccess;
  if(typeof ps==='function'){
    window._postLoginSuccess=function(name,role){
      let f=null;try{f=failedSince();}catch(e){console.error(e);}
      const r=ps.apply(this,arguments);
      try{if(f&&f.n>0&&(!role||role==='owner'))showAlert(f);}catch(e){console.error(e);}
      return r;
    };
  }

  /* ২) Esc দিয়ে অ্যাডমিন লগইন বন্ধ */
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return;
    const o=$('loginOverlay');
    if(o&&o.classList.contains('show')&&typeof closeLogin==='function')closeLogin();
  });

  /* ৩) পাসওয়ার্ড ভুলে গেলে — সৎ গাইড (ব্যাকএন্ড নেই বলে অটো-রিসেট নেই) */
  function addHelp(){
    const f=document.querySelector('#loginOverlay .login-form');
    if(!f||$('lgzHelp'))return;
    const d=document.createElement('details');d.id='lgzHelp';d.className='lgz-help';
    d.innerHTML='<summary>'+L('পাসওয়ার্ড ভুলে গেছেন?','Forgot your password?')+'</summary>'
      +'<div><p><b>'+L('👤 স্টাফ:','👤 Staff:')+'</b> '+L('মালিককে জানান — মালিক সেটিংস › স্টাফ থেকে নতুন পাসওয়ার্ড দেবেন।','Ask the owner — they can set a new password in Settings › Staff.')+'</p>'
      +'<p><b>'+L('👑 মালিক:','👑 Owner:')+'</b> '+L('অন্য কোনো ডিভাইসে লগইন থাকলে সেটিংস থেকে বদলান। না থাকলে ব্যাকআপ কেন্দ্র থেকে আগের ব্যাকআপ ফাইল ফেরান — তখনকার পাসওয়ার্ড চালু হবে।','If another device is still signed in, change it in Settings. Otherwise restore an earlier backup file from the Backup Center — its password will be used.')+'</p></div>';
    const back=f.querySelector('.login-back');
    if(back)back.before(d);else f.appendChild(d);
  }
  const sl=window.showAdminLogin;
  if(typeof sl==='function'){
    window.showAdminLogin=function(){
      const r=sl.apply(this,arguments);
      try{addHelp();}catch(e){console.error(e);}
      return r;
    };
  }

  /* ৪) ক্রেতা লগইন: ফোন/ইমেইল লাইভ হিন্ট */
  function hint(){
    const i=$('cLoginId');if(!i)return;
    let h=$('lgzIdHint');
    if(!h){h=document.createElement('small');h.id='lgzIdHint';h.className='lgz-hint';h.setAttribute('aria-live','polite');h.setAttribute('data-no-i18n','');i.after(h);}
    const v=i.value.trim();
    h.className='lgz-hint';
    if(!v){h.textContent='';return;}
    if(v.includes('@')){
      const ok=typeof _auMail==='function'?_auMail(v):true;
      h.textContent=ok?'✉️ '+L('ইমেইল','Email')+' ✓':'✉️ '+L('ইমেইল এখনো সঠিক নয়','Email looks incomplete');
      h.classList.add(ok?'ok':'bad');return;
    }
    const d=v.replace(/\D/g,'');
    if(!d){h.textContent='';return;}
    const ok=typeof _auPhone==='function'?!!_auPhone(v):d.length>=11;
    h.textContent=ok?'📱 '+L('মোবাইল নম্বর','Mobile number')+' ✓':'📱 '+L('নম্বরটি সঠিক নয় (01XXXXXXXXX)','Not a valid number (01XXXXXXXXX)');
    h.classList.add(ok?'ok':'bad');
  }
  document.addEventListener('input',e=>{if(e.target&&e.target.id==='cLoginId')hint();});

  /* ৫) ক্রেতা লগইন লক: সেকেন্ডের লাইভ কাউন্টডাউন */
  let tm=null;
  function watchLock(){
    const er=$('cLoginErr');if(!er||er.dataset.lgz)return;er.dataset.lgz='1';
    let busy=false;
    new MutationObserver(()=>{
      if(busy)return;
      const m=/(\d+)\s*(?:সেকেন্ড|seconds?)/.exec(er.textContent||'');
      if(!m)return;
      clearInterval(tm);er.setAttribute('data-no-i18n','');
      let left=+m[1];
      const btn=document.querySelector('#custAuthModal button[onclick="doCustLogin()"]');
      if(btn)btn.disabled=true;
      tm=setInterval(()=>{
        left--;busy=true;
        if(left<=0){clearInterval(tm);er.style.display='none';if(btn)btn.disabled=false;}
        else er.textContent='🔒 '+left+' '+L('সেকেন্ড পরে আবার চেষ্টা করুন','seconds until you can try again');
        setTimeout(()=>{busy=false;},0);
      },1000);
    }).observe(er,{childList:true,characterData:true,subtree:true});
  }
  const sc=window.showCustAuth;
  if(typeof sc==='function'){
    window.showCustAuth=function(){
      const r=sc.apply(this,arguments);
      try{watchLock();hint();}catch(e){console.error(e);}
      return r;
    };
  }
})();
