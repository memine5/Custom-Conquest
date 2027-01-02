#!/usr/bin/env node
// Assembles the game from its parts (see src/manifest.json) into build/realm-map.html.
// Usage: node scripts/assemble.js [outfile]   (default build/realm-map.html)
// Parts are concatenated byte-for-byte; <style>/<script> wrapper tags are added per manifest entry.
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), src = path.join(root, 'src');
const manifest = JSON.parse(fs.readFileSync(path.join(src, 'manifest.json'), 'utf8'));
const read = f => fs.readFileSync(path.join(src, f), 'utf8');
let out = '';
for (const part of manifest) {
  if (part.vendor) {
    // a small library from node_modules, written into the page (no separate download)
    out += `<${part.wrap}>\n/*! ${part.vendor}: ${part.notice} */\n${fs.readFileSync(path.join(root, 'node_modules', part.vendor), 'utf8')}</${part.wrap}>\n`;
    continue;
  }
  if (part.engine) {
    // drawings and music that the review pages use too (docs/): one copy, their short names stay inside a function that the game calls once.
    // "file|text" = only the part of the file before that text (in "later": from that text on)
    const src = [].concat(part.engine).map(f => { const [file, end] = f.split('|'), t = fs.readFileSync(path.join(root, file), 'utf8'); return end ? t.slice(0, t.indexOf(end)) : t; }).join('\n');
    // "later" = more files that need the ones above; they only run when the game calls this second function (args = what it hands over). A later part can have a later part itself
    // "each" = files that run one by one, only when they are needed (decks[name]())
    const each = L => L.each ? `\nvar DECKRUN = {\n${Object.keys(L.each).map(k => `${k}: function () {\n${fs.readFileSync(path.join(root, L.each[k]), 'utf8')}\n}`).join(',\n')}\n};` : '';
    const later = L => L ? `, ${L.name}: function (${L.args}) {\n${L.files.map(f => { const [file, start] = f.split('|'), t = fs.readFileSync(path.join(root, file), 'utf8'); return start ? t.slice(t.indexOf(start)) : t; }).join('\n')}${each(L)}\nreturn { ${L.gives}${L.each ? ', decks: DECKRUN' : ''}${later(L.later)} };\n}` : '', more = later(part.later);
    // "clips" = a folder of recordings, written into the page as text (base64)
    const clips = part.clips ? `\nvar CLIPS = {${fs.readdirSync(path.join(root, part.clips)).filter(f => f.endsWith('.mp3')).map(f => `"${f.slice(0, -4)}":"${fs.readFileSync(path.join(root, part.clips, f)).toString('base64')}"`).join(',')}};` : '';
    out += `<${part.wrap}>\nwindow.${part.name} = function () {\n${src}${clips}\nreturn { ${part.gives}${more} };\n};\n</${part.wrap}>\n`;
    continue;
  }
  const files = part.files || [part.file];
  const body = files.map(read).join('');
  out += part.wrap ? `<${part.wrap}>\n${body}</${part.wrap}>\n` : body;
}
const dest = path.resolve(process.argv[2] || path.join(root, 'build/realm-map.html'));
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.writeFileSync(dest, out);
console.log('assembled', path.relative(root, dest), out.length, 'bytes');
