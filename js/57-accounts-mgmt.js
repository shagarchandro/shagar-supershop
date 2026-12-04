// ══════════════════════════════════════
//  📒 বাকি / Due · 💸 খরচ · 📖 ক্যাশবুক আপডেট
//  সারাংশ কার্ড, বার চার্ট, দ্রুত ফিল্টার, সাজানো, "⋯ আরও" মেনু
// ══════════════════════════════════════
const _en=()=>window.LANG==='en';
const _acCard=(ic,v,l,cls,extra)=>`<div class="ac-card ${cls||''}"><span class="ac-ic" aria-hidden="true">${ic}</span><span><b>${v}${extra||''}</b><small>${l}</small></span></div>`;
const _acSortWrap=(id,fn,opts)=>`<label class="ac-sort" id="${id}"><span>সাজান</span><select onchange="${fn}(this.value)">${opts.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label>`;
const _acChip=(on,fn,arg,l)=>`<button type="button" class="${on?'on':''}" aria-pressed="${on}" onclick="${fn}('${arg}')">${l}</button>`;
const _AC_COLS=['#16a34a','#3b82f6','#f59e0b','#a855f7','#64748b'];
function _acMenu(act,rest,labels){
  if(!rest.length) return;
  const fn=b=>((b.getAttribute('onclick')||'').match(/^(\w+)/)||[])[1];
  const w=document.createElement('span');w.className='pm-more-wrap';
  w.innerHTML='<button type="button" class="btn btn-ghost btn-sm pm-more" aria-label="আরও অ্যাকশন" aria-haspopup="true" onclick="pmMenu(this)">⋯</button><div class="pm-menu" role="menu"></div>';
  rest.forEach(b=>{b.classList.remove('btn-sm');b.setAttribute('role','menuitem');b.insertAdjacentHTML('beforeend',`<span class="pm-lbl">${_esc(labels[fn(b)]||b.title||'')}</span>`);w.lastChild.appendChild(b);});
  act.appendChild(w);
}

