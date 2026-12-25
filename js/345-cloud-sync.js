// v324 — Optional cloud sync (bring-your-own Supabase). Off by default; nothing leaves the browser until you connect.
// Table: ss_kv(shop, key, value text, updated_at). Access is gated by a secret "shop key" sent as the x-shop-key header (see SQL in the page).
(function(){
  'use strict';
  var en=function(){return window.LANG==='en';};
  var L=function(b,e){return en()?e:b;};
  var E=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  var CFG='ss_sync_cfg',META='ss_sync_meta',ST='ss_sync_state';
  var raw={get:Storage.prototype.getItem,set:Storage.prototype.setItem,rm:Storage.prototype.removeItem};
  var rd=function(k,d){try{var v=raw.get.call(localStorage,k);return v?JSON.parse(v):d;}catch(e){return d;}};
  var wr=function(k,v){try{raw.set.call(localStorage,k,JSON.stringify(v));}catch(e){}};
  // keys that must never leave this device
  var SKIP=/(^ss_(sync_|adminpass|void_pin|admin_meta|admin_email|admin_user|cust_sess|remember|lang|theme|dev$|dev_|ss_pw|pw_|seeded|dic_day|last_|cart|recent|sb|ui_|tour|splash|install|notifs?_seen|ss_sess))|_snap$|_hist$|sess|token|password/i;
  var allowed=function(k){return typeof k==='string'&&k.indexOf('ss_')===0&&!SKIP.test(k);};
  var cfg=function(){return rd(CFG,{});};
  var on=function(){var c=cfg();return !!(c.on&&c.url&&c.key&&c.shop);};
  var meta=function(){return rd(META,{});};
  var dirty={},timer=null,busy=false;
  var state=function(){return rd(ST,{});};
  var setState=function(o){var s=state();for(var k in o)s[k]=o[k];wr(ST,s);};
  function hdr(c){return {'apikey':c.key,'Authorization':'Bearer '+c.key,'x-shop-key':c.shop,'Content-Type':'application/json'};}
  function base(c){return String(c.url).replace(/\/+$/,'')+'/rest/v1/ss_kv';}
  function mark(k){
    if(!on()||!allowed(k)||window.__ssSyncApplying)return;
    var m=meta();m[k]=Date.now();wr(META,m);dirty[k]=1;
    clearTimeout(timer);timer=setTimeout(push,4000);
  }
  Storage.prototype.setItem=function(k,v){var same=false;if(this===localStorage)try{same=raw.get.call(this,k)===String(v);}catch(e){}var r=raw.set.apply(this,arguments);if(this===localStorage&&!same)try{mark(k);}catch(e){}return r;};
  Storage.prototype.removeItem=function(k){var r=raw.rm.apply(this,arguments);return r;};
  async function req(c,method,qs,body){
    var r=await fetch(base(c)+(qs||''),{method:method,headers:Object.assign(hdr(c),method==='POST'?{'Prefer':'resolution=merge-duplicates,return=minimal'}:{}),body:body?JSON.stringify(body):undefined});
    if(!r.ok){var t='';try{t=await r.text();}catch(e){}throw new Error(r.status+' '+t.slice(0,120));}
    return method==='GET'?r.json():null;
  }
  async function pushKeys(keys){
    var c=cfg(),m=meta(),rows=[],size=0;
    for(var i=0;i<keys.length;i++){
      var k=keys[i],v=raw.get.call(localStorage,k);if(v==null)continue;
      rows.push({shop:c.shop,key:k,value:v,updated_at:new Date(m[k]||Date.now()).toISOString()});
      size+=v.length;
      if(size>700000){await req(c,'POST','?on_conflict=shop,key',rows);rows=[];size=0;}
    }
    if(rows.length)await req(c,'POST','?on_conflict=shop,key',rows);
  }
  async function push(){
    if(busy||!on())return;var keys=Object.keys(dirty);if(!keys.length)return;
    busy=true;
    try{await pushKeys(keys);keys.forEach(function(k){delete dirty[k];});setState({last:Date.now(),err:'',pending:Object.keys(dirty).length});}
    catch(e){setState({err:String(e.message||e)});clearTimeout(timer);timer=setTimeout(push,30000);}
    busy=false;refresh();
  }
  window.syncPushAll=async function(){
    if(!on()){toast(L('আগে সংযোগ সেভ করুন','Save the connection first'),'warn');return;}
    var m=meta(),keys=[];
    for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(allowed(k)){keys.push(k);m[k]=m[k]||Date.now();}}
    wr(META,m);
    try{await pushKeys(keys);setState({last:Date.now(),err:'',pending:0,init:1});dirty={};toast(L('☁️ '+keys.length+'টি ডেটা ক্লাউডে পাঠানো হয়েছে','☁️ Sent '+keys.length+' items to the cloud'),'success');}
    catch(e){setState({err:String(e.message||e)});toast(L('পাঠানো যায়নি: ','Failed: ')+e.message,'danger');}
    refresh();
  };
  async function fetchRemote(){var c=cfg();return await req(c,'GET','?select=key,value,updated_at&shop=eq.'+encodeURIComponent(c.shop));}
  function applyRows(rows,force){
    var m=meta(),n=0;window.__ssSyncApplying=true;
    rows.forEach(function(r){
      if(!allowed(r.key))return;
      var rt=Date.parse(r.updated_at)||0;
      if(!force&&rt<=(m[r.key]||0))return;
      if(raw.get.call(localStorage,r.key)===r.value){m[r.key]=rt;return;}
      raw.set.call(localStorage,r.key,r.value);m[r.key]=rt;n++;
    });
    window.__ssSyncApplying=false;wr(META,m);return n;
  }
  window.syncPullAll=function(){
    if(!on()){toast(L('আগে সংযোগ সেভ করুন','Save the connection first'),'warn');return;}
    confirm2(L('এই ডিভাইসের ডেটা ক্লাউডের ডেটা দিয়ে বদলে যাবে। চালিয়ে যাবেন?','This device\'s data will be replaced by the cloud copy. Continue?'),async function(){
      try{var rows=await fetchRemote();var n=applyRows(rows,true);setState({last:Date.now(),err:'',init:1});
        toast(L('☁️ '+n+'টি ডেটা নামানো হয়েছে — রিলোড হচ্ছে','☁️ Pulled '+n+' items — reloading'),'success');setTimeout(function(){location.reload();},900);}
      catch(e){setState({err:String(e.message||e)});toast(L('নামানো যায়নি: ','Failed: ')+e.message,'danger');refresh();}
    },L('হ্যাঁ, নামান','Yes, pull'),'btn-danger');
  };
  window.syncTest=async function(){
    saveCfgFromForm(true);if(!on()){toast(L('URL, কী ও শপ কী দিন','Fill URL, key and shop key'),'warn');return;}
    try{var rows=await fetchRemote();setState({err:''});toast(L('✅ সংযোগ ঠিক আছে — ক্লাউডে '+rows.length+'টি ডেটা','✅ Connected — '+rows.length+' item(s) in the cloud'),'success');}
    catch(e){setState({err:String(e.message||e)});toast(L('❌ সংযোগ হয়নি: ','❌ Failed: ')+e.message,'danger');}
    refresh();
  };
  // later pulls: tell the user instead of reloading under their hands
  async function check(boot){
    if(!on()||!state().init)return;
    try{
      var rows=await fetchRemote(),m=meta(),newer=rows.filter(function(r){return allowed(r.key)&&(Date.parse(r.updated_at)||0)>(m[r.key]||0)&&raw.get.call(localStorage,r.key)!==r.value;});
      setState({chk:Date.now(),err:''});
      if(!newer.length){refresh();return;}
      var guard=+sessionStorage.getItem('ss_sync_boot')||0;
      if(boot&&Date.now()-guard>20000){applyRows(newer,false);sessionStorage.setItem('ss_sync_boot',String(Date.now()));location.reload();return;}
      banner(newer.length);
    }catch(e){setState({err:String(e.message||e)});refresh();}
  }
  function banner(n){
    if(document.getElementById('syncBanner'))return;
    var d=document.createElement('div');d.id='syncBanner';d.className='syq-banner';d.setAttribute('role','status');
    d.innerHTML='☁️ '+L('অন্য ডিভাইসে নতুন ডেটা এসেছে ('+n+'টি)','New data from another device ('+n+')')+' <button type="button" id="syncBannerBtn">'+L('এখন নিন','Load now')+'</button><button type="button" id="syncBannerX" aria-label="close">✕</button>';
    document.body.appendChild(d);
    document.getElementById('syncBannerBtn').onclick=async function(){try{applyRows(await fetchRemote(),false);}catch(e){}location.reload();};
    document.getElementById('syncBannerX').onclick=function(){d.remove();};
  }
  /* ---------- settings page ---------- */
  function genKey(){var a=new Uint8Array(16);crypto.getRandomValues(a);return Array.prototype.map.call(a,function(x){return ('0'+x.toString(16)).slice(-2);}).join('');}
  function saveCfgFromForm(quiet){
    var g=function(i){var e=document.getElementById(i);return e?e.value.trim():'';},c=cfg();
    if(document.getElementById('syqUrl')){c.url=g('syqUrl');c.key=g('syqKey');c.shop=g('syqShop');}
    c.on=!!(document.getElementById('syqOn')?document.getElementById('syqOn').checked:c.on);
    wr(CFG,c);if(!quiet)toast(L('সংযোগ সেভ হয়েছে','Saved'),'success');return c;
  }
  window.syncSave=function(){saveCfgFromForm();refresh();};
  window.syncGen=function(){var e=document.getElementById('syqShop');if(e)e.value=genKey();};
  var SQL="create table if not exists public.ss_kv (\n  shop text not null,\n  key text not null,\n  value text not null,\n  updated_at timestamptz not null default now(),\n  primary key (shop, key)\n);\nalter table public.ss_kv enable row level security;\ncreate policy \"shop key access\" on public.ss_kv\n  for all to anon\n  using (shop = (current_setting('request.headers', true)::json ->> 'x-shop-key'))\n  with check (shop = (current_setting('request.headers', true)::json ->> 'x-shop-key'));";
  window.syncCopySql=function(){try{navigator.clipboard.writeText(SQL).then(function(){toast(L('SQL কপি হয়েছে','SQL copied'),'success');});}catch(e){prompt('SQL',SQL);}};
  function ago(t){if(!t)return '—';var s=Math.round((Date.now()-t)/1000);return s<60?L('এইমাত্র','just now'):s<3600?Math.round(s/60)+L(' মিনিট আগে',' min ago'):Math.round(s/3600)+L(' ঘণ্টা আগে',' h ago');}
  function render(box){
    var c=cfg(),s=state(),pend=Object.keys(dirty).length;
    box.innerHTML='<div class="syq-wrap">'+
      '<div class="syq-card"><div class="syq-h"><b>☁️ '+L('ক্লাউড সিঙ্ক','Cloud sync')+'</b><span class="syq-pill '+(on()?(s.err?'bad':'ok'):'off')+'">'+(on()?(s.err?L('সমস্যা','Problem'):L('চালু','On')):L('বন্ধ','Off'))+'</span></div>'+
      '<p class="syq-p">'+L('আপনার নিজের Supabase প্রজেক্টে ডেটার কপি রাখে, যাতে একাধিক ডিভাইসে একই ডেটা চলে ও ফোন হারালেও ডেটা যায় না। না চালালে কিছুই বাইরে যায় না।','Keeps a copy of your data in your own Supabase project so several devices share it and a lost phone does not lose data. Nothing leaves the browser unless you turn it on.')+'</p>'+
      '<div class="syq-stats"><div><small>'+L('শেষ সিঙ্ক','Last sync')+'</small><b>'+ago(s.last)+'</b></div><div><small>'+L('অপেক্ষায়','Pending')+'</small><b>'+pend+'</b></div><div><small>'+L('শেষ যাচাই','Last check')+'</small><b>'+ago(s.chk)+'</b></div></div>'+
      (s.err?'<div class="syq-err" role="alert">⚠️ '+E(s.err)+'</div>':'')+'</div>'+
      '<div class="syq-card"><b>1. '+L('সংযোগ','Connection')+'</b>'+
      '<label>Supabase Project URL<input id="syqUrl" placeholder="https://xxxx.supabase.co" value="'+E(c.url||'')+'" autocomplete="off"></label>'+
      '<label>Anon public key<input id="syqKey" type="password" value="'+E(c.key||'')+'" autocomplete="off"></label>'+
      '<label>'+L('শপ কী (গোপন পাসফ্রেজ — সব ডিভাইসে একই)','Shop key (secret passphrase — same on every device)')+'<span class="syq-row"><input id="syqShop" value="'+E(c.shop||'')+'" autocomplete="off"><button type="button" class="syq-b" onclick="syncGen()">🎲 '+L('বানান','Generate')+'</button></span></label>'+
      '<label class="syq-chk"><input type="checkbox" id="syqOn" '+(c.on?'checked':'')+'> '+L('অটো-সিঙ্ক চালু','Auto-sync on')+'</label>'+
      '<div class="syq-row"><button type="button" class="syq-b pri" onclick="syncSave()">'+L('সেভ','Save')+'</button><button type="button" class="syq-b" onclick="syncTest()">🔌 '+L('সংযোগ পরীক্ষা','Test')+'</button></div></div>'+
      '<div class="syq-card"><b>2. '+L('ডেটাবেস প্রস্তুত করুন (একবার)','Prepare the database (once)')+'</b><p class="syq-p">'+L('Supabase → SQL Editor-এ এটি চালান। শপ কী না জানলে কেউ ডেটা পড়তে বা লিখতে পারবে না।','Run this in Supabase → SQL Editor. Without the shop key nobody can read or write the data.')+'</p><pre class="syq-sql" data-no-i18n>'+E(SQL)+'</pre><button type="button" class="syq-b" onclick="syncCopySql()">📋 '+L('SQL কপি','Copy SQL')+'</button></div>'+
      '<div class="syq-card"><b>3. '+L('প্রথমবার ডেটা মেলান','First-time data')+'</b><p class="syq-p">'+L('নতুন সেটআপে এই ডিভাইসের ডেটা ক্লাউডে পাঠান। দ্বিতীয় ডিভাইসে ক্লাউডের ডেটা নামান। এরপর পরিবর্তন নিজে থেকেই সিঙ্ক হবে।','On the first device send its data to the cloud. On a second device pull the cloud copy. After that changes sync automatically.')+'</p>'+
      '<div class="syq-row"><button type="button" class="syq-b pri" onclick="syncPushAll()">⬆️ '+L('এই ডিভাইস → ক্লাউড','This device → cloud')+'</button><button type="button" class="syq-b" onclick="syncPullAll()">⬇️ '+L('ক্লাউড → এই ডিভাইস','Cloud → this device')+'</button></div>'+
      '<small class="syq-p">'+L('মালিকের পাসওয়ার্ড, PIN ও লগইন সেশন সিঙ্ক হয় না। একই দিনে দুই ডিভাইসে একই তালিকা বদলালে শেষ সেভটি টিকে থাকে।','Owner password, PIN and login sessions are not synced. If two devices edit the same list, the latest save wins.')+'</small></div></div>';
  }
  function refresh(){try{if(document.getElementById('syqUrl'))asRender('cloudsync');}catch(e){}}
  asReg({id:'cloudsync',icon:'☁️',label:'ক্লাউড সিঙ্ক',title:'ক্লাউড সিঙ্ক',sub:'একাধিক ডিভাইসে একই ডেটা, নিজের Supabase-এ',after:'datahealth',staff:false,render:render});
  setTimeout(function(){check(true);},3500);
  setInterval(function(){if(!document.hidden)check(false);},90000);
  window.addEventListener('online',function(){push();});
})();
