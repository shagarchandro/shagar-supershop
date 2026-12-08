// ══════════════════════════════════════
//  📥 এক্সপোর্ট ইঞ্জিন: Excel (.xlsx) ও CSV
//  • বাইরের লাইব্রেরি লাগে না — ইন্টারনেট ছাড়াও চলে
//  • Excel: রঙিন হেডার, ফ্রিজ করা শিরোনাম, ফিল্টার, ঠিক ফরম্যাটের সংখ্যা/তারিখ, যোগফল (SUBTOTAL)
//  • CSV: UTF-8 BOM (বাংলা ঠিক থাকে), সংখ্যা সংখ্যা হিসেবে, ফর্মুলা-ইনজেকশন থেকে সুরক্ষিত
//  ব্যবহার: _exportRows(rows,{file,title,sum,extra},fmt?) — rows-এর প্রথম সারি হেডার
//  fmt না দিলে "Excel নাকি CSV" জিজ্ঞেস করে।
// ══════════════════════════════════════
const _XP_TEXT_HEADER=/ফোন|বারকোড|কোড|আইডি|\bID\b|SKU|নম্বর|মাস$/i;

function _xpIsNum(v){
  if(typeof v==='number') return Number.isFinite(v);
  if(typeof v!=='string') return false;
  if(!/^-?\d+(\.\d+)?$/.test(v)) return false;
  const digits=v.replace(/^-/,'').split('.')[0];
  if(digits.length>15) return false;
  if(digits.length>1&&digits[0]==='0') return false;
  return true;
}
// প্রতিটি কলামের ধরন: text | money | int | num | date
function _xpTypes(rows){
  const n=Math.max(...rows.map(r=>r.length));
  const out=[];
  for(let c=0;c<n;c++){
    const vals=rows.slice(1).map(r=>r[c]).filter(v=>v!==''&&v!==null&&v!==undefined);
    if(!vals.length||_XP_TEXT_HEADER.test(String(rows[0][c]||''))){out.push('text');continue;}
    if(vals.every(v=>/^\d{4}-\d{2}-\d{2}$/.test(String(v)))){out.push('date');continue;}
    if(!vals.every(_xpIsNum)){out.push('text');continue;}
    const strs=vals.map(v=>String(v));
    if(/৳|টাকা|দাম|মূল্য|মোট|খরচ|লাভ|বেতন|ছাড়|Price|Total|Amount|Cost|Profit/i.test(String(rows[0][c]||''))&&!/সংখ্যা|পরিমাণ|স্টক|Qty|শতাংশ|%/i.test(String(rows[0][c]||''))){out.push('money');continue;}
    if(strs.every(s=>!s.includes('.'))) out.push('int');
    else if(strs.every(s=>!s.includes('.')||/\.\d{2}$/.test(s))&&strs.some(s=>s.includes('.'))) out.push('money');
    else out.push('num');
  }
  return out;
}

