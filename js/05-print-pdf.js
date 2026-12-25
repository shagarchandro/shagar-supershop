// ══════════════════════════════════════
//  PRINT
// ══════════════════════════════════════
function buildReceipt(sale){
  const s=DB.settings;
  const items=sale.items||[];
  const when=new Date(sale.time),valid=!isNaN(when);
  const st=invoiceStatus(sale);
  const bnN=n=>(+n||0).toLocaleString('bn-BD');
  const payNames={Cash:'নগদ',Card:'কার্ড',Due:'বাকি / আংশিক',Online:'অনলাইন অর্ডার',Cheque:'চেক',bKash:'বিকাশ',Nagad:'নগদ (মোবাইল)',Rocket:'রকেট'};
  const split=sale.splitCash>0||sale.splitMobile>0;
  const payName=split?'ভাগ করে পরিশোধ':payNames[sale.payment]||sale.payment||'নগদ';
  const qty=items.reduce((n,i)=>n+(+i.qty||0),0);
  const due=+sale.dueAmount||0;
  const row=(l,v,cls='')=>`<div class="rc-row ${cls}"><span>${l}</span><b>${v}</b></div>`;
  const meta=(l,v,free)=>v?`<div><span>${l}</span><b${free?' data-no-i18n':''}>${_esc(v)}</b></div>`:'';
  const itemsHtml=items.map((i,n)=>`
    <div class="rc-item">
      <div class="rc-name"><i>${bnN(n+1)}.</i> ${_esc(i.name)}</div>
      <div class="rc-calc"><span>${_esc(i.qty)} ${_esc(i.unit||'পিস')} × ${fmt(i.price)}</span><b>${fmt(i.price*i.qty)}</b></div>
    </div>`).join('');
  const qr=_invQr(`INV:${sale.id}|TOTAL:${(+sale.total||0).toFixed(2)}|DATE:${valid?localDate(when):''}`);
  const online=sale.type==='online'||sale.address;
  return`
  <div class="rc">
  ${s.logo?`<div class="rc-logo"><img src="${_esc(s.logo)}" alt=""></div>`:''}
  <div class="rc-shop">${_esc(s.name||'SuperShop')}</div>
  ${s.addr?`<div class="rc-sub">${_esc(s.addr)}</div>`:''}
  ${s.phone?`<div class="rc-sub">ফোন: ${_esc(s.phone)}</div>`:''}
  <div class="rc-title"><span>ক্যাশ মেমো</span></div>
  <div class="rc-meta">
    ${meta('বিল নং',sale.id)}
    ${valid?meta('তারিখ',when.toLocaleDateString('bn-BD',{day:'numeric',month:'short',year:'numeric'})):''}
    ${valid?meta('সময়',when.toLocaleTimeString('bn-BD',{hour:'numeric',minute:'2-digit'})):''}
    ${meta('ক্রেতা',sale.custName||'সাধারণ',!!sale.custName)}
    ${meta('ফোন',sale.custPhone)}
    ${meta('বিক্রেতা',sale.staffName,true)}
  </div>
  <div class="rc-dash"></div>
  <div class="rc-head"><span>পণ্য</span><span>মোট</span></div>
  ${itemsHtml}
  <div class="rc-dash"></div>
  ${row('সাবটোটাল',fmt(sale.subtotal))}
  ${sale.discount>0?row('ছাড়','- '+fmt(sale.discount)):''}
  ${sale.tax>0?row(`ট্যাক্স (${taxRate()}%)`,fmt(sale.tax)):''}
  ${sale.deliveryCharge!=null?row('ডেলিভারি চার্জ',sale.deliveryCharge?fmt(sale.deliveryCharge):'ফ্রি'):''}
  <div class="rc-total"><span>সর্বমোট</span><b>${fmt(sale.total)}</b></div>
  ${(DB.settings.currency||'৳')==='৳'?`<div class="rc-words">${takaInWords(sale.total)}</div>`:''}
  <div class="rc-dash"></div>
  ${row('পেমেন্ট',_esc(payName))}
  ${sale.payTrx?row('TrxID',_esc(sale.payTrx)):''}
  ${split?`${sale.splitCash>0?row('নগদ',fmt(sale.splitCash)):''}${sale.splitMobile>0?row('মোবাইল ব্যাংকিং',fmt(sale.splitMobile)):''}`:''}
  ${due>0?`${row('জমা দিয়েছেন',fmt(sale.paidAmount||0))}<div class="rc-due"><span>বাকি আছে</span><b>${fmt(due)}</b></div>`:''}
  <div class="rc-state ${st.tone}">${_esc(st.text)}</div>
  ${online&&(sale.address||sale.slot)?`<div class="rc-dash"></div><div class="rc-deliv"><b>ডেলিভারি</b>${sale.address?`<p data-no-i18n>${_esc(sale.address)}</p>`:''}${sale.slot?`<p>সময়: ${_esc(sale.slot)}</p>`:''}${sale.payMethod?`<p>পেমেন্ট: ${_esc(payLabel(sale.payMethod))} (পণ্য হাতে পেয়ে)</p>`:''}</div>`:''}
  ${sale.note?`<div class="rc-note">নোট: <span data-no-i18n>${_esc(sale.note)}</span></div>`:''}
  <div class="rc-dash"></div>
  <div class="rc-count">পণ্যের ধরন ${bnN(items.length)} · মোট পরিমাণ ${bnN(qty)}</div>
  ${qr?`<div class="rc-qr"><img src="${qr}" alt=""><small>${_esc(sale.id)}</small></div>`:''}
  <div class="rc-thanks">ধন্যবাদ, আবার আসবেন</div>
  ${s.receiptFooter?`<div class="rc-foot">${_esc(s.receiptFooter)}</div>`:''}
  </div>`;
}

