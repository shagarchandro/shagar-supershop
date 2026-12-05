// ══════════════════════════════════════
//  🔔 নোটিফিকেশন প্লাস: খোঁজা, পিন, অপঠিত করা, ট্যাব সংখ্যা, শান্ত মোড (DND),
//  ধরন অনুযায়ী বন্ধ, ডেস্কটপ নোটিফিকেশন, প্রতিদিনের স্মার্ট সতর্কতা
// ══════════════════════════════════════
const _nxEn=()=>window.LANG==='en';
const _nxPrefs=(()=>{let p={};try{p=JSON.parse(localStorage.getItem('ss_nf_prefs')||'{}');}catch(e){}return Object.assign({muteInfo:false,muteSuccess:false,desktop:false,smart:true},p);})();
const _nxSavePrefs=()=>{try{localStorage.setItem('ss_nf_prefs',JSON.stringify(_nxPrefs));}catch(e){}};
const _nxDnd=()=>{try{return +localStorage.getItem('ss_nf_dnd')||0;}catch(e){return 0;}};
let _nxQ='';

// ───────────── বার্তা আসার সময়: বন্ধ করা ধরন, ডেস্কটপ, পিন সংরক্ষণ ─────────────
(function(){
  const add=window.addNotif;
  window.addNotif=function(title,msg,type,go){
    if((type==='info'&&_nxPrefs.muteInfo)||(type==='success'&&_nxPrefs.muteSuccess)) return;
    const pinned=_notifs.filter(n=>n.pin);
    const r=add.apply(this,arguments);
    try{
      let changed=false;pinned.forEach(p=>{if(!_notifs.some(n=>n.id===p.id)){_notifs.push(p);changed=true;}});if(changed) _nfSave();
      if(_nxPrefs.desktop&&document.hidden&&typeof Notification!=='undefined'&&Notification.permission==='granted'&&Date.now()>_nxDnd()){
        new Notification(String(title||'').replace(_NF_LEAD,'')||'SuperShop',{body:msg||'',tag:'ss-'+(type||'info')});
      }
    }catch(e){}
    return r;
  };
  const snd=window.playNotifSound;
  if(snd) window.playNotifSound=function(){if(Date.now()<_nxDnd()) return;return snd.apply(this,arguments);};
})();

// ───────────── অ্যাকশন: পিন / অপঠিত ─────────────
function nfPin(id){const n=_notifs.find(x=>x.id===id);if(!n) return;n.pin=!n.pin;_nfSave();}
function nfUnread(id){const n=_notifs.find(x=>x.id===id);if(!n) return;n.read=!n.read;_nfSave();}
function nfClearRead(){
  const k=_notifs.filter(n=>n.read&&!n.pin).length;if(!k){toast(_nxEn()?'No read notifications':'পঠিত নোটিফিকেশন নেই','warn');return;}
  _notifs=_notifs.filter(n=>!n.read||n.pin);_nfSave();toast(_nxEn()?`${k} cleared`:`${k}টি মুছে ফেলা হয়েছে`,'success');
}
function nfSearch(v){_nxQ=(v||'').toLowerCase().trim();_nxPost();}

