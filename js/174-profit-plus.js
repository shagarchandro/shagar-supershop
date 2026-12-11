/* ══ লাভ-ক্ষতি প্লাস (v147): আয়-ব্যয়ের ধাপ-চার্ট, ১২ মাসের ট্রেন্ড, দৈনিক লাভ, ব্রেক-ইভেন, ক্যাটাগরি লাভ, কম-মার্জিন পণ্য, ছাড় ও বাকির প্রভাব, প্রিন্ট/WhatsApp ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  const P=v=>Math.round(v*10)/10;
  const mk=v=>{v=Math.round(v);const a=Math.abs(v);return (v<0?'−':'')+(a>=1e5?P(a/1e5)+(en()?'L':'ল'):a>=1e3?P(a/1e3)+'k':a);};
  function calc2(m){
    const prod={};DB.products.forEach(p=>prod[p.id]=p);
    const days={},cats={},items={};let disc=0,due=0,rev=0;
    (DB.sales||[]).forEach(s=>{if(s.status==='Cancelled'||s.status==='Returned')return;const t=s.time||s.date;if(localMonth?localMonth(t)!==m:String(t).slice(0,7)!==m)return;
      const k=+String(localDate(t)).slice(8,10),D=days[k]||(days[k]={rev:0,cogs:0});const r=(+s.total||0)-(+s.tax||0);D.rev+=r;rev+=r;disc+=+s.discount||0;due+=+s.dueAmount||0;
      (s.items||[]).forEach(i=>{const p=prod[i.productId||i.id],c=p&&+p.cost>0?+p.cost:0,q=+i.qty||0;if(!c)return;D.cogs+=c*q;
        const ct=p.cat||'',ce=cats[ct]||(cats[ct]={rev:0,pr:0});ce.rev+=(+i.price||0)*q;ce.pr+=((+i.price||0)-c)*q;
        const e=items[i.name]||(items[i.name]={name:i.name,q:0,rev:0,pr:0});e.q+=q;e.rev+=(+i.price||0)*q;e.pr+=((+i.price||0)-c)*q;});});
    return {days,cats,items:Object.values(items),disc,due,rev};
  }
  const catName=id=>{const c=(DB.cats||[]).find(x=>x.id===id);return c?c.name:L('অন্যান্য','Other');};
  window.pf5Print=function(){
    const {cur,prev}=_pfData(),w=window.open('','_blank');if(!w)return;
    const rows=[[L('বিক্রি','Revenue'),'rev'],[L('পণ্যের ক্রয়মূল্য','Cost of goods'),'cogs'],[L('মোট লাভ','Gross profit'),'gross'],[L('খরচ','Expenses'),'exp'],[L('নিট লাভ','Net profit'),'net']];
    w.document.write(`<!doctype html><meta charset="utf-8"><title>P&L</title><style>body{font-family:sans-serif;padding:24px;max-width:700px;margin:auto}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:7px 10px;font-size:14px;text-align:left}.r{text-align:right}.t td{font-weight:700;background:#f1f1f1}</style><h2>💹 ${L('লাভ-ক্ষতির হিসাব','Profit & loss statement')} — ${E(_pflM)}</h2><table><tr><th></th><th class="r">${L('এই মাস','This month')}</th>${prev?`<th class="r">${L('আগের মাস','Prev. month')}</th>`:''}</tr>${rows.map(([l,k])=>`<tr class="${k==='gross'||k==='net'?'t':''}"><td>${l}</td><td class="r">${E(fmt(cur[k]))}</td>${prev?`<td class="r">${E(fmt(prev[k]))}</td>`:''}</tr>`).join('')}</table>${Object.keys(cur.cats).length?`<h3>${L('খরচের বিবরণ','Expense breakdown')}</h3><table>${Object.entries(cur.cats).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<tr><td>${E(k)}</td><td class="r">${E(fmt(v))}</td></tr>`).join('')}</table>`:''}<script>onload=()=>print()<\/script>`);w.document.close();
  };
  window.pf5Wa=function(){
    const {cur}=_pfData(),t=L(`💹 লাভ-ক্ষতি — ${_pflM}\nবিক্রি: ${fmt(cur.rev)}\nক্রয়মূল্য: ${fmt(cur.cogs)}\nমোট লাভ: ${fmt(cur.gross)}\nখরচ: ${fmt(cur.exp)}\n${cur.net>=0?'নিট লাভ':'নিট ক্ষতি'}: ${fmt(Math.abs(cur.net))}`,`💹 Profit & loss — ${_pflM}\nRevenue: ${fmt(cur.rev)}\nCost of goods: ${fmt(cur.cogs)}\nGross profit: ${fmt(cur.gross)}\nExpenses: ${fmt(cur.exp)}\n${cur.net>=0?'Net profit':'Net loss'}: ${fmt(Math.abs(cur.net))}`);
    window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank','noopener');
  };
  window.pf5Mo=function(m){pflSet(m);};
  function panel(box){
    const old=box.querySelector('#pf5');if(old)old.remove();
    const {ms,cur}=_pfData(),x=calc2(_pflM);
    /* ধাপ-চার্ট */
    const mx=Math.max(1,cur.rev,cur.cogs,cur.exp,Math.abs(cur.net)),bar=(l,v,c,off)=>`<div class="pf5-wf"><span>${l}</span><div><i class="${c}" style="margin-left:${off.toFixed(1)}%;width:${Math.max(0.8,Math.abs(v)/mx*100).toFixed(1)}%"></i></div><b data-no-i18n class="${v<0?'bad':''}">${E(fmt(v))}</b></div>`;
    const sc=v=>Math.max(0,v)/mx*100;
    const wf=bar(L('বিক্রি','Revenue'),cur.rev,'g',0)+bar(L('− ক্রয়মূল্য','− Cost of goods'),-cur.cogs,'r',sc(cur.rev-cur.cogs))+bar(L('= মোট লাভ','= Gross profit'),cur.gross,'g',0)+bar(L('− খরচ','− Expenses'),-cur.exp,'r',sc(cur.gross-cur.exp))+bar(cur.net>=0?L('= নিট লাভ','= Net profit'):L('= নিট ক্ষতি','= Net loss'),cur.net,cur.net>=0?'g':'r',0);
    /* ১২ মাসের ট্রেন্ড */
    const tr=ms.slice().reverse().map(([k,l])=>({k,l,c:_pfCalc(k)})),tmx=Math.max(1,...tr.map(t=>Math.abs(t.c.net)));
    const ok=tr.filter(t=>t.c.bills>0),best=ok.slice().sort((a,b)=>b.c.net-a.c.net)[0],worst=ok.length>1?ok.slice().sort((a,b)=>a.c.net-b.c.net)[0]:null;
    /* দৈনিক */
    const dm=new Date(+_pflM.slice(0,4),+_pflM.slice(5,7),0).getDate(),dd=[];for(let d=1;d<=dm;d++){const D=x.days[d];dd.push(D?D.rev-D.cogs:0);}
    const dmx=Math.max(1,...dd.map(Math.abs));
    /* ব্রেক-ইভেন */
    const gm=cur.rev?cur.gross/cur.rev:0,be=gm>0?cur.exp/gm:null,bp=be?Math.min(100,Math.round(cur.rev/be*100)):null;
    /* ক্যাটাগরি / কম মার্জিন */
    const cl=Object.entries(x.cats).map(([k,v])=>({n:catName(k),pr:v.pr,mg:v.rev?v.pr/v.rev*100:0})).sort((a,b)=>b.pr-a.pr).slice(0,5),cmx=Math.max(1,...cl.map(c=>Math.abs(c.pr)));
    const low=x.items.filter(i=>i.rev>0&&i.pr/i.rev<0.1&&i.q>0).sort((a,b)=>a.pr/a.rev-b.pr/b.rev).slice(0,5);
    const dr=x.rev?x.disc/(x.rev+x.disc)*100:0;
    const w=document.createElement('div');w.id='pf5';w.className='pf5';
    w.innerHTML=`<div class="pf5-act"><button class="btn btn-ghost btn-sm" onclick="pf5Print()">🧾 ${L('হিসাব প্রিন্ট','Print statement')}</button><button class="btn btn-ghost btn-sm" onclick="pf5Wa()">💬 ${L('WhatsApp-এ শেয়ার','Share on WhatsApp')}</button></div>
    <div class="pf5-g"><div class="pf5-c"><h4>🧮 ${L('আয় থেকে নিট লাভ — ধাপে ধাপে','From revenue to net profit')}</h4>${wf}</div>
    <div class="pf5-c"><h4>⚖️ ${L('ব্রেক-ইভেন','Break-even')}</h4>${be?`<p class="pf5-be" data-no-i18n>${L('এই মাসের খরচ তুলতে বিক্রি লাগবে','Sales needed to cover expenses')}: <b>${E(fmt(be))}</b></p><div class="pf5-bar"><i class="${bp>=100?'ok':''}" style="width:${bp}%"></i></div><small>${bp>=100?L('✅ খরচ উঠে গেছে — এখন থেকে নিট লাভ হচ্ছে','✅ Covered — everything now is net profit'):L(`${N(bp)}% অর্জিত, আরও ${fmt(be-cur.rev)} বিক্রি দরকার`,`${bp}% reached — ${fmt(be-cur.rev)} more in sales needed`)}</small>`:`<small class="pf-n">${L('ক্রয়দাম সহ বিক্রি নেই','No sales with cost price')}</small>`}
      <div class="pf5-kv" data-no-i18n><span>${L('মোট লাভের হার','Gross margin')}<b>${P(gm*100)}%</b></span><span>${L('দেওয়া ছাড়','Discounts given')}<b>${E(fmt(x.disc))}</b><small>${P(dr)}%</small></span><span>${L('বাকি পড়ে আছে','Unpaid (due)')}<b>${E(fmt(x.due))}</b></span></div></div></div>
    <div class="pf5-c"><h4>📈 ${L('১২ মাসের নিট লাভ','Net profit — last 12 months')} ${best?`<small data-no-i18n>🔝 ${E(best.l)} ${E(mk(best.c.net))}${worst?` · 🔻 ${E(worst.l)} ${E(mk(worst.c.net))}`:''}</small>`:''}</h4><div class="pf5-tr" role="group">${tr.map(t=>`<button type="button" class="${t.k===_pflM?'sel':''}" onclick="pf5Mo('${t.k}')" title="${E(t.l)}: ${E(fmt(t.c.net))}" aria-label="${E(t.l)}: ${E(fmt(t.c.net))}"><i class="${t.c.net<0?'neg':''}" style="height:${t.c.bills||t.c.exp?Math.max(5,Math.round(Math.abs(t.c.net)/tmx*100)):2}%"></i><span data-no-i18n>${E(String(t.l).split(' ')[0])}</span></button>`).join('')}</div></div>
    <div class="pf5-c"><h4>📅 ${L('দৈনিক মোট লাভ','Daily gross profit')}</h4><div class="pf5-dy" role="img" aria-label="${L('দৈনিক লাভ','Daily profit')}">${dd.map((v,i)=>`<i class="${v<0?'neg':''}" title="${N(i+1)}: ${E(fmt(v))}" style="height:${v?Math.max(6,Math.round(Math.abs(v)/dmx*100)):2}%"></i>`).join('')}</div></div>
    <div class="pf5-g"><div class="pf5-c"><h4>📂 ${L('ক্যাটাগরি অনুযায়ী লাভ','Profit by category')}</h4>${cl.map(c=>`<div class="pf5-wf"><span data-no-i18n>${E(c.n)}</span><div><i class="${c.pr<0?'r':'g'}" style="width:${Math.max(2,Math.abs(c.pr)/cmx*100).toFixed(0)}%"></i></div><b data-no-i18n>${E(fmt(c.pr))}<small> ${P(c.mg)}%</small></b></div>`).join('')||`<small class="pf-n">—</small>`}</div>
    <div class="pf5-c"><h4>⚠️ ${L('কম মার্জিনের পণ্য (১০%-এর নিচে)','Low-margin products (<10%)')}</h4>${low.map(i=>`<div class="pf5-wf"><span data-no-i18n>${E(i.name)}</span><small data-no-i18n>${N(i.q)} ${L('পিস','pcs')}</small><b data-no-i18n class="${i.pr<0?'bad':''}">${P(i.pr/i.rev*100)}%</b></div>`).join('')||`<small class="pf-n">${L('সব পণ্যে ভালো মার্জিন 👍','All products have healthy margins 👍')}</small>`}</div></div>`;
    const hero=box.querySelector('.pf-hero');(hero||box.firstChild).insertAdjacentElement(hero?'afterend':'afterbegin',w);
  }
  const p=_asPages.find(x=>x.id==='profit');
  if(p){const o=p.render;p.render=function(box){const r=o.apply(this,arguments);try{panel(box);}catch(e){console.error(e);}return r;};}
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},700);
})();
