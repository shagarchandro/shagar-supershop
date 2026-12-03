// ══════════════════════════════════════
//  🔎 সার্চ (সাজেশন, বানান ভুল সহ্য, ভয়েস) · ফিল্টার · পণ্য পেজের উন্নতি
// ══════════════════════════════════════

// ── ছোট সাহায্যকারী ──
function _norm(s){return String(s||'').toLowerCase().normalize('NFC').replace(/[‌‍]/g,'').replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();}
function _lev(a,b,max){
  if(Math.abs(a.length-b.length)>max) return max+1;
  const m=a.length,n=b.length,d=Array.from({length:m+1},(_,i)=>[i]);
  for(let j=1;j<=n;j++) d[0][j]=j;
  for(let i=1;i<=m;i++) for(let j=1;j<=n;j++)
    d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
  return d[m][n];
}
function _prodWords(p){
  if(p._w&&p._wk===p.name+'|'+(p.tags||[]).join()+'|'+(p.brand||'')+'|'+p.cat) return p._w;
  const c=DB.cats.find(x=>x.id===p.cat);
  const w=_norm([p.name,(p.tags||[]).join(' '),p.brand||'',c?c.name:''].join(' ')).split(' ').filter(Boolean);
  Object.defineProperty(p,'_w',{value:w,writable:true,enumerable:false,configurable:true});
  Object.defineProperty(p,'_wk',{value:p.name+'|'+(p.tags||[]).join()+'|'+(p.brand||'')+'|'+p.cat,writable:true,enumerable:false,configurable:true});
  return w;
}
// ০ = ঠিক মিল, ১-২ = কাছাকাছি, null = মেলেনি
function matchScore(p,q){
  const toks=_norm(q).split(' ').filter(Boolean);if(!toks.length) return 0;
  const words=_prodWords(p),full=words.join(' ');
  let total=0;
  for(const t of toks){
    if(full.includes(t)){total+=words.some(w=>w.startsWith(t))?0:0.3;continue;}
    const max=t.length>=7?2:t.length>=4?1:0;
    if(!max) return null;
    let best=9;
    for(const w of words){
      best=Math.min(best,_lev(t,w,max),_lev(t,w.slice(0,t.length),max)+0.5);
      if(best<=0.5) break;
    }
    if(best>max) return null;
    total+=1+best;
  }
  return total;
}
function fuzzyProducts(q,limit){
  return shopProducts().map(p=>({p,s:matchScore(p,q)})).filter(x=>x.s!==null).sort((a,b)=>a.s-b.s).slice(0,limit||24).map(x=>x.p);
}

