/* ══ কুপন কেন্দ্র (v82) ══ */
function _cpState(c){
  if(c.off)return ['বন্ধ','na'];
  if(c.expiry&&new Date(c.expiry+'T23:59:59')<new Date())return ['মেয়াদ শেষ','bad'];
  if(c.limit>0&&(c.used||0)>=c.limit)return ['সীমা শেষ','bad'];
  if(c.expiry&&(new Date(c.expiry+'T23:59:59')-Date.now())<3*864e5)return ['শিগগির শেষ','warn'];
  return ['সক্রিয়','ok'];
}
const _cp={f:'all'};
function cpSet(f){_cp.f=f;asRender('coupons');}
function cpToggle(i){const c=DB.settings.coupons[i];c.off=!c.off;save(KEYS.settings,DB.settings);toast(c.off?'কুপন বন্ধ করা হয়েছে':'কুপন চালু হয়েছে','success');asRender('coupons');}
function cpCopy(i){const c=DB.settings.coupons[i],t=`🎟️ ${(DB.settings.name||'SuperShop')} — কুপন কোড: ${c.code}\n${c.type==='pct'?c.value+'% ছাড়':'৳'+c.value+' ছাড়'}${c.expiry?' · মেয়াদ: '+c.expiry:''}\nকেনাকাটায় এই কোডটি দিন!`;
  (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('কুপনের বার্তা কপি হয়েছে ✅','success')).catch(()=>openModal('কুপনের বার্তা','<textarea readonly style="width:100%;height:120px">'+_asE(t)+'</textarea>',''));}
