/* ══ কাস্টমার তালিকা প্লাস ৫ (v274): পেজিনেশন, সর্টযোগ্য কলাম, ফিল্টার-রিসেটসহ খালি অবস্থা, কম্প্যাক্ট সারি ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=v=>en()?String(v):_asBn(v);
  const E=s=>_esc(String(s==null?'':s));
  const PK='ss_cust_psz';
  let page=0,sig='';
  const size=()=>{let v=20;try{v=parseInt(localStorage.getItem(PK)||'20',10);}catch(e){}return [10,20,50,100,0].includes(v)?v:20;};

  /* কলাম সর্ট: th index -> [asc, desc] */
  const SORTS={0:['name','name'],2:['orders','orders'],3:['spend_asc','spend_desc'],4:['oldest','recent']};
  function heads(){
    const sel=document.getElementById('custSort');
    const ths=document.querySelectorAll('#page-customers .table-wrap thead th');
    if(!sel||!ths.length)return;
    ths.forEach((th,i)=>{
      const m=SORTS[i];if(!m)return;
      if(!th.dataset.cly){
        th.dataset.cly='1';th.classList.add('cly-sort');th.tabIndex=0;th.setAttribute('role','button');
        const go=()=>{const s=document.getElementById('custSort');const cur=s.value;
          let nx;if(i===0||i===2)nx=(cur===m[1])?(i===2?m[0]:m[1]):m[1];else nx=(cur===m[1])?m[0]:m[1];
          s.value=nx;page=0;renderCustomers();};
        th.addEventListener('click',go);
        th.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go();}});
        th.insertAdjacentHTML('beforeend','<i class="cly-ar" aria-hidden="true"></i>');
      }
      const v=sel.value,on=v===m[0]||v===m[1];
      th.classList.toggle('on',on);
      th.setAttribute('aria-sort',on?((v===m[0]&&m[0]!==m[1])?'ascending':'descending'):'none');
      const ar=th.querySelector('.cly-ar');if(ar)ar.textContent=on?((v===m[0]&&m[0]!==m[1])?'▲':'▼'):'↕';
    });
  }

  function reset(){
    const s=document.getElementById('custSearch');if(s)s.value='';
    const t=document.getElementById('custTierFilter');if(t)t.value='';
    window._custSpendFilter=null;
    ['custSpendMin','custSpendMax'].forEach(id=>{const e=document.getElementById(id);if(e)e.value='';});
    try{const c=document.querySelector('#cp2Bar button');if(c)c.click();}catch(e){}
    page=0;renderCustomers();
  }
  window.clyReset=reset;

  function filtersOn(){
    const g=id=>(document.getElementById(id)||{}).value;
    return !!(g('custSearch')||g('custTierFilter')||g('custSpendMin')||g('custSpendMax')||window._custSpendFilter);
  }

  function pager(total,sz,start,end){
    const tb=document.getElementById('cpxGrid')||document.querySelector('#page-customers .table-wrap');if(!tb)return;
    let pg=document.getElementById('clyPager');
    if(!pg){pg=document.createElement('div');pg.id='clyPager';pg.className='cly-pg';}
    if(pg.previousElementSibling!==tb)tb.insertAdjacentElement('afterend',pg);
    if(!total){pg.innerHTML='';return;}
    const pages=sz?Math.ceil(total/sz):1;
    const nums=[];if(pages<=7){for(let i=0;i<pages;i++)nums.push(i);}else{nums.push(0);let a=Math.max(1,page-1),b=Math.min(pages-2,page+1);if(a>1)nums.push(-1);for(let i=a;i<=b;i++)nums.push(i);if(b<pages-2)nums.push(-1);nums.push(pages-1);}
    pg.innerHTML=`<span class="cly-inf" data-no-i18n>${N(start+1)}–${N(end)} / ${L('মোট','of')} ${N(total)} ${L('জন','customers')}</span>
      ${pages>1?`<nav class="cly-nv" aria-label="${L('পেজ','Pages')}"><button type="button" class="cly-b" ${page===0?'disabled':''} onclick="clyGo(${page-1})" aria-label="${L('আগের পেজ','Previous page')}">‹</button>${nums.map(n=>n<0?'<span class="cly-dt">…</span>':`<button type="button" class="cly-b${n===page?' on':''}" ${n===page?'aria-current="page"':''} onclick="clyGo(${n})" data-no-i18n>${N(n+1)}</button>`).join('')}<button type="button" class="cly-b" ${page>=pages-1?'disabled':''} onclick="clyGo(${page+1})" aria-label="${L('পরের পেজ','Next page')}">›</button></nav>`:''}
      <label class="cly-sz">${L('প্রতি পেজে','Per page')} <select onchange="clySize(this.value)" aria-label="${L('প্রতি পেজে কতজন','Rows per page')}">${[10,20,50,100,0].map(v=>`<option value="${v}" ${v===sz?'selected':''}>${v?N(v):L('সব','All')}</option>`).join('')}</select></label>`;
  }
  window.clyGo=function(n){page=Math.max(0,n);renderCustomers();const t=document.querySelector('#page-customers .table-wrap');if(t&&t.getBoundingClientRect().top<0)t.scrollIntoView({block:'start',behavior:'smooth'});};
  window.clySize=function(v){try{localStorage.setItem(PK,String(v));}catch(e){}page=0;renderCustomers();};

  function apply(){
    const body=document.getElementById('customersBody');if(!body)return;
    const list=window._custList||[];
    heads();
    /* খালি অবস্থা */
    const rows=[...body.querySelectorAll('tr')].filter(tr=>tr.querySelector('.cz-chk'));
    if(!rows.length){
      const fo=filtersOn()||document.querySelector('#cp2Bar button.on, #cp2Bar button.active');
      body.innerHTML=`<tr class="cly-empty"><td colspan="6" data-no-i18n><div class="cly-em"><span aria-hidden="true">${fo?'🔎':'👥'}</span><b>${fo?L('এই ফিল্টারে কোনো কাস্টমার মেলেনি','No customers match these filters'):L('এখনো কোনো কাস্টমার নেই','No customers yet')}</b><p>${fo?L('সার্চ বা ফিল্টার বদলে দেখুন, অথবা সব মুছে আবার শুরু করুন।','Try a different search or clear all filters.'):L('POS-এ গ্রাহকের নাম ও ফোন দিয়ে বিল করলে বা "নতুন কাস্টমার" চাপলে এখানে যোগ হবে।','Customers appear here when you bill with a name and phone, or add one.')}</p>${fo?`<button type="button" class="btn btn-primary btn-sm" onclick="clyReset()">✕ ${L('সব ফিল্টার মুছুন','Clear all filters')}</button>`:''}</div></td></tr>`;
      pager(0,0,0,0);return;
    }
    /* পেজিনেশন */
    const s=list.map(c=>c.key).join('|');if(s!==sig){sig=s;page=0;}
    const sz=size(),total=rows.length,pages=sz?Math.ceil(total/sz):1;
    if(page>=pages)page=pages-1;
    const start=sz?page*sz:0,end=sz?Math.min(total,start+sz):total;
    rows.forEach((tr,i)=>tr.classList.toggle('cly-h',i<start||i>=end));
    const cards=[...document.querySelectorAll('#cpxGrid > *')];
    cards.forEach((c,i)=>c.classList.toggle('cly-h',cards.length===total&&(i<start||i>=end)));
    pager(total,sz,start,end);
  }
  function safe(){try{apply();}catch(e){console.error(e);}}
  const o=window.renderCustomers;
  if(typeof o==='function'){
    window.renderCustomers=function(){const r=o.apply(this,arguments);safe();return r;};
  }
  window.clyRefresh=safe;
})();
