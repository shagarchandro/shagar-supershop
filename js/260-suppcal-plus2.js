/* ══ সাপ্লায়ার পেমেন্ট প্লাস ২ (v236): হিরো, সাপ্তাহিক পূর্বাভাস, সাপ্লায়ার শেয়ার বার, সর্ট, +৭ দিন পিছানো, মোবাইল কার্ড ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=v=>en()?String(v):_asBn(v);
  const E=s=>_asE(String(s==null?'':s));
  const sum=a=>a.reduce((s,x)=>s+x.amt,0);
  const st={sort:'date'};
  const dl=k=>new Date(k+'T00:00:00').toLocaleDateString(en()?'en-GB':'bn-BD',{day:'numeric',month:'short'});
  const money=v=>E(fmt(v).replace(/\.00$/,''));
  window.sx4Sort=function(k){st.sort=k;asRender('suppcal');};
  window.sx4Push=function(id,n){const m=_asLS('ss_grn_due',{}),x=_scData().find(y=>y.g.id===id);if(!x)return;m[id]=_scAdd(x.due,n);_asSv('ss_grn_due',m);toast(L(N(n)+' দিন পিছানো হয়েছে ✅','Moved by '+n+' days ✅'),'success');asRender('suppcal');};
  function hero(box,A){
    const old=box.querySelector('.sx-hero');if(old)old.remove();
    const late=A.filter(x=>x.days<0),wk=A.filter(x=>x.days>=0&&x.days<=7),rest=A.filter(x=>x.days>7),tot=sum(A)||1;
    const pc=a=>Math.round(sum(a)/tot*100);
    const nx=A.find(x=>x.days>=0);
    const wks=[0,1,2,3].map(i=>{const a=A.filter(x=>(i===0?x.days<=6:x.days>=i*7&&x.days<=i*7+6));return {i,v:sum(a),c:a.length};});
    const mx=Math.max(1,...wks.map(w=>w.v));
    const wl=i=>[L('এই সপ্তাহ (দেরি সহ)','This week (incl. late)'),L('আগামী সপ্তাহ','Next week'),L('+২ সপ্তাহ','+2 weeks'),L('+৩ সপ্তাহ','+3 weeks')][i];
    const h=document.createElement('div');h.className='sx-hero';
    h.innerHTML=`<div class="sx-l"><small>${L('মোট দেনা','Total payable')}</small><b data-no-i18n>${money(sum(A))}</b>
      <div class="sx-sp" role="img" aria-label="${L('দেনার বিভাজন','Dues split')}"><i class="late" style="width:${pc(late)}%"></i><i class="wk" style="width:${pc(wk)}%"></i><i class="rest" style="width:${pc(rest)}%"></i></div>
      <div class="sx-lg"><span class="late">${L('দেরি','Late')} <b data-no-i18n>${money(sum(late))}</b> · ${N(late.length)}</span><span class="wk">${L('৭ দিনে','In 7 days')} <b data-no-i18n>${money(sum(wk))}</b> · ${N(wk.length)}</span><span class="rest">${L('পরে','Later')} <b data-no-i18n>${money(sum(rest))}</b> · ${N(rest.length)}</span></div>
      <p class="sx-nx">${nx?`⏰ ${L('পরের পেমেন্ট','Next payment')}: <b data-no-i18n>${E(nx.g.supplier)}</b> · <span data-no-i18n>${money(nx.amt)}</span> · ${nx.days===0?L('আজ','today'):N(nx.days)+' '+L('দিন পরে','days left')} (${dl(nx.due)})`:L('আগামী কোনো পেমেন্ট নেই','No upcoming payment')}</p></div>
    <div class="sx-rt"><small>${L('সাপ্তাহিক নগদ প্রস্তুতি','Weekly cash plan')}</small><div class="sx-wk">${wks.map(w=>`<div><span data-no-i18n>${w.v?E(String(Math.round(w.v/1000*10)/10).replace(/\.0$/,''))+'k':'—'}</span><i style="height:${w.v?Math.max(8,Math.round(w.v/mx*66)):4}px" class="${w.i===0&&late.length?'late':''}"></i><em>${wl(w.i)}</em></div>`).join('')}</div></div>`;
    const tb=box.querySelector('.toolbar');tb?tb.insertAdjacentElement('afterend',h):box.prepend(h);
  }
  function shares(box,A){
    const tot=sum(A)||1,S={};A.forEach(x=>{S[x.g.supplier]=(S[x.g.supplier]||0)+x.amt;});
    box.querySelectorAll('#sc5 .sc5-c:first-child .sc5-r').forEach(r=>{
      if(r.querySelector('.sx-sh'))return;const n=(r.querySelector('span')||{}).textContent,v=S[n];if(!v)return;const p=Math.round(v/tot*100);
      r.insertAdjacentHTML('beforeend',`<div class="sx-sh" title="${N(p)}%"><i style="width:${p}%"></i></div>`);
    });
  }
  function rowsFx(box,A){
    const trs=[...box.querySelectorAll('.table-wrap tbody tr')];
    trs.forEach((tr,i)=>{
      const x=A[i];if(!x)return;tr._x=x;
      tr.classList.add('sx-row','sxs-'+(x.days<0?'late':x.days<=7?'wk':'ok'));
      const act=tr.querySelector('.as-act');
      if(act&&!act.querySelector('.sx-push'))act.insertAdjacentHTML('afterbegin',`<button class="btn btn-ghost btn-sm sx-push" onclick="sx4Push('${E(x.g.id)}',7)" title="${L('৭ দিন পিছান','Postpone 7 days')}" aria-label="${L('৭ দিন পিছান','Postpone 7 days')}">⏭ +${N(7)}</button>`);
      const paid=x.g.total?Math.round((x.g.total-x.amt)/x.g.total*100):0;
      const td=tr.children[1];if(td&&!td.querySelector('.sx-pd'))td.insertAdjacentHTML('beforeend',`<div class="sx-pd" title="${L('পরিশোধিত','Paid')} ${N(paid)}%"><i style="width:${paid}%"></i></div>${paid?`<small class="sx-pt">${L('পরিশোধ','Paid')} ${N(paid)}%</small>`:''}`);
    });
    if(st.sort==='amt'){const tb=trs[0]&&trs[0].parentNode;if(tb)trs.filter(t=>t._x).sort((a,b)=>b._x.amt-a._x.amt).forEach(t=>tb.appendChild(t));}
    const fl=box.querySelector('.sc5-fl');
    if(fl&&!box.querySelector('.sx-sort'))fl.insertAdjacentHTML('afterend',`<div class="sx-sort" role="group"><span>${L('সাজান:','Sort:')}</span><button type="button" class="${st.sort==='date'?'on':''}" onclick="sx4Sort('date')">${L('তারিখ অনুযায়ী','By date')}</button><button type="button" class="${st.sort==='amt'?'on':''}" onclick="sx4Sort('amt')">${L('বেশি টাকা আগে','Largest first')}</button></div>`);
  }
  function calHead(box,A){
    const h=box.querySelector('.sc5-h');if(!h||h.querySelector('.sx-leg'))return;
    h.insertAdjacentHTML('beforeend',`<span class="sx-leg"><i class="g"></i>${L('আসন্ন','Upcoming')}<i class="r"></i>${L('দেরি','Late')}<i class="t"></i>${L('আজ','Today')}</span>`);
  }
  const p=_asPages.find(x=>x.id==='suppcal');
  if(p){const o=p.render;p.render=function(box){box.classList.remove('sx-pg');const r=o.apply(this,arguments);try{box.classList.add('sx-pg');const A=_scData();hero(box,A);shares(box,A);rowsFx(box,A);calHead(box,A);}catch(e){console.error(e);}return r;};}
})();