function reprintLastReceipt(){
  if(!window._lastCompletedSale){toast('এই সেশনে এখনো কোনো বিক্রয় হয়নি','warn');return;}
  printReceipt(window._lastCompletedSale);
  toast(`🖨️ শেষ রিসিপ্ট (${window._lastCompletedSale.id}) আবার প্রিন্ট করা হচ্ছে`);
}
function printReceipt(saleOrOrder){
  if(!saleOrOrder){toast('ডেটা পাওয়া যায়নি','danger');return;}
  const pa=$('printArea');
  pa.innerHTML=i18nHtml(buildReceipt(saleOrOrder));
  pa.classList.add('rc-print');
  const pageCss=document.createElement('style');
  pageCss.id='rcPage';pageCss.textContent='@page{size:80mm auto;margin:3mm}';
  document.head.appendChild(pageCss);
  pa.style.display='block';
  pa.style.position='fixed';
  pa.style.top='0';pa.style.left='0';pa.style.zIndex='9999';
  pa.style.background='#fff';pa.style.color='#000';pa.style.width='100%';
  const done=()=>{
    pa.style.display='none';
    pa.style.position='';pa.style.top='';pa.style.left='';pa.style.zIndex='';pa.style.width='';
    pa.classList.remove('rc-print');
    const p=$('rcPage');if(p) p.remove();
    window.removeEventListener('afterprint',done);
  };
  window.addEventListener('afterprint',done);
  // ছবি/QR লোড হওয়ার জন্য একটু সময়
  setTimeout(()=>{window.print();setTimeout(done,1500);},250);
}
function printLastOrder(){if(lastOrder)printReceipt(lastOrder);}

// ══════════════════════════════════════
//  🧾 A4 ইনভয়েস
// ══════════════════════════════════════
const _BN_NUM=('শূন্য এক দুই তিন চার পাঁচ ছয় সাত আট নয় দশ এগারো বারো তেরো চৌদ্দ পনেরো ষোলো সতেরো আঠারো উনিশ বিশ '
  +'একুশ বাইশ তেইশ চব্বিশ পঁচিশ ছাব্বিশ সাতাশ আটাশ ঊনত্রিশ ত্রিশ একত্রিশ বত্রিশ তেত্রিশ চৌত্রিশ পঁয়ত্রিশ ছত্রিশ সাঁইত্রিশ আটত্রিশ ঊনচল্লিশ চল্লিশ '
  +'একচল্লিশ বিয়াল্লিশ তেতাল্লিশ চুয়াল্লিশ পঁয়তাল্লিশ ছেচল্লিশ সাতচল্লিশ আটচল্লিশ ঊনপঞ্চাশ পঞ্চাশ একান্ন বায়ান্ন তিপ্পান্ন চুয়ান্ন পঞ্চান্ন ছাপ্পান্ন সাতান্ন আটান্ন ঊনষাট ষাট '
  +'একষট্টি বাষট্টি তেষট্টি চৌষট্টি পঁয়ষট্টি ছেষট্টি সাতষট্টি আটষট্টি ঊনসত্তর সত্তর একাত্তর বাহাত্তর তিয়াত্তর চুয়াত্তর পঁচাত্তর ছিয়াত্তর সাতাত্তর আটাত্তর ঊনআশি আশি '
  +'একাশি বিরাশি তিরাশি চুরাশি পঁচাশি ছিয়াশি সাতাশি আটাশি ঊননব্বই নব্বই একানব্বই বিরানব্বই তিরানব্বই চুরানব্বই পঁচানব্বই ছিয়ানব্বই সাতানব্বই আটানব্বই নিরানব্বই').split(' ');
