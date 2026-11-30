// ══════════════════════════════════════
//  STAFF LEAVE MANAGEMENT
// ══════════════════════════════════════
const LEAVE_TYPES={sick:'🤒 অসুস্থতাজনিত',casual:'🏠 নৈমিত্তিক',paid:'💰 পেইড লিভ',unpaid:'⛔ বিনা বেতনে',other:'📌 অন্যান্য'};
function _leaveDaysBetween(from,to){
  const a=new Date(from+'T00:00:00'), b=new Date(to+'T00:00:00');
  const diff=Math.round((b-a)/86400000)+1;
  return diff>0?diff:0;
}
function openLeaveModal(id){
  if(!DB.leaves) DB.leaves=[];
  const rec=id?DB.leaves.find(l=>l.id===id):null;
  const who=_attWhoAmI();
  const staffOptions=[{id:'owner',name:DB.adminUser||'Owner'},...(DB.staff||[]).map(s=>({id:s.id,name:s.name}))];
  const isRestricted=currentStaff&&!['manager'].includes(currentStaff.role);
  openModal(id?'✏️ ছুটির আবেদন এডিট':'🏖️ নতুন ছুটির আবেদন',`
    <div class="form-group"><label>স্টাফ *</label>
      <select id="lv_staff" style="background:var(--card2);border:1px solid var(--border);color:var(--text);padding:8px;border-radius:8px;width:100%" ${isRestricted?'disabled':''}>
        ${staffOptions.map(s=>`<option value="${s.id}" ${(rec?rec.staffId===s.id:who.id===s.id)?'selected':''}>${s.name}</option>`).join('')}
      </select>
    </div>
    <div class="two-col">
      <div class="form-group"><label>ছুটির ধরন *</label>
        <select id="lv_type" style="background:var(--card2);border:1px solid var(--border);color:var(--text);padding:8px;border-radius:8px;width:100%">
          ${Object.entries(LEAVE_TYPES).map(([k,v])=>`<option value="${k}" ${rec?.type===k?'selected':''}>${v}</option>`).join('')}
        </select>
      </div>
      <div class="form-group"><label>স্ট্যাটাস</label>
        <div style="padding:8px 0;font-size:12px;color:var(--text2)">${rec?leaveStatusBadge(rec.status):'⏳ নতুন আবেদন — অপেক্ষমাণ থাকবে'}</div>
      </div>
    </div>
    <div class="two-col">
      <div class="form-group"><label>শুরুর তারিখ *</label><input id="lv_from" type="date" value="${rec?.from||_attTodayKey()}"></div>
      <div class="form-group"><label>শেষ তারিখ *</label><input id="lv_to" type="date" value="${rec?.to||_attTodayKey()}"></div>
    </div>
    <div class="form-group"><label>কারণ</label><textarea id="lv_reason" rows="3" placeholder="ছুটির কারণ লিখুন...">${rec?.reason||''}</textarea></div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-primary" onclick="saveLeaveRequest('${id||''}')">💾 সেভ করুন</button>`);
}
function saveLeaveRequest(id){
  const staffId=($('lv_staff')||{value:'owner'}).value;
  const staffOptions=[{id:'owner',name:DB.adminUser||'Owner'},...(DB.staff||[]).map(s=>({id:s.id,name:s.name}))];
  const staffName=staffOptions.find(s=>s.id===staffId)?.name||'Unknown';
  const type=($('lv_type')||{value:'casual'}).value;
  const from=($('lv_from')||{value:''}).value;
  const to=($('lv_to')||{value:''}).value;
  const reason=($('lv_reason')||{value:''}).value.trim();
  if(!from||!to){toast('তারিখ দিন','warn');return;}
  if(to<from){toast('শেষ তারিখ শুরুর তারিখের আগে হতে পারবে না','warn');return;}
  const days=_leaveDaysBetween(from,to);
  if(!DB.leaves) DB.leaves=[];
  if(id){
    const rec=DB.leaves.find(l=>l.id===id);
    if(rec){Object.assign(rec,{staffId,staffName,type,from,to,days,reason});}
  }else{
    DB.leaves.unshift({id:`lv${uid()}`,staffId,staffName,type,from,to,days,reason,status:'pending',appliedDate:new Date().toISOString()});
  }
  save(KEYS.leaves,DB.leaves);
  closeModal();renderLeaveTable();
  toast(id?'✅ ছুটির আবেদন আপডেট হয়েছে':'✅ ছুটির আবেদন জমা হয়েছে','success');
  logActivity('🏖️','ছুটির আবেদন',`${staffName} — ${LEAVE_TYPES[type]||type} — ${days} দিন`);
}
// ══════════════════════════════════════
//  🗓️ SHIFT SCHEDULING
// ══════════════════════════════════════
if(!DB.settings.shiftTypes) DB.settings.shiftTypes=[
  {id:'sh_morning',name:'সকাল',start:'09:00',end:'17:00',color:'#748ffc'},
  {id:'sh_evening',name:'সন্ধ্যা',start:'17:00',end:'22:00',color:'#f7c948'}
];
if(!DB.settings.shiftRoster) DB.settings.shiftRoster=[];
let _shiftWeekStart=(()=>{const d=new Date();d.setDate(d.getDate()-d.getDay());d.setHours(0,0,0,0);return d;})();
function _shiftDateKey(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function changeShiftWeek(delta){
  _shiftWeekStart=new Date(_shiftWeekStart.getFullYear(),_shiftWeekStart.getMonth(),_shiftWeekStart.getDate()+delta*7);
  renderShiftTable();
}
function openShiftTypeModal(){
  const types=DB.settings.shiftTypes||[];
  openModal('⚙️ শিফট টাইপ পরিচালনা',`
    <div id="shiftTypesList">
      ${types.map((t,i)=>`
        <div style="display:flex;align-items:center;gap:8px;background:var(--card2);border-radius:8px;padding:8px 10px;margin-bottom:6px">
          <span style="width:10px;height:10px;border-radius:50%;background:${t.color};flex-shrink:0"></span>
          <span style="flex:1;font-size:12px;font-weight:600">${t.name} <span style="color:var(--text2);font-weight:400">(${t.start}–${t.end})</span></span>
          <button class="btn btn-danger btn-sm" onclick="deleteShiftType('${t.id}')">🗑️</button>
        </div>`).join('')||'<div style="text-align:center;color:var(--text2);font-size:12px;padding:8px">কোনো শিফট টাইপ নেই</div>'}
    </div>
    <div class="section-title" style="margin-top:14px;font-size:12px">➕ নতুন শিফট টাইপ</div>
    <div class="form-group"><label>নাম *</label><input id="sht_name" placeholder="যেমন: নাইট শিফট"></div>
    <div class="two-col">
      <div class="form-group"><label>শুরু সময়</label><input id="sht_start" type="time" value="09:00"></div>
      <div class="form-group"><label>শেষ সময়</label><input id="sht_end" type="time" value="17:00"></div>
    </div>
    <div class="form-group"><label>রঙ</label><input id="sht_color" type="color" value="#00d4a8" style="width:60px;height:34px;padding:2px;border-radius:6px;cursor:pointer"></div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>
     <button class="btn btn-primary" onclick="saveShiftType()">💾 যোগ করুন</button>`);
}
function saveShiftType(){
  const name=($('sht_name')||{value:''}).value.trim();
  const start=($('sht_start')||{value:'09:00'}).value;
  const end=($('sht_end')||{value:'17:00'}).value;
  const color=($('sht_color')||{value:'#00d4a8'}).value;
  if(!name){toast('নাম দিন','warn');return;}
  if(!DB.settings.shiftTypes) DB.settings.shiftTypes=[];
  DB.settings.shiftTypes.push({id:`sh${uid()}`,name,start,end,color});
  save(KEYS.settings,DB.settings);
  closeModal();openShiftTypeModal();
  toast('✅ শিফট টাইপ যোগ হয়েছে','success');
}
function deleteShiftType(id){
  confirm2('এই শিফট টাইপ মুছে ফেলবেন? এর সাথে যুক্ত সব শিডিউলও মুছে যাবে।',()=>{
    DB.settings.shiftTypes=(DB.settings.shiftTypes||[]).filter(t=>t.id!==id);
    DB.settings.shiftRoster=(DB.settings.shiftRoster||[]).filter(r=>r.shiftTypeId!==id);
    save(KEYS.settings,DB.settings);
    closeModal();openShiftTypeModal();
    renderShiftTable();
  });
}
function openShiftAssignModal(presetStaffId,presetDate){
  const staffOptions=[{id:'owner',name:DB.adminUser||'Owner'},...(DB.staff||[]).map(s=>({id:s.id,name:s.name}))];
  const types=DB.settings.shiftTypes||[];
  if(!types.length){toast('আগে একটি শিফট টাইপ যোগ করুন','warn');openShiftTypeModal();return;}
  openModal('➕ শিফট বরাদ্দ করুন',`
    <div class="form-group"><label>স্টাফ *</label>
      <select id="sa_staff" style="background:var(--card2);border:1px solid var(--border);color:var(--text);padding:8px;border-radius:8px;width:100%">
        ${staffOptions.map(s=>`<option value="${s.id}" ${presetStaffId===s.id?'selected':''}>${s.name}</option>`).join('')}
      </select>
    </div>
    <div class="two-col">
      <div class="form-group"><label>তারিখ *</label><input id="sa_date" type="date" value="${presetDate||_attTodayKey()}"></div>
      <div class="form-group"><label>শিফট *</label>
        <select id="sa_type" style="background:var(--card2);border:1px solid var(--border);color:var(--text);padding:8px;border-radius:8px;width:100%">
          ${types.map(t=>`<option value="${t.id}">${t.name} (${t.start}–${t.end})</option>`).join('')}
        </select>
      </div>
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-primary" onclick="saveShiftAssignment()">💾 বরাদ্দ করুন</button>`);
}
function saveShiftAssignment(){
  const staffId=($('sa_staff')||{value:'owner'}).value;
  const staffOptions=[{id:'owner',name:DB.adminUser||'Owner'},...(DB.staff||[]).map(s=>({id:s.id,name:s.name}))];
  const staffName=staffOptions.find(s=>s.id===staffId)?.name||'Unknown';
  const date=($('sa_date')||{value:''}).value;
  const shiftTypeId=($('sa_type')||{value:''}).value;
  if(!date||!shiftTypeId){toast('তারিখ ও শিফট নির্বাচন করুন','warn');return;}
  if(!DB.settings.shiftRoster) DB.settings.shiftRoster=[];
  const dup=DB.settings.shiftRoster.find(r=>r.staffId===staffId&&r.date===date&&r.shiftTypeId===shiftTypeId);
  if(dup){toast('এই স্টাফের এই শিফট ইতিমধ্যে বরাদ্দ আছে','warn');return;}
  DB.settings.shiftRoster.push({id:`sr${uid()}`,staffId,staffName,date,shiftTypeId});
  save(KEYS.settings,DB.settings);
  closeModal();renderShiftTable();
  toast('✅ শিফট বরাদ্দ হয়েছে','success');
  logActivity('🗓️','শিফট বরাদ্দ',`${staffName} — ${date}`);
}
function deleteShiftAssignment(id){
  DB.settings.shiftRoster=(DB.settings.shiftRoster||[]).filter(r=>r.id!==id);
  save(KEYS.settings,DB.settings);
  renderShiftTable();
  toast('শিফট বরাদ্দ মুছে ফেলা হয়েছে','warn');
}
function renderShiftTable(){
  const head=$('shiftTableHead'),body=$('shiftTableBody');
  if(!head||!body) return;
  const days=[];
  for(let i=0;i<7;i++){const d=new Date(_shiftWeekStart.getFullYear(),_shiftWeekStart.getMonth(),_shiftWeekStart.getDate()+i);days.push(d);}
  const dows=['রবি','সোম','মঙ্গল','বুধ','বৃহ','শুক্র','শনি'];
  const lbl=$('shiftWeekLabel');
  if(lbl) lbl.textContent=`${days[0].toLocaleDateString('bn-BD')} — ${days[6].toLocaleDateString('bn-BD')}`;
  head.innerHTML=`<th>স্টাফ</th>`+days.map((d,i)=>`<th style="font-size:10px">${dows[i]}<br>${d.getDate()}/${d.getMonth()+1}</th>`).join('');
  const staffList=[{id:'owner',name:DB.adminUser||'Owner'},...(DB.staff||[]).filter(s=>s.active!==false).map(s=>({id:s.id,name:s.name}))];
  const types=DB.settings.shiftTypes||[];
  const roster=DB.settings.shiftRoster||[];
  body.innerHTML=staffList.map(s=>{
    const cells=days.map(d=>{
      const dk=_shiftDateKey(d);
      const assigns=roster.filter(r=>r.staffId===s.id&&r.date===dk);
      const content=assigns.map(a=>{
        const t=types.find(x=>x.id===a.shiftTypeId);
        if(!t) return '';
        return `<span style="display:inline-flex;align-items:center;gap:3px;background:${t.color}22;border:1px solid ${t.color}55;color:${t.color};font-size:9px;font-weight:700;padding:2px 5px;border-radius:6px;margin:1px;cursor:pointer" onclick="deleteShiftAssignment('${a.id}')" title="মুছতে ক্লিক করুন">${t.name}</span>`;
      }).join('');
      return `<td style="text-align:center;cursor:pointer;min-width:70px" onclick="openShiftAssignModal('${s.id}','${dk}')">${content||'<span style="color:var(--text2);font-size:14px">+</span>'}</td>`;
    }).join('');
    return `<tr><td style="font-weight:600;font-size:12px">${s.name}</td>${cells}</tr>`;
  }).join('')||'<tr><td colspan="8" style="text-align:center;color:var(--text2);padding:16px">কোনো স্টাফ নেই</td></tr>';
}
function decideLeave(id,status){
  if(currentStaff&&currentStaff.role!=='manager'){toast('⛔ শুধুমাত্র ম্যানেজার/মালিক ছুটি অনুমোদন করতে পারবেন','warn');return;}
  const rec=(DB.leaves||[]).find(l=>l.id===id);if(!rec)return;
  const who=_attWhoAmI();
  rec.status=status;
  rec.decidedBy=who.name;
  rec.decidedDate=new Date().toISOString();
  save(KEYS.leaves,DB.leaves);
  renderLeaveTable();
  toast(status==='approved'?'✅ ছুটি অনুমোদিত হয়েছে':'❌ ছুটি বাতিল করা হয়েছে',status==='approved'?'success':'warn');
  logActivity('🏖️','ছুটি সিদ্ধান্ত',`${rec.staffName} — ${status==='approved'?'অনুমোদিত':'বাতিল'} (${who.name})`);
  addNotif(status==='approved'?'✅ ছুটি অনুমোদিত':'❌ ছুটি বাতিল',`${rec.staffName}-এর ${rec.days} দিনের ছুটি ${status==='approved'?'অনুমোদন':'বাতিল'} করা হয়েছে`,status==='approved'?'success':'warn');
}
function deleteLeaveRequest(id){
  confirm2('এই ছুটির আবেদন মুছে ফেলবেন?',()=>{
    DB.leaves=(DB.leaves||[]).filter(l=>l.id!==id);
    save(KEYS.leaves,DB.leaves);
    renderLeaveTable();
    toast('মুছে ফেলা হয়েছে','warn');
  });
}
function leaveStatusBadge(status){
  const m={pending:'<span class="badge badge-warn">⏳ অপেক্ষমাণ</span>',approved:'<span class="badge badge-success">✅ অনুমোদিত</span>',rejected:'<span class="badge badge-danger">❌ বাতিল</span>'};
  return m[status]||m.pending;
}
function leaveBalanceThisYear(staffId){
  const year=new Date().getFullYear();
  return (DB.leaves||[]).filter(l=>l.staffId===staffId&&l.status==='approved'&&l.from&&l.from.startsWith(String(year))).reduce((s,l)=>s+l.days,0);
}
function renderLeaveTable(){
  if(!DB.leaves) DB.leaves=[];
  const who=_attWhoAmI();

  // Staff filter dropdown
  const sf=$('leaveStaffFilter');
  if(sf&&sf.options.length<=1){
    const names=[...new Map((DB.staff||[]).map(s=>[s.id,s.name])).entries()];
    sf.innerHTML='<option value="">সব স্টাফ</option>'+names.map(([id,name])=>`<option value="${id}">${name}</option>`).join('')+'<option value="owner">Owner</option>';
  }

  const statusF=$('leaveStatusFilter')?.value, staffF=$('leaveStaffFilter')?.value;
  let list=[...DB.leaves];
  const isRestricted=currentStaff&&!['manager'].includes(currentStaff.role);
  if(isRestricted) list=list.filter(l=>l.staffId===who.id);
  if(statusF) list=list.filter(l=>l.status===statusF);
  if(staffF) list=list.filter(l=>l.staffId===staffF);
  list.sort((a,b)=>new Date(b.appliedDate)-new Date(a.appliedDate));

  // Stats
  const statsEl=$('leaveStats');
  if(statsEl){
    const pending=DB.leaves.filter(l=>l.status==='pending').length;
    const approvedThisYear=DB.leaves.filter(l=>l.status==='approved'&&l.from&&l.from.startsWith(String(new Date().getFullYear()))).reduce((s,l)=>s+l.days,0);
    const myBalance=leaveBalanceThisYear(who.id);
    statsEl.innerHTML=`
      <div class="stat-card"><div style="font-size:22px;font-weight:800;color:${pending?'var(--warning)':'inherit'}">${pending}</div><div style="font-size:12px;color:var(--text2)">অপেক্ষমাণ আবেদন</div></div>
      <div class="stat-card"><div style="font-size:22px;font-weight:800">${approvedThisYear}</div><div style="font-size:12px;color:var(--text2)">এ বছর মোট অনুমোদিত ছুটি (দিন)</div></div>
      <div class="stat-card"><div style="font-size:22px;font-weight:800">${myBalance}</div><div style="font-size:12px;color:var(--text2)">${who.name} — এ বছর নেওয়া ছুটি</div></div>
    `;
  }

  const canDecide=!currentStaff||currentStaff.role==='manager';
  const tb=$('leaveTableBody');
  if(!tb) return;
  tb.innerHTML=list.length?list.map(l=>`<tr>
    <td style="font-weight:600">${l.staffName}</td>
    <td style="font-size:12px">${LEAVE_TYPES[l.type]||l.type}</td>
    <td>${l.from}</td>
    <td>${l.to}</td>
    <td style="text-align:center">${l.days}</td>
    <td class="hide-xs" style="font-size:11px;color:var(--text2)">${l.reason||'—'}</td>
    <td>${leaveStatusBadge(l.status)}</td>
    <td style="display:flex;gap:4px;flex-wrap:wrap">
      ${l.status==='pending'&&canDecide?`<button class="btn btn-success btn-sm" onclick="decideLeave('${l.id}','approved')" title="অনুমোদন">✅</button><button class="btn btn-danger btn-sm" onclick="decideLeave('${l.id}','rejected')" title="বাতিল">❌</button>`:''}
      ${l.status==='pending'?`<button class="btn btn-warn btn-sm" onclick="openLeaveModal('${l.id}')">✏️</button>`:''}
      <button class="btn btn-danger btn-sm" onclick="deleteLeaveRequest('${l.id}')">🗑️</button>
    </td>
  </tr>`).join('')
  :'<tr><td colspan="8" style="text-align:center;color:var(--text2);padding:16px">কোনো ছুটির আবেদন নেই</td></tr>';
}

// ══════════════════════════════════════
//  STAFF PAYROLL
// ══════════════════════════════════════
function _payrollCurMonth(){
  const d=new Date();
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
}
function generatePayrollForMonth(){
  const month=($('payrollMonth')?.value)||_payrollCurMonth();
  if(!DB.payroll) DB.payroll=[];
  if(!DB.settings.advances) DB.settings.advances=[];
  const staffList=[...(DB.staff||[]).filter(s=>s.active!==false).map(s=>({id:s.id,name:s.name,salary:s.salary||0,commissionPct:s.commissionPct||0}))];
  let added=0;
  staffList.forEach(s=>{
    if(!s.salary) return; // বেতন সেট করা না থাকলে স্কিপ
    const exists=DB.payroll.find(p=>p.staffId===s.id&&p.month===month);
    if(!exists){
      const commission=s.commissionPct>0?Math.round((DB.sales||[]).filter(x=>(x.staffId||'owner')===s.id&&x.time.slice(0,7)===month).reduce((sum,x)=>sum+x.total,0)*s.commissionPct/100):0;
      // Pending (undeducted) advances for this staff get auto-applied as deduction
      const pendingAdv=DB.settings.advances.filter(a=>a.staffId===s.id&&!a.deducted);
      const advTotal=pendingAdv.reduce((sum,a)=>sum+a.amount,0);
      pendingAdv.forEach(a=>{a.deducted=true;a.deductedMonth=month;});
      DB.payroll.push({id:`pr${uid()}`,staffId:s.id,staffName:s.name,month,baseAmount:s.salary,bonus:commission,deduction:advTotal,amount:Math.max(0,s.salary+commission-advTotal),status:'due',paidDate:null,commissionAmt:commission,advanceDeducted:advTotal});
      added++;
    }
  });
  save(KEYS.payroll,DB.payroll);
  save(KEYS.settings,DB.settings);
  toast(added?`✅ ${added} জন স্টাফের বেতন এন্ট্রি তৈরি হয়েছে (কমিশন ও অগ্রিম সমন্বয়সহ)`:'এই মাসের এন্ট্রি ইতিমধ্যে আছে','success');
  renderPayroll();
}
function bulkMarkPayrollPaid(){
  const dueList=(DB.payroll||[]).filter(p=>p.status!=='paid');
  if(!dueList.length){toast('কোনো বাকি বেতন নেই','warn');return;}
  confirm2(`${dueList.length}টি বাকি বেতন এন্ট্রি একসাথে পরিশোধিত মার্ক করবেন? (মোট ${fmt(dueList.reduce((s,p)=>s+p.amount,0))})`,()=>{
    dueList.forEach(p=>{
      p.status='paid';p.paidDate=new Date().toISOString();
      if(!DB.expenses) DB.expenses=[];
      DB.expenses.push({id:`e${uid()}`,title:`বেতন — ${p.staffName} (${p.month})`,cat:'Salary',amount:p.amount,date:new Date().toISOString().slice(0,10)});
    });
    save(KEYS.payroll,DB.payroll);save(KEYS.expenses,DB.expenses);
    logActivity('💵','বাল্ক বেতন পরিশোধ',`${dueList.length}টি এন্ট্রি পরিশোধিত`);
    renderPayroll();
    toast(`✅ ${dueList.length}টি বেতন পরিশোধিত মার্ক হয়েছে`,'success');
  });
}

// ══════════════════════════════════════
//  💰 SALARY ADVANCE / LOAN
// ══════════════════════════════════════
function openAdvanceModal(){
  const staffOptions=(DB.staff||[]).filter(s=>s.active!==false).map(s=>({id:s.id,name:s.name}));
  if(!staffOptions.length){toast('আগে স্টাফ যোগ করুন','warn');return;}
  openModal('💰 অগ্রিম বেতন দিন',`
    <div class="form-group"><label>স্টাফ *</label>
      <select id="adv_staff" style="background:var(--card2);border:1px solid var(--border);color:var(--text);padding:8px;border-radius:8px;width:100%">
        ${staffOptions.map(s=>`<option value="${s.id}">${s.name}</option>`).join('')}
      </select>
    </div>
    <div class="form-group"><label>পরিমাণ (৳) *</label><input id="adv_amt" type="number" min="1"></div>
    <div class="form-group"><label>নোট (ঐচ্ছিক)</label><input id="adv_note" placeholder="যেমন: পারিবারিক প্রয়োজনে"></div>
    <div style="font-size:11px;color:var(--text2);background:var(--card2);padding:8px 10px;border-radius:7px">
      ℹ️ এই পরিমাণ পরবর্তী মাসের বেতন তৈরি করার সময় স্বয়ংক্রিয়ভাবে কর্তন হিসেবে যুক্ত হয়ে যাবে।
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-primary" onclick="saveAdvance()">💾 দিন</button>`);
}
function saveAdvance(){
  const staffId=($('adv_staff')||{value:''}).value;
  const amount=parseFloat(($('adv_amt')||{value:0}).value)||0;
  const note=($('adv_note')||{value:''}).value.trim();
  const staffName=(DB.staff||[]).find(s=>s.id===staffId)?.name||'';
  if(!staffId||amount<=0){toast('স্টাফ ও সঠিক পরিমাণ দিন','warn');return;}
  if(!DB.settings.advances) DB.settings.advances=[];
  DB.settings.advances.unshift({id:`adv${uid()}`,staffId,staffName,amount,note,date:new Date().toISOString(),deducted:false,deductedMonth:null});
  save(KEYS.settings,DB.settings);
  // Also log to expenses so cash-out is reflected immediately
  if(!DB.expenses) DB.expenses=[];
  DB.expenses.push({id:`e${uid()}`,title:`অগ্রিম বেতন — ${staffName}`,cat:'Salary Advance',amount,date:today()});
  save(KEYS.expenses,DB.expenses);
  closeModal();renderAdvanceTable();
  toast(`✅ ${staffName}-কে ${fmt(amount)} অগ্রিম দেওয়া হয়েছে`,'success');
  logActivity('💰','অগ্রিম বেতন',`${staffName} — ${fmt(amount)}`);
}
function deleteAdvance(id){
  confirm2('এই অগ্রিম এন্ট্রি মুছে ফেলবেন?',()=>{
    DB.settings.advances=(DB.settings.advances||[]).filter(a=>a.id!==id);
    save(KEYS.settings,DB.settings);
    renderAdvanceTable();
    toast('মুছে ফেলা হয়েছে','warn');
  });
}
function renderAdvanceTable(){
  const tb=$('advanceTableBody');if(!tb)return;
  const list=DB.settings.advances||[];
  tb.innerHTML=list.length?list.map(a=>`<tr>
    <td style="font-weight:600">${a.staffName}</td>
    <td>${fmt(a.amount)}</td>
    <td class="hide-xs" style="font-size:11px;color:var(--text2)">${new Date(a.date).toLocaleDateString('bn-BD')}</td>
    <td class="hide-xs" style="font-size:11px;color:var(--text2)">${a.note||'—'}</td>
    <td>${a.deducted?`<span class="badge badge-success">✓ কর্তিত (${a.deductedMonth})</span>`:'<span class="badge badge-warn">⏳ বকেয়া</span>'}</td>
    <td>${!a.deducted?`<button class="btn btn-danger btn-sm" onclick="deleteAdvance('${a.id}')">🗑️</button>`:'—'}</td>
  </tr>`).join('')
  :'<tr><td colspan="6" style="text-align:center;color:var(--text2);padding:16px">কোনো অগ্রিম বেতন এন্ট্রি নেই</td></tr>';
}
function openAdjustPayrollModal(id){
  const p=(DB.payroll||[]).find(x=>x.id===id);if(!p)return;
  const base=p.baseAmount??p.amount;
  openModal(`⚙️ বেতন সমন্বয় — ${p.staffName} (${p.month})`,`
    <div class="form-group"><label>মূল বেতন</label><input id="pa_base" type="number" value="${base}" min="0"></div>
    <div class="two-col">
      <div class="form-group"><label>➕ বোনাস (৳)</label><input id="pa_bonus" type="number" value="${p.bonus||0}" min="0"></div>
      <div class="form-group"><label>➖ কর্তন (৳)</label><input id="pa_deduction" type="number" value="${p.deduction||0}" min="0"></div>
    </div>
    <div style="background:var(--card2);border-radius:8px;padding:10px 12px;font-size:13px;margin-top:6px">
      নিট বেতন: <b id="pa_net_preview" style="color:var(--accent)">${fmt(base+(p.bonus||0)-(p.deduction||0))}</b>
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-primary" onclick="saveAdjustedPayroll('${id}')">💾 সেভ করুন</button>`);
  ['pa_base','pa_bonus','pa_deduction'].forEach(fid=>{
    $(fid).addEventListener('input',()=>{
      const b=parseFloat($('pa_base').value)||0, bo=parseFloat($('pa_bonus').value)||0, d=parseFloat($('pa_deduction').value)||0;
      $('pa_net_preview').textContent=fmt(b+bo-d);
    });
  });
}
function saveAdjustedPayroll(id){
  const p=(DB.payroll||[]).find(x=>x.id===id);if(!p)return;
  const base=parseFloat($('pa_base').value)||0;
  const bonus=parseFloat($('pa_bonus').value)||0;
  const deduction=parseFloat($('pa_deduction').value)||0;
  p.baseAmount=base;p.bonus=bonus;p.deduction=deduction;p.amount=Math.max(0,base+bonus-deduction);
  save(KEYS.payroll,DB.payroll);
  closeModal();renderPayroll();
  toast('✅ বেতন সমন্বয় সেভ হয়েছে','success');
}
function _buildPayslipHTML(p){
  const s=DB.settings;
  const base=p.baseAmount??p.amount;
  const bonus=p.bonus||0, deduction=p.deduction||0;
  const [y,m]=p.month.split('-').map(Number);
  const monthStart=`${p.month}-01`, monthEnd=`${p.month}-31`;
  const daysPresent=(DB.attendance||[]).filter(a=>a.staffId===p.staffId&&a.date>=monthStart&&a.date<=monthEnd).length;
  const monthNames=['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
  const monthLabel=`${monthNames[m-1]} ${y}`;
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Payslip — ${p.staffName} — ${p.month}</title>
  <style>
  *{margin:0;padding:0;box-sizing:border-box}
  @page{size:A4;margin:15mm}
  body{font-family:Arial,sans-serif;font-size:13px;color:#1a2639;padding:10px}
  .top{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #e94560;padding-bottom:14px;margin-bottom:18px}
  .shop-name{font-size:22px;font-weight:900;color:#e94560}
  .shop-info{font-size:11px;color:#666;margin-top:4px}
  .payslip-label{font-size:20px;font-weight:900;text-align:right}
  .payslip-sub{font-size:11px;color:#888;text-align:right;margin-top:4px}
  .info-box{background:#f8fafc;border:1px solid #e2eaf4;border-radius:8px;padding:14px;margin-bottom:18px;display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .info-item span{color:#888;font-size:11px;display:block}
  .info-item b{font-size:13px}
  table{width:100%;border-collapse:collapse;margin-bottom:18px}
  th{background:#1a2639;color:#fff;padding:9px;text-align:left;font-size:11px}
  td{padding:9px;border-bottom:1px solid #eee;font-size:13px}
  .net-row td{font-weight:900;font-size:16px;border-top:2px solid #1a2639;color:#e94560}
  .sign-row{display:flex;justify-content:space-between;margin-top:60px}
  .sign-line{border-top:1px solid #999;width:160px;text-align:center;padding-top:6px;font-size:11px;color:#666}
  </style></head><body>
  <div class="top">
    <div><div class="shop-name">${s.name||'SuperShop'}</div><div class="shop-info">${s.addr||''}<br>📞 ${s.phone||''}</div></div>
    <div><div class="payslip-label">বেতন স্লিপ / PAYSLIP</div><div class="payslip-sub">মাস: ${monthLabel}<br>তৈরি: ${new Date().toLocaleDateString('bn-BD')}</div></div>
  </div>
  <div class="info-box">
    <div class="info-item"><span>স্টাফের নাম</span><b>${p.staffName}</b></div>
    <div class="info-item"><span>মাস</span><b>${monthLabel}</b></div>
    <div class="info-item"><span>উপস্থিতি (এই মাসে)</span><b>${daysPresent} দিন</b></div>
    <div class="info-item"><span>স্ট্যাটাস</span><b>${p.status==='paid'?'পরিশোধিত ✓':'বাকি'}</b></div>
  </div>
  <table>
    <thead><tr><th>বিবরণ</th><th style="text-align:right">পরিমাণ</th></tr></thead>
    <tbody>
      <tr><td>মূল বেতন</td><td style="text-align:right">${fmt(base)}</td></tr>
      ${bonus>0?`<tr><td>➕ ${p.commissionAmt>0?'বিক্রয় কমিশন + বোনাস':'বোনাস'}</td><td style="text-align:right;color:#00b48c">+${fmt(bonus)}</td></tr>`:''}
      ${deduction>0?`<tr><td>➖ কর্তন${p.advanceDeducted>0?' (অগ্রিম বেতন সমন্বয়সহ)':''}</td><td style="text-align:right;color:#e94560">-${fmt(deduction)}</td></tr>`:''}
      <tr class="net-row"><td>নিট বেতন (Net Pay)</td><td style="text-align:right">${fmt(p.amount)}</td></tr>
    </tbody>
  </table>
  <div class="sign-row">
    <div class="sign-line">স্টাফের স্বাক্ষর</div>
    <div class="sign-line">কর্তৃপক্ষের স্বাক্ষর</div>
  </div>
  </body></html>`;
}
function printPayslip(id){
  const p=(DB.payroll||[]).find(x=>x.id===id);if(!p)return;
  const html=_buildPayslipHTML(p).replace('</body></html>','<script>window.addEventListener("load",()=>{window.print();});<\/script></body></html>');
  try{
    const blob=new Blob([html],{type:'text/html;charset=utf-8'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;a.target='_blank';a.rel='noopener';
    document.body.appendChild(a);a.click();
    setTimeout(()=>{try{document.body.removeChild(a);}catch(e){}URL.revokeObjectURL(url);},2000);
    toast('🧾 পেস্লিপ খুলছে — প্রিন্ট ডায়ালগ ব্যবহার করুন');
  }catch(e){toast('পেস্লিপ তৈরি করতে সমস্যা হয়েছে','danger');}
}
function downloadPayslipPDF(id){
  const p=(DB.payroll||[]).find(x=>x.id===id);if(!p)return;
  const html=_buildPayslipHTML(p);
  exportHtmlToPDF(html,`Payslip-${p.staffName}-${p.month}.pdf`,{landscape:false});
}
function markPayrollPaid(id){
  const p=(DB.payroll||[]).find(x=>x.id===id);if(!p)return;
  if(p.status==='paid'){toast('ইতিমধ্যে পরিশোধ করা হয়েছে','warn');return;}
  p.status='paid';p.paidDate=new Date().toISOString();
  save(KEYS.payroll,DB.payroll);
  // Expenses-এও যোগ হবে হিসাবের সামঞ্জস্যের জন্য
  if(!DB.expenses) DB.expenses=[];
  DB.expenses.push({id:`e${uid()}`,title:`বেতন — ${p.staffName} (${p.month})`,cat:'Salary',amount:p.amount,date:new Date().toISOString().slice(0,10)});
  save(KEYS.expenses,DB.expenses);
  toast(`✅ ${p.staffName}-এর বেতন পরিশোধ হয়েছে`,'success');
  logActivity('💵','বেতন পরিশোধ',`${p.staffName} — ${fmt(p.amount)} (${p.month})`);
  renderPayroll();
}
function deletePayrollEntry(id){
  confirm2('এই বেতন এন্ট্রি মুছে ফেলবেন?',()=>{
    DB.payroll=(DB.payroll||[]).filter(x=>x.id!==id);
    save(KEYS.payroll,DB.payroll);
    renderPayroll();
    toast('এন্ট্রি মুছে ফেলা হয়েছে','warn');
  });
}
function renderPayroll(){
  if(!DB.payroll) DB.payroll=[];
  const mEl=$('payrollMonth');
  if(mEl&&!mEl.value) mEl.value=_payrollCurMonth();
  const month=mEl?.value||_payrollCurMonth();
  const list=DB.payroll.filter(p=>p.month===month).sort((a,b)=>a.staffName.localeCompare(b.staffName));

  const statsEl=$('payrollStats');
  if(statsEl){
    const total=list.reduce((s,p)=>s+p.amount,0);
    const paid=list.filter(p=>p.status==='paid').reduce((s,p)=>s+p.amount,0);
    const due=total-paid;
    const bonusTotal=list.reduce((s,p)=>s+(p.bonus||0),0);
    statsEl.innerHTML=`
      <div class="stat-card"><div style="font-size:22px;font-weight:800">${fmt(total)}</div><div style="font-size:12px;color:var(--text2)">এই মাসের মোট বেতন</div></div>
      <div class="stat-card"><div style="font-size:22px;font-weight:800;color:var(--success)">${fmt(paid)}</div><div style="font-size:12px;color:var(--text2)">পরিশোধিত</div></div>
      <div class="stat-card"><div style="font-size:22px;font-weight:800;color:var(--danger)">${fmt(due)}</div><div style="font-size:12px;color:var(--text2)">বাকি</div></div>
      <div class="stat-card"><div style="font-size:22px;font-weight:800;color:var(--info)">${fmt(bonusTotal)}</div><div style="font-size:12px;color:var(--text2)">মোট বোনাস</div></div>
    `;
  }
  const tb=$('payrollBody');
  if(!tb) return;
  tb.innerHTML=list.length?list.map(p=>{
    const hasBonusDeduction=(p.bonus||0)>0||(p.deduction||0)>0;
    return `<tr>
    <td style="font-weight:600">${p.staffName}</td>
    <td>${p.month}</td>
    <td>${fmt(p.amount)}${hasBonusDeduction?`<div style="font-size:10px;color:var(--text2)">${p.bonus?`+${fmt(p.bonus)} বোনাস `:''}${p.deduction?`-${fmt(p.deduction)} কর্তন`:''}</div>`:''}</td>
    <td>${p.status==='paid'?'<span class="badge badge-success">পরিশোধিত</span>':'<span class="badge badge-warn">বাকি</span>'}</td>
    <td class="hide-xs" style="font-size:11px;color:var(--text2)">${p.paidDate?new Date(p.paidDate).toLocaleDateString('bn-BD'):'—'}</td>
    <td style="display:flex;gap:6px;flex-wrap:wrap">
      ${p.status!=='paid'?`<button class="btn btn-warn btn-sm" onclick="openAdjustPayrollModal('${p.id}')" title="বোনাস/কর্তন যোগ করুন">⚙️</button>`:''}
      <button class="btn btn-info btn-sm" onclick="printPayslip('${p.id}')" title="পেস্লিপ প্রিন্ট">🧾</button>
      <button class="btn btn-info btn-sm" onclick="downloadPayslipPDF('${p.id}')" title="PDF ডাউনলোড">📥</button>
      ${p.status!=='paid'?`<button class="btn btn-success btn-sm" onclick="markPayrollPaid('${p.id}')">✅ পরিশোধ করুন</button>`:''}
      <button class="btn btn-danger btn-sm" onclick="deletePayrollEntry('${p.id}')">🗑️</button>
    </td>
  </tr>`;
  }).join('')
  :'<tr><td colspan="6" style="text-align:center;color:var(--text2);padding:16px">এই মাসের কোনো বেতন এন্ট্রি নেই — "এই মাসের বেতন তৈরি করুন" চাপুন</td></tr>';
  renderAdvanceTable();
}
function exportPayrollCSV(){
  const month=$('payrollMonth')?.value||_payrollCurMonth();
  const list=DB.payroll.filter(p=>p.month===month);
  if(!list.length){toast('কোনো ডেটা নেই','warn');return;}
  const rows=[['স্টাফ','মাস','বেতন','স্ট্যাটাস','পরিশোধের তারিখ']];
  list.forEach(p=>rows.push([p.staffName,p.month,p.amount,p.status==='paid'?'পরিশোধিত':'বাকি',p.paidDate?new Date(p.paidDate).toLocaleDateString('bn-BD'):'']));
  const csv=rows.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob=new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;a.download=`Payroll-${month}.csv`;
  document.body.appendChild(a);a.click();
  setTimeout(()=>{document.body.removeChild(a);URL.revokeObjectURL(url);},1000);
  toast('📥 CSV ডাউনলোড হচ্ছে...','success');
}

