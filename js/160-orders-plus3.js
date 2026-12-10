/* ══ অনলাইন অর্ডার প্লাস ৩ (v133): ১৪ দিনের ধারা, সফলতা/বাতিলের হার, সেরা পণ্য, পেমেন্ট ভাগ, ক্রেতাকে WhatsApp আপডেট ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_esc(String(s==null?'':s));
  const f=v=>(typeof _money==='function'?_money(v):fmt(v));
  const COL=['#0a7d43','#2b8cff','#e08a00','#8a5cf6','#0aa7a7','#7a8599'];
  const TPL={
    Pending:'আসসালামু আলাইকুম {name}, আপনার অর্ডার {id} (৳{total}) আমরা পেয়েছি। শীঘ্রই কনফার্ম করা হবে। ধন্যবাদ!',
    Confirmed:'আসসালামু আলাইকুম {name}, আপনার অর্ডার {id} (৳{total}) কনফার্ম হয়েছে। দ্রুত ডেলিভারি দেওয়া হবে। ধন্যবাদ!',
    Delivered:'আসসালামু আলাইকুম {name}, আপনার অর্ডার {id} ডেলিভারি সম্পন্ন হয়েছে। আমাদের সাথে কেনাকাটার জন্য ধন্যবাদ! পণ্য নিয়ে কোনো সমস্যা হলে জানাবেন।',
    Cancelled:'আসসালামু আলাইকুম {name}, দুঃখিত — আপনার অর্ডার {id} বাতিল করা হয়েছে। প্রয়োজনে আমাদের সাথে যোগাযোগ করুন।'
  };
  const fill=(t,o)=>t.replace(/\{name\}/g,o.custName||'').replace(/\{id\}/g,o.id).replace(/\{total\}/g,Math.round(o.total||0));
  const day=(k)=>{const d=new Date();d.setDate(d.getDate()-k);return localDate(d);};

  window.ox3Wa=function(id){
    const o=DB.orders.find(x=>x.id===id);if(!o)return;if(!o.custPhone){toast(L('এই অর্ডারে ফোন নম্বর নেই','No phone number on this order'),'warn');return;}
    openModal('💬 '+E(o.custName)+' — '+E(o.id),`<div class="dr3-tn">${Object.keys(TPL).map(s=>`<button type="button" class="${s===o.status?'on':''}" onclick="ox3Pre('${E(id)}','${s}')">${s}</button>`).join('')}</div><textarea id="ox3T" rows="5" style="width:100%">${E(fill(TPL[o.status]||TPL.Pending,o))}</textarea><p class="pf-n">${L('পাঠানোর আগে বার্তা বদলানো যাবে।','You can edit the text before sending.')}</p>`,`<button class="btn btn-ghost" onclick="closeModal()">${L('বাতিল','Cancel')}</button><button class="btn btn-ghost" onclick="ox3Copy()">📋 ${L('কপি','Copy')}</button><button class="btn btn-whatsapp" onclick="ox3Send('${E(id)}')">💬 ${L('WhatsApp খুলুন','Open WhatsApp')}</button>`);
  };
  window.ox3Pre=function(id,s){const o=DB.orders.find(x=>x.id===id);if(!o)return;$('ox3T').value=fill(TPL[s],o);document.querySelectorAll('.dr3-tn button').forEach(b=>b.classList.toggle('on',b.textContent===s));};
  window.ox3Copy=function(){const v=$('ox3T').value;(navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).then(()=>toast(L('কপি হয়েছে ✅','Copied ✅'),'success')).catch(()=>{$('ox3T').select();try{document.execCommand('copy');}catch(e){}});};
  window.ox3Send=function(id){const o=DB.orders.find(x=>x.id===id);if(!o)return;window.open(`https://wa.me/${waNumber(o.custPhone)}?text=${encodeURIComponent($('ox3T').value)}`,'_blank','noopener');closeModal();};

  function panel(){
    const page=$('page-orders');if(!page)return;let w=$('ox3');
    if(!w){w=document.createElement('div');w.id='ox3';w.className='ox3';const a=$('omBar')||$('ordStatsBar');if(!a)return;a.insertAdjacentElement('afterend',w);}
    const O=DB.orders;if(!O.length){w.style.display='none';return;}w.style.display='';
    const days=[];for(let i=13;i>=0;i--){const k=day(i),l=O.filter(o=>localDate(o.time)===k);days.push({k,n:l.length,r:l.filter(o=>o.status!=='Cancelled').reduce((s,o)=>s+(+o.total||0),0)});}
    const mx=Math.max(1,...days.map(x=>x.n)),t14=days.reduce((s,x)=>s+x.n,0);
    const canc=O.filter(o=>o.status==='Cancelled').length,del=O.filter(o=>o.status==='Delivered').length,valid=O.length-canc;
    const fr=valid?Math.round(del/valid*100):0,cr=Math.round(canc/O.length*100),good=O.filter(o=>o.status!=='Cancelled'),aov=good.length?good.reduce((s,o)=>s+(+o.total||0),0)/good.length:0;
    const tp={};good.forEach(o=>(o.items||[]).forEach(i=>{tp[i.name]=(tp[i.name]||0)+(+i.qty||0);}));const top=Object.entries(tp).sort((a,b)=>b[1]-a[1]).slice(0,5);
    const pm={};good.forEach(o=>{const k=String(o.payMethod||o.payment||'COD').split(/[ (]/)[0]||'COD';pm[k]=(pm[k]||0)+1;});const pe=Object.entries(pm).sort((a,b)=>b[1]-a[1]),ps=pe.reduce((s,x)=>s+x[1],0)||1;
    const td=days[13],yd=days[12],dl=yd.n?Math.round((td.n-yd.n)/yd.n*100):null;
    w.innerHTML=`<div class="ox3-c ox3-t"><h4>📈 ${L('গত ১৪ দিনের অর্ডার','Orders, last 14 days')} <small data-no-i18n>· ${t14} ${L('টি','')}${dl==null?'':` · ${L('আজ','today')} ${dl>=0?'▲':'▼'} ${Math.abs(dl)}%`}</small></h4><div class="ox3-b" role="img" aria-label="${L('১৪ দিনের অর্ডার চার্ট','14-day orders chart')}">${days.map((x,i)=>`<div title="${x.k}: ${x.n} ${L('অর্ডার','orders')} · ${Math.round(x.r)}"><i class="${i===13?'on':''}" style="height:${x.n?Math.max(6,Math.round(x.n/mx*100)):2}%"></i><small data-no-i18n>${x.k.slice(8)}</small></div>`).join('')}</div></div>
    <div class="ox3-c ox3-k"><h4>🎯 ${L('পারফরম্যান্স','Performance')}</h4><div><small>${L('ডেলিভারি সফলতা','Fulfilled')}</small><b data-no-i18n>${fr}%</b></div><div><small>${L('বাতিলের হার','Cancelled')}</small><b class="${cr>20?'bad':''}" data-no-i18n>${cr}%</b></div><div><small>${L('গড় অর্ডার','Avg order')}</small><b data-no-i18n>${f(aov)}</b></div><div><small>${L('মোট অর্ডার','All orders')}</small><b>${O.length}</b></div></div>
    <div class="ox3-c"><h4>🏆 ${L('সেরা অর্ডারকৃত পণ্য','Top ordered')}</h4>${top.length?`<ol class="ds3-t">${top.map(([k,q])=>`<li><span>${E(k)}</span><b data-no-i18n>${q} ${L('পিস','pcs')}</b></li>`).join('')}</ol>`:'<p class="pf-n">—</p>'}</div>
    <div class="ox3-c"><h4>💳 ${L('পেমেন্ট পদ্ধতি','Payment methods')}</h4><div class="ds3-st">${pe.map((x,i)=>`<i style="flex:${x[1]};background:${COL[i%6]}"></i>`).join('')}</div><div class="ds3-lg">${pe.map((x,i)=>`<span><i style="background:${COL[i%6]}"></i>${E(x[0])} <b>${x[1]}</b> <small>${Math.round(x[1]/ps*100)}%</small></span>`).join('')}</div></div>`;
  }
  function rows(){
    document.querySelectorAll('#ordersBody tr').forEach(tr=>{
      if(tr.querySelector('.ox3-wa'))return;const m=tr.innerHTML.match(/viewOrder\('([^']+)'\)/);if(!m)return;const cell=tr.lastElementChild;if(!cell)return;
      cell.insertAdjacentHTML('afterbegin',`<button type="button" class="btn btn-whatsapp btn-sm ox3-wa" onclick="ox3Wa('${m[1]}')" title="${L('ক্রেতাকে WhatsApp আপডেট','WhatsApp update to customer')}" aria-label="WhatsApp">💬</button>`);
    });
  }
  const o=window.renderOrders;
  window.renderOrders=function(){const r=o.apply(this,arguments);try{panel();rows();}catch(e){console.error(e);}return r;};
})();
