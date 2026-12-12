/* ══ ক্রেতার প্রশ্ন প্লাস (v155): গড় উত্তরের সময় ও জরুরি সতর্কতা, দ্রুত-উত্তর (একই পণ্যের আগের উত্তর + টেমপ্লেট), কার্ডে স্টক/দাম, ফিল্টার ও সার্চ, বেশি প্রশ্নের পণ্য, FAQ প্রিন্ট, Enter-এ উত্তর ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  const hrs=x=>(Date.now()-new Date(x.time))/36e5;
  const dur=h=>h<1?L('১ ঘণ্টারও কম','<1 h'):h<24?N(Math.round(h))+L(' ঘণ্টা',' h'):N(Math.round(h/24))+L(' দিন',' d');
  const prod=id=>DB.products.find(p=>p.id===id);
  let flt='all',qs='';
  const TPL=[[L('স্টকে আছে','In stock'),L('জি, পণ্যটি এখন স্টকে আছে। অর্ডার করতে পারেন।','Yes, it is in stock now. You can order.')],[L('ডেলিভারি','Delivery'),L('অর্ডারের পর ১-২ দিনের মধ্যে ডেলিভারি দেওয়া হয়।','Delivery is made within 1–2 days after ordering.')],[L('ওয়ারেন্টি','Warranty'),L('জি, পণ্যটিতে ওয়ারেন্টি আছে। বিস্তারিত বিলে দেওয়া থাকবে।','Yes, it comes with warranty. Details are on the bill.')],[L('রিটার্ন','Return'),L('পণ্য হাতে পাওয়ার ৩ দিনের মধ্যে অবিকৃত অবস্থায় রিটার্ন করা যাবে।','You can return it unused within 3 days of receiving.')]];
  window.qa5Fill=function(id,txt){const i=$('qa_'+id);if(i){i.value=txt;i.focus();}};
  window.qa5Filter=function(f){flt=f;apply();};
  window.qa5Search=function(v){qs=String(v||'').toLowerCase();apply();};
  window.qa5Print=function(){
    const a=_asLS('ss_qna',[]).filter(x=>x.a&&!x.hidden);if(!a.length){toast(L('উত্তর দেওয়া প্রশ্ন নেই','No answered questions'),'warn');return;}const w=window.open('','_blank');if(!w)return;
    const by={};a.forEach(x=>(by[x.pid]=by[x.pid]||[]).push(x));
    w.document.write(`<!doctype html><meta charset="utf-8"><title>FAQ</title><style>body{font-family:sans-serif;padding:24px;max-width:800px}h3{margin:18px 0 6px;border-bottom:1px solid #999}p{margin:4px 0}</style><h2>❓ ${L('সচরাচর জিজ্ঞাসা (FAQ)','FAQ')}</h2>${Object.keys(by).map(id=>`<h3>${E((prod(id)||{name:'—'}).name)}</h3>${by[id].map(x=>`<p><b>${L('প্রশ্ন','Q')}:</b> ${E(x.q)}</p><p>↳ ${E(x.a)}</p>`).join('')}`).join('')}<script>onload=()=>print()<\/script>`);w.document.close();
  };
  function apply(){
    document.querySelectorAll('#qa5-list .po-card').forEach(c=>{const st=c.dataset.st||'',ok=(flt==='all'||flt===st)&&(!qs||(c.dataset.tx||'').includes(qs));c.style.display=ok?'':'none';});
    document.querySelectorAll('.qa5-ch').forEach(b=>b.classList.toggle('on',b.dataset.f===flt));
  }
  function enhance(box){
    const all=_asLS('ss_qna',[]),un=all.filter(x=>!x.a&&!x.hidden),done=all.filter(x=>x.a||x.hidden).slice(0,30),ordered=[...un,...done];
    const cards=[...box.querySelectorAll(':scope > .po-card')];
    cards.forEach((c,i)=>{const x=ordered[i];if(!x)return;const st=x.hidden?'hid':x.a?'done':'new',p=prod(x.pid);
      c.dataset.st=st;c.dataset.tx=((p?p.name:'')+' '+x.q+' '+(x.a||'')+' '+(x.name||'')).toLowerCase();
      if(st==='new'){
        const h=hrs(x);if(h>=24)c.classList.add('qa5-late');
        const past=all.filter(y=>y.pid===x.pid&&y.a&&!y.hidden).slice(0,2);
        const info=document.createElement('div');info.className='qa5-info';
        info.innerHTML=`<span data-no-i18n>${p?(p.stock>0?'📦 '+L('স্টক','Stock')+' '+N(p.stock):'⛔ '+L('স্টক শেষ','Out of stock'))+' · '+E(fmt(p.price)):''} · ⏱ ${dur(h)} ${L('আগে','ago')}</span>`;
        const row=document.createElement('div');row.className='qa5-chips';
        row.innerHTML=past.map(y=>`<button class="qa5-c" title="${E(y.a)}" onclick="qa5Fill('${E(x.id)}',this.title)">↩ ${L('আগের উত্তর','Previous answer')}</button>`).join('')+TPL.map(t=>`<button class="qa5-c" title="${E(t[1])}" onclick="qa5Fill('${E(x.id)}',this.title)">${E(t[0])}</button>`).join('');
        const q=c.querySelector('p');if(q){q.insertAdjacentElement('afterend',info);info.insertAdjacentElement('afterend',row);}
        const inp=c.querySelector('input');if(inp)inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();qaAns(x.id);}});
      }
    });
    if(cards.length){const wrap=document.createElement('div');wrap.id='qa5-list';cards[0].parentNode.insertBefore(wrap,cards[0]);
      [...box.children].forEach(el=>{if(el!==wrap&&(el.classList.contains('po-card')||el.classList.contains('st-h')))wrap.appendChild(el);});}
  }
  function panel(box){
    ['qa5','qa5-list'].forEach(i=>{const o=box.querySelector('#'+i);if(i==='qa5'&&o)o.remove();});
    const all=_asLS('ss_qna',[]);if(!all.length)return;
    const ans=all.filter(x=>x.a&&x.aTime),avg=ans.length?ans.reduce((s,x)=>s+(new Date(x.aTime)-new Date(x.time))/36e5,0)/ans.length:null;
    const un=all.filter(x=>!x.a&&!x.hidden),late=un.filter(x=>hrs(x)>=24),oldest=un.reduce((m,x)=>Math.max(m,hrs(x)),0);
    const rate=all.length?Math.round(all.filter(x=>x.a).length/all.length*100):0;
    const by={};all.forEach(x=>{by[x.pid]=(by[x.pid]||0)+1;});const hot=Object.keys(by).map(id=>({p:prod(id),n:by[id]})).filter(r=>r.p&&r.n>=2).sort((a,b)=>b.n-a.n).slice(0,4);
    const w=document.createElement('div');w.id='qa5';w.className='qa5';
    w.innerHTML=`<div class="qa5-top"><div class="qa5-k"><small>${L('গড় উত্তরের সময়','Avg. response time')}</small><b data-no-i18n>${avg==null?'—':dur(avg)}</b></div><div class="qa5-k"><small>${L('উত্তরের হার','Answer rate')}</small><b data-no-i18n>${N(rate)}%</b></div><div class="qa5-k"><small>${L('সবচেয়ে পুরনো অপেক্ষা','Longest waiting')}</small><b class="${late.length?'bad':''}" data-no-i18n>${un.length?dur(oldest):'—'}</b></div></div>
    ${late.length?`<div class="qa5-al">⏰ <b data-no-i18n>${N(late.length)}</b> ${L('টি প্রশ্নের ২৪ ঘণ্টার বেশি উত্তর দেওয়া হয়নি — ক্রেতা অপেক্ষা করছেন','questions have waited over 24h without an answer')}</div>`:''}
    ${hot.length?`<div class="qa5-c"><h4>🔥 ${L('যে পণ্য নিয়ে বেশি প্রশ্ন (বর্ণনা আরও পরিষ্কার করুন)','Most-asked products (improve their description)')}</h4>${hot.map(r=>`<div class="qa5-h"><span data-no-i18n>${E(r.p.name)}</span><b data-no-i18n>${N(r.n)} ${L('প্রশ্ন','questions')}</b></div>`).join('')}</div>`:''}
    <div class="qa5-bar"><span>${[['all',L('সব','All')],['new',L('নতুন','New')],['done',L('উত্তর দেওয়া','Answered')],['hid',L('লুকানো','Hidden')]].map(([f,l])=>`<button class="qa5-ch${f===flt?' on':''}" data-f="${f}" onclick="qa5Filter('${f}')">${l}</button>`).join('')}</span><input type="search" placeholder="${L('প্রশ্ন/পণ্য খুঁজুন…','Search…')}" value="${E(qs)}" oninput="qa5Search(this.value)"><button class="btn btn-ghost btn-sm" onclick="qa5Print()">🖨️ FAQ</button></div>`;
    const cards=box.querySelector('.sa-cards,.as-cards');(cards||box.firstChild).insertAdjacentElement(cards?'afterend':'afterbegin',w);
  }
  const p=_asPages.find(x=>x.id==='qna');
  if(p){const o=p.render;p.render=function(box){const r=o.apply(this,arguments);try{panel(box);enhance(box);apply();}catch(e){console.error(e);}return r;};}
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},700);
})();
