/* ══ এক্সপোর্ট / ইমপোর্ট প্লাস (v67) ══ */
const _xiLS=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const _xiSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const _xiE=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const _xiO=()=>({delim:',',bom:true,hdr:true,..._xiLS('ss_export_opts',{})});
/* ---------- CSV: delimiter-aware export ---------- */
function _exportCsv(rows,filename){
  const o=_xiO(),d=o.delim==='tab'?'\t':o.delim,cell=v=>{let s=_csvCell(v);if(d!==','&&s.includes(d)&&!/^".*"$/.test(s))s='"'+s.replace(/"/g,'""')+'"';return s;};
  const csv=rows.slice(o.hdr?0:1).map(r=>r.map(cell).join(d)).join('\r\n');
  _saveBlob(new Blob([(o.bom?'﻿':'')+csv],{type:'text/csv;charset=utf-8'}),filename);
}
/* ---------- export center ---------- */
function _exportRows(rows,opts,fmt){
  opts=opts||{};if(!rows||rows.length<2){toast('কোনো ডেটা নেই','warn');return;}
  if(fmt==='xlsx'||fmt==='csv'){_exportRun(rows,opts,fmt);return;}
  window._xpPending={rows,opts,cols:rows[0].map((_,i)=>i)};
  _xiExpUI();
}
function _xiExpUI(){
  const p=window._xpPending;if(!p)return;const o=_xiO(),H=p.rows[0];let last='xlsx';try{last=localStorage.getItem('ss_export_fmt')||'xlsx';}catch(e){}
  const pv=p.rows.slice(1,4).map(r=>`<tr>${p.cols.map(i=>`<td data-no-i18n>${_xiE(String(r[i]==null?'':r[i]).slice(0,22))}</td>`).join('')}</tr>`).join('');
  openModal('📥 এক্সপোর্ট',`<div class="xi-top"><b>${_xiE(p.opts.title||'')}</b><small>${(p.rows.length-1).toLocaleString('bn-BD')}টি সারি · ${p.cols.length}/${H.length}টি কলাম</small></div>
  <details class="xi-cols"><summary>🧩 কলাম বাছাই করুন</summary><div class="xi-cl">${H.map((h,i)=>`<label><input type="checkbox" ${p.cols.includes(i)?'checked':''} onchange="xiCol(${i},this.checked)"> <span data-no-i18n>${_xiE(h)}</span></label>`).join('')}</div></details>
  <div class="xi-pv"><table><thead><tr>${p.cols.map(i=>`<th data-no-i18n>${_xiE(H[i])}</th>`).join('')}</tr></thead><tbody>${pv}</tbody></table></div>
  <div class="xi-o"><label>ফাইলের নাম <input id="xiFile" value="${_xiE(p.opts.file||'Export-'+today())}" data-no-i18n></label>
  <label>CSV বিভাজক <select onchange="xiOpt('delim',this.value)"><option value="," ${o.delim===','?'selected':''}>কমা ( , )</option><option value=";" ${o.delim===';'?'selected':''}>সেমিকোলন ( ; )</option><option value="tab" ${o.delim==='tab'?'selected':''}>ট্যাব</option></select></label>
  <label class="pf-c"><input type="checkbox" ${o.bom?'checked':''} onchange="xiOpt('bom',this.checked)"> Excel-এর জন্য বাংলা এনকোডিং (BOM)</label><label class="pf-c"><input type="checkbox" ${o.hdr?'checked':''} onchange="xiOpt('hdr',this.checked)"> হেডার সারি রাখুন (CSV)</label></div>`,
  `<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button><button class="btn btn-ghost" onclick="xiGo('copy')">📋 কপি</button><button class="btn btn-ghost ${last==='csv'?'xi-last':''}" onclick="xiGo('csv')">📄 CSV</button><button class="btn btn-ghost" onclick="xiGo('json')">{ } JSON</button><button class="btn btn-primary" onclick="xiGo('xlsx')">📊 Excel</button>`);
}
function xiOpt(k,v){const o=_xiO();o[k]=v;_xiSet('ss_export_opts',o);}
function xiCol(i,on){const p=window._xpPending;if(!p)return;const s=new Set(p.cols);on?s.add(i):s.delete(i);p.cols=[...s].sort((a,b)=>a-b);p.file=($('xiFile')||{}).value;const keep=document.querySelector('.xi-cols');const open=keep&&keep.open;_xiExpUI();if(open){const d=document.querySelector('.xi-cols');if(d)d.open=true;}}
function xiGo(fmt){
  const p=window._xpPending;if(!p)return;if(!p.cols.length){toast('অন্তত একটি কলাম বেছে নিন','warn');return;}
  const name=(($('xiFile')||{}).value||p.opts.file||'Export').trim().replace(/[\\/:*?"<>|]+/g,'-'),rows=p.rows.map(r=>p.cols.map(i=>r[i])),H=rows[0];
  const opts={...p.opts,file:name,sum:(p.opts.sum||[]).filter(s=>H.includes(s))};
  if(fmt==='copy'){const t=rows.map(r=>r.map(v=>String(v==null?'':v).replace(/[\t\r\n]+/g,' ')).join('\t')).join('\n');navigator.clipboard?.writeText(t).then(()=>{toast('📋 কপি হয়েছে — Excel/Sheets-এ পেস্ট করুন');closeModal();}).catch(()=>toast('কপি করা যায়নি','warn'));return;}
  if(fmt==='json'){const o=rows.slice(1).map(r=>Object.fromEntries(H.map((h,i)=>[h,r[i]])));_saveBlob(new Blob([JSON.stringify(o,null,2)],{type:'application/json'}),name+'.json');toast('JSON ফাইল ডাউনলোড হচ্ছে','success');logActivity('📥','এক্সপোর্ট',`${opts.title||name} — JSON, ${rows.length-1}টি সারি`);closeModal();return;}
  window._xpPending=null;closeModal();_exportRun(rows,opts,fmt);
}
function _exportPick(fmt){xiGo(fmt);}
/* ---------- all data → one workbook ---------- */
function xiAllExcel(){
  const cn=id=>{const c=DB.cats.find(x=>x.id===id);return c?c.name:'';};
  const S=[
   {name:'পণ্য',title:'পণ্য তালিকা',rows:[['নাম','ক্যাটাগরি','বিক্রয়দাম','ক্রয়দাম','স্টক','একক','বারকোড']].concat(DB.products.map(p=>[p.name,cn(p.cat),+p.price||0,+p.cost||0,+p.stock||0,p.unit||'',p.barcode||'']))},
   {name:'বিক্রয়',title:'বিক্রয় তালিকা',rows:[['বিল','তারিখ','কাস্টমার','ফোন','পেমেন্ট','মোট','বাকি']].concat(DB.sales.map(s=>[s.id,localDate(s.time),s.custName||'',s.custPhone||'',s.payment||'',+s.total||0,+s.dueAmount||0]))},
   {name:'অর্ডার',title:'অনলাইন অর্ডার',rows:[['অর্ডার','তারিখ','কাস্টমার','ফোন','স্ট্যাটাস','মোট']].concat(DB.orders.map(o=>[o.id,localDate(o.time),o.custName||'',o.custPhone||'',o.status||'',+o.total||0]))},
   {name:'খরচ',title:'খরচের তালিকা',rows:[['তারিখ','ক্যাটাগরি','শিরোনাম','পরিমাণ','নোট']].concat((DB.expenses||[]).map(e=>[e.date||'',e.cat||'',e.title||'',+e.amount||0,e.note||'']))}
  ].filter(s=>s.rows.length>1);
  if(!S.length){toast('এক্সপোর্টের মতো ডেটা নেই','warn');return;}
  _saveBlob(_xlsxBlob(S),`SuperShop-all-data-${today()}.xlsx`);toast(`📦 ${S.length}টি শিটসহ Excel নামছে`,'success');logActivity('📥','সব ডেটা Excel এক্সপোর্ট',S.map(s=>s.name).join(', '));
}
/* ---------- xlsx / csv reader ---------- */
async function _xiInflate(u8){const ds=new DecompressionStream('deflate-raw'),w=ds.writable.getWriter();w.write(u8);w.close();return new Uint8Array(await new Response(ds.readable).arrayBuffer());}
async function _xiUnzip(buf){
  const dv=new DataView(buf),u8=new Uint8Array(buf);let e=buf.byteLength-22;while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw new Error('zip নয়');
  const n=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const out={},td=new TextDecoder();
  for(let i=0;i<n;i++){if(dv.getUint32(p,true)!==0x02014b50)break;const m=dv.getUint16(p+10,true),cs=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true),name=td.decode(u8.subarray(p+46,p+46+nl));
    p+=46+nl+xl+cl;if(!/^xl\/(sharedStrings\.xml|worksheets\/sheet\d+\.xml|workbook\.xml)$/.test(name))continue;
    const ds=lo+30+dv.getUint16(lo+26,true)+dv.getUint16(lo+28,true),raw=u8.subarray(ds,ds+cs);out[name]=td.decode(m===0?raw:await _xiInflate(raw));}
  return out;
}
const _xiColN=r=>{let n=0;for(const ch of r.replace(/\d/g,''))n=n*26+ch.charCodeAt(0)-64;return n-1;};
async function _xiReadXlsx(buf){
  const z=await _xiUnzip(buf),P=new DOMParser(),ss=[];
  if(z['xl/sharedStrings.xml']){P.parseFromString(z['xl/sharedStrings.xml'],'text/xml').querySelectorAll('si').forEach(si=>ss.push([...si.querySelectorAll('t')].map(t=>t.textContent).join('')));}
  const f=Object.keys(z).filter(k=>/worksheets\/sheet\d+/.test(k)).sort((a,b)=>parseInt(a.match(/\d+/g).pop())-parseInt(b.match(/\d+/g).pop()))[0];if(!f)throw new Error('শিট পাওয়া যায়নি');
  const rows=[];P.parseFromString(z[f],'text/xml').querySelectorAll('sheetData > row').forEach(r=>{const row=[];r.querySelectorAll(':scope > c').forEach(c=>{const t=c.getAttribute('t'),v=c.querySelector('v'),idx=_xiColN(c.getAttribute('r')||'A1');let val='';
    if(t==='s')val=ss[+(v&&v.textContent)]||'';else if(t==='inlineStr')val=[...c.querySelectorAll('t')].map(x=>x.textContent).join('');else if(v)val=v.textContent;row[idx]=val;});
    rows.push([...row].map(x=>x==null?'':x));});
  return rows;
}
function _xiParseCsv(text){
  text=text.replace(/^﻿/,'');const first=text.split(/\r?\n/).find(l=>l.trim())||'',cnt=c=>(first.match(new RegExp(c==='\t'?'\t':'\\'+c,'g'))||[]).length;
  const d=[',',';','\t'].sort((a,b)=>cnt(b)-cnt(a))[0],rows=[];let cur=[],f='',q=false;
  for(let i=0;i<text.length;i++){const c=text[i];if(q){if(c==='"'){if(text[i+1]==='"'){f+='"';i++;}else q=false;}else f+=c;}else if(c==='"')q=true;else if(c===d){cur.push(f);f='';}else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;cur.push(f);f='';if(cur.some(x=>x.trim()!==''))rows.push(cur);cur=[];}else f+=c;}
  cur.push(f);if(cur.some(x=>x.trim()!==''))rows.push(cur);return rows.map(r=>r.map(x=>x.trim()));
}
async function _xiReadFile(file){
  const buf=await file.arrayBuffer(),u=new Uint8Array(buf);
  if(u[0]===0x50&&u[1]===0x4b){if(typeof DecompressionStream==='undefined')throw new Error('এই ব্রাউজারে Excel পড়া যাচ্ছে না — CSV ব্যবহার করুন');return _xiReadXlsx(buf);}
  let t=new TextDecoder('utf-8').decode(buf);if(t.includes('�')){try{t=new TextDecoder('windows-1252').decode(buf);}catch(e){}}return _xiParseCsv(t);
}
/* ---------- import center ---------- */
const _XI_T={
 products:{l:'📦 পণ্য',f:[['name','নাম',1,/নাম|name|product|পণ্য|item/i],['cat','ক্যাটাগরি',0,/ক্যাটাগরি|category|cat|ধরন/i],['price','বিক্রয়দাম',1,/বিক্রয়|দাম|price|sell|mrp/i],['cost','ক্রয়দাম',0,/ক্রয়|cost|buy|purchase/i],['stock','স্টক',0,/স্টক|stock|qty|quantity|পরিমাণ/i],['unit','একক',0,/একক|unit|uom/i],['barcode','বারকোড',0,/বারকোড|barcode|sku|কোড|code/i]],tpl:[['নাম','ক্যাটাগরি','বিক্রয়দাম','ক্রয়দাম','স্টক','একক','বারকোড'],['চিনি (১ কেজি)','মুদি',135,120,50,'কেজি','BC1001']]},
 stock:{l:'🔁 স্টক আপডেট',f:[['key','বারকোড বা নাম',1,/বারকোড|barcode|sku|নাম|name|পণ্য/i],['qty','পরিমাণ',1,/পরিমাণ|qty|quantity|স্টক|stock/i]],tpl:[['বারকোড','পরিমাণ'],['BC1001',20]]},
 expenses:{l:'💸 খরচ',f:[['date','তারিখ',0,/তারিখ|date/i],['cat','ক্যাটাগরি',0,/ক্যাটাগরি|category|খাত|cat/i],['amount','পরিমাণ',1,/পরিমাণ|amount|টাকা|total|মোট/i],['title','শিরোনাম',0,/শিরোনাম|title|বিবরণ|description/i],['note','নোট',0,/নোট|note|মন্তব্য/i]],tpl:[['তারিখ','ক্যাটাগরি','শিরোনাম','পরিমাণ','নোট'],[today(),'Utilities','বিদ্যুৎ বিল',2500,'']]}
};
const _xi={type:'products',rows:null,hi:0,map:{},mode:'skip',stockMode:'set',file:''};
function _xiNum(v){if(typeof v==='number')return v;let s=String(v==null?'':v).replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/[৳,\s]|tk|taka|বিডিটি/gi,'');const n=parseFloat(s);return Number.isFinite(n)?n:NaN;}
function _xiDate(v){let s=String(v==null?'':v).trim().replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d));if(!s)return today();if(/^\d{5}(\.\d+)?$/.test(s)&&+s>20000&&+s<80000)return new Date(Date.UTC(1899,11,30)+Math.floor(+s)*86400000).toISOString().slice(0,10);
  let m=s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);if(m)return `${m[1]}-${m[2].padStart(2,'0')}-${m[3].padStart(2,'0')}`;m=s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/);if(m)return `${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`;return '';}
