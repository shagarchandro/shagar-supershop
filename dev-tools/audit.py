"""সব inline হ্যান্ডলারের ফাংশন আছে কি না, আর সব পেজ খুলে JS error আছে কি না যাচাই। ব্যবহার: python3 ../tools/audit.py"""
import re,glob,sys
from playwright.sync_api import sync_playwright
src=open('index.html').read()+''.join(open(f).read() for f in sorted(glob.glob('js/*.js')))
pat=re.compile(r"""on(?:click|change|input|keydown|keyup|submit|blur|focus|dblclick)\s*=\s*\\?["']\s*(?:if\([^)]*\)\s*)?(?:event\.stopPropagation\(\);\s*)?(?:[\w.$]+\s*&&\s*)?([A-Za-z_$][\w$]*)\s*\(""")
names=sorted(set(pat.findall(src)))
SKIP={'if','return','function','event','this','window','document','confirm','alert','prompt','setTimeout','Number','parseInt','String','Math','typeof','closeModal2'}
names=[n for n in names if n not in SKIP]
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':1366,'height':900},service_workers='block');pg=ctx.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
    pg.goto('http://localhost:8799/index.html');pg.wait_for_timeout(1500)
    pg.evaluate("showAdminLogin()");pg.fill('#loginUser','admin');pg.fill('#loginPass','admin123');pg.click('#loginBtn');pg.wait_for_timeout(2500)
    miss=[n for n in names if not pg.evaluate(f"typeof window['{n}']==='function'||typeof {n}==='function'")]
    print('R:handlers',len(names),'missing',miss)
    pages=pg.evaluate("[...document.querySelectorAll('.page')].map(p=>p.id.replace('page-',''))")
    bad=[]
    for pid in pages:
        n0=len(errs)
        try:pg.evaluate(f"showPage('{pid}')");pg.wait_for_timeout(350)
        except Exception as e:bad.append(pid+':exc')
        if len(errs)>n0:bad.append(pid+':'+errs[-1])
    print('R:pages',len(pages),'errors',bad)
    print('R:allerrs',errs[:5])
    b.close()
