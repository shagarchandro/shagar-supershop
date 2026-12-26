from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    errs=[]
    for n,vp in (('d',{'width':1366,'height':700}),('t',{'width':820,'height':700}),('m',{'width':390,'height':760}),('s',{'width':320,'height':640})):
        ctx=b.new_context(viewport=vp,service_workers='block');pg=ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto('http://localhost:8799/index.html');pg.wait_for_timeout(2700)
        pg.evaluate("addToCart(DB.products.find(p=>p.stock>5&&!p.variants).id,true)");pg.wait_for_timeout(700)
        info=pg.evaluate("""(()=>{const q=s=>document.querySelector(s);const t=q('#topbar').getBoundingClientRect();const lg=q('#topbar .logo>span');
          return {h:Math.round(t.height),ovf:document.documentElement.scrollWidth>innerWidth,name:lg?lg.getBoundingClientRect().width>20:false,x:0,bump:q('#cartBtn').classList.contains('nvq-bump')}})()""")
        print('R:',n,info)
        pg.fill('#shopSearch','দুধ');pg.wait_for_timeout(300)
        print('R:',n,'clear-visible',pg.evaluate("document.querySelector('.nvq-clr').offsetWidth>0"))
        pg.click('.nvq-clr');pg.wait_for_timeout(300);print('R:',n,'cleared',pg.evaluate("document.getElementById('shopSearch').value===''"),pg.evaluate("document.querySelector('.nvq-clr').hidden"))
        pg.evaluate("document.activeElement.blur()")
        pg.screenshot(path=f'/tmp/nb_{n}.png',clip={'x':0,'y':0,'width':vp['width'],'height':170})
        if n=='m':
            pg.evaluate("document.body.style.minHeight='3000px';window.scrollTo(0,600)");pg.wait_for_timeout(500);pg.evaluate("window.scrollTo(0,900)");pg.wait_for_timeout(500)
            print('R: m compact',pg.evaluate("document.getElementById('topbar').classList.contains('nvq-compact')"),pg.evaluate("Math.round(document.getElementById('topbar').getBoundingClientRect().height)"),'solid',pg.evaluate("document.getElementById('topbar').classList.contains('nvq-solid')"))
            pg.screenshot(path='/tmp/nb_m2.png',clip={'x':0,'y':0,'width':390,'height':170})
            pg.evaluate("window.scrollTo(0,700)");pg.wait_for_timeout(500)
            print('R: m expand-on-up',pg.evaluate("!document.getElementById('topbar').classList.contains('nvq-compact')"))
        if n=='d':
            pg.evaluate("document.activeElement.blur();document.body.click()");pg.keyboard.press('/');pg.wait_for_timeout(200)
            print('R: slash-focus',pg.evaluate("document.activeElement.id"))
            pg.evaluate("toggleLang()");pg.wait_for_timeout(400);print('R: en-label',pg.evaluate("document.querySelector('#cartBtn .nl').textContent"),pg.evaluate("document.getElementById('cartBtn').getAttribute('aria-label')"))
        ctx.close()
    print('R: errs',errs)
    b.close()
