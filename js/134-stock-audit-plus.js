/* ══ স্টক গণনা প্লাস (v107): ক্ষতি নথিভুক্ত, ক্ষতির রিপোর্ট, আজকের গণনা তালিকা, ব্লাইন্ড মোড, স্ক্যান উন্নতি, সংশোধন ফেরান ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const W='ss_waste',LC='ss_sa_last',TD='ss_sa_today',BL='ss_sa_blind';
  const REAS=['ক্ষতিগ্রস্ত/ভাঙা','মেয়াদোত্তীর্ণ','চুরি / হারানো','নমুনা / নিজে ব্যবহার','নষ্ট / পচে গেছে','অন্যান্য'];
  const rE={'ক্ষতিগ্রস্ত/ভাঙা':'Damaged/broken','মেয়াদোত্তীর্ণ':'Expired','চুরি / হারানো':'Theft / lost','নমুনা / নিজে ব্যবহার':'Sample / own use','নষ্ট / পচে গেছে':'Spoiled','অন্যান্য':'Other'};
  const rl=r=>en()?(rE[r]||r):r;
  const cost=p=>(+p.cost>0?+p.cost:+p.price)||0;
  const dt=iso=>new Date(iso).toLocaleDateString(en()?'en-GB':'bn-BD');
  const by=()=>(typeof currentStaff!=='undefined'&&currentStaff)?currentStaff.name:(DB.adminUser||'Owner');

  // ── আজকের গণনা তালিকা ও স্কোপ ফিল্টার ──
  let scope='';
  const last=()=>_asLS(LC,{});
  function todayList(){
    const t=today(),s=_asLS(TD,null);if(s&&s.d===t&&s.ids)return s.ids;
    const lc=last(),ids=DB.products.filter(p=>p.active!==false&&(+p.stock||0)>0).sort((a,b)=>((lc[a.id]||0)-(lc[b.id]||0))||((+b.stock*cost(b))-(+a.stock*cost(a)))).slice(0,20).map(p=>p.id);
    _asSv(TD,{d:t,ids});return ids;
  }
  const oRows=window._saRows;
  window._saRows=function(){
    let r=oRows.apply(this,arguments);const lc=last(),now=Date.now();
    if(scope==='today'){const s=new Set(todayList());r=r.filter(p=>s.has(p.id));}
    else if(scope==='never')r=r.filter(p=>!lc[p.id]&&p.active!==false);
    else if(scope==='old')r=r.filter(p=>p.active!==false&&lc[p.id]&&now-lc[p.id]>30*864e5);
    else if(scope==='top')r=r.filter(p=>p.active!==false).sort((a,b)=>(+b.stock*cost(b))-(+a.stock*cost(a))).slice(0,50);
    return r;
  };
  window.sa2Scope=function(v){scope=v;saRender();};
  window.sa2Blind=function(on){try{localStorage.setItem(BL,on?'1':'0');}catch(e){}$('page-stockaudit').classList.toggle('sa-blind',on);};

  // গণনা সময় মনে রাখা
  const oc=window.saCount;
  window.saCount=function(pid,v){const r=oc.apply(this,arguments);try{if(v!==''&&!isNaN(+v)){const l=last();l[pid]=Date.now();_asSv(LC,l);}}catch(e){}return r;};

  // ── উন্নত স্ক্যান ──
  window.saScan=function(inp){
    let raw=String(inp.value||'').trim();inp.value='';if(!raw)return;let q=1;
    let p=findProductByBarcode(raw);
    if(!p){const m=raw.match(/^(\d{1,4})\s*[*×xX]\s*(.+)$/);if(m&&(p=findProductByBarcode(m[2])))q=+m[1];}
    if(!p){try{playBeep(false);}catch(e){}toast(L('এই বারকোডের পণ্য নেই','No product with this barcode')+': '+raw,'warn');inp.focus();return;}
    _sa.draft.c[p.id]=(+_sa.draft.c[p.id]||0)+q;_saSv('ss_audit_draft',_sa.draft);const l=last();l[p.id]=Date.now();_asSv(LC,l);
    _sa.q='';_sa.cat='';$('saSearch').value='';$('saCat').value='';saRender();
    const tr=document.querySelector(`#saBody tr[data-id="${CSS.escape(p.id)}"]`);if(tr){tr.scrollIntoView({block:'center'});tr.classList.add('sa-flash');setTimeout(()=>tr.classList.remove('sa-flash'),900);}
    try{playBeep(true);}catch(e){}toast(`${p.name}: ${L('গণনা','count')} ${_sa.draft.c[p.id]}`);inp.focus();
  };

  // ── ক্ষতি নথিভুক্ত ──
  window.sa2Waste=function(pid){
    const opts=DB.products.filter(p=>p.active!==false).map(p=>`<option value="${_esc(p.id)}" ${p.id===pid?'selected':''}>${_esc(p.name)} (${+p.stock||0})</option>`).join('');
    openModal('🗑️ '+L('ক্ষতি নথিভুক্ত করুন','Record a write-off'),`<div class="form-group"><label>${L('পণ্য','Product')}</label><select id="sw_p" style="width:100%" onchange="sa2WP()">${opts}</select></div>
      <div class="two-col"><div class="form-group"><label>${L('পরিমাণ','Quantity')}</label><input id="sw_q" type="number" min="0.01" step="any" value="1" oninput="sa2WP()"></div><div class="form-group"><label>${L('কারণ','Reason')}</label><select id="sw_r">${REAS.map(r=>`<option value="${r}">${rl(r)}</option>`).join('')}</select></div></div>
      <div class="form-group"><label>${L('নোট (ঐচ্ছিক)','Note (optional)')}</label><input id="sw_n"></div><div id="sw_v" class="pf-n"></div>`,
      `<button class="btn btn-ghost" onclick="closeModal()">${L('বাতিল','Cancel')}</button><button class="btn btn-danger" onclick="sa2WasteGo()">${L('নথিভুক্ত করুন','Record')}</button>`);
    sa2WP();
  };
  window.sa2WP=function(){const p=DB.products.find(x=>x.id===$('sw_p').value),q=+$('sw_q').value||0;if($('sw_v'))$('sw_v').innerHTML=p?`${L('মূল্য (ক্রয়দামে)','Value (at cost)')}: <b>${fmt(q*cost(p))}</b> · ${L('স্টক হবে','Stock becomes')} ${(+p.stock||0)-q}${q>(+p.stock||0)?` <span class="sa-neg">⚠ ${L('স্টকের বেশি','exceeds stock')}</span>`:''}`:'';};
  window.sa2WasteGo=function(){
    const p=DB.products.find(x=>x.id===$('sw_p').value),q=+$('sw_q').value;
    if(!p||!(q>0)){toast(L('পণ্য ও পরিমাণ দিন','Select product and quantity'),'warn');return;}
    if(q>(+p.stock||0)){toast(L('স্টকের চেয়ে বেশি লেখা যাবে না','Cannot exceed current stock'),'warn');return;}
    const r=$('sw_r').value,n=$('sw_n').value.trim();
    p.stock=+(((+p.stock||0)-q).toFixed(3));
    try{logStockMovement(p.id,'out',q,'ক্ষতি: '+r+(n?' — '+n:''));}catch(e){}
    const w=_asLS(W,[]);w.unshift({id:'w'+Date.now().toString(36),t:new Date().toISOString(),pid:p.id,name:p.name,qty:q,cost:cost(p),reason:r,note:n,by:by()});_asSv(W,w.slice(0,1000));
    save(KEYS.products,DB.products);try{logActivity('🗑️','ক্ষতি নথিভুক্ত',`${p.name} ×${q} — ${r}`);}catch(e){}
    closeModal();saRender();toast(L('ক্ষতি নথিভুক্ত হয়েছে','Write-off recorded'),'success');
  };

  // ── ক্ষতির রিপোর্ট ──
  let per='month';
  window.sa2Per=v=>{per=v;sa2Report(true);};
  function entries(){
    const lim=per==='month'?new Date(new Date().getFullYear(),new Date().getMonth(),1).getTime():per==='30'?Date.now()-30*864e5:0,E=[];
    _asLS(W,[]).forEach(w=>{const t=new Date(w.t).getTime();if(t>=lim)E.push({t,name:w.name,qty:w.qty,val:w.qty*w.cost,reason:w.reason,src:'w'});});
    _asLS('ss_audits',[]).forEach(a=>{const t=new Date(a.time).getTime();if(t>=lim)(a.rows||[]).forEach(r=>{if(r.diff<0)E.push({t,name:r.name,qty:-r.diff,val:-r.diff*r.cost,reason:r.reason||'অন্যান্য',src:'a'});});});
    return E;
  }
  window.sa2Report=function(keep){
    const E=entries(),tot=E.reduce((s,e)=>s+e.val,0),byR={},byP={},byM={};
    E.forEach(e=>{byR[e.reason]=(byR[e.reason]||0)+e.val;const p=byP[e.name]||(byP[e.name]={v:0,q:0});p.v+=e.val;p.q+=e.qty;const k=new Date(e.t).toISOString().slice(0,7);byM[k]=(byM[k]||0)+e.val;});
    const rs=Object.entries(byR).sort((a,b)=>b[1]-a[1]),ps=Object.entries(byP).sort((a,b)=>b[1].v-a[1].v).slice(0,6),ms=Object.entries(byM).sort().slice(-6);
    const mx=Math.max(1,...rs.map(x=>x[1])),mm=Math.max(1,...ms.map(x=>x[1]));
    const sel=`<div class="dc-rg" role="group">${[['month',L('এই মাস','This month')],['30',L('৩০ দিন','30 days')],['all',L('সব','All')]].map(([v,l])=>`<button type="button" class="${per===v?'on':''}" onclick="sa2Per('${v}')">${l}</button>`).join('')}</div>`;
    const html=`${sel}<div class="sa2-k"><div><small>${L('মোট ক্ষতি (ক্রয়দামে)','Total loss (at cost)')}</small><b class="sa-neg" data-no-i18n>${fmt(tot)}</b></div><div><small>${L('এন্ট্রি','Entries')}</small><b>${E.length}</b></div><div><small>${L('বিক্রয়ের তুলনায়','Vs. sales')}</small><b data-no-i18n>${(()=>{const lim=per==='month'?localMonth():'';const s=(DB.sales||[]).filter(x=>per==='all'||(per==='month'?localMonth(x.time)===lim:Date.now()-new Date(x.time)<=30*864e5)).reduce((a,x)=>a+(+x.total||0),0);return s>0?(tot/s*100).toFixed(2)+'%':'—';})()}</b></div></div>
      ${E.length?`<h4 class="st-h">${L('কারণ অনুযায়ী','By reason')}</h4>${rs.map(([k,v])=>`<div class="sa2-r"><span data-no-i18n>${_esc(rl(k))}</span><div class="cx2-bar"><span style="width:${v/mx*100}%"></span></div><b data-no-i18n>${fmt(v)}</b></div>`).join('')}
      <h4 class="st-h">${L('সবচেয়ে বেশি ক্ষতির পণ্য','Top loss products')}</h4><div class="tbl-wrap"><table class="tbl" data-no-i18n><tbody>${ps.map(([n,x])=>`<tr><td>${_esc(n)}</td><td>${x.q}</td><td>${fmt(x.v)}</td></tr>`).join('')}</tbody></table></div>
      ${ms.length>1?`<h4 class="st-h">${L('মাসভিত্তিক','By month')}</h4><div class="sa2-m">${ms.map(([k,v])=>`<div title="${k}: ${fmt(v)}"><span style="height:${Math.max(4,v/mm*60)}px"></span><small>${k.slice(5)}</small></div>`).join('')}</div>`:''}`:`<p class="pf-n">${L('এই সময়ে কোনো ক্ষতি নথিভুক্ত নেই।','No losses recorded in this period.')}</p>`}
      <p class="pf-n">${L('ক্ষতি = সরাসরি নথিভুক্ত ক্ষতি + স্টক গণনায় ঘাটতি।','Loss = recorded write-offs + audit shortfalls.')}</p>`;
    if(keep===true&&$('modalBox').classList.contains('sa2-modal')){$('modalBody').innerHTML=html;return;}
    openModal('📉 '+L('ক্ষতির রিপোর্ট','Loss report'),html,`<button class="btn btn-ghost" onclick="closeModal()">${L('বন্ধ','Close')}</button><button class="btn btn-ghost" onclick="sa2Exp()">📥 Excel</button>`);$('modalBox').classList.add('sa2-modal');
  };
  window.sa2Exp=function(){
    const E=entries().sort((a,b)=>b.t-a.t);if(!E.length){toast(L('কিছু নেই','Nothing to export'),'warn');return;}
    _exportRows([[L('তারিখ','Date'),L('পণ্য','Product'),L('পরিমাণ','Qty'),L('মূল্য','Value'),L('কারণ','Reason'),L('উৎস','Source')],...E.map(e=>[dt(e.t),e.name,e.qty,+e.val.toFixed(2),rl(e.reason),e.src==='w'?L('সরাসরি','Direct'):L('গণনা','Audit')])],{file:'loss-report',title:L('ক্ষতির রিপোর্ট','Loss report')});
  };
  const oc2=window.closeModal;window.closeModal=function(){const r=oc2.apply(this,arguments);try{$('modalBox').classList.remove('sa2-modal');}catch(e){}return r;};

  // ── শেষ সংশোধন ফেরান ──
  window.sa2Undo=function(){
    const H=_asLS('ss_audits',[]),a=H.find(x=>!x.undone);if(!a){toast(L('ফেরানোর মতো সংশোধন নেই','Nothing to undo'),'info');return;}
    confirm2(L(`${dt(a.time)}-এর সংশোধন ফেরাবেন? (${a.rows.length}টি পণ্য আগের সিস্টেম স্টকে ফিরবে — যেগুলোর স্টক এর মধ্যে বদলেছে সেগুলো বাদ)`,`Undo the ${dt(a.time)} correction? (${a.rows.length} products return to previous stock; ones changed since are skipped)`),()=>{
      let n=0,sk=0;a.rows.forEach(r=>{const p=DB.products.find(x=>x.id===r.pid);if(p&&(+p.stock||0)===+r.cnt){p.stock=r.sys;n++;}else sk++;});
      a.undone=true;_asSv('ss_audits',H);save(KEYS.products,DB.products);try{logActivity('↩️','স্টক গণনা সংশোধন ফেরানো',`${n}টি ফেরানো, ${sk}টি বাদ`);}catch(e){}
      saRender();toast(L(`${n}টি ফেরানো হয়েছে${sk?`, ${sk}টি বাদ`:''}`,`${n} restored${sk?`, ${sk} skipped`:''}`),'success');
    },L('হ্যাঁ, ফেরান','Yes, undo'),'btn-warn');
  };

  // ── টুলবারে বাটন ও স্কোপ ──
  function decorate(){
    const pg=$('page-stockaudit'),bar=pg&&pg.querySelector('.sa-bar');if(!bar||bar.querySelector('.sa2'))return;
    let bl=false;try{bl=localStorage.getItem(BL)==='1';}catch(e){}pg.classList.toggle('sa-blind',bl);
    const sp=bar.querySelector('.spacer');
    sp.insertAdjacentHTML('beforebegin',`<select class="sa2" onchange="sa2Scope(this.value)" aria-label="${L('গণনার তালিকা','Count list')}"><option value="">${L('সব পণ্য','All products')}</option><option value="today">${L('📅 আজকের গণনা তালিকা (২০টি)','📅 Today\'s count list (20)')}</option><option value="never">${L('কখনো গণনা হয়নি','Never counted')}</option><option value="old">${L('৩০+ দিন আগে গণনা','Counted 30+ days ago')}</option><option value="top">${L('বেশি মূল্যের ৫০টি','Top 50 by value')}</option></select><label class="sa-chk sa2"><input type="checkbox" ${bl?'checked':''} onchange="sa2Blind(this.checked)"> ${L('ব্লাইন্ড মোড','Blind mode')}</label>`);
    sp.insertAdjacentHTML('afterend',`<button class="btn btn-warn btn-sm sa2" onclick="sa2Waste()">🗑️ ${L('ক্ষতি নথিভুক্ত','Write-off')}</button><button class="btn btn-ghost btn-sm sa2" onclick="sa2Report()">📉 ${L('ক্ষতির রিপোর্ট','Loss report')}</button><button class="btn btn-ghost btn-sm sa2" onclick="sa2Undo()">↩ ${L('শেষ সংশোধন ফেরান','Undo last fix')}</button>`);
  }
  const o=window.saRender;window.saRender=function(){const r=o.apply(this,arguments);try{decorate();}catch(e){console.error(e);}return r;};
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"ক্ষতির রিপোর্ট":"Loss report"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
