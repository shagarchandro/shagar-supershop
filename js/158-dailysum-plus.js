/* ══ দৈনিক সারসংক্ষেপ প্লাস (v131): KPI কার্ড ও তুলনা, ৭ দিনের চার্ট, ঘণ্টাভিত্তিক বিক্রি, সেরা ৫ পণ্য, বার্তার অংশ বাছাই, প্রিন্ট ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const OK='ss_ds_opts';
  const OPT=[['pay','পেমেন্ট ভাগ','Payment split'],['cmp','আগের দিনের তুলনা','Vs previous day'],['top','সেরা বিক্রি','Top sellers'],['cash','ক্যাশ গণনা','Cash count'],['low','স্টক সতর্কতা','Low-stock alert']];
  const opts=()=>Object.assign({pay:1,cmp:1,top:1,cash:1,low:1},_asLS(OK,{}));
  const n=x=>'৳'+Math.round(x).toLocaleString('en-IN');
  const dAdd=(d,k)=>{const x=new Date(d+'T00:00:00');x.setDate(x.getDate()+k);return localDate(x);};
  function hours(d){const h=Array(24).fill(0);(DB.sales||[]).forEach(s=>{if(s.status==='Cancelled'||s.status==='Returned')return;const t=new Date(s.time||s.date);if(localDate(t)!==d)return;h[t.getHours()]+=+s.total||0;});return h;}
  const pct=(a,b)=>b?Math.round((a-b)/b*100):null;
  const arrow=p=>p==null?'':(p>=0?'▲ ':'▼ ')+Math.abs(p)+'%';

  window.ds3Opt=function(k,v){const o=opts();o[k]=v?1:0;_asSv(OK,o);asRender('dailysum');};
  window._dsText=function(d){
    const c=_dsCalc(d),o=opts(),p=_dsCalc(dAdd(d,-1)),dt=new Date(d+'T00:00:00').toLocaleDateString('bn-BD',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
    const T=[`📊 *${DB.settings.name||'SuperShop'}* — দৈনিক হিসাব`,dt,'',`💰 মোট বিক্রি: *${n(c.rev)}* (${c.bills}টি বিল)`];
    if(o.cmp&&p.rev>0){const x=pct(c.rev,p.rev);T.push(`   ${x>=0?'📈':'📉'} আগের দিনের চেয়ে ${arrow(x)}`);}
    if(c.bills)T.push(`🧾 গড় বিল: ${n(c.rev/c.bills)}`);
    if(o.pay)Object.keys(c.pay).forEach(k=>T.push(`   • ${k}: ${n(c.pay[k])}`));
    if(c.due>0)T.push(`📒 নতুন বাকি: ${n(c.due)}`);
    T.push(`💸 খরচ: ${n(c.exp)}`,`📈 আনুমানিক লাভ: *${n(c.net)}*${c.miss?' (কিছু পণ্যে ক্রয়দাম নেই)':''}`);
    if(o.top&&c.top.length){T.push('','🏆 সেরা বিক্রি:');c.top.forEach(([k,q],i)=>T.push(`${i+1}. ${k} — ${q} পিস`));}
    if(o.cash&&c.cc)T.push('',`💵 ক্যাশ গণনা: ${c.cc.diff===0?'মিলেছে ✅':'পার্থক্য '+n(c.cc.diff)}`);
    if(o.low&&c.low)T.push(`⚠️ স্টক কম: ${c.low}টি পণ্য`);
    return T.join('\n');
  };
  window.ds3Print=function(){
    const d=_ds.d||today(),c=_dsCalc(d),sh=(DB.settings&&DB.settings.name)||'SuperShop';
    const html=`<!doctype html><html><head><meta charset="utf-8"><title>Daily summary ${d}</title><style>body{font-family:'Hind Siliguri','Noto Sans Bengali',system-ui,sans-serif;margin:24px;max-width:560px;color:#111}h1{margin:0;font-size:20px}p{margin:2px 0 12px;color:#555}table{width:100%;border-collapse:collapse;font-size:13.5px}td{border:1px solid #444;padding:7px 9px}td.r{text-align:right}tr.t td{font-weight:700;background:#f6f6f6}h3{margin:16px 0 6px;font-size:14px}@media print{body{margin:10mm}}</style></head><body><h1>${_esc(sh)} — ${L('দৈনিক সারসংক্ষেপ','Daily summary')}</h1><p>${d}</p><table><tr><td>${L('মোট বিক্রি','Sales')} (${c.bills} ${L('বিল','bills')})</td><td class="r">${n(c.rev)}</td></tr><tr><td>${L('ক্রয়মূল্য','COGS')}</td><td class="r">${n(c.cogs)}</td></tr><tr><td>${L('খরচ','Expenses')}</td><td class="r">${n(c.exp)}</td></tr><tr class="t"><td>${L('আনুমানিক লাভ','Est. profit')}</td><td class="r">${n(c.net)}</td></tr>${c.due>0?`<tr><td>${L('নতুন বাকি','New due')}</td><td class="r">${n(c.due)}</td></tr>`:''}</table><h3>${L('পেমেন্ট','Payments')}</h3><table>${Object.entries(c.pay).map(([k,v])=>`<tr><td>${_esc(k)}</td><td class="r">${n(v)}</td></tr>`).join('')||'<tr><td>—</td></tr>'}</table><h3>${L('সেরা বিক্রি','Top sellers')}</h3><table>${c.top.map(([k,q])=>`<tr><td>${_esc(k)}</td><td class="r">${q}</td></tr>`).join('')||'<tr><td>—</td></tr>'}</table><script>addEventListener('load',()=>setTimeout(()=>print(),300))<\/script></body></html>`;
    try{const u=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'})),a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(u);},3000);}catch(e){toast(L('খুলতে সমস্যা','Could not open'),'error');}
  };
  function render(box){
    _ds.d=_ds.d||today();const d=_ds.d,c=_dsCalc(d),py=_dsCalc(dAdd(d,-1)),pw=_dsCalc(dAdd(d,-7)),o=opts(),ph=localStorage.getItem('ss_sum_phone')||DB.settings.phone||'';
    const days=[];for(let i=6;i>=0;i--){const k=dAdd(d,-i);days.push([k,_dsCalc(k).rev]);}const mx=Math.max(1,...days.map(x=>x[1]));
    const H=hours(d),hm=Math.max(1,...H),peak=H.indexOf(Math.max(...H)),pays=Object.entries(c.pay).sort((a,b)=>b[1]-a[1]),ps=pays.reduce((a,x)=>a+x[1],0)||1;
    const COL=['#0a7d43','#2b8cff','#e08a00','#8a5cf6','#0aa7a7','#7a8599'];
    const cmp=(a,b)=>{const x=pct(a,b);return x==null?'':`<small class="${x>=0?'up':'dn'}" data-no-i18n>${arrow(x)}</small>`;};
    const top5=(()=>{const prod={},t={};(DB.sales||[]).forEach(s=>{if(s.status==='Cancelled'||s.status==='Returned'||localDate(s.time||s.date)!==d)return;(s.items||[]).forEach(i=>{const q=+i.qty||0,r=q*(+i.price||0);const x=t[i.name]||(t[i.name]={q:0,r:0});x.q+=q;x.r+=r;});});return Object.entries(t).sort((a,b)=>b[1].r-a[1].r).slice(0,5);})();
    box.innerHTML=`<div class="toolbar"><input type="date" value="${d}" max="${today()}" onchange="dsSet(this.value)" aria-label="${L('তারিখ','Date')}"><button class="btn btn-ghost btn-sm" onclick="dsSet(today())">${L('আজ','Today')}</button><button class="btn btn-ghost btn-sm" onclick="dsSet(localDate(new Date(Date.now()-864e5)))">${L('গতকাল','Yesterday')}</button><div class="spacer"></div><button class="btn btn-ghost btn-sm" onclick="ds3Print()">🖨️ ${L('প্রিন্ট','Print')}</button></div>
    <div class="ds3-k"><div><small>${L('মোট বিক্রি','Sales')}</small><b data-no-i18n>${n(c.rev)}</b>${cmp(c.rev,py.rev)}<em>${L('গতকাল','vs prev day')}</em></div><div><small>${L('বিল','Bills')}</small><b>${c.bills}</b>${cmp(c.bills,py.bills)}<em>${L('গড়','avg')} <span data-no-i18n>${c.bills?n(c.rev/c.bills):'—'}</span></em></div><div><small>${L('খরচ','Expenses')}</small><b data-no-i18n>${n(c.exp)}</b>${cmp(c.exp,py.exp)}<em>${L('গতকাল','vs prev day')}</em></div><div class="${c.net<0?'neg':'pos'}"><small>${L('আনুমানিক লাভ','Est. profit')}</small><b data-no-i18n>${n(c.net)}</b>${cmp(c.net,py.net)}<em>${L('গত সপ্তাহ একই বার','vs last week')}: <span data-no-i18n>${n(pw.net)}</span></em></div></div>
    <div class="ds3-g"><div class="ds3-c"><h4>📅 ${L('৭ দিনের বিক্রি','Last 7 days')}</h4><div class="ds3-w">${days.map(([k,v])=>`<button type="button" class="${k===d?'on':''}" onclick="dsSet('${k}')" title="${k}: ${Math.round(v)}" aria-label="${k}"><i style="height:${Math.max(4,Math.round(v/mx*100))}%"></i><small data-no-i18n>${k.slice(8)}</small></button>`).join('')}</div></div>
    <div class="ds3-c"><h4>🕒 ${L('ঘণ্টা অনুযায়ী বিক্রি','Sales by hour')} ${H[peak]>0?`<small data-no-i18n>· ${L('ব্যস্ততম','peak')} ${String(peak).padStart(2,'0')}:00</small>`:''}</h4><div class="ds3-h">${H.slice(7).map((v,i)=>`<i style="height:${v?Math.max(5,Math.round(v/hm*100)):0}%" class="${i+7===peak&&v?'on':''}" title="${String(i+7).padStart(2,'0')}:00 — ${Math.round(v)}"></i>`).join('')}</div></div></div>
    <div class="ds3-g"><div class="ds3-c"><h4>💳 ${L('পেমেন্ট ভাগ','Payment split')}</h4>${pays.length?`<div class="ds3-st">${pays.map((x,i)=>`<i style="flex:${x[1]};background:${COL[i%6]}"></i>`).join('')}</div><div class="ds3-lg">${pays.map((x,i)=>`<span><i style="background:${COL[i%6]}"></i>${E(x[0])} <b data-no-i18n>${n(x[1])}</b> <small>${Math.round(x[1]/ps*100)}%</small></span>`).join('')}</div>`:`<p class="pf-n">${L('এই দিনে বিক্রি নেই','No sales this day')}</p>`}</div>
    <div class="ds3-c"><h4>🏆 ${L('সেরা ৫ পণ্য (আয়ে)','Top 5 products (revenue)')}</h4>${top5.length?`<ol class="ds3-t">${top5.map(([k,v])=>`<li><span>${E(k)}</span><small data-no-i18n>${v.q} ${L('পিস','pcs')}</small><b data-no-i18n>${n(v.r)}</b></li>`).join('')}</ol>`:`<p class="pf-n">—</p>`}</div></div>
    <div class="ds3-msgbar"><h4>💬 ${L('বার্তা','Message')}</h4><div class="ds3-o">${OPT.map(x=>`<label><input type="checkbox" ${o[x[0]]?'checked':''} onchange="ds3Opt('${x[0]}',this.checked)"> ${L(x[1],x[2])}</label>`).join('')}</div><div class="toolbar" style="margin-top:8px"><input type="tel" value="${E(ph)}" placeholder="${L('আপনার WhatsApp নম্বর','Your WhatsApp number')}" onchange="dsPhone(this.value)" aria-label="WhatsApp" style="width:190px"><button class="btn btn-primary btn-sm" onclick="dsWa()">💬 WhatsApp</button><button class="btn btn-ghost btn-sm" onclick="dsCopy()">📋 ${L('কপি','Copy')}</button></div></div>
    <div class="ds-msg">${_asE(_dsText(d)).replace(/\*([^*]+)\*/g,'<b>$1</b>')}</div><p class="pf-n">${L('দিনের শেষে এই বার্তা নিজের নম্বরে পাঠিয়ে রাখলে হিসাবের রেকর্ড WhatsApp-এই থাকবে।','Send this to your own number at day end to keep a record in WhatsApp.')}</p>${_dsRemHtml()}`;
  }
  const p=_asPages.find(x=>x.id==='dailysum');if(p)p.render=render;
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},700);
})();
