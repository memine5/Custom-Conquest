#!/usr/bin/env node
// Runs the jsdom logic tests (test/t*.js) in parallel against the freshly assembled game.
//   npm test                 all tests
//   npm test -- t38 t50      only the named tests (t38 also matches t38.js; "t6" does not match t66)
// Logs go to test/out/<name>.log. Exit code 0 = all pass. Flaky t38 is retried once.
const fs = require('fs'), path = require('path'), os = require('os');
const { spawn, spawnSync } = require('child_process');
const root = path.resolve(__dirname, '..');
process.chdir(root);

const asm = spawnSync('node', ['scripts/assemble.js'], { encoding: 'utf8' });
if (asm.status) { console.error(asm.stdout + asm.stderr); process.exit(1); }
if (fs.existsSync('scripts/lint.js')) {
  const lint = spawnSync('node', ['scripts/lint.js'], { encoding: 'utf8' });
  if (lint.status) { console.error(lint.stdout + lint.stderr); process.exit(1); }
}

const want = process.argv.slice(2).map(s => s.replace(/\.js$/, '').replace(/^test\//, ''));
let tests = fs.readdirSync('test').filter(f => /^t\d.*\.js$/.test(f)).map(f => f.slice(0, -3));
tests.sort((a, b) => parseInt(a.slice(1)) - parseInt(b.slice(1)) || a.localeCompare(b));
if (want.length) {
  const missing = want.filter(w => !tests.includes(w));
  if (missing.length) { console.error('No such test: ' + missing.join(', ')); process.exit(2); }
  tests = tests.filter(t => want.includes(t));
}
fs.mkdirSync('test/out', { recursive: true });
const FLAKY = new Set(['t38']);

function run(name) {
  return new Promise(resolve => {
    const log = fs.createWriteStream(`test/out/${name}.log`);
    const p = spawn('node', [`test/${name}.js`], { stdio: ['ignore', 'pipe', 'pipe'] });
    const timer = setTimeout(() => p.kill('SIGKILL'), 150000);
    p.stdout.pipe(log, { end: false }); p.stderr.pipe(log, { end: false });
    p.on('close', code => { clearTimeout(timer); log.end(); resolve(code); });
  });
}
async function runOne(name) {
  let code = await run(name), retried = false;
  if (code && FLAKY.has(name)) { retried = true; code = await run(name); }
  return { name, code, retried };
}

(async () => {
  const t0 = Date.now(), results = [], queue = tests.slice();
  const workers = Math.max(6, os.cpus().length);
  await Promise.all(Array.from({ length: Math.min(workers, queue.length) }, async () => {
    while (queue.length) results.push(await runOne(queue.shift()));
  }));
  const failed = results.filter(r => r.code).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
  const secs = ((Date.now() - t0) / 1000).toFixed(0);
  for (const r of failed) {
    const lines = fs.readFileSync(`test/out/${r.name}.log`, 'utf8').split('\n');
    const bad = lines.filter(l => /FAIL|Error/.test(l)).slice(0, 5);
    console.log(`FAIL ${r.name} (exit ${r.code}) -> test/out/${r.name}.log`);
    for (const l of (bad.length ? bad : lines.slice(-5))) console.log('   ' + l.slice(0, 200));
  }
  const flaky = results.filter(r => r.retried && !r.code).map(r => r.name);
  if (flaky.length) console.log(`(retried and passed: ${flaky.join(', ')})`);
  console.log(failed.length ? `${failed.length} of ${results.length} tests FAILED (${secs}s)` : `ALL ${results.length} TESTS PASS (${secs}s)`);
  process.exit(failed.length ? 1 : 0);
})();
