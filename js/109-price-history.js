/* ══ দাম পরিবর্তন ও মার্জিন নজরদারি (v84) ══ */
const _ph={t:'price'};
function _phMin(){const v=localStorage.getItem('ss_ph_min');return v===null?10:+v;}
function phSnap(){
  try{const S=_asLS('ss_cost_snap',null),H=_asLS('ss_cost_hist',[]),now={};let ch=false;
    DB.products.forEach(p=>{const c=+p.cost||0;now[p.id]=c;if(S&&S[p.id]!==undefined&&S[p.id]!==c&&(S[p.id]>0||c>0)){H.unshift({pid:p.id,name:p.name,old:S[p.id],new:c,date:new Date().toISOString()});ch=true;}});
    _asSv('ss_cost_snap',now);if(ch)_asSv('ss_cost_hist',H.slice(0,200));}catch(e){}
}
function phSet(t){_ph.t=t;asRender('pricehist');}
function phMin(v){localStorage.setItem('ss_ph_min',Math.max(0,+v||0));asRender('pricehist');}
function _phPriceRows(){return DB.products.flatMap(p=>(p.priceHistory||[]).map(h=>({name:p.name,old:+h.oldPrice,new:+h.newPrice,date:h.date,cost:+p.cost||0}))).sort((a,b)=>new Date(b.date)-new Date(a.date));}
function phExport(f){
  const rows=_ph.t==='price'?[['পণ্য','আগের দাম','নতুন দাম','পরিবর্তন %','তারিখ']].concat(_phPriceRows().map(x=>[x.name,x.old,x.new,x.old?Math.round((x.new-x.old)/x.old*100):'',localDate(x.date)])):_ph.t==='cost'?[['পণ্য','আগের কেনা-দাম','নতুন','তারিখ']].concat(_asLS('ss_cost_hist',[]).map(x=>[x.name,x.old,x.new,localDate(x.date)])):[['পণ্য','কেনা','বিক্রি','মার্জিন %']].concat(_phLow().map(x=>[x.p.name,x.c,x.s,Math.round(x.m)]));
  asExport(f,'price-'+_ph.t,'দাম ইতিহাস',rows);
}
function _phLow(){const mn=_phMin();return DB.products.filter(p=>p.active!==false&&+p.cost>0&&+p.price>0).map(p=>({p,c:+p.cost,s:+p.price,m:(p.price-p.cost)/p.price*100})).filter(x=>x.m<mn).sort((a,b)=>a.m-b.m);}
const _phArr=(o,n)=>n>o?'<b class="dn">▲':'<b class="up">▼';
function _phRender(box){
  phSnap();
  const P=_phPriceRows(),C=_asLS('ss_cost_hist',[]),L=_phLow(),mo=Date.now()-30*864e5,rec=a=>a.filter(x=>new Date(x.date)>mo).length;
  let body='';
  if(_ph.t==='price')body=P.length?`<div class="table-wrap"><table class="as-tbl"><thead><tr><th>পণ্য</th><th>আগে</th><th>এখন</th><th>পরিবর্তন</th><th>তারিখ</th></tr></thead><tbody>${P.slice(0,150).map(x=>{const pc=x.old?Math.round((x.new-x.old)/x.old*100):0;return `<tr><td data-l="পণ্য"><b>${_asE(x.name)}</b></td><td data-l="আগে">${fmt(x.old)}</td><td data-l="এখন">${fmt(x.new)}</td><td data-l="পরিবর্তন"><span class="${pc>=0?'up':'dn'}"><b>${pc>=0?'▲':'▼'} ${_asBn(Math.abs(pc))}%</b></span></td><td data-l="তারিখ">${localDate(x.date)}</td></tr>`;}).join('')}</tbody></table></div>`:'<div class="sr-empty">এখনো কোনো পণ্যের বিক্রয়মূল্য বদলানো হয়নি</div>';
  else if(_ph.t==='cost')body=C.length?`<div class="table-wrap"><table class="as-tbl"><thead><tr><th>পণ্য</th><th>আগের কেনা-দাম</th><th>এখন</th><th>পরিবর্তন</th><th>তারিখ</th></tr></thead><tbody>${C.slice(0,150).map(x=>{const pc=x.old?Math.round((x.new-x.old)/x.old*100):0;return `<tr><td data-l="পণ্য"><b>${_asE(x.name)}</b></td><td data-l="আগের কেনা-দাম">${fmt(x.old)}</td><td data-l="এখন">${fmt(x.new)}</td><td data-l="পরিবর্তন">${x.old?`<span class="${pc>0?'dn':'up'}"><b>${pc>0?'▲':'▼'} ${_asBn(Math.abs(pc))}%</b></span>`:'নতুন'}</td><td data-l="তারিখ">${localDate(x.date)}</td></tr>`;}).join('')}</tbody></table></div><p class="pf-n">কেনা-দাম বদলের রেকর্ড এই পেজ চালু হওয়ার পর থেকে জমা হয় (GRN বা পণ্য এডিট থেকে)।</p>`:'<div class="sr-empty">এখনো কেনা-দামের কোনো পরিবর্তন ধরা পড়েনি। এখন থেকে নজর রাখা হচ্ছে।</div>';
  else body=L.length?`<div class="table-wrap"><table class="as-tbl"><thead><tr><th>পণ্য</th><th>কেনা</th><th>বিক্রি</th><th>লাভ / পিস</th><th>মার্জিন</th></tr></thead><tbody>${L.map(x=>`<tr><td data-l="পণ্য"><b>${_asE(x.p.name)}</b></td><td data-l="কেনা">${fmt(x.c)}</td><td data-l="বিক্রি">${fmt(x.s)}</td><td data-l="লাভ / পিস" class="${x.s<x.c?'st-bad':''}">${fmt(x.s-x.c)}</td><td data-l="মার্জিন"><span class="ro-b ${x.m<0?'bad':'warn'}">${_asBn(Math.round(x.m))}%</span></td></tr>`).join('')}</tbody></table></div>`:'<div class="sr-empty">সব পণ্যের মার্জিন ভালো আছে 🎉 (ক্রয়দাম দেওয়া পণ্যগুলোর মধ্যে)</div>';
  box.innerHTML=`<div class="toolbar">${asTabs([['price','বিক্রয়-দাম বদল'],['cost','কেনা-দাম বদল'],['margin','কম মার্জিন']],_ph.t,'phSet')}<div class="spacer"></div>${_ph.t==='margin'?`<label class="ro-lb">সতর্ক মার্জিন <input type="number" min="0" max="90" value="${_phMin()}" onchange="phMin(this.value)" style="width:64px;height:34px">%</label>`:''}<button class="btn btn-ghost btn-sm" onclick="phExport('csv')">CSV</button><button class="btn btn-ghost btn-sm" onclick="phExport('xlsx')">Excel</button></div>
  ${asCards([['৩০ দিনে দাম বদল',_asBn(rec(P))+'টি'],['৩০ দিনে কেনা-দাম বদল',_asBn(rec(C))+'টি'],['কম মার্জিনের পণ্য',_asBn(L.length)+'টি',L.length?'bad':''],['ক্রয়দাম নেই এমন পণ্য',_asBn(DB.products.filter(p=>!(+p.cost>0)).length)+'টি']])}${body}`;
}
setTimeout(phSnap,1500);setInterval(phSnap,20000);
asReg({id:'pricehist',icon:'📈',label:'দাম ইতিহাস',title:'দাম ও মার্জিন নজরদারি',sub:'দাম কবে কত বদলেছে এবং কোন পণ্যে লাভের মার্জিন কমে গেছে',after:'profit',render:_phRender});