// ── সার্চ সাজেশন ──
let _sugIdx=-1,_sugItems=[];
function buildSearchUi(){
  const wrap=document.querySelector('.store-search'),inp=$('shopSearch');
  if(!wrap||!inp||$('sugBox')) return;
  inp.setAttribute('role','combobox');inp.setAttribute('aria-autocomplete','list');inp.setAttribute('aria-controls','sugBox');inp.setAttribute('aria-expanded','false');inp.setAttribute('autocomplete','off');
  const box=document.createElement('div');box.id='sugBox';box.setAttribute('role','listbox');box.hidden=true;document.body.appendChild(box);
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(SR){
    const mic=document.createElement('button');mic.type='button';mic.id='voiceBtn';mic.setAttribute('aria-label','ভয়েস সার্চ');mic.title='বলে খুঁজুন';
    mic.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>';
    mic.onclick=startVoiceSearch;
    wrap.insertBefore(mic,wrap.querySelector('button'));
  }
  inp.addEventListener('input',()=>{showSuggestions();});
  inp.addEventListener('focus',showSuggestions);
  inp.addEventListener('keydown',e=>{
    if(box.hidden) return;
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();_moveSug(e.key==='ArrowDown'?1:-1);}
    else if(e.key==='Enter'&&_sugIdx>=0){e.preventDefault();_pickSug(_sugIdx);}
    else if(e.key==='Escape') hideSuggestions();
  });
  document.addEventListener('click',e=>{if(!e.target.closest('.store-search')&&!e.target.closest('#sugBox')) hideSuggestions();});
  window.addEventListener('resize',_placeSug);window.addEventListener('scroll',_placeSug,{passive:true});
}
function _placeSug(){
  const box=$('sugBox'),w=document.querySelector('.store-search');if(!box||box.hidden||!w) return;
  const r=w.getBoundingClientRect();
  box.style.left=Math.max(8,r.left)+'px';box.style.top=(r.bottom+6)+'px';box.style.width=Math.min(Math.max(r.width,300),innerWidth-16)+'px';
}
function showSuggestions(){
  const q=($('shopSearch').value||'').trim(),box=$('sugBox');if(!box) return;
  if(q.length<2){hideSuggestions();return;}
  const exact=[],near=[];
  shopProducts().forEach(p=>{const s=matchScore(p,q);if(s===null) return;(s<1?exact:near).push({p,s});});
  exact.sort((a,b)=>a.s-b.s);near.sort((a,b)=>a.s-b.s);
  const prods=[...exact,...near].slice(0,6).map(x=>x.p);
  const nq=_norm(q);
  const cats=shopCats().filter(c=>_norm(c.name).includes(nq)).slice(0,2);
  _sugItems=[...prods.map(p=>({t:'p',p})),...cats.map(c=>({t:'c',c}))];
  const hasNear=!exact.length&&near.length;
  box.innerHTML=(hasNear?`<div class="sug-hint">“${_esc(q)}” মেলেনি। কাছাকাছি পণ্য:</div>`:'')+
    _sugItems.map((it,i)=>it.t==='p'
      ?`<button type="button" role="option" id="sug${i}" data-i="${i}"><span class="sug-pic">${it.p.img?`<img src="${_esc(it.p.img)}" alt="" loading="lazy">`:_esc(it.p.icon||'📦')}</span><span class="sug-name">${_hl(it.p.name,q)}<small>${_esc((DB.cats.find(c=>c.id===it.p.cat)||{}).name||'')}</small></span><b>${_money(it.p.price)}</b></button>`
      :`<button type="button" role="option" id="sug${i}" data-i="${i}"><span class="sug-pic">${_esc(it.c.icon||'🏷️')}</span><span class="sug-name">${_hl(it.c.name,q)}<small>ক্যাটাগরি</small></span></button>`).join('')+
    `<button type="button" class="sug-all" data-i="all">“${_esc(q)}” দিয়ে সব ফলাফল দেখুন</button>`;
  if(!_sugItems.length&&!hasNear) box.innerHTML=`<div class="sug-hint">“${_esc(q)}” নামে কিছু পাওয়া যায়নি</div>`;
  box.hidden=false;_sugIdx=-1;$('shopSearch').setAttribute('aria-expanded','true');_placeSug();
  box.querySelectorAll('button').forEach(b=>b.onclick=()=>b.dataset.i==='all'?(hideSuggestions(),onStoreSearch()):_pickSug(+b.dataset.i));
}
function _hl(text,q){
  const t=String(text),i=t.toLowerCase().indexOf(q.toLowerCase());
  return i<0?_esc(t):_esc(t.slice(0,i))+'<mark>'+_esc(t.slice(i,i+q.length))+'</mark>'+_esc(t.slice(i+q.length));
}
function _moveSug(d){
  const opts=[...$('sugBox').querySelectorAll('[role=option]')];if(!opts.length) return;
  _sugIdx=(_sugIdx+d+opts.length)%opts.length;
  opts.forEach((o,i)=>o.classList.toggle('on',i===_sugIdx));
  $('shopSearch').setAttribute('aria-activedescendant',opts[_sugIdx].id);
  opts[_sugIdx].scrollIntoView({block:'nearest'});
}
function _pickSug(i){
  const it=_sugItems[i];if(!it) return;
  hideSuggestions();
  if(it.t==='p'){$('shopSearch').value='';openProductQuickView(it.p.id);}
  else{openHomeCat(it.c.id);}
}
function hideSuggestions(){
  const box=$('sugBox');if(box) box.hidden=true;
  const i=$('shopSearch');if(i){i.setAttribute('aria-expanded','false');i.removeAttribute('aria-activedescendant');}
}
// ── ভয়েস সার্চ ──
let _rec=null;
function startVoiceSearch(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR) return;
  const btn=$('voiceBtn');
  if(_rec){try{_rec.stop();}catch(e){}return;}
  const r=_rec=new SR();
  r.lang=window.LANG==='en'?'en-US':'bn-BD';r.interimResults=false;r.maxAlternatives=1;
  r.onstart=()=>{btn.classList.add('listening');toast('বলুন, শুনছি…','info');};
  r.onresult=e=>{const t=(e.results[0]&&e.results[0][0]&&e.results[0][0].transcript||'').trim();if(t){$('shopSearch').value=t;onStoreSearch();showSuggestions();}};
  r.onerror=e=>{toast(e.error==='not-allowed'?'মাইক্রোফোনের অনুমতি দিন':'শোনা যায়নি, আবার চেষ্টা করুন','warn');};
  r.onend=()=>{btn.classList.remove('listening');_rec=null;};
  try{r.start();}catch(e){_rec=null;}
}

