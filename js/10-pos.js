// ══════════════════════════════════════
//  POS
// ══════════════════════════════════════
let posBill=[];
let _posPayment='Cash';
let _posCatFilter='';

function renderPOS(){
  // Update POS header (logo, shop name, live counter)
  updatePOSHeader();
  // On mobile, start with the bill sheet collapsed so products are visible first
  if(!window._posRightInit){
    window._posRightInit=true;
    if(window.innerWidth<=768&&posBill.length===0){
      _posRightCollapsed=true;
      const pr=$('posRight'),arrow=$('posRightArrow');
      if(pr) pr.classList.add('collapsed');
      if(arrow) arrow.textContent='▼';
    }
  }
  const q=($('posSearch')||{value:''}).value.toLowerCase();
  // Init cashTenderRow visibility
  const cr=$('cashTenderRow');
  if(cr) cr.style.display=_posPayment==='Cash'?'flex':'none';
  // Category tabs — rebuild only when cats change (preserve active state)
  const tabsEl=$('posCatTabs');
  if(tabsEl&&!tabsEl.dataset.built){
    tabsEl.dataset.built='1';
    tabsEl.innerHTML=`<button class="pos-cat-tab active" onclick="filterPOSCat('',this)">🏪 সব</button>`
      +DB.cats.map(c=>`<button class="pos-cat-tab${_posCatFilter===c.id?' active':''}" onclick="filterPOSCat('${c.id}',this)">${c.icon||''} ${c.name}</button>`).join('');
  }
  // Customer suggestions
  const dl=$('custSuggest');
  if(dl){
    const names=[...new Set([...DB.orders,...DB.sales].map(o=>o.custName).filter(Boolean))];
    dl.innerHTML=names.map(n=>`<option value="${n}">`).join('');
  }
  // Update status bar (lightweight)
  const lowStockCount=DB.products.filter(p=>isLowStock(p)).length;
  const totalAvail=DB.products.filter(p=>p.stock>0).length;
  const billCount=posBill.reduce((s,i)=>s+i.qty,0);
  const ps=$('psTotal');if(ps) ps.textContent=totalAvail;
  const pb=$('psBill');if(pb) pb.textContent=billCount;
  const plsEl=$('psLowStock');const plcEl=$('psLowCount');
  if(plsEl) plsEl.style.display=lowStockCount>0?'flex':'none';
  if(plcEl) plcEl.textContent=lowStockCount;
  // Smart suggestion — only if bill has items
  if(posBill.length) renderSmartSuggestions();
  // Save scroll position before re-render
  const pg=$('posProducts');
  const savedScroll=pg?pg.scrollTop:0;
  // Filter products
  let list=DB.products.filter(p=>
    p.active!==false&&
    (!q||p.name.toLowerCase().includes(q)||
      (p.barcode&&p.barcode.toLowerCase().includes(q))||
      (p.desc&&p.desc.toLowerCase().includes(q)))&&
    (!_posCatFilter||p.cat===_posCatFilter)
  );
  if(_showPopular){
    const popIds=getPopularProductIds(20);
    if(!q&&!_posCatFilter){list=popIds.map(id=>DB.products.find(p=>p.id===id)).filter(Boolean);}
    else{list.sort((a,b)=>popIds.indexOf(a.id)===-1?1:popIds.indexOf(b.id)===-1?-1:popIds.indexOf(a.id)-popIds.indexOf(b.id));}
  }
  const favIds=getFavoriteProductIds();
  if(_showFavorites){list=list.filter(p=>favIds.includes(p.id));}
  const inBill=new Set(posBill.map(x=>x.productId));
  const popIdsSet=new Set(_showPopular?getPopularProductIds(20):[]);
  const _pk=q+'|'+_posCatFilter+'|'+_showPopular+'|'+_showFavorites;
  if(window._posKey!==_pk){window._posKey=_pk;window._posLim=150;}
  const _all=list.length;if(_all>(window._posLim||150))list=list.slice(0,window._posLim||150);
  if(pg) pg.innerHTML=list.length?list.map((p,idx)=>{
    const added=inBill.has(p.id);
    const qty=added?posBill.find(x=>x.productId===p.id).qty:0;
    const outOfStock=p.stock<1;
    const lowStock=isLowStock(p);
    const isPopular=_showPopular&&popIdsSet.has(p.id)&&idx<3;
    const isFav=favIds.includes(p.id);
    return`<div class="pos-card${added?' added':''}${outOfStock?' pos-card-out':''}"
      onclick="${outOfStock?'':` addToPOS('${p.id}')`}"
      ondblclick="${outOfStock?'':` openQtyInputModal('${p.id}');event.stopPropagation()`}"
      title="${p.name}${p.barcode?` | 🔢${p.barcode}`:''} | Double-click: পরিমাণ সেট করুন"
      style="${outOfStock?'opacity:.5;cursor:not-allowed':''}${isPopular?';border-color:var(--warning)':''}">
      ${isPopular?`<span style="position:absolute;top:6px;left:6px;font-size:13px">${idx===0?'🥇':idx===1?'🥈':'🥉'}</span>`:''}
      <span onclick="event.stopPropagation();toggleFavoriteProduct('${p.id}')" title="${isFav?'পছন্দের তালিকা থেকে সরান':'পছন্দের তালিকায় যোগ করুন'}" style="position:absolute;top:5px;right:5px;font-size:14px;cursor:pointer;z-index:2;filter:${isFav?'none':'grayscale(1) opacity(.4)'}">⭐</span>
      <div class="pos-img">${p.img?`<img src="${p.img}" alt="">`:`<span class="pos-icon">${p.icon||'📦'}</span>`}</div>
      <h4>${p.name}</h4>
      <div class="pos-price">${fmt(p.price)}<span style="font-size:9px;color:var(--text2);margin-left:2px">/${p.unit||'পিস'}</span></div>
      <div class="pos-stock-label">
        ${outOfStock?'<span style="color:var(--danger)">স্টক শেষ</span>'
          :lowStock?`<span style="color:var(--warning)">⚠️ ${p.stock} বাকি</span>`
          :`<span>স্টক: ${p.stock}</span>`}
      </div>
      ${p.barcode?`<div style="font-size:9px;color:var(--text2);margin-top:1px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">🔢 ${p.barcode}</div>`:''}
      <span class="pos-added-badge">${qty}</span>
      ${outOfStock?'<div class="pos-out-label">স্টক শেষ</div>':''}
    </div>`;
  }).join('')+(_all>list.length?`<div style="grid-column:1/-1;text-align:center;padding:10px"><button type="button" class="btn btn-ghost btn-sm" onclick="posShowMore()">আরও দেখুন (${_all-list.length}টি বাকি)</button></div>`:'')
  :`<div class="empty-state" style="grid-column:1/-1;padding:24px">
      <div class="ei">${q?'🔍':_showPopular?'🏆':'📦'}</div>
      <p>${q?`"${q}" পাওয়া যায়নি`:_showPopular?'এখনো কোনো বিক্রয় নেই':'কোনো পণ্য নেই'}</p>
      ${q?`<button class="btn btn-ghost btn-sm" style="margin-top:8px" onclick="$('posSearch').value='';renderPOS()">✕ ক্লিয়ার করুন</button>`:''}
    </div>`;
  // Restore scroll position (prevents jarring jump)
  if(pg&&savedScroll) requestAnimationFrame(()=>{pg.scrollTop=savedScroll;});
}

