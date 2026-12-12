// ══════════════════════════════════════
//  📄 ইনভয়েস ডিজাইন v171: A4/PDF ইনভয়েসের রঙ, ওয়াটারমার্ক, কপি-লেবেল, পেমেন্ট তথ্য, শর্ত, লাইভ প্রিভিউ
// ══════════════════════════════════════
(function(){
  const L=(b,e)=>window.LANG==='en'?e:b;
  const K='ss_inv5';
  const DEF={color:'',wm:'none',wmText:'',copy:'',pay:'',terms:'',qr:true,sign:true,words:true,awning:true,logo:true};
  const cfg=()=>Object.assign({},DEF,_asLS(K,{}));
  const E=s=>_asE(String(s==null?'':s));
  const nl=s=>E(s).replace(/\n/g,'<br>');
  const cssStr=s=>String(s||"").replace(/[\\"\n\r<>{};]/g,"").slice(0,24);
  const orig=window._buildInvoiceHTMLRaw;
  window._buildInvoiceHTMLRaw=function(sale){
    let html=orig.apply(this,arguments);
    if(!html) return html;
    try{
      const c=cfg(),s=DB.settings||{};
      const brand=/^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(s.brandColor||'')?s.brandColor:'#0a7d43';
      if(/^#[0-9a-f]{6}$/i.test(c.color)&&c.color.toLowerCase()!==brand.toLowerCase()) html=html.split(brand).join(c.color);
      let css='.sheet{position:relative}.iv5-copy{position:absolute;top:14px;right:18px;z-index:3;padding:3px 12px;border:1.5px solid currentColor;border-radius:999px;font-size:11px;font-weight:700;opacity:.8}.iv5-box{margin:10px 0;padding:10px 14px;border:1px solid #d8e2dc;border-radius:10px;background:#fafcfb;font-size:12px;line-height:1.6;page-break-inside:avoid}.iv5-box h3{margin:0 0 3px;font-size:12px;color:#4b5f54}';
      let text='';
      if(c.wm==='auto'){const due=+((sale&&sale.due)||0)>0||(+((sale&&sale.paid)||0)<(+((sale&&sale.total)||0))&&sale&&sale.paid!=null);text=sale&&sale.refunded?'REFUNDED':(due?'DUE':'PAID');}
      else if(c.wm==='custom') text=cssStr(c.wmText);
      if(text) css+=`.sheet::after{content:"${text}";position:absolute;top:42%;left:50%;transform:translate(-50%,-50%) rotate(-28deg);font-size:120px;font-weight:800;letter-spacing:8px;color:rgba(0,0,0,.06);pointer-events:none;white-space:nowrap;z-index:1}`;
      if(!c.qr) css+='.qr{display:none!important}';
      if(!c.sign) css+='.sign .line{visibility:hidden}';
      if(!c.words) css+='.words{display:none!important}';
      if(!c.awning) css+='.awning{display:none!important}';
      if(!c.logo) css+='header .logo,.shop .logo{display:none!important}';
      html=html.replace('</style>',css+'</style>');
      if(c.copy) html=html.replace('<div class="pad">',`<div class="pad"><div class="iv5-copy" data-no-i18n>${E(c.copy)}</div>`);
      let extra='';
      if(c.pay.trim()) extra+=`<div class="iv5-box"><h3>${L('পেমেন্ট তথ্য','Payment info')}</h3><span data-no-i18n>${nl(c.pay)}</span></div>`;
      if(c.terms.trim()) extra+=`<div class="iv5-box"><h3>${L('শর্তাবলি','Terms')}</h3><span data-no-i18n>${nl(c.terms)}</span></div>`;
      if(extra) html=html.replace('<div class="bottom keep">',extra+'<div class="bottom keep">');
    }catch(e){console.error(e);}
    return html;
  };
  function sample(){
    const real=window._lastCompletedSale||(DB.sales||[]).find(s=>(s.items||[]).length);if(real) return real;
    return {id:'INV-SAMPLE',time:new Date().toISOString(),custName:'নমুনা ক্রেতা',custPhone:'01712345678',staffName:'admin',type:'offline',payment:'Cash',subtotal:520,discount:20,tax:0,total:500,paid:500,due:0,items:[{name:'চাল (১ কেজি)',qty:2,price:65,unit:'পিস'},{name:'সয়াবিন তেল (১ লি.)',qty:1,price:190,unit:'পিস'},{name:'ডাল (১ কেজি)',qty:2,price:100,unit:'পিস'}]};
  }
  let tm=null;
  function fit(){
    const w=document.getElementById('iv5W'),f=document.getElementById('iv5Pv');if(!w||!f) return;
    const k=Math.min(1,w.clientWidth/794);f.style.transform=`scale(${k})`;w.style.height=Math.round(1123*k)+'px';
  }
  function preview(){
    const f=document.getElementById('iv5Pv');if(!f) return;
    f.srcdoc=buildInvoiceHTML(sample());fit();
  }
  window.iv5Set=function(k,v,live){const c=_asLS(K,{});c[k]=v;_asSv(K,c);clearTimeout(tm);tm=setTimeout(preview,live?250:0);};
  window.iv5Reset=function(){confirm2(L('ইনভয়েস ডিজাইন ডিফল্টে ফেরাবেন?','Reset invoice design to default?'),()=>{_asSv(K,{});asRender('invdesign');});};
  window.iv5Test=function(){printA4Invoice(sample());};
  window.iv5Pdf=function(){downloadInvoicePDF(sample());};
  function render(box){
    const c=cfg(),brand=/^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test((DB.settings||{}).brandColor||'')?DB.settings.brandColor:'#0a7d43';
    const cb=(k,l)=>`<label class="iv5-tg"><input type="checkbox" ${c[k]?'checked':''} onchange="iv5Set('${k}',this.checked)"> ${l}</label>`;
    const six=/^#[0-9a-f]{6}$/i.test(c.color)?c.color:(/^#[0-9a-f]{6}$/i.test(brand)?brand:'#0a7d43');
    box.innerHTML=`<div class="iv5"><div class="iv5-form">
      <div class="iv5-n">${L('পরিবর্তন সঙ্গে সঙ্গে প্রিভিউতে দেখা যায় এবং A4 প্রিন্ট, PDF ডাউনলোড ও শেয়ারে কাজ করে।','Changes show live and apply to A4 print, PDF download and share.')}</div>
      <h4 class="st-h">${L('রঙ','Colour')}</h4>
      <div class="iv5-row"><input type="color" value="${six}" onchange="iv5Set('color',this.value);asRender('invdesign')" aria-label="${L('ইনভয়েসের রঙ','Invoice colour')}"><span data-no-i18n>${c.color||L('দোকানের ব্র্যান্ড রঙ','Shop brand colour')}</span>${c.color?`<button class="btn btn-ghost btn-sm" onclick="iv5Set('color','');asRender('invdesign')">${L('ডিফল্ট','Default')}</button>`:''}</div>
      <h4 class="st-h">${L('ওয়াটারমার্ক','Watermark')}</h4>
      <select onchange="iv5Set('wm',this.value);asRender('invdesign')" aria-label="${L('ওয়াটারমার্ক','Watermark')}"><option value="none" ${c.wm==='none'?'selected':''}>${L('নেই','None')}</option><option value="auto" ${c.wm==='auto'?'selected':''}>${L('অটো (PAID / DUE)','Auto (PAID / DUE)')}</option><option value="custom" ${c.wm==='custom'?'selected':''}>${L('নিজের লেখা','Custom text')}</option></select>
      ${c.wm==='custom'?`<input value="${E(c.wmText)}" maxlength="24" placeholder="COPY / SAMPLE" oninput="iv5Set('wmText',this.value,1)" aria-label="${L('ওয়াটারমার্কের লেখা','Watermark text')}">`:''}
      <h4 class="st-h">${L('কপির লেবেল','Copy label')}</h4>
      <input list="iv5L" value="${E(c.copy)}" maxlength="24" placeholder="${L('যেমন: গ্রাহক কপি','e.g. Customer copy')}" oninput="iv5Set('copy',this.value,1)"><datalist id="iv5L"><option value="গ্রাহক কপি"><option value="অফিস কপি"><option value="ডুপ্লিকেট"><option value="Customer copy"></datalist>
      <h4 class="st-h">${L('যা দেখাবে','What to show')}</h4>
      <div class="iv5-tgs">${cb('logo',L('লোগো','Logo'))}${cb('awning',L('উপরের রঙিন পাড়','Top stripe'))}${cb('words',L('কথায় মোট','Total in words'))}${cb('qr',L('QR কোড','QR code'))}${cb('sign',L('স্বাক্ষরের লাইন','Signature lines'))}</div>
      <h4 class="st-h">${L('পেমেন্ট তথ্য (bKash / ব্যাংক)','Payment info (bKash / bank)')}</h4>
      <textarea rows="3" placeholder="bKash: 01XXXXXXXXX (Personal)&#10;Bank: ... A/C ..." oninput="iv5Set('pay',this.value,1)">${E(c.pay)}</textarea>
      <h4 class="st-h">${L('শর্তাবলি','Terms')}</h4>
      <textarea rows="3" placeholder="${L('যেমন: বিক্রিত পণ্য ৭ দিনের মধ্যে ফেরতযোগ্য','e.g. Goods returnable within 7 days')}" oninput="iv5Set('terms',this.value,1)">${E(c.terms)}</textarea>
      <div class="iv5-act"><button class="btn btn-primary btn-sm" onclick="iv5Test()">🖨️ ${L('টেস্ট প্রিন্ট','Test print')}</button><button class="btn btn-ghost btn-sm" onclick="iv5Pdf()">📕 PDF</button><button class="btn btn-ghost btn-sm" onclick="iv5Reset()">↺ ${L('রিসেট','Reset')}</button></div>
    </div><div class="iv5-prev"><div class="iv5-pvh">${L('লাইভ প্রিভিউ','Live preview')} <small data-no-i18n>${(window._lastCompletedSale||(DB.sales||[]).some(s=>(s.items||[]).length))?L('(আপনার সর্বশেষ বিল)','(your latest bill)'):L('(নমুনা বিল)','(sample bill)')}</small></div><div id="iv5W" class="iv5-w"><iframe id="iv5Pv" class="iv5-pv" title="${L('ইনভয়েস প্রিভিউ','Invoice preview')}" sandbox="allow-same-origin"></iframe></div></div></div>`;
    setTimeout(preview,50);
  }
  window.addEventListener('resize',()=>{try{fit();}catch(e){}});
  asReg({id:'invdesign',icon:'📄',label:'ইনভয়েস ডিজাইন',title:'ইনভয়েস / PDF ডিজাইন',sub:'A4 ইনভয়েস ও PDF-এর রঙ, ওয়াটারমার্ক, পেমেন্ট তথ্য ও শর্ত ঠিক করুন — লাইভ প্রিভিউসহ',after:'rcptdesign',render});
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},900);
})();
