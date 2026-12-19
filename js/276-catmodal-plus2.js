/* ══ ক্যাটাগরি সম্পাদনা প্লাস ২ (v252): লাইভ প্রিভিউ (দোকানের চিপ + অ্যাডমিন কার্ড), পণ্য/স্টক/বিক্রির সারাংশ, রঙের প্যালেট, বড় আইকন বাছাই (নির্বাচিত চিহ্নসহ), নাম থেকে আইকন প্রস্তাব, একই নামের লাইভ সতর্কতা, অক্ষর গণনা, লুকালে পণ্যের সতর্কতা, Enter-এ সেভ ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  const M=v=>E(fmt(Math.round(v)).replace(/\.\d+$/,''));
  const PAL=['#e94560','#e67e22','#f1c40f','#2ecc71','#16a085','#3498db','#5c6bc0','#9b59b6','#e84393','#8d6e63','#607d8b','#2d3436'];
  const MORE=['🥦','🍌','🧀','☕','🍜','🧃','🍬','🥫','🧈','🌶️','🧻','🪥','💄','🧸','📚','🔌','💡','🔧','🐾','🎁'];
  const KW=[['ফল|fruit','🍎'],['সবজি|শাক|veg','🥬'],['দুধ|ডেইরি|dairy|milk','🥛'],['রুটি|বেকারি|bakery|bread','🍞'],['মাংস|meat','🥩'],['মাছ|fish','🐟'],['ডিম|egg','🥚'],['চাল|ডাল|rice|grain','🍚'],['মসলা|spice','🌶️'],['পানীয়|drink|juice','🥤'],['বিস্কুট|স্ন্যাক|snack|biscuit','🍪'],['চকলেট|মিষ্টি|sweet|choco','🍫'],['চা|কফি|tea|coffee','☕'],['প্রসাধন|beauty|cosmetic','💄'],['সাবান|soap|ক্লিন|clean','🧼'],['শিশু|baby','👶'],['ওষুধ|medicine|pharma','💊'],['ইলেকট্রনিক|মোবাইল|electronic|mobile','📱'],['পোশাক|কাপড়|cloth|fashion','👕'],['স্টেশনারি|stationery','✏️'],['পোষা|pet','🐾'],['খেলনা|toy','🧸'],['বই|book','📚']];
  const cnt=(id)=>DB.products.filter(p=>p.cat===id);
  function stats(id){
    const P=cnt(id),ids=new Set(P.map(p=>p.id)),from=Date.now()-30*864e5;let r=0;
    (DB.sales||[]).forEach(s=>{if(s.status==='Cancelled'||new Date(s.time||s.date)<from)return;(s.items||[]).forEach(i=>{if(ids.has(i.productId))r+=(+i.price||0)*(+i.qty||0);});});
    return {n:P.length,sv:P.reduce((a,p)=>a+(+p.price||0)*(+p.stock||0),0),r};
  }
  function build(id){
    const name=$('mc_name');if(!name||$('ceyPv'))return;
    const root=name.closest('.form-group').parentNode,c=id?DB.cats.find(x=>x.id===id):null,S=id?stats(id):null;
    root.classList.add('cey-form');
    const pv=document.createElement('div');pv.id='ceyPv';pv.className='cey-pv';
    pv.innerHTML=`<div class="cey-lb">${L('প্রিভিউ','Preview')}</div><div class="cey-row"><span class="cey-chip" id="ceyChip"><i id="ceyChipI"></i><b id="ceyChipN" data-no-i18n></b></span><div class="cey-card" id="ceyCard"><span class="cey-av" id="ceyAv"></span><div class="cey-tx"><b id="ceyCN" data-no-i18n></b><small id="ceyCD" data-no-i18n></small></div></div></div>
    ${S?`<div class="cey-st" data-no-i18n><span>📦 ${N(S.n)}${L('টি পণ্য',' products')}</span><span>💰 ${L('স্টক মূল্য ','stock value ')}${M(S.sv)}</span><span>📈 ${L('৩০ দিনে বিক্রি ','30-day sales ')}${M(S.r)}</span></div>`:''}`;
    root.insertAdjacentElement('afterbegin',pv);
    // নাম: গণনা, ডুপ্লিকেট সতর্কতা, আইকন প্রস্তাব
    name.maxLength=40;name.insertAdjacentHTML('afterend',`<div class="cey-hint"><span id="ceyWarn" class="cey-warn"></span><span id="ceySug"></span><small id="ceyCnt" data-no-i18n></small></div>`);
    // রঙ প্যালেট
    const col=$('mc_color');if(col){const sw=document.createElement('div');sw.id='ceyPal';sw.className='cey-pal';sw.innerHTML=PAL.map(c=>`<button type="button" style="background:${c}" data-c="${c}" aria-label="${c}"></button>`).join('');col.insertAdjacentElement('afterend',sw);
      sw.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;col.value=b.dataset.c;sync();});}
    // আরও আইকন
    const ic=$('cmIcons');if(ic){ic.insertAdjacentHTML('beforeend',MORE.map(e=>`<button type="button" aria-label="${e}" onclick="$('mc_icon').value='${e}';$('mc_icon').dispatchEvent(new Event('input'))">${e}</button>`).join(''));
      ic.addEventListener('click',()=>setTimeout(sync,0));}
    // বিবরণ গণনা + লুকানোর সতর্কতা
    const d=$('mc_desc');if(d){d.maxLength=80;d.insertAdjacentHTML('afterend','<small class="cey-cnt" id="ceyDc" data-no-i18n></small>');}
    const sh=$('mc_show');if(sh)sh.closest('label').insertAdjacentHTML('afterend','<div class="cey-warn2" id="ceyHide" hidden></div>');
    ['mc_name','mc_icon','mc_color','mc_desc'].forEach(k=>{const e=$(k);if(e)e.addEventListener('input',sync);});
    if(sh)sh.addEventListener('change',sync);
    name.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const b=document.querySelector('.modal .btn-primary');if(b)b.click();}});
    function sync(){
      const nm=(name.value||'').trim(),icon=($('mc_icon').value||'🏷️').trim()||'🏷️',color=(col&&col.value)||'#e94560',desc=d?d.value.trim():'';
      const set=(i,t)=>{const x=$(i);if(x)x.textContent=t;};
      const tint=color+'22';$('ceyChipI').textContent=icon;$('ceyChipI').style.background=tint;set('ceyChipN',nm||L('ক্যাটাগরির নাম','Category name'));
      $('ceyAv').textContent=icon;$('ceyAv').style.background=color;set('ceyCN',nm||L('ক্যাটাগরির নাম','Category name'));set('ceyCD',desc||L('বিবরণ নেই','No description'));
      $('ceyChip').style.borderColor=color;$('ceyCard').style.borderLeftColor=color;
      document.querySelectorAll('#ceyPal button').forEach(b=>b.classList.toggle('on',b.dataset.c.toLowerCase()===color.toLowerCase()));
      document.querySelectorAll('#cmIcons button').forEach(b=>b.classList.toggle('on',b.textContent.trim()===icon));
      set('ceyCnt',N(nm.length)+'/'+N(40));const dc=$('ceyDc');if(dc)dc.textContent=N(desc.length)+'/'+N(80);
      const dup=nm&&DB.cats.some(x=>x.name.toLowerCase()===nm.toLowerCase()&&x.id!==id);set('ceyWarn',dup?'⚠ '+L('এই নামে আরেকটি ক্যাটাগরি আছে','Another category has this name'):'');
      const sug=$('ceySug');sug.innerHTML='';
      if(nm&&(!c||true)){const k=KW.find(([re])=>new RegExp(re,'i').test(nm));if(k&&k[1]!==icon){sug.innerHTML=`<button type="button" class="cey-sg">💡 ${k[1]} ${L('আইকন ব্যবহার করুন','use this icon')}</button>`;sug.firstChild.onclick=()=>{$('mc_icon').value=k[1];sync();};}}
      const hid=$('ceyHide');if(hid&&sh){const n=id?cnt(id).length:0;hid.hidden=sh.checked||!n;hid.textContent='🙈 '+L('লুকালে এই ক্যাটাগরির '+N(n)+'টি পণ্যও দোকানে দেখাবে না।','Hiding also hides its '+n+' products from the shop.');}
    }
    sync();
  }
  const o=window.openCatModal;
  if(typeof o==='function')window.openCatModal=function(id){const r=o.apply(this,arguments);try{build(id||'');}catch(e){console.error(e);}return r;};
})();
