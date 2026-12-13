// ══════════════════════════════════════
//  🔎 অর্ডার ট্র্যাক পেজ v178: ফল দেখালে ফর্ম গুটিয়ে যায়, ধাপ চিপ, অর্ডার নম্বর কপি,
//     সাম্প্রতিক অর্ডার কার্ড (তারিখ/টাকা/অবস্থা), মোট লাইন, অর্ডার নম্বর অটো-ফরম্যাট, সহায়ক ভুল বার্তা
// ══════════════════════════════════════
(function(){
  const L=(b,e)=>window.LANG==='en'?e:b;
  const E=s=>_esc(String(s==null?'':s));
  const bn=n=>window.LANG==='en'?String(n):String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
  const N=v=>String(v||'').replace(/\D/g,'').slice(-10);
  const find=id=>(DB.orders||[]).find(x=>x.id===id);
  const stageOf=o=>o.status==='Delivered'?'Delivered':(o.courierStatus||'Pending');
  function statusOf(o){
    if(o.status==='Cancelled') return {c:'bad',t:L('বাতিল','Cancelled')};
    const s=stageOf(o);
    try{return {c:s==='Delivered'?'ok':(s==='Pending'?'warn':'info'),t:(COURIER_LABELS[s]||s)};}catch(e){return {c:'info',t:s};}
  }
  function dShort(t){try{return new Date(t).toLocaleDateString(window.LANG==='en'?'en-GB':'bn-BD',{day:'numeric',month:'short'});}catch(e){return '';}}

  function fixRecent(){
    document.querySelectorAll('#modalBody .trk-recent button[data-id]').forEach(b=>{
      if(b.dataset.t2) return;const o=find(b.dataset.id);b.dataset.t2='1';if(!o) return;
      const s=statusOf(o);
      b.className='trk2-rc';
      b.innerHTML=`<i class="trk2-dot ${s.c}" aria-hidden="true"></i><span data-no-i18n><b>#${E(String(o.id).replace(/^ORD-?/i,'').slice(-6))}</b><small>${E(dShort(o.time))} · ${fmt(o.total)}</small></span><em>${E(s.t)}</em>`;
      b.setAttribute('aria-label',o.id);
    });
  }
  const oOpen=window.openTrackOrder;
  window.openTrackOrder=function(){const r=oOpen.apply(this,arguments);try{fixRecent();hint();}catch(e){console.error(e);}return r;};

  function hint(){
    const i=document.getElementById('trk_id'),p=document.getElementById('trk_phone');
    if(i&&!i.dataset.t2){i.dataset.t2='1';
      i.addEventListener('blur',()=>{const v=i.value.trim();if(/^\d{4,}$/.test(v)) i.value='ORD-'+v;else if(/^ord\d/i.test(v)) i.value=v.replace(/^ord-?/i,'ORD-');});
      i.setAttribute('inputmode','text');i.setAttribute('autocapitalize','characters');}
    if(p&&!p.dataset.t2){p.dataset.t2='1';p.setAttribute('inputmode','tel');}
  }

  function setCollapsed(on){
    const mb=document.getElementById('modalBody');if(!mb) return;
    ['trk_id','trk_phone'].forEach(id=>{const g=document.getElementById(id);const fg=g&&g.closest('.form-group');if(fg)fg.classList.toggle('trk2-h',on);});
    const rc=mb.querySelector('.trk-recent');if(rc)rc.classList.toggle('trk2-h',on);
    const bar=document.getElementById('trk2_bar');if(bar)bar.classList.toggle('trk2-h',!on);
  }
  window.trk2Edit=function(){setCollapsed(false);const i=document.getElementById('trk_id');if(i)i.focus();};
  window.trk2Copy=function(id){
    const done=()=>toast(L('অর্ডার নম্বর কপি হয়েছে ✅','Order number copied ✅'));
    const fb=()=>{const t=document.createElement('textarea');t.value=id;t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();let ok=false;try{ok=document.execCommand('copy');}catch(_){}t.remove();if(ok)done();else toast(id);};
    try{navigator.clipboard.writeText(id).then(done,fb);}catch(e){fb();}
  };

  const oRun=window.runTrackOrder;
  window.runTrackOrder=function(){
    const r=oRun.apply(this,arguments);
    try{
      const out=document.getElementById('trk_out');if(!out) return r;
      const card=out.querySelector('.trk-card');
      if(!card){
        const bad=out.querySelector('.trk-cancel');
        if(bad&&!out.querySelector('.trk2-help')&&/পাওয়া যায়নি|not found/i.test(bad.textContent)) bad.insertAdjacentHTML('afterend',`<ul class="trk2-help"><li>${L('অর্ডার নম্বর ঠিক আছে কিনা দেখুন (যেমন ORD-1024)','Check the order number (e.g. ORD-1024)')}</li><li>${L('অর্ডার করার সময় যে মোবাইল নম্বর দিয়েছিলেন সেটিই দিন','Use the same mobile number you ordered with')}</li><li>${L('অর্ডার অন্য ফোন/ব্রাউজার থেকে দিলে এখানে পাওয়া যাবে না','Orders made on another device/browser may not appear here')}</li></ul>`);
        return r;
      }
      const o=find(typeof _ot!=='undefined'&&_ot.id)||find((card.querySelector('.trk-head b')||{}).textContent);
      if(!o) return r;
      // ধাপ চিপ + কপি
      const head=card.querySelector('.trk-head');
      if(head&&!head.querySelector('.trk2-cp')){
        head.querySelector('b').insertAdjacentHTML('afterend',`<button type="button" class="trk2-cp" onclick="trk2Copy('${E(o.id)}')" aria-label="${L('অর্ডার নম্বর কপি','Copy order number')}" title="${L('কপি','Copy')}">⧉</button>`);
        try{
          if(o.status!=='Cancelled'){const n=COURIER_STAGES.length,i=Math.max(0,COURIER_STAGES.indexOf(stageOf(o)))+1;
            head.insertAdjacentHTML('afterend',`<div class="trk2-meta"><span class="trk2-pill ${statusOf(o).c}">${E(statusOf(o).t)}</span><span class="trk2-step" data-no-i18n>${L('ধাপ','Step')} ${bn(i)}/${bn(n)}</span><span class="trk2-when" data-no-i18n>${L('অর্ডার: ','Ordered: ')}${E(dShort(o.time))}</span></div>`);}
        }catch(e){}
      }
      // মোট লাইন
      const info=card.querySelector('.trk-info');
      if(info&&!info.querySelector('.trk2-tot')) info.insertAdjacentHTML('beforeend',`<div class="trk2-tot"><dt>${L('সর্বমোট','Total')}</dt><dd>${fmt(o.total)}</dd></div>`);
      // ফর্ম গুটানো + সারাংশ বার
      let bar=document.getElementById('trk2_bar');
      if(!bar){out.insertAdjacentHTML('beforebegin',`<div id="trk2_bar" class="trk2-bar trk2-h"><span data-no-i18n>🔎 <b>${E(o.id)}</b> · ${E(String(o.custPhone||'').replace(/(\d{3})\d{4}(\d{4})/,'$1••••$2'))}</span><button type="button" onclick="trk2Edit()">${L('অন্য অর্ডার','Another order')}</button></div>`);}
      setCollapsed(true);
    }catch(e){console.error(e);}
    return r;
  };
})();
