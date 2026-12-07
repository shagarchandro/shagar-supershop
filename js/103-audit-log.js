/* ══ অডিট লগ (ফিল্টারসহ) (v82) ══ */
const _adl={q:'',icon:'',by:'',from:'',to:'',pg:1};
const _AL_N=40;
function _alRows(){
  const q=_adl.q.trim().toLowerCase();
  return (DB.actLog||[]).filter(l=>{const d=localDate(l.time);return(!_adl.icon||l.icon===_adl.icon)&&(!_adl.by||(l.by||'—')===_adl.by)&&(!_adl.from||d>=_adl.from)&&(!_adl.to||d<=_adl.to)&&(!q||((l.title||'')+' '+(l.detail||'')+' '+(l.by||'')).toLowerCase().includes(q));});
}
function adlSet(k,v){_adl[k]=v;if(k!=='pg')_adl.pg=1;asRender('auditlog');if(k==='q'){const i=$('alQ');if(i){i.focus();i.setSelectionRange(v.length,v.length);}}}
function alReset(){Object.assign(_adl,{q:'',icon:'',by:'',from:'',to:'',pg:1});asRender('auditlog');}
function adlExport(f){asExport(f,'audit-log','অডিট লগ',[['সময়','কাজ','বিবরণ','কে করেছেন']].concat(_alRows().map(l=>[new Date(l.time).toLocaleString('bn-BD'),l.title,l.detail||'',l.by||''])));}
function _adlRender(box){
  const all=DB.actLog||[],R=_alRows(),pages=Math.max(1,Math.ceil(R.length/_AL_N));_adl.pg=Math.min(_adl.pg,pages);
  const icons=[...new Set(all.map(l=>l.icon||'📝'))],bys=[...new Set(all.map(l=>l.by||'—'))],td=today();
  const grp={};R.slice((_adl.pg-1)*_AL_N,_adl.pg*_AL_N).forEach(l=>{const d=localDate(l.time);(grp[d]=grp[d]||[]).push(l);});
  box.innerHTML=`<div class="toolbar al-bar"><input id="alQ" type="search" placeholder="🔍 কাজ, বিবরণ বা নাম খুঁজুন…" value="${_asE(_adl.q)}" oninput="adlSet('q',this.value)" aria-label="খুঁজুন"><select onchange="adlSet('icon',this.value)" aria-label="ধরন"><option value="">সব ধরন</option>${icons.map(i=>`<option ${i===_adl.icon?'selected':''}>${i}</option>`).join('')}</select><select onchange="adlSet('by',this.value)" aria-label="কে"><option value="">সবাই</option>${bys.map(i=>`<option ${i===_adl.by?'selected':''}>${_asE(i)}</option>`).join('')}</select><input type="date" value="${_adl.from}" onchange="adlSet('from',this.value)" aria-label="শুরু"><input type="date" value="${_adl.to}" onchange="adlSet('to',this.value)" aria-label="শেষ"><div class="spacer"></div><button class="btn btn-ghost btn-sm" onclick="alReset()">↺ রিসেট</button><button class="btn btn-ghost btn-sm" onclick="adlExport('csv')">CSV</button><button class="btn btn-ghost btn-sm" onclick="adlExport('xlsx')">Excel</button></div>
  ${asCards([['মোট রেকর্ড',_asBn(all.length)+'টি'],['ফিল্টারে পাওয়া গেছে',_asBn(R.length)+'টি'],['আজকের কাজ',_asBn(all.filter(l=>localDate(l.time)===td).length)+'টি'],['কাজ করেছেন এমন ব্যক্তি',_asBn(bys.length)+' জন']])}
  ${R.length?Object.keys(grp).map(d=>`<div class="al-day">${d===td?'আজ':new Date(d).toLocaleDateString('bn-BD',{weekday:'long',day:'numeric',month:'long'})}</div>${grp[d].map(l=>`<div class="al-row"><span class="al-i">${l.icon||'📝'}</span><div><b>${_asE(l.title)}</b>${l.by?` <small>— ${_asE(l.by)}</small>`:''}${l.detail?`<div class="al-dt">${_asE(l.detail)}</div>`:''}</div><time>${new Date(l.time).toLocaleTimeString('bn-BD',{hour:'2-digit',minute:'2-digit'})}</time></div>`).join('')}`).join(''):'<div class="sr-empty">এই ফিল্টারে কোনো রেকর্ড নেই</div>'}
  ${pages>1?`<div class="al-pg"><button class="btn btn-ghost btn-sm" ${_adl.pg<=1?'disabled':''} onclick="adlSet('pg',${_adl.pg-1})">← আগের</button><span>${_asBn(_adl.pg)} / ${_asBn(pages)}</span><button class="btn btn-ghost btn-sm" ${_adl.pg>=pages?'disabled':''} onclick="adlSet('pg',${_adl.pg+1})">পরের →</button></div>`:''}`;
}
asReg({id:'auditlog',icon:'🕵️',label:'অডিট লগ',title:'অডিট লগ',sub:'কে কখন কী বদলেছে — খুঁজুন, ছেঁকে নিন ও এক্সপোর্ট করুন',after:'activity',render:_adlRender});
