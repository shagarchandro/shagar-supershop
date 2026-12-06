/* ══ ক্রেতা লগইন / নিবন্ধন প্লাস (v69) ══ */
const _auLS=(k,d,s)=>{try{const v=JSON.parse((s||localStorage).getItem(k));return v==null?d:v}catch(e){return d}};
const _auSet=(k,v,s)=>{try{(s||localStorage).setItem(k,JSON.stringify(v))}catch(e){}};
const _auE=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const _auN=p=>{let d=String(p||'').replace(/\D/g,'');if(d.startsWith('880'))d=d.slice(2);else if(d.startsWith('0088'))d=d.slice(4);return d.length>=10?d.slice(-10):d;};
const _auPhone=p=>{const d=_auN(p);return /^1[3-9]\d{8}$/.test(d)?'0'+d:'';};
const _auMail=e=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const _AU_MAX=5,_AU_LOCK=60000,_AU_SESS=30*86400000;
/* ---- hashing (client-side only) ---- */
async function _auHash(pass,salt){
  const s=salt+'|'+pass;
  if(window.crypto&&crypto.subtle){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return 's:'+[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');}
  let h1=0xdeadbeef,h2=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677);}
  h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return 'f:'+(4294967296*(2097151&h2)+(h1>>>0)).toString(16);
}
const _auSalt=()=>Array.from(crypto.getRandomValues?crypto.getRandomValues(new Uint8Array(8)):Array.from({length:8},()=>Math.random()*256|0),x=>x.toString(16).padStart(2,'0')).join('');
async function _auSetPass(u,pass){u.salt=_auSalt();u.pwHash=await _auHash(pass,u.salt);delete u.password;u.pwChanged=new Date().toISOString();}
async function _auCheck(u,pass){
  if(u.password!==undefined&&u.password!==null&&u.password!==''){if(u.password===pass){await _auSetPass(u,pass);return true;}return false;}
  if(!u.pwHash)return false;return (await _auHash(pass,u.salt||''))===u.pwHash;
}
function _auStrength(p){let s=0;if(p.length>=6)s++;if(p.length>=10)s++;if(/[a-z]/.test(p)&&/[A-Z]/.test(p))s++;if(/\d/.test(p))s++;if(/[^A-Za-z0-9]/.test(p))s++;if(/^(123456|password|111111|000000|qwerty|abcdef)/i.test(p))s=Math.min(s,1);return Math.min(4,Math.max(p?1:0,s-(p.length<6?1:0)));}
const _AU_SL=['','দুর্বল','মোটামুটি','ভালো','শক্তিশালী'];
function auMeter(id,mid){const p=($(id)||{value:''}).value,s=p?_auStrength(p):0,m=$(mid);if(!m)return;m.className='au-meter l'+s;m.innerHTML=`<i></i><i></i><i></i><i></i><small>${s?_AU_SL[s]:''}</small>`;}
/* ---- session ---- */
function _auSaveSession(u,remember){try{localStorage.removeItem('ss_cust_sess');sessionStorage.removeItem('ss_cust_sess');}catch(e){}
  _auSet('ss_cust_sess',{id:u.id,exp:Date.now()+_AU_SESS},remember?localStorage:sessionStorage);}
