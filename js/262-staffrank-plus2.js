/* ══ স্টাফ র‍্যাংকিং প্লাস ২ (v238): টিম হিরো + শেয়ার বার, স্টাফ-রঙ ও অ্যাভাটার, নেতার সাথে ব্যবধান, সর্ট ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=v=>en()?String(v):_srBn(v);
  const E=s=>_srE(String(s==null?'':s));
  const M=v=>E(fmt(v).replace(/\.\d+$/,''));
  const COL=['#0a7d43','#6b5bd6','#e08a00','#0b8fb5','#d33a7a','#7a8b00','#c2572b','#4a6fa5'];
  const st={sort:'sum'};
  const ini=n=>{const s=String(n).replace(/[^\p{L}\p{N} ]/gu,'').trim();return s?Array.from(s)[0].toUpperCase():'?';};
  window.sx5Sort=function(k){st.sort=k;srRender();};
  const KEY={sum:r=>-r.sum,bills:r=>-r.bills,avg:r=>-(r.sum/Math.max(1,r.bills)),disc:r=>(r.sum+r.disc)>0?r.disc/(r.sum+r.disc):0};
  function hero(box,rows,tot){
    const old=box.querySelector('.sx5-hero');if(old)old.remove();
    const bills=rows.reduce((a,r)=>a+r.bills,0),items=rows.reduce((a,r)=>a+r.items,0),disc=rows.reduce((a,r)=>a+r.disc,0);
    const lead=rows[0],gap=rows[1]?lead.sum-rows[1].sum:0;
    const seg=rows.map((r,i)=>`<i style="width:${tot?r.sum/tot*100:0}%;background:${COL[i%COL.length]}" title="${E(r.name)} ${Math.round(r.sum/tot*100)}%"></i>`).join('');
    const lg=rows.slice(0,6).map((r,i)=>`<span><u style="background:${COL[i%COL.length]}"></u><span data-no-i18n>${E(r.name)}</span> <b>${N(Math.round(r.sum/tot*100))}%</b></span>`).join('');
    const h=document.createElement('div');h.className='sx5-hero';
    h.innerHTML=`<div class="sx5-l"><small>${L('টিমের মোট বিক্রি','Team sales')}</small><b data-no-i18n>${M(tot)}</b>
      <div class="sx5-seg" role="img" aria-label="${L('স্টাফ অনুযায়ী ভাগ','Share by staff')}">${seg}</div><div class="sx5-lg">${lg}</div></div>
    <div class="sx5-r"><div><small>${L('মোট বিল','Bills')}</small><b>${N(bills)}</b></div><div><small>${L('গড় বিল','Avg bill')}</small><b data-no-i18n>${M(tot/Math.max(1,bills))}</b></div><div><small>${L('মোট পিস','Items')}</small><b>${N(items)}</b></div><div><small>${L('মোট ছাড়','Discount')}</small><b data-no-i18n>${M(disc)}</b></div>
    <div class="lead"><small>👑 ${L('সেরা বিক্রেতা','Top seller')}</small><b data-no-i18n>${E(lead.name)}</b>${rows[1]?`<em>${L('২য়-এর চেয়ে','Ahead by')} <span data-no-i18n>${M(gap)}</span> ${L('বেশি','')}</em>`:''}</div></div>`;
    box.prepend(h);
  }
  function list(box,rows,tot){
    const lst=box.querySelector('.sr-list');if(!lst)return;
    const els=[...lst.querySelectorAll('.sr-row')];
    if(!box.querySelector('.sx5-sort'))lst.insertAdjacentHTML('beforebegin',`<div class="sx5-sort" role="group"><span>${L('সাজান:','Sort:')}</span>${[['sum',L('বিক্রি','Sales')],['bills',L('বিল','Bills')],['avg',L('গড় বিল','Avg bill')],['disc',L('ছাড় কম','Lowest discount')]].map(([k,l])=>`<button type="button" class="${st.sort===k?'on':''}" onclick="sx5Sort('${k}')">${l}</button>`).join('')}</div>`);
    const lead=rows[0];
    els.forEach((el,i)=>{
      const r=rows[i];if(!r)return;el._r=r;el._i=i;const c=COL[i%COL.length];
      el.style.setProperty('--sc',c);el.classList.add('sx5-row');
      const rk=el.querySelector('.sr-rk');
      if(rk&&!el.querySelector('.sx5-av'))rk.insertAdjacentHTML('afterend',`<div class="sx5-av" style="background:${c}" aria-hidden="true" data-no-i18n>${E(ini(r.name))}</div>`);
      const meta=el.querySelector('.sr-meta');
      if(meta&&!meta.querySelector('.sx5-gap')){
        const bar=el.querySelector('.sr-bar i');if(bar)bar.style.background=c;
        const dr=(r.sum+r.disc)>0?Math.round(r.disc/(r.sum+r.disc)*100):0;
        meta.insertAdjacentHTML('beforeend',`<span class="sx5-dr ${dr>=10?'hi':''}" data-no-i18n>${L('ছাড় হার','Disc.')} ${N(dr)}%</span>${i&&lead?`<span class="sx5-gap" data-no-i18n>−${M(lead.sum-r.sum)} ${L('নেতার থেকে','behind leader')}</span>`:`<span class="sx5-gap ld">👑 ${L('এগিয়ে','Leading')}</span>`}`);
      }
    });
    if(st.sort!=='sum'){const f=KEY[st.sort];els.filter(e=>e._r).sort((a,b)=>f(a._r)-f(b._r)).forEach((e,k)=>{lst.appendChild(e);const rk=e.querySelector('.sr-rk');if(rk)rk.textContent=N(k+1);});}
  }
  const o=window.srRender;
  window.srRender=function(){const r=o.apply(this,arguments);try{const box=$('srBody'),pg=$('page-staffrank');if(box&&pg){pg.classList.add('sx5-pg');const {rows,tot}=_srData();if(rows.length&&tot){hero(box,rows,tot);list(box,rows,tot);}}}catch(e){console.error(e);}return r;};
})();
