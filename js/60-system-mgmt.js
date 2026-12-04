// ══════════════════════════════════════
//  📜 কার্যক্রম লগ · 🤖 AI সহকারী · ⚙️ সেটিংস আপডেট
//  দিন অনুযায়ী টাইমলাইন, সার্চ ও এক্সপোর্ট · AI প্রম্পট কার্ড · সেটিংস সার্চ ও "সেভ হয়নি" চিহ্ন
// ══════════════════════════════════════
const _sy=()=>window.LANG==='en';
const _syCard=(ic,v,l,cls)=>`<div class="sy-card ${cls||''}"><span class="sy-ic" aria-hidden="true">${ic}</span><span><b>${v}</b><small>${l}</small></span></div>`;

// ───────────── কার্যক্রম লগ ─────────────
const _al={q:'',by:'',day:''};
function alSet(k,v){_al[k]=v;_alRender();}
function alExport(){
  if(!DB.actLog.length){toast('কোনো ডেটা নেই','warn');return;}
  const rows=[['সময়','কে','কার্যক্রম','বিবরণ']];
  DB.actLog.forEach(l=>rows.push([new Date(l.time).toLocaleString('bn-BD'),l.by||'',l.title||'',l.detail||'']));
  _exportRows(rows,{file:`Activity-${today()}`,title:'কার্যক্রম লগ'});
}
function _alAgo(v){
  const m=Math.max(0,Math.round((Date.now()-new Date(v).getTime())/60000)),en=_sy();
  if(m<1) return en?'just now':'এইমাত্র';
  if(m<60) return en?`${m} min ago`:`${m} মিনিট আগে`;
  const h=Math.round(m/60);if(h<24) return en?`${h} hr ago`:`${h} ঘণ্টা আগে`;
  const d=Math.round(h/24);return en?`${d} day${d>1?'s':''} ago`:`${d} দিন আগে`;
}
function _alRender(){
  const page=$('page-activity'),el=$('actLogBody');if(!page||!el) return;
  const all=DB.actLog||[],en=_sy();
  let bar=$('alBar');
  if(!bar){
    bar=document.createElement('div');bar.id='alBar';bar.className='sy-bar';page.querySelector('.toolbar').insertAdjacentElement('beforebegin',bar);
    const tb=page.querySelector('.toolbar'),sp=tb.querySelector('.spacer');
    sp.insertAdjacentHTML('beforebegin','<input type="search" id="alSearch" placeholder="🔍 কার্যক্রম বা বিবরণ খুঁজুন..." aria-label="লগ খুঁজুন" oninput="alSet(\'q\',this.value)"><select id="alBy" aria-label="ব্যবহারকারী অনুযায়ী" onchange="alSet(\'by\',this.value)"></select>');
    sp.insertAdjacentHTML('afterend','<button type="button" class="btn btn-success btn-sm" onclick="alExport()">📥 এক্সপোর্ট</button>');
  }
  const day=localDate(),users=[...new Set(all.map(l=>l.by).filter(Boolean))];
  const todayN=all.filter(l=>localDate(l.time)===day).length;
  bar.innerHTML=`<div class="sy-cards">${_syCard('📜',all.length,'মোট এন্ট্রি')}${_syCard('📅',todayN,'আজকের কার্যক্রম','ok')}${_syCard('👤',users.length,'সক্রিয় ব্যবহারকারী')}${_syCard('🕐',all[0]?_alAgo(all[0].time):'—','সর্বশেষ কার্যক্রম')}</div>`;
  const by=$('alBy');
  by.innerHTML='<option value="">সব ব্যবহারকারী</option>'+users.map(u=>`<option value="${_esc(u)}"${_al.by===u?' selected':''}>${_esc(u)}</option>`).join('');
  const q=_al.q.toLowerCase().trim();
  const list=all.filter(l=>(!_al.by||l.by===_al.by)&&(!q||`${l.title||''} ${l.detail||''} ${l.by||''}`.toLowerCase().includes(q)));
  if(!list.length){el.innerHTML=`<div class="sy-empty">${all.length?'এই ফিল্টারে কোনো কার্যক্রম নেই':'কোনো কার্যক্রম নেই'}</div>`;return;}
  const yest=localDate(new Date(Date.now()-86400000)),groups={};
  list.forEach(l=>{const d=localDate(l.time);(groups[d]=groups[d]||[]).push(l);});
  el.innerHTML=Object.keys(groups).sort().reverse().map(d=>{
    const head=d===day?(en?'Today':'আজ'):d===yest?(en?'Yesterday':'গতকাল'):new Date(d+'T00:00:00').toLocaleDateString(en?'en-GB':'bn-BD',{day:'numeric',month:'long',year:'numeric'});
    return `<section class="al-day"><h4>${head} <small>${groups[d].length}</small></h4>${groups[d].map(l=>`<div class="activity-log-item al-item">
      <div class="al-icon" aria-hidden="true">${_esc(l.icon||'📝')}</div>
      <div class="al-body"><div class="al-title"><span data-no-i18n>${_esc(l.title||'')}</span></div>
        ${l.detail?`<div class="al-detail" data-no-i18n>${_esc(l.detail)}</div>`:''}
        <div class="al-time">${l.by?`<span data-no-i18n>👤 ${_esc(l.by)}</span> · `:''}<time datetime="${_esc(l.time)}">${new Date(l.time).toLocaleTimeString(en?'en-US':'bn-BD',{hour:'numeric',minute:'2-digit'})}</time> · ${_alAgo(l.time)}</div></div></div>`).join('')}</section>`;}).join('');
}
(function(){const o=window.renderActivityLog;window.renderActivityLog=function(){const r=o.apply(this,arguments);try{_alRender();}catch(e){console.error(e);}return r;};})();