function posShowMore(){window._posLim=(window._posLim||150)+150;renderPOS();}
function filterPOSCat(catId,btn){
  _posCatFilter=catId;
  document.querySelectorAll('.pos-cat-tab').forEach(b=>b.classList.remove('active'));
  if(btn) btn.classList.add('active');
  renderPOS();
}

function selectPayment(method,btn){
  _posPayment=method;
  $('posPayment').value=method;
  document.querySelectorAll('.pay-method-btn').forEach(b=>b.classList.remove('selected'));
  if(btn) btn.classList.add('selected');
  const isCash=method==='Cash';
  const isDue=method==='Due';
  const cr=$('cashTenderRow');
  if(cr) cr.style.display=isCash?'flex':'none';
  const dr=$('dueAmountRow');
  if(dr) dr.style.display=isDue?'flex':'none';
  if(isCash&&$('cashTender')) $('cashTender').focus();
  if(isDue){calcDueRemaining();const dp=$('duePaidNow');if(dp)dp.focus();}
}

function calcChange(){
  const total=parseFloat(($('posTotal')||{textContent:'0'}).textContent.replace(/[^\d.]/g,''))||0;
  const tendered=parseFloat(($('cashTender')||{value:0}).value)||0;
  const change=tendered-total;
  const ca=$('changeAmt');
  if(ca){ca.textContent=fmt(Math.max(0,change));ca.style.color=change>=0?'var(--success)':'var(--danger)';}
}
function setExactCash(){
  const total=parseFloat(($('posTotal')||{textContent:'0'}).textContent.replace(/[^\d.]/g,''))||0;
  const ct=$('cashTender');
  if(ct){ct.value=total.toFixed(2);calcChange();}
}

