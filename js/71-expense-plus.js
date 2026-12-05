/* ══ খরচ প্লাস (v56) ══ */
const _exLS=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const _exSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const _EX_BASE={Rent:'🏠',Salary:'👷',Utilities:'⚡',Other:'📌'};
const _EX_SUGG=[['Transport','🚚'],['Food','🍱'],['Marketing','📣'],['Maintenance','🛠️'],['Supplies','🧴'],['Internet','📶'],['Tax','🧾']];
const _EX_METH=[['cash','নগদ'],['bkash','বিকাশ'],['nagad','নগদ (Nagad)'],['card','কার্ড'],['bank','ব্যাংক']];
const _exEn=()=>window.LANG==='en';
const _exCats=()=>{const c=_exLS('ss_exp_cats',[]),o={..._EX_BASE};c.forEach(x=>o[x.n]=x.i||'📌');DB.expenses.forEach(e=>{if(e.cat&&!o[e.cat])o[e.cat]='📌';});return o;};
const _exSum=a=>a.reduce((s,e)=>s+(+e.amount||0),0);
function _exCatOpts(sel){return Object.entries(_exCats()).map(([k,i])=>`<option value="${_esc(k)}" ${k===sel?'selected':''}>${i} ${_esc(k)}</option>`).join('');}
function _exSyncFilter(){
  const s=$('expCatFilter');if(!s)return;const v=s.value,html='<option value="">সব ক্যাটাগরি</option>'+_exCatOpts('');
  if(s.dataset.h!==html){s.innerHTML=html;s.dataset.h=html;s.value=v;}
}
/* ---- modal: category list, new category, method ---- */
(function(){const o=window.openExpModal;window.openExpModal=function(id){const r=o.apply(this,arguments);try{
  const e=id?DB.expenses.find(x=>x.id===id):null,sel=$('ex_cat');if(!sel)return r;
  sel.innerHTML=_exCatOpts(e?e.cat:'Rent')+'<option value="__new">➕ নতুন ক্যাটাগরি...</option>';
  sel.insertAdjacentHTML('afterend','<input id="ex_newcat" placeholder="নতুন ক্যাটাগরির নাম" style="display:none;margin-top:6px" maxlength="24">');
  sel.addEventListener('change',()=>{$('ex_newcat').style.display=sel.value==='__new'?'':'none';if(sel.value==='__new')$('ex_newcat').focus();});
  const dg=$('ex_date').parentNode;
  dg.insertAdjacentHTML('afterend',`<div class="form-group"><label>পেমেন্ট মাধ্যম</label><select id="ex_meth">${_EX_METH.map(([v,l])=>`<option value="${v}" ${e&&e.method===v?'selected':''}>${l}</option>`).join('')}</select></div>
   <div class="ex-quick">${[[0,'আজ'],[-1,'গতকাল']].map(([n,l])=>`<button type="button" class="btn btn-ghost btn-sm" onclick="$('ex_date').value=_exDay(${n})">${l}</button>`).join('')}</div>`);
  const dl=document.createElement('datalist');dl.id='exTitles';[...new Set(DB.expenses.map(x=>x.title))].slice(0,40).forEach(t=>{const op=document.createElement('option');op.value=t;dl.appendChild(op);});
  $('ex_title').setAttribute('list','exTitles');$('ex_title').parentNode.appendChild(dl);
  if(!id)$('ex_title').addEventListener('change',()=>{const p=DB.expenses.find(x=>x.title===$('ex_title').value);if(p){$('ex_cat').value=p.cat;if(!$('ex_amt').value)$('ex_amt').value=p.amount;}});
}catch(x){console.error(x)}return r;};})();
const _exDay=n=>{const d=new Date();d.setDate(d.getDate()+n);return localDate(d);};
(function(){const o=window.saveExp;window.saveExp=function(id){
  const sel=$('ex_cat'),meth=($('ex_meth')||{}).value;
  if(sel&&sel.value==='__new'){const n=($('ex_newcat').value||'').trim();if(!n){toast('ক্যাটাগরির নাম দিন','warn');return;}
    const c=_exLS('ss_exp_cats',[]);if(!c.some(x=>x.n===n)&&!_EX_BASE[n]){const sg=_EX_SUGG.find(x=>x[0].toLowerCase()===n.toLowerCase());c.push({n,i:sg?sg[1]:'📌'});_exSet('ss_exp_cats',c);}
    sel.insertAdjacentHTML('beforeend',`<option value="${_esc(n)}">${_esc(n)}</option>`);sel.value=n;}
  const ids=new Set(DB.expenses.map(x=>x.id)),t=($('ex_title')||{}).value;
  const r=o.apply(this,arguments);
  try{if(meth){const e=DB.expenses.find(x=>id?x.id===id:!ids.has(x.id));if(e&&e.title===(t||'').trim()){e.method=meth;save(KEYS.expenses,DB.expenses);renderExp();}}}catch(x){console.error(x)}
  return r;};})();
