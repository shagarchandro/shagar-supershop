/* ══ অ্যাডমিন দ্রুত সার্চ প্লাস (v75) — কমান্ড-প্যালেট ধাঁচ ══ */
const _qsLS=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const _qsSv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const _qsE=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const _qsNorm=s=>String(s==null?'':s).toLowerCase().replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d)).trim();
const _qs={tab:'all',items:[],sel:0,q:''};
const _QS_G={page:['মেনু','📄'],cmd:['কাজ','⚡'],product:['পণ্য','📦'],order:['অর্ডার','🚚'],sale:['বিক্রয়','🧾'],cust:['কাস্টমার','👤'],sup:['সরবরাহকারী','🏭'],exp:['খরচ','💸']};
const _QS_TABS=[['all','সব'],['page','মেনু'],['cmd','কাজ'],['product','পণ্য'],['order','অর্ডার'],['sale','বিক্রয়'],['cust','কাস্টমার']];
function _qsScore(hay,toks){let s=0;for(const t of toks){const i=hay.indexOf(t);if(i<0)return 0;s+=i===0?6:(hay[i-1]===' '?4:1);}return s;}
function _qsPages(){
  return [...document.querySelectorAll('#sidebar .sidebar-item')].map(b=>{
    const m=(b.getAttribute('onclick')||'').match(/showPage\('([^']+)'/);if(!m)return null;
    const ic=b.querySelector('.adm-ic');
    return {g:'page',icon:ic?ic.outerHTML:'📄',label:b.dataset.label||b.textContent.trim(),sub:'মেনুতে যান',hay:_qsNorm((b.dataset.label||'')+' '+m[1]),act:()=>showPage(m[1],b)};
  }).filter(Boolean);
}
function _qsCmds(){
  const C=[
   ['নতুন বিল','POS-এ বিল শুরু করুন','🖥️','new bill pos billing বিল বিক্রি',()=>showPage('pos',null)],
   ['পণ্য যোগ করুন','নতুন পণ্য তৈরি','➕','add product পণ্য',()=>{showPage('products',null);setTimeout(()=>openProductModal(),250);}],
   ['ডাউনলোড সেন্টার','Excel / CSV নামান','⬇️','download export excel csv এক্সপোর্ট',()=>typeof openDownloadCenter==='function'&&openDownloadCenter()],
   ['দিন বন্ধ','আজকের হিসাব মেলান','🔒','day close দিন বন্ধ',()=>typeof showDayClose==='function'&&showDayClose()],
   ['থিম বদলান','লাইট / ডার্ক','🌓','theme dark light থিম',()=>typeof toggleTheme==='function'&&toggleTheme()],
   ['কার্যক্রম লগ','সাম্প্রতিক কাজ','📜','activity log',()=>showPage('activity',null)]
  ];
  return C.map(c=>({g:'cmd',icon:c[2],label:c[0],sub:c[1],hay:_qsNorm(c[0]+' '+c[3]),act:c[4]}));
}
function _qsBuild(q){
  const toks=_qsNorm(q).split(/\s+/).filter(Boolean),out=[],add=(it,hay)=>{const s=_qsScore(hay,toks);if(s)out.push({...it,s});};
  _qsPages().forEach(p=>add(p,p.hay));_qsCmds().forEach(p=>add(p,p.hay));
  const cn=id=>{const c=DB.cats.find(x=>x.id===id);return c?c.name:'';};
  DB.products.forEach(p=>add({g:'product',icon:p.icon||'📦',label:p.name,sub:`${fmt(p.price)} · স্টক ${p.stock}${p.stock<=0?' (শেষ)':''}${cn(p.cat)?' · '+cn(p.cat):''}`,act:()=>{showPage('products',null);setTimeout(()=>{const i=$('prodSearch')||$('productSearch');if(i){i.value=p.name;i.dispatchEvent(new Event('input'));}},250);},pid:p.id},_qsNorm(`${p.name} ${p.barcode||''} ${p.brand||''} ${cn(p.cat)} ${p.sku||''}`)));
  DB.orders.forEach(o=>add({g:'order',icon:'🚚',label:o.id,sub:`${o.custName||''} · ${fmt(o.total)} · ${o.status||''}`,act:()=>{showPage('orders',null);setTimeout(()=>typeof viewOrder==='function'&&viewOrder(o.id),300);}},_qsNorm(`${o.id} ${o.custName||''} ${o.custPhone||''} ${o.status||''}`)));
  DB.sales.forEach(s=>add({g:'sale',icon:'🧾',label:s.id,sub:`${s.custName||'সাধারণ'} · ${fmt(s.total)} · ${localDate(s.time)}`,act:()=>{showPage('sales',null);setTimeout(()=>{const i=$('salesSearch');if(i){i.value=s.id;i.dispatchEvent(new Event('input'));}},250);}},_qsNorm(`${s.id} ${s.custName||''} ${s.custPhone||''} ${localDate(s.time)}`)));
  const seen=new Set();
  [...DB.custUsers.map(u=>({name:u.name,phone:u.phone,email:u.email})),...DB.orders,...DB.sales].forEach(o=>{
    const nm=o.name||o.custName||'',ph=o.phone||o.custPhone||'',k=ph||nm;if(!k||seen.has(k))return;seen.add(k);
    add({g:'cust',icon:'👤',label:nm||ph,sub:`📞 ${ph||'—'}${o.email?' · '+o.email:''}`,act:()=>{showPage('customers',null);setTimeout(()=>{const i=$('custSearch');if(i){i.value=ph||nm;typeof renderCustomers==='function'&&renderCustomers();}},250);}},_qsNorm(`${nm} ${ph} ${o.email||''}`));
  });
  (DB.settings.suppliers||[]).forEach(s=>add({g:'sup',icon:'🏭',label:s.name,sub:`📞 ${s.phone||'—'}`,act:()=>showPage('settings',null)},_qsNorm(`${s.name} ${s.phone||''}`)));
  (DB.expenses||[]).forEach(e=>add({g:'exp',icon:'💸',label:e.title||e.cat||'খরচ',sub:`${fmt(e.amount)} · ${e.date||''}`,act:()=>showPage('expenses',null)},_qsNorm(`${e.title||''} ${e.cat||''} ${e.note||''}`)));
  return out.sort((a,b)=>b.s-a.s);
}
function _qsHi(t,toks){/* বাংলা যুক্তাক্ষর না ভাঙতে গোটা শব্দ হাইলাইট */return String(t==null?'':t).split(/(\s+)/).map(w=>{const n=_qsNorm(w);return n.trim()&&toks.some(k=>k&&n.includes(k))?`<mark>${_qsE(w)}</mark>`:_qsE(w);}).join('');}
function _qsRender(){
  const res=$('qsResults');if(!res)return;const q=_qs.q.trim(),toks=_qsNorm(q).split(/\s+/).filter(Boolean);
  let list;
  if(!q){
    const rec=_qsLS('ss_qs_recent',[]);
    res.innerHTML=(rec.length?`<div class="qs-g"><span>সাম্প্রতিক খোঁজ</span><button type="button" onclick="_qsClear()">মুছুন</button></div><div class="qs-chips">${rec.map(r=>`<button type="button" data-q="${_qsE(r)}" onclick="_qsSet(this.dataset.q)">🕘 ${_qsE(r)}</button>`).join('')}</div>`:'')+
    `<div class="qs-g"><span>দ্রুত কাজ</span></div>`;
    list=_qsCmds().slice(0,4);_qs.items=list;_qs.sel=0;
    res.insertAdjacentHTML('beforeend',_qsRows(list,[],true));
    res.insertAdjacentHTML('beforeend','<div class="qs-empty">লিখুন — মেনু, পণ্য, অর্ডার, বিল, কাস্টমার বা ফোন নম্বর। বারকোডও চলবে।</div>');
    _qsTabsUpd({});return;
  }
  let all=_qsBuild(q);const cnt={all:all.length};all.forEach(x=>cnt[x.g]=(cnt[x.g]||0)+1);
  list=_qs.tab==='all'?all:all.filter(x=>x.g===_qs.tab);
  if(_qs.tab==='all'){const per={};list=list.filter(x=>(per[x.g]=(per[x.g]||0)+1)<=4);}else list=list.slice(0,30);
  _qs.items=list;_qs.sel=0;_qsTabsUpd(cnt);
  if(!list.length){res.innerHTML=`<div class="qs-empty">"${_qsE(q)}" এর জন্য কিছু পাওয়া যায়নি<br><small>বানান বদলে বা ছোট শব্দ দিয়ে চেষ্টা করুন</small></div>`;return;}
  res.innerHTML=_qsRows(list,toks);_qsSel(0,false);
}
function _qsRows(list,toks,nog){
  let last='',i=0;return list.map(r=>{const h=(r.g!==last&&!nog)?`<div class="qs-g"><span>${_QS_G[r.g][0]}</span></div>`:'';last=r.g;const idx=i++;
    return h+`<div class="qs-r${idx===_qs.sel?' sel':''}" role="option" data-i="${idx}" onclick="_qsGo(${idx})" onmousemove="_qsSel(${idx},false)"><span class="qs-i">${r.icon}</span><div class="qs-t"><b>${_qsHi(r.label,toks)}</b><small>${_qsHi(r.sub||'',toks)}</small></div><kbd>↵</kbd></div>`;}).join('');
}
function _qsTabsUpd(cnt){const t=$('qsTabs');if(!t)return;t.innerHTML=_QS_TABS.map(([k,l])=>`<button type="button" class="${_qs.tab===k?'on':''}" onclick="_qsTab('${k}')">${l}${cnt[k]?` <i>${cnt[k]}</i>`:''}</button>`).join('');}
function _qsTab(k){_qs.tab=k;_qsRender();const i=$('qsInput');if(i)i.focus();}
function _qsSet(v){const i=$('qsInput');if(i){i.value=v;i.focus();}_qs.q=v;_qsRender();}
function _qsClear(){_qsSv('ss_qs_recent',[]);_qsRender();}
function _qsSel(i,scroll){const rows=document.querySelectorAll('#qsResults .qs-r');if(!rows.length)return;i=Math.max(0,Math.min(rows.length-1,i));_qs.sel=i;rows.forEach((r,j)=>r.classList.toggle('sel',j===i));if(scroll!==false)rows[i].scrollIntoView({block:'nearest'});}
function _qsGo(i){
  const it=_qs.items[i];if(!it)return;const q=_qs.q.trim();
  if(q.length>=2){const r=_qsLS('ss_qs_recent',[]).filter(x=>x!==q);r.unshift(q);_qsSv('ss_qs_recent',r.slice(0,6));}
  closeQuickSearch();try{it.act();}catch(e){console.error(e);}
}
function doQuickSearch(v){_qs.q=v||'';_qsRender();}
function runQuickSearch(v){doQuickSearch(v);}
function _qsInit(){
  const box=document.querySelector('#quickSearch .qs-box');if(!box||box.dataset.pl)return;box.dataset.pl=1;
  const inp=$('qsInput');inp.placeholder='মেনু, পণ্য, অর্ডার, কাস্টমার, ফোন…';inp.setAttribute('role','combobox');inp.setAttribute('aria-controls','qsResults');inp.setAttribute('autocapitalize','off');
  inp.previousElementSibling&&(inp.previousElementSibling.textContent='🔍');
  $('qsResults').setAttribute('role','listbox');
  $('qsResults').insertAdjacentHTML('beforebegin','<div id="qsTabs" class="qs-tabs" role="tablist"></div>');
  box.insertAdjacentHTML('beforeend','<div class="qs-foot"><span><kbd>↑</kbd><kbd>↓</kbd> বাছুন</span><span><kbd>↵</kbd> খুলুন</span><span><kbd>Esc</kbd> বন্ধ</span><span class="qs-hint">Ctrl+K</span></div>');
  inp.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'){e.preventDefault();_qsSel(_qs.sel+1);}
    else if(e.key==='ArrowUp'){e.preventDefault();_qsSel(_qs.sel-1);}
    else if(e.key==='Enter'){e.preventDefault();_qsGo(_qs.sel);}
    else if(e.key==='Escape'){e.preventDefault();closeQuickSearch();}
    else if(e.key==='Tab'&&_qs.q){e.preventDefault();const k=_QS_TABS.map(t=>t[0]),i=k.indexOf(_qs.tab);_qsTab(k[(i+(e.shiftKey?-1:1)+k.length)%k.length]);}
  });
}
(function(){
  window.toggleQuickSearch=function(){
    _qsInit();const qs=$('quickSearch');qs.classList.toggle('show');
    if(qs.classList.contains('show')){_qs.tab='all';_qs.q='';const i=$('qsInput');i.value='';_qsRender();setTimeout(()=>i.focus(),60);}
  };
  window.addEventListener('load',()=>setTimeout(_qsInit,300));
})();
