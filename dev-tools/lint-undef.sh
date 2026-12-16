#!/bin/bash
# সব JS (index.html-এর ক্রমে) জুড়ে একটি ফাইল বানিয়ে ESLint no-undef চালায়: কোথাও অজানা ফাংশন/ভেরিয়েবল ডাকা হচ্ছে কি না ধরে।
# ব্যবহার: bash dev-tools/lint-undef.sh   (Node + npm লাগবে)
set -e
T=$(mktemp -d); cd "$(dirname "$0")/.."
python3 - "$T" <<'PY'
import re,sys
h=open('index.html').read();o=''
for s in re.findall(r'<script src="(js/[^"]+)"',h):o+=open(s).read()+'\n'
open(sys.argv[1]+'/all.js','w').write(o)
PY
cd "$T"; npm init -y >/dev/null; npm i eslint@8 >/dev/null 2>&1
echo '{"root":true,"env":{"browser":true,"es2022":true},"parserOptions":{"ecmaVersion":2022},"rules":{"no-undef":"error"}}' > rc.json
npx eslint --no-eslintrc -c rc.json all.js -f unix | grep "no-undef" > res.txt || true
python3 - <<'PY'
import re
src=open('all.js').read();names=set()
for l in open('res.txt'):
    m=re.search(r"'([^']+)' is not defined",l)
    if m:names.add(m.group(1))
# window.X= ... দিয়ে পরে সংজ্ঞায়িত নামগুলো বাদ
real=sorted(n for n in names if not re.search(r"window\.%s\s*="%re.escape(n),src))
print('সত্যিই অসংজ্ঞায়িত:',real or 'কিছু নেই')
PY
