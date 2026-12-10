/* ══ কাস্টমার লিস্ট প্লাস ৩ (v122): সেরা ৩ কাস্টমার, টায়ার বার, কার্ড ভিউ, কল/WhatsApp শর্টকাট ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_esc(String(s==null?'':s));
  const VK='ss_cust_view';
  const getV=()=>{try{return localStorage.getItem(VK)||'';}catch(e){return '';}};
  const view=()=>getV()||(window.innerWidth<=700?'cards':'table');
  const f=v=>(typeof _money==='function'?_money(v):fmt(v));
  const ago=c=>{if(!c.last)return '';const d=Math.floor((Date.now()-new Date(c.last).getTime())/864e5);return d<=0?L('আজ','Today'):L(d+' দিন আগে',d+'d ago');};
  window.cpxView=function(v){try{localStorage.setItem(VK,v);}catch(e){}renderCustomers();};

  function top(){
    const page=$('page-customers');if(!page)return;let w=$('cpxTop');
    if(w&&($('czBar')||$('cuBar'))&&w.previousElementSibling!==($('czBar')||$('cuBar')))($('czBar')||$('cuBar')).insertAdjacentElement('afterend',w);
    if(!w){w=document.createElement('div');w.id='cpxTop';w.className='cpx-top';const sg=($('czBar')||$('cuBar'))||page.querySelector('.page-header');sg.insertAdjacentElement('afterend',w);}
    const all=(window._custList||[]).slice().sort((a,b)=>b.spent-a.spent).filter(c=>c.spent>0),t3=all.slice(0,3);
    const T={};(window._custList||[]).forEach(c=>{const n=getCustomerTier(c.spent);(T[n.name]=T[n.name]||{n,c:0}).c++;});
    const tot=(window._custList||[]).length||1,order=['প্লাটিনাম','গোল্ড','সিলভার','ব্রোঞ্জ'];
    const medals=['🥇','🥈','🥉'];
    w.innerHTML=`<div class="cpx-card"><h4>🏆 ${L('সেরা কাস্টমার','Top customers')}</h4>${t3.length?t3.map((c,i)=>`<div class="cpx-top-r"><span class="cpx-m">${medals[i]}</span><span class="cpx-n">${E(c.name)}</span><b data-no-i18n>${f(c.spent)}</b></div>`).join(''):`<p class="pf-n">${L('এখনো কেনাকাটা নেই','No purchases yet')}</p>`}</div>
    <div class="cpx-card"><h4>🎖️ ${L('টায়ার বিন্যাস','Tier mix')}</h4><div class="cpx-bar" role="img" aria-label="${L('টায়ার বিন্যাস','Tier mix')}">${order.filter(k=>T[k]).map(k=>`<i style="flex:${T[k].c};background:${T[k].n.color}" title="${k}: ${T[k].c}"></i>`).join('')}</div><div class="cpx-leg">${order.filter(k=>T[k]).map(k=>`<span><i style="background:${T[k].n.color}"></i>${T[k].n.icon} ${k} <b>${T[k].c}</b></span>`).join('')}</div></div>`;
  }

  function toggle(){
    const bar=$('cp2Bar');if(!bar)return;let t=$('cpxTg');
    if(!t){t=document.createElement('div');t.id='cpxTg';t.className='cpx-tg';bar.appendChild(t);}
    const v=view();
    t.innerHTML=`<button type="button" class="${v==='table'?'on':''}" onclick="cpxView('table')" aria-pressed="${v==='table'}" title="${L('টেবিল','Table')}">☰</button><button type="button" class="${v==='cards'?'on':''}" onclick="cpxView('cards')" aria-pressed="${v==='cards'}" title="${L('কার্ড','Cards')}">▦</button>`;
  }

  function cards(){
    const tw=document.querySelector('#page-customers .table-wrap');if(!tw)return;let g=$('cpxGrid');
    if(!g){g=document.createElement('div');g.id='cpxGrid';g.className='cpx-grid';tw.insertAdjacentElement('afterend',g);}
    const on=view()==='cards';tw.style.display=on?'none':'';g.style.display=on?'':'none';if(!on)return;
    const L2=window._custList||[],rows=[...($('customersBody')||{children:[]}).children].filter(r=>!r.classList.contains('cp2-more'));
    let n=0,html='';
    L2.forEach((c,i)=>{
      const r=rows[i];if(r&&r.style.display==='none')return;if(n>=100)return;n++;
      const t=getCustomerTier(c.spent),ph=c.phone||'';
      html+=`<div class="cpx-cust"><div class="cpx-h"><span class="pg-av" aria-hidden="true" data-no-i18n>${E((c.name||'?').trim().charAt(0))}</span><div class="cpx-id"><b class="cz-link" role="button" tabindex="0" onclick="czProfile(${i})" onkeydown="if(event.key==='Enter')czProfile(${i})">${E(c.name)}</b><small data-no-i18n>${E(ph)||'—'}</small></div><span class="cpx-t" style="color:${t.color};background:${t.color}1f;border-color:${t.color}66">${t.icon} ${t.name}</span></div><div class="cpx-s"><div><b>${c.orders}</b><small>${L('অর্ডার','Orders')}</small></div><div><b data-no-i18n>${f(c.spent)}</b><small>${L('মোট খরচ','Spent')}</small></div><div><b data-no-i18n>${ago(c)||'—'}</b><small>${L('শেষ অর্ডার','Last order')}</small></div></div><div class="cpx-a"><button class="btn btn-info btn-sm" onclick="viewCustHistory(${i})">📋 ${L('ইতিহাস','History')}</button>${ph?`<a class="btn btn-ghost btn-sm" href="tel:${E(ph)}">📞 ${L('কল','Call')}</a><button class="btn btn-whatsapp btn-sm" onclick="openCustomerMessageModal('${E(c.name).replace(/'/g,'')}','${E(ph)}')">💬</button>`:''}<button class="btn btn-ghost btn-sm" onclick="editCustomer(${i})" aria-label="${L('সম্পাদনা','Edit')}">✏️</button></div></div>`;
    });
    g.innerHTML=html||`<p class="pf-n" style="padding:20px;text-align:center">${L('কোনো কাস্টমার মেলেনি','No customers match')}</p>`;
    if(L2.length>n&&html)g.insertAdjacentHTML('beforeend',`<p class="pf-n" style="grid-column:1/-1;text-align:center">${L(`প্রথম ${n}জন দেখাচ্ছে — ফিল্টার বা টেবিল ভিউ ব্যবহার করুন`,`Showing first ${n} — use filters or table view`)}</p>`);
  }
  function fixAgo(){document.querySelectorAll('#customersBody td .pg-sub').forEach(s=>{const a=s.parentElement.querySelector('.cp2-ago');if(a){a.style.display='none';['lost','sleep'].forEach(k=>{if(a.classList.contains(k))s.classList.add('cpx-'+k);});}});}

  const o=window.renderCustomers;
  window.renderCustomers=function(){const r=o.apply(this,arguments);try{top();toggle();fixAgo();cards();}catch(e){console.error(e);}return r;};
  let w=0;window.addEventListener('resize',()=>{clearTimeout(w);w=setTimeout(()=>{if(!getV()&&$('cpxGrid'))try{cards();}catch(e){}},200);});
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"সেরা কাস্টমার":"Top customers","টায়ার বিন্যাস":"Tier mix"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
