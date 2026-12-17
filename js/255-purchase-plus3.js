/* ══ পারচেজ অর্ডার পলিশ (v231): স্ট্যাটাস পাইপলাইন (ক্লিকে ফিল্টার), কার্ডে ধাপ-স্টেপার, প্রাপ্তি %, আসার দিন-কাউন্টডাউন ══ */
(function(){
  'use strict';
  const reg=(typeof _asPages!=='undefined')&&_asPages.find(x=>x.id==='purchase');
  if(!reg||typeof reg.render!=='function')return;
  const L=(b,e)=>window.LANG==='en'?e:b;
  const bn=n=>window.LANG==='en'?String(n):(typeof _asBn==='function'?_asBn(n):String(n));
  const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const st={s:''};
  const STEPS=[['draft',L('খসড়া','Draft'),'📝'],['sent',L('পাঠানো','Sent'),'📤'],['partial',L('আংশিক','Partial'),'📦'],['received',L('সম্পন্ন','Done'),'✅']];
  const idx=s=>s==='cancelled'?-1:STEPS.findIndex(x=>x[0]===s);
  window.poxF=function(k){st.s=st.s===k?'':k;apply(document.getElementById('as-purchase')||document);pipeSel();};
  function pipeSel(){document.querySelectorAll('.pox-pipe button').forEach(b=>{const on=b.dataset.k===st.s;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});}
  function apply(root){
    const all=_poGet();
    root.querySelectorAll('.po-card').forEach(c=>{
      const id=((c.querySelector('.po-h b')||{}).textContent||'').trim(),o=all.find(x=>x.id===id);if(!o)return;
      c.classList.toggle('pox-hid',!!st.s&&o.status!==st.s);
    });
  }
  function decorate(box){
    if(!box)return;
    const all=_poGet();if(!all.length)return;
    box.querySelector('.pox-pipe')?.remove();
    const tot=o=>o.items.reduce((a,i)=>a+i.qty*i.cost,0);
    const pipe=document.createElement('div');pipe.className='pox-pipe';pipe.setAttribute('role','group');pipe.setAttribute('aria-label',L('স্ট্যাটাস ফিল্টার','Status filter'));
    pipe.innerHTML=STEPS.map(([k,t,ic])=>{const a=all.filter(o=>o.status===k);return `<button type="button" data-k="${k}" class="s-${k}" aria-pressed="${st.s===k}" onclick="poxF('${k}')"><span class="ic" aria-hidden="true">${ic}</span><span class="tx"><small>${t}</small><b>${bn(a.length)}</b></span><em data-no-i18n>${E(fmt(a.reduce((s,o)=>s+tot(o),0)))}</em></button>`;}).join('<i class="ar" aria-hidden="true">›</i>');
    const cards=box.querySelector('.sa-cards,.as-cards');
    const anchor=box.querySelector('#po5')||cards;
    if(anchor)anchor.insertAdjacentElement('beforebegin',pipe);else box.insertBefore(pipe,box.firstChild);
    box.querySelectorAll('.po-card').forEach(c=>{
      if(c.dataset.pox)return;c.dataset.pox='1';
      const id=((c.querySelector('.po-h b')||{}).textContent||'').trim(),o=all.find(x=>x.id===id);if(!o)return;
      c.classList.add('pox-c','pox-'+o.status);
      const live=['draft','sent','partial'].includes(o.status),late=live&&o.expected&&o.expected<today();
      if(late)c.classList.add('pox-late');
      const got=o.items.reduce((a,i)=>a+(i.got||0),0),qty=o.items.reduce((a,i)=>a+i.qty,0),pc=qty?Math.round(got/qty*100):0,cur=idx(o.status);
      const sp=document.createElement('div');sp.className='pox-st';
      sp.innerHTML=o.status==='cancelled'?`<span class="pox-x">❌ ${L('বাতিল করা হয়েছে','Cancelled')}</span>`:STEPS.map(([k,t],i)=>`<span class="${i<cur?'done':i===cur?'cur':''}"><i></i>${t}</span>`).join('');
      const bar=c.querySelector('.sr-bar');
      (bar||c.querySelector('.po-it')||c.firstChild).insertAdjacentElement(bar?'beforebegin':'afterend',sp);
      let cd='';
      if(live&&o.expected){const d=Math.round((new Date(o.expected+'T00:00:00')-new Date(today()+'T00:00:00'))/864e5);
        cd=d<0?`<span class="pox-cd bad">⏰ ${bn(-d)}${L(' দিন দেরি',' d late')}</span>`:d===0?`<span class="pox-cd warn">📅 ${L('আজ আসার কথা','Due today')}</span>`:`<span class="pox-cd">📅 ${bn(d)}${L(' দিন বাকি',' d left')}</span>`;}
      const f=c.querySelector('.po-f');
      if(f)f.insertAdjacentHTML('afterbegin',`<div class="pox-m"><b>${f.querySelector('b')?f.querySelector('b').outerHTML:''}</b><small>${bn(got)}/${bn(qty)} ${L('এসেছে','received')} · ${bn(pc)}%</small>${cd}</div>`);
      const old=f&&f.querySelector(':scope>b');if(old)old.remove();
    });
    apply(box);pipeSel();
  }
  const o=reg.render;
  reg.render=function(box){const r=o.apply(this,arguments);try{decorate(box);}catch(e){console.error(e);}return r;};
})();
