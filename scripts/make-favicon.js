/* Regenerates the browser-tab icon (src/head.html) from the game's own level-1 Momentum capital castle art. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
const dom = new JSDOM('<!doctype html><svg id="s" xmlns="http://www.w3.org/2000/svg"></svg>');
const doc = dom.window.document, NS = 'http://www.w3.org/2000/svg';
const mk = (t, a, p) => { const e = doc.createElementNS(NS, t); Object.keys(a || {}).forEach(k => e.setAttribute(k, a[k])); if (p) p.appendChild(e); return e; };
const src = fs.readFileSync(path.join(root, 'src/js/570-capital-art-v2.js'), 'utf8');
const ctx = { Math, Object, Array, String, Number, document: doc, console };
vm.createContext(ctx);
vm.runInContext(src.slice(0, src.indexOf('function cityHouse')) + ';this.cityCastle=cityCastle;', ctx);
const g = mk('g', {}, null);
const col = process.argv[2] || '#3b82d6';
const info = ctx.cityCastle(mk, g, { x: 0, y: 0, lv: 0, th: 'wind', col });
const holder = mk('svg', { xmlns: NS }, null); holder.appendChild(g);
const probe = new JSDOM('<body></body>').window.document;
let inner = g.outerHTML;
const bb = process.argv[3] ? process.argv[3].split(',').map(Number) : [-40, -60, 80, 80];
const svg = `<svg xmlns='${NS}' viewBox='${bb.join(' ')}'><rect x='${bb[0]}' y='${bb[1]}' width='${bb[2]}' height='${bb[3]}' rx='${(bb[2]*0.22).toFixed(1)}' fill='#1a1408'/>${inner}</svg>`;
fs.writeFileSync(process.env.FAV_OUT || '/tmp/claude-0/fav/fav.svg', svg);
console.log(svg.length, JSON.stringify(info));
if (process.env.WRITE) {
  const hp = path.join(root, 'src/head.html');
  let h = fs.readFileSync(hp, 'utf8');
  const uri = 'data:image/svg+xml,' + encodeURIComponent(svg).replace(/'/g, '%27');
  h = h.replace(/<link rel="icon"[^>]*>/, `<link rel="icon" type="image/svg+xml" href="${uri}">`);
  fs.writeFileSync(hp, h);
}
