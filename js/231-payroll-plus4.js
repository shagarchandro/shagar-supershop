/* ══ বেতন প্লাস ৪ (v205): মাস-ভিত্তিক বাল্ক পরিশোধ, অগ্রিম কিস্তি, এন্ট্রি মুছলে অগ্রিম/খরচ ফেরত, পরিশোধ ফেরত, বেতন স্বাস্থ্য-পরীক্ষা ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_esc(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  const month=()=>($('payrollMonth')&&$('payrollMonth').value)||_payrollCurMonth();
  const paidOf=p=>p.status==='paid'?p.amount:Math.min(p.amount,+p.paidPart||0);
  const remOf=p=>Math.max(0,p.amount-paidOf(p));
  const own=()=>!(typeof currentStaff!=='undefined'&&currentStaff);
  const expTitles=p=>[`বেতন — ${p.staffName} (${p.month})`,`বেতন (আংশিক) — ${p.staffName} (${p.month})`];
  const advs=()=>{if(!DB.settings.advances)DB.settings.advances=[];return DB.settings.advances;};
  const left=a=>Math.max(0,(+a.amount||0)-(+a.rec||(a.deducted&&a.rec==null?a.amount:0)||0));

  /* ── বেতন তৈরি: অগ্রিম বেতনের চেয়ে বেশি হলে বাকিটা পরের মাসে, কিস্তি মানা ── */
  window.generatePayrollForMonth=function(){
    const m=month();if(!DB.payroll)DB.payroll=[];const A=advs();
    const staff=(DB.staff||[]).filter(s=>s.active!==false);let added=0;const noSal=[];
    staff.forEach(s=>{
      if(!(+s.salary>0)){noSal.push(s.name);return;}
      if(DB.payroll.find(p=>p.staffId===s.id&&p.month===m))return;
      const pct=+s.commissionPct||0;
      const com=pct>0?Math.round((DB.sales||[]).filter(x=>(x.staffId||'owner')===s.id&&localMonth(x.time)===m).reduce((t,x)=>t+(+x.total||0),0)*pct/100):0;
      let avail=s.salary+com,tot=0;const alloc=[];
      A.filter(a=>a.staffId===s.id&&!a.deducted).sort((a,b)=>new Date(a.date)-new Date(b.date)).forEach(a=>{
        const rem=left(a),cap=(+a.perMonth>0)?Math.min(rem,+a.perMonth):rem,take=Math.min(cap,avail);
        if(take<=0)return;
        a.rec=(+a.rec||0)+take;avail-=take;tot+=take;alloc.push({id:a.id,amt:take});
        if(a.rec>=a.amount-.001){a.deducted=true;a.deductedMonth=m;}
      });
      DB.payroll.push({id:`pr${uid()}`,staffId:s.id,staffName:s.name,month:m,baseAmount:s.salary,bonus:com,deduction:tot,amount:Math.max(0,s.salary+com-tot),status:'due',paidDate:null,commissionAmt:com,advanceDeducted:tot,advAlloc:alloc});
      added++;
    });
    save(KEYS.payroll,DB.payroll);save(KEYS.settings,DB.settings);
    toast(added?L(`✅ ${N(added)} জনের বেতন এন্ট্রি তৈরি হয়েছে`,`✅ ${added} payroll entr${added>1?'ies':'y'} created`):L('এই মাসের এন্ট্রি ইতিমধ্যে আছে','Entries for this month already exist'),'success');
    if(noSal.length)setTimeout(()=>toast(L(`⚠️ বেতন সেট নেই: ${noSal.join(', ')}`,`⚠️ No salary set: ${noSal.join(', ')}`),'warn'),1300);
    renderPayroll();
  };

  /* ── বাল্ক পরিশোধ: শুধু নির্বাচিত মাস, আংশিক দেওয়া অংশ বাদে ── */
  window.bulkMarkPayrollPaid=function(){
    const m=month(),list=(DB.payroll||[]).filter(p=>p.month===m&&p.status!=='paid'&&remOf(p)>0);
    if(!list.length){toast(L('এই মাসে কোনো বাকি বেতন নেই','No unpaid salary this month'),'warn');return;}
    const tot=list.reduce((s,p)=>s+remOf(p),0);
    confirm2(L(`${m} মাসের ${N(list.length)}টি বাকি বেতন (মোট ${fmt(tot)}) একসাথে পরিশোধিত করবেন?`,`Mark ${list.length} unpaid salaries of ${m} (total ${fmt(tot)}) as paid?`),()=>{
      if(!DB.expenses)DB.expenses=[];
      list.forEach(p=>{const r=remOf(p);p.status='paid';p.paidDate=new Date().toISOString();(p.parts=p.parts||[]).push({a:r,d:p.paidDate,m:'cash'});p.paidPart=p.amount;
        DB.expenses.push({id:`e${uid()}`,title:`বেতন — ${p.staffName} (${p.month})`,cat:'Salary',amount:r,date:localDate(new Date())});});
      save(KEYS.payroll,DB.payroll);save(KEYS.expenses,DB.expenses);
      try{logActivity('💵','বাল্ক বেতন পরিশোধ',`${m}: ${list.length}টি`);}catch(e){}
      toast(L(`✅ ${N(list.length)}টি বেতন পরিশোধিত`,`✅ ${list.length} salaries paid`),'success');renderPayroll();
    });
  };

  /* ── এন্ট্রি মুছলে অগ্রিম ফেরত + খরচ বাদ ── */
  function undoPaidData(p){
    const T=expTitles(p);DB.expenses=(DB.expenses||[]).filter(e=>!(T.includes(e.title)&&e.cat==='Salary'));save(KEYS.expenses,DB.expenses);
  }
  function restoreAdv(p){
    const A=advs();
    if(p.advAlloc&&p.advAlloc.length)p.advAlloc.forEach(x=>{const a=A.find(y=>y.id===x.id);if(a){a.rec=Math.max(0,(+a.rec||0)-x.amt);a.deducted=false;a.deductedMonth=null;}});
    else A.filter(a=>a.staffId===p.staffId&&a.deducted&&a.deductedMonth===p.month).forEach(a=>{a.deducted=false;a.deductedMonth=null;a.rec=0;});
    save(KEYS.settings,DB.settings);
  }
  window.deletePayrollEntry=function(id){
    const p=(DB.payroll||[]).find(x=>x.id===id);if(!p)return;
    const paid=paidOf(p)>0;
    confirm2(L(`${p.staffName} (${p.month}) এন্ট্রি মুছবেন?${paid?' দেওয়া বেতনের খরচও বাদ যাবে।':''}${(p.advanceDeducted||0)>0?' কাটা অগ্রিম আবার বকেয়া হবে।':''}`,`Delete ${p.staffName} (${p.month})?${paid?' The paid salary expense will be removed.':''}${(p.advanceDeducted||0)>0?' Deducted advances become pending again.':''}`),()=>{
      if(paid)undoPaidData(p);restoreAdv(p);
      DB.payroll=DB.payroll.filter(x=>x.id!==id);save(KEYS.payroll,DB.payroll);
      toast(L('এন্ট্রি মুছে ফেলা হয়েছে','Entry deleted'),'warn');renderPayroll();
    });
  };

  /* ── পরিশোধ ফেরত ── */
  window.pyx4Undo=function(id){
    const p=(DB.payroll||[]).find(x=>x.id===id);if(!p)return;
    confirm2(L(`${p.staffName}-এর ${p.month} বেতন "বাকি" অবস্থায় ফিরিয়ে নেবেন? পরিশোধের খরচ এন্ট্রি বাদ যাবে।`,`Revert ${p.staffName}'s ${p.month} salary to unpaid? Its expense entries will be removed.`),()=>{
      undoPaidData(p);p.status='due';p.paidDate=null;p.paidPart=0;p.parts=[];p.method=null;
      save(KEYS.payroll,DB.payroll);try{logActivity('↩️','বেতন পরিশোধ ফেরত',`${p.staffName} (${p.month})`);}catch(e){}
      toast(L('বাকি অবস্থায় ফেরানো হয়েছে','Reverted to unpaid'),'success');renderPayroll();
    },L('ফেরত নিন','Revert'));
  };

  /* ── অগ্রিম: কিস্তি, টেবিল, মোছা ── */
  const oa=window.openAdvanceModal;
  window.openAdvanceModal=function(){const r=oa.apply(this,arguments);try{
    const n=$('adv_note');if(n&&!$('adv_inst'))n.closest('.form-group').insertAdjacentHTML('afterend',`<div class="form-group"><label>${L('মাসে কত করে কাটবে (৳, ঐচ্ছিক)','Monthly deduction (৳, optional)')}</label><input id="adv_inst" type="number" min="0" placeholder="${L('খালি = পরের বেতনে পুরোটা','empty = all from next salary')}"></div>`);}catch(e){console.error(e);}return r;};
  const sa=window.saveAdvance;
  window.saveAdvance=function(){
    const inst=+(($('adv_inst')||{}).value)||0,before=advs().length,r=sa.apply(this,arguments);
    try{const A=advs();if(A.length>before&&inst>0){A[0].perMonth=inst;save(KEYS.settings,DB.settings);renderAdvanceTable();}}catch(e){console.error(e);}return r;
  };
  window.deleteAdvance=function(id){
    const a=advs().find(x=>x.id===id);if(!a)return;
    confirm2(L('এই অগ্রিম মুছবেন? এর খরচ এন্ট্রিও বাদ যাবে।','Delete this advance? Its expense entry is removed too.'),()=>{
      const i=(DB.expenses||[]).findIndex(e=>e.cat==='Salary Advance'&&e.title===`অগ্রিম বেতন — ${a.staffName}`&&+e.amount===+a.amount);
      if(i>=0){DB.expenses.splice(i,1);save(KEYS.expenses,DB.expenses);}
      DB.settings.advances=advs().filter(x=>x.id!==id);save(KEYS.settings,DB.settings);renderAdvanceTable();toast(L('মুছে ফেলা হয়েছে','Deleted'),'warn');
    });
  };
  window.pyx4Inst=function(id){
    const a=advs().find(x=>x.id===id);if(!a)return;
    openModal(L('📆 অগ্রিম কিস্তি','📆 Advance installment'),`<div class="form-group"><label data-no-i18n>${E(a.staffName)} — ${fmt(left(a))} ${L('বাকি','left')}</label><input id="pyx4I" type="number" min="0" value="${+a.perMonth||''}" placeholder="${L('খালি = পুরোটা এক মাসে','empty = all in one month')}"></div>`,
      `<button class="btn btn-ghost" onclick="closeModal()">${L('বাতিল','Cancel')}</button><button class="btn btn-primary" onclick="pyx4InstSave('${E(id)}')">${L('সেভ','Save')}</button>`);
  };
  window.pyx4InstSave=function(id){const a=advs().find(x=>x.id===id);if(!a)return;const v=+($('pyx4I').value)||0;a.perMonth=v>0?v:0;save(KEYS.settings,DB.settings);closeModal();renderAdvanceTable();toast(L('সেভ হয়েছে','Saved'),'success');};
  window.renderAdvanceTable=function(){
    const tb=$('advanceTableBody');if(!tb)return;const list=advs();
    tb.innerHTML=list.length?list.map(a=>{
      const rec=a.deducted?a.amount:(+a.rec||0),st=a.deducted?`<span class="badge badge-success" data-no-i18n>✓ ${L('কর্তিত','Deducted')}${a.deductedMonth?' ('+E(a.deductedMonth)+')':''}</span>`
        :rec>0?`<span class="badge badge-warn" data-no-i18n>⏳ ${fmt(rec)} / ${fmt(a.amount)}</span>`:`<span class="badge badge-warn">⏳ ${L('বকেয়া','Pending')}</span>`;
      return `<tr><td style="font-weight:600" data-no-i18n>${E(a.staffName)}</td><td data-no-i18n>${fmt(a.amount)}${+a.perMonth>0?`<div style="font-size:10px;color:var(--text2)">${L('মাসে','per month')} ${fmt(a.perMonth)}</div>`:''}</td>
      <td class="hide-xs" style="font-size:11px;color:var(--text2)" data-no-i18n>${new Date(a.date).toLocaleDateString(en()?'en-GB':'bn-BD')}</td><td class="hide-xs" style="font-size:11px;color:var(--text2)" data-no-i18n>${E(a.note||'—')}</td>
      <td>${st}</td><td style="white-space:nowrap">${!a.deducted?`<button class="btn btn-ghost btn-sm" onclick="pyx4Inst('${E(a.id)}')" title="${L('কিস্তি','Installment')}" aria-label="${L('কিস্তি','Installment')}">📆</button>`:''}${!(+a.rec>0)&&!a.deducted?`<button class="btn btn-danger btn-sm" onclick="deleteAdvance('${E(a.id)}')" aria-label="${L('মুছুন','Delete')}">🗑️</button>`:''}${a.deducted?'—':''}</td></tr>`;}).join('')
      :`<tr><td colspan="6" style="text-align:center;color:var(--text2);padding:16px">${L('কোনো অগ্রিম বেতন এন্ট্রি নেই','No advance entries')}</td></tr>`;
  };

  /* ── বেতন স্বাস্থ্য-পরীক্ষা কার্ড ── */
  window.pyx4Go=function(m){$('payrollMonth').value=m;renderPayroll();};
  function panel(){
    const page=$('page-payroll');if(!page)return;const m=month(),P=DB.payroll||[],cur=P.filter(p=>p.month===m);
    const staff=(DB.staff||[]).filter(s=>s.active!==false),noSal=staff.filter(s=>!(+s.salary>0)),noEntry=staff.filter(s=>+s.salary>0&&!cur.find(p=>p.staffId===s.id));
    const old=P.filter(p=>p.month<m&&p.status!=='paid'&&remOf(p)>0),oldTot=old.reduce((s,p)=>s+remOf(p),0),oldMon=[...new Set(old.map(p=>p.month))].sort();
    const pend=advs().filter(a=>!a.deducted),pendTot=pend.reduce((s,a)=>s+left(a),0);
    const paidM=cur.reduce((s,p)=>s+paidOf(p),0),expM=(DB.expenses||[]).filter(e=>e.cat==='Salary'&&localMonth(e.date)===m).reduce((s,e)=>s+(+e.amount||0),0);
    const items=[];
    if(noEntry.length)items.push(`<div>📝 <b data-no-i18n>${N(noEntry.length)}</b> ${L('জনের এই মাসের বেতন এন্ট্রি নেই','staff have no entry this month')} <small data-no-i18n>(${E(noEntry.slice(0,4).map(s=>s.name).join(', '))}${noEntry.length>4?'…':''})</small> <button type="button" class="btn btn-primary btn-sm" onclick="generatePayrollForMonth()">${L('তৈরি করুন','Generate')}</button></div>`);
    if(noSal.length)items.push(`<div>⚠️ <b data-no-i18n>${N(noSal.length)}</b> ${L('জনের বেতন সেট করা নেই — স্টাফ পেজ থেকে দিন','staff have no salary set — add it on the Staff page')} <small data-no-i18n>(${E(noSal.slice(0,4).map(s=>s.name).join(', '))})</small></div>`);
    if(old.length)items.push(`<div>⏰ ${L('আগের মাসের বাকি','Unpaid from earlier months')}: <b data-no-i18n>${fmt(oldTot)}</b> <small data-no-i18n>(${N(old.length)} ${L('জন','people')})</small> ${oldMon.slice(-3).map(k=>`<button type="button" class="btn btn-ghost btn-sm" data-no-i18n onclick="pyx4Go('${k}')">${k}</button>`).join('')}</div>`);
    if(pendTot>0)items.push(`<div>💰 ${L('অগ্রিম এখনো কাটা বাকি','Advances still to deduct')}: <b data-no-i18n>${fmt(pendTot)}</b> <small data-no-i18n>(${N(pend.length)}টি)</small></div>`);
    if(cur.length&&Math.abs(paidM-expM)>1)items.push(`<div>🔎 ${L('পরিশোধিত বেতন','Salary paid')} <b data-no-i18n>${fmt(paidM)}</b> ≠ ${L('খরচে এন্ট্রি','expense entries')} <b data-no-i18n>${fmt(expM)}</b> <small>${L('(খরচ পেজে হাতে বদলালে এমন হয়)','(happens if expenses were edited by hand)')}</small></div>`);
    let w=$('pyx4');if(!items.length){if(w)w.remove();return;}
    if(!w){w=document.createElement('div');w.id='pyx4';w.className='pyx4';const a=$('pwBar')||$('pyBar');if(!a)return;a.insertAdjacentElement('afterend',w);}
    w.innerHTML=`<b>🩺 ${L('বেতন পরীক্ষা','Payroll check')}</b>${items.join('')}`;
  }
  function rows(){
    document.querySelectorAll('#payrollBody tr').forEach(tr=>{
      if(tr.querySelector('.pyx4-u'))return;const m=tr.innerHTML.match(/printPayslip\('([^']+)'/);if(!m)return;
      const p=(DB.payroll||[]).find(x=>x.id===m[1]);if(!p||p.status!=='paid'||!own())return;
      const c=tr.lastElementChild;if(c)c.insertAdjacentHTML('afterbegin',`<button type="button" class="btn btn-ghost btn-sm pyx4-u" onclick="pyx4Undo('${E(p.id)}')" title="${L('পরিশোধ ফেরত','Revert payment')}" aria-label="${L('পরিশোধ ফেরত','Revert payment')}">↩️</button>`);
    });
  }
  const o=window.renderPayroll;
  window.renderPayroll=function(){const r=o.apply(this,arguments);try{panel();rows();}catch(e){console.error(e);}return r;};
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"বেতন পরীক্ষা":"Payroll check"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
