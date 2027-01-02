/* ===== Figures that move, arrive and are hit on the map (Request KA, Enhanced visuals) =====
   One canvas over the map (#figcv) for everything that acts, and one player: FMV.acts = what plays now, FMV.key = by stack. It runs only
   while something acts. The figure of an acting stack in its token is hidden (class fgact = only the figure, fgmv = everything but the
   part that takes the clicks), so clicks, picks and marks work as before. Rules of the scenes = moveScene, comeScene and atkScene of
   docs/boss-art. A move starts from the same place as the slide of a token (applyGlide in 140) and lasts as long as g.dur says. */
var FMV = { acts: [], key: {}, raf: 0, cv: null, pos: {}, posN: {}, hd: {}, ms: 0, n: 0, max: 0, fall: 0 },
  FMMAX = 5000;
function fmSpeed() {
  return figKit().MVSPD;
}
function fmCan() {
  return enhanced() && !reduceMo() && typeof Path2D !== "undefined" && UI && UI.screen === "game";
}
/* how long a slide lasts for a figure (startGlides): the speed Mitch chose, five seconds at most */
function fmDur(steps) {
  return Math.min(FMMAX, (240 * steps + 130 * (steps - 1)) / fmSpeed());
}
/* its size in the scenes of the review page (1 = a normal unit) */
function figZd(f) {
  var K = figKit(),
    U = K.UNITART[f.id];
  if (U.gu) return f.z0 / 0.27;
  if (U.bs || f.id === "firstguardian") return f.sh === "tre" ? K.BZW : K.BZ;
  return U.e || U.ct ? K.ELZ : 1;
}
function fmStart(a) {
  if (a.key) {
    var old = FMV.key[a.key];
    if (old) fmStop(old);
    FMV.key[a.key] = a;
  }
  a.t0 = a.t0 || performance.now();
  FMV.acts.push(a);
  FMV.n++;
  FMV.max = Math.max(FMV.max, FMV.acts.length);
  fmMark(a);
  if (!FMV.raf) FMV.raf = requestAnimationFrame(fmFrame);
  return a;
}
function fmStop(a) {
  var i = FMV.acts.indexOf(a);
  if (i >= 0) FMV.acts.splice(i, 1);
  if (a.key && FMV.key[a.key] === a) delete FMV.key[a.key];
  a.off = true;
  fmMark(a);
  /* an error at the end of one act must not stop the others, or the last picture would stay on the map */
  try {
    if (a.done) a.done();
  } catch (e) {
    FMV.err = e;
  }
}
/* the token of an acting stack shows only what the canvas does not */
function fmClass(key) {
  var a = FMV.key[key];
  return !a || a.off ? "" : a.hide || "";
}
function fmMark(a) {
  if (!a.key || !tokG || !tokG.querySelector) return;
  /* two stacks of one type can stand in one space (one of them hidden, spirits of two kinds): only the one that acts is hidden, and both come back */
  var L = tokG.querySelectorAll('[data-tok="' + a.key + '"]'),
    b = FMV.key[a.key],
    h = fmClass(a.key),
    is = function (t) {
      return t.getAttribute("data-fk") === b.fk;
    },
    one = L.length > 1 && b && b.fk && [].some.call(L, is);
  [].forEach.call(L, function (t) {
    var k = one && !is(t) ? "" : h;
    t.classList.toggle("fgact", k === "fgact");
    t.classList.toggle("fgmv", k === "fgmv");
  });
}
function fmCanvas() {
  var mw = document.querySelector(".mapwrap"),
    cv = FMV.cv,
    m = document.getElementById("map");
  if (!cv || !cv.isConnected) {
    cv = FMV.cv = document.createElement("canvas");
    cv.id = "figcv";
    mw.insertBefore(cv, m.nextSibling);
  }
  var w = mw.clientWidth,
    h = mw.clientHeight,
    d = Math.min(window.devicePixelRatio || 1, mobOn() ? 1.5 : 2);
  if (cv.__w !== w || cv.__h !== h || cv.__d !== d) {
    cv.__w = w;
    cv.__h = h;
    cv.__d = d;
    cv.width = Math.round(w * d);
    cv.height = Math.round(h * d);
  }
  if (cv.style.display === "none") cv.style.display = "";
  return cv;
}
/* Asking the page where something is, or whether this is a phone, makes it work out its whole layout, and while things move that costs
   50 ms on a phone. So it is asked once a second, and the camera is worked out from its own numbers. */
