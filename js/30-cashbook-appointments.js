// ══════════════════════════════════════
//  💸 CASHBOOK
// ══════════════════════════════════════
const CB_KEY='ss_cashbook';
function getCashbookEntries(){
  try{return JSON.parse(localStorage.getItem(CB_KEY)||'[]').map(e=>e.time?{...e,date:localDate(e.time)}:e);}catch(e){return[];}
}
function saveCashbookEntries(entries){
  localStorage.setItem(CB_KEY,JSON.stringify(entries));
}
function cbShiftDate(days){
  const el=$('cbDate');
  const cur=el.value||today();
  const d=new Date(cur);d.setDate(d.getDate()+days);
  el.value=localDate(d);
  renderCashbook();
}
function openCashbookMonthlySummary(){
  const monthKey=($('cbDate')||{value:today()}).value.slice(0,7);
  const all=getCashbookEntries();
  const daysInMonth=new Date(+monthKey.slice(0,4),+monthKey.slice(5,7),0).getDate();
  let rows='',totalIn=0,totalOut=0;
  for(let d=1;d<=daysInMonth;d++){
    const dateStr=`${monthKey}-${String(d).padStart(2,'0')}`;
    const dayEntries=all.filter(e=>e.date===dateStr);
    const posIncome=DB.sales.filter(s=>localDate(s.time)===dateStr).reduce((s,x)=>s+(x.paidAmount||x.total),0);
    const inAmt=dayEntries.filter(e=>e.type==='in').reduce((s,e)=>s+e.amount,0)+posIncome;
    const outAmt=dayEntries.filter(e=>e.type==='out').reduce((s,e)=>s+e.amount,0);
    if(inAmt===0&&outAmt===0) continue;
    totalIn+=inAmt;totalOut+=outAmt;
    const net=inAmt-outAmt;
    rows+=`<tr>
      <td>${dateStr}</td>
      <td style="color:var(--success)">${fmt(inAmt)}</td>
      <td style="color:var(--danger)">${fmt(outAmt)}</td>
      <td style="font-weight:700;color:${net>=0?'var(--success)':'var(--danger)'}">${fmt(net)}</td>
      <td><button class="btn btn-ghost btn-sm" onclick="closeModal();$('cbDate').value='${dateStr}';renderCashbook()">👁️ দেখুন</button></td>
    </tr>`;
  }
  const monthNames=['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
  const [y,m]=monthKey.split('-').map(Number);
  openModal(`📊 মাসিক সারাংশ — ${monthNames[m-1]} ${y}`,`
    <div style="background:var(--card2);border-radius:9px;padding:10px 12px;margin-bottom:12px;display:flex;justify-content:space-between;font-size:13px">
      <span>মোট আয়: <b style="color:var(--success)">${fmt(totalIn)}</b></span>
      <span>মোট ব্যয়: <b style="color:var(--danger)">${fmt(totalOut)}</b></span>
      <span>নিট: <b style="color:${totalIn-totalOut>=0?'var(--success)':'var(--danger)'}">${fmt(totalIn-totalOut)}</b></span>
    </div>
    <div class="table-wrap" style="max-height:320px;overflow-y:auto"><table>
      <thead><tr><th>তারিখ</th><th>আয়</th><th>ব্যয়</th><th>নিট</th><th></th></tr></thead>
      <tbody>${rows||'<tr><td colspan="5" style="text-align:center;color:var(--text2);padding:16px">এই মাসে কোনো লেনদেন নেই</td></tr>'}</tbody>
    </table></div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ করুন</button>`);
}
function renderCashbook(){
  const dateFilter=($('cbDate')||{value:''}).value||today();
  const typeFilter=($('cbFilter')||{value:'all'}).value;
  const q=($('cbSearch')||{value:''}).value.toLowerCase();
  const all=getCashbookEntries();
  let entries=all.filter(e=>e.date===dateFilter);
  if(typeFilter!=='all') entries=entries.filter(e=>e.type===typeFilter);
  if(q) entries=entries.filter(e=>e.desc.toLowerCase().includes(q));

  // Stats
  const dayEntries=all.filter(e=>e.date===dateFilter);
  const totalIn=dayEntries.filter(e=>e.type==='in').reduce((s,e)=>s+e.amount,0);
  const totalOut=dayEntries.filter(e=>e.type==='out').reduce((s,e)=>s+e.amount,0);
  // Add today's POS sales as income
  const posIncome=DB.sales.filter(s=>localDate(s.time)===dateFilter).reduce((s,x)=>s+(x.paidAmount||x.total),0);
  const netBalance=totalIn+posIncome-totalOut;

  $('cashbookStats').innerHTML=`
    <div class="stat-card s1"><div class="icon">💰</div><div class="value">${fmt(totalIn+posIncome)}</div><div class="label">মোট আয়</div><div class="sub">POS: ${fmt(posIncome)} | অন্যান্য: ${fmt(totalIn)}</div></div>
    <div class="stat-card s4"><div class="icon">💸</div><div class="value">${fmt(totalOut)}</div><div class="label">মোট ব্যয়</div></div>
    <div class="stat-card s1" style="border-color:${netBalance>=0?'var(--success)':'var(--danger)'}"><div class="icon">${netBalance>=0?'📈':'📉'}</div><div class="value" style="color:${netBalance>=0?'var(--success)':'var(--danger)'}">${fmt(Math.abs(netBalance))}</div><div class="label">নিট ${netBalance>=0?'উদ্বৃত্ত':'ঘাটতি'}</div></div>
  `;

  // Running balance
  let balance=0;
  const rows=[
    // POS auto entries
    ...DB.sales.filter(s=>localDate(s.time)===dateFilter).map(s=>({
      id:'pos_'+s.id,type:'in',amount:s.paidAmount||s.total,
      desc:`POS বিক্রয় — ${s.id} (${s.custName})`,
      time:s.time,auto:true
    })),
    ...entries
  ].sort((a,b)=>new Date(a.time)-new Date(b.time));

  $('cashbookBody').innerHTML=rows.length?rows.map(e=>{
    if(e.type==='in') balance+=e.amount;
    else balance-=e.amount;
    return`<tr>
      <td style="font-size:11px;color:var(--text2)">${new Date(e.time).toLocaleTimeString('bn-BD',{hour:'2-digit',minute:'2-digit'})}</td>
      <td>${e.desc}${e.auto?`<span class="badge badge-info" style="margin-left:6px;font-size:9px">POS Auto</span>`:''}</td>
      <td><span class="badge badge-${e.type==='in'?'success':'danger'}">${e.type==='in'?'💰 আয়':'💸 ব্যয়'}</span></td>
      <td style="color:${e.type==='in'?'var(--success)':'var(--danger)'};font-weight:700">${e.type==='in'?'+':'-'}${fmt(e.amount)}</td>
      <td style="font-weight:600">${fmt(balance)}</td>
      <td>${e.auto?'—':`<button class="btn btn-danger btn-sm" onclick="deleteCashbookEntry('${e.id}')">🗑️</button>`}</td>
    </tr>`;
  }).join('')
  :'<tr><td colspan="6" style="text-align:center;color:var(--text2);padding:24px">এই তারিখে কোনো এন্ট্রি নেই</td></tr>';
}
function openCashbookEntryModal(){
  openModal('💸 নতুন ক্যাশ এন্ট্রি',`
    <div class="two-col">
      <div class="form-group"><label>ধরন</label>
        <select id="cb_type" style="background:var(--card2);border:1px solid var(--border);color:var(--text);padding:8px;border-radius:8px;width:100%;font-family:inherit">
          <option value="in">💰 আয় (Income)</option>
          <option value="out">💸 ব্যয় (Expense)</option>
        </select>
      </div>
      <div class="form-group"><label>পরিমাণ (৳)</label><input id="cb_amount" type="number" min="0" placeholder="0.00"></div>
    </div>
    <div class="form-group"><label>বিবরণ</label><input id="cb_desc" placeholder="যেমন: ভাড়া, বেতন, বিবিধ আয়..."></div>
    <div class="form-group"><label>তারিখ ও সময়</label><input id="cb_time" type="datetime-local" value="${localDateTime(new Date())}"></div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-primary" onclick="saveCashbookEntry()">💾 সেভ করুন</button>`);
}
function saveCashbookEntry(){
  const type=($('cb_type')||{value:'in'}).value;
  const amount=parseFloat(($('cb_amount')||{value:0}).value)||0;
  const desc=($('cb_desc')||{value:''}).value.trim();
  const time=($('cb_time')||{value:''}).value;
  if(!amount||!desc){toast('পরিমাণ ও বিবরণ দিন','warn');return;}
  const entries=getCashbookEntries();
  const t=time?new Date(time).toISOString():new Date().toISOString();
  entries.push({id:`cb${uid()}`,type,amount,desc,time:t,date:localDate(t)});
  saveCashbookEntries(entries);
  closeModal();renderCashbook();
  toast(`✅ ${type==='in'?'আয়':'ব্যয়'} এন্ট্রি যোগ হয়েছে`);
  logActivity('💸',`ক্যাশবুক ${type==='in'?'আয়':'ব্যয়'}`,`${desc} — ${fmt(amount)}`);
}
function deleteCashbookEntry(id){
  confirm2('এই এন্ট্রি মুছে ফেলবেন?',()=>{
    const entries=getCashbookEntries().filter(e=>e.id!==id);
    saveCashbookEntries(entries);renderCashbook();
    toast('মুছে ফেলা হয়েছে','warn');
  });
}
function exportCashbookCSV(){
  const dateFilter=($('cbDate')||{value:''}).value||today();
  const entries=getCashbookEntries().filter(e=>e.date===dateFilter);
  const posEntries=DB.sales.filter(s=>localDate(s.time)===dateFilter).map(s=>({
    type:'in',amount:s.paidAmount||s.total,desc:`POS — ${s.id}`,time:s.time
  }));
  const all=[...posEntries,...entries].sort((a,b)=>new Date(a.time)-new Date(b.time));
  if(!all.length){toast('এই তারিখে কোনো লেনদেন নেই','warn');return;}
  const rows=[['সময়','বিবরণ','আয়','ব্যয়'],...all.map(e=>[
    new Date(e.time).toLocaleTimeString('bn-BD',{hour:'numeric',minute:'2-digit'}),e.desc,
    e.type==='in'?(+e.amount||0).toFixed(2):'',e.type==='in'?'':(+e.amount||0).toFixed(2)
  ])];
  _exportRows(rows,{file:`Cashbook-${dateFilter}`,title:`ক্যাশবুক — ${dateFilter}`,sum:['আয়','ব্যয়']});
}

// ══════════════════════════════════════
//  📆 APPOINTMENT SCHEDULER
// ══════════════════════════════════════
const APPT_KEY='ss_appointments';
function getAppointments(){
  try{return JSON.parse(localStorage.getItem(APPT_KEY)||'[]');}catch(e){return[];}
}
function saveAppointments(list){localStorage.setItem(APPT_KEY,JSON.stringify(list));}
function renderAppointments(){
  const dateFilter=($('apptDate')||{value:''}).value||today();
  const statusFilter=($('apptStatus')||{value:'all'}).value;
  const all=getAppointments();
  // Calendar strip — 7 days
  const strip=$('apptCalendarStrip');
  if(strip){
    strip.innerHTML=Array.from({length:7},(_,i)=>{
      const d=new Date();d.setDate(d.getDate()+i-1);
      const ds=localDate(d);
      const cnt=all.filter(a=>a.date===ds).length;
      const isSelected=ds===dateFilter;
      return`<div onclick="$('apptDate').value='${ds}';renderAppointments()" style="flex-shrink:0;width:54px;background:${isSelected?'var(--accent)':'var(--card2)'};border:1.5px solid ${isSelected?'var(--accent)':'var(--border)'};border-radius:12px;padding:8px 4px;text-align:center;cursor:pointer;transition:var(--transition)">
        <div style="font-size:10px;color:${isSelected?'rgba(255,255,255,.8)':'var(--text2)'}">${['রবি','সোম','মঙ্গল','বুধ','বৃহ','শুক্র','শনি'][d.getDay()]}</div>
        <div style="font-size:16px;font-weight:700;color:${isSelected?'#fff':'var(--text)'}">${d.getDate()}</div>
        ${cnt>0?`<div style="background:${isSelected?'rgba(255,255,255,.3)':'var(--accent)'};color:#fff;border-radius:99px;font-size:9px;padding:1px 5px;margin-top:2px">${cnt}</div>`:''}
      </div>`;
    }).join('');
  }
  let list=all.filter(a=>a.date===dateFilter);
  if(statusFilter!=='all') list=list.filter(a=>a.status===statusFilter);
  list.sort((a,b)=>a.time.localeCompare(b.time));
  const statusIcons={pending:'⏳',confirmed:'✅',done:'✔️',cancelled:'❌'};
  const statusBadges={pending:'badge-warn',confirmed:'badge-success',done:'badge-info',cancelled:'badge-danger'};
  $('appointmentsBody').innerHTML=list.length?list.map(a=>`<tr>
    <td style="font-weight:600;color:var(--accent2)">${a.time}</td>
    <td><b>${a.custName}</b>${a.phone?`<br><span style="font-size:11px;color:var(--text2)">📞 ${a.phone}</span>`:''}</td>
    <td>${a.service||'—'}</td>
    <td><span class="badge ${statusBadges[a.status]||'badge-gray'}">${statusIcons[a.status]||''} ${a.status==='pending'?'অপেক্ষমান':a.status==='confirmed'?'নিশ্চিত':a.status==='done'?'সম্পন্ন':'বাতিল'}</span></td>
    <td style="font-size:12px;color:var(--text2)">${a.note||'—'}</td>
    <td style="display:flex;gap:4px">
      ${a.status==='pending'?`<button class="btn btn-ghost btn-sm" onclick="updateApptStatus('${a.id}','confirmed')" title="নিশ্চিত করুন">✅</button>`:''}
      ${a.status!=='done'&&a.status!=='cancelled'?`<button class="btn btn-ghost btn-sm" onclick="updateApptStatus('${a.id}','done')" title="সম্পন্ন">✔️</button>`:''}
      ${a.status!=='cancelled'&&a.status!=='done'?`<button class="btn btn-ghost btn-sm" onclick="updateApptStatus('${a.id}','cancelled')" title="বাতিল করুন">❌</button>`:''}
      <button class="btn btn-warn btn-sm" onclick="openApptModal('${a.id}')" title="সম্পাদনা">✏️</button>
      <button class="btn btn-whatsapp btn-sm" onclick="apptWhatsApp('${a.id}')" title="WhatsApp রিমাইন্ডার">📱</button>
      <button class="btn btn-danger btn-sm" onclick="deleteAppt('${a.id}')">🗑️</button>
    </td>
  </tr>`).join('')
  :'<tr><td colspan="6" style="text-align:center;color:var(--text2);padding:24px">এই তারিখে কোনো অ্যাপয়েন্টমেন্ট নেই</td></tr>';
}
function openApptModal(id){
  const a=id?getAppointments().find(x=>x.id===id):{};
  openModal(id?'অ্যাপয়েন্টমেন্ট সম্পাদনা':'📆 নতুন অ্যাপয়েন্টমেন্ট',`
    <div class="two-col">
      <div class="form-group"><label>কাস্টমার নাম *</label><input id="ap_name" value="${a?.custName||''}"></div>
      <div class="form-group"><label>ফোন</label><input id="ap_phone" value="${a?.phone||''}"></div>
    </div>
    <div class="two-col">
      <div class="form-group"><label>তারিখ *</label><input id="ap_date" type="date" value="${a?.date||today()}"></div>
      <div class="form-group"><label>সময় *</label><input id="ap_time" type="time" value="${a?.time||'10:00'}"></div>
    </div>
    <div class="form-group"><label>সেবার ধরন</label><input id="ap_service" value="${a?.service||''}" placeholder="যেমন: হেয়ারকাট, ম্যাসাজ, ডাক্তার"></div>
    <div class="form-group"><label>নোট</label><input id="ap_note" value="${a?.note||''}" placeholder="ঐচ্ছিক তথ্য"></div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-primary" onclick="saveAppt('${id||''}')">💾 সেভ করুন</button>`);
}
function saveAppt(id){
  const name=($('ap_name')||{value:''}).value.trim();
  const date=($('ap_date')||{value:''}).value;
  const time=($('ap_time')||{value:''}).value;
  if(!name||!date||!time){toast('নাম, তারিখ ও সময় দিন','warn');return;}
  const list=getAppointments();
  const fields={custName:name,phone:($('ap_phone')||{value:''}).value,date,time,service:($('ap_service')||{value:''}).value,note:($('ap_note')||{value:''}).value};
  if(id){
    const idx=list.findIndex(x=>x.id===id);
    if(idx>=0) list[idx]={...list[idx],...fields}; // status/createdAt preserved as-is
  }else{
    list.push({id:`ap${uid()}`,...fields,status:'pending',createdAt:new Date().toISOString()});
  }
  saveAppointments(list);closeModal();renderAppointments();
  toast('📆 অ্যাপয়েন্টমেন্ট সেভ হয়েছে ✅');
  logActivity('📆','নতুন অ্যাপয়েন্টমেন্ট',`${name} — ${date} ${time}`);
}
function updateApptStatus(id,status){
  const list=getAppointments();
  const a=list.find(x=>x.id===id);
  if(a){a.status=status;saveAppointments(list);renderAppointments();
    toast(`✅ স্ট্যাটাস: ${status==='confirmed'?'নিশ্চিত':status==='done'?'সম্পন্ন':'আপডেট'}`);}
}
function deleteAppt(id){
  confirm2('এই অ্যাপয়েন্টমেন্ট মুছে ফেলবেন?',()=>{
    saveAppointments(getAppointments().filter(x=>x.id!==id));
    renderAppointments();toast('মুছে ফেলা হয়েছে','warn');
  });
}
function apptWhatsApp(id){
  const a=getAppointments().find(x=>x.id===id);if(!a||!a.phone)return;
  const shop=DB.settings.name||'SuperShop';
  const msg=`📆 *${shop} — অ্যাপয়েন্টমেন্ট রিমাইন্ডার*\n\nপ্রিয় ${a.custName},\n\nআপনার অ্যাপয়েন্টমেন্ট:\n📅 তারিখ: ${new Date(a.date).toLocaleDateString('bn-BD')}\n⏰ সময়: ${a.time}\n${a.service?'💼 সেবা: '+a.service+'\n':''}\nঅনুগ্রহ করে সময়মতো আসুন।\n\n${DB.settings.phone?'📞 '+DB.settings.phone:''}`;
  window.open(`https://wa.me/${waNumber(a.phone)}?text=${encodeURIComponent(msg)}`,'_blank');
}
// Check upcoming appointments and show reminder
function checkApptReminders(){
  if(!isAdmin) return;
  const now=new Date();
  const todayStr=today();
  const upcoming=getAppointments().filter(a=>a.date===todayStr&&a.status==='confirmed');
  upcoming.forEach(a=>{
    const [h,m]=a.time.split(':').map(Number);
    const apptTime=new Date();apptTime.setHours(h,m,0,0);
    const minsUntil=Math.round((apptTime-now)/60000);
    if(minsUntil>0&&minsUntil<=30&&!sessionStorage.getItem('appt_notif_'+a.id)){
      sessionStorage.setItem('appt_notif_'+a.id,'1');
      addNotif('📆 অ্যাপয়েন্টমেন্ট',`${a.custName} — ${a.time} (${minsUntil} মিনিটে)${a.service?' | '+a.service:''}`, 'info');
      toast(`📆 ${a.custName}-এর অ্যাপয়েন্টমেন্ট ${minsUntil} মিনিটে`);
    }
  });
}
setInterval(()=>{if(isAdmin)checkApptReminders();},2*60*1000);

