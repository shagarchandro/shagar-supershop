// ══════════════════════════════════════
//  ♿ অ্যাক্সেসিবিলিটি v187: স্কিপ লিংক, মডাল/কার্টে ফোকাস ট্র্যাপ + Esc + ফোকাস ফেরত,
//     নামহীন বাটন/ফিল্ডে লেবেল, টোস্টে aria-live, ছোট ক্লিক এলাকা বড় করা
// ══════════════════════════════════════
(function(){
  const L=(b,e)=>window.LANG==='en'?e:b;
  const $$=(s,r)=>[...(r||document).querySelectorAll(s)];
  // স্কিপ লিংক
  if(!document.getElementById('a11ySkip')){
    const a=document.createElement('a');a.id='a11ySkip';a.className='a11y-skip';a.href='#shopPanel';a.textContent=L('মূল অংশে যান','Skip to content');
    a.addEventListener('click',e=>{const t=document.querySelector('.panel.active')||document.getElementById('shopPanel');if(t){e.preventDefault();t.setAttribute('tabindex','-1');t.focus({preventScroll:false});}});
    document.body.insertBefore(a,document.body.firstChild);
  }
  // ARIA ভূমিকা
  const ta=document.getElementById('toastArea');if(ta){ta.setAttribute('role','status');ta.setAttribute('aria-live','polite');}
  const mb=document.getElementById('modalBox');if(mb){mb.setAttribute('aria-modal','true');mb.setAttribute('aria-labelledby','modalTitle');}
  const cs=document.getElementById('cartSidebar');if(cs){cs.setAttribute('role','dialog');cs.setAttribute('aria-modal','true');cs.setAttribute('aria-label',L('আপনার কার্ট','Your cart'));}
  // লেবেল
  const MAP={'#notifBtn':['নোটিফিকেশন','Notifications'],'#discInput':['ছাড়ের পরিমাণ','Discount amount'],'#discType':['ছাড়ের ধরন','Discount type'],'#prodCatFilter':['ক্যাটাগরি ফিল্টার','Category filter']};
  function label(){
    Object.keys(MAP).forEach(s=>{const e=document.querySelector(s);if(e&&!e.getAttribute('aria-label')&&!(e.id&&document.querySelector('label[for="'+e.id+'"]')))e.setAttribute('aria-label',L(MAP[s][0],MAP[s][1]));});
    const IC={x:['বন্ধ করুন','Close'],trash:['মুছুন','Delete'],edit:['সম্পাদনা','Edit'],plus:['যোগ করুন','Add'],minus:['কমান','Decrease'],search:['খুঁজুন','Search'],bell:['নোটিফিকেশন','Notifications'],print:['প্রিন্ট','Print'],download:['ডাউনলোড','Download'],calc:['ক্যালকুলেটর','Calculator'],copy:['কপি','Copy'],eye:['দেখুন','View'],refresh:['রিফ্রেশ','Refresh'],settings:['সেটিংস','Settings'],menu:['মেনু','Menu']};
    $$('button:not([aria-label])').forEach(b=>{const svg=b.querySelector('svg[data-ic]');if(!svg) return;const t=[...b.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());if(t) return;const m=IC[svg.getAttribute('data-ic')];if(m)b.setAttribute('aria-label',L(m[0],m[1]));});
    const nb=document.querySelector('button[onclick*="numpadWrap"]:not([aria-label])');if(nb)nb.setAttribute('aria-label',L('নামপ্যাড দেখান/লুকান','Toggle numpad'));
    $$('button:not([aria-label]):not([title])').forEach(b=>{if(b.textContent.trim()||b.querySelector('img[alt]')) return;const t=b.getAttribute('data-tip')||b.getAttribute('data-title');if(t)b.setAttribute('aria-label',t);});
    $$('select:not([aria-label]):not([aria-labelledby])').forEach(s=>{if(s.id&&document.querySelector('label[for="'+s.id+'"]'))return;if(s.closest('label'))return;const o=s.options&&s.options[0];if(o&&o.textContent.trim())s.setAttribute('aria-label',o.textContent.trim());});
    $$('input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([aria-label])').forEach(i=>{if(i.id&&document.querySelector('label[for="'+i.id+'"]'))return;if(i.closest('label'))return;const p=i.getAttribute('placeholder')||i.getAttribute('title');if(p)i.setAttribute('aria-label',p);});
  }
  let tm=0;new MutationObserver(()=>{clearTimeout(tm);tm=setTimeout(label,500);}).observe(document.body,{childList:true,subtree:true});
  setTimeout(label,1500);
  // ফোকাস ম্যানেজমেন্ট
  const FOC='a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
  function visible(e){const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden';}
  let opener=null,active=null;
  function root(){
    const ov=document.getElementById('modalOverlay');
    if(ov&&ov.classList.contains('show')) return document.getElementById('modalBox');
    const c=document.getElementById('cartSidebar');if(c&&c.classList.contains('open')) return c;
    return null;
  }
  function onState(){
    const r=root();
    if(r&&!active){
      active=r;opener=document.activeElement&&document.activeElement!==document.body?document.activeElement:null;
      setTimeout(()=>{if(root()!==r) return;if(r.contains(document.activeElement)) return;const f=$$(FOC,r).filter(visible)[0];if(f)f.focus({preventScroll:true});else{r.setAttribute('tabindex','-1');r.focus({preventScroll:true});}},120);
    }else if(!r&&active){
      active=null;const o=opener;opener=null;if(o&&document.contains(o)&&visible(o)){try{o.focus({preventScroll:true});}catch(e){}}
    }
  }
  ['modalOverlay','cartSidebar'].forEach(id=>{const e=document.getElementById(id);if(e)new MutationObserver(onState).observe(e,{attributes:true,attributeFilter:['class']});});
  document.addEventListener('keydown',e=>{
    const r=root();if(!r) return;
    if(e.key==='Escape'&&!e.defaultPrevented){
      if(r.id==='modalBox'&&typeof closeModal==='function'){closeModal();}
      else if(r.id==='cartSidebar'&&typeof toggleCart==='function'){toggleCart();}
      return;
    }
    if(e.key!=='Tab') return;
    const f=$$(FOC,r).filter(visible);if(!f.length){e.preventDefault();return;}
    const first=f[0],last=f[f.length-1],a=document.activeElement;
    if(!r.contains(a)){e.preventDefault();first.focus();}
    else if(e.shiftKey&&a===first){e.preventDefault();last.focus();}
    else if(!e.shiftKey&&a===last){e.preventDefault();first.focus();}
  });
})();
