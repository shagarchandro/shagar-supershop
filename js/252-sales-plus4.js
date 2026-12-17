/* ══ বিক্রয় ইতিহাস পলিশ (v228): ফিল্টার বার গুছানো, তারিখে লেবেল, সারির স্ট্যাটাস রং ══ */
(function(){
  'use strict';
  const L=(b,e)=>window.LANG==='en'?e:b;
  function tidy(){
    const pg=document.getElementById('page-sales');if(!pg)return;
    const tb=pg.querySelector('.toolbar');if(!tb||tb.dataset.slx)return;tb.dataset.slx='1';tb.classList.add('slx-tb');
    [['salesFrom','শুরু','From'],['salesTo','শেষ','To']].forEach(([id,bn,en])=>{
      const i=document.getElementById(id);if(!i||i.closest('.slx-dt'))return;
      const w=document.createElement('label');w.className='slx-dt';const s=document.createElement('span');s.textContent=L(bn,en);s.setAttribute('data-no-i18n','');
      i.parentNode.insertBefore(w,i);w.appendChild(s);w.appendChild(i);
    });
  }
  function rows(){
    const tb=document.getElementById('salesBody');if(!tb)return;
    tb.querySelectorAll('tr').forEach(tr=>{
      const due=!!tr.querySelector('.badge-danger');tr.classList.toggle('slx-due',due);
    });
  }
  const o=window.renderSales;
  if(typeof o==='function')window.renderSales=function(){const r=o.apply(this,arguments);try{tidy();rows();}catch(e){console.error(e);}return r;};
  document.addEventListener('DOMContentLoaded',()=>{try{tidy();}catch(e){}});
})();
