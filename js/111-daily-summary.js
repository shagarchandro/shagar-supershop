/* ══ দৈনিক সারসংক্ষেপ বার্তা (v84) ══ */
const _ds={d:null};
function _dsCalc(d){
  const prod={};DB.products.forEach(p=>prod[p.id]=p);let rev=0,cogs=0,bills=0,due=0,miss=0;const pay={},top={};
  (DB.sales||[]).forEach(s=>{if(s.status==='Cancelled'||s.status==='Returned'||localDate(s.time||s.date)!==d)return;bills++;rev+=+s.total||0;due+=+s.dueAmount||0;
    const k=String(s.payment||'অন্যান্য').split(/[ (]/)[0];pay[k]=(pay[k]||0)+(+s.total||0);
    (s.items||[]).forEach(i=>{const p=prod[i.productId||i.id],q=+i.qty||0;top[i.name]=(top[i.name]||0)+q;if(p&&+p.cost>0)cogs+=p.cost*q;else miss++;});});
  const exp=(DB.expenses||[]).filter(e=>String(e.date).slice(0,10)===d).reduce((a,e)=>a+(+e.amount||0),0);
  const cc=_asLS('ss_cash_counts',[]).find(x=>x.date===d);
  const low=DB.products.filter(p=>p.active!==false&&(+p.stock||0)<=(+p.minStock||5)).length;
  return {rev,cogs,bills,due,miss,pay,exp,gross:rev-cogs,net:rev-cogs-exp,top:Object.entries(top).sort((a,b)=>b[1]-a[1]).slice(0,3),cc,low};
}
function _dsText(d){
  const c=_dsCalc(d),n=x=>'৳'+Math.round(x).toLocaleString('en-IN'),dt=new Date(d+'T00:00:00').toLocaleDateString('bn-BD',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  const L=[`📊 *${DB.settings.name||'SuperShop'}* — দৈনিক হিসাব`,dt,'',`💰 মোট বিক্রি: *${n(c.rev)}* (${c.bills}টি বিল)`];
  if(c.bills)L.push(`🧾 গড় বিল: ${n(c.rev/c.bills)}`);
  Object.keys(c.pay).forEach(k=>L.push(`   • ${k}: ${n(c.pay[k])}`));
  if(c.due>0)L.push(`📒 নতুন বাকি: ${n(c.due)}`);
  L.push(`💸 খরচ: ${n(c.exp)}`,`📈 আনুমানিক লাভ: *${n(c.net)}*${c.miss?' (কিছু পণ্যে ক্রয়দাম নেই)':''}`);
  if(c.top.length){L.push('','🏆 সেরা বিক্রি:');c.top.forEach(([k,q],i)=>L.push(`${i+1}. ${k} — ${q} পিস`));}
  if(c.cc)L.push('',`💵 ক্যাশ গণনা: ${c.cc.diff===0?'মিলেছে ✅':'পার্থক্য '+n(c.cc.diff)}`);
  if(c.low)L.push(`⚠️ স্টক কম: ${c.low}টি পণ্য`);
  return L.join('\n');
}
function dsSet(v){_ds.d=v||today();asRender('dailysum');}
function dsPhone(v){localStorage.setItem('ss_sum_phone',v.trim());}
function dsCopy(){const t=_dsText(_ds.d);(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('সারসংক্ষেপ কপি হয়েছে ✅','success')).catch(()=>openModal('সারসংক্ষেপ','<textarea readonly style="width:100%;height:240px">'+_asE(t)+'</textarea>',''));}
function dsWa(){const ph=localStorage.getItem('ss_sum_phone')||DB.settings.phone||'';if(!ph){toast('আগে নিজের WhatsApp নম্বর লিখুন','warn');return;}window.open(`https://wa.me/${waNumber(ph)}?text=${encodeURIComponent(_dsText(_ds.d))}`,'_blank');}
function _dsRender(box){
  _ds.d=_ds.d||today();const t=_dsText(_ds.d),ph=localStorage.getItem('ss_sum_phone')||DB.settings.phone||'';
  box.innerHTML=`<div class="toolbar"><input type="date" value="${_ds.d}" max="${today()}" onchange="dsSet(this.value)" aria-label="তারিখ"><button class="btn btn-ghost btn-sm" onclick="dsSet(today())">আজ</button><button class="btn btn-ghost btn-sm" onclick="dsSet(localDate(new Date(Date.now()-864e5)))">গতকাল</button><div class="spacer"></div><input type="tel" value="${_asE(ph)}" placeholder="আপনার WhatsApp নম্বর" onchange="dsPhone(this.value)" aria-label="WhatsApp নম্বর" style="width:170px"><button class="btn btn-primary btn-sm" onclick="dsWa()">💬 WhatsApp</button><button class="btn btn-ghost btn-sm" onclick="dsCopy()">📋 কপি</button></div>
  <div class="ds-msg">${_asE(t).replace(/\*([^*]+)\*/g,'<b>$1</b>')}</div><p class="pf-n">দিনের শেষে এই বার্তা নিজের নম্বরে পাঠিয়ে রাখলে হিসাবের রেকর্ড WhatsApp-এই থাকবে।</p>`;
}
asReg({id:'dailysum',icon:'📝',label:'দৈনিক সারসংক্ষেপ',title:'দৈনিক সারসংক্ষেপ',sub:'দিনের বিক্রি, খরচ ও লাভ এক বার্তায় — কপি করুন বা নিজের WhatsApp-এ পাঠান',after:'cashcount',render:_dsRender});
