/* ══ বাকি রিমাইন্ডার প্লাস ৩ (v202): বাকির বয়স-ভাগ, আদায়ের অগ্রগতি ও লক্ষ্য, ঝুঁকি চিহ্ন, যোগাযোগের ফলাফল-লগ, বাকিদারের বিস্তারিত ও বিবরণী ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=x=>en()?String(x):_asBn(x);
  const E=s=>_esc(String(s==null?'':s));
  const money=n=>fmt(Math.round(n));
  const LOG='ss_due_log',GOAL='ss_due_goal';
  const lsj=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}};
  const svj=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
  const st={ag:''};
  const BK=[['a',0,7,L('০–৭ দিন','0–7 days')],['b',8,30,L('৮–৩০ দিন','8–30 days')],['c',31,60,L('৩১–৬০ দিন','31–60 days')],['d',61,1e9,L('৬০+ দিন','60+ days')]];
  const OUT={call:['📞','ফোনে কথা হয়েছে','Spoke on phone'],noans:['📵','ফোন ধরেনি','Did not answer'],later:['⏳','পরে দেবে বলেছে','Will pay later'],visit:['🚶','দোকানে আসবে','Will visit'],deny:['❌','দিতে অস্বীকার','Refused']};
  const ol=k=>OUT[k][en()?2:1];
  const bk=age=>(BK.find(b=>age>=b[1]&&age<=b[2])||BK[3])[0];
  const keyEq=(a,b)=>String(a).replace(/'/g,'')===String(b).replace(/'/g,'');
  const rowOf=k=>_drData().find(x=>keyEq(x.key,k));
  const logOf=k=>{const g=lsj(LOG,{});const kk=Object.keys(g).find(x=>keyEq(x,k));return kk?g[kk]:[];};

  // ── ঝুঁকি ──
  function risk(x,avg){
    let s=0;s+=x.old>60?3:x.old>30?2:x.old>7?1:0;if(avg&&x.due>=avg*2)s+=1;if(x.st==='late')s+=2;
    if(x.sent&&x.sent.n>=2&&!x.promise)s+=1;
    const lg=logOf(x.key);if(lg.filter(l=>l.o==='noans'||l.o==='deny').length>=2)s+=1;
    return s>=4?'hi':s>=2?'md':'lo';
  }
  const RL={hi:[L('উচ্চ ঝুঁকি','High risk'),'hi'],md:[L('মাঝারি','Medium'),'md'],lo:[L('কম ঝুঁকি','Low'),'lo']};

  // ── আদায় ──
  function collected(from){
    let t=0;(DB.sales||[]).forEach(s=>(s.dueHistory||[]).forEach(h=>{if(h.time&&localDate(h.time)>=from)t+=+h.amount||0;}));return t;
  }
  function collectedIn(m){let t=0;(DB.sales||[]).forEach(s=>(s.dueHistory||[]).forEach(h=>{if(h.time&&localDate(h.time).slice(0,7)===m)t+=+h.amount||0;}));return t;}
  window.dr4Goal=function(v){const n=Math.max(0,+v||0);try{localStorage.setItem(GOAL,String(n));}catch(e){}asRender('duereminder');};
  window.dr4Ag=function(k){st.ag=st.ag===k?'':k;asRender('duereminder');};

  function block(){
    const A=_drData(),tot=A.reduce((a,x)=>a+x.due,0),avg=A.length?tot/A.length:0;
    const by={a:[0,0],b:[0,0],c:[0,0],d:[0,0]};A.forEach(x=>{const k=bk(x.old);by[k][0]+=x.due;by[k][1]++;});
    const mx=Math.max(1,...Object.values(by).map(v=>v[0]));
    const d0=new Date(),m=localMonth(d0),pm=localMonth(new Date(d0.getFullYear(),d0.getMonth()-1,1));
    const cm=collectedIn(m),cp=collectedIn(pm),wk=collected(localDate(new Date(Date.now()-6*864e5)));
    const goal=+localStorage.getItem(GOAL)||0,gp=goal?Math.min(100,cm/goal*100):0;
    const hi=A.filter(x=>risk(x,avg)==='hi').length;
    return `<div class="dr4"><div class="dr4-c"><h4>🕰️ ${L('বাকির বয়স','Age of dues')} <small>${L('চাপলে ফিল্টার','click to filter')}</small></h4>
      ${BK.map(b=>`<button type="button" class="dr4-ag ${st.ag===b[0]?'on':''}" aria-pressed="${st.ag===b[0]}" onclick="dr4Ag('${b[0]}')"><span>${b[3]}</span><div class="dr4-b"><i class="k${b[0]}" style="width:${Math.round(by[b[0]][0]/mx*100)}%"></i></div><b data-no-i18n>${money(by[b[0]][0])}</b><small data-no-i18n>${N(by[b[0]][1])}${L(' জন',' ppl')}</small></button>`).join('')}</div>
      <div class="dr4-c"><h4>💰 ${L('আদায়ের অগ্রগতি','Collection progress')}</h4>
      <div class="dr4-k" data-no-i18n><div><span>${L('এ মাসে আদায়','Collected this month')}</span><b>${money(cm)}</b></div><div><span>${L('গত ৭ দিনে','Last 7 days')}</span><b>${money(wk)}</b></div><div><span>${L('গত মাসে','Last month')}</span><b>${money(cp)}</b></div><div><span>${L('উচ্চ ঝুঁকির বাকিদার','High-risk debtors')}</span><b class="${hi?'bad':''}">${N(hi)}</b></div></div>
      <div class="dr4-gl"><label for="dr4G">${L('মাসিক আদায়ের লক্ষ্য ৳','Monthly goal ৳')}</label><input id="dr4G" type="number" min="0" inputmode="numeric" value="${goal||''}" placeholder="${L('যেমন ২০০০০','e.g. 20000')}" onchange="dr4Goal(this.value)"></div>
      ${goal?`<div class="dr4-pr" role="progressbar" aria-valuenow="${Math.round(gp)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${gp}%"></i></div><p class="pf-n" data-no-i18n>${N(Math.round(gp))}% — ${cm>=goal?'🎉 '+L('লক্ষ্য পূর্ণ','Goal reached'):L('বাকি '+money(goal-cm),money(goal-cm)+' to go')}</p>`:''}</div></div>`;
  }

  // ── লগ ──
  window.dr4Log=function(k,o){
    const g=lsj(LOG,{}),kk=Object.keys(g).find(x=>keyEq(x,k))||k,n=(($('dr4N')||{}).value||'').trim().slice(0,120);
    (g[kk]=g[kk]||[]).unshift({t:new Date().toISOString(),o,n});g[kk]=g[kk].slice(0,30);svj(LOG,g);
    toast(L('লগ যোগ হয়েছে ✔','Logged ✔'),'success');dr4Open(k);asRender('duereminder');
  };
  window.dr4LogDel=function(k,i){const g=lsj(LOG,{}),kk=Object.keys(g).find(x=>keyEq(x,k));if(kk){g[kk].splice(i,1);svj(LOG,g);}dr4Open(k);asRender('duereminder');};

  // ── বিস্তারিত ──
  window.dr4Open=function(k){
    const r=rowOf(k);if(!r){closeModal();return;}
    const bills=getDueSales().filter(s=>(s.custPhone||s.custName||'?').trim().replace(/'/g,'')===String(r.key).replace(/'/g,'')).sort((a,b)=>new Date(a.time)-new Date(b.time));
    const lg=logOf(r.key),ks=String(r.key).replace(/'/g,'');
    openModal('⏰ '+E(r.name),`<div class="dr4-m"><p class="pf-n" data-no-i18n>${E(r.phone||L('ফোন নেই','No phone'))} · ${L('মোট বাকি','Total due')}: <b>${money(r.due)}</b> · ${L(N(r.old)+' দিনের পুরনো',r.old+'d old')}</p>
      <h4>${L('বাকি বিল','Open bills')}</h4><div class="dr4-bl">${bills.map(s=>{const a=Math.floor((Date.now()-new Date(s.time))/864e5);return `<div><span data-no-i18n>${E(s.id||'')} · ${localDate(s.time)} <small>${L(N(a)+' দিন',a+'d')}</small></span><b data-no-i18n>${money(s.dueAmount)}</b><button type="button" class="btn btn-success btn-sm" onclick="closeModal();openCollectDueModal('${E(s.id)}')">💰 ${L('আদায়','Collect')}</button></div>`;}).join('')}</div>
      <h4>${L('যোগাযোগের ফল লিখুন','Log the contact outcome')}</h4><div class="dr4-o">${Object.keys(OUT).map(o=>`<button type="button" onclick="dr4Log('${E(ks)}','${o}')">${OUT[o][0]} ${ol(o)}</button>`).join('')}</div>
      <input id="dr4N" type="text" maxlength="120" class="dr4-nt" placeholder="${L('ঐচ্ছিক নোট (যেমন: শুক্রবার দেবে)','Optional note (e.g. will pay Friday)')}" aria-label="${L('নোট','Note')}">
      ${lg.length?`<h4>${L('যোগাযোগের ইতিহাস','Contact history')}</h4><div class="dr4-lg">${lg.slice(0,8).map((l,i)=>`<div><span data-no-i18n>${OUT[l.o]?OUT[l.o][0]:'•'} ${OUT[l.o]?ol(l.o):''} <small>${localDate(l.t)}</small>${l.n?`<em>${E(l.n)}</em>`:''}</span><button type="button" class="btn btn-ghost btn-sm" onclick="dr4LogDel('${E(ks)}',${i})" aria-label="${L('মুছুন','Delete')}">✕</button></div>`).join('')}</div>`:''}</div>`,
      `${r.phone?`<button class="btn btn-whatsapp" onclick="closeModal();drWa('${E(ks)}')">💬 WhatsApp</button>`:''}<button class="btn btn-ghost" onclick="dr4Print('${E(ks)}')">🖨 ${L('বিবরণী','Statement')}</button><button class="btn btn-primary" onclick="closeModal()">${L('বন্ধ','Close')}</button>`);
  };
  window.dr4Print=function(k){
    const r=rowOf(k);if(!r)return;
    const bills=getDueSales().filter(s=>(s.custPhone||s.custName||'?').trim().replace(/'/g,'')===String(r.key).replace(/'/g,''));
    const sh=(DB.settings&&(DB.settings.shopName||DB.settings.name))||'SuperShop',n=v=>Math.round(+v||0).toLocaleString('en-US');
    const rows=bills.map(s=>`<tr><td>${E(s.id||'')}</td><td>${localDate(s.time)}</td><td class="r">${n(s.total)}</td><td class="r">${n(s.total-s.dueAmount)}</td><td class="r">${n(s.dueAmount)}</td></tr>`).join('');
    const html=`<!doctype html><html><head><meta charset="utf-8"><title>Due statement</title><style>body{font-family:'Hind Siliguri','Noto Sans Bengali',system-ui,sans-serif;margin:24px;max-width:640px;color:#111}h1{margin:0;font-size:20px}p{margin:2px 0 12px;color:#555}table{width:100%;border-collapse:collapse}th,td{padding:6px 8px;border-bottom:1px solid #ddd;text-align:left}.r{text-align:right}tfoot td{font-weight:700;border-top:2px solid #111}</style></head><body><h1>${E(sh)}</h1><p>${L('বাকির বিবরণী','Due statement')} — ${E(r.name)}${r.phone?' · '+E(r.phone):''} · ${localDate(new Date())}</p><table><thead><tr><th>${L('বিল','Bill')}</th><th>${L('তারিখ','Date')}</th><th class="r">${L('মোট','Total')}</th><th class="r">${L('পরিশোধ','Paid')}</th><th class="r">${L('বাকি','Due')}</th></tr></thead><tbody>${rows}</tbody><tfoot><tr><td colspan="4">${L('মোট বাকি','Total due')}</td><td class="r">${n(r.due)}</td></tr></tfoot></table><script>window.onload=()=>setTimeout(()=>print(),300)<\/script></body></html>`;
    try{const u=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'})),a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(u);},3000);}catch(e){toast(L('খুলতে সমস্যা','Could not open'),'warn');}
  };

  // ── সারি সাজানো ──
  function decorate(){
    const A=_drData(),tot=A.reduce((a,x)=>a+x.due,0),avg=A.length?tot/A.length:0;
    document.querySelectorAll('#dr3Body tr').forEach(tr=>{
      const inp=tr.querySelector('input[type=date]'),m=inp&&/drPromise\('([^']*)'/.exec(inp.getAttribute('onchange')||'');if(!m)return;
      const k=m[1],r=A.find(x=>keyEq(x.key,k));if(!r)return;
      tr.style.display=st.ag&&bk(r.old)!==st.ag?'none':'';
      const nm=tr.querySelector('.dr3-nm b');if(!nm)return;
      if(!nm.dataset.d4){nm.dataset.d4='1';nm.classList.add('dr4-link');nm.tabIndex=0;nm.setAttribute('role','button');nm.onclick=()=>dr4Open(k);nm.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();dr4Open(k);}};}
      const sp=nm.parentElement;sp.querySelectorAll('.dr4-t').forEach(x=>x.remove());
      const rk=risk(r,avg),lg=logOf(r.key)[0];
      sp.insertAdjacentHTML('beforeend',`<small class="dr4-t" data-no-i18n><u class="${RL[rk][1]}">${RL[rk][0]}</u>${lg&&OUT[lg.o]?` · ${OUT[lg.o][0]} ${ol(lg.o)} <em>${localDate(lg.t)}</em>`:''}</small>`);
    });
  }

  const p=(typeof _asPages!=='undefined'?_asPages:[]).find(x=>x.id==='duereminder');
  if(p){const o=p.render;p.render=function(box){const r=o.apply(this,arguments);try{
    const tb=box.querySelector('.toolbar');if(tb)tb.insertAdjacentHTML('beforebegin',block());
    const body=$('dr3Body');if(body)new MutationObserver(()=>decorate()).observe(body,{childList:true});
    decorate();}catch(e){console.error(e);}return r;};}
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"বাকির বয়স":"Age of dues","আদায়ের অগ্রগতি":"Collection progress"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
