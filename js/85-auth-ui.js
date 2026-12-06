/* ══ লগইন/নিবন্ধন UI পলিশ (v70) ══ */
function _auUiInit(){
  const m=$('custAuthModal');if(!m||m.dataset.ui)return;m.dataset.ui=1;m.classList.add('au-modal');
  const box=m.firstElementChild;box.classList.add('au-box');
  const tabs=$('tabLogin').parentElement;tabs.classList.add('au-tabs');
  const nm=(DB.settings&&(DB.settings.shopName||DB.settings.name))||'SuperShop';
  box.insertAdjacentHTML('afterbegin',`<div class="au-head"><button type="button" class="au-x" onclick="closeCustAuth()" aria-label="বন্ধ">✕</button><div class="au-logo">🛒</div><div class="au-title" id="auTitle"></div><div class="au-sub" id="auSub"></div></div>`);
  const pad=tabs.nextElementSibling;pad.classList.add('au-body');
  const lf=$('authLoginForm');
  lf.insertAdjacentHTML('beforeend','<div class="au-perks"><span>🚚 অর্ডার ট্র্যাক</span><span>❤️ উইশলিস্ট</span><span>⚡ দ্রুত চেকআউট</span></div>');
  const sw=(id,t,l)=>{const f=$(id);f.insertAdjacentHTML('beforeend',`<div class="au-switch">${t} <a href="#" onclick="switchAuthTab('${l}');return false">${l==='reg'?'নিবন্ধন করুন':'লগইন করুন'}</a></div>`);};
  sw('authLoginForm','নতুন ক্রেতা?','reg');sw('authRegForm','আগে থেকেই অ্যাকাউন্ট আছে?','login');
  // register: 2-col grid for pass + confirm handled by CSS
  const set=(id,a)=>{const e=$(id);if(e)Object.entries(a).forEach(([k,v])=>e.setAttribute(k,v));};
  set('cLoginId',{inputmode:'email',autocapitalize:'off',autocorrect:'off',spellcheck:'false'});set('cRegPhone',{type:'tel',inputmode:'tel'});set('cRegEmail',{type:'email',inputmode:'email',autocapitalize:'off'});set('cRegName',{autocomplete:'name'});set('cRegPhone',{autocomplete:'tel'});set('cRegAddr',{autocomplete:'street-address'});
  const cancel=box.querySelector('.au-body>.btn-ghost');if(cancel)cancel.style.display='none';
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&m.style.display==='flex')closeCustAuth();});
}
function _auUiTab(t){
  const T=$('auTitle'),S=$('auSub');if(!T)return;
  T.textContent=t==='reg'?'নতুন অ্যাকাউন্ট খুলুন':'আবার স্বাগতম';S.textContent=t==='reg'?'এক মিনিটেই নিবন্ধন — আগের অর্ডারও যুক্ত হবে':'অর্ডার, ট্র্যাকিং ও উইশলিস্ট এক জায়গায়';
  $('tabLogin').classList.toggle('on',t==='login');$('tabReg').classList.toggle('on',t==='reg');
  const b=document.querySelector('.au-body');if(b)b.scrollTop=0;
}
(function(){const o=window.switchAuthTab;window.switchAuthTab=function(t){const r=o.apply(this,arguments);try{_auUiTab(t)}catch(e){console.error(e)}return r;};})();
(function(){const o=window.showCustAuth;window.showCustAuth=function(t){try{_auUiInit()}catch(e){console.error(e)}const r=o.apply(this,arguments);try{_auUiTab(t||'login');setTimeout(()=>{const f=(t==='reg'?$('cRegName'):$('cLoginId'));if(f&&innerWidth>700)f.focus();},50);}catch(e){console.error(e)}return r;};})();
