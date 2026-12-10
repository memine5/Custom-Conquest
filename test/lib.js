// Shared helper for the jsdom logic tests: reads the assembled game (build/realm-map.html, or a path given
// as argv[2], e.g. dist/index.html) and swaps the d3 CDN script tag for the local copy from node_modules.
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
exports.root = root;
exports.html = function (file) {
  let h = fs.readFileSync(file || path.join(root, 'build/realm-map.html'), 'utf8');
  const d3 = fs.readFileSync(path.join(root, 'node_modules/d3/dist/d3.min.js'), 'utf8');
  return h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/, () => '<script>window.__LOBFAST=true;' + d3 + '</script>');
};
// Output dir for files tests write (screenshots/svg dumps); gitignored.
exports.out = function (name) {
  const d = path.join(root, 'test/out');
  fs.mkdirSync(d, { recursive: true });
  return path.join(d, name);
};
