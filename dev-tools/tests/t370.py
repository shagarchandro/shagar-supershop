from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    for name,vp in (('d',{'width':1280,'height':720}),('m',{'width':390,'height':780})):
        ctx=b.new_context(viewport=vp,service_workers='block')
        if name=='d':
            ctx.add_init_script("localStorage.setItem('ss_settings',JSON.stringify({name:'আমার সুপারশপ',addr:'x',phone:'01700000000',tax:5,currency:'৳',logo:''}))")
        pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.route('**/js/2*.js',lambda r:(__import__('time').sleep(0.0),r.continue_()))
        pg.goto('http://localhost:8799/index.html',wait_until='commit')
        pg.wait_for_selector('#splashScreen',state='attached')
        pg.wait_for_timeout(450);pg.screenshot(path=f'/tmp/sp_{name}1.png')
        print('R:',name,'name',pg.evaluate("document.getElementById('splName').textContent"),'arc',pg.evaluate("document.getElementById('splArc').style.strokeDashoffset"))
        pg.wait_for_timeout(2600)
        print('R:',name,'hidden',pg.evaluate("getComputedStyle(document.getElementById('splashScreen')).display"),'arc-final',pg.evaluate("Math.round(parseFloat(document.getElementById('splArc').style.strokeDashoffset))"),'errs',errs)
        ctx.close()
    # slow hint
    ctx=b.new_context(viewport={'width':390,'height':780},service_workers='block');pg=ctx.new_page()
    pg.route('**/js/34-app-start.js',lambda r:r.abort())
    pg.goto('http://localhost:8799/index.html',wait_until='commit');pg.wait_for_timeout(7800)
    print('R: slow-hint',pg.evaluate("!document.getElementById('splSlow').hidden"));pg.screenshot(path='/tmp/sp_slow.png')
    b.close()
