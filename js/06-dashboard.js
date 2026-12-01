// ══════════════════════════════════════
//  ADMIN DATA LOAD
// ══════════════════════════════════════
function loadAdminData(){
  populateCatFilters();
  loadDash();
}

function populateCatFilters(){
  const opts=DB.cats.map(c=>`<option value="${c.id}">${c.name}</option>`).join('');
  [$('prodCatFilter'),$('shopCatFilter')].forEach(el=>{if(el){el.innerHTML='<option value="">সব ক্যাটাগরি</option>'+opts;}});
}

// ══════════════════════════════════════
//  DASHBOARD
// ══════════════════════════════════════
function loadDash(){
  // Show skeleton placeholders while computing
  const ds=$('dashStats');
  if(ds&&!ds.dataset.loaded){
    ds.innerHTML=`<div class="stat-card skeleton skel-card"></div><div class="stat-card skeleton skel-card"></div><div class="stat-card skeleton skel-card"></div><div class="stat-card skeleton skel-card"></div>`;
  }
  const todayStr=today();
  const yesterStr=localDate(new Date(Date.now()-86400000));
  const thisMonth=todayStr.slice(0,7);
  const todaySales=DB.sales.filter(s=>localDate(s.time)===todayStr);
  const yesterSales=DB.sales.filter(s=>localDate(s.time)===yesterStr);
  const monthSales=DB.sales.filter(s=>localMonth(s.time)===thisMonth);
  const todayRev=todaySales.reduce((s,x)=>s+x.total,0);
  const yesterRev=yesterSales.reduce((s,x)=>s+x.total,0);
  const monthRev=monthSales.reduce((s,x)=>s+x.total,0);
  const todayOrders=DB.orders.filter(o=>localDate(o.time)===todayStr).length;
  const pendingOrders=DB.orders.filter(o=>o.status==='Pending').length;
  const lowStock=DB.products.filter(p=>isLowOrOutStock(p)).length;
  const totalCusts=DB.custUsers.length+new Set([...DB.orders,...DB.sales].map(o=>o.custPhone).filter(Boolean)).size;

  // Welcome with username
  const dw=$('dashWelcome');
  if(dw) dw.textContent=`স্বাগতম, ${DB.adminUser||'Admin'}! 👋`;
  const dd=$('dashDate');
  if(dd) dd.textContent=new Date().toLocaleDateString('bn-BD',{weekday:'long',year:'numeric',month:'long',day:'numeric'});
  const drl=$('dashRangeLabel');if(drl) drl.textContent='';

  // Revenue change indicator
  const revChange=yesterRev>0?((todayRev-yesterRev)/yesterRev*100):0;
  const revSign=revChange>=0?'▲':'▼';
  const revClass=revChange>=0?'dm-up':'dm-down';

  // Main stat cards (4) — clickable
  const dsEl=$('dashStats');
  if(dsEl) dsEl.dataset.loaded='1';
  $('dashStats').innerHTML=`
    <div class="stat-card s1" onclick="showPage('sales',document.querySelector('.sidebar-item[onclick*=sales]'))" style="cursor:pointer" title="বিক্রয় ইতিহাস দেখুন">
      <div class="icon">💰</div>
      <div class="value">${fmt(todayRev)}</div>
      <div class="label">আজকের বিক্রয়</div>
      <div class="sub ${revClass}">${revSign} গতকালের তুলনায় ${Math.abs(revChange).toFixed(1)}%</div>
    </div>
    <div class="stat-card s2" onclick="showPage('orders',document.querySelector('.sidebar-item[onclick*=orders]'))" style="cursor:pointer" title="অর্ডার দেখুন">
      <div class="icon">📋</div>
      <div class="value">${todayOrders}</div>
      <div class="label">আজকের অর্ডার</div>
      <div class="sub dm-neu">⏳ Pending: ${pendingOrders}</div>
    </div>
    <div class="stat-card s3" onclick="showPage('products',document.querySelector('.sidebar-item[onclick*=products]'))" style="cursor:pointer" title="পণ্য দেখুন">
      <div class="icon">📦</div>
      <div class="value">${DB.products.length}</div>
      <div class="label">মোট পণ্য</div>
      <div class="sub dm-neu">${DB.cats.length}টি ক্যাটাগরি</div>
    </div>
    <div class="stat-card s4" onclick="showPage('products',document.querySelector('.sidebar-item[onclick*=products]'))" style="cursor:pointer" title="কম স্টক পণ্য দেখুন">
      <div class="icon">⚠️</div>
      <div class="value">${lowStock}</div>
      <div class="label">কম স্টক</div>
      <div class="sub ${lowStock>0?'dm-down':'dm-up'}">${lowStock>0?'স্টক রিফিল করুন':'সব ঠিক আছে ✅'}</div>
    </div>`;

  // Secondary mini cards
  const totalRevAll=DB.sales.reduce((s,x)=>s+x.total,0);
  const totalExp=DB.expenses.reduce((s,e)=>s+e.amount,0);
  const netProfit=totalRevAll-totalExp;
  const onlineSales=DB.sales.filter(s=>s.type==='online').length;
  const offlineSales=DB.sales.filter(s=>s.type==='offline').length;
  // Gross margin from cost price
  let totalCOGS=0;
  DB.sales.forEach(s=>s.items.forEach(i=>{
    const p=DB.products.find(x=>x.id===i.productId);
    if(p&&p.cost) totalCOGS+=p.cost*i.qty;
  }));
  const grossProfit=totalRevAll-totalCOGS;
  const marginPct=totalRevAll>0?((grossProfit/totalRevAll)*100).toFixed(1):'0.0';

  $('dashStats2').innerHTML=`
    <div class="dash-mini-card" onclick="showPage('sales',document.querySelector('.sidebar-item[onclick*=sales]'))" style="cursor:pointer">
      <div class="dm-icon" style="background:rgba(18,148,90,.12)">📅</div>
      <div><div class="dm-val">${fmt(monthRev)}</div><div class="dm-label">এই মাসের বিক্রয়</div></div>
      <span style="margin-left:auto;color:var(--text2);font-size:18px">›</span>
    </div>
    <div class="dash-mini-card" onclick="showPage('expenses',document.querySelector('.sidebar-item[onclick*=expenses]'))" style="cursor:pointer">
      <div class="dm-icon" style="background:rgba(0,212,168,.12)">💎</div>
      <div><div class="dm-val" style="color:${netProfit>=0?'var(--success)':'var(--danger)'}">${fmt(netProfit)}</div><div class="dm-label">নিট ${netProfit>=0?'মুনাফা':'লোকসান'}</div></div>
      <span style="margin-left:auto;color:var(--text2);font-size:18px">›</span>
    </div>
    <div class="dash-mini-card" onclick="showPage('customers',document.querySelector('.sidebar-item[onclick*=customers]'))" style="cursor:pointer">
      <div class="dm-icon" style="background:rgba(116,143,252,.12)">👥</div>
      <div><div class="dm-val">${totalCusts}</div><div class="dm-label">মোট কাস্টমার</div></div>
      <span style="margin-left:auto;color:var(--text2);font-size:18px">›</span>
    </div>
    <div class="dash-mini-card" onclick="showPage('products',document.querySelector('.sidebar-item[onclick*=products]'))" style="cursor:pointer">
      <div class="dm-icon" style="background:rgba(255,209,102,.12)">📊</div>
      <div>
        <div class="dm-val" style="color:${parseFloat(marginPct)>=20?'var(--success)':parseFloat(marginPct)>=10?'var(--warning)':'var(--danger)'}">${marginPct}%</div>
        <div class="dm-label">গ্রস মার্জিন | 🌐${onlineSales} 🏪${offlineSales}</div>
      </div>
      <span style="margin-left:auto;color:var(--text2);font-size:18px">›</span>
    </div>`;

  drawBarChart();
  drawPieChart();
  renderSalesTrendChart(_trendPeriod);
  renderDashActionCenter();

  // Counter animations on stat cards
  setTimeout(()=>{
    const vEl=document.querySelector('#dashStats .s1 .value');
    const oEl=document.querySelector('#dashStats .s2 .value');
    const pEl=document.querySelector('#dashStats .s3 .value');
    const lEl=document.querySelector('#dashStats .s4 .value');
    if(vEl) animateMoney(vEl,todayRev,700);
    if(oEl) animateCount(oEl,todayOrders,500);
    if(pEl) animateCount(pEl,DB.products.length,500);
    if(lEl) animateCount(lEl,lowStock,400);
  },100);

  // Recent orders (last 8)
  const rows=DB.orders.slice(0,8).map(o=>`<tr style="cursor:pointer" onclick="viewOrder('${o.id}')" title="বিবরণ দেখুন">
    <td><code style="font-size:11px;color:var(--text2)">${o.id.slice(-8)}</code></td>
    <td style="font-weight:500">${o.custName}</td>
    <td style="color:var(--accent2);font-weight:600">${fmt(o.total)}</td>
    <td class="hide-xs"><span class="badge badge-${o.type==='online'?'info':'gray'}">${o.type==='online'?'🌐':'🏪'} ${o.type}</span></td>
    <td>${statusBadge(o.status)}</td>
    <td class="hide-xs" style="color:var(--text2);font-size:11px">${new Date(o.time).toLocaleDateString('bn-BD')}</td>
  </tr>`).join('');
  $('recentOrdersBody').innerHTML=rows||'<tr><td colspan="6" style="text-align:center;color:var(--text2);padding:20px">কোনো অর্ডার নেই</td></tr>';

  // Top 5 products by revenue
  const prodSales={};
  DB.sales.forEach(s=>s.items.forEach(item=>{
    if(!prodSales[item.productId]) prodSales[item.productId]={sold:0,rev:0};
    prodSales[item.productId].sold+=item.qty;
    prodSales[item.productId].rev+=item.price*item.qty;
  }));
  const topProds=Object.entries(prodSales).sort((a,b)=>b[1].rev-a[1].rev).slice(0,5);
  const tpEl=$('topProductsList');
  if(tpEl){
    tpEl.innerHTML=topProds.length?topProds.map(([pid,data],i)=>{
      const p=DB.products.find(x=>x.id===pid)||{name:'Unknown',icon:'📦',img:null};
      return`<div class="top-product-item" onclick="showPage('products',document.querySelector('.sidebar-item[onclick*=products]'))" style="cursor:pointer">
        <span class="tp-rank">${i===0?'🥇':i===1?'🥈':i===2?'🥉':i+1}</span>
        <div class="tp-icon">${p.img?`<img src="${p.img}">`:(p.icon||'📦')}</div>
        <div class="tp-info">
          <div class="tp-name">${p.name}</div>
          <div class="tp-sold">${data.sold} পিস বিক্রয়</div>
        </div>
        <span class="tp-rev">${fmt(data.rev)}</span>
      </div>`;
    }).join(''):'<div style="text-align:center;color:var(--text2);font-size:13px;padding:16px">কোনো বিক্রয় নেই</div>';
  }

  // Monthly expenses breakdown
  const expEl=$('dashExpenses');
  if(expEl){
    const monthExp=DB.expenses.filter(e=>e.date.slice(0,7)===thisMonth);
    const byCat={};
    monthExp.forEach(e=>{byCat[e.cat]=(byCat[e.cat]||0)+e.amount;});
    const icons={Rent:'🏠',Salary:'👷',Utilities:'⚡',Other:'📌'};
    const monthTotal=monthExp.reduce((s,e)=>s+e.amount,0);
    expEl.innerHTML=monthTotal?`
      ${Object.entries(byCat).map(([cat,amt])=>`
        <div class="dash-exp-row">
          <span class="de-label">${icons[cat]||'📌'} ${cat}</span>
          <span class="de-val">${fmt(amt)}</span>
        </div>`).join('')}
      <div class="dash-exp-row" style="background:var(--card);border-color:var(--accent);margin-top:4px">
        <span class="de-label" style="color:var(--text);font-weight:600">📊 মাসিক মোট</span>
        <span class="de-val">${fmt(monthTotal)}</span>
      </div>`
    :'<div style="text-align:center;color:var(--text2);font-size:12px;padding:12px">এই মাসে কোনো খরচ নেই</div>';
  }

  // Stock alert
  const lowItems=DB.products.filter(p=>isLowOrOutStock(p));
  const sab=$('stockAlertBar');
  if(sab){
    if(lowItems.length){
      sab.innerHTML=`⚠️ <b>${lowItems.length}টি পণ্যের স্টক কম:</b> ${lowItems.slice(0,4).map(p=>`${p.name}(${p.stock})`).join(', ')}${lowItems.length>4?` এবং আরও ${lowItems.length-4}টি`:''}`;
      sab.classList.add('show');
    }else{sab.classList.remove('show');}
  }

  // Expiry alert
  const expItems=getExpiringProducts(30);
  const eab=$('expiryAlertBar');
  if(eab){
    if(expItems.length){
      eab.innerHTML=`📦 <b>${expItems.length}টি পণ্যের মেয়াদ শীঘ্রই শেষ:</b> ${expItems.slice(0,3).map(p=>`${p.name}(${p._exp.daysLeft}দিন)`).join(', ')}${expItems.length>3?` এবং আরও ${expItems.length-3}টি`:''}`;
      eab.classList.add('show');
    }else{eab.classList.remove('show');}
  }

  // Monthly sales target tracker
  renderMonthlyTarget(monthRev);
  renderRevenueBreakdown();
  renderStickyNotes();
  renderBirthdayWidget();
}

