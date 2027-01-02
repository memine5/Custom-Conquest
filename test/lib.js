// Shared helper for the jsdom logic tests: reads the assembled game (build/realm-map.html, or a path given
// as argv[2], e.g. dist/index.html) switches off the lobby countdown and draws the
// map even while the menu is open (pass {lazy:true} to keep the game's own late drawing).
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
exports.root = root;
exports.html = function (file, opt) {
  let h = fs.readFileSync(file || path.join(root, 'build/realm-map.html'), 'utf8');
  return h.replace(/<head>/i, () => '<head><script>window.__LOBFAST=true;window.__LOGNOW=true;' + (opt && opt.ko ? '' : 'window.__NOKO=true;') + (opt && opt.enh || process.env.ENH ? '' : 'window.__NOENH=true;') + (opt && opt.pick || process.env.PICK ? '' : 'window.__NOPICK=true;') + (opt && opt.scene || process.env.SCENE ? '' : 'window.__NOSCENE=true;') + (opt && opt.deck || process.env.DECKLOOK ? '' : 'window.__NODECK=true;') + (opt && opt.lazy ? '' : 'window.__DRAWNOW=true;') + '</script>');
};
// Output dir for files tests write (screenshots/svg dumps); gitignored.
exports.out = function (name) {
  const d = path.join(root, 'test/out');
  fs.mkdirSync(d, { recursive: true });
  return path.join(d, name);
};