// ── CSV ──
function _csvCell(v){
  if(v===null||v===undefined) return '';
  if(typeof v==='number') return Number.isFinite(v)?String(v):'';
  let s=i18nStr(String(v));
  // =, +, -, @ দিয়ে শুরু হওয়া লেখা Excel-এ ফর্মুলা হয়ে যেতে পারে (ক্রেতার নামে দূষিত লেখা থাকতে পারে)
  if(/^[=+\-@\t\r]/.test(s)&&!/^[+-]?[\d\s().-]+$/.test(s)) s="'"+s;
  return /[",\r\n]/.test(s)||/^\s|\s$/.test(s)?`"${s.replace(/"/g,'""')}"`:s;
}
function _saveBlob(blob,filename){
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;a.download=filename;
  document.body.appendChild(a);a.click();
  setTimeout(()=>{try{document.body.removeChild(a);}catch(e){}URL.revokeObjectURL(url);},4000);
}
function _exportCsv(rows,filename){
  const csv=rows.map(r=>r.map(_csvCell).join(',')).join('\r\n');
  _saveBlob(new Blob(['﻿'+csv],{type:'text/csv;charset=utf-8'}),filename);
}
// পুরনো নামে ডাকা কোডের জন্য
function _downloadCSV(rows,filename){_exportCsv(rows,filename);}

// ── XLSX (ZIP-এর "store" মোডে নিজেই লেখা) ──
function _xlCol(i){let s='';i++;while(i>0){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26);}return s;}
function _xlEsc(v){return String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'');}
function _xlSerial(s){const [y,m,d]=String(s).split('-').map(Number);return Math.round((Date.UTC(y,m-1,d)-Date.UTC(1899,11,30))/864e5);}
function _xlBrand(){
  let h=String((DB.settings&&DB.settings.brandColor)||'').replace('#','');
  if(/^[0-9a-f]{3}$/i.test(h)) h=h.split('').map(c=>c+c).join('');
  if(!/^[0-9a-f]{6}$/i.test(h)) h='0a7d43';
  return h.toUpperCase();
}
function _xlTint(hex,mix){
  const c=[0,2,4].map(i=>parseInt(hex.substr(i,2),16));
  return c.map(v=>Math.round(v+(255-v)*mix).toString(16).padStart(2,'0')).join('').toUpperCase();
}
function _xlStyles(brand){
  const tint=_xlTint(brand,.88);
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<numFmts count="3"><numFmt numFmtId="164" formatCode="#,##0.00"/><numFmt numFmtId="165" formatCode="#,##0.##"/><numFmt numFmtId="166" formatCode="dd\\-mmm\\-yyyy"/></numFmts>
<fonts count="6">
<font><sz val="12"/><name val="Times New Roman"/><family val="1"/></font>
<font><b/><sz val="12"/><color rgb="FFFFFFFF"/><name val="Times New Roman"/><family val="1"/></font>
<font><b/><sz val="20"/><color rgb="FF${brand}"/><name val="Times New Roman"/><family val="1"/></font>
<font><sz val="11"/><color rgb="FF6B7F73"/><name val="Times New Roman"/><family val="1"/></font>
<font><b/><sz val="12"/><color rgb="FF17281F"/><name val="Times New Roman"/><family val="1"/></font>
<font><b/><sz val="13"/><color rgb="FF17281F"/><name val="Times New Roman"/><family val="1"/></font>
</fonts>
<fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FF${brand}"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FF${tint}"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFF4F8F5"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="3"><border><left/><right/><top/><bottom/><diagonal/></border>
<border><left/><right/><top/><bottom style="thin"><color rgb="FFE3EBE6"/></bottom><diagonal/></border>
<border><left/><right/><top style="thin"><color rgb="FF${brand}"/></top><bottom style="double"><color rgb="FF${brand}"/></bottom><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="19">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="3" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="166" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
<xf numFmtId="0" fontId="4" fillId="3" borderId="2" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="164" fontId="4" fillId="3" borderId="2" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="3" fontId="4" fillId="3" borderId="2" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="165" fontId="4" fillId="3" borderId="2" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="0" fontId="0" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
<xf numFmtId="164" fontId="0" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="3" fontId="0" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="165" fontId="0" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="166" fontId="0" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
<xf numFmtId="0" fontId="5" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment vertical="center"/></xf>
</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;
}
const _XL_S={header:1,title:2,sub:3,text:4,money:5,int:6,num:7,date:8,tText:9,tMoney:10,tInt:11,tNum:12,zText:13,zMoney:14,zInt:15,zNum:16,zDate:17,rTitle:18};

function _xlSheet(sh,sheetIdx){
  const rows=sh.rows,head=rows[0],body=rows.slice(1),ncol=head.length;
  const types=_xpTypes(rows);
  const sumIdx=(sh.sum||[]).map(h=>head.indexOf(h)).filter(i=>i>=0&&['money','int','num'].includes(types[i]));
  const HR=4,first=HR+1,last=HR+body.length;
  const widths=head.map((h,c)=>{
    let m=String(h).length;
    body.forEach(r=>{const s=r[c]==null?'':String(r[c]);m=Math.max(m,types[c]==='money'?s.length+3:s.length);});
    return Math.min(46,Math.max(10,Math.round(m*1.25+3)));
  });
  const shop=(DB.settings&&DB.settings.name)||'SuperShop';
  const stamp=new Date().toLocaleString(window.LANG==='en'?'en-IN':'bn-BD',{dateStyle:'medium',timeStyle:'short'});
  const cell=(r,c,style,val,type)=>{
    const ref=_xlCol(c)+r;
    if(val===''||val===null||val===undefined) return `<c r="${ref}" s="${style}"/>`;
    if(type==='text') return `<c r="${ref}" s="${style}" t="inlineStr"><is><t xml:space="preserve">${_xlEsc(i18nStr(String(val)))}</t></is></c>`;
    if(type==='date') return `<c r="${ref}" s="${style}"><v>${_xlSerial(val)}</v></c>`;
    return `<c r="${ref}" s="${style}"><v>${+val}</v></c>`;
  };
  let x='';
  const en=window.LANG==='en',addr=[(DB.settings&&DB.settings.addr)||'',(DB.settings&&DB.settings.phone)||''].filter(Boolean).join('  |  ');
  x+=`<row r="1" ht="34" customHeight="1">${cell(1,0,_XL_S.title,shop,'text')}</row>`;
  x+=`<row r="2" ht="22" customHeight="1">${cell(2,0,_XL_S.rTitle,sh.title||sh.name,'text')}</row>`;
  x+=`<row r="3" ht="18" customHeight="1">${cell(3,0,_XL_S.sub,(addr?addr+'   •   ':'')+(en?'Generated: ':'তৈরি: ')+stamp+'   •   '+(en?body.length.toLocaleString('en-IN')+' entries':body.length.toLocaleString('bn-BD')+'টি এন্ট্রি'),'text')}</row>`;
  x+=`<row r="${HR}" ht="30" customHeight="1">${head.map((h,c)=>cell(HR,c,_XL_S.header,h,'text')).join('')}</row>`;
  body.forEach((r,i)=>{
    const rn=first+i;
    x+=`<row r="${rn}">${head.map((_,c)=>{
      const t=types[c],v=r[c];
      const z=i%2===1,k=t==='text'?'text':t;
      const st=z?_XL_S['z'+k[0].toUpperCase()+k.slice(1)]:_XL_S[k];
      return cell(rn,c,st,v,t==='text'?'text':t);
    }).join('')}</row>`;
  });
  let totalRow=0;
  if(sumIdx.length&&body.length){
    totalRow=last+1;
    x+=`<row r="${totalRow}" ht="24" customHeight="1">${head.map((_,c)=>{
      const ref=_xlCol(c)+totalRow;
      if(c===0) return `<c r="${ref}" s="${_XL_S.tText}" t="inlineStr"><is><t>মোট</t></is></c>`;
      if(!sumIdx.includes(c)) return `<c r="${ref}" s="${_XL_S.tText}"/>`;
      const sum=body.reduce((a,r)=>a+(+r[c]||0),0);
      const st={money:_XL_S.tMoney,int:_XL_S.tInt,num:_XL_S.tNum}[types[c]];
      return `<c r="${ref}" s="${st}"><f>SUBTOTAL(109,${_xlCol(c)}${first}:${_xlCol(c)}${last})</f><v>${sum}</v></c>`;
    }).join('')}</row>`;
  }
  const lastCol=_xlCol(ncol-1);
  const merges=ncol>1?`<mergeCells count="3"><mergeCell ref="A1:${lastCol}1"/><mergeCell ref="A2:${lastCol}2"/><mergeCell ref="A3:${lastCol}3"/></mergeCells>`:'';
  const xml=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><tabColor rgb="FF${_xlBrand()}"/><pageSetUpPr fitToPage="1"/></sheetPr>
<dimension ref="A1:${lastCol}${totalRow||Math.max(last,HR)}"/>
<sheetViews><sheetView showGridLines="0" workbookViewId="0"${sheetIdx===0?' tabSelected="1"':''}><pane ySplit="${HR}" topLeftCell="A${first}" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A${first}" sqref="A${first}"/></sheetView></sheetViews>
<sheetFormatPr defaultRowHeight="20"/>
<cols>${widths.map((w,c)=>`<col min="${c+1}" max="${c+1}" width="${w}" customWidth="1"/>`).join('')}</cols>
<sheetData>${x}</sheetData>
${body.length?`<autoFilter ref="A${HR}:${lastCol}${last}"/>`:''}
${merges}
<printOptions horizontalCentered="1"/><pageMargins left="0.5" right="0.5" top="0.6" bottom="0.7" header="0.3" footer="0.3"/>
<pageSetup paperSize="9" orientation="${ncol>7?'landscape':'portrait'}" fitToWidth="1" fitToHeight="0"/>
<headerFooter><oddFooter>&amp;L&amp;"Times New Roman,Regular"&amp;9${_xlEsc(shop)}&amp;C&amp;"Times New Roman,Regular"&amp;9&amp;A&amp;R&amp;"Times New Roman,Regular"&amp;9Page &amp;P / &amp;N</oddFooter></headerFooter>
</worksheet>`;
  return {xml,filter:body.length?`A${HR}:${lastCol}${last}`:''};
}
function _xlSheetName(n,used){
  let s=String(n||'Sheet').replace(/[\\\/\?\*\[\]:]/g,' ').trim().slice(0,31)||'Sheet';
  let k=2,base=s;
  while(used.includes(s.toLowerCase())){s=base.slice(0,28)+' '+k++;}
  used.push(s.toLowerCase());
  return s;
}
function _zipStore(files){
  const enc=new TextEncoder(),parts=[],central=[];
  const T=new Uint32Array(256);
  for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++) c=c&1?0xEDB88320^(c>>>1):c>>>1;T[n]=c>>>0;}
  const crc=d=>{let c=0xFFFFFFFF;for(let i=0;i<d.length;i++) c=T[(c^d[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0;};
  const now=new Date();
  const dt=((now.getHours()<<11)|(now.getMinutes()<<5)|(now.getSeconds()>>1))&0xFFFF;
  const dd=(((now.getFullYear()-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate())&0xFFFF;
  let offset=0;
  files.forEach(f=>{
    const name=enc.encode(f.name),data=enc.encode(f.text),c=crc(data),size=data.length;
    const h=new DataView(new ArrayBuffer(30));
    h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(10,dt,true);h.setUint16(12,dd,true);
    h.setUint32(14,c,true);h.setUint32(18,size,true);h.setUint32(22,size,true);h.setUint16(26,name.length,true);
    parts.push(new Uint8Array(h.buffer),name,data);
    const ch=new DataView(new ArrayBuffer(46));
    ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0x0800,true);ch.setUint16(12,dt,true);ch.setUint16(14,dd,true);
    ch.setUint32(16,c,true);ch.setUint32(20,size,true);ch.setUint32(24,size,true);ch.setUint16(28,name.length,true);ch.setUint32(42,offset,true);
    central.push(new Uint8Array(ch.buffer),name);
    offset+=30+name.length+size;
  });
  const cd=central.reduce((a,p)=>a+p.length,0);
  const end=new DataView(new ArrayBuffer(22));
  end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);end.setUint32(12,cd,true);end.setUint32(16,offset,true);
  return new Blob([...parts,...central,new Uint8Array(end.buffer)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
function _xlsxBlob(sheets){
  const brand=_xlBrand(),used=[];
  const built=sheets.map((s,i)=>({name:_xlSheetName(s.name,used),..._xlSheet(s,i)}));
  const ct=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${built.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`;
  const rels=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`;
  const titles=built.map((b,i)=>`<definedName name="_xlnm.Print_Titles" localSheetId="${i}">'${_xlEsc(b.name).replace(/'/g,"''")}'!$4:$4</definedName>`).join('');
  const names=titles+built.map((b,i)=>b.filter?`<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">'${_xlEsc(b.name).replace(/'/g,"''")}'!${b.filter.replace(/([A-Z]+)(\d+)/g,'$$$1$$$2')}</definedName>`:'').join('');
  const wb=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView xWindow="0" yWindow="0" windowWidth="24000" windowHeight="12000"/></bookViews><sheets>${built.map((b,i)=>`<sheet name="${_xlEsc(b.name)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets>${names?`<definedNames>${names}</definedNames>`:''}</workbook>`;
  const wbRels=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${built.map((_,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${built.length+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`;
  const iso=new Date().toISOString().replace(/\.\d+Z$/,'Z');
  const core=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${_xlEsc(sheets[0].title||sheets[0].name)}</dc:title><dc:creator>${_xlEsc((DB.settings&&DB.settings.name)||'SuperShop')}</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${iso}</dcterms:created></cp:coreProperties>`;
  return _zipStore([
    {name:'[Content_Types].xml',text:ct},{name:'_rels/.rels',text:rels},
    {name:'xl/workbook.xml',text:wb},{name:'xl/_rels/workbook.xml.rels',text:wbRels},
    {name:'xl/styles.xml',text:_xlStyles(brand)},{name:'docProps/core.xml',text:core},
    ...built.map((b,i)=>({name:`xl/worksheets/sheet${i+1}.xml`,text:b.xml}))
  ]);
}

// ── সবার জন্য এক প্রবেশদ্বার ──
function _exportRun(rows,opts,fmt){
  const file=opts.file||('Export-'+today());
  try{
    if(fmt==='xlsx'){
      const sheets=[{name:opts.sheet||opts.title||'Sheet1',title:opts.title,rows,sum:opts.sum},...(opts.extra||[])];
      _saveBlob(_xlsxBlob(sheets),file+'.xlsx');
      toast('Excel ফাইল ডাউনলোড হচ্ছে','success');
    }else{
      _exportCsv(rows,file+'.csv');
      toast('CSV ফাইল ডাউনলোড হচ্ছে','success');
    }
    try{localStorage.setItem('ss_export_fmt',fmt);}catch(e){}
    logActivity('📥','এক্সপোর্ট',`${opts.title||file} — ${fmt==='xlsx'?'Excel':'CSV'}, ${rows.length-1}টি সারি`);
  }catch(e){console.error(e);toast('এক্সপোর্ট করা যায়নি: '+e.message,'danger');}
}
function _exportRows(rows,opts,fmt){
  opts=opts||{};
  if(!rows||rows.length<2){toast('কোনো ডেটা নেই','warn');return;}
  if(fmt==='xlsx'||fmt==='csv'){_exportRun(rows,opts,fmt);return;}
  window._xpPending={rows,opts};
  let last='xlsx';try{last=localStorage.getItem('ss_export_fmt')||'xlsx';}catch(e){}
  openModal('এক্সপোর্ট',
    `<div class="cf-warn"><div class="cf-ic" aria-hidden="true">📥</div>
     <div class="cf-title">কোন ফরম্যাটে নামাবেন?</div>
     <div class="cf-text">${_esc(opts.title||'')} — ${(rows.length-1).toLocaleString('bn-BD')}টি সারি</div>
     <div class="xp-opts">
       <button type="button" class="xp-opt${last==='xlsx'?' last':''}" id="xpXlsx" onclick="_exportPick('xlsx')"><i>📊</i><span><b>Excel (.xlsx)</b><small>রঙিন, ফিল্টারসহ ও নিচে যোগফল</small></span></button>
       <button type="button" class="xp-opt${last==='csv'?' last':''}" id="xpCsv" onclick="_exportPick('csv')"><i>📄</i><span><b>CSV</b><small>সাধারণ লেখা, যেকোনো সফটওয়্যারে খোলে</small></span></button>
     </div></div>`,
    `<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>`);
  $('modalBox').classList.add('cf-modal');
  setTimeout(()=>{const b=$(last==='csv'?'xpCsv':'xpXlsx');if(b) b.focus();},60);
}
function _exportPick(fmt){
  const p=window._xpPending;window._xpPending=null;
  closeModal();
  if(p) _exportRun(p.rows,p.opts,fmt);
}
