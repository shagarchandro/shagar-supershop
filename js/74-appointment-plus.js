/* ══ অ্যাপয়েন্টমেন্ট প্লাস (v59) ══ */
const _azLS=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const _az={view:localStorage.getItem('ss_appt_view')||'list',force:false};
const _azEn=()=>window.LANG==='en';
const _azMin=t=>{const [h,m]=(t||'0:0').split(':').map(Number);return h*60+m;};
const _azHM=m=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const _azDur=a=>+a.dur||30;
const _azLive=a=>a.status!=='cancelled';
function _azConflicts(date,time,dur,staff,selfId){
  const s=_azMin(time),e=s+dur;
  return getAppointments().filter(a=>a.id!==selfId&&a.date===date&&_azLive(a)&&(!staff||!a.staff||a.staff===staff)&&_azMin(a.time)<e&&_azMin(a.time)+_azDur(a)>s);
}
function _azCusts(){
  const m={};[...DB.sales,...DB.orders].forEach(o=>{if(o.custName&&o.custName!=='সাধারণ কাস্টমার'){const k=o.custPhone||o.custName;m[k]=m[k]||{n:o.custName,p:o.custPhone||''};}});
  DB.custUsers.forEach(u=>{m[u.phone||u.name]={n:u.name,p:u.phone||''};});
  getAppointments().forEach(a=>{const k=a.phone||a.custName;if(!m[k])m[k]={n:a.custName,p:a.phone||''};});
  return Object.values(m);
}
/* ---- modal ---- */
(function(){const o=window.openApptModal;window.openApptModal=function(id,pre){const r=o.apply(this,arguments);try{
  const a=id?getAppointments().find(x=>x.id===id):{};if(!$('ap_name'))return r;
  if(pre&&pre.date)$('ap_date').value=pre.date;if(pre&&pre.time)$('ap_time').value=pre.time;
  const dl=document.createElement('datalist');dl.id='azCust';_azCusts().slice(0,80).forEach(c=>{const op=document.createElement('option');op.value=c.n;op.label=c.p;dl.appendChild(op);});
  $('ap_name').setAttribute('list','azCust');$('ap_name').parentNode.appendChild(dl);
  $('ap_name').addEventListener('change',()=>{const c=_azCusts().find(x=>x.n===$('ap_name').value);if(c&&!$('ap_phone').value)$('ap_phone').value=c.p;});
  const svc=[...new Set(getAppointments().map(x=>x.service).filter(Boolean))].slice(-6);
  if(svc.length)$('ap_service').insertAdjacentHTML('afterend',`<div class="az-chips">${svc.map(s=>`<button type="button" onclick="$('ap_service').value=this.textContent" data-no-i18n>${_esc(s)}</button>`).join('')}</div>`);
  const staffs=[...new Set(getAppointments().map(x=>x.staff).filter(Boolean))];
  $('ap_service').closest('.form-group').insertAdjacentHTML('beforebegin',`<div class="two-col"><div class="form-group"><label>সময়কাল</label><select id="ap_dur">${[15,30,45,60,90,120].map(d=>`<option value="${d}" ${(+a.dur||30)===d?'selected':''}>${d} মিনিট</option>`).join('')}</select></div><div class="form-group"><label>কর্মী / রিসোর্স</label><input id="ap_staff" list="azStaff" value="${_esc(a.staff||'')}" placeholder="ঐচ্ছিক"><datalist id="azStaff">${staffs.map(s=>`<option value="${_esc(s)}">`).join('')}</datalist></div></div>
   <div id="azSlots" class="az-slots"></div><div id="azConf" class="az-conf" role="status"></div>`);
  if(!id)$('ap_note').closest('.form-group').insertAdjacentHTML('afterend',`<div class="form-group"><label>পুনরাবৃত্তি</label><select id="ap_rep"><option value="0">একবার</option><option value="7:4">প্রতি সপ্তাহে (৪ বার)</option><option value="7:8">প্রতি সপ্তাহে (৮ বার)</option><option value="14:4">প্রতি ২ সপ্তাহে (৪ বার)</option><option value="30:3">প্রতি মাসে (৩ বার)</option></select></div>`);
  ['ap_date','ap_time','ap_dur','ap_staff'].forEach(i=>$(i).addEventListener('input',()=>_azCheck(id)));_azCheck(id);
}catch(e){console.error(e)}return r;};})();
function _azCheck(id){
  const d=$('ap_date').value,t=$('ap_time').value,du=+$('ap_dur').value||30,st=($('ap_staff').value||'').trim();if(!d||!t)return;
  const cf=_azConflicts(d,t,du,st,id),box=$('azConf');
  box.className='az-conf'+(cf.length?' bad':'');box.innerHTML=cf.length?`⚠️ এই সময়ে আগে থেকেই বুকিং আছে: ${cf.map(a=>`<b data-no-i18n>${_esc(a.time)} ${_esc(a.custName)}</b>`).join(', ')}`:'';
  const busy=getAppointments().filter(a=>a.id!==id&&a.date===d&&_azLive(a)&&(!st||!a.staff||a.staff===st));
  const sl=[];for(let m=9*60;m<=20*60+30;m+=30){const free=!busy.some(a=>_azMin(a.time)<m+du&&_azMin(a.time)+_azDur(a)>m);if(free)sl.push(_azHM(m));}
  $('azSlots').innerHTML=sl.length?`<small>ফাঁকা সময়:</small><div>${sl.slice(0,14).map(s=>`<button type="button" class="${s===t?'on':''}" onclick="$('ap_time').value='${s}';$('ap_time').dispatchEvent(new Event('input'))">${s}</button>`).join('')}</div>`:'<small>এই দিনে ফাঁকা সময় নেই</small>';
}
(function(){const o=window.saveAppt;window.saveAppt=function(id){
  if(!$('ap_name'))return o.apply(this,arguments);
  const d=$('ap_date').value,t=$('ap_time').value,du=+($('ap_dur')||{value:30}).value,st=(($('ap_staff')||{}).value||'').trim(),rep=($('ap_rep')||{value:'0'}).value;
  if(!_az.force&&d&&t&&_azConflicts(d,t,du,st,id).length){confirm2('এই সময়ে আরেকটি বুকিং আছে। তবুও সেভ করবেন?',()=>{_az.force=true;try{saveAppt(id)}finally{_az.force=false;}});return;}
  const ids=new Set(getAppointments().map(x=>x.id)),r=o.apply(this,arguments);
  try{const L=getAppointments(),e=id?L.find(x=>x.id===id):L.find(x=>!ids.has(x.id));
    if(e){e.dur=du;e.staff=st;
      if(!id&&rep!=='0'){const [gap,n]=rep.split(':').map(Number);for(let i=1;i<n;i++){const dt=new Date(e.date+'T00:00:00');dt.setDate(dt.getDate()+gap*i);L.push({...e,id:`ap${uid()}`,date:localDate(dt),status:'pending',createdAt:new Date().toISOString(),series:e.id});}toast(`🔁 ${n}টি বুকিং তৈরি হয়েছে`);}
      saveAppointments(L);renderAppointments();}}catch(x){console.error(x)}
  return r;};})();