function _auRestore(){
  const s=_auLS('ss_cust_sess',null)||_auLS('ss_cust_sess',null,sessionStorage);if(!s||s.exp<Date.now()){try{localStorage.removeItem('ss_cust_sess');}catch(e){}return;}
  const u=DB.custUsers.find(x=>x.id===s.id);if(u&&!currentCust){currentCust=u;try{updateCustUI();}catch(e){}}
}
window.addEventListener('load',()=>setTimeout(_auRestore,50));
(function(){const o=window.doCustLogout;window.doCustLogout=function(){try{localStorage.removeItem('ss_cust_sess');sessionStorage.removeItem('ss_cust_sess');}catch(e){}return o.apply(this,arguments);};})();
/* ---- throttling ---- */
function _auFail(id){return (_auLS('ss_login_fail',{}))[id]||{n:0,until:0};}
function _auFailSet(id,v){const m=_auLS('ss_login_fail',{});if(v)m[id]=v;else delete m[id];_auSet('ss_login_fail',m);}
/* ---- decorate modal ---- */
function _auDecorate(){
  if($('auDeco'))return;
  const lf=$('authLoginForm'),rf=$('authRegForm');if(!lf||!rf)return;
  $('cLoginId').placeholder='ফোন নম্বর বা ইমেইল';$('cLoginId').autocomplete='username';$('cLoginPass').autocomplete='current-password';
  const err=$('cLoginErr');
  err.insertAdjacentHTML('beforebegin','<div id="auDeco" class="au-caps" style="display:none">⚠️ Caps Lock চালু আছে</div><label class="au-chk"><input type="checkbox" id="cLoginRem" checked> এই ডিভাইসে লগইন মনে রাখুন (৩০ দিন)</label>');
  err.insertAdjacentHTML('afterend','<div style="text-align:center;margin-top:10px;font-size:12px"><a href="#" onclick="showForgotPassword(true);return false" style="color:var(--text2)">রিসেট কোড আছে?</a></div>');
  ['cLoginId','cLoginPass'].forEach(i=>$(i).addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();doCustLogin();}if(i==='cLoginPass'&&e.getModifierState)$('auDeco').style.display=e.getModifierState('CapsLock')?'':'none';}));
  // register
  $('cRegPhone').insertAdjacentHTML('afterend','<small class="au-hint" id="auPhoneH"></small>');$('cRegEmail').insertAdjacentHTML('afterend','<small class="au-hint" id="auMailH"></small>');
  const pw=$('cRegPass').closest('.form-group');
  pw.insertAdjacentHTML('beforeend','<div class="au-meter" id="auMeter"></div>');
  pw.insertAdjacentHTML('afterend','<div class="form-group"><label>পাসওয়ার্ড আবার দিন *</label><div class="pass-wrap"><input id="cRegPass2" type="password" placeholder="একই পাসওয়ার্ড" autocomplete="new-password"><button class="pass-eye" type="button" onclick="togglePass(\'cRegPass2\',this)" aria-label="দেখান">👁</button></div><small class="au-hint" id="auPass2H"></small></div>');
  $('cRegErr').insertAdjacentHTML('beforebegin','<label class="au-chk"><input type="checkbox" id="cRegMkt" checked> অফার ও ডেলিভারি আপডেট জানতে চাই</label>');
  $('cRegPass').addEventListener('input',()=>{auMeter('cRegPass','auMeter');auCheckReg();});$('cRegPass2').addEventListener('input',auCheckReg);$('cRegPhone').addEventListener('input',auCheckReg);$('cRegEmail').addEventListener('input',auCheckReg);
  $('cRegPass').autocomplete='new-password';
}
function auCheckReg(){
  const _e=$('cRegErr');if(_e)_e.style.display='none';
  const ph=$('cRegPhone').value.trim(),em=$('cRegEmail').value.trim(),p1=$('cRegPass').value,p2=$('cRegPass2').value,h=(id,t,ok)=>{const e=$(id);if(e){e.textContent=t;e.className='au-hint '+(t?(ok?'ok':'bad'):'');}};
  if(!ph)h('auPhoneH','');else if(!_auPhone(ph))h('auPhoneH','সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)');else if(DB.custUsers.some(u=>_auN(u.phone)===_auN(ph)))h('auPhoneH','এই নম্বরে আগেই অ্যাকাউন্ট আছে — লগইন করুন');else h('auPhoneH','✓ ঠিক আছে',true);
  if(!em)h('auMailH','');else if(!_auMail(em))h('auMailH','ইমেইল সঠিক নয়');else if(DB.custUsers.some(u=>(u.email||'').toLowerCase()===em.toLowerCase()))h('auMailH','এই ইমেইলে আগেই অ্যাকাউন্ট আছে');else h('auMailH','✓ ঠিক আছে',true);
  if(!p2)h('auPass2H','');else h('auPass2H',p1===p2?'✓ মিলেছে':'পাসওয়ার্ড মিলছে না',p1===p2);
}
(function(){const o=window.showCustAuth;window.showCustAuth=function(){try{_auDecorate();}catch(e){console.error(e)}const r=o.apply(this,arguments);try{if(arguments[0]==='reg')auCheckReg();}catch(e){}return r;};})();
/* ---- login ---- */
async function doCustLogin(){
  const idRaw=$('cLoginId').value.trim(),pass=$('cLoginPass').value,err=$('cLoginErr'),show=m=>{err.innerHTML=m;err.style.display='block';};
  if(!idRaw||!pass){show('ফোন/ইমেইল ও পাসওয়ার্ড দিন');return;}
  const key=_auN(idRaw)&&!idRaw.includes('@')?_auN(idRaw):idRaw.toLowerCase(),f=_auFail(key);
  if(f.until>Date.now()){show(`🔒 অনেকবার ভুল হয়েছে। ${Math.ceil((f.until-Date.now())/1000)} সেকেন্ড পরে চেষ্টা করুন।`);return;}
  const u=DB.custUsers.find(x=>(!idRaw.includes('@')&&_auN(x.phone)===_auN(idRaw)&&_auN(idRaw))||((x.email||'').toLowerCase()===idRaw.toLowerCase()&&idRaw.includes('@')));
  const ok=u&&await _auCheck(u,pass);
  if(!ok){const n=(f.until&&f.until<=Date.now()?0:f.n)+1;if(n>=_AU_MAX){_auFailSet(key,{n:0,until:Date.now()+_AU_LOCK});show(`🔒 ${_AU_MAX}বার ভুল হয়েছে। ১ মিনিট পরে চেষ্টা করুন।`);}else{_auFailSet(key,{n,until:0});show(`❌ ফোন/ইমেইল বা পাসওয়ার্ড ভুল — আর ${_AU_MAX-n}বার চেষ্টা করা যাবে`);}return;}
  _auFailSet(key,null);err.style.display='none';
  u.lastLogin=new Date().toISOString();u.loginCount=(u.loginCount||0)+1;save(KEYS.custUsers,DB.custUsers);
  currentCust=u;_auSaveSession(u,($('cLoginRem')||{checked:true}).checked);$('cLoginPass').value='';
  closeCustAuth();updateCustUI();toast(`স্বাগতম, ${u.name}! 👋`);
}
/* ---- register ---- */
async function doCustRegister(){
  const name=$('cRegName').value.trim(),phoneRaw=$('cRegPhone').value.trim(),email=$('cRegEmail').value.trim(),pass=$('cRegPass').value,pass2=($('cRegPass2')||{value:pass}).value,addr=$('cRegAddr').value.trim(),err=$('cRegErr');
  const bad=m=>{err.textContent=m;err.style.display='block';};
  if(!name||!phoneRaw||!pass){bad('নাম, ফোন ও পাসওয়ার্ড আবশ্যক');return;}
  if(name.length<2){bad('নাম আরও লম্বা দিন');return;}
  const phone=_auPhone(phoneRaw);if(!phone){bad('সঠিক মোবাইল নম্বর দিন (যেমন 01712345678)');return;}
  if(email&&!_auMail(email)){bad('ইমেইল সঠিক নয়');return;}
  if(pass.length<6){bad('পাসওয়ার্ড কমপক্ষে ৬ অক্ষর হতে হবে');return;}
  if(_auStrength(pass)<2&&/^(123456|password|111111|000000|qwerty|abcdef)/i.test(pass)){bad('এই পাসওয়ার্ড খুব সহজ — অন্য কিছু দিন');return;}
  if(pass!==pass2){bad('দুই পাসওয়ার্ড মিলছে না');return;}
  if(DB.custUsers.some(x=>_auN(x.phone)===_auN(phone))){bad('এই ফোন নম্বরে আগেই একাউন্ট আছে');return;}
  if(email&&DB.custUsers.some(x=>(x.email||'').toLowerCase()===email.toLowerCase())){bad('এই ইমেইলে আগেই একাউন্ট আছে');return;}
  err.style.display='none';
  const u={id:`cu${uid()}`,name,phone,email,addr,joinDate:new Date().toISOString(),marketing:!!($('cRegMkt')||{checked:true}).checked,lastLogin:new Date().toISOString(),loginCount:1};
  await _auSetPass(u,pass);DB.custUsers.push(u);save(KEYS.custUsers,DB.custUsers);
  currentCust=u;_auSaveSession(u,true);closeCustAuth();updateCustUI();
  const old=[...DB.orders,...DB.sales].filter(o=>_auN(o.custPhone)===_auN(phone)).length;
  toast(`নিবন্ধন সফল! স্বাগতম ${name} 🎉${old?` — আগের ${old}টি অর্ডার আপনার অ্যাকাউন্টে দেখা যাবে`:''}`);
  try{addNotif('👤 নতুন নিবন্ধন',`${name} — ${phone}`,'info');logActivity('👤','নতুন ক্রেতা নিবন্ধন',name);}catch(e){}
  ['cRegName','cRegPhone','cRegEmail','cRegPass','cRegPass2','cRegAddr'].forEach(i=>{if($(i))$(i).value='';});auMeter('cRegPass','auMeter');
}
/* ---- forgot password via shop-issued code ---- */
const _auReq=()=>_auLS('ss_pw_req',[]);
function showForgotPassword(haveCode){
  const s=DB.settings||{};
  openModal('🔑 পাসওয়ার্ড রিসেট',`<div class="lg-chips" role="tablist"><button type="button" class="${haveCode?'':'on'}" onclick="showForgotPassword(false)">১. অনুরোধ পাঠান</button><button type="button" class="${haveCode?'on':''}" onclick="showForgotPassword(true)">২. কোড দিয়ে নতুন পাসওয়ার্ড</button></div>
  ${haveCode?`<div class="form-group" style="margin-top:12px"><label>মোবাইল নম্বর</label><input id="fp_phone" type="tel" placeholder="01XXXXXXXXX"></div><div class="form-group"><label>দোকানের দেওয়া ৬ সংখ্যার কোড</label><input id="fp_code" inputmode="numeric" maxlength="6" placeholder="······"></div>
   <div class="form-group"><label>নতুন পাসওয়ার্ড</label><input id="fp_p1" type="password" autocomplete="new-password" oninput="auMeter('fp_p1','fp_m')"><div class="au-meter" id="fp_m"></div></div><div class="form-group"><label>আবার দিন</label><input id="fp_p2" type="password" autocomplete="new-password"></div><div id="fp_err" class="au-hint bad"></div>`
   :`<p style="font-size:13px;color:var(--text2);line-height:1.7;margin:12px 0">আপনার মোবাইল নম্বর দিন। দোকান পরিচয় যাচাই করে একটি ৬ সংখ্যার কোড পাঠাবে (WhatsApp/ফোনে)। সেই কোড দিয়ে নতুন পাসওয়ার্ড সেট করতে পারবেন।</p><div class="form-group"><label>অ্যাকাউন্টের মোবাইল নম্বর</label><input id="fp_phone" type="tel" placeholder="01XXXXXXXXX"></div><div id="fp_err" class="au-hint bad"></div><div id="fp_out"></div>`}`,
  haveCode?`<button class="btn btn-ghost" onclick="closeModal();showCustAuth('login')">← লগইনে ফিরুন</button><button class="btn btn-primary" onclick="auReset()">পাসওয়ার্ড বদলান</button>`:`<button class="btn btn-ghost" onclick="closeModal();showCustAuth('login')">← লগইনে ফিরুন</button><button class="btn btn-primary" onclick="auRequest()">অনুরোধ পাঠান</button>`);
}
function auRequest(){
  const ph=_auPhone($('fp_phone').value),e=$('fp_err');if(!ph){e.textContent='সঠিক মোবাইল নম্বর দিন';return;}e.textContent='';
  const u=DB.custUsers.find(x=>_auN(x.phone)===_auN(ph)),L=_auReq().filter(r=>!(r.phone===_auN(ph)&&r.status==='open'));
  if(u){L.unshift({id:'r'+Date.now().toString(36),phone:_auN(ph),uid:u.id,name:u.name,time:new Date().toISOString(),status:'open'});_auSet('ss_pw_req',L.slice(0,30));try{addNotif('🔑 পাসওয়ার্ড রিসেট অনুরোধ',`${u.name} — ${u.phone}`,'warn');logActivity('🔑','পাসওয়ার্ড রিসেট অনুরোধ',u.name);}catch(e2){}}
  const wa=String((DB.settings||{}).whatsapp||(DB.settings||{}).phone||'').replace(/\D/g,'');
  $('fp_out').innerHTML=`<div class="ot-chip ok">✅ যদি এই নম্বরে অ্যাকাউন্ট থাকে, দোকান শীঘ্রই কোড পাঠাবে।</div>${wa?`<a class="btn btn-whatsapp btn-full" style="text-decoration:none;margin-top:8px" target="_blank" rel="noopener" href="https://wa.me/${wa.length===11&&wa[0]==='0'?'88'+wa:wa}?text=${encodeURIComponent('আসসালামু আলাইকুম, আমার অ্যাকাউন্টের ('+ph+') পাসওয়ার্ড রিসেট কোড চাই।')}">📱 WhatsApp-এ দ্রুত জানান</a>`:''}<button class="btn btn-ghost btn-full" style="margin-top:8px" onclick="showForgotPassword(true)">কোড পেয়েছি →</button>`;
}
async function auReset(){
  const ph=_auPhone($('fp_phone').value),code=$('fp_code').value.trim(),p1=$('fp_p1').value,p2=$('fp_p2').value,e=$('fp_err');
  if(!ph||!/^\d{6}$/.test(code)){e.textContent='মোবাইল নম্বর ও ৬ সংখ্যার কোড দিন';return;}
  if(p1.length<6){e.textContent='পাসওয়ার্ড কমপক্ষে ৬ অক্ষর';return;}if(p1!==p2){e.textContent='দুই পাসওয়ার্ড মিলছে না';return;}
  const L=_auReq(),r=L.find(x=>x.phone===_auN(ph)&&x.status==='issued');
  const f=_auFail('rst'+_auN(ph));if(f.until>Date.now()){e.textContent='অনেকবার ভুল কোড — কিছুক্ষণ পরে চেষ্টা করুন';return;}
  if(!r||r.exp<Date.now()||(await _auHash(code,r.id))!==r.codeHash){const n=f.n+1;_auFailSet('rst'+_auN(ph),n>=5?{n:0,until:Date.now()+300000}:{n,until:0});e.textContent=r&&r.exp<Date.now()?'কোডের মেয়াদ শেষ — নতুন অনুরোধ করুন':'কোড মিলছে না';return;}
  const u=DB.custUsers.find(x=>x.id===r.uid);if(!u){e.textContent='অ্যাকাউন্ট পাওয়া যায়নি';return;}
  await _auSetPass(u,p1);save(KEYS.custUsers,DB.custUsers);r.status='done';delete r.codeHash;_auSet('ss_pw_req',L);_auFailSet('rst'+_auN(ph),null);
  closeModal();showCustAuth('login');$('cLoginId').value=u.phone;toast('✅ পাসওয়ার্ড বদলেছে — এবার লগইন করুন');
}
/* ---- admin: reset requests ---- */
function auAdmin(){
  const L=_auReq().filter(r=>r.status==='open'||r.status==='issued');
  openModal(`🔑 পাসওয়ার্ড রিসেট অনুরোধ (${L.length})`,L.length?L.map(r=>`<div class="ot-ad"><div><b data-no-i18n>${_auE(r.name)}</b> <small data-no-i18n>${_auE(r.phone)} · ${new Date(r.time).toLocaleString('bn-BD',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}</small><div>${r.status==='issued'?`✅ কোড তৈরি হয়েছে (মেয়াদ ${new Date(r.exp).toLocaleTimeString('bn-BD',{hour:'numeric',minute:'2-digit'})} পর্যন্ত)`:'⏳ কোডের অপেক্ষায়'}</div></div>
   <div class="dv-a"><button class="btn btn-primary btn-sm" onclick="auIssue('${r.id}')">🔢 ${r.status==='issued'?'নতুন কোড':'কোড তৈরি'}</button><button class="btn btn-ghost btn-sm" onclick="auDismiss('${r.id}')" aria-label="বাদ">✖</button></div></div>`).join(''):'<div style="text-align:center;color:var(--text2);padding:20px">কোনো অপেক্ষমাণ অনুরোধ নেই</div>',`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>`);
}
async function auIssue(id){
  const L=_auReq(),r=L.find(x=>x.id===id);if(!r)return;const code=String(100000+Math.floor(Math.random()*900000));
  r.codeHash=await _auHash(code,r.id);r.exp=Date.now()+86400000;r.status='issued';_auSet('ss_pw_req',L);logActivity('🔑','রিসেট কোড তৈরি',r.name);
  const p='88'+_auN(r.phone),msg=`আসসালামু আলাইকুম ${r.name}, আপনার পাসওয়ার্ড রিসেট কোড: ${code} (২৪ ঘণ্টা বৈধ)। কাউকে এই কোড দেবেন না।`;
  openModal('🔢 রিসেট কোড',`<div style="text-align:center"><div class="au-code" data-no-i18n>${code}</div><p style="font-size:12px;color:var(--text2)">${_auE(r.name)} — ${_auE(r.phone)}<br>পরিচয় যাচাই করে কোডটি গ্রাহককে জানান। ২৪ ঘণ্টা বৈধ; এই কোড পরে আর দেখা যাবে না।</p><a class="btn btn-whatsapp btn-full" style="text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/${p}?text=${encodeURIComponent(msg)}">📱 WhatsApp-এ পাঠান</a></div>`,`<button class="btn btn-primary" onclick="auAdmin()">হয়েছে</button>`);
}
function auDismiss(id){const L=_auReq().filter(r=>r.id!==id);_auSet('ss_pw_req',L);auAdmin();}
(function(){const o=window.renderCustomers;if(!o)return;window.renderCustomers=function(){const r=o.apply(this,arguments);try{const t=document.querySelector('#page-customers .toolbar');if(t&&!$('auReqBtn'))t.insertAdjacentHTML('beforeend','<button class="btn btn-warn btn-sm" id="auReqBtn" onclick="auAdmin()">🔑 রিসেট অনুরোধ <span id="auReqN"></span></button>');const n=_auReq().filter(x=>x.status==='open').length,b=$('auReqN');if(b)b.innerHTML=n?`<span class="badge badge-warn">${n}</span>`:'';}catch(e){console.error(e)}return r;};})();
/* ---- profile ---- */
(function(){const sp=window.showMyProfile;window.showMyProfile=function(){const r=sp.apply(this,arguments);try{
  if(!currentCust)return r;const b=$('modalBody'),old=$('pp_pass');if(old)old.closest('.form-group').style.display='none';
  const u=currentCust,d=x=>x?new Date(x).toLocaleDateString('bn-BD',{day:'numeric',month:'long',year:'numeric'}):'—';
  b.insertAdjacentHTML('beforeend',`<label class="au-chk"><input type="checkbox" id="pp_mkt" ${u.marketing!==false?'checked':''}> অফার ও ডেলিভারি আপডেট জানতে চাই</label>
  <details class="au-sec"><summary>🔐 পাসওয়ার্ড বদলান</summary><div class="form-group"><label>বর্তমান পাসওয়ার্ড</label><input id="pp_cur" type="password" autocomplete="current-password"></div><div class="form-group"><label>নতুন পাসওয়ার্ড</label><input id="pp_n1" type="password" autocomplete="new-password" oninput="auMeter('pp_n1','pp_m')"><div class="au-meter" id="pp_m"></div></div><div class="form-group"><label>আবার দিন</label><input id="pp_n2" type="password" autocomplete="new-password"></div><div id="pp_perr" class="au-hint bad"></div><button class="btn btn-primary btn-sm" onclick="auChangePw()">পাসওয়ার্ড বদলান</button></details>
  <div class="au-info"><span>সদস্য: ${d(u.joinDate)}</span><span>সর্বশেষ লগইন: ${d(u.lastLogin)}</span></div>
  <details class="au-sec au-danger"><summary>🗑️ অ্যাকাউন্ট মুছুন</summary><p style="font-size:12px;color:var(--text2)">অ্যাকাউন্ট মুছলে লগইন তথ্য চলে যাবে; আগের অর্ডারের রেকর্ড দোকানে থাকবে।</p><div class="form-group"><label>নিশ্চিত করতে পাসওয়ার্ড দিন</label><input id="pp_del" type="password"></div><div id="pp_derr" class="au-hint bad"></div><button class="btn btn-danger btn-sm" onclick="auDelete()">অ্যাকাউন্ট মুছুন</button></details>`);}catch(e){console.error(e)}return r;};})();
