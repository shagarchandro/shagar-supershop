// ══════════════════════════════════════
//  PRINT
// ══════════════════════════════════════
function buildReceipt(sale){
  const s=DB.settings;
  const payIcons={'Cash':'💵','Card':'💳','bKash':'📱','Nagad':'🟠','Rocket':'🟣','Cheque':'📄','Online':'🌐'};
  const payIcon=payIcons[sale.payment]||'💰';
  const itemsHtml=sale.items.map(i=>`
    <div class="print-row">
      <span>${i.name}</span>
      <span>${i.qty} × ${fmt(i.price)}</span>
      <span>${fmt(i.price*i.qty)}</span>
    </div>`).join('');
  return`
  ${s.logo?`<div style="text-align:center;margin-bottom:6px"><img src="${s.logo}" style="max-width:60px;max-height:60px;border-radius:8px"></div>`:''}
  <div class="print-shop-name">${s.logo?'':'🛒 '}${s.name||'SuperShop'}</div>
  <div class="print-shop-sub">${s.addr||''}</div>
  <div class="print-shop-sub">📞 ${s.phone||''}</div>
  <div class="print-divider-solid"></div>
  <div class="print-row"><span>বিল নং:</span><span><b>${sale.id}</b></span></div>
  <div class="print-row"><span>কাস্টমার:</span><span>${sale.custName||'সাধারণ'}</span></div>
  ${sale.custPhone?`<div class="print-row"><span>ফোন:</span><span>${sale.custPhone}</span></div>`:''}
  <div class="print-row"><span>তারিখ:</span><span>${new Date(sale.time).toLocaleString('bn-BD')}</span></div>
  <div class="print-row"><span>পেমেন্ট:</span><span>${payIcon} ${sale.payment||'Cash'}</span></div>
  ${sale.staffName?`<div class="print-row"><span>বিক্রেতা:</span><span>${sale.staffName}</span></div>`:''}
  ${sale.note?`<div class="print-row"><span>নোট:</span><span>${sale.note}</span></div>`:''}
  <div class="print-divider"></div>
  <div class="print-items-header"><span>পণ্য</span><span>পরিমাণ × দাম</span><span>মোট</span></div>
  ${itemsHtml}
  <div class="print-divider"></div>
  <div class="print-row"><span>সাবটোটাল</span><span>${fmt(sale.subtotal)}</span></div>
  ${sale.discount&&sale.discount>0?`<div class="print-row"><span>ছাড়</span><span>- ${fmt(sale.discount)}</span></div>`:''}
  <div class="print-row"><span>ট্যাক্স (${taxRate()}%)</span><span>${fmt(sale.tax)}</span></div>
  <div class="print-row total-row bold"><span>সর্বমোট</span><span>${fmt(sale.total)}</span></div>
  ${sale.dueAmount>0?`
  <div class="print-row"><span>জমা দিয়েছেন</span><span>${fmt(sale.paidAmount)}</span></div>
  <div class="print-row bold" style="color:#e94560"><span>📒 বাকি আছে</span><span>${fmt(sale.dueAmount)}</span></div>`:''}
  <div class="print-divider"></div>
  <div class="print-thanks">ধন্যবাদ! আবার আসবেন 🙏</div>
  ${s.receiptFooter?`<div class="print-thanks" style="font-size:11px;margin-top:4px;border-top:1px dashed #ccc;padding-top:6px">${s.receiptFooter}</div>`:''}
  <div class="print-thanks" style="font-size:10px;margin-top:6px">${s.name} — ${s.addr}</div>`;
}

function reprintLastReceipt(){
  if(!window._lastCompletedSale){toast('এই সেশনে এখনো কোনো বিক্রয় হয়নি','warn');return;}
  printReceipt(window._lastCompletedSale);
  toast(`🖨️ শেষ রিসিপ্ট (${window._lastCompletedSale.id}) আবার প্রিন্ট করা হচ্ছে`);
}
function printReceipt(saleOrOrder){
  if(!saleOrOrder){toast('ডেটা পাওয়া যায়নি','danger');return;}
  const pa=$('printArea');
  pa.innerHTML=buildReceipt(saleOrOrder);
  pa.style.display='block';
  pa.style.position='fixed';
  pa.style.top='0';pa.style.left='0';pa.style.zIndex='9999';
  pa.style.background='#fff';pa.style.color='#000';pa.style.padding='20px';pa.style.width='100%';
  setTimeout(()=>{
    window.print();
    setTimeout(()=>{
      pa.style.display='none';
      pa.style.position='';pa.style.top='';pa.style.left='';pa.style.zIndex='';
    },500);
  },200);
}
function printLastOrder(){if(lastOrder)printReceipt(lastOrder);}