function calcDueRemaining(){
  const total=parseFloat(($('posTotal')||{textContent:'0'}).textContent.replace(/[^\d.]/g,''))||0;
  const paid=parseFloat(($('duePaidNow')||{value:0}).value)||0;
  const remaining=Math.max(0,total-paid);
  const dra=$('dueRemainingAmt');
  if(dra){dra.textContent=fmt(remaining);dra.style.color=remaining>0?'var(--danger)':'var(--success)';}
}

function addToPOS(pid){
  const p=DB.products.find(x=>x.id===pid);
  if(!p||p.stock<1){toast('স্টক নেই!','danger');return;}
  const ex=posBill.find(x=>x.productId===pid);
  if(ex){
    if(ex.qty>=p.stock){toast('সর্বোচ্চ স্টক যোগ হয়েছে','warn');return;}
    ex.qty++;
  }else{
    posBill.push({productId:pid,name:p.name,price:p.price,qty:1,icon:p.icon||'📦',img:p.img||null,unit:p.unit||'পিস'});
  }
  updatePosBill();
  renderPOS();
}

// ══════════════════════════════════════
//  POS CUSTOM ITEM (স্টকে নেই এমন পণ্য বিক্রি)
// ══════════════════════════════════════
function openCustomItemModal(){
  openModal('➕ কাস্টম আইটেম যোগ করুন',`
    <div style="background:var(--card2);border-radius:8px;padding:10px 12px;margin-bottom:12px;font-size:11px;color:var(--text2)">
      ℹ️ এটি স্টক ইনভেন্টরিতে যোগ হবে না, শুধু এই বিলের জন্য ব্যবহার হবে।
    </div>
    <div class="form-group"><label>আইটেমের নাম *</label><input id="ci_name" placeholder="যেমন: কুরিয়ার চার্জ / সার্ভিস ফি" autofocus></div>
    <div class="two-col">
      <div class="form-group"><label>দাম (৳) *</label><input id="ci_price" type="number" min="0" placeholder="0"></div>
      <div class="form-group"><label>পরিমাণ</label><input id="ci_qty" type="number" min="1" value="1"></div>
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-primary" onclick="addCustomItemToPOS()">➕ বিলে যোগ করুন</button>`);
  setTimeout(()=>{const ni=$('ci_name');if(ni)ni.focus();},200);
}

function addCustomItemToPOS(){
  const name=($('ci_name')||{value:''}).value.trim();
  const price=parseFloat(($('ci_price')||{value:0}).value);
  const qty=parseInt(($('ci_qty')||{value:1}).value)||1;
  if(!name||isNaN(price)||price<0){toast('নাম ও সঠিক দাম দিন','warn');return;}
  posBill.push({
    productId:`custom_${Date.now()}`,
    name:name+' (কাস্টম)',
    price,qty,
    icon:'🏷️',img:null,unit:'পিস',
    isCustom:true
  });
  updatePosBill();renderPOS();closeModal();
  toast(`✅ "${name}" বিলে যোগ হয়েছে`);
}