// ── ফিল্টার ──
const shopFilters={min:'',max:'',brand:'',disc:false,stock:false,rating:false};
function filtersActive(){return (shopFilters.min!==''?1:0)+(shopFilters.max!==''?1:0)+(shopFilters.brand?1:0)+(shopFilters.disc?1:0)+(shopFilters.stock?1:0)+(shopFilters.rating?1:0);}
function shopExtraFilter(p){
  const f=shopFilters;
  if(f.min!==''&&p.price<+f.min) return false;
  if(f.max!==''&&p.price>+f.max) return false;
  if(f.brand&&(p.brand||'')!==f.brand) return false;
  if(f.disc&&!_off(p)) return false;
  if(f.stock&&p.stock<1) return false;
  if(f.rating&&_getProductRating(p.id).avg<4) return false;
  return true;
}
function shopExtraSort(list,sort){
  if(sort==='rating') list.sort((a,b)=>{const x=_getProductRating(a.id),y=_getProductRating(b.id);return (y.avg*Math.min(y.count,5))-(x.avg*Math.min(x.count,5));});
  else if(sort==='disc') list.sort((a,b)=>(_off(b)/(b.mrp||1))-(_off(a)/(a.mrp||1)));
  else if(sort==='new'){const idx=new Map(DB.products.map((p,i)=>[p.id,i]));list.sort((a,b)=>idx.get(b.id)-idx.get(a.id));}
}
function _brands(){return [...new Set(shopProducts().map(p=>p.brand).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'bn'));}
function buildFilterUi(){
  const head=document.querySelector('.shop-controls .list-head');if(!head||$('filterBtn')) return;
  const sort=$('shopSort');
  [['rating','সেরা রেটিং'],['disc','বেশি ছাড়'],['new','নতুন আগে']].forEach(([v,l])=>{const o=document.createElement('option');o.value=v;o.textContent=l;sort.appendChild(o);});
  const b=document.createElement('button');b.type='button';b.id='filterBtn';b.onclick=openFilterModal;
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg><span>ফিল্টার</span><i hidden></i>';
  head.insertBefore(b,sort);
  const row=document.createElement('div');row.id='activeFilters';row.hidden=true;
  document.querySelector('.shop-controls').appendChild(row);
}
function openFilterModal(){
  const f=shopFilters,brands=_brands();
  const prices=shopProducts().map(p=>p.price),hi=Math.ceil(Math.max(0,...prices));
  openModal('ফিল্টার',`
    <div class="flt">
      <fieldset><legend>দাম (টাকা)</legend>
        <div class="flt-price"><input id="fl_min" type="number" min="0" inputmode="numeric" placeholder="সর্বনিম্ন" value="${_esc(f.min)}"><span>থেকে</span><input id="fl_max" type="number" min="0" inputmode="numeric" placeholder="সর্বোচ্চ ${hi}" value="${_esc(f.max)}"></div>
      </fieldset>
      ${brands.length?`<fieldset><legend>ব্র্যান্ড</legend><div class="flt-chips"><label><input type="radio" name="fl_brand" value="" ${f.brand?'':'checked'}><span>সব</span></label>${brands.map(b=>`<label><input type="radio" name="fl_brand" value="${_esc(b)}" ${f.brand===b?'checked':''}><span>${_esc(b)}</span></label>`).join('')}</div></fieldset>`:''}
      <fieldset><legend>আরও</legend>
        <label class="flt-sw"><input type="checkbox" id="fl_disc" ${f.disc?'checked':''}><span>শুধু ছাড়ের পণ্য</span></label>
        <label class="flt-sw"><input type="checkbox" id="fl_stock" ${f.stock?'checked':''}><span>শুধু স্টকে আছে এমন</span></label>
        <label class="flt-sw"><input type="checkbox" id="fl_rating" ${f.rating?'checked':''}><span>৪ স্টার বা বেশি রেটিং</span></label>
      </fieldset>
    </div>`,`<button class="btn btn-ghost" onclick="clearShopFilters();closeModal()">সব মুছুন</button><button class="btn btn-primary" onclick="applyShopFilters()">দেখান</button>`);
}
function applyShopFilters(){
  const f=shopFilters,v=id=>($(id)||{value:''}).value.trim();
  f.min=v('fl_min');f.max=v('fl_max');
  if(f.min!==''&&f.max!==''&&+f.min>+f.max){[f.min,f.max]=[f.max,f.min];}
  const br=document.querySelector('input[name=fl_brand]:checked');f.brand=br?br.value:'';
  f.disc=$('fl_disc').checked;f.stock=$('fl_stock').checked;f.rating=$('fl_rating').checked;
  closeModal();renderShop();
  if(window.scrollY>200) $('productGrid').scrollIntoView({behavior:'smooth',block:'start'});
}
function clearShopFilters(){Object.assign(shopFilters,{min:'',max:'',brand:'',disc:false,stock:false,rating:false});renderShop();}
function clearOneFilter(k){shopFilters[k]=(k==='disc'||k==='stock'||k==='rating')?false:'';renderShop();}
function renderFilterBar(){
  const b=$('filterBtn'),row=$('activeFilters');if(!b||!row) return;
  const n=filtersActive();
  const i=b.querySelector('i');i.hidden=!n;i.textContent=n;b.classList.toggle('on',n>0);
  const chips=[];
  if(shopFilters.min!=='') chips.push(['min',`${_money(+shopFilters.min)} থেকে`]);
  if(shopFilters.max!=='') chips.push(['max',`${_money(+shopFilters.max)} পর্যন্ত`]);
  if(shopFilters.brand) chips.push(['brand',shopFilters.brand]);
  if(shopFilters.disc) chips.push(['disc','ছাড়ের পণ্য']);
  if(shopFilters.stock) chips.push(['stock','স্টকে আছে']);
  if(shopFilters.rating) chips.push(['rating','৪ স্টার+']);
  row.hidden=!chips.length;
  row.innerHTML=chips.map(([k,l])=>`<button type="button" data-k="${k}" onclick="clearOneFilter(this.dataset.k)" aria-label="${_esc(l)} ফিল্টার সরান">${_esc(l)} <span aria-hidden="true">✕</span></button>`).join('')+(chips.length>1?'<button type="button" class="clr" onclick="clearShopFilters()">সব মুছুন</button>':'');
}
// ফলাফল শূন্য হলে কাছাকাছি পণ্য
function didYouMean(q){
  const list=fuzzyProducts(q,12).filter(shopExtraFilter);
  const grid=$('productGrid');
  if(!list.length||!grid) return false;
  grid.innerHTML=`<div class="dym" style="grid-column:1/-1">“${_esc(q)}” নামে হুবহু কিছু পাওয়া যায়নি। কাছাকাছি পণ্য দেখাচ্ছি:</div>`+list.map(p=>_productCardHtml(p)).join('');
  $('listCount').textContent=`${list.length}টি পণ্য`;
  return true;
}
// resetShopFilters-এর সাথে ফিল্টারও মুছবে
(function(){
  const rs=window.resetShopFilters;
  window.resetShopFilters=function(){Object.assign(shopFilters,{min:'',max:'',brand:'',disc:false,stock:false,rating:false});return rs.apply(this,arguments);};
  const rsh=window.renderShop;
  window.renderShop=function(){const r=rsh.apply(this,arguments);try{renderFilterBar();}catch(e){console.error(e);}return r;};
})();

