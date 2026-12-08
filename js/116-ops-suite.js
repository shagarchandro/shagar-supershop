/* ══ অপারেশন স্যুট (v88): ডেলিভারি বয়, ক্যাশ শিফট, ব্যাচ/মেয়াদ, রিটার্ন বিশ্লেষণ, ডেড স্টক ══ */
const _opWho=()=>(typeof currentStaff!=='undefined'&&currentStaff&&currentStaff.name)||DB.adminUser||'মালিক';
const _opD=d=>{const x=new Date(d);return isNaN(x)?'—':x.toLocaleDateString('bn-BD',{day:'numeric',month:'short'});};
const _opDT=d=>{const x=new Date(d);return isNaN(x)?'—':x.toLocaleString('bn-BD',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});};
const _opDays=d=>Math.round((new Date(d+'T00:00:00')-new Date(today()+'T00:00:00'))/864e5);
const _opBars=(rows,fmtv)=>{const mx=Math.max(1,...rows.map(r=>r[1]));return rows.length?rows.map(([l,v])=>`<div class="op-bar"><span>${_asE(l)}</span><i><u style="width:${Math.round(v/mx*100)}%"></u></i><b>${fmtv?fmtv(v):_asBn(v)}</b></div>`).join(''):'<div class="sr-empty">তথ্য নেই</div>';};
/* ── ১. ডেলিভারি বয় ── */
let _rdr={tab:'assign',m:asMonths(1)[0][0]};
const _rdrList=()=>_asLS('ss_riders',[]);
function rdrTab(k){_rdr.tab=k;asRender('riders');}function rdrM(v){_rdr.m=v;asRender('riders');}
function rdrAdd(){const n=$('rdN').value.trim(),ph=$('rdP').value.trim(),fee=+$('rdF').value||0;if(!n){toast('নাম দিন','warn');return;}const L=_rdrList();L.push({id:'rd'+Date.now().toString(36),name:n,phone:ph,fee});_asSv('ss_riders',L);toast('যোগ হয়েছে ✅','success');asRender('riders');}
function rdrDel(id){confirm2('ডেলিভারি বয় মুছবেন?',()=>{_asSv('ss_riders',_rdrList().filter(r=>r.id!==id));asRender('riders');});}
function rdrAssign(oid,rid){const o=DB.orders.find(x=>x.id===oid);if(!o)return;const r=_rdrList().find(x=>x.id===rid);
  if(r){o.riderId=r.id;o.riderName=r.name;(o.courierHistory=o.courierHistory||[]).push({status:o.courierStatus||'Pending',time:new Date().toISOString(),note:'ডেলিভারি বয়: '+r.name,by:_opWho()});}else{delete o.riderId;delete o.riderName;}
  save(KEYS.orders,DB.orders);toast(r?'🚴 '+r.name+'-কে দেওয়া হয়েছে':'অ্যাসাইন সরানো হয়েছে','success');asRender('riders');}
function rdrWa(oid){const o=DB.orders.find(x=>x.id===oid),r=o&&_rdrList().find(x=>x.id===o.riderId);if(!r||!r.phone){toast('ডেলিভারি বয়ের নম্বর নেই','warn');return;}
  const t=`অর্ডার ${o.id}\nক্রেতা: ${o.custName} (${o.custPhone})\nঠিকানা: ${o.address||o.custAddr||'—'}\nটাকা নিতে হবে: ${o.payMethod==='COD'||!o.payMethod?fmt(o.total):'নেওয়া লাগবে না ('+o.payMethod+')'}`;window.open('https://wa.me/'+waNumber(r.phone)+'?text='+encodeURIComponent(t),'_blank','noopener');}