function updatePosBill(){
  const container=$('posBillItems');
  const cnt=$('posBillCount');
  const total=posBill.reduce((s,i)=>s+i.qty,0);
  if(cnt) cnt.textContent=total;
  // Mobile bottom nav badge
  const pbnBc=$('pbnBillCount');
  if(pbnBc){pbnBc.textContent=total;pbnBc.style.display=total>0?'flex':'none';}
  // Mobile POS right toggle counter
  const ptc=$('posBillCountToggle');
  if(ptc) ptc.textContent=total;
  // Auto-expand POS right panel when first item added
  if(total>0) expandPosRight();
  if(!posBill.length){
    container.innerHTML='<div class="empty-state" style="padding:30px 16px"><div class="ei">🛍️</div><p>পণ্য ক্লিক করুন বা খুঁজুন</p></div>';
    updatePosTotals();return;
  }
  container.innerHTML=posBill.map(item=>`
    <div class="pos-bill-item" ontouchstart="swipeStart(event,'${item.productId}')" ontouchmove="swipeMove(event,'${item.productId}')" ontouchend="swipeEnd(event,'${item.productId}')">
      <div class="swipe-delete-reveal" onclick="removePOS('${item.productId}');this.parentElement.classList.remove('swipe-open')">🗑️</div>
      <div class="pi-img">${item.img?`<img src="${item.img}" alt="">`:`${item.icon}`}</div>
      <div class="pi-info">
        <div class="pi-name" title="${item.name}">${item.name}</div>
        <div class="pi-unit">
          ${item.originalPrice&&item.originalPrice!==item.price?`<s style="opacity:.55;margin-right:4px">${fmt(item.originalPrice)}</s>`:''}${fmt(item.price)}/${item.unit||'পিস'}
          ${!item.isCustom?`<span onclick="openLineDiscountModal('${item.productId}')" title="এই পণ্যের দাম আলাদাভাবে কমান" style="cursor:pointer;margin-left:4px">🏷️</span>`:''}
        </div>
      </div>
      <div class="pi-qty">
        <button onclick="changePOSQty('${item.productId}',-1)">−</button>
        <span onclick="${!item.isCustom?`openQtyInputModal('${item.productId}')`:''}" title="${!item.isCustom?'ক্লিক করুন — পরিমাণ সরাসরি পরিবর্তন করুন':''}" style="${!item.isCustom?'cursor:pointer;text-decoration:underline dotted;text-underline-offset:2px;':''}">${item.qty}</span>
        <button onclick="changePOSQty('${item.productId}',1)">+</button>
      </div>
      <span class="pi-price">${fmt(item.price*item.qty)}</span>
      <span class="pi-del" onclick="removePOS('${item.productId}')" title="সরান">×</span>
    </div>`).join('');
  updatePosTotals();
}
// ══════════════════════════════════════
//  🏷️ PER-LINE-ITEM DISCOUNT (bargained price on a single bill line)
// ══════════════════════════════════════
function openLineDiscountModal(pid){
  const item=posBill.find(x=>x.productId===pid);if(!item)return;
  const original=item.originalPrice||item.price;
  openModal(`🏷️ লাইন-আইটেম ছাড় — ${item.name}`,`
    <div style="font-size:12px;color:var(--text2);margin-bottom:10px">স্বাভাবিক দাম: <b style="color:var(--text)">${fmt(original)}</b> / ${item.unit||'পিস'}</div>
    <div class="form-group"><label>নতুন একক দাম (৳) *</label><input id="ld_price" type="number" min="0" step="0.01" value="${item.price}" style="font-size:18px;font-weight:700;text-align:center"></div>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:4px">
      ${[5,10,20,50].map(d=>`<button onclick="$('ld_price').value=Math.max(0,${original}-${d})" style="background:var(--card2);border:1px solid var(--border);color:var(--text);padding:7px;border-radius:7px;cursor:pointer;font-size:12px;font-family:inherit">-৳${d}</button>`).join('')}
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     ${item.originalPrice?`<button class="btn btn-warn btn-sm" onclick="resetLinePrice('${pid}')">↩️ রিসেট</button>`:''}
     <button class="btn btn-primary" onclick="applyLineDiscount('${pid}')">✅ প্রয়োগ করুন</button>`);
}
function applyLineDiscount(pid){
  const item=posBill.find(x=>x.productId===pid);if(!item)return;
  const newPrice=parseFloat(($('ld_price')||{value:0}).value);
  if(isNaN(newPrice)||newPrice<0){toast('সঠিক দাম দিন','warn');return;}
  if(!item.originalPrice) item.originalPrice=item.price;
  item.price=newPrice;
  updatePosBill();closeModal();
  toast(newPrice<item.originalPrice?`✅ ${item.name}-এ ছাড় প্রয়োগ হয়েছে`:'✅ দাম আপডেট হয়েছে','success');
}
function resetLinePrice(pid){
  const item=posBill.find(x=>x.productId===pid);if(!item)return;
  if(item.originalPrice){item.price=item.originalPrice;delete item.originalPrice;}
  updatePosBill();closeModal();
  toast('আসল দামে ফিরিয়ে আনা হয়েছে');
}