function _bnInt(n){
  if(n<100) return _BN_NUM[n];
  const parts=[];
  const crore=Math.floor(n/10000000);n%=10000000;
  const lakh=Math.floor(n/100000);n%=100000;
  const thousand=Math.floor(n/1000);n%=1000;
  const hundred=Math.floor(n/100);n%=100;
  if(crore) parts.push(_bnInt(crore)+' কোটি');
  if(lakh) parts.push(_BN_NUM[lakh]+' লক্ষ');
  if(thousand) parts.push(_BN_NUM[thousand]+' হাজার');
  if(hundred) parts.push(_BN_NUM[hundred]+' শত');
  if(n) parts.push(_BN_NUM[n]);
  return parts.join(' ');
}
function takaInWords(amount){
  if(window.LANG==='en') return takaInWordsEn(amount);
  const paisa=Math.round(Math.abs(+amount||0)*100);
  const taka=Math.floor(paisa/100),rest=paisa%100;
  return `${_bnInt(taka)} টাকা${rest?` ${_BN_NUM[rest]} পয়সা`:''} মাত্র`;
}
// বিলের অবস্থা: ডেলিভারি না হওয়া অনলাইন অর্ডারকে "পরিশোধিত" দেখানো যাবে না
function invoiceStatus(sale){
  if(sale.refunded) return {text:'রিটার্ন হয়েছে',tone:'bad'};
  if(sale.status==='Cancelled') return {text:'বাতিল',tone:'bad'};
  if(sale.dueAmount>0.004) return {text:sale.paidAmount>0.004?'আংশিক পরিশোধ':'বাকি',tone:'bad'};
  if(sale.type==='online'&&sale.status!=='Delivered') return {text:'পেমেন্ট বাকি',tone:'wait'};
  return {text:'পরিশোধিত',tone:'ok'};
}
function _invQr(text){
  if(typeof qrcode!=='function') return '';
  try{const q=qrcode(0,'M');q.addData(text);q.make();return q.createDataURL(4,0);}catch(e){return '';}
}
function buildInvoiceHTML(sale){
  const html=_buildInvoiceHTMLRaw(sale);
  return html&&i18nHtml(html);
}
function _buildInvoiceHTMLRaw(sale){
  if(!sale) return null;
  const s=DB.settings;
  const cur=s.currency||'৳';
  const brand=/^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(s.brandColor||'')?s.brandColor:'#0a7d43';
  const money=n=>_esc(cur)+(+n||0).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
  const when=new Date(sale.time);
  const valid=!isNaN(when);
  const items=sale.items||[];
  const subtotal=+sale.subtotal||0,discount=+sale.discount||0,tax=+sale.tax||0,total=+sale.total||0,delivery=+sale.deliveryCharge||0;
  // হার ও ধরন বিলের নিজের হিসাব থেকে, যাতে পরে সেটিংস বদলালেও পুরনো বিল ঠিক থাকে
  const taxIncluded=tax>0&&Math.abs(subtotal-discount-(total-delivery))<0.01;
  const taxBase=taxIncluded?total-delivery-tax:subtotal-discount;
  const rate=taxBase>0?Math.round(tax/taxBase*10000)/100:0;
  const st=invoiceStatus(sale);
  const due=+sale.dueAmount||0;
  const paid=due>0?(+sale.paidAmount||0):(st.tone==='ok'?total:null);
  const payNames={Cash:'নগদ',Card:'কার্ড',Due:'বাকি / আংশিক',Online:'অনলাইন অর্ডার',Cheque:'চেক'};
  const split=sale.splitCash>0||sale.splitMobile>0;
  const payName=split?'ভাগ করে পরিশোধ':payNames[sale.payment]||sale.payment||'নগদ';
  const history=(sale.dueHistory||[]).filter(h=>+h.amount>0);
  const qr=_invQr(`INV:${sale.id}|TOTAL:${total.toFixed(2)}|DATE:${valid?localDate(when):''}`);
  const row=(label,value,cls='')=>`<div class="tot ${cls}"><span>${label}</span><b>${value}</b></div>`;
  const line=(label,value)=>value?`<p><span>${label}</span> <span data-no-i18n>${_esc(value)}</span></p>`:'';
  const initial=Array.from((s.name||'S').trim())[0]||'S';
  return `<!DOCTYPE html>
<html lang="bn"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Invoice — ${_esc(sale.id)}</title>
<link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
@page{size:A4;margin:0}
body{font-family:'Hind Siliguri','Noto Sans Bengali',Arial,sans-serif;font-size:13px;line-height:1.55;color:#17281f;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.sheet{display:flex;flex-direction:column;max-width:794px;min-height:1118px;margin:0 auto}
.awning{height:14px;display:flex;overflow:hidden}
.awning i{flex:1;background:${brand}}
.awning i:nth-child(even){background:#e8710a}
.pad{display:flex;flex-direction:column;flex:1;padding:30px 44px 30px}
header{display:flex;justify-content:space-between;align-items:flex-start;gap:24px}
.shop{display:flex;gap:14px;min-width:0}
.logo{flex:0 0 58px;height:58px;border-radius:14px;object-fit:cover}
div.logo{background:${brand};color:#fff;font-size:28px;font-weight:700;text-align:center;line-height:58px}
.shop h1{font-size:24px;line-height:1.35;color:${brand};overflow-wrap:anywhere}
.shop p{font-size:12px;color:#52665a;overflow-wrap:anywhere}
.meta{flex:0 0 auto;max-width:280px;text-align:right}
.meta h2{font-size:30px;line-height:1.2}
.meta table{margin-left:auto;margin-top:6px;border-collapse:collapse}
.meta td{padding:1px 0 1px 14px;font-size:12px;text-align:right}
.meta td:first-child{color:#6b7f73}
.meta td:last-child{font-weight:600;overflow-wrap:anywhere}
.parties{display:flex;justify-content:space-between;align-items:stretch;gap:14px;margin:24px 0 20px}
.box{flex:1;min-width:0;padding:12px 16px;border-radius:12px;background:#f3f7f4;overflow-wrap:anywhere}
.box h3{font-size:11px;font-weight:600;color:#6b7f73}
.box strong{display:block;font-size:15px}
.box p{font-size:12px;color:#41544a}
.stamp{flex:0 0 150px;display:flex;align-items:center;justify-content:center}
.stamp b{display:block;padding:8px 14px;border:3px double currentColor;border-radius:10px;font-size:17px;text-align:center;transform:rotate(-7deg)}
.ok{color:#0a7f4f}.bad{color:#c22b45}.wait{color:#b26a00}
.items{width:100%;border-collapse:collapse;table-layout:fixed}
.items th{padding:9px 10px;background:${brand};color:#fff;font-size:12px;font-weight:600;text-align:right}
.items th:first-child{width:42px;text-align:center;border-radius:9px 0 0 9px}
.items th:nth-child(2){text-align:left}
.items th:last-child{width:126px;border-radius:0 9px 9px 0}
.items th:nth-child(3){width:96px}
.items th:nth-child(4){width:116px}
.items td{padding:9px 10px;border-bottom:1px solid #e3ebe6;text-align:right;vertical-align:top;overflow-wrap:anywhere}
.items td:first-child{text-align:center;color:#7d9085}
.items td:nth-child(2){text-align:left;font-weight:500}
.items td:last-child{font-weight:700}
.items small{color:#6b7f73;font-size:11px}
.sum{display:flex;justify-content:space-between;align-items:flex-start;gap:26px;margin-top:18px}
.left{flex:1;min-width:0;overflow-wrap:anywhere}
.words{padding:10px 14px;border-left:4px solid ${brand};background:#f3f7f4;border-radius:0 10px 10px 0}
.words span,.extra h3{display:block;font-size:11px;font-weight:600;color:#6b7f73}
.extra{margin-top:12px;font-size:12px}
.extra p{display:flex;justify-content:space-between;gap:12px;border-bottom:1px dotted #cfdcd4;padding:2px 0}
.totals{flex:0 0 288px}
.tot{display:flex;justify-content:space-between;gap:10px;padding:5px 14px;color:#41544a}
.tot b{color:#17281f;font-weight:600;white-space:nowrap}
.tot.grand{margin:6px 0;padding:11px 14px;border-radius:11px;background:${brand};color:#fff;font-size:17px;font-weight:700}
.tot.grand b{color:#fff;font-weight:700}
.tot.paid b{color:#0a7f4f}
.tot.due{border:1.5px solid #f0b8c1;border-radius:11px;background:#fdecef;color:#a81f38;font-weight:700}
.tot.due b{color:#a81f38}
.alert{margin-top:14px;padding:9px 14px;border-radius:10px;background:#fdecef;color:#a81f38;font-size:12px}
.bottom{margin-top:auto;padding-top:34px}
.sign{display:flex;justify-content:space-between;align-items:flex-end;gap:30px}
.sign div.line{width:180px;padding-top:6px;border-top:1px solid #8aa093;text-align:center;font-size:12px;color:#52665a}
.qr{text-align:center;font-size:10px;color:#6b7f73}
.qr img{display:block;width:78px;height:78px;margin:0 auto 2px;image-rendering:pixelated}
footer{margin-top:18px;padding-top:12px;border-top:1px dashed #bccdc2;text-align:center;font-size:12px;color:#52665a;white-space:pre-line;overflow-wrap:anywhere}
footer b{display:block;font-size:15px;color:${brand}}
footer small{display:block;font-size:10px;color:#8aa093}
footer .ft-contact{display:block;margin-top:6px;font-size:11.5px;color:#3c5246}
@media print{.sheet{min-height:296mm}}
@media screen and (max-width:600px){
  .pad{padding:20px 14px}
  header,.sum{flex-direction:column}
  .meta{text-align:left;max-width:100%}.meta table{margin-left:0}.meta td{text-align:left;padding:1px 14px 1px 0}
  .parties{flex-wrap:wrap}.box{flex-basis:100%}.stamp{flex-basis:100%;padding:6px}
  .items{table-layout:auto;font-size:12px}.items th,.items td{padding:7px 4px}.items th{width:auto!important}
  .left,.totals{flex:none;width:100%}
  .sign{flex-wrap:wrap;justify-content:center}.sign div.line{width:130px}
}
</style></head><body>
<div class="sheet">
<div class="awning">${'<i></i>'.repeat(20)}</div>
<div class="pad">
<header class="keep">
  <div class="shop">
    ${s.logo?`<img class="logo" src="${_esc(s.logo)}" alt="">`:`<div class="logo">${_esc(initial)}</div>`}
    <div><h1>${_esc(s.name||'SuperShop')}</h1>
      <p>${_esc(s.addr||'')}</p>
      <p>${s.phone?`ফোন: ${_esc(s.phone)}`:''}${s.email?`${s.phone?' | ':''}${_esc(s.email)}`:''}</p>
      ${sale.branchName?`<p>শাখা: ${_esc(sale.branchName)}</p>`:''}</div>
  </div>
  <div class="meta"><h2>ইনভয়েস</h2>
    <table>
      <tr><td>বিল নং</td><td>${_esc(sale.id)}</td></tr>
      <tr><td>তারিখ</td><td>${valid?when.toLocaleDateString('bn-BD',{day:'numeric',month:'long',year:'numeric'}):'—'}</td></tr>
      <tr><td>সময়</td><td>${valid?when.toLocaleTimeString('bn-BD',{hour:'numeric',minute:'2-digit'}):'—'}</td></tr>
    </table>
  </div>
</header>
<div class="parties keep">
  <div class="box"><h3>ক্রেতা</h3><strong${sale.custName&&sale.custName!=='সাধারণ কাস্টমার'?' data-no-i18n':''}>${_esc(sale.custName||'সাধারণ কাস্টমার')}</strong>
    ${sale.custPhone?`<p>ফোন: ${_esc(sale.custPhone)}</p>`:''}${sale.custAddr?`<p>${_esc(sale.custAddr)}</p>`:''}</div>
  <div class="box"><h3>পেমেন্ট</h3><strong>${_esc(payName)}</strong>
    <p>${sale.type==='online'?'অনলাইন অর্ডার':'দোকান থেকে বিক্রয়'}</p>${sale.staffName?`<p>বিক্রেতা: ${_esc(sale.staffName)}</p>`:''}</div>
  <div class="stamp ${st.tone}"><b>${st.text}</b></div>
</div>
<table class="items">
  <thead><tr><th>#</th><th>পণ্যের বিবরণ</th><th>পরিমাণ</th><th>একক দাম</th><th>মোট</th></tr></thead>
  <tbody>${items.map((i,n)=>`
    <tr><td>${(n+1).toLocaleString('bn-BD')}</td><td>${_esc(i.name)}</td><td>${(+i.qty||0).toLocaleString('bn-BD')} <small>${_esc(i.unit||'পিস')}</small></td><td>${money(i.price)}</td><td>${money(i.price*i.qty)}</td></tr>`).join('')}
  </tbody>
</table>
<div class="sum keep">
  <div class="left">
    ${cur==='৳'?`<div class="words"><span>কথায়</span>${takaInWords(total)}</div>`:''}
    <div class="extra"><p><span>পণ্যের ধরন</span> ${items.length.toLocaleString('bn-BD')}</p><p><span>মোট পরিমাণ</span> ${items.reduce((n,i)=>n+(+i.qty||0),0).toLocaleString('bn-BD')}</p>
      ${split?`${sale.splitCash>0?line('নগদ',cur+(+sale.splitCash).toFixed(2)):''}${sale.splitMobile>0?line('মোবাইল ব্যাংকিং',cur+(+sale.splitMobile).toFixed(2)):''}`:''}
      ${line('কুপন',sale.couponCode)}${line('পেমেন্ট রেফারেন্স',sale.payTrx)}${sale.slot?`<p><span>ডেলিভারির সময়</span> <span>${_esc(sale.slot)}</span></p>`:''}${sale.payMethod?`<p><span>পেমেন্ট</span> <span>${_esc(payLabel(sale.payMethod))}</span></p>`:''}${line('নোট',sale.note)}</div>
    ${due>0&&history.length?`<div class="extra"><h3>জমার হিসাব</h3>${history.slice(-5).map(h=>`<p><span>${new Date(h.time).toLocaleDateString('bn-BD')}</span> ${money(h.amount)}</p>`).join('')}</div>`:''}
  </div>
  <div class="totals">
    ${row('সাবটোটাল',money(subtotal))}
    ${discount>0?row('ছাড়','− '+money(discount)):''}
    ${row(`${taxIncluded?'ভ্যাট (দামের ভেতরে)':'ট্যাক্স'}${rate?` ${rate}%`:''}`,money(tax))}
    ${sale.deliveryCharge!=null?row('ডেলিভারি চার্জ',delivery?money(delivery):'ফ্রি'):''}
    ${row('সর্বমোট',money(total),'grand')}
    ${paid!==null?row('পরিশোধ',money(paid),'paid'):''}
    ${due>0?row('বাকি',money(due),'due'):''}
    ${sale.refunded?row('ফেরত দেওয়া হয়েছে',money(sale.refundAmount),'due'):''}
  </div>
</div>
${due>0&&!sale.refunded?'<div class="alert keep">অনুগ্রহ করে যত দ্রুত সম্ভব বাকি টাকা পরিশোধ করুন।</div>':''}
<div class="bottom keep">
  <div class="sign">
    <div class="line">ক্রেতার স্বাক্ষর</div>
    ${qr?`<div class="qr"><img src="${qr}" alt="QR">${_esc(sale.id)}</div>`:''}
    <div class="line">বিক্রেতার স্বাক্ষর</div>
  </div>
  <footer><b>ধন্যবাদ, আবার আসবেন</b>${s.receiptFooter?_esc(s.receiptFooter):''}${(s.phone||s.email)?`<span class="ft-contact">${[s.phone&&'ফোন: '+_esc(s.phone),s.email&&_esc(s.email)].filter(Boolean).join('  •  ')}</span>`:''}<small>এটি কম্পিউটারে তৈরি ইনভয়েস।</small></footer>
</div>
</div></div>
</body></html>`;
}

