/* ══ সাপ্লায়ার দাম তুলনা পলিশ ২ (v234): "কোথা থেকে কী কিনবেন" স্মার্ট তালিকা + এক ক্লিকে অর্ডার, সাপ্লায়ার ফিল্টার চিপ ══ */
(function(){
  'use strict';
  const reg=(typeof _asPages!=='undefined')&&_asPages.find(x=>x.id==='suppprice');
  if(!reg||typeof reg.render!=='function'||typeof _sppData!=='function'||typeof poNew!=='function')return;
  const L=(b,e)=>window.LANG==='en'?e:b;
  const bn=n=>window.LANG==='en'?String(n):(typeof _asBn==='function'?_asBn(n):String(n));
  const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const A=s=>E(s).replace(/'/g,'&#39;');
  const st={sup:''};
  const qtyOf=P=>Math.max(1,Math.round(P.best.qty/Math.max(1,P.best.n))||1);
  function plan(){
    const g={};
    _sppData().filter(P=>P.L.length>1).forEach(P=>{
      const s=P.best.sup,sv=(P.worst.last-P.best.last)*qtyOf(P);
      (g[s]=g[s]||{sup:s,items:[],tot:0,save:0});g[s].items.push({P,q:qtyOf(P)});g[s].tot+=P.best.last*qtyOf(P);g[s].save+=sv;
    });
    return Object.values(g).sort((a,b)=>b.save-a.save);
  }
  window.spyOrder=function(sup){
    const G=plan().find(x=>x.sup===sup);if(!G)return;
    poNew(G.items.map(i=>({pid:i.P.pid,name:i.P.name,qty:i.q,cost:i.P.best.last,got:0})));
    const s=$('po_sup');if(s)s.value=sup;
  };
  window.spyF=function(s){st.sup=st.sup===s?'':s;applyF(document.getElementById('as-suppprice'));};
  function applyF(box){
    if(!box)return;
    box.querySelectorAll('.po-card').forEach(c=>{
      const names=[...c.querySelectorAll('tbody tr td:first-child b')].map(x=>x.textContent.trim());
      c.classList.toggle('spy-hid',!!st.sup&&!names.includes(st.sup));
    });
    box.querySelectorAll('.spy-chips button').forEach(b=>{const on=b.dataset.s===st.sup;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});
  }
  function decorate(box){
    if(!box)return;
    box.querySelector('.spy-buy')?.remove();box.querySelector('.spy-chips')?.remove();
    const D=_sppData();if(!D.length)return;
    const G=plan(),all=[...new Set(D.flatMap(P=>P.L.map(x=>x.sup)))].slice(0,10);
    const w=document.createElement('div');w.className='spy-buy';
    w.innerHTML=G.length?`<h4>🛒 ${L('কোথা থেকে কী কিনবেন','What to buy from whom')} <small>${L('(প্রতিটি পণ্য সবচেয়ে সস্তা সাপ্লায়ারের কাছ থেকে)','(each product from its cheapest supplier)')}</small></h4>
      <div class="spy-g">${G.map(g=>`<div class="spy-c"><div class="spy-h"><b>${E(g.sup)}</b>${g.save>0?`<span class="spy-sv" data-no-i18n>💰 ${E(fmt(g.save))}</span>`:''}</div>
        <ul>${g.items.slice(0,4).map(i=>`<li><span>${E(i.P.name)}</span><em data-no-i18n>${bn(i.q)} × ${E(fmt(i.P.best.last))}</em></li>`).join('')}${g.items.length>4?`<li class="more">+${bn(g.items.length-4)} ${L('আরও','more')}</li>`:''}</ul>
        <div class="spy-f"><b data-no-i18n>${E(fmt(g.tot))}</b><button type="button" class="btn btn-primary btn-sm" onclick="spyOrder('${A(g.sup)}')">📝 ${L('অর্ডার তৈরি','Create order')}</button></div></div>`).join('')}</div>`:'';
    const hero=box.querySelector('.spx-hero')||box.querySelector('.toolbar');
    if(G.length&&hero)hero.insertAdjacentElement('afterend',w);
    const ch=document.createElement('div');ch.className='spy-chips';ch.setAttribute('role','group');ch.setAttribute('aria-label',L('সাপ্লায়ার ফিল্টার','Supplier filter'));
    ch.innerHTML=`<span>${L('সাপ্লায়ার','Supplier')}:</span>`+all.map(s=>`<button type="button" data-s="${A(s)}" aria-pressed="false" onclick="spyF('${A(s)}')">${E(s)}</button>`).join('');
    const bar=box.querySelector('.sp5-bar');
    if(bar)bar.insertAdjacentElement('beforebegin',ch);
    applyF(box);
  }
  const o=reg.render;
  reg.render=function(box){const r=o.apply(this,arguments);try{decorate(box);}catch(e){console.error(e);}return r;};
})();