function changePOSQty(pid,d){
  const item=posBill.find(x=>x.productId===pid);
  const p=DB.products.find(x=>x.id===pid);
  if(!item)return;
  item.qty+=d;
  if(item.qty<1) removePOS(pid);
  else{
    if(p&&item.qty>p.stock){item.qty=p.stock;toast('সর্বোচ্চ স্টক','warn');}
    updatePosBill();renderPOS();
  }
}
function removePOS(pid){posBill=posBill.filter(x=>x.productId!==pid);updatePosBill();renderPOS();}
function clearPOS(){
  posBill=[];
  const pi=$('posCust');if(pi)pi.value='';
  const pp=$('posCustPhone');if(pp)pp.value='';
  const pn=$('posNote');if(pn)pn.value='';
  const di=$('discInput');if(di){di.value='0';di.dataset.manual='0';}
  window._autoDiscRuleName=null;
  // FIX: Also reset discount type to default (% percent)
  const dt=$('discType');if(dt)dt.value='pct';
  const ct=$('cashTender');if(ct)ct.value='';
  const ci=$('couponInput');if(ci)ci.value='';
  const cm=$('couponMsg');if(cm)cm.textContent='';
  const dp=$('duePaidNow');if(dp)dp.value='';
  const dr=$('dueAmountRow');if(dr)dr.style.display='none';
  // Reset split payment
  _splitMode=false;
  const sw=$('splitPaymentWrap');if(sw)sw.style.display='none';
  const spb=$('splitPayBtn');if(spb){spb.textContent='💳 Split Payment';spb.style.color='var(--text2)';}
  const sc=$('splitCash');if(sc)sc.value='';
  const sm=$('splitMobile');if(sm){sm.value='';sm._manualEdit=false;}
  window._appliedCoupon=null;
  // Reset loyalty redemption state
  window._appliedLoyaltyPoints=0;window._appliedLoyaltyDiscount=0;window._appliedLoyaltyPhone=null;
  const plw=$('posLoyaltyWrap');if(plw)plw.style.display='none';
  const plam=$('posLoyaltyAppliedMsg');if(plam)plam.style.display='none';
  const plar=$('posLoyaltyActionRow');if(plar)plar.style.display='flex';
  const plri=$('posLoyaltyRedeemInput');if(plri)plri.value='';
  // FIX: Reset scheduled discount state so next bill starts fresh
  window._scheduledDiscApplied=null;
  // FIX: Hide smart discount hint
  const sdh=$('smartDiscHint');if(sdh)sdh.style.display='none';
  // Reset payment selection to Cash
  selectPayment('Cash',document.querySelector('.pay-method-btn[onclick*="\'Cash\'"]'));
  updatePosBill();
  updatePosTotals();
}

