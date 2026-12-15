/* ══ খরচ প্লাস ৩ (v201): ক্যাটাগরিতে কোথায় বাড়ল/কমল, খরচ-বিক্রয় অনুপাত, অস্বাভাবিক ও সম্ভাব্য ডুপ্লিকেট খরচ, বার অনুযায়ী খরচ ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=x=>en()?String(x):_asBn(x);
  const E=s=>_esc(String(s==null?'':s));
  const money=n=>fmt(Math.round(n));
  const mk=(off)=>{const d=new Date();return localMonth(new Date(d.getFullYear(),d.getMonth()+off,1));};
  const sum=a=>a.reduce((s,e)=>s+(+e.amount||0),0);
  const byCat=a=>{const m={};a.forEach(e=>{m[e.cat]=(m[e.cat]||0)+(+e.amount||0);});return m;};
  const inMonth=k=>DB.expenses.filter(e=>(e.date||'').slice(0,7)===k);
  const salesIn=k=>(DB.sales||[]).filter(s=>s.status!=='Cancelled'&&s.status!=='Returned'&&localDate(s.time||s.date).slice(0,7)===k).reduce((a,s)=>a+(+s.total||0),0);

  // ── অস্বাভাবিক ও ডুপ্লিকেট ──
  function flags(){
    const out={big:{},dup:{}};
    const cut=localDate(new Date(Date.now()-90*864e5));
    const rec=DB.expenses.filter(e=>(e.date||'')>=cut);
    const g={};rec.forEach(e=>{(g[e.cat]=g[e.cat]||[]).push(e);});
    Object.values(g).forEach(a=>{if(a.length<4)return;
      a.forEach(e=>{const o=a.filter(x=>x!==e),avg=sum(o)/o.length;if(e.amount>=500&&avg>0&&e.amount>=avg*2.5)out.big[e.id]=Math.round(e.amount/avg*10)/10;});});
    const L2=DB.expenses.filter(e=>(e.date||'')>=localDate(new Date(Date.now()-30*864e5)));
    for(let i=0;i<L2.length;i++)for(let j=i+1;j<L2.length;j++){const a=L2[i],b=L2[j];
      if(String(a.title).trim().toLowerCase()===String(b.title).trim().toLowerCase()&&+a.amount===+b.amount&&Math.abs(new Date(a.date)-new Date(b.date))<=3*864e5){out.dup[a.id]=b.id;out.dup[b.id]=a.id;}}
    return out;
  }

  function movement(){
    const a=byCat(inMonth(mk(0))),b=byCat(inMonth(mk(-1))),ks=[...new Set([...Object.keys(a),...Object.keys(b)])];
    const d=ks.map(k=>({k,v:(a[k]||0)-(b[k]||0),a:a[k]||0,b:b[k]||0})).filter(x=>x.v!==0);
    const up=d.filter(x=>x.v>0).sort((x,y)=>y.v-x.v).slice(0,4),dn=d.filter(x=>x.v<0).sort((x,y)=>x.v-y.v).slice(0,3);
    const mx=Math.max(1,...d.map(x=>Math.abs(x.v)));
    const row=x=>`<div class="ex4-r"><span data-no-i18n>${E(x.k)}</span><div class="ex4-b"><i class="${x.v>0?'u':'d'}" style="width:${Math.round(Math.abs(x.v)/mx*100)}%"></i></div><b class="${x.v>0?'u':'d'}" data-no-i18n>${x.v>0?'▲ +':'▼ −'}${money(Math.abs(x.v))}</b></div>`;
    return `<div class="ex4-c"><h4>🔀 ${L('গত মাসের তুলনায় কোথায় বদলেছে','What changed vs last month')}</h4>${d.length?`${up.map(row).join('')}${dn.map(row).join('')}`:`<p class="pf-n">${L('তুলনার মতো ডেটা নেই','Not enough data to compare')}</p>`}</div>`;
  }
  function ratio(){
    const m=mk(0),p=mk(-1),e0=sum(inMonth(m)),e1=sum(inMonth(p)),s0=salesIn(m),s1=salesIn(p);
    const r0=s0?e0/s0*100:null,r1=s1?e1/s1*100:null,df=r0!=null&&r1!=null?r0-r1:null;
    return `<div class="ex4-c"><h4>⚖️ ${L('খরচ ও বিক্রয়','Expenses vs sales')}</h4>
      <div class="ex4-big" data-no-i18n><b class="${r0!=null&&r0>40?'bad':''}">${r0==null?'—':N(r0.toFixed(1))+'%'}</b><span>${L('এ মাসে বিক্রয়ের তুলনায় খরচ','of this month\'s sales spent on expenses')}</span></div>
      ${df!=null?`<p class="ex4-d ${df>0?'bad':'ok'}" data-no-i18n>${df>0?'▲':'▼'} ${N(Math.abs(df).toFixed(1))} ${L('শতাংশ-পয়েন্ট গত মাসের','pts vs last month')} (${N(r1.toFixed(1))}%)</p>`:''}
      <div class="ex4-mini" data-no-i18n><div><span>${L('বিক্রয়','Sales')}</span><b>${money(s0)}</b></div><div><span>${L('খরচ','Expenses')}</span><b>${money(e0)}</b></div><div><span>${L('বিক্রয় − খরচ','Sales − expenses')}</span><b class="${s0-e0<0?'bad':''}">${money(s0-e0)}</b></div></div>
      <p class="pf-n">${L('পণ্যের ক্রয়মূল্য ধরা হয়নি — এটি শুধু বিক্রয়ের সাথে খরচের অনুপাত।','Cost of goods is not included — this is expenses relative to sales only.')}</p></div>`;
  }
  function weekday(){
    const cut=localDate(new Date(Date.now()-56*864e5)),w=Array(7).fill(0);
    DB.expenses.filter(e=>(e.date||'')>=cut).forEach(e=>{w[new Date(e.date+'T00:00:00').getDay()]+=+e.amount||0;});
    const nm=en()?['Sun','Mon','Tue','Wed','Thu','Fri','Sat']:['রবি','সোম','মঙ্গল','বুধ','বৃহ','শুক্র','শনি'],mx=Math.max(1,...w),top=w.indexOf(Math.max(...w));
    return `<div class="ex4-c"><h4>📆 ${L('কোন বারে বেশি খরচ','Spending by weekday')} <small>${L('গত ৮ সপ্তাহ','last 8 weeks')}</small></h4>
      <div class="ex4-wd" role="img" aria-label="${L('বার অনুযায়ী খরচ','Spending by weekday')}">${w.map((v,i)=>`<div title="${nm[i]}: ${money(v)}"><i class="${i===top&&v?'on':''}" style="height:${Math.max(3,Math.round(v/mx*64))}px"></i><small>${nm[i]}</small></div>`).join('')}</div>
      ${w[top]?`<p class="pf-n" data-no-i18n>${L('সবচেয়ে বেশি: ','Highest: ')}<b>${nm[top]}</b> · ${money(w[top])}</p>`:''}</div>`;
  }
  function alerts(){
    const F=flags(),big=Object.keys(F.big),dupIds=Object.keys(F.dup),seen=new Set(),dups=[];
    dupIds.forEach(id=>{if(seen.has(id))return;seen.add(id);seen.add(F.dup[id]);dups.push([id,F.dup[id]]);});
    const get=id=>DB.expenses.find(e=>e.id===id);
    const bigRows=big.map(get).filter(Boolean).sort((a,b)=>b.amount-a.amount).slice(0,3).map(e=>`<div class="ex4-a"><span data-no-i18n>🔺 <b>${E(e.title)}</b> · ${money(e.amount)} <small>${L('সাধারণের ~'+N(F.big[e.id])+' গুণ','~'+F.big[e.id]+'× usual')}</small></span><button type="button" class="btn btn-ghost btn-sm" onclick="openExpModal('${e.id}')">${L('দেখুন','View')}</button></div>`).join('');
    const dupRows=dups.slice(0,3).map(([a,b])=>{const e=get(a),f=get(b);if(!e||!f)return '';return `<div class="ex4-a"><span data-no-i18n>⚠️ <b>${E(e.title)}</b> · ${money(e.amount)} <small>${E(e.date)} / ${E(f.date)}</small></span><button type="button" class="btn btn-ghost btn-sm" onclick="openExpModal('${f.id}')">${L('দেখুন','View')}</button></div>`;}).join('');
    return `<div class="ex4-c"><h4>🛡️ ${L('যাচাই করুন','Worth a check')}</h4>${bigRows||dupRows?`${bigRows}${dupRows}<p class="pf-n">${L('🔺 = ওই ক্যাটাগরির সাধারণ খরচের ২.৫ গুণের বেশি। ⚠️ = ৩ দিনের মধ্যে একই নাম ও পরিমাণ।','🔺 = over 2.5× the category norm. ⚠️ = same title and amount within 3 days.')}</p>`:`<p class="pf-n">✅ ${L('অস্বাভাবিক বা সম্ভাব্য ডুপ্লিকেট কিছু পাওয়া যায়নি','Nothing unusual or duplicated found')}</p>`}</div>`;
  }

  function rows(){
    const F=flags();
    document.querySelectorAll('#expBody tr').forEach(tr=>{
      const m=tr.innerHTML.match(/openExpModal\('([^']+)'/);if(!m)return;const id=m[1],t=tr.children[0];
      t.querySelectorAll('.ex4-f').forEach(x=>x.remove());
      if(F.big[id])t.insertAdjacentHTML('beforeend',`<small class="ex4-f big" data-no-i18n title="${L('সাধারণের চেয়ে অনেক বেশি','Much higher than usual')}">🔺 ${L('অস্বাভাবিক','Unusual')}</small>`);
      if(F.dup[id])t.insertAdjacentHTML('beforeend',`<small class="ex4-f dup" data-no-i18n title="${L('একই নাম ও পরিমাণ কাছাকাছি তারিখে','Same title and amount nearby')}">⚠️ ${L('ডুপ্লিকেট?','Duplicate?')}</small>`);
    });
  }
  function panel(){
    const page=$('page-expenses');if(!page)return;let w=$('ex4');
    if(!w){w=document.createElement('div');w.id='ex4';w.className='ex4';const a=$('ex3')||$('exBar')||$('expStats');a.insertAdjacentElement('afterend',w);}
    w.innerHTML=ratio()+movement()+alerts()+weekday();
  }
  const o=window.renderExp;
  window.renderExp=function(){const r=o.apply(this,arguments);try{panel();rows();}catch(e){console.error(e);}return r;};
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"খরচ ও বিক্রয়":"Expenses vs sales","যাচাই করুন":"Worth a check"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
