/* ══ ডেলিভারি সময়সূচি ও দাম কমলে জানানো (v91) ══ */
const _dlsDays=['রবি','সোম','মঙ্গল','বুধ','বৃহঃ','শুক্র','শনি'];
const _dlsCfg=()=>Object.assign({on:false,days:[1,1,1,1,1,1,1],cutoff:'',lead:0,max:0,horizon:5},_spLS('ss_delsched',{}));
const _dlsLabel=k=>{const d=new Date(k+'T00:00:00');return isNaN(d)?k:d.toLocaleDateString('bn-BD',{weekday:'short',day:'numeric',month:'short'});};
function _dlsUsed(){const u={};(DB.orders||[]).forEach(o=>{if(o.deliveryDate&&o.status!=='Cancelled')u[o.deliveryDate]=(u[o.deliveryDate]||0)+1;});return u;}
function dlsDates(n){
  const c=_dlsCfg(),out=[],now=new Date(),used=_dlsUsed();let d=new Date(now.getFullYear(),now.getMonth(),now.getDate());d.setDate(d.getDate()+(+c.lead||0));
  if(/^\d\d:\d\d$/.test(c.cutoff||'')){const [h,m]=c.cutoff.split(':').map(Number);if(now.getHours()*60+now.getMinutes()>=h*60+m)d.setDate(d.getDate()+1);}
  for(let i=0;i<90&&out.length<(n||c.horizon);i++){const k=localDate(d),left=c.max>0?c.max-(used[k]||0):null;if(c.days[d.getDay()]&&(left===null||left>0))out.push({k,label:_dlsLabel(k),left});d.setDate(d.getDate()+1);}
  return out;
}
function dlsField(){
  const c=_dlsCfg(),slot=$('chkSlot');let g=$('chkDateG');
  if(!c.on||!slot){if(g)g.remove();return;}
  const L=dlsDates();
  if(!g){g=document.createElement('div');g.className='form-group';g.id='chkDateG';const host=slot.closest('.form-group')||slot.parentNode;host.parentNode.insertBefore(g,host);}
  const key=L.map(x=>x.k+':'+x.left).join(',');if(g.dataset.k===key)return;g.dataset.k=key;const cur=($('chkDate')||{}).value;
  g.innerHTML='<label for="chkDate">📅 ডেলিভারির দিন</label>'+(L.length?`<select id="chkDate">${L.map(x=>`<option value="${x.k}" ${x.k===cur?'selected':''}>${x.label}${x.left!=null?' ('+x.left+'টি অর্ডারের জায়গা বাকি)':''}</option>`).join('')}</select>`:'<div class="dls-none">এখন ডেলিভারির কোনো দিন খালি নেই — একটু পরে আবার চেষ্টা করুন।</div>');
}
(function(){
  const f=window.fillCheckout;if(f)window.fillCheckout=function(){const r=f.apply(this,arguments);try{dlsField();}catch(e){console.error(e);}return r;};
  const cc=window.collectCheckout;if(cc)window.collectCheckout=function(){
    const r=cc.apply(this,arguments);if(!r)return r;const c=_dlsCfg();if(!c.on)return r;
    const s=$('chkDate');if(!s||!s.value){toast('ডেলিভারির দিন বাছুন — এখন কোনো দিন খালি নেই','warn');return null;}
    r.deliveryDate=s.value;r.slot=(r.slot||'')+' — '+_dlsLabel(s.value);return r;};
  const dc=window.defaultCheckout;if(dc)window.defaultCheckout=function(){const r=dc.apply(this,arguments);try{const c=_dlsCfg();if(c.on){const L=dlsDates(1);if(L[0]){r.deliveryDate=L[0].k;r.slot=(r.slot||'')+' — '+L[0].label;}}}catch(e){}return r;};
  const co=window._createOnlineOrder;if(co)window._createOnlineOrder=function(items,name,phone,extra){
    const r=co.apply(this,arguments);try{if(r&&extra&&extra.deliveryDate){r.deliveryDate=extra.deliveryDate;const o=DB.orders.find(x=>x.id===r.id);if(o)o.deliveryDate=extra.deliveryDate;save(KEYS.orders,DB.orders);}}catch(e){console.error(e);}return r;};
})();
function dlsSave(){
  const d=[...document.querySelectorAll('#as-delsched .dls-d')].map(x=>x.checked?1:0);
  if(!d.includes(1)){toast('কমপক্ষে একটি দিন চালু রাখুন','warn');return;}
  _spSv('ss_delsched',{on:$('dlsOn').checked,days:d,cutoff:$('dlsCut').value||'',lead:Math.max(0,Math.floor(+$('dlsLead').value||0)),max:Math.max(0,Math.floor(+$('dlsMax').value||0)),horizon:Math.min(14,Math.max(1,Math.floor(+$('dlsHor').value||5)))});
  toast('সেভ হয়েছে ✅','success');asRender('delsched');
}
function _dlsRender(box){
  const c=_dlsCfg(),used=_dlsUsed(),open=dlsDates(40).map(x=>x.k);let rows='';const t=new Date();t.setHours(0,0,0,0);
  for(let i=0;i<10;i++){const d=new Date(t);d.setDate(t.getDate()+i);const k=localDate(d),n=used[k]||0,full=c.max>0&&n>=c.max,on=!!c.days[d.getDay()];
    rows+=`<tr><td data-l="দিন"><b>${_dlsLabel(k)}</b></td><td data-l="অর্ডার">${_asBn(n)}${c.max>0?' / '+_asBn(c.max):''}</td><td data-l="অবস্থা"><span class="ro-b ${!on?'na':full?'bad':'ok'}">${!on?'বন্ধ':full?'ভরে গেছে':'খোলা'}</span></td></tr>`;}
  box.innerHTML=`<div class="pf-warn">${c.on?'✅ চালু — চেকআউটে ক্রেতা ডেলিভারির দিন বাছবে।':'⚪ বন্ধ — চালু না করলে ক্রেতা দিন বাছতে পারবে না (আগের মতোই চলবে)।'}</div>
  <div class="dls-form"><label class="ro-lb"><input type="checkbox" id="dlsOn" ${c.on?'checked':''}> সময়সূচি চালু করুন</label>
  <div class="dls-days">${_dlsDays.map((n,i)=>`<label><input type="checkbox" class="dls-d" ${c.days[i]?'checked':''}> ${n}</label>`).join('')}</div>
  <label class="ro-lb">কাটঅফ সময় <input type="time" id="dlsCut" value="${_asE(c.cutoff)}"> <small>(এর পরের অর্ডার পরের দিন থেকে)</small></label>
  <label class="ro-lb">কমপক্ষে কত দিন পরে <input type="number" id="dlsLead" min="0" max="14" value="${c.lead}" style="width:70px"></label>
  <label class="ro-lb">দিনে সর্বোচ্চ অর্ডার <input type="number" id="dlsMax" min="0" value="${c.max}" style="width:80px"> <small>(0 = সীমা নেই)</small></label>
  <label class="ro-lb">ক্রেতাকে কয়টি দিন দেখাবে <input type="number" id="dlsHor" min="1" max="14" value="${c.horizon}" style="width:70px"></label>
  <button class="btn btn-primary btn-sm" onclick="dlsSave()">💾 সেভ</button></div>
  <h4 class="st-h">আগামী ১০ দিন</h4><div class="table-wrap"><table class="as-tbl"><thead><tr><th>দিন</th><th>অর্ডার</th><th>অবস্থা</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
asReg({id:'delsched',icon:'🚚',label:'ডেলিভারি সময়সূচি',title:'ডেলিভারি সময়সূচি',sub:'কোন কোন দিন ডেলিভারি হবে, কাটঅফ সময় ও দিনের সীমা ঠিক করুন',after:'riders',render:_dlsRender});
/* ── দাম কমলে জানান ── */
const _pdAll=()=>_spLS('ss_pdrop',[]);
function pdBtn(pid){const ph=_spPhone(),on=ph&&_pdAll().some(x=>x.pid===pid&&x.phone===ph);return `<button type="button" class="sp-nf${on?' on':''}" id="pdBtn" data-id="${_esc(pid)}" onclick="pdToggle(this.dataset.id)" aria-pressed="${on}">${on?'✅ দাম কমলে জানানো হবে':'📉 দাম কমলে জানান'}</button>`;}
(function(){const q=window.openProductQuickView;if(q)window.openProductQuickView=function(pid){const r=q.apply(this,arguments);
  try{const p=DB.products.find(x=>x.id===pid),box=document.querySelector('#modalBox .pv-pricebox');if(p&&p.stock>0&&box&&!$('pdBtn'))box.insertAdjacentHTML('afterend',pdBtn(pid));}catch(e){console.error(e);}return r;};})();
function pdToggle(pid){
  const ph=_spPhone(),L=_pdAll(),i=L.findIndex(x=>x.pid===pid&&x.phone===ph);
  if(ph&&i>=0){L.splice(i,1);_spSv('ss_pdrop',L);toast('নোটিফিকেশন বন্ধ করা হয়েছে');pdRedraw(pid);return;}
  if(ph){pdAdd(pid,ph);return;}
  openModal('📉 দাম কমলে জানান',`<p style="margin:0 0 10px;color:var(--text2)">পণ্যটির দাম কমলে আমরা আপনাকে জানাব। আপনার মোবাইল নম্বর দিন।</p><input id="pdPh" type="tel" inputmode="numeric" placeholder="01XXXXXXXXX" style="width:100%">`,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button><button class="btn btn-primary" onclick="pdSave('${_esc(pid)}')">নিশ্চিত করুন</button>`);
}
function pdSave(pid){const v=($('pdPh').value||'').replace(/\D/g,'').replace(/^88/,'');if(!/^01\d{9}$/.test(v)){toast('সঠিক মোবাইল নম্বর দিন','warn');return;}try{localStorage.setItem('ss_notify_phone',v);}catch(e){}closeModal();pdAdd(pid,v);try{openProductQuickView(pid);}catch(e){}}
function pdAdd(pid,ph){const p=DB.products.find(x=>x.id===pid);if(!p)return;const L=_pdAll();L.push({id:'pd'+Date.now().toString(36),pid,phone:ph,name:(currentCust&&currentCust.name)||'',price:p.price,base:p.price,time:new Date().toISOString(),ev:null});_spSv('ss_pdrop',L);toast('📉 দাম কমলে জানানো হবে','success');pdRedraw(pid);}
function pdRedraw(pid){const b=$('pdBtn');if(b)b.outerHTML=pdBtn(pid);}
setInterval(()=>{try{
  const L=_pdAll();if(!L.length)return;let ch=false;
  L.forEach(x=>{const p=DB.products.find(q=>q.id===x.pid);if(!p)return;
    if(p.price<x.price){x.ev={from:x.price,to:p.price,t:Date.now(),cus:false,adm:false};x.price=p.price;ch=true;}
    else if(p.price>x.price){x.price=p.price;ch=true;}
    if(x.ev&&!x.ev.cus&&x.phone===_spPhone()){x.ev.cus=true;ch=true;toast('📉 "'+p.name+'" এর দাম কমেছে! এখন '+fmt(x.ev.to),'success');}});
  if(typeof isAdmin!=='undefined'&&isAdmin){const seen={};L.forEach(x=>{if(!x.ev||x.ev.adm)return;const p=DB.products.find(q=>q.id===x.pid);if(!p)return;x.ev.adm=true;ch=true;if(seen[x.pid])return;seen[x.pid]=1;addNotif('📉 দাম কমেছে',p.name+' — '+fmt(x.ev.from)+' থেকে '+fmt(x.ev.to)+' ('+L.filter(y=>y.pid===x.pid).length+' জন জানতে চেয়েছেন)','info');});}
  if(ch)_spSv('ss_pdrop',L);}catch(e){}},30000);