// ══════════════════════════════════════
//  🔔 DASHBOARD ACTION CENTER
//  (customer due, supplier payable, pending leave, today's shift)
// ══════════════════════════════════════
function renderDashActionCenter(){
  const el=$('dashActionCenter');if(!el)return;
  const custDue=(DB.sales||[]).filter(s=>s.dueAmount>0).reduce((s,x)=>s+x.dueAmount,0);
  const custDueCount=(DB.sales||[]).filter(s=>s.dueAmount>0).length;
  const supDue=(DB.settings.grns||[]).reduce((s,g)=>s+(typeof grnDue==='function'?grnDue(g):Math.max(0,(g.total||0)-(g.paid||0))),0);
  const pendingLeaves=(DB.leaves||[]).filter(l=>l.status==='pending').length;
  const todayKey=(typeof _attTodayKey==='function')?_attTodayKey():today();
  const todayShifts=(DB.settings.shiftRoster||[]).filter(r=>r.date===todayKey);
  const shiftTypes=DB.settings.shiftTypes||[];
  const cards=[
    {icon:'📒',label:'কাস্টমার বকেয়া',val:fmt(custDue),sub:`${custDueCount}টি বিল`,color:custDue>0?'var(--danger)':'var(--success)',onclick:"showPage('due',document.querySelector('.sidebar-item[onclick*=due]'))"},
    {icon:'🏭',label:'সাপ্লায়ার বাকি',val:fmt(supDue),sub:'পরিশোধযোগ্য',color:supDue>0?'var(--warning)':'var(--success)',onclick:"showPage('settings',document.querySelector('.sidebar-item[onclick*=settings]'));setTimeout(function(){var b=document.querySelector('.settings-tab-btn[onclick*=promo]');if(b)switchSettingsTab('promo',b);},150)"},
    {icon:'🏖️',label:'পেন্ডিং ছুটির আবেদন',val:pendingLeaves,sub:pendingLeaves>0?'অনুমোদনের অপেক্ষায়':'সব ঠিক আছে ✅',color:pendingLeaves>0?'var(--warning)':'var(--success)',onclick:"showPage('attendance',document.querySelector('.sidebar-item[onclick*=attendance]'))"},
    {icon:'🗓️',label:'আজকের শিফটে',val:todayShifts.length,sub:'জন স্টাফ নিয়োজিত',color:'var(--info,#748ffc)',onclick:"showPage('attendance',document.querySelector('.sidebar-item[onclick*=attendance]'))"}
  ];
  el.innerHTML=`
    <h3 style="font-size:14px;font-weight:600;color:var(--text);margin-bottom:12px">🔔 আজকের অ্যাকশন সেন্টার</h3>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px">
      ${cards.map(c=>`
        <div style="background:var(--card2);border:1px solid var(--border);border-radius:10px;padding:12px 14px;cursor:pointer;transition:.2s" onclick="${c.onclick}" onmouseover="this.style.borderColor='${c.color}'" onmouseout="this.style.borderColor='var(--border)'">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
            <span style="font-size:16px">${c.icon}</span>
            <span style="font-size:11px;color:var(--text2)">${c.label}</span>
          </div>
          <div style="font-size:18px;font-weight:800;color:${c.color}">${c.val}</div>
          <div style="font-size:10px;color:var(--text2)">${c.sub}</div>
        </div>`).join('')}
    </div>
    ${todayShifts.length?`
    <div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border);display:flex;gap:6px;flex-wrap:wrap;align-items:center">
      <span style="font-size:11px;color:var(--text2);font-weight:600">👥 আজ যারা কাজে আছেন:</span>
      ${todayShifts.map(s=>{
        const t=shiftTypes.find(x=>x.id===s.shiftTypeId);
        return `<span style="font-size:10px;background:${t?.color||'#888'}22;border:1px solid ${t?.color||'#888'}55;color:${t?.color||'inherit'};padding:2px 8px;border-radius:99px;font-weight:600">${s.staffName} · ${t?.name||''}</span>`;
      }).join('')}
    </div>`:''}
  `;
}
function renderBirthdayWidget(){
  const el=$('dashBirthdayWidget');if(!el)return;
  const upcoming=getUpcomingBirthdays(7);
  if(!upcoming.length){el.style.display='none';return;}
  el.style.display='block';
  el.innerHTML=`
    <div class="chart-box">
      <h3 style="font-size:14px;font-weight:600;color:var(--text);margin-bottom:12px">🎂 আসন্ন জন্মদিন (৭ দিনের মধ্যে)</h3>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        ${upcoming.map(c=>`
          <div style="background:var(--card2);border:1px solid var(--border);border-radius:10px;padding:10px 14px;display:flex;align-items:center;gap:10px;min-width:200px">
            <div style="font-size:24px">${c.diffDays===0?'🎉':'🎂'}</div>
            <div style="flex:1">
              <div style="font-weight:600;font-size:13px">${c.name}</div>
              <div style="font-size:11px;color:var(--text2)">${c.diffDays===0?'আজকে!':c.diffDays===1?'আগামীকাল':`${c.diffDays} দিন পর`}</div>
            </div>
            ${c.phone?`<button class="btn btn-whatsapp btn-sm" onclick="sendBirthdayCoupon('${c.phone}','${c.name}')" title="জন্মদিন কুপন পাঠান">🎟️</button>`:''}
          </div>`).join('')}
      </div>
    </div>`;
}

