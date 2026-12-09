/* ══ বারকোড টুলস প্লাস ২ (v114): জেনারেটর, স্বাস্থ্য পরীক্ষা, টেস্ট স্ক্যান, লগ অ্যানালিটিক্স ও এক্সপোর্ট ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_esc(String(s==null?'':s));
  const pg=()=>_asPages.find(x=>x.id==='barcodetools');
  if(!pg())return;
  const oldRender=pg().render,oldTab=window.bcTab;
  let mine=null,sel=null;
  const cleanC=s=>String(s==null?'':s).replace(/[\u0000-\u001f\u007f​-‏﻿]/g,'').trim();

  // ── EAN-13 ──
  const chk=d12=>{let s=0;for(let i=0;i<12;i++)s+=(+d12[i])*(i%2?3:1);return (10-s%10)%10;};
  const validEan=c=>/^\d{13}$/.test(c)&&chk(c.slice(0,12))===+c[12];
  const L_=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'],G_=['0100111','0110011','0011011','0100001','0011101','0111001','0000101','0010001','0001001','0010111'],R_=['1110010','1100110','1101100','1000010','1011100','1001110','1010000','1000100','1001000','1110100'],P_=['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'];
  function eanSvg(c,h){
    if(!validEan(c))return '';
    let b='101';const par=P_[+c[0]];
    for(let i=1;i<7;i++)b+=(par[i-1]==='L'?L_:G_)[+c[i]];
    b+='01010';for(let i=7;i<13;i++)b+=R_[+c[i]];b+='101';
    let r='',x=8;h=h||56;
    for(let i=0;i<b.length;i++){if(b[i]==='1'){let j=i;while(b[j+1]==='1')j++;r+=`<rect x="${x+i}" y="0" width="${j-i+1}" height="${h}"/>`;i=j;}}
    return `<svg class="bcx-svg" viewBox="0 0 ${95+16} ${h+16}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="EAN-13 ${c}"><rect width="111" height="${h+16}" fill="#fff"/><g fill="#000" transform="translate(0 2)">${r}</g><text x="1" y="${h+12}" font-size="9" font-family="monospace">${c[0]}</text><text x="${8+3+1}" y="${h+12}" font-size="9" font-family="monospace" textLength="39" lengthAdjust="spacingAndGlyphs">${c.slice(1,7)}</text><text x="${8+50+2}" y="${h+12}" font-size="9" font-family="monospace" textLength="39" lengthAdjust="spacingAndGlyphs">${c.slice(7)}</text></svg>`;
  }
  const all=()=>DB.products||[];
  const used=()=>new Set(all().map(p=>cleanC(p.barcode)).filter(Boolean));

  // ── জেনারেটর ──
  const gcfg=()=>Object.assign({prefix:'200',start:1},_asLS('ss_bc_gen',{}));
  function nextCodes(n){
    const g=gcfg(),u=used(),out=[];let s=Math.max(1,+g.start||1);const pre=String(g.prefix||'200').replace(/\D/g,'').slice(0,6)||'200';
    while(out.length<n&&s<99999999){const body=(pre+String(s).padStart(12-pre.length,'0')).slice(0,12);if(body.length===12){const c=body+chk(body);if(!u.has(c))out.push(c);}s++;}
    return out;
  }
  window.bcGenSet=(k,v)=>{const g=_asLS('ss_bc_gen',{});g[k]=k==='prefix'?String(v).replace(/\D/g,'').slice(0,6):Math.max(1,parseInt(v)||1);_asSv('ss_bc_gen',g);asRender('barcodetools');};
  window.bcSel=(id,on)=>{if(!sel)sel=new Set();on?sel.add(id):sel.delete(id);asRender('barcodetools');};
  window.bcSelAll=on=>{sel=on?new Set(all().filter(p=>!cleanC(p.barcode)).map(p=>p.id)):new Set();asRender('barcodetools');};
  window.bcGenApply=function(){
    const ids=[...(sel||[])].filter(id=>{const p=all().find(x=>x.id===id);return p&&!cleanC(p.barcode);});
    if(!ids.length){toast(L('পণ্য বাছাই করুন','Select products'),'warn');return;}
    const codes=nextCodes(ids.length);if(codes.length<ids.length){toast(L('পর্যাপ্ত কোড তৈরি করা গেল না','Could not generate enough codes'),'error');return;}
    confirm2(L(`${ids.length}টি পণ্যে বারকোড বসাবেন?`,`Assign barcodes to ${ids.length} products?`),()=>{
      ids.forEach((id,i)=>{const p=all().find(x=>x.id===id);p.barcode=codes[i];});
      save(KEYS.products,DB.products);window._bcV=(window._bcV||0)+1;sel=new Set();
      try{logActivity('🏷️','বারকোড জেনারেট',ids.length+' পণ্য');}catch(e){}
      toast(L('বারকোড বসানো হয়েছে','Barcodes assigned'),'success');asRender('barcodetools');
    },L('হ্যাঁ, বসান','Yes, assign'),'btn-primary');
  };
  function genTab(){
    const g=gcfg(),no=all().filter(p=>!cleanC(p.barcode));if(!sel)sel=new Set(no.map(p=>p.id));
    const pick=no.filter(p=>sel.has(p.id)),codes=nextCodes(Math.max(pick.length,3));
    let h=asCards([[L('বারকোডহীন পণ্য','Without barcode'),no.length,no.length?'r':'g'],[L('বাছাই','Selected'),pick.length,''],[L('মোট পণ্য','Total products'),all().length,'']]);
    h+=`<p class="pf-n">${L('দোকানের ভেতরের ব্যবহারের জন্য বৈধ EAN-13 কোড (প্রিফিক্স ২০০–২৯৯ ইন-স্টোর রেঞ্জ) তৈরি হয়। আগের কোডের সাথে মিলবে না। বসানোর পর লেবেল প্রিন্ট করে পণ্যে লাগান।','Generates valid EAN-13 codes for in-store use (prefix 200–299 is the in-store range). Never duplicates an existing code. Print labels after assigning.')}</p>`;
    h+=`<div class="bcx-cfg"><label>${L('প্রিফিক্স','Prefix')}<input value="${E(g.prefix)}" inputmode="numeric" maxlength="6" onchange="bcGenSet('prefix',this.value)"></label><label>${L('শুরুর নম্বর','Start from')}<input type="number" min="1" value="${g.start}" onchange="bcGenSet('start',this.value)"></label></div>`;
    h+=`<div class="bcx-prev">${codes.slice(0,3).map(c=>`<figure>${eanSvg(c,44)}<figcaption data-no-i18n>${c}</figcaption></figure>`).join('')}</div>`;
    if(!no.length)return h+`<div class="bcx-ok">✅ ${L('সব পণ্যে বারকোড আছে','All products have barcodes')}</div>`;
    h+=`<div class="rc-btns"><button class="btn btn-primary btn-sm" onclick="bcGenApply()">🏷️ ${L('বাছাই করা পণ্যে বসান','Assign to selected')} (${pick.length})</button><button class="btn btn-ghost btn-sm" onclick="bcSelAll(true)">${L('সব বাছাই','Select all')}</button><button class="btn btn-ghost btn-sm" onclick="bcSelAll(false)">${L('বাছাই বাতিল','Clear')}</button><button class="btn btn-ghost btn-sm" onclick="openLabelPrintStudio()">🖨️ ${L('লেবেল স্টুডিও','Label studio')}</button></div>`;
    h+=`<div class="tbl-wrap"><table class="tbl"><thead><tr><th></th><th>${L('পণ্য','Product')}</th><th>${L('নতুন কোড','New code')}</th></tr></thead><tbody>${no.slice(0,60).map(p=>{const i=pick.indexOf(p);return `<tr><td><input type="checkbox" ${sel.has(p.id)?'checked':''} onchange="bcSel('${p.id}',this.checked)" aria-label="${E(p.name)}"></td><td>${E(p.name)}</td><td data-no-i18n>${i>=0&&codes[i]?codes[i]:'—'}</td></tr>`;}).join('')}</tbody></table></div>${no.length>60?`<p class="pf-n">${L('প্রথম ৬০টি দেখানো হলো','Showing first 60')}</p>`:''}`;
    return h;
  }

  // ── স্বাস্থ্য পরীক্ষা ──
  function issues(){
    const map={};all().forEach(p=>{const c=cleanC(p.barcode).toLowerCase();if(c)(map[c]=map[c]||[]).push(p);});
    const out=[];
    all().forEach(p=>{
      const raw=String(p.barcode==null?'':p.barcode),c=cleanC(raw);
      if(!c){out.push({k:'miss',p,t:L('বারকোড নেই','No barcode')});return;}
      if(raw!==c)out.push({k:'ws',p,t:L('অদৃশ্য/বাড়তি ফাঁকা অক্ষর আছে','Hidden / extra whitespace')});
      if(c.length<4)out.push({k:'short',p,t:L('খুব ছোট কোড','Very short code')});
      if(/^\d{13}$/.test(c)&&!validEan(c))out.push({k:'sum',p,t:L('EAN-13 চেক ডিজিট ভুল (সঠিক: ','EAN-13 check digit wrong (correct: ')+c.slice(0,12)+chk(c.slice(0,12))+')'});
      if(map[c.toLowerCase()].length>1&&map[c.toLowerCase()][0]!==p)out.push({k:'dup',p,t:L('ডুপ্লিকেট — আরেক পণ্যেও আছে: ','Duplicate — also on: ')+map[c.toLowerCase()][0].name});
    });
    return out;
  }
  window.bcFix=function(id,k){
    const p=all().find(x=>x.id===id);if(!p)return;const c=cleanC(p.barcode);
    if(k==='ws')p.barcode=c;else if(k==='sum')p.barcode=c.slice(0,12)+chk(c.slice(0,12));else if(k==='dup'||k==='short'){const n=nextCodes(1)[0];if(!n)return;p.barcode=n;}
    save(KEYS.products,DB.products);window._bcV=(window._bcV||0)+1;toast(L('ঠিক করা হয়েছে','Fixed'),'success');asRender('barcodetools');
  };
  window.bcFixAll=function(){
    const a=issues().filter(x=>x.k==='ws'||x.k==='sum');if(!a.length){toast(L('স্বয়ংক্রিয় সমাধানযোগ্য কিছু নেই','Nothing to auto-fix'),'info');return;}
    confirm2(L(`${a.length}টি সমস্যা স্বয়ংক্রিয়ভাবে ঠিক করবেন? (ফাঁকা অক্ষর ও চেক ডিজিট)`,`Auto-fix ${a.length} issues? (whitespace and check digits)`),()=>{a.forEach(x=>{const c=cleanC(x.p.barcode);x.p.barcode=x.k==='ws'?c:c.slice(0,12)+chk(c.slice(0,12));});save(KEYS.products,DB.products);window._bcV=(window._bcV||0)+1;toast(L('ঠিক হয়েছে','Fixed'),'success');asRender('barcodetools');},L('হ্যাঁ','Yes'),'btn-primary');
  };
  function checkTab(){
    const I=issues(),by=k=>I.filter(x=>x.k===k).length,real=I.filter(x=>x.k!=='miss').length;
    const score=all().length?Math.round(100*(1-I.length/all().length)):100;
    let h=asCards([[L('স্বাস্থ্য স্কোর','Health score'),Math.max(0,score)+'%',score>=90?'g':score>=60?'':'r'],[L('বারকোড নেই','Missing'),by('miss'),by('miss')?'r':'g'],[L('ডুপ্লিকেট','Duplicates'),by('dup'),by('dup')?'r':'g'],[L('চেক ডিজিট ভুল','Bad check digit'),by('sum'),by('sum')?'r':'g']]);
    if(!I.length)return h+`<div class="bcx-ok">✅ ${L('কোনো সমস্যা নেই','No problems found')}</div>`;
    h+=`<div class="rc-btns"><button class="btn btn-primary btn-sm" onclick="bcFixAll()">🛠️ ${L('স্বয়ংক্রিয় ঠিক করুন','Auto-fix')}</button><button class="btn btn-ghost btn-sm" onclick="bcTab2('gen')">🏷️ ${L('বারকোডহীনে কোড বসান','Generate missing')}</button></div>`;
    h+=`<div class="tbl-wrap"><table class="tbl"><thead><tr><th>${L('পণ্য','Product')}</th><th>${L('বারকোড','Barcode')}</th><th>${L('সমস্যা','Issue')}</th><th></th></tr></thead><tbody>${I.filter(x=>x.k!=='miss').slice(0,80).map(x=>`<tr><td>${E(x.p.name)}</td><td data-no-i18n>${E(cleanC(x.p.barcode))}</td><td>${x.t}</td><td>${x.k==='miss'?'':`<button class="btn btn-ghost btn-sm" onclick="bcFix('${x.p.id}','${x.k}')">🛠️ ${L('ঠিক করুন','Fix')}</button>`}</td></tr>`).join('')||`<tr><td colspan="4" class="pf-n">${L('শুধু বারকোডহীন পণ্য আছে — জেনারেটর ট্যাব দেখুন','Only missing barcodes — see the Generator tab')}</td></tr>`}</tbody></table></div>`;
    return h;
  }

  // ── টেস্ট স্ক্যান ──
  window.bcLook=function(v){
    const c=cleanC(v),o=$('bcxRes');if(!o)return;if(!c){o.innerHTML='';return;}
    const p=findProductByBarcode(c);let h='';
    if(/^\d{13}$/.test(c))h+=`<p class="${validEan(c)?'bc-ok':'bc-bad'}">${validEan(c)?'✅ '+L('বৈধ EAN-13','Valid EAN-13'):'⚠️ '+L('EAN-13 চেক ডিজিট ভুল','Invalid EAN-13 check digit')}</p>`;
    if(p){h+=`<div class="bcx-card"><b>${E(p.name)}</b><span>${L('মূল্য','Price')}: ${fmt(p.price)} · ${L('স্টক','Stock')}: ${+p.stock||0}</span><span data-no-i18n>${E(p.barcode||'')}</span><div class="rc-btns"><button class="btn btn-ghost btn-sm" onclick="printBarcodeLabel('${p.id}')">🖨️ ${L('লেবেল','Label')}</button></div></div>`;if(validEan(cleanC(p.barcode)))h+=`<div class="bcx-prev"><figure>${eanSvg(cleanC(p.barcode))}</figure></div>`;}
    else h+=`<p class="bc-bad">❌ ${L('এই কোডে কোনো পণ্য নেই','No product has this code')}</p>`;
    o.innerHTML=h;
  };
  function lookTab(){return `<p class="pf-n">${L('যেকোনো বারকোড স্ক্যান করুন বা লিখুন — কোন পণ্য, কোড বৈধ কি না, আর ছাপার নমুনা দেখুন।','Scan or type any barcode to see which product it is, whether it is valid, and a print preview.')}</p><div class="bc-cin"><input id="bcxIn" type="text" autocomplete="off" placeholder="${L('স্ক্যান করুন বা কোড লিখুন','Scan or type a code')}" oninput="bcLook(this.value)" aria-label="${L('টেস্ট স্ক্যান','Test scan')}"></div><div id="bcxRes"></div>`;}

  // ── লগ অ্যানালিটিক্স ──
  window.bcLogExp=function(){const lg=_asLS('ss_bc_log',[]);if(!lg.length){toast(L('লগ খালি','Log is empty'),'warn');return;}_exportRows([[L('সময়','Time'),L('কোড','Code'),L('পণ্য','Product'),L('ফলাফল','Result'),L('উৎস','Source')],...lg.map(x=>{const p=x.p&&all().find(y=>y.id===x.p);return [new Date(x.t).toLocaleString('en-GB'),x.c,p?p.name:'',x.p?'OK':'Not found',x.s||''];})],{file:'barcode-scan-log',title:L('স্ক্যান লগ','Scan log')});};
  window.bcLogQ=function(v){const q=String(v||'').toLowerCase();document.querySelectorAll('#bcxLog tbody tr').forEach(r=>{r.style.display=!q||r.textContent.toLowerCase().includes(q)?'':'none';});};
  function logExtra(){
    const lg=_asLS('ss_bc_log',[]);if(!lg.length)return '';
    const hrs=Array(24).fill(0);lg.forEach(x=>hrs[new Date(x.t).getHours()]++);const mx=Math.max(1,...hrs);
    const top={};lg.filter(x=>x.p).forEach(x=>top[x.p]=(top[x.p]||0)+1);
    const tp=Object.entries(top).sort((a,b)=>b[1]-a[1]).slice(0,5);const tm=tp[0]?tp[0][1]:1;
    const rate=Math.round(100*lg.filter(x=>x.p).length/lg.length);
    return `<h4 class="st-h">${L('অ্যানালিটিক্স','Analytics')} <small>(${L('সফলতার হার','success rate')} ${rate}%)</small></h4><div class="bcx-an"><div><small>${L('ঘণ্টা অনুযায়ী স্ক্যান','Scans by hour')}</small><div class="bcx-hr" role="img" aria-label="${L('ঘণ্টা অনুযায়ী স্ক্যান','Scans by hour')}">${hrs.map((n,i)=>`<i title="${i}:00 — ${n}" style="height:${Math.max(3,Math.round(n/mx*100))}%"></i>`).join('')}</div><div class="bcx-ax"><span>0</span><span>6</span><span>12</span><span>18</span><span>23</span></div></div><div><small>${L('সবচেয়ে বেশি স্ক্যান','Most scanned')}</small>${tp.map(([id,n])=>{const p=all().find(x=>x.id===id);return `<div class="bcx-bar"><span>${E(p?p.name:id)}</span><b style="width:${Math.round(n/tm*100)}%"></b><em>${n}</em></div>`;}).join('')}</div></div><div class="rc-btns"><input class="bcx-q" type="search" placeholder="${L('লগে খুঁজুন…','Search the log…')}" oninput="bcLogQ(this.value)" aria-label="${L('লগে খুঁজুন','Search the log')}"><button class="btn btn-ghost btn-sm" onclick="bcLogExp()">📥 ${L('এক্সপোর্ট','Export')}</button></div>`;
  }

  // ── ট্যাব বার ও রেন্ডার ──
  const TABS=()=>[['log',L('স্ক্যান লগ','Scan log')],['count',L('স্টক গণনা','Stock count')],['gen',L('জেনারেটর','Generator')],['check',L('স্বাস্থ্য','Health')],['look',L('টেস্ট স্ক্যান','Test scan')],['set',L('সেটিং','Settings')]];
  window.bcTab2=function(t){if(['gen','check','look'].includes(t)){mine=t;asRender('barcodetools');}else{mine=null;oldTab(t);}};
  pg().render=function(box){
    if(mine){box.innerHTML=asTabs(TABS(),mine,'bcTab2')+`<div class="bcx-body">${mine==='gen'?genTab():mine==='check'?checkTab():lookTab()}</div>`;if(mine==='look')setTimeout(()=>{const i=$('bcxIn');if(i)i.focus();},60);return;}
    oldRender(box);
    const cur=(box.querySelector('.sr-tabs button.on')||{}).getAttribute?(box.querySelector('.sr-tabs button.on').getAttribute('onclick').match(/'(\w+)'/)||[])[1]:'log';
    const old=box.querySelector('.sr-tabs');if(old)old.outerHTML=asTabs(TABS(),cur,'bcTab2');
    if(cur==='log'){const ex=logExtra();if(ex)box.insertAdjacentHTML('beforeend',ex);const tb=[...box.querySelectorAll('.tbl-wrap')].pop();if(tb)tb.id='bcxLog';}
  };
  setTimeout(asInit,700);
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"জেনারেটর":"Generator","স্বাস্থ্য":"Health","টেস্ট স্ক্যান":"Test scan"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
