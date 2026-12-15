/* ══ বাকি প্লাস ৪ (v203): মাসে নতুন বাকি বনাম আদায়, আদায়ের গতি, আগামী ১৪ দিনের প্রতিশ্রুতি-পূর্বাভাস, শীর্ষ বাকিদার ও বাকির সীমা ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=x=>en()?String(x):_asBn(x);
  const E=s=>_esc(String(s==null?'':s));
  const money=n=>fmt(Math.round(n));
  const LIM='ss_due_limit';
  const lsj=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}};
  const svj=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
  const key=s=>String(s.custPhone||s.custName||'—').trim();
  const hist=s=>(s.dueHistory||[]).reduce((a,h)=>a+(+h.amount||0),0);
  const day=n=>{const d=new Date();d.setDate(d.getDate()+n);return localDate(d);};

  function stats(){
    const d0=new Date(),m=localMonth(d0),pm=localMonth(new Date(d0.getFullYear(),d0.getMonth()-1,1));
    const S=(DB.sales||[]).filter(s=>s.status!=='Cancelled'&&s.status!=='Returned'&&typeof s.dueAmount==='number');
    const init=s=>Math.max(0,(+s.total||0)-((+s.paidAmount||0)-hist(s)));
    const neu=k=>S.filter(s=>localDate(s.time).slice(0,7)===k).reduce((a,s)=>a+init(s),0);
    const sales=k=>S.filter(s=>localDate(s.time).slice(0,7)===k).reduce((a,s)=>a+(+s.total||0),0);
    let col=0,colp=0;S.forEach(s=>(s.dueHistory||[]).forEach(h=>{const k=localDate(h.time).slice(0,7);if(k===m)col+=+h.amount||0;else if(k===pm)colp+=+h.amount||0;}));
    const n0=neu(m),n1=neu(pm),s0=sales(m);
    // আদায়ের গতি
    const lags=[];S.forEach(s=>{if(s.dueAmount===0&&(s.dueHistory||[]).length){const last=Math.max(...s.dueHistory.map(h=>+new Date(h.time)));lags.push(Math.max(0,Math.round((last-new Date(s.time))/864e5)));}});
    const avg=lags.length?lags.reduce((a,b)=>a+b,0)/lags.length:null,w7=lags.length?lags.filter(x=>x<=7).length/lags.length*100:null,w30=lags.length?lags.filter(x=>x<=30).length/lags.length*100:null;
    return {n0,n1,col,colp,net:n0-col,share:s0?n0/s0*100:null,avg,w7,w30,cnt:lags.length};
  }
  function groups(){
    const g={};getDueSales().forEach(s=>{const k=key(s),r=g[k]||(g[k]={k,name:s.custName||k,due:0,n:0});r.due+=+s.dueAmount||0;r.n++;});
    return Object.values(g).sort((a,b)=>b.due-a.due);
  }
  function forecast(G){
    const P=lsj('ss_due_promise',{}),by={},dueBy={};G.forEach(g=>{dueBy[g.k]=g;});
    let over=0,overN=0;
    Object.entries(P).forEach(([k,d])=>{const g=dueBy[k];if(!g||!d)return;if(d<day(0)){over+=g.due;overN++;}else if(d<=day(13)){(by[d]=by[d]||{v:0,n:0}).v+=g.due;by[d].n++;}});
    const days=[];for(let i=0;i<14;i++){const d=day(i);days.push({d,v:(by[d]||{}).v||0,n:(by[d]||{}).n||0});}
    return {days,over,overN,tot:days.reduce((a,x)=>a+x.v,0)};
  }

  window.dx4Who=function(name){const i=$('dueSearch');if(i){i.value=i.value===name?'':name;renderDuePage();}};
  window.dx4Lim=function(){
    const G=groups(),Lm=lsj(LIM,{}),def=+Lm._def||0;
    openModal('🚧 '+L('বাকির সীমা','Credit limits'),`<p class="pf-n">${L('কোনো কাস্টমারের বাকি সীমা ছাড়ালে নিচের তালিকায় ও এখানে লাল চিহ্ন দেখাবে। ০ বা ফাঁকা = সীমা নেই।','Customers over their limit are flagged in red here and in the list. 0 or empty = no limit.')}</p>
      <div class="dx4-lr"><label for="dx4D">${L('সবার জন্য ডিফল্ট ৳','Default for everyone ৳')}</label><input id="dx4D" type="number" min="0" inputmode="numeric" value="${def||''}"></div>
      <div class="dx4-ll">${G.slice(0,12).map(g=>`<div><span data-no-i18n>${E(g.name)} <small>${money(g.due)}</small></span><input type="number" min="0" inputmode="numeric" data-k="${E(g.k)}" value="${Lm[g.k]||''}" aria-label="${E(g.name)}"></div>`).join('')}</div>`,
      `<button class="btn btn-ghost" onclick="closeModal()">${L('বাতিল','Cancel')}</button><button class="btn btn-primary" onclick="dx4LimSave()">${L('সংরক্ষণ','Save')}</button>`);
  };
  window.dx4LimSave=function(){
    const o={},d=+($('dx4D')||{}).value||0;if(d>0)o._def=d;
    document.querySelectorAll('#modalBody .dx4-ll input[data-k]').forEach(i=>{const v=+i.value;if(v>0)o[i.dataset.k]=v;});
    svj(LIM,o);closeModal();toast(L('সীমা সংরক্ষিত ✔','Limits saved ✔'),'success');renderDuePage();
  };
  const limOf=(k,Lm)=>+Lm[k]||+Lm._def||0;

  function panel(){
    const page=$('page-due');if(!page)return;let w=$('dx4');
    if(!w){w=document.createElement('div');w.id='dx4';w.className='dx4';const a=$('dx3')||$('dxBar')||$('dueAgingSummary');if(!a)return;a.insertAdjacentElement('afterend',w);}
    const S=stats(),G=groups(),F=forecast(G),Lm=lsj(LIM,{}),tot=G.reduce((a,g)=>a+g.due,0),top=G.slice(0,5),top5=top.reduce((a,g)=>a+g.due,0);
    const mx=Math.max(1,...F.days.map(x=>x.v)),netCls=S.net>0?'bad':'ok';
    const over=G.filter(g=>{const l=limOf(g.k,Lm);return l&&g.due>l;});
    const dl=d=>new Date(d+'T00:00:00').toLocaleDateString(en()?'en-GB':'bn-BD',{day:'numeric',month:'short'});
    w.innerHTML=`<div class="dx4-c"><h4>🔄 ${L('এ মাসে বাকির গতি','Credit flow this month')}</h4>
        <div class="dx4-k" data-no-i18n><div><span>${L('নতুন বাকি','New dues')}</span><b>${money(S.n0)}</b><small>${L('গত মাস','last')} ${money(S.n1)}</small></div><div><span>${L('আদায়','Collected')}</span><b>${money(S.col)}</b><small>${L('গত মাস','last')} ${money(S.colp)}</small></div></div>
        <p class="dx4-n ${netCls}" data-no-i18n>${S.net>0?'▲ '+L('মোট বাকি বেড়েছে ','Outstanding grew by ')+money(S.net):'▼ '+L('মোট বাকি কমেছে ','Outstanding shrank by ')+money(-S.net)}</p>
        ${S.share!=null?`<p class="pf-n" data-no-i18n>${L('এ মাসের বিক্রয়ের ','Credit is ')}<b>${N(S.share.toFixed(1))}%</b>${L(' বাকিতে',' of this month\'s sales')}</p>`:''}</div>
      <div class="dx4-c"><h4>⏱️ ${L('আদায়ের গতি','Collection speed')}</h4>
        ${S.avg==null?`<p class="pf-n">${L('পুরো পরিশোধিত বাকি বিল এখনো নেই','No fully-settled credit bills yet')}</p>`:`<div class="dx4-big" data-no-i18n><b>${N(S.avg.toFixed(1))}</b><span>${L('দিন — গড়ে বাকি আদায়ে লাগে','days on average to settle a due')}</span></div>
        <div class="dx4-ring" data-no-i18n><div><b>${N(Math.round(S.w7))}%</b><span>${L('৭ দিনের মধ্যে','within 7 days')}</span></div><div><b>${N(Math.round(S.w30))}%</b><span>${L('৩০ দিনের মধ্যে','within 30 days')}</span></div></div><p class="pf-n">${L(N(S.cnt)+'টি পরিশোধিত বিলের ভিত্তিতে',`Based on ${S.cnt} settled bills`)}</p>`}</div>
      <div class="dx4-c dx4-w"><h4>📅 ${L('আগামী ১৪ দিনের প্রতিশ্রুতি','Promises — next 14 days')} <small data-no-i18n>${F.tot?money(F.tot):''}</small></h4>
        <div class="dx4-bars" role="img" aria-label="${L('প্রতিশ্রুতির পূর্বাভাস','Promise forecast')}">${F.days.map(x=>`<div title="${dl(x.d)}: ${money(x.v)}${x.n?' · '+x.n:''}"><i class="${x.v?'on':''}" style="height:${x.v?Math.max(8,Math.round(x.v/mx*58)):2}px"></i><small data-no-i18n>${N(+x.d.slice(8))}</small></div>`).join('')}</div>
        ${F.overN?`<p class="dx4-n bad" data-no-i18n>⚠️ ${L(N(F.overN)+' জনের কথার তারিখ পেরিয়ে গেছে — '+money(F.over),F.overN+' promise(s) already broken — '+money(F.over))}</p>`:''}
        ${!F.tot&&!F.overN?`<p class="pf-n">${L('কারও কাছ থেকে "কবে দেবে" তারিখ নেওয়া নেই — বাকি রিমাইন্ডার পেজে তারিখ বসান।','No promise dates set — add them on the Due Reminder page.')}</p>`:''}</div>
      <div class="dx4-c dx4-w"><h4>🏆 ${L('শীর্ষ ৫ বাকিদার','Top 5 debtors')} <small data-no-i18n>${tot?N(Math.round(top5/tot*100))+'% '+L('মোট বাকির','of all dues'):''}</small><button type="button" class="btn btn-ghost btn-sm dx4-lb" onclick="dx4Lim()">🚧 ${L('বাকির সীমা','Limits')}</button></h4>
        ${top.length?top.map(g=>{const l=limOf(g.k,Lm),ov=l&&g.due>l;return `<button type="button" class="dx4-t" onclick="dx4Who('${E(String(g.name).replace(/'/g,''))}')"><span data-no-i18n>${E(g.name)}${ov?` <u>🚧 ${L('সীমা ছাড়িয়েছে','over limit')}</u>`:''}</span><div class="dx4-b"><i class="${ov?'o':''}" style="width:${Math.round(g.due/top[0].due*100)}%"></i></div><b data-no-i18n>${money(g.due)}</b></button>`;}).join(''):`<p class="pf-n">${L('কোনো বাকি নেই 🎉','No outstanding dues 🎉')}</p>`}
        ${over.length?`<p class="dx4-n bad" data-no-i18n>🚧 ${L(N(over.length)+' জন সীমা ছাড়িয়েছেন — আর বাকি দেওয়ার আগে ভাবুন',over.length+' customer(s) over their limit — think before extending more credit')}</p>`:''}</div>`;
  }
  const o=window.renderDuePage;
  window.renderDuePage=function(){const r=o.apply(this,arguments);try{panel();}catch(e){console.error(e);}return r;};
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"বাকির সীমা":"Credit limits","আদায়ের গতি":"Collection speed","শীর্ষ ৫ বাকিদার":"Top 5 debtors"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
