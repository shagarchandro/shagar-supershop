/* ══ ওয়ার্নিং প্লাস (v212): সুন্দর কনফার্ম (ধরন অনুযায়ী অ্যানিমেশন, রিসাইকেল বিনের তথ্য, বড় ঝুঁকিতে "বুঝেছি" টিক), নতুন promptBox (ব্রাউজারের prompt-এর বদলে) ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_esc(String(s==null?'':s));
  const MASS=/ডেটা.*মুছ|মুছ.*ডেটা|রিসেট|ফ্যাক্টরি|সম্পূর্ণ মুছ|সবকিছু|সব তথ্য|Reset|Erase all|Delete all data/i;

  /* ── promptBox(শিরোনাম, কলব্যাক(মান), {def, ph, required, okText, icon, multiline}) ── */
  window.promptBox=function(title,cb,o){
    o=o||{};window._pbCb=cb;
    const f=o.multiline?`<textarea id="pbIn" class="cf-in" rows="3" maxlength="300" placeholder="${E(o.ph||'')}" aria-label="${E(title)}">${E(o.def||'')}</textarea>`
      :`<input id="pbIn" class="cf-in" type="text" maxlength="80" value="${E(o.def||'')}" placeholder="${E(o.ph||'')}" autocomplete="off" aria-label="${E(title)}" onkeydown="if(event.key==='Enter')pbOk()">`;
    openModal(title,`<div class="cf-warn pb"><div class="cf-ic" aria-hidden="true">${o.icon||'✏️'}</div><div class="cf-title">${E(title)}</div>${f}<div class="cf-err" id="pbErr" role="alert">${L('নামটি লিখতে হবে','This field is required')}</div></div>`,
      `<button class="btn btn-primary" id="cfOk" onclick="pbOk()">${E(o.okText||L('ঠিক আছে','OK'))}</button><button class="btn btn-ghost" id="cfNo" onclick="closeModal()">${L('বাতিল','Cancel')}</button>`);
    const box=$('modalBox');box.classList.add('cf-modal');box.setAttribute('role','dialog');window._pbReq=!!o.required;
    setTimeout(()=>{const i=$('pbIn');if(i){i.focus();i.select&&i.select();}},80);
  };
  window.pbOk=function(){
    const i=$('pbIn'),v=((i&&i.value)||'').trim();
    if(window._pbReq&&!v){const e=$('pbErr');if(e)e.style.display='block';if(i){i.classList.remove('shake');void i.offsetWidth;i.classList.add('shake');i.focus();}return;}
    const cb=window._pbCb;window._pbCb=null;closeModal();if(typeof cb==='function')cb(v);
  };

  /* ── কনফার্ম সাজানো ── */
  function decorate(msg,pinMode){
    const box=$('modalBox');if(!box)return;const root=box.querySelector('.cf-danger,.cf-warn');if(!root)return;
    const danger=root.classList.contains('cf-danger');
    root.classList.add(danger?'cf-sev-d':'cf-sev-w');
    if(danger&&!box.classList.contains('cf-shake')){box.classList.add('cf-shake');setTimeout(()=>box.classList.remove('cf-shake'),900);}
    /* রিসাইকেল বিনে যাবে — ঠিক এই মোছায় */
    try{const c=window._rbCtx&&window._rbCtx();
      if(c&&Date.now()-c.t<400){const d=(window._rb&&window._rb.days&&window._rb.days())||30;let t=root.querySelector('.cf-text');
        if(!t){t=document.createElement('div');t.className='cf-text';root.querySelector('.cf-title').insertAdjacentElement('afterend',t);}
        t.classList.add('cf-bin');t.textContent=L(`♻️ এটি রিসাইকেল বিনে যাবে — ${d} দিন পর্যন্ত সেখান থেকে ফেরানো যাবে।`,`♻️ This goes to the Recycle Bin — you can restore it within ${d} days.`);}}catch(e){}
    /* বড় ঝুঁকি: "বুঝেছি" টিক না দিলে বোতাম বন্ধ */
    if(!pinMode&&MASS.test(String(msg||''))){
      const ok=$('cfOk');if(ok){ok.disabled=true;
        root.insertAdjacentHTML('beforeend',`<label class="cf-ack"><input type="checkbox" id="cfAck"> <span>${L('আমি বুঝেছি, এটি ফিরিয়ে আনা যাবে না','I understand this cannot be undone')}</span></label>`);
        $('cfAck').onchange=function(){ok.disabled=!this.checked;};}
    }
  }
  const oc=window.confirm2;
  window.confirm2=function(msg){const r=oc.apply(this,arguments);try{decorate(msg,false);}catch(e){console.error(e);}return r;};
  const op=window.confirmWithPin;
  window.confirmWithPin=function(msg){const r=op.apply(this,arguments);try{if(typeof DB!=='undefined'&&DB.voidPin)decorate(msg,true);}catch(e){console.error(e);}return r;};
})();
