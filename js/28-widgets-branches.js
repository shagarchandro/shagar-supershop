// ══════════════════════════════════════
//  🧮 BUILT-IN CALCULATOR WIDGET
// ══════════════════════════════════════
let _calcExpr='';
let _calcHistory=JSON.parse(localStorage.getItem('ss_calc_history')||'[]');
let _calcMemory=parseFloat(localStorage.getItem('ss_calc_memory'))||0;
function toggleCalculator(){
  const w=$('calcWidget');if(!w)return;
  w.classList.toggle('show');
  if(!_calcExpr) calcUpdateDisplay();
  renderCalcHistory();
  updateCalcMemoryBadge();
  _calcInitDrag();
}
// Smart percentage handling: "500+10%" → 500 + (500×10%) = 550 (standard calculator behavior),
// "500×10%" → 500 × (10/100) = 50. Plain "50%" alone → 0.5.
function _calcResolvePercent(expr){
  return expr.replace(/(\d+(?:\.\d+)?)([+\-])(\d+(?:\.\d+)?)%/g,(m,a,op,b)=>`${a}${op}(${a}*${b}/100)`)
             .replace(/(\d+(?:\.\d+)?)([*/])(\d+(?:\.\d+)?)%/g,(m,a,op,b)=>`${a}${op}(${b}/100)`)
             .replace(/(\d+(?:\.\d+)?)%/g,(m,a)=>`(${a}/100)`);
}
function calcInput(val){
  const disp=$('calcDisplay');if(!disp)return;
  if(val==='C'){_calcExpr='';}
  else if(val==='⌫'){_calcExpr=_calcExpr.slice(0,-1);}
  else if(val==='='){
    if(!_calcExpr){calcUpdateDisplay();return;}
    try{
      let evalExpr=_calcExpr.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-');
      evalExpr=_calcResolvePercent(evalExpr);
      // eslint-disable-next-line no-eval
      const result=Function('"use strict";return ('+evalExpr+')')();
      if(isFinite(result)){
        const resultStr=String(Math.round(result*10000)/10000);
        _calcHistory.unshift({expr:_calcExpr,result:resultStr});
        if(_calcHistory.length>8) _calcHistory=_calcHistory.slice(0,8);
        localStorage.setItem('ss_calc_history',JSON.stringify(_calcHistory));
        renderCalcHistory();
        _calcExpr=resultStr;
      }else{_calcExpr='Error';}
    }catch(e){_calcExpr='Error';}
  }else{
    if(_calcExpr==='Error') _calcExpr='';
    _calcExpr+=val;
  }
  calcUpdateDisplay();
}
function calcUpdateDisplay(){
  const disp=$('calcDisplay');if(disp) disp.textContent=_calcExpr||'0';
}
function renderCalcHistory(){
  const el=$('calcHistoryList');if(!el)return;
  el.innerHTML=_calcHistory.length?_calcHistory.map(h=>`
    <div onclick="calcUseHistory('${h.result}')" style="display:flex;justify-content:space-between;gap:8px;padding:5px 10px;cursor:pointer;font-size:11px;border-bottom:1px solid var(--border)">
      <span style="color:var(--text2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${h.expr}</span>
      <span style="color:var(--text);font-weight:700;flex-shrink:0">= ${h.result}</span>
    </div>`).join('')
    :'<div style="padding:8px 10px;font-size:11px;color:var(--text2);text-align:center">কোনো হিসাব নেই</div>';
}
function calcUseHistory(val){_calcExpr=val;calcUpdateDisplay();}
function clearCalcHistory(){
  _calcHistory=[];localStorage.setItem('ss_calc_history','[]');renderCalcHistory();
}
function calcCopyResult(){
  if(!_calcExpr||_calcExpr==='Error'){toast('কপি করার মতো ফলাফল নেই','warn');return;}
  navigator.clipboard?.writeText(_calcExpr).then(()=>toast('📋 কপি হয়েছে: '+_calcExpr,'success')).catch(()=>toast('কপি করা যায়নি','warn'));
}
// ── Memory functions (M+, M−, MR, MC) ──
function _calcCurrentValue(){
  const v=parseFloat(_calcExpr);
  return isNaN(v)?0:v;
}
function calcMemoryAdd(sign){
  _calcMemory+=sign*_calcCurrentValue();
  localStorage.setItem('ss_calc_memory',_calcMemory);
  updateCalcMemoryBadge();
  toast(sign>0?'M+ মেমোরিতে যোগ হয়েছে':'M− মেমোরি থেকে বিয়োগ হয়েছে','success');
}
function calcMemoryRecall(){
  _calcExpr=String(_calcMemory);
  calcUpdateDisplay();
}
function calcMemoryClear(){
  _calcMemory=0;
  localStorage.setItem('ss_calc_memory','0');
  updateCalcMemoryBadge();
  toast('মেমোরি খালি করা হয়েছে','warn');
}
function updateCalcMemoryBadge(){
  const b=$('calcMemBadge');if(!b)return;
  b.style.display=_calcMemory!==0?'inline-block':'none';
}
// ── Draggable widget (drag by header) ──
function _calcInitDrag(){
  const widget=$('calcWidget'),header=$('calcDragHandle');
  if(!widget||!header||header.dataset.dragInit) return;
  header.dataset.dragInit='1';
  let dragging=false,offX=0,offY=0;
  const start=(clientX,clientY)=>{
    dragging=true;
    const rect=widget.getBoundingClientRect();
    offX=clientX-rect.left;offY=clientY-rect.top;
    widget.style.right='auto';widget.style.bottom='auto';
    widget.style.left=rect.left+'px';widget.style.top=rect.top+'px';
  };
  const move=(clientX,clientY)=>{
    if(!dragging)return;
    let x=clientX-offX,y=clientY-offY;
    x=Math.max(4,Math.min(window.innerWidth-widget.offsetWidth-4,x));
    y=Math.max(4,Math.min(window.innerHeight-widget.offsetHeight-4,y));
    widget.style.left=x+'px';widget.style.top=y+'px';
  };
  const end=()=>{dragging=false;};
  header.addEventListener('mousedown',e=>{start(e.clientX,e.clientY);e.preventDefault();});
  window.addEventListener('mousemove',e=>move(e.clientX,e.clientY));
  window.addEventListener('mouseup',end);
  header.addEventListener('touchstart',e=>{const t=e.touches[0];start(t.clientX,t.clientY);},{passive:true});
  window.addEventListener('touchmove',e=>{if(dragging){const t=e.touches[0];move(t.clientX,t.clientY);}},{passive:true});
  window.addEventListener('touchend',end);
}
// Keyboard support while calculator is open
document.addEventListener('keydown',e=>{
  const w=$('calcWidget');
  if(!w||!w.classList.contains('show')) return;
  const active=document.activeElement;
  if(active&&['INPUT','TEXTAREA'].includes(active.tagName)) return; // don't hijack typing elsewhere
  if(/^[0-9]$/.test(e.key)){calcInput(e.key);e.preventDefault();}
  else if(e.key==='+'){calcInput('+');e.preventDefault();}
  else if(e.key==='-'){calcInput('−');e.preventDefault();}
  else if(e.key==='*'){calcInput('×');e.preventDefault();}
  else if(e.key==='/'){calcInput('÷');e.preventDefault();}
  else if(e.key==='%'){calcInput('%');e.preventDefault();}
  else if(e.key==='.'){calcInput('.');e.preventDefault();}
  else if(e.key==='Enter'||e.key==='='){calcInput('=');e.preventDefault();}
  else if(e.key==='Backspace'){calcInput('⌫');e.preventDefault();}
  else if(e.key==='Escape'){calcInput('C');e.preventDefault();}
});