// ───────────── বাকি / Due ─────────────
const _dm={sort:'',age:''};
const _dmAge=s=>{const d=Math.floor((Date.now()-new Date(s.time).getTime())/86400000);return d>30?'old':d>15?'mid':'fresh';};
function dmSort(v){_dm.sort=v;renderDuePage();}
function dmAge(k){_dm.age=_dm.age===k?'':k;renderDuePage();}
function dmWho(name){const i=$('dueSearch');if(i){i.value=i.value===name?'':name;renderDuePage();}}
function _dmBar(){
  const page=$('page-due');if(!page) return;
  $('dueStats').style.display='none';$('dueAgingSummary').style.display='none';
  let bar=$('dmBar');
  if(!bar){bar=document.createElement('div');bar.id='dmBar';bar.className='ac-bar';$('dueStats').insertAdjacentElement('beforebegin',bar);}
  const L=getDueSales(),tot=L.reduce((s,x)=>s+x.dueAmount,0);
  const col=DB.sales.filter(s=>s.dueHistory&&s.dueHistory.length).reduce((s,x)=>s+(x.total-x.dueAmount),0);
  const g={fresh:0,mid:0,old:0};L.forEach(s=>g[_dmAge(s)]+=s.dueAmount);
  const by={};L.forEach(s=>{const k=s.custPhone||s.custName;by[k]=by[k]||{n:s.custName,a:0};by[k].a+=s.dueAmount;});
  const top=Object.values(by).sort((a,b)=>b.a-a.a).slice(0,3);
  const seg=[['fresh','০–১৫ দিন','var(--success)'],['mid','১৫–৩০ দিন','var(--warning)'],['old','৩০+ দিন','var(--danger)']];
  bar.innerHTML=`<div class="ac-cards">${_acCard('📒',fmt(tot),'মোট বাকি',tot?'bad':'')}${_acCard('🧾',L.length,'বাকি বিল')}${_acCard('👥',new Set(L.map(s=>s.custPhone||s.custName)).size,'বাকিদার কাস্টমার')}${_acCard('💰',fmt(col),'আদায়কৃত (সর্বমোট)','ok')}</div>
    ${tot?`<div class="ac-split" role="group" aria-label="বাকির বয়স">${seg.map(([k,,c])=>`<button type="button" aria-pressed="${_dm.age===k}" class="${_dm.age===k?'on':''}" style="flex:${Math.max(g[k],tot*.04)};background:${c}" onclick="dmAge('${k}')" ${g[k]?'':'disabled'}></button>`).join('')}</div>
    <div class="ac-legend">${seg.map(([k,l,c])=>`<span><i style="background:${c}"></i>${l}: <b data-no-i18n>${fmt(g[k])}</b></span>`).join('')}</div>`:''}
    ${top.length?`<div class="ac-chips" role="group" aria-label="শীর্ষ বাকিদার"><span class="ac-lbl">শীর্ষ বাকিদার</span>${top.map(t=>`<button type="button" data-no-i18n onclick="dmWho(this.dataset.n)" data-n="${_esc(t.n)}">${_esc(t.n)} · ${fmt(t.a)}</button>`).join('')}</div>`:''}`;
  if(!$('dmSortWrap')){
    const sp=page.querySelector('.toolbar .spacer');
    sp.insertAdjacentHTML('beforebegin',_acSortWrap('dmSortWrap','dmSort',[['','নতুন আগে'],['due','বাকি বেশি আগে'],['old','পুরনো বাকি আগে']]));
  }
  $('dmSortWrap').querySelector('select').value=_dm.sort;
}
const _DM_LBL={viewDueHistory:'আদায়ের ইতিহাস',showCustomerDueStatement:'কাস্টমার স্টেটমেন্ট',openWriteOffModal:'রাইট-অফ করুন'};
function _dmDecorate(){
  const body=$('dueTableBody'),rows=[];
  body.querySelectorAll('tr').forEach(tr=>{
    const m=tr.innerHTML.match(/(?:viewDueHistory|openCollectDueModal)\('([^']+)'/);if(!m) return;
    const s=DB.sales.find(x=>x.id===m[1]);if(!s) return;
    tr.dataset.dm='1';tr.classList.add('ac-row');
    if(s.dueAmount>0) tr.classList.add('ac-'+_dmAge(s));
    const pct=s.total>0?Math.round(((s.paidAmount||0)/s.total)*100):0;
    tr.children[5].insertAdjacentHTML('beforeend',`<div class="ac-prog" title="${pct}%"><span style="width:${pct}%"></span></div><small class="ac-sub" data-no-i18n>${pct}% ${_en()?"paid":"জমা"}</small>`);
    const act=tr.lastElementChild,btns=[...act.children],fn=b=>((b.getAttribute('onclick')||'').match(/^(\w+)/)||[])[1];
    const rest=btns.filter(b=>/viewDueHistory|showCustomerDueStatement|openWriteOffModal/.test(fn(b)||''));
    act.classList.add('ac-act');_acMenu(act,rest,_DM_LBL);
    tr.style.display=(_dm.age&&!(s.dueAmount>0&&_dmAge(s)===_dm.age))?'none':'';
    rows.push([tr,s]);
  });
  const S={due:(a,b)=>b[1].dueAmount-a[1].dueAmount,old:(a,b)=>new Date(a[1].time)-new Date(b[1].time)}[_dm.sort];
  if(S) rows.sort(S).forEach(([tr])=>body.appendChild(tr));
}
(function(){const o=window.renderDuePage;window.renderDuePage=function(){const r=o.apply(this,arguments);try{_dmBar();_dmDecorate();}catch(e){console.error(e);}return r;};})();

