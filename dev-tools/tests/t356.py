exec(open('dev-tools/tests/aud3.py').read().split('with sync_playwright')[0])
from playwright.sync_api import sync_playwright
SEED="""(()=>{const now=Date.now(),D=n=>now-n*864e5;
const rec=(id,n,c,d,by)=>({id,t:D(n),evt:'x',fn:'x',by,items:[{c,d,idx:0}]});
localStorage.setItem('ss_recycle',JSON.stringify([rec('rbA',1,'sales',{id:'S-9',custName:'রনি',total:4500},'রাফি'),rec('rbB',2,'expenses',{id:'E-1',title:'ভাড়া',amount:1200,date:today()},'রাফি'),rec('rbC',27,'products',{id:'p-x',name:'টেস্ট পণ্য'},'admin'),rec('rbD',5,'orders',{id:'O-5',custName:'সুমি',total:800},'নীলা')]));
['ss_rbq_keep','ss_rbq_nt'].forEach(k=>localStorage.removeItem(k));
const A=[];for(let i=0;i<1300;i++)A.push({icon:i%7===0?'⚠️':'📝',title:i%7===0?'পণ্যের দাম পরিবর্তন':'বিক্রয় যোগ',detail:'item '+i,time:new Date(now-i*6e4*30).toISOString(),by:i%3?'admin':'রাফি'});
DB.actLog=A;save(KEYS.actLog,DB.actLog);return 1})()"""
def run(w,h,tag,en):
    ctx=b.new_context(viewport={'width':w,'height':h},service_workers='block',accept_downloads=True)
    if en: ctx.add_init_script("localStorage.setItem('ss_lang','en')")
    pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8799/index.html');pg.wait_for_timeout(2500);login(pg);pg.evaluate(SEED)
    pg.evaluate("admGo('recyclebin')");pg.wait_for_timeout(1300)
    print('R:',tag,'rows',pg.locator('#as-recyclebin .rb-r').count(),'pin btns',pg.locator('.rbq-pb').count(),'value',pg.inner_text('.rbq-v').replace('\n',' ')[:150])
    pg.locator('.rbq-pb').first.click();pg.wait_for_timeout(1300)
    print('R:',tag,'kept',pg.evaluate("JSON.parse(localStorage.getItem('ss_rbq_keep')).length"),'kept section',pg.locator('.rbq-k .rbq-i').count(),'locked rows',pg.locator('.rb-r.rbq-p').count())
    # expire the pinned item in bin and ensure kept restore works
    pg.evaluate("(()=>{const a=JSON.parse(localStorage.getItem('ss_recycle')).filter(r=>r.id!=='rbA');localStorage.setItem('ss_recycle',JSON.stringify(a))})()")
    n0=pg.evaluate("DB.sales.length");pg.click('.rbq-k button[onclick^="rbqRestoreKept"]');pg.wait_for_timeout(900)
    print('R:',tag,'restored sale',pg.evaluate("DB.sales.length")-n0,'kept left',pg.evaluate("JSON.parse(localStorage.getItem('ss_rbq_keep')).length"),'bin left',pg.evaluate("JSON.parse(localStorage.getItem('ss_recycle')).length"))
    pg.evaluate("showPage('activity')");pg.wait_for_timeout(1000)
    print('R:',tag,'cap bar',pg.locator('#lgqBar').count(),pg.inner_text('#lgqBar .lgq-c').replace('\n',' ')[:120])
    pg.click('button[onclick="lgqDigest()"]');pg.wait_for_timeout(400);print('R:',tag,'digest',pg.inner_text('#modalBody .ds-msg').replace('\n',' | ')[:160]);pg.click('button[onclick="lgqDigest(\'yest\')"]');pg.wait_for_timeout(300);print('R:',tag,'yest ok',pg.locator('#lgqRaw').count());pg.evaluate("closeModal()")
    n=pg.evaluate("DB.actLog.length")
    with pg.expect_download() as d:
        pg.click('button[onclick="lgqArchive()"]');pg.wait_for_timeout(300);pg.click('#cfOk')
    print('R:',tag,'download',d.value.suggested_filename,'log',n,'->',pg.evaluate("DB.actLog.length"))
    pg.wait_for_timeout(500);pg.evaluate("document.querySelectorAll('.toast').forEach(t=>t.remove())");pg.screenshot(path=f'/tmp/s36_{tag}.png')
    pg.evaluate("admGo('recyclebin')");pg.wait_for_timeout(1000);pg.screenshot(path=f'/tmp/s36_{tag}_b.png')
    print('R:',tag,'ovf',pg.evaluate("document.documentElement.scrollWidth>innerWidth+2"),'errs',errs);ctx.close()
with sync_playwright() as p:
    b=p.chromium.launch();run(1366,900,'d',False);run(390,800,'m',False);run(390,800,'en',True)
