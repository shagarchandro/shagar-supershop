// ══════════════════════════════════════
//  INVENTORY VALUATION REPORT
// ══════════════════════════════════════
// ══════════════════════════════════════
//  DASHBOARD CUSTOM DATE RANGE FILTER
// ══════════════════════════════════════
function applyDashDateRange(){
  const from=($('dashDateFrom')||{value:''}).value;
  const to=($('dashDateTo')||{value:''}).value;
  if(!from||!to){toast('শুরু ও শেষ তারিখ দিন','warn');return;}
  if(from>to){toast('শুরুর তারিখ শেষ তারিখের আগে হতে হবে','warn');return;}
  const rangeSales=DB.sales.filter(s=>{const d=localDate(s.time);return d>=from&&d<=to;});
  const rangeOrders=DB.orders.filter(o=>{const d=localDate(o.time);return d>=from&&d<=to;});
  const rangeExp=DB.expenses.filter(e=>e.date>=from&&e.date<=to);
  const rangeRev=rangeSales.reduce((s,x)=>s+x.total,0);
  const rangeExpTotal=rangeExp.reduce((s,e)=>s+e.amount,0);
  const rangeProfit=rangeRev-rangeExpTotal;
  const dayCount=Math.round((new Date(to)-new Date(from))/86400000)+1;
  const avgDaily=rangeRev/dayCount;
  // Top product in range
  const prodMap={};
  rangeSales.forEach(s=>s.items?.forEach(i=>{prodMap[i.name]=(prodMap[i.name]||0)+i.qty;}));
  const topItem=Object.entries(prodMap).sort((a,b)=>b[1]-a[1])[0];

  $('dashStats').innerHTML=`
    <div class="stat-card s1"><div class="icon">💰</div><div class="value">${fmt(rangeRev)}</div><div class="label">পরিসীমা বিক্রয়</div><div class="sub dm-neu">${rangeSales.length}টি লেনদেন</div></div>
    <div class="stat-card s2"><div class="icon">📋</div><div class="value">${rangeOrders.length}</div><div class="label">পরিসীমা অর্ডার</div><div class="sub dm-neu">${dayCount} দিন</div></div>
    <div class="stat-card s3"><div class="icon">📊</div><div class="value">${fmt(avgDaily)}</div><div class="label">গড় দৈনিক বিক্রয়</div><div class="sub dm-neu">প্রতিদিন গড়ে</div></div>
    <div class="stat-card s4"><div class="icon">${rangeProfit>=0?'💎':'⚠️'}</div><div class="value" style="color:${rangeProfit>=0?'var(--success)':'var(--danger)'}">${fmt(rangeProfit)}</div><div class="label">নিট ${rangeProfit>=0?'মুনাফা':'লোকসান'}</div><div class="sub dm-neu">খরচ: ${fmt(rangeExpTotal)}</div></div>`;
  $('dashStats2').innerHTML=topItem?`
    <div class="dash-mini-card" style="grid-column:1/-1">
      <div class="dm-icon" style="background:rgba(255,209,102,.12)">🏆</div>
      <div><div class="dm-val">${topItem[0]}</div><div class="dm-label">সেরা বিক্রিত পণ্য — ${topItem[1]} পিস</div></div>
    </div>`:'';
  const drl=$('dashRangeLabel');
  if(drl) drl.textContent=`📅 ${new Date(from).toLocaleDateString('bn-BD')} — ${new Date(to).toLocaleDateString('bn-BD')}`;
  const cb=$('clearDashRangeBtn');if(cb) cb.style.display='inline-flex';
  toast('✅ কাস্টম পরিসীমা প্রয়োগ হয়েছে');
}

function clearDashDateRange(){
  $('dashDateFrom').value='';$('dashDateTo').value='';
  $('clearDashRangeBtn').style.display='none';
  loadDash();
  toast('আজকের ড্যাশবোর্ডে ফিরে আসা হয়েছে');
}