function fmBox(now) {
  var cv = FMV.cv;
  if (cv && cv.isConnected && cv.style.display !== "none" && now - FMV.ct < 1000 && FMV.vw === VPS.w + "x" + VPS.h) return cv;
  cv = fmCanvas();
  FMV.ct = now;
  FMV.vw = VPS.w + "x" + VPS.h;
  FMV.fx = fxLevel();
  var m = document.getElementById("map"),
    t = m.style.transform,
    r = cv.getBoundingClientRect(),
    q;
  if (t) m.style.transform = "";
  q = m.getBoundingClientRect();
  if (t) m.style.transform = t;
  FMV.b = [q.left - r.left, q.top - r.top, q.width, q.height];
  return cv;
}
/* the map on the canvas: [scale, x, y] */
function fmMat() {
  var m = document.getElementById("map"),
    v = m.getAttribute("viewBox").split(" ").map(Number),
    b = FMV.b,
    k = Math.min(b[2] / v[2], b[3] / v[3]),
    x = (b[2] - v[2] * k) / 2 - v[0] * k,
    y = (b[3] - v[3] * k) / 2 - v[1] * k,
    t = /translate\((-?[\d.]+)px, ?(-?[\d.]+)px\) scale\(([\d.]+)\)/.exec(m.style.transform || "");
  if (t) {
    k *= +t[3];
    x = x * t[3] + +t[1];
    y = y * t[3] + +t[2];
  }
  return [k, x + b[0], y + b[1]];
}
function fmFrame() {
  FMV.raf = 0;
  var now = performance.now(),
    t0 = now,
    L = FMV.acts.slice(),
    show = UI && UI.screen === "game" && !document.hidden && !document.body.classList.contains("inarena");
  FMV.now = now;
  L.forEach(function (a) {
    try {
      if (now >= a.t0 + a.dur * gqK()) fmStop(a);
      else if (a.tick) a.tick(now);
    } catch (e) {
      FMV.err = e;
      fmStop(a);
    }
  });
  if (!FMV.acts.length) {
    if (FMV.cv) {
      FMV.cv.style.display = "none";
      FMV.cv.width = FMV.cv.width;
    }
    return;
  }
  if (show) {
    try {
      var cv = fmBox(now),
        c = cv.getContext("2d"),
        M = fmMat(),
        d = cv.__d;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, cv.width, cv.height);
      FMV.acts.sort(function (a, b) {
        return (a.y || 0) - (b.y || 0);
      });
      FMV.acts.forEach(function (a) {
        var t = (now - a.t0) / gqK();
        if (t < 0) return;
        c.setTransform(M[0] * d, 0, 0, M[0] * d, M[1] * d, M[2] * d);
        c.lineCap = c.lineJoin = "round";
        c.globalAlpha = 1;
        try {
          a.draw(c, t);
        } catch (e) {
          FMV.err = e;
          a.dur = 0;
        }
        c.globalAlpha = 1;
      });
    } catch (e) {
      FMV.err = e;
    }
  } else if (FMV.cv && FMV.cv.style.display !== "none") {
    /* covered by the battle window: nothing may stand still beside it (the next visible frame asks for the canvas again) */
    FMV.cv.style.display = "none";
  }
  if (INSET && INSET.card) csCamDraw(now);
  FMV.ms = FMV.ms * 0.9 + (performance.now() - t0) * 0.1;
  FMV.raf = requestAnimationFrame(fmFrame);
}
/* the ring of the kingdom on the canvas, at 0, 0 */
function fmRing(c, f, x, y, z, a) {
  a *= f.hd || 1;
  if (a <= 0.02) return;
  var rx = (figKit().UNITART[f.id].rx || 42) * z;
  c.globalAlpha = 0.3 * a;
  c.beginPath();
  c.ellipse(x, y - z, rx, 8.4 * z, 0, 0, 6.2832);
  c.fillStyle = f.ring || "#000";
  c.fill();
  if (f.ring) {
    c.globalAlpha = a;
    var q = myRing(f);
    c.lineWidth = Math.max(2, 6.4 * z) + (q[1] > 1 ? 3.6 * z * (q[1] - 1) + 0.5 : 0);
    c.strokeStyle = "#17121c";
    c.stroke();
    c.lineWidth = Math.max(1.1, 3.6 * z) * q[1];
    c.strokeStyle = q[0];
    c.stroke();
  }
  c.globalAlpha = 1;
}
function fmText(c, s, x, y, px, a) {
  c.globalAlpha = a === undefined ? 1 : a;
  c.font = "700 " + px + "px \"Crimson Pro\",serif";
  c.lineJoin = "round";
  c.lineWidth = px * 0.28;
  c.strokeStyle = "#000";
  c.fillStyle = "#fff";
  c.strokeText(s, x, y);
  c.fillText(s, x, y);
  c.globalAlpha = 1;
}
/* ---- a move: f = figure, pts = the way as places of the foot, dur = until it stands, wait = stands still first ---- */
function fmMove(key, f, pts, dur, o) {
  var K = figKit(),
    KT = K.KIT,
    M = f.cut ? DISMOVE : K.MOVE[f.id];
  if (!M) return null;
  var n = pts.length - 1,
    T = Math.min(0.24 * n + 0.13 * (n - 1), 0.24 * n + 0.13 * (n - 1)),
    A = Math.min(0.12, T * 0.3),
    P = [],
    i,
    j;
  o = o || {};
  /* a soft bend in every space instead of a corner */
  for (i = 0; i < n; i++)
    for (j = 0; j <= 12; j++) {
      if (i && !j) continue;
      var u = j / 12,
        p = pts[Math.max(0, i - 1)],
        q = pts[i],
        r = pts[i + 1],
        s = pts[Math.min(n, i + 2)],
        k = 0.28,
        h = [2 * u * u * u - 3 * u * u + 1, u * u * u - 2 * u * u + u, -2 * u * u * u + 3 * u * u, u * u * u - u * u];
      P.push(
        [0, 1].map(function (d) {
          return h[0] * q[d] + h[1] * k * (i ? r[d] - p[d] : 2 * (r[d] - q[d])) + h[2] * r[d] + h[3] * k * (i + 2 <= n ? s[d] - q[d] : 2 * (r[d] - q[d]));
        }),
      );
    }
  var L = [0];
  for (i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  var all = L[L.length - 1] || 0.01,
    dist = function (t) {
      t = Math.max(0, Math.min(T, t));
      var v = all / (T - A);
      return t < A ? (v * t * t) / (2 * A) : t > T - A ? all - (v * (T - t) * (T - t)) / (2 * A) : v * (t - A / 2);
    },
    at = function (t) {
      var d = dist(t),
        i = 1;
      while (i < L.length - 1 && L[i] < d) i++;
      var u = (d - L[i - 1]) / (L[i] - L[i - 1] || 1),
        a = P[i - 1],
        b = P[i];
      return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
    };
  /* it turns only when the way really goes left or right */
  var N = [[0, o.dir || 1]],
    fc = N[0][1];
  for (i = 0; i < n; i++) {
    var dx = pts[i + 1][0] - pts[i][0],
      w = Math.abs(dx) < 14 ? fc : dx > 0 ? 1 : -1;
    if (!i) N[0][1] = fc = w;
    else if (w !== fc) {
      fc = w;
      for (j = 0; j < 200 && dist((T * j) / 200) < L[i * 12]; j++);
      N.push([(T * j) / 200, w]);
    }
  }
  var act,
    col = K.UNITART[f.id].gu && K.gcol(f.id, f.col),
    rate = T / dur,
    face = function (t) {
      var v = N[0][1],
        e = N.concat(act.fdir && act.fdir !== N[N.length - 1][1] ? [[T + 0.12, act.fdir]] : []);
      for (var i = 1; i < e.length; i++) v = K.akf(t, [e[i][0] - 0.05, v, e[i][0] + 0.07, e[i][1]]);
      return Math.abs(v) < 0.12 ? (v < 0 ? -0.12 : 0.12) : v;
    },
    wait = o.wait || 0,
    /* hidden units are see-through; one that hides or shows itself by this move changes on the way */
    hd0 = o.hd || f.hd || 1,
    hd1 = f.hd || 1,
    g1 = hd0 === hd1 ? f : Object.assign({}, f);
  f = g1;
  act = {
    key: key,
    hide: "fgmv",
    move: 1,
    end: pts[n],
    dur: wait + dur + K.MVEND / rate,
    /* when it stands in its place (then it only comes to a stop) */
    arr: wait + dur,
    draw: function (c, ms) {
      if (hd0 !== hd1) f.hd = hd0 + (hd1 - hd0) * KT.seg(ms, wait, wait + Math.min(500, dur));
      if (ms < wait) {
        /* stepping aside: it stands in its old place until it is time */
        if (o.aside) {
          act.y = pts[0][1];
          act.p = pts[0];
          fmRing(c, f, pts[0][0], pts[0][1], f.z, 1);
          figDraw(c, f, { sx: N[0][1] }, [pts[0][0], pts[0][1], f.z, f.z], false, 0);
          if (o.n > 1) fmText(c, o.n + "×", pts[0][0] + 42 * f.z * 0.98, pts[0][1] + 2.5, 10.5, f.hd);
        }
        return;
      }
      var t = (ms - wait) * rate,
        z = f.z,
        p = at(t),
        ab = K.abump,
        m = {
          t: t,
          T: T,
          z: z,
          col: col,
          p: p,
          f: face(t),
          d: dist(t) / z / 10,
          g: Math.min(KT.seg(t, 0, A), 1 - KT.seg(t, T - A * 0.7, T)),
          o: ab(t, 0, A * 0.6, A, A * 2.2),
          b: ab(t, T - 0.02, T + 0.09, T + 0.14, T + 0.42),
          h: Math.min(KT.ez(KT.seg(t, 0, Math.min(0.3, T * 0.45))), 1 - KT.ez(KT.seg(t, T - Math.min(0.3, T * 0.45), T))),
        },
        e = M.at(m),
        s = m.f < 0 ? -1 : 1;
      act.y = p[1];
      act.p = p;
      if (t < T) fmRing(c, f, p[0], p[1], z, 1);
      else if (act.hide !== "fgact") {
        /* it has arrived: ring, number and icons are the token's again, only the figure still comes to a stop */
        act.hide = "fgact";
        fmMark(act);
      }
      if (FMV.fx) {
        c.save();
        M.fx(c, m, at);
        c.restore();
        c.globalAlpha = 1;
      }
      e.x = (e.x || 0) * s;
      e.sx = (e.sx || 1) * m.f;
      figDraw(c, f, e, [p[0], p[1], z, z], false, e.w || 0);
      if (t < T && o.n > 1) fmText(c, o.n + "×", p[0] + 42 * z * 0.98, p[1] + 2.5, 10.5, f.hd);
    },
  };
  return act;
}
/* called from applyGlide for a token with a figure: true = the figure does the way itself */
function fmGlide(gi, g, at, o, d, x, y) {
  var f = gi.__fig;
  if (!f || g.tp || g.mp || g.ug || !fmCan()) return false;
  var key = at + "|" + o + "|" + d,
    ft = y + 42 * f.z,
    a = g.fm;
  if (a) {
    if (a.off) return true;
    a.fdir = gi.__fdir;
    return !!FMV.key[key] || !!g.part;
  }
  var ce = cells[at].p,
    way = function (r, ends) {
      return r.map(function (z, i) {
        var c = cells[z].p,
          s = i ? null : FMV.pos[r[0] + "|" + o + "|" + d];
        return s && s[2] > performance.now() - 60000 ? [s[0], s[1]] : [c[0] + (x - ce[0]) * (i === r.length - 1 ? 1 : 0.5), c[1] + ft - ce[1]];
      });
    };
  if (g.rf && g.part) {
    /* a part of the stack joins: each group walks in, the ones who were there stay */
    var ok = false;
    Object.keys(g.srcs || {}).forEach(function (src) {
      var b = fmMove(null, f, way([+src, at]), g.dur * 0.6, { n: g.srcs[src], wait: g.dur * 0.4 });
      if (!b) return;
      b.t0 = g.t0;
      b.fdir = gi.__fdir;
      g.fm = fmStart(b);
      ok = true;
    });
    return ok;
  }
  if (abBusy() >= fmCap()) {
    FMV.fall++;
    return false;
  }
  a = fmMove(key, f, way(g.r), g.rf ? g.dur * 0.6 : g.dur, { n: +gi.__fgn || 1, wait: g.rf ? g.dur * 0.4 : 0, dir: gi.__fdir, hd: FMV.hd[g.r[0] + "|" + o + "|" + d] });
  if (!a) return false;
  a.t0 = g.t0;
  a.fdir = gi.__fdir;
  a.fk = gi.getAttribute("data-fk");
  g.fm = fmStart(a);
  gi.classList.add("fgmv");
  return true;
}
/* how many may act at the same moment: the setting Effects at once, twice that on a PC (one figure is less work than a card picture).
   Measured: 16 moving figures on a PC and 6 on a slowed-down phone run as smoothly as round tokens. The others slide as still pictures */
function fmCap() {
  var c = fxCap();
  return c === Infinity ? c : Math.max(4, mobOn() ? c : c * 2);
}
/* ---- a unit arrives ---- */
function fmCome(tk, n, all, dl) {
  var f = tk.__fig,
    K = figKit(),
    KT = K.KIT,
    C = f && K.COME[f.id];
  if (!C) return false;
  var key = tk.getAttribute("data-tok"),
    old = FMV.key[key];
  if (old && old.come) {
    old.count += n;
    if (old.count >= all) {
      old.hide = "fgact";
      fmMark(old);
    }
    return true;
  }
  if (abBusy() >= fmCap()) return false;
  var x = +tk.getAttribute("data-x"),
    y = +tk.getAttribute("data-ft"),
    z = f.z,
    fl = tk.__fdir < 0,
    col = K.UNITART[f.id].gu ? K.gcol(f.id, f.col) : f.col,
    T = C.t,
    a = {
      key: key,
      fk: tk.getAttribute("data-fk"),
      hide: n >= all ? "fgact" : "",
      come: 1,
      count: n,
      y: y,
      t0: performance.now() + (dl || 0),
      dur: ((T + 0.95) * 1000) / K.CMSPD,
      draw: function (c, ms) {
        var t = (ms * K.CMSPD) / 1000,
          on = t < T,
          e = on ? C.at(t) : {},
          part = function (fn) {
            if (!fn || !FMV.fx) return;
            c.save();
            c.translate(x, y);
            c.scale(fl ? -z : z, z);
            fn.call(C, c, t, col);
            c.restore();
            c.globalAlpha = 1;
          };
        if (a.count < 2 && t > T + 0.4) {
          a.dur = 0;
          return;
        }
        part(C.bk);
        if (on) {
          c.save();
          if (C.clip) {
            c.beginPath();
            c.rect(x - 400, y - 900, 800, 900 + 3.5 * z);
            c.clip();
          }
          figDraw(c, f, e, [x, y, z, z], fl, e.w || 0);
          c.restore();
        } else if (a.hide) {
          a.hide = "";
          fmMark(a);
        }
        part(C.fx);
        if (a.count > 1 && t > T - 0.08) {
          var u = KT.seg(t, T - 0.08, T + 0.14),
            v = KT.seg(t, T + 0.5, T + 0.9),
            top = +tk.getAttribute("data-tp") - 2;
          c.textAlign = "center";
          fmText(c, "+" + a.count, x, top - 7 * (1 - Math.pow(1 - KT.seg(t, T - 0.08, T + 0.9), 2)), 13 * (0.5 + 0.5 * u + 0.25 * Math.sin(u * 3.14)), u * (1 - v));
          c.textAlign = "start";
        }
      },
    };
  /* the page waits for its turn: until then the new unit is not there yet */
  fmStart(a);
  return true;
}
/* ---- hit outside a battle: it flinches, or falls when the whole stack is gone ----
   Drawn in the coordinates of a battle scene (target at ART, ground ARG), looking at the attacker. */
var FMART = 274,
  FMARG = 152;
/* the target of a hit in scene coordinates: pose P; a ship that breaks is drawn as its two halves */
function figBody(c, f, P, x, zd, X, w, al) {
  if (!(X && X.split) || !P.k || !P.k["k-half"]) return figDraw(c, f, P, [x, FMARG, zd, 1], true, w, al);
  c.save();
  c.beginPath();
  c.rect(x - 400, FMARG - 400, 800, 405);
  c.clip();
  FMHALF.forEach(function (q, i) {
    var k = i ? P.k["k-half:1"] : P.k["k-half"];
    c.save();
    c.translate(x, FMARG);
    c.scale(-zd, zd);
    c.translate(0, -42);
    c.translate((k[3] || 0) + k[1], (k[4] || 0) + k[2]);
    c.rotate((k[0] * Math.PI) / 180);
    c.translate(-k[1], -k[2]);
    c.clip((q.p = q.p || new Path2D(q.d)));
    c.translate(0, 42);
    figDraw(c, f, {}, [0, 0, 1, 1], false, w, al);
    c.restore();
  });
  c.restore();
}
var FMHALF = [{ d: "M-90-90H4L-5-40L6-10L-6 12L5 28L-3 60H-90Z" }, { d: "M90-90H3L-6-40L5-10L-7 12L4 28L-4 60H90Z" }];
function fmHit(tk, kill, sp) {
  var ct = tk && tk.__ctf,
    f = (tk && tk.__fig) || ct;
  if (!f || !fmCan()) return false;
  /* a castle falls in the battle window or changes its colours by itself (998-castle-look) */
  if (ct && kill) return false;
  var K = figKit(),
    key = tk.getAttribute("data-tok"),
    old = FMV.key[key],
    X = K.DIE[f.id];
  /* it is on its way or still arriving: no second picture of it */
  if (old && (old.move || old.come) && !kill) return false;
  if (abBusy() >= fmCap()) return false;
  var x = +tk.getAttribute("data-x"),
    y = +tk.getAttribute("data-ft"),
    zd = figZd(f),
    B = f.z / zd,
    s = tk.__fdir < 0 ? 1 : -1,
    dcol = K.UNITART[f.id].gu ? K.gcol(f.id, f.col) : 0,
    end = kill ? X.t || 1.2 : 0.6,
    S = { ca: "#fff", z: 1, zd: zd, x: FMART, y: FMARG - 40 * zd, kill: kill, xs: [FMART], ht: [0], col: dcol };
  var pc = ct && clPainted(tk);
  if (pc) pc.style.visibility = "hidden";
  if (kill) {
    var g = tk.querySelector(".fgring");
    if (g && g.animate) g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: end * 1000, fill: "forwards" });
  }
  fmStart({
    key: kill ? null : key,
    hide: "fgact",
    y: y,
    dur: (end * 1000) / (sp || 1),
    done: pc
      ? function () {
          pc.style.visibility = "";
        }
      : null,
    draw: function (c, ms) {
      var v = (ms / 1000) * (sp || 1),
        P = K.ahurt(f.id, v, 0, kill, null, FMART);
      K.z(zd);
      c.translate(x, y);
      c.scale(s * B, B);
      c.translate(-FMART, -FMARG);
      figBody(c, f, P, FMART, zd, kill && X, Math.max(P.w || 0, v < 0.14 ? 0.85 * (1 - v / 0.14) : 0));
      if (kill && X.fx && FMV.fx) X.fx(c, v, zd, dcol, S);
    },
  });
  return true;
}
/* the number of a hit: rises a little and fades */
function fmNum(x, y, txt, ms) {
  if (!fmCan()) return false;
  fmStart({
    y: 1e6,
    dur: ms,
    hold: 1,
    draw: function (c, v) {
      var u = v / ms,
        e = 1 - (1 - u) * (1 - u);
      c.globalAlpha = u < 0.6 ? 1 : 1 - (u - 0.6) / 0.4;
      c.font = "800 13px system-ui,sans-serif";
      c.lineWidth = 3;
      c.strokeStyle = "#1a0a05";
      c.fillStyle = "#ff5a4a";
      c.strokeText(txt, x + 6 * e, y - 8 * e);
      c.fillText(txt, x + 6 * e, y - 8 * e);
    },
  });
  return true;
}
/* figures that stand on the map get their parts ready while nothing else happens, so the first move does not stutter */
var FMPREP = { q: [], on: 0 };
function fmPrep() {
  FMPREP.on = 0;
  if (!fmCan() || !FMPREP.q.length) return;
  if (!FMV.acts.length && !document.hidden) {
    var m = document.getElementById("map").getScreenCTM(),
      f = FMPREP.q.shift();
    if (m)
      try {
        figPics(figNode(f), f.z * m.a * Math.min(window.devicePixelRatio || 1, mobOn() ? 1.5 : 2));
      } catch (e) {}
  }
  if (FMPREP.q.length) FMPREP.on = window.requestIdleCallback ? requestIdleCallback(fmPrep, { timeout: 4000 }) : setTimeout(fmPrep, 300);
}
function fmPrepAll() {
  if (!fmCan()) return;
  var seen = {};
  FMPREP.q = [];
  Array.prototype.forEach.call(tokG.children, function (t) {
    var f = t.__fig,
      k = f && figKey(f) + f.z;
    if (f && !seen[k]) {
      seen[k] = 1;
      FMPREP.q.push(f);
    }
  });
  if (FMPREP.q.length && !FMPREP.on) FMPREP.on = setTimeout(fmPrep, 400);
}
/* ---- making room: when a type comes into a space or leaves it, the others walk to their new places ----
   A newcomer and the ones who step aside arrive together. Called at the end of drawTokens, while tokG is the copy that is not shown yet. */