// PDF Invoice download using browser print-to-PDF via hidden iframe
function buildInvoiceHTML(sale){
  if(!sale) return null;
  const s=DB.settings;
  const cur=s.currency||'৳';
  const brand=s.brandColor||'#e94560';
  const isPaid=!(sale.dueAmount>0);
  const itemRows=sale.items.map(i=>`
    <tr>
      <td style="padding:9px 8px;border-bottom:1px solid #eee;font-size:13px">${i.name}</td>
      <td style="padding:9px 8px;border-bottom:1px solid #eee;text-align:center">${i.qty}<span style="color:#999;font-size:10px"> ${i.unit||'পিস'}</span></td>
      <td style="padding:9px 8px;border-bottom:1px solid #eee;text-align:right">${cur}${(+i.price).toLocaleString('en-IN')}</td>
      <td style="padding:9px 8px;border-bottom:1px solid #eee;text-align:right;font-weight:700">${cur}${(+(i.price*i.qty)).toLocaleString('en-IN')}</td>
    </tr>`).join('');
  const html=`<!DOCTYPE html>
<html lang="bn"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Invoice — ${sale.id}</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
@page{size:A4;margin:14mm}
html{overflow-x:hidden}
body{font-family:Arial,sans-serif;font-size:13px;color:#1a2639;padding:36px;background:#fff;position:relative;max-width:100%;overflow-x:hidden}
.top{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:28px;padding-bottom:18px;border-bottom:2px solid ${brand}}
.shop-name{font-size:26px;font-weight:900;color:${brand}}
.shop-info{font-size:12px;color:#666;margin-top:5px;line-height:1.8}
.inv-label{font-size:28px;font-weight:900;color:#1a2639;text-align:right}
.inv-sub{font-size:12px;color:#888;text-align:right;margin-top:5px;line-height:1.8}
.status-ribbon{display:inline-block;margin-top:6px;padding:4px 14px;border-radius:99px;font-size:11px;font-weight:800;letter-spacing:.5px}
.status-paid{background:#d4f5ec;color:#00875a}
.status-due{background:#ffe3e8;color:#c0223d}
.info-row{display:flex;gap:16px;margin-bottom:20px}
.info-box{flex:1;background:#f8fafc;border-radius:8px;padding:12px 14px;border:1px solid #e2eaf4}
.info-lbl{font-size:10px;color:#888;font-weight:700;text-transform:uppercase;letter-spacing:.7px;margin-bottom:3px}
.info-val{font-size:13px;color:#1a2639;font-weight:700}
.info-val2{font-size:11px;color:#666;margin-top:2px}
table{width:100%;border-collapse:collapse;margin-bottom:16px}
thead tr{background:#1a2639}
thead th{padding:10px 8px;text-align:left;font-size:11px;font-weight:700;color:#fff;letter-spacing:.4px}
thead th:not(:first-child){text-align:right}
tbody tr:nth-child(even){background:#f8fafc}
.totals-wrap{display:flex;justify-content:flex-end;margin-bottom:16px}
.totals{width:280px;background:#f8fafc;border-radius:9px;padding:14px;border:1px solid #e2eaf4}
.tot-row{display:flex;justify-content:space-between;padding:5px 0;font-size:13px;border-bottom:1px solid #e2eaf4;color:#444}
.tot-row:last-child{border:none}
.tot-row.grand{font-size:17px;font-weight:900;color:${brand};padding-top:10px;margin-top:4px;border-top:2px solid #1a2639}
.badge{padding:3px 10px;border-radius:99px;font-size:11px;font-weight:700;background:#d4edda;color:#155724}
.split-box{background:#f0f4fd;border:1px solid #dbe4f7;border-radius:8px;padding:10px 12px;margin-bottom:16px;display:flex;gap:20px;justify-content:flex-end}
.split-item{text-align:right}
.split-item .lbl{font-size:10px;color:#888;text-transform:uppercase;letter-spacing:.5px}
.split-item .amt{font-size:14px;font-weight:800;color:#1a2639}
.footer-note{text-align:center;margin-top:20px;padding-top:14px;border-top:1px dashed #ccc;font-size:11px;color:#aaa}
.table-scroll{width:100%;overflow-x:auto;margin-bottom:16px}
.table-scroll table{margin-bottom:0;min-width:480px}
/* ── Mobile responsive (viewing on phone browser, not just A4 print) ── */
@media(max-width:600px){
  body{padding:16px}
  .top{flex-direction:column;gap:14px;margin-bottom:18px;padding-bottom:14px}
  .top>div{width:100%}
  .inv-label{text-align:left;font-size:22px}
  .inv-sub{text-align:left}
  .status-ribbon{margin-top:8px}
  .shop-name{font-size:20px}
  .info-row{flex-direction:column;gap:8px;margin-bottom:16px}
  .totals-wrap{justify-content:stretch}
  .totals{width:100%}
  .split-box{flex-wrap:wrap;gap:14px;justify-content:flex-start}
  div[style*="justify-content:space-between;align-items:flex-end"]{flex-direction:column;align-items:flex-start!important;gap:16px}
}
</style></head><body>
<div class="top">
  <div style="display:flex;gap:12px;align-items:flex-start">
    ${s.logo?`<img src="${s.logo}" style="width:48px;height:48px;border-radius:8px;object-fit:cover;flex-shrink:0">`:''}
    <div><div class="shop-name">${s.logo?'':'🛒 '}${s.name||'SuperShop'}</div>
    <div class="shop-info">${s.addr||''}<br>📞 ${s.phone||''}</div></div>
  </div>
  <div><div class="inv-label">INVOICE</div>
    <div class="inv-sub"><b>${sale.id}</b><br>${new Date(sale.time).toLocaleDateString('bn-BD')}</div>
    <div style="text-align:right"><span class="status-ribbon ${isPaid?'status-paid':'status-due'}">${isPaid?'✓ পরিশোধিত':'⚠ বাকি আছে'}</span></div>
  </div>
</div>
<div class="info-row">
  <div class="info-box"><div class="info-lbl">Bill To</div>
    <div class="info-val">${sale.custName||'সাধারণ কাস্টমার'}</div>
    <div class="info-val2">${sale.custPhone?'📞 '+sale.custPhone:''}</div></div>
  <div class="info-box"><div class="info-lbl">Payment</div>
    <div class="info-val">${sale.splitCash>0||sale.splitMobile>0?'💳 Split Payment':(sale.payment||'Cash')}</div>
    <div class="info-val2" style="margin-top:5px"><span class="badge">✓ ${sale.status||'Delivered'}</span></div></div>
  <div class="info-box"><div class="info-lbl">ধরন</div>
    <div class="info-val">${sale.type==='online'?'🌐 Online':'🏪 Offline'}</div>
    ${sale.staffName?`<div class="info-val2">👤 বিক্রেতা: ${sale.staffName}</div>`:''}
    ${sale.note?`<div class="info-val2">📝 ${sale.note}</div>`:''}
  </div>
</div>
<div class="table-scroll"><table>
  <thead><tr><th>পণ্য</th><th style="text-align:center">পরিমাণ</th><th style="text-align:right">একক দাম</th><th style="text-align:right">মোট</th></tr></thead>
  <tbody>${itemRows}</tbody>
</table></div>
${(sale.splitCash>0||sale.splitMobile>0)?`
<div class="split-box">
  ${sale.splitCash>0?`<div class="split-item"><div class="lbl">💵 নগদ</div><div class="amt">${cur}${(+sale.splitCash).toFixed(2)}</div></div>`:''}
  ${sale.splitMobile>0?`<div class="split-item"><div class="lbl">📱 মোবাইল ব্যাংকিং</div><div class="amt">${cur}${(+sale.splitMobile).toFixed(2)}</div></div>`:''}
</div>`:''}
<div class="totals-wrap"><div class="totals">
  <div class="tot-row"><span>সাবটোটাল</span><span>${cur}${(+sale.subtotal).toLocaleString('en-IN')}</span></div>
  ${sale.discount&&sale.discount>0?`<div class="tot-row"><span>ছাড়</span><span style="color:${brand}">− ${cur}${(+sale.discount).toFixed(2)}</span></div>`:''}
  <div class="tot-row"><span>ট্যাক্স (${taxRate()}%)</span><span>${cur}${(+sale.tax).toFixed(2)}</span></div>
  <div class="tot-row grand"><span>সর্বমোট</span><span>${cur}${(+sale.total).toFixed(2)}</span></div>
  ${sale.dueAmount>0?`
  <div class="tot-row"><span>জমা দিয়েছেন</span><span style="color:#00b48c">${cur}${(+sale.paidAmount).toFixed(2)}</span></div>
  <div class="tot-row" style="font-weight:800;color:${brand}"><span>📒 বাকি</span><span>${cur}${(+sale.dueAmount).toFixed(2)}</span></div>`:''}
</div></div>
${sale.dueAmount>0?`<div style="text-align:center;font-size:11px;color:#c0223d;background:#ffe3e8;border-radius:8px;padding:8px;margin-bottom:16px">⚠️ অনুগ্রহ করে যত দ্রুত সম্ভব বাকি পরিশোধ করুন — ধন্যবাদ।</div>`:''}
<div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:10px">
  <div class="footer-note" style="text-align:left;margin-top:0;padding-top:0;border-top:none">ধন্যবাদ — ${s.name||'SuperShop'}<br>${s.addr||''}
  ${s.receiptFooter?`<br><span style="color:#666">${s.receiptFooter}</span>`:''}</div>
  <div style="text-align:center;flex-shrink:0">
    <img src="${generateQRCode(sale.id+'|'+cur+(+sale.total).toFixed(2),90)}" style="width:64px;height:64px;display:block" crossorigin="anonymous">
    <div style="font-size:9px;color:#aaa;margin-top:2px">যাচাই: ${sale.id}</div>
  </div>
</div>
</body></html>`;
  return html;
}

