// ══════════════════════════════════════
//  WHATSAPP / SMS MESSAGE TO CUSTOMER
// ══════════════════════════════════════
function sendWhatsAppToCustomer(phone,name,template='general'){
  if(!phone){toast('কাস্টমারের ফোন নম্বর নেই','warn');return;}
  const shop=DB.settings.name||'SuperShop';
  const templates={
    general:`🛒 *${shop}* থেকে সালাম!\n\nপ্রিয় ${name||'কাস্টমার'},\nআমাদের নতুন অফার দেখতে আজই ভিজিট করুন।\n\n📞 ${DB.settings.phone||''}\n📍 ${DB.settings.addr||''}`,
    due:`📒 *${shop}* — বাকি পরিশোধের অনুরোধ\n\nপ্রিয় ${name||'কাস্টমার'},\nআপনার কাছে আমাদের কিছু বাকি আছে। অনুগ্রহ করে যোগাযোগ করুন।\n\n📞 ${DB.settings.phone||''}`,
    promo:`🎉 *${shop}* — বিশেষ অফার!\n\nপ্রিয় ${name||'কাস্টমার'},\nআজ বিশেষ ছাড়ে কেনাকাটা করুন! সীমিত সময়ের অফার।\n\n📞 ${DB.settings.phone||''}`,
    birthday:`🎂 *${shop}* থেকে শুভেচ্ছা!\n\nপ্রিয় ${name||'কাস্টমার'},\nজন্মদিনের শুভেচ্ছা! 🎉 বিশেষ দিনে আমাদের থেকে ১০% ছাড় পাচ্ছেন।\n\n📞 ${DB.settings.phone||''}`
  };
  const msg=templates[template]||templates.general;
  const cleanPhone=phone.replace(/\D/g,'');
  window.open(`https://wa.me/${waNumber(cleanPhone)}?text=${encodeURIComponent(msg)}`,'_blank');
  logActivity('📱','WhatsApp বার্তা',`${name||phone} — ${template}`);
}

function openCustomerMessageModal(custName,custPhone){
  openModal(`📱 বার্তা পাঠান — ${custName}`,`
    <div class="form-group"><label>বার্তার ধরন বেছে নিন</label>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">
        <button class="btn btn-whatsapp" onclick="closeModal();sendWhatsAppToCustomer('${custPhone}','${custName}','general')" style="padding:10px;font-size:12px">💬 সাধারণ বার্তা</button>
        <button class="btn btn-whatsapp" onclick="closeModal();sendWhatsAppToCustomer('${custPhone}','${custName}','due')" style="padding:10px;font-size:12px">📒 বাকি অনুরোধ</button>
        <button class="btn btn-whatsapp" onclick="closeModal();sendWhatsAppToCustomer('${custPhone}','${custName}','promo')" style="padding:10px;font-size:12px">🎉 প্রমো অফার</button>
        <button class="btn btn-whatsapp" onclick="closeModal();sendBirthdayCoupon('${custPhone}','${custName}')" style="padding:10px;font-size:12px">🎂 জন্মদিন কুপন</button>
      </div>
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>`);
}

// ══════════════════════════════════════
//  🎂 BIRTHDAY AUTO-COUPON
// ══════════════════════════════════════
function sendBirthdayCoupon(phone,name){
  if(!phone){toast('কাস্টমারের ফোন নম্বর নেই','warn');return;}
  const code=`BDAY${(name||'CUST').replace(/[^A-Za-z]/g,'').toUpperCase().slice(0,4)||'CUST'}${Math.floor(Math.random()*900+100)}`;
  const expiry=new Date();expiry.setDate(expiry.getDate()+7);
  const expiryStr=localDate(expiry);
  if(!DB.settings.coupons) DB.settings.coupons=[];
  DB.settings.coupons.push({code,value:10,type:'pct',limit:1,expiry:expiryStr,used:0,note:`জন্মদিন কুপন — ${name||phone}`});
  save(KEYS.settings,DB.settings);
  renderCoupons();
  const shop=DB.settings.name||'SuperShop';
  const msg=`🎂 *${shop}* থেকে শুভেচ্ছা!\n\nপ্রিয় ${name||'কাস্টমার'},\nজন্মদিনের শুভেচ্ছা! 🎉\n\nআপনার জন্য বিশেষ ১০% ছাড়ের কুপন:\n🎟️ কোড: *${code}*\n📅 মেয়াদ: ${new Date(expiryStr).toLocaleDateString('bn-BD')} পর্যন্ত (১ বার ব্যবহারযোগ্য)\n\nআজই ভিজিট করুন!\n📞 ${DB.settings.phone||''}\n📍 ${DB.settings.addr||''}`;
  const cleanPhone=phone.replace(/\D/g,'');
  window.open(`https://wa.me/${waNumber(cleanPhone)}?text=${encodeURIComponent(msg)}`,'_blank');
  logActivity('🎂','জন্মদিন কুপন পাঠানো',`${name||phone} — কোড: ${code}`);
  toast(`✅ কুপন "${code}" তৈরি ও পাঠানো হয়েছে`,'success');
}

