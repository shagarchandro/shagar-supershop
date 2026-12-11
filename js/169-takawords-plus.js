/* ══ টাকা কথায় প্লাস (v142): বাংলা অঙ্ক/কমা/সংক্ষেপ (5k, 2 লাখ) বোঝে, একসাথে অনেক অঙ্ক, চেক/ভাউচার প্রিন্ট, সব ফরম্যাট কপি ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const bnD=s=>String(s).replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d));
  const MUL={k:1e3,'হাজার':1e3,l:1e5,lac:1e5,lakh:1e5,'লক্ষ':1e5,'লাখ':1e5,cr:1e7,crore:1e7,'কোটি':1e7};
  /* "৫,০০০", "৳ 12k", "2.5 লাখ", "1cr" ইত্যাদি */
  window.twParse=function(raw){
    let s=bnD(raw).replace(/[,\s]/g,'').replace(/৳|tk\.?|taka|টাকা|bdt/gi,'').toLowerCase();
    const m=s.match(/^(-?\d*\.?\d+)(k|হাজার|lakh|lac|l|লক্ষ|লাখ|crore|cr|কোটি)?$/);if(!m)return NaN;
    return Math.round(+m[1]*(m[2]?MUL[m[2]]:1)*100)/100;
  };
  const grp=v=>(+v).toLocaleString('en-IN',{minimumFractionDigits:Number.isInteger(+v)?0:2,maximumFractionDigits:2});
  const val=()=>twParse(($('twIn')||{value:''}).value);
  const cp=(t)=>{(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast(L('কপি হয়েছে ✅','Copied ✅'),'success')).catch(()=>openModal(L('কথায় টাকা','Amount in words'),'<textarea readonly style="width:100%;height:90px">'+E(t)+'</textarea>',''));};
  const hist=v=>{const H=_asLS('ss_tw_hist',[]).filter(x=>x!==v);H.unshift(v);_asSv('ss_tw_hist',H.slice(0,8));twHist();};
  window.twRun=function(){
    const raw=($('twIn')||{}).value,o=$('twOut');if(!o)return;
    if(raw===''||raw==null){o.innerHTML=`<div class="sr-empty">${L('ওপরে টাকার অঙ্ক লিখুন — যেমন ৫,০০০ বা 12k বা ২.৫ লাখ','Enter an amount above — e.g. 5,000, 12k or 2.5 lakh')}</div>`;return;}
    const v=twParse(raw);if(isNaN(v)){o.innerHTML=`<div class="sr-empty">${L('অঙ্কটি বোঝা যায়নি — শুধু সংখ্যা লিখুন','Could not read that — type numbers only')}</div>`;return;}
    if(Math.abs(v)>=1e12){o.innerHTML=`<div class="sr-empty">${L('এত বড় অঙ্ক সমর্থিত নয়','Amount too large')}</div>`;return;}
    const bn=takaWords(v),e=takaWords(v,'en');
    o.innerHTML=`<div class="tw5-big" data-no-i18n>৳ ${E(grp(v))}<small>${E(_asBn(grp(v)))}</small></div>
    <div class="tw-card"><small>${L('বাংলায়','Bangla')}</small><div class="tw-w" data-no-i18n>${E(bn)}</div><button class="btn btn-ghost btn-sm" onclick="twCopy('bn')">📋 ${L('কপি','Copy')}</button><button class="btn btn-ghost btn-sm" onclick="twCopy('full')">📋 ${L('৳ অঙ্কসহ কপি','Copy with ৳ figure')}</button></div>
    <div class="tw-card"><small>English</small><div class="tw-w en" data-no-i18n>${E(e)}</div><button class="btn btn-ghost btn-sm" onclick="twCopy('en')">📋 Copy</button><button class="btn btn-ghost btn-sm" onclick="twCopy('enfull')">📋 ${L('অঙ্কসহ কপি','Copy with figure')}</button></div>
    <div class="tw5-act"><button class="btn btn-primary btn-sm" onclick="tw5Voucher()">🖨️ ${L('চেক / ভাউচার প্রিন্ট','Print cheque / voucher')}</button><button class="btn btn-ghost btn-sm" onclick="tw5Wa()">💬 WhatsApp</button></div>`;
  };
  window.twCopy=function(k){
    const v=val();if(isNaN(v))return;
    const t=k==='en'?takaWords(v,'en'):k==='enfull'?'৳'+grp(v)+'/- ('+takaWords(v,'en')+')':k==='full'?'৳'+_asBn(grp(v))+'/- ('+takaWords(v)+')':takaWords(v);
    cp(t);hist(v);
  };
  window.twHist=function(){const h=$('twHist');if(!h)return;const H=_asLS('ss_tw_hist',[]);h.innerHTML=H.length?L('সাম্প্রতিক: ','Recent: ')+H.map(x=>`<button onclick="$('twIn').value=${x};twRun()" data-no-i18n>${E(en()?grp(x):_asBn(grp(x)))}</button>`).join(''):'';};
  window.twLastBill=function(){const s=window._lastCompletedSale||(DB.sales||[])[0];if(!s){toast(L('কোনো বিল নেই','No bills'),'info');return;}$('twIn').value=s.total;twRun();};
  window.tw5Q=function(k){
    const t=today();let v=0;
    if(k==='today')v=(DB.sales||[]).filter(s=>localDate(s.time)===t&&!s.refunded).reduce((a,s)=>a+(+s.total||0),0);
    else if(k==='due')v=(DB.sales||[]).reduce((a,s)=>a+(+s.dueAmount||0),0);
    $('twIn').value=Math.round(v*100)/100;twRun();
  };
  window.tw5Wa=function(){const v=val();if(isNaN(v))return;window.open('https://wa.me/?text='+encodeURIComponent('৳'+_asBn(grp(v))+'/- ('+takaWords(v)+')'),'_blank','noopener');};
  window.tw5Voucher=function(){
    const v=val();if(isNaN(v))return;
    openModal('🖨️ '+L('চেক / ভাউচার','Cheque / voucher'),`<div class="form-group"><label>${L('প্রাপক / কাকে','Pay to')}</label><input id="tw5P" placeholder="${L('নাম','Name')}"></div><div class="form-group"><label>${L('বিবরণ (ঐচ্ছিক)','Purpose (optional)')}</label><input id="tw5N"></div><div class="form-group"><label>${L('তারিখ','Date')}</label><input id="tw5D" type="date" value="${today()}"></div>`,`<button class="btn btn-ghost" onclick="closeModal()">${L('বাতিল','Cancel')}</button><button class="btn btn-primary" onclick="tw5Do()">🖨️ ${L('প্রিন্ট','Print')}</button>`);
  };
  window.tw5Do=function(){
    const v=val(),p=($('tw5P')||{}).value||'',n=($('tw5N')||{}).value||'',d=($('tw5D')||{}).value||today();closeModal();
    const w=window.open('','_blank');if(!w)return;const shop=(DB.settings&&DB.settings.shopName)||'';
    w.document.write(`<!doctype html><meta charset="utf-8"><title>Voucher</title><style>body{font-family:sans-serif;padding:24px}.v{border:2px solid #333;border-radius:8px;padding:20px;max-width:720px;margin:auto}.r{display:flex;justify-content:space-between;gap:12px;margin:10px 0}.w{border-bottom:1px dashed #666;padding:6px 0;font-size:17px;font-weight:600}.amt{border:2px solid #333;padding:6px 16px;font-size:20px;font-weight:700}.sg{display:flex;justify-content:space-between;margin-top:46px;font-size:13px}.sg span{border-top:1px solid #333;padding-top:4px;min-width:150px;text-align:center}</style><div class="v"><div class="r"><b style="font-size:18px">${E(shop)}</b><span>${L('তারিখ','Date')}: ${E(d)}</span></div><div class="r"><span>${L('প্রাপক','Pay to')}: <b>${E(p)||'______________'}</b></span><span class="amt">৳ ${E(grp(v))}/-</span></div><div class="w">${E(takaWords(v))}</div><div class="w" style="font-size:14px;font-weight:400">${E(takaWords(v,'en'))}</div>${n?`<div class="r"><span>${L('বিবরণ','Purpose')}: ${E(n)}</span></div>`:''}<div class="sg"><span>${L('গ্রহীতার স্বাক্ষর','Receiver')}</span><span>${L('অনুমোদনকারী','Authorised by')}</span></div></div><script>onload=()=>print()<\/script>`);w.document.close();hist(v);
  };
  /* একসাথে অনেক অঙ্ক */
  window.tw5Bulk=function(){
    const t=($('tw5T')||{}).value||'',o=$('tw5O');if(!o)return;
    const lines=t.split(/\n/).map(x=>x.trim()).filter(Boolean).slice(0,100);
    if(!lines.length){o.innerHTML='';return;}
    o.innerHTML=`<div class="table-wrap"><table class="as-tbl"><thead><tr><th>${L('অঙ্ক','Amount')}</th><th>${L('বাংলায়','Bangla')}</th><th>English</th></tr></thead><tbody>${lines.map(l=>{const v=twParse(l);return isNaN(v)?`<tr><td data-l="${L('অঙ্ক','Amount')}" data-no-i18n>${E(l)}</td><td colspan="2" class="st-bad">${L('বোঝা যায়নি','Unreadable')}</td></tr>`:`<tr><td data-l="${L('অঙ্ক','Amount')}" data-no-i18n>৳ ${E(grp(v))}</td><td data-l="${L('বাংলায়','Bangla')}" data-no-i18n>${E(takaWords(v))}</td><td data-l="English" data-no-i18n>${E(takaWords(v,'en'))}</td></tr>`;}).join('')}</tbody></table></div><button class="btn btn-ghost btn-sm" onclick="tw5CopyAll()">📋 ${L('সব কপি','Copy all')}</button>`;
  };
  window.tw5CopyAll=function(){
    const t=($('tw5T')||{}).value||'';const out=t.split(/\n/).map(x=>x.trim()).filter(Boolean).slice(0,100).map(l=>{const v=twParse(l);return isNaN(v)?l:'৳'+grp(v)+'/- — '+takaWords(v);}).join('\n');cp(out);
  };
  function extra(){
    const b=asBody('takawords');if(!b)return;const i=$('twIn');
    if(i){i.type='text';i.setAttribute('inputmode','decimal');i.placeholder=L('অঙ্ক লিখুন — ১২,৪৫০.৫০ বা 12k বা ২.৫ লাখ','Type an amount — 12,450.50, 12k, 2.5 lakh');i.removeAttribute('step');}
    if(!$('tw5')){
      const w=document.createElement('div');w.id='tw5';w.className='tw5';
      w.innerHTML=`<div class="tw5-q"><button class="btn btn-ghost btn-sm" onclick="tw5Q('today')">📅 ${L('আজকের বিক্রি','Today\'s sales')}</button><button class="btn btn-ghost btn-sm" onclick="tw5Q('due')">📒 ${L('মোট বাকি','Total due')}</button></div>
      <details class="tw5-b"><summary>📚 ${L('একসাথে অনেক অঙ্ক (প্রতি লাইনে একটি)','Many amounts at once (one per line)')}</summary><textarea id="tw5T" rows="4" placeholder="5000&#10;১২,৫০০&#10;2.5 লাখ" oninput="tw5Bulk()" aria-label="${L('অঙ্কের তালিকা','Amount list')}"></textarea><div id="tw5O"></div></details>`;
      const out=$('twOut');out.insertAdjacentElement('afterend',w);
    }
  }
  const p=_asPages.find(x=>x.id==='takawords');
  if(p){const o=p.render;p.render=function(box){const r=o.apply(this,arguments);try{extra();twRun();twHist();}catch(e){console.error(e);}return r;};}
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},700);
})();
