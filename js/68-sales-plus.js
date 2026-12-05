// ══════════════════════════════════════
//  💰 বিক্রয় ইতিহাস প্লাস: বিলের বিস্তারিত, বিশ্লেষণ (ঘণ্টা/বার/সেরা পণ্য/স্টাফ/মুনাফা),
//  দিন অনুযায়ী ভিউ, স্টাফ-টাকার সীমা-বাকি/রিটার্ন ফিল্টার
// ══════════════════════════════════════
const _sxEn=()=>window.LANG==='en';
const _sx={staff:'',min:'',max:'',flag:'',view:'bills'};
function sxSet(k,v){_sx[k]=v;salePage=1;renderSales();}
function _sxPass(s){
  if(_sx.staff&&(s.staffName||'')!==_sx.staff) return false;
  if(_sx.min!==''&&s.total<+_sx.min) return false;
  if(_sx.max!==''&&s.total>+_sx.max) return false;
  if(_sx.flag==='due'&&!(s.dueAmount>0)) return false;
  if(_sx.flag==='ref'&&!s.refunded) return false;
  if(_sx.flag==='disc'&&!(s.discount>0)) return false;
  return true;
}
// অন্যান্য ফাইল (সারাংশ কার্ড, এক্সপোর্ট) যেন একই ফিল্টার ধরে
function _smFiltered(){
  const q=($('salesSearch').value||'').toLowerCase(),from=$('salesFrom').value,to=$('salesTo').value,
    type=$('salesType').value,pay=$('salesPayment').value,br=($('salesBranch')||{value:''}).value;
  return DB.sales.filter(s=>(!q||s.id.toLowerCase().includes(q)||(s.custName||'').toLowerCase().includes(q)||(s.custPhone||'').includes(q))&&
    (!from||localDate(s.time)>=from)&&(!to||localDate(s.time)<=to)&&(!type||s.type===type)&&(!pay||s.payment===pay)&&(!br||s.branchId===br)&&_sxPass(s));
}
function _smOrdered(){
  const l=DB.sales.filter(_sxPass),t=s=>new Date(s.time).getTime();
  const S={old:(a,b)=>t(a)-t(b),high:(a,b)=>b.total-a.total,low:(a,b)=>a.total-b.total,due:(a,b)=>(b.dueAmount||0)-(a.dueAmount||0)||t(b)-t(a),new:(a,b)=>t(b)-t(a)}[_sm.sort||'new'];
  return l.sort(S);
}
(function(){
  const o=window._getFilteredSalesList;
  if(o) window._getFilteredSalesList=function(){return o.apply(this,arguments).filter(_sxPass);};
})();

// ───────────── অতিরিক্ত ফিল্টার ─────────────
function _sxFilters(){
  const bar=$('smBar');if(!bar) return;const en=_sxEn();
  let w=$('sxFilters');if(!w){w=document.createElement('div');w.id='sxFilters';w.className='sx-filters';bar.insertAdjacentElement('afterend',w);}
  const staff=[...new Set(DB.sales.map(s=>s.staffName).filter(Boolean))];
  const act=document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#sxFilters');
  if(act&&act.tagName!=='SELECT'&&document.activeElement.tagName==='INPUT') return;
  const chip=(k,l)=>`<button type="button" class="${_sx.flag===k?'on':''}" aria-pressed="${_sx.flag===k}" onclick="sxSet('flag','${_sx.flag===k?'':k}')">${l}</button>`;
  w.innerHTML=`${staff.length>1?`<label class="sx-f"><span>${en?'Staff':'স্টাফ'}</span><select onchange="sxSet('staff',this.value)" aria-label="${en?'Staff':'স্টাফ'}"><option value="">${en?'All':'সব'}</option>${staff.map(n=>`<option value="${_esc(n)}"${_sx.staff===n?' selected':''}>${_esc(n)}</option>`).join('')}</select></label>`:''}
    <label class="sx-f"><span>${en?'Amount':'টাকা'}</span><input type="number" min="0" placeholder="${en?'Min':'সর্বনিম্ন'}" value="${_sx.min}" onchange="sxSet('min',this.value)" aria-label="${en?'Minimum amount':'সর্বনিম্ন টাকা'}"><i>–</i><input type="number" min="0" placeholder="${en?'Max':'সর্বোচ্চ'}" value="${_sx.max}" onchange="sxSet('max',this.value)" aria-label="${en?'Maximum amount':'সর্বোচ্চ টাকা'}"></label>
    <span class="sx-chips" role="group">${chip('due','📒 '+(en?'With due':'বাকি আছে'))}${chip('ref','↩️ '+(en?'Refunded':'রিটার্ন'))}${chip('disc','🏷️ '+(en?'Discounted':'ছাড় দেওয়া'))}</span>
    <span class="spacer"></span>
    <span class="pp-view sx-view" role="group"><button type="button" class="${_sx.view==='bills'?'on':''}" aria-pressed="${_sx.view==='bills'}" onclick="sxSet('view','bills')">${en?'Bills':'বিল'}</button><button type="button" class="${_sx.view==='days'?'on':''}" aria-pressed="${_sx.view==='days'}" onclick="sxSet('view','days')">${en?'By day':'দিন অনুযায়ী'}</button></span>`;
}

