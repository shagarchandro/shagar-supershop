/* ══ ফাইল ডাউনলোড প্লাস (v281): সব ডাউনলোডে অ্যানিমেটেড কার্ড, সফল/ব্যর্থ/খালি ফাইল সতর্কতা, আবার ডাউনলোড ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_esc(String(s==null?'':s));
  const size=b=>b>=1048576?(b/1048576).toFixed(1)+' MB':b>=1024?Math.round(b/1024)+' KB':b+' B';
  const KIND={csv:['📊','CSV'],xlsx:['📗','Excel'],xls:['📗','Excel'],pdf:['📕','PDF'],json:['🗄️','JSON'],png:['🖼️','PNG'],jpg:['🖼️','JPG'],jpeg:['🖼️','JPG'],webp:['🖼️','WEBP'],vcf:['👤','Contacts'],txt:['📝','Text'],zip:['🗜️','ZIP'],html:['🌐','HTML']};
  const info=n=>{const e=(String(n).split('.').pop()||'').toLowerCase();return KIND[e]||['📄',e?e.toUpperCase():L('ফাইল','File')];};
  let stack=null,recent=[],lastAt=0,warnedMulti=false;
  window._dlzHistory=[];
  function host(){if(!stack){stack=document.createElement('div');stack.className='dlz-stack';stack.setAttribute('role','status');stack.setAttribute('aria-live','polite');document.body.appendChild(stack);}return stack;}
  function close(c,ms){setTimeout(()=>{c.classList.add('out');setTimeout(()=>{c.remove();c._blob=null;},320);},ms);}
  function again(c){
    const b=c._blob;if(!b)return;
    try{const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=c._name;a.dataset.dlzSkip='1';document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(u);},3000);
      c.classList.add('pulse');setTimeout(()=>c.classList.remove('pulse'),600);}catch(e){console.error(e);}
  }
  function card(name){
    const [ic,kd]=info(name);const c=document.createElement('div');c.className='dlz-card busy';c._name=name;
    c.innerHTML=`<div class="dlz-ico" aria-hidden="true"><span class="dlz-file">${ic}</span><i class="dlz-tray"></i></div>
      <div class="dlz-tx"><b data-no-i18n>${E(name)}</b><small><span class="dlz-st">${L('ফাইল তৈরি হচ্ছে…','Preparing file…')}</span></small><div class="dlz-bar"><i></i></div></div>
      <div class="dlz-act"><button type="button" class="dlz-b dlz-re" hidden>⟳ ${L('আবার','Again')}</button><button type="button" class="dlz-b dlz-x" aria-label="${L('বন্ধ','Close')}">✕</button></div>`;
    c.querySelector('.dlz-x').onclick=()=>close(c,0);
    c.querySelector('.dlz-re').onclick=()=>{if(c.classList.contains('bad')&&c._retry){c._retry();}else again(c);};
    const h=host();h.appendChild(c);while(h.children.length>4)h.firstChild.remove();
    return c;
  }
  function ok(c,blob,meta){
    const [ic,kd]=info(c._name);c.classList.remove('busy');c.classList.add('ok');c._blob=blob&&blob.size<=40*1048576?blob:null;
    c.querySelector('.dlz-bar i').style.width='100%';
    c.querySelector('.dlz-st').innerHTML=`${L('ডাউনলোড শুরু হয়েছে','Download started')} · <span data-no-i18n>${kd}${blob?' · '+size(blob.size):''}</span>`;
    const tx=c.querySelector('.dlz-tx');if(!tx.querySelector('.dlz-hint'))tx.insertAdjacentHTML('beforeend',`<em class="dlz-hint">${L('ব্রাউজারের ডাউনলোড তালিকা বা "Downloads" ফোল্ডারে দেখুন','Check your browser’s downloads or the Downloads folder')}</em>`);
    if(c._blob)c.querySelector('.dlz-re').hidden=false;
    window._dlzHistory.unshift({name:c._name,t:Date.now(),size:blob?blob.size:0,ok:true});window._dlzHistory.length=Math.min(window._dlzHistory.length,20);
    close(c,6500);
  }
  function bad(c,why,retry){
    c.classList.remove('busy');c.classList.add('bad');c._retry=retry||null;
    c.querySelector('.dlz-bar i').style.width='100%';
    c.querySelector('.dlz-st').textContent=L('ডাউনলোড হয়নি','Download failed');
    const tx=c.querySelector('.dlz-tx');tx.querySelector('.dlz-hint')&&tx.querySelector('.dlz-hint').remove();
    tx.insertAdjacentHTML('beforeend',`<em class="dlz-hint">${why}</em>`);
    if(retry){const r=c.querySelector('.dlz-re');r.hidden=false;r.textContent='⟳ '+L('আবার চেষ্টা','Retry');}
    window._dlzHistory.unshift({name:c._name,t:Date.now(),size:0,ok:false});
    try{if(typeof toast==='function')toast(L('⚠️ ডাউনলোড হয়নি: ','⚠️ Download failed: ')+c._name,'error');}catch(e){}
    close(c,11000);
  }
  function begin(a){
    const name=a.download||'file',href=a.href,c=card(name),t0=Date.now();
    const bar=c.querySelector('.dlz-bar i');bar.style.width='18%';setTimeout(()=>{if(c.classList.contains('busy'))bar.style.width='62%';},180);
    const now=Date.now();if(now-lastAt<1500&&!warnedMulti){warnedMulti=true;setTimeout(()=>{try{toast(L('একসাথে অনেক ডাউনলোড — ব্রাউজার অনুমতি চাইতে পারে','Several downloads at once — your browser may ask for permission'),'info');}catch(e){}},300);}lastAt=now;
    const finish=fn=>setTimeout(fn,Math.max(0,650-(Date.now()-t0)));
    if(!/^(blob:|data:)/i.test(href)){finish(()=>ok(c,null));return c;}
    fetch(href).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.blob();}).then(b=>{
      if(!b||!b.size)finish(()=>bad(c,L('ফাইলটি খালি — আগে ডেটা আছে কি না দেখুন','The file is empty — check there is data to export'),null));
      else finish(()=>ok(c,b));
    }).catch(e=>finish(()=>bad(c,L('ফাইল তৈরি করা যায়নি — আবার চেষ্টা করুন','Could not build the file — try again'),null)));
    return c;
  }
  const oc=HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click=function(){
    let c=null;
    try{if(this.hasAttribute('download')&&!this.dataset.dlzSkip&&this.href)c=begin(this);}catch(e){console.error(e);}
    try{return oc.apply(this,arguments);}
    catch(e){if(c)bad(c,L('ব্রাউজার ডাউনলোড চালু করতে পারেনি','The browser could not start the download'),()=>{c.remove();try{oc.apply(this,arguments);}catch(x){}});throw e;}
  };
})();
