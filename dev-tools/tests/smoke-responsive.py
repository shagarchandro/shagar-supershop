import sys,json
from playwright.sync_api import sync_playwright
VPS=[(320,640),(360,740),(390,800),(430,900),(600,900),(768,1024),(820,1180),(1024,768),(1280,800),(1536,864),(1920,1080),(2560,1300)]
if len(sys.argv)>1: VPS=[tuple(map(int,a.split('x'))) for a in sys.argv[1:]]
JS_OFF="""(sel)=>{const root=sel?document.querySelector(sel):document.body;const vw=document.documentElement.clientWidth;const out=[];
 const clipped=e=>{let p=e.parentElement;while(p&&p!==document.body){const cs=getComputedStyle(p);if(/(auto|scroll|hidden|clip)/.test(cs.overflowX)&&p.getBoundingClientRect().width<=vw+1)return true;p=p.parentElement;}return false;};
 root.querySelectorAll('*').forEach(e=>{const r=e.getBoundingClientRect();if(r.width<1||r.height<1)return;const cs=getComputedStyle(e);if(cs.position==='fixed'||cs.visibility==='hidden'||cs.display==='none')return;
  if(r.right>vw+1&&!clipped(e)){out.push((e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\\s+/).slice(0,2).join('.'):'')+':'+Math.round(r.right-vw)));}});
 return {sw:document.documentElement.scrollWidth,vw,off:[...new Set(out)].slice(0,6)};}"""
with sync_playwright() as p:
    b=p.chromium.launch()
    for (w,h) in VPS:
        c=b.new_context(viewport={'width':w,'height':h},service_workers='block');pg=c.new_page()
        pg.goto('http://localhost:8799/');pg.wait_for_timeout(2200)
        res={}
        # storefront
        r=pg.evaluate(JS_OFF,None)
        if r['sw']>r['vw']+1 or r['off']: res['store-home']=r
        pg.evaluate("showAdminLogin()");pg.fill('#loginUser','admin');pg.fill('#loginPass','admin123');pg.click('#loginBtn');pg.wait_for_timeout(2500)
        ids=pg.evaluate("[...new Set([...document.querySelectorAll('.page')].map(e=>e.id.replace(/^page-/,'')).concat((typeof _asPages!=='undefined'?_asPages:[]).map(x=>x.id)))]")
        for pid in ids:
            try:
                pg.evaluate(f"showPage('{pid}')");pg.wait_for_timeout(200)
                r=pg.evaluate(JS_OFF,f'#page-{pid}')
                if r['sw']>r['vw']+1 or r['off']: res[pid]=r
            except Exception as ex: res[pid]={'err':str(ex)[:50]}
        print(f'== {w}x{h}: pages={len(ids)} bad={len(res)}')
        for k,v in res.items(): print('  ',k,v.get('sw'),'/',v.get('vw'),v.get('off') or v.get('err'))
        c.close()
    b.close()
