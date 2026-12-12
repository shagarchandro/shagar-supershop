/* ══ অর্ডার অনুরোধ প্লাস (v158): গড় সিদ্ধান্তের সময়, মঞ্জুরের হার, বাতিলে ফেরত যাওয়া মূল্য, বাতিলের শীর্ষ কারণ, কার্ডে অর্ডারের মূল্য/স্ট্যাটাস/ঝুঁকি সতর্কতা, কল ও WhatsApp (সিদ্ধান্ত জানান), ফিল্টার/সার্চ, প্রিন্ট ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  const K='ss_order_req';
  const hrs=(a,b)=>(new Date(b)-new Date(a))/36e5;
  const dur=h=>h<1?L('১ ঘণ্টারও কম','<1 h'):h<24?N(Math.round(h))+L(' ঘণ্টা',' h'):N(Math.round(h/24))+L(' দিন',' d');
  const ord=id=>(DB.orders||[]).find(o=>o.id===id);
  let flt='all',qs='';
  /* সিদ্ধান্তের সময় রেকর্ড */
  const oDo=window.orqDo;
  window.orqDo=function(id){const r=_asLS(K,[]).find(x=>x.id===id),was=r&&r.st;const res=oDo.apply(this,arguments);try{const a=_asLS(K,[]),x=a.find(y=>y.id===id);if(x&&x.st!=='pending'&&was==='pending'&&!x.doneAt){x.doneAt=new Date().toISOString();_asSv(K,a);}}catch(e){}return res;};
  window.or5Wa=function(id){const x=_asLS(K,[]).find(y=>y.id===id);if(!x||!x.phone)return;const what=x.type==='cancel'?L('বাতিলের অনুরোধ','cancellation request'):L('ঠিকানা বদলের অনুরোধ','address change request');
    const t=x.st==='ok'?L(`আসসালামু আলাইকুম ${x.cust||''}, আপনার অর্ডার ${x.oid}-এর ${what} মঞ্জুর করা হয়েছে।`,`Hello ${x.cust||''}, your ${what} for order ${x.oid} has been approved.`):x.st==='no'?L(`আসসালামু আলাইকুম ${x.cust||''}, দুঃখিত, অর্ডার ${x.oid}-এর ${what} এখন গ্রহণ করা সম্ভব হয়নি (অর্ডার প্রক্রিয়াধীন)। বিস্তারিত জানতে আমাদের কল করুন।`,`Hello ${x.cust||''}, sorry, we could not accept the ${what} for order ${x.oid} (already in process). Please call us for details.`):L(`আসসালামু আলাইকুম ${x.cust||''}, অর্ডার ${x.oid}-এর ${what} আমরা দেখছি, শিগগির জানাব।`,`Hello ${x.cust||''}, we are reviewing the ${what} for order ${x.oid} and will update you soon.`);
    window.open('https://wa.me/'+waNumber(x.phone)+'?text='+encodeURIComponent(t),'_blank','noopener');};
  window.or5Filter=function(f){flt=f;apply();};
  window.or5Search=function(v){qs=String(v||'').toLowerCase();apply();};
  window.or5Print=function(){const a=_asLS(K,[]).filter(x=>x.st==='pending');if(!a.length){toast(L('অপেক্ষারত অনুরোধ নেই','No pending requests'),'warn');return;}const w=window.open('','_blank');if(!w)return;
    w.document.write(`<!doctype html><meta charset="utf-8"><title>Requests</title><style>body{font-family:sans-serif;padding:20px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:6px 8px;font-size:13px;text-align:left}</style><h2>📝 ${L('অপেক্ষারত অর্ডার অনুরোধ','Pending order requests')}</h2><table><tr><th>${L('অর্ডার','Order')}</th><th>${L('ক্রেতা','Customer')}</th><th>${L('ধরন','Type')}</th><th>${L('বিবরণ','Details')}</th></tr>${a.map(x=>`<tr><td>${E(x.oid)}</td><td>${E(x.cust||'')}<br>${E(x.phone||'')}</td><td>${x.type==='cancel'?L('বাতিল','Cancel'):L('ঠিকানা বদল','Address')}</td><td>${E(x.type==='cancel'?(x.reason||'—'):x.addr)}</td></tr>`).join('')}</table><script>onload=()=>print()<\/script>`);w.document.close();};
  function apply(){
    document.querySelectorAll('#or5-list .po-card').forEach(c=>{const ok=(flt==='all'||flt===c.dataset.ty||flt===c.dataset.st)&&(!qs||(c.dataset.tx||'').includes(qs));c.style.display=ok?'':'none';});
    document.querySelectorAll('.or5-ch').forEach(b=>b.classList.toggle('on',b.dataset.f===flt));
  }
  function enhance(box){
    const all=_asLS(K,[]),pend=all.filter(x=>x.st==='pending'),past=all.filter(x=>x.st!=='pending').slice(0,20),ordered=[...pend,...past];
    const cards=[...box.querySelectorAll(':scope > .po-card')];if(!cards.length)return;
    cards.forEach((c,i)=>{const x=ordered[i];if(!x)return;const o=ord(x.oid);
      c.dataset.ty=x.type;c.dataset.st=x.st==='pending'?'pending':'done';c.dataset.tx=(x.oid+' '+(x.cust||'')+' '+(x.phone||'')+' '+(x.reason||'')+' '+(x.addr||'')).toLowerCase();
      const info=document.createElement('div');info.className='or5-info';
      const risky=x.st==='pending'&&x.type==='cancel'&&o&&!['Pending','Confirmed','New'].includes(o.status)&&!['Delivered','Cancelled'].includes(o.status);
      info.innerHTML=`<span data-no-i18n>${o?`💰 ${E(fmt(o.total))} · 📦 ${N((o.items||[]).length)} ${L('আইটেম','items')} · ${E(o.status)}${o.courierStatus?' · 🚚 '+E(o.courierStatus):''}`:L('অর্ডার পাওয়া যায়নি','Order not found')}</span>${x.st==='pending'?` · <span data-no-i18n>⏱ ${dur(hrs(x.time,Date.now()))}</span>`:''}${risky?`<div class="or5-risk">⚠️ ${L('অর্ডার প্রক্রিয়ায় এগিয়ে গেছে — বাতিল করলে কুরিয়ারের সাথে মিলিয়ে নিন','Order is already progressing — confirm with the courier before cancelling')}</div>`:''}${x.st==='pending'&&hrs(x.time,Date.now())>=6?`<div class="or5-risk">⏰ ${L('৬ ঘণ্টার বেশি অপেক্ষায়','Waiting over 6 hours')}</div>`:''}`;
      const first=c.querySelector('p');if(first)first.insertAdjacentElement('afterend',info);
      if(x.phone){const act=c.querySelector('.as-act')||c.querySelector('.po-f');const row=document.createElement('div');row.className='or5-ct';row.innerHTML=`<a class="btn btn-ghost btn-sm" href="tel:${E(x.phone)}">📞 ${L('কল','Call')}</a><button class="btn btn-ghost btn-sm" onclick="or5Wa('${E(x.id)}')">💬 ${x.st==='pending'?L('জানান','Message'):L('ফলাফল জানান','Notify result')}</button>`;(act?act.parentNode:c).insertAdjacentElement('beforeend',row);}
    });
    const wrap=document.createElement('div');wrap.id='or5-list';cards[0].parentNode.insertBefore(wrap,cards[0]);
    [...box.children].forEach(el=>{if(el!==wrap&&(el.classList.contains('po-card')||el.classList.contains('st-h')))wrap.appendChild(el);});
  }
  function panel(box){
    const old=box.querySelector('#or5');if(old)old.remove();
    const all=_asLS(K,[]);if(!all.length)return;
    const done=all.filter(x=>x.st!=='pending'),ok=done.filter(x=>x.st==='ok'),dd=done.filter(x=>x.doneAt),avg=dd.length?dd.reduce((s,x)=>s+hrs(x.time,x.doneAt),0)/dd.length:null;
    const saved=ok.filter(x=>x.type==='cancel').reduce((a,x)=>a+((ord(x.oid)||{}).total||0),0);
    const rs={};all.filter(x=>x.type==='cancel'&&x.reason).forEach(x=>{const k=x.reason.trim().slice(0,30);rs[k]=(rs[k]||0)+1;});const top=Object.entries(rs).sort((a,b)=>b[1]-a[1]).slice(0,3);
    const cancelN=all.filter(x=>x.type==='cancel').length;
    const w=document.createElement('div');w.id='or5';w.className='or5';
    w.innerHTML=`<div class="or5-top"><div class="or5-k"><small>${L('গড় সিদ্ধান্তের সময়','Avg. decision time')}</small><b data-no-i18n>${avg==null?'—':dur(avg)}</b></div><div class="or5-k"><small>${L('মঞ্জুরের হার','Approval rate')}</small><b data-no-i18n>${done.length?N(Math.round(ok.length/done.length*100))+'%':'—'}</b></div><div class="or5-k"><small>${L('বাতিল হওয়া অর্ডারের মূল্য','Value of cancelled orders')}</small><b class="bad" data-no-i18n>${E(fmt(saved))}</b></div></div>
    ${top.length?`<div class="or5-c"><h4>🧾 ${L('বাতিলের শীর্ষ কারণ','Top cancellation reasons')} (<span data-no-i18n>${N(cancelN)}</span> ${L('বাতিল অনুরোধ','cancel requests')})</h4>${top.map(([r,n])=>`<div class="or5-r"><span data-no-i18n>${E(r)}</span><b data-no-i18n>${N(n)}</b></div>`).join('')}</div>`:''}
    <div class="or5-bar"><span>${[['all',L('সব','All')],['pending',L('অপেক্ষায়','Pending')],['cancel',L('বাতিল','Cancel')],['addr',L('ঠিকানা','Address')],['done',L('সিদ্ধান্ত হয়েছে','Decided')]].map(([f,l])=>`<button class="or5-ch${f===flt?' on':''}" data-f="${f}" onclick="or5Filter('${f}')">${l}</button>`).join('')}</span><input type="search" placeholder="${L('অর্ডার/ক্রেতা খুঁজুন…','Search order/customer…')}" value="${E(qs)}" oninput="or5Search(this.value)"><button class="btn btn-ghost btn-sm" onclick="or5Print()">🖨️ ${L('প্রিন্ট','Print')}</button></div>`;
    const cards=box.querySelector('.sa-cards,.as-cards');(cards||box.firstChild).insertAdjacentElement(cards?'afterend':'afterbegin',w);
  }
  const p=_asPages.find(x=>x.id==='orderreq');
  if(p){const o=p.render;p.render=function(box){const r=o.apply(this,arguments);try{panel(box);enhance(box);apply();}catch(e){console.error(e);}return r;};}
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},700);
})();