function saveProfile(){
  const name=$('pp_name').value.trim(),phoneRaw=$('pp_phone').value.trim(),email=$('pp_email').value.trim();
  if(!name){toast('নাম দিন','warn');return;}
  const phone=_auN(phoneRaw)===_auN(currentCust.phone)?currentCust.phone:_auPhone(phoneRaw);if(!phone){toast('সঠিক মোবাইল নম্বর দিন','warn');return;}
  if(DB.custUsers.some(x=>x.id!==currentCust.id&&_auN(x.phone)===_auN(phone))){toast('এই নম্বরে অন্য অ্যাকাউন্ট আছে','warn');return;}
  if(email&&!_auMail(email)){toast('ইমেইল সঠিক নয়','warn');return;}
  if(email&&DB.custUsers.some(x=>x.id!==currentCust.id&&(x.email||'').toLowerCase()===email.toLowerCase())){toast('এই ইমেইলে অন্য অ্যাকাউন্ট আছে','warn');return;}
  currentCust.name=name;currentCust.phone=phone;currentCust.email=email;currentCust.addr=$('pp_addr').value.trim();if($('pp_mkt'))currentCust.marketing=$('pp_mkt').checked;
  const idx=DB.custUsers.findIndex(u=>u.id===currentCust.id);if(idx>=0)DB.custUsers[idx]=currentCust;save(KEYS.custUsers,DB.custUsers);updateCustUI();closeModal();toast('প্রোফাইল আপডেট হয়েছে ✅');
}
async function auChangePw(){
  const e=$('pp_perr'),cur=$('pp_cur').value,n1=$('pp_n1').value,n2=$('pp_n2').value;
  if(!(await _auCheck(currentCust,cur))){e.textContent='বর্তমান পাসওয়ার্ড ভুল';return;}if(n1.length<6){e.textContent='নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষর';return;}if(n1!==n2){e.textContent='দুই পাসওয়ার্ড মিলছে না';return;}if(n1===cur){e.textContent='নতুন পাসওয়ার্ড আলাদা হতে হবে';return;}
  await _auSetPass(currentCust,n1);save(KEYS.custUsers,DB.custUsers);closeModal();toast('🔐 পাসওয়ার্ড বদলেছে');
}
async function auDelete(){
  const e=$('pp_derr');if(!(await _auCheck(currentCust,$('pp_del').value))){e.textContent='পাসওয়ার্ড ভুল';return;}
  DB.custUsers=DB.custUsers.filter(u=>u.id!==currentCust.id);save(KEYS.custUsers,DB.custUsers);logActivity('🗑️','ক্রেতা অ্যাকাউন্ট মুছেছেন',currentCust.name);closeModal();doCustLogout();toast('অ্যাকাউন্ট মুছে ফেলা হয়েছে','warn');
}
