/* ══ POS বিলের বিবরণ প্লাস (v71) ══ */
function _blMeta(){
  const h=document.querySelector('.pos-bill-header');if(!h)return;
  let m=$('blMeta');
  if(!m){h.insertAdjacentHTML('afterend','<div id="blMeta" class="bl-meta" aria-live="off"></div>');m=$('blMeta');
    const cb=document.querySelector('#posRight div[style*="text-transform:uppercase"]');if(cb)cb.textContent='👤 গ্রাহক ও নোট';}
  const n=String((window.DB&&DB.invSeq)||1).padStart(5,'0'),d=new Date(),who=(typeof currentStaff!=='undefined'&&currentStaff&&currentStaff.name)||(typeof isAdmin!=='undefined'&&isAdmin?'admin':'');
  m.innerHTML=`<span class="bl-no">#${n}</span><span>${d.toLocaleDateString('bn-BD',{day:'numeric',month:'short'})}, ${d.toLocaleTimeString('bn-BD',{hour:'numeric',minute:'2-digit'})}</span>${who?`<span class="bl-who">👤 ${_blE(who)}</span>`:''}`;
}
const _blE=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function _blItems(){
  const rows=document.querySelectorAll('#posBillItems .pos-bill-item');
  rows.forEach((el,i)=>{
    const it=posBill[i];if(!it)return;
    el.querySelectorAll('.bl-idx,.bl-save').forEach(e=>e.remove());
    el.insertAdjacentHTML('afterbegin',`<span class="bl-idx">${i+1}</span>`);
    const u=el.querySelector('.pi-unit');
    if(u&&it.originalPrice&&it.originalPrice>it.price){const s=(it.originalPrice-it.price)*it.qty;u.insertAdjacentHTML('beforeend',`<span class="bl-save">−${fmt(s)}</span>`);}
    if(u&&it.qty>1)u.insertAdjacentHTML('beforeend',`<span class="bl-eq">${it.qty}×${fmt(it.price)}</span>`);
  });
  const bi=$('posBillItems');if(bi)bi.classList.toggle('bl-scroll',rows.length>3);
}
function _blTotals(){
  const g=document.querySelector('.pos-row.grand');if(g)g.classList.add('bl-grand');
  const t=document.querySelector('.pos-totals');if(t&&!$('blTax')){}
}
(function(){
  const ub=window.updatePosBill;window.updatePosBill=function(){const r=ub.apply(this,arguments);try{_blMeta();_blItems();}catch(e){console.error(e)}return r;};
  const ut=window.updatePosTotals;window.updatePosTotals=function(){const r=ut.apply(this,arguments);try{_blTotals()}catch(e){console.error(e)}return r;};
  window.addEventListener('load',()=>setTimeout(()=>{try{_blMeta();_blTotals();}catch(e){}},400));
  setInterval(()=>{try{if(document.getElementById('page-pos')&&document.getElementById('page-pos').classList.contains('active'))_blMeta()}catch(e){}},30000);
})();
