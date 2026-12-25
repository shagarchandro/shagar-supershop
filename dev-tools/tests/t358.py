exec(open('dev-tools/tests/aud3.py').read().split('with sync_playwright')[0])
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    for name,w,h in (('d',1366,800),('t',820,900),('m',390,800),('m320',320,640)):
        ctx=b.new_context(viewport={'width':w,'height':h},service_workers='block');pg=ctx.new_page()
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto('http://localhost:8799/index.html');pg.wait_for_timeout(2500);login(pg);pg.wait_for_timeout(800)
        if w<=768:
            pg.evaluate("toggleSidebar()");pg.wait_for_timeout(500)
            ov=pg.evaluate("[document.getElementById('sidebarOverlay').classList.contains('show'),document.documentElement.style.overflow]")
            lo=pg.evaluate("(()=>{const b=document.querySelector('#sidebarProfile button[onclick*=_doLogout]');return b?getComputedStyle(b).display:'none'})()")
            cl=pg.evaluate("(()=>{const r=document.getElementById('sbxClose').getBoundingClientRect();return [r.right<=300,r.width>=34]})()")
            pg.keyboard.press('Escape');pg.wait_for_timeout(500)
            print('R:',name,'open',ov,'logoutBtn',lo,'close',cl,'afterEsc',pg.evaluate("[document.getElementById('sidebarOverlay').classList.contains('show'),document.documentElement.style.overflow]"))
        else:
            print('R:',name,pg.evaluate("[document.body.classList.contains('side-rail'),(document.querySelector('#sidebar .sidebar-item')||{}).title]"))
        print('R:',name,'errs',errs,'ovf',pg.evaluate("document.documentElement.scrollWidth>innerWidth+1"))
        ctx.close()
    b.close()