// ══════════════════════════════════════
//  SALES TIME HEATMAP (hourly x weekday)
// ══════════════════════════════════════
function showSalesHeatmap(){
  const days=['রবি','সোম','মঙ্গল','বুধ','বৃহঃ','শুক্র','শনি'];
  const grid=Array.from({length:7},()=>Array(24).fill(0));
  let maxVal=0;
  DB.sales.forEach(s=>{
    const d=new Date(s.time);
    const day=d.getDay(),hour=d.getHours();
    grid[day][hour]+=s.total;
    if(grid[day][hour]>maxVal) maxVal=grid[day][hour];
  });
  // Find peak hour overall
  const hourTotals=Array(24).fill(0);
  grid.forEach(row=>row.forEach((v,h)=>hourTotals[h]+=v));
  const peakHour=hourTotals.indexOf(Math.max(...hourTotals));
  const peakDayIdx=grid.map(row=>row.reduce((a,b)=>a+b,0)).reduce((maxI,v,i,arr)=>v>arr[maxI]?i:maxI,0);

  const cellsHtml=grid.map((row,d)=>`
    <div style="display:flex;align-items:center;gap:3px;margin-bottom:2px">
      <span style="width:32px;font-size:10px;color:var(--text2);text-align:right;flex-shrink:0">${days[d]}</span>
      <div style="display:flex;gap:2px;flex:1">
        ${row.map((v,h)=>{
          const intensity=maxVal>0?v/maxVal:0;
          const bg=intensity===0?'var(--card2)':`rgba(255,77,109,${0.12+intensity*0.78})`;
          return `<div title="${days[d]} ${h}:00 — ${fmt(v)}" style="flex:1;height:14px;background:${bg};border-radius:2px"></div>`;
        }).join('')}
      </div>
    </div>`).join('');

  const hourLabels=[0,4,8,12,16,20].map(h=>`<span style="flex:1;text-align:left">${h}:00</span>`).join('');

  openModal('⏰ বিক্রয় সময় হিটম্যাপ',`
    <div style="background:var(--card2);border-radius:9px;padding:10px;margin-bottom:12px;display:flex;gap:10px;flex-wrap:wrap">
      <div style="flex:1;min-width:120px"><div style="font-size:11px;color:var(--text2)">সর্বোচ্চ ব্যস্ত সময়</div><div style="font-size:15px;font-weight:700;color:var(--accent)">${peakHour}:00 - ${peakHour+1}:00</div></div>
      <div style="flex:1;min-width:120px"><div style="font-size:11px;color:var(--text2)">সর্বোচ্চ ব্যস্ত দিন</div><div style="font-size:15px;font-weight:700;color:var(--accent2)">${days[peakDayIdx]}বার</div></div>
    </div>
    <div style="margin-left:35px;display:flex;font-size:9px;color:var(--text2);margin-bottom:4px">${hourLabels}</div>
    ${cellsHtml}
    <div style="display:flex;align-items:center;gap:6px;margin-top:10px;font-size:11px;color:var(--text2)">
      <span>কম</span>
      <div style="display:flex;gap:2px">
        ${[0.15,0.35,0.55,0.75,0.95].map(o=>`<div style="width:14px;height:10px;background:rgba(255,77,109,${o});border-radius:2px"></div>`).join('')}
      </div>
      <span>বেশি</span>
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>`);
  logActivity('⏰','বিক্রয় হিটম্যাপ দেখা হয়েছে');
}

