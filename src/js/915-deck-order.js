/* ===== Deck order in the deck lists: Stone, Smoke, Spark, Sleet, Nature sit side by side =====
   Everything that lists decks (lobby tiles, deck picker, Codex, Chaos) reads LIB.decks, so sorting it is enough.
   Decks that are not named here keep their order, and the block sits where Stone was. Chaos and No deck stay last. */
var DECKORDER = ["stone", "sleet", "smoke", "spark", "nature", "beast", "chord", "eclipse", "arcana", "oath", "pact"];
function sortDeckList(L) {
  if (!L || !L.decks) return;
  var ds = L.decks,
    grp = [];
  /* remember the original order for the colour swatches (rebuildPal) before anything moves */
  ds.forEach(function (d, i) {
    if (d._po === undefined) d._po = i;
  });
  DECKORDER.forEach(function (id) {
    var d = ds.filter(function (x) {
      return x.id === id;
    })[0];
    if (d) grp.push(d);
  });
  if (grp.length < 2) return;
  var first = ds.findIndex(function (x) {
      return grp.indexOf(x) >= 0;
    }),
    pos = ds.slice(0, first).filter(function (x) {
      return grp.indexOf(x) < 0;
    }).length,
    rest = ds.filter(function (x) {
      return grp.indexOf(x) < 0;
    });
  L.decks = rest.slice(0, pos).concat(grp, rest.slice(pos));
}
sortDeckList(BUILTIN_LIB);
(function () {
  var ll = loadLib;
  loadLib = function () {
    ll();
    try {
      sortDeckList(LIB);
    } catch (e) {}
  };
})();
