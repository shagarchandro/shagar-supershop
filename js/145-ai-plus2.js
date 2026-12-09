/* ══ AI সহকারী প্লাস ২ (v118): একনজরে স্ট্রিপ, শুরুর কার্ড, ফলো-আপ চিপ, উত্তরের ধরন, ডেটা প্রিভিউ, নতুন চ্যাট ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const SK='ss_ai_style';
  const STY=[['short',L('সংক্ষিপ্ত','Short'),'উত্তর সংক্ষেপে, সর্বোচ্চ ৫-৬ লাইনে দাও।'],['normal',L('স্বাভাবিক','Normal'),''],['deep',L('বিস্তারিত','Detailed'),'উত্তর বিস্তারিত দাও: কারণ, হিসাব ও ধাপে ধাপে করণীয়সহ।']];
  const style=()=>_asLS?_asLS(SK,'normal'):'normal';
  const getStyle=()=>{try{return JSON.parse(localStorage.getItem(SK))||'normal';}catch(e){return 'normal';}};

  // ── উত্তরের ধরন: ডেটা প্রসঙ্গে নির্দেশনা যোগ ──
  const oc=window._ayContext;
  if(typeof oc==='function')window._ayContext=function(){let c=oc.apply(this,arguments);try{const s=STY.find(x=>x[0]===getStyle());if(s&&s[2])c+='\n[নির্দেশনা] '+s[2];}catch(e){}return c;};
  window.aySty=function(v){try{localStorage.setItem(SK,JSON.stringify(v));}catch(e){}paint();};

  // ── ফলো-আপ চিপ (শুধু শেষ উত্তরে দেখায়) ──
  const FU=[['🔍 '+L('আরও বিস্তারিত','More detail'),'আরও বিস্তারিত ব্যাখ্যা করো'],['📝 '+L('সংক্ষেপে','Summarise'),'এটি ৩ লাইনে সারসংক্ষেপ করো'],['✅ '+L('এখন কী করব?','What now?'),'এখন আমার ঠিক কী কী করা উচিত? ধাপে ধাপে বলো'],['📊 '+L('টেবিলে দাও','As a table'),'এই তথ্য একটি টেবিলে সাজিয়ে দাও']];
  const oa=window._ayActs;
  if(typeof oa==='function')window._ayActs=function(){return oa.apply(this,arguments)+`<div class="ay-fu" role="group" aria-label="${L('পরের প্রশ্ন','Follow-ups')}">${FU.map(([t,q])=>`<button type="button" onclick="askAI(decodeURIComponent('${encodeURIComponent(q)}'))">${t}</button>`).join('')}</div>`;};

  // ── ডেটা প্রিভিউ ──
  window.ayPeek=function(){
    let c='';try{c=_ayContext();}catch(e){c=String(e);}
    openModal('👁️ '+L('AI যে ডেটা দেখে','Data the AI sees'),`<p class="pf-n">${L('প্রতিটি প্রশ্নের সাথে শুধু নিচের সারসংক্ষেপ Anthropic-এ যায়। কাস্টমারের ফোন নম্বর, ঠিকানা বা পাসওয়ার্ড যায় না। ডেটার পরিধি ওপরের চিপ দিয়ে ঠিক করুন।','Only this summary is sent to Anthropic with each question — no customer phone numbers, addresses or passwords. Choose what is included with the scope chips.')}</p><pre class="ayx-peek" data-no-i18n>${_esc(c)}</pre>`,`<button class="btn btn-ghost" onclick="navigator.clipboard&&navigator.clipboard.writeText(document.querySelector('.ayx-peek').innerText);toast('📋','success')">📋 ${L('কপি','Copy')}</button><button class="btn btn-primary" onclick="closeModal()">${L('ঠিক আছে','OK')}</button>`);
  };
  window.ayNew=function(){const go=()=>{try{clearAiConversation();}catch(e){}paint();};if(typeof _aiDisplayLog!=='undefined'&&_aiDisplayLog.length)confirm2(L('বর্তমান কথোপকথন মুছে নতুন শুরু করবেন?','Clear this chat and start a new one?'),go,L('হ্যাঁ','Yes'),'btn-warn');else go();};

  // ── একনজরে স্ট্রিপ + শুরুর কার্ড + ধরন ──
  function kpis(){
    const t=today();let sum=0,n=0;(DB.sales||[]).forEach(s=>{if(localDate(s.time)===t){sum+=+s.total||0;n++;}});
    let low=0;try{low=DB.products.filter(isLowOrOutStock).length;}catch(e){}
    let due=0;try{due=getDueSales().reduce((a,x)=>a+(+x.dueAmount||0),0);}catch(e){}
    const pend=(DB.orders||[]).filter(o=>o.status==='Pending').length;
    return [['💰',L('আজকের বিক্রি','Today'),_money?_money(sum):fmt(sum),n+' '+L('বিল','bills'),''],['📦',L('কম স্টক','Low stock'),low,L('পণ্য','items'),low?'w':''],['📒',L('মোট বাকি','Dues'),_money?_money(due):fmt(due),'',due?'w':''],['🛒',L('পেন্ডিং অর্ডার','Pending'),pend,'',pend?'w':'']];
  }
  const STARTS=[['☀️',L('আজকের ব্রিফিং','Today\'s briefing'),'আজকের ব্রিফিং দাও: আজকের বিক্রয়, গতকালের সাথে তুলনা, আর আজ কী কী করা জরুরি'],['🔁',L('রিঅর্ডার তালিকা','Reorder list'),'কম স্টকের পণ্যগুলোর মধ্যে কোনগুলো আগে রিঅর্ডার করা উচিত এবং কতটা?'],['📒',L('বাকি আদায়','Collect dues'),'বাকি পড়ে থাকা বিলগুলো আদায়ের জন্য কী করা উচিত?'],['💡',L('বিক্রি বাড়ানোর আইডিয়া','Sales ideas'),'আমার ডেটা দেখে এই সপ্তাহে বিক্রি বাড়ানোর ৩টি বাস্তব আইডিয়া দাও']];
  function paint(){
    const page=$('page-ai');if(!page)return;
    let h=$('ayxHero');if(!h){const hd=page.querySelector('.page-header');if(!hd)return;h=document.createElement('div');h.id='ayxHero';hd.insertAdjacentElement('afterend',h);}
    const st=getStyle();
    h.innerHTML=`<div class="ayx-kp">${kpis().map(([i,l,v,s,c])=>`<div class="ayx-k ${c}"><span aria-hidden="true">${i}</span><div><small>${l}</small><b data-no-i18n>${v}</b>${s?`<em>${s}</em>`:''}</div></div>`).join('')}</div>
    <div class="ayx-bar"><div class="ayx-sty" role="group" aria-label="${L('উত্তরের ধরন','Answer style')}"><small>${L('উত্তর','Answer')}:</small>${STY.map(([k,l])=>`<button type="button" class="${st===k?'on':''}" aria-pressed="${st===k}" onclick="aySty('${k}')">${l}</button>`).join('')}</div><div class="ayx-tl"><button type="button" class="btn btn-ghost btn-sm" onclick="ayPeek()">👁️ ${L('ডেটা প্রিভিউ','Data preview')}</button><button type="button" class="btn btn-ghost btn-sm" onclick="ayNew()">✨ ${L('নতুন চ্যাট','New chat')}</button></div></div>`;
    const conv=$('aiConversation');if(conv){let e=$('ayxStart');const empty=!conv.querySelector('.ay-u,.ay-a');
      if(empty&&!e){e=document.createElement('div');e.id='ayxStart';e.className='ayx-start';e.innerHTML=`<div class="ayx-wel"><span aria-hidden="true">🤖</span><div><b>${L('আপনার দোকানের সহকারী','Your shop assistant')}</b><small>${L('আপনার বিক্রি, স্টক ও বাকির ডেটা দেখে পরামর্শ দেয়। নিচের একটি দিয়ে শুরু করুন বা নিজের প্রশ্ন লিখুন।','Reads your sales, stock and dues and gives advice. Start with one below or type your own question.')}</small></div></div><div class="ayx-sg">${STARTS.map(([i,t,q])=>`<button type="button" onclick="askAI(decodeURIComponent('${encodeURIComponent(q)}'))"><span>${i}</span><b>${t}</b></button>`).join('')}</div>`;conv.insertAdjacentElement('beforebegin',e);}
      else if(!empty&&e)e.remove();}
  }
  const os=window.showPage;window.showPage=function(id){const r=os.apply(this,arguments);if(id==='ai')setTimeout(paint,120);return r;};
  // নতুন বাবল এলে স্টার্ট কার্ড সরানো
  const wait=setInterval(()=>{const c=$('aiConversation');if(!c)return;clearInterval(wait);try{new MutationObserver(()=>paint()).observe(c,{childList:true});}catch(e){}paint();},500);
  if(window.I18N_EN){Object.assign(window.I18N_EN,{"AI সহকারী":"AI Assistant"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
})();
