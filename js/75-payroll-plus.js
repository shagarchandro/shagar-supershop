/* ══ বেতন প্লাস (v60) ══ */
const _pwLS=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const _pw={f:'',q:'',wd:_pwLS('ss_py_wd',26)};
const _pwMeth=[['cash','নগদ'],['bkash','বিকাশ'],['nagad','নগদ (Nagad)'],['bank','ব্যাংক']];
const _pwP=id=>(DB.payroll||[]).find(x=>x.id===id);
const _pwPaid=p=>p.status==='paid'?p.amount:Math.min(p.amount,+p.paidPart||0);
const _pwRem=p=>Math.max(0,p.amount-_pwPaid(p));
const _pwMonthDays=(m)=>{const [y,mm]=m.split('-').map(Number);return new Date(y,mm,0).getDate();};
function _pwPresent(p){return new Set((DB.attendance||[]).filter(a=>a.staffId===p.staffId&&a.date.slice(0,7)===p.month).map(a=>a.date)).size;}
/* ---- adjust modal ---- */
function pwAdjust(id){
  const p=_pwP(id);if(!p)return;const base=p.baseAmount??p.amount,wd=_pw.wd,pres=_pwPresent(p),abs=Math.max(0,wd-pres),daily=base/wd,hourly=daily/8;
  openModal(`⚙️ বেতন সমন্বয় — ${p.staffName} (${p.month})`,`
  <div class="pw-box"><span>উপস্থিত <b>${pres}</b> দিন</span><span>কর্মদিবস <input id="pw_wd" type="number" min="1" max="31" value="${wd}" oninput="pwCalc(${base})"></span><span>অনুপস্থিত <b id="pw_absn">${abs}</b></span></div>
  <div class="form-group"><label>মূল বেতন</label><input id="pw_base" type="number" min="0" value="${base}" oninput="pwCalc(this.value)"></div>
  <div class="two-col"><div class="form-group"><label>ওভারটাইম (ঘণ্টা)</label><input id="pw_oth" type="number" min="0" step="0.5" value="${p.otHours||''}" oninput="pwCalc()"></div><div class="form-group"><label>ঘণ্টা প্রতি রেট (৳)</label><input id="pw_otr" type="number" min="0" value="${p.otRate||Math.round(hourly*1.5)}" oninput="pwCalc()"></div></div>
  <div class="two-col"><div class="form-group"><label>অনুপস্থিতির দিন</label><input id="pw_abs" type="number" min="0" step="0.5" value="${p.absentDays!=null?p.absentDays:abs}" oninput="pwCalc()"></div><div class="form-group"><label>অন্য বোনাস (৳)</label><input id="pw_bonus" type="number" min="0" value="${Math.max(0,(p.bonus||0)-(p.otHours||0)*(p.otRate||0))}" oninput="pwCalc()"></div></div>
  <div class="two-col"><div class="form-group"><label>অগ্রিম/অন্য কর্তন (৳)</label><input id="pw_ded" type="number" min="0" value="${Math.max(0,(p.deduction||0)-(p.absentDays!=null?p.absentDays:0)*daily)}" oninput="pwCalc()"></div><div class="form-group"><label>নোট</label><input id="pw_note" value="${_esc(p.note||'')}"></div></div>
  <div class="pw-net" id="pw_net"></div>`,
  `<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button><button class="btn btn-primary" onclick="pwAdjustSave('${id}')">💾 সেভ করুন</button>`);
  pwCalc(base);
}
function _pwV(i){return parseFloat(($(i)||{}).value)||0;}
function pwCalc(){
  const base=_pwV('pw_base'),wd=Math.max(1,_pwV('pw_wd')),daily=base/wd,ot=_pwV('pw_oth')*_pwV('pw_otr'),absd=_pwV('pw_abs')*daily,ded=_pwV('pw_ded'),bo=_pwV('pw_bonus');
  const net=Math.max(0,base+ot+bo-absd-ded);
  const el=$('pw_net');if(el)el.innerHTML=`<span>দৈনিক রেট <b data-no-i18n>${fmt(daily)}</b></span><span>ওভারটাইম <b data-no-i18n>+${fmt(ot)}</b></span><span>অনুপস্থিতি কর্তন <b data-no-i18n>-${fmt(absd)}</b></span><span class="pw-tot">নিট বেতন <b data-no-i18n>${fmt(net)}</b></span>`;
  const a=$('pw_absn');if(a)a.textContent=Math.max(0,wd-(+(document.querySelector('#modalBody .pw-box b')||{textContent:0}).textContent||0));
}
function pwAdjustSave(id){
  const p=_pwP(id);if(!p)return;const base=_pwV('pw_base'),wd=Math.max(1,_pwV('pw_wd')),daily=base/wd;
  p.baseAmount=base;p.otHours=_pwV('pw_oth');p.otRate=_pwV('pw_otr');p.absentDays=_pwV('pw_abs');p.note=($('pw_note').value||'').trim();
  p.bonus=Math.round(p.otHours*p.otRate+_pwV('pw_bonus'));p.deduction=Math.round(p.absentDays*daily+_pwV('pw_ded'));
  p.amount=Math.max(0,base+p.bonus-p.deduction);
  _pw.wd=wd;try{localStorage.setItem('ss_py_wd',JSON.stringify(wd))}catch(e){}
  save(KEYS.payroll,DB.payroll);closeModal();renderPayroll();toast('✅ বেতন সমন্বয় সেভ হয়েছে');
}
/* ---- partial / method payment ---- */
function pwPay(id){
  const p=_pwP(id);if(!p)return;const rem=_pwRem(p);if(rem<=0){toast('ইতিমধ্যে পরিশোধিত','warn');return;}
  openModal(`💸 বেতন পরিশোধ — ${p.staffName}`,`<div class="pw-box"><span>নিট বেতন <b data-no-i18n>${fmt(p.amount)}</b></span><span>দেওয়া হয়েছে <b data-no-i18n>${fmt(_pwPaid(p))}</b></span><span>বাকি <b data-no-i18n>${fmt(rem)}</b></span></div>
  <div class="form-group"><label>এখন কত দিচ্ছেন (৳)</label><input id="pw_amt" type="number" min="1" max="${rem}" value="${rem}" style="font-size:18px;font-weight:700;text-align:center"></div>
  <div class="pw-q">${[['সবটা',1],['অর্ধেক',.5]].map(([l,f])=>`<button type="button" class="btn btn-ghost btn-sm" onclick="$('pw_amt').value=Math.round(${rem}*${f})">${l}</button>`).join('')}</div>
  <div class="form-group"><label>মাধ্যম</label><select id="pw_meth">${_pwMeth.map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select></div>`,
  `<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button><button class="btn btn-success" onclick="pwPayDo('${id}')">✅ পরিশোধ করুন</button>`);
}
function pwPayDo(id){
  const p=_pwP(id);if(!p)return;const rem=_pwRem(p),a=_pwV('pw_amt'),meth=$('pw_meth').value;
  if(!(a>0)||a>rem+.001){toast('সঠিক পরিমাণ দিন (সর্বোচ্চ '+fmt(rem)+')','warn');return;}
  closeModal();
  if(a>=rem-.001){_pw.meth=meth;markPayrollPaid(id);return;}
  p.paidPart=(+p.paidPart||0)+a;(p.parts=p.parts||[]).push({a,d:new Date().toISOString(),m:meth});
  save(KEYS.payroll,DB.payroll);
  DB.expenses.push({id:`e${uid()}`,title:`বেতন (আংশিক) — ${p.staffName} (${p.month})`,cat:'Salary',amount:a,date:localDate(new Date()),method:meth});save(KEYS.expenses,DB.expenses);
  logActivity('💵','আংশিক বেতন',`${p.staffName} — ${fmt(a)}`);toast(`✅ ${fmt(a)} দেওয়া হয়েছে — বাকি ${fmt(rem-a)}`);renderPayroll();
}
(function(){const o=window.markPayrollPaid;window.markPayrollPaid=function(id){
  const p=_pwP(id),meth=_pw.meth;_pw.meth=null;if(!p||p.status==='paid')return o.apply(this,arguments);
  const part=+p.paidPart||0,full=p.amount;let r;
  if(part>0){p.amount=Math.max(0,full-part);try{r=o.apply(this,arguments);}finally{p.amount=full;}p.paidPart=full;}
  else r=o.apply(this,arguments);
  try{const q=_pwP(id);if(q&&q.status==='paid'){if(meth){(q.parts=q.parts||[]).push({a:full-part,d:q.paidDate,m:meth});q.method=meth;}save(KEYS.payroll,DB.payroll);renderPayroll();}}catch(e){console.error(e)}
  return r;};})();