// ───────────── AI সহকারী ─────────────
const _AI_EXTRA=[['⭐','রিভিউ সারাংশ','আমার পণ্যের রিভিউ বিশ্লেষণ করো এবং কোন বিষয়ে ক্রেতারা অসন্তুষ্ট তা বলো'],['📒','বাকি আদায়','বাকি পড়ে থাকা বিলগুলো আদায়ের জন্য কী করা উচিত পরামর্শ দাও']];
function aiToggleKey(){const c=$('aiSetupCard');c.hidden=!c.hidden;if(!c.hidden) $('aiApiKey').focus();}
function _aiEnhance(){
  const page=$('page-ai');if(!page) return;
  const has=!!getAiApiKey(),card=$('aiSetupCard');
  let st=$('aiStatusBar');
  if(!st){st=document.createElement('div');st.id='aiStatusBar';card.insertAdjacentElement('beforebegin',st);}
  st.className='ai-status '+(has?'ok':'off');
  st.innerHTML=has?`<span class="ai-dot"></span><span><b>AI সংযুক্ত</b><small>API Key সেট আছে — প্রশ্ন করতে পারেন</small></span><button type="button" class="btn btn-ghost btn-sm" onclick="aiToggleKey()">🔑 Key বদলান</button>`
    :`<span class="ai-dot"></span><span><b>AI সংযুক্ত নয়</b><small>নিচে API Key দিলে চালু হবে</small></span>`;
  if(!card.dataset.init){card.hidden=has;card.dataset.init='1';}
  // প্রম্পট কার্ড
  const grid=card.nextElementSibling;
  if(grid&&!grid.classList.contains('ai-prompts')){
    grid.removeAttribute('style');grid.classList.add('ai-prompts');grid.setAttribute('aria-label','দ্রুত প্রশ্ন');
    _AI_EXTRA.forEach(([ic,t,q])=>{const b=document.createElement('button');b.type='button';b.className='btn btn-ghost';b.textContent=`${ic} ${t}`;b.onclick=()=>askAI(q);grid.appendChild(b);});
  }
  const conv=$('aiConversation');
  if(conv) conv.dataset.empty=_sy()?'No conversation yet. Pick a quick question above or type your own.':'এখনো কোনো কথোপকথন নেই। উপরের একটি প্রশ্ন বেছে নিন বা নিজে লিখুন।';
  const inp=$('aiInput');if(inp){inp.setAttribute('aria-label','AI-কে প্রশ্ন');inp.maxLength=500;}
}
(function(){
  const o=window.loadAiKeyField;
  window.loadAiKeyField=function(){const r=o.apply(this,arguments);try{_aiEnhance();}catch(e){console.error(e);}return r;};
  const s=window.saveAiApiKey;
  window.saveAiApiKey=function(){const r=s.apply(this,arguments);try{_aiEnhance();}catch(e){}return r;};
})();