function azBook(time){openApptModal('',{date:$('apptDate').value||today(),time});}
/* ---- actions ---- */
function azNoShow(id){const L=getAppointments(),a=L.find(x=>x.id===id);if(!a)return;a.status='cancelled';a.noshow=true;saveAppointments(L);renderAppointments();toast('🚫 আসেননি হিসেবে চিহ্নিত','warn');}
function azMove(id,days){const L=getAppointments(),a=L.find(x=>x.id===id);if(!a)return;const d=new Date(a.date+'T00:00:00');d.setDate(d.getDate()+days);a.date=localDate(d);if(a.status==='confirmed')a.status='pending';saveAppointments(L);$('apptDate').value=a.date;renderAppointments();toast(`📅 ${a.date} তারিখে সরানো হয়েছে`);}
function azBill(id){
  const a=getAppointments().find(x=>x.id===id);if(!a)return;
  showPage('pos',document.querySelector('.sidebar-item[onclick*="pos"]'));
  setTimeout(()=>{try{if(typeof pxPick==='function')pxPick(a.phone||'',a.custName);else{const p=$('posCustPhone'),n=$('posCust');if(p)p.value=a.phone||'';if(n)n.value=a.custName;}}catch(e){}toast(`🧾 ${a.custName} — বিল শুরু করুন`);},300);
}
function azFind(){
  openModal('🔎 সব বুকিং খুঁজুন',`<input id="azQ" placeholder="নাম, ফোন বা সেবা..." oninput="azFindRun()" autocomplete="off"><div id="azFR" class="az-fr"></div>`,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>`);setTimeout(()=>{$('azQ')&&$('azQ').focus();azFindRun();},150);
}
function azFindRun(){
  const q=($('azQ').value||'').toLowerCase().trim(),el=$('azFR');if(!q){el.innerHTML='<div class="az-none">কিছু লিখুন</div>';return;}
  const L=getAppointments().filter(a=>(a.custName||'').toLowerCase().includes(q)||(a.phone||'').includes(q)||(a.service||'').toLowerCase().includes(q)).sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time)).slice(0,50);
  const I={pending:'⏳',confirmed:'✅',done:'✔️',cancelled:'❌'};
  el.innerHTML=L.length?L.map(a=>`<button class="az-hit" onclick="closeModal();$('apptDate').value='${a.date}';renderAppointments()"><span data-no-i18n>${_esc(a.custName)}<small>${a.date} ${a.time}${a.service?' · '+_esc(a.service):''}</small></span><b>${I[a.status]||''}${a.noshow?'🚫':''}</b></button>`).join(''):'<div class="az-none">কিছু পাওয়া যায়নি</div>';
}
function azRemind(off){
  const d=new Date();d.setDate(d.getDate()+off);const ds=localDate(d);
  const L=getAppointments().filter(a=>a.date===ds&&(a.status==='pending'||a.status==='confirmed')&&a.phone).sort((a,b)=>a.time.localeCompare(b.time));
  openModal(`📣 ${off===0?'আজকের':'কালকের'} রিমাইন্ডার`,L.length?`<p class="az-hint">${ds} · ${L.length} জন। একটি একটি করে WhatsApp খুলবে।</p><div class="az-fr">${L.map(a=>`<div class="az-q"><span data-no-i18n>${_esc(a.time)} — ${_esc(a.custName)}<small>${_esc(a.phone)}${a.service?' · '+_esc(a.service):''}</small></span><button class="btn btn-whatsapp btn-sm" onclick="apptWhatsApp('${a.id}');this.disabled=true;this.textContent='✓'">📱</button></div>`).join('')}</div>`:'<div class="az-none">ফোন নম্বরসহ কোনো বুকিং নেই</div>',`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>`);
}
function azView(v){_az.view=v;localStorage.setItem('ss_appt_view',v);renderAppointments();}
/* ---- bar, timeline, rows ---- */
function _azBar(){
  const page=$('page-appointments');if(!page)return;
  let w=$('azBar');if(!w){w=document.createElement('div');w.id='azBar';w.className='az-bar';$('apptCalendarStrip').insertAdjacentElement('afterend',w);}
  const all=getAppointments(),t=today(),wk=[];for(let i=0;i<7;i++){const d=new Date();d.setDate(d.getDate()+i);wk.push(localDate(d));}
  const week=all.filter(a=>wk.includes(a.date)&&_azLive(a)&&a.status!=='done').length;
  const past=all.filter(a=>a.date<=t&&(a.status==='done'||a.noshow)),ns=all.filter(a=>a.noshow).length,rate=past.length?Math.round(ns/past.length*100):0;
  const svc={};all.filter(a=>a.service&&_azLive(a)).forEach(a=>svc[a.service]=(svc[a.service]||0)+1);const top=Object.entries(svc).sort((a,b)=>b[1]-a[1])[0];
  const unc=all.filter(a=>a.date>=t&&a.status==='pending').length,en=_azEn();
  w.innerHTML=`<div class="az-sum"><span>📅 আগামী ৭ দিনে <b>${week}</b></span><span>⏳ নিশ্চিত হয়নি <b>${unc}</b></span><span class="${rate>=20?'bad':''}">🚫 আসেননি <b>${ns}</b>${past.length?` (${rate}%)`:''}</span>${top?`<span>⭐ জনপ্রিয় সেবা <b data-no-i18n>${_esc(top[0])} ×${top[1]}</b></span>`:''}</div>
  <div class="az-row"><div class="pp-view" role="group" aria-label="${en?'View':'ভিউ'}"><button type="button" class="${_az.view==='list'?'on':''}" onclick="azView('list')" title="${en?'List':'তালিকা'}" aria-label="${en?'List':'তালিকা'}">📋</button><button type="button" class="${_az.view==='time'?'on':''}" onclick="azView('time')" title="${en?'Timeline':'সময়রেখা'}" aria-label="${en?'Timeline':'সময়রেখা'}">🕒</button></div>
  <button class="btn btn-ghost btn-sm" onclick="azRemind(1)">📣 কালকের রিমাইন্ডার</button><button class="btn btn-ghost btn-sm" onclick="azFind()">🔎 সব বুকিং খুঁজুন</button></div>`;
}
function _azTimeline(){
  let c=$('azTL');const tw=$('page-appointments').querySelector('.table-wrap');
  if(!c){c=document.createElement('div');c.id='azTL';c.className='az-tl';tw.insertAdjacentElement('afterend',c);}
  tw.style.display=_az.view==='time'?'none':'';c.style.display=_az.view==='time'?'':'none';if(_az.view!=='time')return;
  const date=$('apptDate').value||today(),L=getAppointments().filter(a=>a.date===date);
  const mins=L.map(a=>_azMin(a.time)),lo=Math.min(9,...mins.map(m=>Math.floor(m/60))),hi=Math.max(20,...L.map(a=>Math.floor((_azMin(a.time)+_azDur(a)-1)/60)));
  const I={pending:'⏳',confirmed:'✅',done:'✔️',cancelled:'❌'};let h='';
  for(let H=lo;H<=hi;H++){
    const items=L.filter(a=>Math.floor(_azMin(a.time)/60)===H).sort((a,b)=>a.time.localeCompare(b.time));
    h+=`<div class="az-h"><span class="az-hl">${String(H).padStart(2,'0')}:00</span><div class="az-hb">${items.map(a=>`<div class="az-ev st-${a.status}${a.noshow?' ns':''}" onclick="openApptModal('${a.id}')" role="button" tabindex="0"><b data-no-i18n>${I[a.status]||''} ${_esc(a.time)}–${_azHM(_azMin(a.time)+_azDur(a))} ${_esc(a.custName)}</b>${a.service?`<small data-no-i18n>${_esc(a.service)}${a.staff?' · '+_esc(a.staff):''}</small>`:''}</div>`).join('')||`<button type="button" class="az-free" onclick="azBook('${String(H).padStart(2,'0')}:00')">＋ খালি</button>`}</div></div>`;
  }
  c.innerHTML=h;
}
function _azRows(){
  document.querySelectorAll('#appointmentsBody tr').forEach(tr=>{
    const m=tr.innerHTML.match(/openApptModal\('([^']+)'/);if(!m)return;const a=getAppointments().find(x=>x.id===m[1]);if(!a)return;
    if(!tr.querySelector('.az-t')){tr.children[0].insertAdjacentHTML('beforeend',`<small class="az-t pg-sub" data-no-i18n>${_azDur(a)} মি.${a.staff?' · '+_esc(a.staff):''}</small>`);}
    if(a.noshow&&!tr.querySelector('.az-ns'))tr.children[3].insertAdjacentHTML('beforeend','<small class="az-ns pg-sub warn">🚫 আসেননি</small>');
    const menu=tr.querySelector('.pm-menu');if(menu&&!menu.querySelector('.az-m')){
      const b=(fn,l)=>`<button class="btn az-m" role="menuitem" onclick="${fn}">${l}</button>`;
      let x=b(`azMove('${a.id}',1)`,'📅 কাল-এ সরান')+b(`azMove('${a.id}',7)`,'📅 ১ সপ্তাহ পরে');
      if(a.status==='confirmed'||a.status==='pending')x+=b(`azNoShow('${a.id}')`,'🚫 আসেননি');
      if(a.status==='done')x+=b(`azBill('${a.id}')`,'🧾 বিল করুন');
      menu.insertAdjacentHTML('afterbegin',x);}
  });
}
(function(){const o=window.renderAppointments;window.renderAppointments=function(){const r=o.apply(this,arguments);try{_azBar();_azTimeline();_azRows();}catch(e){console.error(e)}return r;};})();
