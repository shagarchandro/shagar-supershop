from playwright.sync_api import sync_playwright
import json
def run(w,h,lang,shot=None):
    with sync_playwright() as p:
        b=p.chromium.launch();ctx=b.new_context(viewport={'width':w,'height':h},service_workers='block')
        if lang=='en':ctx.add_init_script("localStorage.setItem('ss_lang','en')")
        pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto('http://localhost:8799/index.html');pg.wait_for_timeout(2500)
        r=pg.evaluate("""()=>{const u={id:'cuT1',name:'রহিম উদ্দিন',phone:'01711111111',email:'',password:'secret1',addr:'ঢাকা',joinDate:new Date(Date.now()-400*864e5).toISOString()};
          DB.custUsers.push(u);currentCust=u;DB.loyalty.points[u.phone]=160;
          const p0=DB.products[0]||{id:'p1',name:'চাল',category:'মুদি'};
          [1,2,3].forEach(i=>DB.orders.push({id:'O10'+i,time:new Date(Date.now()-i*9*864e5).toISOString(),custPhone:u.phone,custName:u.name,total:2000*i,onlineDisc:50,status:'Delivered',items:[{productId:p0.id,id:p0.id,name:p0.name,qty:2,price:100}]}));
          showMyProfile();const b=document.getElementById('modalBody');
          return {card:!!b.querySelector('.mcq-card'),qr:!!b.querySelector('.mcq-qr'),ins:!!b.querySelector('.mcq-ins'),lad:b.querySelectorAll('.mcq-lv').length,tiles:b.querySelectorAll('.mcq-grid>div').length}}""")
        print('R:',lang,w,json.dumps(r,ensure_ascii=False))
        vis=lambda s:pg.evaluate("s=>{const e=document.querySelector(s);return !!e&&e.offsetParent!==null}",s)
        print('R: ov-ins',vis('.mcq-ins'),'card-hidden',not vis('.mcq-card'))
        pg.click('.mfy-tabs button[data-t="rw"]');pg.wait_for_timeout(300)
        print('R: rw-card',vis('.mcq-card'),'lad',vis('.mcq-lad'),'ins-hidden',not vis('.mcq-ins'))
        pg.evaluate("document.querySelectorAll('.modal,.modal-body,#modalBody').forEach(e=>e.scrollTop=0)")
        if shot:pg.screenshot(path=shot)
        pg.click('.mcq-btn');pg.wait_for_timeout(300)
        print('R: big',pg.evaluate("!!document.querySelector('.mcq-card.big .mcq-qr')"))
        print('R: ovf',pg.evaluate("document.documentElement.scrollWidth>innerWidth+1"),'errs',errs)
        b.close()
run(1366,860,'bn','/tmp/preview-v319.png');run(390,800,'bn','/tmp/m319.png');run(390,800,'en')
