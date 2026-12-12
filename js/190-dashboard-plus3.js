// ══════════════════════════════════════
//  📊 ড্যাশবোর্ড v163: সাপ্তাহিক তুলনা, ১৪ দিনের ট্রেন্ড, স্মার্ট ইনসাইট
// ══════════════════════════════════════
(function(){
  const L=(b,e)=>window.LANG==='en'?e:b;
  const day=n=>localDate(new Date(Date.now()-n*86400000));
  const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0);
  const pct=(t,p)=>p>0?(t-p)/p*100:(t>0?100:null);
  const dl=(t,p)=>{const c=pct(t,p);return c==null?'<em>—</em>':`<em class="${c>=0?'up':'down'}">${c>=0?'▲':'▼'} ${Math.abs(c).toFixed(0)}%</em>`;};
  function profitOf(list){
    const pm={};DB.products.forEach(p=>pm[p.id]=p);
    return sum(list,s=>sum(s.items||[],i=>{const p=pm[i.productId];return p&&+p.cost>0?((+i.price||0)-p.cost)*(+i.qty||0):0;}));
  }
  function build(){
    const days=[];for(let i=0;i<14;i++) days.push(day(i));
    const by={};days.forEach(d=>by[d]=[]);
    const all=[...DB.sales,...DB.orders.filter(o=>o.status!=='Cancelled')];
    const inR=new Set(days);
    all.forEach(s=>{const t=s.time||s.date||s.createdAt;if(!t) return;const d=localDate(t);if(inR.has(d)) by[d].push(s);});
    const wk=a=>a.flatMap(d=>by[d]);
    const cur=wk(days.slice(0,7)),prev=wk(days.slice(7));
    const tot=s=>+s.total||0;
    const cR=sum(cur,tot),pR=sum(prev,tot),cP=profitOf(cur),pP=profitOf(prev);
    const series=days.slice().reverse().map(d=>sum(by[d],tot));
    const mx=Math.max(...series,1);
    return {cur,prev,cR,pR,cP,pP,series,mx,days:days.slice().reverse()};
  }
  function insights(){
    const out=[];const en=window.LANG==='en';
    // dues
    const dues=DB.sales.filter(s=>(+s.dueAmount||0)>0.004);
    if(dues.length) out.push({t:'warn',i:'💳',x:L(`${dues.length} টি বিলে বাকি ${fmt(sum(dues,s=>+s.dueAmount))}`,`${dues.length} bills unpaid: ${fmt(sum(dues,s=>+s.dueAmount))}`),go:'due'});
    // stock risk
    const from=day(30),vel={};
    DB.sales.forEach(s=>{if(localDate(s.time)>=from)(s.items||[]).forEach(i=>{vel[i.productId]=(vel[i.productId]||0)+(+i.qty||0);});});
    const risk=DB.products.filter(p=>p.active!==false&&vel[p.id]>0&&p.stock/(vel[p.id]/30)<7);
    if(risk.length) out.push({t:'bad',i:'📉',x:L(`${risk.length} টি দ্রুত বিক্রি পণ্যের স্টক ৭ দিনের কম`,`${risk.length} fast sellers have under 7 days of stock`),go:'products'});
    // best weekday
    const wd=new Array(7).fill(0);DB.sales.forEach(s=>{if(localDate(s.time)>=day(56)) wd[new Date(s.time).getDay()]+=s.total;});
    if(Math.max(...wd)>0){const n=en?['Sun','Mon','Tue','Wed','Thu','Fri','Sat']:['রবি','সোম','মঙ্গল','বুধ','বৃহস্পতি','শুক্র','শনি'];out.push({t:'good',i:'📅',x:L(`সবচেয়ে ভালো বিক্রির বার: ${n[wd.indexOf(Math.max(...wd))]} (৮ সপ্তাহে)`,`Best weekday: ${n[wd.indexOf(Math.max(...wd))]} (last 8 weeks)`)});}
    // top category share
    const cm={},pm={};DB.products.forEach(p=>pm[p.id]=p);let ct=0;
    DB.sales.forEach(s=>{if(localDate(s.time)>=from)(s.items||[]).forEach(i=>{const p=pm[i.productId];const c=p?p.cat:'?';const v=(+i.price||0)*(+i.qty||0);cm[c]=(cm[c]||0)+v;ct+=v;});});
    const top=Object.entries(cm).sort((a,b)=>b[1]-a[1])[0];
    if(top&&ct>0){const cat=(DB.cats||[]).find(c=>c.id===top[0]||c.name===top[0]);out.push({t:'info',i:'🏷️',x:L(`সেরা ক্যাটাগরি: ${cat?cat.name:top[0]} — ৩০ দিনের বিক্রির ${(top[1]/ct*100).toFixed(0)}%`,`Top category: ${cat?cat.name:top[0]} — ${(top[1]/ct*100).toFixed(0)}% of 30-day sales`)});}
    // expenses
    const ym=today().slice(0,7),ex=sum((DB.expenses||[]).filter(e=>String(e.date||'').slice(0,7)===ym),e=>+e.amount||0);
    const mr=sum(DB.sales.filter(s=>localDate(s.time).slice(0,7)===ym),s=>s.total);
    if(ex>0&&mr>0) out.push({t:ex/mr>0.4?'warn':'info',i:'🧾',x:L(`এ মাসের খরচ বিক্রির ${(ex/mr*100).toFixed(0)}% (${fmt(ex)})`,`This month's expenses are ${(ex/mr*100).toFixed(0)}% of sales (${fmt(ex)})`)});
    return out;
  }
  function render(){
    const page=document.getElementById('page-dashboard');const ref=document.getElementById('dashStats2')||document.getElementById('dashStats');
    if(!page||!ref) return;
    let box=document.getElementById('dash5');
    if(!box){box=document.createElement('div');box.id='dash5';box.className='d5';ref.insertAdjacentElement('afterend',box);}
    const b=build(),ins=insights();
    const bars=b.series.map((v,i)=>`<div class="d5-b${i===13?' now':''}" title="${b.days[i]}: ${fmt(v)}"><i style="height:${Math.max(v/b.mx*100,v>0?6:2)}%"></i></div>`).join('');
    const kp=(l,v,d)=>`<div class="d5-k"><span>${l}</span><b>${v}</b>${d}</div>`;
    box.innerHTML=`<div class="d5-head"><b>📈 ${L('এই সপ্তাহ বনাম গত সপ্তাহ','This week vs last week')}</b><span data-no-i18n>${L('শেষ ৭ দিন / আগের ৭ দিন','Last 7 / previous 7 days')}</span></div>
    <div class="d5-grid"><div class="d5-kpis">
      ${kp(L('বিক্রয়','Sales'),fmt(b.cR),dl(b.cR,b.pR))}
      ${kp(L('অর্ডার/বিল','Orders'),b.cur.length,dl(b.cur.length,b.prev.length))}
      ${kp(L('আনুমানিক লাভ','Est. profit'),fmt(b.cP),dl(b.cP,b.pP))}
      ${kp(L('গড় বিল','Avg bill'),fmt(b.cur.length?b.cR/b.cur.length:0),dl(b.cur.length?b.cR/b.cur.length:0,b.prev.length?b.pR/b.prev.length:0))}
    </div><div class="d5-chart"><div class="d5-bars">${bars}</div><small data-no-i18n>${L('১৪ দিনের বিক্রয় (ডানে আজ)','14-day sales (today on right)')}</small></div></div>
    ${ins.length?`<div class="d5-ins">${ins.map(x=>`<div class="d5-i ${x.t}"${x.go?` onclick="showPage('${x.go}')" style="cursor:pointer"`:''}><span>${x.i}</span><p data-no-i18n>${x.x}</p></div>`).join('')}</div>`:''}`;
  }
  const o=window.loadDash;
  window.loadDash=function(){const r=o.apply(this,arguments);try{render();}catch(e){console.error(e);}return r;};
})();
