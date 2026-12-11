/* ══ ওয়ারেন্টি প্লাস ২ (v148): কভারেজ ও দ্রুত মাস বাছাই, ৬ মাসের মেয়াদ-শেষ টাইমলাইন, ক্লেইম পরিসংখ্যান (গড় সমাধান সময়, বেশি ক্লেইমের পণ্য), পুরনো ক্লেইম সতর্কতা, সিরিয়াল নম্বর, ক্লেইম রসিদ ও এক্সপোর্ট ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  const CK='ss_wr_claims';
  const claims=()=>_asLS(CK,[]);
  const D=d=>{const x=new Date(d);return isNaN(x)?'—':x.toLocaleDateString(en()?'en-GB':'bn-BD',{day:'numeric',month:'short',year:'numeric'});};
  const SN={open:L('নতুন','New'),prog:L('চলছে','In progress'),done:L('সমাধান','Resolved'),rej:L('বাতিল','Rejected')};
  const age=c=>Math.max(0,Math.floor((Date.now()-new Date(c.date+'T00:00:00').getTime())/864e5));
  /* সিরিয়াল নম্বর: ক্লেইম মডালে ঘর যোগ */
  const oc=window.wr5Claim;
  if(typeof oc==='function')window.wr5Claim=function(){
    const r=oc.apply(this,arguments);
    try{const g=$('wr5I');if(g&&!$('wr5S'))g.closest('.form-group').insertAdjacentHTML('beforebegin',`<div class="form-group"><label>${L('সিরিয়াল / IMEI নম্বর (ঐচ্ছিক)','Serial / IMEI no. (optional)')}</label><input id="wr5S" autocomplete="off"></div>`);}catch(e){console.error(e);}
    return r;
  };
  const os=window.wr5ClaimSave;
  if(typeof os==='function')window.wr5ClaimSave=function(i){
    const sv=(($('wr5S')||{}).value||'').trim(),n0=claims().length,r=os.apply(this,arguments);
    try{const a=claims();if(sv&&a.length>n0){a[0].serial=sv;_asSv(CK,a);asRender('warranty');}}catch(e){console.error(e);}
    return r;
  };
  window.wr5Slip=function(id){
    const c=claims().find(x=>x.id===id);if(!c)return;const w=window.open('','_blank');if(!w)return;const shop=(DB.settings&&(DB.settings.name||DB.settings.shopName))||'';
    w.document.write(`<!doctype html><meta charset="utf-8"><title>${E(c.id)}</title><style>body{font-family:sans-serif;padding:24px}.s{border:2px solid #333;border-radius:10px;padding:18px;max-width:480px;margin:auto}.r{display:flex;justify-content:space-between;gap:12px;padding:6px 0;border-bottom:1px dashed #aaa;font-size:14px}.n{margin-top:40px;display:flex;justify-content:space-between;font-size:12px}.n span{border-top:1px solid #333;padding-top:4px;min-width:140px;text-align:center}</style><div class="s"><h2 style="margin:0">🧾 ${L('ওয়ারেন্টি ক্লেইম রসিদ','Warranty claim receipt')}</h2><div style="color:#555;margin-bottom:8px">${E(shop)}</div><div class="r"><span>${L('ক্লেইম নং','Claim no.')}</span><b>${E(c.id)}</b></div><div class="r"><span>${L('তারিখ','Date')}</span><b>${E(D(c.date))}</b></div><div class="r"><span>${L('পণ্য','Product')}</span><b>${E(c.name)}</b></div>${c.serial?`<div class="r"><span>${L('সিরিয়াল / IMEI','Serial / IMEI')}</span><b>${E(c.serial)}</b></div>`:''}<div class="r"><span>${L('ক্রেতা','Customer')}</span><b>${E(c.cust||'—')} ${E(c.phone)}</b></div><div class="r"><span>${L('বিল নম্বর','Bill no.')}</span><b>${E(c.sid)}</b></div><div class="r"><span>${L('সমস্যা','Problem')}</span><b>${E(c.issue)}</b></div><div class="r"><span>${L('অবস্থা','Status')}</span><b>${E(SN[c.status])}</b></div><div class="n"><span>${L('ক্রেতার স্বাক্ষর','Customer')}</span><span>${L('দোকানের পক্ষে','For shop')}</span></div></div><script>onload=()=>print()<\/script>`);w.document.close();
  };
  window.wr5Export=function(f){
    const a=claims();if(!a.length){toast(L('কোনো ক্লেইম নেই','No claims'),'warn');return;}
    asExport(f,'warranty-claims','ওয়ারেন্টি ক্লেইম',[[L('ক্লেইম','Claim'),L('তারিখ','Date'),L('পণ্য','Product'),L('সিরিয়াল','Serial'),L('ক্রেতা','Customer'),L('ফোন','Phone'),L('বিল','Bill'),L('সমস্যা','Problem'),L('অবস্থা','Status'),L('নোট','Note')]].concat(a.map(c=>[c.id,c.date,c.name,c.serial||'',c.cust||'',c.phone||'',c.sid,c.issue,SN[c.status],c.note||''])));
  };
  function setTab(box){
    const old=box.querySelector('#wr6');if(old)old.remove();
    const M=_wrMap(),act=DB.products.filter(p=>p.active!==false),have=act.filter(p=>+M[p.id]>0),avg=have.length?have.reduce((s,p)=>s+(+M[p.id]),0)/have.length:0;
    const w=document.createElement('div');w.id='wr6';w.className='wr6';
    w.innerHTML=`<div class="wr6-kp"><div><small>${L('ওয়ারেন্টিযুক্ত পণ্য','Products with warranty')}</small><b data-no-i18n>${N(have.length)}/${N(act.length)}</b><div class="wr6-b"><i style="width:${act.length?Math.round(have.length/act.length*100):0}%"></i></div></div><div><small>${L('গড় ওয়ারেন্টি','Average warranty')}</small><b data-no-i18n>${avg?N(Math.round(avg*10)/10)+' '+L('মাস','mo'):'—'}</b></div></div>
    <div class="wr6-q"><span>${L('দ্রুত মাস বাছুন:','Quick months:')}</span>${[0,3,6,12,24,36].map(m=>`<button type="button" class="btn btn-ghost btn-sm" onclick="document.getElementById('wrBM').value=${m}" data-no-i18n>${m?N(m)+' '+L('মাস','mo'):L('সরান','Remove')}</button>`).join('')}</div>`;
    const f=box.querySelector('.op-form');if(f)f.insertAdjacentElement('afterend',w);
  }
  function lookTab(box){
    const old=box.querySelector('#wr6');if(old)old.remove();
    const all=_wrSold(),now=new Date(),bk=[];
    for(let i=0;i<6;i++){const d=new Date(now.getFullYear(),now.getMonth()+i,1),k=d.getFullYear()+'-'+d.getMonth();bk.push({d,k,n:0});}
    all.forEach(r=>{if(r.left<=0)return;const k=r.exp.getFullYear()+'-'+r.exp.getMonth(),b=bk.find(x=>x.k===k);if(b)b.n++;});
    const mx=Math.max(1,...bk.map(b=>b.n));if(!bk.some(b=>b.n))return;
    const w=document.createElement('div');w.id='wr6';w.className='wr6';
    w.innerHTML=`<h4 class="st-h">📅 ${L('আগামী ৬ মাসে ওয়ারেন্টি শেষ হবে','Warranties ending in the next 6 months')}</h4><div class="wr6-tl" role="img" aria-label="${L('মেয়াদ শেষের চার্ট','Expiry chart')}">${bk.map(b=>`<div><b data-no-i18n>${b.n||''}</b><i style="height:${b.n?Math.max(8,Math.round(b.n/mx*100)):2}%"></i><span data-no-i18n>${E(b.d.toLocaleDateString(en()?'en-GB':'bn-BD',{month:'short'}))}</span></div>`).join('')}</div>`;
    const cards=box.querySelector('.sa-cards,.as-cards');(cards||box.firstChild).insertAdjacentElement(cards?'afterend':'afterbegin',w);
  }
  function claimsTab(box){
    const old=box.querySelector('#wr6');if(old)old.remove();
    const a=claims(),done=a.filter(c=>c.status==='done'&&c.closed),avg=done.length?done.reduce((s,c)=>s+Math.max(0,(new Date(c.closed)-new Date(c.date))/864e5),0)/done.length:null;
    const stale=a.filter(c=>(c.status==='open'||c.status==='prog')&&age(c)>=7),by={};a.forEach(c=>by[c.name]=(by[c.name]||0)+1);
    const top=Object.entries(by).sort((x,y)=>y[1]-x[1]).slice(0,4);
    const w=document.createElement('div');w.id='wr6';w.className='wr6';
    w.innerHTML=`${stale.length?`<div class="wr6-stale">⏰ ${L(`${N(stale.length)}টি ক্লেইম ৭ দিনের বেশি ধরে খোলা — ক্রেতাকে অবস্থা জানান`,`${stale.length} claim(s) open for over 7 days — update the customer`)}</div>`:''}
    <div class="wr6-kp"><div><small>${L('গড় সমাধানের সময়','Avg. resolution time')}</small><b data-no-i18n>${avg==null?'—':N(Math.round(avg*10)/10)+' '+L('দিন','d')}</b></div><div><small>${L('বেশি ক্লেইম হওয়া পণ্য','Most-claimed products')}</small>${top.map(([n,c])=>`<span class="wr6-t" data-no-i18n>${E(n)} <em>${N(c)}</em></span>`).join('')||'<b>—</b>'}</div></div>
    <div class="wr6-q"><button class="btn btn-ghost btn-sm" onclick="wr5Export('csv')">CSV</button><button class="btn btn-ghost btn-sm" onclick="wr5Export('xlsx')">Excel</button></div>`;
    const cards=box.querySelector('.sa-cards,.as-cards');(cards||box.firstChild).insertAdjacentElement(cards?'afterend':'afterbegin',w);
    const cl=a;box.querySelectorAll('.wr5-cl').forEach((el,i)=>{});
    box.querySelectorAll('.wr5-cl').forEach(el=>{
      const id=((el.querySelector('.po-d')||{}).textContent||'').split(' ')[0].trim(),c=a.find(x=>x.id===id);if(!c)return;
      if(c.serial&&!el.querySelector('.wr6-sn'))el.querySelector('.po-s').insertAdjacentHTML('beforeend',` <span class="wr6-sn" data-no-i18n>· S/N: ${E(c.serial)}</span>`);
      const act=el.querySelector('.as-act');if(act&&!act.querySelector('.wr6-pr'))act.insertAdjacentHTML('afterbegin',`<button class="btn btn-ghost btn-sm wr6-pr" onclick="wr5Slip('${E(c.id)}')" title="${L('রসিদ প্রিন্ট','Print receipt')}" aria-label="${L('রসিদ প্রিন্ট','Print receipt')}">🖨️</button>`);
    });
  }
  const p=_asPages.find(x=>x.id==='warranty');
  if(p){const o=p.render;p.render=function(box){const r=o.apply(this,arguments);try{if(_wr.tab==='set')setTab(box);else if(_wr.tab==='claims')claimsTab(box);else lookTab(box);}catch(e){console.error(e);}return r;};}
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},700);
})();