function showInventoryValuation(){
  const totalQty=DB.products.reduce((s,p)=>s+(p.stock||0),0);
  const totalCostVal=DB.products.reduce((s,p)=>s+(p.stock||0)*(p.cost||0),0);
  const totalSaleVal=DB.products.reduce((s,p)=>s+(p.stock||0)*(p.price||0),0);
  const potentialProfit=totalSaleVal-totalCostVal;
  const byCat={};
  DB.products.forEach(p=>{
    const cat=DB.cats.find(c=>c.id===p.cat)?.name||'অন্যান্য';
    if(!byCat[cat]) byCat[cat]={qty:0,costVal:0,saleVal:0};
    byCat[cat].qty+=p.stock||0;
    byCat[cat].costVal+=(p.stock||0)*(p.cost||0);
    byCat[cat].saleVal+=(p.stock||0)*(p.price||0);
  });
  const catRows=Object.entries(byCat).sort((a,b)=>b[1].saleVal-a[1].saleVal).map(([name,d])=>`
    <div class="dash-exp-row">
      <span class="de-label">📦 ${name} (${d.qty} ইউনিট)</span>
      <span class="de-val" style="color:var(--text)">${fmt(d.saleVal)}</span>
    </div>`).join('');
  openModal('📊 ইনভেন্টরি ভ্যালুয়েশন রিপোর্ট',`
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px">
      <div class="day-close-card"><div class="dc-label">মোট স্টক পরিমাণ</div><div class="dc-val">${totalQty}</div><div class="dc-sub">${DB.products.length}টি পণ্য</div></div>
      <div class="day-close-card"><div class="dc-label">ক্রয়মূল্যে স্টক মূল্য</div><div class="dc-val">${fmt(totalCostVal)}</div></div>
      <div class="day-close-card"><div class="dc-label">বিক্রয়মূল্যে স্টক মূল্য</div><div class="dc-val" style="color:var(--accent2)">${fmt(totalSaleVal)}</div></div>
      <div class="day-close-card" style="background:rgba(0,212,168,.08);border-color:rgba(0,212,168,.3)"><div class="dc-label">সম্ভাব্য মুনাফা</div><div class="dc-val" style="color:var(--success)">${fmt(potentialProfit)}</div></div>
    </div>
    <div class="section-title" style="margin-bottom:8px">ক্যাটাগরি অনুযায়ী মূল্য</div>
    ${catRows||'<div style="text-align:center;color:var(--text2);padding:12px">কোনো পণ্য নেই</div>'}
  `,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>
     <button class="btn btn-info" onclick="exportInventoryValuationCSV()">📥 এক্সপোর্ট</button>`);
  logActivity('📊','ইনভেন্টরি ভ্যালুয়েশন দেখা হয়েছে',`মোট মূল্য: ${fmt(totalSaleVal)}`);
}

function exportInventoryValuationCSV(){
  if(!DB.products.length){toast('কোনো পণ্য নেই','warn');return;}
  const rows=[['পণ্য','ক্যাটাগরি','স্টক','ক্রয়দাম','বিক্রয়দাম','মোট ক্রয়মূল্য','মোট বিক্রয়মূল্য']];
  DB.products.forEach(p=>{
    const cat=DB.cats.find(c=>c.id===p.cat)?.name||'';
    rows.push([p.name,cat,p.stock||0,(+p.cost||0).toFixed(2),(+p.price||0).toFixed(2),((p.stock||0)*(p.cost||0)).toFixed(2),((p.stock||0)*(p.price||0)).toFixed(2)]);
  });
  _exportRows(rows,{file:`Inventory-Valuation-${today()}`,title:'ইনভেন্টরি ভ্যালুয়েশন',sum:['স্টক','মোট ক্রয়মূল্য','মোট বিক্রয়মূল্য']});
}

// ══════════════════════════════════════
//  CUSTOMER LOYALTY POINTS
// ══════════════════════════════════════
function getLoyaltyPoints(phone){
  if(!phone) return 0;
  return DB.loyalty.points[phone]||0;
}
function addLoyaltyPoints(phone,saleTotal){
  if(!phone||!saleTotal) return;
  const rate=DB.loyalty.rate||1; // ৳X spent = 1 point
  const earned=Math.floor(saleTotal/rate);
  if(earned<=0) return;
  DB.loyalty.points[phone]=(DB.loyalty.points[phone]||0)+earned;
  save(KEYS.loyalty,DB.loyalty);
}
function redeemLoyaltyPoints(phone,points){
  if(!phone||!points) return 0;
  const cur=DB.loyalty.points[phone]||0;
  if(cur<points) return 0;
  DB.loyalty.points[phone]=cur-points;
  save(KEYS.loyalty,DB.loyalty);
  return points*(DB.loyalty.redeemValue||1); // points → ৳
}
function showLoyaltyModal(phone,custName){
  const pts=getLoyaltyPoints(phone);
  const minRedeem=DB.loyalty.minRedeem||100;
  const val=DB.loyalty.redeemValue||1;
  const rate=DB.loyalty.rate||1;
  openModal(`💎 Loyalty Points — ${custName||phone}`,`
    <div style="text-align:center;background:linear-gradient(135deg,rgba(255,209,102,.15),rgba(255,77,109,.1));border:1px solid rgba(255,209,102,.3);border-radius:12px;padding:20px;margin-bottom:14px">
      <div style="font-size:40px">⭐</div>
      <div style="font-size:36px;font-weight:900;color:#ffd166">${pts.toLocaleString()}</div>
      <div style="font-size:12px;color:var(--text2)">পয়েন্ট = ${fmt(pts*val)} ছাড় পাবেন</div>
    </div>
    <div style="background:var(--card2);border-radius:8px;padding:10px 12px;font-size:12px;color:var(--text2);line-height:2;margin-bottom:12px">
      💡 প্রতি ৳${rate} কেনাকাটায় ১ পয়েন্ট<br>
      ন্যূনতম ${minRedeem} পয়েন্ট রিডিম করা যাবে<br>
      ১ পয়েন্ট = ৳${val} ছাড়
    </div>
    ${pts>=minRedeem?`
    <div class="form-group"><label>রিডিম করার পয়েন্ট</label>
      <input id="redeemPts" type="number" min="${minRedeem}" max="${pts}" value="${pts}" style="text-align:center;font-size:18px;font-weight:700">
    </div>
    <div style="text-align:center;font-size:13px;color:var(--accent2)" id="redeemValue">রিডিম মূল্য: ${fmt(pts*val)}</div>`
    :'<div style="text-align:center;color:var(--text2);font-size:13px">আরও পয়েন্ট দরকার রিডিম করতে</div>'}
  `,pts>=minRedeem?`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>
     <button class="btn btn-success" onclick="doRedeemPoints('${phone}')">✅ রিডিম করুন</button>`
     :`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>`);
  setTimeout(()=>{
    const ri=$('redeemPts');
    if(ri) ri.addEventListener('input',()=>{
      const rv=$('redeemValue');
      if(rv) rv.textContent='রিডিম মূল্য: '+fmt((parseInt(ri.value)||0)*(DB.loyalty.redeemValue||1));
    });
  },200);
}
function doRedeemPoints(phone){
  const pts=parseInt(($('redeemPts')||{value:0}).value)||0;
  if(pts<(DB.loyalty.minRedeem||100)){toast('ন্যূনতম পয়েন্ট পরিমাণ দিন','warn');return;}
  if(pts>getLoyaltyPoints(phone)){toast('পর্যাপ্ত পয়েন্ট নেই','warn');return;}
  const disc=redeemLoyaltyPoints(phone,pts);
  closeModal();
  toast(`✅ ${pts} পয়েন্ট রিডিম — ${fmt(disc)} ছাড় পেয়েছেন`);
  logActivity('💎','Loyalty রিডিম',`${phone} — ${pts} পয়েন্ট = ${fmt(disc)}`);
}
function renderLoyaltySettings(){
  const el=$('loyaltySettingsWrap');if(!el)return;
  const L=DB.loyalty;
  const T=L.tiers||{silver:5000,gold:15000,platinum:40000};
  el.innerHTML=`
    <div class="two-col">
      <div class="form-group"><label>পয়েন্ট রেট (প্রতি ৳)</label><input id="loy_rate" type="number" value="${L.rate||1}" min="1" placeholder="যেমন: 10 মানে ৳10 = 1pt"></div>
      <div class="form-group"><label>রিডিম মূল্য (৳/পয়েন্ট)</label><input id="loy_val" type="number" value="${L.redeemValue||1}" min="0.5" step="0.5"></div>
    </div>
    <div class="form-group"><label>ন্যূনতম রিডিম পয়েন্ট</label><input id="loy_min" type="number" value="${L.minRedeem||100}" min="1"></div>
    <div style="border-top:1px solid var(--border);margin:14px 0 10px;padding-top:12px">
      <div style="font-size:12px;font-weight:700;color:var(--text2);margin-bottom:8px">🏆 কাস্টমার টায়ার (মোট কেনাকাটার ভিত্তিতে)</div>
      <div class="two-col">
        <div class="form-group"><label>🥈 সিলভার — ন্যূনতম মোট কেনাকাটা (৳)</label><input id="loy_tier_silver" type="number" value="${T.silver}" min="0"></div>
        <div class="form-group"><label>🥇 গোল্ড — ন্যূনতম মোট কেনাকাটা (৳)</label><input id="loy_tier_gold" type="number" value="${T.gold}" min="0"></div>
      </div>
      <div class="form-group"><label>💎 প্লাটিনাম — ন্যূনতম মোট কেনাকাটা (৳)</label><input id="loy_tier_platinum" type="number" value="${T.platinum}" min="0"></div>
    </div>
    <button class="btn btn-primary btn-sm" onclick="saveLoyaltySettings()">💾 সেভ করুন</button>`;
}
function saveLoyaltySettings(){
  DB.loyalty.rate=parseFloat($('loy_rate').value)||1;
  DB.loyalty.redeemValue=parseFloat($('loy_val').value)||1;
  DB.loyalty.minRedeem=parseInt($('loy_min').value)||100;
  DB.loyalty.tiers={
    silver:parseFloat($('loy_tier_silver').value)||5000,
    gold:parseFloat($('loy_tier_gold').value)||15000,
    platinum:parseFloat($('loy_tier_platinum').value)||40000,
  };
  save(KEYS.loyalty,DB.loyalty);
  toast('💎 Loyalty সেটিংস সেভ হয়েছে');
  renderCustomers();
}
function getCustomerTier(totalSpend){
  const T=DB.loyalty.tiers||{silver:5000,gold:15000,platinum:40000};
  if(totalSpend>=T.platinum) return {name:'প্লাটিনাম',icon:'💎',color:'#8ec9ff',min:T.platinum};
  if(totalSpend>=T.gold) return {name:'গোল্ড',icon:'🥇',color:'#ffd166',min:T.gold};
  if(totalSpend>=T.silver) return {name:'সিলভার',icon:'🥈',color:'#c9d3e0',min:T.silver};
  return {name:'ব্রোঞ্জ',icon:'🥉',color:'#e8a87c',min:0};
}
function tierBadgeHtml(totalSpend,size='11px'){
  const t=getCustomerTier(totalSpend);
  return `<span style="display:inline-flex;align-items:center;gap:3px;font-size:${size};font-weight:700;color:${t.color};background:${t.color}1a;border:1px solid ${t.color}55;padding:2px 8px;border-radius:99px" title="মোট কেনাকাটা: ${fmt(totalSpend)}">${t.icon} ${t.name}</span>`;
}

