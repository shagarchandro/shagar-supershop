/* ══ প্রিন্ট পলিশ (v222): সব সাধারণ প্রিন্ট/শিট/রিপোর্ট পপআপে একই সুন্দর ডিজাইন ══
   গণনা শিট, রান শিট, সারসংক্ষেপ, ডেড স্টক, রিঅর্ডার, ম্যানিফেস্ট ইত্যাদি — যেগুলো নিজের বড় ডিজাইন ছাড়া সাধারণ টেবিল-ডকুমেন্ট।
   বাদ: থার্মাল রসিদ (৫৮/৮০মিমি), বারকোড/লেবেল/ট্যাগ, এবং নিজস্ব বড় CSS-এর ডিজাইন করা ডকুমেন্ট (ইনভয়েস, পে-স্লিপ)। */
(function(){
  'use strict';
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const SKIP=/@page\s*\{[^}]*size:\s*[^;}]*\b(5\d|6\d|7\d|8\d)mm|thermal|barcode|JsBarcode|price-?tag|label-sheet|class="lbl|data-ssp="off"/i;
  const SIG=/গণনা|গণনার|রান শিট|run sheet|count sheet|ম্যানিফেস্ট|manifest|প্যাকিং|packing|ডেলিভারি রান/i;
  const CSS=`
@page{size:A4;margin:12mm 11mm 16mm}
*{-webkit-print-color-adjust:exact;print-color-adjust:exact;box-sizing:border-box}
html{background:#e9eeeb}
body{font-family:'Hind Siliguri','Noto Sans Bengali','Segoe UI',system-ui,sans-serif!important;color:#1b2430!important;font-size:12.5px!important;line-height:1.55;margin:0!important;padding:0!important;background:#fff}
@media screen{body{max-width:920px;margin:18px auto!important;padding:26px 30px 70px!important;box-shadow:0 10px 40px -18px rgba(0,0,0,.4);border-radius:14px}}
.ssp-bar{display:flex;justify-content:flex-end;gap:8px;margin:-8px 0 14px}
.ssp-bar button{padding:8px 16px;border-radius:99px;border:1px solid #cfd8d3;background:#fff;color:#1b2430;font:inherit;font-weight:600;cursor:pointer}
.ssp-bar button.p{background:#0f5c3a;border-color:#0f5c3a;color:#fff}
.ssp-hd{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;padding-bottom:10px;margin-bottom:14px;border-bottom:3px solid #0f5c3a}
.ssp-hd b{font-size:17px;color:#0f5c3a;letter-spacing:.2px}
.ssp-hd small{display:block;color:#5b6872;font-size:11px}
.ssp-hd span{font-size:11px;color:#5b6872;text-align:right}
h1,h2,h3,h4{color:#10261c!important;line-height:1.3;margin:12px 0 6px!important;page-break-after:avoid}
h1,h2{font-size:19px!important;padding-left:10px;border-left:5px solid #0f5c3a}
h3{font-size:15px!important}
p{margin:4px 0}
table{width:100%!important;border-collapse:separate!important;border-spacing:0!important;border:1px solid #cdd8d2!important;border-radius:8px;overflow:hidden;margin:8px 0 12px}
th{background:#0f5c3a!important;color:#fff!important;border:0!important;font-weight:600!important;padding:7px 9px!important;text-align:left}
td{border:0!important;border-bottom:1px solid #e1e8e3!important;padding:6px 9px!important;vertical-align:top}
tr:last-child td{border-bottom:0!important}
tbody tr:nth-child(even) td{background:#f5f9f6!important}
thead{display:table-header-group}tr{page-break-inside:avoid}
tr.ssp-tot td{background:#e3f1e9!important;font-weight:700;border-top:2px solid #0f5c3a!important}
td:empty::after{content:'';display:block;height:16px;border-bottom:1px dotted #8fa39a}
td[align=right],td.r,th.r{text-align:right}
.ssp-sig{display:grid;grid-template-columns:repeat(3,1fr);gap:26px;margin-top:46px;page-break-inside:avoid}
.ssp-sig div{border-top:1.5px solid #1b2430;padding-top:5px;text-align:center;font-size:11.5px;color:#3a4650}
.ssp-ft{position:fixed;left:0;right:0;bottom:0;display:flex;justify-content:space-between;gap:10px;padding:4px 2px 0;border-top:1px solid #cdd8d2;font-size:10px;color:#6b7782;background:#fff}
@media screen{.ssp-ft{position:static;margin-top:26px}}
@media print{html{background:#fff}.ssp-bar,.no-print{display:none!important}}
`;
  const SCRIPT=`<script>(function(){try{document.querySelectorAll('table').forEach(function(t){var r=t.rows[0];if(r&&r.querySelector('th')&&!t.tHead){t.createTHead().appendChild(r);}var l=t.rows[t.rows.length-1];if(l&&t.rows.length>2&&/^\\s*(মোট|সর্বমোট|total|grand)/i.test(l.textContent))l.classList.add('ssp-tot');});}catch(e){}})();<\/script>`;

  function polish(html){
    try{
      if(typeof html!=='string'||html.length<40||html.indexOf('id="ssp"')>-1||SKIP.test(html))return html;
      if(!/<table|<h[1-3]|<p[ >]/i.test(html))return html;
      const styleLen=(html.match(/<style[\s\S]*?<\/style>/gi)||[]).join('').length;
      if(styleLen>1500)return html;
      const s=(typeof DB!=='undefined'&&DB.settings)||{};
      const shop=s.name||'SuperShop',by=(typeof currentStaff!=='undefined'&&currentStaff&&currentStaff.name)||(typeof DB!=='undefined'&&DB.adminUser)||'Admin';
      const now=new Date(),bn=window.LANG!=='en';
      const stamp=now.toLocaleDateString(bn?'bn-BD':'en-GB',{day:'numeric',month:'long',year:'numeric'})+' · '+now.toLocaleTimeString(bn?'bn-BD':'en-GB',{hour:'2-digit',minute:'2-digit'});
      const sub=[s.addr,s.phone].filter(Boolean).map(esc).join(' · ');
      const head=`<div class="ssp-bar no-print"><button class="p" onclick="window.print()">🖨️ ${bn?'প্রিন্ট':'Print'}</button><button onclick="window.close()">✕ ${bn?'বন্ধ':'Close'}</button></div><div class="ssp-hd"><div><b>${esc(shop)}</b>${sub?`<small>${sub}</small>`:''}</div><span>${bn?'প্রিন্টের সময়':'Printed'}: ${esc(stamp)}<br>${bn?'প্রস্তুতকারী':'By'}: ${esc(by)}</span></div>`;
      const sig=SIG.test(html.slice(0,6000))?`<div class="ssp-sig"><div>${bn?'প্রস্তুতকারী':'Prepared by'}</div><div>${bn?'যাচাইকারী':'Checked by'}</div><div>${bn?'গ্রহণকারী':'Received by'}</div></div>`:'';
      const foot=`${sig}<div class="ssp-ft"><span>${esc(shop)}</span><span>SuperShop Management System</span><span>${esc(stamp)}</span></div>`;
      const style=`<style id="ssp">${CSS}</style>`;
      let out=html;
      // স্টাইল: একদম শেষে — যাতে ডকুমেন্টের নিজের ছোট CSS-এর ওপর জেতে
      const bi=out.search(/<body[^>]*>/i);
      if(bi>-1){
        out=out.replace(/<body[^>]*>/i,m=>m+head);
        out=/<\/body>/i.test(out)?out.replace(/<\/body>/i,foot+SCRIPT+style+'</body>'):out+foot+SCRIPT+style;
      }else{
        const m=[...out.matchAll(/<\/style>/gi)].pop();
        const at=m?m.index+m[0].length:(out.search(/<meta[^>]*>/i)>-1?out.search(/<meta[^>]*>/i)+out.match(/<meta[^>]*>/i)[0].length:(out.match(/^\s*<!doctype[^>]*>/i)||[''])[0].length);
        out=out.slice(0,at)+head+out.slice(at)+foot+SCRIPT+style;
      }
      return out;
    }catch(e){console.error('print polish',e);return html;}
  }
  window._sspPolish=polish;

  // ১) window.open('', '_blank') + document.write
  const oOpen=window.open;
  window.open=function(u,t){
    const w=oOpen.apply(this,arguments);
    try{
      if(!w||u||(t&&t!=='_blank'))return w;
      const d=w.document,rw=d.write.bind(d),rc=d.close.bind(d);let buf=[],done=false;
      const flush=()=>{if(done)return;done=true;if(buf.length)rw(polish(buf.join('')));};
      d.write=function(){if(done)return rw.apply(null,arguments);buf.push(Array.prototype.join.call(arguments,''));};
      d.writeln=function(){d.write(Array.prototype.join.call(arguments,'')+'\n');};
      d.close=function(){flush();return rc();};
      setTimeout(flush,0);
    }catch(e){console.error(e);}
    return w;
  };

  // ২) Blob(text/html) দিয়ে খোলা ডকুমেন্ট
  const OB=window.Blob;
  window.Blob=class extends OB{
    constructor(parts,opts){
      try{if(opts&&/text\/html/i.test(opts.type||'')&&parts&&parts.length===1&&typeof parts[0]==='string')parts=[polish(parts[0])];}catch(e){}
      super(parts,opts);
    }
  };
})();