// ══════════════════════════════════════
//  📅 EXPENSE CALENDAR HEATMAP VIEW
// ══════════════════════════════════════
let _expCalMonth=new Date();
function showExpenseCalendar(){
  openModal('📅 খরচ ক্যালেন্ডার',`<div id="expCalContainer"></div>`,
    `<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>`);
  renderExpenseCalendar();
}
function changeExpCalMonth(delta){
  _expCalMonth=new Date(_expCalMonth.getFullYear(),_expCalMonth.getMonth()+delta,1);
  renderExpenseCalendar();
}
function renderExpenseCalendar(){
  const el=$('expCalContainer');if(!el)return;
  const year=_expCalMonth.getFullYear(),month=_expCalMonth.getMonth();
  const firstDay=new Date(year,month,1).getDay();
  const daysInMonth=new Date(year,month+1,0).getDate();
  const monthKey=`${year}-${String(month+1).padStart(2,'0')}`;
  const monthExpenses=DB.expenses.filter(e=>e.date.slice(0,7)===monthKey);
  const dayTotals={};
  monthExpenses.forEach(e=>{const d=parseInt(e.date.slice(8,10));dayTotals[d]=(dayTotals[d]||0)+e.amount;});
  const maxDay=Math.max(...Object.values(dayTotals),1);
  const monthTotal=monthExpenses.reduce((s,e)=>s+e.amount,0);
  const dows=['রবি','সোম','মঙ্গল','বুধ','বৃহ','শুক্র','শনি'];

  let cells='';
  for(let i=0;i<firstDay;i++) cells+='<div></div>';
  for(let d=1;d<=daysInMonth;d++){
    const amt=dayTotals[d]||0;
    const intensity=amt>0?Math.min(1,amt/maxDay):0;
    const bg=amt>0?`rgba(255,77,109,${0.15+intensity*0.7})`:'';
    cells+=`<div class="exp-cal-day${amt>0?' has-exp':''}" style="${bg?'background:'+bg:''}" title="${amt>0?fmt(amt):'কোনো খরচ নেই'}" onclick="${amt>0?`showDayExpenses(${year},${month},${d})`:''}">
      <span class="ecd-num">${d}</span>
      ${amt>0?`<span style="font-size:8px">${amt>=1000?(amt/1000).toFixed(1)+'k':Math.round(amt)}</span>`:''}
    </div>`;
  }
  el.innerHTML=`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
      <button class="btn btn-ghost btn-sm" onclick="changeExpCalMonth(-1)">◀</button>
      <div style="text-align:center">
        <div style="font-size:14px;font-weight:700">${_expCalMonth.toLocaleDateString('bn-BD',{year:'numeric',month:'long'})}</div>
        <div style="font-size:11px;color:var(--text2)">মোট: ${fmt(monthTotal)}</div>
      </div>
      <button class="btn btn-ghost btn-sm" onclick="changeExpCalMonth(1)">▶</button>
    </div>
    <div class="exp-cal-grid" style="margin-bottom:4px">${dows.map(d=>`<div class="exp-cal-dow">${d}</div>`).join('')}</div>
    <div class="exp-cal-grid">${cells}</div>`;
}
function showDayExpenses(year,month,day){
  const dateStr=`${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
  const dayExp=DB.expenses.filter(e=>e.date===dateStr);
  const total=dayExp.reduce((s,e)=>s+e.amount,0);
  const icons={Rent:'🏠',Salary:'👷',Utilities:'⚡',Other:'📌'};
  openModal(`📅 ${new Date(dateStr).toLocaleDateString('bn-BD',{day:'numeric',month:'long',year:'numeric'})}`,`
    <div style="font-size:13px;font-weight:700;color:var(--danger);margin-bottom:10px">মোট: ${fmt(total)}</div>
    ${dayExp.map(e=>`<div style="background:var(--card2);border-radius:8px;padding:9px 12px;margin-bottom:6px;display:flex;justify-content:space-between">
      <span>${icons[e.cat]||'📌'} ${e.title}</span><span style="font-weight:700;color:var(--danger)">${fmt(e.amount)}</span>
    </div>`).join('')}
  `,`<button class="btn btn-ghost" onclick="closeModal();showExpenseCalendar()">← ক্যালেন্ডারে ফিরুন</button>`);
}

// ══════════════════════════════════════
//  🏪 MULTI-BRANCH MANAGEMENT
// ══════════════════════════════════════
if(!DB.settings.branches) DB.settings.branches=[];
let _currentBranchId=localStorage.getItem('ss_current_branch')||'';

function renderBranchTable(){
  const tb=$('branchTableBody');if(!tb)return;
  const list=DB.settings.branches||[];
  tb.innerHTML=list.length?list.map((b,i)=>`<tr>
    <td style="font-weight:600">${b.name}${b.managerName?`<br><span style="font-size:10px;color:var(--text2);font-weight:400">👤 ${b.managerName}</span>`:''}</td>
    <td class="hide-xs">${b.addr||'—'}</td>
    <td>${_currentBranchId===b.id?'<span class="badge badge-success">✓ সক্রিয়</span>':`<button class="btn btn-ghost btn-sm" onclick="setCurrentBranch('${b.id}');renderBranchTable()">নির্বাচন করুন</button>`}</td>
    <td style="display:flex;gap:4px">
      <button class="btn btn-warn btn-sm" onclick="openBranchModal(${i})">✏️</button>
      <button class="btn btn-danger btn-sm" onclick="deleteBranch(${i})">🗑️</button>
    </td>
  </tr>`).join('')
  :'<tr><td colspan="4" style="text-align:center;color:var(--text2);padding:16px">কোনো শাখা যোগ করা হয়নি — একক দোকান হিসেবে চলবে</td></tr>';
  updateBranchSelector();
  renderBranchComparison();
}
// ══════════════════════════════════════
//  📊 BRANCH PERFORMANCE COMPARISON
// ══════════════════════════════════════
function renderBranchComparison(){
  const el=$('branchComparisonWrap');if(!el)return;
  const branches=DB.settings.branches||[];
  if(branches.length<2){el.style.display='none';return;}
  el.style.display='block';
  const thisMonth=today().slice(0,7);
  const stats=branches.map(b=>{
    const sales=(DB.sales||[]).filter(s=>s.branchId===b.id&&localMonth(s.time)===thisMonth);
    const total=sales.reduce((a,s)=>a+s.total,0);
    return{name:b.name,total,count:sales.length};
  }).sort((a,b)=>b.total-a.total);
  const maxTotal=Math.max(...stats.map(s=>s.total),1);
  el.innerHTML=`
    <div class="section-title" style="margin-top:16px">📊 শাখা পারফরম্যান্স তুলনা (এই মাস)</div>
    ${stats.map((s,i)=>`
      <div style="margin-bottom:10px">
        <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px">
          <span style="font-weight:600;color:var(--text)">${i===0?'🥇 ':''}${s.name}</span>
          <span style="color:var(--text2)">${s.count}টি বিল</span>
        </div>
        <div style="background:var(--card2);border-radius:99px;height:8px;overflow:hidden">
          <div style="background:linear-gradient(90deg,var(--accent),var(--accent2));height:100%;width:${(s.total/maxTotal)*100}%;border-radius:99px"></div>
        </div>
        <div style="text-align:right;font-size:12px;font-weight:700;color:var(--accent2);margin-top:2px">${fmt(s.total)}</div>
      </div>`).join('')}
  `;
}
function openBranchModal(idx){
  const b=idx!=null&&idx!==undefined?(DB.settings.branches||[])[idx]:{};
  openModal(idx!=null?'শাখা সম্পাদনা':'➕ নতুন শাখা',`
    <div class="form-group"><label>শাখার নাম *</label><input id="br_name" value="${b?.name||''}" placeholder="যেমন: মিরপুর শাখা"></div>
    <div class="form-group"><label>ঠিকানা</label><input id="br_addr" value="${b?.addr||''}" placeholder="শাখার ঠিকানা"></div>
    <div class="form-group"><label>ফোন</label><input id="br_phone" value="${b?.phone||''}" placeholder="01XXXXXXXXX"></div>
    <div class="form-group"><label>শাখা ম্যানেজার</label>
      <select id="br_manager" style="background:var(--card2);border:1px solid var(--border);color:var(--text);padding:8px;border-radius:8px;width:100%">
        <option value="">— নির্বাচন করুন —</option>
        ${(DB.staff||[]).filter(s=>s.active!==false).map(s=>`<option value="${s.id}" ${b?.managerId===s.id?'selected':''}>${s.name}</option>`).join('')}
      </select>
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-primary" onclick="saveBranch(${idx!=null?idx:'null'})">💾 সেভ</button>`);
}
function saveBranch(idx){
  const name=($('br_name')||{value:''}).value.trim();
  if(!name){toast('শাখার নাম দিন','warn');return;}
  if(!DB.settings.branches) DB.settings.branches=[];
  const managerId=($('br_manager')||{value:''}).value;
  const managerName=managerId?((DB.staff||[]).find(s=>s.id===managerId)?.name||''):'';
  const entry={id:idx!=='null'&&idx!=null?(DB.settings.branches[idx]?.id||`br${uid()}`):`br${uid()}`,name,addr:$('br_addr').value,phone:$('br_phone').value,managerId,managerName};
  if(idx!=='null'&&idx!=null) DB.settings.branches[idx]=entry;
  else DB.settings.branches.push(entry);
  save(KEYS.settings,DB.settings);
  closeModal();renderBranchTable();
  toast('🏪 শাখা সেভ হয়েছে ✅');
  logActivity('🏪','শাখা আপডেট',name);
}
function deleteBranch(idx){
  confirm2('এই শাখা মুছে ফেলবেন?',()=>{
    const removed=DB.settings.branches[idx];
    DB.settings.branches.splice(idx,1);
    save(KEYS.settings,DB.settings);
    if(removed&&_currentBranchId===removed.id){_currentBranchId='';localStorage.removeItem('ss_current_branch');}
    renderBranchTable();
    toast('শাখা মুছে ফেলা হয়েছে','warn');
  });
}
function setCurrentBranch(branchId){
  _currentBranchId=branchId;
  localStorage.setItem('ss_current_branch',branchId);
  const b=(DB.settings.branches||[]).find(x=>x.id===branchId);
  if(b) toast(`🏪 বর্তমান শাখা: ${b.name}`);
  updateBranchSelector();
}
function updateBranchSelector(){
  const sel=$('posBranchSelect');if(!sel)return;
  const branches=DB.settings.branches||[];
  if(!branches.length){sel.style.display='none';return;}
  sel.style.display='inline-block';
  sel.innerHTML=branches.map(b=>`<option value="${b.id}" ${_currentBranchId===b.id?'selected':''}>🏪 ${b.name}</option>`).join('');
  if(!_currentBranchId&&branches.length) setCurrentBranch(branches[0].id);
}
function getCurrentBranchName(){
  const b=(DB.settings.branches||[]).find(x=>x.id===_currentBranchId);
  return b?b.name:'';
}

