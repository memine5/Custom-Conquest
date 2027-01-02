/* ===== How things arrive on the painted map and leave it (Request KE) =====
   The new picture is painted at once (998-map-look). A canvas over the changed part still shows the old picture; on it the new thing builds up for
   half a second (walls rise, roads are laid, stars drop), land creeps from space to space (map events 2 s, Corruption 1 s), what is gone crumbles.
   Then the canvas is taken away and nothing moves. mtMoveSoon() is called before the land is painted again.
   No build-up: the first look at a game, another player's view, Reduce motion, Effects "Minimal", the battle window open, a space that was under fog
   before; with more than fxCap() x 2 things at once the rest simply appears. */
var MTM = { L: [], raf: 0, n: 0, old: [], tf: "", tfT: 0 },
  MTMS = 500,
  /* ground that creeps over the land: colour of the ground, of its front edge, of the edge when it goes again */
  MTCREEP = {
    frost: ["#dff1fa", "#ffffff", "#ffffff"],
    tide: ["#378fab", "#c9eff6", "#c9eff6"],
    growth: ["#2c6e35", "#8be04e", "#d9f7b0"],
    cinder: ["#2b1c1b", "#ff8a2a", "#ffd9a0"],
    corrupt: ["#1c1030", "#b56bff", "#fff1b8"],
    burnt: ["#3a2b26", "#ff9a3c", "#ffd9a0"],
    burn: ["#33231f", "#ff9a3c", "#ffd9a0"],
  };