// ══════════════════════════════════════
//  🔒 SESSION AUTO-LOGOUT TIMER
// ══════════════════════════════════════
let _autoLogoutTimer=null;
let _lastActivity=Date.now();

function resetActivityTimer(){
  _lastActivity=Date.now();
}
let _idleWarnEl=null,_idleWarnTick=null;
function _closeIdleWarn(){
  clearInterval(_idleWarnTick);_idleWarnTick=null;
  if(_idleWarnEl){_idleWarnEl.remove();_idleWarnEl=null;}
}
function _idleLogoutNow(mins){
  clearInterval(_autoLogoutTimer);_autoLogoutTimer=null;
  _closeIdleWarn();
  logActivity('🔒','Auto-Logout',`${mins} মিনিট নিষ্ক্রিয়`);
  _doLogout();
  toast('নিষ্ক্রিয় থাকায় নিরাপত্তার জন্য লগআউট হয়েছে','warn');
}
// লগআউটের ১ মিনিট আগে গণনাসহ সতর্কতা; যেকোনো ক্লিক/কিবোর্ড চাপলে সেশন চালু থাকে
function _showIdleWarn(mins){
  if(_idleWarnEl) return;
  const el=document.createElement('div');
  el.className='cf-fatal';el.setAttribute('role','alertdialog');el.setAttribute('aria-modal','true');
  el.innerHTML=`<div class="cf-card cf-warn"><div class="cf-ic" aria-hidden="true">⏳</div>
    <div class="cf-title">আপনি কি এখনো আছেন?</div>
    <div class="cf-text">কিছুক্ষণ কোনো কাজ হয়নি। নিরাপত্তার জন্য কিছুক্ষণের মধ্যে লগআউট হবে।</div>
    <div class="cf-count" id="idleCount"></div>
    <div class="cf-btns"><button class="btn btn-primary" id="idleStay">লগইন থাকুন</button><button class="btn btn-ghost" id="idleOut">এখনই লগআউট</button></div></div>`;
  document.body.appendChild(el);_idleWarnEl=el;
  const count=el.querySelector('#idleCount');
  const update=()=>{
    const left=Math.ceil(mins*60-(Date.now()-_lastActivity)/1000);
    if(!isAdmin||left>60){_closeIdleWarn();return;}
    if(left<=0){_idleLogoutNow(mins);return;}
    count.dataset.n=left;count.style.setProperty('--p',left/60);
  };
  el.querySelector('#idleStay').onclick=()=>{resetActivityTimer();_closeIdleWarn();toast('সেশন চালু থাকছে','info');};
  el.querySelector('#idleOut').onclick=()=>{_closeIdleWarn();_doLogout();};
  _idleWarnTick=setInterval(update,1000);update();
  el.querySelector('#idleStay').focus();
}
function startAutoLogoutTimer(){
  const mins=DB.settings.autoLogoutMinutes||0;
  if(!mins||!isAdmin) return;
  if(_autoLogoutTimer) clearInterval(_autoLogoutTimer);
  _autoLogoutTimer=setInterval(()=>{
    const idle=(Date.now()-_lastActivity)/1000/60;
    if(idle>=mins){_idleLogoutNow(mins);return;}
    if(mins-idle<=1) _showIdleWarn(mins);
  },30000);
}
function stopAutoLogoutTimer(){clearInterval(_autoLogoutTimer);_autoLogoutTimer=null;_closeIdleWarn();}
// Track user activity
['mousedown','keydown','touchstart','scroll'].forEach(ev=>{
  document.addEventListener(ev,resetActivityTimer,{passive:true});
});

