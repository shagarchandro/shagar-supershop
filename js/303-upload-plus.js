/* ══ ফাইল আপলোড প্লাস (v280): সব পেজে ড্র্যাগ-ড্রপ ওভারলে, সুন্দর ড্রপজোন, আপলোড প্রগ্রেস কার্ড, ফাইল টাইপ যাচাই ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_esc(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  const NAMES={restoreFileInput:['ব্যাকআপ ফাইল ফেরান','Restore backup file'],logoFileInput:['দোকানের লোগো','Shop logo'],mp_imgFile:['পণ্যের ছবি','Product photo'],csvImportFile:['CSV আমদানি','CSV import'],xiFile2:['ডেটা আমদানি (Excel/CSV)','Data import (Excel/CSV)']};
  const kind=a=>/image/.test(a||'')?['ছবি','Image']:/csv|xlsx|tsv/.test(a||'')?['CSV/Excel ফাইল','CSV/Excel file']:/json/.test(a||'')?['JSON ফাইল','JSON file']:['ফাইল','File'];
  const label=i=>{const n=NAMES[i.id];if(n)return L(n[0],n[1]);const lb=i.closest('label'),bb=lb&&lb.querySelector('b');if(bb&&bb.textContent.trim())return bb.textContent.trim();const k=kind(i.accept);return L(k[0],k[1]);};
  const size=b=>b>=1048576?(b/1048576).toFixed(1)+' MB':Math.max(1,Math.round(b/1024))+' KB';
  const ext=f=>(String(f.name).match(/\.[^.]+$/)||[''])[0].toLowerCase();
  function accepts(inp,f){
    const a=(inp.accept||'').split(',').map(s=>s.trim().toLowerCase()).filter(Boolean);if(!a.length)return true;
    return a.some(t=>t.startsWith('.')?ext(f)===t:t.endsWith('/*')?String(f.type).toLowerCase().startsWith(t.slice(0,-1)):String(f.type).toLowerCase()===t);
  }
  const visible=el=>{if(!el)return false;const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(el).visibility!=='hidden';};
  const ico=i=>/image/.test(i.accept||'')?'🖼️':/json/.test(i.accept||'')?'🗄️':/csv|xlsx|tsv/.test(i.accept||'')?'📊':'📁';

  /* ── গ্রহণকারী ইনপুট খোঁজা ── */
  function targets(){
    const modal=document.querySelector('#modalOverlay.show #modalBody');const out=[];
    if(modal){modal.querySelectorAll('input[type=file]').forEach(i=>out.push(i));return out;}
    document.querySelectorAll('input[type=file]').forEach(i=>{
      if(i.closest('#modalOverlay'))return;
      const vis=visible(i)||(i.closest('label')&&visible(i.closest('label')))||(i.id&&[...document.querySelectorAll(`[onclick*="${i.id}"]`)].some(visible))||(i.closest('.xi-drop')&&visible(i.closest('.xi-drop')));
      if(vis)out.push(i);
    });
    return out;
  }
  /* ── আপলোড প্রগ্রেস কার্ড ── */
  let cards=null;
  function stack(){if(!cards){cards=document.createElement('div');cards.className='upz-stack';cards.setAttribute('aria-live','polite');document.body.appendChild(cards);}return cards;}
  function track(file,inp){
    const c=document.createElement('div');c.className='upz-card';
    const img=/^image\//.test(file.type);
    c.innerHTML=`<span class="upz-th">${img?'':ico(inp)}</span><div class="upz-tx"><b data-no-i18n>${E(file.name)}</b><small data-no-i18n>${size(file.size)} · <span class="upz-st">${L('পড়া হচ্ছে…','Reading…')}</span></small><div class="upz-bar"><i></i></div></div><span class="upz-ok" aria-hidden="true">✓</span>`;
    stack().appendChild(c);
    if(img){try{const u=URL.createObjectURL(file);const t=c.querySelector('.upz-th');t.style.backgroundImage=`url(${u})`;t.classList.add('img');setTimeout(()=>URL.revokeObjectURL(u),20000);}catch(e){}}
    const bar=c.querySelector('.upz-bar i'),t0=Date.now();let real=0,done=false;
    const fin=()=>{if(done)return;done=true;bar.style.width='100%';setTimeout(()=>{c.classList.add('done');c.querySelector('.upz-st').textContent=L('প্রস্তুত','Ready');setTimeout(()=>{c.classList.add('out');setTimeout(()=>c.remove(),350);},2200);},180);};
    try{const r=new FileReader();r.onprogress=e=>{if(e.lengthComputable){real=e.loaded/e.total;bar.style.width=Math.max(8,real*92)+'%';}};r.onload=()=>setTimeout(fin,Math.max(0,500-(Date.now()-t0)));r.onerror=()=>{c.classList.add('err');c.querySelector('.upz-st').textContent=L('পড়া যায়নি','Could not read');setTimeout(()=>c.remove(),2500);};r.readAsArrayBuffer(file);bar.style.width='12%';}catch(e){fin();}
  }
  /* ── ফাইল ইনপুটে বসানো (বিদ্যমান onchange ঠিক রেখে) ── */
  function feed(inp,files){
    const list=[...files].filter(f=>accepts(inp,f));
    if(!list.length){reject(inp,files);return false;}
    try{const dt=new DataTransfer();(inp.multiple?list:[list[0]]).forEach(f=>dt.items.add(f));inp.files=dt.files;inp.dispatchEvent(new Event('change',{bubbles:true}));}catch(e){console.error(e);return false;}
    return true;
  }
  function reject(inp,files){
    const k=kind(inp.accept);const z=inp.closest('.upz')||(inp.id&&document.querySelector(`[onclick*="${inp.id}"]`));
    if(z){z.classList.remove('upz-bad');void z.offsetWidth;z.classList.add('upz-bad');setTimeout(()=>z.classList.remove('upz-bad'),600);}
    toast(L(`এখানে শুধু ${k[0]} চলবে${inp.accept?' ('+inp.accept.replace(/,/g,' ')+')':''}`,`Only ${k[1]} works here${inp.accept?' ('+inp.accept.replace(/,/g,' ')+')':''}`),'warn');
  }
  /* ── দৃশ্যমান ইনপুটকে ড্রপজোন বানানো ── */
  function zone(inp){
    if(inp.dataset.upz)return;inp.dataset.upz='1';
    if(inp.closest('.xi-drop,label.btn,.sp-phb,.upz'))return;
    const cs=getComputedStyle(inp);if(cs.display==='none'||!visible(inp))return;
    const z=document.createElement('div');z.className='upz';inp.parentNode.insertBefore(z,inp);
    z.innerHTML=`<span class="upz-ic" aria-hidden="true">${ico(inp)}</span><div class="upz-t"><b>${L('ফাইল এখানে ছাড়ুন','Drop the file here')}</b><small>${L('অথবা ক্লিক করে বেছে নিন','or click to choose')}${inp.accept?' · '+E(inp.accept.replace(/,/g,' ')):''}</small></div><div class="upz-f" hidden><span class="upz-fi" aria-hidden="true"></span><div><b data-no-i18n></b><small data-no-i18n></small></div><button type="button" class="upz-x" aria-label="${L('সরান','Remove')}">✕</button></div>`;
    z.appendChild(inp);inp.classList.add('upz-in');inp.removeAttribute('style');
    const on=e=>{e.preventDefault();z.classList.add('upz-on');},off=()=>z.classList.remove('upz-on');
    ['dragenter','dragover'].forEach(n=>z.addEventListener(n,on));['dragleave','drop'].forEach(n=>z.addEventListener(n,off));
    z.addEventListener('drop',e=>{e.preventDefault();e.stopPropagation();hide();if(e.dataTransfer&&e.dataTransfer.files.length)feed(inp,e.dataTransfer.files);});
    z.querySelector('.upz-x').addEventListener('click',e=>{e.preventDefault();e.stopPropagation();inp.value='';sync(inp,z);});
    inp.addEventListener('change',()=>sync(inp,z));
  }
  function sync(inp,z){
    const f=inp.files&&inp.files[0],box=z.querySelector('.upz-f'),t=z.querySelector('.upz-t');
    if(!f){box.hidden=true;t.hidden=false;z.classList.remove('upz-has');return;}
    box.hidden=false;t.hidden=true;z.classList.add('upz-has');
    const b=box.querySelectorAll('b,small');b[0].textContent=f.name;b[1].textContent=size(f.size);
    const th=box.querySelector('.upz-fi');th.textContent='';th.style.backgroundImage='';
    if(/^image\//.test(f.type)){try{const u=URL.createObjectURL(f);th.style.backgroundImage=`url(${u})`;setTimeout(()=>URL.revokeObjectURL(u),30000);}catch(e){th.textContent='🖼️';}}else th.textContent=ico(inp);
  }
  /* ── ক্লিকে-খোলা বক্স/বাটনকে ড্রপ-লক্ষ্য বানানো ── */
  function hotspots(root){
    root.querySelectorAll('[onclick*="\').click()"],[onclick*="\\").click()"]').forEach(el=>{
      if(el.dataset.upzT)return;const m=(el.getAttribute('onclick')||'').match(/getElementById\('([^']+)'\)\.click\(\)|\$\('([^']+)'\)\.click\(\)/);const id=m&&(m[1]||m[2]);const inp=id&&document.getElementById(id);
      if(!inp||inp.type!=='file')return;el.dataset.upzT='1';el.classList.add('upz-t');
      const on=e=>{if(e.dataTransfer&&[...e.dataTransfer.types].includes('Files')){e.preventDefault();el.classList.add('upz-on');}},off=()=>el.classList.remove('upz-on');
      ['dragenter','dragover'].forEach(n=>el.addEventListener(n,on));['dragleave','drop'].forEach(n=>el.addEventListener(n,off));
      el.addEventListener('drop',e=>{e.preventDefault();e.stopPropagation();hide();if(e.dataTransfer.files.length)feed(inp,e.dataTransfer.files);});
    });
  }
  /* ── গ্লোবাল ওভারলে ── */
  let ov=null,depth=0;
  function overlay(){
    if(ov)return ov;ov=document.createElement('div');ov.className='upz-ov';ov.setAttribute('aria-hidden','true');
    ov.innerHTML='<div class="upz-ovb"><div class="upz-cloud">☁️<i>⬆</i></div><b></b><small></small></div>';document.body.appendChild(ov);return ov;
  }
  const hasFiles=e=>e.dataTransfer&&[...(e.dataTransfer.types||[])].includes('Files');
  function show(){
    const o=overlay(),t=targets(),b=o.querySelector('b'),s=o.querySelector('small');
    if(t.length){o.classList.remove('none');b.textContent=L('ফাইল ছেড়ে দিন','Drop to upload');s.textContent=[...new Set(t.map(label))].join(' · ');}
    else{o.classList.add('none');b.textContent=L('এখানে ফাইল নেওয়া হয় না','Nothing here accepts files');s.textContent=L('আপলোডের পেজ বা ফর্ম খুলে আবার চেষ্টা করুন','Open an upload page or form and try again');}
    o.classList.add('on');
  }
  const hide=()=>{depth=0;if(ov)ov.classList.remove('on');};
  window.addEventListener('dragenter',e=>{if(!hasFiles(e))return;depth++;show();});
  window.addEventListener('dragleave',e=>{if(!hasFiles(e))return;depth=Math.max(0,depth-1);if(!depth)hide();});
  window.addEventListener('dragover',e=>{if(hasFiles(e)){e.preventDefault();e.dataTransfer.dropEffect='copy';}});
  window.addEventListener('drop',e=>{
    if(!hasFiles(e))return;e.preventDefault();hide();
    const files=e.dataTransfer.files;if(!files||!files.length)return;
    const t=targets();const f=files[0];
    const ok=t.filter(i=>accepts(i,f));const inp=ok[0];
    if(ok.length>1){choose(ok,files);return;}
    if(!inp){toast(t.length?L('এই ফাইল এখানে চলবে না','This file type isn’t accepted here'):L('এই পেজে ফাইল আপলোডের জায়গা নেই','No upload area on this page'),'warn');return;}
    feed(inp,files);
  });
  /* একাধিক সম্ভাব্য গন্তব্য থাকলে বেছে নিন */
  let pendingFiles=null,pendingInputs=[];
  window.upzPick=function(n){const i=pendingInputs[n],f=pendingFiles;closeModal();if(i&&f)setTimeout(()=>feed(i,f),150);};
  function choose(list,files){
    pendingFiles=files;pendingInputs=list;
    openModal(L('ফাইলটি দিয়ে কী করবেন?','What should we do with this file?'),`<p class="upz-fn" data-no-i18n>📄 ${E(files[0].name)} · ${size(files[0].size)}</p><div class="upz-ch">${list.map((i,n)=>`<button type="button" class="upz-chb" onclick="upzPick(${n})"><span aria-hidden="true">${ico(i)}</span><b data-no-i18n>${E(label(i))}</b></button>`).join('')}</div>`,`<button class="btn btn-ghost" onclick="closeModal()">${L('বাতিল','Cancel')}</button>`);
  }
  window.addEventListener('blur',hide);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')hide();});
  /* ── প্রগ্রেস কার্ড: যেকোনো ফাইল বাছাইয়ে ── */
  document.addEventListener('change',e=>{
    const i=e.target;if(!i||i.type!=='file'||!i.files||!i.files.length)return;
    [...i.files].slice(0,3).forEach(f=>track(f,i));
  },true);
  /* ── নতুন ইনপুট/বক্স খুঁজে সাজানো ── */
  let pend=0;
  function scan(){pend=0;try{document.querySelectorAll('input[type=file]').forEach(zone);hotspots(document);}catch(e){console.error(e);}}
  const mo=new MutationObserver(()=>{if(!pend)pend=setTimeout(scan,120);});
  mo.observe(document.body,{childList:true,subtree:true});
  setTimeout(scan,800);
})();
