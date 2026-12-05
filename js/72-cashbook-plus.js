/* ══ ক্যাশবুক প্লাস (v57) ══ */
const _kbLS=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const _kbSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const _KB_CATS={in:[['Sales','🛒','বিক্রয়'],['Other income','💵','বিবিধ আয়'],['Loan','🏦','ঋণ/ধার গ্রহণ'],['Capital','🪙','মূলধন']],out:[['Purchase','📦','পণ্য ক্রয়'],['Rent','🏠','ভাড়া'],['Salary','👷','বেতন'],['Bills','⚡','বিল'],['Transport','🚚','পরিবহন'],['Personal','🙋','ব্যক্তিগত'],['Other','📌','অন্যান্য']]};
const _KB_METH=[['cash','নগদ'],['bkash','বিকাশ'],['nagad','নগদ (Nagad)'],['card','কার্ড'],['bank','ব্যাংক']];
const _kb={cat:'',addMore:false};
const _kbEn=()=>window.LANG==='en';
const _kbLbl=c=>{for(const t of['in','out']){const f=_KB_CATS[t].find(x=>x[0]===c);if(f)return f;}return [c,'📌',c];};
function _kbCatOpts(type,sel){return _KB_CATS[type].map(([v,i,l])=>`<option value="${v}" ${v===sel?'selected':''}>${i} ${l}</option>`).join('');}
function _kbOpening(date){const all=getCashbookEntries(),dates=new Set([...all.map(e=>e.date),...DB.sales.map(s=>localDate(s.time))]);let o=0;dates.forEach(d=>{if(d<date)o+=_cbxNet(all,d).net;});return o;}
function _kbClosing(date){return _kbOpening(date)+_cbxNet(getCashbookEntries(),date).net;}
/* ---- entry modal ---- */
(function(){const o=window.openCashbookEntryModal;window.openCashbookEntryModal=function(){const r=o.apply(this,arguments);try{
  const t=$('cb_type');if(!t)return r;
  const catSel=`<div class="form-group"><label>ক্যাটাগরি</label><select id="cb_cat">${_kbCatOpts('in','Other income')}</select></div>`;
  t.closest('.two-col').insertAdjacentHTML('afterend',`<div class="two-col">${catSel}<div class="form-group"><label>মাধ্যম</label><select id="cb_meth">${_KB_METH.map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select></div></div>`);
  t.addEventListener('change',()=>{$('cb_cat').innerHTML=_kbCatOpts(t.value,t.value==='in'?'Other income':'Other');});
  $('cb_desc').insertAdjacentHTML('afterend',`<datalist id="cbTitles">${[...new Set(getCashbookEntries().map(e=>e.desc))].slice(-40).map(d=>`<option value="${_esc(d)}">`).join('')}</datalist>`);$('cb_desc').setAttribute('list','cbTitles');
  $('cb_desc').addEventListener('change',()=>{const p=getCashbookEntries().slice().reverse().find(e=>e.desc===$('cb_desc').value);if(p){t.value=p.type;$('cb_cat').innerHTML=_kbCatOpts(p.type,p.cat||'');if(!$('cb_amount').value)$('cb_amount').value=p.amount;if(p.method)$('cb_meth').value=p.method;}});
  const f=$('modalFooter');if(f)f.insertAdjacentHTML('afterbegin','<label class="kb-more"><input type="checkbox" id="cb_more"> সেভ করে আরেকটি</label>');
  const d=$('cbDate').value;if(d&&d!==today())$('cb_time').value=d+'T12:00';
}catch(e){console.error(e)}return r;};})();
(function(){const o=window.saveCashbookEntry;window.saveCashbookEntry=function(){
  const cat=($('cb_cat')||{}).value,meth=($('cb_meth')||{}).value,more=($('cb_more')||{}).checked,type=($('cb_type')||{}).value;
  const ids=new Set(getCashbookEntries().map(e=>e.id)),r=o.apply(this,arguments);
  try{const L=getCashbookEntries(),n=L.find(e=>!ids.has(e.id));if(n){n.cat=cat;n.method=meth;saveCashbookEntries(L);renderCashbook();if(more){openCashbookEntryModal();$('cb_type').value=type;$('cb_type').dispatchEvent(new Event('change'));$('cb_cat').value=cat;$('cb_meth').value=meth;$('cb_more').checked=true;$('cb_amount').focus();}}}catch(e){console.error(e)}
  return r;};})();