// ── কম স্টক ও মিল থাকা পণ্য ──
function _scarce(p){return p.stock>0&&(isLowOrOutStock(p)||p.stock<=5);}
function _similar(p){
  const tags=new Set((p.tags||[]).map(_norm));
  return shopProducts().filter(x=>x.id!==p.id&&x.stock>0).map(x=>{
    let s=0;
    if(x.cat===p.cat) s+=10;
    if(p.brand&&x.brand===p.brand) s+=3;
    s+=(x.tags||[]).filter(t=>tags.has(_norm(t))).length*2;
    if(p.price) s+=Math.max(0,3-Math.abs(x.price-p.price)/p.price*3);
    return {x,s};
  }).filter(o=>o.s>=3).sort((a,b)=>b.s-a.s).slice(0,6).map(o=>o.x);
}

// ── ভ্যারিয়েন্ট বাছাই ──
const _pvSel={};
function hasVariants(p){return !!(p&&p.variants&&p.variants.length);}
function pvSelected(pid){
  const p=DB.products.find(x=>x.id===pid);if(!hasVariants(p)) return '';
  const s=_pvSel[pid]||{};
  return p.variants.every(g=>s[g.name])?p.variants.map(g=>`${g.name}: ${s[g.name]}`).join(', '):'';
}
function pickVariant(btn){
  const pid=btn.dataset.id;(_pvSel[pid]=_pvSel[pid]||{})[btn.dataset.g]=btn.dataset.o;
  btn.parentElement.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===btn));
  btn.closest('.pv-variants').classList.remove('need');
  syncCardActions();
}

