// v321 — Owner & staff passwords are stored salted+hashed (SHA-256, stretched), never as plain text.
// Old plain values are converted automatically at startup / on save. Backups now carry hashes, not passwords.
(function(){
  'use strict';
  var K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  function utf8(s){return unescape(encodeURIComponent(s));}
  function rotr(n,x){return (x>>>n)|(x<<(32-n));}
  function sha(str){
    var m=utf8(str),l=m.length,W=[],i,j,k;
    for(i=0;i<l;i++)W[i>>2]|=m.charCodeAt(i)<<(24-(i%4)*8);
    W[l>>2]|=0x80<<(24-(l%4)*8);
    var n=(((l+8)>>6)+1)*16;W[n-1]=l*8;for(i=0;i<n;i++)W[i]=W[i]|0;
    var H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19],w=new Array(64);
    for(j=0;j<n;j+=16){
      for(i=0;i<16;i++)w[i]=W[j+i];
      for(i=16;i<64;i++){
        var s0=rotr(7,w[i-15])^rotr(18,w[i-15])^(w[i-15]>>>3),s1=rotr(17,w[i-2])^rotr(19,w[i-2])^(w[i-2]>>>10);
        w[i]=(w[i-16]+s0+w[i-7]+s1)|0;
      }
      var a=H[0],b=H[1],c=H[2],d=H[3],e=H[4],f=H[5],g=H[6],h=H[7];
      for(i=0;i<64;i++){
        var S1=rotr(6,e)^rotr(11,e)^rotr(25,e),ch=(e&f)^(~e&g),t1=(h+S1+ch+K[i]+w[i])|0;
        var S0=rotr(2,a)^rotr(13,a)^rotr(22,a),mj=(a&b)^(a&c)^(b&c),t2=(S0+mj)|0;
        h=g;g=f;f=e;e=(d+t1)|0;d=c;c=b;b=a;a=(t1+t2)|0;
      }
      H[0]=(H[0]+a)|0;H[1]=(H[1]+b)|0;H[2]=(H[2]+c)|0;H[3]=(H[3]+d)|0;H[4]=(H[4]+e)|0;H[5]=(H[5]+f)|0;H[6]=(H[6]+g)|0;H[7]=(H[7]+h)|0;
    }
    return H.map(function(x){return ('00000000'+(x>>>0).toString(16)).slice(-8);}).join('');
  }
  var ROUNDS=2000,PFX='h2:';
  function stretch(p,salt){var h=sha(salt+'|'+p);for(var i=0;i<ROUNDS;i++)h=sha(h+salt+p);return h;}
  function salt(){try{return Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(8)),function(x){return ('0'+x.toString(16)).slice(-2);}).join('');}catch(e){return Math.random().toString(16).slice(2,18);}}
  function make(p){var s=salt();return PFX+s+':'+stretch(p,s);}
  function isHash(v){return typeof v==='string'&&v.indexOf(PFX)===0&&v.split(':').length===3;}
  function verify(stored,p){if(!isHash(stored))return false;var a=stored.split(':');return stretch(p,a[1])===a[2];}
  window._phSha256=sha;window._phMake=make;window._phVerify=verify;window._phIsHash=isHash;

  /* ---- owner password ---- */
  function mask(p){var m=String(p).replace(/[a-z]/g,'a').replace(/[A-Z]/g,'A').replace(/\d/g,'1').replace(/[^aA1]/g,'!');
    if(/^(admin|password|123456|qwerty|12345678)/i.test(p))m='aaaa'; return m;}
  function setMeta(plain,hash){try{localStorage.setItem('ss_admin_meta',JSON.stringify({h:hash,m:mask(plain)}));}catch(e){}}
  window._phAdmin=function(p){
    var s=DB.adminPass;
    if(isHash(s))return verify(s,p);
    if(p===s){try{save(KEYS.adminPass,p);}catch(e){}return true;}
    return false;
  };
  window._phIsDefault=function(){var s=DB.adminPass;return isHash(s)?verify(s,'admin123'):s==='admin123';};
  window._phStrengthStr=function(){
    var s=DB.adminPass;if(!isHash(s))return s;
    try{var m=JSON.parse(localStorage.getItem('ss_admin_meta')||'null');if(m&&m.h===s)return m.m;}catch(e){}
    return 'Aa1!Aa1!Aa1!'; // unknown (restored from backup) – do not nag
  };
  window._phPin=function(e){
    var s=DB.voidPin;if(!s)return false;
    if(isHash(s))return verify(s,e);
    if(e===s){try{save(KEYS.voidPin,e);}catch(x){}return true;}
    return false;
  };
  /* ---- staff ---- */
  window._phStaff=function(u,p){
    if(u.pwHash)return verify(u.pwHash,p);
    if(u.password!==undefined&&u.password!==null&&u.password!==''){
      if(u.password===p){try{save(KEYS.staff,DB.staff);}catch(e){}return true;}
      return false;
    }
    return false;
  };
  /* ---- storage hooks ---- */
  var os=window.save;
  window.save=function(key,val){
    try{
      if(key===KEYS.adminPass&&typeof val==='string'&&val&&!isHash(val)){
        var h=make(val);setMeta(val,h);DB.adminPass=h;val=h;
      }else if(key===KEYS.voidPin&&typeof val==='string'&&val&&!isHash(val)){
        var hp=make(val);DB.voidPin=hp;val=hp;
      }else if(key===KEYS.staff&&Array.isArray(val)){
        val.forEach(function(s){if(s&&s.password){s.pwHash=make(String(s.password));delete s.password;}});
      }else if(key===KEYS.custUsers&&Array.isArray(val)&&typeof _auSetPass==='function'){
        var pend=val.filter(function(u){return u&&u.password;});
        if(pend.length)Promise.all(pend.map(function(u){return _auSetPass(u,u.password);})).then(function(){try{os.call(window,KEYS.custUsers,val);}catch(e){}});
      }
    }catch(e){console.error(e);}
    return os.apply(this,arguments.length>2?[key,val].concat([].slice.call(arguments,2)):[key,val]);
  };
  /* ---- one-time migration of stored plain values ---- */
  function migrate(){
    try{
      if(!isHash(DB.adminPass))save(KEYS.adminPass,DB.adminPass);
      if(DB.voidPin&&!isHash(DB.voidPin))save(KEYS.voidPin,DB.voidPin);
      if((DB.staff||[]).some(function(s){return s&&s.password;}))save(KEYS.staff,DB.staff);
      if((DB.custUsers||[]).some(function(u){return u&&u.password;}))save(KEYS.custUsers,DB.custUsers);
    }catch(e){console.error(e);}
  }
  migrate();
})();
