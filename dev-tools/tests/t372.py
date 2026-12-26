from playwright.sync_api import sync_playwright
import sys
errs=[];ok=True
def chk(n,c):
    global ok
    print(('PASS ' if c else 'FAIL ')+n)
    ok=ok and bool(c)
with sync_playwright() as p:
    b=p.chromium.launch()
    for vw,vh in((1280,820),(390,800)):
        pg=b.new_page(viewport={'width':vw,'height':vh})
        pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto('http://localhost:8799/index.html');pg.wait_for_timeout(2500)
        pid=pg.evaluate("(()=>{const p=DB.products.find(x=>x.stock>=5&&!(typeof hasVariants==='function'&&hasVariants(x)));return p&&p.id})()")
        pg.evaluate("localStorage.removeItem('ss_pvq_area')")
        pg.evaluate("(id)=>{cart.length=0;openProductQuickView(id)}",pid);pg.wait_for_timeout(700)
        chk(f'{vw} bar',pg.locator('#modalBox .pvq-bar').count()==1)
        chk(f'{vw} delivery card',pg.locator('#modalBox .pvq-dl').count()==1)
        pg.click('#modalBox .pvq-step button[data-d="1"]');pg.click('#modalBox .pvq-step button[data-d="1"]')
        chk(f'{vw} qty=3',pg.input_value('#modalBox .pvq-step input')=='3')
        if vw==1280:
            pg.screenshot(path='/tmp/shot334.png')
            pg.select_option('#pvqArea',index=1) if pg.locator('#pvqArea option').count()>1 else None
            chk('area saved',pg.evaluate("localStorage.getItem('ss_pvq_area')")in('0','1'))
        ov=pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
        chk(f'{vw} no overflow',ov)
        pg.click('#modalBox .pc-add');pg.wait_for_timeout(500)
        q=pg.evaluate("cart.reduce((s,i)=>s+(i.qty||0),0)")
        chk(f'{vw} added 3 (got {q})',q==3)
        pg.evaluate("(id)=>{cart.length=0;closeModal();openProductQuickView(id)}",pid);pg.wait_for_timeout(600)
        pg.click('#modalBox .pvq-step button[data-d="1"]')
        pg.click('#modalBox .pc-buy');pg.wait_for_timeout(900)
        q=pg.evaluate("cart.reduce((s,i)=>s+(i.qty||0),0)")
        chk(f'{vw} buy 2 (got {q})',q==2)
        pg.close()
    b.close()
chk('no page errors '+str(errs),not errs)
sys.exit(0 if ok else 1)
