/* ══ বিল রিসিপ্ট প্লাস (v102): রিসিপ্ট ডিজাইন সেটিংস, সাশ্রয়/পয়েন্ট লাইন, শর্ত, লাইভ প্রিভিউ, WhatsApp টেক্সট ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const KEY='ss_rcpt';
  const DEF={logo:true,addr:true,phone:true,qr:true,words:true,count:true,seller:true,custPhone:true,mask:false,savings:true,points:true,header:'',bin:'',terms:'',thanks:'',scale:100};
  const cfg=()=>Object.assign({},DEF,_asLS(KEY,{}));
  const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const maskP=p=>{const d=String(p||'');return d.length>6?d.slice(0,3)+'****'+d.slice(-3):d;};

  const orig=window.buildReceipt;
  window.buildReceipt=function(sale){
    const html=orig.apply(this,arguments),c=cfg();
    try{
      const t=document.createElement('template');t.innerHTML=html.trim();const root=t.content.firstElementChild;if(!root)return html;
      const rm=sel=>root.querySelectorAll(sel).forEach(e=>e.remove());
      if(!c.logo)rm('.rc-logo');
      root.querySelectorAll('.rc-sub').forEach(e=>{const isPhone=/^ফোন|^Phone/.test(e.textContent.trim());if((isPhone&&!c.phone)||(!isPhone&&!c.addr))e.remove();});
      if(!c.qr)rm('.rc-qr');if(!c.words)rm('.rc-words');if(!c.count)rm('.rc-count');
      root.querySelectorAll('.rc-meta > div').forEach(d=>{const l=(d.querySelector('span')||{}).textContent||'';
        if(!c.seller&&/বিক্রেতা/.test(l))d.remove();
        else if(/^ফোন$/.test(l.trim())){if(!c.custPhone)d.remove();else if(c.mask){const b=d.querySelector('b');if(b)b.textContent=maskP(sale.custPhone);}}});
      const shop=root.querySelector('.rc-shop');
      const add=(after,h)=>{if(after)after.insertAdjacentHTML('afterend',h);};
      const lastSub=[...root.querySelectorAll('.rc-sub')].pop()||shop;
      if(c.bin)add(lastSub,`<div class="rc-sub" data-no-i18n>${E(c.bin)}</div>`);
      if(c.header)add(root.querySelector('.rc-sub:last-of-type')||lastSub,`<div class="rc-sub rc-hdr" data-no-i18n>${E(c.header)}</div>`);
      const tot=root.querySelector('.rc-total');
      if(tot&&c.savings&&+sale.discount>0)tot.insertAdjacentHTML('afterend',`<div class="rc-save">🎉 ${L('আপনি সাশ্রয় করেছেন','You saved')} ${fmt(sale.discount)}</div>`);
      if(c.points&&sale.custPhone){const pts=getLoyaltyPoints(sale.custPhone);if(pts>0){const pe=root.querySelector('.rc-state');(pe||root.querySelector('.rc-count')||root.lastElementChild).insertAdjacentHTML(pe?'beforebegin':'afterend',`<div class="rc-pts">⭐ ${L('লয়্যালটি পয়েন্ট','Loyalty points')}: <b>${pts}</b></div>`);}}
      if(c.terms){const th=root.querySelector('.rc-thanks');(th||root.lastElementChild).insertAdjacentHTML(th?'beforebegin':'afterend',`<div class="rc-terms" data-no-i18n>${E(c.terms).replace(/\n/g,'<br>')}</div>`);}
      if(c.thanks){const th=root.querySelector('.rc-thanks');if(th){th.textContent=c.thanks;th.setAttribute('data-no-i18n','');}}
      if(+c.scale!==100)root.style.fontSize=(12.5*c.scale/100).toFixed(2)+'px';
      return root.outerHTML;
    }catch(e){console.error(e);return html;}
  };

  // WhatsApp টেক্সট রিসিপ্ট
  window.receiptText=function(sale){
    const s=DB.settings||{},l=[`*${s.name||'SuperShop'}*`];if(s.addr)l.push(s.addr);if(s.phone)l.push('📞 '+s.phone);
    l.push('',`${L('বিল','Bill')}: ${sale.id}`,`${L('তারিখ','Date')}: ${new Date(sale.time).toLocaleString(en()?'en-GB':'bn-BD')}`,'');
    (sale.items||[]).forEach((i,n)=>l.push(`${n+1}. ${i.name} — ${i.qty} × ${fmt(i.price)} = ${fmt(i.price*i.qty)}`));
    l.push('',`${L('সাবটোটাল','Subtotal')}: ${fmt(sale.subtotal)}`);if(sale.discount>0)l.push(`${L('ছাড়','Discount')}: -${fmt(sale.discount)}`);if(sale.tax>0)l.push(`${L('ট্যাক্স','Tax')}: ${fmt(sale.tax)}`);
    l.push(`*${L('সর্বমোট','Total')}: ${fmt(sale.total)}*`);if(sale.dueAmount>0)l.push(`${L('বাকি','Due')}: ${fmt(sale.dueAmount)}`);
    l.push('',cfg().thanks||L('ধন্যবাদ, আবার আসবেন','Thank you, visit again'));return l.join('\n');
  };
  window.rcSendWA=function(){
    const sale=sampleSale(),ph=sale.custPhone;if(!ph){toast(L('ক্রেতার ফোন নেই','No customer phone'),'warn');return;}
    window.open('https://wa.me/'+waNumber(ph)+'?text='+encodeURIComponent(receiptText(sale)),'_blank','noopener');
  };
  function sampleSale(){
    const real=window._lastCompletedSale||(DB.sales||[])[0];if(real&&(real.items||[]).length)return real;
    return {id:'BILL-SAMPLE',time:new Date().toISOString(),custName:'নমুনা ক্রেতা',custPhone:'01712345678',staffName:'admin',type:'offline',payment:'Cash',items:[{name:'চাল (১ কেজি)',qty:2,price:65,unit:'পিস'},{name:'সয়াবিন তেল ১ লি.',qty:1,price:185,unit:'পিস'},{name:'ডিম (হালি)',qty:3,price:52,unit:'পিস'}],subtotal:471,discount:20,tax:0,total:451,dueAmount:0,paidAmount:451};
  }

  // ── ডিজাইন পেজ ──
  const TOG=[['logo','লোগো','Logo'],['addr','দোকানের ঠিকানা','Shop address'],['phone','দোকানের ফোন','Shop phone'],['seller','বিক্রেতার নাম','Seller name'],['custPhone','ক্রেতার ফোন','Customer phone'],['mask','ক্রেতার ফোন আংশিক লুকান (017****678)','Mask customer phone (017****678)'],['savings','"আপনি সাশ্রয় করেছেন" লাইন','"You saved" line'],['points','লয়্যালটি পয়েন্ট লাইন','Loyalty points line'],['words','কথায় টাকার অঙ্ক','Amount in words'],['count','পণ্যের ধরন ও মোট পরিমাণ','Item/quantity count'],['qr','QR কোড','QR code']];
  window.rcSet=function(k,v){const c=_asLS(KEY,{});c[k]=v;_asSv(KEY,c);preview();};
  window.rcReset=function(){confirm2(L('রিসিপ্ট ডিজাইন আগের মতো করবেন?','Reset the receipt design?'),()=>{_asSv(KEY,{});asRender('rcptdesign');toast(L('আগের অবস্থায় ফেরানো হয়েছে','Restored'),'success');},L('হ্যাঁ, ফেরান','Yes, reset'),'btn-warn');};
  window.rcTest=function(){printReceipt(sampleSale());};
  window.rcTherm=function(w){printThermalReceipt(sampleSale(),w);};
  function preview(){const b=$('rcPrev');if(b)b.innerHTML=i18nHtml(buildReceipt(sampleSale()));}
  function render(box){
    const c=cfg(),real=!!(window._lastCompletedSale||(DB.sales||[])[0]);
    box.innerHTML=`<div class="rc-ed"><div class="rc-form">
      <div class="pf-n">${L('পরিবর্তন সঙ্গে সঙ্গে প্রিভিউতে দেখা যাবে এবং সব রিসিপ্টে (৮০/৫৮ মিমি থার্মাল ও সাধারণ প্রিন্ট) প্রযোজ্য হবে।','Changes show in the preview instantly and apply to all receipts (80/58 mm thermal and normal print).')}</div>
      <h4 class="st-h">${L('যা দেখাবে','What to show')}</h4>${TOG.map(([k,bn,e])=>`<label class="rc-tg"><input type="checkbox" ${c[k]?'checked':''} onchange="rcSet('${k}',this.checked)"> ${L(bn,e)}</label>`).join('')}
      <h4 class="st-h">${L('লেখা','Text')}</h4>
      <label class="rc-f">${L('দোকানের নামের নিচে বাড়তি লাইন','Extra line under the shop name')}<input value="${E(c.header)}" oninput="rcSet('header',this.value)" placeholder="${L('যেমন: সব ধরনের মুদি ও গৃহস্থালি পণ্য','e.g. Groceries & household items')}"></label>
      <label class="rc-f">${L('BIN / ট্রেড লাইসেন্স','BIN / trade licence')}<input value="${E(c.bin)}" oninput="rcSet('bin',this.value)" placeholder="BIN: 000000000-0000"></label>
      <label class="rc-f">${L('ধন্যবাদ বার্তা','Thank-you message')}<input value="${E(c.thanks)}" oninput="rcSet('thanks',this.value)" placeholder="${L('ধন্যবাদ, আবার আসবেন','Thank you, visit again')}"></label>
      <label class="rc-f">${L('শর্ত / ফেরত নীতি','Terms / return policy')}<textarea rows="3" oninput="rcSet('terms',this.value)" placeholder="${L('যেমন: ৭ দিনের মধ্যে রিসিপ্টসহ ফেরত নেওয়া হবে','e.g. Returns within 7 days with receipt')}">${E(c.terms)}</textarea></label>
      <label class="rc-f">${L('লেখার আকার','Text size')}: <b id="rcScV">${c.scale}%</b><input type="range" min="80" max="130" step="5" value="${c.scale}" oninput="$('rcScV').textContent=this.value+'%';rcSet('scale',+this.value)" aria-label="${L('লেখার আকার','Text size')}"></label>
      <div class="rc-btns"><button class="btn btn-primary btn-sm" onclick="rcTest()">🖨️ ${L('টেস্ট প্রিন্ট','Test print')}</button><button class="btn btn-ghost btn-sm" onclick="rcTherm('80mm')">🧾 80mm</button><button class="btn btn-ghost btn-sm" onclick="rcTherm('58mm')">🧾 58mm</button><button class="btn btn-ghost btn-sm" onclick="rcSendWA()">💬 ${L('WhatsApp-এ পাঠান','Send on WhatsApp')}</button><button class="btn btn-ghost btn-sm" onclick="rcReset()">↺ ${L('রিসেট','Reset')}</button></div>
      <p class="pf-n">${real?L('প্রিভিউতে আপনার শেষ বিক্রির ডেটা দেখাচ্ছে।','The preview uses your latest sale.'):L('প্রিভিউতে নমুনা ডেটা দেখাচ্ছে।','The preview uses sample data.')}</p></div>
      <div class="rc-pv"><div class="rc-paper" id="rcPrev"></div></div></div>`;
    preview();
  }
  asReg({id:'rcptdesign',icon:'🧾',label:'রিসিপ্ট ডিজাইন',title:'রিসিপ্ট ডিজাইন',sub:'বিল রিসিপ্টে কী কী দেখাবে ঠিক করুন, লাইভ প্রিভিউ ও টেস্ট প্রিন্ট',after:'backupcenter',render});
  setTimeout(asInit,500);
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"রিসিপ্ট ডিজাইন":"Receipt Design","বিল রিসিপ্টে কী কী দেখাবে ঠিক করুন, লাইভ প্রিভিউ ও টেস্ট প্রিন্ট":"Choose what the bill receipt shows, with live preview and test print"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
