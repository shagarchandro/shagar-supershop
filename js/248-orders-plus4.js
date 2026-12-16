/* ══ অনলাইন অর্ডার (অ্যাডমিন) v224: কাস্টমার অ্যাভাটার, ধাপের প্রগ্রেস, ফোনে কল লিংক ══ */
(function(){
  'use strict';
  const L=(b,e)=>window.LANG==='en'?e:b;
  const TINT=['#2563eb','#7c3aed','#0d9488','#ea7a12','#db2777','#0891b2','#4f46e5','#16a34a'];
  const tint=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return TINT[h%TINT.length];};
  const STEPS=['Pending','Confirmed','Delivered'];
  const LAB={Pending:['অপেক্ষায়','Pending'],Confirmed:['নিশ্চিত','Confirmed'],Delivered:['পৌঁছেছে','Delivered']};
  function rows(){
    document.querySelectorAll('#ordersBody tr').forEach(tr=>{
      if(tr.dataset.ox4)return;const td=tr.children;if(td.length<8)return;
      const sel=td[5]&&td[5].querySelector('select');if(!sel)return;tr.dataset.ox4='1';
      const st=sel.value,idx=STEPS.indexOf(st);
      // স্টেপার
      const stp=st==='Cancelled'?`<span class="ox4-stp x" title="${L('বাতিল','Cancelled')}">✕ ${L('বাতিল','Cancelled')}</span>`
        :`<span class="ox4-stp" role="img" aria-label="${L(LAB[st][0],LAB[st][1])}">${STEPS.map((s,i)=>`<i class="${i<idx?'done':i===idx?'cur':''}" title="${L(LAB[s][0],LAB[s][1])}"></i>`).join('')}</span>`;
      td[1].insertAdjacentHTML('beforeend',stp);
      // অ্যাভাটার
      const nm=td[2].childNodes[0]&&td[2].childNodes[0].textContent.trim();
      if(nm){td[2].classList.add('ox4-cu');td[2].insertAdjacentHTML('afterbegin',`<span class="ox4-av" style="--t:${tint(nm)}" aria-hidden="true">${Array.from(nm)[0]}</span>`);}
      // ফোন লিংক
      const ph=td[3].textContent.trim();
      if(/^[+0-9][0-9\s-]{6,}$/.test(ph))td[3].innerHTML=`<a class="ox4-tel" href="tel:${ph.replace(/[^0-9+]/g,'')}">📞 ${ph}</a>`;
    });
  }
  const o=window.renderOrders;
  if(typeof o==='function')window.renderOrders=function(){const r=o.apply(this,arguments);try{rows();}catch(e){console.error(e);}return r;};
  try{rows();}catch(e){}
})();