// ══════════════════════════════════════
//  💬 CUSTOMER NOTES / REMARKS
// ══════════════════════════════════════
function openCustNoteModal(idx){
  const c=(window._custList||[])[idx];if(!c)return;
  const existing=DB.custUsers.find(u=>u.phone===c.phone);
  const currentNote=existing?.note||c.note||'';
  openModal(`💬 কাস্টমার নোট — ${c.name}`,`
    <div style="background:var(--card2);border-radius:8px;padding:10px 12px;margin-bottom:12px;font-size:12px;color:var(--text2)">
      📞 ${c.phone||'—'} | 🛒 ${c.orders}টি অর্ডার | 💰 ${fmt(c.spent)}
    </div>
    <div class="form-group"><label>নোট / মন্তব্য</label>
      <textarea id="custNoteInput" rows="4" style="width:100%;resize:vertical" placeholder="যেমন: নিয়মিত কাস্টমার, বাকিতে বিশ্বস্ত, এলার্জি আছে...">${currentNote}</textarea>
    </div>
    <div class="form-group"><label>ট্যাগ</label>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">
        ${['VIP','বিশ্বস্ত','পাইকারি','নিয়মিত','সাবধান','বাকি'].map(tag=>`<button type="button" onclick="appendNoteTag('${tag}')" class="btn btn-ghost btn-sm" style="font-size:11px">${tag}</button>`).join('')}
      </div>
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-primary" onclick="saveCustNote(${idx})">💾 সেভ করুন</button>`);
}
function appendNoteTag(tag){
  const ta=$('custNoteInput');if(!ta)return;
  ta.value=(ta.value?ta.value+', ':'')+tag;ta.focus();
}
function saveCustNote(idx){
  const c=(window._custList||[])[idx];if(!c)return;
  const note=($('custNoteInput')||{value:''}).value.trim();
  // Save to custUsers if registered
  const cu=DB.custUsers.find(u=>u.phone===c.phone);
  if(cu){cu.note=note;save(KEYS.custUsers,DB.custUsers);}
  else{
    // Store in localStorage as anonymous note
    const notes=JSON.parse(localStorage.getItem('ss_cust_notes')||'{}');
    notes[c.phone||c.name]=note;
    localStorage.setItem('ss_cust_notes',JSON.stringify(notes));
  }
  closeModal();renderCustomers();
  toast('💬 নোট সেভ হয়েছে ✅');
  logActivity('💬','কাস্টমার নোট আপডেট',`${c.name}`);
}
function getCustNote(phone,name){
  const cu=DB.custUsers.find(u=>u.phone===phone);
  if(cu?.note) return cu.note;
  const notes=JSON.parse(localStorage.getItem('ss_cust_notes')||'{}');
  return notes[phone||name]||'';
}
function getCustBirthday(phone,name){
  const cu=DB.custUsers.find(u=>u.phone===phone);
  if(cu?.birthday) return cu.birthday;
  const bdays=JSON.parse(localStorage.getItem('ss_cust_birthdays')||'{}');
  return bdays[phone||name]||'';
}
function saveCustBirthday(phone,name,value){
  const cu=DB.custUsers.find(u=>u.phone===phone);
  if(cu){cu.birthday=value;save(KEYS.custUsers,DB.custUsers);}
  else{
    const bdays=JSON.parse(localStorage.getItem('ss_cust_birthdays')||'{}');
    bdays[phone||name]=value;
    localStorage.setItem('ss_cust_birthdays',JSON.stringify(bdays));
  }
}
function getUpcomingBirthdays(daysAhead=7){
  // Build a lightweight customer map (name+phone) independent of the Customers page render state
  const map={};
  [...DB.orders,...DB.sales].forEach(o=>{
    if(!o.custName||o.custName==='সাধারণ কাস্টমার')return;
    const k=(o.custPhone||o.custName).trim();
    if(!map[k]) map[k]={name:o.custName,phone:o.custPhone||''};
  });
  DB.custUsers.forEach(u=>{
    const k=(u.phone||u.name).trim();
    map[k]={name:u.name,phone:u.phone||''};
  });
  const now=new Date();now.setHours(0,0,0,0);
  const results=[];
  Object.values(map).forEach(c=>{
    const bday=getCustBirthday(c.phone,c.name);
    if(!bday) return;
    const [,mo,da]=bday.split('-').map(Number);
    if(!mo||!da) return;
    let next=new Date(now.getFullYear(),mo-1,da);
    if(next<now) next=new Date(now.getFullYear()+1,mo-1,da);
    const diffDays=Math.round((next-now)/86400000);
    if(diffDays<=daysAhead) results.push({...c,bday,diffDays});
  });
  return results.sort((a,b)=>a.diffDays-b.diffDays);
}

