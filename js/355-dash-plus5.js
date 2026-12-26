// v337 — dashboard: count-up numbers, staggered reveal, live sales feed.
(function(){
  'use strict';
  var $=function(i){return document.getElementById(i);};
  var L=function(b,e){return window.LANG==='en'?e:b;};
  var esc=function(s){return typeof _esc==='function'?_esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  var reduce=function(){try{return matchMedia('(prefers-reduced-motion:reduce)').matches;}catch(e){return false;}};
  var SEL='#dashStats2 .dm-val,#dpPulse b:first-of-type';
  var prev={},fresh=true,raf=0;
  var BN='০১২৩৪৫৬৭৮৯';
  function toEn(s){return s.replace(/[০-৯]/g,function(d){return BN.indexOf(d);});}
  function toBn(s){return s.replace(/\d/g,function(d){return BN[d];});}
  function parse(t){
    var m=/^([^\d০-৯]*)([\d০-৯][\d০-৯,]*(?:\.[\d০-৯]+)?)([^\d০-৯]*)$/.exec(t.trim());
    if(!m)return null;
    var bn=/[০-৯]/.test(m[2]),raw=toEn(m[2]),dec=(raw.split('.')[1]||'').length;
    return {pre:m[1],suf:m[3],bn:bn,dec:dec,n:parseFloat(raw.replace(/,/g,'')),comma:raw.indexOf(',')>-1};
  }
  function fmtN(p,v){
    var s=v.toFixed(p.dec);
    if(p.comma){var a=s.split('.');a[0]=a[0].replace(/\B(?=(\d{3})+(?!\d))/g,',');s=a.join('.');}
    return p.pre+(p.bn?toBn(s):s)+p.suf;
  }
  function run(){
    var els=document.querySelectorAll(SEL),i=0;
    els.forEach(function(el){
      var key=i++;if(el.dataset.dqa==='1')return;
      var txt=el.textContent,p=parse(txt);
      if(!p||isNaN(p.n))return;
      var from=fresh?0:(prev[key]!=null?prev[key]:p.n);
      prev[key]=p.n;
      if(from===p.n||reduce()||el.dataset.dqv===txt)return;
      el.dataset.dqv=txt;el.dataset.dqa='1';
      var t0=performance.now(),D=900;
      el.setAttribute('aria-label',txt);
      (function step(now){
        var k=Math.min(1,(now-t0)/D),e=1-Math.pow(1-k,3);
        el.textContent=fmtN(p,from+(p.n-from)*e);
        if(k<1)requestAnimationFrame(step);else{el.textContent=txt;el.dataset.dqa='0';}
      })(t0);
    });
    fresh=false;
  }
  /* ── লাইভ বিক্রির ফিড ── */
  var lastTop='';
  function ago(t){
    var s=Math.max(0,(Date.now()-new Date(t).getTime())/1000);
    if(s<60)return L('এইমাত্র','just now');
    var m=Math.floor(s/60);if(m<60)return m+L(' মিনিট আগে',' min ago');
    var h=Math.floor(m/60);if(h<24)return h+L(' ঘণ্টা আগে',' h ago');
    return Math.floor(h/24)+L(' দিন আগে',' d ago');
  }
  function feed(){
    var pg=$('page-dashboard');if(!pg)return;
    var host=$('dqFeed');
    if(!host){
      var anchor=$('dashActionCenter');if(!anchor)return;
      host=document.createElement('section');host.id='dqFeed';host.className='chart-box dq-feed';anchor.parentNode.insertBefore(host,anchor);
    }
    var list=DB.sales.slice().sort(function(a,b){return new Date(b.time)-new Date(a.time);}).slice(0,6);
    var top=list[0]?list[0].id:'';
    var html='<div class="dq-h"><span class="dq-live"></span><b>'+L('লাইভ বিক্রি','Live sales')+'</b><small>'+L('সর্বশেষ ৬টি বিল','Latest 6 bills')+'</small></div>'+
      (list.length?list.map(function(s,i){
        var it=(s.items||[])[0],more=(s.items||[]).length-1,online=s.payment==='Online'||s.type==='online';
        return '<div class="dq-row'+(i===0&&lastTop&&top!==lastTop?' dq-new':'')+'"><span class="dq-ic">'+(online?'🌐':'🏪')+'</span><span class="dq-t"><b data-no-i18n>'+esc(it?it.name:'—')+(more>0?' <em>+'+more+'</em>':'')+'</b><small data-no-i18n>'+esc(s.custName||'')+' · '+esc(s.payment||'')+' · '+ago(s.time)+'</small></span><strong data-no-i18n>'+fmt(s.total)+'</strong></div>';
      }).join(''):'<p class="dq-e">'+L('আজ এখনও কোনো বিক্রি নেই','No sales yet')+'</p>');
    var key=html;if(host.dataset.k!==key){host.innerHTML=html;host.dataset.k=key;}
    lastTop=top;
  }
  /* ── ধাপে ধাপে প্রকাশ ── */
  function reveal(){
    var pg=$('page-dashboard');if(!pg||reduce())return;
    var n=0;
    [].forEach.call(pg.children,function(c){
      if(c.offsetHeight<4)return;
      c.classList.remove('dq-rv');c.style.setProperty('--dq-d',Math.min(n++,9)*55+'ms');void c.offsetWidth;c.classList.add('dq-rv');
    });
  }
  function after(){try{feed();run();}catch(e){console.error(e);}}
  var ld=window.loadDash;
  if(typeof ld==='function')window.loadDash=function(){var r=ld.apply(this,arguments);setTimeout(after,80);return r;};
  var sp=window.showPage;
  if(typeof sp==='function')window.showPage=function(id){
    var r=sp.apply(this,arguments);
    try{if(id==='dashboard'){fresh=true;prev={};setTimeout(function(){reveal();after();},120);}}catch(e){console.error(e);}
    return r;
  };
  setInterval(function(){var pg=$('page-dashboard');if(pg&&pg.offsetParent&&!document.hidden)try{feed();}catch(e){}},30000);
})();
