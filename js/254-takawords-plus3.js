/* ══ টাকা কথায় পলিশ (v230): চেক-স্টাইল প্রিভিউ, ভাষা বাছাই, অঙ্কের ভাঙন (কোটি/লক্ষ/হাজার…), দ্রুত অঙ্ক, মুছুন, 🔊 পড়ে শোনান ══ */
(function(){
  'use strict';
  const reg=(typeof _asPages!=='undefined')&&_asPages.find(x=>x.id==='takawords');
  const o=window.twRun;if(!reg||typeof o!=='function')return;
  const L=(b,e)=>window.LANG==='en'?e:b;
  const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const bnN=n=>(typeof _asBn==='function'?_asBn(n):String(n));
  const grp=v=>(+v).toLocaleString('en-IN',{minimumFractionDigits:Number.isInteger(+v)?0:2,maximumFractionDigits:2});
  const st={lang:'bn'};
  window.twxLang=function(k){st.lang=k;twRun();};
  window.twxSet=function(v){const i=$('twIn');if(!i)return;i.value=v;twRun();i.focus();};
  window.twxClear=function(){const i=$('twIn');if(!i)return;i.value='';twRun();i.focus();};
  window.twxSpeak=function(){
    const v=twParse(($('twIn')||{}).value||'');if(isNaN(v))return;
    if(!('speechSynthesis' in window)){toast(L('এই ব্রাউজারে সাপোর্ট নেই','Not supported in this browser'),'warn');return;}
    const bn=st.lang!=='en',u=new SpeechSynthesisUtterance(bn?takaWords(v):takaWords(v,'en'));u.lang=bn?'bn-BD':'en-US';u.rate=.9;
    speechSynthesis.cancel();speechSynthesis.speak(u);
  };
  function parts(v){
    let n=Math.floor(Math.abs(v));const out=[];
    [[1e7,L('কোটি','Crore')],[1e5,L('লক্ষ','Lakh')],[1e3,L('হাজার','Thousand')],[100,L('শত','Hundred')],[1,L('টাকা','Taka')]].forEach(([u,l])=>{const k=Math.floor(n/u);n%=u;if(k)out.push([k,l]);});
    const ps=Math.round((Math.abs(v)-Math.floor(Math.abs(v)))*100);if(ps)out.push([ps,L('পয়সা','Paisa')]);
    return out;
  }
  function hero(o2){
    const raw=($('twIn')||{}).value;if(raw===''||raw==null)return;
    const v=twParse(raw);if(isNaN(v)||Math.abs(v)>=1e12)return;
    const bn=takaWords(v),en=takaWords(v,'en'),words=st.lang==='en'?en:st.lang==='both'?bn+'\n'+en:bn;
    const dt=(typeof today==='function'?today():new Date().toISOString().slice(0,10)).split('-').reverse().join('/');
    const w=document.createElement('div');w.className='twx-hero';
    w.innerHTML=`<div class="twx-seg" role="group" aria-label="${L('ভাষা','Language')}">${[['bn','বাংলা'],['en','English'],['both',L('দুটোই','Both')]].map(([k,t])=>`<button type="button" class="${st.lang===k?'on':''}" aria-pressed="${st.lang===k}" onclick="twxLang('${k}')" data-no-i18n>${t}</button>`).join('')}</div>
      <div class="twx-chq" data-no-i18n>
        <div class="twx-top"><span>${L('তারিখ','Date')}: <b>${E(dt)}</b></span><span class="twx-box">৳ ${E(grp(v))}/-</span></div>
        <div class="twx-line"><small>${L('কথায়','In words')}</small><p>${E(words).replace(/\n/g,'<br>')}</p></div>
        <div class="twx-parts">${parts(v).map(([k,l])=>`<span><b>${E(window.LANG==='en'?String(k):bnN(k))}</b>${E(l)}</span>`).join('')}</div>
      </div>
      <div class="twx-act"><button type="button" class="btn btn-primary btn-sm" onclick="twCopy('${st.lang==='en'?'enfull':'full'}')">📋 ${L('অঙ্কসহ কপি','Copy with figures')}</button>
        <button type="button" class="btn btn-ghost btn-sm" onclick="twCopy('${st.lang==='en'?'en':'bn'}')">📋 ${L('শুধু কথায়','Words only')}</button>
        <button type="button" class="btn btn-ghost btn-sm" onclick="twxSpeak()">🔊 ${L('পড়ে শোনান','Read aloud')}</button></div>`;
    o2.insertAdjacentElement('afterbegin',w);
  }
  window.twRun=function(){
    const r=o.apply(this,arguments);
    try{const out=$('twOut');if(out){out.querySelector('.twx-hero')?.remove();hero(out);}}catch(e){console.error(e);}
    return r;
  };
  function chips(){
    const i=$('twIn');if(!i||document.getElementById('twxQ'))return;
    const wrap=i.closest('.tw-in')||i.parentNode;
    const q=document.createElement('div');q.id='twxQ';q.className='twx-q';
    q.innerHTML=[500,1000,5000,10000,50000,100000].map(n=>`<button type="button" onclick="twxSet(${n})" data-no-i18n>${E(window.LANG==='en'?grp(n):bnN(grp(n)))}</button>`).join('')+`<button type="button" class="clr" onclick="twxClear()" aria-label="${L('মুছুন','Clear')}">✕ ${L('মুছুন','Clear')}</button>`;
    wrap.insertAdjacentElement('afterend',q);
  }
  const rr=reg.render;
  reg.render=function(box){const r=rr.apply(this,arguments);try{chips();twRun();}catch(e){console.error(e);}return r;};
})();
