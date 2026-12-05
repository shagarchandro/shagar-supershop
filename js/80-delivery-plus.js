/* ══ ডেলিভারি ও কুরিয়ার প্লাস (v65) ══ */
const _DV_DEF=[{n:'Pathao',u:'https://pathao.com/courier/track/?id={id}',p:'',c:0},{n:'Steadfast',u:'https://steadfast.com.bd/t/{id}',p:'',c:0},{n:'RedX',u:'https://redx.com.bd/track-parcel/?trackingId={id}',p:'',c:0},{n:'Paperfly',u:'https://paperfly.com.bd/track?trackingNo={id}',p:'',c:0},{n:'eCourier',u:'https://ecourier.com.bd/track?id={id}',p:'',c:0},{n:'Sundarban',u:'',p:'',c:0},{n:'SA Paribahan',u:'',p:'',c:0},{n:'নিজস্ব ডেলিভারি',u:'',p:'',c:0}];
const _DV_ISS={'':'— কোনো সমস্যা নেই —',failed:'❌ ডেলিভারি ব্যর্থ',noanswer:'📵 ফোন ধরেননি',addr:'📍 ঠিকানা ভুল/খুঁজে পাওয়া যায়নি',resched:'🔁 পুনঃসময় নির্ধারণ',returned:'↩️ ফেরত এসেছে'};
const _dvEsc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const _dv={stage:'open',courier:'',over:false};
function dvList(){try{const v=JSON.parse(localStorage.getItem('ss_couriers'));if(Array.isArray(v)&&v.length)return v;}catch(e){}return _DV_DEF.map(x=>({...x}));}
function _dvSaveList(L){try{localStorage.setItem('ss_couriers',JSON.stringify(L));}catch(e){}}
const _dvCr=n=>dvList().find(c=>c.n===n);
function dvLink(o){const c=_dvCr(o.courierService);if(!o.courierTrackingNo)return '';if(c&&c.u)return c.u.replace('{id}',encodeURIComponent(o.courierTrackingNo));return '';}
function _dvBy(){return currentStaff?currentStaff.name:(DB.adminUser||'Owner');}
function _dvShipDate(o){const h=(o.courierHistory||[]).filter(x=>x.status==='Shipped').pop();return h?new Date(h.time):null;}
function dvOverdue(o){
  if(o.status==='Delivered'||o.status==='Cancelled'||o.courierStatus==='Delivered'||o.courierIssue==='returned')return false;
  if(o.courierExpected&&o.courierExpected<localDate())return true;
  const s=o.courierStatus==='Shipped'?_dvShipDate(o):null;return !!(s&&Date.now()-s.getTime()>3*86400000&&!o.courierExpected);
}
function _dvOpen(o){return o.status!=='Delivered'&&o.status!=='Cancelled'&&o.courierStatus!=='Delivered';}
/* ---- courier modal ---- */
function openCourierModal(orderId){
  const o=DB.orders.find(x=>x.id===orderId);if(!o)return;
  const cur=o.courierStatus||'Pending',idx=COURIER_STAGES.indexOf(cur),L=dvList(),isCustom=o.courierService&&!L.some(c=>c.n===o.courierService);
  const cod=o.courierCod!=null?o.courierCod:(o.payMethod==='COD'||!o.payMethod?Math.round(o.total):0),link=dvLink(o);
  const H=(o.courierHistory||[]).slice().reverse();
  openModal(`🚚 ডেলিভারি — ${_dvEsc(o.custName)}`,`
    <div class="courier-status-track">${COURIER_STAGES.map((s,i)=>`<div class="cst-step ${i<idx?'done':i===idx?'active':''}"><div class="cst-dot">${i<idx?'✓':COURIER_ICONS[s]}</div><div class="cst-label">${COURIER_LABELS[s]}</div></div>`).join('')}</div>
    ${o.courierIssue?`<div class="dv-issue">${_DV_ISS[o.courierIssue]||''}${o.courierIssueNote?` — <span data-no-i18n>${_dvEsc(o.courierIssueNote)}</span>`:''}</div>`:''}
    <div class="dv-addr" data-no-i18n>📍 ${_dvEsc(o.address||o.custAddr||'ঠিকানা নেই')}${o.area?` · ${_dvEsc(o.area)}`:''} <a href="tel:${_dvEsc(o.custPhone||'')}">📞 ${_dvEsc(o.custPhone||'')}</a></div>
    <div class="two-col"><div class="form-group"><label>কুরিয়ার সার্ভিস</label><select id="cr_service_sel" onchange="dvPick(this.value)"><option value="">— বেছে নিন —</option>${L.map(c=>`<option ${o.courierService===c.n?'selected':''}>${_dvEsc(c.n)}</option>`).join('')}<option value="__other" ${isCustom?'selected':''}>অন্য…</option></select><input id="cr_service" value="${_dvEsc(o.courierService||'')}" style="${isCustom?'':'display:none;'}margin-top:6px" placeholder="কুরিয়ারের নাম"></div>
    <div class="form-group"><label>ট্র্যাকিং নম্বর</label><input id="cr_track" value="${_dvEsc(o.courierTrackingNo||'')}" placeholder="ট্র্যাকিং আইডি"><div class="dv-mini">${link?`<a href="${_dvEsc(link)}" target="_blank" rel="noopener">🔗 কুরিয়ার সাইটে ট্র্যাক</a>`:''}<button type="button" class="sg-link" onclick="dvCopyTrk()">📋 কপি</button></div></div></div>
    <div class="two-col"><div class="form-group"><label>স্ট্যাটাস</label><select id="cr_status">${COURIER_STAGES.map(s=>`<option value="${s}" ${s===cur?'selected':''}>${COURIER_ICONS[s]} ${COURIER_LABELS[s]}</option>`).join('')}</select></div>
    <div class="form-group"><label>পৌঁছানোর সম্ভাব্য তারিখ</label><input type="date" id="cr_exp" value="${_dvEsc(o.courierExpected||'')}"></div></div>
    <div class="two-col"><div class="form-group"><label>কুরিয়ার চার্জ (৳)</label><input type="number" id="cr_fee" min="0" value="${o.courierFee||''}" placeholder="0"></div>
    <div class="form-group"><label>COD আদায় (৳)</label><input type="number" id="cr_cod" min="0" value="${cod}"></div></div>
    <div class="two-col"><div class="form-group"><label>রাইডার/এজেন্ট</label><input id="cr_rider" value="${_dvEsc(o.courierRider||'')}" placeholder="নাম"></div>
    <div class="form-group"><label>রাইডারের ফোন</label><input id="cr_rphone" type="tel" value="${_dvEsc(o.courierRiderPhone||'')}" placeholder="01XXXXXXXXX"></div></div>
    <div class="two-col"><div class="form-group"><label>সমস্যা (থাকলে)</label><select id="cr_issue">${Object.entries(_DV_ISS).map(([k,v])=>`<option value="${k}" ${(o.courierIssue||'')===k?'selected':''}>${v}</option>`).join('')}</select></div>
    <div class="form-group"><label>নোট</label><input id="cr_note" placeholder="ঐচ্ছিক মন্তব্য"></div></div>
    <label class="dv-chk"><input type="checkbox" id="cr_wa"> সেভের পর কাস্টমারকে WhatsApp বার্তা পাঠান</label>
    ${H.length?`<div class="dv-tl"><b>📜 ইতিহাস</b>${H.slice(0,8).map(h=>`<div><span>${COURIER_ICONS[h.status]||'•'} ${COURIER_LABELS[h.status]||h.status}</span><small data-no-i18n>${new Date(h.time).toLocaleString('bn-BD',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}${h.by?' · '+_dvEsc(h.by):''}${h.note?' · '+_dvEsc(h.note):''}</small></div>`).join('')}</div>`:''}`,
  `<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button><button class="btn btn-primary" onclick="saveCourierStatus('${orderId}')">💾 সেভ করুন</button>`);
}
function dvPick(v){const i=$('cr_service');if(v==='__other'){i.style.display='';i.value='';i.focus();}else{i.style.display='none';i.value=v;}}
function dvCopyTrk(){const v=($('cr_track')||{}).value;if(!v){toast('ট্র্যাকিং নম্বর নেই','warn');return;}navigator.clipboard?.writeText(v).then(()=>toast('📋 কপি হয়েছে'));}
function saveCourierStatus(orderId){
  const o=DB.orders.find(x=>x.id===orderId);if(!o)return;
  const v=id=>($(id)||{value:''}).value.trim(),prev=o.courierStatus||'Pending',prevIssue=o.courierIssue||'';
  const sel=v('cr_service_sel');o.courierService=sel&&sel!=='__other'?sel:v('cr_service');
  o.courierTrackingNo=v('cr_track');o.courierStatus=v('cr_status')||'Pending';o.courierExpected=v('cr_exp');
  o.courierFee=parseFloat(v('cr_fee'))||0;o.courierCod=parseFloat(v('cr_cod'))||0;o.courierRider=v('cr_rider');o.courierRiderPhone=v('cr_rphone');
  o.courierIssue=v('cr_issue');const note=v('cr_note');if(o.courierIssue)o.courierIssueNote=note;else delete o.courierIssueNote;
  if(!o.courierHistory)o.courierHistory=[];
  if(o.courierStatus!==prev||note||o.courierIssue!==prevIssue)o.courierHistory.push({status:o.courierStatus,time:new Date().toISOString(),note:(o.courierIssue&&o.courierIssue!==prevIssue?_DV_ISS[o.courierIssue]+(note?' — '+note:''):note),by:_dvBy()});
  if(o.courierStatus==='Delivered'){o.status='Delivered';o.courierIssue='';}
  save(KEYS.orders,DB.orders);
  const wa=$('cr_wa')&&$('cr_wa').checked;closeModal();renderOrders();
  toast(`🚚 ডেলিভারি: ${COURIER_LABELS[o.courierStatus]}`);logActivity('🚚','ডেলিভারি আপডেট',`${o.id} — ${COURIER_LABELS[o.courierStatus]}${o.courierService?' · '+o.courierService:''}`);
  addNotif('🚚 ডেলিভারি আপডেট',`${o.custName} — ${COURIER_LABELS[o.courierStatus]}`,'info');realtimeUpdate();
  if(wa)dvWa(orderId);
}
function dvMsg(o){
  const shop=(DB.settings&&DB.settings.name)||'SuperShop',link=dvLink(o),st=COURIER_LABELS[o.courierStatus||'Pending'];
  return `আসসালামু আলাইকুম ${o.custName},\n${shop} থেকে আপনার অর্ডার ${o.id} এর অবস্থা: ${st}।`+(o.courierService?`\nকুরিয়ার: ${o.courierService}`:'')+(o.courierTrackingNo?`\nট্র্যাকিং নম্বর: ${o.courierTrackingNo}`:'')+(link?`\nট্র্যাক করুন: ${link}`:'')+(o.courierExpected?`\nসম্ভাব্য পৌঁছানো: ${new Date(o.courierExpected+'T00:00:00').toLocaleDateString('bn-BD',{day:'numeric',month:'long'})}`:'')+(o.courierCod&&o.courierStatus!=='Delivered'?`\nপ্রদেয় (COD): ৳${o.courierCod}`:'')+'\nধন্যবাদ।';
}
function dvWa(id){const o=DB.orders.find(x=>x.id===id);if(!o)return;let p=String(o.custPhone||'').replace(/\D/g,'');if(!p){toast('ফোন নম্বর নেই','warn');return;}if(p.length===11&&p[0]==='0')p='88'+p;window.open('https://wa.me/'+p+'?text='+encodeURIComponent(dvMsg(o)),'_blank');}
/* ---- quick actions ---- */
function dvQuick(id,act){
  const o=DB.orders.find(x=>x.id===id);if(!o)return;o.courierHistory=o.courierHistory||[];
  const add=(s,n)=>o.courierHistory.push({status:s,time:new Date().toISOString(),note:n||'',by:_dvBy()});
  if(act==='ship'){o.courierStatus='Shipped';if(o.status==='Pending')o.status='Confirmed';add('Shipped');}
  else if(act==='deliver'){o.courierStatus='Delivered';o.status='Delivered';o.courierIssue='';add('Delivered');}
  else if(act==='fail'){o.courierIssue='failed';o.courierIssueNote='';add(o.courierStatus||'Pending',_DV_ISS.failed);}
  else if(act==='clear'){o.courierIssue='';add(o.courierStatus||'Pending','সমস্যা সমাধান');}
  save(KEYS.orders,DB.orders);logActivity('🚚','ডেলিভারি আপডেট',`${o.id} — ${act}`);realtimeUpdate();renderOrders();dvDash();
}
/* ---- dashboard ---- */
function dvRows(){
  return DB.orders.filter(o=>{
    if(o.status==='Cancelled')return false;
    if(_dv.stage==='open'&&!_dvOpen(o))return false;
    if(_dv.stage==='Delivered'&&!(o.courierStatus==='Delivered'||o.status==='Delivered'))return false;
    if(['Pending','Processing','Shipped'].includes(_dv.stage)&&(o.status==='Delivered'||(o.courierStatus||'Pending')!==_dv.stage))return false;
    if(_dv.stage==='issue'&&!o.courierIssue)return false;
    if(_dv.courier&&(o.courierService||'')!==_dv.courier)return false;
    if(_dv.over&&!dvOverdue(o))return false;return true;});
}
function dvSet(k,v){_dv[k]=v;dvDash();}
function dvDash(){
  const all=DB.orders.filter(o=>o.status!=='Cancelled'),open=all.filter(_dvOpen),ship=open.filter(o=>o.courierStatus==='Shipped'),over=open.filter(dvOverdue),iss=open.filter(o=>o.courierIssue),cod=open.reduce((s,o)=>s+(o.courierStatus==='Shipped'||o.courierStatus==='Processing'?(o.courierCod!=null?o.courierCod:(o.payMethod==='COD'||!o.payMethod?o.total:0)):0),0);
  const wk=Date.now()-7*86400000,dw=all.filter(o=>(o.courierHistory||[]).some(h=>h.status==='Delivered'&&new Date(h.time).getTime()>wk)).length;
  const rows=dvRows().sort((a,b)=>(dvOverdue(b)-dvOverdue(a))||new Date(a.time)-new Date(b.time)).slice(0,50),cs=[...new Set(DB.orders.map(o=>o.courierService).filter(Boolean))];
  const S=[['open','সব চলমান'],['Pending','পেন্ডিং'],['Processing','প্রস্তুত'],['Shipped','পথে'],['issue','সমস্যা'],['Delivered','পৌঁছেছে']];
  openModal('🚚 ডেলিভারি ড্যাশবোর্ড',`<div class="dv-cards"><div><b>${open.length}</b><small>চলমান</small></div><div><b>${ship.length}</b><small>পথে</small></div><div class="${over.length?'bad':''}"><b>${over.length}</b><small>দেরি</small></div><div class="${iss.length?'bad':''}"><b>${iss.length}</b><small>সমস্যা</small></div><div><b>৳${Math.round(cod)}</b><small>COD বাকি</small></div><div class="ok"><b>${dw}</b><small>৭ দিনে পৌঁছেছে</small></div></div>
  <div class="lg-chips">${S.map(([k,l])=>`<button type="button" class="${_dv.stage===k?'on':''}" onclick="dvSet('stage','${k}')">${l}</button>`).join('')}<button type="button" class="${_dv.over?'on':''}" onclick="dvSet('over',${!_dv.over})">⏰ দেরি</button>
   <select onchange="dvSet('courier',this.value)" aria-label="কুরিয়ার"><option value="">সব কুরিয়ার</option>${cs.map(c=>`<option ${_dv.courier===c?'selected':''}>${_dvEsc(c)}</option>`).join('')}</select></div>
  <div class="dv-list">${rows.length?rows.map(o=>{const od=dvOverdue(o),st=o.courierStatus||'Pending';return `<div class="dv-row${od?' od':''}${o.courierIssue?' is':''}"><div class="dv-m"><b data-no-i18n>${_dvEsc(o.id)} · ${_dvEsc(o.custName)}</b><small data-no-i18n>${COURIER_ICONS[st]} ${COURIER_LABELS[st]}${o.courierService?' · '+_dvEsc(o.courierService):''}${o.courierTrackingNo?' · '+_dvEsc(o.courierTrackingNo):''}${o.courierExpected?' · '+_dvEsc(o.courierExpected):''}${od?' · ⏰ দেরি':''}${o.courierIssue?' · '+_DV_ISS[o.courierIssue]:''}</small><small data-no-i18n>📍 ${_dvEsc((o.address||o.custAddr||'—').slice(0,60))} · ৳${Math.round(o.courierCod!=null?o.courierCod:o.total)}</small></div>
   <div class="dv-a">${st!=='Shipped'&&st!=='Delivered'?`<button class="btn btn-info btn-sm" onclick="dvQuick('${o.id}','ship')" title="পাঠানো হয়েছে">🚚</button>`:''}${st!=='Delivered'?`<button class="btn btn-success btn-sm" onclick="dvQuick('${o.id}','deliver')" title="পৌঁছেছে">✅</button><button class="btn btn-warn btn-sm" onclick="dvQuick('${o.id}','${o.courierIssue?'clear':'fail'}')" title="${o.courierIssue?'সমস্যা সমাধান':'ব্যর্থ'}">${o.courierIssue?'🆗':'❌'}</button>`:''}<button class="btn btn-ghost btn-sm" onclick="dvWa('${o.id}')" title="WhatsApp">📱</button><button class="btn btn-ghost btn-sm" onclick="closeModal();openCourierModal('${o.id}')" title="বিস্তারিত">✏️</button></div></div>`;}).join(''):'<div style="text-align:center;color:var(--text2);padding:20px">এই ফিল্টারে কিছু নেই</div>'}</div>`,
  `<button class="btn btn-ghost" onclick="dvReport()">📊 কুরিয়ার রিপোর্ট</button><button class="btn btn-ghost" onclick="dvManifest()">🖨️ ম্যানিফেস্ট</button><button class="btn btn-ghost" onclick="dvManage()">🚛 কুরিয়ার তালিকা</button><button class="btn btn-primary" onclick="closeModal()">বন্ধ</button>`);
}
/* ---- report ---- */
function _dvStats(){
  const M={};DB.orders.filter(o=>o.courierService&&o.status!=='Cancelled').forEach(o=>{const m=M[o.courierService]=M[o.courierService]||{n:0,d:0,fail:0,ret:0,fee:0,days:[],cod:0};m.n++;m.fee+=+o.courierFee||0;
    if(o.courierIssue==='returned')m.ret++;else if(o.courierIssue)m.fail++;
    if(o.courierStatus==='Delivered'||o.status==='Delivered'){m.d++;m.cod+=o.courierCod!=null?o.courierCod:0;const s=_dvShipDate(o),h=(o.courierHistory||[]).filter(x=>x.status==='Delivered').pop();if(s&&h)m.days.push((new Date(h.time)-s)/86400000);}});
  return Object.entries(M).map(([k,m])=>({k,...m,avg:m.days.length?m.days.reduce((a,b)=>a+b,0)/m.days.length:null})).sort((a,b)=>b.n-a.n);
}
function dvReport(){
  const S=_dvStats();
  openModal('📊 কুরিয়ার রিপোর্ট',S.length?`<div class="dv-tbl"><div class="h"><span>কুরিয়ার</span><span>পার্সেল</span><span>পৌঁছেছে</span><span>সমস্যা</span><span>গড় দিন</span><span>চার্জ</span></div>${S.map(s=>`<div><span data-no-i18n>${_dvEsc(s.k)}</span><span>${s.n}</span><span>${s.d} (${Math.round(s.d/s.n*100)}%)</span><span>${s.fail+s.ret}</span><span>${s.avg==null?'—':s.avg.toFixed(1)}</span><span>৳${Math.round(s.fee)}</span></div>`).join('')}</div>`:'<div style="text-align:center;color:var(--text2);padding:20px">এখনো কোনো কুরিয়ার দেওয়া অর্ডার নেই</div>',`<button class="btn btn-ghost" onclick="dvExport()">📥 এক্সপোর্ট</button><button class="btn btn-primary" onclick="dvDash()">← ফিরে যান</button>`);
}
function dvExport(){
  const rows=[['অর্ডার','কাস্টমার','ফোন','ঠিকানা','কুরিয়ার','ট্র্যাকিং','স্ট্যাটাস','সমস্যা','সম্ভাব্য তারিখ','চার্জ','COD','মোট']];
  DB.orders.filter(o=>o.status!=='Cancelled'&&(o.courierService||o.courierStatus&&o.courierStatus!=='Pending')).forEach(o=>rows.push([o.id,o.custName,o.custPhone||'',o.address||o.custAddr||'',o.courierService||'',o.courierTrackingNo||'',COURIER_LABELS[o.courierStatus||'Pending'],_DV_ISS[o.courierIssue||'']&&o.courierIssue?_DV_ISS[o.courierIssue]:'',o.courierExpected||'',o.courierFee||0,o.courierCod!=null?o.courierCod:'',Math.round(o.total)]));
  if(rows.length<2){toast('কোনো ডেটা নেই','warn');return;}_exportRows(rows,{file:`Delivery-${today()}`,title:'ডেলিভারি রিপোর্ট'});
}
function dvManifest(){
  const L=DB.orders.filter(o=>o.status!=='Cancelled'&&_dvOpen(o)&&['Processing','Shipped'].includes(o.courierStatus||'Pending')&&(!_dv.courier||o.courierService===_dv.courier));
  if(!L.length){toast('ম্যানিফেস্টের জন্য কোনো অর্ডার নেই','warn');return;}
  const w=window.open('','_blank');if(!w){toast('পপ-আপ ব্লক করা আছে','warn');return;}
  const tot=L.reduce((s,o)=>s+(o.courierCod!=null?o.courierCod:(o.payMethod==='COD'||!o.payMethod?o.total:0)),0);
  w.document.write(`<html><head><meta charset="utf-8"><title>ম্যানিফেস্ট</title><style>body{font-family:sans-serif;padding:16px;font-size:12px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #999;padding:5px;text-align:left;vertical-align:top}</style></head><body><h3>${_dvEsc((DB.settings&&DB.settings.name)||'')} — ডেলিভারি ম্যানিফেস্ট ${today()}${_dv.courier?' ('+_dvEsc(_dv.courier)+')':''}</h3><table><tr><th>#</th><th>অর্ডার</th><th>কাস্টমার</th><th>ফোন</th><th>ঠিকানা</th><th>COD ৳</th><th>ট্র্যাকিং</th></tr>${L.map((o,i)=>`<tr><td>${i+1}</td><td>${_dvEsc(o.id)}</td><td>${_dvEsc(o.custName)}</td><td>${_dvEsc(o.custPhone||'')}</td><td>${_dvEsc(o.address||o.custAddr||'')}</td><td>${Math.round(o.courierCod!=null?o.courierCod:(o.payMethod==='COD'||!o.payMethod?o.total:0))}</td><td>${_dvEsc(o.courierTrackingNo||'')}</td></tr>`).join('')}</table><p><b>মোট ${L.length}টি পার্সেল · COD ৳${Math.round(tot)}</b></p><script>setTimeout(()=>print(),300)<\/script></body></html>`);w.document.close();
}
/* ---- manage couriers ---- */
function dvManage(){
  const L=dvList();
  openModal('🚛 কুরিয়ার তালিকা',`<div class="dv-mg">${L.map((c,i)=>`<div class="dv-mr"><input data-k="n" value="${_dvEsc(c.n)}" placeholder="নাম" aria-label="নাম"><input data-k="u" value="${_dvEsc(c.u)}" placeholder="ট্র্যাকিং লিংক ({id} বসবে)" aria-label="লিংক"><input data-k="p" value="${_dvEsc(c.p)}" placeholder="হেল্পলাইন" aria-label="ফোন"><button class="btn btn-ghost btn-sm" onclick="this.parentNode.remove()" aria-label="Delete">🗑️</button></div>`).join('')}</div><button class="btn btn-ghost btn-sm" onclick="dvAddRow()">➕ নতুন কুরিয়ার</button><div class="dv-mini">ℹ️ লিংকে ট্র্যাকিং নম্বরের জায়গায় <code>{id}</code> লিখুন।</div>`,
  `<button class="btn btn-ghost" onclick="dvDash()">বাতিল</button><button class="btn btn-primary" onclick="dvManageSave()">💾 সেভ</button>`);
}
function dvAddRow(){document.querySelector('.dv-mg').insertAdjacentHTML('beforeend','<div class="dv-mr"><input data-k="n" placeholder="নাম"><input data-k="u" placeholder="ট্র্যাকিং লিংক ({id} বসবে)"><input data-k="p" placeholder="হেল্পলাইন"><button class="btn btn-ghost btn-sm" onclick="this.parentNode.remove()">🗑️</button></div>');}
function dvManageSave(){
  const L=[...document.querySelectorAll('.dv-mr')].map(r=>{const g=k=>r.querySelector(`[data-k="${k}"]`).value.trim();return {n:g('n'),u:g('u'),p:g('p'),c:0};}).filter(c=>c.n);
  const bad=L.find(c=>c.u&&(!/^https?:\/\//i.test(c.u)||!c.u.includes('{id}')));if(bad){toast(`${bad.n}: লিংক https:// দিয়ে শুরু ও {id} থাকতে হবে`,'warn');return;}
  _dvSaveList(L);toast('🚛 কুরিয়ার তালিকা সেভ হয়েছে');dvDash();
}
/* ---- customer tracker extras ---- */
(function(){const o=window.trackerHtml;window.trackerHtml=function(ord){
  let h=o.apply(this,arguments);
  try{if(ord.status==='Cancelled')return h;const link=dvLink(ord),parts=[];
    if(ord.courierExpected&&ord.status!=='Delivered')parts.push(`<div>📅 সম্ভাব্য পৌঁছানো: <b>${new Date(ord.courierExpected+'T00:00:00').toLocaleDateString('bn-BD',{day:'numeric',month:'long'})}</b></div>`);
    if(ord.courierIssue&&ord.status!=='Delivered')parts.push(`<div class="dv-issue">${_DV_ISS[ord.courierIssue]||''}</div>`);
    if(ord.courierRider&&ord.courierStatus==='Shipped'&&ord.status!=='Delivered')parts.push(`<div>🛵 ডেলিভারি ম্যান: <b data-no-i18n>${_dvEsc(ord.courierRider)}</b>${ord.courierRiderPhone?` · <a href="tel:${_dvEsc(ord.courierRiderPhone)}">📞 ${_dvEsc(ord.courierRiderPhone)}</a>`:''}</div>`);
    if(link)parts.push(`<div><a href="${_dvEsc(link)}" target="_blank" rel="noopener">🔗 কুরিয়ারের সাইটে ট্র্যাক করুন</a></div>`);
    if(ord.courierCod&&ord.status!=='Delivered'&&ord.courierStatus==='Shipped')parts.push(`<div>💵 ডেলিভারিতে দিতে হবে: <b>৳${Math.round(ord.courierCod)}</b></div>`);
    if(parts.length)h+=`<div class="dv-cust">${parts.join('')}</div>`;}catch(e){console.error(e)}
  return h;};})();
/* ---- orders page entry ---- */
function _dvInject(){
  const page=$('page-orders');if(!page||$('dvBtns'))return;const row=page.querySelector('#ordStatsBar');if(!row)return;
  row.insertAdjacentHTML('afterend','<div id="dvBtns" class="dv-btns"><button class="btn btn-info btn-sm" onclick="dvDash()">🚚 ডেলিভারি ড্যাশবোর্ড <span id="dvBadge"></span></button><button class="btn btn-ghost btn-sm" onclick="dvManage()">🚛 কুরিয়ার তালিকা</button><button class="btn btn-ghost btn-sm" onclick="dvReport()">📊 কুরিয়ার রিপোর্ট</button></div>');
}
(function(){const o=window.renderOrders;window.renderOrders=function(){const r=o.apply(this,arguments);try{_dvInject();const op=DB.orders.filter(x=>x.status!=='Cancelled'&&_dvOpen(x)),od=op.filter(dvOverdue).length,b=$('dvBadge');if(b)b.innerHTML=od?`<span class="badge badge-warn">⏰ ${od}</span>`:'';
  document.querySelectorAll('#ordersBody tr').forEach(tr=>{const m=(tr.innerHTML.match(/openCourierModal\('([^']+)'\)/)||[])[1];if(!m)return;const ord=DB.orders.find(x=>x.id===m);if(ord&&dvOverdue(ord)){const b=tr.querySelector('button[onclick^="openCourierModal"]');if(b&&!b.querySelector('.dv-od'))b.insertAdjacentHTML('beforeend','<i class="dv-od" title="ডেলিভারিতে দেরি"></i>');}});}catch(e){console.error(e)}return r;};})();
