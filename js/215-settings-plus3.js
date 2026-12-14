/* ══ সেটিংস প্লাস ৩ (v190): নিরাপত্তা স্কোর, পাসওয়ার্ড স্ট্রেংথ, ভাসমান সেভ বার, ট্যাব মনে রাখা, ডিসপ্লে পছন্দ, স্টোরেজ মিটার ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_esc(String(s==null?'':s));
  const DKEY='ss_disp',TKEY='ss_set_tab';
  const lsj=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}};

  // ── ডিসপ্লে পছন্দ (সাথে সাথে প্রয়োগ, আলাদা সেভ লাগে না) ──
  const disp=()=>Object.assign({fs:0,cp:false,nm:false},lsj(DKEY,{}));
  function applyDisp(){
    const d=disp(),c=document.body.classList;
    c.toggle('ui-fs1',d.fs===1);c.toggle('ui-fs2',d.fs===2);c.toggle('ui-compact',!!d.cp);c.toggle('ui-nomo',!!d.nm);
  }
  applyDisp();
  window.ds3Set=function(k,v){
    const d=disp();d[k]=v;try{localStorage.setItem(DKEY,JSON.stringify(d));}catch(e){}
    applyDisp();ds3Draw();
  };
  window.ds3Theme=function(t){
    try{localStorage.setItem('ss_theme',t);}catch(e){}
    if(typeof loadTheme==='function')loadTheme();
    try{if(typeof isAdmin!=='undefined'&&isAdmin&&$('page-dashboard').classList.contains('active')){drawBarChart();drawPieChart();}}catch(e){}
    ds3Draw();
  };
  function ds3Draw(){
    const box=$('ds3');if(!box)return;
    const d=disp(),t=localStorage.getItem('ss_theme')||'light';
    const seg=(items,cur,fn)=>`<div class="ds3-seg" role="radiogroup">${items.map(([k,l])=>`<button type="button" role="radio" aria-checked="${String(k)===String(cur)}" class="${String(k)===String(cur)?'on':''}" onclick="${fn}(${typeof k==='number'?k:`'${k}'`})">${l}</button>`).join('')}</div>`;
    box.innerHTML=`<p class="ds3-n">${L('এই পছন্দগুলো সাথে সাথে প্রযোজ্য হয় এবং শুধু এই ব্রাউজারে সংরক্ষিত থাকে।','These apply instantly and are stored in this browser only.')}</p>
    <div class="ds3-row"><span>${L('থিম','Theme')}</span>${seg([['light','☀️ '+L('লাইট','Light')],['dark','🌙 '+L('ডার্ক','Dark')],['amoled','⬛ AMOLED']],t,'ds3Theme')}</div>
    <div class="ds3-row"><span>${L('অ্যাডমিন লেখার সাইজ','Admin text size')}</span>${seg([[0,L('স্বাভাবিক','Normal')],[1,L('বড়','Large')],[2,L('অনেক বড়','Extra large')]],d.fs,'ds3Fs')}</div>
    <label class="rc-tg"><input type="checkbox" ${d.cp?'checked':''} onchange="ds3Set('cp',this.checked)"> ${L('কমপ্যাক্ট টেবিল ও ফর্ম (বেশি তথ্য এক স্ক্রিনে)','Compact tables and forms (more on one screen)')}</label>
    <label class="rc-tg"><input type="checkbox" ${d.nm?'checked':''} onchange="ds3Set('nm',this.checked)"> ${L('অ্যানিমেশন বন্ধ রাখুন (দ্রুত ও কম ব্যাটারি)','Turn off animations (faster, lighter on battery)')}</label>`;
  }
  window.ds3Fs=n=>ds3Set('fs',n);

  // ── নিরাপত্তা স্কোর ──
  function strength(p){
    p=String(p||'');let s=0;
    if(p.length>=6)s++;if(p.length>=8)s++;if(p.length>=12)s++;
    if(/[a-z]/.test(p)&&/[A-Z]/.test(p))s++;if(/\d/.test(p))s++;if(/[^A-Za-z0-9]/.test(p))s++;
    if(/^(admin|password|123456|qwerty|12345678)/i.test(p))s=Math.min(s,1);
    return Math.min(5,Math.max(0,s-(p.length?0:0)));
  }
  const SL=()=>[L('খুব দুর্বল','Very weak'),L('দুর্বল','Weak'),L('মোটামুটি','Fair'),L('ভালো','Good'),L('শক্ত','Strong'),L('খুব শক্ত','Very strong')];
  function checks(){
    const s=DB.settings||{},last=localStorage.getItem('ss_last_backup'),days=last?Math.floor((Date.now()-new Date(last).getTime())/864e5):null;
    return [
      {id:'dp',w:3,ok:DB.adminPass!=='admin123',t:L('ডিফল্ট পাসওয়ার্ড বদলানো হয়েছে','Default password changed'),go:'setPass',b:L('বদলান','Change')},
      {id:'pw',w:2,ok:strength(DB.adminPass)>=3,t:L('পাসওয়ার্ড যথেষ্ট শক্ত','Password is strong enough'),go:'setPass',b:L('শক্ত করুন','Strengthen')},
      {id:'pin',w:2,ok:!!DB.voidPin,t:L('ডিলিট/রিফান্ডে PIN চালু','PIN set for delete/refund'),go:'setVoidPin',b:L('PIN দিন','Set PIN')},
      {id:'em',w:1,ok:!!DB.adminEmail,t:L('পুনরুদ্ধারের ইমেইল সেট','Recovery email set'),go:'setAdminEmail',b:L('ইমেইল দিন','Add email')},
      {id:'al',w:1,ok:(+s.autoLogoutMinutes||0)>0,t:L('অটো-লগআউট চালু','Auto-logout on'),go:'setAutoLogout',b:L('চালু করুন','Turn on')},
      {id:'bk',w:2,ok:days!==null&&days<=7,t:days===null?L('এখনো ব্যাকআপ নেওয়া হয়নি','No backup taken yet'):L(`শেষ ব্যাকআপ ${days} দিন আগে`,`Last backup ${days} days ago`),fn:'exportAllData()',b:L('ব্যাকআপ নিন','Back up')}
    ];
  }
  window.sc3Go=function(id,fn){
    if(fn){try{(new Function(fn))();}catch(e){console.error(e);}return;}
    if(typeof sgGo==='function')sgGo(id);
    else{const el=$(id);if(el){switchSettingsTab('account',document.querySelector('.settings-tab-btn[onclick*="account"]'));el.focus();}}
  };
  function secDraw(){
    const box=$('sc3');if(!box)return;
    const C=checks(),tot=C.reduce((a,c)=>a+c.w,0),got=C.reduce((a,c)=>a+(c.ok?c.w:0),0),pct=Math.round(100*got/tot);
    const tone=pct>=80?'g':pct>=50?'y':'r';
    box.innerHTML=`<div class="sc3-head"><div class="sc3-ring ${tone}" style="--p:${pct}"><b>${pct}%</b></div><div><b>${L('নিরাপত্তা স্কোর','Security score')}</b><small>${pct>=80?L('ভালো অবস্থায় আছে','Looking good'):L('নিচের ধাপগুলো সেরে নিন','Finish the steps below')}</small></div></div>
    <ul class="sc3-list">${C.map(c=>`<li class="${c.ok?'ok':'no'}"><span aria-hidden="true">${c.ok?'✅':'⚠️'}</span><span class="sc3-t" data-no-i18n>${E(c.t)}</span>${c.ok?'':`<button type="button" class="btn btn-ghost btn-sm" onclick="sc3Go('${c.go||''}',${c.fn?`'${c.fn}'`:'null'})">${c.b}</button>`}</li>`).join('')}</ul>`;
  }

  // ── পাসওয়ার্ড স্ট্রেংথ ও জেনারেটর ──
  function pwDraw(){
    const i=$('setPass'),c=$('setPassConfirm');if(!i)return;
    const m=$('pw3');if(!m)return;
    const v=i.value,sc=strength(v);
    if(!v){m.innerHTML=`<small>${L('পরিবর্তন না করলে খালি রাখুন','Leave empty to keep the current one')}</small>`;return;}
    const rules=[[v.length>=8,L('৮+ অক্ষর','8+ chars')],[/[a-z]/.test(v)&&/[A-Z]/.test(v),L('ছোট ও বড় হাতের ইংরেজি','Upper & lower case')],[/\d/.test(v),L('সংখ্যা','Number')],[/[^A-Za-z0-9]/.test(v),L('চিহ্ন','Symbol')]];
    const match=c&&c.value?(c.value===v?`<span class="pw3-ok">✅ ${L('মিলেছে','Match')}</span>`:`<span class="pw3-no">❌ ${L('মিলছে না','Does not match')}</span>`):'';
    m.innerHTML=`<div class="pw3-bar" aria-hidden="true"><i class="s${sc}" style="width:${Math.max(8,sc*20)}%"></i></div><div class="pw3-l"><b data-no-i18n>${SL()[sc]}</b>${match}</div><div class="pw3-r">${rules.map(([ok,t])=>`<span class="${ok?'y':''}">${ok?'✓':'○'} ${t}</span>`).join('')}</div>`;
  }
  window.pw3Gen=function(){
    const U='ABCDEFGHJKLMNPQRSTUVWXYZ',Lw='abcdefghijkmnpqrstuvwxyz',N='23456789',S='@#$%&*!?',A=U+Lw+N+S;
    const r=n=>{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%n;};
    const ch=[U[r(U.length)],Lw[r(Lw.length)],N[r(N.length)],S[r(S.length)]];
    while(ch.length<12)ch.push(A[r(A.length)]);
    for(let i=ch.length-1;i>0;i--){const j=r(i+1);[ch[i],ch[j]]=[ch[j],ch[i]];}
    const p=ch.join('');
    ['setPass','setPassConfirm'].forEach(id=>{const e=$(id);if(e){e.value=p;e.type='text';}});
    document.querySelectorAll('#stab-account .pass-eye').forEach(b=>b.textContent='🙈');
    pwDraw();_mark();
    try{navigator.clipboard&&navigator.clipboard.writeText(p).catch(()=>{});}catch(e){}
    toast(L('🎲 নতুন পাসওয়ার্ড তৈরি — লিখে রাখুন, তারপর সেভ করুন','🎲 New password generated — write it down, then save'),'info');
  };
  function _mark(){try{if(typeof _stMark==='function')_stMark(true);}catch(e){}}

  // ── ভাসমান সেভ বার ──
  function floatBar(on){
    let b=$('sg3Float');
    const page=$('page-settings');
    if(on&&page&&page.classList.contains('active')){
      if(!b){
        b=document.createElement('div');b.id='sg3Float';b.setAttribute('role','region');b.setAttribute('aria-label',L('অসংরক্ষিত পরিবর্তন','Unsaved changes'));
        b.innerHTML=`<span data-no-i18n>● ${L('সেভ হয়নি','Unsaved changes')}</span><button type="button" class="btn btn-ghost btn-sm" onclick="sg3Discard()">↩ ${L('বাতিল','Discard')}</button><button type="button" class="btn btn-primary btn-sm" onclick="saveSettings()">💾 ${L('সেভ','Save')}</button>`;
        document.body.appendChild(b);
      }
      b.hidden=false;
    }else if(b)b.hidden=true;
  }
  window.sg3Discard=function(){
    confirm2(L('সেভ না করা পরিবর্তন বাতিল করবেন?','Discard unsaved changes?'),()=>{loadSettings();try{_stMark(false);}catch(e){}toast(L('পরিবর্তন বাতিল হয়েছে','Changes discarded'));},L('হ্যাঁ, বাতিল','Yes, discard'),'btn-warn');
  };

  // ── স্টোরেজ মিটার ──
  function storDraw(){
    const box=$('sm3');if(!box)return;
    const rows=[];let tot=0;
    for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k.startsWith('ss_'))continue;const n=(k.length+(localStorage.getItem(k)||'').length)*2;tot+=n;rows.push([k,n]);}
    rows.sort((a,b)=>b[1]-a[1]);
    const cap=5*1024*1024,pct=Math.min(100,tot/cap*100),kb=n=>n>=1048576?(n/1048576).toFixed(2)+' MB':Math.max(1,Math.round(n/1024))+' KB';
    const tone=pct>=80?'r':pct>=60?'y':'g';
    box.innerHTML=`<div class="sm3-top"><b>${L('ব্রাউজার স্টোরেজ','Browser storage')}</b><span data-no-i18n>${kb(tot)} / 5 MB · ${pct.toFixed(1)}%</span></div><div class="sm3-bar ${tone}" role="progressbar" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.max(1.5,pct)}%"></i></div>
    <div class="sm3-keys">${rows.slice(0,5).map(([k,n])=>`<span data-no-i18n><code>${E(k.replace(/^ss_/,''))}</code> ${kb(n)}</span>`).join('')}</div>
    ${pct>=60?`<p class="ds3-n sm3-w">⚠️ ${L('স্টোরেজ ভরে আসছে — ব্যাকআপ নিয়ে পুরনো লগ/ডেটা পরিষ্কার করুন।','Storage is filling up — back up and clean old logs/data.')}</p>`:''}`;
  }

  // ── ট্যাব মনে রাখা + ARIA ──
  function tabsAria(){
    const w=$('settingsTabs');if(!w)return;
    w.setAttribute('role','tablist');
    w.querySelectorAll('.settings-tab-btn').forEach(b=>{b.setAttribute('role','tab');b.setAttribute('aria-selected',b.classList.contains('active')?'true':'false');});
    document.querySelectorAll('#page-settings .settings-tab-content').forEach(p=>p.setAttribute('role','tabpanel'));
  }
  let restored=false;
  function restoreTab(){
    if(restored)return;restored=true;
    let t='';try{t=localStorage.getItem(TKEY)||'';}catch(e){}
    if(!t||t==='general')return;
    const btn=document.querySelector(`.settings-tab-btn[onclick*="'${t}'"]`);
    if(btn&&$('stab-'+t))switchSettingsTab(t,btn);
  }

  // ── বসানো ──
  function build(){
    const gen=$('stab-general'),acc=$('stab-account'),stf=$('stab-staff');
    if(gen&&!$('ds3'))gen.insertAdjacentHTML('beforeend',`<div class="section-title" style="margin-top:20px">🎨 ${L('ডিসপ্লে পছন্দ','Display preferences')}</div><div id="ds3" class="ds3"></div>`);
    if(acc&&!$('sc3'))acc.insertAdjacentHTML('afterbegin','<div id="sc3" class="sc3" aria-live="polite"></div>');
    const sp=$('setPass');
    if(sp&&!$('pw3')){
      const wrap=sp.closest('.pass-wrap')||sp;
      wrap.insertAdjacentHTML('afterend','<div id="pw3" class="pw3"></div><button type="button" class="sg-link" onclick="pw3Gen()">🎲 '+L('শক্ত পাসওয়ার্ড তৈরি করুন','Generate a strong password')+'</button>');
      ['setPass','setPassConfirm'].forEach(id=>{const e=$(id);if(e)e.addEventListener('input',pwDraw);});
    }
    const bk=$('lastBackupInfo');
    if(stf&&!$('sm3')){const host=bk&&bk.closest('div[style*="background"]');(host||stf).insertAdjacentHTML(host?'afterend':'beforeend','<div id="sm3" class="sm3"></div>');}
    tabsAria();
  }
  function refresh(){build();ds3Draw();secDraw();pwDraw();storDraw();}
  window.sg3Refresh=refresh;

  const lsT=window.switchSettingsTab;
  if(typeof lsT==='function')window.switchSettingsTab=function(t){
    const r=lsT.apply(this,arguments);
    try{localStorage.setItem(TKEY,t);}catch(e){}
    tabsAria();if(t==='account')secDraw();if(t==='staff')storDraw();
    return r;
  };
  const oLoad=window.loadSettings;
  window.loadSettings=function(){const r=oLoad.apply(this,arguments);try{refresh();restoreTab();}catch(e){console.error(e);}return r;};
  const oSave=window.saveSettings;
  window.saveSettings=function(){const r=oSave.apply(this,arguments);try{secDraw();pwDraw();}catch(e){}return r;};
  ['saveVoidPin','removeVoidPin'].forEach(n=>{const f=window[n];if(typeof f==='function')window[n]=function(){const r=f.apply(this,arguments);try{secDraw();}catch(e){}return r;};});
  const oMark=window._stMark;
  if(typeof oMark==='function')window._stMark=function(on){const r=oMark.apply(this,arguments);try{floatBar(!!on);}catch(e){}return r;};
  document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.sidebar-item,.mobile-nav,[data-adm]'))setTimeout(()=>floatBar(typeof _stDirty!=='undefined'&&_stDirty),120);});
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"ডিসপ্লে পছন্দ":"Display preferences","নিরাপত্তা স্কোর":"Security score","ব্রাউজার স্টোরেজ":"Browser storage"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
