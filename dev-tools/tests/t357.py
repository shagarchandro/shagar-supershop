from playwright.sync_api import sync_playwright
import json
SEED="""(()=>{try{
const u={id:'cuT1',name:'রহিম',phone:'01711111111',email:'',password:'secret1',addr:'ঢাকা',joinDate:new Date(Date.now()-40*864e5).toISOString()};
localStorage.setItem('ss_custUsers',JSON.stringify([u]));
}catch(e){}})()"""
def run(w,h,lang):
    with sync_playwright() as p:
        b=p.chromium.launch();ctx=b.new_context(viewport={'width':w,'height':h},service_workers='block')
        if lang=='en':ctx.add_init_script("localStorage.setItem('ss_lang','en')")
        pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto('http://localhost:8799/index.html');pg.wait_for_timeout(2500)
        r=pg.evaluate("""()=>{
          const u={id:'cuT1',name:'রহিম',phone:'01711111111',email:'',password:'secret1',addr:'ঢাকা',joinDate:new Date(Date.now()-40*864e5).toISOString()};
          DB.custUsers.push(u);currentCust=u;DB.loyalty.points[u.phone]=60;
          DB.sales.push({id:'S900',time:new Date().toISOString(),custPhone:u.phone,custName:u.name,total:900,dueAmount:400,paidAmount:500,items:[],status:'Delivered'});
          showMyProfile();
          const b=document.getElementById('modalBody');
          return {tabs:[...b.querySelectorAll('.mfy-tabs button')].map(x=>x.dataset.t),due:!!b.querySelector('.mwq-due'),rw:!!b.querySelector('.mwq-rw'),dlv:!!b.querySelector('.mwq-dlv')};}""")
        print('R:',lang,w,json.dumps(r,ensure_ascii=False))
        pg.click('.mfy-tabs button[data-t="rw"]');pg.wait_for_timeout(300)
        r=pg.evaluate("""()=>{const b=document.getElementById('modalBody');const vis=e=>e&&e.offsetParent!==null;
          return {rwVis:vis(b.querySelector('.mwq-pts')),code:(b.querySelector('.mwq-code')||{}).textContent,dueHidden:!vis(b.querySelector('.mwq-due')),dlvHidden:!vis(b.querySelector('.mwq-dlv')),ovHidden:!vis(b.querySelector('.pfx-ord')||b.querySelector('.pfx-sec'))}}""")
        print('R: rwtab',json.dumps(r,ensure_ascii=False))
        pg.screenshot(path='/tmp/preview-v315.png') if lang=='bn' and w>600 else None
        pg.click('.mfy-tabs button[data-t="info"]');pg.wait_for_timeout(200)
        pg.select_option('#mwqSlot','1');pg.select_option('#mwqPay','bKash');pg.fill('#mwqNote','গেটে কল দিন');pg.click('.mwq-dlv .mwq-btn');pg.wait_for_timeout(200)
        print('R: saved',pg.evaluate("JSON.stringify(DB.custUsers.find(u=>u.id==='cuT1').dlv)"))
        pg.evaluate("closeModal()")
        r=pg.evaluate("""()=>{try{buildCheckout();}catch(e){} fillCheckout();return {slot:(document.getElementById('chkSlot')||{}).value,note:(document.getElementById('chkNote')||{}).value,pay:(document.querySelector('input[name=chkPayR]:checked')||{}).value}}""")
        print('R: checkout',json.dumps(r,ensure_ascii=False))
        ov=pg.evaluate("document.documentElement.scrollWidth>innerWidth+1")
        print('R: overflow',ov,'errs',errs)
        b.close()
run(1366,800,'bn');run(390,800,'bn');run(390,800,'en')
