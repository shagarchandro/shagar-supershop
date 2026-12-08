// ══════════════════════════════════════
//  🌐 ভাষা: বাংলা ⇄ English
//  • ডিফল্ট বাংলা। ইংরেজি বেছে নিলে পেজ রিলোড হয় এবং js/41-i18n-en.js অভিধান লোড হয়।
//  • স্ক্রিনের সব লেখা, placeholder/title, প্রিন্ট/PDF ও Excel/CSV-এর লেখা অভিধান থেকে অনুবাদ হয়।
//  • তারিখ, সময় ও সংখ্যা ইংরেজি ফরম্যাটে আসে (bn-BD → en-IN)।
//  • নতুন বাংলা লেখা যোগ করলে অভিধানে (js/41-i18n-en.js) ইংরেজিটাও যোগ করুন; না করলে সেই লেখা বাংলাতেই দেখাবে।
// ══════════════════════════════════════
(function(){
  let L='bn';
  try{L=localStorage.getItem('ss_lang')==='en'?'en':'bn';}catch(e){}
  window.LANG=L;
  document.documentElement.lang=L;
  const BN=/[ঀ-৿]/;
  const isLetter=c=>{const x=c.charCodeAt(0);return x>=0x980&&x<=0x9FF&&!(x>=0x9E6&&x<=0x9EF)&&x!==0x9F3;};
  const DIG={'০':'0','১':'1','২':'2','৩':'3','৪':'4','৫':'5','৬':'6','৭':'7','৮':'8','৯':'9'};

  // ── অনুবাদের মূল ফাংশন ──
  const dict=window.I18N_EN||{};
  const buckets={};
  function buildBuckets(){
    Object.keys(buckets).forEach(k=>delete buckets[k]);
    Object.keys(dict).forEach(k=>{(buckets[k[0]]||(buckets[k[0]]=[])).push(k);});
    Object.values(buckets).forEach(a=>a.sort((x,y)=>y.length-x.length));
  }
  buildBuckets();
  window.I18N_REBUILD=buildBuckets;
  function tr(text){
    if(L!=='en'||typeof text!=='string'||!BN.test(text)) return text;
    let out='',i=0;const n=text.length;
    while(i<n){
      const ch=text[i];
      const b=buckets[ch];
      if(b&&(i===0||!isLetter(text[i-1]))){
        let hit=null;
        for(const k of b){
          if(text.startsWith(k,i)&&(i+k.length>=n||!isLetter(text[i+k.length]))){hit=k;break;}
        }
        if(hit){
          const rep=dict[hit];
          out+=(/[0-9০-৯]$/.test(out)&&/^[A-Za-z]/.test(rep)?' ':'')+rep;
          i+=hit.length;continue;
        }
      }
      out+=ch;i++;
    }
    // অনুবাদ না হওয়া সংখ্যার সাথে লাগানো টি/টা/জন বাদ, বাংলা অঙ্ক → ইংরেজি অঙ্ক
    return out.replace(/([0-9০-৯])\s*(টি|টা|জন|খানা)(?![ঀ-৿])/g,'$1').replace(/[০-৯]/g,c=>DIG[c]);
  }
  window.i18nStr=tr;
  window.i18nHtml=function(html){
    if(L!=='en'||!BN.test(html)) return html;
    const doc=new DOMParser().parseFromString(html,'text/html');
    walk(doc.documentElement);
    return '<!DOCTYPE html>\n'+doc.documentElement.outerHTML;
  };

  // ── তারিখ/সময়/সংখ্যা ──
  if(L==='en'){
    const fix=l=>(typeof l==='string'&&/^bn/i.test(l))?'en-IN':l;
    ['toLocaleDateString','toLocaleTimeString','toLocaleString'].forEach(m=>{
      [Date.prototype,Number.prototype].forEach(P=>{
        const o=P[m];if(!o||(P===Number.prototype&&m!=='toLocaleString')) return;
        P[m]=function(l,...r){return o.call(this,fix(l),...r);};
      });
    });
  }

  // ── DOM অনুবাদ ──
  const SKIP=new Set(['SCRIPT','STYLE','TEXTAREA','NOSCRIPT']);
  const ATTR=['placeholder','title','aria-label','alt'];
  function skipEl(el){
    if(!el||SKIP.has(el.nodeName)) return true;
    return !!(el.closest&&(el.closest('[data-no-i18n]')||el.closest('[contenteditable="true"]')));
  }
  function doText(node){
    if(!BN.test(node.data)||skipEl(node.parentNode)) return;
    const v=tr(node.data);if(v!==node.data) node.data=v;
  }
  function doAttrs(el){
    if(el.nodeType!==1||skipEl(el)) return;
    ATTR.forEach(a=>{
      const v=el.getAttribute(a);
      if(v&&BN.test(v)){const t=tr(v);if(t!==v) el.setAttribute(a,t);}
    });
    if(el.nodeName==='INPUT'&&/^(button|submit|reset)$/i.test(el.type)){
      const v=el.getAttribute('value');if(v&&BN.test(v)) el.setAttribute('value',tr(v));
    }
  }
  function walk(root){
    if(root.nodeType===3){doText(root);return;}
    if(root.nodeType!==1&&root.nodeType!==9&&root.nodeType!==11) return;
    if(root.nodeType===1) doAttrs(root);
    const w=(root.ownerDocument||root).createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);
    let n;
    while((n=w.nextNode())){n.nodeType===3?doText(n):doAttrs(n);}
  }
  function start(){
    if(L!=='en') return;
    walk(document.documentElement);
    new MutationObserver(ms=>{
      for(const m of ms){
        if(m.type==='childList') m.addedNodes.forEach(walk);
        else if(m.type==='characterData') doText(m.target);
        else if(m.type==='attributes') doAttrs(m.target);
      }
    }).observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR});
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start); else start();

  // ── ভাষা বদল ──
  function labels(){
    document.querySelectorAll('.lang-toggle').forEach(b=>{b.textContent=L==='en'?'বাং':'EN';b.setAttribute('data-no-i18n','');});
  }
  window.setLang=function(l){
    if(l===L) return;
    const go=()=>{try{localStorage.setItem('ss_lang',l);}catch(e){}location.reload();};
    if(typeof posBill!=='undefined'&&posBill.length&&typeof confirm2==='function'){
      const en=L==='en';
      confirm2(en?'Change language?\n\nThe page will reload and the unfinished POS bill will be cleared.':'ভাষা বদলাবেন?\n\nপেজ রিলোড হবে এবং POS-এর অসম্পূর্ণ বিল মুছে যাবে।',
        go,en?'Continue':'চালিয়ে যান','btn-primary',{icon:'🌐'});
      return;
    }
    go();
  };
  window.toggleLang=()=>window.setLang(L==='en'?'bn':'en');
  document.addEventListener('DOMContentLoaded',labels);
  labels();

  // ── টাকার অঙ্ক ইংরেজি কথায় ──
  const O=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
  const T=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
  function enInt(n){
    if(n<20) return O[n];
    if(n<100) return T[Math.floor(n/10)]+(n%10?'-'+O[n%10]:'');
    if(n<1000) return O[Math.floor(n/100)]+' hundred'+(n%100?' '+enInt(n%100):'');
    const parts=[];
    [[1e7,'crore'],[1e5,'lakh'],[1e3,'thousand']].forEach(([u,w])=>{
      const q=Math.floor(n/u);if(q){parts.push(enInt(q)+' '+w);n%=u;}
    });
    if(n) parts.push(enInt(n));
    return parts.join(' ');
  }
  window.takaInWordsEn=function(amount){
    const paisa=Math.round(Math.abs(+amount||0)*100),taka=Math.floor(paisa/100),rest=paisa%100;
    const s=enInt(taka)+' Taka'+(rest?' and '+enInt(rest)+' Paisa':'')+' only';
    return s[0].toUpperCase()+s.slice(1);
  };
})();