// ───────────── তালিকা সাজসজ্জা ─────────────
function _nxPost(){
  const list=$('notifList');if(!list) return;const en=_nxEn();
  const items=[...list.querySelectorAll('.nf-item')];
  items.forEach(it=>{
    const n=_notifs.find(x=>x.id===it.dataset.id);if(!n) return;
    if(!it.querySelector('.nx-acts')){
      const x=it.querySelector('.nf-x');
      const a=document.createElement('span');a.className='nx-acts';
      a.innerHTML=`<button type="button" class="nx-b${n.pin?' on':''}" onclick="event.stopPropagation();nfPin('${_esc(n.id)}')" aria-pressed="${!!n.pin}" aria-label="${en?'Pin':'পিন করুন'}" title="${en?'Pin':'পিন করুন'}">📌</button><button type="button" class="nx-b" onclick="event.stopPropagation();nfUnread('${_esc(n.id)}')" aria-label="${n.read?(en?'Mark unread':'অপঠিত করুন'):(en?'Mark read':'পঠিত করুন')}" title="${n.read?(en?'Mark unread':'অপঠিত করুন'):(en?'Mark read':'পঠিত করুন')}">${n.read?'◯':'●'}</button>`;
      if(x) x.insertAdjacentElement('beforebegin',a);
    }
    it.classList.toggle('nx-pinned',!!n.pin);
  });
  // পিন করা সবার ওপরে
  list.querySelector('.nx-pinhead')?.remove();
  const pins=items.filter(it=>it.classList.contains('nx-pinned'));
  if(pins.length){
    const h=document.createElement('div');h.className='nf-day nx-pinhead';h.textContent='📌 '+(en?'Pinned':'পিন করা');
    list.insertAdjacentElement('afterbegin',h);let ref=h;pins.forEach(p=>{ref.insertAdjacentElement('afterend',p);ref=p;});
  }
  // খোঁজা
  items.forEach(it=>{const n=_notifs.find(x=>x.id===it.dataset.id);it.style.display=(!_nxQ||(n&&`${n.title} ${n.msg}`.toLowerCase().includes(_nxQ)))?'':'none';});
  // ফাঁকা দিনের হেডার লুকানো
  list.querySelectorAll('.nf-day').forEach(d=>{let s=d.nextElementSibling,vis=false;while(s&&!s.classList.contains('nf-day')){if(s.classList.contains('nf-item')&&s.style.display!=='none') vis=true;s=s.nextElementSibling;}d.style.display=vis?'':'none';});
  const none=list.querySelector('.nx-nomatch');none?.remove();
  if(_nxQ&&items.length&&!items.some(it=>it.style.display!=='none')) list.insertAdjacentHTML('beforeend',`<div class="nf-empty nx-nomatch"><i>🔍</i><b>${en?'No match':'কিছু পাওয়া যায়নি'}</b></div>`);
  // ট্যাব সংখ্যা
  const cnt={all:_notifs.length,unread:_notifs.filter(n=>!n.read).length,sales:_notifs.filter(n=>n.type==='order'||n.type==='sale').length,alert:_notifs.filter(n=>n.type==='warn'||n.type==='danger').length};
  document.querySelectorAll('#nfTabs button').forEach(b=>{let s=b.querySelector('.nx-n');if(!s){s=document.createElement('span');s.className='nx-n';b.appendChild(s);}s.textContent=cnt[b.dataset.f]?cnt[b.dataset.f]:'';});
}
function _nxInit(){
  const panel=$('notifPanel');if(!panel||$('nxTools')) return;const en=_nxEn();
  const tabs=$('nfTabs');
  tabs.insertAdjacentHTML('afterend',`<div id="nxTools" class="nx-tools"><input type="search" id="nxSearch" placeholder="🔍 ${en?'Search notifications':'নোটিফিকেশন খুঁজুন'}" aria-label="${en?'Search notifications':'নোটিফিকেশন খুঁজুন'}" oninput="nfSearch(this.value)"><button type="button" class="nx-gear" id="nxGear" aria-expanded="false" aria-label="${en?'Notification settings':'নোটিফিকেশন সেটিংস'}" title="${en?'Settings':'সেটিংস'}" onclick="nxSettings()">⚙️</button></div><div id="nxSet" class="nx-set" hidden></div>`);
  const act=panel.querySelector('.nf-act'),red=act&&act.querySelector('.red');
  if(red) red.insertAdjacentHTML('beforebegin',`<button type="button" onclick="nfClearRead()">${en?'Clear read':'পঠিত মুছুন'}</button>`);
}
function nxSettings(){
  const box=$('nxSet'),g=$('nxGear');if(!box) return;
  const open=box.hidden;box.hidden=!open;g.setAttribute('aria-expanded',open);if(!open) return;
  const en=_nxEn(),dnd=_nxDnd(),on=dnd>Date.now();
  const ck=(k,l)=>`<label><input type="checkbox" ${_nxPrefs[k]?'checked':''} onchange="nxPref('${k}',this.checked)"> ${l}</label>`;
  box.innerHTML=`<div class="nx-row"><b>🔕 ${en?'Quiet mode':'শান্ত মোড'}</b>${on?`<span>${en?'until':'পর্যন্ত'} ${new Date(dnd).toLocaleTimeString(en?'en-US':'bn-BD',{hour:'numeric',minute:'2-digit'})}</span><button type="button" class="btn btn-ghost btn-sm" onclick="nxDnd(0)">${en?'Turn off':'বন্ধ করুন'}</button>`:`<button type="button" class="btn btn-ghost btn-sm" onclick="nxDnd(1)">${en?'1 hour':'১ ঘণ্টা'}</button><button type="button" class="btn btn-ghost btn-sm" onclick="nxDnd(8)">${en?'8 hours':'৮ ঘণ্টা'}</button>`}</div>
    ${ck('muteInfo',en?'Don\'t save info notifications':'সাধারণ তথ্যের নোটিফিকেশন জমাবে না')}${ck('muteSuccess',en?'Don\'t save success notifications':'সফলতার নোটিফিকেশন জমাবে না')}${ck('smart',en?'Daily smart alerts':'প্রতিদিনের স্মার্ট সতর্কতা')}
    <label><input type="checkbox" id="nxDesk" ${_nxPrefs.desktop?'checked':''} onchange="nxDesktop(this.checked)"> ${en?'Desktop notifications when tab is hidden':'ট্যাব লুকানো থাকলে ডেস্কটপ নোটিফিকেশন'}</label>`;
}
function nxPref(k,v){_nxPrefs[k]=v;_nxSavePrefs();if(k==='smart'&&v) nfSmartCheck(true);}
function nxDnd(h){try{localStorage.setItem('ss_nf_dnd',String(h?Date.now()+h*3600000:0));}catch(e){}$('nxSet').hidden=true;nxSettings();toast(h?(_nxEn()?'Quiet mode on':'শান্ত মোড চালু'):(_nxEn()?'Quiet mode off':'শান্ত মোড বন্ধ'),'success');}
function nxDesktop(v){
  if(!v){_nxPrefs.desktop=false;_nxSavePrefs();return;}
  if(typeof Notification==='undefined'){toast(_nxEn()?'Not supported in this browser':'এই ব্রাউজারে সাপোর্ট নেই','warn');$('nxDesk').checked=false;return;}
  Notification.requestPermission().then(p=>{_nxPrefs.desktop=p==='granted';_nxSavePrefs();if(p!=='granted'){$('nxDesk').checked=false;toast(_nxEn()?'Permission was not given':'অনুমতি দেওয়া হয়নি','warn');}});
}

