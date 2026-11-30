#!/bin/bash
# Runs every test/t*.js (jsdom logic tests) 6 at a time. Output: test/out/summary.txt ("DONE" = suite finished; any "exit=N" with N!=0 is a failure)
cd "$(dirname "$0")/.."
node scripts/assemble.js >/dev/null; mkdir -p test/out; rm -f test/out/summary.txt
run(){ t=$1; b=$(basename $t .js); timeout 150 node $t > test/out/$b.log 2>&1; echo "$b exit=$?" >> test/out/summary.txt; }
export -f run
ls test/t[0-9]*.js | xargs -P 6 -I{} bash -c 'run {}'
echo DONE >> test/out/summary.txt
grep -v "exit=0" test/out/summary.txt