// ───────────── বিশ্লেষণ ─────────────
function _sxCost(s){
  let c=0,ok=true;(s.items||[]).forEach(i=>{const p=DB.products.find(x=>x.id===i.productId),k=i.cost>0?i.cost:(p&&p.cost>0?p.cost:0);if(!k) ok=false;c+=k*(+i.qty||0);});
  return {c,ok};
}
function _sxInsights(){
  const bar=$('sxFilters');if(!bar) return;const en=_sxEn();
  let box=$('sxInsights');
  if(!box){box=document.createElement('details');box.id='sxInsights';box.className='sx-ins';bar.insertAdjacentElement('afterend',box);box.innerHTML='<summary></summary><div class="sx-body"></div>';}
  const list=_smFiltered().filter(s=>!s.refunded),sum=box.querySelector('summary');
  sum.textContent='📊 '+(en?'Analysis of the filtered sales':'ফিল্টার করা বিক্রয়ের বিশ্লেষণ');
  if(!box.open){box.dataset.dirty='1';return;}
  box.dataset.dirty='';_sxFill(list);
}
function _sxFill(list){
  const box=$('sxInsights'),body=box.querySelector('.sx-body'),en=_sxEn();
  if(!list.length){body.innerHTML=`<p class="sx-none">${en?'No sales to analyse':'বিশ্লেষণের মতো বিক্রয় নেই'}</p>`;return;}
  const hrs=new Array(24).fill(0),wd=new Array(7).fill(0),prod={},staff={};let rev=0,cost=0,costOk=0,units=0;
  list.forEach(s=>{
    const d=new Date(s.time);hrs[d.getHours()]+=s.total;wd[d.getDay()]+=s.total;rev+=s.total;
    const sc=_sxCost(s);if(sc.ok){cost+=sc.c;costOk+=s.total;}
    (s.items||[]).forEach(i=>{const e=prod[i.name]||(prod[i.name]={n:i.name,q:0,v:0});e.q+=+i.qty||0;e.v+=(+i.price||0)*(+i.qty||0);units+=+i.qty||0;});
    const k=s.staffName||(en?'Owner':'মালিক');const e=staff[k]||(staff[k]={n:k,b:0,v:0});e.b++;e.v+=s.total;
  });
  let lo=24,hi=0;hrs.forEach((v,i)=>{if(v>0){lo=Math.min(lo,i);hi=Math.max(hi,i);}});lo=Math.min(lo,hi);
  const mh=Math.max(...hrs,1),mw=Math.max(...wd,1),peak=hrs.indexOf(mh);
  const hl=h=>{const x=h%12||12;return `${x}${h<12?'am':'pm'}`;};
  const dn=en?['Sun','Mon','Tue','Wed','Thu','Fri','Sat']:['রবি','সোম','মঙ্গল','বুধ','বৃহ','শুক্র','শনি'];
  const top=Object.values(prod).sort((a,b)=>b.v-a.v).slice(0,5),st=Object.values(staff).sort((a,b)=>b.v-a.v).slice(0,5);
  let hb='';for(let h=lo;h<=hi;h++) hb+=`<div class="${h===peak?'peak':''}" title="${hl(h)}: ${fmt(hrs[h])}"><i style="height:${Math.max(hrs[h]/mh*100,hrs[h]>0?5:1)}%"></i><small>${(h-lo)%2===0?hl(h):''}</small></div>`;
  const profit=costOk>0?costOk-cost:null;
  body.innerHTML=`<div class="sx-kpis" data-no-i18n><div><b>${(units/list.length).toFixed(1)}</b><small>${en?'Items per bill':'বিলপ্রতি পণ্য'}</small></div><div><b>${fmt(rev/list.length)}</b><small>${en?'Average bill':'গড় বিল'}</small></div><div><b>${profit===null?'—':fmt(profit)}</b><small>${en?'Est. profit':'আনুমানিক মুনাফা'}${profit!==null&&costOk<rev?` (${Math.round(costOk/rev*100)}% ${en?'covered':'বিলে'})`:''}</small></div><div><b>${hl(peak)}</b><small>${en?'Busiest hour':'ব্যস্ততম ঘণ্টা'}</small></div></div>
    <div class="sx-cols">
      <section><h4>⏱️ ${en?'By hour':'ঘণ্টা অনুযায়ী'}</h4><div class="sx-bars">${hb}</div></section>
      <section><h4>📅 ${en?'By weekday':'বার অনুযায়ী'}</h4><div class="sx-bars w">${wd.map((v,i)=>`<div class="${v===mw?'peak':''}" title="${dn[i]}: ${fmt(v)}"><i style="height:${Math.max(v/mw*100,v>0?5:1)}%"></i><small>${dn[i]}</small></div>`).join('')}</div></section>
      <section><h4>🏆 ${en?'Top products':'সেরা পণ্য'}</h4><ul class="sx-list" data-no-i18n>${top.map(t=>`<li><span>${_esc(t.n)}</span><b>${fmt(t.v)}</b><small>×${t.q}</small></li>`).join('')}</ul></section>
      <section><h4>👤 ${en?'By staff':'স্টাফ অনুযায়ী'}</h4><ul class="sx-list" data-no-i18n>${st.map(t=>`<li><span>${_esc(t.n)}</span><b>${fmt(t.v)}</b><small>${t.b} ${en?'bills':'বিল'}</small></li>`).join('')}</ul></section>
    </div>`;
}
document.addEventListener('toggle',e=>{if(e.target&&e.target.id==='sxInsights'&&e.target.open&&e.target.dataset.dirty) _sxFill(_smFiltered().filter(s=>!s.refunded));},true);

