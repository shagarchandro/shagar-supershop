/* ══ ডেলিভারি সময়সূচি পলিশ (v226): হিরো কার্ড, দ্রুত সুইচ, দিনের পিল, প্রিসেট, স্টেপার, ক্রেতার প্রিভিউ, ছুটি-সচেতন তালিকা ══ */
(function(){
  'use strict';
  const p=(typeof _asPages!=='undefined')&&_asPages.find(x=>x.id==='delsched');
  if(!p||typeof p.render!=='function')return;
  const L=(b,e)=>window.LANG==='en'?e:b;
  const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const bn=n=>(typeof _asBn==='function'?_asBn(n):String(n));
  const DAYS_EN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const offs=()=>(_asLS('ss_dls_off',[])||[]);
  const lab=k=>{const d=new Date(k+'T00:00:00');return isNaN(d)?k:d.toLocaleDateString(window.LANG==='en'?'en-GB':'bn-BD',{weekday:'short',day:'numeric',month:'short'});};

  window.dlx2Quick=function(on){
    try{const c=_dlsCfg();c.on=!!on;_spSv('ss_delsched',c);toast(on?L('সময়সূচি চালু ✅','Schedule on ✅'):L('সময়সূচি বন্ধ','Schedule off'),on?'success':'info');asRender('delsched');}catch(e){console.error(e);}
  };
  window.dlx2Preset=function(k){
    const bx=[...document.querySelectorAll('#as-delsched .dls-d')];if(bx.length!==7)return;
    const m={all:[1,1,1,1,1,1,1],nofri:[1,1,1,1,1,0,1],wk:[0,1,1,1,1,1,0],sat:[1,1,1,1,1,0,0]}[k];
    bx.forEach((b,i)=>{b.checked=!!m[i];});dlx2Dirty();
  };
  window.dlx2Step=function(id,d){
    const i=$(id);if(!i)return;const mn=+i.min||0,mx=i.max!==''?+i.max:Infinity;
    i.value=Math.min(mx,Math.max(mn,(+i.value||0)+d));dlx2Dirty();
  };
  window.dlx2Dirty=function(){const b=document.querySelector('#as-delsched .dlx-save');if(b)b.classList.add('dirty');const n=document.querySelector('#as-delsched .dlx-dirty');if(n)n.hidden=false;};

  function decorate(box){
    if(!box||box.querySelector('.dlx-hero'))return;
    const form=box.querySelector('.dls-form'),warn=box.querySelector('.pf-warn');if(!form)return;
    const c=_dlsCfg(),off=offs(),td=localDate(new Date());
    /* ক্রেতা যা দেখবে */
    let prev=[];try{prev=dlsDates(c.horizon)||[];}catch(e){}
    const hero=document.createElement('div');hero.className='dlx-hero'+(c.on?' on':'');
    hero.innerHTML=`<div class="dlx-h1"><span class="dlx-ic" aria-hidden="true">🚚</span><div><b>${c.on?L('সময়সূচি চালু আছে','Schedule is on'):L('সময়সূচি বন্ধ','Schedule is off')}</b><small>${c.on?L('চেকআউটে ক্রেতা ডেলিভারির দিন বাছছে','Customers pick a delivery day at checkout'):L('চালু করলে ক্রেতা চেকআউটে দিন বাছতে পারবে','Turn on to let customers pick a day at checkout')}</small></div>
      <button type="button" class="dlx-sw" role="switch" aria-checked="${!!c.on}" aria-label="${L('সময়সূচি চালু/বন্ধ','Schedule on/off')}" onclick="dlx2Quick(${!c.on})"><i></i></button></div>
      <div class="dlx-pv"><small>${L('ক্রেতা এখন যে দিনগুলো দেখবে','Days customers see now')}</small><div>${prev.length?prev.map(x=>`<span class="dlx-chip" data-no-i18n>${E(x.label||lab(x.k))}${x.left!=null?` <em>${bn(x.left)}</em>`:''}</span>`).join(''):`<span class="dlx-none">${L('কোনো দিন খোলা নেই','No open days')}</span>`}</div></div>
      <div class="dlx-meta"><span>⏰ ${c.cutoff?L('কাটঅফ ','Cutoff ')+E(c.cutoff):L('কাটঅফ নেই','No cutoff')}</span><span>📅 ${L('কমপক্ষে ','Min ')}${bn(c.lead||0)}${L(' দিন পরে',' d ahead')}</span><span>📦 ${c.max>0?L('দিনে সর্বোচ্চ ','Max/day ')+bn(c.max):L('সীমা নেই','No limit')}</span><span>🔒 ${bn(off.filter(k=>k>=td).length)}${L('টি ছুটি',' closed')}</span></div>`;
    if(warn)warn.replaceWith(hero);else box.insertBefore(hero,box.firstChild);
    /* সেটিং কার্ড */
    form.classList.add('dlx-form');
    const head=document.createElement('h4');head.className='st-h';head.textContent='⚙️ '+L('সেটিং','Settings');form.parentNode.insertBefore(head,form);
    const days=form.querySelector('.dls-days');
    if(days){
      days.classList.add('dlx-days');
      days.querySelectorAll('label').forEach((l,i)=>{l.classList.add('dlx-day');if(window.LANG==='en'){const t=[...l.childNodes].find(n=>n.nodeType===3);if(t)t.nodeValue=' '+DAYS_EN[i];}l.addEventListener('change',dlx2Dirty);});
      days.insertAdjacentHTML('afterend',`<div class="dlx-presets"><span>${L('দ্রুত বাছাই','Presets')}:</span>
        <button type="button" class="btn btn-ghost btn-sm" onclick="dlx2Preset('all')">${L('প্রতিদিন','Every day')}</button>
        <button type="button" class="btn btn-ghost btn-sm" onclick="dlx2Preset('nofri')">${L('শুক্র বন্ধ','No Friday')}</button>
        <button type="button" class="btn btn-ghost btn-sm" onclick="dlx2Preset('wk')">${L('সপ্তাহান্ত বন্ধ','No weekend')}</button></div>`);
    }
    ['dlsLead','dlsMax','dlsHor'].forEach(id=>{const i=$(id);if(!i||i.closest('.dlx-step'))return;
      const w=document.createElement('span');w.className='dlx-step';i.style.width='';i.parentNode.insertBefore(w,i);
      w.innerHTML=`<button type="button" aria-label="−" onclick="dlx2Step('${id}',-1)">−</button>`;w.appendChild(i);w.insertAdjacentHTML('beforeend',`<button type="button" aria-label="+" onclick="dlx2Step('${id}',1)">+</button>`);});
    ['dlsCut','dlsLead','dlsMax','dlsHor','dlsOn'].forEach(id=>{const i=$(id);if(i)i.addEventListener('input',dlx2Dirty);if(i&&id==='dlsOn')i.addEventListener('change',dlx2Dirty);});
    const sb=form.querySelector('button.btn-primary');
    if(sb){sb.classList.add('dlx-save');sb.insertAdjacentHTML('afterend',`<span class="dlx-dirty" hidden>${L('● অসংরক্ষিত পরিবর্তন আছে','● Unsaved changes')}</span>`);}
    /* ১০ দিনের তালিকা: ছুটি-সচেতন + ক্যাপাসিটি বার */
    const tb=box.querySelector('.dls-form ~ .table-wrap tbody');
    if(tb){
      const used=_dlsUsed(),t0=new Date();t0.setHours(0,0,0,0);let h='';
      for(let i=0;i<10;i++){const d=new Date(t0);d.setDate(t0.getDate()+i);const k=localDate(d),n=used[k]||0,cl=off.includes(k),wk=!!c.days[d.getDay()],full=c.max>0&&n>=c.max;
        const st=cl?['bad',L('ছুটি','Holiday')]:!wk?['na',L('বন্ধ','Closed')]:full?['bad',L('ভরে গেছে','Full')]:['ok',L('খোলা','Open')];
        const pc=c.max>0?Math.min(100,Math.round(n/c.max*100)):Math.min(100,n*20);
        h+=`<tr class="${i===0?'dlx-today':''}"><td data-l="${L('দিন','Day')}"><b>${E(lab(k))}</b>${i===0?` <small class="dlx-todaytag">${L('আজ','Today')}</small>`:''}</td><td data-l="${L('অর্ডার','Orders')}"><div class="dlx-cap"><i class="${full?'full':pc>=70?'hi':''}" style="width:${pc}%"></i></div><small>${bn(n)}${c.max>0?' / '+bn(c.max):''}</small></td><td data-l="${L('অবস্থা','Status')}"><span class="ro-b ${st[0]}">${st[1]}</span></td></tr>`;}
      tb.innerHTML=h;
    }
  }
  const o=p.render;
  p.render=function(box){const r=o.apply(this,arguments);try{decorate(box);}catch(e){console.error(e);}return r;};
})();