/* ---- duplicate ---- */
function exDup(id){const e=DB.expenses.find(x=>x.id===id);if(!e)return;
  DB.expenses.unshift({...e,id:`e${uid()}`,date:today()});save(KEYS.expenses,DB.expenses);renderExp();realtimeUpdate();toast('📄 কপি হয়েছে (আজকের তারিখে)');}
/* ---- budget ---- */
function exBudget(){
  const b=_exLS('ss_exp_budget',{t:0,c:{}}),cats=Object.keys(_exCats());
  openModal('🎯 মাসিক খরচের বাজেট',`<div class="form-group"><label>মোট বাজেট (৳/মাস)</label><input id="exbT" type="number" min="0" value="${b.t||''}" placeholder="0 = বাজেট নেই"></div>
  <p class="dx-hint" style="font-size:11px;color:var(--text2)">ক্যাটাগরি ভিত্তিক বাজেট (ঐচ্ছিক)</p>
  <div class="ex-bgrid">${cats.map(c=>`<label><span data-no-i18n>${_esc(c)}</span><input type="number" min="0" data-c="${_esc(c)}" value="${(b.c||{})[c]||''}"></label>`).join('')}</div>`,
  `<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button><button class="btn btn-success" onclick="exBudgetSave()">সংরক্ষণ</button>`);
}
function exBudgetSave(){const c={};document.querySelectorAll('#modalBody [data-c]').forEach(i=>{const v=parseFloat(i.value);if(v>0)c[i.dataset.c]=v;});
  _exSet('ss_exp_budget',{t:parseFloat($('exbT').value)||0,c});closeModal();renderExp();toast('🎯 বাজেট সংরক্ষিত');}
/* ---- recurring ---- */
const _exRec=()=>_exLS('ss_exp_rec',[]);
function exRecurring(){
  const L=_exRec(),cats=_exCatOpts('Rent');
  openModal('🔁 নিয়মিত খরচ',`<p class="dx-hint" style="font-size:11px;color:var(--text2)">প্রতি মাসের নির্দিষ্ট তারিখে খরচ নিজে থেকে যোগ হবে (অ্যাপ খুললে)।</p>
  <div id="exRL">${L.length?L.map(r=>`<div class="ex-rec"><div><b data-no-i18n>${_esc(r.title)}</b><small data-no-i18n>${_esc(r.cat)} · ${fmt(r.amount)} · প্রতি মাসের ${r.day} তারিখ</small></div><button class="btn btn-danger btn-sm" onclick="exRecDel('${r.id}')" aria-label="Delete">🗑️</button></div>`).join(''):'<div class="dx-empty" style="text-align:center;color:var(--text2);padding:10px">কোনো নিয়মিত খরচ নেই</div>'}</div>
  <div class="ex-recform"><input id="exrT" placeholder="শিরোনাম (যেমন: দোকান ভাড়া)"><select id="exrC">${cats}</select><input id="exrA" type="number" min="0" placeholder="৳"><input id="exrD" type="number" min="1" max="28" placeholder="তারিখ (১-২৮)"></div>`,
  `<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button><button class="btn btn-success" onclick="exRecAdd()">➕ যোগ করুন</button>`);
}
function exRecAdd(){const t=$('exrT').value.trim(),a=parseFloat($('exrA').value),d=parseInt($('exrD').value);
  if(!t||!(a>0)||!(d>=1&&d<=28)){toast('শিরোনাম, পরিমাণ ও তারিখ (১-২৮) দিন','warn');return;}
  const L=_exRec();L.push({id:'r'+uid(),title:t,cat:$('exrC').value,amount:a,day:d,last:''});_exSet('ss_exp_rec',L);exRecRun();exRecurring();renderExp();}