function downloadInvoicePDF(sale){
  if(!sale){toast('ডেটা পাওয়া যায়নি','danger');return;}
  exportHtmlToPDF(buildInvoiceHTML(sale),'Invoice-'+sale.id+'.pdf',{landscape:false});
}
function shareInvoicePDF(sale){
  if(!sale){toast('ডেটা পাওয়া যায়নি','danger');return;}
  if(!navigator.share){toast('এই ব্রাউজারে শেয়ার সাপোর্ট নেই — সাধারণ ডাউনলোড হচ্ছে','warn');downloadInvoicePDF(sale);return;}
  exportHtmlToPDF(buildInvoiceHTML(sale),'Invoice-'+sale.id+'.pdf',{landscape:false,share:true});
}

// ══════════════════════════════════════
//  📕 PDF EXPORT ENGINE (jsPDF + html2canvas, vendor/ ফোল্ডার থেকে — ইন্টারনেট লাগে না)
//  HTML আলাদা iframe-এ আঁকা হয়, তাই অ্যাপের স্টাইল আর রিপোর্টের স্টাইল মেশে না।
//  লাইব্রেরি লোড না হলে প্রিন্টেবল HTML খোলা হয়।
// ══════════════════════════════════════
let _pdfLibs=null;
function _loadScript(src){
  return new Promise((resolve,reject)=>{
    const el=document.createElement('script');
    el.src=src;el.onload=resolve;el.onerror=()=>{el.remove();reject(new Error(src));};
    document.head.appendChild(el);
  });
}
function _loadPdfLibs(){
  if(window.jspdf&&window.html2canvas) return Promise.resolve();
  if(!_pdfLibs){
    _pdfLibs=Promise.all([
      window.jspdf?null:_loadScript('vendor/jspdf.umd.min.js'),
      window.html2canvas?null:_loadScript('vendor/html2canvas.min.js')
    ]).catch(e=>{_pdfLibs=null;throw e;});
  }
  return _pdfLibs;
}
function _fallbackOpenPrintableHTML(html){
  try{
    const blob=new Blob([html],{type:'text/html;charset=utf-8'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;a.target='_blank';a.rel='noopener';
    document.body.appendChild(a);a.click();
    setTimeout(()=>{try{document.body.removeChild(a);}catch(e){}URL.revokeObjectURL(url);},60000);
    toast('📄 প্রিন্টেবল ভার্সন খুলছে — প্রিন্ট ডায়ালগ থেকে "Save as PDF" বেছে নিন');
  }catch(e){toast('খোলা যায়নি: '+e.message,'danger');}
}
function _within(promise,ms){return Promise.race([promise,new Promise(r=>setTimeout(r,ms))]);}
async function _renderPdfFrame(html,width){
  const frame=document.createElement('iframe');
  frame.setAttribute('aria-hidden','true');frame.tabIndex=-1;
  frame.style.cssText=`position:fixed;left:-99999px;top:0;width:${width}px;height:800px;border:0`;
  document.body.appendChild(frame);
  const doc=frame.contentDocument;
  const loaded=new Promise(r=>frame.contentWindow.addEventListener('load',r,{once:true}));
  doc.open();doc.write(html);doc.close();
  await _within(loaded,3000);
  await _within(Promise.all([...doc.images].map(i=>i.complete?null:new Promise(r=>{i.onload=i.onerror=r;}))),2500);
  if(doc.fonts) await _within(doc.fonts.ready,2500);
  frame.style.height=doc.documentElement.scrollHeight+'px';
  return frame;
}
// পাতা ভাগের জায়গা: কোনো সারি বা .keep অংশ মাঝখান থেকে কাটা যাবে না
function _pageBreaks(height,pageH,blocks,top,bottom){
  if(height<=pageH+1) return [[0,height]];
  const pages=[];
  let y=0;
  while(y<height-1){
    const room=pageH-(pages.length?top:0)-bottom;
    let end=Math.min(y+room,height);
    if(end<height){
      let cut=end;
      blocks.forEach(b=>{if(b.top<cut&&b.bottom>cut&&b.top>y+room*0.3) cut=b.top;});
      end=cut;
    }
    pages.push([y,end]);
    y=end;
  }
  return pages;
}
async function exportHtmlToPDF(html,filename,opts){
  opts=opts||{};
  html=i18nHtml(html);
  const landscape=!!opts.landscape;
  toast('📄 PDF তৈরি হচ্ছে, একটু অপেক্ষা করুন...','info');
  let frame=null;
  try{
    await _loadPdfLibs();
    const width=landscape?1122:794;
    frame=await _renderPdfFrame(html,width);
    const body=frame.contentDocument.body;
    const height=Math.max(body.scrollHeight,body.offsetHeight);
    const base=body.getBoundingClientRect().top;
    const blocks=[...body.querySelectorAll('tr,.keep')].map(el=>{const r=el.getBoundingClientRect();return {top:r.top-base,bottom:r.bottom-base};});
    const scale=2;
    const canvas=await window.html2canvas(body,{scale,useCORS:true,backgroundColor:'#ffffff',width,height,windowWidth:width,windowHeight:height});
    const {jsPDF}=window.jspdf;
    const pdf=new jsPDF({orientation:landscape?'landscape':'portrait',unit:'mm',format:'a4',compress:true});
    const title=(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)||[])[1]||filename.replace(/\.pdf$/i,'');
    pdf.setProperties({title,subject:title,author:DB.settings.name||'SuperShop',creator:'SuperShop Management System'});
    const pageW=pdf.internal.pageSize.getWidth(),pageHmm=pdf.internal.pageSize.getHeight();
    const pageH=width*pageHmm/pageW;
    const pages=_pageBreaks(height,pageH,blocks,32,40);
    pages.forEach(([from,to],n)=>{
      const sheet=document.createElement('canvas');
      sheet.width=width*scale;sheet.height=Math.round(pageH*scale);
      const ctx=sheet.getContext('2d');
      ctx.fillStyle='#fff';ctx.fillRect(0,0,sheet.width,sheet.height);
      const h=Math.min(Math.round((to-from)*scale),canvas.height-Math.round(from*scale));
      if(h>0) ctx.drawImage(canvas,0,Math.round(from*scale),canvas.width,h,0,n?32*scale:0,canvas.width,h);
      if(n) pdf.addPage();
      pdf.addImage(sheet.toDataURL('image/jpeg',0.94),'JPEG',0,0,pageW,pageHmm,undefined,'FAST');
      if(pages.length>1){
        pdf.setFontSize(8);pdf.setTextColor(130);
        pdf.text(`Page ${n+1} / ${pages.length}`,pageW/2,pageHmm-4,{align:'center'});
      }
    });
    if(opts.share&&navigator.share&&navigator.canShare){
      const file=new File([pdf.output('blob')],filename,{type:'application/pdf'});
      if(navigator.canShare({files:[file]})){
        navigator.share({files:[file],title}).catch(()=>{pdf.save(filename);});
        toast('✅ PDF তৈরি হয়েছে — শেয়ার অপশন খুলছে','success');
        return;
      }
    }
    pdf.save(filename);
    toast('✅ PDF ডাউনলোড হয়েছে','success');
  }catch(e){
    console.error(e);
    _fallbackOpenPrintableHTML(html);
  }finally{
    if(frame) frame.remove();
  }
}

// A4 ইনভয়েস সরাসরি প্রিন্ট (ডাউনলোড না করে নতুন উইন্ডোতে প্রিন্ট ডায়ালগ খুলবে)
function printA4Invoice(sale){
  if(!sale){toast('ডেটা পাওয়া যায়নি','danger');return;}
  const html=buildInvoiceHTML(sale).replace('</body></html>',
    '<script>window.addEventListener("load",()=>{(document.fonts?document.fonts.ready:Promise.resolve()).then(()=>window.print());});<\/script></body></html>');
  try{
    const blob=new Blob([html],{type:'text/html;charset=utf-8'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;a.target='_blank';a.rel='noopener';
    document.body.appendChild(a);a.click();
    setTimeout(()=>{try{document.body.removeChild(a);}catch(e){}URL.revokeObjectURL(url);},60000);
    toast('🖨️ A4 ইনভয়েস খুলছে — প্রিন্ট ডায়ালগ ব্যবহার করুন');
  }catch(e){
    toast('প্রিন্ট করতে সমস্যা হয়েছে','danger');
  }
}