var FMASIDE = 420;
function fmAside(was) {
  if (!fmCan() || !was) return;
  var now = performance.now();
  Object.keys(FMV.posN).forEach(function (k) {
    var a = FMV.key[k],
      p = was[k] && FMV.pos[k],
      q = FMV.posN[k];
    if (!p) return;
    /* on its way by a move or in another act: that one goes on */
    if (a && !a.aside) return;
    if (a) p = Math.hypot(a.end[0] - q[0], a.end[1] - q[1]) < 1 ? q : a.p || p;
    var d = Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (
      d < 2 ||
      d > 90 ||
      GLIDES.some(function (g) {
        return g.key === k;
      })
    )
      return;
    var gi = tokG.querySelector('[data-tok="' + k + '"]'),
      f = gi && gi.__fig,
      at = k.split("|")[0] + "|",
      end = 0;
    if (!f || (!a && abBusy() >= fmCap())) return;
    GLIDES.forEach(function (g) {
      if (g.key && g.key.indexOf(at) === 0 && g.t0) end = Math.max(end, g.t0 + g.dur);
    });
    var dur = Math.max(260, FMASIDE * Math.min(1, 0.5 + d / 40)) * gqK(),
      b = fmMove(k, f, [[p[0], p[1]], [q[0], q[1]]], dur, { n: +gi.__fgn || 1, wait: a ? 0 : Math.max(0, Math.min(6000, end - now - dur)), dir: gi.__fdir, aside: 1 });
    if (!b) return;
    b.aside = 1;
    b.fdir = gi.__fdir;
    b.fk = gi.getAttribute("data-fk");
    if (a) fmStop(a);
    if (fmStart(b)) gi.classList.add("fgmv");
  });
}
/* after every drawing: where each figure stands (a move starts from there), and acts of stacks that are gone */
(function () {
  var d0 = drawTokens;
  drawTokens = function () {
    var r,
      now = performance.now(),
      seen = {},
      was = FMV.was;
    FMV.posN = {};
    r = d0.apply(this, arguments);
    try {
      fmAside(was);
    } catch (e) {
      FMV.err = e;
    }
    FMV.was = FMV.posN;
    Object.keys(FMV.posN).forEach(function (k) {
      seen[k] = 1;
      FMV.pos[k] = FMV.posN[k].concat(now);
    });
    Object.keys(FMV.key).forEach(function (k) {
      if (!seen[k]) fmStop(FMV.key[k]);
      else if (FMV.key[k].fk) fmMark(FMV.key[k]);
    });
    fmPrepAll();
    return r;
  };
  /* which way a stack looks: where its last move went */
  var s0 = startGlides;
  startGlides = function () {
    var keep = GLIDES.slice(),
      r = s0.apply(this, arguments);
    if (enhanced())
      GLIDES.forEach(function (g) {
        if (keep.indexOf(g) >= 0 || !g.r) return;
        for (var i = g.r.length - 1; i > 0; i--) {
          var dx = cells[g.r[i]].p[0] - cells[g.r[i - 1]].p[0];
          if (Math.abs(dx) >= 14) {
            FIG.dir[g.key] = dx > 0 ? 1 : -1;
            return;
          }
        }
        var was = FIG.dir[g.r[0] + "|" + g.key.split("|").slice(1).join("|")];
        if (was) FIG.dir[g.key] = was;
      });
    return r;
  };
})();
window.RealmFigMove = { st: FMV, move: fmMove, hit: fmHit, come: fmCome, dur: fmDur, cap: fmCap };
