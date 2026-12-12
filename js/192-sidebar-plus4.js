// ══════════════════════════════════════
//  🧭 সাইডবার v165: করণীয় তালিকা (লাইভ) + দ্রুত যোগ মেনু
// ══════════════════════════════════════
(function(){
  const L=(b,e)=>window.LANG==='en'?e:b;
  const OK='ss_sb5_open';
  const ls=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}};
  let open=true;try{open=localStorage.getItem(OK)!=='0';}catch(e){}
  function tasks(){
    const t=[];
    const po=(DB.orders||[]).filter(o=>o.status==='Pending').length;
    if(po) t.push({i:'📋',n:po,x:L('পেন্ডিং অনলাইন অর্ডার','Pending online orders'),go:'orders',c:'warn'});
    const rq=ls('ss_order_req',[]).filter(x=>x.st==='pending').length;
    if(rq) t.push({i:'↩️',n:rq,x:L('বাতিল/বদলের অনুরোধ','Cancel/change requests'),go:'orderreq',c:'warn'});
    const qa=ls('ss_qna',[]).filter(x=>!x.a&&!x.hidden).length;
    if(qa) t.push({i:'💬',n:qa,x:L('উত্তরহীন ক্রেতার প্রশ্ন','Unanswered questions'),go:'qna',c:'info'});
    const du=(DB.sales||[]).filter(s=>(+s.dueAmount||0)>0.004);
    if(du.length) t.push({i:'📒',n:du.length,x:L('বাকি বিল','Unpaid bills'),go:'due',c:'bad'});
    let lo=0;try{lo=DB.products.filter(p=>isLowOrOutStock(p)).length;}catch(e){}
    if(lo) t.push({i:'📦',n:lo,x:L('কম/শেষ স্টক','Low/out of stock'),go:'products',c:'bad'});
    return t;
  }
  function render(){
    const sb=document.getElementById('sidebar'),ref=sb&&sb.querySelector('.adm-side-search');if(!ref) return;
    let box=document.getElementById('sb5');
    if(!box){box=document.createElement('div');box.id='sb5';box.className='sb5';ref.insertAdjacentElement('afterend',box);}
    const t=tasks(),tot=t.reduce((s,x)=>s+x.n,0);
    box.innerHTML=`<div class="sb5-top"><button type="button" class="sb5-h" onclick="sb5Tog()" aria-expanded="${open}"><span data-no-i18n>🧭 ${L('করণীয়','To do')}</span><b data-no-i18n class="${tot?'has':''}">${tot||'✓'}</b><i>${open?'▾':'▸'}</i></button><button type="button" class="sb5-plus" onclick="sb5Menu(this)" aria-haspopup="true" title="${L('দ্রুত যোগ','Quick add')}">＋</button></div>
    ${open?`<div class="sb5-list">${t.length?t.map(x=>`<button type="button" class="sb5-r ${x.c}" onclick="admGo('${x.go}');closeSidebar&&window.innerWidth<=768&&closeSidebar()"><span>${x.i}</span><em data-no-i18n>${x.x}</em><b data-no-i18n>${x.n}</b></button>`).join(''):`<div class="sb5-ok" data-no-i18n>✅ ${L('এখন কোনো জরুরি কাজ নেই','Nothing urgent right now')}</div>`}</div>`:''}`;
  }
  window.sb5Tog=function(){open=!open;try{localStorage.setItem(OK,open?'1':'0');}catch(e){}render();};
  window.sb5Menu=function(btn){
    const old=document.getElementById('sb5m');if(old){old.remove();return;}
    const acts=[['🧾',L('নতুন বিল','New bill'),()=>{admGo('pos');setTimeout(()=>{const s=document.getElementById('posSearch');s&&s.focus();},300);}],
      ['📦',L('পণ্য যোগ','Add product'),()=>{admGo('products');setTimeout(()=>{try{openProductModal();}catch(e){}},250);}],
      ['💸',L('খরচ যোগ','Add expense'),()=>{admGo('expenses');}],
      ['👥',L('কাস্টমার','Customers'),()=>{admGo('customers');}],
      ['📓',L('ক্যাশবুক','Cashbook'),()=>{admGo('cashbook');}]];
    const m=document.createElement('div');m.id='sb5m';m.className='sb5-m';m.setAttribute('role','menu');
    acts.forEach(a=>{const b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');b.innerHTML=`<span>${a[0]}</span><em data-no-i18n>${a[1]}</em>`;b.onclick=()=>{m.remove();a[2]();if(window.innerWidth<=768&&typeof closeSidebar==='function')closeSidebar();};m.appendChild(b);});
    btn.parentNode.appendChild(m);
    setTimeout(()=>document.addEventListener('click',function h(e){if(!m.contains(e.target)&&e.target!==btn){m.remove();}document.removeEventListener('click',h);},{once:false}),0);
  };
  function init(){try{render();}catch(e){console.error(e);}}
  const o=window.showPage;
  if(typeof o==='function') window.showPage=function(){const r=o.apply(this,arguments);setTimeout(init,150);return r;};
  setTimeout(init,900);setTimeout(init,3000);setInterval(init,30000);
})();