// ───────────── দিন অনুযায়ী ভিউ ─────────────
function sxDay(d){const f=$('salesFrom'),t=$('salesTo');f.value=t.value=d;_sm.range='';_sx.view='bills';salePage=1;renderSales();}
function _sxDays(){
  const tw=document.querySelector('#page-sales .table-wrap');if(!tw) return;
  let box=$('sxDays');if(!box){box=document.createElement('div');box.id='sxDays';box.className='sx-days';tw.insertAdjacentElement('afterend',box);}
  const days=_sx.view==='days',pg=$('salesPagination');
  tw.style.display=days?'none':'';box.style.display=days?'':'none';if(pg) pg.style.display=days?'none':'';
  if(!days) return;const en=_sxEn(),m={};
  _smFiltered().forEach(s=>{const d=localDate(s.time),e=m[d]||(m[d]={d,b:0,v:0,due:0,ref:0});if(s.refunded){e.ref++;return;}e.b++;e.v+=s.total;e.due+=+s.dueAmount||0;});
  const rows=Object.values(m).sort((a,b)=>b.d.localeCompare(a.d)),mx=Math.max(...rows.map(r=>r.v),1);
  box.innerHTML=rows.length?`<div class="table-wrap"><table><thead><tr><th>${en?'Date':'তারিখ'}</th><th>${en?'Bills':'বিল'}</th><th>${en?'Sales':'বিক্রয়'}</th><th class="hide-xs">${en?'Avg bill':'গড় বিল'}</th><th class="hide-xs">${en?'Due':'বাকি'}</th><th class="hide-xs">${en?'Refunds':'রিটার্ন'}</th></tr></thead><tbody data-no-i18n>${rows.map(r=>`<tr class="sx-dayrow" tabindex="0" onclick="sxDay('${r.d}')" onkeydown="if(event.key==='Enter')sxDay('${r.d}')"><td>${new Date(r.d+'T00:00:00').toLocaleDateString(en?'en-GB':'bn-BD',{weekday:'short',day:'numeric',month:'short',year:'numeric'})}</td><td>${r.b}</td><td><div class="sx-dbar"><i style="width:${r.v/mx*100}%"></i><b>${fmt(r.v)}</b></div></td><td class="hide-xs">${r.b?fmt(r.v/r.b):'—'}</td><td class="hide-xs">${r.due>0?fmt(r.due):'—'}</td><td class="hide-xs">${r.ref||'—'}</td></tr>`).join('')}</tbody></table></div><p class="sx-note">${en?'Click a day to see its bills.':'কোনো দিনে ক্লিক করলে সেদিনের বিল দেখাবে।'}</p>`:`<p class="sx-none">${en?'No sales':'কোনো বিক্রয় নেই'}</p>`;
}

