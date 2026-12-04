// ══════════════════════════════════════
//  🖥️ POS প্লাস: পণ্য সাজানো/ফিল্টার/আকার, দ্রুত ছাড়, কাস্টমার লুকআপ,
//  মুছে ফেলা আইটেম ফিরিয়ে আনা, আজকের বিল, শর্টকাট তালিকা
// ══════════════════════════════════════
const _xEn=()=>window.LANG==='en';
const _xp=(()=>{let s={};try{s=JSON.parse(localStorage.getItem('ss_pos_plus')||'{}');}catch(e){}return Object.assign({sort:'default',stock:false,size:'m'},s);})();
const _xSave=()=>{try{localStorage.setItem('ss_pos_plus',JSON.stringify(_xp));}catch(e){}};
const _xPosActive=()=>{const p=$('page-pos');return !!(p&&p.classList.contains('active'));};

// ───────────── পণ্য তালিকার নিয়ন্ত্রণ ─────────────
function pxSort(v){_xp.sort=v;_xSave();renderPOS();}
function pxStock(){_xp.stock=!_xp.stock;_xSave();renderPOS();}
function pxSize(v){_xp.size=v;_xSave();_pxApplySize();_pxBar();}
function _pxApplySize(){
  const g=$('posProducts');if(!g) return;
  g.classList.remove('px-s','px-l');if(_xp.size==='s') g.classList.add('px-s');if(_xp.size==='l') g.classList.add('px-l');
}
function _pxBar(){
  const bar=$('pxBar');if(!bar) return;const en=_xEn();
  const o=[['default',en?'Default order':'ডিফল্ট'],['name',en?'Name A–Z':'নাম অনুযায়ী'],['pl',en?'Price low→high':'দাম কম→বেশি'],['ph',en?'Price high→low':'দাম বেশি→কম'],['stock',en?'Stock low first':'কম স্টক আগে'],['pop',en?'Best selling':'বেশি বিক্রি']];
  bar.innerHTML=`<label class="px-sel"><span>${en?'Sort':'সাজান'}</span><select aria-label="${en?'Sort products':'পণ্য সাজান'}" onchange="pxSort(this.value)">${o.map(([k,l])=>`<option value="${k}"${_xp.sort===k?' selected':''}>${l}</option>`).join('')}</select></label>
    <button type="button" class="px-tog${_xp.stock?' on':''}" aria-pressed="${_xp.stock}" onclick="pxStock()">${en?'In stock only':'শুধু স্টকে আছে'}</button>
    <span class="px-size" role="group" aria-label="${en?'Card size':'কার্ডের আকার'}">${[['s','S'],['m','M'],['l','L']].map(([k,l])=>`<button type="button" class="${_xp.size===k?'on':''}" aria-pressed="${_xp.size===k}" onclick="pxSize('${k}')">${l}</button>`).join('')}</span>`;
}
function _pxArrange(){
  const g=$('posProducts');if(!g) return;
  const cards=[...g.querySelectorAll('.pos-card')];if(!cards.length) return;
  const meta=cards.map(c=>{const m=(c.getAttribute('onclick')||'').match(/addToPOS\('([^']+)'\)/)||(c.innerHTML.match(/toggleFavoriteProduct\('([^']+)'\)/));return {c,p:m?DB.products.find(x=>x.id===m[1]):null};});
  if(_xp.stock) meta.forEach(m=>{if(m.p&&m.p.stock<1) m.c.style.display='none';});
  if(_xp.sort==='default'||(typeof _showPopular!=='undefined'&&_showPopular)) return;
  const pop=_xp.sort==='pop'?getPopularProductIds(9999):[];
  const key={name:(a,b)=>a.p.name.localeCompare(b.p.name,'bn'),pl:(a,b)=>a.p.price-b.p.price,ph:(a,b)=>b.p.price-a.p.price,stock:(a,b)=>a.p.stock-b.p.stock,
    pop:(a,b)=>{const i=pop.indexOf(a.p.id),j=pop.indexOf(b.p.id);return (i<0?1e6:i)-(j<0?1e6:j);}}[_xp.sort];
  meta.filter(m=>m.p).sort(key).forEach(m=>g.appendChild(m.c));
}
(function(){
  const o=window.renderPOS;
  window.renderPOS=function(){const r=o.apply(this,arguments);try{_pxInit();_pxArrange();_pxToday();}catch(e){console.error(e);}return r;};
})();

// ───────────── দ্রুত ছাড় ─────────────
function pxDisc(v,t){
  const di=$('discInput'),dt=$('discType');if(!di||!dt) return;
  di.value=v;di.dataset.manual=v?'1':'0';dt.value=t;updatePosTotals();
  document.querySelectorAll('#pxDisc button').forEach(b=>b.classList.toggle('on',v>0&&b.dataset.v==v&&b.dataset.t===t));
}

