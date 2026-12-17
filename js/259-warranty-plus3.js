/* ══ ওয়ারেন্টি প্লাস ৩ (v235): হিরো ড্যাশবোর্ড, মেয়াদ-বার, সর্ট, সেট ট্যাবে স্টেপার/চিপ/ফিল্টার ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=v=>en()?String(v):_asBn(v);
  const E=s=>_asE(String(s==null?'':s));
  const st={sort:'new',sf:'all'};
  const D=d=>{const x=new Date(d);return isNaN(x)?'—':x.toLocaleDateString(en()?'en-GB':'bn-BD',{day:'numeric',month:'short',year:'numeric'});};
  const rows=()=>{const q=(_wr.q||'').trim().toLowerCase(),a=_wrSold();return (q?a.filter(r=>(r.sid+r.cust+r.phone+r.name).toLowerCase().includes(q)):a).slice(0,100);};
  const cls=r=>r.left<=0?'end':r.left<=30?'soon':'on';
  window.wx3Sort=function(k){st.sort=k;asRender('warranty');};
  window.wx3Step=function(pid,d){const m=+(_wrMap()[pid]||0);wrSet(pid,Math.max(0,Math.min(120,m+d)));};
  window.wx3SF=function(k){st.sf=k;asRender('warranty');};
  function hero(box){
    const old=box.querySelector('.wx-hero');if(old)old.remove();
    const all=_wrSold(),on=all.filter(r=>r.left>0).length,soon=all.filter(r=>r.left>0&&r.left<=30).length,end=all.length-on;
    const cl=_asLS('ss_wr_claims',[]).filter(c=>c.status==='open'||c.status==='prog').length;
    const pct=all.length?Math.round(on/all.length*100):0;
    const nx=all.filter(r=>r.left>0).sort((a,b)=>a.left-b.left)[0];
    const h=document.createElement('div');h.className='wx-hero';
    h.innerHTML=`<div class="wx-ring" style="--p:${pct}"><b>${N(pct)}%</b><small>${L('চালু','active')}</small></div>
    <div class="wx-mid"><h3>${L('ওয়ারেন্টি এক নজরে','Warranty at a glance')}</h3>
    <div class="wx-chips"><span class="wx-c on"><b>${N(on)}</b>${L('চালু','Active')}</span><span class="wx-c soon"><b>${N(soon)}</b>${L('৩০ দিনে শেষ','Ending ≤30d')}</span><span class="wx-c end"><b>${N(end)}</b>${L('শেষ','Expired')}</span><span class="wx-c cl"><b>${N(cl)}</b>${L('খোলা ক্লেইম','Open claims')}</span></div>
    ${nx?`<p class="wx-nx">⏳ ${L('সবচেয়ে কাছের মেয়াদ শেষ','Next to expire')}: <b data-no-i18n>${E(nx.name)}</b> · <span data-no-i18n>${E(nx.cust||'—')}</span> · ${N(nx.left)} ${L('দিন বাকি','days left')} (${D(nx.exp)})</p>`:`<p class="wx-nx">${L('চালু ওয়ারেন্টি নেই','No active warranties')}</p>`}</div>`;
    const tb=box.querySelector('.toolbar');tb?tb.insertAdjacentElement('afterend',h):box.prepend(h);
  }
  function look(box){
    box.classList.add('wx-look');hero(box);
    const R=rows(),trs=[...box.querySelectorAll('.table-wrap tbody tr')];
    trs.forEach((tr,i)=>{
      const r=R[i];if(!r)return;tr.classList.add('wx-r','wx-'+cls(r));tr._r=r;
      const tot=Math.max(1,r.m*30.4),pc=Math.max(0,Math.min(100,Math.round(r.left/tot*100)));
      const td=tr.children[3];if(td&&!td.querySelector('.wx-bar'))td.insertAdjacentHTML('beforeend',`<div class="wx-bar" title="${pc}%"><i style="width:${pc}%"></i></div>`);
    });
    /* সর্ট */
    const fl=box.querySelector('.wr5-fl');
    if(fl&&!box.querySelector('.wx-sort')){fl.insertAdjacentHTML('afterend',`<div class="wx-sort" role="group"><span>${L('সাজান:','Sort:')}</span><button type="button" class="${st.sort==='new'?'on':''}" onclick="wx3Sort('new')">${L('নতুন কেনা আগে','Newest first')}</button><button type="button" class="${st.sort==='soon'?'on':''}" onclick="wx3Sort('soon')">${L('মেয়াদ শেষ হওয়ার ক্রমে','Soonest expiry')}</button></div>`);}
    if(st.sort==='soon'){const tb=trs[0]&&trs[0].parentNode;if(tb)trs.filter(t=>t._r).sort((a,b)=>{const x=a._r,y=b._r;const kx=x.left>0?x.left:1e6-x.left,ky=y.left>0?y.left:1e6-y.left;return kx-ky;}).forEach(t=>tb.appendChild(t));}
    const w=box.querySelector('.table-wrap');if(w&&!w.previousElementSibling.classList.contains('wx-note')&&!trs.length){}
  }
  function pidOf(tr){const i=tr.querySelector('input[type=number]');const m=i&&(i.getAttribute('onchange')||'').match(/wrSet\('([^']*)'/);return m?m[1]:null;}
  function setTab(box){
    box.classList.add('wx-setp');
    const M=_wrMap();
    const fl=document.createElement('div');fl.className='wx-sort wx-sf';
    fl.innerHTML=[['all',L('সব','All')],['has',L('ওয়ারেন্টি আছে','With warranty')],['no',L('নেই','Without')]].map(([k,l])=>`<button type="button" class="${st.sf===k?'on':''}" onclick="wx3SF('${k}')">${l}</button>`).join('');
    const tb=box.querySelector('.toolbar:last-of-type');const wrap=box.querySelector('.table-wrap');if(wrap&&!box.querySelector('.wx-sf'))wrap.insertAdjacentElement('beforebegin',fl);
    box.querySelectorAll('.table-wrap tbody tr').forEach(tr=>{
      const pid=pidOf(tr);if(!pid)return;const m=+M[pid]||0;
      tr.classList.toggle('wx-has',!!m);
      if(st.sf==='has'&&!m||st.sf==='no'&&m){tr.style.display='none';return;}
      const td=tr.children[1];if(!td||td.querySelector('.wx-st'))return;
      const inp=td.querySelector('input');
      td.insertAdjacentHTML('afterbegin',`<div class="wx-st"><button type="button" aria-label="−" onclick="wx3Step('${E(pid)}',-1)">−</button><span class="wx-in"></span><button type="button" aria-label="+" onclick="wx3Step('${E(pid)}',1)">+</button><span class="wx-q">${[6,12,24,36].map(v=>`<button type="button" class="${m===v?'on':''}" onclick="wrSet('${E(pid)}',${v})" data-no-i18n>${N(v)}${L('মা','m')}</button>`).join('')}</span></div>`);
      td.querySelector('.wx-in').appendChild(inp);
      td.insertAdjacentHTML('beforeend',m?`<small class="wx-y" data-no-i18n>${m>=12?N(Math.floor(m/12))+L(' বছর','y')+(m%12?' '+N(m%12)+L(' মাস','m'):''):N(m)+L(' মাস','m')}</small>`:'');
    });
  }
  function claims(box){box.classList.add('wx-clp');}
  const p=_asPages.find(x=>x.id==='warranty');
  if(p){const o=p.render;p.render=function(box){box.classList.remove('wx-look','wx-setp','wx-clp');const r=o.apply(this,arguments);try{if(_wr.tab==='set')setTab(box);else if(_wr.tab==='claims')claims(box);else look(box);}catch(e){console.error(e);}return r;};}
})();
