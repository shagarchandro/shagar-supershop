/* ══ পারচেজ অর্ডার (v82) ══ */
const _poST={draft:['খসড়া','na'],sent:['পাঠানো হয়েছে','warn'],partial:['আংশিক এসেছে','warn'],received:['সম্পন্ন','ok'],cancelled:['বাতিল','bad']};
const _po={f:'open',lines:[]};
const _poGet=()=>_asLS('ss_pos_orders',[]);
const _poPut=v=>_asSv('ss_pos_orders',v);
const _poTot=o=>o.items.reduce((a,i)=>a+i.qty*i.cost,0);
function poSet(f){_po.f=f;asRender('purchase');}
function _poText(o){return `🛒 *${DB.settings.name||'SuperShop'}* — ক্রয় অর্ডার ${o.id}\n\nপ্রিয় ${o.supplier||'সাপ্লায়ার'},\nনিচের মালগুলো পাঠানোর অনুরোধ:\n\n`+o.items.map(i=>`• ${i.name} — ${i.qty} পিস`).join('\n')+(o.expected?`\n\n📅 প্রয়োজন: ${o.expected}`:'')+`\n\nধন্যবাদ 🙏`;}
function poNew(items){
  _po.lines=items||[];
  const sups=(DB.settings.suppliers||[]);
  openModal('নতুন পারচেজ অর্ডার',`<div class="two-col"><div class="form-group"><label>সাপ্লায়ার</label><input id="po_sup" list="po_sups" placeholder="নাম লিখুন বা বাছুন"><datalist id="po_sups">${sups.map(s=>`<option value="${_asE(s.name)}">`).join('')}</datalist></div><div class="form-group"><label>কবে লাগবে (ঐচ্ছিক)</label><input id="po_exp" type="date"></div></div>
  <div class="po-add"><select id="po_p"><option value="">— পণ্য বাছুন —</option>${DB.products.filter(p=>p.active!==false).map(p=>`<option value="${_asE(p.id)}">${_asE(p.name)} (স্টক ${p.stock})</option>`).join('')}</select><input id="po_q" type="number" min="1" value="10" aria-label="পরিমাণ"><button class="btn btn-ghost btn-sm" onclick="poAddLine()">＋ যোগ</button></div>
  ${typeof _roData==='function'?'<button class="btn btn-ghost btn-sm" style="margin:6px 0" onclick="poFromPlan()">📦 রিঅর্ডার পরিকল্পনা থেকে নিন</button>':''}
  <div id="po_lines"></div><div class="form-group"><label>নোট</label><input id="po_note" placeholder="ঐচ্ছিক"></div>`,
  `<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button><button class="btn btn-primary" onclick="poSave()">💾 অর্ডার সেভ</button>`);poLines();
}
function poLines(){const b=$('po_lines');if(!b)return;b.innerHTML=_po.lines.length?`<table class="as-tbl po-mini"><tbody>${_po.lines.map((l,i)=>`<tr><td>${_asE(l.name)}</td><td><input type="number" min="1" value="${l.qty}" onchange="_po.lines[${i}].qty=Math.max(1,+this.value||1);poLines()" style="width:70px"></td><td>${fmt(l.qty*l.cost)}</td><td><button class="btn btn-danger btn-sm" onclick="_po.lines.splice(${i},1);poLines()">✕</button></td></tr>`).join('')}</tbody></table><div class="po-sum">মোট আনুমানিক: <b>${fmt(_po.lines.reduce((a,l)=>a+l.qty*l.cost,0))}</b></div>`:'<p class="pf-n">এখনো কোনো পণ্য যোগ হয়নি</p>';}
function poAddLine(){const p=DB.products.find(x=>x.id===$('po_p').value),q=Math.max(1,+$('po_q').value||1);if(!p){toast('পণ্য বাছুন','warn');return;}const e=_po.lines.find(l=>l.pid===p.id);if(e)e.qty+=q;else _po.lines.push({pid:p.id,name:p.name,qty:q,cost:+p.cost||+p.price||0,got:0});poLines();}
function poFromPlan(){try{_roPick().forEach(x=>{if(!_po.lines.find(l=>l.pid===x.p.id))_po.lines.push({pid:x.p.id,name:x.p.name,qty:x.buy,cost:x.cost,got:0});});}catch(e){}if(!_po.lines.length)toast('কেনার মতো পণ্য নেই','info');poLines();}
function poSave(){
  if(!_po.lines.length){toast('অন্তত একটি পণ্য যোগ করুন','warn');return;}
  const L=_poGet(),o={id:'PO-'+String((L.reduce((m,x)=>Math.max(m,+x.id.slice(3)||0),0))+1).padStart(4,'0'),supplier:($('po_sup').value||'').trim(),date:today(),expected:$('po_exp').value||'',status:'draft',items:_po.lines.map(l=>({...l,got:0})),note:$('po_note').value||''};
  L.unshift(o);_poPut(L);closeModal();toast('অর্ডার '+o.id+' সেভ হয়েছে ✅','success');try{logActivity('🛒','পারচেজ অর্ডার',o.id+' · '+(o.supplier||'—'));}catch(e){}asRender('purchase');
}
function poStatus(id,s){const L=_poGet(),o=L.find(x=>x.id===id);if(!o)return;if(s==='cancelled'){confirm2('অর্ডারটি বাতিল করবেন?',()=>{o.status=s;_poPut(L);asRender('purchase');},'হ্যাঁ, বাতিল','btn-danger');return;}o.status=s;_poPut(L);asRender('purchase');}
function poSend(id){const o=_poGet().find(x=>x.id===id);if(!o)return;const sup=(DB.settings.suppliers||[]).find(s=>s.name===o.supplier),t=_poText(o);
  if(o.status==='draft')poStatus(id,'sent');
  if(sup&&sup.phone)window.open(`https://wa.me/${waNumber(sup.phone)}?text=${encodeURIComponent(t)}`,'_blank');
  else (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('বার্তা কপি হয়েছে ✅','success')).catch(()=>openModal('অর্ডারের বার্তা','<textarea readonly style="width:100%;height:200px">'+_asE(t)+'</textarea>',''));}