// ══════════════════════════════════════
//  🏆 TOP CUSTOMER LEADERBOARD
// ══════════════════════════════════════
function showCustLeaderboard(){
  // Build customer spend map
  const spendMap={};
  [...DB.orders,...DB.sales].forEach(o=>{
    const key=o.custPhone||o.custName||'অজানা';
    if(!spendMap[key]) spendMap[key]={name:o.custName||'অজানা',phone:o.custPhone||'',total:0,count:0};
    spendMap[key].total+=o.total;
    spendMap[key].count++;
  });
  const leaders=Object.values(spendMap).filter(c=>c.name!=='সাধারণ কাস্টমার'&&c.name!=='অজানা')
    .sort((a,b)=>b.total-a.total).slice(0,10);
  const medals=['🥇','🥈','🥉','4️⃣','5️⃣','6️⃣','7️⃣','8️⃣','9️⃣','🔟'];
  const maxTotal=leaders[0]?.total||1;
  openModal('🏆 সেরা কাস্টমার র‍্যাংকিং',`
    ${leaders.length?leaders.map((c,i)=>`
      <div style="background:var(--card2);border:1px solid var(--border);border-radius:9px;padding:12px 14px;margin-bottom:7px">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:5px">
          <span style="font-size:20px;flex-shrink:0">${medals[i]}</span>
          <div style="flex:1;min-width:0">
            <div style="font-size:13px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${c.name}</div>
            <div style="font-size:11px;color:var(--text2)">${c.phone||''} • ${c.count}টি অর্ডার</div>
          </div>
          <div style="font-weight:800;font-size:14px;color:var(--accent2);flex-shrink:0">${fmt(c.total)}</div>
        </div>
        <div style="background:var(--border);border-radius:99px;height:6px;overflow:hidden">
          <div style="background:${i===0?'linear-gradient(90deg,#ffd700,#e6b800)':i===1?'linear-gradient(90deg,#c0c0c0,#a0a0a0)':i===2?'linear-gradient(90deg,#cd7f32,#b56b20)':'var(--accent)'};height:100%;width:${(c.total/maxTotal*100).toFixed(1)}%;border-radius:99px"></div>
        </div>
      </div>`).join('')
    :'<div style="text-align:center;color:var(--text2);padding:20px">যথেষ্ট ডেটা নেই</div>'}
  `,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>
     <button class="btn btn-info" onclick="closeModal();showPage('customers',document.querySelector('.sidebar-item[onclick*=customers]'))">👥 সব কাস্টমার</button>`);
  logActivity('🏆','Customer Leaderboard দেখা হয়েছে');
}

// ══════════════════════════════════════
//  📊 REVENUE ONLINE vs OFFLINE WIDGET
// ══════════════════════════════════════
function renderRevenueBreakdown(){
  const el=$('revenueBreakdownWidget');if(!el)return;
  const thisMonth=today().slice(0,7);
  const monthSales=DB.sales.filter(s=>localMonth(s.time)===thisMonth);
  const monthOrders=DB.orders.filter(o=>localMonth(o.time)===thisMonth);
  const onlineRev=monthOrders.filter(o=>o.type==='online').reduce((s,o)=>s+o.total,0);
  const offlineRev=monthSales.reduce((s,s2)=>s+s2.total,0);
  const total=onlineRev+offlineRev||1;
  const onlinePct=((onlineRev/total)*100).toFixed(1);
  const offlinePct=((offlineRev/total)*100).toFixed(1);
  el.innerHTML=`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
      <h3 style="font-size:13px;font-weight:600;color:var(--text)">📊 এই মাসের বিক্রয় বিভাজন</h3>
      <span style="font-size:11px;color:var(--text2)">${new Date().toLocaleDateString('bn-BD',{month:'long'})}</span>
    </div>
    <div style="display:flex;border-radius:8px;overflow:hidden;height:18px;margin-bottom:10px">
      <div style="width:${onlinePct}%;background:linear-gradient(90deg,var(--info),#4a9eff);transition:width .5s" title="অনলাইন: ${fmt(onlineRev)}"></div>
      <div style="width:${offlinePct}%;background:linear-gradient(90deg,var(--accent),#c0223d);transition:width .5s" title="অফলাইন POS: ${fmt(offlineRev)}"></div>
    </div>
    <div style="display:flex;gap:14px;flex-wrap:wrap">
      <div style="display:flex;align-items:center;gap:6px;font-size:12px">
        <span style="width:10px;height:10px;border-radius:3px;background:var(--info);display:inline-block;flex-shrink:0"></span>
        <span style="color:var(--text2)">🌐 অনলাইন</span>
        <span style="font-weight:700;color:var(--text)">${fmt(onlineRev)}</span>
        <span style="color:var(--text2)">(${onlinePct}%)</span>
      </div>
      <div style="display:flex;align-items:center;gap:6px;font-size:12px">
        <span style="width:10px;height:10px;border-radius:3px;background:var(--accent);display:inline-block;flex-shrink:0"></span>
        <span style="color:var(--text2)">🏪 POS</span>
        <span style="font-weight:700;color:var(--text)">${fmt(offlineRev)}</span>
        <span style="color:var(--text2)">(${offlinePct}%)</span>
      </div>
    </div>`;
}

// ══════════════════════════════════════
//  💹 SCHEDULED / TIMED DISCOUNT
// ══════════════════════════════════════
if(!DB.settings.scheduledDiscounts) DB.settings.scheduledDiscounts=[];

function renderScheduledDiscounts(){
  const tb=$('scheduledDiscBody');if(!tb)return;
  const list=DB.settings.scheduledDiscounts||[];
  const now=new Date();
  tb.innerHTML=list.length?list.map((d,i)=>{
    const start=new Date(d.startTime);const end=new Date(d.endTime);
    const active=now>=start&&now<=end;
    const ended=now>end;
    return`<tr>
      <td style="font-weight:600">${d.name}</td>
      <td><span class="badge badge-${d.type==='pct'?'info':'warn'}">${d.value}${d.type==='pct'?'%':'৳'}</span></td>
      <td style="font-size:11px">${start.toLocaleDateString('bn-BD')} ${start.toLocaleTimeString('bn-BD',{hour:'2-digit',minute:'2-digit'})}</td>
      <td style="font-size:11px">${end.toLocaleDateString('bn-BD')} ${end.toLocaleTimeString('bn-BD',{hour:'2-digit',minute:'2-digit'})}</td>
      <td><span class="badge badge-${active?'success':ended?'gray':'info'}">${active?'✓ সক্রিয়':ended?'শেষ':'⏳ অপেক্ষায়'}</span></td>
      <td><button class="btn btn-danger btn-sm" onclick="deleteScheduledDiscount(${i})">🗑️</button></td>
    </tr>`;}).join('')
  :'<tr><td colspan="6" style="text-align:center;color:var(--text2);padding:16px">কোনো scheduled discount নেই</td></tr>';
}
function openScheduledDiscountModal(){
  const now=new Date();
  const pad=n=>String(n).padStart(2,'0');
  const defaultStart=`${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}T${pad(now.getHours())}:00`;
  const endH=new Date(now.getTime()+2*3600000);
  const defaultEnd=`${endH.getFullYear()}-${pad(endH.getMonth()+1)}-${pad(endH.getDate())}T${pad(endH.getHours())}:00`;
  openModal('💹 নতুন Scheduled Discount',`
    <div class="form-group"><label>অফারের নাম *</label><input id="sd_name" placeholder="যেমন: রাত ৮টার অফার, দুপুর বিশেষ"></div>
    <div class="two-col">
      <div class="form-group"><label>ছাড়ের পরিমাণ *</label><input id="sd_val" type="number" min="0" placeholder="10"></div>
      <div class="form-group"><label>ধরন</label>
        <select id="sd_type" style="background:var(--card2);border:1px solid var(--border);color:var(--text);padding:8px;border-radius:8px;width:100%;font-family:inherit">
          <option value="pct">% শতাংশ</option>
          <option value="flat">৳ নির্দিষ্ট</option>
        </select>
      </div>
    </div>
    <div class="two-col">
      <div class="form-group"><label>শুরুর সময়</label><input id="sd_start" type="datetime-local" value="${defaultStart}"></div>
      <div class="form-group"><label>শেষের সময়</label><input id="sd_end" type="datetime-local" value="${defaultEnd}"></div>
    </div>
    <div style="font-size:11px;color:var(--text2);background:var(--card2);padding:8px 10px;border-radius:7px">
      💡 নির্ধারিত সময়ে POS-এ discount স্বয়ংক্রিয়ভাবে প্রয়োগ হবে
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-primary" onclick="saveScheduledDiscount()">💾 সেভ করুন</button>`);
}
function saveScheduledDiscount(){
  const name=($('sd_name')||{value:''}).value.trim();
  const val=parseFloat(($('sd_val')||{value:0}).value);
  const start=($('sd_start')||{value:''}).value;
  const end=($('sd_end')||{value:''}).value;
  if(!name||!val||!start||!end){toast('সব তথ্য পূরণ করুন','warn');return;}
  if(new Date(start)>=new Date(end)){toast('শেষের সময় শুরুর পরে হতে হবে','warn');return;}
  if(!DB.settings.scheduledDiscounts) DB.settings.scheduledDiscounts=[];
  DB.settings.scheduledDiscounts.push({id:`sd${uid()}`,name,value:val,type:$('sd_type').value,startTime:new Date(start).toISOString(),endTime:new Date(end).toISOString()});
  save(KEYS.settings,DB.settings);closeModal();renderScheduledDiscounts();
  toast('✅ Scheduled Discount সেভ হয়েছে');
}
function deleteScheduledDiscount(idx){
  confirm2('এই অফার মুছে ফেলবেন?',()=>{
    DB.settings.scheduledDiscounts.splice(idx,1);save(KEYS.settings,DB.settings);renderScheduledDiscounts();
    toast('মুছে ফেলা হয়েছে','warn');
  });
}
function checkScheduledDiscounts(){
  const now=new Date();
  const active=(DB.settings.scheduledDiscounts||[]).find(d=>now>=new Date(d.startTime)&&now<=new Date(d.endTime));
  const di=$('discInput');const dt=$('discType');
  if(active&&di&&dt&&!window._scheduledDiscApplied){
    di.value=active.value;dt.value=active.type;
    window._scheduledDiscApplied=active.id;
    updatePosTotals&&updatePosTotals();
    toast(`💹 "${active.name}" অফার চলছে — ${active.value}${active.type==='pct'?'%':'৳'} ছাড়`,'success');
    addNotif('💹 Scheduled Discount',`"${active.name}" — ${active.value}${active.type==='pct'?'%':'৳'} ছাড় চলছে`,'info');
  }else if(!active) window._scheduledDiscApplied=null;
}

// ══════════════════════════════════════
//  🔍 ADVANCED SEARCH WITH FILTERS
// ══════════════════════════════════════
function openAdvancedSearch(){
  const minPrice=Math.min(...DB.products.map(p=>p.price));
  const maxPrice=Math.max(...DB.products.map(p=>p.price));
  const catOpts=`<option value="">সব ক্যাটাগরি</option>`+DB.cats.map(c=>`<option value="${c.id}">${c.icon||''} ${c.name}</option>`).join('');
  openModal('🔍 Advanced Search',`
    <div class="form-group"><label>পণ্যের নাম / বারকোড</label><input id="as_q" placeholder="খুঁজুন..."></div>
    <div class="form-group"><label>ক্যাটাগরি</label>
      <select id="as_cat" style="background:var(--card2);border:1px solid var(--border);color:var(--text);padding:8px;border-radius:8px;width:100%;font-family:inherit">${catOpts}</select>
    </div>
    <div class="two-col">
      <div class="form-group"><label>সর্বনিম্ন দাম (৳)</label><input id="as_min" type="number" value="${minPrice}" min="0"></div>
      <div class="form-group"><label>সর্বোচ্চ দাম (৳)</label><input id="as_max" type="number" value="${maxPrice}"></div>
    </div>
    <div class="form-group"><label>স্টক ফিল্টার</label>
      <select id="as_stock" style="background:var(--card2);border:1px solid var(--border);color:var(--text);padding:8px;border-radius:8px;width:100%;font-family:inherit">
        <option value="all">সব</option>
        <option value="instock">স্টকে আছে</option>
        <option value="low">কম স্টক (৫ এর নিচে)</option>
        <option value="out">স্টক শেষ</option>
      </select>
    </div>
    <div class="form-group"><label>সাজানো</label>
      <select id="as_sort" style="background:var(--card2);border:1px solid var(--border);color:var(--text);padding:8px;border-radius:8px;width:100%;font-family:inherit">
        <option value="name_asc">নাম A→Z</option>
        <option value="name_desc">নাম Z→A</option>
        <option value="price_asc">দাম (কম→বেশি)</option>
        <option value="price_desc">দাম (বেশি→কম)</option>
        <option value="stock_asc">স্টক (কম→বেশি)</option>
        <option value="stock_desc">স্টক (বেশি→কম)</option>
      </select>
    </div>
    <div id="advSearchResults" style="max-height:260px;overflow-y:auto;margin-top:8px"></div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>
     <button class="btn btn-primary" onclick="runAdvancedSearch()">🔍 খুঁজুন</button>`);
  setTimeout(()=>{const qi=$('as_q');if(qi)qi.focus();},200);
}
function runAdvancedSearch(){
  const q=($('as_q')||{value:''}).value.toLowerCase();
  const cat=($('as_cat')||{value:''}).value;
  const minP=parseFloat(($('as_min')||{value:0}).value)||0;
  const maxP=parseFloat(($('as_max')||{value:Infinity}).value)||Infinity;
  const stock=($('as_stock')||{value:'all'}).value;
  const sort=($('as_sort')||{value:'name_asc'}).value;
  let results=DB.products.filter(p=>{
    if(q&&!p.name.toLowerCase().includes(q)&&!(p.barcode||'').toLowerCase().includes(q)) return false;
    if(cat&&p.cat!==cat) return false;
    if(p.price<minP||p.price>maxP) return false;
    if(stock==='instock'&&p.stock<1) return false;
    if(stock==='low'&&!isLowStock(p)) return false;
    if(stock==='out'&&p.stock>0) return false;
    return true;
  });
  const [field,dir]=sort.split('_');
  results.sort((a,b)=>{
    const av=field==='name'?a.name.localeCompare(b.name,undefined,{sensitivity:'base'}):a[field]-b[field];
    return dir==='asc'?av:-av;
  });
  const el=$('advSearchResults');if(!el)return;
  el.innerHTML=results.length?`
    <div style="font-size:12px;color:var(--text2);margin-bottom:8px">${results.length}টি ফলাফল</div>
    ${results.map(p=>`
      <div style="display:flex;align-items:center;gap:10px;background:var(--card2);border:1px solid var(--border);border-radius:8px;padding:9px 12px;margin-bottom:6px">
        <span style="font-size:20px;flex-shrink:0">${p.img?`<img src="${p.img}" style="width:28px;height:28px;border-radius:5px;object-fit:cover">`:(p.icon||'📦')}</span>
        <div style="flex:1;min-width:0">
          <div style="font-size:12px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${p.name}</div>
          <div style="font-size:10px;color:var(--text2)">স্টক: ${p.stock} ${p.unit||'পিস'}</div>
        </div>
        <div style="text-align:right;flex-shrink:0">
          <div style="font-weight:700;color:var(--accent2)">${fmt(p.price)}</div>
          <button class="btn btn-ghost btn-sm" style="font-size:10px;padding:2px 8px;margin-top:2px" onclick="closeModal();openProductModal('${p.id}')">✏️</button>
        </div>
      </div>`).join('')}
  `:'<div style="text-align:center;color:var(--text2);padding:20px">কোনো ফলাফল নেই</div>';
}

function logActivity(icon,title,detail=''){
  const by=currentStaff?currentStaff.name:(DB.adminUser||'Owner');
  DB.actLog.unshift({icon,title,detail,time:new Date().toISOString(),by});
  if(DB.actLog.length>50) DB.actLog=DB.actLog.slice(0,50);
  save(KEYS.actLog,DB.actLog);
}

// ══════════════════════════════════════
//  STAFF SALES PERFORMANCE REPORT
// ══════════════════════════════════════
function getStaffPerformance(){
  const map={};
  DB.sales.forEach(s=>{
    const key=s.staffId||'owner';
    const name=s.staffName||DB.adminUser||'Owner';
    if(!map[key]) map[key]={name,count:0,total:0};
    map[key].count++;
    map[key].total+=s.total;
  });
  return Object.values(map).sort((a,b)=>b.total-a.total);
}

// ══════════════════════════════════════
//  📝 EXTENDED STAFF PERFORMANCE (sales + target + attendance + leave)
// ══════════════════════════════════════
function getStaffPerformanceDetailed(){
  const thisMonth=today().slice(0,7);
  const targets=JSON.parse(localStorage.getItem('ss_staff_targets')||'{}');
  const staffList=[{id:'owner',name:DB.adminUser||'Owner'},...(DB.staff||[]).filter(s=>s.active!==false).map(s=>({id:s.id,name:s.name}))];
  return staffList.map(s=>{
    const monthSales=DB.sales.filter(x=>(x.staffId||'owner')===s.id&&localMonth(x.time)===thisMonth);
    const total=monthSales.reduce((a,x)=>a+x.total,0);
    const count=monthSales.length;
    const target=targets[s.id]||0;
    const targetPct=target>0?Math.min(999,(total/target)*100):null;
    const monthAtt=(DB.attendance||[]).filter(a=>a.staffId===s.id&&a.date.slice(0,7)===thisMonth);
    const lateCount=monthAtt.filter(a=>a.checkIn&&_attIsLate(a.checkIn,a.staffId)).length;
    const presentDays=monthAtt.length;
    const punctualityPct=presentDays>0?Math.round(((presentDays-lateCount)/presentDays)*100):null;
    const leaveDays=leaveBalanceThisYear(s.id);
    return{id:s.id,name:s.name,total,count,target,targetPct,presentDays,lateCount,punctualityPct,leaveDays};
  }).sort((a,b)=>b.total-a.total);
}
function showStaffPerformance(){
  const perf=getStaffPerformanceDetailed();
  const maxTotal=Math.max(...perf.map(p=>p.total),1);
  openModal('📝 স্টাফ পারফরম্যান্স রিপোর্ট (এই মাস)',`
    ${perf.length?perf.map((p,i)=>`
      <div style="background:var(--card2);border:1px solid var(--border);border-radius:10px;padding:12px;margin-bottom:10px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
          <span style="font-size:13px;font-weight:600;color:var(--text)">
            ${i===0?'🥇':i===1?'🥈':i===2?'🥉':'👤'} ${p.name}
          </span>
          <span style="font-size:12px;color:var(--text2)">${p.count}টি বিক্রয়</span>
        </div>
        <div style="background:var(--card);border-radius:99px;height:8px;overflow:hidden;margin-bottom:8px">
          <div style="background:linear-gradient(90deg,var(--accent),var(--accent2));height:100%;width:${(p.total/maxTotal)*100}%;border-radius:99px"></div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <span style="font-size:13px;font-weight:700;color:var(--accent2)">${fmt(p.total)}</span>
          ${p.targetPct!=null?`<span style="font-size:11px;font-weight:600;color:${p.targetPct>=100?'var(--success)':'var(--warning)'}">🎯 ${p.targetPct.toFixed(0)}% টার্গেট</span>`:''}
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;font-size:11px;color:var(--text2);border-top:1px solid var(--border);padding-top:8px">
          <span>🕒 উপস্থিতি: <b style="color:var(--text)">${p.presentDays} দিন</b></span>
          ${p.punctualityPct!=null?`<span>⏱️ সময়ানুবর্তিতা: <b style="color:${p.punctualityPct>=90?'var(--success)':p.punctualityPct>=70?'var(--warning)':'var(--danger)'}">${p.punctualityPct}%</b></span>`:''}
          <span>🏖️ ছুটি (এ বছর): <b style="color:var(--text)">${p.leaveDays} দিন</b></span>
        </div>
      </div>`).join('')
    :'<div style="text-align:center;color:var(--text2);padding:20px">কোনো স্টাফ ডেটা নেই</div>'}
  `,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>`);
}

