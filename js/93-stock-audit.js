/* ══ স্টক গণনা ও ক্ষতি (v78) — নতুন অ্যাডমিন পেজ ══ */
const _saLS=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const _saSv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const _saE=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const _SA_REASONS=['গণনায় ভুল ছিল','ক্ষতিগ্রস্ত','মেয়াদোত্তীর্ণ','চুরি / হারানো','নমুনা / নিজে ব্যবহার','অন্যান্য'];
const _sa={q:'',cat:'',diffOnly:false,draft:_saLS('ss_audit_draft',{c:{},r:{}})};
function _saPage(){
  if($('page-stockaudit'))return;
  const ref=$('page-activity');if(!ref)return;
  ref.insertAdjacentHTML('beforebegin',`<div class="page" id="page-stockaudit">
    <div class="page-header"><h2>📋 স্টক গণনা ও ক্ষতি</h2><p>দোকানের আসল মালের সঙ্গে সিস্টেমের স্টক মিলিয়ে নিন · মূল্য ক্রয়দাম অনুযায়ী (ক্রয়দাম না থাকলে বিক্রয়দাম)</p></div>
    <div class="sa-cards" id="saCards"></div>
    <div class="toolbar sa-bar">
      <input id="saSearch" type="search" placeholder="🔍 পণ্য খুঁজুন…" oninput="saSet('q',this.value)" aria-label="পণ্য খুঁজুন">
      <select id="saCat" onchange="saSet('cat',this.value)" aria-label="ক্যাটাগরি"></select>
      <input id="saScan" class="sa-scan" placeholder="📷 বারকোড স্ক্যান করুন (+১)" onkeydown="if(event.key==='Enter'){saScan(this);}" aria-label="বারকোড স্ক্যান" autocomplete="off">
      <label class="sa-chk"><input type="checkbox" id="saDiff" onchange="saSet('diffOnly',this.checked)"> শুধু পার্থক্য</label>
      <div class="spacer"></div>
      <button class="btn btn-ghost btn-sm" onclick="saFill()" title="গণনা না করা সব পণ্যে সিস্টেম স্টক বসান">⚡ বাকিগুলো মিলেছে ধরুন</button>
      <button class="btn btn-ghost btn-sm" onclick="saHistory()">🕘 ইতিহাস</button>
      <button class="btn btn-ghost btn-sm" onclick="saExport('csv')">CSV</button>
      <button class="btn btn-ghost btn-sm" onclick="saExport('xlsx')">Excel</button>
      <button class="btn btn-danger btn-sm" onclick="saReset()">↺ মুছে নতুন করুন</button>
      <button class="btn btn-primary btn-sm" id="saApply" onclick="saApply()">✅ সংশোধন প্রয়োগ করুন</button>
    </div>
    <div class="table-wrap"><table class="sa-table"><thead><tr><th>পণ্য</th><th>সিস্টেম স্টক</th><th>গণনা</th><th>পার্থক্য</th><th>মূল্য</th><th>কারণ</th></tr></thead><tbody id="saBody"></tbody></table></div>
  </div>`);
}
function _saMenu(){
  if(document.querySelector('[data-label="স্টক গণনা"]'))return;
  const ref=document.querySelector('#sidebar [onclick*="\'categories\'"]');if(!ref)return;
  ref.insertAdjacentHTML('afterend','<button class="sidebar-item" onclick="showPage(\'stockaudit\',this)" data-label="স্টক গণনা"><span class="icon">📋</span> স্টক গণনা ও ক্ষতি</button>');
  try{refreshAdminIcons();}catch(e){}
}
function _saPerm(){try{['cashier','pos'].forEach(r=>{const a=ROLE_PERMISSIONS[r]&&ROLE_PERMISSIONS[r].hideSidebarPages;if(a&&!a.includes('stockaudit'))a.push('stockaudit');});}catch(e){}}
function _saCost(p){return +p.cost||+p.price||0;}
function _saRows(){
  const q=_sa.q.trim().toLowerCase();
  return DB.products.filter(p=>(!_sa.cat||p.cat===_sa.cat)&&(!q||(p.name+' '+(p.barcode||'')).toLowerCase().includes(q)));
}
function _saDiff(p){const c=_sa.draft.c[p.id];return c===undefined||c===''?null:(+c)-(+p.stock||0);}
function saRender(){
  _saPage();const body=$('saBody');if(!body)return;
  const cs=$('saCat');if(cs&&cs.dataset.n!==String(DB.cats.length)){cs.dataset.n=DB.cats.length;cs.innerHTML='<option value="">সব ক্যাটাগরি</option>'+DB.cats.map(c=>`<option value="${_saE(c.id)}">${_saE(c.name)}</option>`).join('');cs.value=_sa.cat;}
  let rows=_saRows();if(_sa.diffOnly)rows=rows.filter(p=>{const d=_saDiff(p);return d!==null&&d!==0;});
  body.innerHTML=rows.length?rows.map(p=>{
    const d=_saDiff(p),c=_sa.draft.c[p.id];
    return `<tr data-id="${_saE(p.id)}" class="${d===null?'':d===0?'sa-ok':'sa-bad'}"><td data-l="পণ্য"><b>${_saE(p.icon||'📦')} ${_saE(p.name)}</b><small>${_saE((DB.cats.find(x=>x.id===p.cat)||{}).name||'')}${p.barcode?' · '+_saE(p.barcode):''}</small></td>
    <td data-l="সিস্টেম">${+p.stock||0} <small>${_saE(p.unit||'')}</small></td>
    <td data-l="গণনা"><input type="number" min="0" step="any" inputmode="decimal" class="sa-in" value="${c===undefined?'':c}" oninput="saCount('${_saE(p.id)}',this.value)" aria-label="${_saE(p.name)} গণনা"></td>
    <td data-l="পার্থক্য" class="sa-d">${_saDiffHtml(d)}</td><td data-l="মূল্য" class="sa-v">${_saValHtml(p,d)}</td>
    <td data-l="কারণ"><select class="sa-rs" onchange="saReason('${_saE(p.id)}',this.value)" ${d===null||d===0?'disabled':''}>${_SA_REASONS.map(r=>`<option ${(_sa.draft.r[p.id]||_SA_REASONS[0])===r?'selected':''}>${r}</option>`).join('')}</select></td></tr>`;}).join(''):'<tr><td colspan="6" style="text-align:center;padding:30px;color:var(--text2)">কোনো পণ্য নেই</td></tr>';
  saSummary();
}
function _saDiffHtml(d){return d===null?'<span class="sa-na">—</span>':d===0?'<span class="sa-m">✓ মিলেছে</span>':`<b class="${d<0?'sa-neg':'sa-pos'}">${d>0?'+':''}${+d.toFixed(2)}</b>`;}
function _saValHtml(p,d){return d===null||d===0?'':`<span class="${d<0?'sa-neg':'sa-pos'}">${d<0?'−':'+'}${fmt(Math.abs(d)*_saCost(p))}</span>`;}
function saSummary(){
  let counted=0,bad=0,loss=0,gain=0;
  DB.products.forEach(p=>{const d=_saDiff(p);if(d===null)return;counted++;if(d!==0){bad++;if(d<0)loss+=-d*_saCost(p);else gain+=d*_saCost(p);}});
  const t=DB.products.length;
  $('saCards').innerHTML=`<div class="sa-c"><small>গণনা হয়েছে</small><b>${counted}/${t}</b><i style="--p:${t?Math.round(counted/t*100):0}%"></i></div><div class="sa-c ${bad?'bad':''}"><small>মেলেনি</small><b>${bad}টি</b></div><div class="sa-c ${loss?'bad':''}"><small>ঘাটতির মূল্য (ক্ষতি)</small><b>${fmt(loss)}</b></div><div class="sa-c"><small>উদ্বৃত্তের মূল্য</small><b>${fmt(gain)}</b></div>`;
  const b=$('saApply');if(b){b.disabled=!bad;b.textContent=bad?`✅ ${bad}টি সংশোধন প্রয়োগ করুন`:'✅ সংশোধন প্রয়োগ করুন';}
}
function _saUpdRow(pid){
  const p=DB.products.find(x=>x.id===pid),tr=document.querySelector(`#saBody tr[data-id="${CSS.escape(pid)}"]`);if(!p||!tr)return;
  const d=_saDiff(p);tr.className=d===null?'':d===0?'sa-ok':'sa-bad';
  tr.querySelector('.sa-d').innerHTML=_saDiffHtml(d);tr.querySelector('.sa-v').innerHTML=_saValHtml(p,d);tr.querySelector('.sa-rs').disabled=d===null||d===0;
}
function saCount(pid,v){if(v===''||isNaN(+v))delete _sa.draft.c[pid];else _sa.draft.c[pid]=Math.max(0,+v);_saSv('ss_audit_draft',_sa.draft);_saUpdRow(pid);saSummary();}
function saReason(pid,r){_sa.draft.r[pid]=r;_saSv('ss_audit_draft',_sa.draft);}
function saSet(k,v){_sa[k]=v;saRender();}
function saFill(){let n=0;_saRows().forEach(p=>{if(_sa.draft.c[p.id]===undefined){_sa.draft.c[p.id]=+p.stock||0;n++;}});_saSv('ss_audit_draft',_sa.draft);saRender();toast(`${n}টি পণ্যে সিস্টেম স্টক বসানো হয়েছে`);}
function saScan(inp){
  const code=inp.value.trim();inp.value='';if(!code)return;
  const p=DB.products.find(x=>(x.barcode||'')===code||x.id===code);
  if(!p){toast('এই বারকোডের পণ্য নেই','warn');return;}
  _sa.draft.c[p.id]=(+_sa.draft.c[p.id]||0)+1;_saSv('ss_audit_draft',_sa.draft);
  _sa.q='';_sa.cat='';$('saSearch').value='';$('saCat').value='';saRender();
  const tr=document.querySelector(`#saBody tr[data-id="${CSS.escape(p.id)}"]`);if(tr){tr.scrollIntoView({block:'center'});tr.classList.add('sa-flash');setTimeout(()=>tr.classList.remove('sa-flash'),900);}
  toast(`${p.name}: গণনা ${_sa.draft.c[p.id]}`);inp.focus();
}
function saReset(){if(!Object.keys(_sa.draft.c).length)return;confirm2('সব গণনা মুছে নতুন করে শুরু করবেন? (স্টকে কোনো পরিবর্তন হবে না)',()=>{_sa.draft={c:{},r:{}};_saSv('ss_audit_draft',_sa.draft);saRender();});}
function saApply(){
  const ch=DB.products.map(p=>({p,d:_saDiff(p)})).filter(x=>x.d!==null&&x.d!==0);if(!ch.length){toast('কোনো পার্থক্য নেই','warn');return;}
  const loss=ch.filter(x=>x.d<0).reduce((s,x)=>s-x.d*_saCost(x.p),0),gain=ch.filter(x=>x.d>0).reduce((s,x)=>s+x.d*_saCost(x.p),0);
  confirm2(`${ch.length}টি পণ্যের স্টক বদলে আসল গণনা অনুযায়ী করা হবে।\nঘাটতি: ${fmt(loss)} · উদ্বৃত্ত: ${fmt(gain)}`,()=>{
    const A={id:'sa'+Date.now().toString(36),time:new Date().toISOString(),by:(typeof currentStaff!=='undefined'&&currentStaff)?currentStaff.name:(DB.adminUser||'Owner'),loss,gain,counted:Object.keys(_sa.draft.c).length,
      rows:ch.map(x=>({pid:x.p.id,name:x.p.name,sys:+x.p.stock||0,cnt:+_sa.draft.c[x.p.id],diff:x.d,cost:_saCost(x.p),reason:_sa.draft.r[x.p.id]||_SA_REASONS[0]}))};
    ch.forEach(x=>{const p=DB.products.find(y=>y.id===x.p.id);if(p)p.stock=+_sa.draft.c[x.p.id];});
    save(KEYS.products,DB.products);
    const H=_saLS('ss_audits',[]);H.unshift(A);_saSv('ss_audits',H.slice(0,40));
    _sa.draft={c:{},r:{}};_saSv('ss_audit_draft',_sa.draft);
    try{logActivity('📋','স্টক গণনা প্রয়োগ',`${ch.length}টি পণ্য · ঘাটতি ${fmt(loss)}`);if(loss>=1000)addNotif('📋 স্টক ঘাটতি',`গণনায় ${fmt(loss)} মূল্যের ঘাটতি পাওয়া গেছে`,'warn');}catch(e){}
    saRender();toast(`✅ ${ch.length}টি পণ্যের স্টক সংশোধন হয়েছে`,'success');
  },'হ্যাঁ, প্রয়োগ করুন','btn-primary');
}
function saHistory(){
  const H=_saLS('ss_audits',[]);
  const reasons={};H.forEach(a=>a.rows.forEach(r=>{if(r.diff<0)reasons[r.reason]=(reasons[r.reason]||0)+(-r.diff*r.cost);}));
  const rs=Object.entries(reasons).sort((a,b)=>b[1]-a[1]);
  openModal('🕘 স্টক গণনার ইতিহাস',H.length?`${rs.length?`<div class="sa-rsum"><b>ক্ষতির কারণ (সব মিলিয়ে)</b>${rs.map(([k,v])=>`<span>${_saE(k)} <em>${fmt(v)}</em></span>`).join('')}</div>`:''}`+H.map(a=>`<div class="sa-h"><div><b>${new Date(a.time).toLocaleString('bn-BD',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'})}</b><small>${_saE(a.by)} · ${a.rows.length}টি সংশোধন · ঘাটতি ${fmt(a.loss)} · উদ্বৃত্ত ${fmt(a.gain)}</small></div><button class="btn btn-ghost btn-sm" onclick="saHistCsv('${a.id}')">CSV</button></div>`).join(''):'<div style="text-align:center;color:var(--text2);padding:24px">এখনো কোনো গণনা প্রয়োগ করা হয়নি</div>',`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>`);
}
function saHistCsv(id){
  const a=_saLS('ss_audits',[]).find(x=>x.id===id);if(!a)return;
  _exportCsv([['পণ্য','সিস্টেম','গণনা','পার্থক্য','ক্রয়দাম','মূল্য','কারণ']].concat(a.rows.map(r=>[r.name,r.sys,r.cnt,r.diff,r.cost,+(r.diff*r.cost).toFixed(2),r.reason])),`স্টক-গণনা-${a.time.slice(0,10)}.csv`);
}
function saExport(f){
  const rows=[['পণ্য','ক্যাটাগরি','সিস্টেম স্টক','গণনা','পার্থক্য','ক্রয়দাম','মূল্য','কারণ']];
  _saRows().forEach(p=>{const d=_saDiff(p);rows.push([p.name,(DB.cats.find(x=>x.id===p.cat)||{}).name||'',+p.stock||0,d===null?'':_sa.draft.c[p.id],d===null?'':d,_saCost(p),d===null?'':+(d*_saCost(p)).toFixed(2),d?(_sa.draft.r[p.id]||_SA_REASONS[0]):'']);});
  const n=`স্টক-গণনা-${today()}.${f}`;
  if(f==='csv')_exportCsv(rows,n);else _saveBlob(_xlsxBlob([{name:'স্টক গণনা',title:'স্টক গণনা',rows}]),n);
}
/* সংযোগ: পেজ, মেনু, রেন্ডার */
(function(){
  const init=()=>{_saPage();_saMenu();_saPerm();};
  window.addEventListener('load',()=>setTimeout(init,200));setTimeout(init,100);
  const o=window.showPage;window.showPage=function(id){_saPage();const r=o.apply(this,arguments);try{if(id==='stockaudit')saRender();}catch(e){console.error(e)}return r;};
  const sp=setInterval(()=>{if(document.querySelector('#sidebar')){_saMenu();}},1500);setTimeout(()=>clearInterval(sp),20000);
})();