// ───────────── বিলের বিস্তারিত ─────────────
function sxView(id){
  const s=DB.sales.find(x=>x.id===id);if(!s) return;const en=_sxEn();
  const ph=String(s.custPhone||'').replace(/\D/g,'').slice(-10);
  const prev=ph.length>=6?DB.sales.filter(x=>x.id!==s.id&&!x.refunded&&String(x.custPhone||'').replace(/\D/g,'').slice(-10)===ph):[];
  const sc=_sxCost(s),sub=s.subtotal!=null?s.subtotal:(s.items||[]).reduce((a,i)=>a+i.price*i.qty,0);
  const row=(l,v,cls)=>v===''||v==null?'':`<div class="sx-r ${cls||''}"><span>${l}</span><b data-no-i18n>${v}</b></div>`;
  openModal(`🧾 ${en?'Bill':'বিল'} — ${_esc(s.id)}`,`
    <div class="sx-chips2" data-no-i18n>${s.refunded?`<span class="bad">↩️ ${en?'Refunded':'রিটার্ন হয়েছে'}</span>`:''}${s.dueAmount>0?`<span class="warn">📒 ${en?'Due':'বাকি'} ${fmt(s.dueAmount)}</span>`:''}${prev.length?`<span class="good">🔁 ${en?`${prev.length} earlier bills`:`আগে ${prev.length}টি বিল`}</span>`:''}</div>
    <div class="sx-meta">${row(en?'Customer':'কাস্টমার',_esc(s.custName||'—')+(s.custPhone?' · '+_esc(s.custPhone):''))}${row(en?'Date':'সময়',new Date(s.time).toLocaleString(en?'en-GB':'bn-BD'))}${row(en?'Payment':'পেমেন্ট',_esc(s.payment||'')+(s.splitCash>0?` (${en?'cash':'নগদ'} ${fmt(s.splitCash)})`:''))}${row(en?'Served by':'বিল করেছেন',_esc(s.staffName||''))}${row(en?'Branch':'শাখা',_esc(s.branchName||''))}${row(en?'Note':'নোট',_esc(s.note||''))}</div>
    <table class="sx-items"><thead><tr><th>${en?'Item':'পণ্য'}</th><th>${en?'Qty':'পরিমাণ'}</th><th>${en?'Price':'দাম'}</th><th>${en?'Total':'মোট'}</th></tr></thead><tbody data-no-i18n>${(s.items||[]).map(i=>`<tr><td>${_esc(i.name)}</td><td>${i.qty}</td><td>${fmt(i.price)}</td><td>${fmt(i.price*i.qty)}</td></tr>`).join('')}</tbody></table>
    <div class="sx-sum">${row(en?'Subtotal':'সাবটোটাল',fmt(sub))}${s.discount>0?row(en?'Discount':'ছাড়','−'+fmt(s.discount),'ok'):''}${s.tax>0?row(en?'Tax':'ট্যাক্স',fmt(s.tax)):''}${row(en?'Total':'সর্বমোট',fmt(s.total),'big')}${sc.ok&&(s.items||[]).length?row(en?'Est. profit':'আনুমানিক মুনাফা',fmt(s.total-(s.tax||0)-sc.c),'ok'):''}</div>`,
    `<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button><button class="btn btn-ghost btn-sm" onclick="closeModal();printReceipt(DB.sales.find(x=>x.id==='${_esc(id)}'))">🖨️ ${en?'Receipt':'রিসিপ্ট'}</button><button class="btn btn-ghost btn-sm" onclick="closeModal();printA4Invoice(DB.sales.find(x=>x.id==='${_esc(id)}'))">📄 A4</button><button class="btn btn-ghost btn-sm" onclick="closeModal();downloadInvoicePDF(DB.sales.find(x=>x.id==='${_esc(id)}'))">📥 PDF</button>${s.custPhone&&typeof shareOrderWhatsApp==='function'?`<button class="btn btn-whatsapp btn-sm" onclick="closeModal();shareOrderWhatsApp(DB.sales.find(x=>x.id==='${_esc(id)}'))">📱 WhatsApp</button>`:''}`);
}
function _sxRows(){
  document.querySelectorAll('#salesBody tr').forEach(tr=>{
    const code=tr.querySelector('code');if(!code||tr.dataset.sx) return;tr.dataset.sx='1';
    const id=code.textContent.trim();code.classList.add('sx-id');code.tabIndex=0;code.setAttribute('role','button');code.title=_sxEn()?'View bill':'বিল দেখুন';
    code.onclick=()=>sxView(id);code.onkeydown=e=>{if(e.key==='Enter') sxView(id);};
    const menu=tr.querySelector('.pm-menu');
    if(menu) menu.insertAdjacentHTML('afterbegin',`<button type="button" class="btn" role="menuitem" onclick="sxView('${_esc(id)}')">👁️ <span class="pm-lbl">${_sxEn()?'View bill':'বিল দেখুন'}</span></button>`);
  });
}
(function(){
  const o=window.renderSales;
  window.renderSales=function(){const r=o.apply(this,arguments);try{_sxFilters();_sxInsights();_sxRows();_sxDays();}catch(e){console.error(e);}return r;};
})();
