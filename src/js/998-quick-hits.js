/* ===== Quick hits (Request JZ): attacks on units while they move show only their hits, on the map, many at the same moment =====
   Storm surge (with Rising heat, Squall and the Maelstrom), Neutron Star, Wall of Fire and Firestorm mark their entry in G.oa with
   q = surge | star | fire (qkMark in 110). Such an entry never enters the queue of the battles (AQ): no dice, no zoom window, nothing
   waits for it. It plays when the moving units reach its space; everything due within QKT ms is one batch: one redraw of the tokens
   when it starts (destroyed units stay until they are hit), one when the hits land. The rolls are in the Log. */
var QKSEEN = -1,
  QKT = 90,
  QKHIT = 260,
  QKDUE = [],
  QKTM = 0;
function qkPlay() {
  var now = Date.now(),
    es;
  /* the battle window covers the map (a retreat past a Storm Elemental): wait for a gap between battles, for 20 seconds at most */
  if (ARN) {
    QKDUE = QKDUE.filter(function (x) {
      return now - x.t < 20000;
    });
    if (QKDUE.length) {
      clearTimeout(QKTM);
      QKTM = setTimeout(qkPlay, 300);
    }
    return;
  }
  es = QKDUE.filter(function (x) {
      return x.t <= now + QKT;
    });
  if (!es.length) return;
  QKDUE = QKDUE.filter(function (x) {
    return es.indexOf(x) < 0;
  });
  if (!G || !UI || UI.screen !== "game") return;
  var by = {},
    gone = [],
    calm = reduceMo();
  es.forEach(function (x) {
    var e = x.e;
    (e.h.length ? e.h : [null]).forEach(function (h) {
      var at = h && h.sp !== undefined ? h.sp : e.at,
        b = (by[at] = by[at] || { h: {}, sf: [], q: e.q || "abil" });
      (e.sf || []).forEach(function (s) {
        if (b.sf.indexOf(s) < 0) b.sf.push(s);
      });
      if (!h) return;
      b.q = e.q || "abil";
      var k = h.to + "|" + h.td;
      if (b.h[k]) b.h[k].a += h.a;
      else b.h[k] = { to: h.to, td: h.td, a: h.a };
    });
    if (x.gh) gone = gone.concat(x.gh);
    else if (!calm)
      (e.g || []).forEach(function (g) {
        var o = { o: g.o, d: g.d, u: g.u },
          s = g.sp !== undefined ? g.sp : e.at;
        (GHOST[s] = GHOST[s] || []).push(o);
        gone.push([s, o]);
      });
  });
  if (gone.length) drawTokens();
  /* every space has its own moment: the scene of a Storm surge with figures says when it hits */
  var tm = {};
  Object.keys(by).forEach(function (n) {
    var w = calm ? 0 : qkDraw(+n, by[n], Object.keys(by[n].h).length > 0) || QKHIT;
    (tm[w] = tm[w] || []).push(+n);
  });
  Object.keys(tm).forEach(function (w, i) {
    setTimeout(qkLand, +w, by, tm[w], gone.filter(function (x) {
      return tm[w].indexOf(+x[0]) >= 0 || (!i && !by[x[0]]);
    }));
  });
}
function qkLand(by, ns, gone) {
      gone.forEach(function (x) {
        var L = GHOST[x[0]],
          i = L ? L.indexOf(x[1]) : -1;
        if (i >= 0) L.splice(i, 1);
        if (L && !L.length) delete GHOST[x[0]];
      });
      if (!G || !UI || UI.screen !== "game") return;
      if (gone.length) drawTokens();
      ns.forEach(function (n) {
        if (cells[n])
          Object.keys(by[n].h).forEach(function (k) {
            hitOnly(+n, by[n].h[k], 1);
          });
      });
}
/* the picture: a bolt of lightning, a falling star or a burst of flames; a miss is only a gust */
function qkDraw(n, b, hit) {
  if (reduceMo() || !cells[n] || fogged(n) || b.q === "abil") return 0;
  if (b.q === "surge") {
    var ab = abSurge(n, b, hit);
    if (ab) return ab;
  }
  var L = pfxTop();
  if (!L) return;
  var x = cells[n].p[0],
    y = cells[n].p[1],
    col = { surge: "#bfe9ff", star: "#6fdcff", fire: "#ff9a3c" }[b.q] || "#bfe9ff",
    g = mfx(L, "g", { "pointer-events": "none", class: "qkhit" }),
    full = fxLevel() > 0 && fxSlot(700),
    line = function (d, c, w, dl, dur) {
      sAn(
        mfx(g, "path", { d: d, fill: "none", stroke: c, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round" }),
        [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.55 }, { opacity: 0 }],
        { duration: dur, delay: dl },
      );
    };
  if (!hit) {
    if (full) {
      line("M" + (x - 17) + " " + (y - 3) + "q9 -7 17 0t15 -3", col, 2.4, 0, 520);
      line("M" + (x - 11) + " " + (y + 5) + "q8 -6 14 0t12 -2", col, 2, 90, 480);
    }
  } else {
    if (full && b.q === "surge") {
      /* a streak from each surging unit, then the bolt */
      b.sf.slice(0, 4).forEach(function (s) {
        if (cells[s] && !fogged(s)) line("M" + cells[s].p[0] + " " + cells[s].p[1] + "L" + x + " " + y, col, 1.8, 0, 300);
      });
      var bolt = "M" + (x + 5) + " " + (y - 46) + "l-9 19l8 2l-12 23";
      line(bolt, "#173a52", 6, 120, 380);
      line(bolt, "#f4fcff", 3, 120, 380);
    } else if (full && b.q === "star") {
      line("M" + (x + 30) + " " + (y - 44) + "L" + x + " " + y, "#12304a", 6, 60, 380);
      line("M" + (x + 30) + " " + (y - 44) + "L" + x + " " + y, col, 3, 60, 380);
    } else if (full) {
      [-9, 0, 9].forEach(function (d, i) {
        var f = mfx(g, "path", {
          d: "M" + (x + d) + " " + (y + 9) + "q-8 -9 0 -22q8 13 0 22z",
          fill: i === 1 ? "#ffd76a" : "#ff7a2a",
          stroke: "#5a1c08",
          "stroke-width": 1.4,
        });
        sAn(f, [{ transform: "scale(.2)", opacity: 0 }, { transform: "scale(1.25)", opacity: 1, offset: 0.4 }, { transform: "scale(.7)", opacity: 0 }], {
          duration: 480,
          delay: 90 + i * 40,
          easing: "ease-out",
        });
      });
    }
    var r = mfx(g, "circle", { cx: x, cy: y, r: 20, fill: "none", stroke: col, "stroke-width": 3 });
    sAn(r, [{ transform: "scale(.2)", opacity: 0 }, { transform: "scale(.6)", opacity: 0.95, offset: 0.3 }, { transform: "scale(1.3)", opacity: 0 }], {
      duration: 460,
      delay: QKHIT - 60,
      easing: "ease-out",
    });
  }
  sRm(g, 800);
}
(function () {
  var w0 = watchBattles;
  watchBattles = function () {
    try {
      if (G && UI && UI.screen === "game") {
        var oa = G.oa || { n: 0, ev: [] };
        /* a game that was just opened: what happened before is not played */
        if (OASEEN < 0 || OASEEN > oa.n || QKSEEN > oa.n) QKSEEN = oa.n;
        if (oa.n > QKSEEN) {
          var nw = oa.ev.filter(function (e) {
            return e.q && e.n > QKSEEN;
          });
          QKSEEN = oa.n;
          if (nw.length) {
            try {
              startGlides();
            } catch (e) {}
            nw.forEach(function (e) {
              if (fogged(e.at)) return;
              var w = reduceMo() ? 0 : Math.max(0, glideArrive(e.at));
              QKDUE.push({ t: Date.now() + w, e: e });
              setTimeout(qkPlay, w);
            });
          }
        }
      }
    } catch (e) {}
    return w0.apply(this, arguments);
  };
})();
window.RealmQuick = {
  due: function () {
    return QKDUE.length;
  },
};