function poRecv(id){
  const o=_poGet().find(x=>x.id===id);if(!o)return;
  openModal('মাল গ্রহণ — '+o.id,`<p class="pf-n">যা এসেছে সেই সংখ্যা লিখুন। স্টক বাড়বে ও GRN রেকর্ড তৈরি হবে।</p><table class="as-tbl po-mini"><thead><tr><th>পণ্য</th><th>অর্ডার</th><th>আগে এসেছে</th><th>এখন এসেছে</th></tr></thead><tbody>${o.items.map((i,k)=>`<tr><td>${_asE(i.name)}</td><td>${i.qty}</td><td>${i.got||0}</td><td><input type="number" min="0" id="pr_${k}" value="${Math.max(0,i.qty-(i.got||0))}" style="width:80px"></td></tr>`).join('')}</tbody></table>`,
  `<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button><button class="btn btn-primary" onclick="poRecvSave('${id}')">✅ গ্রহণ করুন</button>`);
}
function poRecvSave(id){
  const L=_poGet(),o=L.find(x=>x.id===id);if(!o)return;const gi=[];
  o.items.forEach((i,k)=>{const n=Math.max(0,Math.floor(+$('pr_'+k).value||0));if(n>0){i.got=(i.got||0)+n;gi.push({pid:i.pid,name:i.name,qty:n,cost:i.cost});}});
  if(!gi.length){toast('কিছু লেখা হয়নি','warn');return;}
  gi.forEach(it=>{const p=DB.products.find(x=>x.id===it.pid);if(p){p.stock=(+p.stock||0)+it.qty;if(it.cost>0&&!p.cost)p.cost=it.cost;try{logStockMovement(it.pid,'in',it.qty,'PO '+o.id+' — '+(o.supplier||''));}catch(e){}}});
  save(KEYS.products,DB.products);
  const gid='GRN-'+Date.now().toString().slice(-8);if(!DB.settings.grns)DB.settings.grns=[];
  DB.settings.grns.unshift({id:gid,supplier:o.supplier||'অজানা',invoice:o.id,items:gi.map(i=>({...i,pid:i.pid})),note:'পারচেজ অর্ডার থেকে',date:today(),total:gi.reduce((a,i)=>a+i.qty*i.cost,0),paid:0});
  DB.settings.grns=DB.settings.grns.slice(0,100);save(KEYS.settings,DB.settings);
  o.status=o.items.every(i=>(i.got||0)>=i.qty)?'received':'partial';_poPut(L);closeModal();
  toast('মাল গ্রহণ হয়েছে, স্টক আপডেট ✅','success');try{logActivity('📥','পারচেজ গ্রহণ',o.id+' → '+gid);}catch(e){}asRender('purchase');
}
function poDel(id){confirm2('অর্ডারটি মুছে ফেলবেন?',()=>{_poPut(_poGet().filter(x=>x.id!==id));asRender('purchase');});}
function poExport(f){asExport(f,'purchase-orders','পারচেজ অর্ডার',[['অর্ডার','সাপ্লায়ার','তারিখ','অবস্থা','পণ্য','অর্ডার','এসেছে','দাম']].concat(_poGet().flatMap(o=>o.items.map(i=>[o.id,o.supplier,o.date,_poST[o.status][0],i.name,i.qty,i.got||0,i.cost]))));}
function _poRender(box){
  const all=_poGet(),open=all.filter(o=>['draft','sent','partial'].includes(o.status));
  const rows=all.filter(o=>_po.f==='all'||(_po.f==='open'?open.includes(o):o.status==='received'||o.status==='cancelled'));
  box.innerHTML=`<div class="toolbar">${asTabs([['open','চলমান'],['done','শেষ'],['all','সব']],_po.f,'poSet')}<div class="spacer"></div><button class="btn btn-primary btn-sm" onclick="poNew()">＋ নতুন অর্ডার</button><button class="btn btn-ghost btn-sm" onclick="poExport('csv')">CSV</button><button class="btn btn-ghost btn-sm" onclick="poExport('xlsx')">Excel</button></div>
  ${asCards([['চলমান অর্ডার',_asBn(open.length)+'টি'],['চলমানের মূল্য',fmt(open.reduce((a,o)=>a+_poTot(o),0))],['এই মাসে সম্পন্ন',_asBn(all.filter(o=>o.status==='received'&&o.date.slice(0,7)===today().slice(0,7)).length)+'টি'],['মোট অর্ডার',_asBn(all.length)+'টি']])}
  ${rows.length?`<div class="po-list">${rows.map(o=>{const s=_poST[o.status],got=o.items.reduce((a,i)=>a+(i.got||0),0),tot=o.items.reduce((a,i)=>a+i.qty,0),live=['draft','sent','partial'].includes(o.status),late=live&&o.expected&&o.expected<today();
    return `<div class="po-card"><div class="po-h"><b>${o.id}</b><span class="ro-b ${s[1]}">${s[0]}</span>${late?'<span class="ro-b bad">দেরি হচ্ছে</span>':''}<span class="po-d">${o.date}</span></div><div class="po-s">🏭 ${_asE(o.supplier||'সাপ্লায়ার ঠিক নেই')}${o.expected?' · প্রয়োজন '+o.expected:''}</div>
    <div class="po-it">${o.items.map(i=>`<span>${_asE(i.name)} ×${i.qty}${i.got?` <small>(এসেছে ${i.got})</small>`:''}</span>`).join('')}</div><div class="sr-bar"><i style="width:${tot?got/tot*100:0}%"></i></div>
    <div class="po-f"><b>${fmt(_poTot(o))}</b><div class="as-act">${live?`<button class="btn btn-ghost btn-sm" onclick="poSend('${o.id}')">📤 পাঠান</button><button class="btn btn-primary btn-sm" onclick="poRecv('${o.id}')">📥 মাল গ্রহণ</button><button class="btn btn-ghost btn-sm" onclick="poStatus('${o.id}','cancelled')">বাতিল</button>`:`<button class="btn btn-danger btn-sm" onclick="poDel('${o.id}')">🗑️</button>`}</div></div></div>`;}).join('')}</div>`:'<div class="sr-empty">কোনো অর্ডার নেই। "নতুন অর্ডার" চেপে শুরু করুন।</div>'}`;
}
asReg({id:'purchase',icon:'🛒',label:'পারচেজ অর্ডার',title:'পারচেজ অর্ডার',sub:'সাপ্লায়ারকে অর্ডার দিন, মাল এলে গ্রহণ করুন — স্টক ও GRN নিজে আপডেট হবে',after:'reorderplan',render:_poRender});
