/* ===== The range of Storm surge travels with its unit (Request KS) =====
   When a unit with Storm surge (or the Maelstrom) sets off, the outline of its range turns into a round ring of wind that goes along with it; when it
   stands, the ring becomes the outline of the new range. abWind (998-ability-marks) draws the ranges of everybody else as still pictures meanwhile:
   it asks srSrc() instead of aoeSrc(). SR.on = the rings on their way, by stack (space|owner|kind), each one act of 998-figure-move. The ring is one
   picture per colour and size (SR.pic), only its change of shape is drawn live. Without figures, under Reduce motion or with Effects on Minimal: none of this. */
var SR = { on: {}, pic: {}, n: 0 },
  SRMS = 420,
  SRP = ABGUST * 20;
function srCan() {
  return fmCan() && fxLevel() > 0;
}
function srKey(u) {
  return u.at + "|" + u.owner + "|" + u.def;
}
function srWalk(m) {
  return m && m.r && m.r.length > 1 && !m.tp && !m.mp && !m.ug && !m.rf && !m.rt;
}
/* the spaces of a range as this screen sees them */
function srNs(mid) {
  return cells[mid].nb
    .filter(function (w) {
      return cells[w] && !!cells[w].sea === !!cells[mid].sea && !cells[w].dungeon;
    })
    .concat([mid])
    .filter(function (n) {
      return !fogged(n);
    });
}
/* the ranges that are drawn as still outlines: a unit that is about to set off still has its old one, a unit on its way has none */
function srSrc() {
  var can = srCan();
  return aoeSrc().reduce(function (L, a) {
    var u = a.src,
      m = u.mv;
    if (!can || a.mid !== u.at) return L.concat([a]);
    if (SR.on[srKey(u)]) return L;
    if (MVSEEN >= 0 && srWalk(m) && m.s > MVSEEN && m.r[m.r.length - 1] === u.at && cells[m.r[0]]) {
      if (SR.on[m.r[0] + "|" + u.owner + "|" + u.def]) return L;
      return L.concat([Object.assign({}, a, { mid: m.r[0], cells: srNs(m.r[0]) })]);
    }
    return L.concat([a]);
  }, []);
}
/* the still outlines once more, without anything blowing in */
function srAgain() {
  var ov = document.getElementById("over"),
    g = ABWL.g;
  if (!ov || !g || g.parentNode !== ov) return;
  var nx = g.nextSibling;
  g.remove();
  abWind(ov, 1);
  if (nx) ov.insertBefore(ABWL.g, nx);
}
/* the outline of a range as SRP even points, the way the still picture draws it */
function srEven(O) {
  return figKit()
    .sgEven(
      O.map(function (p) {
        return [p[0] * 2, p[1] * 2];
      }),
      SRP,
    )
    .map(function (p) {
      return [p[0] / 2, p[1] / 2];
    });
}
/* a range on its way: its outlines, the biggest one (m = how far it is from the middle p on average) and which way round it runs */
function srShape(ns, p) {
  var outs = abOutline(ns),
    area = function (O) {
      return O.reduce(function (s, a, i) {
        var b = O[(i + 1) % O.length];
        return s + a[0] * b[1] - b[0] * a[1];
      }, 0);
    },
    best = outs.slice().sort(function (a, b) {
      return Math.abs(area(b)) - Math.abs(area(a));
    })[0],
    P = srEven(best);
  return {
    P: P,
    rest: outs.filter(function (O) {
      return O !== best;
    }),
    w: area(best) < 0 ? -1 : 1,
    m:
      P.reduce(function (s, v) {
        return s + Math.hypot(v[0] - p[0], v[1] - p[1]);
      }, 0) / P.length,
  };
}
/* which point of the outline belongs to direction f. The line looks the same after every two gusts, so the nearest of those will do:
   the ring then never has to twist by more than an eighth of a turn */
