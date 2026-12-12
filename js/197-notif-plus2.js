// ══════════════════════════════════════
//  🔔 নোটিফিকেশন v170: স্নুজ (পরে মনে করান), দ্রুত অ্যাকশন চিপ, আজকের সারসংক্ষেপ স্ট্রিপ
// ══════════════════════════════════════
(function(){
  const L=(b,e)=>window.LANG==='en'?e:b;
  const N=v=>window.LANG==='en'?String(v):String(v).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
  const get=id=>_notifs.find(x=>x.id===id);
  const closeP=()=>{const p=document.getElementById('notifPanel');if(p)p.classList.remove('show');};
  window.nx6Snz=function(id,ev){
    if(ev) ev.stopPropagation();
    const it=document.querySelector(`#notifList .nf-item[data-id="${CSS.escape(id)}"]`);if(!it) return;
    const old=it.querySelector('.nx6-m');if(old){old.remove();return;}
    const m=document.createElement('div');m.className='nx6-m';
    m.innerHTML=[[60,L('১ ঘণ্টা পরে','In 1 hour')],[180,L('৩ ঘণ্টা পরে','In 3 hours')],[-1,L('কাল সকাল ৯টায়','Tomorrow 9 AM')]].map(([v,l])=>`<button type="button" onclick="event.stopPropagation();nx6Do('${id}',${v})" data-no-i18n>${l}</button>`).join('');
    it.querySelector('.nf-body').appendChild(m);
  };
  window.nx6Do=function(id,min){
    const n=get(id);if(!n) return;
    let t;if(min<0){const d=new Date();d.setDate(d.getDate()+1);d.setHours(9,0,0,0);t=d.getTime();}else t=Date.now()+min*60000;
    n.snoozeUntil=t;n.read=true;_nfSave();
    toast(L('⏰ পরে মনে করানো হবে','⏰ Will remind you later'),'success');
  };
  window.nx6Wa=function(ph,ev){ev&&ev.stopPropagation();try{window.open('https://wa.me/'+waNumber(ph),'_blank');}catch(e){}};
  window.nx6Go=function(pg,ev){ev&&ev.stopPropagation();closeP();try{(typeof admGo==='function'?admGo:showPage)(pg);}catch(e){}};
  function chips(n){
    const t=`${n.title||''} ${n.msg||''}`,c=[];
    const ph=t.match(/(?:\+?88)?01[3-9]\d{8}/);
    if(ph) c.push(`<button type="button" onclick="nx6Wa('${ph[0]}',event)">💬 WhatsApp</button>`);
    if(typeof isAdmin!=='undefined'&&isAdmin){
      if(/স্টক|stock/i.test(t)&&!/বিক্রি হয়েছে|sold/i.test(t)) c.push(`<button type="button" onclick="nx6Go('reorderplan',event)">🛒 ${L('রিঅর্ডার','Reorder')}</button>`);
      if(/বাকি|due/i.test(t)) c.push(`<button type="button" onclick="nx6Go('due',event)">📒 ${L('বাকি','Dues')}</button>`);
      if(/মেয়াদ|expir/i.test(t)) c.push(`<button type="button" onclick="nx6Go('expiry',event)">⏳ ${L('মেয়াদ','Expiry')}</button>`);
    }
    return c.join('');
  }
  function post(){
    const list=document.getElementById('notifList');if(!list) return;
    const now=Date.now();
    list.querySelectorAll('.nf-item').forEach(it=>{
      const n=get(it.dataset.id);if(!n) return;
      if(n.snoozeUntil>now){it.remove();return;}
      const acts=it.querySelector('.nx-acts');
      if(acts&&!acts.querySelector('.nx6-z')) acts.insertAdjacentHTML('afterbegin',`<button type="button" class="nx-b nx6-z" onclick="nx6Snz('${_esc(n.id)}',event)" aria-label="${L('পরে মনে করান','Snooze')}" title="${L('পরে মনে করান','Snooze')}">⏰</button>`);
      const body=it.querySelector('.nf-body');
      if(body&&!body.querySelector('.nx6-c')){const h=chips(n);if(h) body.insertAdjacentHTML('beforeend',`<div class="nx6-c" data-no-i18n>${h}</div>`);}
    });
    // দিনের হেডার ফাঁকা হলে লুকান
    list.querySelectorAll('.nf-day').forEach(d=>{let s=d.nextElementSibling,vis=false;while(s&&!s.classList.contains('nf-day')){if(s.classList.contains('nf-item')){vis=true;break;}s=s.nextElementSibling;}d.style.display=vis?'':'none';});
    // সারসংক্ষেপ স্ট্রিপ
    let st=document.getElementById('nx6');
    if(!st){st=document.createElement('div');st.id='nx6';st.className='nx6';list.insertAdjacentElement('beforebegin',st);}
    const td=new Date().toDateString(),today_=_notifs.filter(n=>new Date(n.time).toDateString()===td);
    const un=_notifs.filter(n=>!n.read).length,al=_notifs.filter(n=>!n.read&&(n.type==='warn'||n.type==='danger')).length,od=_notifs.filter(n=>!n.read&&(n.type==='order'||n.type==='sale')).length,sz=_notifs.filter(n=>n.snoozeUntil>now).length;
    st.innerHTML=`<button type="button" onclick="setNotifFilter('unread')"><b data-no-i18n>${N(today_.length)}</b><span>${L('আজ এসেছে','Today')}</span></button><button type="button" onclick="setNotifFilter('unread')" class="${un?'hot':''}"><b data-no-i18n>${N(un)}</b><span>${L('অপঠিত','Unread')}</span></button><button type="button" onclick="setNotifFilter('alert')" class="${al?'bad':''}"><b data-no-i18n>${N(al)}</b><span>${L('সতর্কতা','Alerts')}</span></button><button type="button" onclick="setNotifFilter('sales')"><b data-no-i18n>${N(od)}</b><span>${L('অর্ডার/বিক্রয়','Orders/Sales')}</span></button>${sz?`<em data-no-i18n>⏰ ${N(sz)} ${L('স্নুজ করা','snoozed')}</em>`:''}`;
  }
  // স্নুজের সময় হলে আবার অপঠিত করে তোলা
  function wake(){
    const now=Date.now();let c=0;
    _notifs.forEach(n=>{if(n.snoozeUntil&&n.snoozeUntil<=now){delete n.snoozeUntil;n.read=false;n.time=new Date().toISOString();c++;}});
    if(c){_nfSave();const b=document.getElementById('notifBtn');if(b){b.classList.remove('ring');void b.offsetWidth;b.classList.add('ring');}toast(L(`⏰ ${N(c)}টি নোটিফিকেশন আবার মনে করানো হলো`,`⏰ ${c} snoozed notification(s) are back`),'info');}
  }
  const r=window.renderNotifList;
  window.renderNotifList=function(){const x=r.apply(this,arguments);try{post();}catch(e){console.error(e);}return x;};
  setInterval(()=>{try{wake();}catch(e){}},20000);setTimeout(()=>{try{wake();renderNotifList();}catch(e){}},1500);
})();
