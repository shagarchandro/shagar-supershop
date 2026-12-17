/* ══ রিভিউ অ্যাডমিন পলিশ (v227): ডুপ্লিকেট প্যানেল গুছানো, সেন্টিমেন্ট স্ট্রিপ, ৩০ দিনের পরিবর্তন, রঙিন স্টার বার, রেটিং-রঙা কার্ড ══ */
(function(){
  'use strict';
  const o=window.renderAdminReviews;if(typeof o!=='function')return;
  const L=(b,e)=>window.LANG==='en'?e:b;
  const bn=n=>(typeof _asBn==='function'?_asBn(n):String(n));
  const COL=['','#dc2626','#f97316','#eab308','#84cc16','#16a34a'];
  function decorate(){
    const pg=document.getElementById('page-reviews');if(!pg)return;
    pg.classList.add('rvz');
    const panel=document.getElementById('rvxPanel');if(!panel)return;
    const vis=_rvAll().filter(r=>!r.hidden);if(!vis.length){panel.querySelector('.rvz-sent')?.remove();return;}
    const n=vis.length,c=[0,0,0,0,0,0];vis.forEach(r=>c[_rvRating(r)]++);
    const pos=c[4]+c[5],neu=c[3],neg=c[1]+c[2],pc=x=>Math.round(x/n*100);
    /* স্টার বারে রঙ ও শতাংশ */
    panel.querySelectorAll('.rvx-dist button').forEach((b,i)=>{
      const s=5-i;b.style.setProperty('--rc',COL[s]);
      if(!b.querySelector('.rvz-pc')){const e=document.createElement('span');e.className='rvz-pc';e.textContent=bn(pc(c[s]))+'%';b.appendChild(e);}
    });
    /* ৩০ দিনের পরিবর্তন + সেন্টিমেন্ট */
    const D=864e5,now=Date.now(),inR=(a,b)=>vis.filter(r=>{const t=now-new Date(r.date).getTime();return t>=a*D&&t<b*D;});
    const avg=l=>l.length?l.reduce((s,r)=>s+_rvRating(r),0)/l.length:0;
    const c30=inR(0,30),p30=inR(30,60),diff=c30.length&&p30.length?avg(c30)-avg(p30):null;
    let h=panel.querySelector('.rvz-sent');if(!h){h=document.createElement('div');h.className='rvz-sent';panel.appendChild(h);}
    h.innerHTML=`<div class="rvz-strip" role="img" aria-label="${L('সন্তুষ্টি','Sentiment')}"><i class="p" style="flex:${pos}"></i><i class="u" style="flex:${neu}"></i><i class="n" style="flex:${neg}"></i></div>
      <div class="rvz-leg"><span class="p">😊 ${L('ভালো','Positive')} ${bn(pc(pos))}%</span><span class="u">😐 ${L('মাঝারি','Neutral')} ${bn(pc(neu))}%</span><span class="n">😞 ${L('খারাপ','Negative')} ${bn(pc(neg))}%</span>
      <span class="rvz-d">${c30.length?`${L('গত ৩০ দিন','Last 30 days')}: <b>${avg(c30).toFixed(1)} ★</b>${diff===null?'':` <em class="${diff>=0?'up':'down'}">${diff>=0?'▲':'▼'} ${Math.abs(diff).toFixed(1)}</em>`}`:L('গত ৩০ দিনে নতুন রিভিউ নেই','No new reviews in 30 days')}</span></div>`;
    /* রেটিং-রঙা কার্ড */
    document.querySelectorAll('#admRvList article.adm-rv').forEach(a=>{
      const f=a.querySelectorAll('.adm-rv-rate .star.on,.adm-rv-rate [class*=on]').length;
      if(a.dataset.rvz)return;a.dataset.rvz='1';
    });
  }
  window.renderAdminReviews=function(){const r=o.apply(this,arguments);try{decorate();}catch(e){console.error(e);}return r;};
})();
