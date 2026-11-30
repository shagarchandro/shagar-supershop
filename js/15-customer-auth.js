// ══════════════════════════════════════
//  CUSTOMER AUTH
// ══════════════════════════════════════
let currentCust=null;

function showCustAuth(tab='login'){
  const m=$('custAuthModal');
  m.style.display='flex';
  switchAuthTab(tab);
}
function closeCustAuth(){
  $('custAuthModal').style.display='none';
  // Clear error messages
  $('cLoginErr').style.display='none';
  $('cRegErr').style.display='none';
}
function switchAuthTab(tab){
  $('authLoginForm').style.display=tab==='login'?'block':'none';
  $('authRegForm').style.display=tab==='reg'?'block':'none';
  $('tabLogin').style.color=tab==='login'?'var(--accent)':'var(--text2)';
  $('tabLogin').style.borderBottomColor=tab==='login'?'var(--accent)':'transparent';
  $('tabReg').style.color=tab==='reg'?'var(--accent)':'var(--text2)';
  $('tabReg').style.borderBottomColor=tab==='reg'?'var(--accent)':'transparent';
}
function showForgotPassword(){
  const s=DB.settings;
  const phone=s.phone||'';
  const waLink=phone?`https://wa.me/${waNumber(phone)}?text=${encodeURIComponent('আসসালামু আলাইকুম, আমি আমার অ্যাকাউন্টের পাসওয়ার্ড ভুলে গেছি। সাহায্য করবেন প্লিজ।')}`:'';
  openModal('🔑 পাসওয়ার্ড ভুলে গেছেন?',`
    <p style="font-size:13px;color:var(--text2);line-height:1.8">
      নিরাপত্তার জন্য আমরা স্বয়ংক্রিয়ভাবে পাসওয়ার্ড পরিবর্তন করতে দিই না। অনুগ্রহ করে সরাসরি
      <b style="color:var(--text)">${s.name||'আমাদের'}</b>-এর সাথে যোগাযোগ করুন, আমরা আপনার পরিচয় যাচাই করে
      নতুন পাসওয়ার্ড সেট করে দেব।
    </p>
    <div style="margin-top:16px;display:flex;flex-direction:column;gap:8px">
      ${phone?`<a href="tel:${phone}" class="btn btn-primary btn-full" style="text-decoration:none">📞 কল করুন — ${phone}</a>`:''}
      ${waLink?`<a href="${waLink}" target="_blank" rel="noopener" class="btn btn-whatsapp btn-full" style="text-decoration:none">📱 WhatsApp-এ মেসেজ করুন</a>`:''}
      ${!phone?'<p style="font-size:12px;color:var(--text2)">যোগাযোগের তথ্য সেট করা নেই — সরাসরি দোকানে যোগাযোগ করুন।</p>':''}
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal();showCustAuth('login')">← লগইনে ফিরুন</button>`);
}
function doCustLogin(){
  const id=$('cLoginId').value.trim().toLowerCase();
  const pass=$('cLoginPass').value;
  const u=DB.custUsers.find(x=>(x.phone===id||x.email.toLowerCase()===id)&&x.password===pass);
  if(!u){$('cLoginErr').style.display='block';return;}
  $('cLoginErr').style.display='none';
  currentCust=u;
  closeCustAuth();
  updateCustUI();
  toast(`স্বাগতম, ${u.name}! 👋`);
}
function doCustRegister(){
  const name=$('cRegName').value.trim();
  const phone=$('cRegPhone').value.trim();
  const email=$('cRegEmail').value.trim();
  const pass=$('cRegPass').value;
  const addr=$('cRegAddr').value.trim();
  const err=$('cRegErr');
  if(!name||!phone||!pass){err.textContent='নাম, ফোন ও পাসওয়ার্ড আবশ্যক';err.style.display='block';return;}
  if(pass.length<6){err.textContent='পাসওয়ার্ড কমপক্ষে ৬ অক্ষর হতে হবে';err.style.display='block';return;}
  if(DB.custUsers.find(x=>x.phone===phone)){err.textContent='এই ফোন নম্বরে আগেই একাউন্ট আছে';err.style.display='block';return;}
  const u={id:`cu${uid()}`,name,phone,email:email||'',password:pass,addr,joinDate:new Date().toISOString()};
  DB.custUsers.push(u);
  save(KEYS.custUsers,DB.custUsers);
  currentCust=u;
  closeCustAuth();
  updateCustUI();
  toast(`নিবন্ধন সফল! স্বাগতম ${name} 🎉`);
}
function updateCustUI(){
  if(currentCust){
    $('custLoginBtn').style.display='none';
    $('custUserBtn').style.display='inline-flex';
    $('custUserName').textContent=currentCust.name.split(' ')[0];
    // pre-fill cart form
    if($('custName')) $('custName').value=currentCust.name;
    if($('custPhone')) $('custPhone').value=currentCust.phone;
  }else{
    $('custLoginBtn').style.display='inline-flex';
    $('custUserBtn').style.display='none';
  }
  refreshFooterAuthLinks();
}
function refreshFooterAuthLinks(){
  const fq=$('footerQuickLinks');if(!fq)return;
  const s=DB.settings;
  const item=(action,label)=>`<li><button type="button" onclick="${action}">${label}</button></li>`;
  const extras=[s.quicklink1,s.quicklink2].filter(Boolean).map(q=>{
    const[label,url]=q.split('|').map(x=>x.trim());
    if(!label) return '';
    // শুধু http(s) লিংক ক্লিকযোগ্য
    return /^https?:\/\//i.test(url||'')?`<li><a href="${_esc(url)}" target="_blank" rel="noopener">🔗 ${_esc(label)}</a></li>`:`<li>🔗 ${_esc(label)}</li>`;
  }).join('');
  const authLinks=currentCust
    ?item('showMyOrders()','📋 আমার অর্ডার')+item('openWishlist()','❤️ উইশলিস্ট')+item('doCustLogout()','🚪 লগআউট')
    :item("showCustAuth('login')",'👤 লগইন')+item("showCustAuth('reg')",'📝 রেজিস্টার')+item('openWishlist()','❤️ উইশলিস্ট');
  fq.innerHTML=item("window.scrollTo({top:0,behavior:'smooth'})",'🏪 Shop')+item('event.stopPropagation();toggleCart()','🛒 Cart')+authLinks+extras;
}
function showCustMenu(){
  const dd=$('custDropdown');
  const btn=$('custUserBtn');
  const isOpen=dd.style.display==='block';
  dd.style.display=isOpen?'none':'block';
  if(!isOpen&&currentCust){
    $('ddName').textContent=currentCust.name;
    $('ddPhone').textContent=currentCust.phone;
    const spend=[...DB.orders,...DB.sales].filter(o=>o.custPhone===currentCust.phone).reduce((s,o)=>s+(o.total||0),0);
    const ddt=$('ddTierBadge');if(ddt)ddt.innerHTML=tierBadgeHtml(spend,'11px');
    // Reposition on mobile
    const rect=btn.getBoundingClientRect();
    dd.style.right=Math.max(4,window.innerWidth-rect.right)+'px';
    dd.style.top=(rect.bottom+4)+'px';
  }
}
function closeCustDropdown(){$('custDropdown').style.display='none';}
function doCustLogout(){currentCust=null;updateCustUI();closeCustDropdown();toast('লগআউট হয়েছে','warn');}

