/* ══ স্টক গণনা প্লাস ২ (v161): ক্যাটাগরি অনুযায়ী গণনার অগ্রগতি, "আগে এগুলো গুনুন" সুপারিশ (মূল্য × কতদিন গণা হয়নি), বারবার কম-পাওয়া পণ্য, বর্তমান গণনার প্রিন্ট শিট ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_saE(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  const CK='ss_sa5_cnt',DAY=864e5;
  const S={only:null};
  const val=p=>(+p.stock||0)*(+p.cost>0?+p.cost:(+p.price||0));
  /* বাছাই-তালিকা ফিল্টার */
  const oRows=window._saRows;
  window._saRows=function(){const r=oRows.apply(this,arguments);return S.only?r.filter(p=>S.only.has(p.id)):r;};
  /* গণনা প্রয়োগের সময় সব গণা পণ্যের সময় রেকর্ড */
  let pend=null,seen=(_asLS('ss_audits',[])[0]||{}).id;
  const oApply=window.saApply;
  window.saApply=function(){pend=Object.keys(_sa.draft.c||{}).filter(k=>_sa.draft.c[k]!==''&&_sa.draft.c[k]!==undefined);return oApply.apply(this,arguments);};
  const oRender=window.saRender;
  window.saRender=function(){
    const r=oRender.apply(this,arguments);
    try{const a=(_asLS('ss_audits',[])[0]||{}).id;if(a&&a!==seen){seen=a;if(pend){const m=_asLS(CK,{}),t=Date.now();pend.forEach(id=>{m[id]=t;});_asSv(CK,m);pend=null;}}panel();}catch(e){console.error(e);}
    return r;
  };
  function lastCount(id){const m=_asLS(CK,{}),lc=_asLS('ss_sa_last',{});let t=Math.max(+m[id]||0,+lc[id]||0);_asLS('ss_audits',[]).forEach(a=>{if((a.rows||[]).some(r=>r.pid===id)){const x=new Date(a.time).getTime();if(x>t)t=x;}});return t;}
  function sugg(){
    return DB.products.filter(p=>p.active!==false&&(+p.stock||0)>0&&_sa.draft.c[p.id]===undefined).map(p=>{const t=lastCount(p.id),age=t?Math.min(90,(Date.now()-t)/DAY):90;return {p,age,t,score:val(p)*(age/90+.1)};}).sort((a,b)=>b.score-a.score).slice(0,10);
  }
  function repeat(){
    const m={};_asLS('ss_audits',[]).forEach(a=>{if(a.undone)return;(a.rows||[]).forEach(r=>{if(r.diff<0){const e=m[r.pid]||(m[r.pid]={n:r.name,c:0,q:0,v:0,why:r.reason});e.c++;e.q+=-r.diff;e.v+=-r.diff*(+r.cost||0);}});});
    return Object.values(m).filter(x=>x.c>=2).sort((a,b)=>b.v-a.v).slice(0,5);
  }
  window.sa5Only=function(){const s=sugg();S.only=new Set(s.map(x=>x.p.id));_sa.q='';_sa.cat='';const q=$('saSearch'),c=$('saCat');if(q)q.value='';if(c)c.value='';saRender();toast(L('শুধু সুপারিশ করা ১০টি পণ্য দেখাচ্ছে','Showing the 10 suggested products'),'info');};
  window.sa5Clear=function(){S.only=null;saRender();};
  window.sa5Cat=function(id){S.only=null;_sa.cat=_sa.cat===id?'':id;const c=$('saCat');if(c)c.value=_sa.cat;saRender();};
  window.sa5Print=function(){
    const rows=DB.products.filter(p=>p.active!==false&&(!_sa.cat||p.cat===_sa.cat)).sort((a,b)=>String(a.cat).localeCompare(String(b.cat))||String(a.name).localeCompare(String(b.name)));
    const w=window.open('','_blank');if(!w)return;
    w.document.write(`<!doctype html><meta charset="utf-8"><title>Count sheet</title><style>body{font-family:sans-serif;padding:20px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:6px 8px;font-size:13px;text-align:left}td.b{width:110px}</style><h2>📋 ${L('স্টক গণনার শিট','Stock count sheet')}</h2><p>${new Date().toLocaleDateString(en()?'en-GB':'bn-BD')}</p><table><tr><th>${L('পণ্য','Product')}</th><th>${L('ক্যাটাগরি','Category')}</th><th>${L('সিস্টেম স্টক','System')}</th><th>${L('গণনা','Counted')}</th></tr>${rows.map(p=>`<tr><td>${E(p.name)}</td><td>${E((DB.cats.find(c=>c.id===p.cat)||{}).name||'')}</td><td>${+p.stock||0}</td><td class="b"></td></tr>`).join('')}</table><script>onload=()=>print()<\/script>`);w.document.close();
  };
  function panel(){
    const page=$('page-stockaudit');if(!page)return;let w=$('sa5');const anchor=page.querySelector('.sa-bar');if(!anchor)return;
    if(!w){w=document.createElement('div');w.id='sa5';w.className='sa5';anchor.insertAdjacentElement('beforebegin',w);}
    const act=DB.products.filter(p=>p.active!==false),tot=act.length,done=act.filter(p=>_sa.draft.c[p.id]!==undefined&&_sa.draft.c[p.id]!=='').length,pct=tot?Math.round(done/tot*100):0;
    const byC=(DB.cats||[]).map(c=>{const a=act.filter(p=>p.cat===c.id);return {c,n:a.length,d:a.filter(p=>_sa.draft.c[p.id]!==undefined&&_sa.draft.c[p.id]!=='').length};}).filter(x=>x.n);
    const sg=sugg(),rp=repeat();
    w.innerHTML=`<div class="sa5-c"><div class="sa5-pr"><span>${L('গণনার অগ্রগতি','Count progress')}</span><div><i style="width:${pct}%"></i></div><b data-no-i18n>${N(done)}/${N(tot)} · ${N(pct)}%</b><button class="btn btn-ghost btn-sm" onclick="sa5Print()">🖨️ ${L('গণনা শিট','Count sheet')}</button></div>
      <div class="sa5-ch">${byC.map(x=>`<button class="sa5-chip${_sa.cat===x.c.id?' on':''}${x.d===x.n?' full':''}" onclick="sa5Cat('${E(x.c.id)}')"><span data-no-i18n>${E(x.c.icon||'')} ${E(x.c.name)}</span> <b data-no-i18n>${x.d===x.n?'✓':N(x.d)+'/'+N(x.n)}</b></button>`).join('')}</div></div>
    ${S.only?`<div class="sa5-al">🎯 ${L('শুধু সুপারিশ করা পণ্য দেখাচ্ছে','Showing suggested products only')} <button class="btn btn-ghost btn-sm" onclick="sa5Clear()">✕ ${L('সব দেখান','Show all')}</button></div>`:''}
    ${sg.length&&!S.only?`<div class="sa5-c"><div class="sa5-h"><h4>🎯 ${L('আগে এগুলো গুনুন (মূল্য বেশি + অনেকদিন গণা হয়নি)','Count these first (high value, long uncounted)')}</h4><button class="btn btn-primary btn-sm" onclick="sa5Only()">${L('শুধু এগুলো দেখান','Show only these')}</button></div>${sg.slice(0,5).map(x=>`<div class="sa5-r"><span data-no-i18n>${E(x.p.icon||'📦')} <b>${E(x.p.name)}</b></span><small data-no-i18n>${E(fmt(val(x.p)))} · ${x.t?N(Math.round(x.age))+' '+L('দিন আগে গণা','d since count'):L('কখনো গণা হয়নি','never counted')}</small></div>`).join('')}</div>`:''}
    ${rp.length?`<div class="sa5-c"><h4>🔁 ${L('বারবার কম পাওয়া পণ্য (সতর্ক থাকুন)','Repeatedly short (watch closely)')}</h4>${rp.map(x=>`<div class="sa5-r"><span data-no-i18n><b>${E(x.n)}</b> <small>${N(x.c)} ${L('বার','times')} · ${E(x.why||'')}</small></span><b class="sa5-bad" data-no-i18n>−${E(fmt(x.v))}</b></div>`).join('')}</div>`:''}`;
  }
  try{if($('page-stockaudit'))panel();}catch(e){}
})();
