/* ===== Remember the player name on this device ===== */
(function () {
  var KEY = "cc-name";
  function load() {
    try {
      return (localStorage.getItem(KEY) || "").replace(/[<>]/g, "").trim().slice(0, 20);
    } catch (e) {
      return "";
    }
  }
  function save(v) {
    v = (v || "").replace(/[<>]/g, "").trim().slice(0, 20);
    if (!v || v === "Player") return;
    try {
      localStorage.setItem(KEY, v);
    } catch (e) {}
  }
  var a = document.getElementById("m-name"),
    b = document.getElementById("net-name"),
    v = load();
  if (v) {
    if (a && !a.value) a.value = v;
    if (b && (!b.value || b.value === "Player")) b.value = v;
  }
  [a, b].forEach(function (e) {
    if (!e) return;
    e.addEventListener("input", function () {
      save(e.value);
    });
    e.addEventListener("change", function () {
      save(e.value);
    });
  });
  window.RealmName = { load: load, save: save };
})();

/* ===== Event cards in hand: "Worth Ng" tag, bonus-copy tag, and greyed-out cards you can't play ===== */
function cardWorth(k, id) {
  try {
    var f = ensureFx(),
      C = ensureCards(),
      g = null;
    if (id === "undead-cannibalise")
      g = (f.dead || []).filter(function (x) {
        return x.t === G.turn && x.o === k;
      }).length;
    else if (id === "momentum-taxes") g = Math.min(10, f.cap && f.cap.t === G.turn ? f.cap.m[k] || 0 : 0);
    else if (id === "stars-stardust")
      g = 2 * Math.max(0, C.hand[k].length - (C.hand[k].indexOf("stars-stardust") >= 0 ? 1 : 0));
    else if (id === "undead-restoring-decay") g = Math.min(10, (f.wk && f.wk[k] ? f.wk[k] : 0) * 3);
    else if (id === "stone-toll-gates") g = 2 * stCas(k).length;
    else if (id === "greed-shared-wealth") g = 10;
    else if (id === "greed-plunder") {
      var tot = 0;
      [1, 2, 3, 4].forEach(function (q) {
        if (q === k || !f.kills) return;
        var c = f.kills.m[k + "-" + q] || 0;
        tot += Math.min(Math.max(0, Math.min(c, 10 - tot)), G.gold[q]);
      });
      g = tot;
    } else if (id === "greed-trade-embargo") {
      var t2 = 0;
      [1, 2, 3, 4].forEach(function (q) {
        if (q === k) return;
        var c = 0;
        cells.forEach(function (z) {
          if (
            z.owner === q &&
            z.nb.some(function (w) {
              return cells[w].owner === k;
            })
          )
            c++;
        });
        t2 += Math.min(c, G.gold[q]);
      });
      g = t2;
    }
    return g === null ? "" : "Worth " + g + "g";
  } catch (e) {
    return "";
  }
}
var SILSEEN = {};
function decorateHand() {
  var H = document.getElementById("handbar");
  if (!H || H.hidden || !G || G.noCards || typeof acting !== "number") return;
  var k = acting,
    C = ensureCards(),
    seen = {},
    sil = typeof sSilenced === "function" && sSilenced(k);
  Array.prototype.forEach.call(H.querySelectorAll(".hcard[data-card]"), function (d) {
    var id = d.getAttribute("data-card"),
      w = cardWorth(k, id);
    if (w && !d.querySelector(".hval")) {
      var s = document.createElement("span");
      s.className = "hval";
      s.textContent = w;
      d.insertBefore(s, d.querySelector(".hb"));
    }
    seen[id] = (seen[id] || 0) + 1;
    if (seen[id] <= bonusCount(C, k, id) && !d.querySelector(".hbonus")) {
      var b = document.createElement("span");
      b.className = "hbonus";
      b.textContent = "Bonus copy: destroyed when played";
      d.insertBefore(b, d.querySelector(".hb"));
    }
    var off = sil || (C.lock && C.lock[k] && C.lock[k].cid === id && C.lock[k].t === G.turn);
    if (off) {
      d.classList.add("hsil");
      var key = G.turn + ":" + k + ":" + id + ":" + (sil ? "s" : "c");
      if (!SILSEEN[key]) {
        SILSEEN[key] = 1;
        d.classList.add("hsildrop");
      }
    }
  });
}
(function () {
  var r0 = renderHandBar;
  renderHandBar = function () {
    var r = r0.apply(this, arguments);
    try {
      decorateHand();
    } catch (e) {}
    return r;
  };
})();
window.RealmMore = function () {
  return {
    ensureCards: ensureCards,
    ensureTr: ensureTr,
    doDiscard: doDiscard,
    doStarPick: doStarPick,
    cardWorth: cardWorth,
    tmax: tmax,
    hmax: hmax,
    drawPhase: drawPhase,
    deckById: deckById,
    bonusCount: bonusCount,
    income: income,
    mvOf: mvOf,
    kw: kw,
    LIB: LIB,
  };
};