function exRecDel(id){_exSet('ss_exp_rec',_exRec().filter(r=>r.id!==id));exRecurring();}
function exRecRun(){
  const L=_exRec();if(!L.length)return 0;const t=today(),m=t.slice(0,7);let n=0;
  L.forEach(r=>{if(r.last===m)return;const d=m+'-'+String(r.day).padStart(2,'0');if(d>t)return;
    if(!DB.expenses.some(e=>e.rec===r.id&&e.date.slice(0,7)===m)){DB.expenses.unshift({id:`e${uid()}`,title:r.title,cat:r.cat,amount:r.amount,date:d,note:'নিয়মিত খরচ',rec:r.id});n++;}
    r.last=m;});
  _exSet('ss_exp_rec',L);if(n){save(KEYS.expenses,DB.expenses);addNotif('🔁 নিয়মিত খরচ যোগ',`${n}টি নিয়মিত খরচ এ মাসের জন্য যোগ হয়েছে`,'info');}
  return n;
}
/* ---- insights bar ---- */
function _exBar(list){
  const page=$('page-expenses');if(!page)return;
  let w=$('exBar');if(!w){w=document.createElement('div');w.id='exBar';w.className='ex-bar';const a=$('xmBar')||$('expStats');a.insertAdjacentElement('afterend',w);}
  const n=new Date(),mo=today().slice(0,7),days=new Date(n.getFullYear(),n.getMonth()+1,0).getDate(),cur=DB.expenses.filter(e=>e.date.slice(0,7)===mo),m=_exSum(cur);
  const proj=m/Math.max(1,n.getDate())*days,b=_exLS('ss_exp_budget',{t:0,c:{}}),en=_exEn();
  const top=cur.slice().sort((a,b)=>b.amount-a.amount)[0],by={};cur.forEach(e=>by[e.cat]=(by[e.cat]||0)+(+e.amount||0));
  const tc=Object.entries(by).sort((a,b)=>b[1]-a[1])[0];
  const months=[];for(let i=5;i>=0;i--){const d=new Date(n.getFullYear(),n.getMonth()-i,1),k=localMonth(d);months.push([k,_exSum(DB.expenses.filter(e=>e.date.slice(0,7)===k))]);}
  const mx=Math.max(1,...months.map(x=>x[1]));
  let bud='';
  if(b.t>0){const p=m/b.t*100,cls=p>=100?'bad':p>=80?'warn':'ok';
    bud=`<div class="ex-bud ${cls}"><div><span>🎯 মাসিক বাজেট</span><b data-no-i18n>${fmt(m)} / ${fmt(b.t)} (${p.toFixed(0)}%)</b></div><div class="ac-prog"><span style="width:${Math.min(100,p)}%"></span></div>${p>=100?`<small>বাজেট ছাড়িয়েছে ${fmt(m-b.t)}</small>`:`<small>বাকি ${fmt(b.t-m)}</small>`}</div>`;}
  const over=Object.entries(b.c||{}).filter(([c,v])=>(by[c]||0)>v).map(([c,v])=>`${_esc(c)} +${fmt(by[c]-v)}`);
  w.innerHTML=`${bud}${over.length?`<div class="ex-over" data-no-i18n>⚠️ ${en?'Over category budget':'ক্যাটাগরি বাজেট ছাড়িয়েছে'}: ${over.join(', ')}</div>`:''}
  <div class="ex-ins"><span>📊 মাস শেষে আনুমানিক <b data-no-i18n>${fmt(proj)}</b></span>${tc?`<span>🏷️ সবচেয়ে বেশি <b data-no-i18n>${_esc(tc[0])} ${fmt(tc[1])}</b></span>`:''}${top?`<span>🔝 বড় খরচ <b data-no-i18n>${_esc(top.title)} ${fmt(top.amount)}</b></span>`:''}</div>
  <div class="ex-trend" role="img" aria-label="${en?'Last 6 months':'গত ৬ মাসের খরচ'}">${months.map(([k,v])=>`<div title="${k}: ${Math.round(v)}"><i style="height:${Math.max(3,v/mx*46)}px" class="${k===mo?'on':''}"></i><small data-no-i18n>${k.slice(5)}</small></div>`).join('')}</div>
  <div class="ex-tools"><button class="btn btn-ghost btn-sm" onclick="exBudget()">🎯 বাজেট</button><button class="btn btn-ghost btn-sm" onclick="exRecurring()">🔁 নিয়মিত খরচ${_exRec().length?' ('+_exRec().length+')':''}</button><button class="btn btn-ghost btn-sm" onclick="exCatReport()">🗂️ ক্যাটাগরি রিপোর্ট</button></div>`;
}
function exCatReport(){
  const f=$('expFrom').value,t=$('expTo').value,L=DB.expenses.filter(e=>(!f||e.date>=f)&&(!t||e.date<=t)),tot=_exSum(L),by={},cnt={};
  L.forEach(e=>{by[e.cat]=(by[e.cat]||0)+(+e.amount||0);cnt[e.cat]=(cnt[e.cat]||0)+1;});
  const rows=Object.entries(by).sort((a,b)=>b[1]-a[1]),ic=_exCats();
  openModal('🗂️ ক্যাটাগরি রিপোর্ট',`<p class="dx-hint" style="font-size:11px;color:var(--text2)">${f||t?`${f||'…'} → ${t||'…'}`:'সব সময়'} · মোট <b data-no-i18n>${fmt(tot)}</b></p>
  ${rows.length?rows.map(([c,v])=>`<div class="ex-rep"><span data-no-i18n>${ic[c]||'📌'} ${_esc(c)} <small>(${cnt[c]})</small></span><b data-no-i18n>${fmt(v)} · ${tot?Math.round(v/tot*100):0}%</b><div class="ac-prog"><span style="width:${tot?v/tot*100:0}%"></span></div></div>`).join(''):'<div style="text-align:center;color:var(--text2);padding:14px">কোনো ডেটা নেই</div>'}`,
  `<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button><button class="btn btn-success" onclick="exCatExport()">📥 এক্সপোর্ট</button>`);
}
function exCatExport(){
  const f=$('expFrom').value,t=$('expTo').value,L=DB.expenses.filter(e=>(!f||e.date>=f)&&(!t||e.date<=t)),by={};
  L.forEach(e=>{by[e.cat]=by[e.cat]||[0,0];by[e.cat][0]++;by[e.cat][1]+=+e.amount||0;});
  const rows=[['ক্যাটাগরি','এন্ট্রি','পরিমাণ']];Object.entries(by).sort((a,b)=>b[1][1]-a[1][1]).forEach(([c,v])=>rows.push([c,v[0],v[1].toFixed(2)]));
  _exportRows(rows,{file:`Expense-categories-${today()}`,title:'ক্যাটাগরি অনুযায়ী খরচ',sum:['পরিমাণ']});
}
/* ---- row decoration ---- */
function _exRows(){
  const L={};_EX_METH.forEach(([v,l])=>L[v]=l);
  document.querySelectorAll('#expBody tr').forEach(tr=>{
    const m=tr.innerHTML.match(/openExpModal\('([^']+)'/);if(!m)return;
    const e=DB.expenses.find(x=>x.id===m[1]);if(!e)return;
    if(!tr.querySelector('.ex-dup')){const b=document.createElement('button');b.className='btn btn-ghost btn-sm ex-dup';b.title='কপি';b.setAttribute('aria-label','Duplicate');b.textContent='📄';b.setAttribute('onclick',`exDup('${e.id}')`);tr.lastElementChild.insertBefore(b,tr.lastElementChild.lastElementChild);}
    if((e.method||e.rec)&&!tr.querySelector('.ex-tag')){tr.children[0].insertAdjacentHTML('beforeend',`<small class="ex-tag" data-no-i18n>${e.rec?'🔁 ':''}${e.method?_esc(L[e.method]||e.method):''}</small>`);}
  });
}
(function(){const o=window.renderExp;window.renderExp=function(){try{_exSyncFilter();}catch(e){}const r=o.apply(this,arguments);try{
  const q=($('expSearch').value||'').toLowerCase(),c=$('expCatFilter').value,f=$('expFrom').value,to=$('expTo').value;
  _exBar(DB.expenses.filter(e=>(!q||e.title.toLowerCase().includes(q)||(e.note||'').toLowerCase().includes(q))&&(!c||e.cat===c)&&(!f||e.date>=f)&&(!to||e.date<=to)));_exRows();
}catch(e){console.error(e)}return r;};})();
setTimeout(()=>{try{if(typeof isAdmin!=='undefined'&&exRecRun()){}}catch(e){}},3000);