function pdDone(id){_spSv('ss_pdrop',_pdAll().filter(x=>x.id!==id));asRender('pricealert');}
function _paRender(box){
  const L=_pdAll(),by={};L.forEach(x=>(by[x.pid]=by[x.pid]||[]).push(x));
  const rows=Object.entries(by).map(([pid,a])=>({p:DB.products.find(q=>q.id===pid),a})).filter(r=>r.p).sort((x,y)=>(y.a.some(z=>z.ev)-x.a.some(z=>z.ev))||y.a.length-x.a.length);
  box.innerHTML=`${asCards([['অপেক্ষারত ক্রেতা',_asBn(L.length)+' জন'],['পণ্য',_asBn(rows.length)+'টি'],['দাম কমেছে',_asBn(rows.filter(r=>r.a.some(z=>z.ev)).length)+'টি',rows.some(r=>r.a.some(z=>z.ev))?'bad':'']])}
  ${rows.length?rows.map(({p,a})=>`<div class="po-card"><div class="po-h"><b>${_asE(p.icon||'📦')} ${_asE(p.name)}</b><span class="ro-b ${a.some(z=>z.ev)?'ok':'na'}">এখন ${fmt(p.price)}</span></div>
  ${a.map(x=>`<div class="po-f" style="justify-content:space-between"><span>${_asE(x.name||'ক্রেতা')} — ${_asE(x.phone)}<br><small>চাওয়ার সময় ${fmt(x.base)}${x.ev?' · কমেছে '+fmt(x.ev.from)+' → '+fmt(x.ev.to):''}</small></span><span class="as-act">${x.ev?`<a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="https://wa.me/${waNumber(x.phone)}?text=${encodeURIComponent('আসসালামু আলাইকুম, '+p.name+' এর দাম কমে এখন '+Math.round(p.price)+' টাকা। অর্ডার করতে পারেন।')}">💬 জানান</a>`:''}<button class="btn btn-ghost btn-sm" onclick="pdDone('${x.id}')">✓ সম্পন্ন</button></span></div>`).join('')}</div>`).join(''):'<div class="sr-empty">কেউ এখনো দাম কমলে জানতে চায়নি</div>'}`;
}
asReg({id:'pricealert',icon:'📉',label:'দাম কমার তালিকা',title:'দাম কমলে জানান',sub:'যেসব ক্রেতা পণ্যের দাম কমলে জানতে চেয়েছেন',after:'notifyme',render:_paRender});
setTimeout(()=>{try{asInit();}catch(e){}},3400);
