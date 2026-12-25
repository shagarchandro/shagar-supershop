from playwright.sync_api import sync_playwright
def login(pg):
    pg.evaluate("showAdminLogin()");pg.wait_for_timeout(500)
    pg.fill('#loginUser','admin');pg.fill('#loginPass','admin123');pg.click('#loginBtn');pg.wait_for_timeout(2500)
    pg.evaluate("window.pwLater&&pwLater();closeModal()");pg.wait_for_timeout(500)
with sync_playwright() as p:
    b=p.chromium.launch()
    for tag,w,h in [('d',1366,900),('m',390,844)]:
        ctx=b.new_context(viewport={'width':w,'height':h},service_workers='block')
        pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto('http://localhost:8799/index.html');pg.wait_for_timeout(2500);login(pg)
        pg.screenshot(path=f'/tmp/db_{tag}_1.png')
        H=pg.evaluate("document.querySelector('#page-dashboard').scrollHeight")
        print('R:',tag,'H',H,'errs',errs[:2])
        print('R:',tag,'blocks',pg.evaluate("[...document.querySelectorAll('#page-dashboard > *')].map(e=>(e.id||e.className).toString().slice(0,28)).join(' | ')"))
        pg.evaluate("document.querySelector('#page-dashboard').scrollIntoView();window.scrollTo(0,1000)");pg.wait_for_timeout(300)
        pg.screenshot(path=f'/tmp/db_{tag}_2.png')
        ctx.close()
    b.close()
