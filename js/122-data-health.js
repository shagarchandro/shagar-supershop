/* ══ ডেটা স্বাস্থ্য, আর্কাইভ, সিস্টেম চেক ও গতি (v93) ══ */
(function(){
  const LIMIT=5000000; // ব্রাউজারের localStorage-এর আনুমানিক সীমা (অক্ষর)
  // ── সার্চে debounce (বড় ক্যাটালগে) ──
  function deb(fn,ms){let t;return function(){const a=arguments,self=this;clearTimeout(t);if(DB.products.length<300)return fn.apply(self,a);t=setTimeout(()=>fn.apply(self,a),ms);};}
  
  window.posSearchDeb=deb(function(){window.renderPOS();},180);
  const _ss=window.onStoreSearch;
  if(_ss)window.onStoreSearch=deb(_ss,200);

  // ── ব্যবহার হিসাব ──
  window._dhUsage=function(){
    const rows=[];let tot=0;
    try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i),n=(k.length+(localStorage.getItem(k)||'').length);tot+=n;rows.push([k,n]);}}catch(e){}
    rows.sort((a,b)=>b[1]-a[1]);return {rows,tot,pct:Math.round(tot/LIMIT*100)};
  };
  const kb=n=>n>=1e6?(n/1e6).toFixed(2)+' MB':Math.round(n/1000)+' KB';
  // ── দৈনিক সতর্কতা ──
  function warn(){
    try{const u=_dhUsage();if(u.pct<75)return;const d=_asLS('ss_dh_warn','');if(d===today())return;_asSv('ss_dh_warn',today());
      addNotif('ডেটার জায়গা প্রায় ভরে গেছে',u.pct+'% ব্যবহার হয়েছে — "ডেটা ও জায়গা" পেজে আর্কাইভ বা ছবি ছোট করুন');}catch(e){}
  }
  setTimeout(warn,6000);
  window.addEventListener('storage',()=>{});
  // কোটা ভরলে সেভ ব্যর্থ হলে ব্যবহারকারীকে জানানো
  window.addEventListener('error',e=>{if(e&&e.message&&/quota/i.test(e.message))try{toast('⚠️ ডেটার জায়গা ভরে গেছে — "ডেটা ও জায়গা" পেজ দেখুন','error');}catch(x){}});

  // ── পেজ: ডেটা ও জায়গা ──
  let tab='usage';
  window.dhTab=function(t){tab=t;asRender('datahealth');};
  function dl(name,obj){const b=new Blob([JSON.stringify(obj)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);}
  window.dhArchive=function(){
    const m=+$('dhMon').value,cut=new Date();cut.setMonth(cut.getMonth()-m);const c=localDate(cut);
    const old=DB.sales.filter(s=>localDate(s.time)<c&&s.status!=='Pending'&&s.status!=='Processing');
    const lg=(DB.actLog||[]).filter(l=>localDate(l.time||l.date||0)<c);
    if(!old.length&&!lg.length){toast('আর্কাইভ করার মতো পুরোনো ডেটা নেই','warn');return;}
    confirm2(`${_asBn(old.length)}টি পুরোনো বিক্রি ও ${_asBn(lg.length)}টি লগ ফাইলে নামিয়ে অ্যাপ থেকে সরাবেন? (ফাইল সংরক্ষণ করুন — পরে ফেরত আনা যাবে)`,()=>{
      dl(`supershop-archive-${today()}.json`,{type:'ss_archive',date:today(),before:c,sales:old,actLog:lg});
      const ids=new Set(old.map(s=>s.id));DB.sales=DB.sales.filter(s=>!ids.has(s.id));
      const ls=new Set(lg);DB.actLog=(DB.actLog||[]).filter(l=>!ls.has(l));
      try{save(KEYS.sales,DB.sales);save(KEYS.actLog,DB.actLog);}catch(e){}
      try{logActivity('🗄️','ডেটা আর্কাইভ',old.length+' বিক্রি, '+lg.length+' লগ সরানো হয়েছে');}catch(e){}
      toast('আর্কাইভ হয়েছে ✅','success');asRender('datahealth');
    },'হ্যাঁ, আর্কাইভ করুন','btn-primary');
  };
  window.dhRestore=function(inp){
    const f=inp.files&&inp.files[0];if(!f)return;const r=new FileReader();
    r.onload=()=>{try{const j=JSON.parse(r.result);if(j.type!=='ss_archive')throw 0;
      const ex=new Set(DB.sales.map(s=>s.id));let n=0;(j.sales||[]).forEach(s=>{if(!ex.has(s.id)){DB.sales.push(s);n++;}});
      DB.sales.sort((a,b)=>new Date(b.time)-new Date(a.time));
      (j.actLog||[]).forEach(l=>DB.actLog.push(l));
      save(KEYS.sales,DB.sales);save(KEYS.actLog,DB.actLog);toast(_asBn(n)+'টি বিক্রি ফেরত এসেছে ✅','success');asRender('datahealth');
    }catch(e){toast('এটি সঠিক আর্কাইভ ফাইল নয়','error');}inp.value='';};
    r.readAsText(f);
  };
  window.dhShrink=async function(){
    const L=DB.products.filter(p=>typeof p.img==='string'&&p.img.startsWith('data:image')&&p.img.length>40000);
    if(!L.length){toast('ছোট করার মতো বড় ছবি নেই','warn');return;}
    toast('ছবি ছোট করা হচ্ছে… একটু অপেক্ষা করুন','info');let before=0,after=0,n=0;
    for(const p of L){
      try{const im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=p.img;});
        const k=Math.min(1,500/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*k);cv.height=Math.round(im.height*k);
        cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);const u=cv.toDataURL('image/jpeg',.75);
        if(u.length<p.img.length*.9){before+=p.img.length;after+=u.length;p.img=u;n++;}
      }catch(e){}
    }
    if(n){try{save(KEYS.products,DB.products);}catch(e){}}
    toast(n?`${_asBn(n)}টি ছবি ছোট হয়েছে — ${kb(before-after)} জায়গা বাঁচল ✅`:'আর ছোট করা যায়নি',n?'success':'warn');asRender('datahealth');
  };
  function render(box){
    const u=_dhUsage(),cls=u.pct>=85?'bad':u.pct>=60?'warn':'';
    let h=`<div class="toolbar">${asTabs([['usage','জায়গার ব্যবহার'],['archive','আর্কাইভ'],['check','সিস্টেম চেক']],tab,'dhTab')}</div>`;
    if(tab==='usage'){
      const big=DB.products.filter(p=>typeof p.img==='string'&&p.img.startsWith('data:image')&&p.img.length>40000).length;
      h+=asCards([['ব্যবহৃত',kb(u.tot)],['সীমার তুলনায়',_asBn(u.pct)+'%',cls],['পণ্য',_asBn(DB.products.length)],['বিক্রি রেকর্ড',_asBn(DB.sales.length)]]);
      h+=`<div class="dh-bar" role="progressbar" aria-valuenow="${u.pct}" aria-valuemin="0" aria-valuemax="100"><i class="${cls}" style="width:${Math.min(100,u.pct)}%"></i></div>`;
      if(u.pct>=75)h+='<div class="pf-warn">জায়গা প্রায় ভরে গেছে — পুরোনো ডেটা আর্কাইভ করুন বা ছবি ছোট করুন, নইলে নতুন ডেটা সেভ নাও হতে পারে।</div>';
      h+=`<div class="op-form"><button class="btn btn-primary btn-sm" onclick="dhShrink()">🖼️ বড় ছবি ছোট করুন (${_asBn(big)}টি)</button><button class="btn btn-ghost btn-sm" onclick="exportAllData&&exportAllData()">💾 ব্যাকআপ নিন</button></div>`;
      h+=`<h4 class="st-h">কোথায় কত জায়গা (সীমা প্রায় ৫ MB)</h4><div class="table-wrap"><table class="as-tbl"><thead><tr><th>কী</th><th>আকার</th><th>অংশ</th></tr></thead><tbody>${u.rows.slice(0,15).map(([k,n])=>`<tr><td data-l="কী">${_asE(k)}</td><td data-l="আকার">${kb(n)}</td><td data-l="অংশ">${_asBn(Math.round(n/u.tot*100))}%</td></tr>`).join('')}</tbody></table></div>`;
    }else if(tab==='archive'){
      h+=`<p class="pf-n">পুরোনো বিক্রি ও লগ ফাইলে নামিয়ে অ্যাপ থেকে সরালে অ্যাপ হালকা ও দ্রুত থাকে। ফাইলটি ফোন বা পেনড্রাইভে রাখুন। সরানো বিক্রির হিসাব রিপোর্ট ও ড্যাশবোর্ডে আর দেখাবে না — দরকারে ফাইল থেকে ফেরত আনুন।</p>
      <div class="op-form"><label>কত মাসের পুরোনো <select id="dhMon" aria-label="মাস"><option value="6">৬ মাস</option><option value="12" selected>১২ মাস</option><option value="18">১৮ মাস</option><option value="24">২৪ মাস</option></select></label><button class="btn btn-primary btn-sm" onclick="dhArchive()">🗄️ আর্কাইভ করুন</button><label class="btn btn-ghost btn-sm">📂 ফাইল থেকে ফেরত আনুন<input type="file" accept=".json,application/json" hidden onchange="dhRestore(this)"></label></div>`;
    }else{
      h+=`<p class="pf-n">সব পেজ একে একে খুলে দেখে কোথাও ত্রুটি বা ফাঁকা পেজ আছে কিনা। চলার সময় পেজ বদলাতে দেখবেন।</p><div class="op-form"><button class="btn btn-primary btn-sm" id="scBtn" onclick="dhCheck()">▶ সিস্টেম চেক চালান</button></div><div id="scOut" aria-live="polite">${window._dhRes||''}</div>`;
    }
    box.innerHTML=h;
  }
  window.dhCheck=async function(){
    const btn=$('scBtn'),out=$('scOut');btn.disabled=true;
    const ids=[...document.querySelectorAll('[id^="page-"]')].map(e=>e.id.slice(5)).filter(i=>i!=='datahealth');
    const cur=(document.querySelector('.page.active')||{}).id,errs=[];const h=e=>errs.push((e.message||'')+'');
    window.addEventListener('error',h);const res=[];const t0=performance.now();
    for(let i=0;i<ids.length;i++){
      out.textContent=`চেক হচ্ছে ${_asBn(i+1)}/${_asBn(ids.length)}…`;const before=errs.length,t=performance.now();
      try{showPage(ids[i]);}catch(e){errs.push(e.message);}
      await new Promise(r=>setTimeout(r,60));
      const el=$('page-'+ids[i]),ms=Math.round(performance.now()-t)-60,empty=!el||el.innerText.trim().length<4;
      const bad=errs.length>before;
      if(bad||empty||ms>800)res.push([ids[i],bad?'ত্রুটি: '+errs[errs.length-1]:empty?'ফাঁকা':'ধীর',ms]);
    }
    window.removeEventListener('error',h);
    window._dhRes=asCards([['পেজ চেক হয়েছে',_asBn(ids.length)],['সমস্যা',_asBn(res.length),res.length?'bad':''],['সময়',_asBn(Math.round((performance.now()-t0)/1000))+' সেকেন্ড']])+(res.length?`<div class="table-wrap"><table class="as-tbl"><thead><tr><th>পেজ</th><th>সমস্যা</th><th>মিলিসেকেন্ড</th></tr></thead><tbody>${res.map(r=>`<tr><td data-l="পেজ">${_asE(r[0])}</td><td data-l="সমস্যা">${_asE(r[1])}</td><td data-l="ms">${r[2]}</td></tr>`).join('')}</tbody></table></div>`:'<div class="pf-ok">✅ সব পেজ ঠিকঠাক খুলেছে</div>');
    try{showPage('datahealth');}catch(e){}
    if($('scBtn'))$('scBtn').disabled=false;
  };
  asReg({id:'datahealth',icon:'🩺',label:'ডেটা ও জায়গা',title:'ডেটা ও জায়গা',sub:'ব্রাউজারে ডেটার আকার, আর্কাইভ, ছবি ছোট করা ও সিস্টেম চেক',after:'backupcenter',render});
  setTimeout(asInit,400);

  // ── অ্যাক্সেসিবিলিটি: লেবেলহীন ফিল্ড/বোতামে aria-label ──
  function a11y(root){
    try{
      (root||document).querySelectorAll('input:not([type=hidden]):not([aria-label]),select:not([aria-label]),textarea:not([aria-label])').forEach(e=>{
        if(e.id&&document.querySelector('label[for="'+e.id+'"]'))return;if(e.closest('label')&&e.closest('label').textContent.trim())return;
        const t=e.getAttribute('placeholder')||e.title||(e.previousElementSibling&&e.previousElementSibling.textContent)||'';if(t.trim())e.setAttribute('aria-label',t.trim().slice(0,60));
      });
      (root||document).querySelectorAll('button:not([aria-label])').forEach(b=>{if(!b.textContent.trim()||/^[\s✕×✖＋+−\-▲▼◀▶❌🗑️✏️]+$/.test(b.textContent.trim())){const t=b.title||b.dataset.label;if(t)b.setAttribute('aria-label',t);}});
    }catch(e){}
  }
  window._a11yFix=a11y;
  let tmr;const mo=new MutationObserver(()=>{clearTimeout(tmr);tmr=setTimeout(()=>a11y(),400);});
  window.addEventListener('load',()=>{try{mo.observe(document.body,{childList:true,subtree:true});a11y();}catch(e){}});
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"ডেটা ও জায়গা":"Data & Storage","ব্রাউজারে ডেটার আকার, আর্কাইভ, ছবি ছোট করা ও সিস্টেম চেক":"Browser data size, archive, image shrink and system check","জায়গার ব্যবহার":"Storage usage","আর্কাইভ":"Archive","সিস্টেম চেক":"System check","ব্যবহৃত":"Used","সীমার তুলনায়":"Of limit","বিক্রি রেকর্ড":"Sales records","কোথায় কত জায়গা (সীমা প্রায় ৫ MB)":"Where the space goes (limit about 5 MB)","আকার":"Size","অংশ":"Share","কী":"Key","বড় ছবি ছোট করুন":"Shrink large images","ব্যাকআপ নিন":"Take backup","আর্কাইভ করুন":"Archive","কত মাসের পুরোনো":"Older than (months)","ফাইল থেকে ফেরত আনুন":"Restore from file","সিস্টেম চেক চালান":"Run system check","পেজ চেক হয়েছে":"Pages checked","সমস্যা":"Issues","সময়":"Time","সেকেন্ড":"seconds","সব পেজ ঠিকঠাক খুলেছে":"All pages opened fine","ফাঁকা":"Empty","ধীর":"Slow","ত্রুটি":"Error","পেজ":"Page","মিলিসেকেন্ড":"ms","জায়গা প্রায় ভরে গেছে — পুরোনো ডেটা আর্কাইভ করুন বা ছবি ছোট করুন, নইলে নতুন ডেটা সেভ নাও হতে পারে।":"Storage is almost full — archive old data or shrink images, otherwise new data may not save.","পুরোনো বিক্রি ও লগ ফাইলে নামিয়ে অ্যাপ থেকে সরালে অ্যাপ হালকা ও দ্রুত থাকে। ফাইলটি ফোন বা পেনড্রাইভে রাখুন। সরানো বিক্রির হিসাব রিপোর্ট ও ড্যাশবোর্ডে আর দেখাবে না — দরকারে ফাইল থেকে ফেরত আনুন।":"Moving old sales and logs to a file keeps the app light and fast. Keep the file on your phone or a pen drive. Removed sales will no longer show in reports and the dashboard — restore from the file if needed.","সব পেজ একে একে খুলে দেখে কোথাও ত্রুটি বা ফাঁকা পেজ আছে কিনা। চলার সময় পেজ বদলাতে দেখবেন।":"Opens every page one by one and checks for errors or empty pages. You'll see pages switching while it runs.","আর্কাইভ হয়েছে":"Archived","আর্কাইভ করার মতো পুরোনো ডেটা নেই":"No old data to archive","ছোট করার মতো বড় ছবি নেই":"No large images to shrink","এটি সঠিক আর্কাইভ ফাইল নয়":"This is not a valid archive file","হ্যাঁ, আর্কাইভ করুন":"Yes, archive","ডেটার জায়গা প্রায় ভরে গেছে":"Data storage almost full","আরও দেখুন":"Show more","টি বাকি":" left"});
  if(window.I18N_REBUILD)window.I18N_REBUILD();}
