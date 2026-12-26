/* ===== Big moments (Request JB) =====
   One queue for the scenes that everyone stops for: a capital falls (pri 1), a kingdom goes out (2), the end of the game (3). A scene
   waits until no battle is being shown (arBusy) and nothing is being dragged or picked; battle animations that come in meanwhile wait for
   the scene (runAnims wrapper). momAdd({key, pri, run(M), box() (camera target, optional), catch: "map"|"all" (a click there skips),
   still (ms under Reduce motion), done()}). Scenes draw in `#momov`, an overlay in screen pixels above the resting map, so the map itself
   is not redrawn while they play. Everything is timed through momAt / momEnd, so skipping leaves nothing behind. The game never waits. */
var MOM = { q: [], cur: null, t: 0, ban: null, log: [], cast: null, keep: -1, look: { cells: null, outs: 0 } };
function momHas(key) {
  return (
    !!(MOM.cur && MOM.cur.x.key === key) ||
    MOM.q.some(function (x) {
      return x.key === key;
    })
  );
}
function momAdd(x) {
  x.t = Date.now();
  /* a page that cannot animate (the logic tests) only notes it */
  if (!document.body.animate) {
    MOM.log.push(x.key);
    if (x.done) x.done();
    return;
  }
  MOM.q.push(x);
  MOM.q.sort(function (a, b) {
    return a.pri - b.pri || a.t - b.t;
  });
  clearTimeout(MOM.t);
  MOM.t = setTimeout(momPump, 80);
}
function momWait(x) {
  if (arBusy()) return true;
  if (x.pri === 3) return false;
  return !!(fxSt || document.querySelector(".dragghost,#intro") || document.body.classList.contains("carddrag"));
}
function momPump() {
  clearTimeout(MOM.t);
  if (MOM.cur || !MOM.q.length) return;
  if (!G || !UI || UI.screen !== "game") {
    MOM.q = [];
    return;
  }
  var x = MOM.q[0];
  /* nobody is looking, or it is long past: go straight to what follows the scene */
  if (x.pri < 3 ? document.hidden || Date.now() - x.t > 60000 : document.hidden && !arBusy()) {
    MOM.q.shift();
    if (x.done) x.done();
    momPump();
    return;
  }
  if (momWait(x)) {
    MOM.t = setTimeout(momPump, 300);
    return;
  }
  MOM.q.shift();
  momRun(x);
}
function momRun(x) {
  var M = (MOM.cur = { x: x, ts: [], el: [], still: reduceMo() }),
    k = gqK(),
    box = x.box && !M.still ? x.box() : null,
    mw = document.querySelector(".mapwrap");
  MOM.log.push(x.key);
  if (MOM.log.length > 20) MOM.log.shift();
  M.ov = mk("div", "", "");
  M.ov.id = "momov";
  if (x.catch) M.ov.className = "catch";
  mw.appendChild(M.ov);
  if (x.catch) {
    M.skip = function (e) {
      if (e.type === "keydown" && ["Escape", "Enter", " "].indexOf(e.key) < 0) return;
      if (e.type !== "keydown" && x.catch !== "all" && !M.ov.contains(e.target)) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.type !== "pointerdown") momEnd();
    };
    ["click", "pointerdown", "keydown"].forEach(function (t) {
      document.addEventListener(t, M.skip, true);
    });
  }
  var fly = 0;
  if (box) {
    M.back = CAMHOME_T || !CAM.vb ? homeVB() : CAM.vb.slice();
    clearTimeout(CAMHOME_T);
    CAMHOME_T = 0;
    camTo(box, 700 * k);
    fly = 700 + 150 / k;
  }
  momAt(fly, function () {
    var ms = 0;
    try {
      ms = x.run(M) || 0;
    } catch (e) {
      try {
        console.error("Scene failed", x.key, e);
      } catch (e2) {}
    }
    momAt(ms, momEnd);
  });
}
/* fn after ms of scene time (the animation speed setting counts), unless the scene is over by then */
function momAt(ms, fn) {
  var M = MOM.cur;
  if (M)
    M.ts.push(
      setTimeout(function () {
        if (MOM.cur === M) fn();
      }, ms * gqK()),
    );
}
function momEnd() {
  var M = MOM.cur;
  if (!M) return;
  M.ts.forEach(clearTimeout);
  if (M.skip)
    ["click", "pointerdown", "keydown"].forEach(function (t) {
      document.removeEventListener(t, M.skip, true);
    });
  M.ov.remove();
  MOM.cur = null;
  if (M.back && UI && UI.screen === "game") camTo(M.back, 600 * gqK());
  if (M.x.done)
    try {
      M.x.done();
    } catch (e) {}
  if (MOM.q.length) MOM.t = setTimeout(momPump, 250);
  else if (MOM.ban && !(G && G.win && G.win.over)) polBanner.apply(null, MOM.ban);
  MOM.ban = null;
  if (AQ.length) runAnims();
}
/* the drawing layer of the running scene, in pixels of the map area */
function momSvg() {
  var M = MOM.cur;
  if (!M.svg) M.svg = el("svg", { "aria-hidden": "true" }, M.ov);
  return M.svg;
}
/* where a space is in that layer, and how many pixels one map unit is */
function momPt(n) {
  var m = document.getElementById("map").getScreenCTM(),
    r = MOM.cur.ov.getBoundingClientRect(),
    p = cells[n].p;
  return { x: p[0] * m.a + m.e - r.left, y: p[1] * m.d + m.f - r.top, k: m.a, w: r.width, h: r.height, ox: m.e - r.left, oy: m.f - r.top };
}
function momAnim(e, kf, o) {
  if (!MOM.cur || MOM.cur.still || !e.animate) return null;
  o.fill = o.fill || "both";
  return e.animate(kf, o);
}
/* the line of text at the top of the map */
function momSay(t, sub, col, ms, cls) {
  var d = mk("div", "", "momtx" + (cls ? " " + cls : "")),
    a = mk("b", t, "");
  a.style.color = "color-mix(in srgb," + (col || "#ffd877") + " 62%,#fff6e0)";
  d.setAttribute("role", "status");
  d.appendChild(a);
  if (sub) d.appendChild(mk("span", sub, ""));
  MOM.cur.ov.appendChild(d);
  momAnim(
    d,
    [
      { opacity: 0, transform: "translate(-50%,-14px) scale(.92)" },
      { opacity: 1, transform: "translate(-50%,0) scale(1)", offset: 0.12 },
      { opacity: 1, transform: "translate(-50%,0) scale(1)", offset: 0.86 },
      { opacity: 0, transform: "translate(-50%,-6px) scale(1)" },
    ],
    { duration: ms, easing: "ease-out" },
  );
  return d;
}
function momShake(px, ms) {
  if (reduceMo() || fxLevel() < 1) return;
  var f = [],
    i;
  for (i = 0; i <= 10; i++) {
    var q = px * (1 - i / 10);
    f.push({ translate: ((i % 2 ? 1 : -1) * q).toFixed(1) + "px " + ((i % 3) - 1) * q * 0.6 + "px" });
  }
  [document.getElementById("map"), MOM.cur && MOM.cur.svg].forEach(function (e) {
    if (e && e.animate) e.animate(f, { duration: ms, easing: "linear" });
  });
}
/* a few pieces of a deck's homeland scenery, as its symbol */
function momGlyph(L, dk, x, y, s, seed) {
  var ty = MADT[dk],
    D = { dk: "", lt: "", st: "", sl: "", ex: "", fl: "", tk: "", bn: "", x: [] },
    n = seed || 1,
    c = (deckById(dk) || {}).color || "#e8c06a",
    g = el("g", {}, L),
    r = function () {
      n = (n * 16807) % 2147483647;
      return (n % 1000) / 1000;
    };
  if (!ty) return g;
  maGlyph(D, ty, x, y + s * 2, s, r);
  if (D.fl) el("path", { d: D.fl, fill: c, opacity: 0.4 }, g);
  if (D.dk) el("path", { d: D.dk, fill: maMix(c, 0.6) }, g);
  if (D.lt) el("path", { d: D.lt, fill: maMix(c, 1.25) }, g);
  if (D.tk) el("path", { d: D.tk, fill: "none", stroke: maMix(c, 0.7), "stroke-width": s * 0.4, "stroke-linecap": "round" }, g);
  if (D.ex) el("path", { d: D.ex, fill: MAEX[ty] || "#f4f1ea" }, g);
  if (D.bn) el("path", { d: D.bn, fill: "#e9e2cf", stroke: "#3a2f22", "stroke-width": 0.5 }, g);
  if (D.st) el("path", { d: D.st, fill: "none", stroke: maMix(c, 0.5), "stroke-width": s * 0.3 }, g);
  if (D.sl) el("path", { d: D.sl, fill: "none", stroke: "#fff", "stroke-width": s * 0.25 }, g);
  maDrawX(el, g, D);
  return g;
}
function momDeck(k) {
  var C = G && G.cards;
  return (C && C.deck && C.deck[k]) || (G && G.intro && G.intro.dk && G.intro.dk[k]) || "";
}
/* a flag on a pole; its foot is at 0,0 */
function momFlag(L, col, h) {
  var g = el("g", {}, L);
  el("path", { d: "M0 0V" + -h, stroke: "#2b1f10", "stroke-width": h * 0.09, "stroke-linecap": "round" }, g);
  el("path", { d: "M0 0V" + -h, stroke: "#d9c08a", "stroke-width": h * 0.045, "stroke-linecap": "round" }, g);
  var w = h * 0.62,
    t = -h * 0.98,
    b = -h * 0.55;
  el(
    "path",
    {
      d: "M0 " + t + "q" + w * 0.28 + " " + -h * 0.08 + " " + w * 0.52 + " 0t" + w * 0.48 + " 0l" + -w * 0.2 + " " + (b - t) / 2 + "l" + w * 0.2 + " " + (b - t) / 2 + "q" + -w * 0.24 + " " + h * 0.08 + " " + -w * 0.48 + " 0t" + -w * 0.52 + " 0z",
      fill: col,
      stroke: "#1a1206",
      "stroke-width": h * 0.03,
      "stroke-linejoin": "round",
    },
    g,
  );
  return g;
}
/* the big battle rule, shared by the entrance, the slow-down and the war marks: list = [{n, el, d}] */
function bigFight(list) {
  var n = 0,
    big = false;
  list.forEach(function (e) {
    n += e.n;
    if (e.n > 0 && (e.el || e.d === "castle" || e.d === "citadel" || (def(e.d) || {}).elite)) big = true;
  });
  return big || n >= 50;
}
/* capitals waiting to fall on this screen: until then the battle window still shows the old owner */
function momCap(at) {
  var x = MOM.q.filter(function (q) {
    return q.key === "capital" && q.at === at;
  })[0];
  return x ? x.cap : null;
}
function momLook() {
  if (!G || SIMQUIET || !UI || UI.screen !== "game") return;
  var L = MOM.look,
    n = (G.fx && G.fx.outs) || 0;
  if (L.cells !== cells || n < L.outs) {
    L.cells = cells;
    if (MOM.keep < 0) {
      L.outs = n;
      return;
    }
    /* same game, sent again because this player just went out: go on from what they had seen */
    L.outs = Math.min(n, MOM.keep);
    MOM.keep = -1;
  }
  if (n === L.outs) return;
  ((G.fx && G.fx.outq) || []).forEach(function (x) {
    if (x.s > L.outs && F[x.k])
      momAdd({
        key: "out",
        pri: 2,
        run: function () {
          return koScene(x);
        },
      });
  });
  L.outs = n;
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      momLook();
    } catch (e) {}
    return r;
  };
  var gm0 = guestMsg;
  guestMsg = function (m) {
    if (m && m.t === "spec" && m.map && G && !NET.spec && NET.seat && UI && UI.screen === "game") {
      MOM.cast = POL.cast;
      MOM.keep = MOM.look.outs;
    }
    return gm0.apply(this, arguments);
  };
  var ra0 = runAnims;
  runAnims = function () {
    if (MOM.cur) return;
    return ra0.apply(this, arguments);
  };
  var pb0 = polBanner;
  polBanner = function (a, b) {
    if (MOM.cur) {
      MOM.ban = [a, b];
      return;
    }
    return pb0.apply(this, arguments);
  };
  var ss0 = showScreen;
  showScreen = function (s) {
    if (s !== "game") {
      MOM.q = [];
      if (MOM.cur) {
        MOM.cur.x.done = null;
        MOM.cur.back = null;
        momEnd();
      }
    }
    return ss0.apply(this, arguments);
  };
})();
window.RealmMoments = { st: MOM, add: momAdd, end: momEnd, big: bigFight, cap: momCap, look: momLook, glyph: momGlyph };
