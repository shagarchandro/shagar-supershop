// ══════════════════════════════════════
//  CUSTOMERS
// ══════════════════════════════════════
// Payment badge helper
function payBadge(method){
  const m=(method||'').toLowerCase();
  if(m==='cash') return`<span class="pay-badge cash">💵 Cash</span>`;
  if(m==='card') return`<span class="pay-badge card">💳 Card</span>`;
  if(m.includes('mobile')||m.includes('bkash')||m.includes('nagad')) return`<span class="pay-badge mobile">📱 ${method}</span>`;
  if(m==='online') return`<span class="pay-badge online">🌐 Online</span>`;
  return`<span class="pay-badge online">${method||'—'}</span>`;
}

function renderCustomers(){
  const q=($('custSearch')||{value:''}).value.toLowerCase();
  const map={};
  [...DB.orders,...DB.sales].forEach(o=>{
    if(!o.custName||o.custName==='সাধারণ কাস্টমার')return;
    const k=(o.custPhone||o.custName).trim();
    if(!map[k]) map[k]={name:o.custName,phone:o.custPhone||'',orders:0,spent:0,last:'',key:k,userId:null,email:'',addr:''};
    map[k].orders++;
    map[k].spent+=o.total;
    if(!map[k].last||o.time>map[k].last) map[k].last=o.time;
  });
  DB.custUsers.forEach(u=>{
    const k=(u.phone||u.name).trim();
    if(!map[k]) map[k]={name:u.name,phone:u.phone||'',orders:0,spent:0,last:u.joinDate||'',key:k};
    map[k].userId=u.id;
    map[k].email=u.email||'';
    map[k].addr=u.addr||'';
    map[k].name=u.name;
    map[k].phone=u.phone||map[k].phone;
  });
  window._custList=Object.values(map).filter(c=>{
    if(q&&!c.name.toLowerCase().includes(q)&&!(c.phone||'').includes(q)) return false;
    if(window._custSpendFilter){
      const{min,max}=window._custSpendFilter;
      if(c.spent<min||c.spent>max) return false;
    }
    const tierFilter=($('custTierFilter')||{value:''}).value;
    if(tierFilter){
      const tKey={'প্লাটিনাম':'platinum','গোল্ড':'gold','সিলভার':'silver','ব্রোঞ্জ':'bronze'};
      const custTierName=getCustomerTier(c.spent).name;
      const custTierKey=Object.keys(tKey).find(k=>tKey[k]===tierFilter&&k===custTierName);
      if(!custTierKey) return false;
    }
    return true;
  });
  const sortBy=($('custSort')||{value:'spend_desc'}).value;
  if(sortBy==='spend_asc') window._custList.sort((a,b)=>a.spent-b.spent);
  else if(sortBy==='name') window._custList.sort((a,b)=>a.name.localeCompare(b.name));
  else if(sortBy==='recent') window._custList.sort((a,b)=>(b.last||'').localeCompare(a.last||''));
  else if(sortBy==='orders') window._custList.sort((a,b)=>b.orders-a.orders||b.spent-a.spent);
  else if(sortBy==='oldest') window._custList.sort((a,b)=>(a.last||'').localeCompare(b.last||''));
  else if(sortBy==='due'){const dm={};getDueSales().forEach(x=>{const k=x.custPhone||x.custName;dm[k]=(dm[k]||0)+(+x.dueAmount||0);});window._custList.sort((a,b)=>(dm[b.phone||b.name]||0)-(dm[a.phone||a.name]||0)||b.spent-a.spent);}
  else if(sortBy==='avg') window._custList.sort((a,b)=>(b.orders?b.spent/b.orders:0)-(a.orders?a.spent/a.orders:0));
  else window._custList.sort((a,b)=>b.spent-a.spent);
  // Compute segment thresholds dynamically based on data spread
  const spends=window._custList.map(c=>c.spent).filter(s=>s>0).sort((a,b)=>b-a);
  const vipThreshold=spends.length?spends[Math.max(0,Math.floor(spends.length*0.1)-1)]:0; // top 10%
  window._custList.forEach(c=>{
    const daysSinceFirst=c.last?(Date.now()-new Date(c.last).getTime())/86400000:999;
    if(c.spent>=vipThreshold&&c.spent>1000&&c.orders>=2) c.segment='vip';
    else if(c.orders>=3) c.segment='regular';
    else if(daysSinceFirst<=14) c.segment='new';
    else c.segment='';
  });
  const sb=$('custStatsBadge');
  if(sb){
    const vipCount=window._custList.filter(c=>c.segment==='vip').length;
    sb.innerHTML=`👥 মোট: <b>${window._custList.length}</b> | নিবন্ধিত: <b>${DB.custUsers.length}</b> | 👑 VIP: <b style="color:var(--accent3)">${vipCount}</b>`;
  }
  const segBadge=c=>{
    if(c.segment==='vip') return `<span class="badge" style="background:rgba(255,209,102,.18);color:#e6b800;margin-left:6px;font-size:10px">👑 VIP</span>`;
    if(c.segment==='regular') return `<span class="badge badge-info" style="margin-left:6px;font-size:10px">🔁 নিয়মিত</span>`;
    if(c.segment==='new') return `<span class="badge badge-success" style="margin-left:6px;font-size:10px">✨ নতুন</span>`;
    return '';
  };
  $('customersBody').innerHTML=window._custList.length
    ?window._custList.map((c,i)=>{
      const loyaltyPts=getLoyaltyPoints(c.phone);
      const custNote=getCustNote(c.phone,c.name);
      const custDue=c.phone?getDueSales().filter(s=>s.custPhone===c.phone).reduce((s,x)=>s+x.dueAmount,0):0;
      return`<tr>
    <td><b>${c.name}</b>${c.userId?`<span class="badge badge-success" style="margin-left:6px;font-size:10px">✓ নিবন্ধিত</span>`:''}${tierBadgeHtml(c.spent)} ${segBadge(c)}${loyaltyPts>0?`<span class="loyalty-badge" style="margin-left:6px" onclick="showLoyaltyModal('${c.phone}','${c.name}')" title="Loyalty Points — ক্লিক করুন">⭐${loyaltyPts}</span>`:''}${custDue>0?`<span class="badge badge-danger" style="margin-left:6px;font-size:10px;cursor:pointer" onclick="showPage('due',document.querySelector('.sidebar-item[onclick*=due]'))" title="বাকি আছে">📒 বাকি ${fmt(custDue)}</span>`:''}${custNote?`<br><span style="font-size:10px;color:var(--text2);font-style:italic">💬 ${custNote.slice(0,40)}${custNote.length>40?'...':''}</span>`:''}</td>
    <td>${c.phone||'—'}</td>
    <td><span class="badge badge-info">${c.orders}</span></td>
    <td style="color:var(--success);font-weight:600">${fmt(c.spent)}</td>
    <td class="hide-xs">${c.last?new Date(c.last).toLocaleDateString('bn-BD'):'—'}</td>
    <td style="display:flex;gap:4px">
      <button class="btn btn-info btn-sm" onclick="viewCustHistory(${i})" title="ক্রয় ইতিহাস">📋</button>
      <button class="btn btn-ghost btn-sm" onclick="openCustNoteModal(${i})" title="নোট">💬</button>
      ${c.phone?`<button class="btn btn-whatsapp btn-sm" onclick="openCustomerMessageModal('${c.name}','${c.phone}')" title="WhatsApp বার্তা">📱</button>`:''}
      ${c.phone?`<button class="btn btn-ghost btn-sm" onclick="exportCustVCard(${i})" title="Contact (vCard) ডাউনলোড">📇</button>`:''}
      <button class="btn btn-warn btn-sm" onclick="editCustomer(${i})">✏️</button>
      <button class="btn btn-danger btn-sm" onclick="deleteCustomer(${i})">🗑️</button>
    </td>
  </tr>`;}).join('')
    :'<tr><td colspan="6" style="text-align:center;color:var(--text2);padding:24px">কোনো কাস্টমার নেই</td></tr>';
}

