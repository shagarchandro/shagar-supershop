/* ══ পারচেজ অর্ডার ফর্ম ও মাল-গ্রহণ মডাল পলিশ (v233) ══ */
(function(){
  'use strict';
  if(typeof poNew!=='function'||typeof poRecv!=='function'||typeof _po==='undefined')return;
  const L=(b,e)=>window.LANG==='en'?e:b;
  const bn=n=>window.LANG==='en'?String(n):(typeof _asBn==='function'?_asBn(n):String(n));
  const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  /* ── লাইন তালিকা: স্টেপার, এডিটযোগ্য দাম, লাইন মোট, সারাংশ ── */
  window.poxStep=function(i,d){const l=_po.lines[i];if(!l)return;l.qty=Math.max(1,(+l.qty||1)+d);poLines();};
  window.poxQty=function(i,v){const l=_po.lines[i];if(!l)return;l.qty=Math.max(1,Math.round(+v)||1);poLines();};
  window.poxCost=function(i,v){const l=_po.lines[i];if(!l)return;l.cost=Math.max(0,+v||0);poLines();};
  window.poxDel=function(i){_po.lines.splice(i,1);poLines();};
  window.poxClear=function(){_po.lines.length=0;poLines();};
  window.poLines=function(){
    const b=$('po_lines');if(!b)return;
    if(!_po.lines.length){b.innerHTML=`<div class="pox-empty"><span aria-hidden="true">🛒</span>${L('এখনো কোনো পণ্য যোগ হয়নি','No products added yet')}<small>${L('উপরে পণ্য বাছুন বা রিঅর্ডার পরিকল্পনা থেকে নিন','Pick a product above or use the reorder plan')}</small></div>`;return;}
    const tot=_po.lines.reduce((a,l)=>a+l.qty*l.cost,0),units=_po.lines.reduce((a,l)=>a+l.qty,0);
    b.innerHTML=`<div class="pox-ln">${_po.lines.map((l,i)=>`<div class="pox-l"><div class="pox-n"><b>${E(l.name)}</b><small data-no-i18n>${E(fmt(l.cost))} ${L('প্রতি পিস','each')}</small></div>
      <div class="pox-qs"><button type="button" aria-label="−" onclick="poxStep(${i},-1)">−</button><input type="number" min="1" value="${l.qty}" aria-label="${L('পরিমাণ','Quantity')}" onchange="poxQty(${i},this.value)"><button type="button" aria-label="+" onclick="poxStep(${i},1)">+</button></div>
      <label class="pox-c"><small>${L('দাম','Cost')}</small><input type="number" min="0" step="any" value="${l.cost}" onchange="poxCost(${i},this.value)" aria-label="${L('ইউনিট দাম','Unit cost')}"></label>
      <b class="pox-t" data-no-i18n>${E(fmt(l.qty*l.cost))}</b>
      <button type="button" class="pox-x" aria-label="${L('সরান','Remove')}" onclick="poxDel(${i})">✕</button></div>`).join('')}</div>
      <div class="pox-sum"><span>${bn(_po.lines.length)} ${L('পণ্য','items')} · ${bn(units)} ${L('পিস','pcs')}</span><button type="button" class="pox-cl" onclick="poxClear()">${L('সব মুছুন','Clear all')}</button><b data-no-i18n>${L('মোট আনুমানিক','Est. total')}: ${E(fmt(tot))}</b></div>`;
  };
  /* ── নতুন অর্ডার: সাপ্লায়ার/তারিখ চিপ ── */
  window.poxSup=function(n){const i=$('po_sup');if(i){i.value=n;i.dispatchEvent(new Event('input',{bubbles:true}));}};
  window.poxDay=function(n){const i=$('po_exp');if(!i)return;const d=new Date();d.setDate(d.getDate()+n);i.value=typeof localDate==='function'?localDate(d):d.toISOString().slice(0,10);};
  const pn=window.poNew;
  window.poNew=function(){
    const r=pn.apply(this,arguments);
    try{
      const sup=$('po_sup'),exp=$('po_exp');
      const S=(DB.settings.suppliers||[]).slice(0,6);
      if(sup&&S.length&&!document.getElementById('poxSupQ'))sup.closest('.form-group').insertAdjacentHTML('beforeend',`<div class="pox-chips" id="poxSupQ">${S.map(s=>`<button type="button" onclick="poxSup('${E(s.name).replace(/'/g,'&#39;')}')">${E(s.name)}</button>`).join('')}</div>`);
      if(exp&&!document.getElementById('poxDayQ'))exp.closest('.form-group').insertAdjacentHTML('beforeend',`<div class="pox-chips" id="poxDayQ">${[[1,L('কাল','Tomorrow')],[3,L('৩ দিন','3 days')],[7,L('১ সপ্তাহ','1 week')],[15,L('১৫ দিন','15 days')]].map(([n,t])=>`<button type="button" onclick="poxDay(${n})">${t}</button>`).join('')}</div>`);
      const mb=document.getElementById('modalBox');if(mb)mb.classList.add('pox-modal');
    }catch(e){console.error(e);}
    return r;
  };
  /* ── মাল গ্রহণ ── */
  window.poxAll=function(){document.querySelectorAll('.pox-rv input[id^=pr_]').forEach(i=>{i.value=i.dataset.rem;});poxRv();};
  window.poxNone=function(){document.querySelectorAll('.pox-rv input[id^=pr_]').forEach(i=>{i.value=0;});poxRv();};
  window.poxRv=function(){
    let n=0,val=0;
    document.querySelectorAll('.pox-rv .pox-r').forEach(r=>{
      const i=r.querySelector('input[id^=pr_]'),rem=+i.dataset.rem,v=Math.max(0,+i.value||0),c=+i.dataset.cost||0;
      n+=v;val+=v*c;const f=r.querySelector('.pox-pg i'),pc=rem?Math.min(100,v/rem*100):100;if(f)f.style.width=pc+'%';
      r.classList.toggle('short',v<rem&&v>0);r.classList.toggle('none',v===0);r.classList.toggle('over',v>rem);
      const m=r.querySelector('.pox-st');if(m)m.textContent=v>rem?L('বেশি এসেছে','Extra received'):v===rem?L('✓ পুরো','✓ Full'):v===0?L('আসেনি','Not received'):`${L('ঘাটতি','Short')} ${bn(rem-v)}`;
    });
    const s=document.getElementById('poxRvSum');if(s)s.innerHTML=`${bn(n)} ${L('পিস গ্রহণ','pcs received')} · <b data-no-i18n>${E(fmt(val))}</b>`;
  };
  const pr=window.poRecv;
  window.poRecv=function(id){
    const r=pr.apply(this,arguments);
    try{
      const o=_poGet().find(x=>x.id===id);if(!o)return r;
      const tb=document.querySelector('#modalBox table.po-mini tbody');if(!tb)return r;
      const wrap=tb.closest('table');
      const rows=o.items.map((i,k)=>{const rem=Math.max(0,i.qty-(i.got||0));return `<div class="pox-r"><div class="pox-rn"><b>${E(i.name)}</b><small>${L('অর্ডার','Ordered')} ${bn(i.qty)} · ${L('আগে এসেছে','Got')} ${bn(i.got||0)} · ${L('বাকি','Left')} ${bn(rem)}</small><div class="pox-pg"><i style="width:100%"></i></div></div>
        <div class="pox-ri"><input type="number" min="0" id="pr_${k}" value="${rem}" data-rem="${rem}" data-cost="${+i.cost||0}" oninput="poxRv()" aria-label="${L('এখন এসেছে','Received now')}"><span class="pox-st"></span></div></div>`;}).join('');
      wrap.outerHTML=`<div class="pox-rv"><div class="pox-ra"><button type="button" class="btn btn-ghost btn-sm" onclick="poxAll()">✅ ${L('সব পুরো এসেছে','All received')}</button><button type="button" class="btn btn-ghost btn-sm" onclick="poxNone()">⭕ ${L('কিছুই আসেনি','None')}</button></div>${rows}<div class="pox-rs" id="poxRvSum"></div></div>`;
      poxRv();
    }catch(e){console.error(e);}
    return r;
  };
})();