function renderMonthlyTarget(monthRev){
  const tc=$('targetCard');if(!tc)return;
  const target=DB.settings.monthlyTarget||0;
  if(!target){tc.style.display='none';return;}
  tc.style.display='block';
  const pct=Math.min(100,(monthRev/target)*100);
  const now=new Date();
  const daysInMonth=new Date(now.getFullYear(),now.getMonth()+1,0).getDate();
  const dayOfMonth=now.getDate();
  const expectedPct=(dayOfMonth/daysInMonth)*100;
  const onTrack=pct>=expectedPct-5;
  const remaining=Math.max(0,target-monthRev);
  const barColor=pct>=100?'var(--success)':onTrack?'var(--accent2)':'var(--warning)';
  tc.innerHTML=`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px">
      <span style="font-size:13px;font-weight:700;color:var(--text)">🎯 মাসিক বিক্রয় লক্ষ্য</span>
      <span style="font-size:12px;font-weight:600;color:${barColor}">${pct.toFixed(1)}% অর্জিত ${pct>=100?'🎉':onTrack?'✅ লক্ষ্যপথে':'⚠️ পিছিয়ে'}</span>
    </div>
    <div style="background:var(--card2);border-radius:99px;height:14px;overflow:hidden;position:relative">
      <div style="background:linear-gradient(90deg,${barColor},${barColor}aa);height:100%;width:${pct}%;border-radius:99px;transition:width .4s"></div>
      ${expectedPct<100?`<div style="position:absolute;top:0;bottom:0;left:${expectedPct}%;width:2px;background:rgba(255,255,255,.5)" title="আজকের প্রত্যাশিত অগ্রগতি"></div>`:''}
    </div>
    <div style="display:flex;justify-content:space-between;margin-top:6px;font-size:11px;color:var(--text2)">
      <span>${fmt(monthRev)} অর্জিত</span>
      <span>লক্ষ্য: ${fmt(target)} ${remaining>0?`(বাকি ${fmt(remaining)})`:''}</span>
    </div>
  `;
}

