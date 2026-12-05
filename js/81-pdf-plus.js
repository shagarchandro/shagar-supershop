/* ══ PDF রিপোর্ট প্লাস (v66) ══ */
const _pfDef={wm:'',footer:true,q:2,orient:'auto',logo:true};
const _pfGet=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const _pf={sel:_pfGet('ss_pdf_sel',['sales','top']),range:'30',from:'',to:'',opts:{..._pfDef,..._pfGet('ss_pdf_opts',{})}};
const _pfE=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const _pfM=(n)=>((DB.settings&&DB.settings.currency)||'৳')+(+n||0).toLocaleString('en-IN',{minimumFractionDigits:0,maximumFractionDigits:2});
const _PF_REP=[['sales','📈 বিক্রয় সারাংশ','দিনভিত্তিক বিক্রয়, পেমেন্ট বিভাজন'],['top','🏆 সেরা পণ্য','বিক্রয় ও সংখ্যা অনুযায়ী ১৫টি'],['pnl','💹 লাভ-ক্ষতি','আয়, পণ্যের খরচ, অন্যান্য খরচ, নিট'],['exp','💸 খরচ রিপোর্ট','ক্যাটাগরি ও তালিকা'],['due','📒 বাকির তালিকা','কাস্টমার অনুযায়ী'],['stock','📦 স্টক ও মূল্য','সব পণ্যের স্টক ভ্যালু'],['low','⚠️ কম স্টক / রিঅর্ডার','রিঅর্ডার পরিমাণসহ'],['cust','👥 সেরা কাস্টমার','খরচ অনুযায়ী ১৫ জন']];
function _pfRange(){
  const t=localDate(),ago=n=>localDate(new Date(Date.now()-n*86400000)),r=_pf.range,m=t.slice(0,7);
  const pm=localMonth(new Date(new Date().getFullYear(),new Date().getMonth()-1,1));
  const map={today:[t,t],yest:[ago(1),ago(1)],'7':[ago(6),t],'30':[ago(29),t],month:[m+'-01',t],last:[pm+'-01',pm+'-31'],all:['0000-00-00','9999-99-99'],custom:[_pf.from||'0000-00-00',_pf.to||t]};
  return map[r]||map['30'];
}
const _pfRangeText=()=>{const [a,b]=_pfRange();return a.startsWith('0000')?'সব সময়':(a===b?a:`${a} — ${b}`);};
const _pfSales=()=>{const [a,b]=_pfRange();return DB.sales.filter(s=>{const d=localDate(s.time);return d>=a&&d<=b;});};
const _pfExp=()=>{const [a,b]=_pfRange();return (DB.expenses||[]).filter(e=>e.date>=a&&e.date<=b);};
const _pfCost=i=>{const p=DB.products.find(x=>x.id===i.productId)||DB.products.find(x=>x.name===i.name);return (p&&+p.cost||0)*(+i.qty||0);};
function _pfTable(head,rows,right){
  return `<table><thead><tr>${head.map((h,i)=>`<th${right&&right.includes(i)?' class="r"':''}>${_pfE(h)}</th>`).join('')}</tr></thead><tbody>${rows.length?rows.map(r=>`<tr>${r.map((c,i)=>`<td${right&&right.includes(i)?' class="r"':''}>${c}</td>`).join('')}</tr>`).join(''):`<tr><td colspan="${head.length}" style="text-align:center;color:#999;padding:14px">কোনো ডেটা নেই</td></tr>`}</tbody></table>`;
}
const _pfStats=L=>`<div class="stat-row keep">${L.map(([l,v,c])=>`<div class="stat-box"><div class="stat-lbl">${l}</div><div class="stat-val ${c||''}">${v}</div></div>`).join('')}</div>`;
const _PF_B={
 sales(){const L=_pfSales(),tot=L.reduce((s,x)=>s+(+x.total||0),0),due=L.reduce((s,x)=>s+(+x.dueAmount||0),0),by={},pay={};
  L.forEach(x=>{const d=localDate(x.time);const r=by[d]=by[d]||[0,0];r[0]++;r[1]+=+x.total||0;const p=x.payment||'অজানা';pay[p]=(pay[p]||0)+(+x.total||0);});
  return `<h3>📈 বিক্রয় সারাংশ</h3>`+_pfStats([['মোট বিল',L.length+'টি'],['মোট বিক্রয়',_pfM(tot),'accent'],['গড় বিল',_pfM(L.length?tot/L.length:0)],['বাকি',_pfM(due),due>0?'accent':'green']])+
   `<div class="two keep"><div>${_pfTable(['পেমেন্ট','টাকা'],Object.entries(pay).sort((a,b)=>b[1]-a[1]).map(([k,v])=>[_pfE(k),_pfM(v)]),[1])}</div></div>`+
   _pfTable(['তারিখ','বিল','বিক্রয়','গড়'],Object.entries(by).sort().reverse().map(([d,v])=>[d,v[0],_pfM(v[1]),_pfM(v[1]/v[0])]),[1,2,3]);},
 top(){const L=_pfSales(),m={};L.forEach(s=>(s.items||[]).forEach(i=>{const r=m[i.name]=m[i.name]||[0,0];r[0]+=+i.qty||0;r[1]+=(+i.price||0)*(+i.qty||0);}));
  const R=Object.entries(m).sort((a,b)=>b[1][1]-a[1][1]).slice(0,15);return `<h3>🏆 সেরা পণ্য</h3>`+_pfTable(['#','পণ্য','বিক্রি (সংখ্যা)','বিক্রয়'],R.map(([k,v],i)=>[i+1,_pfE(k),v[0],_pfM(v[1])]),[0,2,3]);},
 pnl(){const L=_pfSales(),rev=L.reduce((s,x)=>s+(+x.total||0),0),cogs=L.reduce((s,x)=>s+(x.items||[]).reduce((a,i)=>a+_pfCost(i),0),0),E=_pfExp(),ex=E.reduce((s,e)=>s+(+e.amount||0),0),by={};E.forEach(e=>by[e.cat]=(by[e.cat]||0)+(+e.amount||0));
  const gp=rev-cogs,net=gp-ex;return `<h3>💹 লাভ-ক্ষতি</h3>`+_pfStats([['বিক্রয়',_pfM(rev)],['পণ্যের খরচ',_pfM(cogs)],['মোট লাভ',_pfM(gp),'green'],['অন্যান্য খরচ',_pfM(ex),'accent'],['নিট লাভ',_pfM(net),net>=0?'green':'accent']])+_pfTable(['খরচের খাত','টাকা'],Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([k,v])=>[_pfE(k),_pfM(v)]),[1])+`<p class="note">পণ্যের খরচ ধরা হয়েছে পণ্যে দেওয়া ক্রয়মূল্য থেকে; ক্রয়মূল্য না থাকলে ০ ধরা হয়।</p>`;},
 exp(){const E=_pfExp().slice().sort((a,b)=>b.date.localeCompare(a.date)),tot=E.reduce((s,e)=>s+(+e.amount||0),0);return `<h3>💸 খরচ রিপোর্ট</h3>`+_pfStats([['মোট খরচ',_pfM(tot),'accent'],['এন্ট্রি',E.length+'টি']])+_pfTable(['তারিখ','খাত','বিবরণ','টাকা'],E.map(e=>[e.date,_pfE(e.cat),_pfE(e.note||e.desc||''),_pfM(e.amount)]),[3]);},
 due(){const D=getDueSales(),by={};D.forEach(s=>{const k=(s.custName||'অজানা')+'|'+(s.custPhone||'');const r=by[k]=by[k]||{n:s.custName||'অজানা',p:s.custPhone||'',c:0,a:0,old:s.time};r.c++;r.a+=+s.dueAmount||0;if(s.time<r.old)r.old=s.time;});
  const R=Object.values(by).sort((a,b)=>b.a-a.a),tot=R.reduce((s,r)=>s+r.a,0);return `<h3>📒 বাকির তালিকা</h3>`+_pfStats([['মোট বাকি',_pfM(tot),'accent'],['কাস্টমার',R.length+'জন'],['বিল',D.length+'টি']])+_pfTable(['কাস্টমার','ফোন','বিল','সবচেয়ে পুরনো','বাকি'],R.map(r=>[_pfE(r.n),_pfE(r.p),r.c,localDate(r.old),_pfM(r.a)]),[2,4]);},
 stock(){const P=DB.products.slice().sort((a,b)=>a.name.localeCompare(b.name)),val=P.reduce((s,p)=>s+(+p.stock||0)*(+p.cost||+p.price||0),0),sv=P.reduce((s,p)=>s+(+p.stock||0)*(+p.price||0),0);
  return `<h3>📦 স্টক ও মূল্য</h3>`+_pfStats([['পণ্য',P.length+'টি'],['ক্রয়মূল্যে স্টক',_pfM(val)],['বিক্রয়মূল্যে স্টক',_pfM(sv),'green'],['কম/শেষ',P.filter(isLowOrOutStock).length+'টি','accent']])+_pfTable(['পণ্য','স্টক','ক্রয়','বিক্রয়','স্টক মূল্য'],P.map(p=>[_pfE(p.name)+(isLowOrOutStock(p)?' <b style="color:#e94560">⚠</b>':''),p.stock+' '+_pfE(p.unit||''),_pfM(p.cost||0),_pfM(p.price),_pfM((+p.stock||0)*(+p.cost||+p.price||0))]),[1,2,3,4]);},
 low(){const th=(DB.settings&&DB.settings.lowStockThreshold)||5,P=DB.products.filter(isLowOrOutStock).sort((a,b)=>a.stock-b.stock);return `<h3>⚠️ কম স্টক / রিঅর্ডার</h3>`+_pfTable(['পণ্য','বর্তমান','সুপারিশকৃত অর্ডার','আনুমানিক খরচ'],P.map(p=>{const q=Math.max(1,(+p.minStock||th)*2-p.stock);return [_pfE(p.name),p.stock<1?'<b style="color:#e94560">শেষ</b>':p.stock,q+' '+_pfE(p.unit||''),_pfM(q*(+p.cost||0))];}),[1,2,3])+`<p class="note">সুপারিশ = সতর্কতা সীমার ২ গুণ − বর্তমান স্টক।</p>`;},
 cust(){const m={};_pfSales().forEach(s=>{if(!s.custName||s.custName==='সাধারণ কাস্টমার')return;const k=s.custName+'|'+(s.custPhone||'');const r=m[k]=m[k]||{n:s.custName,p:s.custPhone||'',c:0,a:0};r.c++;r.a+=+s.total||0;});
  const R=Object.values(m).sort((a,b)=>b.a-a.a).slice(0,15);return `<h3>👥 সেরা কাস্টমার</h3>`+_pfTable(['#','কাস্টমার','ফোন','বিল','মোট খরচ'],R.map((r,i)=>[i+1,_pfE(r.n),_pfE(r.p),r.c,_pfM(r.a)]),[0,3,4]);}
};
function pfBuild(sel){
  const s=DB.settings||{},o=_pf.opts;
  const body=sel.map(k=>`<section>${_PF_B[k]()}</section>`).join('');
  return `<!DOCTYPE html><html lang="bn"><head><meta charset="UTF-8"><title>${sel.length===1?_PF_REP.find(r=>r[0]===sel[0])[1].replace(/^\S+\s/,''):'ব্যবসায়িক রিপোর্ট'} — ${today()}</title><style>
*{margin:0;padding:0;box-sizing:border-box}body{font-family:Arial,sans-serif;font-size:12px;color:#1a2639;padding:28px;background:#fff}
.top{display:flex;justify-content:space-between;gap:12px;margin-bottom:18px;padding-bottom:14px;border-bottom:2px solid #0b7a4b}
.shop-name{font-size:22px;font-weight:900;color:#0b7a4b}.shop-info{font-size:11px;color:#666;margin-top:4px;line-height:1.6}
.rep-label{font-size:20px;font-weight:900;text-align:right}.rep-sub{font-size:11px;color:#888;text-align:right;margin-top:4px;line-height:1.6}
h3{font-size:15px;margin:18px 0 10px;color:#0b7a4b}section{margin-bottom:10px}
.stat-row{display:flex;gap:10px;margin-bottom:14px;flex-wrap:wrap}.stat-box{flex:1;min-width:110px;background:#f8fafc;border-radius:8px;padding:10px 12px;border:1px solid #e2eaf4}
.stat-lbl{font-size:10px;color:#888;font-weight:700;margin-bottom:4px}.stat-val{font-size:16px;font-weight:900}.stat-val.accent{color:#e94560}.stat-val.green{color:#00946f}
table{width:100%;border-collapse:collapse;margin-bottom:10px}thead tr{background:#0b3d2b}thead th{padding:8px;text-align:left;font-size:10px;color:#fff}th.r,td.r{text-align:right}
tbody td{padding:6px 8px;border-bottom:1px solid #eee;font-size:11px}tbody tr:nth-child(even){background:#f8fafc}.note{font-size:10px;color:#888;margin-top:4px}
.two{max-width:50%}</style></head><body><div class="top keep"><div style="display:flex;gap:12px">${o.logo&&s.logo?`<img src="${_pfE(s.logo)}" style="width:44px;height:44px;border-radius:8px;object-fit:cover">`:''}<div><div class="shop-name">${_pfE(s.name||'SuperShop')}</div><div class="shop-info">${_pfE(s.addr||'')}<br>📞 ${_pfE(s.phone||'')}</div></div></div>
<div><div class="rep-label">${sel.length===1?_PF_REP.find(r=>r[0]===sel[0])[1].replace(/^\S+\s/,''):'ব্যবসায়িক রিপোর্ট'}</div><div class="rep-sub">সময়: ${_pfRangeText()}<br>তৈরি: ${new Date().toLocaleString('bn-BD')}</div></div></div>${body}</body></html>`;
}
/* ---- better exporter ---- */
async function exportHtmlToPDF(html,filename,opts){
  opts=opts||{};html=i18nHtml(html).replace(/<script[\s\S]*?<\/script>/gi,'');
  const O={..._pfDef,..._pfGet('ss_pdf_opts',{})},landscape=!!opts.landscape;
  toast('📄 PDF তৈরি হচ্ছে, একটু অপেক্ষা করুন...','info');let frame=null;
  try{
    await _loadPdfLibs();const width=landscape?1122:794;frame=await _renderPdfFrame(html,width);
    const body=frame.contentDocument.body,height=Math.max(body.scrollHeight,body.offsetHeight),base=body.getBoundingClientRect().top;
    const blocks=[...body.querySelectorAll('tr,.keep,h3')].map(el=>{const r=el.getBoundingClientRect();return {top:r.top-base,bottom:r.bottom-base};});
    const scale=O.q===3?3:O.q===1?1.4:2,canvas=await window.html2canvas(body,{scale,useCORS:true,backgroundColor:'#ffffff',width,height,windowWidth:width,windowHeight:height});
    const {jsPDF}=window.jspdf,pdf=new jsPDF({orientation:landscape?'landscape':'portrait',unit:'mm',format:'a4',compress:true});
    const title=(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)||[])[1]||filename.replace(/\.pdf$/i,'');
    pdf.setProperties({title,subject:title,author:DB.settings.name||'SuperShop',creator:'SuperShop Management System'});
    const pageW=pdf.internal.pageSize.getWidth(),pageHmm=pdf.internal.pageSize.getHeight(),pageH=width*pageHmm/pageW,pages=_pageBreaks(height,pageH,blocks,32,40);
    pages.forEach(([from,to],n)=>{
      const sheet=document.createElement('canvas');sheet.width=width*scale;sheet.height=Math.round(pageH*scale);const ctx=sheet.getContext('2d');
      ctx.fillStyle='#fff';ctx.fillRect(0,0,sheet.width,sheet.height);
      const h=Math.min(Math.round((to-from)*scale),canvas.height-Math.round(from*scale));if(h>0)ctx.drawImage(canvas,0,Math.round(from*scale),canvas.width,h,0,n?32*scale:0,canvas.width,h);
      if(O.wm){ctx.save();ctx.translate(sheet.width/2,sheet.height/2);ctx.rotate(-Math.PI/6);ctx.globalAlpha=.08;ctx.fillStyle='#000';ctx.font=`bold ${Math.round(sheet.width/9)}px Arial,sans-serif`;ctx.textAlign='center';ctx.fillText(O.wm,0,0);ctx.restore();}
      if(n)pdf.addPage();pdf.addImage(sheet.toDataURL('image/jpeg',0.94),'JPEG',0,0,pageW,pageHmm,undefined,'FAST');
      if(O.footer||pages.length>1){pdf.setFontSize(8);pdf.setTextColor(130);
        if(O.footer)pdf.text(`${(DB.settings.name||'SuperShop')} · ${today()}`,10,pageHmm-4);
        if(pages.length>1)pdf.text(`Page ${n+1} / ${pages.length}`,pageW-10,pageHmm-4,{align:'right'});}
    });
    if(opts.share&&navigator.share&&navigator.canShare){const file=new File([pdf.output('blob')],filename,{type:'application/pdf'});
      if(navigator.canShare({files:[file]})){navigator.share({files:[file],title}).catch(()=>{pdf.save(filename);});toast('✅ PDF তৈরি হয়েছে — শেয়ার অপশন খুলছে','success');return;}}
    pdf.save(filename);toast('✅ PDF ডাউনলোড হয়েছে','success');
  }catch(e){console.error(e);_fallbackOpenPrintableHTML(html);}
  finally{if(frame)frame.remove();}
}
/* ---- center UI ---- */
function pfSet(k,v){_pf[k]=v;pfCenter();}
function pfTog(k){const i=_pf.sel.indexOf(k);if(i<0)_pf.sel.push(k);else _pf.sel.splice(i,1);try{localStorage.setItem('ss_pdf_sel',JSON.stringify(_pf.sel));}catch(e){}pfCenter();}
function pfOpt(k,v){_pf.opts[k]=v;try{localStorage.setItem('ss_pdf_opts',JSON.stringify(_pf.opts));}catch(e){}}
function pfCenter(){
  const R=[['today','আজ'],['yest','গতকাল'],['7','৭ দিন'],['30','৩০ দিন'],['month','এ মাস'],['last','গত মাস'],['all','সব'],['custom','তারিখ']],o=_pf.opts;
  openModal('📕 PDF রিপোর্ট সেন্টার',`<div class="pf-g">${_PF_REP.map(([k,l,d])=>`<label class="pf-r ${_pf.sel.includes(k)?'on':''}"><input type="checkbox" ${_pf.sel.includes(k)?'checked':''} onchange="pfTog('${k}')"><span><b>${l}</b><small>${d}</small></span></label>`).join('')}</div>
  <div class="lg-chips" style="margin:10px 0" role="group" aria-label="সময়">${R.map(([k,l])=>`<button type="button" class="${_pf.range===k?'on':''}" onclick="pfSet('range','${k}')">${l}</button>`).join('')}${_pf.range==='custom'?`<input type="date" value="${_pf.from}" onchange="_pf.from=this.value" aria-label="শুরু"><input type="date" value="${_pf.to}" onchange="_pf.to=this.value" aria-label="শেষ">`:''}</div>
  <div class="pf-o"><label>কাগজ <select onchange="pfOpt('orient',this.value)"><option value="auto" ${o.orient==='auto'?'selected':''}>অটো</option><option value="port" ${o.orient==='port'?'selected':''}>পোর্ট্রেট</option><option value="land" ${o.orient==='land'?'selected':''}>ল্যান্ডস্কেপ</option></select></label>
  <label>মান <select onchange="pfOpt('q',+this.value)"><option value="1" ${o.q===1?'selected':''}>ছোট ফাইল</option><option value="2" ${o.q===2?'selected':''}>স্ট্যান্ডার্ড</option><option value="3" ${o.q===3?'selected':''}>উচ্চ মান</option></select></label>
  <label>ওয়াটারমার্ক <input value="${_pfE(o.wm)}" placeholder="যেমন: গোপনীয়" oninput="pfOpt('wm',this.value)" style="width:130px"></label>
  <label class="pf-c"><input type="checkbox" ${o.footer?'checked':''} onchange="pfOpt('footer',this.checked)"> ফুটার</label><label class="pf-c"><input type="checkbox" ${o.logo?'checked':''} onchange="pfOpt('logo',this.checked)"> লোগো</label></div>
  <div class="pf-s">${_pf.sel.length}টি রিপোর্ট · সময়: <b data-no-i18n>${_pfRangeText()}</b></div>`,
  `<button class="btn btn-ghost" onclick="pfHist()">🕘 ইতিহাস</button><button class="btn btn-ghost" onclick="pfRun('preview')">👁️ প্রিভিউ/প্রিন্ট</button>${navigator.share?`<button class="btn btn-whatsapp" onclick="pfRun('share')">📤 শেয়ার</button>`:''}<button class="btn btn-primary" onclick="pfRun('save')">📥 PDF নামান</button>`);
}
function pfRun(mode){
  const sel=_PF_REP.map(r=>r[0]).filter(k=>_pf.sel.includes(k));if(!sel.length){toast('অন্তত একটি রিপোর্ট বেছে নিন','warn');return;}
  const html=pfBuild(sel),land=_pf.opts.orient==='land'||(_pf.opts.orient==='auto'&&sel.length===1&&sel[0]==='stock');
  const H=_pfGet('ss_pdf_hist',[]);H.unshift({t:new Date().toISOString(),sel,range:_pf.range,from:_pf.from,to:_pf.to});try{localStorage.setItem('ss_pdf_hist',JSON.stringify(H.slice(0,10)));}catch(e){}
  if(mode==='preview'){const w=window.open('','_blank');if(!w){toast('পপ-আপ ব্লক করা আছে','warn');return;}w.document.write(html);w.document.close();setTimeout(()=>w.print(),400);return;}
  closeModal();exportHtmlToPDF(html,`Report-${sel.length===1?sel[0]:'combined'}-${today()}.pdf`,{landscape:land,share:mode==='share'});logActivity('📕','PDF রিপোর্ট',sel.map(k=>_PF_REP.find(r=>r[0]===k)[1].replace(/^\S+\s/,'')).join(', '));
}
function pfHist(){
  const H=_pfGet('ss_pdf_hist',[]);
  openModal('🕘 সাম্প্রতিক PDF রিপোর্ট',H.length?H.map((h,i)=>`<div class="sg-h"><div class="sg-ht"><b data-no-i18n>${new Date(h.t).toLocaleString('bn-BD')}</b><button class="btn btn-ghost btn-sm" onclick="pfAgain(${i})">🔁 আবার</button></div><div class="sg-hc" data-no-i18n>${h.sel.map(k=>(_PF_REP.find(r=>r[0]===k)||[0,k])[1]).join(' · ')}</div></div>`).join(''):'<div style="text-align:center;color:var(--text2);padding:20px">এখনো কোনো রিপোর্ট বানানো হয়নি</div>',`<button class="btn btn-ghost" onclick="pfCenter()">← ফিরে যান</button>`);
}
function pfAgain(i){const h=_pfGet('ss_pdf_hist',[])[i];if(!h)return;_pf.sel=h.sel;_pf.range=h.range;_pf.from=h.from||'';_pf.to=h.to||'';pfCenter();}
(function(){const o=window.renderSales;if(!o)return;window.renderSales=function(){const r=o.apply(this,arguments);try{const b=document.querySelector('#page-sales button[onclick="exportSalesPDF()"]');if(b&&!$('pfBtn'))b.insertAdjacentHTML('afterend','<button class="btn btn-info" id="pfBtn" onclick="pfCenter()">📕 PDF সেন্টার</button>');}catch(e){}return r;};})();