function mtEase(u) {
  return u <= 0 ? 0 : u >= 1 ? 1 : 1 - (1 - u) * (1 - u) * (1 - u);
}
/* up from the ground, a little too high, then in its place */
function mtPop(u) {
  return u <= 0 ? 0 : u >= 1 ? 1 : u < 0.7 ? 1.14 * mtEase(u / 0.7) : 1.14 - 0.14 * ((u - 0.7) / 0.3);
}
/* the order in which land is taken: from what was there before (or from one end) to its neighbours. [[space, step, from x, from y]] */
function mtOrder(now, from) {
  var left = {},
    q = [],
    out = [];
  now.forEach(function (n) {
    left[n] = 1;
  });
  now.forEach(function (n) {
    var w = cells[n].nb.find(function (x) {
      return from.indexOf(x) >= 0;
    });
    if (w !== undefined) {
      delete left[n];
      q.push([n, 0, w]);
    }
  });
  for (;;) {
    while (q.length) {
      var a = q.shift(),
        p = cells[a[0]].p,
        o = a[2] === undefined ? p : cells[a[2]].p;
      out.push([a[0], a[1], (p[0] + o[0]) / 2, (p[1] + o[1]) / 2]);
      cells[a[0]].nb.forEach(function (w) {
        if (!left[w]) return;
        delete left[w];
        q.push([w, a[1] + 1, a[0]]);
      });
    }
    var k = Object.keys(left)[0];
    if (k === undefined) return out;
    delete left[k];
    q.push([+k, 0]);
  }
}
function mtMoveSoon(C, was, df, th) {
  if (!mlMoveOk() || fxLevel() === 0 || document.body.classList.contains("camslide")) return;
  var K = mlKit(),
    P = [],
    seen = function (n) {
      return was[n] && !was[n].fog && !C[n].fog && !C[n].smk && !C[n].veil;
    },
    items = function (x) {
      return K.buildList(C, [x], ML.E);
    },
    mk = function (x, t, cs, more) {
      cs = cs.filter(seen);
      if (cs.length) P.push(Object.assign({ x: x, t: t, cs: cs, m: x.m, T: MTMS }, more));
    };
  th.ways.forEach(function (x) {
    if (!x.fresh) return;
    /* only the new part of a road is laid */
    var S = {},
      g = [],
      i;
    MTM.old.forEach(function (y) {
      if (y.k === x.k && y.o === x.o) for (var j = 1; j < y.c.length; j++) S[y.c[j - 1] + "-" + y.c[j]] = S[y.c[j] + "-" + y.c[j - 1]] = 1;
    });
    for (i = 1; i < x.c.length; i++) if (!S[x.c[i - 1] + "-" + x.c[i]]) g.push([x.c[i - 1], x.c[i]]);
    if (g.length) mk(x, "way", [].concat.apply([], g), { g: g });
  });
  th.builds.forEach(function (x) {
    if (!x.fresh) return;
    if (x.area) {
      var a = x.more || x.cs,
        T = /^(frost|tide|growth|cinder)$/.test(x.k) ? 2000 : x.k === "corrupt" ? 1000 : 700,
        old = x.more ? mtLess(x.cs, x.more) : [];
      if (x.k === "soon") return;
      if (MTCREEP[x.k]) mk(x, "creep", a, { T: T, q: mtOrder(a.filter(seen), old), it: items(x) });
      else mk(x, "fade", a);
      if (x.less && x.less.length) mk(x, "clean", x.less, { T: T, q: mtOrder(x.less.filter(seen), old).reverse() });
    } else if (x.k === "burn") mk(x, "creep", x.cs, { q: mtOrder(x.cs, []), it: items(x) });
    else if (x.k === "chalk" || x.k === "link") mk(x, "fade", x.cs);
    else if (x.k === "dome" || x.k === "worm") mk(x, "ring", x.cs);
    else mk(x, "rise", x.cs, { it: items(x), T: x.k === "lair" ? 700 : MTMS, z: x.k === "star" ? 1 : 0 });
  });
  df.gone.forEach(function (x) {
    if (x.k === "soon" || x.k === "chalk") return;
    if (x.g !== undefined || x.last !== undefined) {
      var g = [];
      for (var i = 1; i < x.c.length; i++) g.push([x.c[i - 1], x.c[i]]);
      return mk(x, "way", x.cs, { g: g });
    }
    /* a trap that was sprung snaps shut instead (mtSnap) */
    if (x.k === "trap" && mtTrapNow(x.c)) return;
    if (x.k === "link") return mk(x, "fade", x.cs);
    if (x.k === "worm" || x.k === "burn") return mk(x, "clean", x.cs, { q: mtOrder(x.cs, []) });
    if (x.area) return mk(x, "clean", x.cs, { T: /^(frost|tide|growth|cinder)$/.test(x.k) ? 2000 : 1000, q: mtOrder(x.cs.filter(seen), []).reverse() });
    mk(x, "fall", x.cs, { it: items(x) });
  });
  P = P.slice(0, fxCap() === Infinity ? P.length : fxCap() * 2);
  /* parts that touch share one canvas */
  var S = [];
  P.forEach(function (p) {
    var b = [1e9, 1e9, -1e9, -1e9],
      m = p.m + 14;
    p.cs.forEach(function (n) {
      var q = C[n].bb;
      b = [Math.min(b[0], q[0] - m), Math.min(b[1], q[1] - m - (p.z ? 40 : 0)), Math.max(b[2], q[2] + m), Math.max(b[3], q[3] + m)];
    });
    var s = { b: b, P: [p] };
    for (var i = 0; i < S.length; i++) {
      var o = S[i].b;
      if (o[0] > s.b[2] || o[2] < s.b[0] || o[1] > s.b[3] || o[3] < s.b[1]) continue;
      s = { b: [Math.min(o[0], s.b[0]), Math.min(o[1], s.b[1]), Math.max(o[2], s.b[2]), Math.max(o[3], s.b[3])], P: S[i].P.concat(s.P) };
      S.splice(i, 1);
      i = -1;
    }
    S.push(s);
  });
  S.forEach(function (s) {
    s.n = S.length;
    mtSheet(C, s);
  });
}
/* the shape a part covers: its spaces and a rim of them */
function mtShape(c, C, cs, m) {
  c.beginPath();
  cs.forEach(function (n) {
    mlKit().cvPoly(c, C[n]);
  });
  c.fill();
  c.lineWidth = m * 2;
  c.stroke();
}
function mtCanvas(b, k) {
  var cv = document.createElement("canvas"),
    c = cv.getContext("2d");
  cv.width = Math.ceil((b[2] - b[0]) * k);
  cv.height = Math.ceil((b[3] - b[1]) * k);
  c.setTransform(k, 0, 0, k, -b[0] * k, -b[1] * k);
  c.lineJoin = c.lineCap = "round";
  return c;
}
function mtSheet(C, s) {
  var b = s.b,
    B = ML.box,
    w,
    h;
  b = [Math.max(b[0], B[0]), Math.max(b[1], B[1]), Math.min(b[2], B[0] + B[2]), Math.min(b[3], B[1] + B[3])];
  w = b[2] - b[0];
  h = b[3] - b[1];
  /* never more points than a phone paints easily in one frame */
  var k = Math.min(ML.k, 2, Math.sqrt((mobOn() ? 7e5 : 2.4e6) / (w * h * Math.min(3, s.n)))),
    lk = ML.land.width / B[2],
    c = mtCanvas(b, k),
    o = mtCanvas(b, k);
  /* the old picture, only where something happens */
  o.fillStyle = o.strokeStyle = "#000";
  s.P.forEach(function (p) {
    mtShape(o, C, p.cs, p.m + 4);
  });
  o.globalCompositeOperation = "source-in";
  o.drawImage(ML.land, (b[0] - B[0]) * lk, (b[1] - B[1]) * lk, w * lk, h * lk, b[0], b[1], w, h);
  c.canvas.className = "nmrun";
  c.canvas.style.cssText = "left:" + b[0] + "px;top:" + b[1] + "px;width:" + w + "px;height:" + h + "px";
  /* under the clouds: what lies in the fog stays there */
  var cl = document.getElementById("nmcloud"),
    box = document.getElementById("nmin");
  if (cl && cl.parentNode === box) box.insertBefore(c.canvas, cl);
  else box.appendChild(c.canvas);
  var a = { c: c, o: o.canvas, b: b, w: w, h: h, P: s.P, C: C, t0: performance.now(), T: 0 };
  s.P.forEach(function (p) {
    a.T = Math.max(a.T, p.T);
  });
  mtDraw(a, 0);
  mtRun(a);
}
function mtRun(a) {
  MTM.L.push(a);
  MTM.n++;
  if (!MTM.raf) MTM.raf = requestAnimationFrame(mtFrame);
}
function mtStop() {
  cancelAnimationFrame(MTM.raf);
  MTM.raf = 0;
  MTM.L.forEach(function (a) {
    mlFree(a.c.canvas);
  });
  MTM.L = [];
}
function mtFrame(now) {
  MTM.raf = 0;
  /* the land below is still being painted (mlLater): wait for it */
  if (ML.todo.length) {
    MTM.L.forEach(function (a) {
      if (!a.fn) a.t0 = now;
    });
    if (MTM.L.length) MTM.raf = requestAnimationFrame(mtFrame);
    return;
  }
  MTM.L = MTM.L.filter(function (a) {
    var t = now - a.t0;
    if (t < a.T && !document.body.classList.contains("inarena")) {
      try {
        if (a.fn) a.fn(a, Math.max(0, t / a.T));
        else mtDraw(a, Math.max(0, t));
        return true;
      } catch (e) {}
    }
    mlFree(a.c.canvas);
    if (a.o) mlFree(a.o);
    return false;
  });
  if (MTM.L.length) MTM.raf = requestAnimationFrame(mtFrame);
}
/* one standing thing at u of its way up; drop = it falls from the sky */
function mtItem(c, q, u, drop) {
  if (u <= 0) return;
  c.save();
  c.translate(q[0], q[1]);
  if (drop) {
    var y = u < 0.6 ? -70 * (1 - (u / 0.6) * (u / 0.6)) : -9 * Math.sin(((u - 0.6) / 0.4) * 3.1416);
    c.globalAlpha = Math.min(1, u * 4);
    c.translate(0, y);
  } else {
    var e = mtPop(u);
    c.scale(0.7 + 0.3 * e, e);
  }
  c.translate(-q[0], -q[1]);
  mlKit().itemPaint(c, q);
  c.restore();
}
/* a few bold bits that jump off */
function mtBits(c, x, y, u, i, col) {
  for (var j = 0; j < 3; j++) {
    var a = i * 2.1 + j * 2.2,
      r = 16 * u,
      z = 3.4 * (1 - u);
    c.fillStyle = col;
    c.strokeStyle = "#231a26";
    c.lineWidth = 1;
    c.beginPath();
    c.rect(x + Math.cos(a) * r - z, y - 8 - 20 * u + 34 * u * u + Math.sin(a) * r * 0.4 - z, z * 2, z * 2);
    c.fill();
    c.stroke();
  }
}
function mtDraw(a, t) {
  var c = a.c,
    C = a.C,
    K = mlKit();
  c.globalCompositeOperation = "source-over";
  c.globalAlpha = 1;
  c.clearRect(a.b[0], a.b[1], a.w, a.h);
  c.drawImage(a.o, a.b[0], a.b[1], a.w, a.h);
  c.globalCompositeOperation = "destination-out";
  c.fillStyle = c.strokeStyle = "#000";
  /* first what the old picture still hides, then what moves in front of it */
  a.P.forEach(function (p) {
    var u = Math.min(1, t / p.T),
      e = mtEase(u);
    if (p.t === "rise" || p.t === "fade") {
      c.globalAlpha = p.t === "fade" ? u : Math.max(0, (u - 0.78) / 0.22);
      if (c.globalAlpha > 0) mtShape(c, C, p.cs, p.m + 5);
      c.globalAlpha = 1;
    } else if (p.t === "fall") mtShape(c, C, p.cs, p.m + 5);
    else if (p.t === "ring") {
      var x = 0,
        y = 0;
      p.cs.forEach(function (n) {
        x += C[n].p[0] / p.cs.length;
        y += C[n].p[1] / p.cs.length;
      });
      c.beginPath();
      c.arc(x, y, e * (p.cs.length > 1 ? 150 : 44), 0, 6.2832);
      c.fill();
    } else if (p.t === "way") {
      c.lineWidth = 46;
      var d = u * p.g.length;
      p.g.forEach(function (g, i) {
        var v = Math.max(0, Math.min(1, d - i)),
          A = C[g[0]].p,
          Z = C[g[1]].p;
        if (!v) return;
        c.beginPath();
        c.moveTo(A[0], A[1]);
        c.lineTo(A[0] + (Z[0] - A[0]) * v, A[1] + (Z[1] - A[1]) * v);
        c.stroke();
      });
    } else
      mtSteps(p, u, function (n, v, q) {
        if (p.t === "clean") {
          c.beginPath();
          c.arc(q[2] + (C[n].p[0] - q[2]) * v, q[3] + (C[n].p[1] - q[3]) * v, 62 * mtEase(v), 0, 6.2832);
          c.fill();
        } else if (v > 0.72) {
          c.globalAlpha = (v - 0.72) / 0.28;
          mtShape(c, C, [n], 4);
          c.globalAlpha = 1;
        }
      });
  });
  c.globalCompositeOperation = "source-over";
  a.P.forEach(function (p) {
    var u = Math.min(1, t / p.T),
      N = p.it ? p.it.length : 0;
    if (p.t === "rise") {
      /* once in place the painted ones take over */
      p.it.forEach(function (q, i) {
        mtItem(c, q, Math.min(1, (u - (i / N) * 0.3) / 0.45), p.z && q[2] === "star");
      });
    } else if (p.t === "fall")
      p.it.forEach(function (q, i) {
        var v = Math.max(0, Math.min(1, (u - (i / N) * 0.25) / 0.7));
        if (v < 1) {
          c.save();
          c.globalAlpha = 1 - v * v;
          c.translate(q[0], q[1]);
          c.scale(1 + 0.25 * v, 1 - mtEase(v));
          c.translate(-q[0], -q[1]);
          K.itemPaint(c, q);
          c.restore();
          if (v > 0 && i % (N > 14 ? 3 : 1) === 0) mtBits(c, q[0], q[1], v, i, "#8d8794");
        }
      });
    else if (p.t === "creep" || p.t === "clean") {
      var col = MTCREEP[p.x.k] || ["#ffffff", "#ffffff", "#ffffff"];
      if (p.it && !p.by) {
        p.by = {};
        p.it.forEach(function (q) {
          var best = -1,
            bd = 1e9;
          p.cs.forEach(function (n) {
            var d = Math.hypot(C[n].p[0] - q[0], C[n].p[1] - q[1]);
            if (d < bd) {
              bd = d;
              best = n;
            }
          });
          /* the area had these spaces before: their thorns stand already */
          if (bd < 46) (p.by[best] = p.by[best] || []).push(q);
        });
      }
      mtSteps(p, u, function (n, v, q) {
        if (v >= 1) return;
        var r = 62 * mtEase(p.t === "clean" ? v : v / 0.6),
          x = q[2] + (C[n].p[0] - q[2]) * v,
          y = q[3] + (C[n].p[1] - q[3]) * v;
        c.save();
        c.beginPath();
        K.cvPoly(c, C[n]);
        c.clip();
        c.beginPath();
        c.arc(x, y, Math.max(0.1, r), 0, 6.2832);
        if (p.t === "creep") {
          c.globalAlpha = v < 0.72 ? 1 : 1 - (v - 0.72) / 0.28;
          c.fillStyle = col[0];
          c.fill();
        }
        if (r < 61) {
          c.strokeStyle = col[p.t === "clean" ? 2 : 1];
          c.lineWidth = 4;
          c.stroke();
        }
        c.restore();
        if (p.t === "creep")
          ((p.by && p.by[n]) || []).forEach(function (z) {
            mtItem(c, z, (v - 0.3) / 0.42);
          });
        else if (p.x.k === "corrupt" && v > 0.1) mtBits(c, C[n].p[0], C[n].p[1], v, n, "#6a4a8c");
      });
    }
  });
}
/* the spaces of a creeping area, each with how far it is (0 to 1) */
function mtSteps(p, u, fn) {
  var last = 0,
    n = p.q.length,
    one = p.T > 1000 ? 0.3 : 0.6;
  p.q.forEach(function (q) {
    last = Math.max(last, q[1]);
  });
  p.q.forEach(function (q, i) {
    /* neighbours a little after each other, the end at the end */
    var s = n < 2 ? 0 : ((p.t === "clean" ? i / (n - 1) : last ? q[1] / last : i / (n - 1)) * 0.92 + (0.08 * i) / (n - 1)) * (1 - one),
      v = n < 2 ? u : (u - s) / one;
    if (v > 0) fn(q[0], Math.min(1, v), q);
  });
}
/* ---- a trap that is sprung: for everybody who sees the space it comes up, snaps shut, then its effect plays ---- */
function mtTrapNow(n) {
  var f = G.tfx;
  if (!f || !f.ev) return false;
  if (f.t !== MTM.tf) {
    MTM.tf = f.t;
    MTM.tfT = Date.now();
  }
  return (
    Date.now() - MTM.tfT < 1500 &&
    f.ev.some(function (e) {
      return e.at === n;
    })
  );
}
/* how long hits and the effect of the trap wait for the snap */
function mtTrapWait(n) {
  return mtOn() && ML.land && mlMoveOk() && fxLevel() > 0 && !fogged(n) && mtTrapNow(n) ? MTMS : 0;
}
function mtSnap(e) {
  if (!mlKit().TRAPIT[e.k] || !ML.C || !ML.C[e.at] || !mtTrapWait(e.at)) return 0;
  var p = ML.C[e.at].p,
    b = [p[0] - 56, p[1] - 62, p[0] + 56, p[1] + 50],
    c = mtCanvas(b, Math.min(ML.k, 2)),
    col = clCol(e.o),
    it = mlKit().buildList(ML.C, [{ k: "trap", c: e.at, t: e.k, o: col, i: 0 }], ML.E);
  c.canvas.className = "nmrun";
  c.canvas.style.cssText = "left:" + b[0] + "px;top:" + b[1] + "px;width:112px;height:112px";
  document.getElementById("nmin").appendChild(c.canvas);
  mtRun({
    c: c,
    t0: performance.now(),
    T: MTMS + 120,
    fn: function (a, u) {
      var z = u < 0.35 ? 1.9 * mtEase(u / 0.35) : u < 0.62 ? 1.9 : 1.9 + 0.5 * mtEase((u - 0.62) / 0.12),
        y = u < 0.62 ? 1 : u < 0.72 ? 1 - 5 * (u - 0.62) : Math.min(1, 0.5 + 4 * (u - 0.72)),
        s = u > 0.35 && u < 0.62 ? Math.sin(u * 160) * 2.4 : 0;
      c.clearRect(b[0], b[1], 112, 112);
      c.globalAlpha = u > 0.82 ? Math.max(0, (1 - u) / 0.18) : 1;
      if (u > 0.62) {
        /* the snap: bold strokes outwards in the colour of its owner */
        var r = 22 + 26 * mtEase((u - 0.62) / 0.3);
        [["#231a26", 6], [col, 3.4]].forEach(function (w) {
          c.strokeStyle = w[0];
          c.lineWidth = w[1];
          c.beginPath();
          for (var i = 0; i < 8; i++) {
            var A = i * 0.7854 + 0.39;
            c.moveTo(p[0] + Math.cos(A) * r, p[1] + 4 + Math.sin(A) * r * 0.8);
            c.lineTo(p[0] + Math.cos(A) * (r + 9), p[1] + 4 + Math.sin(A) * (r + 9) * 0.8);
          }
          c.stroke();
        });
      }
      it.forEach(function (q) {
        c.save();
        c.translate(p[0] + s, p[1] + 12);
        c.scale(z * (2 - y), z * y);
        c.translate(-q[0], -q[1]);
        mlKit().itemPaint(c, q);
        c.restore();
      });
    },
  });
  return MTMS;
}
/* ---- cards that put something on the map: the thing builds itself up, so their older picture is left out; sound, log and timing stay ---- */
var MTPLACE = {};
["stone-build-fort", "stone-build-wall", "stone-build-shield", "stone-build-pontoon", "stone-build-road", "stone-stonemasons", "nature-root-bridge", "beast-scent-trail", "stars-wormhole", "arcana-arcane-gate", "spark-ignite", "spark-wildfire", "spark-scorched-earth", "spark-wall-of-fire", "spark-firestorm", "sleet-whispering-blizzard"]
  .concat(
    Object.keys(NBCARD).map(function (k) {
      return NBCARD[k];
    }),
    ["Star Chart", "Echo Star", "Stellar Drift", "Twin Stars", "Starfall Sky"].map(nbId),
  )
  .forEach(function (id) {
    MTPLACE[id] = 1;
  });
function mtPlaced(fx) {
  if (!fx || !G || fx.trig || !mtOn()) return false;
  var id = fx.cid === "illusion-encore" && fx.x && fx.x.as ? fx.x.as : fx.cid;
  /* a trap: only for who sees it lie there */
  return !!MTPLACE[id] || (!!TRAPT[id] && !!mlKit().TRAPIT[TRAPT[id].t] && (!TRAPT[id].hid || ctl(fx.k)));
}
(function () {
  var m0 = mapFx;
  mapFx = function (fx) {
    if (!mtPlaced(fx)) return m0.apply(this, arguments);
    var was = GQSKIP;
    GQSKIP = true;
    try {
      return m0.apply(this, arguments);
    } finally {
      GQSKIP = was;
    }
  };
})();
window.RealmMapMove = { st: MTM, place: MTPLACE, placed: mtPlaced, order: mtOrder, snap: mtSnap, wait: mtTrapWait };
