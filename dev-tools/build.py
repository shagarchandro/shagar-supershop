#!/usr/bin/env python3
"""Production build: bundles+minifies all js/css into 2 files and writes a deployable site to OUT.
Usage: python3 dev-tools/build.py [OUT=dist]
Needs: node + `npm i terser clean-css` (set NODE_PATH to its node_modules if installed elsewhere)."""
import re, sys, os, shutil, subprocess, json, hashlib, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / 'dist').resolve()
html = (ROOT / 'index.html').read_text()
css_tags = re.findall(r'<link rel="stylesheet" href="(css/[^"]+)">', html)
js_tags = re.findall(r'<script src="(js/[^"]+)"></script>', html)
print('css', len(css_tags), 'js', len(js_tags))
if OUT.exists(): shutil.rmtree(OUT)
OUT.mkdir(parents=True)
# ---- concat
css = '\n'.join((ROOT / f).read_text() for f in css_tags)
js = '\n;\n'.join((ROOT / f).read_text() for f in js_tags)
(OUT / '_all.css').write_text(css); (OUT / '_all.js').write_text(js)
node = r'''
const fs=require('fs');const T=require('terser');const C=require('clean-css');
(async()=>{
 const o=process.argv[2];
 const r=await T.minify(fs.readFileSync(o+'/_all.js','utf8'),{compress:{passes:1,drop_console:false},mangle:true,format:{comments:false}});
 if(r.error)throw r.error;fs.writeFileSync(o+'/app.js',r.code);
 const c=new C({level:1}).minify(fs.readFileSync(o+'/_all.css','utf8'));
 if(c.errors.length)console.error(c.errors);fs.writeFileSync(o+'/app.css',c.styles);
})().catch(e=>{console.error(e);process.exit(1)});
'''
(OUT / '_b.js').write_text(node)
subprocess.check_call(['node', str(OUT / '_b.js'), str(OUT)], env=dict(os.environ))
jsd, cssd = (OUT / 'app.js').read_bytes(), (OUT / 'app.css').read_bytes()
jh, ch = hashlib.md5(jsd).hexdigest()[:8], hashlib.md5(cssd).hexdigest()[:8]
(OUT / 'app.js').rename(OUT / f'app.{jh}.js'); (OUT / 'app.css').rename(OUT / f'app.{ch}.css')
for f in ('_all.css', '_all.js', '_b.js'): (OUT / f).unlink()
# ---- html
first = True
def rep_css(m):
    global first
    if first: first = False; return f'<link rel="stylesheet" href="app.{ch}.css">'
    return ''
html2 = re.sub(r'<link rel="stylesheet" href="css/[^"]+">\n?', rep_css, html)
first = True
def rep_js(m):
    global first
    if first: first = False; return f'<script src="app.{jh}.js"></script>'
    return ''
# keep the English-dictionary loader (inline) ahead of the bundle
html2 = re.sub(r'<script src="js/[^"]+"></script>\n?', rep_js, html2)
en_inline = re.search(r'<script>try\{if\(localStorage\.getItem\(\'ss_lang\'\)===\'en\'\).*?</script>\n?', html2)
if en_inline:
    s = en_inline.group(0); html2 = html2.replace(s, '')
    html2 = html2.replace(f'<script src="app.{jh}.js"></script>', s + f'<script src="app.{jh}.js"></script>')
# preload css early
html2 = html2.replace('<link rel="stylesheet" href="app.', f'<link rel="preload" as="script" href="app.{jh}.js"><link rel="stylesheet" href="app.', 1)
(OUT / 'index.html').write_text(html2)
# ---- sw
sw = (ROOT / 'sw.js').read_text()
m = re.search(r'const ASSETS=\[(.*?)\n\];', sw, re.S)
items = re.findall(r'"([^"]+)"', m.group(1))
keep = [i for i in items if not (i.startswith('js/') or i.startswith('css/'))]
keep = [i for i in keep if i != 'index.html'] + ['index.html', f'app.{ch}.css', f'app.{jh}.js', 'js/41-i18n-en.js']
sw2 = sw.replace(m.group(0), 'const ASSETS=' + json.dumps(keep, indent=1) + ';')
sw2 = re.sub(r"const CACHE='(supershop-v\d+)'", lambda x: f"const CACHE='{x.group(1)}-{jh}'", sw2, count=1)
(OUT / 'sw.js').write_text(sw2)
# ---- static files
for d in ('icons', 'vendor'): shutil.copytree(ROOT / d, OUT / d)
(OUT / 'js').mkdir(); shutil.copy(ROOT / 'js/41-i18n-en.js', OUT / 'js/41-i18n-en.js')
for f in ('manifest.webmanifest', 'offline.html'): shutil.copy(ROOT / f, OUT / f)
for f in ROOT.iterdir():
    if f.is_file() and f.suffix in ('.json', '.txt', '.xml', '.ico') and f.name not in ('package.json',): shutil.copy(f, OUT / f.name)
tot = sum(p.stat().st_size for p in (OUT).glob('app.*'))
print('bundle KB', tot // 1024, 'js', len(jsd) // 1024, 'css', len(cssd) // 1024)
