from playwright.sync_api import sync_playwright
import json
SEED="""if(!localStorage.getItem('ss_seeded')){localStorage.setItem('ss_seeded','1');localStorage.setItem('ss_adminpass',JSON.stringify('MyOldPass9'));
  localStorage.setItem('ss_staff',JSON.stringify([{id:'st1',name:'রফিক',username:'rafiq',phone:'01700000001',role:'cashier',password:'staff777',active:true}]));}"""
def attempt(pg,u,pw):
    pg.goto('http://localhost:8799/index.html');pg.wait_for_timeout(1800)
    pg.evaluate("sessionStorage.clear()")
    pg.evaluate("showAdminLogin()");pg.wait_for_timeout(400)
    pg.fill('#loginUser',u);pg.fill('#loginPass',pw);pg.click('#loginBtn');pg.wait_for_timeout(1800)
    return pg.evaluate("!!sessionStorage.getItem('ss_admin_session')||!!sessionStorage.getItem('ss_staff_id')")
with sync_playwright() as p:
    b=p.chromium.launch()
    ctx=b.new_context(viewport={'width':1366,'height':800},service_workers='block');pg=ctx.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script(SEED)
    pg.goto('http://localhost:8799/index.html');pg.wait_for_timeout(2500)
    raw=pg.evaluate("[localStorage.getItem('ss_adminpass'),localStorage.getItem('ss_staff')]")
    print('R: migrated',raw[0].startswith('"h2:') and 'MyOldPass9' not in raw[0] and 'staff777' not in raw[1] and 'pwHash' in raw[1])
    print('R: sha',pg.evaluate("_phSha256('abc')")=='ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
    print('R: owner-old-pass',attempt(pg,'admin','MyOldPass9'))
    print('R: owner-wrong',not attempt(pg,'admin','nope1234'))
    print('R: owner-default-rejected',not attempt(pg,'admin','admin123'))
    print('R: staff-ok',attempt(pg,'rafiq','staff777'))
    print('R: staff-wrong',not attempt(pg,'rafiq','staff778'))
    # change owner password through the settings save hook
    pg.goto('http://localhost:8799/index.html');pg.wait_for_timeout(1800)
    pg.evaluate("DB.adminPass; save(KEYS.adminPass,'NewStrong#2026')")
    print('R: changed',pg.evaluate("[_phIsHash(DB.adminPass),_phAdmin('NewStrong#2026'),_phAdmin('MyOldPass9'),_phIsDefault()]"))
    print('R: strength-meta',pg.evaluate("_phStrengthStr()"))
    # new staff added with plain password gets hashed on save
    pg.evaluate("DB.staff.push({id:'st2',name:'নয়ন',username:'noyon',role:'cashier',password:'abc12345',active:true});save(KEYS.staff,DB.staff)")
    print('R: new-staff-hashed',pg.evaluate("!DB.staff[1].password&&_phStaff(DB.staff[1],'abc12345')&&!_phStaff(DB.staff[1],'x')"),'plain-in-ls','abc12345' in pg.evaluate("localStorage.getItem('ss_staff')"))
    # backup export contains no plain passwords
    bk=pg.evaluate("""()=>{let t='';const oc=HTMLAnchorElement.prototype.click;const ob=URL.createObjectURL;window.__b=null;URL.createObjectURL=function(x){window.__b=x;return ob.call(URL,x)};HTMLAnchorElement.prototype.click=function(){};try{exportAllData()}catch(e){};HTMLAnchorElement.prototype.click=oc;return window.__b?window.__b.text():null}""")
    txt=pg.evaluate("window.__b?window.__b.text():''") if bk is None else None
    s=(bk if isinstance(bk,str) else txt) or ''
    print('R: backup-size',len(s),'plain-leak',any(x in s for x in ('NewStrong#2026','staff777','abc12345','MyOldPass9')))
    print('R: errs',errs)
    b.close()
    # fresh install: default admin/admin123 works, hint shown
    ctx=b=None
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':1366,'height':800},service_workers='block');pg=ctx.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8799/index.html');pg.wait_for_timeout(2500)
    print('R: fresh-default-login',attempt(pg,'admin','admin123'))
    pg.evaluate("sessionStorage.clear();showAdminLogin()");pg.wait_for_timeout(400)
    print('R: hint-visible',pg.evaluate("!document.getElementById('loginHint').hidden"),'isDefault',pg.evaluate("_phIsDefault()"))
    print('R: errs',errs);b.close()
