exec(open('dev-tools/tests/aud3.py').read().split('with sync_playwright')[0])
from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h in ((1366,800),(390,800)):
        ctx=b.new_context(viewport={'width':w,'height':h},service_workers='block');pg=ctx.new_page()
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.add_init_script("localStorage.setItem('ss_void_pin',JSON.stringify('4321'))")
        pg.goto('http://localhost:8799/index.html');pg.wait_for_timeout(2500);login(pg);pg.wait_for_timeout(500)
        print('R:',w,'pin-hashed',pg.evaluate("_phIsHash(DB.voidPin)&&!localStorage.getItem('ss_void_pin').includes('4321')"),
              'pin-check',pg.evaluate("[_phPin('4321'),_phPin('0000')]"))
        r=pg.evaluate("""()=>{
          DB.products[0].stock=-3;DB.products[1].barcode='111';DB.products[2].barcode='111';
          DB.sales.push({id:'DUP1',time:new Date().toISOString(),total:10,items:[{productId:'ghost',name:'পুরোনো পণ্য',qty:1,price:10}]});
          DB.sales.push({id:'DUP1',time:new Date().toISOString(),total:10,items:[]});
          return dicRun().map(x=>x.id)}""")
        print('R: issues',r)
        pg.evaluate("showPage('datahealth')");pg.wait_for_timeout(800)
        print('R: card',pg.evaluate("!!document.querySelector('.dic-card')&&document.querySelector('.dic-card').offsetParent!==null"),pg.evaluate("document.querySelectorAll('.dic-r').length"))
        pg.evaluate("dicFixNeg()");pg.wait_for_timeout(300)
        print('R: fixed',pg.evaluate("DB.products.every(p=>p.stock>=0)"))
        # daily alert
        pg.evaluate("localStorage.removeItem('ss_dic_day');DB.products[3].stock=-1;")
        n0=pg.evaluate("_notifs.length");pg.evaluate("(function(){var f=window.dicRun;})()")
        pg.evaluate("document.dispatchEvent(new Event('visibilitychange'))");pg.wait_for_timeout(2200)
        print('R: notif',pg.evaluate("_notifs.length")>n0)
        pg.evaluate("showPage('pos',document.querySelector(\"[onclick*=\\\"showPage('pos'\\\"]\"))");pg.wait_for_timeout(600)
        print('R: memberbtn',pg.evaluate("!!document.getElementById('memberScanBtn')"))
        print('R: ovf',pg.evaluate("document.documentElement.scrollWidth>innerWidth+1"),'errs',errs)
        ctx.close()
    b.close()
