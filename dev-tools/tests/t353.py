exec(open('dev-tools/tests/aud3.py').read().split('with sync_playwright')[0])
from playwright.sync_api import sync_playwright
SEED="""(()=>{const P=DB.products[0];const D=n=>new Date(Date.now()-n*864e5-3600e3).toISOString();const m=localMonth(new Date());
DB.staff=(DB.staff||[]).filter(s=>s.id!=='stq1');DB.staff.push({id:'stq1',name:'সুমন স্টাফ',role:'cashier',phone:'01711223344',active:true,created:D(200),salary:12000,commissionPct:1,avatar:'🧑'});save(KEYS.staff,DB.staff);
const mk=(id,n,tot,ex)=>Object.assign({id,staffId:'stq1',staffName:'সুমন স্টাফ',custName:'ক',items:[{productId:P.id,name:P.name,qty:2,price:tot/2}],subtotal:tot,tax:0,discount:0,total:tot,paid:tot,paidAmount:tot,dueAmount:0,status:'Completed',time:D(n),type:'offline',payment:'Cash',dueHistory:[]},ex||{});
DB.sales=DB.sales.filter(s=>s.staffId!=='stq1').concat([mk('T-1',0,1000,{discount:100}),mk('T-2',1,2000),mk('T-3',2,1500,{refunded:true,refundAmount:300,refundTime:D(1)}),mk('T-4',3,500,{status:'Cancelled'}),mk('T-5',4,900),mk('T-6',5,1100),mk('T-7',40,700)]);save(KEYS.sales,DB.sales);
const tg=JSON.parse(localStorage.getItem('ss_staff_targets')||'{}');tg[m]=Object.assign(tg[m]||{},{'সুমন স্টাফ':8000});localStorage.setItem('ss_staff_targets',JSON.stringify(tg));
localStorage.setItem('ss_shifts',JSON.stringify([{id:'s1',who:'সুমন স্টাফ',open:D(3),close:D(2),openCash:100,closeCash:90,diff:-10},{id:'s2',who:'সুমন স্টাফ',open:D(6),close:D(5),openCash:100,closeCash:100,diff:0}]));
DB.leaves=(DB.leaves||[]).filter(l=>l.staffId!=='stq1');DB.leaves.unshift({id:'lvq',staffId:'stq1',staffName:'সুমন স্টাফ',type:'অসুস্থ',from:today(),to:today(),days:1,status:'approved'});
DB.actLog.unshift({icon:'🕒',title:'শিফট বন্ধ',detail:'ঠিক আছে',time:new Date().toISOString(),by:'সুমন স্টাফ'});
['ss_spq_info','ss_spq_rev'].forEach(k=>localStorage.removeItem(k));return 1})()"""
def run(w,h,tag,en):
    ctx=b.new_context(viewport={'width':w,'height':h},service_workers='block')
    if en: ctx.add_init_script("localStorage.setItem('ss_lang','en')")
    pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8799/index.html');pg.wait_for_timeout(2500);login(pg);pg.evaluate(SEED)
    pg.evaluate("showStaffProfile('stq1')");pg.wait_for_timeout(700)
    print('R:',tag,'sections',pg.locator('.spq-s').count(),'base kept',pg.locator('.sty-hero').count())
    print('R:',tag,'target',pg.inner_text('.spq-s >> nth=0').replace('\n',' ')[:120])
    print('R:',tag,'perf',pg.inner_text('.spq-s >> nth=1').replace('\n',' ')[:200])
    print('R:',tag,'shift',pg.evaluate("[...document.querySelectorAll('.spq-s h4')].map(h=>h.innerText.slice(0,14))"))
    pg.click('#spqSt button >> nth=3');pg.fill('#spqN','ভালো কাজ');pg.click('button[onclick="spqRevSave()"]');pg.wait_for_timeout(800)
    print('R:',tag,'review',pg.evaluate("JSON.parse(localStorage.getItem('ss_spq_rev')).length"),pg.locator('.spq-lg b').first.inner_text())
    pg.click('button[onclick="spqInfo()"]');pg.wait_for_timeout(400);pg.fill('#spA','ভাই');pg.fill('#spB','018');pg.fill('#spC','01711223344');pg.fill('#spE',(__import__('datetime').date.today()+__import__('datetime').timedelta(days=5)).replace(year=2000).isoformat() if False else '2000-12-29');pg.fill('#spF','বিশ্বস্ত');pg.click('button[onclick="spqInfoSave()"]');pg.wait_for_timeout(800)
    print('R:',tag,'info chips',pg.locator('.spq-in span').count(),pg.inner_text('.spq-in').replace('\n',' ')[:100],'note',pg.locator('.spq-nt').count(),'hero',pg.locator('.sty-hero').count())
    pg.evaluate("document.querySelectorAll('.toast').forEach(t=>t.remove())");pg.evaluate("document.querySelector('.spq-x').scrollIntoView()");pg.screenshot(path=f'/tmp/s33_{tag}.png')
    print('R:',tag,'ovf',pg.evaluate("document.documentElement.scrollWidth>innerWidth+2"),'errs',errs);ctx.close()
with sync_playwright() as p:
    b=p.chromium.launch();run(1366,900,'d',False);run(390,800,'m',False);run(390,800,'en',True)
