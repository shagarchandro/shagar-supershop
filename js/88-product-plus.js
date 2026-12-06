/* ══ পণ্যের বিস্তারিত প্লাস (v73) ══ */
let _pqId=null;
function _pqList(p){return shopProducts().filter(x=>x.cat===p.cat);}
function _pqNav(d){
  const p=DB.products.find(x=>x.id===_pqId);if(!p)return;
  const l=_pqList(p),i=l.findIndex(x=>x.id===p.id);if(l.length<2)return;
  openProductQuickView(l[(i+d+l.length)%l.length].id);
}
function _pqCart(){
  const box=$('pqCart');if(!box||!_pqId)return;
  const q=_cartQty(_pqId),p=DB.products.find(x=>x.id===_pqId);
  if(!q||!p){box.hidden=true;return;}
  box.hidden=false;box.innerHTML=`<span>🛒 কার্টে আছে <b>${q}টি</b> — ${fmt(p.price*q)}</span><button type="button" onclick="closeModal();toggleCart()">কার্ট দেখুন</button>`;
}
function _pqDecorate(pid){
  const p=DB.products.find(x=>x.id===pid);if(!p)return;_pqId=pid;
  const c=DB.cats.find(x=>x.id===p.cat),body=$('modalBody'),head=document.querySelector('#modalBox .modal-header');
  // ব্রেডক্রাম্ব
  const t=$('modalTitle');
  t.innerHTML=`<nav class="pq-crumb" aria-label="পথ"><a href="#" onclick="closeModal();return false">দোকান</a>${c?`<i>›</i><a href="#" data-cat="${_esc(c.id)}" onclick="closeModal();openHomeCat(this.dataset.cat);return false">${_esc(c.name)}</a>`:''}<i>›</i><span>${_esc(p.name)}</span></nav>`;
  // আগে/পরের পণ্য
  head.querySelectorAll('.pq-nav').forEach(e=>e.remove());
  const l=_pqList(p);
  if(l.length>1){const i=l.findIndex(x=>x.id===p.id);
    const cb=head.querySelector('.close-btn');
    const nav=document.createElement('div');nav.className='pq-nav';nav.innerHTML=`<button type="button" onclick="_pqNav(-1)" aria-label="আগের পণ্য" title="আগের পণ্য (←)">‹</button><span>${i+1}/${l.length}</span><button type="button" onclick="_pqNav(1)" aria-label="পরের পণ্য" title="পরের পণ্য (→)">›</button>`;
    head.insertBefore(nav,cb);}
  // স্টক বার
  const st=body.querySelector('.pv-stock');
  if(st&&p.stock>0){const max=Math.max(p.minStock*4||0,20,p.stock),pc=Math.max(6,Math.min(100,Math.round(p.stock/max*100)));
    st.insertAdjacentHTML('afterend',`<div class="pq-bar ${_scarce(p)?'low':''}" role="img" aria-label="স্টকের পরিমাণ"><i style="width:${pc}%"></i></div>`);}
  // কার্ট স্ট্রিপ
  const pb=body.querySelector('.pv-pricebox');
  if(pb){pb.insertAdjacentHTML('afterend','<div id="pqCart" class="pq-cart" hidden></div>');_pqCart();}
  // ইউনিট ছাড় তথ্য
  const sv=body.querySelector('.pv-save');
  if(sv&&p.mrp>p.price)sv.insertAdjacentHTML('beforeend',` <span class="pq-pct">${Math.round((p.mrp-p.price)/p.mrp*100)}% কম</span>`);
  // কপি বাটন: পণ্য কোড
  body.querySelectorAll('.pv-specs div').forEach(d=>{const k=d.querySelector('dt');if(k&&k.textContent.trim()==='পণ্য কোড'){const dd=d.querySelector('dd');dd.insertAdjacentHTML('beforeend',` <button type="button" class="pq-copy" onclick="navigator.clipboard&&navigator.clipboard.writeText(this.previousSibling.textContent.trim()).then(()=>toast('কোড কপি হয়েছে'))" aria-label="কোড কপি">⧉</button>`);dd.firstChild.textContent=dd.firstChild.textContent.trim();}});
  // ছবির কোণে সংখ্যা
  const rel=body.querySelector('.pv-related');if(rel)rel.classList.add('pq-rail');
}
(function(){
  const o=window.openProductQuickView;
  window.openProductQuickView=function(pid){const r=o.apply(this,arguments);try{if(shopVisible(DB.products.find(x=>x.id===pid)))_pqDecorate(pid);}catch(e){console.error(e)}return r;};
  const u=window.updateCartUI;window.updateCartUI=function(){const r=u.apply(this,arguments);try{if($('modalBox').classList.contains('pv-modal'))_pqCart();}catch(e){}return r;};
  document.addEventListener('keydown',e=>{
    if(!$('modalBox').classList.contains('pv-modal')||!$('modalOverlay').classList.contains('show'))return;
    if(/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName))return;
    if(e.key==='ArrowLeft'){e.preventDefault();_pqNav(-1);}else if(e.key==='ArrowRight'){e.preventDefault();_pqNav(1);}
  });
})();