function statusBadge(s){const m={Pending:'warn',Confirmed:'info',Delivered:'success',Cancelled:'danger'};return`<span class="badge badge-${m[s]||'gray'}">${s}</span>`;}

function _chartColor(name,fallback){return getComputedStyle(document.body).getPropertyValue(name).trim()||fallback;}
function drawBarChart(){
  const c=$('barChart');if(!c)return;
  const ctx=c.getContext('2d');
  const isLight=document.body.classList.contains('light-theme');
  const textColor=isLight?'#5a7a96':'rgba(221,230,240,.6)';
  const gridColor=isLight?'rgba(0,0,0,.06)':'rgba(255,255,255,.05)';
  c.width=c.parentElement.clientWidth-24;c.height=160;
  const days=[],labels=[];
  for(let i=6;i>=0;i--){
    const d=new Date();d.setDate(d.getDate()-i);
    days.push(localDate(d));
    labels.push(d.toLocaleDateString('en',{weekday:'short'}));
  }
  const vals=days.map(d=>DB.sales.filter(s=>localDate(s.time)===d).reduce((s,x)=>s+x.total,0));
  const weekTotal=vals.reduce((s,v)=>s+v,0);
  const bct=$('barChartTotal');
  if(bct) bct.textContent=`৭ দিন: ${fmt(weekTotal)}`;
  const max=Math.max(...vals,1);
  const W=c.width,H=c.height,padT=24,padB=22,padX=20;
  const chartH=H-padT-padB,chartW=W-padX*2;
  const barW=chartW/7*0.55,gap=chartW/7;
  ctx.clearRect(0,0,W,H);
  // Grid lines
  for(let i=0;i<=3;i++){
    const y=padT+chartH/3*i;
    ctx.fillStyle=gridColor;ctx.fillRect(padX,y,chartW,1);
    const val=(max*(1-i/3));
    ctx.fillStyle=textColor;ctx.font='9px Poppins';ctx.textAlign='right';
    ctx.fillText(val>=1000?`${(val/1000).toFixed(0)}k`:`${Math.round(val)}`,padX-3,y+4);
  }
  // Bars
  vals.forEach((v,i)=>{
    const x=padX+gap*i+(gap-barW)/2;
    const bH=Math.max(v>0?3:0,(v/max)*chartH);
    const y=padT+chartH-bH;
    // Gradient
    const isToday=i===6;
    const today2=_chartColor('--chart-2','#e8710a');
    ctx.fillStyle=isToday?today2:_chartColor('--chart-1','#12945a');
    ctx.beginPath();ctx.roundRect(x,y,barW,bH,[4,4,0,0]);ctx.fill();
    // Day label
    ctx.fillStyle=isToday?today2:textColor;
    ctx.font=isToday?'bold 10px Poppins':'10px Poppins';
    ctx.textAlign='center';
    ctx.fillText(isToday?'আজ':labels[i],x+barW/2,H-6);
    // Value label on top
    if(v>0){
      ctx.fillStyle=isToday?today2:textColor;
      ctx.font='9px Poppins';ctx.textAlign='center';
      ctx.fillText(v>=1000?`${(v/1000).toFixed(1)}k`:`${Math.round(v)}`,x+barW/2,y-5);
    }
  });
}

