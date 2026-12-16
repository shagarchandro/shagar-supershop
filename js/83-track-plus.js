/* ══ অর্ডার ট্র্যাকিং প্লাস (v68) ══ */
const _otLS=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const _otE=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const _otN=v=>String(v||'').replace(/\D/g,'').slice(-10);
const _otCR={changed:'মত বদলেছি',wrong:'ভুল পণ্য অর্ডার হয়েছে',late:'ডেলিভারি দেরি হবে',dup:'ডুপ্লিকেট অর্ডার',other:'অন্য কারণ'};
const _otIS={late:'⏰ ডেলিভারি দেরি হচ্ছে',wrongitem:'📦 ভুল পণ্য পেয়েছি',damaged:'💥 পণ্য ক্ষতিগ্রস্ত',missing:'➖ কম পণ্য এসেছে',other:'💬 অন্য সমস্যা'};
const _ot={timer:null,id:''};
function _otSaved(){return _otLS('ss_track_saved',[]);}
function _otRemember(o){const L=_otSaved().filter(x=>x.id!==o.id);L.unshift({id:o.id,phone:o.custPhone||''});try{localStorage.setItem('ss_track_saved',JSON.stringify(L.slice(0,10)));}catch(e){}}
function _otDate(d){return d.toLocaleDateString('bn-BD',{day:'numeric',month:'short'});}
function otEta(o){
  if(o.status==='Cancelled')return '';
  if(o.status==='Delivered'){const h=(o.courierHistory||[]).filter(x=>x.status==='Delivered').pop();return `✅ পৌঁছেছে ${_otDate(new Date(h?h.time:o.time))}`;}
  if(o.courierExpected)return `📅 সম্ভাব্য পৌঁছানো: <b>${_otDate(new Date(o.courierExpected+'T00:00:00'))}</b>`;
  const st=o.courierStatus||'Pending',h=(o.courierHistory||[]).filter(x=>x.status==='Shipped').pop(),base=st==='Shipped'&&h?new Date(h.time):new Date(o.time),add=st==='Shipped'?[1,2]:[2,4];
  const a=new Date(base.getTime()+add[0]*86400000),b=new Date(base.getTime()+add[1]*86400000);return `📅 আনুমানিক পৌঁছানো: <b>${_otDate(a)} – ${_otDate(b)}</b>`;
}
function _otFind(id,phone){const q=String(id||'').trim().toUpperCase().replace(/^ORD-?/,'');return DB.orders.find(x=>q&&String(x.id).toUpperCase().replace(/^ORD-?/,'')===q&&_otN(x.custPhone)===_otN(phone)&&_otN(phone));}
function openTrackOrder(prefId,prefPhone){
  const ph=prefPhone||(currentCust?currentCust.phone:''),recent=[];
  _otSaved().forEach(x=>{if(!recent.includes(x.id))recent.push(x.id);});
  if(ph){DB.orders.filter(x=>x.type==='online'&&_otN(x.custPhone)===_otN(ph)).slice(0,5).forEach(x=>{if(!recent.includes(x.id))recent.push(x.id);});}
  openModal('🔎 অর্ডার ট্র্যাক করুন',`<div class="form-group"><label>অর্ডার নম্বর</label><input id="trk_id" placeholder="যেমন: ORD-1024" value="${_otE(prefId||(lastOrder&&lastOrder.id)||'')}" autocomplete="off" onkeydown="if(event.key==='Enter')runTrackOrder()"></div>
   <div class="form-group"><label>অর্ডারে দেওয়া মোবাইল নম্বর</label><input id="trk_phone" type="tel" placeholder="01XXXXXXXXX" value="${_otE(ph)}" onkeydown="if(event.key==='Enter')runTrackOrder()"></div>
   ${recent.length?`<div class="trk-recent"><small>সাম্প্রতিক অর্ডার</small><div>${recent.slice(0,6).map(i=>`<button type="button" data-id="${_otE(i)}" onclick="otPickRecent(this.dataset.id)">${_otE(i)}</button>`).join('')}</div></div>`:''}
   <div id="trk_out"></div><p class="trk-note">অর্ডার নম্বর ও মোবাইল নম্বর মিলিয়ে ট্র্যাক হবে। ট্র্যাক পেজ নিজে থেকে হালনাগাদ হয়।</p>`,
   `<button class="btn btn-ghost" onclick="closeModal()">বন্ধ করুন</button><button class="btn btn-primary" onclick="runTrackOrder()">খুঁজুন</button>`);
  setTimeout(()=>{const i=$('trk_id');if(i&&i.value&&$('trk_phone').value)runTrackOrder();},50);
}
function otPickRecent(id){$('trk_id').value=id;const s=_otSaved().find(x=>x.id===id);if(s&&s.phone&&!$('trk_phone').value)$('trk_phone').value=s.phone;if(!$('trk_phone').value){const o=DB.orders.find(x=>x.id===id);if(o&&currentCust&&_otN(o.custPhone)===_otN(currentCust.phone))$('trk_phone').value=currentCust.phone;}runTrackOrder();}
function openTrackOrderFor(id){const o=DB.orders.find(x=>x.id===id);openTrackOrder(id,o&&currentCust&&_otN(o.custPhone)===_otN(currentCust.phone)?o.custPhone:'');}
function runTrackOrder(silent){
  const out=$('trk_out');if(!out)return;const id=($('trk_id').value||'').trim(),ph=$('trk_phone').value;
  if(!id||!_otN(ph)){out.innerHTML='<div class="trk-cancel">অর্ডার নম্বর ও মোবাইল নম্বর দিন।</div>';return;}
  const o=_otFind(id,ph);
  if(!o){out.innerHTML='<div class="trk-cancel">এই নম্বরে কোনো অর্ডার পাওয়া যায়নি। অর্ডার নম্বর ও ফোন নম্বর মিলিয়ে দেখুন।</div>';return;}
  _ot.id=o.id;_otRemember(o);
  const shop=DB.settings||{},phone=(shop.phone||'').replace(/[^0-9+]/g,''),wa=String(shop.whatsapp||shop.phone||'').replace(/\D/g,''),sub=(o.items||[]).reduce((s,i)=>s+i.price*i.qty,0);
  const hist=(o.courierHistory||[]).filter(h=>h.status).slice().reverse().slice(0,6);
  const cr=o.cancelRequest,iss=(o.issues||[]);
  const canCancel=(o.status==='Pending'||o.status==='Confirmed')&&o.courierStatus!=='Shipped'&&!cr;
  const eta=otEta(o);
  out.innerHTML=`<div class="trk-card"><div class="trk-head"><b>${_otE(o.id)}</b><span>${fmt(o.total)}</span></div>
   ${eta?`<div class="ot-eta">${eta}</div>`:''}${trackerHtml(o)}
   ${cr?`<div class="ot-chip ${cr.status==='approved'?'ok':cr.status==='rejected'?'bad':'warn'}">❌ বাতিলের অনুরোধ — ${{pending:'দোকানের উত্তরের অপেক্ষায়',approved:'গৃহীত হয়েছে',rejected:'গৃহীত হয়নি'+(cr.reply?': '+_otE(cr.reply):'')}[cr.status]||''}</div>`:''}
   ${iss.map(x=>`<div class="ot-chip ${x.status==='resolved'?'ok':'warn'}">${_otIS[x.type]||'সমস্যা'} — ${x.status==='resolved'?'সমাধান হয়েছে'+(x.reply?': '+_otE(x.reply):''):'দোকান দেখছে'}</div>`).join('')}
   ${hist.length?`<details class="ot-hist"><summary>🕐 আপডেটের ইতিহাস</summary>${hist.map(h=>`<div><span>${COURIER_ICONS[h.status]||'•'} ${COURIER_LABELS[h.status]||h.status}</span><small>${new Date(h.time).toLocaleString('bn-BD',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}</small></div>`).join('')}</details>`:''}
   <ul class="trk-items">${(o.items||[]).map(i=>`<li><span data-no-i18n>${_otE(i.name)}${i.variant?` (${_otE(i.variant)})`:''} × ${i.qty}</span><b>${fmt(i.price*i.qty)}</b></li>`).join('')}</ul>
   <dl class="trk-info"><div><dt>পণ্যের দাম</dt><dd>${fmt(sub)}</dd></div>${o.deliveryCharge!=null?`<div><dt>ডেলিভারি চার্জ</dt><dd>${+o.deliveryCharge?fmt(o.deliveryCharge):'ফ্রি'}</dd></div>`:''}${o.discount?`<div><dt>ছাড়</dt><dd>−${fmt(o.discount)}</dd></div>`:''}
    ${o.slot?`<div><dt>ডেলিভারির সময়</dt><dd>${_otE(o.slot)}</dd></div>`:''}${o.payMethod?`<div><dt>পেমেন্ট</dt><dd>${_otE(payLabel(o.payMethod))}</dd></div>`:''}${o.address?`<div><dt>ঠিকানা</dt><dd data-no-i18n>${_otE(o.address)}</dd></div>`:''}
    ${o.courierRider&&o.courierStatus==='Shipped'&&o.status!=='Delivered'?`<div><dt>ডেলিভারি ম্যান</dt><dd data-no-i18n>${_otE(o.courierRider)}${o.courierRiderPhone?` · <a href="tel:${_otE(o.courierRiderPhone)}">${_otE(o.courierRiderPhone)}</a>`:''}</dd></div>`:''}</dl>
   <div class="ot-acts"><button type="button" onclick="runTrackOrder()">🔄 রিফ্রেশ <small id="otStamp"></small></button><button type="button" onclick="otShare('${_otE(o.id)}')">📤 শেয়ার</button>
    ${phone?`<a href="tel:${_otE(phone)}">📞 কল</a>`:''}${wa?`<a href="https://wa.me/${wa.length===11&&wa[0]==='0'?'88'+wa:wa}?text=${encodeURIComponent('অর্ডার '+o.id+' নিয়ে জানতে চাই')}" target="_blank" rel="noopener">💬 WhatsApp</a>`:''}
    ${o.status!=='Cancelled'?`<button type="button" onclick="otReorder('${_otE(o.id)}')">🔁 আবার অর্ডার</button>`:''}${o.status==='Delivered'?`<button type="button" onclick="closeModal();openReviewsPage()">⭐ রিভিউ দিন</button>`:''}
    ${canCancel?`<button type="button" class="dg" onclick="otCancelUI('${_otE(o.id)}')">❌ বাতিলের অনুরোধ</button>`:''}${o.status!=='Cancelled'?`<button type="button" onclick="otIssueUI('${_otE(o.id)}')">⚠️ সমস্যা জানান</button>`:''}</div></div>`;
  const s=$('otStamp');if(s)s.textContent=new Date().toLocaleTimeString('bn-BD',{hour:'numeric',minute:'2-digit'});
  clearInterval(_ot.timer);_ot.timer=setInterval(()=>{if(!$('trk_out')||!$('trk_out').querySelector('.trk-card')){clearInterval(_ot.timer);return;}try{DB.orders=load(KEYS.orders)||DB.orders;}catch(e){}runTrackOrder(true);},30000);
}
function otReorder(id){reorderOne(id);}
function otShare(id){const o=DB.orders.find(x=>x.id===id);if(!o)return;const st=o.status==='Cancelled'?'বাতিল':o.status==='Delivered'?'পৌঁছেছে':COURIER_LABELS[o.courierStatus||'Pending'];
  const t=`অর্ডার ${o.id} (${(DB.settings||{}).name||''}) — অবস্থা: ${st}${o.courierTrackingNo?`\nট্র্যাকিং: ${o.courierTrackingNo}`:''}${typeof dvLink==='function'&&dvLink(o)?`\n${dvLink(o)}`:''}`;
  if(navigator.share)navigator.share({text:t}).catch(()=>{});else window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank');}
/* ---- customer requests ---- */
function _otOrder(id){DB.orders=load(KEYS.orders)||DB.orders;return DB.orders.find(x=>x.id===id);}
function otCancelUI(id){
  openModal('❌ বাতিলের অনুরোধ',`<p style="font-size:13px;color:var(--text2);margin-bottom:10px">অর্ডার <b>${_otE(id)}</b> বাতিল করতে চাইলে কারণ জানান। দোকান অনুমোদন করলে অর্ডার বাতিল হবে।</p><div class="form-group"><label>কারণ</label><select id="ot_cr">${Object.entries(_otCR).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></div><div class="form-group"><label>মন্তব্য (ঐচ্ছিক)</label><input id="ot_cn" maxlength="120"></div>`,
   `<button class="btn btn-ghost" onclick="openTrackOrderFor('${_otE(id)}')">← ফিরে যান</button><button class="btn btn-danger" onclick="otCancelSend('${_otE(id)}')">অনুরোধ পাঠান</button>`);
}
function otCancelSend(id){const o=_otOrder(id);if(!o||o.cancelRequest)return;const ph=o.custPhone;
  o.cancelRequest={time:new Date().toISOString(),reason:$('ot_cr').value,note:$('ot_cn').value.trim().slice(0,120),status:'pending'};save(KEYS.orders,DB.orders);
  addNotif('❌ বাতিলের অনুরোধ',`${o.custName} — ${o.id}: ${_otCR[o.cancelRequest.reason]}`,'warn');logActivity('❌','বাতিলের অনুরোধ',`${o.id} — ${_otCR[o.cancelRequest.reason]}`);toast('অনুরোধ পাঠানো হয়েছে ✅');openTrackOrder(id,ph);}
function otIssueUI(id){
  openModal('⚠️ সমস্যা জানান',`<div class="form-group"><label>সমস্যার ধরন</label><select id="ot_it">${Object.entries(_otIS).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></div><div class="form-group"><label>বিস্তারিত</label><textarea id="ot_in" rows="3" maxlength="300" placeholder="কী হয়েছে লিখুন"></textarea></div>`,
   `<button class="btn btn-ghost" onclick="openTrackOrderFor('${_otE(id)}')">← ফিরে যান</button><button class="btn btn-primary" onclick="otIssueSend('${_otE(id)}')">পাঠান</button>`);
}
function otIssueSend(id){const o=_otOrder(id);if(!o)return;const ph=o.custPhone;(o.issues=o.issues||[]).push({id:'i'+Date.now().toString(36),type:$('ot_it').value,note:$('ot_in').value.trim().slice(0,300),time:new Date().toISOString(),status:'open'});save(KEYS.orders,DB.orders);
  const last=o.issues[o.issues.length-1];addNotif('⚠️ অর্ডারে সমস্যা',`${o.custName} — ${o.id}: ${_otIS[last.type]}`,'warn');logActivity('⚠️','অর্ডারে সমস্যা',`${o.id} — ${_otIS[o.issues[o.issues.length-1].type]}`);toast('জানানো হয়েছে, দোকান যোগাযোগ করবে ✅');openTrackOrder(id,ph);}
/* ---- admin side ---- */
function _otPending(){const L=[];DB.orders.forEach(o=>{if(o.cancelRequest&&o.cancelRequest.status==='pending')L.push({o,k:'c'});(o.issues||[]).forEach(x=>{if(x.status==='open')L.push({o,k:'i',x});});});return L;}
function otAdmin(){
  const L=_otPending();
  openModal(`🙋 গ্রাহকের অনুরোধ (${L.length})`,L.length?L.map(({o,k,x})=>`<div class="ot-ad"><div><b data-no-i18n>${_otE(o.id)} · ${_otE(o.custName)}</b> <small>${_otE(o.custPhone||'')} · ${o.status}${o.courierStatus?' · '+COURIER_LABELS[o.courierStatus]:''}</small><div>${k==='c'?`❌ বাতিলের অনুরোধ: ${_otCR[o.cancelRequest.reason]||''}${o.cancelRequest.note?' — <span data-no-i18n>'+_otE(o.cancelRequest.note)+'</span>':''}`:`${_otIS[x.type]||''}${x.note?' — <span data-no-i18n>'+_otE(x.note)+'</span>':''}`}</div></div>
   <div class="dv-a">${k==='c'?`<button class="btn btn-danger btn-sm" onclick="otDecide('${_otE(o.id)}','approve')">✔ বাতিল করুন</button><button class="btn btn-ghost btn-sm" onclick="otDecide('${_otE(o.id)}','reject')">✖ না</button>`:`<button class="btn btn-success btn-sm" onclick="otResolve('${_otE(o.id)}','${x.id}')">✔ সমাধান</button>`}<button class="btn btn-ghost btn-sm" onclick="closeModal();viewOrder('${_otE(o.id)}')">👁️</button></div></div>`).join(''):'<div style="text-align:center;color:var(--text2);padding:20px">কোনো অপেক্ষমাণ অনুরোধ নেই</div>',`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>`);
}
function otDecide(id,act){const o=DB.orders.find(x=>x.id===id);if(!o||!o.cancelRequest)return;
  if(act==='approve'){o.cancelRequest.status='approved';save(KEYS.orders,DB.orders);updateOrderStatus(id,'Cancelled');}
  else{promptBox('গ্রাহককে কারণ জানান (ঐচ্ছিক)',r=>{o.cancelRequest.status='rejected';o.cancelRequest.reply=(r||'').slice(0,120);save(KEYS.orders,DB.orders);toast('অনুরোধ নাকচ করা হয়েছে','warn');logActivity('🙋','বাতিলের অনুরোধ নাকচ',id);renderOrders();setTimeout(otAdmin,400);},{icon:'🚫',okText:'নাকচ করুন',multiline:true});return;}
  logActivity('🙋','বাতিলের অনুরোধ '+(act==='approve'?'গৃহীত':'নাকচ'),id);renderOrders();setTimeout(otAdmin,400);}
function otResolve(id,iid){const o=DB.orders.find(x=>x.id===id);const x=o&&(o.issues||[]).find(y=>y.id===iid);if(!x)return;promptBox('গ্রাহককে কী জানাবেন? (ঐচ্ছিক)',r=>{x.status='resolved';x.reply=(r||'').slice(0,120);save(KEYS.orders,DB.orders);logActivity('✅','সমস্যা সমাধান',id);renderOrders();otAdmin();},{icon:'✅',okText:'সমাধান করুন',multiline:true});}
(function(){const o=window.renderOrders;window.renderOrders=function(){const r=o.apply(this,arguments);try{
  const bar=$('dvBtns')||document.querySelector('#page-orders #ordStatsBar');if(bar&&!$('otAdminBtn')){const h='<button class="btn btn-warn btn-sm" id="otAdminBtn" onclick="otAdmin()">🙋 গ্রাহকের অনুরোধ <span id="otBadge"></span></button>';if($('dvBtns'))$('dvBtns').insertAdjacentHTML('beforeend',h);else bar.insertAdjacentHTML('afterend','<div class="dv-btns">'+h+'</div>');}
  const n=_otPending().length,b=$('otBadge');if(b)b.innerHTML=n?`<span class="badge badge-warn">${n}</span>`:'';}catch(e){console.error(e)}return r;};})();
/* ---- my orders extras ---- */
(function(){const so=window.showMyOrders;window.showMyOrders=function(){const r=so.apply(this,arguments);try{
  const items=[...document.querySelectorAll('#modalBody .order-history-item')];if(!items.length)return r;
  items.forEach(el=>{const id=(el.querySelector('.oh-id')||{}).textContent,o=DB.orders.find(x=>x.id===id);if(!o)return;
    const bar=el.lastElementChild;if(bar)bar.insertAdjacentHTML('afterbegin',`<button class="btn btn-ghost btn-sm" onclick="openTrackOrderFor('${_otE(o.id)}')">🔎 ট্র্যাক</button>`);
    const eta=otEta(o);if(eta&&o.status!=='Delivered'){const t=el.querySelector('.trk-msg');if(t)t.insertAdjacentHTML('afterend',`<div class="ot-eta">${eta}</div>`);}
    const flags=[];if(o.cancelRequest&&o.cancelRequest.status==='pending')flags.push('❌ বাতিলের অনুরোধ পাঠানো');if((o.issues||[]).some(x=>x.status==='open'))flags.push('⚠️ সমস্যা জানানো হয়েছে');if(flags.length)el.querySelector('.oh-header').insertAdjacentHTML('afterend',`<div class="ot-chip warn">${flags.join(' · ')}</div>`);
    el.dataset.q=(o.id+' '+(o.items||[]).map(i=>i.name).join(' ')).toLowerCase();});
  const f=$('modalBody').querySelector('.oh-filter');const sb=`<input type="search" class="ot-search" placeholder="🔍 অর্ডার নম্বর বা পণ্য খুঁজুন" aria-label="অর্ডার খুঁজুন" oninput="otFilter(this.value)">`;
  if(f)f.insertAdjacentHTML('beforebegin',sb);else $('modalBody').insertAdjacentHTML('afterbegin',sb);}catch(e){console.error(e)}return r;};})();
function otFilter(v){v=v.toLowerCase().trim();document.querySelectorAll('#modalBody .order-history-item').forEach(el=>{el.dataset.qh=v&&!(el.dataset.q||'').includes(v)?'1':'';el.style.display=el.dataset.qh?'none':'';});}
