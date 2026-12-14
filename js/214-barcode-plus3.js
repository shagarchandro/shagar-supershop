/* ══ বারকোড টুলস প্লাস ৩ (v189): ওভারভিউ, অজানা কোড জোড়া, বাল্ক ইম্পোর্ট, লগ ফিল্টার, কম্পন/মিউট ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_esc(String(s==null?'':s));
  const pg=()=>_asPages.find(x=>x.id==='barcodetools');
  if(!pg()||!window.bcTab2)return;
  const prevRender=pg().render,prevTab2=window.bcTab2;
  const LOG='ss_bc_log',SET='ss_bc_set';
  const clean=s=>String(s==null?'':s).replace(/[\u0000-\u001f\u007f​-‏﻿]/g,'').trim();
  const chk=d=>{let s=0;for(let i=0;i<12;i++)s+=(+d[i])*(i%2?3:1);return (10-s%10)%10;};
  const P=()=>DB.products||[];
  let tab3=null,lf='all',impTxt='',impOver=false,unk=[];
  const bump=()=>{window._bcV=(window._bcV||0)+1;};
  const cfg=()=>Object.assign({vib:true,mute:false},_asLS(SET,{}));

  // ── কম্পন ও মিউট ──
  const oBeep=window.playBeep;
  if(typeof oBeep==='function')window.playBeep=function(){if(cfg().mute)return;return oBeep.apply(this,arguments);};
  const oScan=window.bcScan;
  if(typeof oScan==='function')window.bcScan=function(){
    const r=oScan.apply(this,arguments);
    try{if(cfg().vib&&navigator.vibrate)navigator.vibrate(r?35:[60,40,60]);}catch(e){}
    return r;
  };

  // ── ওভারভিউ ──
  function overview(){
    const all=P(),have=all.filter(p=>clean(p.barcode)).length,pct=all.length?Math.round(100*have/all.length):100;
    const lg=_asLS(LOG,[]),d0=new Date();d0.setHours(0,0,0,0);
    const td=lg.filter(x=>x.t>=d0.getTime()),bad=new Set(lg.filter(x=>!x.p).map(x=>x.c)).size;
    return `<div class="bx3-ov"><div class="bx3-cov"><div class="bx3-top"><b>${L('বারকোড কভারেজ','Barcode coverage')}</b><span data-no-i18n>${have}/${all.length} · ${pct}%</span></div><div class="bx3-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div><small>${L('আজ স্ক্যান','Scans today')}: ${td.length} · ${L('অজানা কোড','Unknown codes')}: ${bad}</small></div>
    <div class="bx3-act"><button class="btn btn-ghost btn-sm" onclick="bx3Labels()">🏷️ ${L('লেবেল প্রিন্ট','Print labels')}</button><button class="btn btn-ghost btn-sm" onclick="bx3Cam()">📷 ${L('ক্যামেরা স্ক্যান','Camera scan')}</button></div></div>`;
  }
  window.bx3Labels=function(){if(typeof openLabelPrintStudio==='function')openLabelPrintStudio();else toast(L('লেবেল স্টুডিও পাওয়া যায়নি','Label studio unavailable'),'warn');};
  window.bx3Cam=function(){if(typeof openScanner==='function')openScanner();else toast(L('স্ক্যানার পাওয়া যায়নি','Scanner unavailable'),'warn');};

  // ── অজানা কোড জোড়া ──
  function unknownList(){
    const lg=_asLS(LOG,[]),m={};
    lg.filter(x=>!x.p).forEach(x=>{const o=m[x.c]||(m[x.c]={c:x.c,n:0,t:x.t});o.n++;});
    return Object.values(m).sort((a,b)=>b.t-a.t).slice(0,40);
  }
  function findByLabel(v){
    v=clean(v).toLowerCase();if(!v)return null;
    return P().find(p=>String(p.id).toLowerCase()===v)||P().find(p=>(p.name||'').toLowerCase()===v&&!clean(p.barcode))||P().find(p=>(p.name||'').toLowerCase()===v)||null;
  }
  window.bx3Link=function(i){
    const u=unk[i];if(!u)return;const inp=document.getElementById('bx3i'+i),p=findByLabel(inp&&inp.value);
    if(!p){toast(L('তালিকা থেকে পণ্য বাছাই করুন','Pick a product from the list'),'warn');if(inp)inp.focus();return;}
    const used=window.findProductByBarcode?findProductByBarcode(u.c):null;
    if(used){toast(L('এই কোড আগেই ব্যবহৃত: ','Code already used by: ')+used.name,'warn');return;}
    const go=()=>{
      p.barcode=u.c;save(KEYS.products,DB.products);bump();
      const lg=_asLS(LOG,[]);lg.forEach(x=>{if(x.c===u.c&&!x.p)x.p=p.id;});_asSv(LOG,lg);
      try{logActivity('🔗','বারকোড জোড়া',p.name+' ← '+u.c);}catch(e){}
      toast(L('জোড়া লাগানো হয়েছে','Linked'),'success');asRender('barcodetools');
    };
    if(clean(p.barcode))confirm2(L(`"${p.name}"-এর বর্তমান বারকোড বদলাবেন?`,`Replace current barcode of "${p.name}"?`),go,L('হ্যাঁ, বদলান','Yes, replace'),'btn-warn');else go();
  };
  window.bx3Dismiss=function(i){
    const u=unk[i];if(!u)return;
    _asSv(LOG,_asLS(LOG,[]).filter(x=>!(x.c===u.c&&!x.p)));asRender('barcodetools');
  };
  function linkTab(){
    unk=unknownList();
    const opts=[...P()].sort((a,b)=>(clean(a.barcode)?1:0)-(clean(b.barcode)?1:0)).map(p=>`<option value="${E(p.name)}">${clean(p.barcode)?'':'⚠ '+L('বারকোড নেই','no barcode')}</option>`).join('');
    let h=`<p class="pf-n">${L('স্ক্যানে যে কোডগুলো পাওয়া যায়নি, সেগুলো এখান থেকে সরাসরি বিদ্যমান পণ্যের সাথে জোড়া দিন। বারকোডহীন পণ্য তালিকার উপরে থাকে।','Link codes that were not found directly to an existing product. Products without a barcode are listed first.')}</p><datalist id="bx3pl">${opts}</datalist>`;
    if(!unk.length)return h+`<div class="bcx-ok">✅ ${L('জোড়া দেওয়ার মতো অজানা কোড নেই','No unknown codes to link')}</div>`;
    return h+`<div class="bx3-list">${unk.map((u,i)=>`<div class="bx3-row"><div class="bx3-c"><code data-no-i18n>${E(u.c)}</code><small>${u.n} ${L('বার','times')}</small></div><input id="bx3i${i}" list="bx3pl" placeholder="${L('পণ্য খুঁজুন…','Search product…')}" aria-label="${L('পণ্য','Product')}" autocomplete="off" onkeydown="if(event.key==='Enter')bx3Link(${i})"><button class="btn btn-primary btn-sm" onclick="bx3Link(${i})">🔗 ${L('জোড়া দিন','Link')}</button><button class="btn btn-ghost btn-sm" onclick="bcNew(decodeURIComponent('${encodeURIComponent(u.c)}'))">➕ ${L('নতুন পণ্য','New product')}</button><button class="btn btn-ghost btn-sm" aria-label="${L('বাদ দিন','Dismiss')}" onclick="bx3Dismiss(${i})">✕</button></div>`).join('')}</div>`;
  }

  // ── বাল্ক ইম্পোর্ট ──
  function parse(txt){
    const lines=String(txt||'').split(/\r?\n/).map(s=>s.trim()).filter(Boolean),out=[],seen=new Map();
    lines.forEach((ln,i)=>{
      const m=ln.match(/^(.*)[\t,;]\s*([^\t,;]+)$/);
      if(!m){out.push({ln,k:'bad',t:L('ফরম্যাট ভুল (নাম, বারকোড)','Bad format (name, barcode)')});return;}
      const name=m[1].replace(/^["']|["']$/g,'').trim(),code=clean(m[2].replace(/^["']|["']$/g,''));
      if(i===0&&/name|product|পণ্য|নাম/i.test(name)&&/barcode|code|বারকোড|কোড/i.test(code))return;
      const o={name,code};
      const nm=name.toLowerCase();
      const p=P().find(x=>String(x.id).toLowerCase()===nm)||P().find(x=>(x.name||'').toLowerCase()===nm)||P().find(x=>x.sku&&String(x.sku).toLowerCase()===nm);
      if(!p){o.k='nf';o.t=L('পণ্য পাওয়া যায়নি','Product not found');out.push(o);return;}
      o.p=p;
      if(code.length<4){o.k='bad';o.t=L('কোড খুব ছোট','Code too short');out.push(o);return;}
      const lc=code.toLowerCase(),owner=P().find(x=>x!==p&&clean(x.barcode).toLowerCase()===lc);
      if(owner){o.k='dupP';o.t=L('অন্য পণ্যে আছে: ','Used by: ')+owner.name;out.push(o);return;}
      if(seen.has(lc)&&seen.get(lc)!==p.id){o.k='dupL';o.t=L('তালিকায় দুইবার','Repeated in the list');out.push(o);return;}
      seen.set(lc,p.id);
      const cur=clean(p.barcode);
      if(cur.toLowerCase()===lc){o.k='same';o.t=L('আগে থেকেই একই','Already set');}
      else if(cur){o.k='over';o.t=L('বর্তমান: ','Current: ')+cur;}
      else{o.k='ok';o.t=L('বসবে','Will assign');}
      if(/^\d{13}$/.test(code)&&chk(code)!==+code[12])o.t+=' · ⚠️ '+L('EAN-13 চেক ডিজিট ভুল','EAN-13 check digit wrong');
      out.push(o);
    });
    return out;
  }
  const ICON={ok:'✅',over:'🔁',same:'➖',nf:'❌',bad:'❌',dupP:'⚠️',dupL:'⚠️'};
  function impPrev(){
    const r=parse(impTxt);if(!r.length)return `<p class="pf-n">${L('এখনো কিছু দেওয়া হয়নি।','Nothing pasted yet.')}</p>`;
    const n=k=>r.filter(x=>x.k===k).length,will=n('ok')+(impOver?n('over'):0);
    return `<div class="bx3-sum"><span class="g">✅ ${n('ok')}</span><span>🔁 ${n('over')}</span><span>➖ ${n('same')}</span><span class="r">❌ ${n('nf')+n('bad')}</span><span>⚠️ ${n('dupP')+n('dupL')}</span></div>
    <div class="tbl-wrap"><table class="tbl"><tbody>${r.slice(0,100).map(x=>`<tr><td>${ICON[x.k]}</td><td data-no-i18n>${E(x.name||x.ln)}</td><td data-no-i18n><code>${E(x.code||'')}</code></td><td>${E(x.t)}</td></tr>`).join('')}</tbody></table></div>
    <div class="rc-btns"><button class="btn btn-primary btn-sm" ${will?'':'disabled'} onclick="bx3ImpApply()">✔ ${L('প্রয়োগ করুন','Apply')} (${will})</button></div>`;
  }
  window.bx3ImpIn=function(v){impTxt=v;const o=document.getElementById('bx3prev');if(o)o.innerHTML=impPrev();};
  window.bx3ImpOver=function(v){impOver=!!v;const o=document.getElementById('bx3prev');if(o)o.innerHTML=impPrev();};
  window.bx3ImpFile=function(inp){
    const f=inp.files&&inp.files[0];if(!f)return;
    if(f.size>2e6){toast(L('ফাইল বড় (২ MB-এর কম দিন)','File too large (max 2 MB)'),'warn');return;}
    const rd=new FileReader();rd.onload=()=>{impTxt=String(rd.result||'');const t=document.getElementById('bx3ta');if(t)t.value=impTxt;bx3ImpIn(impTxt);};rd.readAsText(f);inp.value='';
  };
  window.bx3ImpApply=function(){
    const r=parse(impTxt).filter(x=>x.k==='ok'||(impOver&&x.k==='over'));
    if(!r.length)return;
    confirm2(L(`${r.length}টি পণ্যে বারকোড বসাবেন?`,`Assign barcodes to ${r.length} products?`),()=>{
      r.forEach(x=>{x.p.barcode=x.code;});
      save(KEYS.products,DB.products);bump();
      try{logActivity('📥','বারকোড ইম্পোর্ট',r.length+' পণ্য');}catch(e){}
      impTxt='';toast(L('বারকোড বসানো হয়েছে','Barcodes assigned'),'success');asRender('barcodetools');
    },L('হ্যাঁ, বসান','Yes, assign'),'btn-primary');
  };
  function impTab(){
    return `<p class="pf-n">${L('প্রতি লাইনে একটি: পণ্যের নাম (বা আইডি), বারকোড — কমা, ট্যাব বা সেমিকোলন দিয়ে আলাদা। এক্সেল থেকে দুই কলাম কপি করে সরাসরি পেস্ট করা যায়।','One per line: product name (or id), barcode — separated by comma, tab or semicolon. Two Excel columns can be pasted directly.')}</p>
    <textarea id="bx3ta" class="bx3-ta" rows="6" spellcheck="false" placeholder="চিনি 1kg, 8901234567890" oninput="bx3ImpIn(this.value)" aria-label="${L('ইম্পোর্ট তালিকা','Import list')}">${E(impTxt)}</textarea>
    <div class="rc-btns"><label class="btn btn-ghost btn-sm" style="cursor:pointer">📂 ${L('CSV/টেক্সট ফাইল','CSV / text file')}<input type="file" accept=".csv,.txt,text/csv,text/plain" hidden onchange="bx3ImpFile(this)"></label><label class="rc-tg"><input type="checkbox" ${impOver?'checked':''} onchange="bx3ImpOver(this.checked)"> ${L('বিদ্যমান বারকোড বদলে দিন','Overwrite existing barcodes')}</label></div>
    <div id="bx3prev">${impPrev()}</div>`;
  }

  // ── লগ ফিল্টার ──
  window.bx3Lf=function(k){lf=k;asRender('barcodetools');};
  function logTable(){
    const lg=_asLS(LOG,[]),d0=new Date();d0.setHours(0,0,0,0);
    const f=lg.filter(x=>lf==='ok'?x.p:lf==='bad'?!x.p:lf==='today'?x.t>=d0.getTime():lf==='cam'?x.s==='cam':true);
    const chips=[['all',L('সব','All')],['today',L('আজ','Today')],['ok',L('সফল','Found')],['bad',L('অজানা','Unknown')],['cam',L('ক্যামেরা','Camera')]].map(([k,t])=>`<button class="${k===lf?'on':''}" onclick="bx3Lf('${k}')">${t}</button>`).join('');
    const fm=new Intl.DateTimeFormat(en()?'en-GB':'bn-BD',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});
    return `<div class="bx3-chips" role="group" aria-label="${L('ফিল্টার','Filter')}">${chips}<span>${f.length}/${lg.length}</span></div>`+(f.length?`<div class="tbl-wrap" id="bcxLog"><table class="tbl"><tbody>${f.slice(0,100).map(x=>{const p=x.p&&P().find(y=>y.id===x.p);return `<tr><td data-no-i18n>${fm.format(new Date(x.t))}</td><td data-no-i18n><code>${E(x.c)}</code></td><td data-no-i18n>${p?E(p.name):'—'}</td><td>${x.s==='hw'?'⌨️':x.s==='cam'?'📷':'✍️'}</td><td>${p?'✅':'❌'}</td></tr>`;}).join('')}</tbody></table></div>`:`<p class="pf-n">${L('এই ফিল্টারে কিছু নেই।','Nothing for this filter.')}</p>`)+(lg.length?`<div class="rc-btns"><button class="btn btn-ghost btn-sm" onclick="bcLogExp()">📥 Excel</button><button class="btn btn-ghost btn-sm" onclick="bcClearLog()">🗑️ ${L('লগ মুছুন','Clear log')}</button></div>`:'');
  }
  function patchLog(box){
    const hs=[...box.querySelectorAll('h4.st-h')],h=hs.find(x=>/সাম্প্রতিক স্ক্যান|Recent scans/.test(x.textContent));
    if(!h)return;
    let n=h.nextElementSibling;
    while(n&&!n.matches('h4,.bcx-an')){const nx=n.nextElementSibling;n.remove();n=nx;}
    h.insertAdjacentHTML('afterend',logTable());
    h.textContent=L('স্ক্যান ইতিহাস','Scan history');
  }

  // ── সেটিং ──
  window.bx3Set=function(k,v){const s=_asLS(SET,{});s[k]=!!v;_asSv(SET,s);if(k==='vib'&&v&&navigator.vibrate)navigator.vibrate(40);};
  function setExtra(){
    const c=cfg();
    return `<h4 class="st-h">${L('স্ক্যানের সাড়া','Scan feedback')}</h4>`+[['vib',L('স্ক্যানে ফোন কম্পন (সমর্থিত ডিভাইসে)','Vibrate on scan (supported devices)')],['mute',L('বিপ শব্দ বন্ধ রাখুন','Mute beep sound')]].map(([k,t])=>`<label class="rc-tg"><input type="checkbox" ${c[k]?'checked':''} onchange="bx3Set('${k}',this.checked)"> ${t}</label>`).join('');
  }

  // ── ট্যাব ও রেন্ডার ──
  const TABS=()=>[['log',L('স্ক্যান লগ','Scan log')],['count',L('স্টক গণনা','Stock count')],['gen',L('জেনারেটর','Generator')],['check',L('স্বাস্থ্য','Health')],['link',L('কোড জোড়া','Link codes')],['imp',L('ইম্পোর্ট','Import')],['look',L('টেস্ট স্ক্যান','Test scan')],['set',L('সেটিং','Settings')]];
  window.bcTab3=function(t){
    if(t==='link'||t==='imp'){tab3=t;asRender('barcodetools');}
    else{tab3=null;prevTab2(t);}
  };
  window.bcTab2=window.bcTab3;
  pg().render=function(box){
    if(tab3){
      box.innerHTML=overview()+asTabs(TABS(),tab3,'bcTab3')+`<div class="bcx-body">${tab3==='link'?linkTab():impTab()}</div>`;
      return;
    }
    prevRender(box);
    const on=box.querySelector('.sr-tabs button.on'),m=on&&(on.getAttribute('onclick')||'').match(/'(\w+)'/),cur=m?m[1]:'log';
    const old=box.querySelector('.sr-tabs');if(old)old.outerHTML=asTabs(TABS(),cur,'bcTab3');
    if(cur==='log')patchLog(box);
    if(cur==='set')box.insertAdjacentHTML('beforeend',setExtra());
    box.insertAdjacentHTML('afterbegin',overview());
  };
  setTimeout(asInit,800);
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"কোড জোড়া":"Link codes","ইম্পোর্ট":"Import","স্ক্যান ইতিহাস":"Scan history","বারকোড কভারেজ":"Barcode coverage"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
