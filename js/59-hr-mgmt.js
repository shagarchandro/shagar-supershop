// ══════════════════════════════════════
//  🕒 স্টাফ হাজিরা · 💵 স্টাফ বেতন আপডেট
//  আজকের উপস্থিতি তালিকা, সারাংশ কার্ড, দ্রুত তারিখ/মাস বাটন, "⋯ আরও" মেনু
// ══════════════════════════════════════
const _hrEn=()=>window.LANG==='en';
const _hrCard=(ic,v,l,cls)=>`<div class="hr-card ${cls||''}"><span class="hr-ic" aria-hidden="true">${ic}</span><span><b>${v}</b><small>${l}</small></span></div>`;
const _hrAv=n=>`<span class="hr-av" aria-hidden="true" data-no-i18n>${_esc([...String(n||'?')][0])}</span>`;
function _hrMenu(act,rest,labels){
  if(!rest.length) return;
  const fn=b=>((b.getAttribute('onclick')||'').match(/^(\w+)/)||[])[1];
  const w=document.createElement('span');w.className='pm-more-wrap';
  w.innerHTML='<button type="button" class="btn btn-ghost btn-sm pm-more" aria-label="আরও অ্যাকশন" aria-haspopup="true" onclick="pmMenu(this)">⋯</button><div class="pm-menu" role="menu"></div>';
  rest.forEach(b=>{b.classList.remove('btn-sm');b.setAttribute('role','menuitem');b.insertAdjacentHTML('beforeend',`<span class="pm-lbl">${_esc(labels[fn(b)]||b.title||'')}</span>`);w.lastChild.appendChild(b);});
  act.appendChild(w);
}

// ───────────── হাজিরা ─────────────
const _at={range:''};
function atRange(k){
  const f=$('attFrom'),t=$('attTo'),n=new Date(),d=x=>localDate(x);
  if(_at.range===k||k==='all'){_at.range='';f.value=t.value='';}
  else{
    _at.range=k;
    if(k==='today') f.value=t.value=d(n);
    else if(k==='week'){const s=new Date(n);s.setDate(n.getDate()-6);f.value=d(s);t.value=d(n);}
    else{f.value=d(new Date(n.getFullYear(),n.getMonth(),1));t.value=d(n);}
  }
  renderAttendance();
}
function _atBar(list){
  const page=$('page-attendance');if(!page) return;
  $('attStats').style.display='none';
  let bar=$('atBar');
  if(!bar){bar=document.createElement('div');bar.id='atBar';bar.className='hr-bar';$('attStats').insertAdjacentElement('beforebegin',bar);}
  const day=_attTodayKey(),en=_hrEn();
  const people=[{id:'owner',name:DB.adminUser||'Owner'},...(DB.staff||[]).filter(s=>s.active!==false).map(s=>({id:s.id,name:s.name}))];
  const rec=id=>DB.attendance.find(a=>a.staffId===id&&a.date===day);
  const present=people.filter(p=>rec(p.id)),late=present.filter(p=>rec(p.id).checkIn&&_attIsLate(rec(p.id).checkIn,p.id));
  const absent=people.length-present.length;
  let ms=0,days=new Set();list.forEach(a=>{if(a.checkIn&&a.checkOut){ms+=new Date(a.checkOut)-new Date(a.checkIn);days.add(a.staffId+a.date);}});
  const hrs=ms/3600000,avg=days.size?hrs/days.size:0;
  const chip=p=>{const r=rec(p.id),st=!r?'absent':(r.checkIn&&_attIsLate(r.checkIn,p.id)?'late':(r.checkOut?'done':'in'));
    const lbl={absent:en?'Not in':'আসেননি',late:en?'Late':'দেরি',done:en?'Left':'ছুটি হয়েছে',in:en?'Working':'কাজে আছেন'}[st];
    return `<span class="hr-who ${st}">${_hrAv(p.name)}<span><b data-no-i18n>${_esc(p.name)}</b><small>${lbl}${r?' · '+_attFmtTime(r.checkIn):''}</small></span></span>`;};
  const chp=(k,l)=>`<button type="button" class="${_at.range===k?'on':''}" aria-pressed="${_at.range===k}" onclick="atRange('${k}')">${l}</button>`;
  bar.innerHTML=`<div class="hr-cards">${_hrCard('🟢',`${present.length}/${people.length}`,'আজ উপস্থিত','ok')}${_hrCard('⏰',late.length,'আজ দেরিতে',late.length?'warn':'')}${_hrCard('🔴',absent,'এখনো আসেননি',absent?'bad':'')}${_hrCard('⌛',`${Math.round(hrs)} ${en?'hrs':'ঘণ্টা'}`,'মোট কর্মঘণ্টা')}${_hrCard('📊',`${avg.toFixed(1)} ${en?'hrs':'ঘণ্টা'}`,'গড় কর্মঘণ্টা (প্রতি দিন)')}</div>
    <div class="hr-roster" role="list" aria-label="আজকের উপস্থিতি">${people.map(chip).join('')}</div>
    <div class="hr-chips" role="group" aria-label="দ্রুত তারিখ">${chp('today','আজ')}${chp('week','গত ৭ দিন')}${chp('month','এই মাস')}${chp('all','সব সময়')}</div>`;
}
function _atDecorate(){
  const days=['রবিবার','সোমবার','মঙ্গলবার','বুধবার','বৃহস্পতিবার','শুক্রবার','শনিবার'],en=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  document.querySelectorAll('#attendanceBody tr').forEach(tr=>{
    if(tr.children.length<7) return;
    tr.classList.add('hr-row');
    const nm=tr.children[0],name=nm.textContent.trim();
    nm.innerHTML=`<div class="hr-nm">${_hrAv(name)}<span data-no-i18n>${_esc(name)}</span></div>`;
    const dt=tr.children[1],ds=dt.textContent.trim(),d=new Date(ds+'T00:00:00');
    if(!isNaN(d)) dt.insertAdjacentHTML('beforeend',`<small class="hr-sub">${(_hrEn()?en:days)[d.getDay()]}</small>`);
    const late=tr.children[2].querySelector('.badge'),going=/চলমান|Ongoing/.test(tr.children[3].textContent);
    tr.classList.add(late?'hr-late':going?'hr-go':'hr-ok');
  });
}
(function(){
  const o=window.renderAttendance;
  window.renderAttendance=function(){
    const r=o.apply(this,arguments);
    try{
      const from=$('attFrom').value,to=$('attTo').value,sid=$('attStaffFilter').value,who=_attWhoAmI();
      let list=[...DB.attendance];
      if(currentStaff&&currentStaff.role!=='manager') list=list.filter(a=>a.staffId===who.id);
      if(from) list=list.filter(a=>a.date>=from);if(to) list=list.filter(a=>a.date<=to);if(sid) list=list.filter(a=>a.staffId===sid);
      _atBar(list);_atDecorate();
    }catch(e){console.error(e);}
    return r;
  };
})();