function renderPosLoyalty(){
  const wrap=$('posLoyaltyWrap');if(!wrap)return;
  const phone=($('posCustPhone')||{value:''}).value.trim();
  // নতুন নম্বর দিলে আগের রিডেম্পশন রিসেট করি
  if(window._appliedLoyaltyPhone&&window._appliedLoyaltyPhone!==phone){
    window._appliedLoyaltyDiscount=0;window._appliedLoyaltyPoints=0;window._appliedLoyaltyPhone=null;
    const am=$('posLoyaltyAppliedMsg');if(am)am.style.display='none';
    const ar=$('posLoyaltyActionRow');if(ar)ar.style.display='flex';
  }
  const pts=phone?getLoyaltyPoints(phone):0;
  if(!phone||pts<=0){wrap.style.display='none';updatePosTotals();return;}
  wrap.style.display='block';
  const val=DB.loyalty.redeemValue||1;
  $('posLoyaltyPts').textContent=pts.toLocaleString();
  $('posLoyaltyVal').textContent=fmt(pts*val);
}
function posRedeemLoyaltyClick(){
  const phone=($('posCustPhone')||{value:''}).value.trim();
  if(!phone){toast('আগে কাস্টমারের মোবাইল নম্বর দিন','warn');return;}
  const pts=parseInt(($('posLoyaltyRedeemInput')||{value:0}).value)||0;
  const minRedeem=DB.loyalty.minRedeem||100;
  const available=getLoyaltyPoints(phone);
  if(pts<minRedeem){toast(`ন্যূনতম ${minRedeem} পয়েন্ট প্রয়োজন`,'warn');return;}
  if(pts>available){toast('পর্যাপ্ত পয়েন্ট নেই','warn');return;}
  const val=DB.loyalty.redeemValue||1;
  window._appliedLoyaltyPoints=pts;
  window._appliedLoyaltyDiscount=pts*val;
  window._appliedLoyaltyPhone=phone;
  const am=$('posLoyaltyAppliedMsg');
  if(am){am.style.display='block';am.textContent=`✅ ${pts} পয়েন্ট রিডিম করা হয়েছে — ${fmt(pts*val)} ছাড় প্রয়োগ হয়েছে (বিল দিলে নিশ্চিত হবে)`;}
  const ar=$('posLoyaltyActionRow');if(ar)ar.style.display='none';
  updatePosTotals();
  toast(`⭐ ${fmt(pts*val)} লয়্যালটি ছাড় যোগ হয়েছে`,'success');
}
function _posLoyaltyDiscForTotal(afterDiscBeforeLoyalty){
  return Math.min(window._appliedLoyaltyDiscount||0, Math.max(afterDiscBeforeLoyalty,0));
}

function updatePosTotals(){
  const sub=posBill.reduce((s,i)=>s+i.price*i.qty,0);
  if(typeof applyAutoDiscountRule==='function') applyAutoDiscountRule(sub);
  const dv=parseFloat(($('discInput')||{value:0}).value)||0;
  const dt=($('discType')||{value:'pct'}).value;
  const baseDisc=dt==='pct'?sub*dv/100:Math.min(dv,sub);
  const afterBase=sub-baseDisc;
  const coup=window._appliedCoupon;
  const couponDisc=coup?(coup.type==='pct'?afterBase*coup.value/100:Math.min(coup.value,afterBase)):0;
  const afterCoupon=afterBase-couponDisc;
  const loyaltyDisc=_posLoyaltyDiscForTotal(afterCoupon);
  const disc=baseDisc+couponDisc+loyaltyDisc;
  const tax=(sub-disc)*taxRate()/100;
  const total=sub-disc+tax;
  if($('posSub')) $('posSub').textContent=fmt(sub);
  if($('posDisc')) $('posDisc').textContent=`-${fmt(disc)}`;
  if($('posTaxLabel')) $('posTaxLabel').textContent=isTaxInclusive()?`ভ্যাট অন্তর্ভুক্ত (${taxRate()}%)`:`ট্যাক্স (${taxRate()}%)`;
  if($('posTax')) $('posTax').textContent=fmt(tax);
  if($('posTotal')) $('posTotal').textContent=fmt(total);
  const adb=$('autoDiscBadge');if(adb) adb.style.display=(window._autoDiscRuleName&&$('discInput')?.dataset.manual!=='1')?'inline':'none';
  calcChange();
  // Smart discount suggestion
  renderSmartDiscountHint();
}

