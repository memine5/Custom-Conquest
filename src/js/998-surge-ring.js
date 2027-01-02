/* ===== The range of Storm surge travels with its unit (Request KS) =====
   When a unit with Storm surge (or the Maelstrom) sets off, the outline of its range turns into a round ring of wind that goes along with it; when it
   stands, the ring becomes the outline of the new range. abWind (998-ability-marks) draws the ranges of everybody else as still pictures meanwhile:
   it asks srSrc() instead of aoeSrc(). SR.on = the rings on their way, by stack (space|owner|kind), each one act of 998-figure-move. The ring is one
   picture per colour and size (SR.pic), only its change of shape is drawn live. Without figures, under Reduce motion or with Effects on Minimal: none of this. */
var SR = { on: {}, pic: {}, n: 0 },
  SRMS = 420;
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
/* how far the outline is from the middle p in every direction (72 steps), and which way round it runs */
function srPolar(outs, p) {
  var R = [],
    i;
  for (i = 0; i < 72; i++) {
    var a = (i * Math.PI) / 36,
      dx = Math.cos(a),
      dy = Math.sin(a),
      far = 0;
    outs.forEach(function (O) {
      O.forEach(function (v, j) {
        var w = O[(j + 1) % O.length],
          ex = w[0] - v[0],
          ey = w[1] - v[1],
          d = dx * ey - dy * ex;
        if (Math.abs(d) < 1e-6) return;
        var t = ((v[0] - p[0]) * ey - (v[1] - p[1]) * ex) / d,
          s = ((v[0] - p[0]) * dy - (v[1] - p[1]) * dx) / d;
        if (t > far && s >= 0 && s <= 1) far = t;
      });
    });
    R.push(far);
  }
  var m =
    R.reduce(function (s, r) {
      return s + r;
    }, 0) / 72;
  return {
    r: R.map(function (r) {
      return r || m;
    }),
    m: m || 100,
  };
}
/* a picture of the wind line around these outlines */
function srPic(outs, col, pad) {
  var x0 = 1e9,
    y0 = 1e9,
    x1 = -1e9,
    y1 = -1e9;
  outs.forEach(function (O) {
    O.forEach(function (p) {
      x0 = Math.min(x0, p[0]);
      y0 = Math.min(y0, p[1]);
      x1 = Math.max(x1, p[0]);
      y1 = Math.max(y1, p[1]);
    });
  });
  var cv = document.createElement("canvas"),
    q = { cv: cv, x: x0 - 14, y: y0 - 14, w: x1 - x0 + 28, h: y1 - y0 + 28 };
  cv.width = Math.ceil(q.w * 2);
  cv.height = Math.ceil(q.h * 2);
  var c = cv.getContext("2d");
  c.scale(2, 2);
  c.translate(-q.x, -q.y);
  c.lineCap = c.lineJoin = "round";
  abWindDraw(c, { out: outs, col: col }, 1);
  return q;
}
function srPut(c, q, a) {
  if (a <= 0) return;
  c.globalAlpha = Math.min(1, a);
  c.drawImage(q.cv, q.x, q.y, q.w, q.h);
  c.globalAlpha = 1;
}
/* 36 points around 0, 0, the first in direction f: r(i) = how far */
function srLoop(f, r) {
  var P = [],
    i;
  for (i = 0; i < 36; i++) P.push([Math.cos(f + (i * Math.PI) / 18) * r(f + (i * Math.PI) / 18), Math.sin(f + (i * Math.PI) / 18) * r(f + (i * Math.PI) / 18)]);
  return P;
}
function srStart(u, g, key, old) {
  var K = figKit().KIT,
    a = g.r[0],
    b = u.at,
    col = clCol(u.owner),
    A = cells[a].p,
    B = cells[b].p,
    out0 = abOutline(srNs(a)),
    out1 = abOutline(srNs(b)),
    S0 = srPolar(out0, A),
    S1 = srPolar(out1, B),
    /* the Maelstrom leaves its old range behind */
    stays = aoeSrc().some(function (x) {
      return x.src === u && x.mid === a;
    }),
    q = { key: key, c: old ? old.c : A, f: old ? old.f : 0, R: old ? old.R : S0.m },
    f0 = q.f,
    c0 = q.c,
    R0 = q.R,
    d = g.dur,
    m0 = old ? 0 : Math.min(SRMS, d * 0.5),
    off0 = null,
    p0 = null,
    p1 = null,
    act;
  /* one picture per colour and size (in steps of 10), so that the line stays as strong as that of the outline */
  var base = Math.round((R0 + S1.m) / 20) * 10 || 10,
    pk = col + base;
  SR.pic[pk] =
    SR.pic[pk] ||
    srPic(
      [
        srLoop(0, function () {
          return base;
        }),
      ],
      col,
    );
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
        i0 = old ? 1 : K.ez(K.seg(ms, 0, m0)),
        i1 = K.ez(K.seg(ms, d, d + SRMS));
      if (!o) o = off0 || [A[0] - B[0], A[1] - B[1]];
      off0 = off0 || o;
      q.c = [B[0] + o[0] + (c0[0] - B[0] - off0[0]) * (1 - s), B[1] + o[1] + (c0[1] - B[1] - off0[1]) * (1 - s)];
      q.f = f0 + ms * 0.0011;
      q.R = R0 + (S1.m - R0) * s;
      if (!old && !stays && ms < 170) srPut(c, (p0 = p0 || srPic(out0, col)), 1 - ms / 170);
      var al = (old ? 1 : K.seg(ms, 0, 170)) * (1 - K.seg(ms, d + SRMS - 170, d + SRMS));
      c.save();
      c.translate(q.c[0], q.c[1]);
      if (i0 < 1 || i1 > 0) {
        var S = i1 > 0 ? S1 : S0,
          k = i1 > 0 ? i1 : 1 - i0;
        abWindDraw(
          c,
          {
            out: [
              srLoop(q.f, function (t) {
                var x = ((((t * 36) / Math.PI) % 72) + 72) % 72,
                  n = Math.floor(x),
                  r = S.r[n] + (S.r[(n + 1) % 72] - S.r[n]) * (x - n);
                return q.R + (r - q.R) * k;
              }),
            ],
            col: col,
          },
          1,
          al,
        );
      } else {
        c.rotate(q.f);
        c.scale(q.R / base, q.R / base);
        srPut(c, SR.pic[pk], al);
      }
      c.restore();
      c.globalAlpha = 1;
      if (ms > d + SRMS - 170) srPut(c, (p1 = p1 || srPic(out1, col)), K.seg(ms, d + SRMS - 170, d + SRMS));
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
