// ══════════════════════════════════════
//  🖥️ POS / বিলিং আপডেট: দ্রুত নগদ বাটন, ফেরতের বড় দেখানো, বিলের সারাংশ,
//  স্টকের শেষ সীমার সতর্কতা, বিল বাটনে মোট, F8 = ঠিক টাকা
// ══════════════════════════════════════
function _posTotalNum(){return parseFloat(($('posTotal')||{textContent:'0'}).textContent.replace(/[^\d.]/g,''))||0;}
function _posEn(){return window.LANG==='en';}

// পরের গোল টাকার অঙ্ক (মোটের উপরে)
function _cashSuggest(total){
  if(total<=0) return [];
  const set=new Set([Math.ceil(total)]);
  [10,50,100,500,1000].forEach(s=>{const v=Math.ceil(total/s)*s;if(v>=total) set.add(v);});
  return [...set].sort((a,b)=>a-b).slice(0,5);
}
function posQuickCash(v){
  const ct=$('cashTender');if(!ct) return;
  ct.value=Number(v).toFixed(2);calcChange();
}
function renderPosQuickCash(){
  const row=$('cashTenderRow');if(!row) return;
  let q=$('posQuick');
  if(!q){
    q=document.createElement('div');q.id='posQuick';q.setAttribute('aria-label','দ্রুত নগদ');
    row.insertAdjacentElement('afterend',q);
    const big=document.createElement('div');big.id='posChangeBig';big.setAttribute('aria-live','polite');
    q.insertAdjacentElement('afterend',big);
  }
  const total=_posTotalNum(),list=_cashSuggest(total);
  q.hidden=!list.length||($('posPayment')||{}).value!=='Cash';
  q.innerHTML=list.map((v,i)=>`<button type="button" class="${i===0&&v===Math.ceil(total)&&v===total?'exact':''}" onclick="posQuickCash(${v})">${v===total?(_posEn()?'Exact':'ঠিক টাকা'):_money(v)}</button>`).join('');
}
function renderPosChangeBig(){
  const big=$('posChangeBig');if(!big) return;
  const total=_posTotalNum(),paid=parseFloat(($('cashTender')||{value:0}).value)||0;
  const isCash=($('posPayment')||{}).value==='Cash';
  if(!isCash||!total||!paid){big.hidden=true;big.innerHTML='';return;}
  big.hidden=false;
  const d=paid-total;
  big.className=d>=0?'ok':'short';
  big.innerHTML=d>=0
    ?`<span>${_posEn()?'Give change':'ফেরত দিন'}</span><b>${_money(d)}</b>`
    :`<span>${_posEn()?'Still needed':'আরও লাগবে'}</span><b>${_money(-d)}</b>`;
}
function renderPosSummary(){
  const wrap=document.querySelector('.pos-totals');if(!wrap) return;
  let s=$('posSummary');
  if(!s){s=document.createElement('div');s.id='posSummary';wrap.insertAdjacentElement('afterbegin',s);}
  if(!posBill.length){s.hidden=true;return;}
  s.hidden=false;
  const pcs=posBill.reduce((a,i)=>a+i.qty,0);
  const save=posBill.reduce((a,i)=>a+((i.originalPrice&&i.originalPrice>i.price)?(i.originalPrice-i.price)*i.qty:0),0);
  const disc=parseFloat(($('posDisc')||{textContent:'0'}).textContent.replace(/[^\d.]/g,''))||0;
  const sv=save+disc;
  s.innerHTML=`<span>${_posEn()?`${posBill.length} items · ${+pcs.toFixed(2)} pcs`:`${posBill.length}টি আইটেম · ${+pcs.toFixed(2)} পিস`}</span>${sv>0?`<span class="sv">💚 ${_posEn()?'Saved':'সাশ্রয়'} ${_money(sv)}</span>`:''}`;
}
function renderPosPayBtn(){
  const b=document.querySelector('.btn-generate');if(!b) return;
  const t=_posTotalNum();
  b.innerHTML=t>0?`✅ ${_posEn()?'Bill & Print':'বিল ও প্রিন্ট'} <span class="bg-amt">${_money(t)}</span>`:`✅ ${_posEn()?'Bill & Print':'বিল ও প্রিন্ট'}`;
}
function markPosMaxItems(){
  const rows=document.querySelectorAll('#posBillItems .pos-bill-item');
  rows.forEach((el,i)=>{
    const it=posBill[i];if(!it) return;
    const p=!it.isCustom&&DB.products.find(x=>x.id===it.productId);
    el.classList.remove('is-max');el.querySelectorAll('.pi-max').forEach(e=>e.remove());
    if(p&&it.qty>=p.stock&&p.stock>0){
      el.classList.add('is-max');
      const n=el.querySelector('.pi-unit');
      if(n) n.insertAdjacentHTML('beforeend',`<span class="pi-max">${_posEn()?'Max stock':'সর্বোচ্চ স্টক'}</span>`);
    }
  });
}
(function(){
  const ut=window.updatePosTotals;
  window.updatePosTotals=function(){
    const r=ut.apply(this,arguments);
    try{renderPosQuickCash();renderPosChangeBig();renderPosSummary();renderPosPayBtn();}catch(e){console.error(e);}
    return r;
  };
  const ub=window.updatePosBill;
  window.updatePosBill=function(){
    const r=ub.apply(this,arguments);
    try{markPosMaxItems();}catch(e){console.error(e);}
    return r;
  };
  const cc=window.calcChange;
  window.calcChange=function(){const r=cc.apply(this,arguments);try{renderPosChangeBig();}catch(e){}return r;};
  const sp=window.selectPayment;
  window.selectPayment=function(){const r=sp.apply(this,arguments);try{renderPosQuickCash();renderPosChangeBig();}catch(e){}return r;};
  // F8 = ঠিক টাকা
  document.addEventListener('keydown',e=>{
    if(e.key==='F8'&&isAdmin&&$('page-pos')&&$('page-pos').classList.contains('active')){
      e.preventDefault();
      if(($('posPayment')||{}).value!=='Cash') selectPayment('Cash',document.querySelector('.pay-method-btn'));
      setExactCash();
    }
  });
  document.addEventListener('DOMContentLoaded',()=>{
    // নামপ্যাডের বাটন (আগে কোড-লেখাই দেখাত)
    const np=document.querySelector('#numpadWrap>div');
    if(np) np.innerHTML=[500,200,100,50,20,10,5,2,1,'00','.','⌫'].map(n=>`<button type="button" class="np-key" onclick="numpadPress('${n}')">${n}</button>`).join('');
    const h=$('posKbdHints');
    if(h&&!h.querySelector('.k-f8')) h.insertAdjacentHTML('afterbegin','<kbd class="k-f8" style="background:var(--card2);border:1px solid var(--border);padding:1px 5px;border-radius:4px;font-size:10px" title="ঠিক টাকা বসান">F8</kbd>');
  });
})();