function srTurn(S, p, f) {
  var a = Math.atan2(S.P[0][1] - p[1], S.P[0][0] - p[0]),
    st = (4 * Math.PI) / ABGUST,
    n = Math.round(((f - a) * S.w) / st);
  return ((((n * 2 * SRP) / ABGUST) % SRP) + SRP) % SRP;
}
/* the ring at c with radius R, turned by f, k = how far it has become the outline S (1 = all of it) */
function srMix(c, R, f, w, S, o, k) {
  var P = [],
    i;
  for (i = 0; i < SRP; i++) {
    var t = f + (w * i * 2 * Math.PI) / SRP,
      x = c[0] + Math.cos(t) * R,
      y = c[1] + Math.sin(t) * R,
      q = k > 0 ? S.P[(i + o) % SRP] : null;
    P.push(q ? [x + (q[0] - x) * k, y + (q[1] - y) * k] : [x, y]);
  }
  return P;
}
/* a picture of the wind line alone around 0, 0 */
function srPic(R, w, col) {
  var d = 2 * R + 40,
    cv = document.createElement("canvas"),
    q = { cv: cv, x: -d / 2, y: -d / 2, w: d, h: d };
  cv.width = cv.height = Math.ceil(d * 2);
  var c = cv.getContext("2d");
  c.scale(2, 2);
  c.translate(d / 2, d / 2);
  c.lineCap = c.lineJoin = "round";
  abWindDraw(c, { out: [srMix([0, 0], R, 0, w, null, 0, 0)], col: col, raw: 1, nf: 1 }, 1);
  return q;
}
/* the colour inside: only once where it lies over a still range of the same kingdom or over another ring */
function srFill(c, P, col, a) {
  var n = FMV.now,
    f = SR.fr && SR.fr.n === n ? SR.fr : (SR.fr = { n: n, L: [] }),
    path = function (q, L) {
      L.forEach(function (v, i) {
        i ? q.lineTo(v[0], v[1]) : q.moveTo(v[0], v[1]);
      });
      q.closePath();
    },
    me = new Path2D();
  path(me, P);
  c.save();
  /* each one is cut out by itself: two that overlap each other would cancel out */
  Object.keys(ABWL.L).forEach(function (k) {
    if (ABWL.L[k].col === col) cut(ABWL.L[k].out);
  });
  f.L.forEach(function (e) {
    if (e[0] === col) cut([e[1]]);
  });
  c.globalAlpha = 0.17 * a;
  c.fillStyle = col;
  c.fill(me);
  c.restore();
  f.L.push([col, P]);
  function cut(outs) {
    var q = new Path2D();
    q.rect(-1e4, -1e4, 3e4, 3e4);
    outs.forEach(function (O) {
      path(q, O);
    });
    c.clip(q, "evenodd");
  }
}
/* how wide the ring is on its way: this part of its range */
var SRHALF = 0.55;
function srStart(u, g, key, old) {
  var K = figKit().KIT,
    a = g.r[0],
    b = u.at,
    col = clCol(u.owner),
    A = cells[a].p,
    B = cells[b].p,
    S0 = srShape(srNs(a), A),
    S1 = srShape(srNs(b), B),
    /* the Maelstrom leaves its old range behind */
    stays = aoeSrc().some(function (x) {
      return x.src === u && x.mid === a;
    }),
    w = S1.w,
    q = { key: key, c: old ? old.c : A, f: old ? old.f : Math.atan2(S0.P[0][1] - A[1], S0.P[0][0] - A[0]), R: old ? old.R : S0.m * SRHALF, k: 0 },
    f0 = q.f,
    c0 = q.c,
    R0 = q.R,
    /* it set off again while it was still opening: from the shape it has now */
    kk = old ? old.k : stays ? 0 : 1,
    F = old && old.k > 0 ? { P: old.P } : S0,
    of = old && old.k > 0 ? old.o : 0,
    R1 = S1.m * SRHALF,
    d = g.dur,
    m0 = kk ? Math.min(SRMS, d * 0.6) : 0,
    o1 = -1,
    off0 = null,
    act,
    base = Math.round((R0 + R1) / 20) * 10 || 10,
    pk = col + base + w;
  SR.pic[pk] = SR.pic[pk] || srPic(base, w, col);
  act = {
    y: -1e4,
    hold: 1,
    sr: 1,
    t0: g.t0,
    dur: d + SRMS,
    draw: function (c, ms) {
      var s = Math.min(1, ms / d),
        mv = FMV.key[key],
        o = s >= 1 ? [0, 0] : mv && mv.move && mv.p ? [mv.p[0] - mv.end[0], mv.p[1] - mv.end[1]] : mv && mv.move ? null : glidePos(g, performance.now()),
        k0 = m0 ? kk * (1 - K.ez(K.seg(ms, 0, m0))) : 0,
        k1 = K.ez(K.seg(ms, d, d + SRMS));
      if (!o) o = off0 || [A[0] - B[0], A[1] - B[1]];
      off0 = off0 || o;
      q.c = [B[0] + o[0] + (c0[0] - B[0] - off0[0]) * (1 - s), B[1] + o[1] + (c0[1] - B[1] - off0[1]) * (1 - s)];
      q.f = f0 + w * ms * 0.0011;
      q.R = R0 + (R1 - R0) * s;
      q.k = k1 || k0;
      if (k1 > 0 && o1 < 0) {
        o1 = srTurn(S1, B, q.f);
        /* the still picture that takes over is made ready now, so that there is no gap */
        new Image().src = abWindPic({ k: "", out: abOutline(srNs(b)), col: col }).getAttribute("href");
      }
      q.o = k1 > 0 ? o1 : of;
      q.P = k1 > 0 ? S1.P : F.P;
      var al = stays && !old ? K.seg(ms, 0, 170) : 1,
        L = srMix(q.c, q.R, q.f, w, { P: q.P }, q.o, q.k);
      srFill(c, L, col, al);
      c.globalAlpha = 1;
      if (q.k > 0) abWindDraw(c, { out: [L], col: col, raw: 1, nf: 1 }, 1, al);
      else {
        var p = SR.pic[pk];
        c.save();
        c.translate(q.c[0], q.c[1]);
        c.rotate(q.f);
        c.scale(q.R / base, q.R / base);
        c.globalAlpha = al;
        c.drawImage(p.cv, p.x, p.y, p.w, p.h);
        c.restore();
      }
      /* small parts of a range cut off by the coast come and go by themselves */
      if (!old && !stays && S0.rest.length && ms < 170) abWindDraw(c, { out: S0.rest, col: col }, 1, 1 - ms / 170);
      if (S1.rest.length && ms > d + SRMS - 170) abWindDraw(c, { out: S1.rest, col: col }, 1, K.seg(ms, d + SRMS - 170, d + SRMS));
      c.globalAlpha = 1;
    },
    done: function () {
      if (SR.on[key] !== q) return;
      delete SR.on[key];
      srAgain();
    },
  };
  q.act = act;
  SR.on[key] = q;
  SR.n++;
  fmStart(act);
}
/* after every drawing: rings for units that have just set off, and no ring for a unit that is gone */
function srCheck() {
  var now = performance.now(),
    has = {},
    ch = false;
  if (srCan() && G && UI && UI.screen === "game")
    aoeSrc().forEach(function (a) {
      var u = a.src,
        k = srKey(u);
      if (a.mid !== u.at || has[k] || (!abToks(u.at).length && fogged(u.at))) return;
      has[k] = 1;
      if (!srWalk(u.mv)) return;
      var g = GLIDES.filter(function (g) {
        return g.key === k && !g.tp && !g.mp && !g.ug && !g.rf && g.t0 + g.dur * gqK() > now + 60;
      })[0];
      if (!g || (SR.on[k] && SR.on[k].g === g)) return;
      var ok = g.r[0] + "|" + u.owner + "|" + u.def,
        old = SR.on[k] || SR.on[ok];
      if (old) {
        delete SR.on[old.key];
        fmStop(old.act);
      }
      srStart(u, g, k, old);
      SR.on[k].g = g;
      ch = true;
    });
  Object.keys(SR.on).forEach(function (k) {
    if (has[k]) return;
    var q = SR.on[k];
    delete SR.on[k];
    fmStop(q.act);
    ch = true;
  });
  if (ch) srAgain();
}
(function () {
  var d0 = drawTokens;
  drawTokens = function () {
    var r = d0.apply(this, arguments);
    try {
      srCheck();
    } catch (e) {
      FMV.err = e;
    }
    return r;
  };
})();
window.RealmSurgeRing = { st: SR, src: srSrc, check: srCheck };
