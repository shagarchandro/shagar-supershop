/* ══ ব্যাকআপ কেন্দ্র প্লাস ৩ (v191): পূর্ণ ডেটা (সব ss_* স্টোর), চেকসাম যাচাই, রিস্টোরের আগে অটো স্ন্যাপশট, শেয়ার ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_esc(String(s==null?'':s));
  const CORE_EXTRA=['ss_cashbook','ss_appointments','ss_sticky_notes','ss_cash_float','ss_cust_notes','ss_staff_targets','ss_cust_birthdays','ss_fav_products','ss_held_bills','ss_label_prefs'];
  // সেশন, গোপন কী ও এই ডিভাইসের নিজস্ব পছন্দ — ব্যাকআপে যায় না
  const SKIP={
    ss_admin_session:'সেশন',ss_cust_sess:'সেশন',ss_remember_user:'সেশন',ss_login_fail:'সেশন',ss_login_lock:'সেশন',
    ss_ai_api_key:'গোপন কী',ss__probe:'টেস্ট',
    ss_theme:'ডিভাইস',ss_lang:'ডিভাইস',ss_disp:'ডিভাইস',ss_set_tab:'ডিভাইস',ss_snap_day:'ডিভাইস',ss_bk_warned:'ডিভাইস',ss_pwa_dismiss:'ডিভাইস',
    ss_dev:'ডিভাইস',ss_last_backup:'ডিভাইস',ss_snap_cfg:'ডিভাইস',ss_sound:'ডিভাইস',ss_pos_snd:'ডিভাইস',ss_current_branch:'ডিভাইস'
  };
  const coreKeys=()=>new Set([...Object.values(KEYS),...CORE_EXTRA]);
  function classify(){
    const core=coreKeys(),inc=[],ex=[],sk=[];
    for(let i=0;i<localStorage.length;i++){
      const k=localStorage.key(i);if(!k||!k.startsWith('ss_'))continue;
      const n=(k.length+(localStorage.getItem(k)||'').length)*2;
      if(core.has(k))inc.push([k,n]);else if(SKIP[k])sk.push([k,n]);else ex.push([k,n]);
    }
    return {inc,ex,sk};
  }
  window._bkExtras=function(){
    const o={};classify().ex.forEach(([k])=>{o[k]=localStorage.getItem(k);});return o;
  };
  window._bkRestoreExtras=function(o){
    if(!o||typeof o!=='object')return 0;let n=0;
    Object.keys(o).forEach(k=>{if(!/^ss_[a-z0-9_]+$/i.test(k)||SKIP[k]||coreKeys().has(k)||typeof o[k]!=='string')return;try{localStorage.setItem(k,o[k]);n++;}catch(e){}});
    return n;
  };

  // ── রিস্টোরের আগে অটো স্ন্যাপশট ──
  const PRE='↩ রিস্টোরের আগে';
  const oRun=window._importAllDataRun;
  if(typeof oRun==='function')window._importAllDataRun=function(input,file){
    const self=this,args=arguments,go=()=>oRun.apply(self,args);
    const X=window._bkx;if(!X||!window.indexedDB)return go();
    try{toast(L('🛟 রিস্টোরের আগে বর্তমান ডেটার স্ন্যাপশট নেওয়া হচ্ছে…','🛟 Saving a snapshot of current data before restore…'),'info');}catch(e){}
    return X.snap(PRE,false).then(async()=>{
      try{const a=(await X.list()).filter(s=>s.label===PRE);for(const s of a.slice(3))await X.tx('readwrite',st=>st.delete(s.id));}catch(e){}
    }).catch(e=>console.warn('pre-restore snapshot failed',e)).then(go);
  };

  // ── ফাইল যাচাই (চেকসামসহ) ──
  let vJson='';
  function csState(d){
    if(!d.checksum)return ['warn',L('চেকসাম নেই (পুরনো ভার্সনের ফাইল)','No checksum (older file version)')];
    try{const c=Object.assign({},d);delete c.checksum;const ok=_h53(JSON.stringify(c),3)===d.checksum;
      return ok?['ok',L('ফাইল অক্ষত — বদলানো বা নষ্ট হয়নি','File intact — not altered or damaged')]:['bad',L('ফাইল বদলানো বা নষ্ট হয়েছে','File was altered or is damaged')];
    }catch(e){return ['warn','—'];}
  }
  window.bkxVerify=function(inp){
    const f=inp.files&&inp.files[0];inp.value='';if(!f)return;
    if(!window._bkx){toast(L('যাচাই এখন চালু নেই','Check unavailable'),'warn');return;}
    _bkx.openFile(f,json=>{
      let d;try{d=JSON.parse(json);}catch(e){toast(L('বৈধ ব্যাকআপ নয়','Not a valid backup'),'error');return;}
      const ok=!!(d&&(d.products||d.orders));
      if(!ok){openModal('🔍 '+L('ব্যাকআপ যাচাই','Backup check'),`<p class="bc-bad">❌ ${L('এটি SuperShop ব্যাকআপ ফাইল নয়','This is not a SuperShop backup file')}</p>`,`<button class="btn btn-ghost" onclick="closeModal()">${L('বন্ধ','Close')}</button>`);return;}
      vJson=json;
      const cur={p:DB.products.length,s:DB.sales.length,o:DB.orders.length,c:DB.custUsers.length,e:DB.expenses.length};
      const b={p:(d.products||[]).length,s:(d.sales||[]).length,o:(d.orders||[]).length,c:(d.custUsers||[]).length,e:(d.expenses||[]).length};
      const row=(n,k)=>{const df=b[k]-cur[k];return `<tr><td>${n}</td><td>${b[k]}</td><td>${cur[k]}</td><td class="${df<0?'bkx-neg':df>0?'bkx-pos':''}">${df>0?'+':''}${df}</td></tr>`;};
      const [st,msg]=csState(d),xn=d.extras?Object.keys(d.extras).length:0;
      const when=d.exportedAt?new Date(d.exportedAt).toLocaleString(en()?'en-GB':'bn-BD'):'—';
      openModal('🔍 '+L('ব্যাকআপ যাচাই','Backup check'),`
        <p class="${st==='bad'?'bc-bad':'bc-ok'}">${st==='ok'?'✅':st==='bad'?'❌':'ℹ️'} ${msg}</p>
        <div class="bkv-meta"><span>${L('ভার্সন','Version')}: <b data-no-i18n>v${E(d.version||'?')}</b></span><span>${L('তৈরি','Created')}: <b data-no-i18n>${E(when)}</b></span><span>${L('অতিরিক্ত ডেটা-স্টোর','Extra data stores')}: <b data-no-i18n>${xn}</b></span></div>
        ${(+d.version||0)<4?`<p class="pf-n">⚠️ ${L('এটি পুরনো ভার্সনের ফাইল — ব্যাচ, কুরিয়ার, ওয়ারেন্টি ইত্যাদি পরবর্তী ফিচারের ডেটা এতে নেই। নতুন ব্যাকআপ নিন।','This is an older file — data of later features (batches, couriers, warranty…) is not in it. Take a fresh backup.')}</p>`:''}
        <table class="tbl"><thead><tr><th></th><th>${L('ফাইলে','In file')}</th><th>${L('এখন','Now')}</th><th>${L('পার্থক্য','Diff')}</th></tr></thead><tbody>${row(L('পণ্য','Products'),'p')}${row(L('বিক্রি','Sales'),'s')}${row(L('অর্ডার','Orders'),'o')}${row(L('কাস্টমার','Customers'),'c')}${row(L('খরচ','Expenses'),'e')}</tbody></table>
        <p class="pf-n">${L('যাচাই করলে কিছু বদলানো হয় না।','Checking changes nothing.')}</p>`,
        `<button class="btn btn-warn" ${st==='bad'?'disabled':''} onclick="bkvRestore()">♻️ ${L('এই ফাইল থেকে ফেরান','Restore from this file')}</button><button class="btn btn-ghost" onclick="closeModal()">${L('বন্ধ','Close')}</button>`);
    });
  };
  window.bkvRestore=function(){
    if(!vJson)return;closeModal();
    importAllData({files:[new File([vJson],'restore.json',{type:'application/json'})],value:''});
  };

  // ── ফোন থেকে শেয়ার (WhatsApp/Drive/ইমেইল) ──
  window.bkxShare=async function(){
    if(!window._bkx){return;}
    try{
      const json=await _bkx.capture(),f=new File([json],`SuperShop-Backup-${today()}.json`,{type:'application/json'});
      if(!(navigator.canShare&&navigator.canShare({files:[f]}))){toast(L('এই ডিভাইসে ফাইল শেয়ার চলে না — "এখনই ব্যাকআপ" ব্যবহার করুন','File sharing is not supported here — use "Backup now"'),'warn');return;}
      await navigator.share({files:[f],title:'SuperShop Backup'});
      localStorage.setItem('ss_last_backup',new Date().toISOString());
      const H=_asLS('ss_bk_hist',[]);H.unshift({t:new Date().toISOString(),p:DB.products.length,s:DB.sales.length,o:DB.orders.length});_asSv('ss_bk_hist',H.slice(0,15));
      try{logActivity('📤','ব্যাকআপ শেয়ার','ব্যাকআপ ফাইল শেয়ার করা হয়েছে');}catch(e){}
      toast(L('ব্যাকআপ শেয়ার হয়েছে','Backup shared'),'success');asRender('backupcenter');
    }catch(e){if(e&&e.name!=='AbortError')toast(L('শেয়ার হয়নি','Could not share'),'warn');}
  };

  // ── কী কী ব্যাকআপে থাকছে ──
  const kb=n=>n>=1048576?(n/1048576).toFixed(2)+' MB':Math.max(1,Math.round(n/1024))+' KB';
  function coverCard(){
    const c=classify(),sum=a=>a.reduce((x,y)=>x+y[1],0),tot=c.inc.length+c.ex.length+c.sk.length,pct=tot?Math.round(100*(c.inc.length+c.ex.length)/tot):100;
    const top=[...c.ex].sort((a,b)=>b[1]-a[1]).slice(0,14);
    return `<section class="bkx-p bk3-cov"><h4>🧩 ${L('ব্যাকআপে কী কী থাকছে','What a backup contains')} <small>${pct}% ${L('ডেটা-স্টোর','of data stores')}</small></h4>
      <div class="bk3-chips"><span class="g"><b>${c.inc.length}</b> ${L('মূল ডেটা','core')} · ${kb(sum(c.inc))}</span><span class="g"><b>${c.ex.length}</b> ${L('অতিরিক্ত ফিচারের ডেটা','extra feature data')} · ${kb(sum(c.ex))}</span><span><b>${c.sk.length}</b> ${L('বাদ (সেশন/ডিভাইস/গোপন কী)','skipped (session/device/secret)')}</span></div>
      <p class="pf-n">${L('ব্যাচ, কুরিয়ার, ওয়ারেন্টি, খরচের বাজেট, রিসিপ্ট ডিজাইনসহ সব ফিচারের ডেটা এখন ব্যাকআপে যায়। লগইন সেশন, API কী ও ডিভাইসের থিম/ভাষা যায় না।','Data of all features — batches, couriers, warranty, expense budgets, receipt design — is now included. Login sessions, API keys and device theme/language are not.')}</p>
      <details><summary>${L('অতিরিক্ত ডেটার তালিকা','Extra data list')}</summary><div class="bk3-keys">${top.map(([k,n])=>`<span data-no-i18n><code>${E(k.slice(3))}</code> ${kb(n)}</span>`).join('')}${c.ex.length>top.length?`<span>+${c.ex.length-top.length}</span>`:''}</div></details></section>`;
  }
  const pg=_asPages.find(x=>x.id==='backupcenter');
  if(pg){
    const prev=pg.render;
    pg.render=async function(box){
      await prev.apply(this,arguments);
      try{
        const act=box.querySelector('.bkx-act');
        if(act&&!act.querySelector('.bk3-share'))act.insertAdjacentHTML('beforeend',`<button class="bkx-a bk3-share" onclick="bkxShare()"><span>📤</span><b>${L('শেয়ার করুন','Share backup')}</b><small>${L('WhatsApp / Drive / ইমেইল','WhatsApp / Drive / email')}</small></button>`);
        const cols=box.querySelector('.bkx-cols');
        if(cols&&!box.querySelector('.bk3-cov'))cols.insertAdjacentHTML('afterend',`<div class="bkx-cols bk3-row">${coverCard()}</div>`);
      }catch(e){console.error(e);}
    };
  }
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"ব্যাকআপ যাচাই":"Backup check"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