function showMyOrders(){
  const orders=currentCust?DB.orders.filter(o=>o.custPhone===currentCust.phone||o.custName===currentCust.name):[];
  const html=orders.length?orders.map(o=>{
    const stage=o.courierStatus||'Pending';
    const stageIdx=COURIER_STAGES.indexOf(stage);
    const trackingHtml=o.status==='Cancelled'?`<div style="text-align:center;padding:8px;color:var(--danger);font-size:12px;font-weight:600">❌ অর্ডারটি বাতিল করা হয়েছে</div>`:`
      <div class="courier-status-track" style="margin:10px 0">
        ${COURIER_STAGES.map((s,i)=>`
          <div class="cst-step ${i<stageIdx?'done':i===stageIdx?'active':''}">
            <div class="cst-dot">${i<stageIdx?'✓':COURIER_ICONS[s]}</div>
            <div class="cst-label">${s==='Pending'?'অপেক্ষমান':s==='Processing'?'প্রসেসিং':s==='Shipped'?'পাঠানো হয়েছে':'ডেলিভার্ড'}</div>
          </div>`).join('')}
      </div>
      ${o.courierService?`<div style="font-size:11px;color:var(--text2);text-align:center;margin-bottom:6px">🚚 ${o.courierService}${o.courierTrackingNo?` • ট্র্যাকিং: <b style="color:var(--text)">${o.courierTrackingNo}</b>`:''}</div>`:''}`;
    return`
    <div class="order-history-item">
      <div class="oh-header">
        <span class="oh-id">${o.id}</span>
        ${statusBadge(o.status)}
      </div>
      <div style="font-size:12px;color:var(--text2);margin-bottom:6px">${new Date(o.time).toLocaleString('bn-BD')} • ${o.items.length}টি পণ্য</div>
      ${trackingHtml}
      ${o.items.map(i=>`<div style="display:flex;justify-content:space-between;font-size:12px;padding:3px 0;border-bottom:1px solid var(--border)"><span>${i.name} ×${i.qty}</span><span>${fmt(i.price*i.qty)}</span></div>`).join('')}
      <div class="oh-header" style="margin-top:8px;margin-bottom:0"><span style="font-size:12px;color:var(--text2)">মোট</span><span class="oh-total">${fmt(o.total)}</span></div>
      <div style="display:flex;gap:6px;margin-top:10px">
        <button class="btn btn-ghost btn-sm" onclick="printReceipt(DB.orders.find(x=>x.id==='${o.id}'))">🖨️ প্রিন্ট</button>
        <button class="btn btn-info btn-sm" onclick="downloadInvoicePDF(DB.orders.find(x=>x.id==='${o.id}'))">📄 PDF</button>
      </div>
    </div>`;
  }).join('')
  :`<div class="empty-state"><div class="ei">📋</div><p>কোনো অর্ডার নেই</p></div>`;
  openModal(`📋 আমার অর্ডার — ${currentCust?.name||''}`,html,'<button class="btn btn-ghost" onclick="closeModal()">বন্ধ করুন</button>');
}

