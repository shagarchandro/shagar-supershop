// ══════════════════════════════════════
//  👥 কাস্টমার লিস্ট · 📆 অ্যাপয়েন্টমেন্ট আপডেট
//  সারাংশ কার্ড, দ্রুত ফিল্টার, আভাতার, "⋯ আরও" মেনু, পরের ধাপের বাটন
// ══════════════════════════════════════
const _pmEn=()=>window.LANG==='en';
const _pgCard=(ic,v,l,cls,on,fn)=>{const t=fn?'button type="button"':'div';return `<${t} class="pg-card ${cls||''}${on?' on':''}"${fn?` aria-pressed="${!!on}" onclick="${fn}"`:''}><span class="pg-ic" aria-hidden="true">${ic}</span><span><b>${v}</b><small>${l}</small></span></${fn?'button':'div'}>`;};
const _pgSort=(id,fn,opts)=>`<label class="pg-sort" id="${id}"><span>সাজান</span><select onchange="${fn}(this.value)">${opts.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label>`;
function _pgAgo(v){
  const d=Math.floor((Date.now()-new Date(v).getTime())/86400000);if(isNaN(d)) return '';
  const en=_pmEn();
  if(d<1) return en?'today':'আজ';
  if(d<31) return en?`${d} day${d>1?'s':''} ago`:`${d} দিন আগে`;
  const m=Math.floor(d/30);return en?`${m} mo ago`:`${m} মাস আগে`;
}
function _pgMenu(act,rest,labels){
  if(!rest.length) return;
  const fn=b=>((b.getAttribute('onclick')||'').match(/^(\w+)/)||[])[1];
  const w=document.createElement('span');w.className='pm-more-wrap';
  w.innerHTML='<button type="button" class="btn btn-ghost btn-sm pm-more" aria-label="আরও অ্যাকশন" aria-haspopup="true" onclick="pmMenu(this)">⋯</button><div class="pm-menu" role="menu"></div>';
  rest.forEach(b=>{b.classList.remove('btn-sm');b.setAttribute('role','menuitem');b.insertAdjacentHTML('beforeend',`<span class="pm-lbl">${_esc(labels[fn(b)]||b.title||'')}</span>`);w.lastChild.appendChild(b);});
  act.appendChild(w);
}

// ───────────── কাস্টমার লিস্ট ─────────────
const _cu={seg:''};
function cuSeg(k){_cu.seg=_cu.seg===k?'':k;renderCustomers();}
const _cuInactive=c=>c.orders>0&&c.last&&(Date.now()-new Date(c.last).getTime())>30*86400000;
function _cuDue(c){return c.phone?getDueSales().filter(s=>s.custPhone===c.phone).reduce((s,x)=>s+x.dueAmount,0):0;}
function _cuBar(){
  const page=$('page-customers');if(!page) return;
  let bar=$('cuBar');
  if(!bar){bar=document.createElement('div');bar.id='cuBar';bar.className='pg-bar';page.querySelector('.toolbar').insertAdjacentElement('beforebegin',bar);}
  const L=window._custList||[],cnt=f=>L.filter(f).length;
  const vip=cnt(c=>c.segment==='vip'),reg=cnt(c=>c.segment==='regular'),nw=cnt(c=>c.segment==='new'),ina=cnt(_cuInactive),due=cnt(c=>_cuDue(c)>0);
  const spent=L.reduce((s,c)=>s+c.spent,0),ord=L.reduce((s,c)=>s+c.orders,0);
  bar.innerHTML=`<div class="pg-cards">${_pgCard('👥',L.length,'মোট কাস্টমার')}${_pgCard('✓',DB.custUsers.length,'নিবন্ধিত','ok')}${_pgCard('💰',fmt(spent),'মোট খরচ')}${_pgCard('🧾',ord?fmt(spent/ord):'—','গড় অর্ডার মূল্য')}</div>
    <div class="pg-chips" role="group" aria-label="কাস্টমার গ্রুপ">${[['','সব',L.length],['vip','👑 VIP',vip],['regular','🔁 নিয়মিত',reg],['new','✨ নতুন',nw],['inactive','😴 ৩০+ দিন নেই',ina],['due','📒 বাকিদার',due]].map(([k,l,n])=>`<button type="button" class="${_cu.seg===k?'on':''}" aria-pressed="${_cu.seg===k}" onclick="cuSeg('${k}')">${l} <b>${n}</b></button>`).join('')}</div>`;
}
const _CU_LBL={openCustNoteModal:'নোট',exportCustVCard:'Contact (vCard)',deleteCustomer:'কাস্টমার মুছুন'};
function _cuDecorate(){
  const L=window._custList||[];
  document.querySelectorAll('#customersBody tr').forEach((tr,i)=>{
    const c=L[i];if(!c||tr.children.length<6) return;
    tr.classList.add('pg-row');
    const nm=tr.children[0];
    nm.innerHTML=`<div class="pg-nmcell"><span class="pg-av" aria-hidden="true" data-no-i18n>${_esc([...String(c.name)][0]||'?')}</span><span class="pg-nm">${nm.innerHTML}</span></div>`;
    const due=_cuDue(c);
    if(due>0) tr.children[1].insertAdjacentHTML('beforeend',`<small class="pg-sub warn">📒 ${fmt(due)}</small>`);
    if(c.last) tr.children[4].insertAdjacentHTML('beforeend',`<small class="pg-sub${_cuInactive(c)?' warn':''}" data-no-i18n>${_pgAgo(c.last)}</small>`);
    const act=tr.lastElementChild,btns=[...act.children],fn=b=>((b.getAttribute('onclick')||'').match(/^(\w+)/)||[])[1];
    _pgMenu(act,btns.filter(b=>/openCustNoteModal|exportCustVCard|deleteCustomer/.test(fn(b)||'')),_CU_LBL);
    act.classList.add('pg-act');
    const seg=_cu.seg;
    const ok=!seg||(seg==='inactive'?_cuInactive(c):seg==='due'?due>0:c.segment===seg);
    tr.style.display=ok?'':'none';
  });
}
(function(){const o=window.renderCustomers;window.renderCustomers=function(){const r=o.apply(this,arguments);try{_cuBar();_cuDecorate();}catch(e){console.error(e);}return r;};})();

