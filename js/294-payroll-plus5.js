/* ══ বেতন প্লাস ৫ (v271): সারিতে হিসাব ও প্রগ্রেস, মোট সারি, কম্প্যাক্ট মোবাইল ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_esc(String(s==null?'':s));
  const money=v=>fmt(v);
  const paidOf=p=>p.status==='paid'?(+p.amount||0):Math.min(+p.amount||0,+p.paidPart||0);

  function rows(){
    const body=document.getElementById('payrollBody');if(!body||typeof DB==='undefined')return;
    let tot=0,paid=0,n=0;
    body.querySelectorAll('tr').forEach(tr=>{
      const m=tr.innerHTML.match(/(?:pwPay|printPayslip|pwAdjust)\('([^']+)'/);if(!m)return;
      const p=(DB.payroll||[]).find(x=>x.id===m[1]);if(!p)return;
      const amt=+p.amount||0,pd=paidOf(p),pc=amt>0?Math.round(pd/amt*100):0;
      if(tr.style.display!=='none'){tot+=amt;paid+=pd;n++;}
      tr.dataset.pyy=p.status==='paid'?'paid':pd>0?'part':'due';
      const c=tr.cells[2];if(!c)return;
      const base=+p.baseAmount||0,bo=+p.bonus||0,de=+p.deduction||0;
      const parts=[`${L('মূল','Base')} ${money(base)}`];
      if(bo)parts.push(`+ ${money(bo)}`);
      if(de)parts.push(`− ${money(de)}`);
      const key=[amt,pd,base,bo,de].join('|');
      if(c.dataset.pyyK===key)return;
      c.dataset.pyyK=key;
      c.innerHTML=`<div class="pyy-amt" data-no-i18n><b>${money(amt)}</b>${(bo||de)?`<small>${E(parts.join(' '))}</small>`:''}<div class="pyy-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pc}"><u style="width:${pc}%"></u></div><small class="pyy-pd">${pd>0?`${money(pd)} / ${money(amt)}`:L('এখনো দেওয়া হয়নি','Nothing paid yet')}</small></div>`;
    });
    const tb=body.closest('table');if(!tb)return;tb.classList.add('pyy-t');
    let tf=tb.querySelector('tfoot.pyy-foot');
    if(!n){if(tf)tf.remove();return;}
    if(!tf){tf=document.createElement('tfoot');tf.className='pyy-foot';tb.appendChild(tf);}
    const cols=tb.querySelector('thead tr').children.length;
    tf.innerHTML=`<tr><td colspan="${cols}" data-no-i18n><div><span>${L('মোট','Total')} <b>${en()?n:_asBn(n)}</b> ${L('জন','people')}</span><span>${L('বেতন','Payroll')} <b>${money(tot)}</b></span><span class="ok">${L('পরিশোধিত','Paid')} <b>${money(paid)}</b></span><span class="${tot-paid>0?'warn':'ok'}">${L('বাকি','Due')} <b>${money(Math.max(0,tot-paid))}</b></span></div></td></tr>`;
  }
  function stat(){
    const pg=document.getElementById('page-payroll');if(!pg)return;
    const inp=document.getElementById('pwSearch');if(inp)inp.setAttribute('aria-label',L('স্টাফ খুঁজুন','Search staff'));
  }
  function refresh(){try{rows();stat();}catch(e){console.error(e)}}
  const o=window.renderPayroll;
  if(typeof o==='function'){
    window.renderPayroll=function(){const r=o.apply(this,arguments);try{refresh();setTimeout(refresh,300);}catch(e){console.error(e)}return r;};
  }
  window.pyyRefresh=refresh;
})();
