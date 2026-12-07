/* ══ ফ্রন্টএন্ড প্লাস (v87): ঠিকানা, কুপন/পয়েন্ট, স্টক নোটিফাই, তুলনা, রিভিউ ছবি ও ভোট ══ */
const _spLS=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const _spSv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
/* ── F1. সেভ করা ঠিকানা ── */
(function(){const o=window.fillCheckout;if(!o)return;window.fillCheckout=function(){const r=o.apply(this,arguments);try{spAddrChips();}catch(e){console.error(e);}return r;};})();
function spAddrChips(){
  const a=$('chkAddr');if(!a)return;let box=$('spAddrs');const A=(currentCust&&currentCust.addrs)||[];
  if(!A.length){if(box)box.remove();return;}
  if(!box){box=document.createElement('div');box.id='spAddrs';box.className='sp-addrs';a.parentNode.insertBefore(box,a);}
  const key=A.map(x=>x.label+'|'+x.text).join('¦');if(box.dataset.k===key)return;box.dataset.k=key;
  box.innerHTML='<span>📍 সেভ করা ঠিকানা</span>'+A.map((x,i)=>`<button type="button" onclick="spAddrUse(${i})">${_esc(x.label)}</button>`).join('');
}
function spAddrUse(i){const x=((currentCust||{}).addrs||[])[i],a=$('chkAddr');if(!x||!a)return;a.value=x.text;a.dataset.touched='1';a.classList.remove('chk-bad');toast('ঠিকানা বসেছে','success');}
/* ── F2. কার্টে কুপন ও পয়েন্ট ── */
let _spD={code:'',pts:false};
function _spCoupon(code){code=(code||'').trim().toUpperCase();if(!code)return null;const c=(DB.settings.coupons||[]).find(x=>x.code===code);if(!c)return{err:'কুপন পাওয়া যায়নি'};if(c.expiry&&new Date(c.expiry+'T23:59:59')<new Date())return{err:'কুপনের মেয়াদ শেষ'};if(c.limit>0&&(c.used||0)>=c.limit)return{err:'কুপনের ব্যবহারসীমা শেষ'};return c;}
function _spCalc(sub){
  let cd=0,cc=null,msg='',bad=false;
  if(_spD.code){const c=_spCoupon(_spD.code);if(c&&c.err){msg='❌ '+c.err;bad=true;}else if(c){cc=c;cd=Math.min(sub,c.type==='pct'?Math.round(sub*c.value/100):+c.value||0);msg='✅ '+(c.type==='pct'?c.value+'% ছাড়':fmt(c.value)+' ছাড়')+' প্রয়োগ হয়েছে';}}
  const L=DB.loyalty||{},val=L.redeemValue||1,min=L.minRedeem||100,have=currentCust&&currentCust.phone?getLoyaltyPoints(currentCust.phone):0;
  let pts=0;if(_spD.pts&&have>=min){pts=Math.min(have,Math.floor((sub-cd)/val));if(pts<min)pts=0;}
  return {cd,cc,msg,bad,pts,pd:pts*val,have,min,val,disc:cd+pts*val};
}
function spBuildDisc(){
  if($('spDisc'))return;const row=$('cartDelRow');if(!row)return;
  row.insertAdjacentHTML('beforebegin',`<div id="spDisc" class="sp-disc"><div class="sp-cp"><input id="spCode" placeholder="🎟️ কুপন কোড আছে?" autocomplete="off" aria-label="কুপন কোড" onkeydown="if(event.key==='Enter'){event.preventDefault();spApply();}"><button type="button" onclick="spApply()">প্রয়োগ</button></div><small id="spCpMsg" aria-live="polite"></small><label id="spPtsL" class="sp-pts" hidden><input type="checkbox" id="spPts" onchange="spPtsTog(this.checked)"><span id="spPtsT"></span></label></div><div class="cart-total-row sp-drow" id="spDiscRow" hidden><span>ছাড়</span><span id="spDiscV"></span></div>`);
}
function spApply(){const v=($('spCode').value||'').trim().toUpperCase();_spD.code=v;updateCartUI();const c=_spCoupon(v);if(v&&c&&c.err)toast(c.err,'warn');else if(v&&c)toast('🎟️ কুপন প্রয়োগ হয়েছে','success');}
function spPtsTog(on){_spD.pts=!!on;updateCartUI();}
function spRefresh(){
  spBuildDisc();const box=$('spDisc');if(!box)return;
  const sub=cart.reduce((s,i)=>s+i.price*i.qty,0);box.hidden=!sub;if($('spDiscRow'))$('spDiscRow').hidden=!sub;
  if(!sub){$('spDiscRow').hidden=true;return;}
  const c=_spCalc(sub),tax=sub*taxRate()/100,del=deliveryFor(sub,_chkAreaIdx());
  $('spCpMsg').textContent=c.msg;$('spCpMsg').className=c.bad?'bad':'';
  const pl=$('spPtsL');pl.hidden=!(currentCust&&c.have>=c.min);
  if(!pl.hidden){$('spPts').checked=!!_spD.pts;$('spPtsT').textContent=`💎 ${c.have} পয়েন্ট আছে — ভাঙিয়ে ${fmt(Math.min(c.have,Math.floor((sub-c.cd)/c.val))*c.val)} ছাড় নিন`;}
  const dr=$('spDiscRow');dr.hidden=!c.disc;$('spDiscV').textContent='−'+fmt(c.disc);
  if(c.disc){const t=Math.max(0,sub+tax+del-c.disc);$('cartTotal').textContent=fmt(t);try{renderFloatCart(cart.reduce((s,i)=>s+i.qty,0),t);}catch(e){}}
}
(function(){
  const u=window.updateCartUI;if(u)window.updateCartUI=function(){const r=u.apply(this,arguments);try{spRefresh();}catch(e){console.error(e);}return r;};
  const c=window._createOnlineOrder;if(c)window._createOnlineOrder=function(items,name,phone,extra){
    const sub=items.reduce((s,i)=>s+i.price*i.qty,0);let d=null;try{if(window._spOn)d=_spCalc(sub);}catch(e){}
    const r=c.apply(this,arguments);
    if(window._spOn&&r&&d){try{if(d.disc>0){
      const t=Math.max(0,r.total-d.disc);[r,DB.orders.find(x=>x.id===r.id)].forEach(o=>{if(o)Object.assign(o,{onlineDisc:d.disc,couponCode:d.cc?d.cc.code:'',couponDiscount:d.cd,pointsUsed:d.pts,pointsDiscount:d.pd,total:t});});save(KEYS.orders,DB.orders);
      if(d.cc){d.cc.used=(d.cc.used||0)+1;save(KEYS.settings,DB.settings);}
      if(d.pts&&currentCust)redeemLoyaltyPoints(currentCust.phone,d.pts);
      try{addNotif('🎟️ ছাড়সহ অর্ডার',r.id+' — ছাড় '+fmt(d.disc)+(r.couponCode?' (কুপন '+r.couponCode+')':'')+(d.pts?' + '+d.pts+' পয়েন্ট':''),'order');}catch(e){}
    }}catch(e){console.error(e);}}
    return r;};
  const p=window.placeOrder;if(p)window.placeOrder=function(){window._spOn=true;try{return p.apply(this,arguments);}finally{window._spOn=false;if(!cart.length&&(_spD.code||_spD.pts)){_spD={code:'',pts:false};const i=$('spCode');if(i)i.value='';updateCartUI();}}};
})();
/* ── F3. স্টকে এলে জানান ── */
const _spNF=()=>_spLS('ss_notify',[]);
const _spPhone=()=>(currentCust&&currentCust.phone)||localStorage.getItem('ss_notify_phone')||'';
function spNfBtn(pid){const ph=_spPhone(),on=ph&&_spNF().some(x=>x.pid===pid&&x.phone===ph);return `<button type="button" class="sp-nf${on?' on':''}" data-id="${_esc(pid)}" onclick="spNotify(this.dataset.id)" aria-pressed="${on}">${on?'✅ স্টকে এলে জানানো হবে':'🔔 স্টকে এলে জানান'}</button>`;}
(function(){const o=window._cardActions;if(!o)return;window._cardActions=function(p){const h=o.apply(this,arguments);return p&&p.stock<1?h+spNfBtn(p.id):h;};})();
function spNotify(pid){
  const ph=_spPhone(),L=_spNF(),i=L.findIndex(x=>x.pid===pid&&x.phone===ph);
  if(ph&&i>=0){L.splice(i,1);_spSv('ss_notify',L);toast('নোটিফিকেশন বন্ধ করা হয়েছে');syncCardActions();return;}
  if(ph){spNfAdd(pid,ph);return;}
  openModal('🔔 স্টকে এলে জানান',`<p style="margin:0 0 10px;color:var(--text2)">পণ্যটি স্টকে এলে আমরা আপনাকে জানাব। আপনার মোবাইল নম্বর দিন।</p><input id="spNfPh" type="tel" inputmode="numeric" placeholder="01XXXXXXXXX" style="width:100%" autofocus>`,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button><button class="btn btn-primary" onclick="spNfSave('${_esc(pid)}')">নিশ্চিত করুন</button>`);
}
function spNfSave(pid){const v=($('spNfPh').value||'').replace(/\D/g,'').replace(/^88/,'');if(!/^01\d{9}$/.test(v)){toast('সঠিক মোবাইল নম্বর দিন','warn');return;}try{localStorage.setItem('ss_notify_phone',v);}catch(e){}closeModal();spNfAdd(pid,v);}
function spNfAdd(pid,ph){const L=_spNF();L.push({id:'nf'+Date.now().toString(36),pid,phone:ph,name:(currentCust&&currentCust.name)||'',time:new Date().toISOString(),cus:false,adm:false});_spSv('ss_notify',L);toast('🔔 স্টকে এলে জানানো হবে','success');syncCardActions();}
setInterval(()=>{try{
  const L=_spNF();let ch=false;
  L.forEach(x=>{const p=DB.products.find(q=>q.id===x.pid);if(!p||p.stock<1)return;
    if(!x.cus&&x.phone===_spPhone()){x.cus=true;ch=true;toast('🔔 "'+p.name+'" এখন স্টকে আছে!','success');}});
  if(typeof isAdmin!=='undefined'&&isAdmin){const seen={};L.forEach(x=>{const p=DB.products.find(q=>q.id===x.pid);if(!p||p.stock<1||x.adm||seen[x.pid])return;seen[x.pid]=1;const n=L.filter(y=>y.pid===x.pid&&!y.adm).length;L.forEach(y=>{if(y.pid===x.pid)y.adm=true;});ch=true;addNotif('🔔 স্টকে ফিরেছে',p.name+' — '+n+' জন জানতে চেয়েছিলেন','info');});}
  if(ch)_spSv('ss_notify',L);}catch(e){}},30000);
function spNfDone(id){_spSv('ss_notify',_spNF().filter(x=>x.id!==id));asRender('notifyme');}
function _nmRender(box){
  const L=_spNF(),by={};L.forEach(x=>(by[x.pid]=by[x.pid]||[]).push(x));
  const rows=Object.entries(by).map(([pid,a])=>({p:DB.products.find(q=>q.id===pid),a})).filter(r=>r.p).sort((x,y)=>(y.p.stock>0)-(x.p.stock>0)||y.a.length-x.a.length);
  box.innerHTML=`${asCards([['অপেক্ষারত ক্রেতা',_asBn(L.length)+' জন'],['পণ্য',_asBn(rows.length)+'টি'],['এখন স্টকে আছে',_asBn(rows.filter(r=>r.p.stock>0).length)+'টি',rows.some(r=>r.p.stock>0)?'bad':'']])}
  ${rows.length?rows.map(({p,a})=>`<div class="po-card"><div class="po-h"><b>${_asE(p.icon||'📦')} ${_asE(p.name)}</b><span class="ro-b ${p.stock>0?'ok':'bad'}">${p.stock>0?'স্টকে আছে ('+_asBn(p.stock)+')':'স্টক শেষ'}</span></div>
  ${a.map(x=>`<div class="po-f" style="justify-content:space-between"><span>${_asE(x.name||'ক্রেতা')} — ${_asE(x.phone)}</span><span class="as-act">${p.stock>0?`<a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="https://wa.me/${waNumber(x.phone)}?text=${encodeURIComponent('আসসালামু আলাইকুম, '+p.name+' এখন স্টকে এসেছে। অর্ডার করতে পারেন।')}">💬 জানান</a>`:''}<button class="btn btn-ghost btn-sm" onclick="spNfDone('${x.id}')">✓ সম্পন্ন</button></span></div>`).join('')}</div>`).join(''):'<div class="sr-empty">কেউ এখনো স্টকে এলে জানতে চায়নি</div>'}`;
}
asReg({id:'notifyme',icon:'🔔',label:'স্টক নোটিফাই',title:'স্টকে এলে জানান',sub:'যেসব ক্রেতা স্টক শেষ পণ্য ফিরলে জানতে চেয়েছেন',after:'costfix',render:_nmRender});
setTimeout(()=>{try{asInit();}catch(e){}},2800);
/* ── F4. পণ্য তুলনা ── */
let _spCmp=_spLS('ss_cmp',[]);
function spCmpInject(){document.querySelectorAll('#shopPanel .product-card:not([data-cmp])').forEach(c=>{c.dataset.cmp='1';const w=c.querySelector('.pc-wish');if(!w)return;const id=c.dataset.pid,b=document.createElement('button');b.type='button';b.className='pc-cmp';b.dataset.id=id;b.title='তুলনায় যোগ করুন';b.setAttribute('aria-label','তুলনায় যোগ বা বাদ দিন');b.setAttribute('aria-pressed',_spCmp.includes(id));b.textContent='⚖️';b.onclick=()=>spCmpTog(id);w.after(b);});}
function spCmpTog(id){const i=_spCmp.indexOf(id);if(i>=0)_spCmp.splice(i,1);else{if(_spCmp.length>=3){toast('সর্বোচ্চ ৩টি পণ্য তুলনা করা যায়','warn');return;}_spCmp.push(id);}_spSv('ss_cmp',_spCmp);document.querySelectorAll('.pc-cmp').forEach(b=>b.setAttribute('aria-pressed',_spCmp.includes(b.dataset.id)));spCmpTray();}
function spCmpTray(){
  let t=$('spCmpTray');_spCmp=_spCmp.filter(id=>DB.products.some(p=>p.id===id));
  if(!_spCmp.length){if(t)t.remove();return;}
  if(!t){t=document.createElement('div');t.id='spCmpTray';t.className='sp-tray';document.body.appendChild(t);}
  t.innerHTML=_spCmp.map(id=>{const p=DB.products.find(x=>x.id===id);return `<span class="sp-tc">${_esc(p.icon||'📦')} ${_esc(p.name)}<button type="button" onclick="spCmpTog('${_esc(id)}')" aria-label="বাদ দিন">✕</button></span>`;}).join('')+`<button type="button" class="sp-go" ${_spCmp.length<2?'disabled':''} onclick="spCmpOpen()">⚖️ তুলনা করুন</button>`;
}
function spCmpOpen(){
  const P=_spCmp.map(id=>DB.products.find(p=>p.id===id)).filter(Boolean);if(P.length<2){toast('কমপক্ষে ২টি পণ্য বাছুন','warn');return;}
  const min=Math.min(...P.map(p=>p.price)),row=(l,f)=>`<tr><th scope="row">${l}</th>${P.map(p=>`<td>${f(p)}</td>`).join('')}</tr>`;
  openModal('⚖️ পণ্য তুলনা',`<div class="sp-cmpw"><table class="sp-cmpt"><thead><tr><th></th>${P.map(p=>`<th><span class="sp-ci">${p.img?`<img src="${_esc(p.img)}" alt="">`:_esc(p.icon||'📦')}</span>${_esc(p.name)}</th>`).join('')}</tr></thead><tbody>
  ${row('দাম',p=>`<b class="${p.price===min?'best':''}">${_money(p.price)}</b>${p.price===min?' <em>সবচেয়ে কম</em>':''}`)}
  ${row('ছাড়',p=>{const o=_off(p);return o?_money(o)+' ('+Math.round(o/p.mrp*100)+'%)':'—';})}
  ${row('একক',p=>_esc(p.unit||'পিস'))}${row('ক্যাটাগরি',p=>_esc(p.cat||'—'))}
  ${row('স্টক',p=>p.stock<1?'<span class="bad">শেষ</span>':p.stock<=(p.minStock||5)?'<span class="warn">কম ('+p.stock+')</span>':'আছে')}
  ${row('রেটিং',p=>{const r=_getProductRating(p.id);return r.count?r.avg.toFixed(1)+' ★ ('+r.count+')':'—';})}
  ${row('বিবরণ',p=>_esc(p.desc||'—'))}
  ${row('',p=>p.stock<1?'':`<button class="btn btn-primary btn-sm" onclick="addToCart('${_esc(p.id)}');closeModal()">🛒 কার্টে নিন</button>`)}
  </tbody></table></div>`,`<button class="btn btn-ghost" onclick="_spCmp=[];_spSv('ss_cmp',[]);document.querySelectorAll('.pc-cmp').forEach(b=>b.setAttribute('aria-pressed','false'));spCmpTray();closeModal()">তুলনা মুছুন</button><button class="btn btn-primary" onclick="closeModal()">বন্ধ করুন</button>`);
}
(function(){let t;new MutationObserver(()=>{clearTimeout(t);t=setTimeout(spCmpInject,150);}).observe(document.body,{childList:true,subtree:true});setTimeout(()=>{spCmpInject();spCmpTray();},1200);})();
/* ── F5. রিভিউতে ছবি ও "সহায়ক" ভোট ── */
let _spPh='';
const _spVoter=()=>{if(currentCust)return 'c'+currentCust.id;let d=localStorage.getItem('ss_dev');if(!d){d='d'+Math.random().toString(36).slice(2,10);try{localStorage.setItem('ss_dev',d);}catch(e){}}return d;};
function spPhotoShow(){const e=$('spPhPrev');if(e)e.innerHTML=_spPh?`<img src="${_spPh}" alt="নির্বাচিত ছবি"><button type="button" onclick="_spPh='';spPhotoShow()" aria-label="ছবি বাদ দিন">✕</button>`:'';}
function spPhotoPick(inp){const f=inp.files&&inp.files[0];inp.value='';if(!f)return;if(!/^image\//.test(f.type)){toast('শুধু ছবি দিন','warn');return;}const rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,640/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);_spPh=c.toDataURL('image/jpeg',.72);spPhotoShow();};im.onerror=()=>toast('ছবিটি পড়া যায়নি','warn');im.src=rd.result;};rd.readAsDataURL(f);}
(function(){
  const op=window.openProductReviews;if(op)window.openProductReviews=function(pid){
    const r=op.apply(this,arguments);try{const m=currentCust&&_rvAll().find(x=>x.productId===pid&&x.custId===currentCust.id);_spPh=(m&&m.photo)||'';
      const t=$('reviewComment');if(t&&!$('spPhPrev')){t.insertAdjacentHTML('afterend','<div class="sp-ph"><label class="sp-phb">📷 ছবি যোগ করুন<input type="file" accept="image/*" hidden onchange="spPhotoPick(this)"></label><span id="spPhPrev"></span></div>');spPhotoShow();}}catch(e){console.error(e);}return r;};
  const sr=window.submitReview;if(sr)window.submitReview=function(pid){
    const ph=_spPh,n0=_rvAll().length,r=sr.apply(this,arguments);
    try{if(currentCust){const L=_rvFresh(),m=L.find(x=>x.productId===pid&&x.custId===currentCust.id);if(m&&((m.photo||'')!==ph)){if(ph)m.photo=ph;else delete m.photo;_rvSaved();if(typeof _rvRenderPop==='function')_rvRenderPop();}}}catch(e){console.error(e);}
    return r;};
  const rc=window._rvCard;if(rc)window._rvCard=function(r){
    let h=rc.apply(this,arguments);
    try{const v=r.helpful||[],me=v.includes(_spVoter());
      const ph=r.photo?`<button type="button" class="sp-rvph" data-id="${_esc(r.id)}" onclick="spZoom(this.dataset.id)" aria-label="ছবি বড় করে দেখুন"><img src="${r.photo}" alt="ক্রেতার তোলা ছবি" loading="lazy"></button>`:'';
      const hb=`<button type="button" class="sp-help" data-id="${_esc(r.id)}" aria-pressed="${me}" onclick="spHelp(this)">👍 সহায়ক${v.length?' ('+v.length+')':''}</button>`;
      const i=h.lastIndexOf('</article>');if(i>0)h=h.slice(0,i)+ph+hb+h.slice(i);}catch(e){}
    return h;};
})();
function spHelp(b){const L=_rvFresh(),r=L.find(x=>x.id===b.dataset.id);if(!r)return;const me=_spVoter(),a=r.helpful=r.helpful||[],i=a.indexOf(me);if(i>=0)a.splice(i,1);else a.push(me);_rvSaved();b.setAttribute('aria-pressed',i<0);b.textContent='👍 সহায়ক'+(a.length?' ('+a.length+')':'');}
function spZoom(id){const r=_rvAll().find(x=>x.id===id);if(!r||!r.photo)return;const d=document.createElement('div');d.className='sp-lb';d.innerHTML=`<img src="${r.photo}" alt="ক্রেতার তোলা ছবি"><button type="button" aria-label="বন্ধ করুন">✕</button>`;const x=()=>{d.remove();document.removeEventListener('keydown',k);};const k=e=>{if(e.key==='Escape')x();};d.onclick=x;document.addEventListener('keydown',k);document.body.appendChild(d);}
