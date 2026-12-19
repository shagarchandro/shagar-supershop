/* ══ ক্রেতার প্রশ্ন প্লাস ২ (v247): হিরো (উত্তরের হার রিং), টাইল, ফিল্টারে সংখ্যা, প্রশ্ন/উত্তর চ্যাট-বাবল, অ্যাভাটার, অবস্থা-রঙিন কার্ড, মোবাইল ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  const hrs=x=>(Date.now()-new Date(x.time))/36e5;
  const dur=h=>h<1?L('১ ঘণ্টারও কম','<1 h'):h<24?N(Math.round(h))+L(' ঘণ্টা',' h'):N(Math.round(h/24))+L(' দিন',' d');
  const prod=id=>DB.products.find(p=>p.id===id);
  const tile=(c,l,v,s)=>`<div class="qay-t ${c||''}"><small>${l}</small><b data-no-i18n>${v}</b><span data-no-i18n>${s||'&nbsp;'}</span></div>`;
  const when=d=>{const x=new Date(d);return isNaN(x)?'':x.toLocaleString(en()?'en-GB':'bn-BD',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});};
  function data(){
    const all=_asLS('ss_qna',[]),un=all.filter(x=>!x.a&&!x.hidden),late=un.filter(x=>hrs(x)>=24),ans=all.filter(x=>x.a);
    const at=all.filter(x=>x.a&&x.aTime),avg=at.length?at.reduce((s,x)=>s+(new Date(x.aTime)-new Date(x.time))/36e5,0)/at.length:null;
    const oldest=un.reduce((m,x)=>Math.max(m,hrs(x)),0);
    return {all,un,late,ans,avg,oldest,rate:all.length?Math.round(ans.length/all.length*100):0,hid:all.filter(x=>x.hidden).length,done:all.filter(x=>x.a&&!x.hidden).length};
  }
  function hero(box,D){
    const old=box.querySelector('.qay-hero');if(old)old.remove();
    const cls=D.late.length?'bad':D.un.length?'warn':D.all.length?'ok':'idle';
    const pill=D.un.length?(D.late.length?'⏰ ':'❓ ')+L(N(D.un.length)+'টি প্রশ্নের উত্তর বাকি',D.un.length+' awaiting reply'):D.all.length?'✔ '+L('সব প্রশ্নের উত্তর দেওয়া হয়েছে','All questions answered'):'❓ '+L('এখনো কেউ প্রশ্ন করেনি','No questions yet');
    const big=D.late.length?L(N(D.late.length)+'টি প্রশ্ন ২৪ ঘণ্টার বেশি অপেক্ষায় — আগে এগুলোর উত্তর দিন।',D.late.length+' questions waited over 24 h — answer these first.'):D.un.length?L('নতুন প্রশ্ন এসেছে। দ্রুত উত্তর দিলে ক্রেতা অর্ডারের দিকে এগোন।','New questions arrived. Quick replies help customers order.'):D.all.length?L('উত্তর পণ্যের পেজে ক্রেতাদের দেখায়।','Answers show on the product page.'):L('ক্রেতারা পণ্যের পেজ থেকে প্রশ্ন করলে এখানে আসবে।','Questions from product pages appear here.');
    const h=document.createElement('div');h.className='qay-hero '+cls;
    h.innerHTML=`<div class="qay-main"><div class="qay-ring" style="--p:${D.rate}"><span>❓</span></div><div class="qay-tx"><span class="qay-pill">${pill}</span><div class="qay-big">${big}</div><div class="qay-act" id="qay-act"></div></div></div>
    <div class="qay-tiles">${tile(D.late.length?'bad':D.un.length?'warn':'na',L('উত্তরের অপেক্ষায়','Awaiting reply'),N(D.un.length),D.late.length?N(D.late.length)+L('টি ২৪ ঘণ্টার বেশি',' over 24 h'):L('কোনোটি দেরি নয়','none late'))
      +tile(D.ans.length?'':'na',L('উত্তর দেওয়া','Answered'),N(D.ans.length),L('উত্তরের হার ','answer rate ')+N(D.rate)+'%')
      +tile(D.avg==null?'na':'',L('গড় উত্তরের সময়','Avg. response'),D.avg==null?'—':dur(D.avg),D.avg==null?L('উত্তর দেওয়া হয়নি','no replies yet'):L('প্রশ্ন থেকে উত্তর পর্যন্ত','question to reply'))
      +tile(D.un.length&&D.oldest>=24?'warn':'na',L('সবচেয়ে পুরনো অপেক্ষা','Longest waiting'),D.un.length?dur(D.oldest):'—',L('মোট প্রশ্ন ','total ')+N(D.all.length))}</div>`;
    box.insertAdjacentElement('afterbegin',h);
    const act=h.querySelector('#qay-act');box.querySelectorAll('.qa5-bar .btn').forEach(b=>act.appendChild(b));
  }
  function filters(box,D){
    const m={all:D.all.length,new:D.un.length,done:D.done,hid:D.hid};
    box.querySelectorAll('.qa5-ch').forEach(b=>{if(b.querySelector('.qay-n'))return;b.insertAdjacentHTML('beforeend',` <b class="qay-n" data-no-i18n>${N(m[b.dataset.f]||0)}</b>`);});
  }
  function cards(box,D){
    const un=D.un,done=D.all.filter(x=>x.a||x.hidden).slice(0,30),ordered=[...un,...done];
    [...box.querySelectorAll('#qa5-list .po-card')].forEach((c,i)=>{
      const x=ordered[i];if(!x||c.dataset.qay)return;c.dataset.qay='1';
      const st=x.hidden?'hid':x.a?'done':(hrs(x)>=24?'late':'new');c.classList.add('qay-c','qay-'+st);
      const ps=[...c.querySelectorAll(':scope>p')],nm=(x.name||L('ক্রেতা','Customer')).trim();
      if(ps[0])ps[0].outerHTML=`<div class="qay-q"><span class="qay-av" aria-hidden="true">${E(nm.charAt(0).toUpperCase())}</span><div class="qay-bub"><div class="qay-who"><b>${E(nm)}</b><small data-no-i18n>${E(when(x.time))}</small></div><div class="qay-tx2">${E(x.q)}</div></div></div>`;
      if(ps[1]&&x.a)ps[1].outerHTML=`<div class="qay-r"><div class="qay-bub r"><div class="qay-who"><b>${L('আপনার উত্তর','Your reply')}${x.by?' · '+E(x.by):''}</b>${x.aTime?`<small data-no-i18n>${E(when(x.aTime))}</small>`:''}</div><div class="qay-tx2">${E(x.a)}</div></div><span class="qay-av s" aria-hidden="true">✓</span></div>`;
    });
  }
  const p=_asPages.find(x=>x.id==='qna');
  if(p){const o=p.render;p.render=function(box){box.classList.remove('qay-pg');const r=o.apply(this,arguments);
    try{box.classList.add('qay-pg');const D=data();hero(box,D);filters(box,D);cards(box,D);}catch(e){console.error(e);}return r;};}
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},900);
})();
