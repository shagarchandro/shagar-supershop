/* ══ বিক্রয় লক্ষ্যমাত্রা প্লাস ২ (v237): নতুন হিরো (রিং, আদর্শ-গতি মার্কার, ৪ সংখ্যা), দ্রুত টার্গেট চিপ, দৈনিক-লক্ষ্য রঙ, ৬ মাসের বার ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=v=>en()?String(v):_stBn(v);
  const E=s=>_stE(String(s==null?'':s));
  const M=v=>E(fmt(v).replace(/\.\d+$/,''));
  window.stxAdd=function(n){const i=$('stInput');if(!i)return;i.value=Math.max(0,(+i.value||0)+n);i.focus();};
  window.stxMonth=function(d){const sel=$('stMonth');if(!sel)return;const i=sel.selectedIndex-d;if(i<0||i>=sel.options.length)return;stSetMonth(sel.options[i].value);};
  function ctx(){
    const now=new Date(),cur=_stKey(now),m=_stMonth||cur,[y,mo]=m.split('-').map(Number),dim=new Date(y,mo,0).getDate();
    const isCur=m===cur,pass=isCur?now.getDate():dim,tg=+_stLS()[m]||0,S=_stSales(m);
    return {now,cur,m,y,mo,dim,isCur,pass,tg,S};
  }
  function hero(box){
    const old=box.querySelector('.tx-hero');if(old)old.remove();
    const c=ctx(),{tg,S,dim,pass,isCur}=c,left=isCur?dim-pass:0;
    const tot=S.tot,pct=tg?Math.round(tot/tg*100):0,avg=tot/Math.max(1,pass),proj=isCur?avg*dim:tot,gap=tg-tot;
    const need=tg&&left?Math.max(0,(tg-tot)/left):0;
    const ideal=tg?Math.min(100,pass/dim*100):0,pj=tg?Math.min(100,proj/tg*100):0;
    let cl='na',lb=L('টার্গেট সেট করা নেই','No target set');
    if(tg){if(tot>=tg){cl='ok';lb=L('টার্গেট পূরণ 🎉','Target reached 🎉');}else if(isCur){if(proj>=tg){cl='ok';lb=L('ঠিক পথে আছেন','On track');}else{cl='bad';lb=L('পিছিয়ে আছেন','Behind pace');}}else{cl='bad';lb=L('পূরণ হয়নি','Missed');}}
    const dpl=isCur?`<span class="tx-dl">${N(left)} ${L('দিন বাকি','days left')}</span>`:'';
    const h=document.createElement('div');h.className='tx-hero '+cl;
    h.innerHTML=`<div class="tx-ring" style="--p:${Math.min(100,pct)}"><b>${tg?N(pct)+'%':'—'}</b><small>${L('অর্জন','achieved')}</small></div>
    <div class="tx-mid"><div class="tx-top"><span class="tx-pill">${E(lb)}</span>${dpl}</div>
      <div class="tx-big"><b data-no-i18n>${M(tot)}</b><span>${tg?L('টার্গেট','of')+' <b data-no-i18n>'+M(tg)+'</b>':L('উপরে টার্গেট লিখে সেট করুন','Set a target above')}</span></div>
      ${tg?`<div class="tx-trk" role="progressbar" aria-valuenow="${Math.min(100,pct)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.min(100,tot/tg*100)}%"></i>${isCur?`<u class="id" style="left:${ideal}%" title="${L('আজ পর্যন্ত আদর্শ','Ideal today')}"></u><u class="pj" style="left:${pj}%" title="${L('সম্ভাব্য মাস শেষে','Projected')}"></u>`:''}</div>
      <div class="tx-lg">${isCur?`<span><u class="id"></u>${L('আজ পর্যন্ত আদর্শ','Ideal by today')}</span><span><u class="pj"></u>${L('মাস শেষে সম্ভাব্য','Projected')}</span>`:''}</div>`:''}
      <div class="tx-st"><div><small>${tg&&gap>0?L('বাকি আছে','Remaining'):L('অতিরিক্ত','Surplus')}</small><b data-no-i18n>${tg?M(Math.abs(gap)):'—'}</b></div>
      <div><small>${L('দৈনিক গড়','Daily avg')}</small><b data-no-i18n>${M(avg)}</b></div>
      <div><small>${isCur?L('মাস শেষে সম্ভাব্য','Projected'):L('মোট বিল','Total bills')}</small><b data-no-i18n>${isCur?M(proj):N(S.cnt)}</b></div>
      <div><small>${isCur?L('প্রতিদিন লাগবে','Needed/day'):L('মাসের মোট','Month total')}</small><b data-no-i18n>${isCur?(tg?M(need):'—'):M(tot)}</b></div></div></div>`;
    box.prepend(h);
  }
  function decorate(box){
    const c=ctx(),goal=c.tg?c.tg/c.dim:0;
    box.querySelectorAll('.st-chart .st-b').forEach((b,i)=>{const v=c.S.days[i+1]||0;b.classList.toggle('hit',!!goal&&v>=goal);b.classList.toggle('miss',!!goal&&v<goal&&!b.classList.contains('fut'));});
    const ch=box.querySelector('.st-chart');
    if(ch&&goal&&!box.querySelector('.tx-cl')){ch.insertAdjacentHTML('afterend',`<div class="tx-cl"><span class="h"></span>${L('দৈনিক লক্ষ্য ছোঁয়া','Met daily goal')} (${M(goal)}) <span class="m"></span>${L('ছোঁয়নি','Below goal')}</div>`);}
    /* ৬ মাসের বার */
    const T=_stLS();
    box.querySelectorAll('table.st-tbl').forEach(tb=>{
      if(tb.closest('#st5')&&tb.closest('.st5'))return;
      const hd=[...tb.querySelectorAll('th')].map(t=>t.textContent.trim());if(hd.length!==4||!tb.querySelector('tbody tr td.st-ok,tbody tr td.st-bad,tbody tr td:last-child'))return;
      if(!/টার্গেট|Target/.test(hd[1])||!/অর্জন|Achiev/.test(hd[3]))return;
      tb.classList.add('tx-hist');
      tb.querySelectorAll('tbody tr').forEach(tr=>{const td=tr.children[3];if(!td||td.querySelector('.tx-b'))return;const m=(td.textContent||'').match(/\d+/);
        const v=td.textContent.replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d)).match(/\d+/);if(!v)return;const p=Math.min(120,+v[0]);td.insertAdjacentHTML('beforeend',`<span class="tx-b"><i style="width:${Math.min(100,p)}%" class="${p>=100?'ok':''}"></i></span>`);});
    });
    /* সাপ্তাহিক */
    const st5=box.querySelector('#st5');
    if(st5)st5.querySelectorAll('table.st-tbl').forEach(tb=>tb.classList.add('tx-wk'));
  }
  function bar(box){
    const pg=$('page-salestarget');if(!pg)return;const tb=pg.querySelector('.toolbar');if(!tb||tb.querySelector('.tx-q'))return;
    tb.insertAdjacentHTML('beforeend',`<span class="tx-q"><button type="button" class="btn btn-ghost btn-sm" onclick="stxMonth(-1)" aria-label="${L('আগের মাস','Previous month')}">‹</button><button type="button" class="btn btn-ghost btn-sm" onclick="stxMonth(1)" aria-label="${L('পরের মাস','Next month')}">›</button></span><span class="tx-chips">${[5000,10000,50000].map(n=>`<button type="button" onclick="stxAdd(${n})" data-no-i18n>+${N(n.toLocaleString('en-US'))}</button>`).join('')}<button type="button" onclick="stxAdd(-5000)" data-no-i18n>−${N('5,000')}</button></span>`);
    const act=box.querySelector('.st5-act');if(act&&!tb.querySelector('.st5-act')){tb.appendChild(act);}
  }
  const o=window.stRender;
  window.stRender=function(){const r=o.apply(this,arguments);try{const box=$('stBody');if(box){const pg=$('page-salestarget');pg.classList.add('tx-pg');
    hero(box);decorate(box);bar(box);}}catch(e){console.error(e);}return r;};
})();