// ───────────── সেটিংস ─────────────
let _stDirty=false;
function _stMark(on){
  _stDirty=on;
  let b=$('stDirty');
  if(!b){const bar=$('settingsTabs').nextElementSibling;bar.classList.add('st-actions');b=document.createElement('span');b.id='stDirty';b.className='st-dirty';b.setAttribute('role','status');bar.insertBefore(b,bar.children[1]||null);}
  b.textContent=on?'● সেভ হয়নি':'';b.hidden=!on;
  if(typeof window._i18nApply==='function'&&on) try{window._i18nApply(b);}catch(e){}
}
function stFind(q){
  const out=$('stResults');q=q.trim().toLowerCase();
  if(!q){out.hidden=true;out.innerHTML='';return;}
  const tabName=id=>{const b=document.querySelector(`.settings-tab-btn[onclick*="'${id}'"]`);return b?b.textContent.trim():'';};
  const hits=[];
  document.querySelectorAll('#page-settings .settings-tab-content').forEach(tc=>{
    const id=tc.id.replace('stab-','');
    tc.querySelectorAll('.form-group,.section-title').forEach(el=>{
      const lab=el.matches('.section-title')?el:el.querySelector('label');if(!lab) return;
      const t=lab.textContent.trim();
      if(t.toLowerCase().includes(q)&&hits.length<8) hits.push({el,t,id});
    });
  });
  window._stHits=hits;
  out.hidden=false;
  out.innerHTML=hits.length?hits.map((h,i)=>`<button type="button" onclick="stGo(${i})"><span>${_esc(h.t)}</span><small>${_esc(tabName(h.id))}</small></button>`).join(''):'<p class="sy-empty">কিছু পাওয়া যায়নি</p>';
}
function stGo(i){
  const h=(window._stHits||[])[i];if(!h) return;
  switchSettingsTab(h.id,document.querySelector(`.settings-tab-btn[onclick*="'${h.id}'"]`));
  $('stResults').hidden=true;
  h.el.scrollIntoView({block:'center',behavior:'smooth'});
  h.el.classList.remove('st-flash');void h.el.offsetWidth;h.el.classList.add('st-flash');
  const inp=h.el.querySelector('input,select,textarea');if(inp) setTimeout(()=>inp.focus({preventScroll:true}),350);
}
function _stInit(){
  const page=$('page-settings');if(!page||$('stSearch')) return;
  const tabs=$('settingsTabs');
  tabs.insertAdjacentHTML('beforebegin','<div class="st-search"><input type="search" id="stSearch" placeholder="🔍 সেটিংস খুঁজুন (যেমন: ট্যাক্স, লোগো, ব্যাকআপ)" aria-label="সেটিংস খুঁজুন" oninput="stFind(this.value)" autocomplete="off"><div id="stResults" class="st-results" hidden></div></div>');
  page.addEventListener('input',e=>{if(e.target.id!=='stSearch') _stMark(true);});
  page.addEventListener('change',e=>{if(e.target.id!=='stSearch') _stMark(true);});
  _stMark(false);
}
(function(){
  const l=window.loadSettings;
  window.loadSettings=function(){const r=l.apply(this,arguments);try{_stInit();_stMark(false);}catch(e){console.error(e);}return r;};
  const s=window.saveSettings;
  window.saveSettings=function(){const r=s.apply(this,arguments);try{_stMark(false);}catch(e){}return r;};
})();