// ══════════════════════════════════════
//  🔄 STOCK TRANSFER (between branches)
// ══════════════════════════════════════
if(!DB.settings.stockTransfers) DB.settings.stockTransfers=[];
function openStockTransferModal(){
  const branches=DB.settings.branches||[];
  if(branches.length<2){toast('স্টক ট্রান্সফারের জন্য কমপক্ষে ২টি শাখা যোগ করুন','warn');return;}
  const prodOpts=DB.products.map(p=>`<option value="${p.id}">${p.name} (স্টক: ${p.stock})</option>`).join('');
  const branchOpts=branches.map(b=>`<option value="${b.name}">${b.name}</option>`).join('');
  openModal('🔄 নতুন স্টক ট্রান্সফার',`
    <div class="form-group"><label>পণ্য *</label>
      <select id="st_prod" style="background:var(--card2);border:1px solid var(--border);color:var(--text);padding:8px;border-radius:8px;width:100%">${prodOpts}</select>
    </div>
    <div class="form-group"><label>পরিমাণ *</label><input id="st_qty" type="number" min="1" value="1"></div>
    <div class="two-col">
      <div class="form-group"><label>থেকে (শাখা) *</label>
        <select id="st_from" style="background:var(--card2);border:1px solid var(--border);color:var(--text);padding:8px;border-radius:8px;width:100%">${branchOpts}</select>
      </div>
      <div class="form-group"><label>পর্যন্ত (শাখা) *</label>
        <select id="st_to" style="background:var(--card2);border:1px solid var(--border);color:var(--text);padding:8px;border-radius:8px;width:100%">${branchOpts}</select>
      </div>
    </div>
    <div class="form-group"><label>নোট (ঐচ্ছিক)</label><input id="st_note" placeholder="যেমন: স্টক ঘাটতি পূরণের জন্য"></div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-primary" onclick="saveStockTransfer()">💾 ট্রান্সফার রেকর্ড করুন</button>`);
}
function saveStockTransfer(){
  const pid=($('st_prod')||{value:''}).value;
  const qty=parseInt(($('st_qty')||{value:1}).value)||0;
  const from=($('st_from')||{value:''}).value;
  const to=($('st_to')||{value:''}).value;
  const note=($('st_note')||{value:''}).value.trim();
  const p=DB.products.find(x=>x.id===pid);
  if(!p||qty<=0){toast('সঠিক পণ্য ও পরিমাণ দিন','warn');return;}
  if(from===to){toast('একই শাখায় ট্রান্সফার করা যাবে না','warn');return;}
  if(qty>p.stock){toast('স্টকে এত পরিমাণ পণ্য নেই','warn');return;}
  if(!DB.settings.stockTransfers) DB.settings.stockTransfers=[];
  const rec={id:`ST-${Date.now().toString().slice(-8)}`,productId:pid,productName:p.name,qty,from,to,note,date:new Date().toISOString()};
  DB.settings.stockTransfers.unshift(rec);
  if(DB.settings.stockTransfers.length>100) DB.settings.stockTransfers=DB.settings.stockTransfers.slice(0,100);
  logStockMovement(pid,'transfer',qty,`${from} → ${to}${note?' — '+note:''}`);
  save(KEYS.products,DB.products);
  save(KEYS.settings,DB.settings);
  closeModal();renderStockTransfers();
  toast(`✅ ${p.name} — ${qty} ইউনিট ${from} থেকে ${to} এ ট্রান্সফার রেকর্ড হয়েছে`,'success');
  logActivity('🔄','স্টক ট্রান্সফার',`${p.name} × ${qty} — ${from} → ${to}`);
}
function deleteStockTransfer(id){
  confirm2('এই ট্রান্সফার রেকর্ড মুছে ফেলবেন?',()=>{
    DB.settings.stockTransfers=(DB.settings.stockTransfers||[]).filter(t=>t.id!==id);
    save(KEYS.settings,DB.settings);
    renderStockTransfers();
    toast('মুছে ফেলা হয়েছে','warn');
  });
}
function renderStockTransfers(){
  const tb=$('stockTransferTableBody');if(!tb)return;
  const list=DB.settings.stockTransfers||[];
  tb.innerHTML=list.length?list.slice(0,50).map(t=>`<tr>
    <td style="font-weight:600">${t.productName}</td>
    <td style="text-align:center">${t.qty}</td>
    <td>${t.from}</td>
    <td>${t.to}</td>
    <td class="hide-xs" style="font-size:11px;color:var(--text2)">${new Date(t.date).toLocaleDateString('bn-BD')}</td>
    <td><button class="btn btn-danger btn-sm" onclick="deleteStockTransfer('${t.id}')">🗑️</button></td>
  </tr>`).join('')
  :'<tr><td colspan="6" style="text-align:center;color:var(--text2);padding:16px">কোনো স্টক ট্রান্সফার নেই</td></tr>';
}

