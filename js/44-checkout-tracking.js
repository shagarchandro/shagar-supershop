// ══════════════════════════════════════
//  🧾 চেকআউট (ঠিকানা, সময়, পেমেন্ট) ও অর্ডার ট্র্যাকিং
//  পেমেন্ট শুধু লেবেল: টাকা ডেলিভারির সময় নেওয়া হয়, কোনো গেটওয়ে নেই
// ══════════════════════════════════════
const COURIER_LABELS={Pending:'অর্ডার পেয়েছি',Processing:'প্রস্তুত হচ্ছে',Shipped:'পথে আছে',Delivered:'পৌঁছে গেছে'};
const PAY_METHODS=[
  {id:'COD',label:'ক্যাশ অন ডেলিভারি',ic:'💵'},
  {id:'bKash',label:'বিকাশ',ic:'📱'},
  {id:'Nagad',label:'নগদ',ic:'📱'}
];
const DELIVERY_SLOTS=['যত দ্রুত সম্ভব','সকাল ৯টা — ১২টা','দুপুর ১২টা — ৪টা','বিকাল ৪টা — ৮টা'];

function deliveryFor(sub,areaIdx){
  if(!sub) return 0;
  const ff=sfFreeFrom();
  if(ff&&sub>=ff) return 0;
  const a=sfAreas()[areaIdx]||sfAreas()[0];
  return Math.max(0,Number(a&&a.charge)||0);
}
function _chkAreaIdx(){const e=$('chkArea');return e?Math.max(0,+e.value||0):0;}

function buildCheckout(){
  if($('cartCheckout')) return;
  const form=document.querySelector('#cartSidebar .cart-form');if(!form) return;
  const box=document.createElement('div');
  box.id='cartCheckout';box.className='chk';
  box.innerHTML=`
    <textarea id="chkAddr" rows="2" placeholder="পুরো ঠিকানা (বাসা, রাস্তা, এলাকা) *" aria-label="ডেলিভারির ঠিকানা"></textarea>
    <div class="chk-row">
      <label>এলাকা<select id="chkArea" onchange="updateCartUI()"></select></label>
      <label>ডেলিভারির সময়<select id="chkSlot">${DELIVERY_SLOTS.map((s,i)=>`<option value="${i}">${s}</option>`).join('')}</select></label>
    </div>
    <fieldset class="chk-pay"><legend>পেমেন্ট (পণ্য হাতে পেয়ে)</legend>
      ${PAY_METHODS.map((m,i)=>`<label class="chk-pm"><input type="radio" name="chkPayR" value="${m.id}" ${i?'':'checked'}><span><i aria-hidden="true">${m.ic}</i>${m.label}</span></label>`).join('')}
    </fieldset>
    <input type="text" id="chkNote" placeholder="কোনো নোট থাকলে লিখুন (ঐচ্ছিক)" aria-label="নোট">`;
  form.appendChild(box);
  const grand=document.querySelector('#cartSidebar .cart-total-row.grand');
  if(grand&&!$('cartDelRow')){
    grand.insertAdjacentHTML('beforebegin','<div class="cart-total-row" id="cartDelRow"><span>ডেলিভারি চার্জ</span><span id="cartDel">৳0</span></div><div id="cartFreeHint" class="chk-hint" hidden></div>');
  }
}
function fillCheckout(){
  const sel=$('chkArea');if(!sel) return;
  const prev=sel.value;
  const ff=sfFreeFrom();
  sel.innerHTML=sfAreas().map((a,i)=>`<option value="${i}">${_esc(a.name)} (${Number(a.charge)?_money(Number(a.charge)):'ফ্রি'})</option>`).join('');
  sel.value=prev&&sfAreas()[+prev]?prev:'0';
  if(currentCust){
    const set=(id,v)=>{const e=$(id);if(e&&!e.value&&!e.dataset.touched&&v) e.value=v;};
    set('custName',currentCust.name);set('custPhone',currentCust.phone);set('chkAddr',currentCust.addr);
  }
}
function collectCheckout(){
  const addr=($('chkAddr')||{value:''}).value.trim();
  if(addr.length<6){toast('ডেলিভারির পুরো ঠিকানা লিখুন','warn');const e=$('chkAddr');if(e){e.classList.add('chk-bad');e.focus();}return null;}
  const sub=cart.reduce((s,i)=>s+i.price*i.qty,0),idx=_chkAreaIdx();
  const area=sfAreas()[idx]||sfAreas()[0];
  return {
    address:addr,area:area?area.name:'',deliveryCharge:deliveryFor(sub,idx),
    slot:DELIVERY_SLOTS[+($('chkSlot')||{value:0}).value]||DELIVERY_SLOTS[0],
    payMethod:(document.querySelector('input[name=chkPayR]:checked')||{value:'COD'}).value,
    note:($('chkNote')||{value:''}).value.trim()
  };
}
function defaultCheckout(address,sub){
  const area=sfAreas()[0];
  return {address:address||'',area:area?area.name:'',deliveryCharge:deliveryFor(sub,0),slot:DELIVERY_SLOTS[0],payMethod:'COD',note:''};
}
function resetCheckout(){
  const n=$('chkNote');if(n) n.value='';
  const a=$('chkAddr');if(a){a.value='';a.classList.remove('chk-bad');delete a.dataset.touched;}
}
document.addEventListener('input',e=>{
  if(e.target&&e.target.id==='chkAddr'){e.target.classList.remove('chk-bad');}
  if(e.target&&['chkAddr','custName','custPhone'].includes(e.target.id)) e.target.dataset.touched='1';
});