// ── শেয়ার লিংক ──
function productLink(pid){return `${location.origin}${location.pathname}#p=${encodeURIComponent(pid)}`;}
function copyProductLink(pid){
  const url=productLink(pid);
  const done=()=>toast('পণ্যের লিংক কপি হয়েছে','success');
  if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done,()=>prompt('লিংকটি কপি করুন',url));
  else prompt('লিংকটি কপি করুন',url);
}
function openFromHash(){
  const m=/^#p=(.+)$/.exec(location.hash);if(!m) return;
  const id=decodeURIComponent(m[1]);
  if(shopVisible(DB.products.find(x=>x.id===id))) openProductQuickView(id);
}
window.addEventListener('hashchange',openFromHash);

// ── পণ্য পেজে গ্যালারি, ভ্যারিয়েন্ট, লিংক ──
(function(){
  const orig=window.openProductQuickView;
  window.openProductQuickView=function(pid){
    const r=orig.apply(this,arguments);
    const p=DB.products.find(x=>x.id===pid);
    if(!shopVisible(p)) return r;
    try{
      if(location.hash!=='#p='+encodeURIComponent(pid)) history.replaceState(null,'',location.pathname+location.search+'#p='+encodeURIComponent(pid));
      const media=document.querySelector('#modalBody .pv-media');
      const imgs=[...new Set([p.img,...(p.gallery||[])].filter(Boolean))];
      if(media&&imgs.length>1){
        media.insertAdjacentHTML('afterend',`<div class="pv-thumbs" role="group" aria-label="আরও ছবি">${imgs.map((u,i)=>`<button type="button" data-src="${_esc(u)}" aria-pressed="${i===0}" aria-label="ছবি ${i+1}" onclick="pvThumb(this)"><img src="${_esc(u)}" alt="" loading="lazy"></button>`).join('')}</div>`);
      }
      if(hasVariants(p)){
        const box=`<div class="pv-variants" id="pvVariants">${p.variants.map(g=>`<div role="group" aria-label="${_esc(g.name)}"><b>${_esc(g.name)}</b><div>${g.options.map(o=>`<button type="button" data-id="${_esc(p.id)}" data-g="${_esc(g.name)}" data-o="${_esc(o)}" aria-pressed="${(_pvSel[p.id]||{})[g.name]===o}" onclick="pickVariant(this)">${_esc(o)}</button>`).join('')}</div></div>`).join('')}</div>`;
        const st=document.querySelector('#modalBody .pv-stock');if(st) st.insertAdjacentHTML('beforebegin',box);
      }
      const share=document.querySelector('#modalFooter .pv-share');
      if(share) share.insertAdjacentHTML('afterend',`<button type="button" class="pv-share" onclick="copyProductLink('${_esc(p.id)}')" title="লিংক কপি করুন">🔗 <span>লিংক</span></button>`);
      syncCardActions();
    }catch(e){console.error(e);}
    return r;
  };
  const cm=window.closeModal;
  window.closeModal=function(){
    const r=cm.apply(this,arguments);
    if(/^#p=/.test(location.hash)) history.replaceState(null,'',location.pathname+location.search);
    return r;
  };
})();
function pvThumb(btn){
  const pic=document.querySelector('#modalBody .pv-pic');if(!pic) return;
  pic.dataset.src=btn.dataset.src;
  const img=pic.querySelector('img');if(img) img.src=btn.dataset.src;
  btn.parentElement.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===btn));
}

