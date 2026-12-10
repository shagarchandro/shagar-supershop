/* ══ সাইডবার স্থির স্ক্রল (v119): ক্লিকে সাইডবার লাফ দেবে না; স্ক্রল-ছায়া ও সক্রিয় আইটেমের সুন্দর চিহ্ন ══ */
(function(){
  const sb=()=>$('sidebar');
  let ref=null,userAt=0;
  const rel=b=>{const s=sb();return b.getBoundingClientRect().top-s.getBoundingClientRect().top;};
  function arm(e){
    const s=sb();if(!s)return;const b=e.target.closest&&e.target.closest('.sidebar-item,.sidebar-label');
    if(!b||!s.contains(b))return;
    ref={b,top:rel(b),t:Date.now(),st:s.scrollTop};
    [0,60,160,350,700].forEach(ms=>setTimeout(fix,ms));
  }
  function fix(){
    const s=sb();if(!s||!ref)return;
    if(userAt>ref.t){return;}               // ব্যবহারকারী নিজে স্ক্রল করেছে — হাত দেব না
    if(Date.now()-ref.t>1200){ref=null;return;}
    let b=ref.b;if(!b.isConnected){const id=(ref.b.getAttribute&&ref.b.getAttribute('onclick'))||'';b=id?[...s.querySelectorAll('.sidebar-item')].find(x=>x.getAttribute('onclick')===id&&!x.closest('#sbpTop,.sbp-top')):null;}
    if(!b||b.offsetParent===null)return;
    const d=rel(b)-ref.top;if(Math.abs(d)>2)s.scrollTop+=d;
  }
  function bind(){
    const s=sb();if(!s||s.dataset.stable)return;s.dataset.stable=1;
    s.addEventListener('click',arm,true);
    ['wheel','touchmove','keydown','pointerdown'].forEach(ev=>s.addEventListener(ev,e=>{if(ev==='pointerdown'||ev==='keydown'){ if(ev==='keydown'&&!['ArrowUp','ArrowDown','PageUp','PageDown','Home','End'].includes(e.key))return; if(ev==='pointerdown'&&!(e.target===s))return; } userAt=Date.now();},{passive:true,capture:true}));
    // স্ক্রল ছায়া
    const sh=()=>{s.classList.toggle('sbs-top',s.scrollTop>6);s.classList.toggle('sbs-bot',s.scrollTop+s.clientHeight<s.scrollHeight-6);};
    s.addEventListener('scroll',sh,{passive:true});sh();setTimeout(sh,800);setTimeout(sh,2500);
    try{new ResizeObserver(sh).observe(s);}catch(e){}
  }
  bind();setTimeout(bind,800);setTimeout(bind,3000);
})();
