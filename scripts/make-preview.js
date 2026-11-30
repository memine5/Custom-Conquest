#!/usr/bin/env node
// Turns dist/realm-map.min.html (the offline build, no PeerJS) into a page that can be published as a claude.ai
// Artifact for trying changes before merging: skeleton tags removed (the Artifact tool adds its own) and a proper title.
// Usage: node scripts/make-preview.js <outfile>      (run `npm run build` first)
const fs = require('fs'), path = require('path');
const out = process.argv[2];
if (!out) { console.error('usage: node scripts/make-preview.js <outfile>'); process.exit(1); }
let h = fs.readFileSync(path.join(__dirname, '../dist/realm-map.min.html'), 'utf8');
const strip = (re, what) => { const n = (h.match(re) || []).length; if (n !== 1) { console.error('expected exactly one ' + what + ', found ' + n); process.exit(1); } h = h.replace(re, ''); };
h = h.replace(/<title>[^<]*<\/title>/, '');
strip(/<!DOCTYPE html>\s*/i, '<!DOCTYPE>');
strip(/<html[^>]*>\s*/i, '<html>');
strip(/<head>\s*/i, '<head>');
strip(/\s*<\/head>\s*/i, '</head>');
strip(/<body[^>]*>\s*/i, '<body>');
strip(/\s*<\/body>\s*/i, '</body>');
strip(/\s*<\/html>\s*$/i, '</html>');
h = '<title>Custom Conquest Preview</title>\n' + h + '\n';
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
fs.writeFileSync(out, h);
console.log('preview page written:', out, h.length, 'chars');