// ছবি লোড হলে শিমার বন্ধ
document.addEventListener('load',e=>{if(e.target&&e.target.tagName==='IMG') e.target.classList.add('x');},true);
document.addEventListener('error',e=>{if(e.target&&e.target.tagName==='IMG') e.target.classList.add('x');},true);

// ── v28: সাম্প্রতিক সার্চ, দামের প্রিসেট, ফলাফলের সংখ্যা, সাম্প্রতিক দেখা পণ্য ──
function _lsGet(k){try{return JSON.parse(localStorage.getItem(k)||'[]')||[];}catch(e){return [];}}
function _lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
(function(){
  const rq=()=>_lsGet('ss_recent_q');
  const oss=window.onStoreSearch;
  window.onStoreSearch=function(){
    const q=(($('shopSearch')||{}).value||'').trim();
    if(q.length>=2) _lsSet('ss_recent_q',[q,...rq().filter(x=>x!==q)].slice(0,6));
    return oss.apply(this,arguments);
  };
  const ss=window.showSuggestions;
  window.showSuggestions=function(){
    const q=(($('shopSearch')||{}).value||'').trim(),box=$('sugBox');
    if(q.length>=2||!box) return ss.apply(this,arguments);
    const rec=rq(),cats=(window.shopCats?shopCats():[]).slice(0,6);
    if(!rec.length&&!cats.length){hideSuggestions();return;}
    _sugItems=[];_sugIdx=-1;
    box.innerHTML=(rec.length?`<div class="sug-hint">সাম্প্রতিক সার্চ <button type="button" class="sug-clear" onclick="_lsSet('ss_recent_q',[]);hideSuggestions()">মুছুন</button></div><div class="sug-chips">${rec.map(x=>`<button type="button" data-q="${_esc(x)}">🕘 ${_esc(x)}</button>`).join('')}</div>`:'')+
      (cats.length?`<div class="sug-hint">জনপ্রিয় ক্যাটাগরি</div><div class="sug-chips">${cats.map(c=>`<button type="button" data-c="${_esc(c.id)}">${_esc(c.icon||'🏷️')} ${_esc(c.name)}</button>`).join('')}</div>`:'');
    box.hidden=false;$('shopSearch').setAttribute('aria-expanded','true');_placeSug();
    box.querySelectorAll('button[data-q]').forEach(b=>b.onclick=()=>{$('shopSearch').value=b.dataset.q;hideSuggestions();onStoreSearch();});
    box.querySelectorAll('button[data-c]').forEach(b=>b.onclick=()=>{hideSuggestions();openHomeCat(b.dataset.c);});
  };
  // ফিল্টার: দামের প্রিসেট ও লাইভ সংখ্যা
  const ofm=window.openFilterModal;
  window.openFilterModal=function(){
    const r=ofm.apply(this,arguments);
    try{
      const fp=document.querySelector('#modalBody .flt-price');
      if(fp){
        const P=[[0,100],[100,500],[500,2000],[2000,'']];
        fp.insertAdjacentHTML('beforebegin',`<div class="flt-presets">${P.map(([a,b])=>`<button type="button" data-a="${a}" data-b="${b}">${b===''?`${_money(a)}+`:`${_money(a)} – ${_money(b)}`}</button>`).join('')}</div>`);
        document.querySelectorAll('.flt-presets button').forEach(bt=>bt.onclick=()=>{$('fl_min').value=bt.dataset.a;$('fl_max').value=bt.dataset.b;fltCount();});
      }
      document.querySelector('#modalBody .flt').addEventListener('input',fltCount);
      document.querySelector('#modalBody .flt').addEventListener('change',fltCount);
      fltCount();
    }catch(e){console.error(e);}
    return r;
  };
  // সাম্প্রতিক দেখা পণ্য
  const opq=window.openProductQuickView;
  window.openProductQuickView=function(pid){
    const before=_lsGet('ss_recent_view').filter(x=>x!==pid&&DB.products.some(p=>p.id===x&&shopVisible(p))).slice(0,6);
    const r=opq.apply(this,arguments);
    try{
      const p=DB.products.find(x=>x.id===pid);
      if(!shopVisible(p)) return r;
      _lsSet('ss_recent_view',[pid,...before].slice(0,8));
      const shown=new Set([...document.querySelectorAll('#modalBody .pv-related button[data-id]')].map(b=>b.dataset.id));
      const rv=before.filter(x=>!shown.has(x)).slice(0,4);
      if(rv.length){
        const pic=x=>x.img?`<img src="${_esc(x.img)}" alt="" loading="lazy">`:`<span>${_esc(x.icon||'📦')}</span>`;
        $('modalBody').insertAdjacentHTML('beforeend',`<section class="pv-related pv-recent"><h4>আপনি সম্প্রতি দেখেছেন</h4><div>${rv.map(id=>DB.products.find(x=>x.id===id)).map(x=>`<button type="button" style="--tint:${_tint(x.cat)}" data-id="${_esc(x.id)}" onclick="openProductQuickView(this.dataset.id)"><i>${pic(x)}</i><span>${_esc(x.name)}</span><b>${_money(x.price)}</b></button>`).join('')}</div></section>`);
      }
    }catch(e){console.error(e);}
    return r;
  };
})();
function fltCount(){
  const btn=document.querySelector('#modalFooter .btn-primary');if(!btn) return;
  const v=id=>($(id)||{value:''}).value.trim();
  const br=document.querySelector('input[name=fl_brand]:checked');
  const saved={...shopFilters};
  Object.assign(shopFilters,{min:v('fl_min'),max:v('fl_max'),brand:br?br.value:'',disc:!!($('fl_disc')||{}).checked,stock:!!($('fl_stock')||{}).checked,rating:!!($('fl_rating')||{}).checked});
  if(shopFilters.min!==''&&shopFilters.max!==''&&+shopFilters.min>+shopFilters.max){const t=shopFilters.min;shopFilters.min=shopFilters.max;shopFilters.max=t;}
  let n=0;try{n=shopProducts().filter(shopExtraFilter).length;}catch(e){}
  Object.assign(shopFilters,saved);
  btn.textContent=window.LANG==='en'?`Show ${n} products`:`${n}টি পণ্য দেখান`;
}

// ── শুরু ──
buildSearchUi();buildFilterUi();
document.addEventListener('DOMContentLoaded',()=>{setTimeout(openFromHash,400);});
