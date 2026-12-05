/* ══ সেটিংস প্লাস (v64) ══ */
const _SG_LBL={name:'শপের নাম',addr:'ঠিকানা',phone:'ফোন',tax:'ট্যাক্স হার',currency:'মুদ্রা',monthlyTarget:'মাসিক লক্ষ্য',taxMode:'ট্যাক্স মোড',email:'ইমেইল',website:'ওয়েবসাইট',facebook:'Facebook',instagram:'Instagram',whatsapp:'WhatsApp',hours:'ব্যবসার সময়',footerdesc:'ফুটার বিবরণ',quicklink1:'কুইক লিংক ১',quicklink2:'কুইক লিংক ২',banners:'ব্যানার',receiptFooter:'রিসিপ্ট বার্তা',autoLogoutMinutes:'Auto-Logout',lowStockThreshold:'কম স্টক থ্রেশহোল্ড'};
const _SG_FIELD={name:'setName',addr:'setAddr',phone:'setPhone',tax:'setTax',currency:'setCurrency',monthlyTarget:'setMonthlyTarget',taxMode:'setTaxMode',email:'setEmail',website:'setWebsite',facebook:'setFacebook',instagram:'setInstagram',whatsapp:'setWhatsapp',hours:'setHours',footerdesc:'setFooterDesc',receiptFooter:'setReceiptFooter',autoLogoutMinutes:'setAutoLogout',lowStockThreshold:'setLowStockThreshold',banners:'setBanners'};
const _SG_REQ=['name','addr','phone','email','whatsapp','hours','monthlyTarget','receiptFooter','banners','facebook'];
const _sgHistKey='ss_set_hist';
const _sgGet=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const _sgEsc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const _sgShow=v=>Array.isArray(v)?v.length+'টি':(v===''||v==null?'(খালি)':String(v).slice(0,40));
function _sgTab(id){const t=$(id)&&$(id).closest('.settings-tab-content');return t?t.id.replace('stab-',''):'general';}
function sgGo(id){const el=$(id);if(!el)return;const t=_sgTab(id);switchSettingsTab(t,document.querySelector(`.settings-tab-btn[onclick*="'${t}'"]`));setTimeout(()=>{const g=el.closest('.form-group')||el;g.scrollIntoView({block:'center',behavior:'smooth'});g.classList.remove('st-flash');void g.offsetWidth;g.classList.add('st-flash');el.focus({preventScroll:true});},120);}
/* ---- validation ---- */
function _sgFix(id){const e=$(id);return e?e.value.trim():'';}
function _sgValidate(){
  const errs=[];const bad=(id,m)=>errs.push([id,m]);
  document.querySelectorAll('#page-settings .sg-bad').forEach(e=>e.classList.remove('sg-bad'));
  const ph=_sgFix('setPhone');if(ph&&!/^\+?[\d\s-]{8,16}$/.test(ph))bad('setPhone','ফোন নম্বর সঠিক নয়');
  const wa=_sgFix('setWhatsapp');if(wa&&!/^\+?[\d\s-]{8,16}$/.test(wa))bad('setWhatsapp','WhatsApp নম্বর সঠিক নয়');
  const em=_sgFix('setEmail');if(em&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em))bad('setEmail','ইমেইল সঠিক নয়');
  ['setWebsite','setFacebook','setInstagram'].forEach(id=>{const e=$(id);if(!e)return;let v=e.value.trim();if(v&&!/^https?:\/\//i.test(v)){v='https://'+v;e.value=v;}if(v&&!/^https?:\/\/[^\s.]+\.[^\s]+$/i.test(v))bad(id,'লিংক সঠিক নয়');});
  const n=(id,lo,hi,m)=>{const e=$(id);if(!e||e.value==='')return;const v=parseFloat(e.value);if(!Number.isFinite(v)||v<lo||v>hi)bad(id,m);};
  n('setTax',0,30,'ট্যাক্স ০–৩০% এর মধ্যে হতে হবে');n('setMonthlyTarget',0,1e9,'লক্ষ্য ০ বা বেশি হতে হবে');n('setAutoLogout',0,480,'Auto-Logout ০–৪৮০ মিনিট');n('setLowStockThreshold',0,100000,'থ্রেশহোল্ড ০ বা বেশি');
  const bn=$('setBanners');if(bn&&bn.value.split('\n').map(x=>x.trim()).filter(Boolean).some(u=>!/^(https?:\/\/|data:image|[\w./-]+\.(jpg|jpeg|png|webp|gif|svg))/i.test(u)))bad('setBanners','ব্যানারে সঠিক ছবির লিংক দিন');
  errs.forEach(([id])=>$(id)&&$(id).classList.add('sg-bad'));
  return errs;
}
/* ---- history ---- */
function _sgDiff(a,b){const out=[];Object.keys(_SG_LBL).forEach(k=>{const n=v=>v===undefined||v===null?'':v;if(JSON.stringify(n(a[k]))!==JSON.stringify(n(b[k])))out.push({k,from:a[k]===undefined?'':a[k],to:b[k]===undefined?'':b[k]});});return out;}
function sgHistory(){
  const H=_sgGet(_sgHistKey,[]);
  openModal('🕘 সেটিংস পরিবর্তনের ইতিহাস',H.length?H.map((h,i)=>`<div class="sg-h"><div class="sg-ht"><b data-no-i18n>${new Date(h.t).toLocaleString('bn-BD')}</b><small data-no-i18n>${_sgEsc(h.by||'')}</small><button class="btn btn-ghost btn-sm" onclick="sgRestore(${i})">↩️ ফিরিয়ে আনুন</button></div>${h.ch.map(c=>`<div class="sg-hc" data-no-i18n><span>${_sgEsc(_SG_LBL[c.k]||c.k)}</span><s>${_sgEsc(_sgShow(c.from))}</s> → <b>${_sgEsc(_sgShow(c.to))}</b></div>`).join('')}</div>`).join(''):'<div style="text-align:center;color:var(--text2);padding:20px">এখনো কোনো পরিবর্তন রেকর্ড হয়নি</div>',`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>`);
}
function sgRestore(i){
  const H=_sgGet(_sgHistKey,[]),h=H[i];if(!h)return;
  confirm2('এই পরিবর্তনগুলো আগের মানে ফিরিয়ে আনবেন?',()=>{
    h.ch.forEach(c=>{DB.settings[c.k]=c.from;});save(KEYS.settings,DB.settings);
    H.unshift({t:new Date().toISOString(),by:currentStaff?currentStaff.name:(DB.adminUser||'Owner'),ch:h.ch.map(c=>({k:c.k,from:c.to,to:c.from}))});localStorage.setItem(_sgHistKey,JSON.stringify(H.slice(0,15)));
    loadSettings();closeModal();realtimeUpdate();toast('↩️ আগের মানে ফেরানো হয়েছে');_sgRefresh();
  });
}
/* ---- export / import ---- */
function sgExport(){
  const data={_type:'supershop-settings',_v:1,_at:new Date().toISOString(),settings:DB.settings};
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download=`settings-${today()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);toast('📤 সেটিংস এক্সপোর্ট হয়েছে');
}
function sgImport(){
  const i=document.createElement('input');i.type='file';i.accept='.json,application/json';
  i.onchange=()=>{const f=i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{
    let d;try{d=JSON.parse(r.result);}catch(e){toast('ফাইল পড়া যায়নি','danger');return;}
    if(!d||d._type!=='supershop-settings'||!d.settings){toast('এটি সেটিংস ফাইল নয়','danger');return;}
    const ch=_sgDiff(DB.settings,d.settings);if(!ch.length){toast('কোনো পার্থক্য নেই','warn');return;}
    confirm2(`${ch.length}টি সেটিং বদলে যাবে: ${ch.slice(0,5).map(c=>_SG_LBL[c.k]).join(', ')}${ch.length>5?'…':''}। ইমপোর্ট করবেন?`,()=>{
      const old={...DB.settings};Object.keys(_SG_LBL).forEach(k=>{if(d.settings[k]!==undefined)DB.settings[k]=d.settings[k];});save(KEYS.settings,DB.settings);
      _sgPush(old,DB.settings);loadSettings();realtimeUpdate();toast('📥 সেটিংস ইমপোর্ট হয়েছে ✅');_sgRefresh();});
  };r.readAsText(f);};i.click();
}
function _sgPush(a,b){const ch=_sgDiff(a,b);if(!ch.length)return;const H=_sgGet(_sgHistKey,[]);H.unshift({t:new Date().toISOString(),by:currentStaff?currentStaff.name:(DB.adminUser||'Owner'),ch});try{localStorage.setItem(_sgHistKey,JSON.stringify(H.slice(0,15)));}catch(e){}}
/* ---- hours builder ---- */
const _SG_DAYS=['শনি','রবি','সোম','মঙ্গল','বুধ','বৃহ','শুক্র'];
function sgHours(){
  openModal('🕐 ব্যবসার সময় বানান',`<div class="sg-days" id="sgDays">${_SG_DAYS.map((d,i)=>`<label><input type="checkbox" value="${d}" ${i!==6?'checked':''}> ${d}</label>`).join('')}</div>
  <div class="two-col"><div class="form-group"><label>খোলে</label><input type="time" id="sgOpen" value="09:00"></div><div class="form-group"><label>বন্ধ</label><input type="time" id="sgClose" value="22:00"></div></div>`,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button><button class="btn btn-primary" onclick="sgHoursApply()">✔ ব্যবহার করুন</button>`);
}
function _sgT(v){const [h,m]=v.split(':').map(Number),p=h<12?'সকাল':h<16?'দুপুর':h<18?'বিকাল':h<20?'সন্ধ্যা':'রাত',h12=h%12||12;return `${p} ${h12}${m?':'+String(m).padStart(2,'0'):''}টা`;}
function sgHoursApply(){
  const days=[...document.querySelectorAll('#sgDays input:checked')].map(x=>x.value);if(!days.length){toast('অন্তত একটি দিন বেছে নিন','warn');return;}
  const idx=days.map(d=>_SG_DAYS.indexOf(d)),cont=idx.every((v,i)=>i===0||v===idx[i-1]+1),dt=cont&&days.length>2?`${days[0]}–${days[days.length-1]}`:days.join(', ');
  const v=`${dt}: ${_sgT($('sgOpen').value)} — ${_sgT($('sgClose').value)}`;const e=$('setHours');e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));closeModal();_sgRefresh();
}
/* ---- completeness + extras ---- */
function _sgFilled(k){const e=$(_SG_FIELD[k]);if(!e)return true;return e.value.trim()!==''&&!(k==='monthlyTarget'&&!parseFloat(e.value));}
function _sgRefresh(){
  const page=$('page-settings');if(!page||!$('sgBar'))return;
  const miss=_SG_REQ.filter(k=>!_sgFilled(k)),pct=Math.round((_SG_REQ.length-miss.length)/_SG_REQ.length*100);
  $('sgDone').innerHTML=`<div class="sg-ring" style="--p:${pct}"><b>${pct}%</b></div><div><b>সেটিংস সম্পূর্ণতা</b>${miss.length?`<div class="sg-miss">${miss.map(k=>`<button type="button" onclick="sgGo('${_SG_FIELD[k]}')">${_sgEsc(_SG_LBL[k])}</button>`).join('')}</div>`:'<small style="color:var(--success)">✅ সব জরুরি তথ্য দেওয়া আছে</small>'}</div>`;
  // tab badges
  document.querySelectorAll('.settings-tab-btn').forEach(b=>{b.querySelector('.sg-dot')?.remove();const m=(b.getAttribute('onclick')||'').match(/'(\w+)'/);if(!m)return;if(miss.some(k=>_sgTab(_SG_FIELD[k])===m[1]))b.insertAdjacentHTML('beforeend','<i class="sg-dot" title="অসম্পূর্ণ"></i>');});
  // preview
  const v=id=>($(id)||{value:''}).value,cur=v('setCurrency')||'৳',tax=parseFloat(v('setTax'))||0,incl=v('setTaxMode')==='inclusive',base=100,tx=incl?base-base/(1+tax/100):base*tax/100,tot=incl?base:base+tx;
  const pv=$('sgPrev');if(pv)pv.innerHTML=`<div class="sg-rc"><b data-no-i18n>${_sgEsc(v('setName')||'SuperShop')}</b><small data-no-i18n>${_sgEsc(v('setAddr'))}</small><small data-no-i18n>${_sgEsc(v('setPhone'))}</small><hr><div class="sg-r"><span>পণ্য</span><span data-no-i18n>${cur}100.00</span></div><div class="sg-r"><span>ট্যাক্স ${tax}% ${incl?'(ভিতরে)':''}</span><span data-no-i18n>${cur}${tx.toFixed(2)}</span></div><div class="sg-r tot"><span>মোট</span><span data-no-i18n>${cur}${tot.toFixed(2)}</span></div><hr><small data-no-i18n>${_sgEsc(v('setReceiptFooter')||'ধন্যবাদ!')}</small></div>`;
  const bt=$('sgBan');if(bt){const L=v('setBanners').split('\n').map(x=>x.trim()).filter(Boolean).slice(0,6);bt.innerHTML=L.map(u=>`<img src="${_sgEsc(u)}" alt="" loading="lazy" onerror="this.classList.add('x')">`).join('');}
}
function _sgInit(){
  const page=$('page-settings');if(!page||$('sgBar'))return;
  const bar=$('settingsTabs').nextElementSibling;
  bar.insertAdjacentHTML('afterend',`<div id="sgBar" class="sg-bar"><div id="sgDone" class="sg-done"></div><div class="sg-tools"><button class="btn btn-ghost btn-sm" onclick="sgHistory()">🕘 ইতিহাস</button><button class="btn btn-ghost btn-sm" onclick="sgExport()">📤 সেটিংস এক্সপোর্ট</button><button class="btn btn-ghost btn-sm" onclick="sgImport()">📥 ইমপোর্ট</button><small>Ctrl+S = সেভ</small></div></div>`);
  const hrs=$('setHours');if(hrs&&!$('sgHrsBtn'))hrs.insertAdjacentHTML('afterend','<button type="button" id="sgHrsBtn" class="sg-link" onclick="sgHours()">🕐 সময় বানান</button>');
  const ban=$('setBanners');if(ban)ban.insertAdjacentHTML('afterend','<div id="sgBan" class="sg-ban"></div>');
  ['setWebsite','setFacebook','setInstagram'].forEach(id=>{const e=$(id);if(e&&!e.nextElementSibling)e.insertAdjacentHTML('afterend',`<button type="button" class="sg-link" onclick="sgOpen('${id}')">↗ খুলে দেখুন</button>`);});
  const gen=$('stab-general');if(gen)gen.insertAdjacentHTML('beforeend','<div class="section-title" style="margin-top:20px">🧾 রিসিপ্ট প্রিভিউ (লাইভ)</div><div id="sgPrev"></div>');
  page.addEventListener('input',()=>{clearTimeout(_sgInit.t);_sgInit.t=setTimeout(_sgRefresh,200);});page.addEventListener('change',_sgRefresh);
  document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'&&page.classList.contains('active')){e.preventDefault();saveSettings();}});
  window.addEventListener('beforeunload',e=>{if(typeof _stDirty!=='undefined'&&_stDirty){e.preventDefault();e.returnValue='';}});
  _sgRefresh();
}
function sgOpen(id){let v=($(id)||{value:''}).value.trim();if(!v){toast('আগে লিংক লিখুন','warn');return;}if(!/^https?:\/\//i.test(v))v='https://'+v;window.open(v,'_blank','noopener');}
(function(){
  const l=window.loadSettings;window.loadSettings=function(){const r=l.apply(this,arguments);try{_sgInit();_sgRefresh();}catch(e){console.error(e)}return r;};
  const s=window.saveSettings;window.saveSettings=function(){
    const errs=_sgValidate();
    if(errs.length){toast('⚠️ '+errs[0][1]+(errs.length>1?` (+${errs.length-1}টি)`:''),'warn');sgGo(errs[0][0]);return;}
    const old=JSON.parse(JSON.stringify(DB.settings||{}));const r=s.apply(this,arguments);
    try{_sgPush(old,DB.settings);_sgRefresh();}catch(e){console.error(e)}return r;};
})();