// ══════════════════════════════════════
//  📣 CUSTOMER CAMPAIGN QUEUE — bulk WhatsApp to currently filtered segment
// ══════════════════════════════════════
function openCustomerCampaignQueue(){
  const list=(window._custList||[]).filter(c=>c.phone);
  if(!list.length){toast('বার্তা পাঠানোর মতো ফোন নম্বরসহ কোনো কাস্টমার নেই (ফিল্টার চেক করুন)','warn');return;}
  openModal(`📣 ক্যাম্পেইন কিউ (${list.length}জন কাস্টমার)`,`
    <p style="font-size:11px;color:var(--text2);margin-bottom:10px">বর্তমান ফিল্টার/সার্চ অনুযায়ী কাস্টমার লিস্ট — একজন একজন করে প্রমো/সাধারণ বার্তা পাঠান।</p>
    <div id="custQueueList">
      ${list.map((c,i)=>`
        <div id="cq_${i}" style="display:flex;align-items:center;gap:10px;background:var(--card2);border:1px solid var(--border);border-radius:9px;padding:10px 12px;margin-bottom:7px">
          <div style="flex:1">
            <div style="font-size:13px;font-weight:600;color:var(--text)">${c.name}</div>
            <div style="font-size:11px;color:var(--text2)">${c.phone} — মোট খরচ: ${fmt(c.spent)} (${c.orders}টি অর্ডার)</div>
          </div>
          <button class="btn btn-whatsapp btn-sm" onclick="sendWhatsAppToCustomer('${c.phone}','${c.name.replace(/'/g,"\\'")}','promo');document.getElementById('cq_${i}').style.opacity='0.35';document.getElementById('cq_${i}').querySelector('button').disabled=true">📱 পাঠান</button>
        </div>`).join('')}
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>`);
}
function editCustomer(idx){
  const c=(window._custList||[])[idx];
  if(!c){toast('তথ্য পাওয়া যায়নি','danger');return;}
  const bday=getCustBirthday(c.phone,c.name);
  const creditLimits=DB.settings.custCreditLimits||{};
  const curLimit=c.phone?(creditLimits[c.phone]||0):0;
  openModal('✏️ কাস্টমার সম্পাদনা',`
    <div class="form-group"><label>নাম *</label><input id="ec_name" value="${c.name}"></div>
    <div class="form-group"><label>ফোন</label><input id="ec_phone" value="${c.phone||''}"></div>
    <div class="form-group"><label>ইমেইল</label><input id="ec_email" value="${c.email||''}"></div>
    <div class="form-group"><label>ঠিকানা</label><input id="ec_addr" value="${c.addr||''}"></div>
    <div class="form-group"><label>🎂 জন্মদিন (ঐচ্ছিক)</label><input id="ec_bday" type="date" value="${bday}"></div>
    <div class="form-group"><label>💳 বাকি রাখার সীমা (৳) — ০ মানে সীমাহীন</label><input id="ec_credit" type="number" min="0" value="${curLimit||''}" placeholder="যেমন: 5000"></div>
    ${c.userId?`<div class="form-group"><label>নতুন পাসওয়ার্ড (ঐচ্ছিক)</label>
      <div class="pass-wrap"><input id="ec_pass" type="password" placeholder="পরিবর্তন না করলে খালি রাখুন">
      <button class="pass-eye" type="button" onclick="togglePass('ec_pass',this)">👁️</button></div>
    </div>`:''}
    <div style="font-size:12px;color:var(--text2);margin-top:8px;padding:10px;background:var(--card2);border-radius:8px">
      📊 মোট অর্ডার: <b>${c.orders}</b> | মোট খরচ: <b>${fmt(c.spent)}</b>
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-primary" onclick="saveCustomerEdit(${idx})">💾 সেভ করুন</button>`);
}

