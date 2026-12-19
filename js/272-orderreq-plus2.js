/* ══ অর্ডার অনুরোধ প্লাস ২ (v248): হিরো (সিদ্ধান্তের অগ্রগতি রিং), টাইল, ফিল্টারে সংখ্যা, ঠিকানা আগে/পরে তুলনা, কারণের উদ্ধৃতি, ক্রেতার অ্যাভাটার, অবস্থা-রঙিন কার্ড, মোবাইল ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  const M=v=>E(fmt(Math.round(v)).replace(/\.\d+$/,''));
  const K='ss_order_req';
  const hrs=(a,b)=>(new Date(b)-new Date(a))/36e5;
  const dur=h=>h<1?L('১ ঘণ্টারও কম','<1 h'):h<24?N(Math.round(h))+L(' ঘণ্টা',' h'):N(Math.round(h/24))+L(' দিন',' d');
  const ord=id=>(DB.orders||[]).find(o=>o.id===id);
  const when=d=>{const x=new Date(d);return isNaN(x)?'':x.toLocaleString(en()?'en-GB':'bn-BD',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});};
  const tile=(c,l,v,s)=>`<div class="ory-t ${c||''}"><small>${l}</small><b data-no-i18n>${v}</b><span data-no-i18n>${s||'&nbsp;'}</span></div>`;
  function data(){
    const all=_asLS(K,[]),pend=all.filter(x=>x.st==='pending'),done=all.filter(x=>x.st!=='pending'),ok=done.filter(x=>x.st==='ok');
    const late=pend.filter(x=>hrs(x.time,Date.now())>=6),dd=done.filter(x=>x.doneAt),avg=dd.length?dd.reduce((s,x)=>s+hrs(x.time,x.doneAt),0)/dd.length:null;
    const cancelOk=ok.filter(x=>x.type==='cancel'),val=cancelOk.reduce((a,x)=>a+((ord(x.oid)||{}).total||0),0);
    return {all,pend,done,ok,late,avg,cancelOk,val,pc:pend.filter(x=>x.type==='cancel').length,pa:pend.filter(x=>x.type!=='cancel').length,rate:all.length?Math.round(done.length/all.length*100):0};
  }
  function hero(box,D){
    const old=box.querySelector('.ory-hero');if(old)old.remove();
    const cls=D.late.length?'bad':D.pend.length?'warn':D.all.length?'ok':'idle';
    const pill=D.pend.length?(D.late.length?'⏰ ':'⏳ ')+L(N(D.pend.length)+'টি অনুরোধের সিদ্ধান্ত বাকি',D.pend.length+' requests need a decision'):D.all.length?'✔ '+L('সব অনুরোধের সিদ্ধান্ত হয়েছে','All requests decided'):'📝 '+L('কোনো অনুরোধ নেই','No requests');
    const big=D.late.length?L(N(D.late.length)+'টি অনুরোধ ৬ ঘণ্টার বেশি অপেক্ষায় — আগে এগুলো দেখুন।',D.late.length+' requests waited over 6 h — handle these first.'):D.pend.length?L('মঞ্জুর করলে অর্ডার বাতিল বা ঠিকানা সাথে সাথে বদলে যাবে।','Approving cancels the order or updates the address right away.'):L('ক্রেতা অর্ডার বাতিল বা ঠিকানা বদলের অনুরোধ করলে এখানে আসবে।','Cancel and address-change requests from customers appear here.');
    const h=document.createElement('div');h.className='ory-hero '+cls;
    h.innerHTML=`<div class="ory-main"><div class="ory-ring" style="--p:${D.rate}"><span>📝</span></div><div class="ory-tx"><span class="ory-pill">${pill}</span><div class="ory-big">${big}</div><div class="ory-act" id="ory-act"></div></div></div>
    <div class="ory-tiles">${tile(D.late.length?'bad':D.pend.length?'warn':'na',L('অপেক্ষায়','Pending'),N(D.pend.length),L('বাতিল ','cancel ')+N(D.pc)+L(' · ঠিকানা ',' · address ')+N(D.pa))
      +tile(D.done.length?'':'na',L('মঞ্জুরের হার','Approval rate'),D.done.length?N(Math.round(D.ok.length/D.done.length*100))+'%':'—',D.done.length?L('মঞ্জুর ','approved ')+N(D.ok.length)+L(' · নাকচ ',' · declined ')+N(D.done.length-D.ok.length):L('সিদ্ধান্ত হয়নি','none decided'))
      +tile(D.avg==null?'na':'',L('গড় সিদ্ধান্তের সময়','Avg. decision time'),D.avg==null?'—':dur(D.avg),L('অনুরোধ থেকে সিদ্ধান্ত','request to decision'))
      +tile(D.val?'bad':'na',L('বাতিল হওয়া অর্ডারের মূল্য','Cancelled order value'),M(D.val),N(D.cancelOk.length)+L('টি বাতিল মঞ্জুর',' cancels approved'))}</div>`;
    box.insertAdjacentElement('afterbegin',h);
    const act=h.querySelector('#ory-act');box.querySelectorAll('.or5-bar>.btn').forEach(b=>act.appendChild(b));
  }
  function filters(box,D){
    const m={all:D.all.length,pending:D.pend.length,cancel:D.all.filter(x=>x.type==='cancel').length,addr:D.all.filter(x=>x.type!=='cancel').length,done:D.done.length};
    box.querySelectorAll('.or5-ch').forEach(b=>{if(b.querySelector('.ory-n'))return;b.insertAdjacentHTML('beforeend',` <b class="ory-n" data-no-i18n>${N(m[b.dataset.f]||0)}</b>`);});
  }
  function cards(box,D){
    const ordered=[...D.pend,...D.done.slice(0,20)];
    [...box.querySelectorAll('#or5-list .po-card')].forEach((c,i)=>{
      const x=ordered[i];if(!x||c.dataset.ory)return;c.dataset.ory='1';const o=ord(x.oid),cancel=x.type==='cancel';
      const st=x.st==='pending'?(hrs(x.time,Date.now())>=6?'late':'pend'):x.st;c.classList.add('ory-c','ory-'+st,cancel?'ory-xc':'ory-xa');
      const nm=(x.cust||L('ক্রেতা','Customer')).trim(),p=c.querySelector(':scope>p');if(!p)return;
      const body=cancel?`<div class="ory-qt"><small>${L('বাতিলের কারণ','Reason')}</small>${x.reason?E(x.reason):`<i>${L('কারণ দেননি','No reason given')}</i>`}</div>`
        :`<div class="ory-cmp"><div class="ory-ad old"><small>${L('আগের ঠিকানা','Current address')}</small>${E((o&&(o.address||o.custAddr))||'—')}</div><span class="ory-arr" aria-hidden="true">➜</span><div class="ory-ad new"><small>${L('নতুন ঠিকানা','New address')}</small>${E(x.addr)}</div></div>`;
      p.outerHTML=`<div class="ory-who"><span class="ory-av" aria-hidden="true">${E(nm.charAt(0).toUpperCase())}</span><span class="ory-w"><b>${E(nm)}</b><small data-no-i18n>${E(x.phone||'')} · ${E(when(x.time))}</small></span>${x.doneAt?`<span class="ory-dn" data-no-i18n>${x.st==='ok'?'✔':'✕'} ${E(when(x.doneAt))}</span>`:''}</div>${body}`;
    });
  }
  const p=_asPages.find(x=>x.id==='orderreq');
  if(p){const o=p.render;p.render=function(box){box.classList.remove('ory-pg');const r=o.apply(this,arguments);
    try{box.classList.add('ory-pg');const D=data();hero(box,D);filters(box,D);cards(box,D);}catch(e){console.error(e);}return r;};}
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},900);
})();
