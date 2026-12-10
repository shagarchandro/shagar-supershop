/* ══ ক্যাশ শিফট প্লাস (v130): লাইভ টাইমার, পেমেন্ট বিন্যাস, ড্রয়ার থেকে খরচ, লাইভ পার্থক্য, নির্ভুলতা সারাংশ, শিফট স্লিপ প্রিন্ট ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const f=v=>fmt(v);
  const sign=v=>(v>0?'+':'')+f(v);
  const dur=(a,b)=>{const m=Math.max(0,Math.round((new Date(b||Date.now())-new Date(a))/60000));return L(`${_asBn(Math.floor(m/60))} ঘণ্টা ${_asBn(m%60)} মিনিট`,`${Math.floor(m/60)}h ${m%60}m`);};
  const clk=a=>{const s=Math.max(0,Math.floor((Date.now()-new Date(a))/1000));return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(x=>String(x).padStart(2,'0')).join(':');};
  const st={who:''};
  let timer=0;
  function split(s,end){
    const t0=new Date(s.open),t1=end?new Date(end):new Date(),m={};
    (DB.sales||[]).forEach(x=>{if(x.status==='Cancelled'||x.status==='Returned')return;const d=new Date(x.time||x.date);if(d<t0||d>t1)return;const p=(+x.total||0)-(+x.dueAmount||0);if(p<=0)return;const k=/cash|নগদ/i.test(String(x.payment||''))?'cash':(String(x.payment||'other').toLowerCase()||'other');m[k]=(m[k]||0)+p;});
    return m;
  }
  const COL=['#0a7d43','#2b8cff','#e08a00','#8a5cf6','#0aa7a7','#7a8599'];
  window.sf3Live=function(){
    const cur=_sftList().find(x=>!x.close);const raw=$('sfC')&&$('sfC').value,d=$('sf3D');if(!cur||!d)return;
    const c=_sftCalc(cur),out=+($('sf3Out')||{}).value||0,exp=c.exp-out;
    if(raw===''||raw==null){d.className='sf3-d';d.textContent=L('গোনা ক্যাশ লিখুন','Enter counted cash');return;}
    const df=+raw-exp;d.className='sf3-d '+(df===0?'ok':Math.abs(df)<50?'mid':'bad');d.innerHTML=`${df===0?'✅ '+L('হিসাব মিলেছে','Matched'):df>0?L('বেশি','Over'):L('কম','Short')} <b data-no-i18n>${sign(df)}</b> <small>(${L('প্রত্যাশিত','expected')} ${f(exp)})</small>`;
  };
  window.sf3Reason=t=>{const n=$('sf3N');if(n)n.value=t;};
  const oc=window.sftClose;
  window.sftClose=function(){
    const cur=_sftList().find(x=>!x.close),out=+($('sf3Out')||{}).value||0,note=(($('sf3N')||{}).value||'').trim(),raw=$('sfC')&&$('sfC').value;
    const r=oc.apply(this,arguments);
    try{if(cur&&raw!==''&&+raw>=0){const Ls=_sftList(),s=Ls.find(x=>x.id===cur.id);if(s&&s.close){s.out=out;s.note=note;s.by=split(s,s.close);if(out){s.expected-=out;s.diff=s.closeCash-s.expected;}_asSv('ss_shifts',Ls);asRender('shifts');}}}catch(e){console.error(e);}
    return r;
  };
  window.sf3Who=v=>{st.who=v;asRender('shifts');};
  window.sf3Print=function(id){
    const s=_sftList().find(x=>x.id===id);if(!s||!s.close)return;
    const sh=(DB.settings&&(DB.settings.shopName||DB.settings.name))||'SuperShop',n=v=>Math.round(+v||0).toLocaleString('en-US'),by=s.by||split(s,s.close);
    const html=`<!doctype html><html><head><meta charset="utf-8"><title>Shift slip</title><style>body{font-family:'Hind Siliguri','Noto Sans Bengali',system-ui,sans-serif;margin:24px;max-width:480px;color:#111}h1{margin:0;font-size:19px}p{margin:2px 0 12px;color:#555}table{width:100%;border-collapse:collapse;font-size:13px}th,td{border:1px solid #444;padding:6px 8px;text-align:left}td.r{text-align:right}tr.t td{font-weight:700;background:#f6f6f6}.d{font-size:16px;margin:12px 0;font-weight:700;color:${s.diff===0?'#0a7d43':'#d92d20'}}.f{display:flex;justify-content:space-between;margin-top:46px;font-size:12px}.f div{border-top:1px solid #333;padding-top:4px;min-width:130px;text-align:center}@media print{body{margin:10mm}}</style></head><body><h1>${_esc(sh)} — ${L('শিফট স্লিপ','Shift slip')}</h1><p>${_esc(s.who)} · ${new Date(s.open).toLocaleString('en-GB')} → ${new Date(s.close).toLocaleString('en-GB')} (${dur(s.open,s.close)})</p><table><tr><td>${L('শুরুর ক্যাশ','Opening cash')}</td><td class="r">${n(s.openCash)}</td></tr><tr><td>${L('নগদ বিক্রি','Cash sales')}</td><td class="r">${n(s.cash)}</td></tr>${Object.entries(by).filter(([k])=>k!=='cash').map(([k,v])=>`<tr><td>${_esc(k)} (${L('ড্রয়ারের বাইরে','not in drawer')})</td><td class="r">${n(v)}</td></tr>`).join('')}${s.out?`<tr><td>${L('ড্রয়ার থেকে খরচ/রিফান্ড','Paid out of drawer')}</td><td class="r">−${n(s.out)}</td></tr>`:''}<tr class="t"><td>${L('থাকার কথা','Expected')}</td><td class="r">${n(s.expected)}</td></tr><tr class="t"><td>${L('গুনে পাওয়া','Counted')}</td><td class="r">${n(s.closeCash)}</td></tr></table><div class="d">${s.diff===0?L('✔ হিসাব মিলেছে','✔ Matched'):L('পার্থক্য','Difference')+': '+(s.diff>0?'+':'')+n(s.diff)}</div><p>${L('বিল','Bills')}: ${s.bills||0}${s.note?` · ${L('নোট','Note')}: ${_esc(s.note)}`:''}</p><div class="f"><div>${L('ক্যাশিয়ার','Cashier')}</div><div>${L('মালিক','Owner')}</div></div><script>addEventListener('load',()=>setTimeout(()=>print(),300))<\/script></body></html>`;
    try{const u=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'})),a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(u);},3000);}catch(e){toast(L('খুলতে সমস্যা','Could not open'),'error');}
  };
  function render(box){
    const A=_sftList(),cur=A.find(x=>!x.close),all=A.filter(x=>x.close),whos=[...new Set(all.map(s=>s.who))],done=all.filter(s=>!st.who||s.who===st.who).slice(0,40);
    const ok=all.filter(s=>s.diff===0).length,acc=all.length?Math.round(ok/all.length*100):null,tot=all.reduce((a,s)=>a+(+s.cash||0),0),avgD=all.length?all.reduce((a,s)=>a+Math.abs(+s.diff||0),0)/all.length:0;
    let h='';
    if(cur){
      const c=_sftCalc(cur),by=split(cur),ent=Object.entries(by).sort((a,b)=>b[1]-a[1]),sum=ent.reduce((a,x)=>a+x[1],0)||1,hrs=Math.max(0.25,(Date.now()-new Date(cur.open))/36e5);
      h+=`<div class="pf-hero sf3-h"><div><b>🕒 ${L('শিফট চলছে','Shift running')} — ${E(cur.who)}</b><span>${L('শুরু','Started')} ${_opDT(cur.open)}</span></div><div class="sf3-clk" id="sf3T" data-open="${E(cur.open)}" aria-label="${L('শিফটের সময়','Shift time')}" data-no-i18n>${clk(cur.open)}</div></div>
      ${asCards([[L('শুরুর ক্যাশ','Opening cash'),f(cur.openCash)],[L('এ পর্যন্ত নগদ বিক্রি','Cash sales so far'),f(c.cash)],[L('ড্রয়ারে থাকার কথা','Expected in drawer'),f(c.exp),'ok'],[L('বিল / ঘণ্টায়','Bills / per hour'),L(_asBn(c.n)+'টি',c.n+'')+' · '+(c.n/hrs).toFixed(1)]])}
      ${ent.length?`<div class="sf3-mix"><div class="sf3-st" role="img" aria-label="${L('পেমেন্ট বিন্যাস','Payment mix')}">${ent.map((x,i)=>`<i style="flex:${x[1]};background:${COL[i%COL.length]}" title="${E(x[0])}: ${Math.round(x[1])}"></i>`).join('')}</div><div class="sf3-lg">${ent.map((x,i)=>`<span><i style="background:${COL[i%COL.length]}"></i>${x[0]==='cash'?L('নগদ','Cash'):E(x[0])} <b data-no-i18n>${f(x[1])}</b> <small>${Math.round(x[1]/sum*100)}%</small></span>`).join('')}</div></div>`:''}
      <div class="sf3-cl"><h4 class="st-h">🔒 ${L('শিফট বন্ধ করুন','Close shift')}</h4><div class="op-form"><input id="sfC" type="number" min="0" inputmode="decimal" placeholder="${L('ড্রয়ারে গুনে পাওয়া ক্যাশ ৳','Counted cash in drawer ৳')}" oninput="sf3Live()"><input id="sf3Out" type="number" min="0" inputmode="decimal" placeholder="${L('ড্রয়ার থেকে খরচ/রিফান্ড ৳ (ঐচ্ছিক)','Paid out of drawer ৳ (optional)')}" oninput="sf3Live()"></div><div id="sf3D" class="sf3-d">${L('গোনা ক্যাশ লিখুন','Enter counted cash')}</div><div class="op-form"><input id="sf3N" placeholder="${L('নোট (ঐচ্ছিক)','Note (optional)')}" maxlength="120"><button class="btn btn-primary btn-sm" onclick="sftClose()">🔒 ${L('শিফট বন্ধ করুন','Close shift')}</button></div><div class="cc3-rs">${[['খুচরা ফেরত','Change given'],['দোকানের ছোট খরচ','Small expense'],['গোনায় ভুল','Counting error']].map(r=>`<button type="button" onclick="sf3Reason('${r[0]}')">${L(r[0],r[1])}</button>`).join('')}</div></div>`;
    }else{
      const last=all[0];
      h+=`<div class="sf3-new"><h4 class="st-h">▶ ${L('নতুন শিফট শুরু','Start a shift')}</h4><div class="op-form"><input id="sfO" type="number" min="0" inputmode="decimal" placeholder="${L('ড্রয়ারে শুরুর ক্যাশ ৳','Opening cash in drawer ৳')}"><button class="btn btn-primary btn-sm" onclick="sftOpen()">▶ ${L('শিফট শুরু করুন','Start shift')}</button></div>${last?`<button type="button" class="sf3-sug" onclick="document.getElementById('sfO').value=${+last.closeCash||0}">💡 ${L('গত শিফটের শেষ ক্যাশ','Last shift\'s closing cash')}: <b data-no-i18n>${f(last.closeCash)}</b></button>`:''}</div>`;
    }
    h+=asCards([[L('শিফট শেষ হয়েছে','Shifts closed'),L(_asBn(all.length)+'টি',all.length+'')],[L('নির্ভুলতা','Accuracy'),acc==null?'—':acc+'%',acc!=null&&acc<80?'bad':''],[L('গড় পার্থক্য','Avg gap'),f(avgD)],[L('মোট নগদ বিক্রি','Total cash sales'),f(tot)]]);
    h+=`<div class="toolbar"><b>${L('আগের শিফট','Past shifts')}</b>${whos.length>1?`<select onchange="sf3Who(this.value)" aria-label="${L('স্টাফ','Staff')}"><option value="">${L('সবাই','Everyone')}</option>${whos.map(w=>`<option ${st.who===w?'selected':''}>${E(w)}</option>`).join('')}</select>`:''}<div class="spacer"></div>${all.length?`<button class="btn btn-ghost btn-sm" onclick="sftExport('xlsx')">📥 Excel</button>`:''}</div>`;
    h+=done.length?`<div class="table-wrap"><table class="as-tbl"><thead><tr><th>${L('কে','Who')}</th><th>${L('সময়','Time')}</th><th>${L('নগদ বিক্রি','Cash sales')}</th><th>${L('প্রত্যাশিত','Expected')}</th><th>${L('গোনা','Counted')}</th><th>${L('পার্থক্য','Diff')}</th><th></th></tr></thead><tbody>${done.map(s=>`<tr><td data-l="${L('কে','Who')}"><b>${E(s.who)}</b><small>${dur(s.open,s.close)}</small></td><td data-l="${L('সময়','Time')}">${_opDT(s.open)} – ${_opDT(s.close)}${s.note?`<small>📝 ${E(s.note)}</small>`:''}</td><td data-l="${L('নগদ বিক্রি','Cash sales')}">${f(s.cash)}</td><td data-l="${L('প্রত্যাশিত','Expected')}">${f(s.expected)}</td><td data-l="${L('গোনা','Counted')}">${f(s.closeCash)}</td><td data-l="${L('পার্থক্য','Diff')}"><span class="ro-b ${s.diff===0?'ok':Math.abs(s.diff)<50?'warn':'bad'}">${sign(s.diff)}</span></td><td class="as-act"><button class="btn btn-ghost btn-sm" onclick="sf3Print('${E(s.id)}')" aria-label="${L('স্লিপ প্রিন্ট','Print slip')}">🖨️</button></td></tr>`).join('')}</tbody></table></div>`:`<div class="sr-empty">${L('এখনো কোনো শিফট শেষ হয়নি','No shift closed yet')}</div>`;
    h+=`<p class="pf-n">${L('প্রত্যাশিত = শুরুর ক্যাশ + ওই সময়ের নগদ বিক্রি (বাকি বাদে) − ড্রয়ার থেকে দেওয়া খরচ/রিফান্ড।','Expected = opening cash + cash sales (excluding due) − paid out of drawer.')}</p>`;
    box.innerHTML=h;
    clearInterval(timer);if($('sf3T'))timer=setInterval(()=>{const e=$('sf3T');if(!e){clearInterval(timer);return;}e.textContent=clk(e.dataset.open);},1000);
  }
  const p=_asPages.find(x=>x.id==='shifts');if(p)p.render=render;
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},700);
})();