function showMyProfile(){
  if(!currentCust)return;
  openModal('👤 আমার প্রোফাইল',`
    <div class="form-group"><label>নাম</label><input id="pp_name" value="${currentCust.name}"></div>
    <div class="form-group"><label>ফোন</label><input id="pp_phone" value="${currentCust.phone}"></div>
    <div class="form-group"><label>ইমেইল</label><input id="pp_email" value="${currentCust.email||''}"></div>
    <div class="form-group"><label>ঠিকানা</label><input id="pp_addr" value="${currentCust.addr||''}"></div>
    <div class="form-group"><label>নতুন পাসওয়ার্ড (ঐচ্ছিক)</label><div class="pass-wrap"><input id="pp_pass" type="password" placeholder="পরিবর্তন করতে লিখুন"><button class="pass-eye" type="button" onclick="togglePass('pp_pass',this)">👁️</button></div></div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-primary" onclick="saveProfile()">💾 আপডেট করুন</button>`);
}
function saveProfile(){
  currentCust.name=$('pp_name').value.trim()||currentCust.name;
  currentCust.phone=$('pp_phone').value.trim()||currentCust.phone;
  currentCust.email=$('pp_email').value.trim();
  currentCust.addr=$('pp_addr').value.trim();
  if($('pp_pass').value.length>=6) currentCust.password=$('pp_pass').value;
  const idx=DB.custUsers.findIndex(u=>u.id===currentCust.id);
  if(idx>=0) DB.custUsers[idx]=currentCust;
  save(KEYS.custUsers,DB.custUsers);
  updateCustUI();closeModal();
  toast('প্রোফাইল আপডেট হয়েছে ✅');
}

