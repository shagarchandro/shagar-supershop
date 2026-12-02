// ══════════════════════════════════════
//  HELPERS
// ══════════════════════════════════════
const $ = id => document.getElementById(id);
const cur = ()=>DB.settings.currency||'৳';
const taxRate = ()=>{const t=parseFloat(DB.settings.tax);return Number.isFinite(t)?t:5;};
const fmt = n=>`${cur()}${(+n||0).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
const uid = ()=>`${Date.now()}-${Math.random().toString(36).slice(2,7)}`;
// ── Unified low-stock threshold logic ──
// প্রতিটা পণ্যের নিজস্ব reorderLevel থাকলে সেটাই ব্যবহার হবে, নাহলে সেটিংসের গ্লোবাল থ্রেশহোল্ড (ডিফল্ট ৫)
function _lowStockThreshold(p){ return (p.reorderLevel>0)?p.reorderLevel:(DB.settings.lowStockThreshold||5); }
function isLowStock(p){ return p.stock>0 && p.stock<=_lowStockThreshold(p); } // কম আছে কিন্তু শেষ হয়নি
function isLowOrOutStock(p){ return p.stock<=_lowStockThreshold(p); } // কম অথবা একদম শেষ
// ── স্থানীয় (ডিভাইসের টাইমজোন) তারিখ — toISOString() UTC দেয়, তাই বাংলাদেশে ভোর ৬টার আগে আগের দিন দেখাত ──
function localDate(v=new Date()){
  const d=new Date(v);
  if(isNaN(d)) return '';
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function localMonth(v){ return localDate(v).slice(0,7); }
function localDateTime(v=new Date()){
  const d=new Date(v);
  return localDate(d)+'T'+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
}
const today = ()=>localDate();
// wa.me-এর জন্য নম্বর: 01XXXXXXXXX → 8801XXXXXXXXX
function waNumber(phone){
  const d=String(phone||'').replace(/\D/g,'').replace(/^00/,'');
  if(d.startsWith('880')) return d;
  if(d.startsWith('0')) return '88'+d;
  if(/^1\d{9}$/.test(d)) return '880'+d;
  return d;
}

function togglePass(id,btn){
  const inp=document.getElementById(id);
  if(!inp)return;
  const show=inp.type==='password';
  inp.type=show?'text':'password';
  btn.textContent=show?'🙈':'👁️';
  btn.title=show?'লুকান':'দেখান';
  inp.focus();
}

const _TOAST_ICON={success:'✓',danger:'✕',warn:'!',info:'i'};
function toast(msg,type='success'){
  const area=$('toastArea');if(!area) return;
  if(!_TOAST_ICON[type]) type='info';
  let text=String(msg??'');
  const plain=text.replace(/^[\p{Extended_Pictographic}️‍\s]+/u,'');
  if(plain) text=plain;
  [...area.children].forEach(t=>{if(t.dataset.m===text) t.remove();});
  while(area.children.length>=4) area.firstElementChild.remove();
  const warn=type==='danger'||type==='warn';
  const d=document.createElement('div');
  d.className=`toast toast-${type}`;d.dataset.m=text;
  d.setAttribute('role',warn?'alert':'status');
  d.style.setProperty('--td',(warn?5200:3200)+'ms');
  const ic=document.createElement('span');ic.className='t-ic';ic.textContent=_TOAST_ICON[type];
  const m=document.createElement('span');m.className='t-msg';m.textContent=text;
  const x=document.createElement('button');x.type='button';x.className='t-x';x.setAttribute('aria-label','বন্ধ করুন');x.textContent='✕';
  const bar=document.createElement('i');bar.className='t-bar';
  d.append(ic,m,x,bar);
  const kill=()=>{if(!d.isConnected||d.classList.contains('out')) return;d.classList.add('out');setTimeout(()=>d.remove(),200);};
  x.onclick=kill;
  bar.addEventListener('animationend',kill);
  area.appendChild(d);
}

// ── নিশ্চিতকরণ ডায়ালগ ──
// confirm2(বার্তা, কাজ, বোতামের লেখা?, বোতামের ক্লাস?, {danger,icon,onCancel}?)
// বার্তার প্রথম লাইন শিরোনাম, বাকিটা ছোট লেখা। মুছে ফেলার কাজ হলে বোতাম লাল হয়।
let _confirmCb=null;
function _cfParts(msg){
  const lines=String(msg??'').replace(/^[\p{Extended_Pictographic}️‍\s]+/u,'').split('\n');
  return {head:lines.shift().trim(),rest:lines.join('\n').trim()};
}
function confirm2(msg,cb,okText,okClass,opts){
  opts=opts||{};
  const risky=/মুছ|ডিলিট|Undo|স্থায়ীভাবে/.test(String(msg));
  if(!okClass) okClass=risky?'btn-danger':'btn-primary';
  if(!okText) okText=risky?'হ্যাঁ, মুছুন':'হ্যাঁ, নিশ্চিত';
  const danger=opts.danger!==undefined?opts.danger:okClass==='btn-danger';
  const {head,rest}=_cfParts(msg);
  const detail=rest||(danger&&/মুছ|ডিলিট/.test(head)?'এই কাজ ফিরিয়ে আনা যাবে না।':'');
  const icon=opts.icon||(/Undo/.test(head)?'↩️':danger?'🗑️':'❓');
  window._confirmCb=cb;
  openModal('নিশ্চিত করুন',
    `<div class="${danger?'cf-danger':'cf-warn'}"><div class="cf-ic" aria-hidden="true">${icon}</div>
     <div class="cf-title">${_esc(head)}</div>${detail?`<div class="cf-text">${_esc(detail)}</div>`:''}</div>`,
    `<button class="btn ${okClass}" id="cfOk" onclick="runConfirm()">${_esc(okText)}</button>
     <button class="btn btn-ghost" id="cfNo" onclick="closeModal()">না, বাতিল</button>`);
  $('modalBox').classList.add('cf-modal');
  $('modalBox').setAttribute('role','alertdialog');
  window._confirmCancel=opts.onCancel||null;
  setTimeout(()=>{const b=$(danger?'cfNo':'cfOk');if(b) b.focus();},60);
}
function runConfirm(){
  window._confirmCancel=null;
  closeModal();
  const cb=window._confirmCb;window._confirmCb=null;
  if(typeof cb==='function') cb();
}

// ── PIN-প্রোটেক্টেড ডিলিট/ভয়েড নিশ্চিতকরণ ──
// যদি Settings-এ PIN সেট করা থাকে, ডিলিট/ভয়েডের আগে PIN চাইবে
function confirmWithPin(msg,cb){
  if(!DB.voidPin){
    confirm2(msg,cb);
    return;
  }
  const {head,rest}=_cfParts(msg);
  window._pinConfirmCb=cb;
  openModal('PIN দিয়ে নিশ্চিত করুন',
    `<div class="cf-danger"><div class="cf-ic" aria-hidden="true">🔐</div>
     <div class="cf-title">${_esc(head)}</div>
     <div class="cf-text">${_esc(rest||'চালিয়ে যেতে নিরাপত্তা PIN লিখুন।')}</div>
     <input id="pinConfirmInput" class="cf-pin" type="password" inputmode="numeric" maxlength="6" placeholder="••••" autocomplete="off" aria-label="নিরাপত্তা PIN" onkeydown="if(event.key==='Enter')runPinConfirm()">
     <div id="pinConfirmErr" class="cf-err" role="alert">ভুল PIN, আবার চেষ্টা করুন</div></div>`,
    `<button class="btn btn-danger" onclick="runPinConfirm()">নিশ্চিত করুন</button>
     <button class="btn btn-ghost" onclick="closeModal()">না, বাতিল</button>`);
  $('modalBox').classList.add('cf-modal');
  $('modalBox').setAttribute('role','alertdialog');
  setTimeout(()=>{const pi=$('pinConfirmInput');if(pi) pi.focus();},120);
}
function runPinConfirm(){
  const entered=($('pinConfirmInput')||{value:''}).value.trim();
  if(entered!==DB.voidPin){
    const err=$('pinConfirmErr');if(err) err.style.display='block';
    const pi=$('pinConfirmInput');
    if(pi){pi.value='';pi.classList.remove('shake');void pi.offsetWidth;pi.classList.add('shake');pi.focus();}
    return;
  }
  closeModal();
  if(typeof window._pinConfirmCb==='function'){window._pinConfirmCb();window._pinConfirmCb=null;}
  logActivity('🔐','PIN নিশ্চিতকরণ সফল','একটি সংবেদনশীল কাজ সম্পন্ন হয়েছে');
}

function openModal(title,body,footer=''){
  window._confirmCancel=null;
  $('modalBox').classList.remove('pv-modal','rv-modal','cf-modal');
  $('modalBox').setAttribute('role','dialog');
  $('modalTitle').textContent=title;
  $('modalBody').innerHTML=body;
  $('modalFooter').innerHTML=footer;
  $('modalOverlay').classList.add('show');
}
function closeModal(){
  const cancel=window._confirmCancel;window._confirmCancel=null;
  $('modalOverlay').classList.remove('show');
  if(typeof cancel==='function') cancel();
}


// ক্রেতার দোকানে কী দেখা যাবে (লুকানো ক্যাটাগরি ও আর্কাইভ করা পণ্য বাদ)
function catHidden(id){return DB.cats.some(c=>c.id===id&&c.hidden);}
function shopCats(){return DB.cats.filter(c=>!c.hidden);}
function shopVisible(p){return !!p&&p.active!==false&&!catHidden(p.cat);}
function shopProducts(){return DB.products.filter(shopVisible);}
