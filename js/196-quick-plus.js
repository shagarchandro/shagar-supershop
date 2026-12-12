// ══════════════════════════════════════
//  ⚡ দ্রুত কাজ v169: নিজের পছন্দের টাইল (৪–৮টি), লাইভ তথ্য, ১২টি অপশন
// ══════════════════════════════════════
(function(){
  const L=(b,e)=>window.LANG==='en'?e:b;
  const K='ss_qa5',DEF=['grn','float','cmp','backup'],MAX=8;
  const ls=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}};
  const sel=()=>{const a=ls(K,DEF).filter(k=>CAT[k]);return a.length?a:DEF;};
  const go=(id,after)=>`admGo('${id}')${after||''}`;
  function dues(){return (DB.sales||[]).filter(s=>(+s.dueAmount||0)>0.004);}
  const CAT={
    grn:{i:'📦',t:'GRN',fn:'openGRNModal()',sub:()=>{const n=(DB.settings.grns||[]).filter(g=>g.date===today()).length;return n?L(`আজ ${n}টি`,`${n} today`):L('পণ্য গ্রহণ','Receive stock');}},
    float:{i:'💰',t:'Float',fn:'openCashFloatModal()',sub:()=>{let f=0;try{f=(JSON.parse(localStorage.getItem('ss_cash_float')||'{}')[today()]||{}).amount||0;}catch(e){}return {s:f?fmt(f):L('আজ সেট করুন','Set today'),c:f?'':'warn'};}},
    cmp:{i:'📈',t:L('তুলনা','Compare'),fn:'showMonthComparison()',sub:()=>{try{const c=getMonthComparison();return `${L('বিক্রয়','Sales')} ${c.revChange>=0?'▲':'▼'} ${Math.abs(c.revChange).toFixed(0)}%`;}catch(e){return '—';}}},
    backup:{i:'💾',t:L('ব্যাকআপ','Backup'),fn:'openBackupCenter()',sub:()=>{const l=localStorage.getItem('ss_last_backup');const d=l?Math.floor((Date.now()-new Date(l).getTime())/864e5):null;return {s:d===null?L('নেওয়া হয়নি','Never'):d===0?L('আজ','Today'):L(`${d} দিন আগে`,`${d}d ago`),c:(d===null||d>=7)?'bad':''};}},
    close:{i:'🧾',t:L('দিন বন্ধ','Day close'),fn:'showDayClose()',sub:()=>{const td=today();const n=(DB.sales||[]).filter(s=>localDate(s.time)===td).length;return L(`আজ ${n}টি বিল`,`${n} bills today`);}},
    addp:{i:'➕',t:L('নতুন পণ্য','Add product'),fn:go('products',";setTimeout(()=>{try{openProductModal()}catch(e){}},250)"),sub:()=>L('দ্রুত যোগ','Quick add')},
    exp:{i:'💸',t:L('খরচ','Expense'),fn:go('expenses'),sub:()=>{const ym=today().slice(0,7);const v=(DB.expenses||[]).filter(e=>String(e.date||'').slice(0,7)===ym).reduce((s,e)=>s+(+e.amount||0),0);return L('মাসে ','Month ')+fmt(v);}},
    due:{i:'📒',t:L('বাকি','Dues'),fn:go('due'),sub:()=>{const d=dues();return {s:d.length?fmt(d.reduce((s,x)=>s+(+x.dueAmount||0),0)):L('কিছু নেই','None'),c:d.length?'warn':''};}},
    low:{i:'⚠️',t:L('কম স্টক','Low stock'),fn:go('products'),sub:()=>{let n=0;try{n=DB.products.filter(p=>isLowOrOutStock(p)).length;}catch(e){}return {s:n?L(`${n}টি পণ্য`,`${n} items`):L('সব ঠিক','All good'),c:n?'bad':''};}},
    ord:{i:'📋',t:L('অর্ডার','Orders'),fn:go('orders'),sub:()=>{const n=(DB.orders||[]).filter(o=>o.status==='Pending').length;return {s:n?L(`${n}টি পেন্ডিং`,`${n} pending`):L('কোনো পেন্ডিং নেই','None pending'),c:n?'warn':''};}},
    reo:{i:'🛒',t:L('রিঅর্ডার','Reorder'),fn:go('reorderplan'),sub:()=>L('কী কিনবেন','What to buy')},
    exr:{i:'⏳',t:L('মেয়াদ','Expiry'),fn:go('expiry'),sub:()=>{let n=0;try{n=JSON.parse(localStorage.getItem('ss_batches')||'[]').filter(b=>_opDays(b.exp)<=7).length;}catch(e){}return {s:n?L(`${n}টি ব্যাচ ৭ দিনে`,`${n} within 7d`):L('ঠিক আছে','OK'),c:n?'bad':''};}}
  };
  function render(){
    const box=document.querySelector('.adm-quick>div');if(!box) return;
    box.innerHTML=sel().map(k=>{const c=CAT[k];let s='';try{s=c.sub();}catch(e){s='';}const o=typeof s==='object'?s:{s:s,c:''};
      return `<button type="button" class="qa-tile ${o.c||''}" onclick="${c.fn}"><span class="qa-t" data-no-i18n>${c.i} ${c.t}</span><small data-no-i18n>${o.s}</small></button>`;}).join('');
    const hd=document.querySelector('.adm-quick>b');
    if(hd&&!hd.querySelector('.qa5-ed')){hd.classList.add('qa5-hd');hd.insertAdjacentHTML('beforeend',`<button type="button" class="qa5-ed" onclick="qa5Edit()" title="${L('টাইল বদলান','Customize')}" aria-label="${L('টাইল বদলান','Customize')}">✎</button>`);}
  }
  window.renderQuickActions=render;
  window.qa5Edit=function(){
    const cur=sel();
    openModal('⚡ '+L('দ্রুত কাজের টাইল বাছুন','Choose quick actions'),`<p style="font-size:12px;color:var(--text2);margin:0 0 8px" data-no-i18n>${L(`সর্বোচ্চ ${MAX}টি বাছুন`,`Pick up to ${MAX}`)}</p><div class="qa5-g">${Object.keys(CAT).map(k=>`<label class="qa5-o"><input type="checkbox" value="${k}" ${cur.includes(k)?'checked':''} onchange="qa5Lim(this)"><span data-no-i18n>${CAT[k].i} ${CAT[k].t}</span></label>`).join('')}</div>`,
    `<button class="btn btn-ghost" onclick="qa5Reset()">${L('ডিফল্ট','Default')}</button><button class="btn btn-primary" onclick="qa5Save()">💾 ${L('সেভ','Save')}</button>`);
  };
  window.qa5Lim=function(el){if(document.querySelectorAll('.qa5-g input:checked').length>MAX){el.checked=false;toast(L(`সর্বোচ্চ ${MAX}টি`,`Max ${MAX}`),'warn');}};
  window.qa5Save=function(){
    const v=[...document.querySelectorAll('.qa5-g input:checked')].map(x=>x.value);
    if(!v.length){toast(L('অন্তত একটি বাছুন','Pick at least one'),'warn');return;}
    try{localStorage.setItem(K,JSON.stringify(v));}catch(e){}closeModal();render();toast(L('টাইল সেভ হয়েছে ✅','Saved ✅'),'success');
  };
  window.qa5Reset=function(){try{localStorage.removeItem(K);}catch(e){}closeModal();render();};
  const r=window.realtimeUpdate;
  if(r) window.realtimeUpdate=function(){const x=r.apply(this,arguments);try{render();}catch(e){}return x;};
  const s=window.buildAdminSidebar;
  if(s) window.buildAdminSidebar=function(){const x=s.apply(this,arguments);try{render();}catch(e){}return x;};
  setTimeout(render,600);setInterval(render,30000);
})();
