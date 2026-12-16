/* ══ ক্যাটাগরি প্লাস ২ (v106): ৩০ দিনের ট্রেন্ড/মুনাফা, মার্জিন লক্ষ্য, ক্যাটাগরি জুড়ে দাম %, তুলনা, একসাথে যোগ ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const TG='ss_cat_tgt',DAY=864e5;
  const ok=()=>typeof canDo!=='function'||canDo('canEditProduct');
  const tgt=()=>_asLS(TG,{});
  let cache=null,csig='';
  function stats(){
    const S=DB.sales||[],sg=S.length+'|'+(DB.products||[]).length+'|'+(S[0]&&S[0].id)+'|'+Math.floor(Date.now()/60000);
    if(cache&&csig===sg)return cache;
    const pm={};(DB.products||[]).forEach(p=>{pm[p.id]=p;});const m={},now=Date.now();
    const g=id=>m[id]||(m[id]={rev:0,prev:0,profit:0,dead:0,below:0,n:0,mg:0,mn:0});
    S.forEach(s=>{if(s.status==='Cancelled'||s.voided)return;const t=new Date(s.time||0).getTime(),age=(now-t)/DAY;if(!t||age>60)return;
      (s.items||[]).forEach(i=>{const p=pm[i.productId];if(!p)return;const a=g(p.cat||'');const rev=(+i.qty||0)*(+i.price||0);
        if(age<=30){a.rev+=rev;if(p.cost>0)a.profit+=rev-(+i.qty||0)*p.cost;}else a.prev+=rev;});});
    const sold90=new Set();const lim=now-90*DAY;S.forEach(s=>{const t=new Date(s.time||0).getTime();if(t>=lim)(s.items||[]).forEach(i=>sold90.add(i.productId));});
    const T=tgt();
    (DB.products||[]).forEach(p=>{if(p.active===false)return;const a=g(p.cat||'');a.n++;
      if((+p.stock||0)>0&&!sold90.has(p.id))a.dead+=(+p.stock||0)*(p.cost>0?p.cost:p.price||0);
      if(p.cost>0&&p.price>0){const mg=(p.price-p.cost)/p.price*100;a.mg+=mg;a.mn++;if(T[p.cat]>0&&mg<T[p.cat])a.below++;}});
    Object.values(m).forEach(a=>{a.avg=a.mn?a.mg/a.mn:null;});
    cache=m;csig=sg;return m;
  }
  const inval=()=>{cache=null;};
  const trend=a=>a.prev>0?Math.round((a.rev-a.prev)/a.prev*100):(a.rev>0?null:0);

  // ── কার্ড সাজসজ্জা ──
  function decorate(){
    const body=$('catsBody');if(!body)return;const S=stats(),T=tgt();
    body.querySelectorAll('.cat-card').forEach(card=>{
      const id=card.dataset.cid;if(!id||card.querySelector('.cx2-t'))return;const a=S[id]||{rev:0,prev:0,profit:0,dead:0,below:0},tr=trend(a);
      const th=card.querySelector('.cm-share');
      const arrow=tr==null?`<span class="cx2-up">🆕</span>`:tr>0?`<span class="cx2-up">▲ ${tr}%</span>`:tr<0?`<span class="cx2-dn">▼ ${Math.abs(tr)}%</span>`:'<span>＝</span>';
      const html=`<div class="cx2-t" data-no-i18n><span>${L('৩০ দিন','30d')}: <b>${a.rev>0?_money(a.rev):'—'}</b> ${arrow}</span>${a.profit?`<span>${L('মুনাফা','Profit')}: <b class="${a.profit<0?'cx2-dn':''}">${_money(a.profit)}</b></span>`:''}${a.dead>0?`<span title="${L('৯০ দিন বিক্রি হয়নি','No sale in 90 days')}">🧊 ${_money(a.dead)}</span>`:''}${T[id]>0?`<span class="${a.below?'cx2-dn':'cx2-up'}">🎯 ${T[id]}%${a.below?` · ${a.below} ${L('নিচে','below')}`:' ✓'}</span>`:''}</div>`;
      if(th)th.insertAdjacentHTML('beforebegin',html);
      const menu=card.querySelector('.cx-more-wrap .pm-menu');
      if(menu&&!menu.querySelector('.cx2-m')&&ok()){const e=_esc(id);menu.insertAdjacentHTML('beforeend',`<button type="button" class="btn cx2-m" role="menuitem" onclick="cx2Price('${e}')">💲 ${L('দাম % বদলান','Change prices %')}</button><button type="button" class="btn cx2-m" role="menuitem" onclick="cx2Target('${e}')">🎯 ${L('মার্জিন লক্ষ্য','Margin target')}</button><button type="button" class="btn cx2-m" role="menuitem" onclick="cx2Reorder('${e}')">📉 ${L('রিঅর্ডার লেভেল','Reorder level')}</button><button type="button" class="btn cx2-m" role="menuitem" onclick="cx2Active('${e}',false)">🗄️ ${L('সব আর্কাইভ','Archive all')}</button><button type="button" class="btn cx2-m" role="menuitem" onclick="cx2Active('${e}',true)">✅ ${L('সব সক্রিয়','Activate all')}</button>`);}
    });
  }
  function bar(){
    const t=$('cxTools');if(!t||t.querySelector('.cx2-btn'))return;const sp=t.querySelector('.spacer');
    const h=`<button type="button" class="btn btn-ghost btn-sm cx2-btn" onclick="cx2Compare()">📈 ${L('তুলনা','Compare')}</button>${ok()?`<button type="button" class="btn btn-ghost btn-sm cx2-btn" onclick="cx2Bulk()">➕ ${L('একসাথে যোগ','Add many')}</button>`:''}`;
    if(sp)sp.insertAdjacentHTML('afterend',h);else t.insertAdjacentHTML('beforeend',h);
  }
  const cat=id=>DB.cats.find(c=>c.id===id);
  const prods=id=>DB.products.filter(p=>p.cat===id);
  const done=(m)=>{inval();save(KEYS.products,DB.products);try{populateCatFilters();}catch(e){}renderCats();try{renderProducts();}catch(e){}toast(m,'success');};

  // ── দাম % ──
  window.cx2Price=function(id){
    const c=cat(id),l=prods(id).filter(p=>p.active!==false);if(!l.length){toast(L('এই ক্যাটাগরিতে সক্রিয় পণ্য নেই','No active products'),'warn');return;}
    openModal('💲 '+L('দাম % বদলান','Change prices %')+' — '+(c?c.name:''),`<p class="pf-n">${l.length} ${L('টি সক্রিয় পণ্যের বিক্রয়দাম বদলাবে। কমাতে মাইনাস (−) দিন।','active products will change. Use minus (−) to reduce.')}</p>
      <div class="two-col"><div class="form-group"><label>${L('শতাংশ','Percent')} %</label><input id="cx2p" type="number" step="0.5" value="5" oninput="cx2PrevP('${_esc(id)}')"></div><div class="form-group"><label>${L('রাউন্ড','Rounding')}</label><select id="cx2r" onchange="cx2PrevP('${_esc(id)}')"><option value="1">${L('পূর্ণ টাকা','Whole taka')}</option><option value="5">${L('৫ টাকার গুণিতক','Nearest 5')}</option><option value="0">${L('দশমিকসহ','Exact')}</option></select></div></div><div id="cx2pv" class="pf-n"></div>`,
      `<button class="btn btn-ghost" onclick="closeModal()">${L('বাতিল','Cancel')}</button><button class="btn btn-primary" onclick="cx2PriceGo('${_esc(id)}')">${L('প্রয়োগ করুন','Apply')}</button>`);
    cx2PrevP(id);
  };
  const np=(p,pc,r)=>{let v=p.price*(1+pc/100);v=r>0?Math.round(v/r)*r:Math.round(v*100)/100;return Math.max(0,v);};
  window.cx2PrevP=function(id){const pc=parseFloat(($('cx2p')||{}).value)||0,r=+($('cx2r')||{value:1}).value,l=prods(id).filter(p=>p.active!==false).slice(0,3);const e=$('cx2pv');if(e)e.innerHTML=l.map(p=>`<div data-no-i18n>${_esc(p.name)}: ${_money(p.price)} → <b>${_money(np(p,pc,r))}</b></div>`).join('');};
  window.cx2PriceGo=function(id){
    const pc=parseFloat($('cx2p').value),r=+$('cx2r').value;if(!pc){toast(L('শতাংশ দিন','Enter a percent'),'warn');return;}
    if(Math.abs(pc)>50){confirm2(L(`৫০%-এর বেশি পরিবর্তন (${pc}%)\nএতে ক্যাটাগরির সব পণ্যের দাম একসাথে বদলে যাবে।`,`More than 50% change (${pc}%)\nAll prices in this category will change at once.`),()=>cx2Apply(id,pc,r),L('হ্যাঁ, বদলান','Yes, apply'),'btn-primary',{danger:false,icon:'💲'});return;}
    cx2Apply(id,pc,r);
  };
  window.cx2Apply=function(id,pc,r){
    const l=prods(id).filter(p=>p.active!==false);l.forEach(p=>{p.price=np(p,pc,r);});closeModal();
    try{logActivity('💲','ক্যাটাগরির দাম বদল',`${(cat(id)||{}).name} ${pc>0?'+':''}${pc}% (${l.length}টি)`);}catch(e){}
    done(L(`${l.length}টি পণ্যের দাম বদলেছে`,`${l.length} prices updated`));
  };
  // ── মার্জিন লক্ষ্য ──
  window.cx2Target=function(id){
    const c=cat(id),cur=tgt()[id]||'';
    openModal('🎯 '+L('মার্জিন লক্ষ্য','Margin target')+' — '+(c?c.name:''),`<p class="pf-n">${L('এর নিচে মার্জিনের পণ্য কার্ডে গোনা হবে। ফাঁকা রাখলে লক্ষ্য মুছবে।','Products below this margin are counted on the card. Leave blank to clear.')}</p><div class="form-group"><label>${L('ন্যূনতম মার্জিন','Minimum margin')} %</label><input id="cx2t" type="number" min="0" max="90" value="${cur}"></div>`,
      `<button class="btn btn-ghost" onclick="closeModal()">${L('বাতিল','Cancel')}</button><button class="btn btn-primary" onclick="cx2TargetGo('${_esc(id)}')">${L('সেভ','Save')}</button>`);
  };
  window.cx2TargetGo=function(id){const v=parseFloat($('cx2t').value),t=tgt();if(v>0)t[id]=v;else delete t[id];_asSv(TG,t);inval();closeModal();renderCats();toast(L('লক্ষ্য সেভ হয়েছে','Target saved'),'success');};
  // ── রিঅর্ডার লেভেল ──
  window.cx2Reorder=function(id){
    const c=cat(id);openModal('📉 '+L('রিঅর্ডার লেভেল','Reorder level')+' — '+(c?c.name:''),`<p class="pf-n">${L('এই ক্যাটাগরির সব সক্রিয় পণ্যে একই লেভেল বসবে — স্টক এর নিচে নামলে কম স্টক সতর্কতা আসবে।','Sets the same level on all active products here — a low-stock alert fires below it.')}</p><div class="form-group"><label>${L('লেভেল (সংখ্যা)','Level (qty)')}</label><input id="cx2l" type="number" min="0" value="5"></div>`,
      `<button class="btn btn-ghost" onclick="closeModal()">${L('বাতিল','Cancel')}</button><button class="btn btn-primary" onclick="cx2ReorderGo('${_esc(id)}')">${L('প্রয়োগ','Apply')}</button>`);
  };
  window.cx2ReorderGo=function(id){const v=Math.max(0,parseInt($('cx2l').value)||0),l=prods(id).filter(p=>p.active!==false);l.forEach(p=>{p.reorderLevel=v;});closeModal();done(L(`${l.length}টি পণ্যে লেভেল ${v}`,`Level ${v} set on ${l.length} products`));};
  window.cx2Active=function(id,on){
    const l=prods(id).filter(p=>(p.active!==false)!==on);if(!l.length){toast(L('বদলানোর মতো পণ্য নেই','Nothing to change'),'info');return;}
    confirm2(L(`${l.length}টি পণ্য ${on?'সক্রিয়':'আর্কাইভ'} করবেন?`,`${on?'Activate':'Archive'} ${l.length} products?`),()=>{l.forEach(p=>{p.active=on;});done(L('সম্পন্ন','Done'));},L('হ্যাঁ','Yes'),on?'btn-primary':'btn-warn');
  };
  // ── একসাথে যোগ ──
  window.cx2Bulk=function(){
    openModal('➕ '+L('একসাথে ক্যাটাগরি যোগ','Add many categories'),`<p class="pf-n">${L('প্রতি লাইনে একটি। চাইলে শুরুতে ইমোজি দিন, যেমন: 🥬 শাকসবজি','One per line. Optionally start with an emoji, e.g. 🥬 Vegetables')}</p><textarea id="cx2b" rows="8" style="width:100%" placeholder="🥬 শাকসবজি&#10;🍎 ফল&#10;🥛 দুগ্ধজাত"></textarea>`,
      `<button class="btn btn-ghost" onclick="closeModal()">${L('বাতিল','Cancel')}</button><button class="btn btn-primary" onclick="cx2BulkGo()">${L('যোগ করুন','Add')}</button>`);
  };
  window.cx2BulkGo=function(){
    const lines=$('cx2b').value.split(/\n/).map(s=>s.trim()).filter(Boolean);let n=0,sk=0;
    lines.forEach(l=>{const m=l.match(/^(\p{Extended_Pictographic}[‍️\p{Extended_Pictographic}]*)\s*(.+)$/u),icon=m?m[1]:'🏷️',name=(m?m[2]:l).trim();
      if(!name||DB.cats.some(c=>String(c.name).toLowerCase()===name.toLowerCase())){sk++;return;}
      DB.cats.push({id:`c${uid()}`,name,icon,color:(typeof _tint==='function'?_tint(name):'#e94560'),desc:'',hidden:false});n++;});
    if(!n){toast(L('নতুন কিছু যোগ হয়নি (নাম আগে থেকে আছে বা ফাঁকা)','Nothing added (duplicate or empty)'),'warn');return;}
    save(KEYS.cats,DB.cats);closeModal();try{populateCatFilters();}catch(e){}inval();renderCats();toast(L(`${n}টি যোগ হয়েছে${sk?`, ${sk}টি বাদ`:''}`,`${n} added${sk?`, ${sk} skipped`:''}`),'success');
  };
  // ── তুলনা ──
  let cs='rev';
  window.cx2Sort=k=>{cs=k;cx2Compare(true);};
  window.cx2Compare=function(keep){
    const S=stats(),T=tgt(),rows=DB.cats.map(c=>{const a=S[c.id]||{rev:0,prev:0,profit:0,dead:0,n:0,avg:null};return {c,a,tr:trend(a)};});
    const key={rev:r=>r.a.rev,profit:r=>r.a.profit,dead:r=>r.a.dead,n:r=>r.a.n,avg:r=>r.a.avg==null?-1:r.a.avg}[cs];rows.sort((x,y)=>key(y)-key(x));
    const mx=Math.max(1,...rows.map(r=>r.a.rev)),th=(k,t)=>`<th><button type="button" class="cx2-th ${cs===k?'on':''}" onclick="cx2Sort('${k}')">${t}${cs===k?' ▾':''}</button></th>`;
    const html=`<div class="tbl-wrap"><table class="tbl" data-no-i18n><thead><tr><th>${L('ক্যাটাগরি','Category')}</th>${th('n',L('পণ্য','Items'))}${th('rev',L('৩০ দিনের বিক্রয়','Revenue 30d'))}<th>${L('ট্রেন্ড','Trend')}</th>${th('profit',L('মুনাফা','Profit'))}${th('avg',L('গড় মার্জিন','Avg margin'))}${th('dead',L('মৃত স্টক','Dead stock'))}</tr></thead><tbody>${rows.map(({c,a,tr})=>`<tr><td>${_esc(c.icon||'')} ${_esc(c.name)}</td><td>${a.n}</td><td><div class="cx2-bar"><span style="width:${a.rev/mx*100}%"></span></div>${a.rev?_money(a.rev):'—'}</td><td class="${tr>0?'cx2-up':tr<0?'cx2-dn':''}">${tr==null?'🆕':tr>0?'▲ '+tr+'%':tr<0?'▼ '+Math.abs(tr)+'%':'＝'}</td><td class="${a.profit<0?'cx2-dn':''}">${a.profit?_money(a.profit):'—'}</td><td class="${T[c.id]&&a.avg!=null&&a.avg<T[c.id]?'cx2-dn':''}">${a.avg==null?'—':a.avg.toFixed(0)+'%'}</td><td>${a.dead?_money(a.dead):'—'}</td></tr>`).join('')}</tbody></table></div><p class="pf-n">${L('মুনাফা পণ্যের বর্তমান ক্রয়দাম ধরে হিসাব। ট্রেন্ড = আগের ৩০ দিনের সাথে তুলনা।','Profit uses current cost price. Trend compares with the previous 30 days.')}</p>`;
    if(keep===true&&$('modalBody')&&$('modalBox').classList.contains('cx2-modal')){$('modalBody').innerHTML=html;return;}
    openModal('📈 '+L('ক্যাটাগরি তুলনা','Category comparison'),html,`<button class="btn btn-ghost" onclick="closeModal()">${L('বন্ধ','Close')}</button>`);$('modalBox').classList.add('cx2-modal');
  };
  const oc=window.closeModal;window.closeModal=function(){const r=oc.apply(this,arguments);try{$('modalBox').classList.remove('cx2-modal');}catch(e){}return r;};

  const o=window.renderCats;
  window.renderCats=function(){const r=o.apply(this,arguments);try{bar();decorate();}catch(e){console.error(e);}return r;};
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"ক্যাটাগরি তুলনা":"Category comparison"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