(function(){
  const orig=window.updateCartUI;
  window.updateCartUI=function(){
    const r=orig.apply(this,arguments);
    try{
      buildCheckout();fillCheckout();
      const sub=cart.reduce((s,i)=>s+i.price*i.qty,0),tax=sub*taxRate()/100;
      const del=deliveryFor(sub,_chkAreaIdx());
      const row=$('cartDelRow');
      if(row){
        row.style.display=sub?'':'none';
        $('cartDel').textContent=del?fmt(del):'ফ্রি';
      }
      const ff=sfFreeFrom(),hint=$('cartFreeHint');
      if(hint){
        const need=ff-sub;
        hint.hidden=!(ff&&sub&&need>0);
        if(!hint.hidden) hint.textContent=`আর ${_money(need)} টাকার কিনলে ডেলিভারি ফ্রি`;
      }
      $('cartTotal').textContent=fmt(sub+tax+del);
      const qty=cart.reduce((s,i)=>s+i.qty,0);
      renderFloatCart(qty,sub+tax+del);
      const chk=$('cartCheckout');if(chk) chk.hidden=!cart.length;
    }catch(e){console.error(e);}
    return r;
  };
  const o2=window.showOrderSuccess;
  window.showOrderSuccess=function(o){
    const r=o2.apply(this,arguments);
    const info=$('orderSuccessInfo');
    if(info){
      const row=(l,v)=>v?`<div class="order-detail-row"><span>${l}</span><span>${v}</span></div>`:'';
      const stat=info.querySelector('.order-detail-row:last-child');if(stat) stat.remove();
      info.insertAdjacentHTML('beforeend',
        (o.deliveryCharge!=null?row('ডেলিভারি চার্জ',o.deliveryCharge?fmt(o.deliveryCharge):'ফ্রি'):'')+
        (o.slot?row('ডেলিভারির সময়',_esc(o.slot)):'')+
        (o.payMethod?row('পেমেন্ট',`${_esc(payLabel(o.payMethod))} (পণ্য হাতে পেয়ে)`):'')+
        (o.address?`<div class="order-detail-row"><span>ঠিকানা</span><span data-no-i18n>${_esc(o.address)}</span></div>`:'')+
        `<div class="track-box">${trackerHtml(o)}</div>`);
    }
    return r;
  };
})();
function payLabel(id){const m=PAY_METHODS.find(x=>x.id===id);return m?m.label:(id||'');}

