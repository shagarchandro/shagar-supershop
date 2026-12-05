/* ══ কাস্টমার প্লাস (v58) ══ */
const _czLS=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const _czSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const _czEn=()=>window.LANG==='en';
const _CZ_TAGS=['পাইকারি','ক্রেডিট','সতর্ক','বন্ধু/পরিচিত','ডেলিভারি'];
const _cz={tag:'',sel:new Set(),tags:_czLS('ss_cust_tags',{})};
const _czKey=c=>c.key||c.phone||c.name;
const _czBills=c=>[...DB.orders,...DB.sales].filter(o=>(o.custPhone&&o.custPhone===c.phone)||(!c.phone&&o.custName===c.name)||(o.custName===c.name&&!o.custPhone));
const _czBday=c=>{try{return getCustBirthday(c.phone,c.name)||''}catch(e){return ''}};
const _czBdayMonth=c=>{const b=_czBday(c);return b&&new Date(b).getMonth()===new Date().getMonth();};
function _czSaveTags(){_czSet('ss_cust_tags',_cz.tags);}
/* ---- profile ---- */
function czProfile(idx){
  const c=(window._custList||[])[idx];if(!c)return;
  const B=_czBills(c).sort((a,b)=>new Date(a.time)-new Date(b.time)),tot=B.reduce((s,o)=>s+o.total,0);
  const first=B[0],last=B[B.length-1],gap=B.length>1?Math.round((new Date(last.time)-new Date(first.time))/86400000/(B.length-1)):0;
  const prod={},pay={};B.forEach(o=>{(o.items||[]).forEach(i=>{const k=i.name||'?';prod[k]=prod[k]||[0,0];prod[k][0]+=+i.qty||1;prod[k][1]+=(+i.price||0)*(+i.qty||1);});const p=o.payMethod||o.payment||o.paymentMethod;if(p)pay[p]=(pay[p]||0)+1;});
  const top=Object.entries(prod).sort((a,b)=>b[1][1]-a[1][1]).slice(0,5),fav=Object.entries(pay).sort((a,b)=>b[1]-a[1])[0];
  const n=new Date(),months=[];for(let i=5;i>=0;i--){const d=new Date(n.getFullYear(),n.getMonth()-i,1),k=localMonth(d);months.push([k,B.filter(o=>localDate(o.time).slice(0,7)===k).reduce((s,o)=>s+o.total,0)]);}
  const mx=Math.max(1,...months.map(x=>x[1])),due=_cuDue(c),pts=getLoyaltyPoints(c.phone),tags=_cz.tags[_czKey(c)]||[],tier=getCustomerTier(c.spent),note=getCustNote(c.phone,c.name),bd=_czBday(c);
  const days=last?Math.floor((Date.now()-new Date(last.time))/86400000):null;
  const k=(l,v)=>`<div class="cz-k"><small>${l}</small><b data-no-i18n>${v}</b></div>`;
  openModal('👤 কাস্টমার প্রোফাইল',`<div class="cz-head"><span class="cz-av" data-no-i18n>${_esc([...String(c.name)][0]||'?')}</span><div><b class="cz-nm" data-no-i18n>${_esc(c.name)}</b><div class="cz-sub" data-no-i18n>${c.phone?_esc(c.phone):'—'}${c.email?' · '+_esc(c.email):''}</div><div class="cz-sub" data-no-i18n>${tier.icon} ${tier.name}${pts?` · ⭐${pts}`:''}${bd?` · 🎂 ${_esc(bd)}`:''}</div></div></div>
  ${due>0?`<div class="cz-due"><span>📒 বাকি আছে</span><b data-no-i18n>${fmt(due)}</b></div>`:''}
  <div class="cz-kpis">${k('মোট অর্ডার',B.length)}${k('মোট ক্রয়',fmt(tot))}${k('গড় অর্ডার',B.length?fmt(tot/B.length):'—')}${k('শেষ ক্রয়',days==null?'—':days===0?'আজ':days+' দিন আগে')}${k('প্রথম ক্রয়',first?new Date(first.time).toLocaleDateString('bn-BD'):'—')}${k('কত দিন পরপর',gap?gap+' দিন':'—')}</div>
  <div class="cz-sec">গত ৬ মাসের ক্রয়</div><div class="cz-trend">${months.map(([m,v])=>`<div title="${m}: ${Math.round(v)}"><i style="height:${Math.max(3,v/mx*44)}px"></i><small data-no-i18n>${m.slice(5)}</small></div>`).join('')}</div>
  ${top.length?`<div class="cz-sec">সবচেয়ে বেশি কেনা পণ্য</div>${top.map(([nm,v])=>`<div class="cz-p"><span data-no-i18n>${_esc(nm)} <small>×${v[0]}</small></span><b data-no-i18n>${fmt(v[1])}</b></div>`).join('')}`:''}
  ${fav?`<div class="cz-sub">পছন্দের পেমেন্ট: <b data-no-i18n>${_esc(typeof payLabel==='function'?payLabel(fav[0]):fav[0])}</b></div>`:''}
  ${note?`<div class="cz-note" data-no-i18n>💬 ${_esc(note)}</div>`:''}
  <div class="cz-sec">ট্যাগ</div><div class="cz-tags" id="czTags">${_czTagsHtml(_czKey(c))}</div>
  <div class="cz-addtag"><input id="czNewTag" placeholder="নতুন ট্যাগ লিখুন" maxlength="16" onkeydown="if(event.key==='Enter')czAddTag('${_esc(_czKey(c)).replace(/'/g,"\\'")}')"><button class="btn btn-ghost btn-sm" onclick="czAddTag('${_esc(_czKey(c)).replace(/'/g,"\\'")}')">➕</button></div>`,
  `<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button><button class="btn btn-info" onclick="viewCustHistory(${idx})">📋 ইতিহাস</button>${c.phone?`<button class="btn btn-whatsapp" onclick="openCustomerMessageModal('${_esc(c.name).replace(/'/g,"\\'")}','${_esc(c.phone)}')">📱</button>`:''}`);
}
function _czTagsHtml(k){
  const mine=_cz.tags[k]||[],all=[...new Set([..._CZ_TAGS,...Object.values(_cz.tags).flat()])];
  return all.map(t=>`<button type="button" class="${mine.includes(t)?'on':''}" aria-pressed="${mine.includes(t)}" onclick="czToggleTag('${_esc(k).replace(/'/g,"\\'")}','${_esc(t).replace(/'/g,"\\'")}')" data-no-i18n>${_esc(t)}</button>`).join('');
}
function czToggleTag(k,t){const a=_cz.tags[k]=_cz.tags[k]||[],i=a.indexOf(t);if(i<0)a.push(t);else a.splice(i,1);if(!a.length)delete _cz.tags[k];_czSaveTags();const el=$('czTags');if(el)el.innerHTML=_czTagsHtml(k);renderCustomers();}
function czAddTag(k){const i=$('czNewTag'),t=(i.value||'').trim();if(!t)return;i.value='';const a=_cz.tags[k]=_cz.tags[k]||[];if(!a.includes(t))a.push(t);_czSaveTags();$('czTags').innerHTML=_czTagsHtml(k);renderCustomers();}
/* ---- filter chips / sort / select ---- */
function czTag(t){_cz.tag=_cz.tag===t?'':t;renderCustomers();}
function czSel(i,on){const c=(window._custList||[])[i];if(!c)return;const k=_czKey(c);on?_cz.sel.add(k):_cz.sel.delete(k);_czSelBar();}
function czSelAll(on){_cz.sel.clear();if(on)document.querySelectorAll('#customersBody tr').forEach(tr=>{if(tr.style.display==='none')return;const m=tr.innerHTML.match(/viewCustHistory\((\d+)\)/);const c=m&&window._custList[+m[1]];if(c)_cz.sel.add(_czKey(c));});document.querySelectorAll('#customersBody .cz-chk').forEach(b=>{b.checked=_cz.sel.has(b.dataset.k)});_czSelBar();}
function _czSelBar(){
  let w=$('czSel');if(!w){w=document.createElement('div');w.id='czSel';w.className='cz-selbar';$('customersBody').closest('.table-wrap').insertAdjacentElement('beforebegin',w);}
  const n=_cz.sel.size;w.style.display=n?'':'none';
  w.innerHTML=`<b>${n} জন নির্বাচিত</b><button class="btn btn-ghost btn-sm" onclick="czSelAll(false)">✕ বাতিল</button><button class="btn btn-ghost btn-sm" onclick="czBulkTag()">🏷️ ট্যাগ</button><button class="btn btn-ghost btn-sm" onclick="czBulkExport()">📥 এক্সপোর্ট</button><button class="btn btn-whatsapp btn-sm" onclick="czBulkMsg()">📣 বার্তা তালিকা</button>`;
}
const _czSelList=()=>(window._custList||[]).filter(c=>_cz.sel.has(_czKey(c)));
function czBulkTag(){
  openModal('🏷️ নির্বাচিতদের ট্যাগ',`<div class="cz-tags" id="czBT">${[...new Set([..._CZ_TAGS,...Object.values(_cz.tags).flat()])].map(t=>`<button type="button" onclick="czBulkApply('${_esc(t).replace(/'/g,"\\'")}',true)" data-no-i18n>＋ ${_esc(t)}</button>`).join('')}</div><p class="cz-sub">${_cz.sel.size} জনকে ট্যাগ যোগ হবে</p><div class="cz-addtag"><input id="czBTn" placeholder="নতুন ট্যাগ"><button class="btn btn-ghost btn-sm" onclick="czBulkApply($('czBTn').value.trim(),true)">➕</button></div>`,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button><button class="btn btn-danger btn-sm" onclick="czBulkApply('*',false)">সব ট্যাগ মুছুন</button>`);
}
function czBulkApply(t,add){
  if(!t)return;let n=0;_czSelList().forEach(c=>{const k=_czKey(c);if(add){const a=_cz.tags[k]=_cz.tags[k]||[];if(!a.includes(t)){a.push(t);n++;}}else{delete _cz.tags[k];n++;}});
  _czSaveTags();closeModal();renderCustomers();toast(add?`🏷️ ${n} জনকে ট্যাগ যোগ হয়েছে`:'ট্যাগ মুছেছে');
}
function czBulkExport(){
  const L=_czSelList();if(!L.length)return;
  const rows=[['নাম','ফোন','ইমেইল','অর্ডার','মোট খরচ','টায়ার','বাকি','ট্যাগ']];
  L.forEach(c=>rows.push([c.name,c.phone,c.email||'',c.orders,c.spent.toFixed(2),getCustomerTier(c.spent).name,_cuDue(c).toFixed(2),(_cz.tags[_czKey(c)]||[]).join(', ')]));
  _exportRows(rows,{file:`Customers-selected-${today()}`,title:'নির্বাচিত কাস্টমার',sum:['মোট খরচ','বাকি']});
}
function czBulkMsg(){
  const L=_czSelList().filter(c=>c.phone);if(!L.length){toast('নির্বাচিতদের কারো ফোন নেই','warn');return;}
  openModal('📣 বার্তা তালিকা',`<p class="cz-sub">একটি একটি করে WhatsApp খুলবে। বার্তা বেছে নিন:</p><select id="czTpl"><option value="general">💬 সাধারণ বার্তা</option><option value="due">📒 বাকির রিমাইন্ডার</option><option value="offer">🎁 অফার</option></select><div class="cz-queue">${L.map(c=>`<div class="cz-q"><span data-no-i18n>${_esc(c.name)} <small>${_esc(c.phone)}</small></span><button class="btn btn-whatsapp btn-sm" onclick="sendWhatsAppToCustomer('${_esc(c.phone)}','${_esc(c.name).replace(/'/g,"\\'")}',$('czTpl').value);this.disabled=true;this.textContent='✓'">📱</button></div>`).join('')}</div>`,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>`);
}
/* ---- bar ---- */
function _czBar(){
  const page=$('page-customers');if(!page)return;
  let w=$('czBar');if(!w){w=document.createElement('div');w.id='czBar';w.className='cz-bar';($('cuBar')||page.querySelector('.toolbar')).insertAdjacentElement('afterend',w);}
  const L=window._custList||[],tags={};Object.values(_cz.tags).flat().forEach(t=>tags[t]=0);L.forEach(c=>(_cz.tags[_czKey(c)]||[]).forEach(t=>tags[t]=(tags[t]||0)+1));
  const bd=L.filter(_czBdayMonth).length;
  w.innerHTML=`<div class="ac-chips" role="group" aria-label="ট্যাগ">${bd?`<button type="button" class="${_cz.tag==='__bd'?'on':''}" aria-pressed="${_cz.tag==='__bd'}" onclick="czTag('__bd')">🎂 এ মাসে জন্মদিন ${bd}</button>`:''}<button type="button" class="${_cz.tag==='__tagged'?'on':''}" onclick="czTag('__tagged')">🏷️ ট্যাগ আছে</button>${Object.entries(tags).map(([t,n])=>`<button type="button" class="${_cz.tag===t?'on':''}" aria-pressed="${_cz.tag===t}" onclick="czTag('${_esc(t).replace(/'/g,"\\'")}')" data-no-i18n>${_esc(t)} ${n}</button>`).join('')}</div>`;
  _czSelBar();
}
const _CZ_SORT=[['orders_desc','অর্ডার সংখ্যা (বেশি→কম)'],['avg_desc','গড় অর্ডার (বেশি→কম)'],['due_desc','বাকি (বেশি→কম)'],['idle_desc','দীর্ঘদিন কেনেনি']];
function _czSortKey(c,s){return s==='orders_desc'?c.orders:s==='avg_desc'?(c.orders?c.spent/c.orders:0):s==='due_desc'?_cuDue(c):s==='idle_desc'?(c.last&&c.orders?Date.now()-new Date(c.last).getTime():-1):0;}
function _czRows(){
  const sel=$('custSort');if(sel&&!sel.dataset.cz){sel.dataset.cz=1;_CZ_SORT.forEach(([v,t])=>sel.insertAdjacentHTML('beforeend',`<option value="${v}">${t}</option>`));}
  const body=$('customersBody'),L=window._custList||[],rows=[...body.querySelectorAll('tr')];
  const idxOf=tr=>{const m=tr.innerHTML.match(/viewCustHistory\((\d+)\)/);return m?+m[1]:-1;};
  const items=rows.map(tr=>({tr,i:idxOf(tr)})).filter(x=>x.i>=0&&L[x.i]);if(!items.length)return;
  const s=sel?sel.value:'';
  if(_CZ_SORT.some(x=>x[0]===s)){
    items.sort((a,b)=>_czSortKey(L[b.i],s)-_czSortKey(L[a.i],s));
    const remap={};items.forEach((x,n)=>remap[x.i]=n);
    const nl=items.map(x=>L[x.i]);
    items.forEach(x=>{x.tr.innerHTML=x.tr.innerHTML.replace(/(viewCustHistory|openCustNoteModal|exportCustVCard|editCustomer|deleteCustomer|czProfile)\((\d+)\)/g,(m,f,n)=>`${f}(${remap[+n]})`);body.appendChild(x.tr);});
    window._custList=nl;
  }
  const NL=window._custList;
  [...body.querySelectorAll('tr')].forEach(tr=>{
    const i=idxOf(tr),c=NL[i];if(i<0||!c)return;const k=_czKey(c),t=_cz.tags[k]||[];
    const nm=tr.querySelector('.pg-nm')||tr.children[0];
    if(!tr.querySelector('.cz-chk')){tr.children[0].insertAdjacentHTML('afterbegin',`<input type="checkbox" class="cz-chk" data-k="${_esc(k)}" aria-label="Select" ${_cz.sel.has(k)?'checked':''} onchange="czSel(${i},this.checked)">`);}
    const b=nm.querySelector('b');if(b&&!b.dataset.cz){b.dataset.cz=1;b.classList.add('cz-link');b.setAttribute('role','button');b.setAttribute('tabindex','0');b.title='প্রোফাইল';b.setAttribute('onclick',`czProfile(${i})`);b.setAttribute('onkeydown',`if(event.key==='Enter')czProfile(${i})`);}
    if(t.length&&!tr.querySelector('.cz-tgs'))nm.insertAdjacentHTML('beforeend',`<div class="cz-tgs" data-no-i18n>${t.map(x=>`<span>${_esc(x)}</span>`).join('')}</div>`);
    const f=_cz.tag;if(f){const ok=f==='__bd'?_czBdayMonth(c):f==='__tagged'?t.length>0:t.includes(f);if(!ok)tr.style.display='none';}
  });
}
(function(){const o=window.renderCustomers;window.renderCustomers=function(){
  const sel=$('custSort'),v=sel?sel.value:'',custom=_CZ_SORT.some(x=>x[0]===v);
  if(custom)sel.value='spend_desc';
  let r;try{r=o.apply(this,arguments);}finally{if(custom)sel.value=v;}
  try{_czRows();_czBar();}catch(e){console.error(e)}return r;};})();