// ───────────── খরচের হিসাব ─────────────
const _xm={sort:'',range:''};
function xmSort(v){_xm.sort=v;renderExp();}
function xmCat(c){const s=$('expCatFilter');s.value=s.value===c?'':c;renderExp();}
function xmRange(k){
  const f=$('expFrom'),t=$('expTo');
  if(_xm.range===k||k==='all'){_xm.range='';f.value=t.value='';}
  else{
    _xm.range=k;const n=new Date(),a=localDate(new Date(n.getFullYear(),n.getMonth()+(k==='last'?-1:0),1)),b=localDate(new Date(n.getFullYear(),n.getMonth()+(k==='last'?0:1),0));
    f.value=a;t.value=b;
  }
  renderExp();
}
function _xmBar(list){
  const page=$('page-expenses');if(!page) return;
  $('expStats').style.display='none';
  let bar=$('xmBar');
  if(!bar){bar=document.createElement('div');bar.id='xmBar';bar.className='ac-bar';$('expStats').insertAdjacentElement('beforebegin',bar);}
  const mo=today().slice(0,7),n=new Date();
  const lm=localMonth(new Date(n.getFullYear(),n.getMonth()-1,1));
  const sum=a=>a.reduce((s,e)=>s+(+e.amount||0),0);
  const cur=DB.expenses.filter(e=>e.date.slice(0,7)===mo),prev=sum(DB.expenses.filter(e=>e.date.slice(0,7)===lm)),m=sum(cur);
  let cmp='';if(prev>0){const d=(m-prev)/prev*100;cmp=`<em class="${d>0?'down':'up'}">${d>0?'▲':'▼'} ${Math.abs(d).toFixed(1)}%</em>`;}
  const profit=DB.sales.filter(s=>!s.refunded).reduce((s,x)=>s+x.total,0)-sum(DB.expenses);
  const by={};cur.forEach(e=>by[e.cat]=(by[e.cat]||0)+(+e.amount||0));
  const keys=Object.keys(by).sort((a,b)=>by[b]-by[a]),curCat=$('expCatFilter').value;
  const ic={Rent:'🏠',Salary:'👷',Utilities:'⚡',Other:'📌'};
  bar.innerHTML=`<div class="ac-cards">${_acCard('📅',fmt(m),'এই মাসের খরচ','',cmp)}${_acCard('📆',fmt(m/Math.max(1,n.getDate())),'দৈনিক গড় (এই মাস)')}${_acCard('💸',fmt(sum(DB.expenses)),'মোট খরচ')}${_acCard('📈',fmt(profit),'নিট মুনাফা',profit<0?'bad':'ok')}${_acCard('🔎',fmt(sum(list)),`ফিল্টারে ${list.length}টি এন্ট্রি`)}</div>
    ${m>0?`<div class="ac-split" role="group" aria-label="ক্যাটাগরি অনুযায়ী">${keys.map((k,i)=>`<button type="button" aria-pressed="${curCat===k}" class="${curCat===k?'on':''}" style="flex:${by[k]};background:${_AC_COLS[i%5]}" onclick="xmCat('${k}')" title="${_esc(k)}"></button>`).join('')}</div>
    <div class="ac-legend">${keys.map((k,i)=>`<span><i style="background:${_AC_COLS[i%5]}"></i><span data-no-i18n>${ic[k]||'📌'} ${_esc(k)} ${Math.round(by[k]/m*100)}%</span></span>`).join('')}</div>`:''}
    <div class="ac-chips" role="group" aria-label="দ্রুত তারিখ">${_acChip(_xm.range==='month','xmRange','month','এই মাস')}${_acChip(_xm.range==='last','xmRange','last','গত মাস')}${_acChip(false,'xmRange','all','সব সময়')}</div>`;
  if(!$('xmSortWrap')){
    page.querySelector('.toolbar .spacer').insertAdjacentHTML('beforebegin',_acSortWrap('xmSortWrap','xmSort',[['','নতুন আগে'],['old','পুরনো আগে'],['high','পরিমাণ বেশি আগে'],['low','পরিমাণ কম আগে']]));
  }
  $('xmSortWrap').querySelector('select').value=_xm.sort;
}
(function(){
  const o=window.renderExp;
  window.renderExp=function(){
    const full=DB.expenses,t=e=>e.date+'';
    const S={old:(a,b)=>t(a).localeCompare(t(b)),high:(a,b)=>b.amount-a.amount,low:(a,b)=>a.amount-b.amount}[_xm.sort]||((a,b)=>t(b).localeCompare(t(a)));
    let r;try{DB.expenses=full.slice().sort(S);r=o.apply(this,arguments);}finally{DB.expenses=full;}
    try{
      const q=($('expSearch').value||'').toLowerCase(),c=$('expCatFilter').value,f=$('expFrom').value,to=$('expTo').value;
      const list=full.filter(e=>(!q||e.title.toLowerCase().includes(q)||(e.note||'').toLowerCase().includes(q))&&(!c||e.cat===c)&&(!f||e.date>=f)&&(!to||e.date<=to));
      _xmBar(list);
      const mx=Math.max(1,...list.map(e=>+e.amount||0));
      document.querySelectorAll('#expBody tr').forEach((tr,i)=>{
        const e=[...list].sort(S)[i];if(!e||tr.children.length<6) return;
        tr.classList.add('ac-row');
        tr.children[2].insertAdjacentHTML('beforeend',`<div class="ac-prog bad"><span style="width:${(+e.amount||0)/mx*100}%"></span></div>`);
        if(e.note) tr.children[0].insertAdjacentHTML('beforeend',`<small class="ac-sub show-xs" data-no-i18n>${_esc(e.note)}</small>`);
        tr.lastElementChild.classList.add('ac-act');
      });
    }catch(e){console.error(e);}
    return r;
  };
})();