function drawPieChart(){
  const c=$('pieChart');if(!c)return;
  const ctx=c.getContext('2d');
  const isLight=document.body.classList.contains('light-theme');
  const centerColor=_chartColor('--card','#fff');
  const textColor=isLight?'#5a7a96':'#7a97b8';
  c.width=c.parentElement.clientWidth-24;c.height=160;
  const catTotals={};
  DB.sales.forEach(s=>s.items.forEach(item=>{
    const p=DB.products.find(x=>x.id===item.productId);
    if(p) catTotals[p.cat]=(catTotals[p.cat]||0)+item.price*item.qty;
  }));
  const entries=Object.entries(catTotals).sort((a,b)=>b[1]-a[1]).slice(0,5);
  if(!entries.length){
    ctx.fillStyle=isLight?'rgba(0,0,0,.06)':'rgba(255,255,255,.08)';
    ctx.beginPath();ctx.arc(80,80,60,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=textColor;ctx.font='12px Poppins';ctx.textAlign='center';
    ctx.fillText('কোনো বিক্রয় নেই',80,85);return;
  }
  const total=entries.reduce((s,[,v])=>s+v,0);
  const colors=[_chartColor('--chart-1','#12945a'),_chartColor('--chart-2','#e8710a'),'#4f6ef7','#e0b021','#a855f7'];
  let start=-Math.PI/2;
  const cx=80,cy=80,r=68,ri=34;
  entries.forEach(([,val],i)=>{
    const slice=(val/total)*Math.PI*2;
    ctx.beginPath();ctx.moveTo(cx,cy);
    ctx.arc(cx,cy,r,start,start+slice);ctx.closePath();
    ctx.fillStyle=colors[i];ctx.fill();
    // Separator line
    ctx.strokeStyle=centerColor;ctx.lineWidth=2;ctx.stroke();
    start+=slice;
  });
  // Donut hole
  ctx.beginPath();ctx.arc(cx,cy,ri,0,Math.PI*2);
  ctx.fillStyle=centerColor;ctx.fill();
  // Center text
  ctx.fillStyle=isLight?'#1a2b3c':'#dde6f0';
  ctx.font='bold 13px Poppins';ctx.textAlign='center';
  ctx.fillText(fmt(total).replace('.00',''),cx,cy-4);
  ctx.fillStyle=textColor;ctx.font='9px Poppins';
  ctx.fillText('মোট বিক্রয়',cx,cy+9);
  // Legend (right side)
  const lgX=172,lgStartY=18,lgGap=27;
  entries.forEach(([catId,val],i)=>{
    const cat=DB.cats.find(c=>c.id===catId);
    const ly=lgStartY+i*lgGap;
    // Color dot
    ctx.fillStyle=colors[i];
    ctx.beginPath();ctx.arc(lgX+6,ly+4,5,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=isLight?'#1a2b3c':'#dde6f0';
    ctx.font='11px Poppins';ctx.textAlign='left';
    ctx.fillText(cat?.name||catId,lgX+15,ly+8);
    ctx.fillStyle=textColor;ctx.font='10px Poppins';
    const pct=((val/total)*100).toFixed(1);
    ctx.fillText(`${fmt(val)} (${pct}%)`,lgX+15,ly+20);
  });
}

