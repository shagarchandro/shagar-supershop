/* ══ রিসিপ্ট প্রিভিউ শিট (v283): প্রিন্টের আগে কাগজের মতো প্রিভিউ, কাগজের মাপ, জুম, প্রিন্ট/PDF/A4/WhatsApp/কপি ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_esc(String(s==null?'':s));
  const PK='ss_rpv_mode',WK='ss_rpv_w';
  const PAPER={'58':'50mm','72':'66mm','80':'74mm','a6':'105mm'};
  const mode=()=>{try{return localStorage.getItem(PK)||'auto';}catch(e){return 'auto';}};
  const should=()=>{const m=mode();return m==='on'||(m==='auto'&&window.matchMedia&&window.matchMedia('(max-width:768px)').matches);};
  let sheet=null,cur=null,zoom=100,w='80',bypass=false;
  const orig=window.printReceipt;
  function body(){
    const paper=sheet.querySelector('.rpv-paper');
    let html='';try{html=i18nHtml(buildReceipt(cur));}catch(e){html=buildReceipt(cur);}
    paper.innerHTML=html;
    const rc=paper.querySelector('.rc');if(rc){rc.style.maxWidth=PAPER[w]||'74mm';}
    paper.style.setProperty('--rpvz',zoom/100);
    sheet.querySelectorAll('.rpv-w button').forEach(b=>b.classList.toggle('on',b.dataset.w===w));
    sheet.querySelector('.rpv-zv').textContent=zoom+'%';
  }
  function open(sale){
    close(true);cur=sale;zoom=100;try{w=localStorage.getItem(WK)||'80';}catch(e){w='80';}
    const st=(typeof invoiceStatus==='function')?invoiceStatus(sale):{text:'',tone:'ok'};
    sheet=document.createElement('div');sheet.className='rpv';sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');sheet.setAttribute('aria-label',L('রিসিপ্ট প্রিভিউ','Receipt preview'));
    sheet.innerHTML=`<div class="rpv-bg" onclick="rpvClose()"></div><div class="rpv-box">
      <div class="rpv-top"><div><b data-no-i18n>${E(sale.id||'')}</b><small><span class="rpv-st ${E(st.tone)}">${E(st.text)}</span> · <span data-no-i18n>${fmt(sale.total)}</span></small></div>
        <div class="rpv-tools"><div class="rpv-w" role="group" aria-label="${L('কাগজের মাপ','Paper width')}">${['58','80','a6'].map(k=>`<button type="button" data-w="${k}" onclick="rpvW('${k}')">${k==='a6'?'A6':k+'mm'}</button>`).join('')}</div>
        <div class="rpv-z"><button type="button" onclick="rpvZ(-10)" aria-label="−">A−</button><span class="rpv-zv">100%</span><button type="button" onclick="rpvZ(10)" aria-label="+">A+</button></div>
        <button type="button" class="rpv-x" onclick="rpvClose()" aria-label="${L('বন্ধ','Close')}">✕</button></div></div>
      <div class="rpv-scroll"><div class="rpv-paper"></div></div>
      <div class="rpv-bar"><button type="button" class="rpv-go" onclick="rpvPrint()">🖨️ ${L('প্রিন্ট','Print')}</button>
        <button type="button" onclick="rpvPdf()"><span>📄</span>PDF</button><button type="button" onclick="rpvA4()"><span>🗒️</span>A4</button><button type="button" onclick="rpvWA()"><span>💬</span>WhatsApp</button><button type="button" onclick="rpvCopy()"><span>📋</span>${L('কপি','Copy')}</button></div>
      <label class="rpv-pf"><input type="checkbox" ${mode()==='off'?'checked':''} onchange="rpvPref(this.checked)"> ${L('পরের বার থেকে প্রিভিউ ছাড়া সরাসরি প্রিন্ট','Print directly next time, skip preview')}</label></div>`;
    document.body.appendChild(sheet);document.body.classList.add('rpv-lock');body();
    document.addEventListener('keydown',key);setTimeout(()=>{const g=sheet&&sheet.querySelector('.rpv-go');g&&g.focus();},60);
  }
  function key(e){if(!sheet)return;if(e.key==='Escape'){close();}else if(e.key==='Enter'&&e.target.tagName!=='BUTTON'&&e.target.tagName!=='INPUT'){rpvPrint();}}
  function close(quiet){document.removeEventListener('keydown',key);if(sheet){sheet.remove();sheet=null;}document.body.classList.remove('rpv-lock');if(!quiet)cur=cur;}
  window.rpvClose=()=>close();
  window.rpvW=k=>{w=k;try{localStorage.setItem(WK,k);}catch(e){}body();};
  window.rpvZ=d=>{zoom=Math.max(70,Math.min(160,zoom+d));body();};
  window.rpvPrint=()=>{const s=cur;close();bypass=true;try{orig(s);}finally{bypass=false;}};
  window.rpvPdf=()=>{try{downloadInvoicePDF(cur);}catch(e){console.error(e);toast(L('PDF হয়নি','PDF failed'),'warn');}};
  window.rpvA4=()=>{const s=cur;close();try{printA4Invoice(s);}catch(e){console.error(e);}};
  window.rpvWA=()=>{
    try{const t=typeof receiptText==='function'?receiptText(cur):String(cur.id);const ph=cur.custPhone;
      if(ph&&typeof waNumber==='function')window.open('https://wa.me/'+waNumber(ph)+'?text='+encodeURIComponent(t),'_blank','noopener');
      else if(navigator.share)navigator.share({text:t}).catch(()=>{});
      else window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank','noopener');}catch(e){console.error(e);}
  };
  window.rpvCopy=()=>{
    const t=typeof receiptText==='function'?receiptText(cur):String(cur.id);
    const ok=()=>toast(L('📋 রিসিপ্টের লেখা কপি হয়েছে','📋 Receipt text copied'),'success'),no=()=>toast(L('কপি করা যায়নি','Could not copy'),'warn');
    try{navigator.clipboard.writeText(t).then(ok,no);}catch(e){no();}
  };
  window.rpvPref=off=>{try{localStorage.setItem(PK,off?'off':'auto');}catch(e){}toast(off?L('এখন থেকে সরাসরি প্রিন্ট হবে','Printing directly from now on'):L('মোবাইলে প্রিভিউ দেখানো হবে','Preview on mobile'),'info');};
  window.rpvMode=m=>{try{localStorage.setItem(PK,m);}catch(e){}};
  if(typeof orig==='function')window.printReceipt=function(sale){
    if(bypass||!sale||!should())return orig.apply(this,arguments);
    try{open(sale);}catch(e){console.error(e);return orig.apply(this,arguments);}
  };
})();