// ───────────── অ্যাপয়েন্টমেন্ট ─────────────
function apShift(n){const d=new Date(($('apptDate').value||today())+'T00:00:00');d.setDate(d.getDate()+n);$('apptDate').value=localDate(d);renderAppointments();}
function apToday(){$('apptDate').value=today();renderAppointments();}
function apStatus(k){const s=$('apptStatus');s.value=s.value===k?'all':k;renderAppointments();}
const _AP_LBL={updateApptStatus:'',openApptModal:'সম্পাদনা',deleteAppt:'মুছুন'};
function _apBar(){
  const page=$('page-appointments');if(!page) return;
  const date=$('apptDate').value||today(),all=getAppointments().filter(a=>a.date===date),cur=$('apptStatus').value;
  let bar=$('apBar');
  if(!bar){bar=document.createElement('div');bar.id='apBar';bar.className='pg-bar';page.querySelector('.toolbar').insertAdjacentElement('beforebegin',bar);}
  const n=s=>all.filter(a=>a.status===s).length;
  const nowT=new Date().toTimeString().slice(0,5);
  const next=date===today()?all.filter(a=>(a.status==='pending'||a.status==='confirmed')&&a.time>=nowT).sort((a,b)=>a.time.localeCompare(b.time))[0]:null;
  bar.innerHTML=`<div class="pg-cards">${_pgCard('📆',all.length,'এই দিনে মোট','',cur==='all','apStatus(\'all\')')}${_pgCard('⏳',n('pending'),'অপেক্ষমান','warn',cur==='pending',"apStatus('pending')")}${_pgCard('✅',n('confirmed'),'নিশ্চিত','info',cur==='confirmed',"apStatus('confirmed')")}${_pgCard('✔️',n('done'),'সম্পন্ন','ok',cur==='done',"apStatus('done')")}${_pgCard('❌',n('cancelled'),'বাতিল','bad',cur==='cancelled',"apStatus('cancelled')")}</div>
    ${next?`<div class="ap-next" role="status">⏰ <span>পরের সিরিয়াল:</span> <b>${_esc(next.time)}</b> <b data-no-i18n>${_esc(next.custName)}</b>${next.service?` <small data-no-i18n>· ${_esc(next.service)}</small>`:''}</div>`:''}`;
  if(!$('apNav')){
    $('apptDate').insertAdjacentHTML('beforebegin','<span id="apNav" class="ap-nav"><button type="button" class="btn btn-ghost btn-sm" onclick="apShift(-1)" aria-label="আগের দিন">◀</button><button type="button" class="btn btn-ghost btn-sm" onclick="apToday()">আজ</button><button type="button" class="btn btn-ghost btn-sm" onclick="apShift(1)" aria-label="পরের দিন">▶</button></span>');
  }
}
function _apDecorate(){
  const date=$('apptDate').value||today(),isToday=date===today(),nowT=new Date().toTimeString().slice(0,5);
  document.querySelectorAll('#appointmentsBody tr').forEach(tr=>{
    if(tr.children.length<6) return;
    const badge=tr.children[3].querySelector('.badge'),cls=badge?badge.className:'';
    const st=/success/.test(cls)?'confirmed':/info/.test(cls)?'done':/danger/.test(cls)?'cancelled':'pending';
    tr.classList.add('pg-row','ap-'+st);
    const t=tr.children[0].textContent.trim();
    tr.children[0].innerHTML=`<span class="ap-time">${_esc(t)}</span>`+((isToday&&(st==='pending'||st==='confirmed')&&t<nowT)?`<small class="pg-sub warn">সময় পার হয়েছে</small>`:'');
    const note=tr.children[4].textContent.trim();
    if(note&&note!=='—') tr.children[2].insertAdjacentHTML('beforeend',`<small class="pg-sub" data-no-i18n>${_esc(note)}</small>`);
    const act=tr.lastElementChild,btns=[...act.children],fn=b=>((b.getAttribute('onclick')||'').match(/^(\w+)/)||[])[1];
    const arg=b=>((b.getAttribute('onclick')||'').match(/,'(\w+)'\)/)||[])[1];
    const main=btns.find(b=>fn(b)==='updateApptStatus'&&arg(b)===(st==='pending'?'confirmed':'done'));
    if(main){main.className='btn btn-success btn-sm pg-next';main.textContent=st==='pending'?'✅ নিশ্চিত':'✔️ সম্পন্ন';act.insertBefore(main,act.firstChild);}
    const wa=btns.find(b=>fn(b)==='apptWhatsApp');if(wa) act.insertBefore(wa,main?main.nextSibling:act.firstChild);
    const rest=btns.filter(b=>b!==main&&b!==wa);
    rest.forEach(b=>{if(fn(b)==='updateApptStatus'){const a=arg(b);b.title=a==='done'?'সম্পন্ন করুন':a==='confirmed'?'নিশ্চিত করুন':'বাতিল করুন';}});
    _pgMenu(act,rest,_AP_LBL);act.classList.add('pg-act');
  });
}
(function(){const o=window.renderAppointments;window.renderAppointments=function(){const r=o.apply(this,arguments);try{_apBar();_apDecorate();}catch(e){console.error(e);}return r;};})();
