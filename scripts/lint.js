#!/usr/bin/env node
// Guard rails for the single-scope game script (everything in src/js/ shares ONE function scope, so a second
// declaration of a name silently replaces the first). Checks, on the concatenation of the main script parts:
//   1. syntax errors, reported as <module>:<line> instead of a line in a 1 MB blob
//   2. top-level names declared more than the allowed number of times (scripts/lint-allow.json)
//   3. a side compared with 9 or 10 directly (`u.owner === 9`): 9 is the neutral side only and the god of Corruption is CRS, so new code
//      asks neut(u), noSeat(o) or CRS. The lines that mean neutral units on purpose are counted per module in scripts/lint-sides.json
// Usage: node scripts/lint.js [--update]   (--update rewrites the allow-list to the current state; review the diff!)
const fs = require('fs'), path = require('path'), acorn = require('acorn');
const root = path.resolve(__dirname, '..'), src = path.join(root, 'src');
const manifest = JSON.parse(fs.readFileSync(path.join(src, 'manifest.json'), 'utf8'));
const files = manifest.filter(p => p.files).flatMap(p => p.files);   // main script modules, in order
const parts = [];
let code = '';
for (const f of files) { const t = fs.readFileSync(path.join(src, f), 'utf8'); parts.push({ f, start: code.length, t }); code += t; }
const locate = pos => { let p = parts[0]; for (const q of parts) if (q.start <= pos) p = q; return { file: p.f, line: p.t.slice(0, pos - p.start).split('\n').length }; };

let ast;
try { ast = acorn.parse(code, { ecmaVersion: 'latest', locations: false }); }
catch (e) { const l = locate(e.pos); console.error(`lint: syntax error in src/${l.file}:${l.line}: ${e.message.replace(/ \(\d+:\d+\)$/, '')}`); process.exit(1); }

for (const p of manifest.filter(p => p.engine)) {
  try { acorn.parse(`(function () {\n${[].concat(p.engine).map(f => { const [file, end] = f.split('|'), t = fs.readFileSync(path.join(root, file), 'utf8'); return end ? t.slice(0, t.indexOf(end)) : t; }).join('\n')}\nreturn { ${p.gives} };\n})`, { ecmaVersion: 'latest' }); }
  catch (e) { console.error(`lint: syntax error in ${p.engine}:${e.loc.line - 1}: ${e.message}`); process.exit(1); }
}
const iife = ast.body[0].expression.callee.body.body;   // statements inside (function(){ ... })()
const seen = {};
const add = (name, node) => (seen[name] = seen[name] || []).push(locate(node.start));
for (const s of iife) {
  if (s.type === 'FunctionDeclaration') add(s.id.name, s);
  else if (s.type === 'VariableDeclaration') for (const d of s.declarations) if (d.id.type === 'Identifier') add(d.id.name, d);
}
const dups = Object.fromEntries(Object.entries(seen).filter(([, v]) => v.length > 1).map(([k, v]) => [k, v.length]));
const allowFile = path.join(__dirname, 'lint-allow.json');
const sides = {}, sideAt = {}, SIDE = /^(owner|o|k|a|b|q|v|mo|so|ow|seat|acting|by|ao|to)$/;
(function walk(x) {
  if (!x || typeof x.type !== 'string') return;
  if (x.type === 'BinaryExpression' && /^[!=]==?$/.test(x.operator))
    for (const [n, m] of [[x.left, x.right], [x.right, x.left]])
      if (n.type === 'Literal' && (n.value === 9 || n.value === 10) && SIDE.test(m.type === 'Identifier' ? m.name : m.type === 'MemberExpression' ? m.property.name || '' : '')) {
        const l = locate(x.start); sides[l.file] = (sides[l.file] || 0) + 1; (sideAt[l.file] = sideAt[l.file] || []).push(l.line);
      }
  for (const c in x) { const v = x[c]; if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') walk(v); }
})(ast);
const sideFile = path.join(__dirname, 'lint-sides.json');
if (process.argv.includes('--update')) {
  fs.writeFileSync(sideFile, JSON.stringify(Object.fromEntries(Object.entries(sides).sort()), null, 1) + '\n');
  fs.writeFileSync(allowFile, JSON.stringify(Object.fromEntries(Object.entries(dups).sort()), null, 1) + '\n');
  console.log(`lint: wrote ${Object.keys(dups).length} entries to scripts/lint-allow.json`); process.exit(0);
}
const allow = fs.existsSync(allowFile) ? JSON.parse(fs.readFileSync(allowFile, 'utf8')) : {};
let bad = 0;
for (const [name, n] of Object.entries(dups)) {
  if (n > (allow[name] || 1)) {
    bad++;
    console.error(`lint: "${name}" is declared ${n}x at top level (allowed ${allow[name] || 1}); later declarations override earlier ones:`);
    for (const l of seen[name]) console.error(`   src/${l.file}:${l.line}`);
  }
}
const okSides = fs.existsSync(sideFile) ? JSON.parse(fs.readFileSync(sideFile, 'utf8')) : {};
for (const f in sides) if (sides[f] > (okSides[f] || 0)) {
  bad++;
  console.error(`lint: src/${f} compares a side with 9 or 10 ${sides[f]}x (known ${okSides[f] || 0}), lines ${sideAt[f].join(', ')}: use neut(u), noSeat(o) or CRS, or --update when only neutral units are meant`);
}
if (bad) { console.error('lint: rename the new helper, or if the repeat is intended run `node scripts/lint.js --update`.'); process.exit(1); }
console.log(`lint ok (${files.length} modules, ${Object.keys(dups).length} known repeated names)`);
