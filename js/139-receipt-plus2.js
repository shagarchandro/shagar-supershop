/* ══ রিসিপ্ট ডিজাইন প্লাস ২ (v112): টেমপ্লেট গ্যালারি, ফন্ট/ডিভাইডার/টোটাল স্টাইল, কাগজের মাপ, লোগো সাইজ, যোগাযোগ ও QR, নিজের টেমপ্লেট সেভ/ইমপোর্ট ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const KEY='ss_rcpt',TP='ss_rcpt_tpls';
  const DEF={logo:true,addr:true,phone:true,qr:true,words:true,count:true,seller:true,custPhone:true,mask:false,savings:true,points:true,header:'',bin:'',terms:'',thanks:'',scale:100,
    tpl:'classic',font:'default',divider:'dashed',align:'center',totalStyle:'black',paper:'auto',logoSize:52,compact:false,contact:'',siteQr:'',siteQrCap:'',copy:'',cut:false};
  const cfg=()=>Object.assign({},DEF,_asLS(KEY,{}));
  const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const PAPER={'80':'74mm','72':'66mm','58':'50mm','a6':'105mm'};

  // ── বিল্ডারের উপর ধাপ ২ ──
  const o=window.buildReceipt;
  window.buildReceipt=function(sale){
    const html=o.apply(this,arguments),c=cfg();
    try{
      const t=document.createElement('template');t.innerHTML=html.trim();const r=t.content.firstElementChild;if(!r)return html;
      r.classList.add('t-'+c.tpl,'f-'+c.font,'dv-'+c.divider,'al-'+c.align,'tt-'+c.totalStyle);if(c.compact)r.classList.add('rc-cmp');
      if(PAPER[c.paper])r.style.maxWidth=PAPER[c.paper];
      const img=r.querySelector('.rc-logo img');if(img){const s=Math.max(24,Math.min(120,+c.logoSize||52));img.style.maxWidth=s+'px';img.style.maxHeight=s+'px';}
      if(c.copy){const tt=r.querySelector('.rc-title');if(tt)tt.insertAdjacentHTML('afterend',`<div class="rc-copy" data-no-i18n>${E(c.copy)}</div>`);}
      const th=r.querySelector('.rc-thanks');
      if(c.contact){const h=`<div class="rc-contact" data-no-i18n>${E(c.contact).replace(/\n/g,'<br>')}</div>`;th?th.insertAdjacentHTML('afterend',h):r.insertAdjacentHTML('beforeend',h);}
      if(c.siteQr&&typeof _invQr==='function'){const u=_invQr(c.siteQr);if(u){const h=`<div class="rc-qr rc-sq"><img src="${u}" alt="QR"><small data-no-i18n>${E(c.siteQrCap||c.siteQr)}</small></div>`;const last=r.querySelector('.rc-foot')||r.querySelector('.rc-contact')||th;last?last.insertAdjacentHTML('afterend',h):r.insertAdjacentHTML('beforeend',h);}}
      if(c.cut)r.insertAdjacentHTML('beforeend','<div class="rc-cut" aria-hidden="true">✂ - - - - - - - - - - - - - - -</div>');
      return r.outerHTML;
    }catch(e){console.error(e);return html;}
  };

  // ── প্রিসেট ──
  const PRE={
    classic:{n:'ক্লাসিক',e:'Classic',v:{tpl:'classic',font:'default',divider:'dashed',align:'center',totalStyle:'black',compact:false,scale:100}},
    modern:{n:'আধুনিক',e:'Modern',v:{tpl:'modern',font:'sans',divider:'solid',align:'center',totalStyle:'black',compact:false,scale:100}},
    minimal:{n:'মিনিমাল',e:'Minimal',v:{tpl:'minimal',font:'serif',divider:'dotted',align:'left',totalStyle:'plain',compact:false,scale:100,words:false,qr:false}},
    compact:{n:'কম্প্যাক্ট (কাগজ সাশ্রয়)',e:'Compact (saves paper)',v:{tpl:'classic',font:'default',divider:'dotted',align:'center',totalStyle:'outline',compact:true,scale:92,count:false,words:false,qr:false}},
    mono:{n:'টাইপরাইটার',e:'Typewriter',v:{tpl:'classic',font:'mono',divider:'dashed',align:'left',totalStyle:'outline',compact:false,scale:92}}
  };
  window.rcPreset=function(k){const p=PRE[k];if(!p)return;const c=_asLS(KEY,{});Object.assign(c,p.v);_asSv(KEY,c);asRender('rcptdesign');toast(L('টেমপ্লেট প্রয়োগ হয়েছে','Template applied'),'success');};
  // ── নিজের টেমপ্লেট ──
  const mine=()=>_asLS(TP,[]);
  window.rcMineSave=function(){const nm=(prompt(L('টেমপ্লেটের নাম','Template name'))||'').trim();if(!nm)return;const a=mine().filter(x=>x.n!==nm);a.push({n:nm,v:_asLS(KEY,{})});_asSv(TP,a.slice(-12));asRender('rcptdesign');toast(L('সেভ হয়েছে','Saved'),'success');};
  window.rcMineUse=function(i){const t=mine()[i];if(!t)return;_asSv(KEY,Object.assign({},t.v));asRender('rcptdesign');toast(L('প্রয়োগ হয়েছে','Applied'),'success');};
  window.rcMineDel=function(i){const a=mine();a.splice(i,1);_asSv(TP,a);asRender('rcptdesign');};
  window.rcExpJson=function(){_saveBlob(new Blob([JSON.stringify({type:'ss_receipt_design',v:_asLS(KEY,{}),mine:mine()},null,1)],{type:'application/json'}),'receipt-design.json');};
  window.rcImp=function(inp){const f=inp.files&&inp.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const j=JSON.parse(r.result);if(j.type!=='ss_receipt_design')throw 0;_asSv(KEY,j.v||{});if(Array.isArray(j.mine))_asSv(TP,j.mine.slice(0,12));asRender('rcptdesign');toast(L('ডিজাইন ইমপোর্ট হয়েছে','Design imported'),'success');}catch(e){toast(L('ফাইলটি সঠিক নয়','Invalid file'),'error');}inp.value='';};r.readAsText(f);};

  // ── প্রিভিউ ──
  let pvW='80';
  window.rcPvW=function(w){pvW=w;const p=$('rcPrev');if(p)p.style.maxWidth=w==='58'?'230px':'302px';document.querySelectorAll('.rcx-pw button').forEach(b=>b.classList.toggle('on',b.dataset.w===w));};
  function sample(){
    const real=window._lastCompletedSale||(DB.sales||[])[0];if(real&&(real.items||[]).length)return real;
    return {id:'BILL-SAMPLE',time:new Date().toISOString(),custName:'নমুনা ক্রেতা',custPhone:'01712345678',staffName:'admin',type:'offline',payment:'Cash',items:[{name:'চাল (১ কেজি)',qty:2,price:65,unit:'পিস'},{name:'সয়াবিন তেল ১ লি.',qty:1,price:185,unit:'পিস'},{name:'ডিম (হালি)',qty:3,price:52,unit:'পিস'}],subtotal:471,discount:20,tax:0,total:451,dueAmount:0,paidAmount:451};
  }
  window.rcSetText=function(k,v){const c=_asLS(KEY,{});c[k]=v;_asSv(KEY,c);const p=$('rcPrev');if(p)p.innerHTML=i18nHtml(buildReceipt(sample()));};

  // ── পেজ ──
  const TOG=[['logo','লোগো','Logo'],['addr','ঠিকানা','Address'],['phone','দোকানের ফোন','Shop phone'],['seller','বিক্রেতা','Seller'],['custPhone','ক্রেতার ফোন','Customer phone'],['mask','ক্রেতার ফোন আংশিক লুকান','Mask customer phone'],['savings','"সাশ্রয়" লাইন','"You saved" line'],['points','লয়্যালটি পয়েন্ট','Loyalty points'],['words','কথায় টাকা','Amount in words'],['count','পণ্যের সংখ্যা','Item count'],['qr','বিল QR','Bill QR']];
  const sel=(k,opts,c)=>`<select onchange="rcSet('${k}',this.value)" aria-label="${k}">${opts.map(([v,b,e])=>`<option value="${v}" ${c[k]===v?'selected':''}>${L(b,e)}</option>`).join('')}</select>`;
  const sec=(t,body,open)=>`<details class="rcx-sec" ${open?'open':''}><summary>${t}</summary><div class="rcx-b">${body}</div></details>`;
  function render(box){
    const c=cfg(),M=mine();
    const gal=Object.entries(PRE).map(([k,p])=>`<button type="button" class="rcx-t ${c.tpl===p.v.tpl&&c.font===p.v.font&&c.divider===p.v.divider&&c.compact===p.v.compact&&c.totalStyle===p.v.totalStyle?'on':''}" onclick="rcPreset('${k}')"><span class="rcx-mini m-${k}"><i></i><u></u><u></u><u></u><b></b></span><small>${L(p.n,p.e)}</small></button>`).join('');
    const style=`<div class="rcx-g"><label>${L('ফন্ট','Font')}${sel('font',[['default','ডিফল্ট (বাংলা)','Default'],['sans','সানস','Sans'],['serif','সেরিফ (Times)','Serif (Times)'],['mono','মনোস্পেস','Monospace']],c)}</label>
      <label>${L('ডিভাইডার','Divider')}${sel('divider',[['dashed','ড্যাশ','Dashed'],['dotted','ডট','Dotted'],['solid','সলিড','Solid'],['double','ডাবল','Double']],c)}</label>
      <label>${L('হেডার সাজ','Header align')}${sel('align',[['center','মাঝখানে','Centre'],['left','বামে','Left']],c)}</label>
      <label>${L('মোট টাকার ব্লক','Total block')}${sel('totalStyle',[['black','কালো ব্যাকগ্রাউন্ড','Black'],['outline','বর্ডার','Outline'],['plain','সাধারণ','Plain']],c)}</label>
      <label>${L('কাগজের মাপ','Paper')}${sel('paper',[['auto','অটো (প্রিন্টার অনুযায়ী)','Auto (by printer)'],['80','৮০ মিমি','80 mm'],['72','৭২ মিমি','72 mm'],['58','৫৮ মিমি','58 mm'],['a6','A6','A6']],c)}</label>
      <label>${L('পণ্যের লাইন','Item lines')}<select onchange="rcSet('compact',this.value==='true')"><option value="false" ${!c.compact?'selected':''}>${L('দুই লাইন (বিস্তারিত)','Two lines')}</option><option value="true" ${c.compact?'selected':''}>${L('এক লাইন (কম্প্যাক্ট)','One line (compact)')}</option></select></label></div>
      <label class="rc-f">${L('লোগোর আকার','Logo size')}: <b id="rcxLs">${c.logoSize}px</b><input type="range" min="30" max="110" step="2" value="${c.logoSize}" oninput="$('rcxLs').textContent=this.value+'px';rcSet('logoSize',+this.value)"></label>
      <label class="rc-f">${L('লেখার আকার','Text size')}: <b id="rcScV2">${c.scale}%</b><input type="range" min="80" max="130" step="5" value="${c.scale}" oninput="$('rcScV2').textContent=this.value+'%';rcSet('scale',+this.value)"></label>`;
    const show=`<div class="rcx-tg">${TOG.map(([k,b,e])=>`<label class="rc-tg"><input type="checkbox" ${c[k]?'checked':''} onchange="rcSet('${k}',this.checked)"> ${L(b,e)}</label>`).join('')}</div>`;
    const txt=['header|দোকানের নামের নিচে বাড়তি লাইন|Extra line under shop name|text','bin|BIN / ট্রেড লাইসেন্স|BIN / trade licence|text','copy|কপির লেবেল (যেমন: গ্রাহক কপি)|Copy label (e.g. Customer copy)|text','thanks|ধন্যবাদ বার্তা|Thank-you message|text','siteQr|ওয়েবসাইট/পেমেন্ট লিংকের QR (URL)|Website / payment link QR (URL)|text','siteQrCap|QR-এর নিচের লেখা|QR caption|text'].map(s=>{const [k,b,e]=s.split('|');return `<label class="rc-f">${L(b,e)}<input value="${E(c[k])}" oninput="rcSetText('${k}',this.value)"></label>`;}).join('')
      +`<label class="rc-f">${L('যোগাযোগ (ফেসবুক, ওয়েবসাইট — প্রতি লাইনে একটি)','Contact (Facebook, website — one per line)')}<textarea rows="2" oninput="rcSetText('contact',this.value)">${E(c.contact)}</textarea></label><label class="rc-f">${L('শর্ত / ফেরত নীতি','Terms / return policy')}<textarea rows="3" oninput="rcSetText('terms',this.value)">${E(c.terms)}</textarea></label><label class="rc-tg"><input type="checkbox" ${c.cut?'checked':''} onchange="rcSet('cut',this.checked)"> ✂ ${L('শেষে কাটার দাগ দেখান','Show a cut line at the end')}</label>`;
    const mineH=`<div class="rcx-mine">${M.map((t,i)=>`<span class="dc-pack"><button type="button" onclick="rcMineUse(${i})" data-no-i18n>🎨 ${E(t.n)}</button><button type="button" onclick="rcMineDel(${i})" aria-label="${L('মুছুন','Delete')}">✕</button></span>`).join('')||`<p class="pf-n">${L('এখনো নিজের কোনো টেমপ্লেট নেই।','No saved templates yet.')}</p>`}</div><div class="rc-btns"><button class="btn btn-ghost btn-sm" onclick="rcMineSave()">💾 ${L('বর্তমান ডিজাইন সেভ','Save current design')}</button><button class="btn btn-ghost btn-sm" onclick="rcExpJson()">📤 ${L('এক্সপোর্ট','Export')}</button><label class="btn btn-ghost btn-sm" style="cursor:pointer">📥 ${L('ইমপোর্ট','Import')}<input type="file" accept=".json" hidden onchange="rcImp(this)"></label></div>`;
    box.innerHTML=`<div class="rc-ed"><div class="rc-form">
      <div class="rcx-gal" role="group" aria-label="${L('টেমপ্লেট','Templates')}">${gal}</div>
      ${sec('🎨 '+L('স্টাইল','Style'),style,true)}${sec('👁️ '+L('কী দেখাবে','What to show'),show,false)}${sec('✍️ '+L('লেখা ও QR','Text & QR'),txt,false)}${sec('📁 '+L('আমার টেমপ্লেট','My templates'),mineH,false)}
      <div class="rc-btns"><button class="btn btn-primary btn-sm" onclick="rcTest()">🖨️ ${L('টেস্ট প্রিন্ট','Test print')}</button><button class="btn btn-ghost btn-sm" onclick="rcTherm('80mm')">🧾 80mm</button><button class="btn btn-ghost btn-sm" onclick="rcTherm('58mm')">🧾 58mm</button><button class="btn btn-ghost btn-sm" onclick="rcSendWA()">💬 WhatsApp</button><button class="btn btn-ghost btn-sm" onclick="rcReset()">↺ ${L('রিসেট','Reset')}</button></div></div>
      <div class="rc-pv"><div class="rcx-pw" role="group" aria-label="${L('প্রিভিউর মাপ','Preview width')}"><button type="button" data-w="80" class="on" onclick="rcPvW('80')">80mm</button><button type="button" data-w="58" onclick="rcPvW('58')">58mm</button></div><div class="rc-paper" id="rcPrev"></div></div></div>`;
    const p=$('rcPrev');if(p){p.innerHTML=i18nHtml(buildReceipt(sample()));}
    rcPvW(pvW);
  }
  const pg=_asPages.find(x=>x.id==='rcptdesign');if(pg)pg.render=render;
  // rcSet-এর (v102) প্রিভিউ আপডেট একই #rcPrev-এ চলে; নতুন কী-ও সেখানে লেখা হয়
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"রিসিপ্ট ডিজাইন":"Receipt Design"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
