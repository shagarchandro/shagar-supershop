// ══════════════════════════════════════
//  STAFF MANAGEMENT (Multi-staff login)
// ══════════════════════════════════════
function renderStaffTable(){
  const tb=$('staffTableBody');if(!tb)return;
  const q=($('staffSearch')||{value:''}).value.toLowerCase();
  const list=(DB.staff||[]).filter(s=>!q||s.name.toLowerCase().includes(q)||s.username.toLowerCase().includes(q)||(s.phone||'').includes(q));
  tb.innerHTML=list.length?list.map((s,i)=>`<tr>
    <td style="font-weight:600;display:flex;align-items:center;gap:8px">
      <span style="width:30px;height:30px;border-radius:50%;background:var(--card2);display:flex;align-items:center;justify-content:center;font-size:15px;flex-shrink:0">${s.avatar||'👤'}</span>
      <span>${s.name}${s.commissionPct>0?`<br><span style="font-size:10px;color:var(--text2);font-weight:400">💰 কমিশন ${s.commissionPct}%</span>`:''}</span>
    </td>
    <td><code style="font-size:11px;color:var(--accent2)">${s.empCode||'—'}</code></td>
    <td class="hide-xs"><code style="font-size:11px;color:var(--text2)">${s.username}</code>${s.lastLogin?`<br><span style="font-size:9px;color:var(--text2)">শেষ লগইন: ${new Date(s.lastLogin).toLocaleDateString('bn-BD')}</span>`:'<br><span style="font-size:9px;color:var(--text2)">কখনো লগইন করেনি</span>'}</td>
    <td><span class="badge badge-info">${staffRoleLabel(s.role)}</span></td>
    <td><span class="badge badge-${s.active!==false?'success':'gray'}">${s.active!==false?'✓ সক্রিয়':'✕ নিষ্ক্রিয়'}</span></td>
    <td style="display:flex;gap:4px;flex-wrap:wrap">
      <button class="btn btn-info btn-sm" onclick="showStaffProfile('${s.id}')" title="প্রোফাইল দেখুন">👁️</button>
      <button class="btn btn-warn btn-sm" onclick="openStaffModal('${s.id}')">✏️</button>
      <button class="btn btn-ghost btn-sm" onclick="toggleStaffActive('${s.id}')" title="${s.active!==false?'নিষ্ক্রিয় করুন':'সক্রিয় করুন'}">${s.active!==false?'⏸️':'▶️'}</button>
      <button class="btn btn-danger btn-sm" onclick="deleteStaff('${s.id}')">🗑️</button>
    </td>
  </tr>`).join('')
  :`<tr><td colspan="6" style="text-align:center;color:var(--text2);padding:16px">${q?'কোনো স্টাফ পাওয়া যায়নি':'কোনো স্টাফ যোগ করা হয়নি'}</td></tr>`;
}
// ══════════════════════════════════════
//  👁️ STAFF PROFILE — 360° view (attendance, sales, leave, payroll in one place)
// ══════════════════════════════════════
const STAFF_AVATARS=['👤','👨','👩','🧑','👨‍💼','👩‍💼','🧑‍💼','👨‍🔧','👩‍🔧'];
function showStaffProfile(id){
  const s=(DB.staff||[]).find(x=>x.id===id);if(!s)return;
  const thisMonth=today().slice(0,7);
  const monthSales=(DB.sales||[]).filter(x=>(x.staffId||'owner')===id&&localMonth(x.time)===thisMonth);
  const salesTotal=monthSales.reduce((a,x)=>a+x.total,0);
  const monthAtt=(DB.attendance||[]).filter(a=>a.staffId===id&&a.date.slice(0,7)===thisMonth);
  const lateCount=monthAtt.filter(a=>a.checkIn&&_attIsLate(a.checkIn,a.staffId)).length;
  const leaveDays=leaveBalanceThisYear(id);
  const pendingLeave=(DB.leaves||[]).filter(l=>l.staffId===id&&l.status==='pending').length;
  const thisPayroll=(DB.payroll||[]).find(p=>p.staffId===id&&p.month===thisMonth);
  const todayShifts=(DB.settings.shiftRoster||[]).filter(r=>r.staffId===id&&new Date(r.date)>=new Date(today())).slice(0,3);
  const shiftTypes=DB.settings.shiftTypes||[];
  openModal(`👁️ স্টাফ প্রোফাইল — ${s.name}`,`
    <div style="display:flex;align-items:center;gap:12px;background:var(--card2);border:1px solid var(--border);border-radius:10px;padding:12px;margin-bottom:14px">
      <span style="width:52px;height:52px;border-radius:50%;background:var(--card);display:flex;align-items:center;justify-content:center;font-size:26px;flex-shrink:0">${s.avatar||'👤'}</span>
      <div style="flex:1">
        <div style="font-size:15px;font-weight:700;color:var(--text)">${s.name}</div>
        <div style="font-size:11px;color:var(--text2)">${staffRoleLabel(s.role)} ${s.empCode?`| আইডি: ${s.empCode}`:''} ${s.phone?`| 📞 ${s.phone}`:''}</div>
        <div style="font-size:10px;color:var(--text2)">যোগদান: ${s.created?new Date(s.created).toLocaleDateString('bn-BD'):'—'} ${s.lastLogin?`| শেষ লগইন: ${new Date(s.lastLogin).toLocaleDateString('bn-BD')} ${new Date(s.lastLogin).toLocaleTimeString('bn-BD',{hour:'2-digit',minute:'2-digit'})}`:''}</div>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:14px">
      <div style="background:var(--card2);border-radius:8px;padding:10px 12px"><div style="font-size:10px;color:var(--text2)">এই মাসের বিক্রয়</div><div style="font-size:15px;font-weight:800;color:var(--accent2)">${fmt(salesTotal)}</div><div style="font-size:10px;color:var(--text2)">${monthSales.length}টি বিল</div></div>
      <div style="background:var(--card2);border-radius:8px;padding:10px 12px"><div style="font-size:10px;color:var(--text2)">উপস্থিতি (এই মাসে)</div><div style="font-size:15px;font-weight:800">${monthAtt.length} দিন</div><div style="font-size:10px;color:${lateCount?'var(--warning)':'var(--text2)'}">${lateCount} দিন দেরি</div></div>
      <div style="background:var(--card2);border-radius:8px;padding:10px 12px"><div style="font-size:10px;color:var(--text2)">ছুটি (এ বছর)</div><div style="font-size:15px;font-weight:800">${leaveDays} দিন</div><div style="font-size:10px;color:${pendingLeave?'var(--warning)':'var(--text2)'}">${pendingLeave} পেন্ডিং</div></div>
      <div style="background:var(--card2);border-radius:8px;padding:10px 12px"><div style="font-size:10px;color:var(--text2)">এই মাসের বেতন</div><div style="font-size:15px;font-weight:800;color:${thisPayroll?.status==='paid'?'var(--success)':'var(--warning)'}">${thisPayroll?fmt(thisPayroll.amount):'তৈরি হয়নি'}</div><div style="font-size:10px;color:var(--text2)">${thisPayroll?(thisPayroll.status==='paid'?'পরিশোধিত ✓':'বাকি'):''}</div></div>
    </div>
    ${todayShifts.length?`
    <div style="font-size:11px;color:var(--text2);font-weight:600;margin-bottom:6px">🗓️ আসন্ন শিফট</div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
      ${todayShifts.map(sh=>{const t=shiftTypes.find(x=>x.id===sh.shiftTypeId);return `<span style="font-size:10px;background:${t?.color||'#888'}22;border:1px solid ${t?.color||'#888'}55;color:${t?.color||'inherit'};padding:3px 8px;border-radius:99px">${sh.date} — ${t?.name||''}</span>`;}).join('')}
    </div>`:''}
  `,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>
     <button class="btn btn-warn" onclick="closeModal();openStaffModal('${id}')">✏️ সম্পাদনা</button>`);
}

function openStaffModal(id){
  const s=id?(DB.staff||[]).find(x=>x.id===id):{};
  openModal(id?'✏️ স্টাফ সম্পাদনা':'➕ নতুন স্টাফ যোগ',`
    <div class="form-group"><label>অ্যাভাটার</label>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        ${STAFF_AVATARS.map(a=>`<span onclick="document.querySelectorAll('.av-pick').forEach(x=>x.style.borderColor='transparent');this.style.borderColor='var(--accent)';$('sf_avatar').value='${a}'" class="av-pick" style="width:36px;height:36px;border-radius:50%;background:var(--card2);display:flex;align-items:center;justify-content:center;font-size:18px;cursor:pointer;border:2px solid ${(s?.avatar||'👤')===a?'var(--accent)':'transparent'}">${a}</span>`).join('')}
      </div>
      <input type="hidden" id="sf_avatar" value="${s?.avatar||'👤'}">
    </div>
    <div class="form-group"><label>পূর্ণ নাম *</label><input id="sf_name" value="${s?.name||''}" placeholder="যেমন: করিম উদ্দিন"></div>
    <div class="two-col">
      <div class="form-group"><label>ইউজারনেম *</label><input id="sf_username" value="${s?.username||''}" placeholder="karim" autocomplete="off"></div>
      <div class="form-group"><label>ফোন (ঐচ্ছিক)</label><input id="sf_phone" value="${s?.phone||''}" placeholder="017XXXXXXXX"></div>
    </div>
    <div class="two-col">
      <div class="form-group"><label>মাসিক বেতন (৳)</label><input id="sf_salary" type="number" min="0" value="${s?.salary||''}" placeholder="যেমন: 15000"></div>
      <div class="form-group"><label>বিক্রয় কমিশন (%) <span style="color:var(--text2);font-weight:400">(ঐচ্ছিক)</span></label><input id="sf_commission" type="number" min="0" max="100" step="0.1" value="${s?.commissionPct||''}" placeholder="যেমন: 2"></div>
    </div>
    <div class="two-col">
      <div class="form-group"><label>পাসওয়ার্ড ${id?'(পরিবর্তন না করলে খালি রাখুন)':'*'}</label>
        <div class="pass-wrap"><input id="sf_pass" type="password" placeholder="${id?'অপরিবর্তিত রাখুন':'কমপক্ষে ৬ অক্ষর'}" autocomplete="new-password"><button class="pass-eye" type="button" onclick="togglePass('sf_pass',this)">👁️</button></div>
      </div>
      <div class="form-group"><label>রোল / ভূমিকা</label>
        <select id="sf_role">
          <option value="manager" ${s?.role==='manager'?'selected':''}>ম্যানেজার (সব দেখতে পারবে, সেটিংস ছাড়া)</option>
          <option value="cashier" ${s?.role==='cashier'?'selected':''}>ক্যাশিয়ার (POS, অর্ডার, বিক্রয়)</option>
          <option value="pos" ${(!s?.role||s?.role==='pos')?'selected':''}>POS অপারেটর (শুধু POS বিলিং)</option>
        </select>
      </div>
    </div>
    <div style="font-size:11px;color:var(--text2);background:var(--card2);padding:8px 10px;border-radius:7px">
      ℹ️ স্টাফ নিজের ইউজারনেম/পাসওয়ার্ড দিয়ে আলাদাভাবে লগইন করতে পারবে এবং রোল অনুযায়ী সীমিত অ্যাক্সেস পাবে।
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-primary" onclick="saveStaff('${id||''}')">💾 সেভ করুন</button>`);
}

function saveStaff(id){
  const name=$('sf_name').value.trim();
  const username=$('sf_username').value.trim();
  const phone=$('sf_phone').value.trim();
  const salary=parseFloat($('sf_salary').value)||0;
  const commissionPct=parseFloat($('sf_commission').value)||0;
  const avatar=($('sf_avatar')||{value:'👤'}).value||'👤';
  const pass=$('sf_pass').value;
  const role=$('sf_role').value;
  if(!name||!username){toast('নাম ও ইউজারনেম দিন','warn');return;}
  if(!DB.staff) DB.staff=[];
  // Check duplicate username (excluding self)
  if(DB.staff.find(s=>s.username===username&&s.id!==id)){toast('এই ইউজারনেম আগে থেকেই আছে','warn');return;}
  if(username==='admin'||username===DB.adminUser){toast('এই ইউজারনেম Owner-এর জন্য সংরক্ষিত','warn');return;}
  if(id){
    const s=DB.staff.find(x=>x.id===id);
    Object.assign(s,{name,username,phone,role,salary,commissionPct,avatar});
    if(pass){if(pass.length<6){toast('পাসওয়ার্ড কমপক্ষে ৬ অক্ষর','warn');return;}s.password=pass;}
  }else{
    if(!pass||pass.length<6){toast('পাসওয়ার্ড কমপক্ষে ৬ অক্ষর দিন','warn');return;}
    const seq=(DB.staff.reduce((max,s)=>{const n=parseInt((s.empCode||'').replace(/\D/g,''))||0;return Math.max(max,n);},0))+1;
    const empCode=`EMP-${String(seq).padStart(3,'0')}`;
    DB.staff.push({id:`st${uid()}`,empCode,name,username,phone,password:pass,role,salary,commissionPct,avatar,active:true,created:new Date().toISOString()});
  }
  save(KEYS.staff,DB.staff);
  closeModal();renderStaffTable();
  toast(id?'স্টাফ আপডেট হয়েছে ✅':'নতুন স্টাফ যোগ হয়েছে ✅');
  logActivity('👥','স্টাফ ব্যবস্থাপনা',`${name} — ${staffRoleLabel(role)}`);
}

function toggleStaffActive(id){
  const s=(DB.staff||[]).find(x=>x.id===id);if(!s)return;
  s.active=s.active===false?true:false;
  save(KEYS.staff,DB.staff);renderStaffTable();
  toast(s.active?'স্টাফ সক্রিয় করা হয়েছে':'স্টাফ নিষ্ক্রিয় করা হয়েছে','warn');
}

function deleteStaff(id){
  confirm2('এই স্টাফকে মুছে ফেলবেন?',()=>{
    DB.staff=(DB.staff||[]).filter(x=>x.id!==id);
    save(KEYS.staff,DB.staff);renderStaffTable();
    toast('স্টাফ মুছে ফেলা হয়েছে','warn');
  });
}

// ══════════════════════════════════════
//  STAFF ATTENDANCE
// ══════════════════════════════════════
function _attWhoAmI(){
  // Owner (no staff login) বা লগইনকৃত স্টাফ — উভয়ের জন্য একটা পরিচয় দেয়
  if(currentStaff) return {id:currentStaff.id, name:currentStaff.name};
  return {id:'owner', name:DB.adminUser||'Owner'};
}
function _attTodayKey(){
  const d=new Date();
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function _attFmtTime(iso){
  if(!iso) return '—';
  return new Date(iso).toLocaleTimeString('bn-BD',{hour:'2-digit',minute:'2-digit'});
}
function _attFmtDur(inIso,outIso){
  if(!inIso) return '—';
  const end=outIso?new Date(outIso):new Date();
  const ms=end-new Date(inIso);
  if(ms<0) return '—';
  if(!outIso&&ms>20*3600000) return '—'; // চেক-আউট ভুলে গেলে সময় অনন্ত বাড়তে থাকবে না
  const h=Math.floor(ms/3600000), m=Math.floor((ms%3600000)/60000);
  return `${h} ঘণ্টা ${m} মিনিট`;
}
function saveAttendanceRules(){
  DB.settings.expectedCheckIn=($('setExpectedCheckIn')||{value:'09:00'}).value;
  DB.settings.lateGraceMinutes=parseInt(($('setLateGrace')||{value:15}).value)||15;
  save(KEYS.settings,DB.settings);
  toast('🕒 হাজিরা নিয়ম সেভ হয়েছে');
}
function _attIsLate(checkInIso,staffId){
  let exp=DB.settings.expectedCheckIn||'09:00';
  let grace=DB.settings.lateGraceMinutes??15;
  try{const sh=staffId&&JSON.parse(localStorage.getItem('ss_att_shift')||'{}')[staffId];if(sh&&sh.in)exp=sh.in;}catch(e){}
  const [eh,em]=exp.split(':').map(Number);
  const d=new Date(checkInIso);
  const limitMinutes=eh*60+em+grace;
  const actualMinutes=d.getHours()*60+d.getMinutes();
  return actualMinutes>limitMinutes;
}
function openManualAttendanceModal(id){
  const rec=id?(DB.attendance||[]).find(a=>a.id===id):null;
  const staffOptions=[{id:'owner',name:DB.adminUser||'Owner'},...(DB.staff||[]).map(s=>({id:s.id,name:s.name}))];
  const dateVal=rec?rec.date:_attTodayKey();
  const hm=d=>String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
  const inTimeVal=rec?.checkIn?hm(new Date(rec.checkIn)):'09:00';
  const outTimeVal=rec?.checkOut?hm(new Date(rec.checkOut)):'';
  openModal(id?'✏️ হাজিরা এডিট করুন':'➕ ম্যানুয়াল হাজিরা এন্ট্রি',`
    <div class="form-group"><label>স্টাফ *</label>
      <select id="ma_staff" style="background:var(--card2);border:1px solid var(--border);color:var(--text);padding:8px;border-radius:8px;width:100%" ${id?'disabled':''}>
        ${staffOptions.map(s=>`<option value="${_esc(s.id)}" ${rec?.staffId===s.id?'selected':''}>${_esc(s.name)}</option>`).join('')}
      </select>
    </div>
    <div class="form-group"><label>তারিখ *</label><input id="ma_date" type="date" max="${_attTodayKey()}" value="${dateVal}"></div>
    <div class="two-col">
      <div class="form-group"><label>চেক-ইন সময় *</label><input id="ma_in" type="time" value="${inTimeVal}"></div>
      <div class="form-group"><label>চেক-আউট সময় (ঐচ্ছিক)</label><input id="ma_out" type="time" value="${outTimeVal}"></div>
    </div>
    <p style="font-size:11px;color:var(--text2);margin:-4px 0 8px">চেক-আউট সময় চেক-ইনের আগে হলে পরের দিনের ধরা হবে (রাতের শিফট)।</p>
    <div class="form-group"><label>নোট (ঐচ্ছিক)</label><input id="ma_note" value="${_esc(rec?.note||'')}" placeholder="যেমন: ম্যানুয়াল এন্ট্রি — নেট সমস্যার কারণে"></div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-primary" onclick="saveManualAttendance('${id||''}')">💾 সেভ করুন</button>`);
}
function saveManualAttendance(id){
  const staffId=($('ma_staff')||{value:'owner'}).value;
  const staffOptions=[{id:'owner',name:DB.adminUser||'Owner'},...(DB.staff||[]).map(s=>({id:s.id,name:s.name}))];
  const staffName=staffOptions.find(s=>s.id===staffId)?.name||'Unknown';
  const date=($('ma_date')||{value:''}).value;
  const inTime=($('ma_in')||{value:''}).value;
  const outTime=($('ma_out')||{value:''}).value;
  const note=($('ma_note')||{value:''}).value.trim();
  if(!date||!inTime){toast('তারিখ ও চেক-ইন সময় দিন','warn');return;}
  if(date>_attTodayKey()){toast('ভবিষ্যতের তারিখে হাজিরা দেওয়া যাবে না','warn');return;}
  const inD=new Date(`${date}T${inTime}:00`);
  if(isNaN(inD)){toast('সময় ঠিক নয়','warn');return;}
  let outD=null;
  if(outTime){outD=new Date(`${date}T${outTime}:00`);if(outD<=inD)outD.setDate(outD.getDate()+1);}
  if(outD&&outD-inD>20*3600000){toast('একটানা ২০ ঘণ্টার বেশি হতে পারে না — সময় আবার দেখুন','warn');return;}
  const checkIn=inD.toISOString(),checkOut=outD?outD.toISOString():null;
  if(!DB.attendance) DB.attendance=[];
  if(id){
    const rec=DB.attendance.find(a=>a.id===id);
    if(rec){rec.date=date;rec.checkIn=checkIn;rec.checkOut=checkOut;rec.note=note;}
  }else{
    const dup=DB.attendance.find(a=>a.staffId===staffId&&a.date===date);
    if(dup){toast('এই স্টাফের ওই তারিখে ইতিমধ্যে রেকর্ড আছে, এডিট করুন','warn');return;}
    DB.attendance.push({id:`att${uid()}`,staffId,staffName,date,checkIn,checkOut,note:note||'ম্যানুয়াল এন্ট্রি'});
  }
  save(KEYS.attendance,DB.attendance);
  closeModal();renderAttendance();
  toast(id?'✅ হাজিরা আপডেট হয়েছে':'✅ ম্যানুয়াল হাজিরা যোগ হয়েছে','success');
}
function staffCheckIn(){
  const who=_attWhoAmI();
  const today=_attTodayKey();
  if(!DB.attendance) DB.attendance=[];
  const existing=DB.attendance.find(a=>a.staffId===who.id&&a.date===today);
  if(existing){toast('আজকে ইতিমধ্যে চেক-ইন করা হয়েছে','warn');return;}
  const stale=DB.attendance.find(a=>a.staffId===who.id&&a.date<today&&!a.checkOut);
  DB.attendance.push({id:`att${uid()}`,staffId:who.id,staffName:who.name,date:today,checkIn:new Date().toISOString(),checkOut:null,note:''});
  save(KEYS.attendance,DB.attendance);
  toast(`✅ চেক-ইন সফল — ${who.name}`,'success');
  if(stale) setTimeout(()=>toast(`⚠️ ${stale.date} তারিখের চেক-আউট বাকি আছে — এডিট করে সময় দিন`,'warn'),1200);
  logActivity('🕒','চেক-ইন',`${who.name} — ${_attFmtTime(new Date().toISOString())}`);
  renderAttendance();
}
function staffCheckOut(){
  const who=_attWhoAmI();
  const today=_attTodayKey();
  const rec=(DB.attendance||[]).find(a=>a.staffId===who.id&&a.date===today)
    ||(DB.attendance||[]).filter(a=>a.staffId===who.id&&!a.checkOut&&a.checkIn&&(Date.now()-new Date(a.checkIn))<20*3600000).sort((a,b)=>b.checkIn.localeCompare(a.checkIn))[0]; // রাতের শিফট: গতকালের খোলা রেকর্ড
  if(!rec){toast('আগে চেক-ইন করুন','warn');return;}
  if(rec.checkOut){toast('আজকে ইতিমধ্যে চেক-আউট করা হয়েছে','warn');return;}
  rec.checkOut=new Date().toISOString();
  save(KEYS.attendance,DB.attendance);
  toast(`👋 চেক-আউট সফল — ${who.name}`,'success');
  logActivity('🕒','চেক-আউট',`${who.name} — ${_attFmtTime(rec.checkOut)}`);
  renderAttendance();
}
function deleteAttendance(id){
  confirm2('এই হাজিরা রেকর্ড মুছে ফেলবেন?',()=>{
    DB.attendance=(DB.attendance||[]).filter(x=>x.id!==id);
    save(KEYS.attendance,DB.attendance);
    renderAttendance();
    toast('রেকর্ড মুছে ফেলা হয়েছে','warn');
  });
}
function renderAttendance(){
  if(!DB.attendance) DB.attendance=[];
  const who=_attWhoAmI();
  const today=_attTodayKey();
  const todayRec=DB.attendance.find(a=>a.staffId===who.id&&a.date===today)
    ||DB.attendance.find(a=>a.staffId===who.id&&!a.checkOut&&a.checkIn&&a.date<today&&(Date.now()-new Date(a.checkIn))<20*3600000); // রাতের শিফট চলছে

  // Check-in/out box
  const statusEl=$('attStatusText'), btnsEl=$('attActionBtns');
  if(statusEl&&btnsEl){
    if(!todayRec){
      statusEl.textContent=`${who.name} — আজ এখনো চেক-ইন করেননি`;
      btnsEl.innerHTML=`<button class="btn btn-primary" onclick="staffCheckIn()">🟢 চেক-ইন করুন</button>`;
    }else if(!todayRec.checkOut){
      statusEl.textContent=`${who.name} — চেক-ইন: ${_attFmtTime(todayRec.checkIn)} (চলমান: ${_attFmtDur(todayRec.checkIn)})`;
      btnsEl.innerHTML=`<button class="btn btn-danger" onclick="staffCheckOut()">🔴 চেক-আউট করুন</button>`;
    }else{
      statusEl.textContent=`${who.name} — আজকের হাজিরা সম্পন্ন (${_attFmtDur(todayRec.checkIn,todayRec.checkOut)})`;
      btnsEl.innerHTML=`<span class="badge badge-success">✓ সম্পন্ন</span>`;
    }
  }

  // Staff filter dropdown (owner/manager only meaningfully useful, but harmless for all)
  const sf=$('attStaffFilter');
  if(sf&&sf.options.length<=1){
    const names=[...new Map((DB.staff||[]).map(s=>[s.id,s.name])).entries()];
    sf.innerHTML='<option value="">সব স্টাফ</option>'+names.map(([id,name])=>`<option value="${id}">${name}</option>`).join('')+'<option value="owner">Owner</option>';
  }

  // Filter records
  const from=$('attFrom')?.value, to=$('attTo')?.value, staffId=$('attStaffFilter')?.value;
  let list=[...DB.attendance];
  // Staff (non-manager/owner) শুধু নিজের রেকর্ড দেখবে
  const isRestricted=currentStaff&&!['manager'].includes(currentStaff.role);
  if(isRestricted) list=list.filter(a=>a.staffId===who.id);
  if(from) list=list.filter(a=>a.date>=from);
  if(to) list=list.filter(a=>a.date<=to);
  if(staffId) list=list.filter(a=>a.staffId===staffId);
  list.sort((a,b)=>b.date.localeCompare(a.date)||(b.checkIn||'').localeCompare(a.checkIn||''));

  // Stats
  const statsEl=$('attStats');
  if(statsEl){
    const presentToday=DB.attendance.filter(a=>a.date===today).length;
    const totalStaff=(DB.staff||[]).filter(s=>s.active!==false).length+1; // +1 owner
    const lateToday=DB.attendance.filter(a=>a.date===today&&a.checkIn&&_attIsLate(a.checkIn,a.staffId)).length;
    let totalHoursMs=0;
    list.forEach(a=>{if(a.checkIn&&a.checkOut) totalHoursMs+=(new Date(a.checkOut)-new Date(a.checkIn));});
    statsEl.innerHTML=`
      <div class="stat-card"><div style="font-size:22px;font-weight:800">${presentToday}/${totalStaff}</div><div style="font-size:12px;color:var(--text2)">আজ উপস্থিত</div></div>
      <div class="stat-card"><div style="font-size:22px;font-weight:800;color:${lateToday?'var(--warning)':'inherit'}">${lateToday}</div><div style="font-size:12px;color:var(--text2)">আজ দেরিতে এসেছেন</div></div>
      <div class="stat-card"><div style="font-size:22px;font-weight:800">${list.length}</div><div style="font-size:12px;color:var(--text2)">মোট রেকর্ড (ফিল্টার অনুযায়ী)</div></div>
      <div class="stat-card"><div style="font-size:22px;font-weight:800">${Math.round(totalHoursMs/3600000)} ঘণ্টা</div><div style="font-size:12px;color:var(--text2)">মোট কর্মঘণ্টা</div></div>
    `;
  }

  // Per-staff summary (for the currently filtered date range) — managers/owner only
  const summaryEl=$('attStaffSummary');
  if(summaryEl){
    if(isRestricted){
      summaryEl.innerHTML='';
    }else{
      const byStaff={};
      list.forEach(a=>{
        if(!byStaff[a.staffId]) byStaff[a.staffId]={name:a.staffName,present:0,late:0,hoursMs:0};
        byStaff[a.staffId].present++;
        if(a.checkIn&&_attIsLate(a.checkIn,a.staffId)) byStaff[a.staffId].late++;
        if(a.checkIn&&a.checkOut) byStaff[a.staffId].hoursMs+=(new Date(a.checkOut)-new Date(a.checkIn));
      });
      const rows=Object.values(byStaff).sort((a,b)=>b.present-a.present);
      summaryEl.innerHTML=rows.length?`
        <div class="section-title" style="margin-top:20px;font-size:13px">📊 স্টাফ-ভিত্তিক সারাংশ (নির্বাচিত সময়সীমা)</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px;margin-bottom:16px">
          ${rows.map(r=>`
            <div style="background:var(--card2);border:1px solid var(--border);border-radius:10px;padding:10px 12px">
              <div style="font-size:12px;font-weight:700;color:var(--text);margin-bottom:6px">${r.name}</div>
              <div style="font-size:11px;color:var(--text2)">🗓️ উপস্থিত: <b style="color:var(--text)">${r.present} দিন</b></div>
              <div style="font-size:11px;color:var(--text2)">⏰ দেরি: <b style="color:${r.late?'var(--warning)':'var(--text)'}">${r.late} দিন</b></div>
              <div style="font-size:11px;color:var(--text2)">⌛ কর্মঘণ্টা: <b style="color:var(--text)">${Math.round(r.hoursMs/3600000)} ঘণ্টা</b></div>
            </div>`).join('')}
        </div>`:'';
    }
  }

  // Table
  const tb=$('attendanceBody');
  if(!tb) return;
  tb.innerHTML=list.length?list.map(a=>{
    const late=a.checkIn&&_attIsLate(a.checkIn,a.staffId);
    return `<tr>
    <td style="font-weight:600">${a.staffName}</td>
    <td>${a.date}</td>
    <td>${_attFmtTime(a.checkIn)}${late?' <span class="badge badge-warn" style="font-size:9px">দেরি</span>':''}</td>
    <td>${a.checkOut?_attFmtTime(a.checkOut):(a.date===today?'<span class="badge badge-warn">চলমান</span>':'<span class="badge badge-danger">চেক-আউট বাকি</span>')}</td>
    <td>${_attFmtDur(a.checkIn,a.checkOut)}</td>
    <td class="hide-xs" style="font-size:11px;color:var(--text2)">${a.note||'—'}</td>
    <td style="display:flex;gap:4px">
      <button class="btn btn-warn btn-sm" onclick="openManualAttendanceModal('${a.id}')">✏️</button>
      <button class="btn btn-danger btn-sm" onclick="deleteAttendance('${a.id}')">🗑️</button>
    </td>
  </tr>`;
  }).join('')
  :'<tr><td colspan="7" style="text-align:center;color:var(--text2);padding:16px">কোনো হাজিরা রেকর্ড নেই</td></tr>';

  renderLeaveTable();
  renderShiftTable();
}
function exportAttendanceCSV(){
  if(!DB.attendance||!DB.attendance.length){toast('কোনো ডেটা নেই','warn');return;}
  const rows=[['তারিখ','স্টাফ','চেক-ইন','চেক-আউট','মোট সময়']];
  DB.attendance.forEach(a=>rows.push([a.date,a.staffName,_attFmtTime(a.checkIn),a.checkOut?_attFmtTime(a.checkOut):'চলমান',_attFmtDur(a.checkIn,a.checkOut)]));
  _exportRows(rows,{file:'Attendance-'+_attTodayKey(),title:'হাজিরা রিপোর্ট'});
}

