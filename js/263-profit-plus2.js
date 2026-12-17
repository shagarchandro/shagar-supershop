/* ══ লাভ-ক্ষতি প্লাস ২ (v239): নতুন P&L হিরো (মার্জিন রিং + ৪ টাইল), মাস ‹ ›, দ্রুত ইনসাইট, খরচ/পণ্য তালিকা রিস্টাইল ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=v=>en()?String(v):_asBn(v);
  const E=s=>_asE(String(s==null?'':s));
  const M=v=>E(fmt(Math.abs(v)).replace(/\.\d+$/,''));
  const COL=['#0a7d43','#6b5bd6','#e08a00','#0b8fb5','#d33a7a','#7a8b00'];
  window.px2Nav=function(d){const ms=asMonths(12),i=ms.findIndex(x=>x[0]===_pflM),j=i+d;if(i<0||j<0||j>=ms.length)return;pflSet(ms[j][0]);};
  const dl=(c,p,bad)=>{if(!p)return '';const v=_pfPct(c,p);if(v===null)return '';const up=v>=0,good=bad?!up:up;return `<em class="px-d ${good?'g':'b'}" title="${L('আগের মাসের তুলনায়','vs previous month')}">${up?'▲':'▼'} ${N(Math.abs(v))}%</em>`;};
  function hero(box){
    const old=box.querySelector('.px-hero');if(old)old.remove();
    const {cur,prev}=_pfData(),loss=cur.net<0;
    const mg=cur.rev?Math.round(cur.net/cur.rev*100):0,rp=Math.max(0,Math.min(100,Math.abs(mg)));
    const sh=v=>cur.rev?Math.max(0,Math.min(100,Math.round(Math.abs(v)/cur.rev*100))):0;
    const tile=(cls,l,v,sub,d,bar)=>`<div class="px-t ${cls}"><small>${l}</small><b data-no-i18n>${M(v)}</b><span>${d}${sub}</span><div class="px-tb"><i style="width:${bar}%"></i></div></div>`;
    const h=document.createElement('div');h.className='px-hero '+(loss?'bad':'ok');
    h.innerHTML=`<div class="px-main"><div class="px-ring" style="--p:${rp}"><b data-no-i18n>${cur.rev?(mg<0?'−':'')+N(rp)+'%':'—'}</b><small>${L('মার্জিন','margin')}</small></div>
      <div><small>${loss?L('এই মাসে নিট ক্ষতি','Net loss this month'):L('এই মাসে নিট লাভ','Net profit this month')}</small><b class="px-net" data-no-i18n>${loss?'−':''}${M(cur.net)}</b>${dl(cur.net,prev&&prev.net,false)}</div></div>
    <div class="px-tiles">${tile('rev',L('বিক্রি','Revenue'),cur.rev,`<small>${N(cur.bills)} ${L('বিল','bills')}</small>`,dl(cur.rev,prev&&prev.rev,false),100)}
      ${tile('cg',L('ক্রয়মূল্য','Cost of goods'),cur.cogs,`<small>${N(sh(cur.cogs))}% ${L('বিক্রির','of sales')}</small>`,dl(cur.cogs,prev&&prev.cogs,true),sh(cur.cogs))}
      ${tile('gr',L('মোট লাভ','Gross profit'),cur.gross,`<small>${N(sh(cur.gross))}% ${L('বিক্রির','of sales')}</small>`,dl(cur.gross,prev&&prev.gross,false),sh(cur.gross))}
      ${tile('ex',L('খরচ (বেতন সহ)','Expenses'),cur.exp,`<small>${N(sh(cur.exp))}% ${L('বিক্রির','of sales')}</small>`,dl(cur.exp,prev&&prev.exp,true),sh(cur.exp))}</div>`;
    const ref=box.querySelector('.pf-hero');ref?ref.insertAdjacentElement('beforebegin',h):box.appendChild(h);
  }
  function insights(box){
    const old=box.querySelector('.px-ins');if(old)old.remove();
    const {cur}=_pfData(),a=[];
    const days=new Date(+_pflM.slice(0,4),+_pflM.slice(5,7),0).getDate(),now=new Date(),cm=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0');
    const pass=_pflM===cm?now.getDate():days;
    if(cur.rev){a.push(['📊',L(`খরচ বিক্রির ${N(Math.round(cur.exp/cur.rev*100))}% — মোট লাভের ${cur.gross>0?N(Math.round(cur.exp/cur.gross*100))+'%':'—'} খরচে গেছে`,`Expenses are ${Math.round(cur.exp/cur.rev*100)}% of sales (${cur.gross>0?Math.round(cur.exp/cur.gross*100)+'% of gross profit':'—'})`)]);
      a.push(['📅',L(`দিনে গড়ে নিট ${cur.net<0?'ক্ষতি':'লাভ'} ${M(cur.net/Math.max(1,pass))}`,`Avg net per day: ${cur.net<0?'−':''}${M(cur.net/Math.max(1,pass))}`)]);}
    const ck=Object.keys(cur.cats).sort((x,y)=>cur.cats[y]-cur.cats[x])[0];
    if(ck)a.push(['💸',L(`সবচেয়ে বড় খরচ: ${E(ck)} (${M(cur.cats[ck])})`,`Biggest expense: ${E(ck)} (${M(cur.cats[ck])})`)]);
    if(cur.top[0])a.push(['🏅',L(`সেরা লাভের পণ্য: ${E(cur.top[0].name)} (${M(cur.top[0].pr)})`,`Top earner: ${E(cur.top[0].name)} (${M(cur.top[0].pr)})`)]);
    if(!a.length)return;
    const d=document.createElement('div');d.className='px-ins';d.innerHTML=a.map(([i,t])=>`<span><i>${i}</i><span data-no-i18n>${t}</span></span>`).join('');
    const h=box.querySelector('.px-hero');if(h)h.insertAdjacentElement('afterend',d);
  }
  function lists(box){
    const {cur}=_pfData(),tot=Object.values(cur.cats).reduce((s,v)=>s+v,0)||1;
    const keys=Object.keys(cur.cats).sort((a,b)=>cur.cats[b]-cur.cats[a]);
    box.querySelectorAll('.pf-cols .pf-box').forEach((bx,bi)=>{
      if(bx.dataset.px)return;bx.dataset.px='1';
      bx.querySelectorAll('.pf-r').forEach((r,i)=>{
        if(bi===0){const k=keys[i];if(k===undefined)return;const c=COL[i%COL.length];r.style.setProperty('--pc',c);r.classList.add('px-cr');const p=Math.round(cur.cats[k]/tot*100);
          const bar=r.querySelector('.sr-bar i');if(bar)bar.style.background=c;r.insertAdjacentHTML('beforeend',`<span class="px-pc" data-no-i18n>${N(p)}%</span>`);}
        else{const x=cur.top[i];if(!x)return;r.classList.add('px-tp');const sp=r.querySelector('span');if(sp)sp.textContent=sp.textContent.replace(/^\d+\.\s*/,'').replace(/^[০-৯]+\.\s*/,'');r.insertAdjacentHTML('afterbegin',`<i class="px-rk">${N(i+1)}</i>`);}
      });
      if(bi===0&&keys.length)bx.insertAdjacentHTML('beforeend',`<div class="px-tot"><span>${L('মোট খরচ','Total')}</span><b data-no-i18n>${M(tot)}</b></div>`);
    });
  }
  function nav(box){
    const tb=box.querySelector('.toolbar');if(!tb||tb.querySelector('.px-nav'))return;
    const sel=tb.querySelector('select');if(!sel)return;
    sel.insertAdjacentHTML('beforebegin',`<span class="px-nav"><button type="button" class="btn btn-ghost btn-sm" onclick="px2Nav(1)" aria-label="${L('আগের মাস','Previous month')}">‹</button></span>`);
    sel.insertAdjacentHTML('afterend',`<span class="px-nav"><button type="button" class="btn btn-ghost btn-sm" onclick="px2Nav(-1)" aria-label="${L('পরের মাস','Next month')}">›</button></span>`);
  }
  const p=_asPages.find(x=>x.id==='profit');
  if(p){const o=p.render;p.render=function(box){box.classList.remove('px-pg');const r=o.apply(this,arguments);try{box.classList.add('px-pg');hero(box);insights(box);lists(box);nav(box);}catch(e){console.error(e);}return r;};}
})();