// ───────────── বেতন ─────────────
function pyShift(n){
  const el=$('payrollMonth'),[y,m]=(el.value||_payrollCurMonth()).split('-').map(Number),d=new Date(y,m-1+n,1);
  el.value=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');renderPayroll();
}
function pyNow(){$('payrollMonth').value=_payrollCurMonth();renderPayroll();}
const _PY_LBL={openAdjustPayrollModal:'বোনাস / কর্তন',downloadPayslipPDF:'পেস্লিপ PDF',deletePayrollEntry:'এন্ট্রি মুছুন'};
function _pyBar(list){
  const page=$('page-payroll');if(!page) return;
  $('payrollStats').style.display='none';
  let bar=$('pyBar');
  if(!bar){bar=document.createElement('div');bar.id='pyBar';bar.className='hr-bar';$('payrollStats').insertAdjacentElement('beforebegin',bar);}
  const sum=(a,f)=>a.reduce((s,p)=>s+(f(p)||0),0),total=sum(list,p=>p.amount),paid=sum(list.filter(p=>p.status==='paid'),p=>p.amount);
  const pc=total?Math.round(paid/total*100):0,np=list.filter(p=>p.status==='paid').length;
  const adv=(DB.settings.advances||[]).filter(a=>!a.deducted).reduce((s,a)=>s+(+a.amount||0),0);
  bar.innerHTML=`<div class="hr-cards">${_hrCard('💵',fmt(total),'এই মাসের মোট বেতন')}${_hrCard('✅',fmt(paid),'পরিশোধিত','ok')}${_hrCard('⏳',fmt(total-paid),'বাকি',total-paid?'warn':'')}${_hrCard('🎁',fmt(sum(list,p=>p.bonus)),'মোট বোনাস')}${_hrCard('➖',fmt(sum(list,p=>p.deduction)),'মোট কর্তন')}${_hrCard('💰',fmt(adv),'অগ্রিম বকেয়া (কর্তন বাকি)',adv?'bad':'')}</div>
    ${list.length?`<div class="hr-prog" role="img" aria-label="${pc}%"><span style="width:${pc}%"></span></div><div class="hr-legend"><span><b>${pc}%</b> বেতন পরিশোধ হয়েছে</span><span>${np}/${list.length} <span>জন পরিশোধিত</span></span></div>`:''}`;
  const tb=page.querySelector('.toolbar');
  if(!$('pyNav')) $('payrollMonth').insertAdjacentHTML('beforebegin','<span id="pyNav" class="hr-nav"><button type="button" class="btn btn-ghost btn-sm" onclick="pyShift(-1)" aria-label="আগের মাস">◀</button></span>');
  if(!$('pyNav2')) $('payrollMonth').insertAdjacentHTML('afterend','<span id="pyNav2" class="hr-nav"><button type="button" class="btn btn-ghost btn-sm" onclick="pyShift(1)" aria-label="পরের মাস">▶</button><button type="button" class="btn btn-ghost btn-sm" onclick="pyNow()">এই মাস</button></span>');
}
function _pyDecorate(list){
  document.querySelectorAll('#payrollBody tr').forEach((tr,i)=>{
    const p=list[i];if(!p||tr.children.length<6) return;
    tr.classList.add('hr-row',p.status==='paid'?'hr-ok':'hr-late');
    const nm=tr.children[0],name=nm.textContent.trim();
    nm.innerHTML=`<div class="hr-nm">${_hrAv(name)}<span data-no-i18n>${_esc(name)}</span></div>`;
    const act=tr.lastElementChild,btns=[...act.children],fn=b=>((b.getAttribute('onclick')||'').match(/^(\w+)/)||[])[1];
    _hrMenu(act,btns.filter(b=>/openAdjustPayrollModal|downloadPayslipPDF|deletePayrollEntry/.test(fn(b)||'')),_PY_LBL);
    act.classList.add('hr-act');
    const pay=btns.find(b=>fn(b)==='markPayrollPaid');if(pay) act.insertBefore(pay,act.firstChild);
  });
}
(function(){
  const o=window.renderPayroll;
  window.renderPayroll=function(){
    const r=o.apply(this,arguments);
    try{
      const month=$('payrollMonth').value||_payrollCurMonth();
      const list=DB.payroll.filter(p=>p.month===month).sort((a,b)=>a.staffName.localeCompare(b.staffName));
      _pyBar(list);_pyDecorate(list);
    }catch(e){console.error(e);}
    return r;
  };
})();
