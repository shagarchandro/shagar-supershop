/* ══ ব্যাকআপ কেন্দ্র প্লাস (v115): সুরক্ষা স্কোর, নিরাপত্তা স্ন্যাপশট (IndexedDB), পাসওয়ার্ড-সুরক্ষিত ব্যাকআপ, ফাইল যাচাই ও তুলনা ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_esc(String(s==null?'':s));
  const SC='ss_snap_cfg';
  const cfg=()=>Object.assign({auto:true,keep:5},_asLS(SC,{}));
  const kb=n=>(n/1024).toFixed(n>102400?0:1)+' KB';
  const loc=t=>new Date(t).toLocaleString(en()?'en-GB':'bn-BD');

  // ── ব্যাকআপ JSON ধরা (ডাউনলোড ছাড়া) ──
  function capture(){
    return new Promise((res,rej)=>{
      const oc=HTMLAnchorElement.prototype.click,ot=window.toast,ol=window.logActivity,last=localStorage.getItem('ss_last_backup');
      const done=()=>{HTMLAnchorElement.prototype.click=oc;window.toast=ot;window.logActivity=ol;if(last===null)localStorage.removeItem('ss_last_backup');else localStorage.setItem('ss_last_backup',last);};
      HTMLAnchorElement.prototype.click=function(){const u=this.href;fetch(u).then(r=>r.text()).then(t=>{done();res(t);}).catch(e=>{done();rej(e);});};
      window.toast=function(){};window.logActivity=function(){};
      try{exportAllData();}catch(e){done();rej(e);}
    });
  }

  // ── IndexedDB ──
  const idb=()=>new Promise((res,rej)=>{const r=indexedDB.open('ss_snap',1);r.onupgradeneeded=()=>r.result.createObjectStore('s',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});
  const tx=(m,f)=>idb().then(d=>new Promise((res,rej)=>{const t=d.transaction('s',m),s=t.objectStore('s'),q=f(s);t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error);}));
  const list=()=>tx('readonly',s=>s.getAll()).then(a=>(a||[]).sort((x,y)=>y.t-x.t)).catch(()=>[]);
  const counts=j=>{try{const d=JSON.parse(j);return {p:(d.products||[]).length,s:(d.sales||[]).length,o:(d.orders||[]).length,c:(d.custUsers||[]).length};}catch(e){return {p:0,s:0,o:0,c:0};}};
  async function snap(label,auto){
    const json=await capture(),c=counts(json);
    await tx('readwrite',s=>s.put({id:'s'+Date.now(),t:Date.now(),label:label||'',auto:!!auto,size:json.length,c,json}));
    const a=await list(),k=cfg().keep;
    for(const x of a.filter(x=>x.auto).slice(k))await tx('readwrite',s=>s.delete(x.id));
    return true;
  }
  window.bkxSnap=function(){promptBox(L('স্ন্যাপশটের নাম (ঐচ্ছিক)','Snapshot name (optional)'),async n=>{try{await snap(n,false);toast(L('স্ন্যাপশট সেভ হয়েছে','Snapshot saved'),'success');}catch(e){toast(L('সেভ করা যায়নি','Could not save'),'danger');}asRender('backupcenter');},{icon:'💾',okText:L('সেভ করুন','Save')});};
  window.bkxDel=function(id){confirm2(L('স্ন্যাপশট মুছবেন?','Delete this snapshot?'),async()=>{await tx('readwrite',s=>s.delete(id));asRender('backupcenter');},L('হ্যাঁ','Yes'),'btn-danger');};
  window.bkxDl=async function(id){const r=await tx('readonly',s=>s.get(id));if(r)_saveBlob(new Blob([r.json],{type:'application/json'}),`SuperShop-Snapshot-${new Date(r.t).toISOString().slice(0,10)}.json`);};
  window.bkxRestore=async function(id){const r=await tx('readonly',s=>s.get(id));if(!r)return;importAllData({files:[new File([r.json],'snapshot.json',{type:'application/json'})],value:''});};
  window.bkxCfg=function(k,v){const c=_asLS(SC,{});c[k]=k==='auto'?!!v:Math.max(1,Math.min(20,parseInt(v)||5));_asSv(SC,c);asRender('backupcenter');};
  // দৈনিক অটো-স্ন্যাপশট
  setTimeout(async()=>{try{if(typeof isAdmin==='undefined'||!isAdmin||!cfg().auto||!window.indexedDB)return;const t=today();if(localStorage.getItem('ss_snap_day')===t)return;localStorage.setItem('ss_snap_day',t);await snap('',true);}catch(e){console.error(e);}},6000);

  // ── পাসওয়ার্ড-সুরক্ষিত ব্যাকআপ ──
  const b64=u=>btoa(String.fromCharCode(...new Uint8Array(u))),ub=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  async function key(pw,salt){const m=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:150000,hash:'SHA-256'},m,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}
  async function enc(txt,pw){const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),k=await key(pw,salt);const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(txt));return JSON.stringify({ss_enc:1,salt:b64(salt),iv:b64(iv),data:b64(ct)});}
  async function dec(obj,pw){const k=await key(pw,ub(obj.salt));return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:ub(obj.iv)},k,ub(obj.data)));}
  const pwModal=(title,go)=>{openModal(title,`<div class="form-group"><label>${L('পাসওয়ার্ড','Password')}</label><input id="bkxPw" type="password" autocomplete="new-password" style="width:100%"></div><p class="pf-n">${L('⚠️ পাসওয়ার্ড ভুলে গেলে ব্যাকআপ আর খোলা যাবে না — এটি পুনরুদ্ধারের কোনো উপায় নেই।','⚠️ If you forget the password the backup can never be opened — there is no recovery.')}</p>`,`<button class="btn btn-ghost" onclick="closeModal()">${L('বাতিল','Cancel')}</button><button class="btn btn-primary" id="bkxGo">${L('এগিয়ে যান','Continue')}</button>`);setTimeout(()=>{const i=$('bkxPw');if(i)i.focus();$('bkxGo').onclick=()=>{const v=$('bkxPw').value;if(v.length<6){toast(L('কমপক্ষে ৬ অক্ষর দিন','Use at least 6 characters'),'warn');return;}closeModal();go(v);};i.onkeydown=e=>{if(e.key==='Enter')$('bkxGo').click();};},80);};
  window.bkxEnc=function(){if(!window.crypto||!crypto.subtle){toast(L('এই ব্রাউজারে এনক্রিপশন চলবে না (https বা localhost লাগে)','Encryption unavailable (needs https or localhost)'),'error');return;}
    pwModal('🔐 '+L('সুরক্ষিত ব্যাকআপ','Protected backup'),async pw=>{try{const j=await capture(),e=await enc(j,pw);_saveBlob(new Blob([e],{type:'application/json'}),`SuperShop-Backup-${today()}.ssbak.json`);localStorage.setItem('ss_last_backup',new Date().toISOString());const H=_asLS('ss_bk_hist',[]),c=counts(j);H.unshift({t:new Date().toISOString(),p:c.p,s:c.s,o:c.o,e:1});_asSv('ss_bk_hist',H.slice(0,15));toast(L('সুরক্ষিত ব্যাকআপ নামছে','Protected backup downloading'),'success');try{logActivity('🔐','সুরক্ষিত ব্যাকআপ','পাসওয়ার্ড দিয়ে এনক্রিপ্ট করা');}catch(e){}setTimeout(()=>asRender('backupcenter'),300);}catch(e){console.error(e);toast(L('ব্যাকআপ হয়নি','Backup failed'),'error');}});};
  const readFile=f=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsText(f);});
  async function openFile(f,go){
    let txt;try{txt=await readFile(f);}catch(e){toast(L('ফাইল পড়া যায়নি','Cannot read file'),'error');return;}
    let o;try{o=JSON.parse(txt);}catch(e){toast(L('বৈধ ব্যাকআপ ফাইল নয়','Not a valid backup file'),'error');return;}
    if(o&&o.ss_enc){pwModal('🔓 '+L('পাসওয়ার্ড দিন','Enter password'),async pw=>{try{go(await dec(o,pw));}catch(e){toast(L('পাসওয়ার্ড ভুল','Wrong password'),'error');}});}else go(txt);
  }
  window.bkxRestoreEnc=function(inp){const f=inp.files&&inp.files[0];inp.value='';if(!f)return;openFile(f,json=>importAllData({files:[new File([json],'restore.json')],value:''}));};
  // ── যাচাই ও তুলনা ──
  window.bkxVerify=function(inp){const f=inp.files&&inp.files[0];inp.value='';if(!f)return;openFile(f,json=>{
    let d;try{d=JSON.parse(json);}catch(e){toast(L('বৈধ নয়','Invalid'),'error');return;}
    const ok=!!(d.products||d.orders),cur={p:DB.products.length,s:DB.sales.length,o:DB.orders.length,c:DB.custUsers.length},b={p:(d.products||[]).length,s:(d.sales||[]).length,o:(d.orders||[]).length,c:(d.custUsers||[]).length};
    const row=(n,k)=>{const df=b[k]-cur[k];return `<tr><td>${n}</td><td>${b[k]}</td><td>${cur[k]}</td><td class="${df<0?'bkx-neg':df>0?'bkx-pos':''}">${df>0?'+':''}${df}</td></tr>`;};
    openModal('🔍 '+L('ব্যাকআপ যাচাই','Backup check'),`<p class="${ok?'bc-ok':'bc-bad'}">${ok?'✅ '+L('ফাইলটি বৈধ ব্যাকআপ — কিছু বদলানো হয়নি','Valid backup — nothing was changed'):'❌ '+L('এটি SuperShop ব্যাকআপ নয়','Not a SuperShop backup')}</p>${ok?`<p class="pf-n">${L('তৈরি','Created')}: ${d.exportedAt?loc(d.exportedAt):'—'} · v${d.version||'?'} · ${kb(json.length)}</p><div class="tbl-wrap"><table class="tbl"><thead><tr><th></th><th>${L('ফাইলে','In file')}</th><th>${L('এখন','Now')}</th><th>${L('পার্থক্য','Diff')}</th></tr></thead><tbody>${row(L('পণ্য','Products'),'p')}${row(L('বিক্রি','Sales'),'s')}${row(L('অর্ডার','Orders'),'o')}${row(L('কাস্টমার','Customers'),'c')}</tbody></table></div>`:''}`,`<button class="btn btn-primary" onclick="closeModal()">${L('ঠিক আছে','OK')}</button>`);
  });};

  // ── সুরক্ষা স্কোর ──
  function checks(snaps){
    const d=_bkDays(),iv=_bkInt(),u=_bkUsage(),pct=u.tot/(5*1024*1024)*100;
    return [
      [d!==null&&d<iv,L('সাম্প্রতিক ব্যাকআপ আছে','Recent backup exists'),d===null?L('কখনো নেওয়া হয়নি','Never taken'):L(`${d} দিন আগে`,`${d} day(s) ago`)],
      [d!==null&&d<=30,L('গত ৩০ দিনে ফাইল ব্যাকআপ','File backup in last 30 days'),L('ফাইল ফোন/পেনড্রাইভে সরান','Move the file to phone / USB')],
      [snaps.length>0,L('ব্রাউজারে স্ন্যাপশট আছে','Browser snapshot exists'),snaps.length?L(`${snaps.length}টি`,`${snaps.length} saved`):L('নেই','None')],
      [pct<70,L('ব্রাউজারের জায়গা যথেষ্ট','Enough browser storage'),Math.round(pct)+'%'],
      [(_asLS('ss_bk_hist',[])||[]).some(h=>h.e),L('সুরক্ষিত (পাসওয়ার্ড) ব্যাকআপ নেওয়া হয়েছে','A protected backup was made'),L('ব্যাকআপে অ্যাডমিন পাসওয়ার্ড থাকে','Backups contain the admin password')]
    ];
  }
  const ring=(pct,late)=>{const r=34,c=2*Math.PI*r,o=c*(1-pct/100);return `<svg class="bkx-ring" viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="${r}" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="8"/><circle cx="42" cy="42" r="${r}" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${o}" transform="rotate(-90 42 42)"/><text x="42" y="47" text-anchor="middle" fill="#fff" font-size="17" font-weight="700">${pct}%</text></svg>`;};

  async function render(box){
    box.innerHTML='<p class="pf-n">…</p>';
    const snaps=await list(),C=checks(snaps),score=Math.round(100*C.filter(x=>x[0]).length/C.length),d=_bkDays(),iv=_bkInt(),late=d===null||d>=iv,g=cfg(),hist=_asLS('ss_bk_hist',[]);
    const u=_bkUsage(),pct=Math.min(100,u.tot/(5*1024*1024)*100),last=localStorage.getItem('ss_last_backup');
    box.innerHTML=`<div class="bkx-hero ${late?'bad':score>=80?'ok':'mid'}">${ring(score,late)}<div><small>${L('সুরক্ষা স্কোর','Safety score')}</small><b>${late?(d===null?L('এখনো ব্যাকআপ নেওয়া হয়নি','No backup yet'):L('ব্যাকআপের সময় হয়েছে','Backup is due')):L('ডেটা সুরক্ষিত আছে','Your data is protected')}</b><span>${last?L('শেষ ব্যাকআপ','Last backup')+': '+(d?(en()?d+' day(s) ago':_asBn(d)+' দিন আগে'):L('আজ','today'))+' · '+loc(last):L('ফাইল ব্যাকআপ নেওয়া হয়নি','No file backup taken')}</span></div></div>
    <div class="bkx-act"><button class="bkx-a pri" onclick="bkNow()"><span>💾</span><b>${L('এখনই ব্যাকআপ','Backup now')}</b><small>${L('ফাইল ডাউনলোড','Downloads a file')}</small></button><button class="bkx-a" onclick="bkxEnc()"><span>🔐</span><b>${L('সুরক্ষিত ব্যাকআপ','Protected backup')}</b><small>${L('পাসওয়ার্ড দিয়ে এনক্রিপ্ট','Password-encrypted')}</small></button><button class="bkx-a" onclick="bkxSnap()"><span>📸</span><b>${L('স্ন্যাপশট','Snapshot')}</b><small>${L('ব্রাউজারে রিস্টোর পয়েন্ট','Restore point in browser')}</small></button><label class="bkx-a"><span>🔍</span><b>${L('ফাইল যাচাই','Check a file')}</b><small>${L('রিস্টোর ছাড়াই দেখুন','Without restoring')}</small><input type="file" accept=".json" hidden onchange="bkxVerify(this)"></label><label class="bkx-a warn"><span>📂</span><b>${L('ফাইল থেকে ফেরান','Restore from file')}</b><small>${L('সাধারণ বা সুরক্ষিত','Plain or protected')}</small><input type="file" accept=".json" hidden onchange="bkxRestoreEnc(this)"></label></div>
    <div class="bkx-cols"><section class="bkx-p"><h4>${L('সুরক্ষা চেকলিস্ট','Safety checklist')}</h4>${C.map(([ok,t,s])=>`<div class="bkx-ck ${ok?'y':'n'}"><i aria-hidden="true">${ok?'✓':'!'}</i><span>${t}<small>${s}</small></span></div>`).join('')}
      <div class="bkx-set"><label>${L('রিমাইন্ডার','Remind every')} <select onchange="bkInt(this.value)">${[1,3,7,14,30].map(v=>`<option value="${v}" ${v===iv?'selected':''}>${v} ${L('দিন','days')}</option>`).join('')}</select></label></div></section>
    <section class="bkx-p"><h4>📸 ${L('স্ন্যাপশট','Snapshots')} <small>${L('এই ব্রাউজারে সংরক্ষিত','kept in this browser')}</small></h4>
      <div class="bkx-set"><label><input type="checkbox" ${g.auto?'checked':''} onchange="bkxCfg('auto',this.checked)"> ${L('প্রতিদিন নিজে নিন','Take one daily')}</label><label>${L('রাখুন','Keep')} <select onchange="bkxCfg('keep',this.value)">${[3,5,7,10].map(v=>`<option ${v===g.keep?'selected':''}>${v}</option>`).join('')}</select></label></div>
      ${snaps.length?snaps.map(s=>`<div class="bkx-sn"><div><b>${s.label?E(s.label):(s.auto?L('অটো স্ন্যাপশট','Auto snapshot'):L('স্ন্যাপশট','Snapshot'))}</b><small>${loc(s.t)} · ${kb(s.size)} · ${s.c.p} ${L('পণ্য','products')}, ${s.c.s} ${L('বিক্রি','sales')}</small></div><div class="bkx-b"><button class="btn btn-ghost btn-sm" onclick="bkxRestore('${s.id}')">♻️ ${L('ফেরান','Restore')}</button><button class="btn btn-ghost btn-sm" onclick="bkxDl('${s.id}')" aria-label="${L('ডাউনলোড','Download')}">⬇️</button><button class="btn btn-ghost btn-sm" onclick="bkxDel('${s.id}')" aria-label="${L('মুছুন','Delete')}">🗑️</button></div></div>`).join(''):`<p class="pf-n">${L('এখনো কোনো স্ন্যাপশট নেই। বড় কোনো পরিবর্তনের আগে একটি নিন।','No snapshots yet. Take one before any big change.')}</p>`}
      <p class="pf-n">${L('⚠️ ব্রাউজারের ডেটা মুছলে স্ন্যাপশটও যায়। আসল সুরক্ষার জন্য ফাইল ব্যাকআপ বাইরে রাখুন।','⚠️ Clearing browser data also removes snapshots. Keep file backups elsewhere for real safety.')}</p></section></div>
    ${asCards([[L('পণ্য','Products'),DB.products.length,''],[L('বিক্রির রেকর্ড','Sales'),DB.sales.length,''],[L('অর্ডার','Orders'),DB.orders.length,''],[L('ব্রাউজারে ডেটা','Browser data'),kb(u.tot),pct>70?'r':'']])}
    <h4 class="st-h">${L('ব্যাকআপের ইতিহাস','Backup history')}</h4>${hist.length?`<div class="tbl-wrap"><table class="tbl"><tbody>${hist.slice(0,10).map(h=>`<tr><td>${loc(h.t)}</td><td>${h.e?'🔐 ':''}${h.p} ${L('পণ্য','products')} · ${h.s} ${L('বিক্রি','sales')} · ${h.o||0} ${L('অর্ডার','orders')}</td></tr>`).join('')}</tbody></table></div>`:`<p class="pf-n">${L('এই পেজ থেকে নেওয়া ব্যাকআপ এখানে দেখা যাবে।','Backups taken from this page will be listed here.')}</p>`}`;
  }
  const pg=_asPages.find(x=>x.id==='backupcenter');if(pg)pg.render=render;
  window._bkx={snap,list,tx,capture,openFile,cfg,loc,kb};
})();
