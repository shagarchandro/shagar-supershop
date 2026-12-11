/* ══ রিটার্ন বিশ্লেষণ প্লাস (v149): ৬ মাসের রিটার্ন হার, পণ্য-ভিত্তিক রিটার্ন হার, বারবার রিটার্ন করা ক্রেতা, স্টাফ-ভিত্তিক হার, গড় ফেরতের সময়, সাম্প্রতিক রিটার্ন তালিকা, প্রিন্ট ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  const P1=v=>Math.round(v*10)/10;
  const ok=s=>s.status!=='Cancelled';
  const mo=s=>String(s.time||s.date).slice(0,7);
  const D=d=>{const x=new Date(d);return isNaN(x)?'—':x.toLocaleDateString(en()?'en-GB':'bn-BD',{day:'numeric',month:'short'});};
  function data(){
    const all=(DB.sales||[]).filter(ok),live=_rta.m==='all'?all:all.filter(s=>mo(s)===_rta.m),R=live.filter(s=>s.refunded);
    const sold={};live.forEach(s=>(s.items||[]).forEach(i=>{sold[i.name]=(sold[i.name]||0)+(+i.qty||0);}));
    const ret={};R.forEach(s=>(s.items||[]).forEach(i=>{ret[i.name]=(ret[i.name]||0)+(+i.qty||0);}));
    const pr=Object.keys(ret).map(n=>({n,r:ret[n],s:sold[n]||ret[n],rate:ret[n]/Math.max(sold[n]||0,ret[n])*100})).filter(x=>x.s>=2).sort((a,b)=>b.rate-a.rate||b.r-a.r).slice(0,5);
    const cu={};R.forEach(s=>{const k=String(s.custPhone||'').replace(/\D/g,'').slice(-11);if(!k)return;const e=cu[k]||(cu[k]={n:s.custName||k,k,c:0,v:0});e.c++;e.v+=(+s.refundAmount||+s.total||0);});
    const rep=Object.values(cu).filter(x=>x.c>=2).sort((a,b)=>b.c-a.c).slice(0,4);
    const stB={},stR={};live.forEach(s=>{const k=s.staffName||'—';stB[k]=(stB[k]||0)+1;if(s.refunded)stR[k]=(stR[k]||0)+1;});
    const st=Object.keys(stR).map(k=>({n:k,r:stR[k],b:stB[k],rate:stR[k]/stB[k]*100})).filter(x=>x.b>=3).sort((a,b)=>b.rate-a.rate).slice(0,4);
    const lags=R.map(s=>(new Date(s.refundTime)-new Date(s.time||s.date))/864e5).filter(x=>x>=0&&isFinite(x));
    const rev=live.reduce((a,s)=>a+(+s.total||0),0),amt=R.reduce((a,s)=>a+(+s.refundAmount||+s.total||0),0);
    const m6=asMonths(6).slice().reverse().map(([k,l])=>{const a=all.filter(s=>mo(s)===k),r=a.filter(s=>s.refunded);return {k,l,n:r.length,b:a.length,rate:a.length?r.length/a.length*100:0,v:r.reduce((x,s)=>x+(+s.refundAmount||+s.total||0),0)};});
    return {R,live,pr,rep,st,avgLag:lags.length?lags.reduce((a,x)=>a+x,0)/lags.length:null,pct:rev?amt/rev*100:0,m6,amt};
  }
  window.rt5View=function(id){try{sxView(id);}catch(e){}};
  window.rt5Print=function(){
    const d=data();if(!d.R.length){toast(L('এই সময়ে রিটার্ন নেই','No returns in this period'),'warn');return;}const w=window.open('','_blank');if(!w)return;
    w.document.write(`<!doctype html><meta charset="utf-8"><title>Returns</title><style>body{font-family:sans-serif;padding:20px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:5px 8px;font-size:13px;text-align:left}.r{text-align:right}</style><h2>↩️ ${L('রিটার্ন বিশ্লেষণ','Returns analysis')} — ${E(_rta.m==='all'?L('সব সময়','All time'):_rta.m)}</h2><p>${L('রিটার্ন','Returns')}: <b>${d.R.length}</b> · ${L('ফেরত টাকা','Refunded')}: <b>${E(fmt(d.amt))}</b> · ${L('হার','Rate')}: <b>${d.live.length?P1(d.R.length/d.live.length*100):0}%</b></p><table><tr><th>${L('তারিখ','Date')}</th><th>${L('বিল','Bill')}</th><th>${L('ক্রেতা','Customer')}</th><th>${L('কারণ','Reason')}</th><th class="r">${L('ফেরত','Refund')}</th></tr>${d.R.slice().sort((a,b)=>new Date(b.refundTime||0)-new Date(a.refundTime||0)).map(s=>`<tr><td>${E(D(s.refundTime||s.time))}</td><td>${E(s.id)}</td><td>${E(s.custName||'—')}</td><td>${E(s.refundReason||'—')}</td><td class="r">${E(fmt(+s.refundAmount||+s.total||0))}</td></tr>`).join('')}</table><script>onload=()=>print()<\/script>`);w.document.close();
  };
  function panel(box){
    const old=box.querySelector('#rt5');if(old)old.remove();
    const d=data();if(!d.live.length)return;
    const mx=Math.max(1,...d.m6.map(x=>x.rate)),w=document.createElement('div');w.id='rt5';w.className='rt5';
    const row=(n,sub,v,bad)=>`<div class="rt5-r"><span data-no-i18n>${E(n)}</span><small data-no-i18n>${sub}</small><b class="${bad?'bad':''}" data-no-i18n>${v}</b></div>`;
    w.innerHTML=`<div class="rt5-kp"><div><small>${L('বিক্রির তুলনায় ফেরত টাকা','Refunds vs. revenue')}</small><b data-no-i18n>${P1(d.pct)}%</b></div><div><small>${L('গড় কতদিনে ফেরত আসে','Avg. days until return')}</small><b data-no-i18n>${d.avgLag==null?'—':N(P1(d.avgLag))+' '+L('দিন','d')}</b></div><div class="rt5-a"><button class="btn btn-ghost btn-sm" onclick="rt5Print()">🖨️ ${L('প্রিন্ট','Print')}</button></div></div>
    <div class="rt5-c"><h4>📈 ${L('৬ মাসের রিটার্ন হার (বিলের তুলনায়)','Return rate, last 6 months')}</h4><div class="rt5-tr" role="img" aria-label="${L('রিটার্ন হারের চার্ট','Return rate chart')}">${d.m6.map(x=>`<div title="${E(x.l)}: ${x.n}/${x.b}"><b data-no-i18n>${x.b?P1(x.rate)+'%':''}</b><i class="${x.rate>=5?'hi':''}" style="height:${x.n?Math.max(8,Math.round(x.rate/mx*100)):2}%"></i><span data-no-i18n>${E(String(x.l).split(' ')[0])}</span></div>`).join('')}</div></div>
    <div class="rt5-g"><div class="rt5-c"><h4>📦 ${L('পণ্যের রিটার্ন হার','Return rate by product')}</h4>${d.pr.map(x=>row(x.n,`${N(x.r)}/${N(x.s)} ${L('পিস','pcs')}`,P1(x.rate)+'%',x.rate>=10)).join('')||`<small class="pf-n">${L('পর্যাপ্ত তথ্য নেই','Not enough data')}</small>`}</div>
    <div class="rt5-c"><h4>🔁 ${L('বারবার রিটার্ন করা ক্রেতা','Repeat returners')}</h4>${d.rep.map(x=>row(x.n,N(x.c)+' '+L('বার','times'),fmt(x.v),true)).join('')||`<small class="pf-n">${L('কেউ একাধিকবার রিটার্ন করেননি 👍','No repeat returners 👍')}</small>`}
      <h4 style="margin-top:12px">👤 ${L('স্টাফ অনুযায়ী রিটার্ন হার','Return rate by staff')}</h4>${d.st.map(x=>row(x.n,`${N(x.r)}/${N(x.b)} ${L('বিল','bills')}`,P1(x.rate)+'%',x.rate>=10)).join('')||`<small class="pf-n">—</small>`}</div></div>
    <div class="rt5-c"><h4>🧾 ${L('সাম্প্রতিক রিটার্ন','Recent returns')}</h4><div class="table-wrap"><table class="as-tbl"><thead><tr><th>${L('তারিখ','Date')}</th><th>${L('বিল / ক্রেতা','Bill / customer')}</th><th>${L('কারণ','Reason')}</th><th>${L('ফেরত','Refund')}</th></tr></thead><tbody>${d.R.slice().sort((a,b)=>new Date(b.refundTime||0)-new Date(a.refundTime||0)).slice(0,8).map(s=>`<tr class="rt5-row" tabindex="0" role="button" onclick="rt5View('${E(s.id)}')" onkeydown="if(event.key==='Enter')rt5View('${E(s.id)}')"><td data-l="${L('তারিখ','Date')}" data-no-i18n>${E(D(s.refundTime||s.time))}</td><td data-l="${L('বিল','Bill')}" data-no-i18n><b>${E(s.id)}</b><br><small>${E(s.custName||'—')}</small></td><td data-l="${L('কারণ','Reason')}" data-no-i18n>${E(s.refundReason||'—')}</td><td data-l="${L('ফেরত','Refund')}" data-no-i18n><b class="st-bad">${E(fmt(+s.refundAmount||+s.total||0))}</b></td></tr>`).join('')}</tbody></table></div></div>`;
    const cards=box.querySelector('.sa-cards,.as-cards');(cards||box.firstChild).insertAdjacentElement(cards?'afterend':'afterbegin',w);
  }
  const p=_asPages.find(x=>x.id==='returns');
  if(p){const o=p.render;p.render=function(box){const r=o.apply(this,arguments);try{panel(box);}catch(e){console.error(e);}return r;};}
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},700);
})();
