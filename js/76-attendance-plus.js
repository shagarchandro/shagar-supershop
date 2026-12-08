/* ══ হাজিরা প্লাস (v61) ══ */
const _axLS=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const _ax={view:localStorage.getItem('ss_att_view')||'list',month:'',off:_axLS('ss_att_off',[5]),hrs:_axLS('ss_att_hrs',8)};
const _axEn=()=>window.LANG==='en';
const _axPeople=()=>[{id:'owner',name:DB.adminUser||'Owner'},...(DB.staff||[]).filter(s=>s.active!==false).map(s=>({id:s.id,name:s.name}))];
const _axMonth=()=>_ax.month||(($('attFrom')||{}).value||today()).slice(0,7);
const _axDays=m=>{const [y,mm]=m.split('-').map(Number);return new Date(y,mm,0).getDate();};
const _axRec=(sid,d)=>(DB.attendance||[]).find(a=>a.staffId===sid&&a.date===d);
const _axLeave=(sid,d)=>(DB.leaves||[]).some(l=>l.staffId===sid&&l.status==='approved'&&l.from<=d&&l.to>=d);
const _axHol=()=>_axLS('ss_att_hol',[]);
const _axH=sid=>{const o=_axLS('ss_att_shift',{})[sid];return o&&o.hrs?+o.hrs:_ax.hrs;};
const _axIsOff=d=>_ax.off.includes(new Date(d+'T00:00:00').getDay())||_axHol().some(h=>h.d===d);
const _axHrs=a=>a.checkIn&&a.checkOut?(new Date(a.checkOut)-new Date(a.checkIn))/3600000:0;
function _axState(sid,d){
  const r=_axRec(sid,d),t=today();
  if(r)return r.checkIn&&_attIsLate(r.checkIn,sid)?'late':'p';
  if(_axLeave(sid,d))return 'l';
  if(_axIsOff(d))return 'o';
  return d<t?'a':'';
}
/* ---- month stats per staff ---- */
function _axStats(m){
  const n=_axDays(m),t=today();
  return _axPeople().map(p=>{
    let pr=0,late=0,ab=0,lv=0,hrs=0,ot=0,work=0,nocheck=0;
    for(let i=1;i<=n;i++){const d=m+'-'+String(i).padStart(2,'0'),s=_axState(p.id,d);if(!_axIsOff(d)&&d<=t)work++;
      if(s==='p'||s==='late'){pr++;if(s==='late')late++;const r=_axRec(p.id,d),h=_axHrs(r);hrs+=h;if(h>_axH(p.id))ot+=h-_axH(p.id);if(r.checkIn&&!r.checkOut&&d<t)nocheck++;}
      else if(s==='a')ab++;else if(s==='l')lv++;}
    return {id:p.id,name:p.name,pr,late,ab,lv,hrs,ot,work,nocheck,pct:work?Math.round(pr/work*100):0};
  });
}
/* ---- grid view ---- */
function axView(v){_ax.view=v;localStorage.setItem('ss_att_view',v);renderAttendance();}
function axShift(n){const [y,m]=_axMonth().split('-').map(Number),d=new Date(y,m-1+n,1);_ax.month=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');renderAttendance();}
function axCell(sid,d){
  const r=_axRec(sid,d);
  if(r){openManualAttendanceModal(r.id);return;}
  openManualAttendanceModal();setTimeout(()=>{try{$('ma_staff').value=sid;$('ma_date').value=d;}catch(e){}},50);
}
function _axGrid(){
  let c=$('axGrid');const tw=$('attendanceBody').closest('.table-wrap');
  if(!c){c=document.createElement('div');c.id='axGrid';c.className='ax-grid-wrap';tw.insertAdjacentElement('afterend',c);}
  tw.style.display=_ax.view==='grid'?'none':'';c.style.display=_ax.view==='grid'?'':'none';if(_ax.view!=='grid')return;
  const m=_axMonth(),n=_axDays(m),t=today(),en=_axEn(),ST=_axStats(m);
  const head=`<div class="ax-nav"><button class="btn btn-ghost btn-sm" onclick="axShift(-1)" aria-label="${en?'Previous month':'আগের মাস'}">◀</button><b data-no-i18n>${m}</b><button class="btn btn-ghost btn-sm" onclick="axShift(1)" aria-label="${en?'Next month':'পরের মাস'}">▶</button><span class="ax-leg"><i class="p"></i>${en?'Present':'উপস্থিত'}<i class="late"></i>${en?'Late':'দেরি'}<i class="a"></i>${en?'Absent':'অনুপস্থিত'}<i class="l"></i>${en?'Leave':'ছুটি'}<i class="o"></i>${en?'Off':'সাপ্তাহিক ছুটি'}</span></div>`;
  const hd='<tr><th class="ax-n">'+(en?'Staff':'স্টাফ')+'</th>'+Array.from({length:n},(_,i)=>{const d=m+'-'+String(i+1).padStart(2,'0');return `<th class="${_axIsOff(d)?'off':''}${d===t?' td':''}">${i+1}</th>`;}).join('')+'<th>%</th></tr>';
  const rows=ST.map(s=>'<tr><td class="ax-n" data-no-i18n>'+_esc(s.name)+'</td>'+Array.from({length:n},(_,i)=>{const d=m+'-'+String(i+1).padStart(2,'0'),st=_axState(s.id,d),ic={p:'✓',late:'⏰',a:'✕',l:'L',o:'·'}[st]||'';
    return `<td class="ax-c ${st}" onclick="axCell('${s.id}','${d}')" title="${d}">${ic}</td>`;}).join('')+`<td class="ax-pc" data-no-i18n>${s.pct}%</td></tr>`).join('');
  c.innerHTML=head+`<div class="ax-scroll"><table class="ax-grid"><thead>${hd}</thead><tbody>${rows}</tbody></table></div>`;
}
/* ---- bar ---- */
function _axBar(){
  const page=$('page-attendance');if(!page)return;
  let w=$('axBar');if(!w){w=document.createElement('div');w.id='axBar';w.className='ax-bar';($('atBar')||$('attStats')).insertAdjacentElement('afterend',w);}
  const t=today(),m=t.slice(0,7),ST=_axStats(m),en=_axEn();
  const absentNow=_axPeople().filter(p=>!_axRec(p.id,t)&&!_axLeave(p.id,t)&&!_axIsOff(t));
  const miss=(DB.attendance||[]).filter(a=>a.date<t&&a.checkIn&&!a.checkOut).length;
  const best=ST.slice().sort((a,b)=>b.pct-a.pct||a.late-b.late)[0],lateTop=ST.filter(s=>s.late).sort((a,b)=>b.late-a.late)[0];
  w.innerHTML=`<div class="ax-sum">${best&&best.work?`<span>🏅 সেরা উপস্থিতি <b data-no-i18n>${_esc(best.name)} ${best.pct}%</b></span>`:''}${lateTop?`<span>⏰ বেশি দেরি <b data-no-i18n>${_esc(lateTop.name)} ×${lateTop.late}</b></span>`:''}${miss?`<span class="bad">⚠️ চেক-আউট বাকি <b>${miss}</b></span>`:''}</div>
  ${absentNow.length&&(_axRec('owner',t)||true)?`<div class="ax-abs"><small>আজ এখনো আসেননি:</small>${absentNow.map(p=>`<button class="btn btn-ghost btn-sm" onclick="axPresent('${p.id}')" title="উপস্থিত করুন" data-no-i18n>＋ ${_esc(p.name)}</button>`).join('')}</div>`:''}
  <div class="ax-row"><div class="pp-view" role="group" aria-label="${en?'View':'ভিউ'}"><button type="button" class="${_ax.view==='list'?'on':''}" onclick="axView('list')" title="${en?'List':'তালিকা'}" aria-label="${en?'List':'তালিকা'}">📋</button><button type="button" class="${_ax.view==='grid'?'on':''}" onclick="axView('grid')" title="${en?'Month grid':'মাসিক ছক'}" aria-label="${en?'Month grid':'মাসিক ছক'}">🗓️</button></div>
  <button class="btn btn-ghost btn-sm" onclick="axReport()">📊 মাসিক রিপোর্ট</button><button class="btn btn-ghost btn-sm" onclick="axBulk()">👥 একসাথে হাজিরা</button>${miss?`<button class="btn btn-ghost btn-sm" onclick="axFixOut()">🔧 চেক-আউট ঠিক করুন</button>`:''}<button class="btn btn-ghost btn-sm" onclick="axRules()">⚙️ সাপ্তাহিক ছুটি/ঘণ্টা</button></div>`;
}
function axPresent(sid){
  const p=_axPeople().find(x=>x.id===sid);if(!p)return;
  DB.attendance.push({id:`att${uid()}`,staffId:sid,staffName:p.name,date:today(),checkIn:new Date().toISOString(),checkOut:null,note:'অ্যাডমিন কর্তৃক'});
  save(KEYS.attendance,DB.attendance);renderAttendance();toast(`✅ ${p.name} উপস্থিত`);
}
/* ---- report ---- */
function axReport(){
  const m=_axMonth(),ST=_axStats(m);
  openModal(`📊 মাসিক রিপোর্ট — ${m}`,`<div class="ax-rscroll"><table class="ax-rep"><thead><tr><th>স্টাফ</th><th>উপস্থিত</th><th>দেরি</th><th>অনুপস্থিত</th><th>ছুটি</th><th>ঘণ্টা</th><th>ওভারটাইম</th><th>%</th></tr></thead><tbody>${ST.map(s=>`<tr><td data-no-i18n>${_esc(s.name)}</td><td>${s.pr}</td><td class="${s.late?'w':''}">${s.late}</td><td class="${s.ab?'b':''}">${s.ab}</td><td>${s.lv}</td><td data-no-i18n>${s.hrs.toFixed(1)}</td><td data-no-i18n>${s.ot.toFixed(1)}</td><td data-no-i18n>${s.pct}%</td></tr>`).join('')}</tbody></table></div><p class="ax-hint">কর্মদিবস = সাপ্তাহিক ছুটি বাদে আজ পর্যন্ত দিন। অনুমোদিত ছুটি অনুপস্থিতিতে ধরা হয় না।</p>`,
  `<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button><button class="btn btn-success" onclick="axReportExport('${m}')">📥 এক্সপোর্ট</button>`);
}
function axReportExport(m){
  const rows=[['স্টাফ','উপস্থিত','দেরি','অনুপস্থিত','ছুটি','মোট ঘণ্টা','ওভারটাইম ঘণ্টা','উপস্থিতি %']];
  _axStats(m).forEach(s=>rows.push([s.name,s.pr,s.late,s.ab,s.lv,s.hrs.toFixed(1),s.ot.toFixed(1),s.pct+'%']));
  _exportRows(rows,{file:`Attendance-${m}`,title:`হাজিরা রিপোর্ট — ${m}`});
}
/* ---- bulk attendance ---- */
function axBulk(){
  const ex=DB.settings.expectedCheckIn||'09:00';
  openModal('👥 একসাথে হাজিরা দিন',`<div class="two-col"><div class="form-group"><label>তারিখ</label><input id="axbD" type="date" value="${today()}" max="${today()}"></div><div class="two-col"><div class="form-group"><label>ইন</label><input id="axbI" type="time" value="${ex}"></div><div class="form-group"><label>আউট</label><input id="axbO" type="time" value="${String(Math.min(23,parseInt(ex)+_ax.hrs)).padStart(2,'0')}:00"></div></div></div>
  <div class="ax-pick">${_axPeople().map(p=>`<label><input type="checkbox" class="axb" value="${p.id}" checked> <span data-no-i18n>${_esc(p.name)}</span></label>`).join('')}</div><p class="ax-hint">যাদের ওই তারিখে হাজিরা আছে তাদের বাদ দেওয়া হবে।</p>`,
  `<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button><button class="btn btn-success" onclick="axBulkDo()">✅ হাজিরা দিন</button>`);
}
function axBulkDo(){
  const d=$('axbD').value,i=$('axbI').value,o=$('axbO').value;if(!d||!i){toast('তারিখ ও ইন সময় দিন','warn');return;}
  let n=0;document.querySelectorAll('#modalBody .axb:checked').forEach(c=>{const p=_axPeople().find(x=>x.id===c.value);if(!p||_axRec(p.id,d))return;
    DB.attendance.push({id:`att${uid()}`,staffId:p.id,staffName:p.name,date:d,checkIn:new Date(`${d}T${i}:00`).toISOString(),checkOut:o?new Date(`${d}T${o}:00`).toISOString():null,note:'একসাথে এন্ট্রি'});n++;});
  save(KEYS.attendance,DB.attendance);closeModal();renderAttendance();toast(n?`✅ ${n} জনের হাজিরা যোগ হয়েছে`:'নতুন এন্ট্রি যোগ হয়নি','warn');
}
/* ---- fix missing checkout ---- */
function axFixOut(){
  const t=today(),L=(DB.attendance||[]).filter(a=>a.date<t&&a.checkIn&&!a.checkOut).sort((a,b)=>b.date.localeCompare(a.date));if(!L.length){toast('সব ঠিক আছে');return;}
  const def=String(Math.min(23,parseInt(DB.settings.expectedCheckIn||'09')+_ax.hrs)).padStart(2,'0')+':00';
  openModal('🔧 চেক-আউট ঠিক করুন',`<p class="ax-hint">${L.length}টি রেকর্ডে চেক-আউট নেই। একটি সময় বেছে সবগুলোতে বসান।</p><div class="form-group"><label>চেক-আউট সময়</label><input id="axfT" type="time" value="${def}"></div><div class="ax-fl">${L.slice(0,30).map(a=>`<div><span data-no-i18n>${_esc(a.staffName)}</span><small data-no-i18n>${a.date} · ইন ${_attFmtTime(a.checkIn)}</small></div>`).join('')}</div>`,
  `<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button><button class="btn btn-success" onclick="axFixDo()">✅ সব ঠিক করুন</button>`);
}
function axFixDo(){
  const t=today(),tm=$('axfT').value;if(!tm)return;let n=0;
  (DB.attendance||[]).forEach(a=>{if(a.date<t&&a.checkIn&&!a.checkOut){const o=new Date(`${a.date}T${tm}:00`);if(o>new Date(a.checkIn)){a.checkOut=o.toISOString();a.note=((a.note||'')+' (চেক-আউট সংশোধিত)').trim();n++;}}});
  save(KEYS.attendance,DB.attendance);closeModal();renderAttendance();toast(`🔧 ${n}টি রেকর্ড ঠিক হয়েছে`);
}
/* ---- rules ---- */
function axRules(){
  const D=['রবি','সোম','মঙ্গল','বুধ','বৃহ','শুক্র','শনি'];
  openModal('⚙️ সাপ্তাহিক ছুটি ও কর্মঘণ্টা',`<div class="form-group"><label>সাপ্তাহিক ছুটির দিন</label><div class="ax-days">${D.map((d,i)=>`<label><input type="checkbox" class="axo" value="${i}" ${_ax.off.includes(i)?'checked':''}> ${d}</label>`).join('')}</div></div><div class="form-group"><label>দৈনিক নির্ধারিত কর্মঘণ্টা (এর বেশি = ওভারটাইম)</label><input id="axH" type="number" min="1" max="24" value="${_ax.hrs}"></div>`,
  `<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button><button class="btn btn-primary" onclick="axRulesSave()">💾 সেভ করুন</button>`);
}
function axRulesSave(){
  _ax.off=[...document.querySelectorAll('#modalBody .axo:checked')].map(c=>+c.value);_ax.hrs=Math.max(1,parseFloat($('axH').value)||8);
  try{localStorage.setItem('ss_att_off',JSON.stringify(_ax.off));localStorage.setItem('ss_att_hrs',JSON.stringify(_ax.hrs));}catch(e){}
  closeModal();renderAttendance();toast('✅ সেভ হয়েছে');
}
/* ---- rows: overtime / short tags ---- */
function _axRows(){
  document.querySelectorAll('#attendanceBody tr').forEach(tr=>{
    const b=tr.innerHTML.match(/(?:openManualAttendanceModal|deleteAttendance)\('([^']+)'/);if(!b)return;
    const a=(DB.attendance||[]).find(x=>x.id===b[1]);if(!a||tr.querySelector('.ax-tag'))return;
    const h=_axHrs(a);let tag='';
    if(h>_ax.hrs+.25)tag=`<small class="ax-tag ok" data-no-i18n>+${(h-_ax.hrs).toFixed(1)}ঘ ওভারটাইম</small>`;
    else if(h>0&&h<_ax.hrs-.5)tag=`<small class="ax-tag warn" data-no-i18n>${(_ax.hrs-h).toFixed(1)}ঘ কম</small>`;
    else if(a.checkIn&&!a.checkOut&&a.date<today())tag='<small class="ax-tag bad">চেক-আউট নেই</small>';
    if(tag)tr.children[4].insertAdjacentHTML('beforeend',tag);
  });
}
(function(){const o=window.renderAttendance;window.renderAttendance=function(){const r=o.apply(this,arguments);try{_axBar();_axGrid();_axRows();}catch(e){console.error(e)}return r;};})();
