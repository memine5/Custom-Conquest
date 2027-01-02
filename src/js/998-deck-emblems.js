/* ===== The decorations of the decks' game screens as emblems (Request KU) =====
   One copy of the art: orn (ornament) or em (main piece of a bar) of the looks in docs/ui-art/, 92 x 52. Used on the two banners at the
   start of a big battle (998-battle-drama: still while they slide in, awake from the moment they meet) and in the end scene (998-end-scene,
   one still picture per kingdom). Only with the Deck screen setting; null = the caller shows its old icon.
   emLook(o, top) = whose: a kingdom its deck, without one the war camp's flag in its colour; the god's side its eye; a boss its own deck;
   other neutral units none. */
var EMB = { pic: {}, n: 0, off: 0 },
  EMW = 144,
  EMH = 96;
function emLook(o, top) {
  if (!deckScreen() || EMB.off) return null;
  var U = dcKit().UI,
    X = { l: [0, 0] },
    d;
  if (o === CRS) return { k: "corrupt", X: X };
  if (isSeat(o)) {
    d = momDeck(o);
    X.own = dskCol(F[o].c);
    X.n = d === "eclipse" && ecV(o) < 0;
    return { k: U[d] ? d : "neutral", X: X };
  }
  d = top && /^boss-/.test(top.d) ? top.d.slice(5) : "";
  if (!U[d]) return null;
  X.n = d === "eclipse" && gfNight();
  return { k: d, X: X };
}
/* the decoration in the middle of EMW x EMH (they stick out a little), k pixels per unit */
function emPaint(c, L, k, a, t) {
  var K = dcKit().UI[L.k];
  c.setTransform(k, 0, 0, k, 0, 0);
  c.clearRect(0, 0, EMW, EMH);
  c.translate((EMW - 92) / 2, (EMH - 52) / 2);
  (K.em || K.orn).call(K, c, 92, 52, a, t, L.X);
  EMB.n++;
}
function emMake(L, k, a) {
  var cv = document.createElement("canvas"),
    c;
  cv.width = EMW * k;
  cv.height = EMH * k;
  c = cv.getContext("2d");
  if (!c) return null;
  emPaint(c, L, k, a, 0.4);
  return { cv: cv, c: c, L: L, k: k };
}
function emBanner(o, top, still) {
  try {
    var L = emLook(o, top),
      e = L && emMake(L, mobOn() ? 2 : 3.2, still ? 1 : 0);
    if (!e) return null;
    e.cv.className = "drem";
    e.cv.setAttribute("data-em", L.k);
    return e;
  } catch (x) {
    return null;
  }
}
/* from the meeting (ms) until the banners are taken away: awake. 30 pictures a second are enough, 18 on a phone */
function emWake(ems, w, at) {
  if (!ems.length) return;
  var t0 = performance.now(),
    gap = mobOn() ? 55 : 30,
    last = -99;
  (function step() {
    var t = performance.now() - t0;
    if (!w.isConnected || t > 4000) return;
    if (t >= at && t - last > gap) {
      last = t;
      var s = (t - at) / 1000,
        a = Math.min(1, s / 0.28);
      a = a * a * (3 - 2 * a);
      try {
        ems.forEach(function (e) {
          emPaint(e.c, e.L, e.k, a, 0.4 + s);
        });
      } catch (x) {
        return;
      }
    }
    requestAnimationFrame(step);
  })();
}
/* one still, awake picture per kingdom and look, r = half its width */
function emStill(g, o, r) {
  try {
    var L = emLook(o, null);
    if (!L) return null;
    var id = L.k + "|" + (L.X.own || "") + "|" + !!L.X.n,
      u = EMB.pic[id];
    if (!u) {
      var e = emMake(L, 2, 1);
      if (!e) return null;
      u = EMB.pic[id] = e.cv.toDataURL("image/png");
    }
    var h = (r * EMH) / EMW;
    return el("image", { href: u, x: -r, y: -h, width: 2 * r, height: 2 * h, class: "emstill" }, el("g", {}, g)).parentNode;
  } catch (x) {
    return null;
  }
}
window.RealmEmblems = { look: emLook, banner: emBanner, still: emStill, paint: emPaint, st: EMB };
