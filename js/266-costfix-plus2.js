/* ══ ক্রয়দাম পূরণ প্লাস ২ (v242): হিরো (কভারেজ রিং), বেশি-বিক্রি আগে সর্ট, লাইভ মার্জিন পিল, সারি-ভিত্তিক সাজেশন চিপ, ভাসমান সেভ বার, সার্চে লেখা হারানোর বাগ ফিক্স ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=v=>en()?String(v):_asBn(v);
  const E=s=>_asE(String(s==null?'':s));
  const M=v=>E(fmt(v).replace(/\.\d+$/,''));
  const st={sort:'sold',keep:{}};
  function sold30(){const m={},from=Date.now()-30*864e5;(DB.sales||[]).forEach(s=>{if(s.status==='Cancelled'||new Date(s.time||s.date)<from)return;(s.items||[]).forEach(i=>{const k=i.productId||i.id;m[k]=(m[k]||0)+(+i.qty||0);});});return m;}
  function grnCost(){const r={};(DB.settings.grns||[]).slice().sort((a,b)=>String(a.date).localeCompare(String(b.date))).forEach(g=>(g.items||[]).forEach(i=>{if(i.pid&&+i.cost>0)r[i.pid]=+i.cost;}));return r;}
  function catAvg(){const g={};DB.products.forEach(p=>{if(+p.cost>0&&+p.price>0)(g[p.cat]=g[p.cat]||[]).push((p.price-p.cost)/p.price);});const r={};Object.keys(g).forEach(k=>{r[k]=g[k].reduce((a,x)=>a+x,0)/g[k].length;});return r;}
  const idOf=i=>i.id.slice(4);
  const inputs=()=>[...document.querySelectorAll('#as-costfix [id^="cfc_"]')];
  window.cx2Sort=function(k){st.sort=k;asRender('costfix');};
  window.cx2Set=function(id,v){const i=$('cfc_'+id);if(!i)return;i.value=v;cfLive(id);bar();};
  window.cx2Clear=function(){inputs().forEach(i=>{i.value='';cfLive(idOf(i));});st.keep={};bar();};
  /* লাইভ মার্জিন রঙ */
  const oLive=window.cfLive;
  window.cfLive=function(id){const r=oLive.apply(this,arguments);try{pill(id);bar();}catch(e){}return r;};
  function pill(id){const i=$('cfc_'+id),m=$('cfm_'+id),p=DB.products.find(x=>x.id===id);if(!i||!m||!p)return;const c=+i.value;m.classList.remove('cx-ok','cx-wn','cx-bd');if(!(c>0)){return;}const g=(p.price-c)/p.price*100;m.classList.add(g<0?'cx-bd':g<10?'cx-wn':'cx-ok');}
  function bar(){
    const b=document.querySelector('#as-costfix .cxf-bar');if(!b)return;
    const n=inputs().filter(i=>+i.value>0).length;
    b.classList.toggle('on',n>0);const s=b.querySelector('.cxf-n');if(s)s.textContent=N(n);
    const h=document.querySelector('#as-costfix .cx-dn');if(h)h.textContent=N(n);
  }
  document.addEventListener('input',e=>{const t=e.target;if(t&&t.id&&t.id.startsWith('cfc_')){st.keep[idOf(t)]=t.value;bar();}});
  function hero(box){
    const old=box.querySelector('.cx-hero');if(old)old.remove();
    const all=DB.products.filter(p=>p.active!==false),miss=all.filter(p=>!(+p.cost>0)),cov=all.length?Math.round((all.length-miss.length)/all.length*100):100;
    const s=sold30(),tot=Object.values(s).reduce((a,x)=>a+x,0),bl=miss.reduce((a,p)=>a+(s[p.id]||0),0),blind=tot?Math.round(bl/tot*100):0;
    const cl=cov>=90?'ok':cov>=60?'warn':'bad';
    const t=(i,l,v,sub,c)=>`<div class="cx-t ${c||''}"><small>${i} ${l}</small><b>${v}</b><span>${sub}</span></div>`;
    const h=document.createElement('div');h.className='cx-hero '+cl;
    h.innerHTML=`<div class="cx-main"><div class="cx-ring" style="--p:${cov}"><b data-no-i18n>${N(cov)}%</b><small>${L('পূরণ','filled')}</small></div>
      <div><span class="cx-pill">${!miss.length?L('সব পণ্যে ক্রয়দাম আছে 🎉','All products have cost 🎉'):cov>=90?L('প্রায় সম্পূর্ণ','Almost done'):cov>=60?L('অর্ধেকের বেশি পূরণ','Over half filled'):L('অনেক বাকি','Much left')}</span>
      <div class="cx-sub">${N(all.length-miss.length)} / ${N(all.length)} ${L('টি পণ্যে ক্রয়দাম আছে','products have cost')}</div>
      ${miss.length&&blind>0?`<div class="cx-bl">🕳️ ${L('গত ৩০ দিনের','Of last 30 days’')} <b data-no-i18n>${N(blind)}%</b> ${L('বিক্রি ক্রয়দাম ছাড়া — লাভ ঠিক আসছে না','sales have no cost — profit is off')}</div>`:''}</div></div>
    <div class="cx-tiles">${t('❓',L('ক্রয়দাম নেই','No cost'),N(miss.length)+L('টি',''),L('এখনও বাকি','remaining'),miss.length?'bad':'')}${t('✍️',L('লেখা হয়েছে','Entered'),`<span class="cx-dn">${N(0)}</span>`+L('টি',''),L('সেভ করা বাকি','not saved yet'),'warn')}${t('🔥',L('বেশি বিক্রি','Best sellers'),N(miss.filter(p=>s[p.id]>0).length)+L('টি',''),L('আগে পূরণ করুন','fill first'))}${t('📦',L('মোট চালু পণ্য','Active'),N(all.length)+L('টি',''),L('সব মিলিয়ে',''))}</div>`;
    const tb=box.querySelector('.toolbar');tb?tb.insertAdjacentElement('afterend',h):box.prepend(h);
  }
  function rows(box){
    const tbody=box.querySelector('.table-wrap tbody');if(!tbody)return;
    const s=sold30(),G=grnCost(),C=catAvg(),trs=[...tbody.querySelectorAll('tr')];
    trs.forEach(tr=>{
      const inp=tr.querySelector('[id^="cfc_"]');if(!inp)return;const id=idOf(inp),p=DB.products.find(x=>x.id===id);if(!p)return;tr._id=id;tr.classList.add('cxf-r');
      /* ড্রাফট ফিরিয়ে দেওয়া */
      if(st.keep[id]&&!(+inp.value>0)){inp.value=st.keep[id];try{cfLive(id);}catch(e){}}
      const n=s[id]||0;const td0=tr.children[0];
      if(td0&&!td0.querySelector('.cx-m')){td0.insertAdjacentHTML('beforeend',`<div class="cx-m">${n?`<span class="cx-hot" data-no-i18n>🔥 ${N(n)} ${L('পিস / ৩০ দিন','pcs / 30d')}</span>`:`<span class="cx-cold">${L('৩০ দিনে বিক্রি নেই','no sales in 30d')}</span>`}</div>`);}
      const td2=tr.children[2];
      if(td2&&!td2.querySelector('.cx-sg')){
        let sug='',lab='';if(G[id]){sug=G[id];lab=L('GRN-এর শেষ','Last GRN');}else if(C[p.cat]!==undefined&&+p.price>0){sug=Math.round(p.price*(1-Math.min(.9,Math.max(.02,C[p.cat]))));lab=L('ক্যাটাগরি গড়','Category avg');}
        if(sug>0)td2.insertAdjacentHTML('beforeend',`<button type="button" class="cx-sg" onclick="cx2Set('${E(id)}',${sug})" data-no-i18n>💡 ${E(lab)}: ${M(sug)}</button>`);
      }
      pill(id);
    });
    if(st.sort==='sold'){trs.filter(t=>t._id).sort((a,b)=>(s[b._id]||0)-(s[a._id]||0)).forEach(t=>tbody.appendChild(t));}
    else if(st.sort==='name'){trs.filter(t=>t._id).sort((a,b)=>a.textContent.localeCompare(b.textContent)).forEach(t=>tbody.appendChild(t));}
    const wrap=box.querySelector('.table-wrap');
    if(wrap&&!box.querySelector('.cx-sort'))wrap.insertAdjacentHTML('beforebegin',`<div class="cx-sort" role="group"><span>${L('সাজান:','Sort:')}</span>${[['sold',L('বেশি বিক্রি আগে','Best sellers first')],['name',L('নাম অনুযায়ী','By name')],['def',L('ডিফল্ট','Default')]].map(([k,l])=>`<button type="button" class="${st.sort===k?'on':''}" onclick="cx2Sort('${k}')">${l}</button>`).join('')}</div>`);
    if(wrap&&!box.querySelector('.cxf-bar'))wrap.insertAdjacentHTML('afterend',`<div class="cxf-bar"><span><b class="cxf-n">০</b> ${L('টি ক্রয়দাম লেখা হয়েছে — সেভ করা হয়নি','costs entered — not saved')}</span><div><button class="btn btn-ghost btn-sm" onclick="cx2Clear()">${L('মুছুন','Clear')}</button><button class="btn btn-primary btn-sm" onclick="cfSave()">💾 ${L('সব সেভ','Save all')}</button></div></div>`);
  }
  const oSave=window.cfSave;
  window.cfSave=function(){const r=oSave.apply(this,arguments);st.keep={};return r;};
  const p=_asPages.find(x=>x.id==='costfix');
  if(p){const o=p.render;p.render=function(box){
    inputs().forEach(i=>{if(+i.value>0)st.keep[idOf(i)]=i.value;});
    box.classList.remove('cx-pg');const r=o.apply(this,arguments);
    try{box.classList.add('cx-pg');hero(box);rows(box);bar();}catch(e){console.error(e);}return r;};}
})();