function ximport(type){
  if(type)_xi.type=type;_xi.rows=null;_xi.map={};
  const T=_XI_T[_xi.type],und=_xiLS('ss_import_undo',null);
  openModal('📥 ইমপোর্ট সেন্টার',`<div class="lg-chips" role="group">${Object.entries(_XI_T).map(([k,t])=>`<button type="button" class="${_xi.type===k?'on':''}" onclick="ximport('${k}')">${t.l}</button>`).join('')}</div>
  <div class="xi-drop" id="xiDrop"><input type="file" id="xiFile2" accept=".csv,.txt,.tsv,.xlsx" onchange="xiPick(this.files[0])"><div>📂 <b>Excel (.xlsx) বা CSV ফাইল</b> এখানে ছাড়ুন বা বেছে নিন<small>প্রথম শিট পড়া হবে · হেডার সারি নিজে খুঁজে নেবে</small></div></div>
  <div class="xi-tpl"><span>টেমপ্লেট:</span><button class="btn btn-ghost btn-sm" onclick="xiTpl('csv')">📄 CSV</button><button class="btn btn-ghost btn-sm" onclick="xiTpl('xlsx')">📊 Excel</button><button class="btn btn-ghost btn-sm" onclick="xiAllExcel()">📦 সব ডেটা Excel-এ নিন</button>${und?`<button class="btn btn-warn btn-sm" onclick="xiUndo()">↩️ শেষ ইমপোর্ট বাতিল (${_xiE(und.label)})</button>`:''}</div><div id="xiBody"></div>`,
  `<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button><button class="btn btn-primary" id="xiRun" onclick="xiRun()" disabled>📥 ইমপোর্ট করুন</button>`);
  const d=$('xiDrop');['dragover','dragenter'].forEach(e=>d.addEventListener(e,ev=>{ev.preventDefault();d.classList.add('on');}));['dragleave','drop'].forEach(e=>d.addEventListener(e,ev=>{ev.preventDefault();d.classList.remove('on');}));d.addEventListener('drop',ev=>{const f=ev.dataTransfer.files[0];if(f)xiPick(f);});
}
function xiTpl(fmt){const T=_XI_T[_xi.type];if(fmt==='csv')_exportCsv(T.tpl,`template-${_xi.type}.csv`);else _saveBlob(_xlsxBlob([{name:'টেমপ্লেট',title:T.l.replace(/^\S+\s/,'')+' ইমপোর্ট টেমপ্লেট',rows:T.tpl}]),`template-${_xi.type}.xlsx`);}
async function xiPick(file){
  if(!file)return;_xi.file=file.name;
  try{const rows=await _xiReadFile(file);if(rows.length<2){toast('ফাইলে ডেটা নেই','warn');return;}
    let best=0,bn=0;rows.slice(0,10).forEach((r,i)=>{const n=r.filter(x=>String(x).trim()!=='').length;if(n>bn){bn=n;best=i;}});
    _xi.rows=rows;_xi.hi=best;_xiAuto();_xiPreview();}
  catch(e){console.error(e);toast('ফাইল পড়া যায়নি: '+e.message,'danger');}
}
function _xiAuto(){const H=_xi.rows[_xi.hi],T=_XI_T[_xi.type];_xi.map={};T.f.forEach(([k,,,re])=>{const i=H.findIndex((h,j)=>re.test(String(h))&&!Object.values(_xi.map).includes(j));if(i>=0)_xi.map[k]=i;});}
function xiMap(k,v){_xi.map[k]=v===''?undefined:+v;_xiPreview();}
function xiHdr(v){_xi.hi=+v;_xiAuto();_xiPreview();}
function xiSet(k,v){_xi[k]=v;_xiPreview();}
function _xiBuild(){
  const T=_XI_T[_xi.type],R=_xi.rows.slice(_xi.hi+1),g=(r,k)=>_xi.map[k]==null?'':r[_xi.map[k]],out=[];
  const byBar=new Map(DB.products.filter(p=>p.barcode).map(p=>[String(p.barcode).toLowerCase(),p])),byName=new Map(DB.products.map(p=>[p.name.toLowerCase(),p])),seen=new Set();
  R.forEach((r,i)=>{if(!r.some(x=>String(x).trim()!==''))return;const o={n:i+_xi.hi+2,st:'new',msg:'',d:{}};
    if(_xi.type==='products'){const name=String(g(r,'name')).trim(),price=_xiNum(g(r,'price')),cost=_xiNum(g(r,'cost')),stock=_xiNum(g(r,'stock')),bc=String(g(r,'barcode')).trim();
      o.d={name,cat:String(g(r,'cat')).trim(),price,cost:isNaN(cost)?0:cost,stock:isNaN(stock)?0:Math.round(stock),unit:String(g(r,'unit')).trim()||'পিস',barcode:bc};
      if(!name)o.st='err',o.msg='নাম নেই';else if(isNaN(price)||price<=0)o.st='err',o.msg='বিক্রয়দাম ঠিক নয়';else if(stock<0)o.st='err',o.msg='স্টক ঋণাত্মক';
      else{const ex=(bc&&byBar.get(bc.toLowerCase()))||byName.get(name.toLowerCase()),key=(bc||name).toLowerCase();if(seen.has(key))o.st='skip',o.msg='ফাইলে ডুপ্লিকেট';else if(ex){o.ex=ex;if(_xi.mode==='update')o.st='upd',o.msg='আপডেট হবে';else o.st='skip',o.msg='আগে থেকেই আছে';}seen.add(key);}}
    else if(_xi.type==='stock'){const k=String(g(r,'key')).trim(),q=_xiNum(g(r,'qty'));o.d={key:k,qty:q};const ex=k&&(byBar.get(k.toLowerCase())||byName.get(k.toLowerCase()));
      if(!k)o.st='err',o.msg='পণ্য চিহ্নিত নয়';else if(isNaN(q))o.st='err',o.msg='পরিমাণ ঠিক নয়';else if(!ex)o.st='err',o.msg='পণ্য পাওয়া যায়নি';else if(_xi.stockMode==='set'&&q<0)o.st='err',o.msg='স্টক ঋণাত্মক হবে';else{o.ex=ex;o.st='upd';o.msg=`${ex.stock} → ${_xi.stockMode==='set'?q:ex.stock+q}`;}}
    else{const a=_xiNum(g(r,'amount')),dt=_xiDate(g(r,'date'));o.d={date:dt,cat:String(g(r,'cat')).trim()||'Other',amount:a,title:String(g(r,'title')).trim(),note:String(g(r,'note')).trim()};
      if(isNaN(a)||a<=0)o.st='err',o.msg='পরিমাণ ঠিক নয়';else if(!dt)o.st='err',o.msg='তারিখ বোঝা যায়নি';}
    o.raw=r;out.push(o);});
  return out;
}
function _xiPreview(){
  const b=$('xiBody');if(!b||!_xi.rows)return;const T=_XI_T[_xi.type],H=_xi.rows[_xi.hi],res=_xiBuild(),c=s=>res.filter(x=>x.st===s).length,opt=`<option value="">— বাদ —</option>`;
  _xi.res=res;
  b.innerHTML=`<div class="xi-top"><b data-no-i18n>${_xiE(_xi.file)}</b><small>${res.length}টি সারি · হেডার: সারি ${_xi.hi+1}</small> <select onchange="xiHdr(this.value)" aria-label="হেডার সারি">${_xi.rows.slice(0,10).map((_,i)=>`<option value="${i}" ${i===_xi.hi?'selected':''}>হেডার = সারি ${i+1}</option>`).join('')}</select></div>
  <div class="xi-map">${T.f.map(([k,l,req])=>`<label>${l}${req?' *':''}<select onchange="xiMap('${k}',this.value)">${opt}${H.map((h,i)=>`<option value="${i}" ${_xi.map[k]===i?'selected':''} data-no-i18n>${_xiE(String(h)||'কলাম '+(i+1))}</option>`).join('')}</select></label>`).join('')}</div>
  <div class="xi-opt">${_xi.type==='products'?`<label>আগে থেকে থাকা পণ্য <select onchange="xiSet('mode',this.value)"><option value="skip" ${_xi.mode==='skip'?'selected':''}>বাদ দিন</option><option value="update" ${_xi.mode==='update'?'selected':''}>দাম/স্টক আপডেট করুন</option></select></label>`:''}${_xi.type==='stock'?`<label>স্টক <select onchange="xiSet('stockMode',this.value)"><option value="set" ${_xi.stockMode==='set'?'selected':''}>এই সংখ্যায় সেট করুন</option><option value="add" ${_xi.stockMode==='add'?'selected':''}>বর্তমানের সাথে যোগ করুন</option></select></label>`:''}</div>
  <div class="xi-sum"><span class="ok">✅ নতুন ${c('new')}</span>${c('upd')?`<span class="up">🔄 আপডেট ${c('upd')}</span>`:''}${c('skip')?`<span>⏭️ বাদ ${c('skip')}</span>`:''}<span class="${c('err')?'bad':''}">❌ ত্রুটি ${c('err')}</span>${c('err')?`<button class="btn btn-ghost btn-sm" onclick="xiErrCsv()">📥 ত্রুটির সারি</button>`:''}</div>
  <div class="xi-pv"><table><thead><tr><th>#</th><th>অবস্থা</th>${T.f.map(f=>`<th>${f[1]}</th>`).join('')}</tr></thead><tbody>${res.slice(0,30).map(x=>`<tr class="xi-${x.st}"><td>${x.n}</td><td>${{new:'নতুন',upd:'আপডেট',skip:'বাদ',err:'ত্রুটি'}[x.st]}${x.msg?` <small>${_xiE(x.msg)}</small>`:''}</td>${T.f.map(([k])=>`<td data-no-i18n>${_xiE(x.d[k]==null||Number.isNaN(x.d[k])?'':x.d[k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${res.length>30?`<small style="color:var(--text2)">প্রথম ৩০টি দেখানো হচ্ছে</small>`:''}`;
  const miss=T.f.filter(f=>f[2]&&_xi.map[f[0]]==null);$('xiRun').disabled=!!miss.length||!(c('new')+c('upd'));
  if(miss.length)b.insertAdjacentHTML('afterbegin',`<div class="dv-issue">জরুরি কলাম ম্যাপ করুন: ${miss.map(f=>f[1]).join(', ')}</div>`);
}
function xiErrCsv(){const T=_XI_T[_xi.type],E=_xi.res.filter(x=>x.st==='err');_exportCsv([['সারি','কারণ',...(_xi.rows[_xi.hi]||[])],...E.map(x=>[x.n,x.msg,...x.raw])],`import-errors-${today()}.csv`);}
function xiRun(){
  const R=(_xi.res||[]).filter(x=>x.st==='new'||x.st==='upd');if(!R.length)return;const label=`${_XI_T[_xi.type].l.replace(/^\S+\s/,'')} ${R.length}টি`;
  const snap={type:_xi.type,label,at:Date.now(),prod:null,cats:null,exp:null};
  try{
  if(_xi.type==='expenses'){snap.exp=DB.expenses.map(e=>e.id);R.forEach(x=>DB.expenses.unshift({id:`e${uid()}`,title:x.d.title||x.d.cat,cat:x.d.cat,amount:x.d.amount,date:x.d.date,note:x.d.note||''}));save(KEYS.expenses,DB.expenses);if(typeof renderExp==='function')renderExp();}
  else{snap.prod=JSON.parse(JSON.stringify(DB.products));snap.cats=JSON.parse(JSON.stringify(DB.cats));let newCat=0;
    R.forEach(x=>{
      if(_xi.type==='stock'){const p=DB.products.find(q=>q.id===x.ex.id);if(p)p.stock=_xi.stockMode==='set'?x.d.qty:(+p.stock||0)+x.d.qty;return;}
      let cat=x.d.cat?DB.cats.find(c=>c.name.toLowerCase()===x.d.cat.toLowerCase()):null;if(!cat&&x.d.cat){cat={id:`c${uid()}`,name:x.d.cat,icon:'🏷️',color:'#0b7a4b'};DB.cats.push(cat);newCat++;}if(!cat)cat=DB.cats[0];
      if(x.st==='upd'){const p=DB.products.find(q=>q.id===x.ex.id);if(p){p.price=x.d.price;if(_xi.map.cost!=null)p.cost=x.d.cost;if(_xi.map.stock!=null)p.stock=x.d.stock;if(x.d.cat&&cat)p.cat=cat.id;}}
      else DB.products.push({id:`p${uid()}`,name:x.d.name,cat:cat?cat.id:'',price:x.d.price,cost:x.d.cost,stock:x.d.stock,unit:x.d.unit,barcode:x.d.barcode,icon:'📦',img:null,desc:''});});
    if(newCat)save(KEYS.cats,DB.cats);save(KEYS.products,DB.products);
    ['renderProducts','renderCats','renderShop'].forEach(f=>{try{window[f]&&window[f]();}catch(e){}});}
  }catch(e){console.error(e);toast('ইমপোর্টে সমস্যা: '+e.message,'danger');return;}
  try{_xiSet('ss_import_undo',snap);}catch(e){localStorage.removeItem('ss_import_undo');}
  closeModal();toast(`✅ ${label} ইমপোর্ট হয়েছে — প্রয়োজনে "বাতিল" করা যাবে`);logActivity('📥','ইমপোর্ট',`${label} (${_xi.file})`);realtimeUpdate();
}
function xiUndo(){
  const s=_xiLS('ss_import_undo',null);if(!s){toast('বাতিলের মতো কিছু নেই','warn');return;}
  confirm2(`শেষ ইমপোর্ট (${s.label}) বাতিল করে আগের অবস্থায় ফেরাবেন?`,()=>{
    if(s.exp){DB.expenses=DB.expenses.filter(e=>s.exp.includes(e.id));save(KEYS.expenses,DB.expenses);if(typeof renderExp==='function')renderExp();}
    if(s.prod){DB.products=s.prod;DB.cats=s.cats;save(KEYS.products,DB.products);save(KEYS.cats,DB.cats);['renderProducts','renderCats','renderShop'].forEach(f=>{try{window[f]&&window[f]();}catch(e){}});}
    localStorage.removeItem('ss_import_undo');toast('↩️ ইমপোর্ট বাতিল হয়েছে','warn');logActivity('↩️','ইমপোর্ট বাতিল',s.label);realtimeUpdate();});
}
function bulkImportCSV(){ximport('products');}
(function(){const o=window.renderExp;if(!o)return;window.renderExp=function(){const r=o.apply(this,arguments);try{const t=document.querySelector('#page-expenses .toolbar');if(t&&!$('xiExpBtn')){const sp=t.querySelector('.spacer');(sp||t.lastElementChild).insertAdjacentHTML('beforebegin','<button class="btn btn-ghost btn-sm" id="xiExpBtn" onclick="ximport(\'expenses\')">📥 ইমপোর্ট</button>');}}catch(e){}return r;};})();
