/* ══ গতি বাড়ানো (v92) — বড় ডেটায় ভারী হিসাবের ক্যাশ ══ */
(function(){
  function memo(name,keyFn,ttl){
    const o=window[name];if(typeof o!=='function')return;
    let k=null,v,t=0;
    window[name]=function(){
      let key;try{key=keyFn.apply(this,arguments);}catch(e){return o.apply(this,arguments);}
      const n=Date.now();
      if(key===k&&n-t<ttl)return v;
      v=o.apply(this,arguments);k=key;t=n;return v;
    };
  }
  const sig=()=>[(DB.sales||[]).length,(DB.expenses||[]).length,(typeof getCashbookEntries==='function'?getCashbookEntries().length:0),((DB.sales||[])[0]||{}).id,((DB.sales||[])[0]||{}).status].join('|');
  // মূল _kbOpening দিন × বিক্রি ঘুরত (O(n²)) — এক পাসে হিসাব
  if(typeof window._kbOpening==='function'){
    let ck=null,idx=null;
    window._kbOpening=function(date){
      const k=sig();
      if(k!==ck||!idx){
        const m={};
        (getCashbookEntries()||[]).forEach(e=>{m[e.date]=(m[e.date]||0)+(e.type==='in'?e.amount:e.type==='out'?-e.amount:0);});
        (DB.sales||[]).forEach(x=>{const d=localDate(x.time);m[d]=(m[d]||0)+(x.paidAmount||x.total||0);});
        idx=Object.keys(m).sort().map(d=>[d,m[d]]);ck=k;
      }
      let o=0;for(const r of idx){if(r[0]<date)o+=r[1];else break;}return o;
    };
  }
  memo('_kbClosing',function(d){return d+'#'+sig();},4000);
})();
