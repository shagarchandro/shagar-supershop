// ══════════════════════════════════════
//  HELPERS
// ══════════════════════════════════════
const $ = id => document.getElementById(id);
const cur = ()=>DB.settings.currency||'৳';
const taxRate = ()=>parseFloat(DB.settings.tax)||5;
const fmt = n=>`${cur()}${(+n||0).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
const uid = ()=>`${Date.now()}-${Math.random().toString(36).slice(2,7)}`;
// ── Unified low-stock threshold logic ──
// প্রতিটা পণ্যের নিজস্ব reorderLevel থাকলে সেটাই ব্যবহার হবে, নাহলে সেটিংসের গ্লোবাল থ্রেশহোল্ড (ডিফল্ট ৫)
function _lowStockThreshold(p){ return (p.reorderLevel>0)?p.reorderLevel:(DB.settings.lowStockThreshold||5); }
function isLowStock(p){ return p.stock>0 && p.stock<=_lowStockThreshold(p); } // কম আছে কিন্তু শেষ হয়নি
function isLowOrOutStock(p){ return p.stock<=_lowStockThreshold(p); } // কম অথবা একদম শেষ
const today = ()=>new Date().toISOString().slice(0,10);

function togglePass(id,btn){
  const inp=document.getElementById(id);
  if(!inp)return;
  const show=inp.type==='password';
  inp.type=show?'text':'password';
  btn.textContent=show?'🙈':'👁️';
  btn.title=show?'লুকান':'দেখান';
  inp.focus();
}

function toast(msg,type='success'){
  const d=document.createElement('div');
  d.className=`toast toast-${type}`;
  d.textContent=msg;
  $('toastArea').appendChild(d);
  setTimeout(()=>d.remove(),3200);
}
let _confirmCb=null;
function confirm2(msg,cb){
  window._confirmCb=cb;
  openModal('⚠️ নিশ্চিত করুন',
    `<p style="font-size:14px;color:var(--text2);line-height:1.7">${msg}</p>`,
    `<button class="btn btn-ghost" onclick="closeModal()">না, বাতিল</button>
     <button class="btn btn-danger" onclick="runConfirm()">হ্যাঁ, মুছুন</button>`);
}
function runConfirm(){
  closeModal();
  if(typeof window._confirmCb==='function'){window._confirmCb();window._confirmCb=null;}
}

// ── PIN-প্রোটেক্টেড ডিলিট/ভয়েড নিশ্চিতকরণ ──
// যদি Settings-এ PIN সেট করা থাকে, ডিলিট/ভয়েডের আগে PIN চাইবে
function confirmWithPin(msg,cb){
  if(!DB.voidPin){
    // PIN সেট না থাকলে সাধারণ confirm দেখাও
    confirm2(msg,cb);
    return;
  }
  window._pinConfirmCb=cb;
  openModal('🔐 PIN দিয়ে নিশ্চিত করুন',
    `<p style="font-size:14px;color:var(--text2);line-height:1.7;margin-bottom:14px">${msg}</p>
     <div class="form-group"><label>নিরাপত্তা PIN লিখুন</label>
       <input id="pinConfirmInput" type="password" inputmode="numeric" maxlength="6" placeholder="••••" style="text-align:center;font-size:22px;letter-spacing:8px" autofocus onkeydown="if(event.key==='Enter')runPinConfirm()">
     </div>
     <div id="pinConfirmErr" style="display:none;color:var(--danger);font-size:12px;margin-top:-6px">❌ ভুল PIN, আবার চেষ্টা করুন</div>`,
    `<button class="btn btn-ghost" onclick="closeModal()">না, বাতিল</button>
     <button class="btn btn-danger" onclick="runPinConfirm()">✅ নিশ্চিত করুন</button>`);
  setTimeout(()=>{const pi=$('pinConfirmInput');if(pi)pi.focus();},200);
}
function runPinConfirm(){
  const entered=($('pinConfirmInput')||{value:''}).value.trim();
  if(entered!==DB.voidPin){
    const err=$('pinConfirmErr');if(err) err.style.display='block';
    const pi=$('pinConfirmInput');if(pi){pi.value='';pi.focus();}
    return;
  }
  closeModal();
  if(typeof window._pinConfirmCb==='function'){window._pinConfirmCb();window._pinConfirmCb=null;}
  logActivity('🔐','PIN নিশ্চিতকরণ সফল','একটি সংবেদনশীল কাজ সম্পন্ন হয়েছে');
}

function openModal(title,body,footer=''){
  $('modalTitle').textContent=title;
  $('modalBody').innerHTML=body;
  $('modalFooter').innerHTML=footer;
  $('modalOverlay').classList.add('show');
}
function closeModal(){$('modalOverlay').classList.remove('show')}

