/* ===== The built-in decks always come from the game (Request KY) =====
   A browser used to keep a copy of every deck once something had been imported or a saved game had been loaded, and never noticed later changes of the
   built-in decks. Now loadLib always starts from BUILTIN_LIB, and only what a player made is kept (localStorage realm-cards3 = {own: 1, decks, cards}):
   decks the game doesn't have with their cards, and cards marked own (added to a built-in deck through Import). libFresh(saved) = the game's decks plus
   the own ones of a saved library; use it wherever a library comes from outside (a loaded game). Guests use the host's library as it is. */
function libOwn(d) {
  var has = {},
    id = {};
  (BUILTIN_LIB.decks || []).forEach(function (q) {
    has[q.id] = 1;
  });
  (BUILTIN_LIB.cards || []).forEach(function (q) {
    id[q.id] = 1;
  });
  if (!d || !Array.isArray(d.decks) || !Array.isArray(d.cards)) return { own: 1, decks: [], cards: [] };
  return {
    own: 1,
    decks: d.decks.filter(function (q) {
      return q && q.id && !has[q.id] && !q.kind;
    }),
    cards: d.cards.filter(function (q) {
      return q && q.id && !id[q.id] && (q.own || !has[q.deck]);
    }),
  };
}
function libFresh(d) {
  var o = libOwn(d),
    L = Object.assign({}, BUILTIN_LIB),
    at = BUILTIN_LIB.decks.findIndex(function (q) {
      return q.kind;
    });
  L.decks = BUILTIN_LIB.decks.slice();
  L.cards = BUILTIN_LIB.cards.concat(o.cards);
  /* own decks stand before Chaos and No deck */
  L.decks.splice.apply(L.decks, [at < 0 ? L.decks.length : at, 0].concat(o.decks));
  return L;
}
(function () {
  var l0 = loadLib,
    m0 = mergeLib;
  loadLib = function () {
    var d = null;
    try {
      d = JSON.parse(localStorage.getItem("realm-cards3"));
    } catch (e) {}
    l0.apply(this, arguments);
    LIB = d && d.cleared ? { decks: [], cards: [], cleared: true } : libFresh(d);
  };
  mergeLib = function (base, add, replace) {
    var ids = {};
    BUILTIN_LIB.cards.forEach(function (q) {
      ids[q.id] = 1;
    });
    add.cards.forEach(function (q) {
      if (!ids[q.id]) q.own = 1;
    });
    return libFresh(m0.call(this, base, add, replace));
  };
})();
window.RealmOwnDecks = { own: libOwn, fresh: libFresh };
