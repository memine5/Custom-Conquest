/* ===== Card tabs (Request FE): a second section under a card's description, used for "empowered" text.
   CTAB[cardId] = { t: title ("Empowered", "Day", "Night"...), x: text, on(k): is the card empowered for seat k }.
   Every card text element (span.ht made by mk) whose text is the card's text gets a thin line, the small title and the text under it.
   The tab is grey while the card is not empowered and glows softly while it is. ===== */
var CTAB = {};
var CTMAP = { n: -1, m: {} };
function ctabId(tx) {
  var ids = Object.keys(CTAB);
  if (CTMAP.n !== ids.length) {
    CTMAP = { n: ids.length, m: {} };
    ids.forEach(function (id) {
      var c = null;
      try {
        c = BUILTIN_LIB.cards.filter(function (x) {
          return x.id === id;
        })[0];
      } catch (e) {}
      if (c) CTMAP.m[c.text] = id;
      if (typeof CARDSHORT !== "undefined" && CARDSHORT[id]) CTMAP.m[CARDSHORT[id]] = id;
      if (typeof CARDWORDS !== "undefined" && CARDWORDS[id]) CARDWORDS[id].forEach(function (w) {
        if (w) CTMAP.m[w] = id;
      });
    });
  }
  return CTMAP.m[tx] || null;
}
function ctabOn(id) {
  var t = CTAB[id];
  try {
    if (t && t.s) return t.s.some(function (sx) { return sx.on && G && typeof acting !== "undefined" && sx.on(acting); });
    return !!(t && t.on && G && typeof acting !== "undefined" && t.on(acting));
  } catch (e) {
    return false;
  }
}
function ctabAdd(e, id) {
  var t = CTAB[id],
    d = document.createElement("div");
  if (t.s) {
    /* two or more sections (Day and Night): the shared sentence stays, each section is its own tab and the side that is active glows */
    e.textContent = t.pre || "";
    t.s.forEach(function (sx) {
      var q = document.createElement("div"),
        lit = false;
      try {
        lit = !!(sx.on && G && typeof acting !== "undefined" && sx.on(acting));
      } catch (er) {}
      q.className = "ctab" + (lit ? " lit" : "");
      q.setAttribute("data-ctab", id);
      q.appendChild(mk("b", sx.t));
      q.appendChild(mk("span", sx.x));
      e.appendChild(q);
    });
    return;
  }
  d.className = "ctab" + (ctabOn(id) ? " lit" : "");
  d.setAttribute("data-ctab", id);
  d.appendChild(mk("b", t.t));
  d.appendChild(mk("span", t.x));
  e.appendChild(d);
}
(function () {
  var m0 = mk;
  mk = function (t, tx, cls) {
    var e = m0(t, tx, cls);
    if (cls === "ht" && tx) {
      var id = ctabId(tx);
      if (id) ctabAdd(e, id);
    }
    return e;
  };
})();
window.RealmCardTab = {
  tab: CTAB,
  idOf: ctabId,
  on: ctabOn,
  mk: function (t, x, c) {
    return mk(t, x, c);
  },
  seals: function (c, w) {
    return cardSeals(c, w);
  },
};