function saveCustomerEdit(idx){
  const c=(window._custList||[])[idx];
  if(!c){closeModal();return;}
  const newName=$('ec_name').value.trim()||c.name;
  const newPhone=$('ec_phone').value.trim()||c.phone;
  const newEmail=$('ec_email').value.trim();
  const newAddr=$('ec_addr').value.trim();
  const newBday=($('ec_bday')||{value:''}).value;
  const creditLimit=parseFloat(($('ec_credit')||{value:0}).value)||0;
  saveCustBirthday(newPhone,newName,newBday);
  if(!DB.settings.custCreditLimits) DB.settings.custCreditLimits={};
  if(newPhone){
    if(creditLimit>0) DB.settings.custCreditLimits[newPhone]=creditLimit;
    else delete DB.settings.custCreditLimits[newPhone];
    save(KEYS.settings,DB.settings);
  }
  // Update registered user if exists
  if(c.userId){
    const u=DB.custUsers.find(x=>x.id===c.userId);
    if(u){
      u.name=newName; u.phone=newPhone; u.email=newEmail; u.addr=newAddr;
      if($('ec_pass')&&$('ec_pass').value.length>=6) u.password=$('ec_pass').value;
      save(KEYS.custUsers,DB.custUsers);
    }
  }
  // Update all orders/sales with this customer's info
  const oldKey=c.key;
  [...DB.orders,...DB.sales].forEach(o=>{
    if((o.custPhone||o.custName)===oldKey||(o.custName===c.name&&o.custPhone===c.phone)){
      o.custName=newName;
      o.custPhone=newPhone;
    }
  });
  save(KEYS.orders,DB.orders);
  save(KEYS.sales,DB.sales);
  closeModal();renderCustomers();
  toast('কাস্টমার তথ্য আপডেট হয়েছে ✅');realtimeUpdate();
}

function deleteCustomer(idx){
  const c=(window._custList||[])[idx];
  if(!c){return;}
  confirm2(`"${c.name}" কে মুছে ফেলবেন? এই কাস্টমারের সমস্ত অর্ডার তথ্যও মুছে যাবে।`,()=>{
    // Remove registered account
    if(c.userId){
      DB.custUsers=DB.custUsers.filter(x=>x.id!==c.userId);
      save(KEYS.custUsers,DB.custUsers);
    }
    // Remove orders & sales belonging to this customer
    DB.orders=DB.orders.filter(o=>o.custName!==c.name&&o.custPhone!==c.phone);
    DB.sales=DB.sales.filter(s=>s.custName!==c.name&&s.custPhone!==c.phone);
    save(KEYS.orders,DB.orders);
    save(KEYS.sales,DB.sales);
    renderCustomers();
    toast(`"${c.name}" মুছে ফেলা হয়েছে`,'warn');
    realtimeUpdate();
  });
}

