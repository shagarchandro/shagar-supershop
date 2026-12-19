/* v253 — Product edit/add modal polish: live preview, margin calculator, stock/expiry/duplicate hints */
(function(){
'use strict';
const o=window.openProductModal;if(typeof o!=='function')return;
const en=()=>window.LANG==='en';
const T=(b,e)=>en()?e:b;
const num=v=>{const n=parseFloat(v);return isNaN(n)?0:n;};
const money=n=>'৳'+Math.round(n).toLocaleString(en()?'en-US':'bn-BD');
  const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let curId='';
function g(id){return document.getElementById(id);}
function build(id){
  const name=g('mp_name');if(!name||g('peyPv'))return;
  curId=id||'';
  const first=name.closest('.form-group');
  const pv=document.createElement('div');pv.className='pey-top';pv.id='peyPv';
  pv.innerHTML='<div class="pey-card"><div class="pey-th" id="peyTh"></div><div class="pey-inf"><div class="pey-nm" id="peyNm" data-no-i18n></div><div class="pey-cat" id="peyCat" data-no-i18n></div><div class="pey-pr"><b id="peyPr" data-no-i18n></b> <s id="peyMrp" data-no-i18n></s> <span class="pey-off" id="peyOff" data-no-i18n></span></div><div class="pey-chips" id="peyChips"></div></div></div>'+
   '<div class="pey-calc"><div class="pey-ct">'+T('লাভ হিসাব','Profit calculator')+'</div><div class="pey-row"><span>'+T('প্রতি পিসে লাভ','Profit per unit')+'</span><b id="peyPu" data-no-i18n></b></div><div class="pey-bar"><i id="peyBar"></i></div><div class="pey-row"><span>'+T('মার্জিন','Margin')+' / '+T('মার্কআপ','Markup')+'</span><b id="peyMg" data-no-i18n></b></div><div class="pey-row"><span>'+T('স্টকের ক্রয়মূল্য','Stock cost')+'</span><b id="peyScost" data-no-i18n></b></div><div class="pey-row"><span>'+T('স্টকের বিক্রয়মূল্য','Stock sale value')+'</span><b id="peySval" data-no-i18n></b></div><div class="pey-row"><span>'+T('সম্ভাব্য মোট লাভ','Potential profit')+'</span><b id="peyTp" data-no-i18n></b></div>'+
   '<div class="pey-qk"><span>'+T('দ্রুত দাম:','Quick price:')+'</span>'+[10,20,30,40].map(m=>'<button type="button" class="pey-q" data-m="'+m+'">'+m+'%</button>').join('')+'</div></div><div class="pey-warns" id="peyWarn"></div>';
  first.parentNode.insertBefore(pv,first);
  // counters / helpers under fields
  const add=(inputId,html,cls)=>{const el=g(inputId);if(!el)return;const d=document.createElement('div');d.className=cls||'pey-hint';d.innerHTML=html;el.closest('.form-group').appendChild(d);};
  add('mp_name','<span id="peyCn" data-no-i18n>0/80</span>','pey-hint pey-cnt');
  add('mp_expiry','<span id="peyExp" data-no-i18n></span>','pey-hint');
  add('mp_stock','<span id="peySt" data-no-i18n></span>','pey-hint');
  add('mp_barcode','<span id="peyBc" data-no-i18n></span>','pey-hint');
  name.setAttribute('maxlength','80');
  pv.querySelectorAll('.pey-q').forEach(b=>b.onclick=()=>{
    const c=num(g('mp_cost').value);if(!c){window.toast&&toast(T('আগে ক্রয় দাম দিন','Enter cost first'),'warn');return;}
    const m=+b.dataset.m;g('mp_price').value=Math.round(c/(1-m/100));sync();
  });
  ['mp_name','mp_cat','mp_icon','mp_price','mp_cost','mp_mrp','mp_stock','mp_unit','mp_reorder','mp_barcode','mp_expiry','mp_featured','mp_brand'].forEach(k=>{
    const e=g(k);if(e){e.addEventListener('input',sync);e.addEventListener('change',sync);}
  });
  const nm=g('mp_name');nm.addEventListener('keydown',e=>{if(e.key==='Enter'){const b=document.querySelector('.modal .btn-primary');b&&b.click();}});
  sync();
}
function sync(){
  if(!g('peyPv'))return;
  const name=g('mp_name').value.trim(),price=num(g('mp_price').value),cost=num(g('mp_cost').value),mrp=num(g('mp_mrp').value),stock=num(g('mp_stock').value),re=num(g('mp_reorder').value);
  const unit=g('mp_unit').value,icon=g('mp_icon').value||'📦';
  const cs=g('mp_cat'),cat=cs&&cs.value?cs.options[cs.selectedIndex].text:'';
  const img=document.querySelector('#mp_imgBox img');
  g('peyTh').innerHTML=img?'<img src="'+E(img.src)+'" alt="">':E(icon);
  g('peyNm').textContent=name||T('পণ্যের নাম','Product name');
  g('peyCat').textContent=[cat,g('mp_brand')&&g('mp_brand').value.trim()].filter(Boolean).join(' • ')||T('ক্যাটাগরি নেই','No category');
  g('peyPr').textContent=price?money(price)+' / '+unit:'—';
  const hasOff=mrp>price&&price>0;
  g('peyMrp').textContent=hasOff?money(mrp):'';
  g('peyOff').textContent=hasOff?'-'+Math.round((mrp-price)/mrp*100)+'%':'';
  g('peyOff').style.display=hasOff?'':'none';
  const chips=[];
  if(g('mp_featured')&&g('mp_featured').checked)chips.push('<span class="pey-c pey-f">✨ '+T('ফিচার্ড','Featured')+'</span>');
  let st='ok',stt=T('স্টক ঠিক আছে','In stock');
  if(stock<=0){st='bad';stt=T('স্টক নেই','Out of stock');}else if(re&&stock<=re){st='warn';stt=T('স্টক কম','Low stock');}
  chips.push('<span class="pey-c pey-'+st+'">'+stt+'</span>');
  g('peyChips').innerHTML=chips.join('');
  // calc
  const pu=price-cost;g('peyPu').textContent=cost?(pu<0?'-':'')+money(Math.abs(pu)):'—';g('peyPu').className=pu<0?'pey-neg':'pey-pos';
  let mg=price>0?pu/price*100:0;const mk=cost>0?pu/cost*100:0;
  g('peyMg').textContent=(price&&cost)?mg.toFixed(1)+'% / '+(cost?mk.toFixed(1)+'%':'—'):'—';
  const bar=g('peyBar');if(!cost)mg=0;bar.style.width=Math.max(0,Math.min(100,mg*2.5))+'%';bar.className=mg<0?'bad':mg<10?'warn':'ok';
  g('peyScost').textContent=money(cost*stock);g('peySval').textContent=money(price*stock);g('peyTp').textContent=cost?money(pu*stock):'—';
  // hints
  g('peyCn').textContent=name.length+'/80';
  const sh=g('peySt');
  sh.textContent=stock<=0?T('স্টক ০ — শপে "স্টক শেষ" দেখাবে','Stock 0 — shop shows "out of stock"'):re?(stock<=re?T('রিঅর্ডার লেভেলের নিচে — আরও ','Below reorder level — need ')+Math.max(0,re-stock+1)+' '+unit+T(' দরকার',' more'):T('রিঅর্ডার লেভেলের উপরে ✓','Above reorder level ✓')):'';
  const ex=g('mp_expiry').value,eh=g('peyExp');
  if(ex){const d=Math.ceil((new Date(ex+'T00:00:00')-new Date().setHours(0,0,0,0))/864e5);
    eh.textContent=d<0?T('⚠️ মেয়াদ ','⚠️ Expired ')+(-d)+T(' দিন আগে শেষ',' days ago'):d<=30?T('⏳ মেয়াদ শেষ হতে ','⏳ Expires in ')+d+T(' দিন বাকি',' days'):T('✓ মেয়াদ ','✓ ')+d+T(' দিন বাকি',' days left');
    eh.className=d<0?'pey-neg':d<=30?'pey-wn':'pey-pos';}else{eh.textContent='';}
  const bc=g('mp_barcode').value.trim(),bh=g('peyBc');
  const bd=bc&&DB.products.find(x=>x.barcode===bc&&x.id!==curId);
  bh.textContent=bd?T('⚠️ এই বারকোড "','⚠️ Barcode used by "')+bd.name+T('" এ আছে','"'):'';bh.className=bd?'pey-neg':'';
  // warnings
  const w=[];
  if(price>0&&cost>0&&price<cost)w.push(T('বিক্রয় দাম ক্রয় দামের চেয়ে কম — প্রতি '+unit+' এ লোকসান','Selling price is below cost — loss on every '+unit));
  if(mrp>0&&price>0&&mrp<price)w.push(T('MRP বিক্রয় দামের চেয়ে কম — ছাড় দেখাবে না','MRP is below price — no discount will show'));
  const dn=name&&DB.products.find(x=>x.id!==curId&&(x.name||'').trim().toLowerCase()===name.toLowerCase());
  if(dn)w.push(T('এই নামে আগেই একটি পণ্য আছে','A product with this name already exists'));
  if(stock<0)w.push(T('স্টক ঋণাত্মক হতে পারে না','Stock cannot be negative'));
  g('peyWarn').innerHTML=w.map(x=>'<div class="pey-w" data-no-i18n>⚠️ '+E(x)+'</div>').join('');
}
window.openProductModal=function(id){
  const r=o.apply(this,arguments);
  try{build(id||'');}catch(e){console.error(e);}
  return r;
};
})();
