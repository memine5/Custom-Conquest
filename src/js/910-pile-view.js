/* ===== Hand bar tabs: Hand / Discard / Deck. The piles are shown with Lasting cards first, then alphabetical order, so the deck order is never leaked ===== */
var PILEV = "hand";
function pileIds(which) {
  var C = ensureCards(),
    k = acting,
    src = (which === "disc" ? C.disc : C.pile) || [],
    a = src[k];
  return Array.isArray(a) ? a : [];
}
function pileSorted(which) {
  return pileIds(which)
    .map(function (id) {
      return cardById(id);
    })
    .filter(Boolean)
    .sort(function (a, b) {
      /* Lasting cards first, then alphabetical */
      var la = SEALIDS.lasting.indexOf(a.id) >= 0 ? 0 : 1,
        lb = SEALIDS.lasting.indexOf(b.id) >= 0 ? 0 : 1;
      return la - lb || String(a.name).localeCompare(String(b.name));
    });
}
function pileUI() {
  var H = document.getElementById("handbar");
  if (!H || H.hidden || !G || G.noCards || G.ph === undefined || (typeof NET !== "undefined" && NET.spec)) return;
  var C = ensureCards(),
    k = acting;
  if (!C.deck || !C.deck[k]) {
    PILEV = "hand";
    return;
  }
  var tabs = mk("span", null, "pvtabs"),
    n = { hand: (C.hand[k] || []).length + ((G.tr && G.tr.hand && G.tr.hand[k]) || []).length, disc: pileIds("disc").length, pile: pileIds("pile").length },
    nm = { hand: "Hand", disc: "Discard", pile: "Deck" };
  ["hand", "disc", "pile"].forEach(function (w) {
    var b = mk("button", nm[w] + " (" + n[w] + ")");
    b.type = "button";
    b.className = "pvtab" + (PILEV === w ? " on" : "");
    b.setAttribute("data-pile", w);
    b.title =
      w === "hand"
        ? "The cards you can play."
        : w === "disc"
          ? "Your discarded Event cards, in alphabetical order."
          : "The Event cards left in your deck, in alphabetical order (not the draw order).";
    b.addEventListener("click", function () {
      PILEV = w;
      render();
    });
    tabs.appendChild(b);
  });
  var lb = H.querySelector(".hlb");
  if (lb) lb.replaceWith(tabs);
  else H.insertBefore(tabs, H.firstChild);
  if (PILEV === "hand") return;
  Array.prototype.slice.call(H.querySelectorAll(".hcard")).forEach(function (e) {
    e.remove();
  });
  var list = pileSorted(PILEV);
  if (!list.length) H.appendChild(mk("span", PILEV === "disc" ? "No cards discarded yet." : "No cards left in the deck.", "hint"));
  list.forEach(function (c) {
    var d = mk("div", null, "hcard pilec");
    d.title = crTx(c.text);
    /* not data-deck: that one plays the drawing scene */
    d.dataset.look = c.deck;
    d.appendChild(mk("b", c.name));
    d.appendChild(mk("span", (c.phase || "Any") + " phase", "hph"));
    d.appendChild(mk("span", cardBlurb(c.id, c.text), "ht"));
    H.appendChild(d);
  });
}
(function () {
  var r0 = renderHandBar;
  renderHandBar = function () {
    var r = r0.apply(this, arguments);
    try {
      pileUI();
    } catch (e) {}
    return r;
  };
})();