// ───────────── ক্যাশবুক ─────────────
function cbxDay(d){$('cbDate').value=d;renderCashbook();}
function _cbxNet(all,date){
  const ins=all.filter(e=>e.date===date&&e.type==='in').reduce((s,e)=>s+e.amount,0),out=all.filter(e=>e.date===date&&e.type==='out').reduce((s,e)=>s+e.amount,0);
  const pos=DB.sales.filter(s=>localDate(s.time)===date).reduce((s,x)=>s+(x.paidAmount||x.total),0);
  return {in:ins+pos,out,net:ins+pos-out};
}
function _cbxBar(){
  const page=$('page-cashbook');if(!page) return;
  $('cashbookStats').style.display='none';
  let bar=$('cbxBar');
  if(!bar){bar=document.createElement('div');bar.id='cbxBar';bar.className='ac-bar';$('cashbookStats').insertAdjacentElement('beforebegin',bar);}
  const date=$('cbDate').value||today(),all=getCashbookEntries();
  const day=_cbxNet(all,date);
  // শুরুর ব্যালেন্স = আগের সব দিনের নিট
  const dates=new Set([...all.map(e=>e.date),...DB.sales.map(s=>localDate(s.time))]);
  let open=0;dates.forEach(d=>{if(d<date) open+=_cbxNet(all,d).net;});
  const close=open+day.net,tot=day.in+day.out;
  // POS আয়ের পেমেন্ট ভাগ
  const by={};DB.sales.filter(s=>localDate(s.time)===date).forEach(s=>{const k=s.payment||'Other';by[k]=(by[k]||0)+(s.paidAmount||s.total);});
  const keys=Object.keys(by).sort((a,b)=>by[b]-by[a]),posT=keys.reduce((s,k)=>s+by[k],0);
  // শেষ ৭ দিন
  const days=[];for(let i=6;i>=0;i--){const x=new Date(date+'T00:00:00');x.setDate(x.getDate()-i);days.push(localDate(x));}
  const nets=days.map(d=>_cbxNet(all,d).net),mx=Math.max(1,...nets.map(Math.abs));
  bar.innerHTML=`<div class="ac-cards">${_acCard('🌅',fmt(open),'শুরুর ব্যালেন্স')}${_acCard('💰',fmt(day.in),'মোট আয়','ok')}${_acCard('💸',fmt(day.out),'মোট ব্যয়',day.out?'bad':'')}${_acCard(close>=0?'📈':'📉',fmt(Math.abs(close)),close>=0?'শেষ ব্যালেন্স':'শেষ ব্যালেন্স (ঘাটতি)',close>=0?'ok':'bad')}</div>
    ${tot?`<div class="ac-split" aria-hidden="true"><span style="flex:${day.in||.01};background:var(--success)"></span><span style="flex:${day.out||.01};background:var(--danger)"></span></div>
    <div class="ac-legend"><span><i style="background:var(--success)"></i>আয় ${Math.round(day.in/tot*100)}%</span><span><i style="background:var(--danger)"></i>ব্যয় ${Math.round(day.out/tot*100)}%</span>${keys.map(k=>`<span data-no-i18n>${_esc(k)}: ${fmt(by[k])}</span>`).join('')}</div>`:''}
    <div class="cbx-week" role="group" aria-label="শেষ ৭ দিন">${days.map((d,i)=>`<button type="button" class="${d===date?'on':''}" aria-pressed="${d===date}" onclick="cbxDay('${d}')"><i><em class="${nets[i]<0?'neg':''}" style="height:${Math.abs(nets[i])/mx*100}%"></em></i><small data-no-i18n>${d.slice(8)}/${d.slice(5,7)}</small></button>`).join('')}</div>`;
}
(function(){
  const o=window.renderCashbook;
  window.renderCashbook=function(){
    const r=o.apply(this,arguments);
    try{
      _cbxBar();
      document.querySelectorAll('#cashbookBody tr').forEach(tr=>{
        if(tr.children.length<6) return;
        const out=tr.children[2].textContent.includes('ব্যয়')||/Expense/i.test(tr.children[2].textContent);
        tr.classList.add('ac-row',out?'cbx-out':'cbx-in');
      });
    }catch(e){console.error(e);}
    return r;
  };
})();