function cpDup(i){const c={...DB.settings.coupons[i]};c.code=c.code+'-'+Math.floor(Math.random()*90+10);c.used=0;delete c.off;DB.settings.coupons.push(c);save(KEYS.settings,DB.settings);toast('কপি তৈরি হয়েছে','success');asRender('coupons');}
function cpBatch(){
  openModal('একসাথে কয়েকটি কুপন',`<div class="two-col"><div class="form-group"><label>কোডের শুরু</label><input id="cb_pre" value="SAVE" style="text-transform:uppercase"></div><div class="form-group"><label>কয়টি (সর্বোচ্চ ৫০)</label><input id="cb_n" type="number" min="1" max="50" value="5"></div></div>
  <div class="two-col"><div class="form-group"><label>ছাড়</label><input id="cb_v" type="number" min="1" value="10"></div><div class="form-group"><label>ধরন</label><select id="cb_t"><option value="pct">% শতাংশ</option><option value="flat">৳ নির্দিষ্ট</option></select></div></div>
  <div class="two-col"><div class="form-group"><label>প্রতি কোডে ব্যবহার সীমা</label><input id="cb_l" type="number" min="0" value="1"></div><div class="form-group"><label>মেয়াদ (ঐচ্ছিক)</label><input id="cb_e" type="date"></div></div>`,
  `<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button><button class="btn btn-primary" onclick="cpBatchSave()">তৈরি করুন</button>`);
}
function cpBatchSave(){
  const pre=($('cb_pre').value||'SAVE').toUpperCase().replace(/[^A-Z0-9]/g,''),n=Math.min(50,Math.max(1,+$('cb_n').value||1)),v=+$('cb_v').value;
  if(!(v>0)){toast('ছাড়ের পরিমাণ দিন','warn');return;}
  if($('cb_t').value==='pct'&&v>100){toast('শতাংশ ১০০ এর বেশি হতে পারে না','warn');return;}
  const have=new Set(DB.settings.coupons.map(c=>c.code));let made=0;
  while(made<n){const code=pre+Math.random().toString(36).slice(2,6).toUpperCase();if(have.has(code))continue;have.add(code);DB.settings.coupons.push({code,value:v,type:$('cb_t').value,limit:+$('cb_l').value||0,expiry:$('cb_e').value||'',used:0});made++;}
  save(KEYS.settings,DB.settings);closeModal();toast(_asBn(n)+'টি কুপন তৈরি হয়েছে ✅','success');try{logActivity('🎟️','কুপন ব্যাচ',n+'টি ('+pre+')');}catch(e){}asRender('coupons');
}
function cpExport(f){asExport(f,'coupons','কুপন',[['কোড','ছাড়','ধরন','সীমা','ব্যবহার','মেয়াদ','অবস্থা']].concat((DB.settings.coupons||[]).map(c=>[c.code,c.value,c.type==='pct'?'%':'৳',c.limit||'সীমাহীন',c.used||0,c.expiry||'',_cpState(c)[0]])));}
function _cpRender(box){
  const all=DB.settings.coupons||[],st=all.map(_cpState),cnt=l=>st.filter(s=>s[0]===l).length;
  const rows=all.map((c,i)=>({c,i,s:st[i]})).filter(x=>_cp.f==='all'||(_cp.f==='ok'?x.s[1]==='ok'||x.s[1]==='warn':x.s[1]==='bad'||x.s[1]==='na'));
  box.innerHTML=`<div class="toolbar">${asTabs([['all','সব'],['ok','চালু'],['dead','শেষ/বন্ধ']],_cp.f,'cpSet')}<div class="spacer"></div><button class="btn btn-primary btn-sm" onclick="openCouponModal(null)">＋ নতুন কুপন</button><button class="btn btn-ghost btn-sm" onclick="cpBatch()">⚡ ব্যাচ তৈরি</button><button class="btn btn-ghost btn-sm" onclick="cpExport('csv')">CSV</button><button class="btn btn-ghost btn-sm" onclick="cpExport('xlsx')">Excel</button></div>
  ${asCards([['মোট কুপন',_asBn(all.length)+'টি'],['চালু',_asBn(cnt('সক্রিয়')+cnt('শিগগির শেষ'))+'টি'],['শেষ / বন্ধ',_asBn(all.length-cnt('সক্রিয়')-cnt('শিগগির শেষ'))+'টি'],['মোট ব্যবহার',_asBn(all.reduce((a,c)=>a+(c.used||0),0))+' বার']])}
  ${rows.length?`<div class="table-wrap"><table class="as-tbl"><thead><tr><th>কোড</th><th>ছাড়</th><th>ব্যবহার</th><th>মেয়াদ</th><th>অবস্থা</th><th></th></tr></thead><tbody>${rows.map(({c,i,s})=>`<tr><td data-l="কোড"><b class="as-code">${_asE(c.code)}</b></td><td data-l="ছাড়">${c.type==='pct'?_asBn(c.value)+'%':fmt(c.value)}</td><td data-l="ব্যবহার">${_asBn(c.used||0)}${c.limit>0?' / '+_asBn(c.limit):' / ∞'}${c.limit>0?`<div class="sr-bar"><i style="width:${Math.min(100,(c.used||0)/c.limit*100)}%"></i></div>`:''}</td><td data-l="মেয়াদ">${c.expiry||'—'}</td><td data-l="অবস্থা"><span class="ro-b ${s[1]}">${s[0]}</span></td><td class="as-act"><button class="btn btn-ghost btn-sm" onclick="cpToggle(${i})" title="${c.off?'চালু করুন':'বন্ধ করুন'}">${c.off?'▶️':'⏸️'}</button><button class="btn btn-ghost btn-sm" onclick="cpCopy(${i})" title="বার্তা কপি">📋</button><button class="btn btn-ghost btn-sm" onclick="cpDup(${i})" title="কপি তৈরি">⧉</button><button class="btn btn-warn btn-sm" onclick="openCouponModal(${i})">✏️</button><button class="btn btn-danger btn-sm" onclick="deleteCoupon(${i})">🗑️</button></td></tr>`).join('')}</tbody></table></div>`:'<div class="sr-empty">কোনো কুপন নেই। উপরের "নতুন কুপন" চাপুন।</div>'}`;
}
/* বন্ধ কুপন POS-এ কাজ করবে না + সেভ/মোছার পর পেজ রিফ্রেশ */
(function(){
  const a=window.applyCoupon;if(a)window.applyCoupon=function(){const code=(($('couponInput')||{}).value||'').trim().toUpperCase(),c=(DB.settings.coupons||[]).find(x=>x.code===code);
    if(c&&c.off){const m=$('couponMsg');if(m){m.textContent='❌ কুপনটি বন্ধ আছে';m.style.color='var(--danger)';}window._appliedCoupon=null;try{updatePosTotals();}catch(e){}return;}return a.apply(this,arguments);};
  ['saveCoupon','deleteCoupon'].forEach(n=>{const o=window[n];if(!o)return;window[n]=function(){const r=o.apply(this,arguments);setTimeout(()=>{if($('page-coupons')&&$('page-coupons').classList.contains('active'))asRender('coupons');},50);return r;};});
})();
asReg({id:'coupons',icon:'🎟️',label:'কুপন কেন্দ্র',title:'কুপন কেন্দ্র',sub:'ছাড়ের কুপন বানান, চালু-বন্ধ করুন ও কতবার ব্যবহার হলো দেখুন',after:'profit',render:_cpRender});
