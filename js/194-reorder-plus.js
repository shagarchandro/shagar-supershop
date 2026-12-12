// ══════════════════════════════════════
//  📦 রিঅর্ডার পরিকল্পনা v167: লিড-টাইম, সেফটি বাফার, ট্রেন্ড, বাজেট, সাপ্লায়ার সারাংশ
// ══════════════════════════════════════
(function(){
  const L=(b,e)=>window.LANG==='en'?e:b;
  const K='ss_ro5';
  const cfg=()=>{try{return Object.assign({lead:0,safe:0,budget:0,trend:false},JSON.parse(localStorage.getItem(K))||{});}catch(e){return {lead:0,safe:0,budget:0,trend:false};}};
  const sv=c=>{try{localStorage.setItem(K,JSON.stringify(c));}catch(e){}};
  const bn=n=>window.LANG==='en'?String(n):String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
  function sold7(){
    const since=Date.now()-7*864e5,m={};
    (DB.sales||[]).forEach(s=>{if(s.status==='Cancelled'||s.status==='Returned')return;const t=new Date(s.time||s.date).getTime();if(isNaN(t)||t<since)return;(s.items||[]).forEach(i=>{const k=i.productId||i.id;m[k]=(m[k]||0)+(+i.qty||0);});});
    return m;
  }
  // buy গণনা বদলানো (ডিফল্ট ০ হলে আগের মতোই)
  const od=window._roData;
  window._roData=function(){
    const rows=od.apply(this,arguments),c=cfg(),s7=sold7();
    rows.forEach(x=>{
      const r7=(s7[x.p.id]||0)/7;x.r7=r7;
      x.tr=x.rate>0?(r7/x.rate>1.3?1:(r7/x.rate<0.7?-1:0)):(r7>0?1:0);
      const rate=c.trend?Math.max(x.rate,r7):x.rate;
      x.buy=Math.max(0,Math.ceil(rate*(_ro.cover+c.lead)*(1+c.safe/100))-x.stock);
      x.endDate=x.days===Infinity?null:new Date(Date.now()+x.days*864e5);
    });
    return rows;
  };
  const need=()=>_roData().filter(x=>x.buy>0).sort((a,b)=>a.days-b.days);
  function sups(){return DB.settings.suppliers||[];}
  function groups(){
    const g={};need().forEach(x=>{const k=x.sup||'';(g[k]=g[k]||[]).push(x);});return g;
  }
  window.ro5Set=function(k,v){const c=cfg();c[k]=v;sv(c);if(k!=='budget')_ro.sel={};roRender();};
  window.ro5Budget=function(){
    const c=cfg();if(!(c.budget>0)){toast(L('আগে বাজেট লিখুন','Enter a budget first'),'warn');return;}
    let left=c.budget;const sel={};let n=0;
    need().forEach(x=>{const v=x.buy*x.cost;if(v<=left){left-=v;sel[x.p.id]=1;n++;}});
    _ro.sel=sel;_ro.f='need';roRender();
    toast(L(`বাজেটে ${bn(n)} টি পণ্য বাছা হয়েছে (বাকি ${fmt(left)})`,`${n} products fit the budget (${fmt(left)} left)`),'success');
  };
  function lines(arr){return arr.map(x=>({pid:x.p.id,name:x.p.name,qty:x.buy,cost:x.cost,got:0}));}
  window.ro5Po=function(i){
    const g=groups(),k=Object.keys(g)[i];if(k==null) return;
    try{if(typeof admGo==='function')admGo('purchase');}catch(e){}
    setTimeout(()=>{poNew(lines(g[k]));const e=document.getElementById('po_sup');if(e&&k)e.value=k;},300);
  };
  function text(k,arr){
    return `🛒 *${DB.settings.name||'SuperShop'}* — ${L('ক্রয় তালিকা','Purchase list')} ${today()}\n`+(k?`${L('প্রিয়','Dear')} ${k},\n`:'')+'\n'+arr.map(x=>`• ${x.p.name} — ${x.buy}`).join('\n')+`\n\n${L('দাম ও সরবরাহের সময় জানাবেন। ধন্যবাদ।','Please confirm price and delivery time. Thanks.')}`;
  }
  window.ro5Wa=function(i){
    const g=groups(),k=Object.keys(g)[i];if(k==null) return;
    const t=text(k,g[k]),s=sups().find(x=>x.name===k);
    if(s&&s.phone) window.open(`https://wa.me/${waNumber(s.phone)}?text=${encodeURIComponent(t)}`,'_blank');
    else{try{navigator.clipboard.writeText(t).then(()=>toast(L('সাপ্লায়ারের ফোন নেই — তালিকা কপি হয়েছে','No supplier phone — list copied'),'info'),()=>{});}catch(e){}}
  };
  window.ro5Print=function(){
    const g=groups(),keys=Object.keys(g);if(!keys.length){toast(L('কেনার মতো কিছু নেই','Nothing to buy'),'info');return;}
    let tot=0;
    const body=keys.map(k=>{const sub=g[k].reduce((a,x)=>a+x.buy*x.cost,0);tot+=sub;
      return `<h3>🏭 ${_esc(k||L('সাপ্লায়ার ঠিক নেই','No supplier'))} <small>${fmt(sub)}</small></h3><table><tr><th>${L('পণ্য','Product')}</th><th>${L('স্টক','Stock')}</th><th>${L('কিনুন','Buy')}</th><th>${L('আনু. খরচ','Est. cost')}</th><th>✔</th></tr>${g[k].map(x=>`<tr><td>${_esc(x.p.name)}</td><td>${x.stock}</td><td><b>${x.buy}</b></td><td>${fmt(x.buy*x.cost)}</td><td>☐</td></tr>`).join('')}</table>`;}).join('');
    const w=window.open('','_blank');if(!w) return;
    w.document.write(`<html><head><meta charset="utf-8"><title>${L('ক্রয় তালিকা','Purchase list')}</title><style>body{font-family:sans-serif;padding:20px}table{width:100%;border-collapse:collapse;margin-bottom:14px}th,td{border:1px solid #bbb;padding:6px 8px;text-align:left;font-size:13px}h3 small{font-weight:400;color:#555;margin-left:8px}</style></head><body><h2>🛒 ${L('ক্রয় তালিকা','Purchase list')} — ${today()}</h2>${body}<h3>${L('মোট আনুমানিক খরচ','Total est. cost')}: ${fmt(tot)}</h3></body></html>`);
    w.document.close();setTimeout(()=>{try{w.print();}catch(e){}},300);
  };
  function panel(){
    const ref=document.getElementById('roCards');if(!ref) return;
    let box=document.getElementById('ro5');
    if(!box){box=document.createElement('div');box.id='ro5';box.className='ro5';ref.insertAdjacentElement('afterend',box);}
    const c=cfg(),g=groups(),keys=Object.keys(g);
    const sel=Object.keys(_ro.sel||{}).length,tot=need().reduce((a,x)=>a+x.buy*x.cost,0);
    const over=c.budget>0&&tot>c.budget;
    box.innerHTML=`<div class="ro5-set">
      <label>${L('সরবরাহ লাগে (দিন)','Lead time (days)')}<input type="number" min="0" max="60" value="${c.lead}" onchange="ro5Set('lead',Math.max(0,+this.value||0))"></label>
      <label>${L('বাড়তি নিরাপত্তা %','Safety buffer %')}<input type="number" min="0" max="200" value="${c.safe}" onchange="ro5Set('safe',Math.max(0,+this.value||0))"></label>
      <label>${L('বাজেট','Budget')}<input type="number" min="0" value="${c.budget||''}" placeholder="0" onchange="ro5Set('budget',Math.max(0,+this.value||0))"></label>
      <label class="ro5-ck"><input type="checkbox" ${c.trend?'checked':''} onchange="ro5Set('trend',this.checked)"> ${L('সাম্প্রতিক ৭ দিনের গতি ধরুন','Use recent 7-day pace')}</label>
      <div class="ro5-act"><button class="btn btn-ghost btn-sm" onclick="ro5Budget()">💰 ${L('বাজেটে বাছুন','Fit to budget')}</button><button class="btn btn-ghost btn-sm" onclick="ro5Print()">🖨️ ${L('প্রিন্ট','Print')}</button></div>
    </div>
    ${c.budget>0?`<div class="ro5-bud ${over?'over':''}" data-no-i18n>${L('মোট দরকার','Total needed')} ${fmt(tot)} · ${L('বাজেট','Budget')} ${fmt(c.budget)} · ${over?L(`${fmt(tot-c.budget)} বেশি`,`${fmt(tot-c.budget)} over`):L('বাজেটের মধ্যে ✅','Within budget ✅')}${sel?` · ${L('বাছা','Selected')} ${bn(sel)}`:''}</div>`:''}
    ${keys.length?`<div class="ro5-sup">${keys.map((k,i)=>`<div class="ro5-s"><b data-no-i18n>🏭 ${_esc(k||L('সাপ্লায়ার ঠিক নেই','No supplier'))}</b><span data-no-i18n>${bn(g[k].length)} ${L('পণ্য','items')} · ${fmt(g[k].reduce((a,x)=>a+x.buy*x.cost,0))}${g[k].some(x=>x.st==='urgent')?` · <i class="u">${L('জরুরি আছে','urgent')}</i>`:''}</span><div><button class="btn btn-ghost btn-sm" onclick="ro5Wa(${i})">💬 WhatsApp</button><button class="btn btn-ghost btn-sm" onclick="ro5Po(${i})">📝 ${L('পারচেজ অর্ডার','Purchase order')}</button></div></div>`).join('')}</div>`:''}`;
    // সারিতে ট্রেন্ড ও শেষ হওয়ার তারিখ
    const map={};_roData().forEach(x=>map[x.p.id]=x);
    document.querySelectorAll('#roBody .ro-tbl tbody tr').forEach(tr=>{
      const ck=tr.querySelector('input[type=checkbox]');if(!ck) return;
      const m=(ck.getAttribute('onchange')||'').match(/roTog\('([^']*)'/);const id=m&&m[1].replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"');
      const x=map[id];if(!x) return;
      const cell=tr.children[4];if(!cell||cell.querySelector('.ro5-t')) return;
      const tr_=x.tr>0?`<i class="ro5-t up" title="${L('বিক্রি বাড়ছে','Selling faster')}">↑</i>`:x.tr<0?`<i class="ro5-t down" title="${L('বিক্রি কমছে','Selling slower')}">↓</i>`:'';
      const ed=x.endDate?`<small class="ro5-e" data-no-i18n>${x.endDate.toLocaleDateString(window.LANG==='en'?'en-GB':'bn-BD',{day:'numeric',month:'short'})}</small>`:'';
      cell.insertAdjacentHTML('beforeend',tr_+ed);
    });
  }
  const o=window.roRender;
  window.roRender=function(){const r=o.apply(this,arguments);try{panel();}catch(e){console.error(e);}return r;};
})();
