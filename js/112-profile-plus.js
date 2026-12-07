/* ══ ক্রেতার প্রোফাইল প্লাস (v85) ══ */
const _pxE=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const _pxBn=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
const _pxMoney=n=>'৳'+_pxBn(Math.round(n).toLocaleString('en-IN'));
function _pxHue(s){let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))%360;return h;}
function _pxOrders(){return currentCust?[...DB.orders,...DB.sales].filter(o=>o.status!=='Cancelled'&&(o.custPhone===currentCust.phone||(!o.custPhone&&o.custName===currentCust.name))):[];}
function _pxNext(spent){const T=DB.loyalty.tiers||{silver:5000,gold:15000,platinum:40000},L=[['সিলভার',T.silver,'🥈'],['গোল্ড',T.gold,'🥇'],['প্লাটিনাম',T.platinum,'💎']];return L.find(x=>spent<x[1])||null;}
function _pxScore(u){
  const bd=(typeof getCustBirthday==='function'?getCustBirthday(u.phone,u.name):u.birthday)||'';
  const f=[['নাম',!!u.name],['ফোন',!!u.phone],['ইমেইল',!!u.email],['ঠিকানা',!!(u.addr||(u.addrs||[]).length)],['জন্মদিন',!!bd]];
  return {pct:Math.round(f.filter(x=>x[1]).length/f.length*100),miss:f.filter(x=>!x[1]).map(x=>x[0])};
}
function _pxHead(){
  const u=currentCust,O=_pxOrders().sort((a,b)=>new Date(b.time)-new Date(a.time)),spent=O.reduce((s,o)=>s+(+o.total||0),0),pts=typeof getLoyaltyPoints==='function'?getLoyaltyPoints(u.phone):0;
  const tier=getCustomerTier(spent),nx=_pxNext(spent),due=(typeof getDueSales==='function'?getDueSales():[]).filter(s=>s.custPhone===u.phone).reduce((a,s)=>a+s.dueAmount,0);
  const sc=_pxScore(u),h=_pxHue(u.name),pr=nx?Math.min(100,(spent-tier.min)/(nx[1]-tier.min)*100):100,last=O[0];
  return `<div class="pfx"><div class="pfx-hero" style="--h:${h}"><span class="pfx-av" aria-hidden="true" data-no-i18n>${_pxE([...String(u.name||'?').trim()][0]||'?')}</span><div class="pfx-id"><b data-no-i18n>${_pxE(u.name)}</b><span data-no-i18n>${_pxE(u.phone)}${u.email?' · '+_pxE(u.email):''}</span><em class="pfx-tier" style="--tc:${tier.color}">${tier.icon} ${tier.name} সদস্য</em></div></div>
  <div class="pfx-prog"><div class="pfx-bar"><i style="width:${pr}%"></i></div><small>${nx?`${nx[2]} ${nx[0]} হতে আর ${_pxMoney(nx[1]-spent)} কেনাকাটা বাকি`:'🎉 আপনি সর্বোচ্চ স্তরে আছেন'}</small></div>
  <div class="pfx-stats"><div><b>${_pxBn(O.length)}</b><span>অর্ডার</span></div><div><b>${_pxMoney(spent)}</b><span>মোট কেনা</span></div><div><b>${_pxBn(pts)}</b><span>পয়েন্ট</span></div>${due>0?`<div class="due"><b>${_pxMoney(due)}</b><span>বাকি</span></div>`:`<div><b>${_pxBn((typeof wishlist!=='undefined'?wishlist.length:0))}</b><span>উইশলিস্ট</span></div>`}</div>
  <div class="pfx-links"><button type="button" onclick="closeModal();showMyOrders()">📋 অর্ডার</button><button type="button" onclick="closeModal();openWishlist()">❤️ উইশলিস্ট</button>${last&&typeof reorderOne==='function'&&last.type!=='offline'?`<button type="button" onclick="closeModal();reorderOne('${_pxE(last.id)}')">🔁 আবার অর্ডার</button>`:''}</div>
  ${sc.pct<100?`<div class="pfx-comp"><div><b>প্রোফাইল ${_pxBn(sc.pct)}% সম্পূর্ণ</b><div class="pfx-bar sm"><i style="width:${sc.pct}%"></i></div></div><small>যোগ করুন: ${sc.miss.join(', ')}</small></div>`:'<div class="pfx-comp ok">✅ প্রোফাইল সম্পূর্ণ</div>'}
  ${O.length?`<div class="pfx-sec">সাম্প্রতিক অর্ডার</div>${O.slice(0,3).map(o=>`<div class="pfx-ord"><span><b data-no-i18n>${_pxE(o.id)}</b><small>${new Date(o.time).toLocaleDateString('bn-BD',{day:'numeric',month:'short'})} · ${_pxBn((o.items||[]).length)}টি পণ্য</small></span><b>${_pxMoney(o.total)}</b></div>`).join('')}`:''}</div>`;
}
function _pxAddrs(){
  const u=currentCust,A=u.addrs||[];
  return `<div class="pfx-sec">📍 ঠিকানার বই <small>(সর্বোচ্চ ৩টি)</small></div><div id="pxAddr">${A.length?A.map((a,i)=>`<div class="pfx-ad"><div><b data-no-i18n>${_pxE(a.label)}</b><small data-no-i18n>${_pxE(a.text)}</small></div><button type="button" title="ডিফল্ট করুন" onclick="pxAddrUse(${i})">⭐</button><button type="button" title="মুছুন" onclick="pxAddrDel(${i})">🗑️</button></div>`).join(''):'<p class="pfx-n">বাসা, অফিস — যেকোনো ঠিকানা সেভ করে রাখুন।</p>'}</div>
  ${A.length<3?`<div class="pfx-add"><input id="pxAL" placeholder="নাম (বাসা/অফিস)" maxlength="14"><input id="pxAT" placeholder="পুরো ঠিকানা" maxlength="120"><button type="button" class="btn btn-ghost btn-sm" onclick="pxAddrAdd()">＋</button></div>`:''}`;
}
function _pxSaveU(){const i=DB.custUsers.findIndex(x=>x.id===currentCust.id);if(i>=0)DB.custUsers[i]=currentCust;save(KEYS.custUsers,DB.custUsers);}
function _pxRedrawAddr(){const b=$('pxAddrBox');if(b)b.innerHTML=_pxAddrs();}
function pxAddrAdd(){const l=($('pxAL').value||'').trim(),t=($('pxAT').value||'').trim();if(!l||!t){toast('নাম ও ঠিকানা দুটোই লিখুন','warn');return;}(currentCust.addrs=currentCust.addrs||[]).push({label:l,text:t});_pxSaveU();_pxRedrawAddr();toast('ঠিকানা সেভ হয়েছে ✅');}
function pxAddrDel(i){currentCust.addrs.splice(i,1);_pxSaveU();_pxRedrawAddr();}
function pxAddrUse(i){const a=currentCust.addrs[i];if($('pp_addr'))$('pp_addr').value=a.text;toast('ডিফল্ট ঠিকানা বসেছে — "আপডেট করুন" চাপুন');}
(function(){
  const sp=window.showMyProfile;if(!sp)return;
  window.showMyProfile=function(){
    const r=sp.apply(this,arguments);
    try{
      if(!currentCust)return r;const b=$('modalBody');
      b.querySelectorAll('.pf-head,.pf-stats,.pf-links').forEach(e=>e.remove());
      b.insertAdjacentHTML('afterbegin',_pxHead());
      const addr=$('pp_addr');if(addr){const g=addr.closest('.form-group');g.querySelector('label').textContent='ডিফল্ট ঠিকানা';
        g.insertAdjacentHTML('afterend',`<div id="pxAddrBox">${_pxAddrs()}</div><div class="form-group"><label>🎂 জন্মদিন <small style="color:var(--text2)">(জন্মদিনে বিশেষ অফার পেতে)</small></label><input id="pp_bd" type="date" max="${localDate()}" value="${_pxE((typeof getCustBirthday==='function'?getCustBirthday(currentCust.phone,currentCust.name):'')||'')}"></div>`);}
      const ph=$('pp_phone');if(ph){ph.setAttribute('inputmode','tel');ph.setAttribute('autocomplete','tel');}
    }catch(e){console.error(e);}
    return r;
  };
  const sv=window.saveProfile;if(sv)window.saveProfile=function(){
    const bd=$('pp_bd')?$('pp_bd').value:null,oldPhone=currentCust?currentCust.phone:'';
    const r=sv.apply(this,arguments);
    try{if(bd!==null&&currentCust&&!$('modalOverlay').classList.contains('show')){if(typeof saveCustBirthday==='function')saveCustBirthday(currentCust.phone,currentCust.name,bd);else{currentCust.birthday=bd;_pxSaveU();}}}catch(e){console.error(e);}
    return r;
  };
})();
