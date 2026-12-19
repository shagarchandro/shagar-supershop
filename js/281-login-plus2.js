/* v258 — Admin login: greeting + live clock, last-login info, field icons, attempts dots, error shake */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=s=>en()?String(s):String(s).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
  let timer=null;
  function greet(){const h=new Date().getHours();return h<5?L('শুভ রাত্রি','Good night'):h<12?L('শুভ সকাল','Good morning'):h<16?L('শুভ দুপুর','Good afternoon'):h<19?L('শুভ বিকেল','Good evening'):L('শুভ সন্ধ্যা','Good evening');}
  function tick(){
    const c=document.getElementById('lgyClock');if(!c)return;
    const d=new Date(),loc=en()?'en-GB':'bn-BD';
    document.getElementById('lgyGreet').textContent=greet();
    c.textContent=d.toLocaleTimeString(loc,{hour:'2-digit',minute:'2-digit'});
    document.getElementById('lgyDate').textContent=d.toLocaleDateString(loc,{weekday:'long',day:'numeric',month:'long'});
  }
  function lastLogin(){
    const a=(DB.actLog||[]).find(l=>/Owner লগইন|স্টাফ লগইন/.test(l.title||''));
    const el=document.getElementById('lgyLast');if(!el)return;
    if(!a){el.textContent='';el.hidden=true;return;}
    const t=new Date(a.time);
    el.hidden=false;
    el.textContent='🔐 '+L('সর্বশেষ প্রবেশ: ','Last sign-in: ')+t.toLocaleString(en()?'en-GB':'bn-BD',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
  }
  function attempts(){
    const el=document.getElementById('lgyTry');if(!el)return;
    let n=0;try{n=(JSON.parse(localStorage.getItem('ss_login_lock')||'{}').n||0)%5;}catch(e){}
    if(!n){el.hidden=true;return;}
    el.hidden=false;
    el.innerHTML='<span>'+L('ভুল চেষ্টা','Failed tries')+'</span>'+[1,2,3,4,5].map(i=>'<i class="'+(i<=n?'on':'')+'"></i>').join('')+'<b data-no-i18n>'+N(5-n)+L(' বাকি',' left')+'</b>';
  }
  function build(){
    const brand=document.querySelector('#loginOverlay .login-brand');
    if(!brand||document.getElementById('lgyBox'))return;
    const box=document.createElement('div');box.id='lgyBox';box.className='lgy-box';
    box.innerHTML='<div id="lgyGreet" class="lgy-greet" data-no-i18n></div><div id="lgyClock" class="lgy-clock" data-no-i18n></div><div id="lgyDate" class="lgy-date" data-no-i18n></div><div id="lgyLast" class="lgy-last" data-no-i18n hidden></div>';
    brand.appendChild(box);
    ['<i class="lgy-b1"></i>','<i class="lgy-b2"></i>','<i class="lgy-b3"></i>'].forEach(h=>brand.insertAdjacentHTML('afterbegin',h));
    // field icons
    const set=(inputId,ic)=>{const i=document.getElementById(inputId);if(!i)return;let w=i.parentNode;
      if(!w.classList.contains('pass-wrap')){w=document.createElement('div');w.className='lgy-w';i.parentNode.insertBefore(w,i);w.appendChild(i);}
      const s=document.createElement('span');s.className='lgy-ic';s.setAttribute('aria-hidden','true');s.textContent=ic;w.insertBefore(s,i);};
    set('loginUser','👤');set('loginPass','🔒');
    const cw=document.getElementById('capsWarn');
    if(cw){const t=document.createElement('div');t.id='lgyTry';t.className='lgy-try';t.hidden=true;cw.after(t);}
    document.getElementById('loginUser').addEventListener('input',()=>{const e=document.getElementById('loginErr');if(e)e.style.display='none';});
    document.getElementById('loginPass').addEventListener('input',()=>{const e=document.getElementById('loginErr');if(e)e.style.display='none';});
  }
  const so=window.showAdminLogin;
  if(typeof so==='function')window.showAdminLogin=function(){
    const r=so.apply(this,arguments);
    try{build();tick();lastLogin();attempts();clearInterval(timer);timer=setInterval(()=>{const o=document.getElementById('loginOverlay');if(!o||!o.classList.contains('show')){clearInterval(timer);return;}tick();},15000);}catch(e){console.error(e);}
    return r;
  };
  const se=window._showLoginError;
  if(typeof se==='function')window._showLoginError=function(){
    const r=se.apply(this,arguments);
    try{attempts();const b=document.querySelector('#loginOverlay .login-box');if(b){b.classList.remove('lgy-shake');void b.offsetWidth;b.classList.add('lgy-shake');}}catch(e){}
    return r;
  };
  const cl=window.closeLogin;
  if(typeof cl==='function')window.closeLogin=function(){clearInterval(timer);return cl.apply(this,arguments);};
})();
