/* ══ সাপ্লায়ার দাম তুলনা প্লাস (v144): সম্ভাব্য সাশ্রয়, দাম বাড়ার সতর্কতা, সাপ্লায়ার স্কোরকার্ড, দামের ট্রেন্ড ও মার্জিন, সবচেয়ে সস্তা থেকে এক ক্লিকে অর্ডার ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  const st={sort:'save'};
  function hist(){
    const m={};(DB.settings.grns||[]).slice().sort((a,b)=>String(a.date).localeCompare(String(b.date))).forEach(g=>(g.items||[]).forEach(i=>{if(!(+i.cost>0)||!i.pid)return;(m[i.pid]=m[i.pid]||[]).push({d:g.date,c:+i.cost,s:g.supplier||L('অজানা','Unknown'),q:+i.qty||0});}));
    return m;
  }
  function info(){
    const D=_sppData(),H=hist(),out=[];
    D.forEach(P=>{
      const h=H[P.pid]||[],last=h[h.length-1],prev=h.length>1?h[h.length-2]:null,first=h[0];
      const chg=prev?(last.c-prev.c)/prev.c*100:null;
      const prod=DB.products.find(x=>x.id===P.pid);
      /* সব কেনা পরিমাণ সবচেয়ে সস্তা দামে কিনলে কত বাঁচত */
      let sv=0;if(P.L.length>1){const b=P.best.last;P.L.forEach(S=>{sv+=Math.max(0,(S.qty?S.tot/S.qty:S.last)-b)*S.qty;});}
      const mg=prod&&+prod.price>0?(prod.price-P.best.last)/prod.price*100:null;
      out.push({P,h,last,chg,first,sv,mg,prod});
    });
    return out;
  }
  window.sp5Order=function(pid){
    const x=info().find(r=>r.P.pid===pid);if(!x)return;
    const q=Math.max(1,Math.round(x.P.best.qty/Math.max(1,x.P.best.n))||1);
    poNew([{pid,name:x.P.name,qty:q,cost:x.P.best.last,got:0}]);const s=$('po_sup');if(s)s.value=x.P.best.sup;
  };
  window.sp5Sort=function(k){st.sort=k;asRender('suppprice');};
  const spark=h=>{
    if(h.length<2)return '';const c=h.map(x=>x.c),mn=Math.min(...c),mx=Math.max(...c),W=90,H=24;
    const pts=c.map((v,i)=>`${(i/(c.length-1)*W).toFixed(1)},${(H-2-(mx===mn?H/2-2:(v-mn)/(mx-mn)*(H-4))).toFixed(1)}`).join(' ');
    const up=c[c.length-1]>c[0];
    return `<svg class="sp5-sp" viewBox="0 0 ${W} ${H}" role="img" aria-label="${L('দামের ধারা','Price trend')}"><polyline points="${pts}" fill="none" stroke="${up?'var(--danger,#d92d20)':'#16a34a'}" stroke-width="2"/></svg>`;
  };
  function panel(box){
    const old=box.querySelector('#sp5');if(old)old.remove();
    const R=info();if(!R.length)return;
    const tot=R.reduce((s,r)=>s+r.sv,0),rises=R.filter(r=>r.chg!=null&&r.chg>=10).sort((a,b)=>b.chg-a.chg).slice(0,4);
    /* সাপ্লায়ার স্কোরকার্ড */
    const S={};R.forEach(r=>{if(r.P.L.length<2)return;r.P.L.forEach((s,i)=>{const e=S[s.sup]||(S[s.sup]={n:s.sup,cheap:0,dear:0,idx:0,c:0});if(i===0)e.cheap++;if(i===r.P.L.length-1)e.dear++;e.idx+=r.P.best.last>0?(s.last/r.P.best.last-1)*100:0;e.c++;});});
    const sc=Object.values(S).sort((a,b)=>b.cheap-a.cheap||a.idx/a.c-b.idx/b.c).slice(0,5);
    const w=document.createElement('div');w.id='sp5';w.className='sp5';
    w.innerHTML=`<div class="sp5-kp"><div><small>${L('সবচেয়ে সস্তা সাপ্লায়ার থেকে কিনলে বাঁচত','Would have saved at cheapest supplier')}</small><b data-no-i18n class="${tot?'ok':''}">${E(fmt(tot))}</b></div><div><small>${L('দাম বেড়েছে (১০%+)','Price rose (10%+)')}</small><b class="${rises.length?'bad':''}">${N(rises.length)}${L('টি','')}</b></div></div>
    ${rises.length?`<div class="sp5-rise"><b>📈 ${L('শেষ কেনায় দাম বেড়েছে','Price rose on last purchase')}</b>${rises.map(r=>`<span data-no-i18n>${E(r.P.name)} <em>▲${r.chg.toFixed(0)}%</em> <small>${E(fmt(r.last.c))}</small></span>`).join('')}</div>`:''}
    ${sc.length?`<div class="sp5-c"><h4>🏭 ${L('সাপ্লায়ার স্কোরকার্ড','Supplier scorecard')} <small>${L('(একাধিক সাপ্লায়ারের পণ্যে)','(on multi-supplier items)')}</small></h4><div class="table-wrap"><table class="as-tbl"><thead><tr><th>${L('সাপ্লায়ার','Supplier')}</th><th>${L('সবচেয়ে সস্তা','Cheapest')}</th><th>${L('সবচেয়ে দামি','Priciest')}</th><th>${L('গড় দামের ফারাক','Avg premium')}</th></tr></thead><tbody>${sc.map(s=>`<tr><td data-l="${L('সাপ্লায়ার','Supplier')}" data-no-i18n><b>${E(s.n)}</b></td><td data-l="${L('সবচেয়ে সস্তা','Cheapest')}" data-no-i18n>${N(s.cheap)}</td><td data-l="${L('সবচেয়ে দামি','Priciest')}" data-no-i18n>${N(s.dear)}</td><td data-l="${L('গড় দামের ফারাক','Avg premium')}" data-no-i18n class="${s.idx/s.c>5?'st-bad':'st-ok'}">+${(s.idx/s.c).toFixed(1)}%</td></tr>`).join('')}</tbody></table></div></div>`:''}
    <div class="sp5-bar"><span class="sp5-fl" role="group" aria-label="${L('সাজান','Sort')}">${[['save',L('সাশ্রয় বেশি','Most savings')],['rise',L('দাম বেড়েছে','Price rise')],['name',L('নাম','Name')]].map(([k,l])=>`<button type="button" class="${st.sort===k?'on':''}" aria-pressed="${st.sort===k}" onclick="sp5Sort('${k}')">${l}</button>`).join('')}</span></div>`;
    const cards=box.querySelector('.sa-cards,.as-cards');(cards||box.firstChild).insertAdjacentElement(cards?'afterend':'afterbegin',w);
    /* কার্ড সাজানো ও সাজসজ্জা */
    const cs=[...box.querySelectorAll('.po-card')],mp={};R.forEach(r=>{(mp[r.P.name]=mp[r.P.name]||[]).push(r);});
    const pair=cs.map(c=>{const n=((c.querySelector('.po-h b')||{}).textContent||'').trim(),r=(mp[n]||[]).shift();return {c,r};});
    pair.forEach(({c,r})=>{
      if(!r||c.querySelector('.sp5-x'))return;
      const mg=r.mg==null?'':`<span class="sp5-m ${r.mg<10?'bad':''}" data-no-i18n title="${L('বিক্রয়মূল্যের ওপর মার্জিন (সবচেয়ে সস্তা দামে)','Margin on selling price (at cheapest cost)')}">${L('মার্জিন','Margin')} ${r.mg.toFixed(0)}%</span>`;
      const tr=r.chg==null?'':`<span class="sp5-m ${r.chg>0?'bad':'ok'}" data-no-i18n>${r.chg>0?'▲':'▼'} ${Math.abs(r.chg).toFixed(0)}%</span>`;
      const sv=r.sv>0?`<span class="sp5-m ok" data-no-i18n>💰 ${L('বাঁচত','Save')} ${E(fmt(r.sv))}</span>`:'';
      c.querySelector('.po-h').insertAdjacentHTML('afterend',`<div class="sp5-x">${spark(r.h)}${tr}${mg}${sv}<span class="spacer"></span><button class="btn btn-ghost btn-sm" onclick="sp5Order('${E(r.P.pid)}')" title="${L('সবচেয়ে সস্তা সাপ্লায়ারকে অর্ডার','Order from cheapest supplier')}">🛒 ${L('সস্তা থেকে অর্ডার','Order from cheapest')}</button></div>`);
    });
    const key={save:x=>-(x.r?x.r.sv:0),rise:x=>-(x.r&&x.r.chg!=null?x.r.chg:-999),name:x=>x.r?x.r.P.name:''}[st.sort],par=cs[0]&&cs[0].parentNode;
    if(par&&st.sort!=='save'){const anchor=cs[cs.length-1].nextSibling;pair.sort((a,b)=>{const x=key(a),y=key(b);return typeof x==='string'?x.localeCompare(y):x-y;}).forEach(p=>par.insertBefore(p.c,anchor));}
  }
  const p=_asPages.find(x=>x.id==='suppprice');
  if(p){const o=p.render;p.render=function(box){const r=o.apply(this,arguments);try{panel(box);}catch(e){console.error(e);}return r;};}
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},700);
})();