// ── ট্র্যাকার (গ্রাহক ও অ্যাডমিন দুই জায়গায়) ──
function trackerHtml(o){
  if(o.status==='Cancelled') return '<div class="trk-cancel">অর্ডারটি বাতিল করা হয়েছে</div>';
  const stage=o.status==='Delivered'?'Delivered':(o.courierStatus||'Pending');
  const idx=Math.max(0,COURIER_STAGES.indexOf(stage));
  const when=s=>{const h=(o.courierHistory||[]).filter(x=>x.status===s).pop();const t=h?h.time:(s==='Pending'?o.time:'');
    return t?new Date(t).toLocaleString('bn-BD',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}):'';};
  return `<ol class="trk" aria-label="অর্ডারের অবস্থা">${COURIER_STAGES.map((s,i)=>`
    <li class="${i<idx?'done':i===idx?'active':''}" ${i===idx?'aria-current="step"':''}>
      <span class="trk-dot" aria-hidden="true">${i<idx||(i===idx&&s==='Delivered')?'✓':COURIER_ICONS[s]}</span>
      <b>${COURIER_LABELS[s]}</b><small>${i<=idx?when(s):''}</small>
    </li>`).join('')}</ol>
    ${o.courierService?`<p class="trk-note">কুরিয়ার: ${_esc(o.courierService)}${o.courierTrackingNo?` · ট্র্যাকিং নম্বর: <b>${_esc(o.courierTrackingNo)}</b>`:''}</p>`:''}`;
}
function syncCourierWithStatus(o){
  if(!o) return;
  const set=s=>{if(o.courierStatus===s) return;o.courierStatus=s;(o.courierHistory=o.courierHistory||[]).push({status:s,time:new Date().toISOString(),note:'অর্ডারের স্ট্যাটাস থেকে',by:'সিস্টেম'});};
  if(o.status==='Delivered') set('Delivered');
  else if(o.status==='Confirmed'&&(!o.courierStatus||o.courierStatus==='Pending')) set('Processing');
}

// ── অর্ডার ট্র্যাক করুন (অর্ডার নম্বর + ফোন) ──
function openTrackOrder(){
  openModal('অর্ডার ট্র্যাক করুন',`
    <div class="form-group"><label>অর্ডার নম্বর</label><input id="trk_id" placeholder="যেমন: ORD-1024" value="${_esc((lastOrder&&lastOrder.id)||'')}" autocomplete="off"></div>
    <div class="form-group"><label>অর্ডারে দেওয়া মোবাইল নম্বর</label><input id="trk_phone" type="tel" placeholder="01XXXXXXXXX" value="${_esc(currentCust?currentCust.phone:'')}"></div>
    <div id="trk_out"></div>
    <p class="trk-note">এই ব্রাউজারে দেওয়া অর্ডারগুলোই এখানে খুঁজে পাওয়া যাবে।</p>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ করুন</button><button class="btn btn-primary" onclick="runTrackOrder()">খুঁজুন</button>`);
  setTimeout(()=>{const i=$('trk_id');if(i&&i.value&&$('trk_phone').value) runTrackOrder();},50);
}
function runTrackOrder(){
  const norm=v=>String(v||'').replace(/\D/g,'').slice(-10);
  const idq=($('trk_id').value||'').trim().toUpperCase().replace(/^ORD-?/,'');
  const ph=norm($('trk_phone').value);
  const out=$('trk_out');
  const o=DB.orders.find(x=>String(x.id).toUpperCase().replace(/^ORD-?/,'')===idq&&idq&&ph&&norm(x.custPhone)===ph);
  if(!o){out.innerHTML='<div class="trk-cancel">এই নম্বরে কোনো অর্ডার পাওয়া যায়নি। নম্বর মিলিয়ে দেখুন।</div>';return;}
  out.innerHTML=`<div class="trk-card"><div class="trk-head"><b>${_esc(o.id)}</b><span>${fmt(o.total)}</span></div>${trackerHtml(o)}
    ${o.slot?`<p class="trk-note">ডেলিভারির সময়: ${_esc(o.slot)}</p>`:''}</div>`;
}
