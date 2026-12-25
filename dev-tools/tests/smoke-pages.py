from playwright.sync_api import sync_playwright
PAGES="profit coupons purchase segments cashcount auditlog backupcenter takawords duereminder suppcal pricehist combos dailysum costfix rolematrix notifyme flashsale referral qna orderreq riders shifts expiry returns deadstock suppprice warranty delsched pricealert stockaudit salestarget staffrank reorderplan".split()
with sync_playwright() as p:
    b=p.chromium.launch()
    for name,vp,lang in [('m',(390,800),'bn'),('m-en',(390,800),'en'),('d',(1366,850),'bn')]:
        c=b.new_context(viewport={'width':vp[0],'height':vp[1]},service_workers='block');pg=c.new_page();errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and 'ERR_TUNNEL' not in m.text and 'Failed to load' not in m.text and errs.append(m.text))
        pg.add_init_script(f"localStorage.setItem('ss_lang','{lang}')")
        pg.goto('http://localhost:8799/');pg.wait_for_timeout(2000)
        pg.evaluate("showAdminLogin()");pg.fill('#loginUser','admin');pg.fill('#loginPass','admin123');pg.click('#loginBtn');pg.wait_for_timeout(2500)
        bad=[]
        for pid in PAGES:
            try:
                pg.evaluate(f"showPage('{pid}')");pg.wait_for_timeout(250)
                r=pg.evaluate(f"""()=>{{const e=document.getElementById('page-{pid}');if(!e)return 'missing';const vw=document.documentElement.clientWidth;return [document.documentElement.scrollWidth>vw+2?'overflowX':'',e.innerText.trim().length<5?'empty':''].filter(Boolean).join(',')}}""")
                if r:bad.append((pid,r))
            except Exception as ex:bad.append((pid,str(ex)[:60]))
        print(name,'issues',bad,'errors',errs[:4]);c.close()
    b.close()
