/* v259 — Storefront footer: live open/closed status, shop stats chips, copy buttons */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=s=>en()?String(s):String(s).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
  const dg=s=>String(s).replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d));
  function toMin(pre,h,m){
    h=+h;m=+(m||0);pre=(pre||'').toLowerCase();
    if(pre==='সকাল'||pre==='am'){if(h===12)h=0;}
    else if(pre==='দুপুর'){if(h<4)h+=12;}
    else if(pre==='বিকেল'||pre==='সন্ধ্যা'||pre==='pm'){if(h<12)h+=12;}
    else if(pre==='রাত'){if(h<12&&h>=6)h+=12;else if(h===12)h=24;}
    return h*60+m;
  }
  function parse(txt){
    const t=dg(txt||'');
    const re=/(সকাল|দুপুর|বিকেল|সন্ধ্যা|রাত|am|pm)?\s*(\d{1,2})(?::(\d{2}))?\s*(?:টা|টায়|am|pm)?/gi;
    const out=[];let m;
    while((m=re.exec(t))&&out.length<2){
      let pre=m[1];if(!pre){const x=/\b(am|pm)\b/i.exec(t.slice(m.index,m.index+m[0].length+3));if(x)pre=x[1];}
      out.push(toMin(pre,m[2],m[3]));
    }
    if(out.length<2||isNaN(out[0])||isNaN(out[1]))return null;
    if(out[1]<=out[0])out[1]+=1440;
    return out;
  }
  const fmt=min=>{const h=Math.floor(min/60)%24,m=min%60;return N(((h+11)%12)+1)+(m?':'+N(String(m).padStart(2,'0')):'')+(h>=12?' PM':' AM');};
  function status(){
    const li=document.getElementById('footerHours');if(!li||li.hidden)return;
    const v=li.querySelector('.ft-val');if(!v)return;
    const p=parse((DB.settings&&DB.settings.hours)||'সকাল ৯টা — রাত ১০টা');let chip=li.querySelector('.fty-st');
    if(!p){if(chip)chip.remove();return;}
    const d=new Date();let now=d.getHours()*60+d.getMinutes();
    let open=now>=p[0]&&now<p[1];if(!open&&now+1440>=p[0]&&now+1440<p[1]){open=true;}
    if(!chip){chip=document.createElement('span');chip.className='fty-st';chip.setAttribute('data-no-i18n','');v.parentNode.appendChild(chip);}
    chip.className='fty-st '+(open?'on':'off');
    chip.textContent=open?'● '+L('এখন খোলা — বন্ধ হবে ','Open now — closes ')+fmt(p[1]%1440):'● '+L('এখন বন্ধ — খুলবে ','Closed — opens ')+fmt(p[0]%1440);
  }
  function stats(){
    const about=document.querySelector('#siteFooter .footer-about');if(!about)return;
    let box=document.getElementById('ftyStats');
    if(!box){box=document.createElement('div');box.id='ftyStats';box.className='fty-stats';box.setAttribute('data-no-i18n','');const d=document.getElementById('footerDesc');d.after(box);}
    const P=shopProducts(),off=P.filter(_off).length,C=shopCats().length;
    const rv=(DB.reviews||[]).filter(r=>r.approved!==false&&r.status!=='pending'&&r.rating);
    const avg=rv.length?(rv.reduce((a,r)=>a+(+r.rating||0),0)/rv.length):0;
    const it=[['📦',P.length,L('পণ্য','products')],['🗂️',C,L('ক্যাটাগরি','categories')]];
    if(off)it.push(['🏷️',off,L('অফার','offers')]);
    if(avg)it.push(['⭐',N(avg.toFixed(1)),L('রেটিং','rating')]);
    box.innerHTML=it.map(([i,n,l])=>'<span><i>'+i+'</i><b>'+(typeof n==='number'?N(n):n)+'</b> '+l+'</span>').join('');
  }
  window.ftyCopy=function(txt,btn){
    const done=()=>{toast(L('কপি হয়েছে ✅','Copied ✅'),'success');if(btn){btn.classList.add('ok');setTimeout(()=>btn.classList.remove('ok'),1200);}};
    try{navigator.clipboard.writeText(txt).then(done,()=>toast(txt,'info'));}catch(e){toast(txt,'info');}
  };
  function copies(){
    [['footerPhone'],['footerEmail']].forEach(([id])=>{
      const li=document.getElementById(id);if(!li||li.hidden||li.querySelector('.fty-cp'))return;
      const v=li.querySelector('.ft-val');const txt=(v&&v.textContent||'').trim();if(!txt)return;
      const b=document.createElement('button');b.type='button';b.className='fty-cp';b.title=L('কপি করুন','Copy');b.setAttribute('aria-label',L('কপি করুন','Copy'));b.textContent='⧉';
      b.onclick=()=>ftyCopy(txt,b);li.appendChild(b);
    });
  }
  function run(){try{status();stats();copies();}catch(e){console.error(e);}}
  const rs=window.renderShop;
  if(typeof rs==='function')window.renderShop=function(){const r=rs.apply(this,arguments);run();return r;};
  document.addEventListener('DOMContentLoaded',()=>setTimeout(run,50));
  setTimeout(run,800);
  setInterval(()=>{if(!document.hidden)status();},60000);
})();
