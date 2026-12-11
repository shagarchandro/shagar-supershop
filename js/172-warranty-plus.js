/* ══ ওয়ারেন্টি প্লাস (v145): ক্লেইম ট্র্যাকিং (নতুন ট্যাব), ওয়ারেন্টি কার্ড প্রিন্ট, শেষ হওয়ার আগে ক্রেতাকে WhatsApp, স্ট্যাটাস ফিল্টার ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  const CK='ss_wr_claims',st={f:'all'};
  const claims=()=>_asLS(CK,[]);
  const SL={open:[L('নতুন','New'),'warn'],prog:[L('চলছে','In progress'),'na'],done:[L('সমাধান','Resolved'),'ok'],rej:[L('বাতিল','Rejected'),'bad']};
  const D=d=>{const x=new Date(d);return isNaN(x)?'—':x.toLocaleDateString(en()?'en-GB':'bn-BD',{day:'numeric',month:'short',year:'numeric'});};
  const key=r=>r.sid+'|'+r.name;
  function rowsNow(){const all=_wrSold(),q=_wr.q.trim().toLowerCase();return (q?all.filter(r=>(r.sid+r.cust+r.phone+r.name).toLowerCase().includes(q)):all).slice(0,100);}
  window.wr5F=function(f){st.f=f;asRender('warranty');};
  window.wr5Claim=function(i){
    const r=rowsNow()[i];if(!r)return;
    openModal('🧾 '+L('ওয়ারেন্টি ক্লেইম','Warranty claim'),`<p style="margin:0 0 10px"><b data-no-i18n>${E(r.name)}</b> · <span data-no-i18n>${E(r.cust||'—')} ${E(r.phone)}</span><br><small data-no-i18n>${E(r.sid)}</small>${r.left<=0?`<br><span class="ro-b bad">${L('ওয়ারেন্টি শেষ হয়ে গেছে','Warranty has expired')}</span>`:''}</p><div class="form-group"><label>${L('সমস্যা কী','Problem')}</label><textarea id="wr5I" rows="3" style="width:100%"></textarea></div>`,`<button class="btn btn-ghost" onclick="closeModal()">${L('বাতিল','Cancel')}</button><button class="btn btn-primary" onclick="wr5ClaimSave(${i})">💾 ${L('ক্লেইম নিন','Save claim')}</button>`);
  };
  window.wr5ClaimSave=function(i){
    const r=rowsNow()[i];if(!r)return;const iss=(($('wr5I')||{}).value||'').trim();if(!iss){toast(L('সমস্যা লিখুন','Describe the problem'),'warn');return;}
    const a=claims();a.unshift({id:'WC'+Date.now().toString(36),sid:r.sid,name:r.name,cust:r.cust,phone:r.phone,issue:iss,date:today(),status:'open',note:'',exp:localDate(r.exp)});_asSv(CK,a);
    try{logActivity('🛡️','ওয়ারেন্টি ক্লেইম',r.name+' · '+(r.cust||''));}catch(e){}
    closeModal();toast(L('ক্লেইম সেভ হয়েছে ✅','Claim saved ✅'),'success');asRender('warranty');
  };
  window.wr5Status=function(id,v){const a=claims(),c=a.find(x=>x.id===id);if(!c)return;c.status=v;if(v==='done'||v==='rej')c.closed=today();_asSv(CK,a);asRender('warranty');};
  window.wr5Note=function(id,v){const a=claims(),c=a.find(x=>x.id===id);if(!c)return;c.note=v;_asSv(CK,a);};
  window.wr5Del=function(id){confirm2(L('ক্লেইমটি মুছবেন?','Delete this claim?'),()=>{_asSv(CK,claims().filter(x=>x.id!==id));asRender('warranty');});};
  window.wr5WaClaim=function(id){
    const c=claims().find(x=>x.id===id);if(!c||!c.phone){toast(L('নম্বর নেই','No phone'),'warn');return;}
    const t=L(`${c.cust||'প্রিয় ক্রেতা'}, "${c.name}" এর ওয়ারেন্টি ক্লেইম (${c.id}) এর অবস্থা: ${SL[c.status][0]}.${c.note?'\n'+c.note:''}`,`Hi ${c.cust||''}, status of your warranty claim (${c.id}) for "${c.name}": ${SL[c.status][0]}.${c.note?'\n'+c.note:''}`);
    window.open('https://wa.me/'+waNumber(c.phone)+'?text='+encodeURIComponent(t),'_blank','noopener');
  };
  window.wr5WaSoon=function(i){
    const r=rowsNow()[i];if(!r||!r.phone){toast(L('নম্বর নেই','No phone'),'warn');return;}
    const t=L(`${r.cust||'প্রিয় ক্রেতা'}, আপনার কেনা "${r.name}" এর ওয়ারেন্টি ${D(r.exp)} তারিখে শেষ হবে। কোনো সমস্যা থাকলে এর মধ্যে জানান।`,`Hi ${r.cust||''}, the warranty on your "${r.name}" ends on ${D(r.exp)}. Please contact us before then if there is any issue.`);
    window.open('https://wa.me/'+waNumber(r.phone)+'?text='+encodeURIComponent(t),'_blank','noopener');
  };
  window.wr5Card=function(i){
    const r=rowsNow()[i];if(!r)return;const w=window.open('','_blank');if(!w)return;const shop=(DB.settings&&(DB.settings.name||DB.settings.shopName))||'';
    w.document.write(`<!doctype html><meta charset="utf-8"><title>Warranty</title><style>body{font-family:sans-serif;padding:24px}.c{border:2px dashed #333;border-radius:12px;padding:20px;max-width:520px;margin:auto}.c h2{margin:0 0 4px}.r{display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px dashed #aaa;font-size:14px}.b{margin-top:12px;font-size:12px;color:#555}</style><div class="c"><h2>🛡️ ${L('ওয়ারেন্টি কার্ড','Warranty card')}</h2><div style="color:#555;margin-bottom:10px">${E(shop)}</div><div class="r"><span>${L('পণ্য','Product')}</span><b>${E(r.name)} ×${r.qty}</b></div><div class="r"><span>${L('ক্রেতা','Customer')}</span><b>${E(r.cust||'—')} ${E(r.phone)}</b></div><div class="r"><span>${L('বিল নম্বর','Bill no.')}</span><b>${E(r.sid)}</b></div><div class="r"><span>${L('কেনার তারিখ','Purchased')}</span><b>${E(D(r.date))}</b></div><div class="r"><span>${L('ওয়ারেন্টি','Warranty')}</span><b>${r.m} ${L('মাস','months')}</b></div><div class="r"><span>${L('ওয়ারেন্টি শেষ','Valid until')}</span><b>${E(D(r.exp))}</b></div><div class="b">${L('এই কার্ড ও বিল সাথে নিয়ে আসুন। ভুল ব্যবহার বা ভাঙা/পোড়া পণ্যে ওয়ারেন্টি প্রযোজ্য নয়।','Bring this card and the bill with you. Warranty does not cover misuse or physical/burn damage.')}</div></div><script>onload=()=>print()<\/script>`);w.document.close();
  };
  function claimsTab(box){
    const a=claims(),cnt=k=>a.filter(c=>c.status===k).length;
    const F=[['all',L('সব','All')],['open',SL.open[0]],['prog',SL.prog[0]],['done',SL.done[0]],['rej',SL.rej[0]]];
    const list=a.filter(c=>st.f==='all'||c.status===st.f);
    box.innerHTML=`<div class="toolbar">${asTabs([['look',L('ক্রেতার ওয়ারেন্টি খুঁজুন','Find warranty')],['set',L('পণ্যের ওয়ারেন্টি সেট','Set product warranty')],['claims',L('ক্লেইম','Claims')+' ('+N(a.length)+')']],'claims','wrTab')}</div>
    ${asCards([[L('নতুন','New'),N(cnt('open'))+L('টি',''),cnt('open')?'bad':''],[L('চলছে','In progress'),N(cnt('prog'))+L('টি','')],[L('সমাধান হয়েছে','Resolved'),N(cnt('done'))+L('টি',''),'ok']])}
    <div class="wr5-fl" role="group">${F.map(([k,l])=>`<button type="button" class="${st.f===k?'on':''}" aria-pressed="${st.f===k}" onclick="wr5F('${k}')">${l}</button>`).join('')}</div>
    ${list.length?list.map(c=>`<div class="po-card wr5-cl"><div class="po-h"><b data-no-i18n>${E(c.name)}</b><span class="ro-b ${SL[c.status][1]}">${E(SL[c.status][0])}</span><span class="po-d" data-no-i18n>${E(c.id)} · ${E(D(c.date))}</span></div>
    <div class="po-s" data-no-i18n>👤 ${E(c.cust||'—')} ${E(c.phone)} · ${E(c.sid)}</div><p class="wr5-is" data-no-i18n>${E(c.issue)}</p>
    <div class="po-f"><select onchange="wr5Status('${E(c.id)}',this.value)" aria-label="${L('অবস্থা','Status')}">${Object.entries(SL).map(([k,v])=>`<option value="${k}" ${k===c.status?'selected':''}>${E(v[0])}</option>`).join('')}</select><input class="wr5-nt" placeholder="${L('নোট (ঐচ্ছিক)','Note (optional)')}" value="${E(c.note)}" onchange="wr5Note('${E(c.id)}',this.value)" aria-label="${L('নোট','Note')}"><div class="as-act"><button class="btn btn-ghost btn-sm" onclick="wr5WaClaim('${E(c.id)}')" aria-label="WhatsApp">💬</button><button class="btn btn-ghost btn-sm" onclick="wr5Del('${E(c.id)}')" aria-label="${L('মুছুন','Delete')}">🗑</button></div></div></div>`).join(''):`<div class="sr-empty">${L('কোনো ক্লেইম নেই। "ক্রেতার ওয়ারেন্টি খুঁজুন" ট্যাবে কোনো সারির 🧾 চাপলে ক্লেইম নেওয়া যায়।','No claims yet. Tap 🧾 on a row in the "Find warranty" tab to log one.')}</div>`}`;
  }
  function decorate(box){
    const bar=box.querySelector('.sr-tabs');
    if(bar&&!bar.querySelector('.wr5-tab')){const t=bar.querySelector('button');if(t){const b=t.cloneNode(false);b.className=t.className.replace(/\bon\b/,'').trim()+' wr5-tab';b.removeAttribute('aria-selected');b.setAttribute('onclick',"wrTab('claims')");b.textContent=L('ক্লেইম','Claims')+' ('+N(claims().length)+')';bar.appendChild(b);}}
    if(_wr.tab!=='look')return;
    const R=rowsNow(),open=claims().filter(c=>c.status==='open'||c.status==='prog');
    /* স্ট্যাটাস ফিল্টার চিপ */
    const cnt={all:R.length,on:R.filter(r=>r.left>0).length,soon:R.filter(r=>r.left>0&&r.left<=30).length,end:R.filter(r=>r.left<=0).length};
    const F=[['all',L('সব','All'),cnt.all],['on',L('চালু','Active'),cnt.on],['soon',L('৩০ দিনে শেষ','Ending in 30d'),cnt.soon],['end',L('শেষ','Expired'),cnt.end]];
    const old=box.querySelector('#wr5');if(old)old.remove();
    const w=document.createElement('div');w.id='wr5';w.className='wr5';
    w.innerHTML=`<div class="wr5-fl" role="group">${F.map(([k,l,n])=>`<button type="button" class="${st.f===k?'on':''}" aria-pressed="${st.f===k}" onclick="wr5F('${k}')">${l} (${N(n)})</button>`).join('')}</div>`;
    const cards=box.querySelector('.sa-cards,.as-cards');(cards||box.firstChild).insertAdjacentElement(cards?'afterend':'afterbegin',w);
    const f={all:()=>true,on:r=>r.left>0,soon:r=>r.left>0&&r.left<=30,end:r=>r.left<=0}[st.f]||(()=>true);
    box.querySelectorAll('tbody tr').forEach((tr,i)=>{
      const r=R[i];if(!r)return;tr.style.display=f(r)?'':'none';
      const last=tr.lastElementChild;if(!last||last.querySelector('.wr5-a'))return;
      const has=open.some(c=>c.sid===r.sid&&c.name===r.name);
      last.insertAdjacentHTML('beforeend',`<div class="wr5-a">${has?`<span class="ro-b warn">${L('ক্লেইম চলছে','Claim open')}</span>`:''}<button class="btn btn-ghost btn-sm" onclick="wr5Claim(${i})" title="${L('ক্লেইম নিন','Log claim')}" aria-label="${L('ক্লেইম নিন','Log claim')}">🧾</button><button class="btn btn-ghost btn-sm" onclick="wr5Card(${i})" title="${L('ওয়ারেন্টি কার্ড','Warranty card')}" aria-label="${L('ওয়ারেন্টি কার্ড','Warranty card')}">🖨️</button>${r.left>0&&r.left<=30&&r.phone?`<button class="btn btn-ghost btn-sm" onclick="wr5WaSoon(${i})" title="${L('শেষ হওয়ার আগে জানান','Remind customer')}" aria-label="WhatsApp">💬</button>`:''}</div>`);
    });
  }
  const p=_asPages.find(x=>x.id==='warranty');
  if(p){const o=p.render;p.render=function(box){const r=o.apply(this,arguments);try{if(_wr.tab==='claims')claimsTab(box);decorate(box);}catch(e){console.error(e);}return r;};}
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},700);
})();
