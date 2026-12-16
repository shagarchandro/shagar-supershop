/* ══ ডাউনলোড সেন্টার প্লাস (v104): নতুন ডেটাসেট, সার্চ, প্রিভিউ, JSON, সেভ করা প্যাক, গত মাস ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const PK='ss_dc_packs';
  const dt=v=>v?String(v).slice(0,10):'';
  const mk=(k,n,i,d,dated,build)=>{if(!_DC_SETS.some(s=>s.k===k))_DC_SETS.push({k,n,i,d,dated,build});};
  const inR=v=>_dcRangeOk(dt(v));
  mk('attendance','হাজিরা','🗓️','কর্মীদের চেক-ইন/চেক-আউট',1,()=>[['তারিখ','কর্মী','চেক-ইন','চেক-আউট','নোট']].concat((DB.attendance||[]).filter(a=>inR(a.date)).map(a=>[a.date||'',a.staffName||'',a.checkIn?new Date(a.checkIn).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):'',a.checkOut?new Date(a.checkOut).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):'',a.note||''])));
  mk('payroll','বেতন','💰','মাসভিত্তিক বেতনের হিসাব',0,()=>[['মাস','কর্মী','মূল বেতন','বোনাস','কর্তন','প্রদেয়','অবস্থা','পরিশোধের তারিখ']].concat((DB.payroll||[]).map(p=>[p.month||'',p.staffName||'',+p.baseAmount||0,+p.bonus||0,+p.deduction||0,+p.amount||0,p.status==='paid'?'পরিশোধিত':'বাকি',dt(p.paidDate)])));
  mk('stockmov','স্টক মুভমেন্ট','🔁','পণ্যের স্টক বাড়া-কমার ইতিহাস (শেষ ৫০টি/পণ্য)',1,()=>{const r=[['তারিখ','পণ্য','ধরন','পরিমাণ','নোট','কে']];(DB.products||[]).forEach(p=>(p.stockLog||[]).forEach(l=>{if(inR(l.time))r.push([dt(l.time),p.name,({in:'ইন',out:'আউট',adjust:'সমন্বয়'})[l.type]||l.type||'',l.qty,l.note||'',l.by||'']);}));return r;});
  mk('loyalty','লয়্যালটি পয়েন্ট','⭐','ক্রেতাভিত্তিক পয়েন্ট ব্যালেন্স',0,()=>[['ফোন','কাস্টমার','পয়েন্ট']].concat(Object.entries((DB.loyalty&&DB.loyalty.points)||{}).filter(e=>+e[1]>0).map(([ph,pt])=>{const c=(DB.custUsers||[]).find(x=>x.phone===ph);return [ph,c?c.name:'',+pt];})));
  mk('cats','ক্যাটাগরি','🗂️','পণ্য ক্যাটাগরি ও পণ্যের সংখ্যা',0,()=>[['ক্যাটাগরি','পণ্য সংখ্যা','মোট স্টক']].concat((DB.cats||[]).map(c=>{const l=(DB.products||[]).filter(p=>p.cat===c.id);return [c.name,l.length,l.reduce((s,p)=>s+(+p.stock||0),0)];})));
  mk('suppay','সরবরাহকারী পেমেন্ট','🏭','সরবরাহকারীকে দেওয়া টাকা',1,()=>[['তারিখ','সরবরাহকারী','পরিমাণ','নোট']].concat((DB.supPayments||[]).filter(s=>inR(s.date||s.time)).map(s=>[dt(s.date||s.time),s.supplierName||s.supName||s.supplier||'',+s.amount||0,s.note||''])));
  mk('leaves','ছুটি','🏖️','কর্মীদের ছুটির আবেদন',1,()=>[['কর্মী','শুরু','শেষ','ধরন','অবস্থা']].concat((DB.leaves||[]).filter(l=>inR(l.from||l.start||l.date)).map(l=>[l.staffName||'',dt(l.from||l.start||l.date),dt(l.to||l.end),l.type||'',l.status||''])));

  // গত মাস
  const o1=window._dcRangeOk;
  window._dcRangeOk=function(d){
    if(_dc.range!=='lastm')return o1.apply(this,arguments);
    if(!d)return true;const n=new Date(),a=new Date(n.getFullYear(),n.getMonth()-1,1),b=new Date(n.getFullYear(),n.getMonth(),0),f=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
    return d>=f(a)&&d<=f(b);
  };
  const o2=window._dcRangeLabel;window._dcRangeLabel=function(){return _dc.range==='lastm'?'গত মাস':o2.apply(this,arguments);};

  // ── প্রিভিউ / JSON / প্যাক ──
  window._dcq=window._dcq||'';
  const KW={products:'product stock item',lowstock:'low stock reorder',sales:'sales bill invoice',items:'sold items lines',orders:'online order courier',due:'due baki credit',customers:'customer account',expenses:'expense cost',cashbook:'cash book ledger',suppliers:'supplier vendor',reviews:'review rating',staff:'staff employee',log:'activity log',attendance:'attendance checkin',payroll:'payroll salary',stockmov:'stock movement',loyalty:'loyalty points',cats:'category categories',suppay:'supplier payment',leaves:'leave holiday'};
  window.dcPrev=function(k){
    const s=_dcSet1(k),r=_dcRows(k),box=$('dcPrev');if(!box)return;
    const body=r.slice(1,9).map(x=>`<tr>${x.map(c=>`<td>${_dcE(c)}</td>`).join('')}</tr>`).join('');
    box.innerHTML=`<div class="dc-pv"><div class="dc-pvh"><b data-no-i18n>${_dcE(s.i+' '+s.n)}</b><small>${L('প্রথম','First')} ${Math.min(8,r.length-1)} / ${r.length-1} ${L('সারি','rows')}</small><button type="button" class="btn btn-ghost btn-sm" onclick="$('dcPrev').innerHTML=''" aria-label="${L('বন্ধ','Close')}">✕</button></div><div class="tbl-wrap"><table class="tbl" data-no-i18n><thead><tr>${r[0].map(c=>`<th>${_dcE(c)}</th>`).join('')}</tr></thead><tbody>${body||`<tr><td>${L('কোনো ডেটা নেই','No data')}</td></tr>`}</tbody></table></div></div>`;
    box.scrollIntoView({block:'nearest'});
  };
  window.dcJson=function(k){
    const s=_dcSet1(k),r=_dcRows(k);if(r.length<2){toast(L('এই সময়ে কোনো ডেটা নেই','No data in this range'),'warn');return;}
    const h=r[0],o=r.slice(1).map(x=>Object.fromEntries(h.map((c,i)=>[c,x[i]])));
    _saveBlob(new Blob([JSON.stringify(o,null,1)],{type:'application/json'}),_dcFile(s,'json'));
    _dcHist(k,'json',o.length);try{logActivity('📥','ডাউনলোড',`${s.n} — JSON, ${o.length}টি সারি`);}catch(e){}toast(`⬇️ ${s.n} (JSON)`,'success');dcRender(true);
  };
  window.dcQ=function(v){window._dcq=v;filt();};
  function filt(){const q=(window._dcq||'').trim().toLowerCase();let n=0;document.querySelectorAll('.dc-card').forEach(c=>{const ok=!q||c.textContent.toLowerCase().includes(q)||(c.dataset.k||'').includes(q)||(KW[c.dataset.k]||'').includes(q);c.style.display=ok?'':'none';if(ok)n++;});const e=$('dcNone');if(e)e.style.display=n?'none':'';}
  window.dcPackSave=function(){
    if(!_dc.sel.size){toast(L('আগে কিছু ডেটা বাছুন','Select some datasets first'),'warn');return;}
    promptBox(L('প্যাকের নাম','Pack name'),nm=>{
      const p=_dcLS(PK,[]).filter(x=>x.n!==nm);p.push({n:nm,k:[..._dc.sel]});_dcSet(PK,p);dcRender(true);toast(L('প্যাক সেভ হয়েছে','Pack saved'),'success');
    },{ph:L('যেমন: মাসিক হিসাব','e.g. Monthly books'),required:true,icon:'📦'});
  };
  window.dcPackUse=function(i){const p=_dcLS(PK,[])[i];if(!p)return;_dc.sel=new Set(p.k.filter(k=>_dcSet1(k)));dcRender(true);};
  window.dcPackDel=function(i){const p=_dcLS(PK,[]);p.splice(i,1);_dcSet(PK,p);dcRender(true);};

  // ── dcRender-এর উপর সাজসজ্জা ──
  const orig=window.dcRender;
  window.dcRender=function(){
    const r=orig.apply(this,arguments);
    try{
      const body=$('modalBody');if(!body||!$('modalBox').classList.contains('dc-modal'))return r;
      const rg=body.querySelector('.dc-rg');if(rg&&!rg.querySelector('[data-lm]')){const cb=[...rg.querySelectorAll('button')].find(b=>/dcRange\('custom'\)/.test(b.getAttribute('onclick')||''));const b=document.createElement('button');b.type='button';b.dataset.lm='1';b.className=_dc.range==='lastm'?'on':'';b.setAttribute('aria-pressed',_dc.range==='lastm');b.textContent=L('গত মাস','Last month');b.setAttribute('onclick',"dcRange('lastm')");rg.insertBefore(b,cb||null);}
      const hist=_dcLS('ss_dc_hist',[]),last={};hist.forEach(h=>{if(h.k!=='multi'&&!last[h.k])last[h.k]=h.t;});
      body.querySelectorAll('.dc-card').forEach(c=>{
        const m=(c.querySelector('.dc-b button')||{getAttribute(){return ''}}).getAttribute('onclick')||'',k=(m.match(/'([a-z0-9]+)'/)||[])[1];if(!k)return;c.dataset.k=k;
        const bb=c.querySelector('.dc-b'),dis=c.classList.contains('empty')?'disabled':'';
        if(bb&&!bb.querySelector('.dc-j'))bb.insertAdjacentHTML('beforeend',`<button type="button" class="dc-c dc-j" ${dis} onclick="dcJson('${k}')" title="JSON">JSON</button><button type="button" class="dc-c" ${dis} onclick="dcPrev('${k}')" title="${L('প্রিভিউ','Preview')}" aria-label="${L('প্রিভিউ','Preview')}">👁</button>`);
        const em=c.querySelector('.dc-t em');if(em&&last[k]&&!em.querySelector('.dc-ld')){const d=Math.floor((Date.now()-new Date(last[k]))/864e5);em.insertAdjacentHTML('beforeend',` <span class="dc-ld">· ${d<1?L('আজ নামানো হয়েছে','downloaded today'):d+' '+L('দিন আগে নামানো','days ago')}</span>`);}
      });
      const g=body.querySelector('.dc-grid');
      if(g&&!$('dcQ')){
        const pk=_dcLS(PK,[]);
        g.insertAdjacentHTML('beforebegin',`<div class="dc-tools"><input id="dcQ" type="search" value="${_dcE(window._dcq)}" placeholder="🔍 ${L('ডেটা খুঁজুন…','Search datasets…')}" oninput="dcQ(this.value)" aria-label="${L('ডেটা খুঁজুন','Search datasets')}"><button type="button" class="btn btn-ghost btn-sm" onclick="dcPackSave()">💾 ${L('বাছাই সেভ','Save selection')}</button>${pk.map((p,i)=>`<span class="dc-pack"><button type="button" onclick="dcPackUse(${i})" data-no-i18n>📦 ${_dcE(p.n)}</button><button type="button" onclick="dcPackDel(${i})" aria-label="${L('মুছুন','Delete')}">✕</button></span>`).join('')}</div><div id="dcPrev"></div>`);
        g.insertAdjacentHTML('afterend',`<p id="dcNone" class="pf-n" style="display:none">${L('কিছু পাওয়া যায়নি।','Nothing found.')}</p>`);
      }
      filt();
    }catch(e){console.error(e);}
    return r;
  };
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"হাজিরা":"Attendance","বেতন":"Payroll","স্টক মুভমেন্ট":"Stock movement","লয়্যালটি পয়েন্ট":"Loyalty points","সরবরাহকারী পেমেন্ট":"Supplier payments","ছুটি":"Leaves","গত মাস":"Last month"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
