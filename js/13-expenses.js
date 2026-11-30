// ══════════════════════════════════════
//  EXPENSES
// ══════════════════════════════════════
function renderExp(){
  const q=($('expSearch')||{value:''}).value.toLowerCase();
  const cat=($('expCatFilter')||{value:''}).value;
  const from=($('expFrom')||{value:''}).value;
  const to=($('expTo')||{value:''}).value;
  const list=DB.expenses.filter(e=>
    (!q||e.title.toLowerCase().includes(q)||(e.note||'').toLowerCase().includes(q))&&
    (!cat||e.cat===cat)&&(!from||e.date>=from)&&(!to||e.date<=to)
  );
  const thisMonth=today().slice(0,7);
  const lastMonthDate=new Date();lastMonthDate.setMonth(lastMonthDate.getMonth()-1);
  const lastMonth=lastMonthDate.toISOString().slice(0,7);
  const monthly=DB.expenses.filter(e=>e.date.slice(0,7)===thisMonth).reduce((s,e)=>s+e.amount,0);
  const lastMonthly=DB.expenses.filter(e=>e.date.slice(0,7)===lastMonth).reduce((s,e)=>s+e.amount,0);
  const total=DB.expenses.reduce((s,e)=>s+e.amount,0);
  const profit=DB.sales.reduce((s,x)=>s+x.total,0)-total;
  let monthCompareHtml='';
  if(lastMonthly>0){
    const diff=((monthly-lastMonthly)/lastMonthly*100);
    const up=diff>=0;
    monthCompareHtml=`<div class="sub" style="font-size:11px;color:${up?'var(--danger)':'var(--success)'};margin-top:2px">${up?'▲':'▼'} ${Math.abs(diff).toFixed(1)}% গত মাসের তুলনায়</div>`;
  }
  $('expStats').innerHTML=`
    <div class="stat-card s1"><div class="icon">📅</div><div class="value">${fmt(monthly)}</div><div class="label">এই মাসের খরচ</div>${monthCompareHtml}</div>
    <div class="stat-card s4"><div class="icon">💸</div><div class="value">${fmt(total)}</div><div class="label">মোট খরচ</div></div>
    <div class="stat-card s2"><div class="icon">💰</div><div class="value">${fmt(profit)}</div><div class="label">নিট মুনাফা</div></div>
    <div class="stat-card s3"><div class="icon">📝</div><div class="value">${list.length}</div><div class="label">ফিল্টার অনুযায়ী এন্ট্রি</div></div>
  `;
  const icons={Rent:'🏠',Salary:'👷',Utilities:'⚡',Other:'📌'};
  const cls={Rent:'cat-rent',Salary:'cat-salary',Utilities:'cat-util',Other:'cat-other'};
  $('expBody').innerHTML=list.map(e=>`<tr>
    <td style="font-weight:500">${e.title}</td>
    <td><span class="badge ${cls[e.cat]||'cat-other'}">${icons[e.cat]||'📌'} ${e.cat}</span></td>
    <td style="color:var(--danger);font-weight:700">${fmt(e.amount)}</td>
    <td class="hide-xs" style="font-size:12px;color:var(--text2)">${e.date}</td>
    <td class="hide-xs" style="font-size:12px;color:var(--text2)">${e.note||'—'}</td>
    <td style="display:flex;gap:4px">
      <button class="btn btn-warn btn-sm" onclick="openExpModal('${e.id}')">✏️</button>
      <button class="btn btn-danger btn-sm" onclick="deleteExp('${e.id}')">🗑️</button>
    </td>
  </tr>`).join('')||'<tr><td colspan="6" style="text-align:center;color:var(--text2)">কোনো খরচ নেই</td></tr>';
}

function exportExpensesCSV(){
  const q=($('expSearch')||{value:''}).value.toLowerCase();
  const cat=($('expCatFilter')||{value:''}).value;
  const from=($('expFrom')||{value:''}).value;
  const to=($('expTo')||{value:''}).value;
  const list=DB.expenses.filter(e=>
    (!q||e.title.toLowerCase().includes(q)||(e.note||'').toLowerCase().includes(q))&&
    (!cat||e.cat===cat)&&(!from||e.date>=from)&&(!to||e.date<=to)
  );
  if(!list.length){toast('কোনো ডেটা নেই','warn');return;}
  const rows=[['শিরোনাম','ক্যাটাগরি','পরিমাণ','তারিখ','নোট']];
  list.forEach(e=>rows.push([e.title,e.cat,e.amount.toFixed(2),e.date,e.note||'']));
  const csv=rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob=new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;a.download=`Expenses-${today()}.csv`;
  document.body.appendChild(a);a.click();
  setTimeout(()=>{document.body.removeChild(a);URL.revokeObjectURL(url);},1000);
  toast('📥 CSV ডাউনলোড হচ্ছে...','success');
}
function openExpModal(id){
  const e=id?DB.expenses.find(x=>x.id===id):{};
  openModal(id?'✏️ খরচ সম্পাদনা':'➕ নতুন খরচ যোগ',`
    <div class="form-group"><label>শিরোনাম *</label><input id="ex_title" placeholder="যেমন: দোকান ভাড়া" value="${e?.title||''}"></div>
    <div class="two-col">
      <div class="form-group"><label>ক্যাটাগরি</label>
        <select id="ex_cat">
          <option ${e?.cat==='Rent'?'selected':''}>Rent</option>
          <option ${e?.cat==='Salary'?'selected':''}>Salary</option>
          <option ${e?.cat==='Utilities'?'selected':''}>Utilities</option>
          <option ${e?.cat==='Other'?'selected':''}>Other</option>
        </select>
      </div>
      <div class="form-group"><label>পরিমাণ (৳) *</label><input id="ex_amt" type="number" placeholder="0" value="${e?.amount||''}"></div>
    </div>
    <div class="form-group"><label>তারিখ</label><input id="ex_date" type="date" value="${e?.date||today()}"></div>
    <div class="form-group"><label>নোট (ঐচ্ছিক)</label><input id="ex_note" placeholder="অতিরিক্ত তথ্য" value="${e?.note||''}"></div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-primary" onclick="saveExp('${id||''}')">💾 সেভ করুন</button>`);
}

function saveExp(id){
  const title=$('ex_title').value.trim();
  const amt=parseFloat($('ex_amt').value);
  if(!title||isNaN(amt)){toast('তথ্য পূরণ করুন','warn');return;}
  const entry={id:id||`e${uid()}`,title,cat:$('ex_cat').value,amount:amt,date:$('ex_date').value,note:$('ex_note').value.trim()};
  if(id){
    const idx=DB.expenses.findIndex(x=>x.id===id);
    if(idx>=0) DB.expenses[idx]=entry;
  }else{
    DB.expenses.unshift(entry);
  }
  save(KEYS.expenses,DB.expenses);closeModal();renderExp();
  toast(id?'খরচ আপডেট হয়েছে ✅':'খরচ যোগ হয়েছে ✅');realtimeUpdate();
}

function deleteExp(id){
  confirm2('এই এন্ট্রি মুছে ফেলবেন?',()=>{
    DB.expenses=DB.expenses.filter(x=>x.id!==id);
    save(KEYS.expenses,DB.expenses);renderExp();
    toast('মুছে ফেলা হয়েছে','warn');realtimeUpdate();
  });
}

