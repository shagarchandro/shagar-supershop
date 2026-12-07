/* ══ মাসিক লাভ-ক্ষতি রিপোর্ট (v82) ══ */
let _pflM=null;
function _pfCalc(m){
  const prod={};DB.products.forEach(p=>prod[p.id]=p);
  let rev=0,cogs=0,miss=0,bills=0;const items={};
  (DB.sales||[]).forEach(s=>{if(s.status==='Cancelled'||s.status==='Returned')return;if(localMonth?localMonth(s.time||s.date)!==m:String(s.time).slice(0,7)!==m)return;
    bills++;rev+=(+s.total||0)-(+s.tax||0);
    (s.items||[]).forEach(i=>{const p=prod[i.productId||i.id],c=p&&+p.cost>0?+p.cost:0,q=+i.qty||0;if(!c){miss++;return;}cogs+=c*q;const e=items[i.name]||(items[i.name]={name:i.name,q:0,pr:0});e.q+=q;e.pr+=((+i.price||0)-c)*q;});});
  const cats={};let exp=0;
  (DB.expenses||[]).forEach(e=>{if(String(e.date).slice(0,7)!==m)return;exp+=+e.amount||0;cats[e.cat||'Other']=(cats[e.cat||'Other']||0)+(+e.amount||0);});
  const gross=rev-cogs;return {rev,cogs,gross,exp,net:gross-exp,miss,bills,cats,top:Object.values(items).sort((a,b)=>b.pr-a.pr).slice(0,5)};
}
const _pfPct=(a,b)=>b?Math.round((a-b)/Math.abs(b)*100):null;
function pflSet(m){_pflM=m;asRender('profit');}
function _pfData(){const ms=asMonths(12);_pflM=_pflM||ms[0][0];const i=ms.findIndex(x=>x[0]===_pflM),pm=ms[i+1]?ms[i+1][0]:null;return {ms,cur:_pfCalc(_pflM),prev:pm?_pfCalc(pm):null};}
function pfExport(f){const {cur,prev}=_pfData(),r=[['বিষয়','এই মাস','আগের মাস']];[['বিক্রি','rev'],['পণ্যের ক্রয়মূল্য','cogs'],['মোট লাভ','gross'],['খরচ','exp'],['নিট লাভ','net']].forEach(([l,k])=>r.push([l,Math.round(cur[k]),prev?Math.round(prev[k]):'']));Object.keys(cur.cats).forEach(k=>r.push(['খরচ: '+k,Math.round(cur.cats[k]),'']));asExport(f,'profit-'+_pflM,'লাভ-ক্ষতি '+_pflM,r);}
function _pfRender(box){
  const {ms,cur,prev}=_pfData(),d=k=>{const p=prev?_pfPct(cur[k],prev[k]):null;return p===null?'':`<em class="${p>=0?'up':'dn'}">${p>=0?'▲':'▼'} ${_asBn(Math.abs(p))}%</em>`;};
  const mx=Math.max(1,...Object.values(cur.cats));
  box.innerHTML=`<div class="toolbar"><select onchange="pflSet(this.value)" aria-label="মাস">${ms.map(([k,l])=>`<option value="${k}" ${k===_pflM?'selected':''}>${l}</option>`).join('')}</select><div class="spacer"></div><button class="btn btn-ghost btn-sm" onclick="window.print()">🖨️ প্রিন্ট</button><button class="btn btn-ghost btn-sm" onclick="pfExport('csv')">CSV</button><button class="btn btn-ghost btn-sm" onclick="pfExport('xlsx')">Excel</button></div>
  <div class="pf-hero ${cur.net>=0?'ok':'bad'}"><small>${cur.net>=0?'নিট লাভ':'নিট ক্ষতি'}</small><b>${fmt(Math.abs(cur.net))}</b>${d('net')}<span>${cur.rev?_asBn(Math.round(cur.net/cur.rev*100))+'% মার্জিন':''}</span></div>
  ${asCards([['বিক্রি ('+_asBn(cur.bills)+'টি বিল)',fmt(cur.rev)+d('rev')],['পণ্যের ক্রয়মূল্য',fmt(cur.cogs)],['মোট লাভ',fmt(cur.gross)+d('gross'),cur.gross<0?'bad':''],['খরচ (বেতন সহ)',fmt(cur.exp)+d('exp')]])}
  ${cur.miss?`<div class="pf-warn">⚠️ ${_asBn(cur.miss)}টি বিক্রির লাইনে ক্রয়দাম নেই, তাই সেগুলোর খরচ ধরা হয়নি — লাভ আসলের চেয়ে বেশি দেখাতে পারে। পণ্যে ক্রয়দাম দিন।</div>`:''}
  <div class="pf-cols"><div><h4 class="st-h">খরচের ভাগ</h4><div class="pf-box">${Object.keys(cur.cats).length?Object.keys(cur.cats).sort((a,b)=>cur.cats[b]-cur.cats[a]).map(k=>`<div class="pf-r"><span>${_asE(k)}</span><div class="sr-bar"><i style="width:${cur.cats[k]/mx*100}%"></i></div><b>${fmt(cur.cats[k])}</b></div>`).join(''):'<p class="pf-n">এই মাসে কোনো খরচ নেই</p>'}</div></div>
  <div><h4 class="st-h">সবচেয়ে লাভজনক ৫ পণ্য</h4><div class="pf-box">${cur.top.length?cur.top.map((x,i)=>`<div class="pf-r"><span>${i+1}. ${_asE(x.name)}</span><small>${_asBn(x.q)} পিস</small><b class="st-ok">${fmt(x.pr)}</b></div>`).join(''):'<p class="pf-n">ক্রয়দামসহ বিক্রি নেই</p>'}</div></div></div>`;
}
asReg({id:'profit',icon:'💹',label:'লাভ-ক্ষতি',title:'লাভ-ক্ষতি রিপোর্ট',sub:'বিক্রি, ক্রয়মূল্য ও খরচ বাদ দিয়ে মাসের নিট লাভ — আগের মাসের সঙ্গে তুলনাসহ',after:'staffrank',render:_pfRender});
