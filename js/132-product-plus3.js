/* ══ পণ্য ব্যবস্থাপনা প্লাস ৩ (v105): পণ্য বিশ্লেষণ, মৃত/দ্রুত স্টক, দামের ইতিহাস, ডুপ্লিকেট ও ভুল দাম ফ্ল্যাগ ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const PH='ss_price_hist',PS='ss_price_snap';
  const DAY=864e5;
  // ── বিক্রয় ইনডেক্স (ক্যাশ) ──
  let ix=null,ixSig='';
  function sales(){
    const S=DB.sales||[],O=DB.orders||[],sg=S.length+'|'+O.length+'|'+(S[0]&&S[0].id)+'|'+(S[S.length-1]&&S[S.length-1].id);
    if(ix&&ixSig===sg)return ix;
    const m={},now=Date.now();
    const add=(pid,q,pr,t)=>{if(!pid)return;const a=m[pid]||(m[pid]={q7:0,q30:0,r30:0,q90:0,qAll:0,rAll:0,last:0,wk:[0,0,0,0,0,0,0,0]});
      q=+q||0;const rev=q*(+pr||0),age=(now-t)/DAY;a.qAll+=q;a.rAll+=rev;if(t>a.last)a.last=t;
      if(age<=7)a.q7+=q;if(age<=30){a.q30+=q;a.r30+=rev;}if(age<=90)a.q90+=q;const w=Math.floor(age/7);if(w>=0&&w<8)a.wk[w]+=q;};
    S.forEach(s=>{const t=new Date(s.time||s.date||0).getTime();if(!t||s.status==='Cancelled'||s.voided)return;(s.items||[]).forEach(i=>add(i.productId||i.id,i.qty,i.price,t));});
    O.forEach(o=>{if(o.status==='Cancelled')return;const t=new Date(o.time||o.date||0).getTime();if(!t)return;(o.items||[]).forEach(i=>add(i.productId||i.id,i.qty,i.price,t));});
    ix=m;ixSig=sg;return m;
  }
  const info=p=>{const a=sales()[p.id]||{q7:0,q30:0,r30:0,q90:0,qAll:0,rAll:0,last:0,wk:[0,0,0,0,0,0,0,0]};const d30=a.q30/30;return Object.assign({},a,{d30,cover:d30>0?Math.round((+p.stock||0)/d30):null});};

  // ── নতুন সমস্যা ফিল্টার ──
  const dupNames=()=>{const c={};(DB.products||[]).forEach(p=>{const k=String(p.name||'').trim().toLowerCase();if(k)c[k]=(c[k]||0)+1;});return c;};
  let dn=null,dnT=0;const dups=()=>{if(!dn||Date.now()-dnT>1500){dn=dupNames();dnT=Date.now();}return dn;};
  const FL=[
    ['dead','🧊','মৃত স্টক (৯০ দিন বিক্রি নেই)','Dead stock (no sale in 90 days)',p=>(+p.stock||0)>0&&p.active!==false&&info(p).q90===0],
    ['fast','🔥','দ্রুত বিক্রি (৭ দিনে ৫+)','Fast moving (5+ in 7 days)',p=>info(p).q7>=5],
    ['neg','🚫','দাম ক্রয়দামের কম','Price below cost',p=>p.cost>0&&p.price>0&&p.price<p.cost],
    ['dup','👯','একই নামের ডুপ্লিকেট','Duplicate name',p=>dups()[String(p.name||'').trim().toLowerCase()]>1],
    ['cover','⏱️','৭ দিনের মধ্যে ফুরাবে','Runs out within 7 days',p=>{const i=info(p);return i.cover!=null&&i.cover<=7&&(+p.stock||0)>0;}]
  ];
  FL.forEach(f=>{if(!_PP_FLAGS.some(x=>x[0]===f[0]))_PP_FLAGS.push(f);});

  // ── দামের ইতিহাস (স্ন্যাপশট তুলনা — সব পথ ধরে) ──
  function trackPrices(){
    try{
      const snap=_asLS(PS,null),cur={};(DB.products||[]).forEach(p=>{cur[p.id]=[+p.price||0,+p.cost||0];});
      if(snap){const h=_asLS(PH,{});let ch=false;
        Object.keys(cur).forEach(id=>{const o=snap[id];if(o&&(o[0]!==cur[id][0]||o[1]!==cur[id][1])){(h[id]=h[id]||[]).unshift({t:Date.now(),p:cur[id][0],c:cur[id][1],op:o[0],oc:o[1]});h[id]=h[id].slice(0,20);ch=true;}});
        if(ch)_asSv(PH,h);}
      _asSv(PS,cur);
    }catch(e){console.error(e);}
  }

  // ── সারাংশ স্ট্রিপ ──
  function strip(){
    const bar=$('ppFlags');if(!bar)return;let w=$('pp3s');if(!w){w=document.createElement('div');w.id='pp3s';w.className='pp3x-strip';bar.insertAdjacentElement('afterend',w);}
    const act=DB.products.filter(p=>p.active!==false),dead=act.filter(FL[0][4]),dv=dead.reduce((s,p)=>s+(+p.stock||0)*(p.cost>0?p.cost:p.price||0),0),fast=act.filter(FL[1][4]).length;
    // ABC (৯০ দিনের রাজস্ব)
    const r=act.map(p=>({p,v:(sales()[p.id]||{}).r30||0})).filter(x=>x.v>0).sort((a,b)=>b.v-a.v),tot=r.reduce((s,x)=>s+x.v,0);let cum=0,A=0;r.forEach(x=>{if(cum/tot<0.8)A++;cum+=x.v;});
    w.innerHTML=`<span>🧊 ${L('মৃত স্টক','Dead stock')}: <b data-no-i18n>${dead.length}</b> · ${_money(dv)} ${L('আটকে','tied up')}</span><span>🔥 ${L('দ্রুত বিক্রি','Fast')}: <b>${fast}</b></span>${A?`<span>🅰️ ${L('৮০% বিক্রি আসে','80% of sales from')} <b>${A}</b> ${L('পণ্য থেকে (৩০ দিন)','products (30 days)')}</span>`:''}`;
  }

  // ── সারিতে 📊 বাটন ──
  function decorate(){
    document.querySelectorAll('#productsBody .prod-chk').forEach(cb=>{
      const tr=cb.closest('tr');if(!tr||tr.querySelector('.pp3x-b'))return;const td=tr.children[2];if(!td)return;
      td.insertAdjacentHTML('beforeend',` <button type="button" class="pp3x-b" onclick="event.stopPropagation();pp3xOpen('${cb.value}')" title="${L('পণ্য বিশ্লেষণ','Product insight')}" aria-label="${L('পণ্য বিশ্লেষণ','Product insight')}">📊</button>`);
    });
  }

  // ── বিশ্লেষণ মডাল ──
  function spark(a){const mx=Math.max(1,...a),w=22,h=44;return `<svg viewBox="0 0 ${a.length*w} ${h}" width="100%" height="${h}" role="img" aria-label="${L('গত ৮ সপ্তাহের বিক্রি','Sales over last 8 weeks')}">${a.map((v,i)=>{const bh=Math.max(v?3:1,v/mx*(h-4));return `<rect x="${i*w+3}" y="${h-bh}" width="${w-6}" height="${bh}" rx="2" fill="var(--adm,#0a7d43)" opacity="${v?1:.25}"><title>${v}</title></rect>`;}).join('')}</svg>`;}
  window.pp3xOpen=function(id){
    const p=DB.products.find(x=>x.id===id);if(!p)return;const i=info(p),wk=i.wk.slice().reverse(),h=_asLS(PH,{})[id]||[];
    const margin=p.price>0&&p.cost>0?((p.price-p.cost)/p.price*100).toFixed(1)+'%':'—',val=(+p.stock||0)*(p.cost>0?p.cost:p.price||0);
    const profit30=p.cost>0?i.r30-i.q30*p.cost:null;
    const kp=[[L('৩০ দিনে বিক্রি','Sold (30d)'),i.q30+' '+(p.unit||''),''],[L('৩০ দিনের বিক্রয়','Revenue (30d)'),_money(i.r30),''],[L('৩০ দিনের মুনাফা','Profit (30d)'),profit30==null?'—':_money(profit30),profit30>0?'g':profit30<0?'r':''],[L('মার্জিন','Margin'),margin,''],[L('স্টক মূল্য','Stock value'),_money(val),''],[L('স্টক চলবে','Days of stock'),i.cover==null?'—':i.cover+' '+L('দিন','days'),i.cover!=null&&i.cover<=7?'r':'']];
    const sl=(p.stockLog||[]).slice(0,6);
    openModal('📊 '+(p.name||''),`<div class="pp3x-k">${kp.map(([l,v,c])=>`<div class="pp3x-c ${c}"><small>${l}</small><b data-no-i18n>${v}</b></div>`).join('')}</div>
      <h4 class="st-h">${L('গত ৮ সপ্তাহের বিক্রি (পুরনো → নতুন)','Last 8 weeks (old → new)')}</h4>${spark(wk)}
      <p class="pf-n">${i.last?L('শেষ বিক্রি','Last sold')+': '+new Date(i.last).toLocaleDateString(en()?'en-GB':'bn-BD'):L('এখনো বিক্রি হয়নি','Never sold')} · ${L('মোট বিক্রি','All-time')}: ${i.qAll} ${p.unit||''}</p>
      <h4 class="st-h">${L('দামের ইতিহাস','Price history')}</h4>${h.length?`<div class="tbl-wrap"><table class="tbl" data-no-i18n><thead><tr><th>${L('তারিখ','Date')}</th><th>${L('বিক্রয়দাম','Price')}</th><th>${L('ক্রয়দাম','Cost')}</th></tr></thead><tbody>${h.slice(0,8).map(x=>`<tr><td>${new Date(x.t).toLocaleDateString(en()?'en-GB':'bn-BD')}</td><td>${_money(x.op)} → <b>${_money(x.p)}</b></td><td>${_money(x.oc)} → <b>${_money(x.c)}</b></td></tr>`).join('')}</tbody></table></div>`:`<p class="pf-n">${L('এখনো কোনো দাম বদলায়নি (এখন থেকে ট্র্যাক হবে)।','No price changes yet (tracking from now).')}</p>`}
      ${sl.length?`<h4 class="st-h">${L('স্টক মুভমেন্ট','Stock movements')}</h4><ul class="pp3x-l" data-no-i18n>${sl.map(l=>`<li>${new Date(l.time).toLocaleDateString(en()?'en-GB':'bn-BD')} · ${({in:'＋',out:'−',adjust:'±'})[l.type]||''}${Math.abs(l.qty)} · ${_esc(l.note||'')}</li>`).join('')}</ul>`:''}`,
      `<button class="btn btn-ghost" onclick="closeModal()">${L('বন্ধ','Close')}</button><button class="btn btn-ghost" onclick="closeModal();openProductModal('${id}')">✏️ ${L('এডিট','Edit')}</button><button class="btn btn-primary" onclick="closeModal();openGRNModal([{pid:'${id}',name:'${String(p.name).replace(/\\/g,'\\\\').replace(/'/g,"\\'")}',qty:${Math.max(5,Math.ceil(i.d30*14))},cost:${p.cost||0},unit:'${p.unit||'পিস'}'}])">📥 ${L('রিস্টক','Restock')}</button>`);
  };

  const orig=window.renderProducts;
  window.renderProducts=function(){const r=orig.apply(this,arguments);try{trackPrices();strip();decorate();}catch(e){console.error(e);}return r;};
  setTimeout(trackPrices,1500);
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"পণ্য বিশ্লেষণ":"Product insight"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