function _buildSale(){
  if(!posBill.length){toast('বিলে কোনো পণ্য নেই','warn');return null;}
  const sub=posBill.reduce((s,i)=>s+i.price*i.qty,0);
  const dv=parseFloat(($('discInput')||{value:0}).value)||0;
  const dt=($('discType')||{value:'pct'}).value;
  const baseDisc=dt==='pct'?sub*dv/100:Math.min(dv,sub);
  const afterBase=sub-baseDisc;
  // Coupon discount
  const coup=window._appliedCoupon;
  const couponDisc=coup?(coup.type==='pct'?afterBase*coup.value/100:Math.min(coup.value,afterBase)):0;
  const afterCoupon=afterBase-couponDisc;
  // Loyalty points discount
  const loyaltyDisc=_posLoyaltyDiscForTotal(afterCoupon);
  const disc=baseDisc+couponDisc+loyaltyDisc;
  const tax=(sub-disc)*taxRate()/100;
  const total=sub-disc+tax;

  // Due / partial payment validation
  const custPhone=$('posCustPhone').value.trim();
  let paidAmount=total,dueAmount=0;
  if(_posPayment==='Due'){
    if(!custPhone){toast('বাকি রাখতে কাস্টমারের মোবাইল নম্বর আবশ্যক','warn');return null;}
    paidAmount=parseFloat(($('duePaidNow')||{value:0}).value)||0;
    if(paidAmount<0||paidAmount>total){toast('সঠিক জমার পরিমাণ দিন','warn');return null;}
    dueAmount=total-paidAmount;
    if(dueAmount<=0){toast('সম্পূর্ণ টাকা পরিশোধিত — Due পেমেন্টের প্রয়োজন নেই','warn');return null;}
    // Credit limit check — warn but don't block, so a manager can still override at the counter.
    const creditLimit=(DB.settings.custCreditLimits||{})[custPhone];
    if(creditLimit>0){
      const existingDue=getDueSales().filter(s=>s.custPhone===custPhone).reduce((s,x)=>s+x.dueAmount,0);
      const newTotalDue=existingDue+dueAmount;
      if(newTotalDue>creditLimit){
        toast(`⚠️ সতর্কতা: এই কাস্টমারের বাকির সীমা ${fmt(creditLimit)}, নতুন মোট বাকি হবে ${fmt(newTotalDue)}`,'warn');
      }
    }
  }

  // Mark coupon used
  if(coup){
    const cf=DB.settings.coupons?.find(c=>c.code===coup.code);
    if(cf){cf.used=(cf.used||0)+1;save(KEYS.settings,DB.settings);}
    window._appliedCoupon=null;
    const ci=$('couponInput');if(ci)ci.value='';
    const cm=$('couponMsg');if(cm)cm.textContent='';
  }
  const loyaltyPointsUsed=window._appliedLoyaltyPoints||0;
  return{
    id:`BILL-${nextInvNum()}`,
    custName:($('posCust').value.trim())||'সাধারণ কাস্টমার',
    custPhone,
    note:$('posNote').value.trim(),
    couponCode:coup?.code||'',
    loyaltyPointsUsed,loyaltyDiscount:loyaltyDisc,
    splitCash:_splitMode?parseFloat(($('splitCash')||{value:0}).value)||0:null,
    splitMobile:_splitMode?parseFloat(($('splitMobile')||{value:0}).value)||0:null,
    items:posBill.map(i=>({productId:i.productId,name:i.name,price:i.price,qty:i.qty,unit:i.unit||'পিস'})),
    subtotal:sub,discount:disc,discType:dt,discValue:dv,tax,total,
    payment:_splitMode?`Split (৳${(parseFloat(($('splitCash')||{value:0}).value)||0).toFixed(0)} নগদ + ৳${(parseFloat(($('splitMobile')||{value:0}).value)||0).toFixed(0)} মোবাইল)`:_posPayment,
    type:'offline',status:'Delivered',time:new Date().toISOString(),
    staffId:currentStaff?currentStaff.id:null,
    staffName:currentStaff?currentStaff.name:(DB.adminUser||'Owner'),
    branchId:_currentBranchId||'',branchName:getCurrentBranchName(),
    paidAmount,dueAmount,
    dueHistory:dueAmount>0?[{amount:paidAmount,time:new Date().toISOString(),note:'প্রাথমিক জমা'}]:[]
  };
}

