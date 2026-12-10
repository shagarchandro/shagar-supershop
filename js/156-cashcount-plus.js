/* ══ ক্যাশ মেলানো প্লাস (v129): স্টেপার, নোট/কয়েন সারাংশ, কারণ চিপ, ধারাবাহিকতা ও নির্ভুলতা, পার্থক্যের চার্ট, স্লিপ প্রিন্ট ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const f=v=>fmt(v);
  const REASONS=[['খুচরা ফেরত দেওয়া হয়েছে','Change given back'],['দোকানের ছোট খরচ','Small shop expense'],['গোনায় ভুল হতে পারে','Possible counting error'],['মালিক নিয়েছেন','Owner took cash']];
  const sign=v=>(v>0?'+':'')+f(v);
  window.cc3Step=function(d,n){const i=$('cc_'+d);if(!i)return;i.value=Math.max(0,Math.floor(+i.value||0)+n)||'';ccCalc();summ();};
  window.cc3Clear=function(){_CC_D.forEach(d=>{const i=$('cc_'+d);if(i)i.value='';});ccCalc();summ();};
  window.cc3Reason=function(t){const n=$('cc_note');if(n)n.value=t;};
  function summ(){
    const el=$('cc3Sum');if(!el)return;let nt=0,co=0,nc=0,cc=0;
    _CC_D.forEach(d=>{const n=Math.max(0,Math.floor(+($('cc_'+d)||{}).value||0));if(d>=20){nt+=n*d;nc+=n;}else{co+=n*d;cc+=n;}});
    el.innerHTML=`<span>💵 ${L('নোট','Notes')}: <b data-no-i18n>${f(nt)}</b> <small>(${nc})</small></span><span>🪙 ${L('কয়েন/ছোট নোট','Coins / small')}: <b data-no-i18n>${f(co)}</b> <small>(${cc})</small></span>`;
  }
  function stats(H){
    const t=today();let streak=0;
    const byDay={};H.forEach(x=>{(byDay[x.date]=byDay[x.date]||[]).push(x);});
    const days=Object.keys(byDay).sort().reverse();
    for(const d of days){if(byDay[d][0].diff===0)streak++;else break;}
    const ok=H.filter(x=>x.diff===0).length,acc=H.length?Math.round(ok/H.length*100):null,avg=H.length?Math.round(H.reduce((s,x)=>s+Math.abs(x.diff),0)/H.length):0;
    const by={};H.forEach(x=>{const k=x.by||'—';const r=by[k]||(by[k]={n:0,bad:0,abs:0});r.n++;if(x.diff!==0)r.bad++;r.abs+=Math.abs(x.diff);});
    return {streak,acc,avg,by,last:H[0],today:H.find(x=>x.date===t)};
  }
  window.cc3Print=function(i){
    const H=_asLS('ss_cash_counts',[]),x=H[i||0];if(!x){toast(L('কোনো গণনা নেই','No count yet'),'warn');return;}
    const sh=(DB.settings&&(DB.settings.shopName||DB.settings.name))||'SuperShop',n=v=>Math.round(+v||0).toLocaleString('en-US');
    const rows=Object.keys(x.cnt||{}).map(Number).sort((a,b)=>b-a).map(d=>`<tr><td>৳${d}</td><td class="r">${x.cnt[d]}</td><td class="r">${n(d*x.cnt[d])}</td></tr>`).join('');
    const html=`<!doctype html><html><head><meta charset="utf-8"><title>Cash count ${x.date}</title><style>body{font-family:'Hind Siliguri','Noto Sans Bengali',system-ui,sans-serif;margin:24px;max-width:520px;color:#111}h1{margin:0;font-size:19px}p{margin:2px 0 12px;color:#555}table{width:100%;border-collapse:collapse;font-size:13px}th,td{border:1px solid #444;padding:6px 8px;text-align:left}th{background:#eee}td.r,th.r{text-align:right}tfoot td{font-weight:700;background:#f6f6f6}.d{font-size:16px;margin:12px 0;font-weight:700;color:${x.diff===0?'#0a7d43':x.diff>0?'#b45309':'#d92d20'}}.f{display:flex;justify-content:space-between;margin-top:46px;font-size:12px}.f div{border-top:1px solid #333;padding-top:4px;min-width:130px;text-align:center}@media print{body{margin:10mm}}</style></head><body><h1>${_esc(sh)} — ${L('ক্যাশ গণনা স্লিপ','Cash count slip')}</h1><p>${x.date} ${new Date(x.time).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})} · ${L('গুনেছেন','Counted by')}: ${_esc(x.by||'')}</p><table><thead><tr><th>${L('নোট/কয়েন','Denomination')}</th><th class="r">${L('সংখ্যা','Qty')}</th><th class="r">${L('টাকা','Amount')}</th></tr></thead><tbody>${rows}</tbody><tfoot><tr><td colspan="2">${L('আসলে আছে','Counted')}</td><td class="r">${n(x.counted)}</td></tr><tr><td colspan="2">${L('সিস্টেমে থাকার কথা','Expected')}</td><td class="r">${n(x.expected)}</td></tr></tfoot></table><div class="d">${x.diff===0?L('✔ হিসাব মিলেছে','✔ Matched'):L('পার্থক্য','Difference')+': '+(x.diff>0?'+':'')+n(x.diff)}</div>${x.note?`<p>${L('নোট','Note')}: ${_esc(x.note)}</p>`:''}<div class="f"><div>${L('ক্যাশিয়ার','Cashier')}</div><div>${L('মালিক','Owner')}</div></div><script>addEventListener('load',()=>setTimeout(()=>print(),300))<\/script></body></html>`;
    try{const u=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'})),a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(u);},3000);}catch(e){toast(L('খুলতে সমস্যা','Could not open'),'error');}
  };
  function render(box){
    const H=_asLS('ss_cash_counts',[]),ex=_ccExpected(),S=stats(H),sum=H.slice(0,30).reduce((a,x)=>a+x.diff,0);
    const tr=H.slice(0,14).reverse(),mx=Math.max(1,...tr.map(x=>Math.abs(x.diff)));
    const hero=S.today?`<div class="cc3-hero ${S.today.diff===0?'ok':S.today.diff>0?'mid':'bad'}"><b>${S.today.diff===0?'✅ '+L('আজকের ক্যাশ মিলেছে','Today\'s cash matched'):'⚠️ '+L('আজ গরমিল','Mismatch today')+': '+sign(S.today.diff)}</b><span data-no-i18n>${L('গোনা','Counted')} ${f(S.today.counted)} · ${L('থাকার কথা','Expected')} ${f(S.today.expected)}</span></div>`:`<div class="cc3-hero mid"><b>🧮 ${L('আজ এখনো ক্যাশ গোনা হয়নি','Cash not counted yet today')}</b><span>${L('দিনের শেষে ড্রয়ারের টাকা গুনে মিলিয়ে নিন','Count the drawer at day end')}</span></div>`;
    box.innerHTML=`${hero}
    <div class="toolbar"><div class="spacer"></div>${H.length?`<button class="btn btn-ghost btn-sm" onclick="cc3Print(0)">🖨️ ${L('শেষ স্লিপ','Last slip')}</button>`:''}<button class="btn btn-ghost btn-sm" onclick="ccExport('csv')">CSV</button><button class="btn btn-ghost btn-sm" onclick="ccExport('xlsx')">Excel</button></div>
    <div class="cc-grid"><div class="cc-box"><h4 class="st-h">${L('নোট ও কয়েন গুনুন','Count notes & coins')} <button class="btn btn-ghost btn-sm" style="float:right" onclick="cc3Clear()">🧹 ${L('মুছুন','Clear')}</button></h4>${_CC_D.map((d,i)=>`<div class="cc-r"><label for="cc_${d}">৳${_asBn(d)}</label><span>×</span><span class="cc3-st"><button type="button" onclick="cc3Step(${d},-1)" aria-label="−1">−</button><input id="cc_${d}" type="number" min="0" inputmode="numeric" oninput="ccCalc();cc3Sum()" onkeydown="if(event.key==='Enter'){event.preventDefault();var n=document.getElementById('cc_${_CC_D[i+1]||'exp'}');if(n)n.focus();}"><button type="button" onclick="cc3Step(${d},1)" aria-label="+1">+</button></span><b id="ccs_${d}"></b></div>`).join('')}<div id="cc3Sum" class="cc3-sum"></div></div>
    <div class="cc-box"><h4 class="st-h">${L('মিলিয়ে দেখুন','Reconcile')}</h4><div class="cc-r"><label>${L('সিস্টেমে থাকার কথা (৳)','Expected (৳)')}</label><input id="cc_exp" type="number" value="${ex}" oninput="ccCalc()"></div><p class="pf-n">${L('ক্যাশবুকের আজকের ক্লোজিং থেকে নেওয়া — দরকারে বদলান','Taken from today\'s cashbook closing — edit if needed')}</p>
    <div class="cc-res"><small>${L('আসলে আছে','Counted')}</small><b id="cc_tot">৳0</b><small id="cc_lbl"></small><b id="cc_diff">৳0</b></div>
    <div class="cc3-rs">${REASONS.map(r=>`<button type="button" onclick="cc3Reason('${r[0]}')">${L(r[0],r[1])}</button>`).join('')}</div>
    <input id="cc_note" class="cc-note" placeholder="${L('নোট (ঐচ্ছিক) — যেমন: কেন কম হলো','Note (optional) — e.g. why short')}" maxlength="120"><button class="btn btn-primary" style="width:100%;margin-top:10px" onclick="ccSave()">💾 ${L('গণনা সেভ করুন','Save count')}</button></div></div>
    ${asCards([[L('টানা মেলা দিন','Matched streak'),L(_asBn(S.streak)+' দিন',S.streak+' days')],[L('নির্ভুলতা','Accuracy'),S.acc==null?'—':S.acc+'%',S.acc!=null&&S.acc<80?'bad':''],[L('গড় পার্থক্য','Avg gap'),f(S.avg)],[L('শেষ ৩০ গণনার মোট পার্থক্য','Net of last 30'),sign(sum),sum<0?'bad':'']])}
    ${tr.length?`<div class="cc3-ch"><h4 class="st-h">📊 ${L('পার্থক্যের ধারা (শেষ ১৪ গণনা)','Gap trend (last 14)')}</h4><div class="cc3-bars" role="img" aria-label="${L('পার্থক্যের চার্ট','Gap chart')}"><i class="zero"></i>${tr.map(x=>`<div title="${x.date}: ${sign(x.diff)}"><span class="${x.diff>0?'up':x.diff<0?'dn':'ok'}" style="height:${x.diff===0?3:Math.max(4,Math.round(Math.abs(x.diff)/mx*100))}%;${x.diff<0?'align-self:flex-end;transform:translateY(100%)':''}"></span></div>`).join('')}</div></div>`:''}
    ${Object.keys(S.by).length>1?`<div class="cc3-by">${Object.entries(S.by).map(([k,r])=>`<span><b>${E(k)}</b> ${r.n} ${L('বার','counts')} · <em class="${r.bad?'bad':''}">${r.bad} ${L('গরমিল','mismatch')}</em></span>`).join('')}</div>`:''}
    <h4 class="st-h">${L('ইতিহাস','History')}</h4>${H.length?`<div class="table-wrap"><table class="as-tbl"><thead><tr><th>${L('তারিখ','Date')}</th><th>${L('গুনেছেন','By')}</th><th>${L('থাকার কথা','Expected')}</th><th>${L('আসলে','Counted')}</th><th>${L('পার্থক্য','Diff')}</th><th>${L('নোট','Note')}</th><th></th></tr></thead><tbody>${H.slice(0,30).map((x,i)=>`<tr><td data-l="${L('তারিখ','Date')}">${x.date}</td><td data-l="${L('গুনেছেন','By')}">${E(x.by)}</td><td data-l="${L('থাকার কথা','Expected')}">${f(x.expected)}</td><td data-l="${L('আসলে','Counted')}">${f(x.counted)}</td><td data-l="${L('পার্থক্য','Diff')}" class="${x.diff===0?'st-ok':x.diff>0?'cc-over':'st-bad'}">${sign(x.diff)}</td><td data-l="${L('নোট','Note')}">${E(x.note)||'—'}</td><td class="as-act"><button class="btn btn-ghost btn-sm" onclick="cc3Print(${i})" aria-label="${L('স্লিপ প্রিন্ট','Print slip')}">🖨️</button></td></tr>`).join('')}</tbody></table></div>`:`<div class="sr-empty">${L('এখনো কোনো গণনা নেই','No counts yet')}</div>`}`;
    ccCalc();summ();
  }
  window.cc3Sum=summ;
  const p=_asPages.find(x=>x.id==='cashcount');if(p)p.render=render;
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},700);
})();
