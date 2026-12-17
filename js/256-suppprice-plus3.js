/* ══ সাপ্লায়ার দাম তুলনা পলিশ (v232): এক হিরো, দামের সিঁড়ি (বার + ফারাক %), স্কোরকার্ডে মেডেল ══ */
(function(){
  'use strict';
  const reg=(typeof _asPages!=='undefined')&&_asPages.find(x=>x.id==='suppprice');
  if(!reg||typeof reg.render!=='function'||typeof _sppData!=='function')return;
  const L=(b,e)=>window.LANG==='en'?e:b;
  const bn=n=>window.LANG==='en'?String(n):(typeof _asBn==='function'?_asBn(n):String(n));
  const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  function decorate(box){
    if(!box)return;
    const D=_sppData();if(!D.length)return;
    box.querySelector('.spx-hero')?.remove();
    const multi=D.filter(P=>P.L.length>1);
    /* সম্ভাব্য সাশ্রয় (171 এর হিসাবের মতোই): সব কেনা পরিমাণ সবচেয়ে সস্তা দামে */
    let sv=0;multi.forEach(P=>{const b=P.best.last;P.L.forEach(S=>{sv+=Math.max(0,(S.qty?S.tot/S.qty:S.last)-b)*S.qty;});});
    const sups=new Set((DB.settings.grns||[]).map(g=>g.supplier)).size;
    const maxGap=multi.slice().sort((a,b)=>b.save-a.save)[0];
    const h=document.createElement('div');h.className='spx-hero';
    h.innerHTML=`<div class="spx-big"><span class="spx-ic" aria-hidden="true">⚖️</span><div><small>${L('সবচেয়ে সস্তা সাপ্লায়ার থেকে কিনলে বাঁচত','Could have saved at the cheapest supplier')}</small><b data-no-i18n>${E(fmt(sv))}</b></div></div>
      <div class="spx-kp"><span><b>${bn(D.length)}</b>${L('পণ্য তুলনায়','compared')}</span><span><b>${bn(multi.length)}</b>${L('একাধিক সাপ্লায়ার','multi-supplier')}</span><span><b>${bn(sups)}</b>${L('সাপ্লায়ার','suppliers')}</span>${maxGap?`<span class="wide"><b data-no-i18n>${E(fmt(maxGap.save))}</b>${L('সবচেয়ে বড় ফারাক','biggest gap')}: ${E(maxGap.name)}</span>`:''}</div>`;
    const first=box.querySelector('.toolbar');
    (first||box.firstChild).insertAdjacentElement(first?'afterend':'beforebegin',h);
    /* দামের সিঁড়ি */
    const mp={};D.forEach(P=>{(mp[P.name]=mp[P.name]||[]).push(P);});
    box.querySelectorAll('.po-card').forEach(c=>{
      if(c.dataset.spx)return;
      const n=((c.querySelector('.po-h b')||{}).textContent||'').trim(),P=(mp[n]||[]).shift();if(!P)return;c.dataset.spx='1';
      const hd=[...c.querySelectorAll('thead th')].map(t=>t.textContent.trim());
      c.querySelectorAll('tbody tr').forEach(tr=>[...tr.children].forEach((td,i)=>{if(!td.dataset.l&&hd[i])td.dataset.l=hd[i];}));
      const rows=[...c.querySelectorAll('tbody tr')];if(rows.length<2)return;
      const mx=P.L[P.L.length-1].last,mn=P.best.last;
      rows.forEach((tr,i)=>{
        const S=P.L[i];if(!S||!tr.children[1])return;
        const w=Math.max(18,Math.round(S.last/mx*100)),gap=S.last-mn,pc=mn>0?gap/mn*100:0;
        const t=P.L.length>1?(S.last-mn)/(mx-mn||1):0,hue=Math.round(142-142*t);
        tr.children[1].innerHTML=`<div class="spx-p"><b data-no-i18n>${E(fmt(S.last))}</b>${i===0?'':`<em class="spx-d" data-no-i18n>+${E(fmt(gap))} · +${bn(pc.toFixed(0))}%</em>`}</div><span class="spx-bar"><i style="width:${w}%;background:hsl(${hue} 70% 45%)"></i></span>`;
        if(i===0)tr.classList.add('spx-best');
      });
    });
    /* স্কোরকার্ড মেডেল */
    const sc=box.querySelectorAll('#sp5 .sp5-c table tbody tr,#sp5 .sp5-c .as-tbl tbody tr');
    ['🥇','🥈','🥉'].forEach((m,i)=>{const td=sc[i]&&sc[i].children[0];if(td&&!td.dataset.m){td.dataset.m='1';td.insertAdjacentHTML('afterbegin',`<span class="spx-md" aria-hidden="true">${m}</span> `);}});
  }
  const o=reg.render;
  reg.render=function(box){const r=o.apply(this,arguments);try{decorate(box);}catch(e){console.error(e);}return r;};
})();