function _commitSale(sale){
  posBill.forEach(ci=>{
    const p=DB.products.find(x=>x.id===ci.productId);
    if(p){
      p.stock-=ci.qty;
      logStockMovement(ci.productId,'out',ci.qty,`বিক্রয় ${sale.id}`);
    }
  });
  save(KEYS.products,DB.products);
  DB.sales.unshift(sale);save(KEYS.sales,DB.sales);
  window._lastCompletedSale=sale;
  // Earn loyalty points for customer
  if(sale.custPhone) addLoyaltyPoints(sale.custPhone,sale.total);
  // Redeem loyalty points (deduct) if used in this sale
  if(sale.loyaltyPointsUsed>0&&sale.custPhone){
    redeemLoyaltyPoints(sale.custPhone,sale.loyaltyPointsUsed);
    logActivity('⭐','Loyalty রিডিম (POS)',`${sale.custName} — ${sale.loyaltyPointsUsed} পয়েন্ট = ${fmt(sale.loyaltyDiscount||0)}`);
  }
  window._appliedLoyaltyPoints=0;window._appliedLoyaltyDiscount=0;window._appliedLoyaltyPhone=null;
  if(sale.dueAmount>0){
    addNotif('📒 বাকি বিক্রয়',`${sale.custName} — মোট ${fmt(sale.total)}, বাকি ${fmt(sale.dueAmount)}`,'sale');
    logActivity('📒','বাকি বিক্রয়',`${sale.custName} — বাকি ${fmt(sale.dueAmount)}`);
    sendPushNotif('নতুন বাকি বিক্রয়',`${sale.custName} — ${fmt(sale.total)} (বাকি ${fmt(sale.dueAmount)})`,'📒');
  }else{
    addNotif('💰 নতুন বিক্রয়',`${sale.custName} — ${fmt(sale.total)} (${sale.payment})`,'sale');
    logActivity('💰','POS বিক্রয়',`${sale.custName||'সাধারণ'} — ${fmt(sale.total)} — ${sale.payment}`);
    sendPushNotif('নতুন বিক্রয়',`${sale.custName||'সাধারণ'} — ${fmt(sale.total)}`,'💰');
  }
  clearPOS();renderPOS();
  clearDraft(); // Remove saved draft after successful commit
  // Reorder check after stock deduction
  setTimeout(()=>checkReorderAlerts(),500);
  toast(sale.dueAmount>0?`বিল তৈরি হয়েছে — বাকি ${fmt(sale.dueAmount)} ✅`:'বিল তৈরি হয়েছে ✅');
  realtimeUpdate();
}

function generateBill(){
  const sale=_buildSale();if(!sale)return;
  _commitSale(sale);
  setTimeout(()=>printReceipt(sale),400);
}
function generateBillNoPrint(){
  const sale=_buildSale();if(!sale)return;
  _commitSale(sale);
}
function generateBillPDF(){
  const sale=_buildSale();if(!sale)return;
  _commitSale(sale);
  setTimeout(()=>downloadInvoicePDF(sale),400);
}
function generateBillA4(){
  const sale=_buildSale();if(!sale)return;
  _commitSale(sale);
  setTimeout(()=>printA4Invoice(sale),400);
}

