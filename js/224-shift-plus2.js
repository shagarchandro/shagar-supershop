/* ══ ক্যাশ শিফট প্লাস ২ (v198): ক্যাশ ড্রপ/পেআউট, নোট গণনা, শিফট বিশ্লেষণ (ট্রেন্ড, স্টাফ, সময়), শিফট বিস্তারিত ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=x=>en()?String(x):_asBn(x);
  const E=s=>_esc(String(s==null?'':s));
  const money=n=>fmt(Math.round(n));
  const sign=v=>(v>0?'+':'')+money(v);
  const DEN=[1000,500,200,100,50,20,10,5,2,1];
  const WHY=[['ব্যাংকে জমা','Bank deposit'],['সরবরাহকারীকে','Supplier'],['দোকানের খরচ','Shop expense'],['মালিক নিলেন','Owner took']];
  const st={den:{},open:false};
  const dropSum=s=>(s.drops||[]).reduce((a,d)=>a+(+d.amt||0),0);
  const cur=()=>_sftList().find(x=>!x.close);

  // ড্রপ বাদ দিয়ে প্রত্যাশিত
  const oCalc=window._sftCalc;
  if(typeof oCalc==='function')window._sftCalc=function(s,end){const r=oCalc.apply(this,arguments);try{const d=dropSum(s);r.drop=d;r.exp-=d;}catch(e){}return r;};

  window.sf4Drop=function(){
    const s=cur();if(!s)return;const a=+($('sf4A')||{}).value,why=(($('sf4W')||{}).value||'').trim();
    if(!(a>0)){toast(L('পরিমাণ লিখুন','Enter an amount'),'warn');return;}
    const Ls=_sftList(),x=Ls.find(y=>y.id===s.id);x.drops=x.drops||[];x.drops.push({t:new Date().toISOString(),amt:a,why:why||L('ড্রপ','Drop')});
    _asSv('ss_shifts',Ls);try{logActivity('💸','ক্যাশ ড্রপ',x.who+' — '+money(a));}catch(e){}
    toast(L('ড্রপ যোগ হয়েছে ✔','Drop recorded ✔'),'success');asRender('shifts');
  };
  window.sf4DropDel=function(i){const Ls=_sftList(),x=Ls.find(y=>!y.close);if(!x||!x.drops)return;x.drops.splice(i,1);_asSv('ss_shifts',Ls);asRender('shifts');};
  window.sf4Why=t=>{const w=$('sf4W');if(w)w.value=t;};

  // ── নোট গণনা ──
  function denTotal(){return DEN.reduce((a,d)=>a+d*(+st.den[d]||0),0);}
  window.sf4Den=function(d,v){st.den[d]=Math.max(0,Math.floor(+v||0));const t=denTotal(),e=$('sf4Tot');if(e)e.textContent=money(t);const row=$('sf4R'+d);if(row)row.textContent=money(d*st.den[d]);const c=$('sfC');if(c){c.value=t;c.dispatchEvent(new Event('input',{bubbles:true}));if(window.sf3Live)window.sf3Live();}};
  window.sf4DenToggle=function(){st.open=!st.open;const b=$('sf4Den');if(b)b.hidden=!st.open;const t=$('sf4Tg');if(t)t.setAttribute('aria-expanded',st.open);};
  window.sf4DenClear=function(){st.den={};asRender('shifts');};
  const oClose=window.sftClose;
  window.sftClose=function(){const had=cur(),d=Object.assign({},st.den),tot=denTotal(),r=oClose.apply(this,arguments);
    try{if(had){const Ls=_sftList(),x=Ls.find(y=>y.id===had.id);if(x&&x.close){if(tot>0&&Object.values(d).some(v=>v>0))x.notes=d;_asSv('ss_shifts',Ls);st.den={};st.open=false;}}}catch(e){console.error(e);}return r;};

  function dropBlock(s){
    const dr=s.drops||[],tot=dropSum(s);
    return `<div class="sf4-dp"><h4 class="st-h">💸 ${L('ক্যাশ ড্রপ / পেআউট','Cash drop / payout')} ${tot?`<small data-no-i18n>· ${money(tot)}</small>`:''}</h4>
      <p class="pf-n">${L('শিফটের মাঝে ড্রয়ার থেকে টাকা সরালে এখানে লিখুন — প্রত্যাশিত ক্যাশ থেকে বাদ যাবে।','Record cash taken out mid-shift — it is deducted from expected cash.')}</p>
      <div class="sf4-f"><input id="sf4A" type="number" min="0" inputmode="decimal" placeholder="${L('পরিমাণ ৳','Amount')}" aria-label="${L('পরিমাণ','Amount')}"><input id="sf4W" type="text" maxlength="40" placeholder="${L('কারণ','Reason')}" aria-label="${L('কারণ','Reason')}"><button type="button" class="btn btn-primary btn-sm" onclick="sf4Drop()">＋ ${L('যোগ','Add')}</button></div>
      <div class="sf4-ch">${WHY.map(w=>`<button type="button" onclick="sf4Why('${L(w[0],w[1])}')">${L(w[0],w[1])}</button>`).join('')}</div>
      ${dr.length?`<ul class="sf4-dl">${dr.map((d,i)=>`<li><span data-no-i18n>${new Date(d.t).toLocaleTimeString(en()?'en-GB':'bn-BD',{hour:'2-digit',minute:'2-digit'})} · ${E(d.why)}</span><b data-no-i18n>−${money(d.amt)}</b><button type="button" class="btn btn-ghost btn-sm" onclick="sf4DropDel(${i})" aria-label="${L('মুছুন','Delete')}">✕</button></li>`).join('')}</ul>`:''}</div>`;
  }
  function denBlock(){
    return `<div class="sf4-dn"><button type="button" id="sf4Tg" class="btn btn-ghost btn-sm" aria-expanded="${st.open}" aria-controls="sf4Den" onclick="sf4DenToggle()">🧮 ${L('নোট গণনা','Count notes')} <b data-no-i18n id="sf4Tot">${money(denTotal())}</b></button>
      <div id="sf4Den" class="sf4-den" ${st.open?'':'hidden'}>${DEN.map(d=>`<label><span data-no-i18n>৳${d}</span><input type="number" min="0" inputmode="numeric" value="${st.den[d]||''}" placeholder="0" oninput="sf4Den(${d},this.value)" aria-label="৳${d}"><em id="sf4R${d}" data-no-i18n>${st.den[d]?money(d*st.den[d]):''}</em></label>`).join('')}<button type="button" class="btn btn-ghost btn-sm" onclick="sf4DenClear()">↺ ${L('মুছুন','Clear')}</button></div></div>`;
  }

  // ── বিশ্লেষণ ──
  function insights(){
    const all=_sftList().filter(s=>s.close);if(all.length<2)return '';
    const last=all.slice(0,14).reverse(),mx=Math.max(1,...last.map(s=>Math.abs(+s.diff||0)));
    const net=all.reduce((a,s)=>a+(+s.diff||0),0),short=all.filter(s=>s.diff<0).reduce((a,s)=>a+s.diff,0),over=all.filter(s=>s.diff>0).reduce((a,s)=>a+s.diff,0);
    const W={};all.forEach(s=>{const w=W[s.who]||(W[s.who]={n:0,ok:0,net:0,abs:0,sales:0});w.n++;if(s.diff===0)w.ok++;w.net+=+s.diff||0;w.abs+=Math.abs(+s.diff||0);w.sales+=+s.cash||0;});
    const rows=Object.entries(W).sort((a,b)=>b[1].ok/b[1].n-a[1].ok/a[1].n||a[1].abs-b[1].abs);
    const P=[[L('সকাল','Morning'),5,12],[L('বিকাল','Afternoon'),12,18],[L('রাত','Night'),18,29]].map(([n,a,b])=>{const g=all.filter(s=>{let h=new Date(s.open).getHours();if(h<5)h+=24;return h>=a&&h<b;});const hrs=g.reduce((x,s)=>x+Math.max(.25,(new Date(s.close)-new Date(s.open))/36e5),0);return [n,g.length,hrs?g.reduce((x,s)=>x+(+s.cash||0),0)/hrs:0];}).filter(x=>x[1]);
    return `<div class="sf4-in"><div class="sf4-c"><h4>📊 ${L('গত ১৪ শিফটের পার্থক্য','Gap — last 14 shifts')}</h4>
      <div class="sf4-bars" role="img" aria-label="${L('পার্থক্যের চার্ট','Gap chart')}">${last.map(s=>{const d=+s.diff||0,h=d?Math.max(6,Math.round(Math.abs(d)/mx*100)):3;return `<button type="button" class="${d===0?'z':d>0?'o':'s'}" style="height:${h}%" title="${E(s.who)} · ${sign(d)}" onclick="sf4Open('${s.id}')" aria-label="${E(s.who)} ${sign(d)}"></button>`;}).join('')}</div>
      <p class="sf4-lg" data-no-i18n><span><i class="s"></i>${L('কম','Short')} ${money(short)}</span><span><i class="o"></i>${L('বেশি','Over')} +${money(over)}</span><span><i class="z"></i>${L('মিলেছে','Matched')}</span><b>${L('নিট','Net')} ${sign(net)}</b></p></div>
      <div class="sf4-c"><h4>👥 ${L('স্টাফ অনুযায়ী','By staff')}</h4><table class="as-tbl sf4-t"><thead><tr><th>${L('কে','Who')}</th><th>${L('শিফট','Shifts')}</th><th>${L('নির্ভুল','Accurate')}</th><th>${L('নিট পার্থক্য','Net gap')}</th></tr></thead><tbody>${rows.map(([k,w])=>`<tr><td data-l="${L('কে','Who')}"><b>${E(k)}</b></td><td data-l="${L('শিফট','Shifts')}" data-no-i18n>${N(w.n)}</td><td data-l="${L('নির্ভুল','Accurate')}" data-no-i18n>${N(Math.round(w.ok/w.n*100))}%</td><td data-l="${L('নিট পার্থক্য','Net gap')}" data-no-i18n class="${w.net<0?'sf4-neg':''}">${sign(w.net)}</td></tr>`).join('')}</tbody></table>
      ${P.length?`<p class="sf4-lg" data-no-i18n>${P.map(x=>`<span>${x[0]}: <b>${money(x[2])}</b>/${L('ঘণ্টা','h')}</span>`).join('')}</p>`:''}</div></div>`;
  }

  // ── বিস্তারিত ──
  window.sf4Open=function(id){
    const s=_sftList().find(x=>x.id===id);if(!s||!s.close)return;
    const mins=Math.round((new Date(s.close)-new Date(s.open))/60000),by=Object.entries(s.by||{}).sort((a,b)=>b[1]-a[1]),dr=s.drops||[],nt=s.notes?DEN.filter(d=>s.notes[d]):[];
    const df=+s.diff||0,dc=df===0?'ok':Math.abs(df)<50?'mid':'bad';
    openModal('🕒 '+E(s.who),`<div class="sf4-m"><p class="pf-n" data-no-i18n>${_opDT(s.open)} → ${_opDT(s.close)} · ${L(N(Math.floor(mins/60))+' ঘণ্টা '+N(mins%60)+' মিনিট',Math.floor(mins/60)+'h '+mins%60+'m')}</p>
      <div class="sf4-k"><div><span>${L('শুরু','Opening')}</span><b data-no-i18n>${money(s.openCash)}</b></div><div><span>${L('নগদ বিক্রি','Cash sales')}</span><b data-no-i18n>${money(s.cash)}</b></div><div><span>${L('প্রত্যাশিত','Expected')}</span><b data-no-i18n>${money(s.expected)}</b></div><div><span>${L('গোনা','Counted')}</span><b data-no-i18n>${money(s.closeCash)}</b></div></div>
      <div class="sf3-d ${dc}" style="margin:8px 0">${df===0?'✅ '+L('হিসাব মিলেছে','Matched'):df>0?L('বেশি','Over'):L('কম','Short')} <b data-no-i18n>${sign(df)}</b></div>
      <p class="pf-n" data-no-i18n>${L('বিল','Bills')}: ${N(s.bills||0)}${s.other?` · ${L('অন্য পেমেন্ট','Other payments')}: ${money(s.other)}`:''}</p>
      ${by.length?`<h4>${L('পেমেন্ট বিন্যাস','Payment mix')}</h4><div class="sf4-fav">${by.map(x=>`<span data-no-i18n>${E(x[0])} <b>${money(x[1])}</b></span>`).join('')}</div>`:''}
      ${dr.length?`<h4>${L('ক্যাশ ড্রপ','Cash drops')}</h4><div class="sf4-ol">${dr.map(d=>`<div><span data-no-i18n>${new Date(d.t).toLocaleTimeString(en()?'en-GB':'bn-BD',{hour:'2-digit',minute:'2-digit'})} · ${E(d.why)}</span><b data-no-i18n>−${money(d.amt)}</b></div>`).join('')}</div>`:''}
      ${s.out?`<p class="pf-n" data-no-i18n>${L('ড্রয়ার থেকে খরচ','Drawer expense')}: ${money(s.out)}</p>`:''}
      ${nt.length?`<h4>${L('নোট গণনা','Note count')}</h4><div class="sf4-fav">${nt.map(d=>`<span data-no-i18n>৳${d} × ${N(s.notes[d])}</span>`).join('')}</div>`:''}
      ${s.note?`<h4>${L('মন্তব্য','Note')}</h4><p data-no-i18n>${E(s.note)}</p>`:''}</div>`,
      `<button class="btn btn-ghost" onclick="sf3Print('${E(s.id)}')">🖨 ${L('স্লিপ','Slip')}</button><button class="btn btn-primary" onclick="closeModal()">${L('বন্ধ','Close')}</button>`);
  };
  function link(){
    document.querySelectorAll('#asBody .as-tbl tbody tr, .as-body .as-tbl tbody tr, .sf4-host .as-tbl tbody tr').forEach(()=>{});
    const box=document.querySelector('.sf4-root');if(!box)return;
    box.querySelectorAll('.table-wrap:not(.sf4-t) tbody tr').forEach(tr=>{
      const b=tr.querySelector('[onclick*="sf3Print"]');const m=b&&/sf3Print\('([^']+)'\)/.exec(b.getAttribute('onclick'));if(!m)return;
      const nm=tr.querySelector('td b');if(!nm||nm.dataset.sf4)return;nm.dataset.sf4='1';nm.classList.add('sf4-link');nm.tabIndex=0;nm.setAttribute('role','button');
      nm.onclick=()=>window.sf4Open(m[1]);nm.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();window.sf4Open(m[1]);}};
    });
  }

  const p=(typeof _asPages!=='undefined'?_asPages:[]).find(x=>x.id==='shifts');
  if(p){const o=p.render;p.render=function(box){const r=o.apply(this,arguments);try{
    box.classList.add('sf4-root');const s=cur();
    if(s){const cl=box.querySelector('.sf3-cl');
      if(cl){cl.insertAdjacentHTML('beforebegin',dropBlock(s));const f=cl.querySelector('.op-form');if(f)f.insertAdjacentHTML('beforebegin',denBlock());}}
    const tbs=[...box.querySelectorAll('.toolbar')],tb=tbs.find(t=>/আগের শিফট|Past shifts/.test(t.textContent));
    const ins=insights();if(tb&&ins)tb.insertAdjacentHTML('beforebegin',ins);
    link();}catch(e){console.error(e);}return r;};}
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"ক্যাশ ড্রপ / পেআউট":"Cash drop / payout","নোট গণনা":"Count notes"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
