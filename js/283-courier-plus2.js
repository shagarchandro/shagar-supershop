/* v260 — Courier / delivery tracking modal: summary strip, SLA chip, next-step & courier quick picks, live net calc */
(function(){
  'use strict';
  const o0=window.openCourierModal;if(typeof o0!=='function')return;
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=s=>en()?String(s):String(s).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
  const money=n=>'৳'+N(Math.round(n).toLocaleString('en-US'));
  const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const g=id=>document.getElementById(id);
  const num=v=>{const n=parseFloat(v);return isNaN(n)?0:n;};
  let oid='';
  function sla(o){
    const ex=o.courierExpected,td=localDate();
    if(o.courierStatus==='Delivered'||o.status==='Delivered')return['ok','✅ '+L('পৌঁছে গেছে','Delivered')];
    if(!ex){const d=Math.floor((Date.now()-new Date(o.date||o.createdAt||o.time||Date.now()))/864e5);return d>=3?['warn','⏱️ '+L('অর্ডারের ','Order is ')+N(d)+L(' দিন পেরিয়েছে',' days old')]:['idle','🗓️ '+L('সম্ভাব্য তারিখ দেওয়া হয়নি','No expected date')];}
    const d=Math.round((new Date(ex+'T00:00:00')-new Date(td+'T00:00:00'))/864e5);
    return d<0?['bad','⚠️ '+N(-d)+(d===-1?L(' দিন দেরি',' day late'):L(' দিন দেরি',' days late'))]:d===0?['warn','📍 '+L('আজ পৌঁছানোর কথা','Due today')]:d===1?['ok','🗓️ '+L('কাল পৌঁছাবে','Due tomorrow')]:['ok','🗓️ '+N(d)+L(' দিন বাকি',' days left')];
  }
  function build(){
    const o=DB.orders.find(x=>x.id===oid);const tr=document.querySelector('.modal .courier-status-track');
    if(!o||!tr||g('cryTop'))return;
    const items=(o.items||[]).reduce((a,i)=>a+(+i.qty||0),0),s=sla(o);
    const top=document.createElement('div');top.id='cryTop';top.className='cry-top';
    top.innerHTML='<div class="cry-sum"><div><small>'+L('অর্ডার','Order')+'</small><b data-no-i18n>#'+E(String(o.id).slice(-6))+'</b></div><div><small>'+L('পণ্য','Items')+'</small><b data-no-i18n>'+N(items)+'</b></div><div><small>'+L('মোট','Total')+'</small><b data-no-i18n>'+money(o.total||0)+'</b></div><div><small>'+L('পেমেন্ট','Payment')+'</small><b data-no-i18n>'+E(o.payMethod||'COD')+'</b></div></div><div class="cry-sla '+s[0]+'" data-no-i18n>'+E(s[1])+'</div>';
    tr.before(top);
    // next-step + courier chips
    const stSel=g('cr_status');
    if(stSel){
      const nx=document.createElement('div');nx.className='cry-qk';nx.id='cryNx';
      const upd=()=>{const i=COURIER_STAGES.indexOf(stSel.value),n=COURIER_STAGES[i+1];nx.innerHTML=n?'<button type="button" class="cry-btn" id="cryNext">'+COURIER_ICONS[n]+' '+L('পরের ধাপ: ','Next: ')+COURIER_LABELS[n]+'</button>':'<span class="cry-done">✅ '+L('শেষ ধাপ','Final stage')+'</span>';nx.dataset.n=n||'';};
      nx.addEventListener('click',e=>{if(e.target.closest('#cryNext')&&nx.dataset.n){stSel.value=nx.dataset.n;stSel.dispatchEvent(new Event('change'));}});
      stSel.addEventListener('change',upd);upd();
      stSel.closest('.form-group').appendChild(nx);
    }
    const cs=g('cr_service_sel');
    if(cs){
      const L2=dvList().slice(0,5),w=document.createElement('div');w.className='cry-qk';
      w.innerHTML=L2.map(c=>'<button type="button" class="cry-chip" data-n="'+E(c.n)+'">'+E(c.n)+'</button>').join('');
      cs.closest('.form-group').appendChild(w);
      const mark=()=>w.querySelectorAll('.cry-chip').forEach(b=>b.classList.toggle('on',b.dataset.n===cs.value));
      w.querySelectorAll('.cry-chip').forEach(b=>b.onclick=()=>{cs.value=b.dataset.n;if(typeof dvPick==='function')dvPick(b.dataset.n);const c=dvList().find(x=>x.n===b.dataset.n);const fee=g('cr_fee');if(c&&+c.c>0&&fee&&!num(fee.value)){fee.value=c.c;}mark();net();});
      cs.addEventListener('change',mark);mark();
    }
    // live net
    const cod=g('cr_cod');
    if(cod){
      const nb=document.createElement('div');nb.id='cryNet';nb.className='cry-net';nb.setAttribute('data-no-i18n','');
      cod.closest('.two-col').after(nb);
      ['cr_fee','cr_cod'].forEach(k=>g(k).addEventListener('input',net));net();
    }
  }
  function net(){
    const nb=g('cryNet');if(!nb)return;
    const fee=num(g('cr_fee').value),cod=num(g('cr_cod').value);
    if(!cod&&!fee){nb.innerHTML='<span>'+L('COD নেই — অগ্রিম পেমেন্ট','No COD — prepaid')+'</span>';nb.className='cry-net idle';return;}
    const n=cod-fee;
    nb.className='cry-net '+(n<0?'bad':'ok');
    nb.innerHTML='<span>'+L('কুরিয়ার থেকে পাবেন','You receive')+'</span><b>'+(n<0?'-':'')+money(Math.abs(n))+'</b><small>'+L('COD ','COD ')+money(cod)+' − '+L('চার্জ ','fee ')+money(fee)+'</small>';
  }
  window.openCourierModal=function(id){
    oid=id;const r=o0.apply(this,arguments);
    try{build();}catch(e){console.error(e);}
    return r;
  };
})();