function _rdrRender(box){
  const R=_rdrList();
  let h=`<div class="toolbar">${asTabs([['assign','অ্যাসাইন'],['riders','ডেলিভারি বয় ও হিসাব']],_rdr.tab,'rdrTab')}</div>`;
  if(_rdr.tab==='assign'){
    const L=DB.orders.filter(o=>!['Delivered','Cancelled'].includes(o.status)).sort((a,b)=>new Date(b.time)-new Date(a.time));
    h+=!R.length?'<div class="pf-warn">আগে "ডেলিভারি বয় ও হিসাব" ট্যাবে ডেলিভারি বয় যোগ করুন।</div>':'';
    h+=L.length?`<div class="table-wrap"><table class="as-tbl"><thead><tr><th>অর্ডার</th><th>ক্রেতা ও ঠিকানা</th><th>টাকা</th><th>ডেলিভারি বয়</th></tr></thead><tbody>${L.slice(0,200).map(o=>`<tr><td data-l="অর্ডার"><b>${_asE(o.id)}</b><br><small>${_opDT(o.time)}</small></td><td data-l="ক্রেতা">${_asE(o.custName)}<br><small>${_asE(o.address||o.custAddr||'—')}</small></td><td data-l="টাকা">${fmt(o.total)}<br><small>${_asE(o.payMethod||'COD')}</small></td><td data-l="বয়"><div class="as-act"><select onchange="rdrAssign('${_asE(o.id)}',this.value)" aria-label="ডেলিভারি বয়"><option value="">— বাছুন —</option>${R.map(r=>`<option value="${r.id}" ${o.riderId===r.id?'selected':''}>${_asE(r.name)}</option>`).join('')}</select>${o.riderId?`<button class="btn btn-ghost btn-sm" onclick="rdrWa('${_asE(o.id)}')" title="WhatsApp-এ পাঠান">💬</button>`:''}</div></td></tr>`).join('')}</tbody></table></div>`:'<div class="sr-empty">অ্যাসাইন করার মতো চলমান অর্ডার নেই</div>';
  }else{
    const mo=asMonths(6),A=DB.orders.filter(o=>o.riderId&&String(o.time).slice(0,7)===_rdr.m);
    const st=R.map(r=>{const a=A.filter(o=>o.riderId===r.id),d=a.filter(o=>o.status==='Delivered'),cod=d.filter(o=>!o.payMethod||o.payMethod==='COD').reduce((s,o)=>s+o.total,0);return {r,n:a.length,d:d.length,cod,fee:d.length*(+r.fee||0)};});
    h+=`<div class="toolbar"><select onchange="rdrM(this.value)" aria-label="মাস">${mo.map(([k,l])=>`<option value="${k}" ${k===_rdr.m?'selected':''}>${l}</option>`).join('')}</select></div>
    ${asCards([['অ্যাসাইন',_asBn(st.reduce((s,x)=>s+x.n,0))+'টি'],['ডেলিভারি হয়েছে',_asBn(st.reduce((s,x)=>s+x.d,0))+'টি'],['COD আদায় (বয়ের কাছে)',fmt(st.reduce((s,x)=>s+x.cod,0))],['বয়দের পাওনা',fmt(st.reduce((s,x)=>s+x.fee,0))]])}
    <div class="op-form"><input id="rdN" placeholder="নাম"><input id="rdP" type="tel" placeholder="মোবাইল"><input id="rdF" type="number" min="0" placeholder="প্রতি ডেলিভারি ফি ৳"><button class="btn btn-primary btn-sm" onclick="rdrAdd()">＋ যোগ করুন</button></div>
    ${st.length?`<div class="table-wrap"><table class="as-tbl"><thead><tr><th>নাম</th><th>অ্যাসাইন</th><th>ডেলিভারি</th><th>COD আদায়</th><th>পাওনা</th><th></th></tr></thead><tbody>${st.map(x=>`<tr><td data-l="নাম"><b>${_asE(x.r.name)}</b><br><small>${_asE(x.r.phone||'')}</small></td><td data-l="অ্যাসাইন">${_asBn(x.n)}</td><td data-l="ডেলিভারি">${_asBn(x.d)}</td><td data-l="COD">${fmt(x.cod)}</td><td data-l="পাওনা">${fmt(x.fee)}</td><td><button class="btn btn-ghost btn-sm" onclick="rdrDel('${x.r.id}')">🗑</button></td></tr>`).join('')}</tbody></table></div>`:'<div class="sr-empty">কোনো ডেলিভারি বয় নেই</div>'}`;
  }
  box.innerHTML=h;
}
asReg({id:'riders',icon:'🚴',label:'ডেলিভারি বয়',title:'ডেলিভারি বয়',sub:'অর্ডার অ্যাসাইন করুন, কে কত ডেলিভারি দিল ও কত টাকা আদায় করল দেখুন',after:'orders',render:_rdrRender});
/* ── ২. ক্যাশ শিফট রিপোর্ট ── */
const _sftList=()=>_asLS('ss_shifts',[]);
function _sftCalc(s,end){const t0=new Date(s.open),t1=end?new Date(end):new Date();let cash=0,other=0,n=0;(DB.sales||[]).forEach(x=>{if(x.status==='Cancelled'||x.status==='Returned')return;const d=new Date(x.time||x.date);if(d<t0||d>t1)return;n++;const paid=(+x.total||0)-(+x.dueAmount||0);if(/cash|নগদ/i.test(String(x.payment||'')))cash+=paid;else other+=paid;});return {cash,other,n,exp:(+s.openCash||0)+cash};}
function sftOpen(){const raw=$('sfO').value;if(raw===''||+raw<0){toast('শুরুর ক্যাশ লিখুন','warn');return;}const L=_sftList();if(L.some(s=>!s.close)){toast('আগের শিফট আগে বন্ধ করুন','warn');return;}L.unshift({id:'sf'+Date.now().toString(36),who:_opWho(),open:new Date().toISOString(),openCash:+raw});_asSv('ss_shifts',L);try{logActivity('🕒','শিফট শুরু',_opWho());}catch(e){}toast('শিফট শুরু হয়েছে ✅','success');asRender('shifts');}
function sftClose(){const raw=$('sfC').value;if(raw===''||+raw<0){toast('ড্রয়ারে গুনে পাওয়া ক্যাশ লিখুন','warn');return;}const L=_sftList(),s=L.find(x=>!x.close);if(!s)return;const end=new Date().toISOString(),c=_sftCalc(s,end);Object.assign(s,{close:end,closeCash:+raw,cash:c.cash,other:c.other,bills:c.n,expected:c.exp,diff:+raw-c.exp});_asSv('ss_shifts',L);try{logActivity('🕒','শিফট বন্ধ',s.who+' — পার্থক্য '+fmt(s.diff));}catch(e){}toast('শিফট বন্ধ হয়েছে','success');asRender('shifts');}
function sftExport(f){asExport(f,'shifts','শিফট রিপোর্ট',[['কে','শুরু','শেষ','শুরুর ক্যাশ','নগদ বিক্রি','অন্যান্য','বিল','প্রত্যাশিত','গোনা','পার্থক্য']].concat(_sftList().filter(s=>s.close).map(s=>[s.who,_opDT(s.open),_opDT(s.close),s.openCash,s.cash,s.other,s.bills,s.expected,s.closeCash,s.diff])));}
function _sftRender(box){
  const L=_sftList(),cur=L.find(x=>!x.close),done=L.filter(x=>x.close).slice(0,40);let h='';
  if(cur){const c=_sftCalc(cur);h+=`<div class="pf-hero"><b>🕒 শিফট চলছে — ${_asE(cur.who)}</b><span>শুরু ${_opDT(cur.open)}</span></div>${asCards([['শুরুর ক্যাশ',fmt(cur.openCash)],['এ পর্যন্ত নগদ বিক্রি',fmt(c.cash)],['ড্রয়ারে থাকার কথা',fmt(c.exp),'ok'],['বিল',_asBn(c.n)+'টি']])}<div class="op-form"><input id="sfC" type="number" min="0" inputmode="decimal" placeholder="ড্রয়ারে গুনে পাওয়া ক্যাশ ৳"><button class="btn btn-primary btn-sm" onclick="sftClose()">🔒 শিফট বন্ধ করুন</button></div>`;}
  else h+=`<div class="op-form"><input id="sfO" type="number" min="0" inputmode="decimal" placeholder="ড্রয়ারে শুরুর ক্যাশ ৳"><button class="btn btn-primary btn-sm" onclick="sftOpen()">▶ শিফট শুরু করুন</button></div>`;
  h+=`<div class="toolbar"><b>আগের শিফট</b><div class="spacer"></div>${done.length?'<button class="btn btn-ghost btn-sm" onclick="sftExport(\'xlsx\')">📥 Excel</button>':''}</div>`;
  h+=done.length?`<div class="table-wrap"><table class="as-tbl"><thead><tr><th>কে</th><th>সময়</th><th>নগদ বিক্রি</th><th>প্রত্যাশিত</th><th>গোনা</th><th>পার্থক্য</th></tr></thead><tbody>${done.map(s=>`<tr><td data-l="কে"><b>${_asE(s.who)}</b></td><td data-l="সময়">${_opDT(s.open)} – ${_opDT(s.close)}</td><td data-l="নগদ বিক্রি">${fmt(s.cash)}</td><td data-l="প্রত্যাশিত">${fmt(s.expected)}</td><td data-l="গোনা">${fmt(s.closeCash)}</td><td data-l="পার্থক্য"><span class="ro-b ${s.diff===0?'ok':Math.abs(s.diff)<50?'warn':'bad'}">${s.diff>0?'+':''}${fmt(s.diff)}</span></td></tr>`).join('')}</tbody></table></div>`:'<div class="sr-empty">এখনো কোনো শিফট শেষ হয়নি</div>';
  h+='<p class="pf-n">প্রত্যাশিত = শুরুর ক্যাশ + ওই সময়ের নগদ বিক্রি (বাকি বাদে)। রিফান্ড ও দোকানের খরচ ড্রয়ার থেকে দিলে তা আলাদা হিসাব করুন।</p>';
  box.innerHTML=h;
}
asReg({id:'shifts',icon:'🕒',label:'ক্যাশ শিফট',title:'ক্যাশ শিফট রিপোর্ট',sub:'শিফট খুলুন-বন্ধ করুন, ড্রয়ারের ক্যাশ মিলিয়ে দেখুন',after:'cashcount',staff:true,render:_sftRender});
/* ── ৩. ব্যাচ ও মেয়াদ ── */
const _bxpList=()=>_asLS('ss_batches',[]);
function bxpAdd(){const pid=$('bxP').value,q=+$('bxQ').value,e=$('bxE').value;if(!pid||!(q>0)||!e){toast('পণ্য, পরিমাণ ও মেয়াদের তারিখ দিন','warn');return;}const L=_bxpList();L.push({id:'bx'+Date.now().toString(36),pid,qty:q,exp:e,note:($('bxN').value||'').trim()});_asSv('ss_batches',L);toast('ব্যাচ যোগ হয়েছে ✅','success');asRender('expiry');}
function bxpDone(id){_asSv('ss_batches',_bxpList().filter(b=>b.id!==id));asRender('expiry');}
function bxpWrite(id){const b=_bxpList().find(x=>x.id===id),p=b&&DB.products.find(x=>x.id===b.pid);if(!b)return;confirm2('এই ব্যাচের '+_asBn(b.qty)+'টি স্টক থেকে বাদ দেবেন (ক্ষতি/নষ্ট)?',()=>{if(p){p.stock=Math.max(0,p.stock-b.qty);save(KEYS.products,DB.products);try{logStockMovement(p.id,'out',b.qty,'মেয়াদ-উত্তীর্ণ বাদ');}catch(e){}try{logActivity('🗑️','মেয়াদ-উত্তীর্ণ বাদ',p.name+' × '+b.qty);}catch(e){}}bxpDone(id);toast('স্টক থেকে বাদ দেওয়া হয়েছে','success');},'বাদ দিন','btn-danger');}
function _bxpRender(box){
  const rows=[];_bxpList().forEach(b=>{const p=DB.products.find(x=>x.id===b.pid);if(p)rows.push({b,p,d:_opDays(b.exp),leg:false,qty:b.qty});});
  DB.products.forEach(p=>{if(p.expiryDate&&p.stock>0&&!rows.some(r=>r.p.id===p.id))rows.push({b:{id:'',exp:p.expiryDate,note:'পণ্যে সেট করা মেয়াদ'},p,d:_opDays(p.expiryDate),leg:true,qty:p.stock});});
  rows.sort((a,b)=>a.d-b.d);
  const val=a=>a.reduce((s,r)=>s+r.qty*(+r.p.cost>0?r.p.cost:r.p.price),0),ex=rows.filter(r=>r.d<0),w=rows.filter(r=>r.d>=0&&r.d<=7),m=rows.filter(r=>r.d>7&&r.d<=30);
  box.innerHTML=`${asCards([['মেয়াদ শেষ',_asBn(ex.length)+'টি ('+fmt(val(ex))+')',ex.length?'bad':''],['৭ দিনের মধ্যে',_asBn(w.length)+'টি',w.length?'bad':''],['৩০ দিনের মধ্যে',_asBn(m.length)+'টি']])}
  <div class="op-form"><select id="bxP" aria-label="পণ্য"><option value="">— পণ্য —</option>${DB.products.filter(p=>p.active!==false).map(p=>`<option value="${_asE(p.id)}">${_asE(p.name)}</option>`).join('')}</select><input id="bxQ" type="number" min="1" placeholder="পরিমাণ"><input id="bxE" type="date" aria-label="মেয়াদ শেষের তারিখ"><input id="bxN" placeholder="নোট/ব্যাচ নং"><button class="btn btn-primary btn-sm" onclick="bxpAdd()">＋ ব্যাচ</button></div>
  ${rows.length?`<div class="table-wrap"><table class="as-tbl"><thead><tr><th>পণ্য</th><th>পরিমাণ</th><th>মেয়াদ</th><th></th></tr></thead><tbody>${rows.map(r=>`<tr><td data-l="পণ্য"><b>${_asE(r.p.name)}</b>${r.b.note?`<br><small>${_asE(r.b.note)}</small>`:''}</td><td data-l="পরিমাণ">${_asBn(r.qty)}</td><td data-l="মেয়াদ">${_opD(r.b.exp)} <span class="ro-b ${r.d<0?'bad':r.d<=7?'warn':r.d<=30?'na':'ok'}">${r.d<0?_asBn(-r.d)+' দিন আগে শেষ':r.d===0?'আজ শেষ':_asBn(r.d)+' দিন বাকি'}</span></td><td data-l=""><div class="as-act">${r.leg?'':`<button class="btn btn-ghost btn-sm" onclick="bxpWrite('${r.b.id}')">🗑 বাদ দিন</button><button class="btn btn-ghost btn-sm" onclick="bxpDone('${r.b.id}')">✓ সরান</button>`}</div></td></tr>`).join('')}</tbody></table></div>`:'<div class="sr-empty">কোনো ব্যাচ বা মেয়াদের তথ্য নেই</div>'}`;
}
asReg({id:'expiry',icon:'⏳',label:'ব্যাচ ও মেয়াদ',title:'ব্যাচ ও মেয়াদ',sub:'মেয়াদ শেষ হওয়ার আগেই সতর্ক হোন, নষ্ট মাল স্টক থেকে বাদ দিন',after:'stockaudit',render:_bxpRender});
/* ── ৫. রিটার্ন বিশ্লেষণ ── */
let _rta={m:'all'};function rtaM(v){_rta.m=v;asRender('returns');}
function _rtaRender(box){
  const live=(DB.sales||[]).filter(s=>s.status!=='Cancelled'&&(_rta.m==='all'||String(s.time||s.date).slice(0,7)===_rta.m)),R=live.filter(s=>s.refunded),amt=R.reduce((a,s)=>a+(+s.refundAmount||+s.total||0),0);
  const cnt=(arr,f)=>{const m={};arr.forEach(x=>f(x).forEach(k=>m[k[0]]=(m[k[0]]||0)+k[1]));return Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,8);};
  const rs=cnt(R,s=>[[s.refundReason||'অন্যান্য',1]]),pr=cnt(R,s=>(s.items||[]).map(i=>[i.name,+i.qty||1])),sf=cnt(R,s=>[[s.staffName||'—',1]]);
  box.innerHTML=`<div class="toolbar"><select onchange="rtaM(this.value)" aria-label="মাস"><option value="all">সব সময়</option>${asMonths(6).map(([k,l])=>`<option value="${k}" ${k===_rta.m?'selected':''}>${l}</option>`).join('')}</select></div>
  ${asCards([['রিটার্ন হয়েছে',_asBn(R.length)+'টি বিল'],['ফেরত টাকা',fmt(amt),R.length?'bad':''],['রিটার্নের হার',live.length?_asBn((R.length/live.length*100).toFixed(1))+'%':'—'],['প্রধান কারণ',_asE(rs[0]?rs[0][0]:'—')]])}
  ${R.length?`<div class="op-cols"><div><h4 class="st-h">কারণ অনুযায়ী</h4>${_opBars(rs)}</div><div><h4 class="st-h">যে পণ্য বেশি ফেরত এসেছে</h4>${_opBars(pr)}</div><div><h4 class="st-h">কোন কাউন্টার/স্টাফের বিলে</h4>${_opBars(sf)}</div></div>`:'<div class="sr-empty">এই সময়ে কোনো রিটার্ন নেই 🎉</div>'}`;
}
asReg({id:'returns',icon:'↩️',label:'রিটার্ন বিশ্লেষণ',title:'রিটার্ন বিশ্লেষণ',sub:'কোন পণ্য ও কী কারণে বেশি ফেরত আসছে',after:'profit',render:_rtaRender});
/* ── ৬. ডেড স্টক ── */
let _ddk={days:60};function ddkD(v){_ddk.days=+v;asRender('deadstock');}
function ddkOff(id,pc){const p=DB.products.find(x=>x.id===id);if(!p)return;confirm2(p.name+' এর দাম '+_asBn(pc)+'% কমাবেন? (আগের দাম MRP হিসেবে থাকবে)',()=>{if(!(p.mrp>p.price))p.mrp=p.price;p.price=Math.round(p.price*(100-pc)/100);save(KEYS.products,DB.products);try{logActivity('🏷️','ডেড স্টকে ছাড়',p.name+' −'+pc+'%');}catch(e){}toast('দাম আপডেট হয়েছে ✅','success');asRender('deadstock');},'ছাড় দিন');}
function _ddkRender(box){
  const last={};(DB.sales||[]).forEach(s=>{if(s.status==='Cancelled'||s.status==='Returned')return;const d=new Date(s.time||s.date).getTime();(s.items||[]).forEach(i=>{const k=i.productId||i.id;if(k&&d>(last[k]||0))last[k]=d;});});
  const now=Date.now(),rows=DB.products.filter(p=>p.active!==false&&p.stock>0).map(p=>{const l=last[p.id],age=l?Math.floor((now-l)/864e5):null;return {p,l,age,v:p.stock*(+p.cost>0?p.cost:p.price)};}).filter(r=>r.age===null||r.age>=_ddk.days).sort((a,b)=>b.v-a.v);
  box.innerHTML=`<div class="toolbar"><label class="ro-lb">কতদিন বিক্রি নেই <select onchange="ddkD(this.value)">${[30,60,90,180].map(d=>`<option value="${d}" ${d===_ddk.days?'selected':''}>${_asBn(d)} দিন+</option>`).join('')}</select></label></div>
  ${asCards([['ডেড স্টক পণ্য',_asBn(rows.length)+'টি'],['আটকে থাকা মূলধন',fmt(rows.reduce((s,r)=>s+r.v,0)),rows.length?'bad':''],['মোট পরিমাণ',_asBn(rows.reduce((s,r)=>s+r.p.stock,0))]])}
  ${rows.length?`<div class="table-wrap"><table class="as-tbl"><thead><tr><th>পণ্য</th><th>স্টক</th><th>শেষ বিক্রি</th><th>মূল্য</th><th>পরামর্শ</th></tr></thead><tbody>${rows.slice(0,200).map(({p,age,v})=>{const pc=age===null||age>=180?30:age>=90?20:10;return `<tr><td data-l="পণ্য"><b>${_asE(p.icon||'📦')} ${_asE(p.name)}</b></td><td data-l="স্টক">${_asBn(p.stock)}</td><td data-l="শেষ বিক্রি">${age===null?'কখনো না':_asBn(age)+' দিন আগে'}</td><td data-l="মূল্য">${fmt(v)}</td><td data-l="পরামর্শ"><button class="btn btn-ghost btn-sm" onclick="ddkOff('${_asE(p.id)}',${pc})">🏷️ ${_asBn(pc)}% ছাড় দিন</button></td></tr>`;}).join('')}</tbody></table></div>`:'<div class="sr-empty">কোনো ডেড স্টক নেই 🎉</div>'}`;
}
asReg({id:'deadstock',icon:'🧊',label:'ডেড স্টক',title:'ডেড স্টক',sub:'যে পণ্য অনেকদিন বিক্রি হয়নি — মূলধন আটকে আছে, ছাড় দিয়ে বের করুন',after:'reorderplan',render:_ddkRender});
setTimeout(()=>{try{asInit();}catch(e){}},3000);
