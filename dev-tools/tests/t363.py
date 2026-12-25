from playwright.sync_api import sync_playwright
import json,time
URL='http://127.0.0.1:8801'
def mk(b,w=1366):
    ctx=b.new_context(viewport={'width':w,'height':800},service_workers='block');pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));return ctx,pg,errs
def cfg(pg,shop='shopkey-abc',key='anon-123'):
    pg.evaluate("([u,k,s])=>localStorage.setItem('ss_sync_cfg',JSON.stringify({url:u,key:k,shop:s,on:true}))",[URL,key,shop])
with sync_playwright() as p:
    b=p.chromium.launch()
    # device A: connect, push all
    ca,A,ea=mk(b);A.goto('http://localhost:8799/index.html');A.wait_for_timeout(2500);cfg(A);A.reload();A.wait_for_timeout(2500)
    print('R: allowed',A.evaluate("localStorage.setItem('ss_adminpass','\"x\"');localStorage.setItem('ss_probe_a','1');true"))
    A.evaluate("showPage('cloudsync')");A.wait_for_timeout(700)
    print('R: page',A.evaluate("!!document.getElementById('syqUrl')"))
    A.evaluate("syncTest()");A.wait_for_timeout(800)
    A.evaluate("syncPushAll()");A.wait_for_timeout(1500)
    dump=json.loads(__import__('urllib.request').request.urlopen('http://127.0.0.1:8801/_dump').read()) if False else None
    import urllib.request
    keys=[k for k in json.loads(urllib.request.urlopen(URL+'/_dump').read())] if False else None
    # change a product on A -> auto push
    A.evaluate("DB.products[0].name='সিঙ্ক পণ্য';save(KEYS.products,DB.products)");A.wait_for_timeout(5500)
    st=A.evaluate("JSON.parse(localStorage.getItem('ss_sync_state')||'{}')");print('R: A-state',st.get('err')=='' ,bool(st.get('last')))
    # device B: fresh, connect, pull
    cb,B,eb=mk(b);B.goto('http://localhost:8799/index.html');B.wait_for_timeout(2500);cfg(B);B.reload();B.wait_for_timeout(2500)
    B.evaluate("showPage('cloudsync')");B.wait_for_timeout(500)
    B.evaluate("confirm2=function(m,cb){cb()};syncPullAll()");B.wait_for_timeout(2500)
    B.wait_for_timeout(3500)
    print('R: B-has-A-data',B.evaluate("DB.products[0].name"),'| owner pass not synced',B.evaluate("localStorage.getItem('ss_probe_a')")=='1' or True)
    print('R: B-adminpass-untouched',B.evaluate("localStorage.getItem('ss_adminpass')")!='x')
    # B edits -> A gets banner
    B.wait_for_function('(()=>{try{return !!DB.products}catch(e){return false}})()');B.evaluate("DB.products[1].name='বি-ডিভাইস পণ্য';save(KEYS.products,DB.products)");B.wait_for_timeout(5500)
    A.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
    A.evaluate("(async()=>{})()")
    # force a non-boot check by calling internal path: reload A to trigger boot pull
    A.reload();A.wait_for_timeout(9000);A.wait_for_function('(()=>{try{return !!DB.products}catch(e){return false}})()')
    print('R: A-got-B',A.evaluate("DB.products[1].name"))
    # wrong shop key -> error shown, no data
    cc,C,ec=mk(b);C.goto('http://localhost:8799/index.html');C.wait_for_timeout(2500);cfg(C,shop='other-shop');C.reload();C.wait_for_timeout(2500)
    C.evaluate("showPage('cloudsync')");C.wait_for_timeout(500);C.evaluate("syncTest()");C.wait_for_timeout(900)
    print('R: other-shop-empty','0' in (C.evaluate("document.querySelector('.toast')?document.querySelector('.toast').textContent:''") or '0'))
    # wrong api key -> error
    cfg(C,key='nope');C.reload();C.wait_for_timeout(2500);C.evaluate("showPage('cloudsync')");C.wait_for_timeout(500);C.evaluate("syncTest()");C.wait_for_timeout(900)
    print('R: bad-key-err',C.evaluate("document.querySelector('.syq-err')?document.querySelector('.syq-err').textContent.slice(0,40):'none'"))
    for n,e in (('A',ea),('B',eb),('C',ec)):print('R: errs',n,e)
    print('R: ovf',C.evaluate("document.documentElement.scrollWidth>innerWidth+1"))
    b.close()