// ───────────── কাস্টমার লুকআপ ─────────────
function _pxCusts(){
  const m=new Map();
  const add=(name,phone,s)=>{if(!phone) return;const k=String(phone).replace(/\D/g,'').slice(-10);if(k.length<6) return;
    let c=m.get(k);if(!c){c={phone,name:name||'',n:0,spent:0,due:0,last:0};m.set(k,c);}
    if(name&&!c.name) c.name=name;if(s){c.n++;c.spent+=s.total||0;c.due+=s.dueAmount>0?s.dueAmount:0;c.last=Math.max(c.last,new Date(s.time).getTime()||0);}};
  (DB.custUsers||[]).forEach(u=>add(u.name,u.phone));
  DB.sales.forEach(s=>add(s.custName,s.custPhone,s));
  return m;
}
function pxPick(phone,name){const p=$('posCustPhone'),n=$('posCust');if(p){p.value=phone;p.dispatchEvent(new Event('input'));p.dispatchEvent(new Event('change'));}if(n&&name) n.value=name;_pxCust();}
function _pxCust(){
  const box=$('pxCust');if(!box) return;const en=_xEn();
  const ph=($('posCustPhone').value||'').replace(/\D/g,'').slice(-10),nm=$('posCust');
  const m=_pxCusts();
  if(ph.length>=6){
    const c=m.get(ph);
    if(!c){box.innerHTML=`<div class="px-c new">${en?'New customer — will be saved with this bill':'নতুন কাস্টমার — এই বিলের সাথে সংরক্ষিত হবে'}</div>`;return;}
    if(!nm.value&&c.name) nm.value=c.name;
    box.innerHTML=`<div class="px-c${c.due>0?' due':''}"><b data-no-i18n>${_esc(c.name||c.phone)}</b>
      <span data-no-i18n>${c.n} ${en?'bills':'বিল'} · ${fmt(c.spent)}</span>
      ${c.due>0?`<em data-no-i18n>${en?'Due':'বাকি'} ${fmt(c.due)}</em>`:''}</div>`;
    return;
  }
  const recent=[...m.values()].filter(c=>c.last).sort((a,b)=>b.last-a.last).slice(0,5);
  box.innerHTML=recent.length?`<div class="px-rec" data-no-i18n><small>${en?'Recent':'সাম্প্রতিক'}</small>${recent.map(c=>`<button type="button" onclick="pxPick('${_esc(c.phone)}','${_esc(c.name).replace(/'/g,'')}')">${_esc(c.name||c.phone)}</button>`).join('')}</div>`:'';
}

// ───────────── মুছে ফেলা ফিরিয়ে আনা ─────────────
let _pxSnap=null,_pxTimer=null;
function _pxShowUndo(msg){
  const bar=$('pxUndo');if(!bar) return;
  bar.innerHTML=`<span data-no-i18n>${msg}</span><button type="button" onclick="pxRestore()">${_xEn()?'Undo':'ফিরিয়ে আনুন'}</button>`;bar.hidden=false;
  clearTimeout(_pxTimer);_pxTimer=setTimeout(()=>{bar.hidden=true;_pxSnap=null;},9000);
}
function pxRestore(){
  if(!_pxSnap) return;
  _pxSnap.forEach(i=>{if(!posBill.some(x=>x.productId===i.productId)) posBill.push(i);});
  const f=window._pxFields;if(f&&_pxSnap.length>1){Object.entries(f).forEach(([id,v])=>{const e=$(id);if(e) e.value=v;});const di=$('discInput');if(di&&+f.discInput) di.dataset.manual='1';}
  window._pxFields=null;_pxSnap=null;$('pxUndo').hidden=true;updatePosBill();renderPOS();
}
function pxClear(){
  if(!posBill.length){clearPOS();return;}
  const snap=posBill.map(i=>({...i}));window._pxFields={};['discInput','discType','posCust','posCustPhone','posNote'].forEach(id=>{const e=$(id);if(e) window._pxFields[id]=e.value;});clearPOS();_pxSnap=snap;
  _pxShowUndo(_xEn()?`Bill cleared (${snap.length} items)`:`বিল মুছে ফেলা হয়েছে (${snap.length}টি আইটেম)`);
}
(function(){
  const o=window.removePOS;
  window.removePOS=function(pid){
    const it=posBill.find(x=>x.productId===pid);
    const r=o.apply(this,arguments);
    if(it){_pxSnap=[{...it}];_pxShowUndo(_xEn()?`Removed: ${_esc(it.name)}`:`সরানো হয়েছে: ${_esc(it.name)}`);}
    return r;
  };
})();

