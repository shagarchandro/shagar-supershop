/* ══ কার্যক্রম লগ প্লাস (v63) ══ */
const _LG_CATS=[['sale','🛒 বিক্রয়',/বিক্রয়|POS|রিটার্ন|বাকি|অর্ডার|কুপন|Flash|Loyalty|ডেলিভারি|রিভিউ|কাস্টমার|জন্মদিন|অ্যাপয়েন্টমেন্ট/],['stock','📦 স্টক',/পণ্য|স্টক|ক্যাটাগরি|লেবেল|সাপ্লায়ার|দাম|ইনভেন্টরি|শাখা/],['money','💰 হিসাব',/খরচ|বেতন|ক্যাশ|Cash|পরিশোধ|অগ্রিম|P&L|রাইট-অফ/],['staff','👥 স্টাফ',/স্টাফ|লগইন|ছুটি|হাজিরা|টার্গেট/],['sys','⚙️ সিস্টেম',/ব্যাকআপ|রিস্টোর|সেটিং|লগ|মুছ|পাসওয়ার্ড|এক্সপোর্ট/]];
const _LG_RISK=/মুছ|ব্যর্থ|রাইট-অফ|রিস্টোর|রিটার্ন|ডিলিট|বাতিল|⚠️|❌/;
const _lg={q:'',by:'',cat:'',range:'all',from:'',to:'',imp:false,pin:false,hideView:false,limit:60,pins:(()=>{try{return JSON.parse(localStorage.getItem('ss_log_pins'))||[]}catch(e){return[]}})()};
const _lgEsc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const _lgKey=l=>l.time+'|'+(l.title||'');
const _lgIsView=l=>/দেখা হয়েছে|দেখা$/.test(l.title||'');
function _lgCat(l){const t=(l.title||'')+' '+(l.detail||'');for(const [k,,re] of _LG_CATS)if(re.test(t))return k;return 'other';}
const _lgImp=l=>_LG_RISK.test((l.title||'')+(l.icon||''));
function logActivity(icon,title,detail=''){
  const by=currentStaff?currentStaff.name:(DB.adminUser||'Owner');
  DB.actLog.unshift({icon,title,detail,time:new Date().toISOString(),by});
  if(DB.actLog.length>1500)DB.actLog=DB.actLog.slice(0,1500);
  save(KEYS.actLog,DB.actLog);
}
function alSet(k,v){_lg[k]=v;if(k!=='limit')_lg.limit=60;_lgRender();}
function _lgRangeOk(l){
  const d=localDate(l.time),t=localDate(),ago=n=>localDate(new Date(Date.now()-n*86400000));
  switch(_lg.range){case 'today':return d===t;case 'yest':return d===ago(1);case '7':return d>=ago(6);case '30':return d>=ago(29);
    case 'custom':return(!_lg.from||d>=_lg.from)&&(!_lg.to||d<=_lg.to);default:return true;}
}
function _lgFiltered(skipCat){
  const q=_lg.q.toLowerCase().trim();
  return(DB.actLog||[]).filter(l=>_lgRangeOk(l)&&(!_lg.by||l.by===_lg.by)&&(skipCat||!_lg.cat||_lgCat(l)===_lg.cat)&&(!_lg.imp||_lgImp(l))&&(!_lg.pin||_lg.pins.includes(_lgKey(l)))&&(!_lg.hideView||!_lgIsView(l))&&(!q||`${l.title||''} ${l.detail||''} ${l.by||''}`.toLowerCase().includes(q)));
}
function _lgHl(s){s=_lgEsc(s);const q=_lgEsc(_lg.q.trim());if(!q)return s;const re=new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi');return s.replace(re,m=>`<mark>${m}</mark>`);}
function lgPin(i){const l=_lgFiltered()[i];if(!l)return;const k=_lgKey(l),x=_lg.pins.indexOf(k);if(x<0)_lg.pins.push(k);else _lg.pins.splice(x,1);try{localStorage.setItem('ss_log_pins',JSON.stringify(_lg.pins.slice(-200)))}catch(e){}_lgRender();}
function lgCopy(i){const l=_lgFiltered()[i];if(!l)return;const t=`${new Date(l.time).toLocaleString('bn-BD')} | ${l.by||''} | ${l.title||''}${l.detail?' | '+l.detail:''}`;navigator.clipboard?.writeText(t).then(()=>toast('📋 কপি হয়েছে')).catch(()=>toast('কপি করা যায়নি','warn'));}
function lgReset(){Object.assign(_lg,{q:'',by:'',cat:'',range:'all',from:'',to:'',imp:false,pin:false,hideView:false,limit:60});_lgRender();}
function alExport(){
  const L=_lgFiltered();if(!L.length){toast('কোনো ডেটা নেই','warn');return;}
  const cn=Object.fromEntries(_LG_CATS.map(c=>[c[0],c[1].replace(/^\S+\s/,'')]));
  const rows=[['সময়','কে','ধরন','কার্যক্রম','বিবরণ']];
  L.forEach(l=>rows.push([new Date(l.time).toLocaleString('bn-BD'),l.by||'',cn[_lgCat(l)]||'অন্যান্য',l.title||'',l.detail||'']));
  _exportRows(rows,{file:`Activity-${today()}`,title:'কার্যক্রম লগ'});
}
function clearActivityLog(){
  openModal('🗑️ লগ মুছুন',`<div style="display:grid;gap:8px"><button class="btn btn-ghost" onclick="lgClear(30)">৩০ দিনের পুরনো এন্ট্রি মুছুন</button><button class="btn btn-ghost" onclick="lgClear(7)">৭ দিনের পুরনো এন্ট্রি মুছুন</button><button class="btn btn-ghost" onclick="lgClear(-1)">শুধু "দেখা হয়েছে" ধরনের এন্ট্রি মুছুন</button><button class="btn btn-danger" onclick="lgClear(0)">সব মুছুন</button></div>`,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>`);
}
function lgClear(n){
  closeModal();
  const run=()=>{const b=DB.actLog.length;
    if(n===0)DB.actLog=[];else if(n<0)DB.actLog=DB.actLog.filter(l=>!_lgIsView(l));else{const cut=Date.now()-n*86400000;DB.actLog=DB.actLog.filter(l=>new Date(l.time).getTime()>=cut);}
    save(KEYS.actLog,DB.actLog);renderActivityLog();toast(`🗑️ ${b-DB.actLog.length}টি এন্ট্রি মোছা হয়েছে`,'warn');};
  confirm2(n===0?'সব কার্যক্রম লগ মুছে ফেলবেন?':'নির্বাচিত এন্ট্রি মুছে ফেলবেন?',run);
}
function _lgRender(){
  const page=$('page-activity'),el=$('actLogBody');if(!page||!el)return;
  const all=DB.actLog||[],en=window.LANG==='en',day=localDate(),yest=localDate(new Date(Date.now()-86400000));
  const tb=page.querySelector('.toolbar');
  [...page.querySelectorAll('#alBar')].forEach(x=>x.remove());
  let bar=$('lgBar');if(!bar){bar=document.createElement('div');bar.id='lgBar';bar.className='lg-bar';tb.insertAdjacentElement('beforebegin',bar);}
  const old=tb.querySelector('#alSearch');if(old)old.style.display='none';const oby=tb.querySelector('#alBy');if(oby)oby.style.display='none';
  const exp=[...tb.querySelectorAll('button')].find(b=>/alExport/.test(b.getAttribute('onclick')||''));if(exp&&!tb.dataset.lg){tb.dataset.lg=1;}
  const users=[...new Set(all.map(l=>l.by).filter(Boolean))],base=_lgFiltered(true),list=_lgFiltered();
  const cnt=k=>base.filter(l=>_lgCat(l)===k).length,todayN=all.filter(l=>localDate(l.time)===day).length,risk=all.filter(l=>localDate(l.time)===day&&_lgImp(l)).length;
  const R=[['all','সব'],['today','আজ'],['yest','গতকাল'],['7','৭ দিন'],['30','৩০ দিন'],['custom','তারিখ']];
  // hourly chart for filtered
  const hrs=Array(24).fill(0);list.forEach(l=>hrs[new Date(l.time).getHours()]++);const hm=Math.max(1,...hrs);
  const ucount={};list.forEach(l=>{const u=l.by||'?';ucount[u]=(ucount[u]||0)+1;});const ut=Object.entries(ucount).sort((a,b)=>b[1]-a[1]).slice(0,4);
  const focus=document.activeElement&&document.activeElement.id==='lgQ';const pos=focus?document.activeElement.selectionStart:0;
  bar.innerHTML=`<div class="lg-cards"><div class="lg-c"><b>${all.length}</b><small>মোট (সর্বোচ্চ ১৫০০)</small></div><div class="lg-c ok"><b>${todayN}</b><small>আজ</small></div><div class="lg-c ${risk?'bad':''}"><b>${risk}</b><small>আজ গুরুত্বপূর্ণ</small></div><div class="lg-c"><b>${users.length}</b><small>ব্যবহারকারী</small></div></div>
  <div class="lg-row"><input type="search" id="lgQ" value="${_lgEsc(_lg.q)}" placeholder="🔍 কার্যক্রম, বিবরণ বা নাম খুঁজুন..." aria-label="লগ খুঁজুন" oninput="alSet('q',this.value)">
   <select aria-label="ব্যবহারকারী" onchange="alSet('by',this.value)"><option value="">সব ব্যবহারকারী</option>${users.map(u=>`<option value="${_lgEsc(u)}"${_lg.by===u?' selected':''}>${_lgEsc(u)}</option>`).join('')}</select></div>
  <div class="lg-chips" role="group" aria-label="সময়">${R.map(([k,l])=>`<button type="button" class="${_lg.range===k?'on':''}" aria-pressed="${_lg.range===k}" onclick="alSet('range','${k}')">${l}</button>`).join('')}${_lg.range==='custom'?`<input type="date" value="${_lg.from}" aria-label="শুরু" onchange="alSet('from',this.value)"><input type="date" value="${_lg.to}" aria-label="শেষ" onchange="alSet('to',this.value)">`:''}</div>
  <div class="lg-chips" role="group" aria-label="ধরন"><button type="button" class="${!_lg.cat?'on':''}" onclick="alSet('cat','')">সব ধরন (${base.length})</button>${_LG_CATS.map(([k,l])=>`<button type="button" class="${_lg.cat===k?'on':''}" onclick="alSet('cat','${k}')">${l} (${cnt(k)})</button>`).join('')}<button type="button" class="${_lg.cat==='other'?'on':''}" onclick="alSet('cat','other')">📝 অন্যান্য (${cnt('other')})</button></div>
  <div class="lg-chips"><button type="button" class="${_lg.imp?'on':''}" aria-pressed="${_lg.imp}" onclick="alSet('imp',${!_lg.imp})">⚠️ গুরুত্বপূর্ণ</button><button type="button" class="${_lg.pin?'on':''}" aria-pressed="${_lg.pin}" onclick="alSet('pin',${!_lg.pin})">📌 পিন করা</button><button type="button" class="${_lg.hideView?'on':''}" aria-pressed="${_lg.hideView}" onclick="alSet('hideView',${!_lg.hideView})">🙈 "দেখা" লুকান</button>${(_lg.q||_lg.by||_lg.cat||_lg.range!=='all'||_lg.imp||_lg.pin||_lg.hideView)?'<button type="button" class="lg-x" onclick="lgReset()">✕ ফিল্টার মুছুন</button>':''}<button type="button" class="btn btn-success btn-sm lg-exp" onclick="alExport()">📥 এক্সপোর্ট (${list.length})</button></div>
  ${list.length>1?`<div class="lg-viz"><div class="lg-hrs" role="img" aria-label="ঘণ্টা অনুযায়ী কার্যক্রম">${hrs.map((v,h)=>`<i title="${h}:00 — ${v}" style="height:${Math.max(3,v/hm*100)}%"${v===hm?' class="pk"':''}></i>`).join('')}</div><div class="lg-hl"><span>০টা</span><span>১২টা</span><span>২৩টা</span></div>${ut.length>1?`<div class="lg-us">${ut.map(([u,n])=>`<span><b data-no-i18n>${_lgEsc(u)}</b> ${n}</span>`).join('')}</div>`:''}</div>`:''}`;
  if(focus){const q=$('lgQ');q.focus();try{q.setSelectionRange(pos,pos)}catch(e){}}
  if(!list.length){el.innerHTML=`<div class="sy-empty">${all.length?'এই ফিল্টারে কোনো কার্যক্রম নেই':'কোনো কার্যক্রম নেই'}</div>`;return;}
  const shown=list.slice(0,_lg.limit),groups={};shown.forEach(l=>{const d=localDate(l.time);(groups[d]=groups[d]||[]).push(l);});
  const idx=new Map(list.map((l,i)=>[l,i]));
  el.innerHTML=Object.keys(groups).sort().reverse().map(d=>{
    const head=d===day?(en?'Today':'আজ'):d===yest?(en?'Yesterday':'গতকাল'):new Date(d+'T00:00:00').toLocaleDateString(en?'en-GB':'bn-BD',{day:'numeric',month:'long',year:'numeric'});
    return `<section class="al-day"><h4>${head} <small>${groups[d].length}</small></h4>${groups[d].map(l=>{const i=idx.get(l),pin=_lg.pins.includes(_lgKey(l)),imp=_lgImp(l);
      return `<div class="activity-log-item al-item${imp?' lg-imp':''}${pin?' lg-pin':''}"><div class="al-icon" aria-hidden="true">${_lgEsc(l.icon||'📝')}</div>
      <div class="al-body"><div class="al-title"><span data-no-i18n>${_lgHl(l.title||'')}</span></div>${l.detail?`<div class="al-detail" data-no-i18n>${_lgHl(l.detail)}</div>`:''}
      <div class="al-time">${l.by?`<span data-no-i18n>👤 ${_lgEsc(l.by)}</span> · `:''}<time datetime="${_lgEsc(l.time)}">${new Date(l.time).toLocaleTimeString(en?'en-US':'bn-BD',{hour:'numeric',minute:'2-digit'})}</time> · ${_alAgo(l.time)}</div></div>
      <div class="lg-act"><button type="button" aria-label="Pin" aria-pressed="${pin}" onclick="lgPin(${i})">${pin?'📌':'📍'}</button><button type="button" aria-label="Copy" onclick="lgCopy(${i})">📋</button></div></div>`;}).join('')}</section>`;
  }).join('')+(list.length>shown.length?`<div style="text-align:center;margin-top:10px"><button class="btn btn-ghost" onclick="alSet('limit',${_lg.limit+60})">আরও দেখান (${list.length-shown.length}টি বাকি)</button></div>`:'');
}
function _alRender(){_lgRender();}
