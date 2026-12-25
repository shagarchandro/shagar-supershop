#!/bin/bash
# Regression runner. Usage: dev-tools/run-all.sh   (run from project root; needs python3 + playwright)
# Starts a local server on :8799 (if none), runs every dev-tools/tests/t*.py and prints PASS/FAIL per test.
cd "$(dirname "$0")/.." || exit 1
pgrep -f "http.server 8799" >/dev/null || (setsid nohup python3 -m http.server 8799 -d . >/dev/null 2>&1 &); sleep 1.5
fail=0
for t in dev-tools/tests/t3*.py; do
  out=$(timeout 150 python3 "$t" 2>&1); rc=$?
  if [ $rc -ne 0 ] || echo "$out" | grep -qE "Traceback|pageerror|errs \[['\"A-Za-z]|ovf True|overflow True"; then
    echo "FAIL $t"; echo "$out" | grep -E "Traceback|Error|errs|ovf" | head -3; fail=1
  else echo "PASS $t"; fi
done
# smoke: every page loads without JS errors (desktop/mobile/EN) + no horizontal overflow at 320/390
out=$(timeout 200 python3 dev-tools/tests/smoke-pages.py 2>&1)
if echo "$out" | grep -E "issues \[.+\]|errors \[.+\]" >/dev/null; then echo "FAIL smoke-pages"; fail=1; else echo "PASS smoke-pages"; fi
for v in 320x640 390x800; do
  out=$(timeout 200 python3 dev-tools/tests/smoke-responsive.py $v 2>&1)
  if echo "$out" | grep -q "bad=0"; then echo "PASS smoke-responsive $v"; else echo "FAIL smoke-responsive $v"; echo "$out" | grep "bad=" ; fail=1; fi
done
exit $fail