// ───────────── প্রতিদিনের স্মার্ট সতর্কতা ─────────────
function nfSmartCheck(force){
  if(!_nxPrefs.smart) return;
  let st={};try{st=JSON.parse(localStorage.getItem('ss_nf_smart')||'{}');}catch(e){}
  const td=today();if(st.d!==td){st={d:td,k:[]};}
  const once=(k,fn)=>{if(st.k.includes(k)&&!force) return;if(fn()) st.k.push(k);};
  const en=_nxEn();
  try{
    once('pend',()=>{const n=DB.orders.filter(o=>o.status==='Pending'&&Date.now()-new Date(o.time).getTime()>24*3600000).length;if(!n) return false;addNotif('📋 '+(en?'Orders waiting':'অর্ডার অপেক্ষায়'),en?`${n} orders have been Pending for over 24 hours`:`${n}টি অর্ডার ২৪ ঘণ্টার বেশি Pending আছে`,'warn','orders');return true;});
    once('due',()=>{const l=getDueSales().filter(s=>Date.now()-new Date(s.time).getTime()>30*86400000);if(!l.length) return false;const t=l.reduce((a,s)=>a+s.dueAmount,0);addNotif('📒 '+(en?'Overdue dues':'পুরনো বাকি'),en?`${l.length} dues older than 30 days · ${fmt(t)}`:`${l.length}টি বাকি ৩০ দিনের বেশি পুরনো · মোট ${fmt(t)}`,'warn','due');return true;});
    once('rev',()=>{const n=(DB.reviews||[]).filter(r=>!r.hidden&&!r.reply&&r.rating<=2).length;if(!n) return false;addNotif('⭐ '+(en?'Low reviews need a reply':'কম রেটিংয়ের রিভিউ'),en?`${n} low-rated reviews have no reply`:`${n}টি কম রেটিংয়ের রিভিউয়ের উত্তর বাকি`,'warn','reviews');return true;});
    once('exp',()=>{const l=(typeof getExpiringProducts==='function'?getExpiringProducts(7):[]);if(!l.length) return false;addNotif('⏳ '+(en?'Expiring soon':'মেয়াদ শেষের কাছে'),en?`${l.length} products expire within 7 days`:`${l.length}টি পণ্যের মেয়াদ ৭ দিনের মধ্যে শেষ হবে`,'warn','products');return true;});
    once('bk',()=>{const l=localStorage.getItem('ss_last_backup'),d=l?Math.floor((Date.now()-new Date(l).getTime())/86400000):null;if(d!==null&&d<7) return false;addNotif('💾 '+(en?'Backup reminder':'ব্যাকআপ মনে করিয়ে দেওয়া'),d===null?(en?'No backup has been taken yet':'এখনো কোনো ব্যাকআপ নেওয়া হয়নি'):(en?`Last backup was ${d} days ago`:`শেষ ব্যাকআপ ${d} দিন আগে`),'info');return true;});
  }catch(e){console.error(e);}
  try{localStorage.setItem('ss_nf_smart',JSON.stringify(st));}catch(e){}
}
setTimeout(()=>{try{if(typeof isAdmin!=='undefined'&&isAdmin) nfSmartCheck();}catch(e){}},4000);
setInterval(()=>{try{if(typeof isAdmin!=='undefined'&&isAdmin) nfSmartCheck();}catch(e){}},3600000);

(function(){
  const r=window.renderNotifList;
  window.renderNotifList=function(){const x=r.apply(this,arguments);try{_nxInit();_nxPost();}catch(e){console.error(e);}return x;};
})();