(function(){
  const o=window.updatePosTotals;
  window.updatePosTotals=function(){const r=o.apply(this,arguments);try{const di=$('discInput'),dt=$('discType');document.querySelectorAll('#pxDisc button[data-v]').forEach(b=>b.classList.toggle('on',!!di&&+di.value>0&&b.dataset.v==di.value&&b.dataset.t===dt.value));}catch(e){}return r;};
})();

// ───────────── আজকের বিল ─────────────
function _pxToday(){
  const el=$('pxToday');if(!el) return;
  const td=today(),s=DB.sales.filter(x=>localDate(x.time)===td&&x.type!=='online'),t=s.reduce((a,x)=>a+x.total,0);
  el.textContent=s.length?(_xEn()?`${s.length} bills · avg ${fmt(t/s.length)}`:`${s.length}টি বিল · গড় ${fmt(t/s.length)}`):'';
}

// ───────────── শর্টকাট ─────────────
function pxShortcuts(){
  const en=_xEn();
  const rows=[['F2',en?'Open POS':'POS খুলুন'],['F3',en?'Focus product search':'পণ্য খোঁজায় যান'],['F4',en?'Hold bill':'বিল হোল্ড করুন'],['F6',en?'Customer phone':'কাস্টমারের মোবাইল'],['F8',en?'Exact cash':'ঠিক টাকা'],['Ctrl+E',en?'Complete bill':'বিল সম্পন্ন করুন'],['Ctrl+B',en?'Barcode scan':'বারকোড স্ক্যান'],['Enter',en?'Add the searched / scanned item':'খোঁজা বা স্ক্যান করা পণ্য যোগ']];
  openModal('⌨️ '+(en?'POS shortcuts':'POS শর্টকাট'),`<div class="px-keys">${rows.map(([k,d])=>`<div><kbd>${k}</kbd><span>${d}</span></div>`).join('')}</div>`,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>`);
}
document.addEventListener('keydown',e=>{
  if(!isAdmin||!_xPosActive()||e.ctrlKey||e.metaKey||e.altKey) return;
  if(e.key==='F3'){e.preventDefault();const s=$('posSearch');if(s){s.focus();s.select();}}
  if(e.key==='F6'){e.preventDefault();const s=$('posCustPhone');if(s) s.focus();}
});

// ───────────── একবারের সেটআপ ─────────────
function _pxInit(){
  if(!$('pxBar')){
    const g=$('posProducts');if(!g) return;
    g.insertAdjacentHTML('beforebegin','<div id="pxBar" class="px-bar"></div>');_pxBar();
  }
  _pxApplySize();
  if($('pxInit')) return;
  const en=_xEn();
  const dr=$('discInput')&&$('discInput').closest('.pos-row');
  if(dr) dr.insertAdjacentHTML('afterend',`<div id="pxDisc" class="px-disc" role="group" aria-label="${en?'Quick discount':'দ্রুত ছাড়'}">${[[5,'pct'],[10,'pct'],[15,'pct'],[50,'flat'],[100,'flat']].map(([v,t])=>`<button type="button" data-v="${v}" data-t="${t}" onclick="pxDisc(${v},'${t}')">${t==='pct'?v+'%':'৳'+v}</button>`).join('')}<button type="button" class="x" onclick="pxDisc(0,'pct')">✕</button></div>`);
  const cr=document.querySelector('.pos-cust-row');
  if(cr){
    cr.insertAdjacentHTML('afterend','<div id="pxCust"></div>');
    ['input','change'].forEach(ev=>$('posCustPhone').addEventListener(ev,_pxCust));
  }
  const bi=$('posBillItems');if(bi) bi.insertAdjacentHTML('beforebegin','<div id="pxUndo" class="px-undo" role="status" hidden></div>');
  document.querySelectorAll('.pos-bill-header button').forEach(b=>{if((b.getAttribute('onclick')||'').startsWith('clearPOS')) b.setAttribute('onclick','pxClear()');});
  const adv=$('posAdvancedBtns');if(adv) adv.insertAdjacentHTML('beforeend',`<button class="btn btn-ghost btn-sm" onclick="pxShortcuts()" title="${en?'Keyboard shortcuts':'কীবোর্ড শর্টকাট'}" aria-label="${en?'Keyboard shortcuts':'কীবোর্ড শর্টকাট'}">⌨️</button>`);
  const tt=$('posTodayTotal');if(tt) tt.insertAdjacentHTML('afterend','<span id="pxToday" class="px-today"></span>');
  const dummy=document.createElement('i');dummy.id='pxInit';dummy.hidden=true;document.body.appendChild(dummy);
  _pxCust();
}
