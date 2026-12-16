/* ══ সাধারণ প্রশ্ন (স্টোর) v219: সার্চ, সব খুলুন/বন্ধ, "কাজে লেগেছে?", উত্তর না পেলে যোগাযোগ ══ */
(function(){
  'use strict';
  const L=(b,e)=>window.LANG==='en'?e:b;
  const E=s=>_esc(String(s==null?'':s));
  const VK='ss_faq_votes';
  let sig='',Q='';
  const votes=()=>{try{return JSON.parse(localStorage.getItem(VK)||'{}')||{};}catch(e){return {};}};
  const bn=n=>window.LANG==='en'?String(n):String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
  const norm=s=>String(s||'').toLowerCase();

  function contact(){
    const s=(DB&&DB.settings)||{};let h='';
    try{
      if(s.whatsapp)h+=`<a class="fq-b w" href="https://wa.me/${E(waNumber(s.whatsapp))}" target="_blank" rel="noopener">💬 ${L('WhatsApp-এ জিজ্ঞেস করুন','Ask on WhatsApp')}</a>`;
      if(s.phone)h+=`<a class="fq-b" href="tel:${E(String(s.phone).replace(/[^0-9+]/g,''))}">📞 ${L('ফোন করুন','Call us')}</a>`;
    }catch(e){}
    return h;
  }
  function rows(list){
    const v=votes();
    return list.map(({f,i})=>{const vv=v[i];
      return `<details class="fq-i" data-i="${i}"><summary><i class="fq-n" aria-hidden="true">${bn(i+1)}</i><span data-no-i18n>${E(f.q)}</span></summary>
      <div class="fq-a"><p data-no-i18n>${E(f.a)}</p>
      <div class="fq-v" role="group" aria-label="${L('উত্তরটি কি কাজে লেগেছে?','Was this helpful?')}"><small>${L('উত্তরটি কি কাজে লেগেছে?','Was this helpful?')}</small>
        <button type="button" class="${vv==='y'?'on':''}" data-i="${i}" data-v="y" onclick="fqVote(this)" aria-pressed="${vv==='y'}">👍 ${L('হ্যাঁ','Yes')}</button>
        <button type="button" class="${vv==='n'?'on':''}" data-i="${i}" data-v="n" onclick="fqVote(this)" aria-pressed="${vv==='n'}">👎 ${L('না','No')}</button>
        ${vv==='n'&&contact()?`<span class="fq-h">${L('আমাদের সরাসরি জিজ্ঞেস করুন ↓','Ask us directly ↓')}</span>`:''}</div></div></details>`;}).join('');
  }
  function filter(){
    const q=norm(Q).trim(),all=sfFaqs().map((f,i)=>({f,i}));
    const list=q?all.filter(({f})=>norm(f.q).includes(q)||norm(f.a).includes(q)):all;
    const box=document.getElementById('fqList'),no=document.getElementById('fqNo'),cnt=document.getElementById('fqCnt');
    if(!box)return;
    box.innerHTML=rows(list);
    if(!q&&list[0])box.querySelector('details').open=true;
    if(no)no.hidden=list.length>0;
    if(cnt)cnt.textContent=q?L(`${list.length}টি ফলাফল`,`${list.length} result(s)`):'';
    const tg=document.getElementById('fqTog');if(tg)tg.hidden=!list.length;
    syncTog();
  }
  function syncTog(){
    const d=[...document.querySelectorAll('#fqList details')],tg=document.getElementById('fqTog');if(!tg||!d.length)return;
    const all=d.every(x=>x.open);tg.textContent=all?L('সব বন্ধ করুন','Collapse all'):L('সব খুলুন','Expand all');tg.dataset.open=all?'1':'0';
  }
  window.fqSearch=function(v){Q=v||'';filter();};
  window.fqToggleAll=function(){const open=document.getElementById('fqTog').dataset.open!=='1';document.querySelectorAll('#fqList details').forEach(d=>d.open=open);syncTog();};
  window.fqVote=function(b){const v=votes(),i=b.dataset.i;v[i]=v[i]===b.dataset.v?undefined:b.dataset.v;try{localStorage.setItem(VK,JSON.stringify(v));}catch(e){}
    const open=[...document.querySelectorAll('#fqList details[open]')].map(d=>d.dataset.i);filter();document.querySelectorAll('#fqList details').forEach(d=>{d.open=open.includes(d.dataset.i);});syncTog();
    if(v[i]==='y'&&typeof toast==='function')toast(L('ধন্যবাদ! 😊','Thanks! 😊'),'success');};

  window.renderFaq=function(){
    const el=document.getElementById('faqWrap');if(!el)return;
    const s=JSON.stringify([sfFaqs(),window.LANG,contact()]);if(s===sig&&el.querySelector('#fqList'))return;sig=s;
    const n=sfFaqs().length,c=contact();
    el.innerHTML=`<div class="fq-head"><div><h2 id="faqTitle">${L('সাধারণ প্রশ্ন','Common questions')}</h2><p>${L('আপনার প্রশ্নের উত্তর এখানেই পেয়ে যেতে পারেন','You may find your answer right here')}</p></div>
      <button type="button" class="fq-tog" id="fqTog" onclick="fqToggleAll()" data-open="0">${L('সব খুলুন','Expand all')}</button></div>
      ${n>=4?`<div class="fq-s"><span aria-hidden="true">🔎</span><input id="fqQ" type="search" value="${E(Q)}" placeholder="${L('প্রশ্ন খুঁজুন…','Search questions…')}" aria-label="${L('প্রশ্ন খুঁজুন','Search questions')}" oninput="fqSearch(this.value)" data-no-i18n><small id="fqCnt" aria-live="polite"></small></div>`:''}
      <div class="fq-list" id="fqList"></div>
      <div class="fq-no" id="fqNo" hidden><span aria-hidden="true">🤔</span><b>${L('এই নামে কোনো প্রশ্ন পাওয়া যায়নি','No matching question found')}</b><small>${L('অন্য শব্দে খুঁজুন, অথবা সরাসরি আমাদের জিজ্ঞেস করুন।','Try other words, or ask us directly.')}</small></div>
      ${c?`<div class="fq-help"><div><b>${L('উত্তর পাননি?','Didn\'t find your answer?')}</b><small>${L('আমরা সাহায্য করতে প্রস্তুত।','We are happy to help.')}</small></div><div class="fq-hb">${c}</div></div>`:''}`;
    filter();
    const list=document.getElementById('fqList');if(list)list.addEventListener('toggle',syncTog,true);
  };
  try{if(document.getElementById('faqWrap'))renderFaq();}catch(e){console.error(e);}
})();