function downloadInvoicePDF(sale){
  if(!sale){toast('ডেটা পাওয়া যায়নি','danger');return;}
  const html=buildInvoiceHTML(sale);
  exportHtmlToPDF(html,'Invoice-'+sale.id+'.pdf',{landscape:false});
}
function shareInvoicePDF(sale){
  if(!sale){toast('ডেটা পাওয়া যায়নি','danger');return;}
  if(!navigator.share){toast('এই ব্রাউজারে শেয়ার সাপোর্ট নেই — সাধারণ ডাউনলোড হচ্ছে','warn');downloadInvoicePDF(sale);return;}
  const html=buildInvoiceHTML(sale);
  exportHtmlToPDF(html,'Invoice-'+sale.id+'.pdf',{landscape:false,share:true});
}

// ══════════════════════════════════════
//  📕 TRUE PDF EXPORT ENGINE (jsPDF + html2canvas, lazy-loaded via CDN)
//  Converts any print-style HTML string into a real downloadable .pdf file.
//  Falls back to opening printable HTML (old behavior) if libraries fail to load.
// ══════════════════════════════════════
function _loadPdfLibs(cb){
  if(window.jspdf&&window.html2canvas){cb();return;}
  let pending=0,failed=false;
  function done(){pending--;if(pending<=0&&!failed)cb();}
  function fail(){if(failed)return;failed=true;toast('⚠️ PDF লাইব্রেরি লোড হয়নি (ইন্টারনেট চেক করুন) — প্রিন্টেবল HTML খোলা হচ্ছে','warn');}
  if(!window.jspdf){
    pending++;
    const s1=document.createElement('script');
    s1.src='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    s1.onload=done;s1.onerror=fail;
    document.head.appendChild(s1);
  }
  if(!window.html2canvas){
    pending++;
    const s2=document.createElement('script');
    s2.src='https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
    s2.onload=done;s2.onerror=fail;
    document.head.appendChild(s2);
  }
  if(pending===0) cb();
  window._pdfLibFail=fail;
}
function _fallbackOpenPrintableHTML(html){
  try{
    const blob=new Blob([html],{type:'text/html;charset=utf-8'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;a.target='_blank';a.rel='noopener';
    document.body.appendChild(a);a.click();
    setTimeout(()=>{try{document.body.removeChild(a);}catch(e){}URL.revokeObjectURL(url);},2000);
    toast('📄 প্রিন্টেবল ভার্সন খুলছে — প্রিন্ট ডায়ালগ থেকে "Save as PDF" বেছে নিন');
  }catch(e){toast('খোলা যায়নি: '+e.message,'danger');}
}
function _waitForImages(container,maxWait){
  const imgs=[...container.querySelectorAll('img')];
  if(!imgs.length) return Promise.resolve();
  const timeout=new Promise(res=>setTimeout(res,maxWait||1500));
  const allLoaded=Promise.all(imgs.map(img=>{
    if(img.complete) return Promise.resolve();
    return new Promise(res=>{img.onload=res;img.onerror=res;});
  }));
  return Promise.race([allLoaded,timeout]);
}
function exportHtmlToPDF(html,filename,opts){
  opts=opts||{};
  const landscape=!!opts.landscape;
  toast('📄 PDF তৈরি হচ্ছে, একটু অপেক্ষা করুন...','info');
  _loadPdfLibs(()=>{
    if(!window.jspdf||!window.html2canvas){_fallbackOpenPrintableHTML(html);return;}
    try{
      const container=document.createElement('div');
      container.style.cssText=`position:fixed;left:-99999px;top:0;width:${landscape?'1122px':'794px'};background:#fff;z-index:-1`;
      const bodyMatch=html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
      const styleBlocks=[...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(m=>m[1]).join('\n');
      const titleMatch=html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      const docTitle=titleMatch?titleMatch[1]:filename.replace(/\.pdf$/i,'');
      container.innerHTML=`<style>${styleBlocks}</style><div style="width:100%">${bodyMatch?bodyMatch[1]:html}</div>`;
      document.body.appendChild(container);
      // Wait for any images (logo, QR code, etc.) to actually load before capturing —
      // prevents blank/missing images in the generated PDF.
      _waitForImages(container,1500).then(()=>{
        return window.html2canvas(container,{scale:2,useCORS:true,backgroundColor:'#ffffff',windowWidth:container.scrollWidth});
      }).then(canvas=>{
          try{document.body.removeChild(container);}catch(e){}
          const {jsPDF}=window.jspdf;
          const pdf=new jsPDF({orientation:landscape?'landscape':'portrait',unit:'mm',format:'a4'});
          try{
            pdf.setProperties({title:docTitle,subject:docTitle,author:DB.settings.name||'SuperShop',creator:'SuperShop Management System'});
          }catch(e){}
          const pageW=pdf.internal.pageSize.getWidth();
          const pageH=pdf.internal.pageSize.getHeight();
          const imgW=pageW;
          const imgH=canvas.height*imgW/canvas.width;
          let heightLeft=imgH,position=0,pageCount=1;
          const totalPages=Math.max(1,Math.ceil(imgH/pageH));
          const imgData=canvas.toDataURL('image/jpeg',0.95);
          const addFooter=()=>{
            if(totalPages>1){
              pdf.setFontSize(8);pdf.setTextColor(150);
              pdf.text(`Page ${pageCount} / ${totalPages}`,pageW/2,pageH-4,{align:'center'});
            }
          };
          pdf.addImage(imgData,'JPEG',0,position,imgW,imgH,undefined,'FAST');
          addFooter();
          heightLeft-=pageH;
          while(heightLeft>0){
            position=heightLeft-imgH;
            pdf.addPage();pageCount++;
            pdf.addImage(imgData,'JPEG',0,position,imgW,imgH,undefined,'FAST');
            addFooter();
            heightLeft-=pageH;
          }
          if(opts.share&&navigator.share&&navigator.canShare){
            const pdfBlob=pdf.output('blob');
            const file=new File([pdfBlob],filename,{type:'application/pdf'});
            if(navigator.canShare({files:[file]})){
              navigator.share({files:[file],title:docTitle}).catch(()=>{pdf.save(filename);});
              toast('✅ PDF তৈরি হয়েছে — শেয়ার অপশন খুলছে','success');
              return;
            }
          }
          pdf.save(filename);
          toast('✅ PDF ডাউনলোড হয়েছে','success');
        }).catch(err=>{
          try{document.body.removeChild(container);}catch(e){}
          _fallbackOpenPrintableHTML(html);
        });
    }catch(e){
      _fallbackOpenPrintableHTML(html);
    }
  });
}

// A4 ইনভয়েস সরাসরি প্রিন্ট (ডাউনলোড না করে নতুন উইন্ডোতে প্রিন্ট ডায়ালগ খুলবে)
function printA4Invoice(sale){
  if(!sale){toast('ডেটা পাওয়া যায়নি','danger');return;}
  const html=buildInvoiceHTML(sale).replace('</body></html>',
    '<script>window.addEventListener("load",()=>{window.print();});<\/script></body></html>');
  try{
    const blob=new Blob([html],{type:'text/html;charset=utf-8'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;a.target='_blank';a.rel='noopener';
    document.body.appendChild(a);a.click();
    setTimeout(()=>{try{document.body.removeChild(a);}catch(e){}URL.revokeObjectURL(url);},2000);
    toast('🖨️ A4 ইনভয়েস খুলছে — প্রিন্ট ডায়ালগ ব্যবহার করুন');
  }catch(e){
    toast('প্রিন্ট করতে সমস্যা হয়েছে','danger');
  }
}