/* ---- edit / duplicate ---- */
function kbEdit(id){
  const e=getCashbookEntries().find(x=>x.id===id);if(!e)return;
  openModal('✏️ এন্ট্রি সম্পাদনা',`<div class="two-col"><div class="form-group"><label>ধরন</label><select id="kbe_type" onchange="$('kbe_cat').innerHTML=_kbCatOpts(this.value,'')"><option value="in" ${e.type==='in'?'selected':''}>💰 আয় (Income)</option><option value="out" ${e.type==='out'?'selected':''}>💸 ব্যয় (Expense)</option></select></div>
  <div class="form-group"><label>পরিমাণ (৳)</label><input id="kbe_amt" type="number" min="0" value="${e.amount}"></div></div>
  <div class="two-col"><div class="form-group"><label>ক্যাটাগরি</label><select id="kbe_cat">${_kbCatOpts(e.type,e.cat)}</select></div><div class="form-group"><label>মাধ্যম</label><select id="kbe_meth">${_KB_METH.map(([v,l])=>`<option value="${v}" ${e.method===v?'selected':''}>${l}</option>`).join('')}</select></div></div>
  <div class="form-group"><label>বিবরণ</label><input id="kbe_desc" value="${_esc(e.desc)}"></div>
  <div class="form-group"><label>তারিখ ও সময়</label><input id="kbe_time" type="datetime-local" value="${localDateTime(new Date(e.time))}"></div>`,
  `<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button><button class="btn btn-primary" onclick="kbEditSave('${id}')">💾 সেভ করুন</button>`);
}
function kbEditSave(id){
  const L=getCashbookEntries(),e=L.find(x=>x.id===id);if(!e)return;
  const a=parseFloat($('kbe_amt').value),d=$('kbe_desc').value.trim();if(!(a>0)||!d){toast('পরিমাণ ও বিবরণ দিন','warn');return;}
  e.type=$('kbe_type').value;e.amount=a;e.desc=d;e.cat=$('kbe_cat').value;e.method=$('kbe_meth').value;
  const t=$('kbe_time').value;if(t){e.time=new Date(t).toISOString();}e.date=localDate(e.time);
  saveCashbookEntries(L);
  closeModal();renderCashbook();toast('✅ এন্ট্রি আপডেট হয়েছে');
}
function kbDup(id){
  const L=getCashbookEntries(),e=L.find(x=>x.id===id);if(!e)return;
  const n={...e,id:`cb${uid()}`,time:new Date().toISOString()};n.date=localDate(n.time);L.push(n);
  saveCashbookEntries(L);$('cbDate').value=today();renderCashbook();toast('📄 কপি হয়েছে (এখনকার সময়ে)');
}
/* ---- cash count ---- */
const _KB_DEN=[1000,500,200,100,50,20,10,5,2,1];
function kbCount(){
  const date=$('cbDate').value||today(),exp=_kbClosing(date),saved=_kbLS('ss_cb_counts',{})[date];
  openModal('🧮 ক্যাশ গণনা',`<div class="kb-exp"><span>${date} এর শেষ ব্যালেন্স (হিসাব অনুযায়ী)</span><b data-no-i18n>${fmt(exp)}</b></div>
  <div class="kb-den">${_KB_DEN.map(d=>`<label><span>৳${d} ×</span><input type="number" min="0" inputmode="numeric" data-d="${d}" value="${saved&&saved.c?saved.c[d]||'':''}" oninput="kbCalc(${exp})"></label>`).join('')}</div>
  <div class="kb-res" id="kbRes"></div>
  <div class="form-group"><label>নোট (ঐচ্ছিক)</label><input id="kbNote" value="${_esc(saved?saved.n||'':'')}" placeholder="যেমন: ৫০ টাকা কম, চা খরচ"></div>`,
  `<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button><button class="btn btn-success" onclick="kbCountSave('${date}',${exp})">💾 গণনা সংরক্ষণ</button>`);
  kbCalc(exp);
}
function _kbSumCount(){const c={};let t=0;document.querySelectorAll('#modalBody [data-d]').forEach(i=>{const n=parseInt(i.value)||0;if(n>0){c[i.dataset.d]=n;t+=n*+i.dataset.d;}});return {c,t};}
function kbCalc(exp){
  const {t}=_kbSumCount(),d=+(t-exp).toFixed(2),el=$('kbRes');if(!el)return;
  el.className='kb-res '+(d===0?'ok':d>0?'warn':'bad');
  el.innerHTML=`<span>গণনা: <b data-no-i18n>${fmt(t)}</b></span><span>${d===0?'✅ মিলেছে':d>0?`উদ্বৃত্ত <b data-no-i18n>${fmt(d)}</b>`:`ঘাটতি <b data-no-i18n>${fmt(-d)}</b>`}</span>`;
}
function kbCountSave(date,exp){
  const {c,t}=_kbSumCount();if(!t){toast('গণনা দিন','warn');return;}
  const all=_kbLS('ss_cb_counts',{});all[date]={c,t,e:exp,d:+(t-exp).toFixed(2),n:$('kbNote').value.trim(),at:new Date().toISOString()};_kbSet('ss_cb_counts',all);
  closeModal();renderCashbook();toast('🧮 ক্যাশ গণনা সংরক্ষিত');logActivity('🧮','ক্যাশ গণনা',`${date} — ${fmt(t)} (পার্থক্য ${fmt(all[date].d)})`);
}
/* ---- search all dates ---- */
function kbFind(){
  openModal('🔎 সব তারিখে খুঁজুন',`<input id="kbQ" placeholder="বিবরণ বা ক্যাটাগরি..." oninput="kbFindRun()" autocomplete="off"><div id="kbFR" class="kb-fr"></div>`,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>`);
  setTimeout(()=>{const i=$('kbQ');if(i){i.value=($('cbSearch')||{}).value||'';i.focus();kbFindRun();}},150);
}
function kbFindRun(){
  const q=($('kbQ').value||'').toLowerCase().trim(),el=$('kbFR');
  if(!q){el.innerHTML='<div class="kb-none">কিছু লিখুন</div>';return;}
  const L=getCashbookEntries().filter(e=>(e.desc||'').toLowerCase().includes(q)||(e.cat||'').toLowerCase().includes(q)).sort((a,b)=>new Date(b.time)-new Date(a.time)).slice(0,60);
  const sum=L.reduce((s,e)=>s+(e.type==='in'?e.amount:-e.amount),0);
  el.innerHTML=L.length?`<div class="kb-sum">${L.length}টি ফলাফল · নিট <b data-no-i18n>${fmt(sum)}</b></div>`+L.map(e=>`<button class="kb-hit" onclick="closeModal();$('cbDate').value='${e.date}';renderCashbook()"><span data-no-i18n>${_esc(e.desc)}<small>${e.date}${e.cat?' · '+_esc(_kbLbl(e.cat)[2]):''}</small></span><b class="${e.type}" data-no-i18n>${e.type==='in'?'+':'-'}${fmt(e.amount)}</b></button>`).join(''):'<div class="kb-none">কিছু পাওয়া যায়নি</div>';
}
/* ---- month category report ---- */
function kbReport(){
  const m=($('cbDate').value||today()).slice(0,7),L=getCashbookEntries().filter(e=>e.date.slice(0,7)===m);
  const pos=DB.sales.filter(s=>localDate(s.time).slice(0,7)===m).reduce((s,x)=>s+(x.paidAmount||x.total),0);
  const g={in:{},out:{}};if(pos)g.in['Sales (POS)']=pos;
  L.forEach(e=>{const k=e.cat||'(ক্যাটাগরি নেই)';g[e.type][k]=(g[e.type][k]||0)+e.amount;});
  const blk=(t,title)=>{const rows=Object.entries(g[t]).sort((a,b)=>b[1]-a[1]),tot=rows.reduce((s,x)=>s+x[1],0);
    return `<h4 class="kb-h">${title} <b data-no-i18n>${fmt(tot)}</b></h4>`+(rows.length?rows.map(([k,v])=>`<div class="kb-rep"><span data-no-i18n>${_kbLbl(k)[1]} ${_esc(_kbEn()?k:_kbLbl(k)[2])}</span><b data-no-i18n>${fmt(v)} · ${Math.round(v/tot*100)}%</b><div class="ac-prog"><span style="width:${v/tot*100}%"></span></div></div>`).join(''):'<div class="kb-none">কিছু নেই</div>');};
  openModal(`🗂️ ক্যাটাগরি রিপোর্ট — ${m}`,blk('in','💰 আয়')+blk('out','💸 ব্যয়'),`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button><button class="btn btn-success" onclick="kbReportExport('${m}')">📥 এক্সপোর্ট</button>`);
}
function kbReportExport(m){
  const L=getCashbookEntries().filter(e=>e.date.slice(0,7)===m),rows=[['ধরন','ক্যাটাগরি','এন্ট্রি','পরিমাণ']],g={};
  L.forEach(e=>{const k=e.type+'|'+(e.cat||'-');g[k]=g[k]||[0,0];g[k][0]++;g[k][1]+=e.amount;});
  const pos=DB.sales.filter(s=>localDate(s.time).slice(0,7)===m);if(pos.length)rows.push(['আয়','Sales (POS)',pos.length,pos.reduce((s,x)=>s+(x.paidAmount||x.total),0).toFixed(2)]);
  Object.entries(g).forEach(([k,v])=>{const [t,c]=k.split('|');rows.push([t==='in'?'আয়':'ব্যয়',c,v[0],v[1].toFixed(2)]);});
  _exportRows(rows,{file:`Cashbook-categories-${m}`,title:`ক্যাশবুক ক্যাটাগরি — ${m}`,sum:['পরিমাণ']});
}
/* ---- bar + rows ---- */
function kbFilter(c){_kb.cat=_kb.cat===c?'':c;renderCashbook();}
function _kbBar(){
  const page=$('page-cashbook');if(!page)return;
  let w=$('kbBar');if(!w){w=document.createElement('div');w.id='kbBar';w.className='kb-bar';($('cbxBar')||$('cashbookStats')).insertAdjacentElement('afterend',w);}
  const date=$('cbDate').value||today(),all=getCashbookEntries(),day=all.filter(e=>e.date===date),cnt=_kbLS('ss_cb_counts',{})[date],en=_kbEn();
  const cats={};day.forEach(e=>{const k=e.cat||'';if(k)cats[k]=(cats[k]||0)+1;});
  const chips=Object.keys(cats).map(k=>`<button type="button" class="${_kb.cat===k?'on':''}" aria-pressed="${_kb.cat===k}" onclick="kbFilter('${k.replace(/'/g,"\\'")}')" data-no-i18n>${_kbLbl(k)[1]} ${_esc(en?k:_kbLbl(k)[2])} ${cats[k]}</button>`).join('');
  w.innerHTML=`${cnt?`<div class="kb-cnt ${cnt.d===0?'ok':cnt.d>0?'warn':'bad'}"><span>🧮 ক্যাশ গণনা: <b data-no-i18n>${fmt(cnt.t)}</b></span><span>${cnt.d===0?'✅ মিলেছে':cnt.d>0?`উদ্বৃত্ত <b data-no-i18n>${fmt(cnt.d)}</b>`:`ঘাটতি <b data-no-i18n>${fmt(-cnt.d)}</b>`}</span>${cnt.n?`<small data-no-i18n>${_esc(cnt.n)}</small>`:''}</div>`:''}
  ${chips?`<div class="ac-chips" role="group" aria-label="${en?'Category':'ক্যাটাগরি'}">${chips}</div>`:''}
  <div class="kb-tools"><button class="btn btn-ghost btn-sm" onclick="kbCount()">🧮 ক্যাশ গণনা</button><button class="btn btn-ghost btn-sm" onclick="kbFind()">🔎 সব তারিখে খুঁজুন</button><button class="btn btn-ghost btn-sm" onclick="kbReport()">🗂️ ক্যাটাগরি রিপোর্ট</button></div>`;
}
function _kbRows(){
  const date=$('cbDate').value||today(),L={};_KB_METH.forEach(([v,l])=>L[v]=l);
  document.querySelectorAll('#cashbookBody tr').forEach(tr=>{
    const m=tr.innerHTML.match(/deleteCashbookEntry\('([^']+)'/);if(!m)return;
    const e=getCashbookEntries().find(x=>x.id===m[1]);if(!e)return;
    if(!tr.querySelector('.kb-edit')){const a=tr.lastElementChild;a.style.display='flex';a.style.gap='4px';
      a.insertAdjacentHTML('afterbegin',`<button class="btn btn-warn btn-sm kb-edit" onclick="kbEdit('${e.id}')" aria-label="Edit">✏️</button><button class="btn btn-ghost btn-sm" onclick="kbDup('${e.id}')" aria-label="Duplicate">📄</button>`);}
    if((e.cat||e.method)&&!tr.querySelector('.kb-tag'))tr.children[1].insertAdjacentHTML('beforeend',`<small class="kb-tag" data-no-i18n>${e.cat?_kbLbl(e.cat)[1]+' '+_esc(_kbEn()?e.cat:_kbLbl(e.cat)[2]):''}${e.method?' · '+_esc(L[e.method]||e.method):''}</small>`);
    if(_kb.cat&&e.cat!==_kb.cat)tr.style.display='none';
  });
  if(_kb.cat)document.querySelectorAll('#cashbookBody tr').forEach(tr=>{if(!tr.innerHTML.includes('deleteCashbookEntry'))tr.style.display='none';});
}
(function(){const o=window.renderCashbook;window.renderCashbook=function(){const r=o.apply(this,arguments);try{_kbBar();_kbRows();}catch(e){console.error(e)}return r;};})();