/* ---- staff history ---- */
function pwHistory(staffId){
  const L=(DB.payroll||[]).filter(p=>p.staffId===staffId).sort((a,b)=>b.month.localeCompare(a.month));if(!L.length)return;
  const tot=L.reduce((s,p)=>s+_pwPaid(p),0);
  openModal(`📜 বেতনের ইতিহাস — ${L[0].staffName}`,`<div class="pw-box"><span>মোট মাস <b>${L.length}</b></span><span>মোট দেওয়া <b data-no-i18n>${fmt(tot)}</b></span></div>${L.map(p=>`<div class="pw-h"><span data-no-i18n>${p.month}${p.note?`<small>${_esc(p.note)}</small>`:''}</span><span data-no-i18n>${fmt(p.amount)}${p.status==='paid'?' ✅':_pwPaid(p)?` <small>(${fmt(_pwPaid(p))} দেওয়া)</small>`:' ⏳'}</span></div>`).join('')}`,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>`);
}
/* ---- bar / rows ---- */
function pwF(f){_pw.f=_pw.f===f?'':f;renderPayroll();}
function pwQ(v){_pw.q=v;renderPayroll();}
function _pwBar(list,month){
  const page=$('page-payroll');if(!page)return;let w=$('pwBar');
  if(!w){w=document.createElement('div');w.id='pwBar';w.className='pw-bar';$('pyBar').insertAdjacentElement('afterend',w);}
  const n=new Date(),mons=[];for(let i=5;i>=0;i--){const d=new Date(n.getFullYear(),n.getMonth()-i,1),k=localMonth(d);mons.push([k,(DB.payroll||[]).filter(p=>p.month===k).reduce((s,p)=>s+p.amount,0)]);}
  const mx=Math.max(1,...mons.map(x=>x[1])),sales=DB.sales.filter(s=>localMonth(s.time)===month).reduce((s,x)=>s+x.total,0),tot=list.reduce((s,p)=>s+p.amount,0);
  const part=list.filter(p=>p.status!=='paid'&&_pwPaid(p)>0).length,due=list.filter(p=>p.status!=='paid').length;
  const act=document.activeElement&&document.activeElement.id==='pwSearch';
  w.innerHTML=`<div class="pw-ins">${sales>0&&tot>0?`<span>📊 বিক্রয়ের <b>${(tot/sales*100).toFixed(1)}%</b> বেতনে যাচ্ছে</span>`:''}${list.length?`<span>👥 গড় বেতন <b data-no-i18n>${fmt(tot/list.length)}</b></span>`:''}${part?`<span>🕐 আংশিক দেওয়া <b>${part}</b></span>`:''}</div>
  <div class="pw-row"><div class="ac-chips"><button type="button" class="${_pw.f==='due'?'on':''}" aria-pressed="${_pw.f==='due'}" onclick="pwF('due')">⏳ বাকি ${due}</button><button type="button" class="${_pw.f==='paid'?'on':''}" aria-pressed="${_pw.f==='paid'}" onclick="pwF('paid')">✅ পরিশোধিত ${list.length-due}</button></div><input id="pwSearch" type="search" placeholder="🔍 স্টাফ খুঁজুন..." value="${_esc(_pw.q)}" oninput="pwQ(this.value)"></div>
  <div class="pw-trend" role="img" aria-label="গত ৬ মাসের বেতন">${mons.map(([k,v])=>`<div title="${k}: ${Math.round(v)}"><i style="height:${Math.max(3,v/mx*40)}px" class="${k===month?'on':''}"></i><small data-no-i18n>${k.slice(5)}</small></div>`).join('')}</div>`;
  if(act){const i=$('pwSearch');i.focus();i.setSelectionRange(i.value.length,i.value.length);}
}
function _pwRows(list){
  const L={};_pwMeth.forEach(([v,l])=>L[v]=l);
  document.querySelectorAll('#payrollBody tr').forEach(tr=>{
    const m=tr.innerHTML.match(/printPayslip\('([^']+)'/);if(!m)return;const p=_pwP(m[1]);if(!p)return;
    const pres=_pwPresent(p),paid=_pwPaid(p);
    if(!tr.querySelector('.pw-sub')){
      const nm=tr.children[0].querySelector('span[data-no-i18n]')||tr.children[0];
      nm.setAttribute('onclick',`pwHistory('${p.staffId}')`);nm.classList.add('pw-link');nm.title='বেতনের ইতিহাস';
      tr.children[0].insertAdjacentHTML('beforeend',`<small class="pw-sub" data-no-i18n>📅 ${pres} দিন উপস্থিত${p.otHours?` · ⏱️ ${p.otHours}ঘ`:''}${p.absentDays?` · ❌ ${p.absentDays}দিন`:''}</small>`);
      if(p.status!=='paid'&&paid>0)tr.children[3].insertAdjacentHTML('beforeend',`<small class="pw-sub warn" data-no-i18n>🕐 ${fmt(paid)} দেওয়া · বাকি ${fmt(_pwRem(p))}</small>`);
      if(p.method)tr.children[3].insertAdjacentHTML('beforeend',`<small class="pw-sub" data-no-i18n>${L[p.method]||p.method}</small>`);
      const menu=tr.querySelector('.hr-menu,.pm-menu');
      if(p.status!=='paid'){
        const adj=tr.querySelector('[onclick*="openAdjustPayrollModal"]');if(adj)adj.setAttribute('onclick',`pwAdjust('${p.id}')`);
        const pay=tr.querySelector('[onclick*="markPayrollPaid"]');if(pay){pay.setAttribute('onclick',`pwPay('${p.id}')`);}
      }
    }
    const nm=(p.staffName||'').toLowerCase();
    const ok=(!_pw.q||nm.includes(_pw.q.toLowerCase()))&&(!_pw.f||(_pw.f==='paid'?p.status==='paid':p.status!=='paid'));
    tr.style.display=ok?'':'none';
  });
}
(function(){const o=window.renderPayroll;window.renderPayroll=function(){const r=o.apply(this,arguments);try{
  const month=$('payrollMonth').value||_payrollCurMonth(),list=DB.payroll.filter(p=>p.month===month);_pwBar(list,month);_pwRows(list);}catch(e){console.error(e)}return r;};})();
