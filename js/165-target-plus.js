/* ══ বিক্রয় লক্ষ্যমাত্রা প্লাস (v138): গতি-চার্ট (আদর্শ বনাম প্রকৃত), মাইলফলক, সাপ্তাহিক ভাগ, আজকের টার্গেট, প্রস্তাবিত টার্গেট, স্টাফ অবদান, প্রিন্ট/WhatsApp ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_stE(String(s==null?'':s));
  const N=v=>en()?String(v):_stBn(v);
  function ctx(){
    const now=new Date(),cur=_stKey(now),m=_stMonth||cur,[y,mo]=m.split('-').map(Number),dim=new Date(y,mo,0).getDate();
    const isCur=m===cur,pass=isCur?now.getDate():dim,tg=+_stLS()[m]||0,S=_stSales(m);
    return {now,cur,m,y,mo,dim,isCur,pass,tg,S};
  }
  window.st5Suggest=function(f){
    const c=ctx(),a=[];for(let i=1;i<=3;i++){const d=new Date(c.y,c.mo-1-i,1);const t=_stSales(_stKey(d)).tot;if(t>0)a.push(t);}
    if(!a.length){toast(L('আগের মাসের বিক্রয় নেই','No previous sales'),'warn');return;}
    const v=Math.round(a.reduce((s,x)=>s+x,0)/a.length*f/1000)*1000;const T=_stLS();T[c.m]=v;_stSv(T);toast(L('টার্গেট সেট হয়েছে ✅','Target set ✅'),'success');try{logActivity('🎯','বিক্রয় টার্গেট',c.m+' → '+fmt(v));}catch(e){}stRender();
  };
  function summary(c){
    const pct=c.tg?Math.round(c.S.tot/c.tg*100):0,proj=c.isCur?c.S.tot/Math.max(1,c.pass)*c.dim:c.S.tot;
    return L(`🎯 বিক্রয় লক্ষ্যমাত্রা — ${c.m}\nটার্গেট: ${fmt(c.tg)}\nবিক্রি: ${fmt(c.S.tot)} (${pct}%)\nমাস শেষে সম্ভাব্য: ${fmt(proj)}`,`🎯 Sales target — ${c.m}\nTarget: ${fmt(c.tg)}\nSold: ${fmt(c.S.tot)} (${pct}%)\nProjected month-end: ${fmt(proj)}`);
  }
  window.st5Wa=function(){const c=ctx();if(!c.tg){toast(L('আগে টার্গেট সেট করুন','Set a target first'),'warn');return;}window.open('https://wa.me/?text='+encodeURIComponent(summary(c)),'_blank','noopener');};
  window.st5Print=function(){
    const c=ctx();if(!c.tg){toast(L('আগে টার্গেট সেট করুন','Set a target first'),'warn');return;}
    const w=window.open('','_blank');if(!w)return;let run=0,rows='';
    for(let d=1;d<=c.dim;d++){const v=c.S.days[d]||0;run+=v;if(v||d<=c.pass)rows+=`<tr><td>${d}</td><td>${E(fmt(v))}</td><td>${E(fmt(run))}</td><td>${E(fmt(c.tg*d/c.dim))}</td></tr>`;}
    w.document.write(`<!doctype html><meta charset="utf-8"><title>Target</title><style>body{font-family:sans-serif;padding:20px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:4px 8px;font-size:13px;text-align:left}</style><h2>${E(summary(c)).replace(/\n/g,'<br>')}</h2><table><tr><th>${L('তারিখ','Day')}</th><th>${L('বিক্রি','Sales')}</th><th>${L('ক্রমযোজিত','Cumulative')}</th><th>${L('আদর্শ গতি','Ideal pace')}</th></tr>${rows}</table><script>onload=()=>print()<\/script>`);w.document.close();
  };
  function panel(){
    const box=$('stBody');if(!box)return;const old=box.querySelector('#st5');if(old)old.remove();
    const c=ctx(),{tg,S,dim,pass,isCur}=c;
    const w=document.createElement('div');w.id='st5';w.className='st5';
    const tot=S.tot;
    /* সাজেশন */
    const a=[];for(let i=1;i<=3;i++){const t=_stSales(_stKey(new Date(c.y,c.mo-1-i,1))).tot;if(t>0)a.push(t);}
    const avg3=a.length?a.reduce((s,x)=>s+x,0)/a.length:0;
    const sug=avg3?`<div class="st5-sg"><span>💡 ${L('প্রস্তাবিত টার্গেট','Suggested target')} <small>(${L(`গত ${N(a.length)} মাসের গড়`,`avg of last ${a.length} mo`)} ${E(fmt(avg3))})</small></span>${[1,1.1,1.2].map(f=>`<button class="btn btn-ghost btn-sm" onclick="st5Suggest(${f})" data-no-i18n>${f===1?'='+E(fmt(Math.round(avg3/1000)*1000)):'+'+Math.round((f-1)*100)+'%'}</button>`).join('')}</div>`:'';
    if(!tg){w.innerHTML=sug;if(sug)box.insertBefore(w,box.firstChild);return;}
    /* গতি চার্ট */
    const W=640,H=170,pl=70,pr=10,pt=10,pb=22,mx=Math.max(tg,tot*1.05,1),X=d=>pl+(W-pl-pr)*(d-1)/Math.max(1,dim-1),Y=v=>pt+(H-pt-pb)*(1-v/mx);
    let run=0,pts=[];for(let d=1;d<=pass;d++){run+=S.days[d]||0;pts.push([X(d),Y(run)]);}
    const proj=isCur?tot/Math.max(1,pass)*dim:tot;
    const ideal=`M${X(1)},${Y(tg/dim)} L${X(dim)},${Y(tg)}`;
    const line=pts.length?'M'+pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' L'):'';
    const ahead=tot>=tg*pass/dim;
    const chart=`<svg viewBox="0 0 ${W} ${H}" class="st5-svg" role="img" aria-label="${L('টার্গেটের গতি','Pace towards target')}"><line x1="${pl}" x2="${W-pr}" y1="${Y(tg)}" y2="${Y(tg)}" class="st5-tl"/><text x="${pl-4}" y="${Y(tg)+4}" text-anchor="end" class="st5-tx" data-no-i18n>${E(fmt(tg).replace(/৳\s?/,''))}</text><path d="${ideal}" class="st5-id"/>${line?`<path d="${line}" class="st5-ac ${ahead?'up':'dn'}"/>`:''}${pts.length?`<circle cx="${pts[pts.length-1][0]}" cy="${pts[pts.length-1][1]}" r="4" class="st5-dot ${ahead?'up':'dn'}"/>`:''}<text x="${pl}" y="${H-4}" class="st5-tx">1</text><text x="${W-pr}" y="${H-4}" text-anchor="end" class="st5-tx">${dim}</text></svg>`;
    /* আজকের টার্গেট */
    const todayV=isCur?(S.days[pass]||0):0,left=isCur?dim-pass:0,needNow=isCur&&tg?Math.max(0,(tg-(tot-todayV))/(left+1)):0;
    const today=isCur?`<div class="st5-td"><span>${L('আজকের লক্ষ্য','Today\'s goal')} <b data-no-i18n>${E(fmt(needNow))}</b></span><span>${L('আজ এখন পর্যন্ত','Sold today')} <b data-no-i18n>${E(fmt(todayV))}</b></span><div class="st5-bar"><i style="width:${needNow?Math.min(100,todayV/needNow*100):100}%"></i></div></div>`:'';
    /* মাইলফলক */
    const ms=[25,50,75,100].map(p=>{const t=tg*p/100;let r=0,day=null;for(let d=1;d<=dim;d++){r+=S.days[d]||0;if(r>=t){day=d;break;}}return `<span class="st5-m ${day?'on':''}" data-no-i18n>${day?'✅':'⏳'} ${p}%${day?` <small>${L('তারিখ','day')} ${N(day)}</small>`:''}</span>`;}).join('');
    /* সাপ্তাহিক */
    const wk=[[1,7],[8,14],[15,21],[22,dim]].map(([a,b],i)=>{let s=0;for(let d=a;d<=b;d++)s+=S.days[d]||0;const goal=tg*(b-a+1)/dim,started=!isCur||a<=pass,done=s>=goal;return `<tr><td>${L('সপ্তাহ','Week')} ${N(i+1)} <small data-no-i18n>(${N(a)}–${N(b)})</small></td><td data-no-i18n>${E(fmt(goal))}</td><td data-no-i18n>${E(fmt(s))}</td><td class="${!started?'':done?'st-ok':'st-bad'}">${started?N(Math.round(s/Math.max(1,goal)*100))+'%':'—'}</td></tr>`;}).join('');
    /* স্টাফ */
    const stf={};(DB.sales||[]).forEach(s=>{if(s.status==='Cancelled'||s.status==='Returned'||s.refunded)return;const d=new Date(s.time||s.date);if(isNaN(d)||_stKey(d)!==c.m)return;const k=s.staffName||L('মালিক','Owner');stf[k]=(stf[k]||0)+(+s.total||0);});
    const sl=Object.entries(stf).sort((x,y)=>y[1]-x[1]).slice(0,5);
    const hit=Object.values(S.days).filter(v=>v>=tg/dim).length,bestD=Object.entries(S.days).sort((x,y)=>y[1]-x[1])[0];
    w.innerHTML=`${sug}${today}<div class="st5-g"><div class="st5-c"><h4>📈 ${L('গতি: আদর্শ বনাম প্রকৃত','Pace: ideal vs actual')} <small class="${ahead?'st-ok':'st-bad'}">${ahead?L('আদর্শ গতির আগে','Ahead of pace'):L('আদর্শ গতির পিছনে','Behind pace')}</small></h4>${chart}<div class="st5-lg"><span><i class="id"></i>${L('আদর্শ','Ideal')}</span><span><i class="ac"></i>${L('প্রকৃত','Actual')}</span>${isCur?`<span data-no-i18n>${L('সম্ভাব্য','Projected')}: <b>${E(fmt(proj))}</b></span>`:''}</div></div>
    <div class="st5-c"><h4>🏁 ${L('মাইলফলক','Milestones')}</h4><div class="st5-ms">${ms}</div><div class="st5-kv" data-no-i18n><span>${L('টার্গেট ছোঁয়া দিন','Days at daily goal')}: <b>${N(hit)}</b></span>${bestD?`<span>🔝 ${L('সেরা দিন','Best day')}: <b>${N(bestD[0])} — ${E(fmt(bestD[1]))}</b></span>`:''}</div>
    <h4>👤 ${L('স্টাফ অবদান','Staff contribution')}</h4>${sl.map(([n,v])=>`<div class="st5-sf"><span data-no-i18n>${E(n)}</span><div><i style="width:${tot?Math.round(v/tot*100):0}%"></i></div><b data-no-i18n>${E(fmt(v))}</b></div>`).join('')||`<small class="pf-n">—</small>`}</div></div>
    <h4 class="st-h">🗓️ ${L('সাপ্তাহিক লক্ষ্য','Weekly goals')}</h4><div class="table-wrap"><table class="st-tbl"><thead><tr><th>${L('সপ্তাহ','Week')}</th><th>${L('লক্ষ্য','Goal')}</th><th>${L('বিক্রি','Sold')}</th><th>${L('অর্জন','Achieved')}</th></tr></thead><tbody>${wk}</tbody></table></div>
    <div class="st5-act"><button class="btn btn-ghost btn-sm" onclick="st5Print()">🖨️ ${L('প্রিন্ট','Print')}</button><button class="btn btn-ghost btn-sm" onclick="st5Wa()">💬 ${L('WhatsApp-এ শেয়ার','Share on WhatsApp')}</button></div>`;
    const trk=box.querySelector('.st-track');(trk||box.firstChild).insertAdjacentElement(trk?'afterend':'beforebegin',w);
  }
  const o=window.stRender;
  window.stRender=function(){const r=o.apply(this,arguments);try{panel();}catch(e){console.error(e);}return r;};
})();
