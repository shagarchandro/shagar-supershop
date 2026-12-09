/* ══ বারকোড স্ক্যান প্লাস (v103): সংখ্যা*কোড, অজানা কোড লগ, স্টক গণনা মোড, দ্রুত ম্যাচিং ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const LOG='ss_bc_log',CNT='ss_bc_cnt',SET='ss_bc_set';
  const set=()=>Object.assign({qty:true,oos:true,bar:true},_asLS(SET,{}));
  const clean=s=>String(s==null?'':s).replace(/[\u0000-\u001f\u007f​-‏﻿]/g,'').trim();
  const nz=s=>/^\d{6,14}$/.test(s)?s.replace(/^0+/,''):s;   // UPC-A ↔ EAN-13 সমতা

  // ── দ্রুত খোঁজ (ম্যাপ ক্যাশ) ──
  let idx=null,sig='';
  function build(){
    const P=DB.products||[],sg=P.length+'|'+(P[0]&&P[0].id)+'|'+(P[P.length-1]&&P[P.length-1].id)+'|'+(window._bcV||0);
    if(idx&&sg===sig&&Date.now()-idx.t<1000)return idx;
    const b=new Map(),z=new Map(),i=new Map(),n=new Map();
    P.forEach(p=>{if(p.barcode){const c=clean(p.barcode).toLowerCase();if(!b.has(c))b.set(c,p);const k=nz(c);if(!z.has(k))z.set(k,p);}i.set(String(p.id).toLowerCase(),p);if(p.name){const k=p.name.toLowerCase();if(!n.has(k))n.set(k,p);}});
    sig=sg;idx={b,z,i,n,t:Date.now()};return idx;
  }
  window.findProductByBarcode=function(code){
    const q=clean(code).toLowerCase();if(!q)return null;const x=build();
    return x.b.get(q)||x.z.get(nz(q))||x.i.get(q)||x.n.get(q)||null;
  };

  // ── লগ ──
  const log=(code,p,src)=>{const a=_asLS(LOG,[]);a.unshift({t:Date.now(),c:code,p:p?p.id:null,s:src});_asSv(LOG,a.slice(0,300));};
  function beep(ok){try{if(window.playBeep)playBeep(ok);}catch(e){}}

  // ── অজানা কোড বার ──
  function unkBar(code){
    if(!set().bar)return;let b=$('bcUnk');if(!b){b=document.createElement('div');b.id='bcUnk';b.className='bc-unk';b.setAttribute('role','alert');document.body.appendChild(b);}
    b.innerHTML=`<span>❌ ${L('পণ্য নেই','Not found')}: <b data-no-i18n>${_esc(code)}</b></span><button class="btn btn-primary btn-sm" onclick="bcNew(decodeURIComponent('${encodeURIComponent(code)}'))">➕ ${L('পণ্য যোগ','Add product')}</button><button class="btn btn-ghost btn-sm" onclick="$('bcUnk').remove()" aria-label="${L('বন্ধ','Close')}">✕</button>`;
    clearTimeout(b._t);b._t=setTimeout(()=>b.remove(),9000);
  }
  window.bcNew=function(code){
    const b=$('bcUnk');if(b)b.remove();
    if(typeof closeScanner==='function'&&$('scannerOverlay')&&$('scannerOverlay').classList.contains('show'))closeScanner();
    if(typeof canDo==='function'&&!canDo('canEditProduct')&&!(window.currentStaff&&currentStaff.role==='admin')){toast(L('পণ্য যোগের অনুমতি নেই','No permission to add products'),'warn');return;}
    openProductModal();setTimeout(()=>{const e=$('mp_barcode');if(e){e.value=code;const n=$('mp_name');if(n)n.focus();}},250);
  };

  // ── কেন্দ্রীয় স্ক্যান হ্যান্ডলার ──
  window.bcScan=function(raw,src){
    raw=clean(raw);if(!raw)return false;let qty=1,p=window.findProductByBarcode(raw),code=raw;
    if(!p&&set().qty){const m=raw.match(/^(\d{1,3})\s*[*×xX]\s*(.+)$/);if(m){const q=findProductByBarcode(m[2]);if(q){p=q;qty=Math.max(1,+m[1]);code=m[2];}}}
    if(!p){log(raw,null,src);beep(false);toast('❌ '+L('বারকোড পাওয়া যায়নি','Barcode not found')+': '+raw,'warn');unkBar(raw);return false;}
    if(p.active===false){log(code,p,src);beep(false);toast(L('পণ্যটি নিষ্ক্রিয়','Product is inactive')+': '+p.name,'warn');return false;}
    const before=(posBill.find(x=>x.productId===p.id)||{qty:0}).qty;
    if(set().oos&&(+p.stock||0)<1){log(code,p,src);beep(false);toast('⚠️ '+p.name+' — '+L('স্টক নেই','out of stock'),'danger');return false;}
    for(let i=0;i<qty;i++)addToPOS(p.id);
    const added=(posBill.find(x=>x.productId===p.id)||{qty:0}).qty-before;
    log(code,p,src);beep(added>0);
    if(added<qty)toast(`⚠️ ${p.name}: ${L('স্টকের সীমায় শুধু','only')} ${added} ${L('যোগ হয়েছে','added')}`,'warn');
    else if(src!=='cam'&&src!=='man')toast(`📷 ${p.name}${qty>1?' ×'+qty:''}`,'success');
    window._lastScan={p,qty:added,code};
    return added>0?p:false;
  };

  // ── ক্যামেরা/ম্যানুয়াল/সার্চ-বক্স ওভাররাইড ──
  window.onBarcodeDetected=function(code){
    if(!code||_scanPaused)return;
    const k=clean(code);if(window._bcLast&&window._bcLast.c===k&&Date.now()-window._bcLast.t<1800)return;window._bcLast={c:k,t:Date.now()};
    const p=bcScan(k,'cam');
    if(p){addScanHistory(p,k);renderScanHistory();showScanMsg(`✅ "${p.name}" ${L('যোগ হয়েছে','added')}`,true);}
    else showScanMsg(`❌ ${L('পণ্য পাওয়া যায়নি','Not found')}: ${k}`,false);
  };
  window.scannerSubmit=function(){
    const si=$('scannerInput'),code=clean(si&&si.value);if(!code){toast(L('বারকোড লিখুন','Enter a barcode'),'warn');return;}
    const p=bcScan(code,'man');
    if(p){const c=window._lastScan||{};addScanHistory(p,c.code||code);renderScanHistory();showScanMsg(`✅ "${p.name}" ${L('যোগ হয়েছে','added')}${c.qty>1?' ×'+c.qty:''}`,true);if(si){si.value='';previewBarcode('');si.focus();}}
    else{showScanMsg(`❌ "${code}" — ${L('পণ্য পাওয়া যায়নি','not found')}`,false);if(si)si.select();}
  };
  window.addScanHistory=function(product,code){
    const h=_scanHistory,tm=new Date().toLocaleTimeString(en()?'en-GB':'bn-BD',{hour:'2-digit',minute:'2-digit'});
    if(h[0]&&h[0].code===code){h[0].qty+=(window._lastScan&&window._lastScan.qty)||1;h[0].time=tm;return;}
    h.unshift({name:product.name,code,qty:(window._lastScan&&window._lastScan.qty)||1,time:tm});if(h.length>8)h.pop();
  };
  window.posSearchKeydown=function(e){
    if(e.key!=='Enter')return;const q=clean(e.target.value);if(!q)return;
    const hit=findProductByBarcode(q)||(/^\d{1,3}\s*[*×xX]\s*\S+/.test(q)&&set().qty&&findProductByBarcode(q.replace(/^\d{1,3}\s*[*×xX]\s*/,'')));
    if(hit||/^\d{8,14}$/.test(q)){e.preventDefault();if(bcScan(q,'man')||hit){e.target.value='';renderPOS();}e.target.focus();}
  };

  // ── অ্যাডমিন পেজ ──
  let tab='log';
  const cnt=()=>_asLS(CNT,{});
  const sv=o=>_asSv(CNT,o);
  window.bcTab=t=>{tab=t;asRender('barcodetools');};
  window.bcSet=(k,v)=>{const s=_asLS(SET,{});s[k]=v;_asSv(SET,s);};
  window.bcClearLog=()=>confirm2(L('স্ক্যান লগ মুছবেন?','Clear the scan log?'),()=>{_asSv(LOG,[]);asRender('barcodetools');},L('হ্যাঁ, মুছুন','Yes, clear'),'btn-danger');
  window.bcCount=function(raw){
    raw=clean(raw);if(!raw)return;let q=1,p=findProductByBarcode(raw);
    if(!p){const m=raw.match(/^(\d{1,3})\s*[*×xX]\s*(.+)$/);if(m&&(p=findProductByBarcode(m[2])))q=+m[1];}
    const el=$('bcMsg');
    if(!p){beep(false);if(el)el.innerHTML=`<span class="bc-bad">❌ ${L('পাওয়া যায়নি','Not found')}: ${_esc(raw)}</span>`;return;}
    const c=cnt();c[p.id]=(c[p.id]||0)+q;sv(c);beep(true);asRender('barcodetools');
    const e2=$('bcMsg');if(e2)e2.innerHTML=`<span class="bc-ok">✅ ${_esc(p.name)} → ${c[p.id]}</span>`;
  };
  window.bcCntSet=function(id,v){const c=cnt();v=Math.max(0,parseInt(v)||0);if(v)c[id]=v;else delete c[id];sv(c);asRender('barcodetools');};
  window.bcCntReset=()=>confirm2(L('গণনা শূন্য করবেন?','Reset the count?'),()=>{sv({});asRender('barcodetools');},L('হ্যাঁ','Yes'),'btn-warn');
  window.bcCntApply=function(){
    const c=cnt(),ids=Object.keys(c).filter(id=>{const p=DB.products.find(x=>x.id===id);return p&&(+p.stock||0)!==c[id];});
    if(!ids.length){toast(L('কোনো পার্থক্য নেই','No differences'),'info');return;}
    confirm2(L(`${ids.length}টি পণ্যের স্টক গণনা অনুযায়ী বদলাবেন?`,`Set stock of ${ids.length} products to the counted values?`),()=>{
      ids.forEach(id=>{const p=DB.products.find(x=>x.id===id),d=c[id]-(+p.stock||0);try{logStockMovement(id,'adjust',d,'স্ক্যান গণনা');}catch(e){}p.stock=c[id];});
      save(KEYS.products,DB.products);try{logActivity('স্টক গণনা প্রয়োগ',`${ids.length} পণ্য`);}catch(e){}
      sv({});window._bcV=(window._bcV||0)+1;toast(L('স্টক হালনাগাদ হয়েছে','Stock updated'),'success');asRender('barcodetools');
    },L('হ্যাঁ, প্রয়োগ করুন','Yes, apply'),'btn-primary');
  };
  window.bcCntExp=function(){
    const c=cnt(),rows=Object.keys(c).map(id=>{const p=DB.products.find(x=>x.id===id)||{};return [p.name||id,p.barcode||'',+p.stock||0,c[id],c[id]-(+p.stock||0)];});
    if(!rows.length){toast(L('গণনা খালি','Count is empty'),'warn');return;}
    _exportRows([[L('পণ্য','Product'),L('বারকোড','Barcode'),L('সিস্টেম স্টক','System stock'),L('গণনা','Counted'),L('পার্থক্য','Difference')],...rows],{file:'stock-count',title:L('স্টক গণনা','Stock count')});
  };
  function render(box){
    const s=set(),lg=_asLS(LOG,[]),d0=new Date();d0.setHours(0,0,0,0);
    const td=lg.filter(x=>x.t>=d0.getTime()),ok=td.filter(x=>x.p).length,unk=td.length-ok;
    let h=asTabs([['log',L('স্ক্যান লগ','Scan log')],['count',L('স্টক গণনা','Stock count')],['set',L('সেটিং','Settings')]],tab,'bcTab');
    if(tab==='log'){
      const un={};lg.filter(x=>!x.p).forEach(x=>{(un[x.c]=un[x.c]||{n:0,t:x.t}).n++;});
      h+=asCards([[L('আজকের স্ক্যান','Scans today'),td.length,''],[L('সফল','Found'),ok,'g'],[L('পাওয়া যায়নি','Not found'),unk,unk?'r':'']]);
      h+=`<h4 class="st-h">${L('অজানা বারকোড','Unknown barcodes')}</h4>`+(Object.keys(un).length?`<div class="tbl-wrap"><table class="tbl"><thead><tr><th>${L('কোড','Code')}</th><th>${L('বার','Times')}</th><th></th></tr></thead><tbody>${Object.entries(un).slice(0,40).map(([c,v])=>`<tr><td data-no-i18n><code>${_esc(c)}</code></td><td>${v.n}</td><td><button class="btn btn-primary btn-sm" onclick="bcNew(decodeURIComponent('${encodeURIComponent(c)}'))">➕ ${L('পণ্য যোগ','Add product')}</button></td></tr>`).join('')}</tbody></table></div>`:`<p class="pf-n">${L('কোনো অজানা বারকোড নেই।','No unknown barcodes.')}</p>`);
      h+=`<h4 class="st-h">${L('সাম্প্রতিক স্ক্যান','Recent scans')}</h4>`+(lg.length?`<div class="tbl-wrap"><table class="tbl"><tbody>${lg.slice(0,25).map(x=>{const p=x.p&&DB.products.find(y=>y.id===x.p);return `<tr><td>${new Date(x.t).toLocaleTimeString(en()?'en-GB':'bn-BD',{hour:'2-digit',minute:'2-digit'})}</td><td data-no-i18n><code>${_esc(x.c)}</code></td><td data-no-i18n>${p?_esc(p.name):'—'}</td><td>${x.s==='hw'?'⌨️':x.s==='cam'?'📷':'✍️'}</td></tr>`;}).join('')}</tbody></table></div><button class="btn btn-ghost btn-sm" onclick="bcClearLog()">🗑️ ${L('লগ মুছুন','Clear log')}</button>`:`<p class="pf-n">${L('এখনো কোনো স্ক্যান নেই।','No scans yet.')}</p>`);
    }else if(tab==='count'){
      const c=cnt(),ids=Object.keys(c);
      h+=`<p class="pf-n">${L('দোকানের তাক থেকে বারকোড স্ক্যান করুন — প্রতি স্ক্যানে গণনা ১ বাড়বে (৫*কোড লিখলে ৫)। শেষে সিস্টেম স্টকের সাথে মিলিয়ে প্রয়োগ করুন।','Scan items from the shelf — each scan adds 1 (type 5*code for 5). Finally compare with system stock and apply.')}</p>
      <div class="bc-cin"><input id="bcIn" type="text" autocomplete="off" placeholder="${L('এখানে স্ক্যান করুন বা কোড লিখে Enter চাপুন','Scan here or type a code and press Enter')}" onkeydown="if(event.key==='Enter'){bcCount(this.value);this.value='';}" aria-label="${L('বারকোড','Barcode')}"><span id="bcMsg" aria-live="polite"></span></div>`;
      h+=ids.length?`<div class="tbl-wrap"><table class="tbl"><thead><tr><th>${L('পণ্য','Product')}</th><th>${L('সিস্টেম','System')}</th><th>${L('গণনা','Counted')}</th><th>${L('পার্থক্য','Diff')}</th></tr></thead><tbody>${ids.map(id=>{const p=DB.products.find(x=>x.id===id)||{name:id,stock:0},df=c[id]-(+p.stock||0);return `<tr><td data-no-i18n>${_esc(p.name)}</td><td>${+p.stock||0}</td><td><input type="number" min="0" value="${c[id]}" style="width:70px" onchange="bcCntSet('${_esc(id)}',this.value)"></td><td class="${df?(df<0?'bc-neg':'bc-pos'):''}">${df>0?'+':''}${df}</td></tr>`;}).join('')}</tbody></table></div>
      <div class="rc-btns"><button class="btn btn-primary btn-sm" onclick="bcCntApply()">✔ ${L('স্টকে প্রয়োগ করুন','Apply to stock')}</button><button class="btn btn-ghost btn-sm" onclick="bcCntExp()">📥 Excel</button><button class="btn btn-ghost btn-sm" onclick="bcCntReset()">↺ ${L('শূন্য করুন','Reset')}</button></div>`:`<p class="pf-n">${L('এখনো কিছু গণনা হয়নি।','Nothing counted yet.')}</p>`;
      setTimeout(()=>{const i=$('bcIn');if(i)i.focus();},60);
    }else{
      h+=[['qty',L('"৫*বারকোড" দিয়ে একসাথে একাধিক পরিমাণ','"5*barcode" to add several at once')],['oos',L('স্টক শেষ পণ্য স্ক্যানে সতর্ক করুন (বিলে যোগ হবে না)','Warn on out-of-stock scans (not added)')],['bar',L('অজানা বারকোডে "পণ্য যোগ" বার দেখান','Show the "Add product" bar for unknown barcodes')]].map(([k,t])=>`<label class="rc-tg"><input type="checkbox" ${s[k]?'checked':''} onchange="bcSet('${k}',this.checked)"> ${t}</label>`).join('')+`<p class="pf-n">${L('হার্ডওয়্যার স্ক্যানার POS পেজে যেকোনো জায়গায় (ইনপুট বক্সের বাইরে) বা সার্চ বক্সে স্ক্যান করতে পারে।','A hardware scanner works anywhere on the POS page (outside inputs) or in the search box.')}</p>`;
    }
    box.innerHTML=h;
  }
  asReg({id:'barcodetools',icon:'📷',label:'বারকোড টুলস',title:'বারকোড টুলস',sub:'স্ক্যান লগ, অজানা বারকোড, স্টক গণনা ও সেটিং',after:'rcptdesign',render});
  setTimeout(asInit,600);
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"বারকোড টুলস":"Barcode Tools","স্ক্যান লগ, অজানা বারকোড, স্টক গণনা ও সেটিং":"Scan log, unknown barcodes, stock count and settings"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
