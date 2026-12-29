/* ===== Movement glide ===== */
var MVSEEN = -1,
  GLIDES = [];
var RTDEF = {};
function rtRelease(src, quiet) {
  var now = performance.now(),
    any = false;
  Object.keys(RTDEF).forEach(function (key) {
    var q = RTDEF[key];
    if (src !== null && q.src !== src) return;
    delete RTDEF[key];
    any = true;
    if (quiet) return;
    GLIDES = GLIDES.filter(function (g) {
      return g.key !== key;
    });
    var rdur = figWalks({ def: key.split("|")[2], owner: +key.split("|")[1], at: +key.split("|")[0] }) ? fmDur(Math.max(1, q.r.length - 1)) : Math.min(1600, 240 * Math.max(1, q.r.length - 1) + 300);
    GLIDES.push({ key: key, r: q.r, tp: 0, t0: now, dur: rdur });
    if (q.spd) {
      try {
        sprintTrail(key, +key.split("|")[1], rdur);
      } catch (e) {}
    }
  });
  return any;
}
function rtHeld(u) {
  for (var k in RTDEF) {
    if (RTDEF[k].ids[u.id]) return true;
  }
  return false;
}
function glideFor(at, o, d) {
  for (var i = GLIDES.length - 1; i >= 0; i--) {
    var g = GLIDES[i];
    if (g.key === at + "|" + o + "|" + d) return g;
  }
  return null;
}
function startGlides() {
  if (!G) return;
  var top = G.mvseq || 0;
  if (MVSEEN < 0) {
    MVSEEN = top;
    return;
  }
  if (top <= MVSEEN) return;
  var now = performance.now(),
    done = {};
  var rfk = {};
  G.units.forEach(function (u) {
    var m = u.mv;
    if (!m || !m.rf || m.s <= MVSEEN || u.dead || !m.r || m.r[m.r.length - 1] !== u.at) return;
    var key = u.at + "|" + u.owner + "|" + u.def,
      e = (rfk[key] = rfk[key] || { src: {}, n: 0 });
    e.n++;
    e.src[m.r[0]] = (e.src[m.r[0]] || 0) + 1;
  });
  G.units.forEach(function (u) {
    var m = u.mv;
    if (!m || m.s <= MVSEEN || u.dead || !m.r || m.r[m.r.length - 1] !== u.at) return;
    var key = u.at + "|" + u.owner + "|" + u.def;
    if (m.rt) {
      var q = (RTDEF[key] = RTDEF[key] || { src: m.r[0], r: m.r, ids: {}, t: Date.now(), spd: m.spd });
      q.ids[u.id] = 1;
      done[key] = 1;
      return;
    }
    if (m.ug) {
      done[key] = 1;
      return;
    }
    if (done[key]) return;
    done[key] = 1;
    var steps = Math.max(1, m.r.length - 1),
      cbz = false,
      dur = m.mp
        ? 1700
        : m.tp
          ? 420
          : m.ug
            ? 1000
            : m.rf
              ? 1700
              : figWalks(u) ? fmDur(steps) : Math.min(cbz ? 2000 : 2600, (cbz ? 320 : 240) * steps + (cbz ? 0 : 130 * (steps - 1)));
    GLIDES = GLIDES.filter(function (g) {
      return g.key !== key;
    });
    var rk = rfk[key],
      tot = G.units.filter(function (x) {
        return x.at === u.at && x.owner === u.owner && x.def === u.def && !x.dead && !hidU(x);
      }).length;
    GLIDES.push({
      key: key,
      r: m.r,
      mp: m.mp,
      tp: m.tp,
      ug: m.ug,
      rf: m.rf,
      cb: cbz,
      t0: now,
      dur: dur,
      srcs: rk ? rk.src : null,
      part: !!(rk && (rk.n < tot || Object.keys(rk.src).length > 1)),
    });
    glideFx(u, m, dur);
    if (m.tp && m.r && m.r.length > 1) {
      try {
        fxTeleport(m.r[0], m.r[m.r.length - 1], u.owner);
      } catch (e) {}
    }
  });
  MVSEEN = top;
}
function applyGlide2(cl, g, src, x, y, el2) {
  var g2 = {};
  for (var k in g) g2[k] = g[k];
  g2.r = [src, g.r[g.r.length - 1]];
  g2.part = false;
  g2.t0 = g.t0;
  cl.__clone = 1;
  var o = glideFor;
  glideFor = function () {
    return g2;
  };
  try {
    applyGlide(cl, 0, 0, 0, x, y);
  } finally {
    glideFor = o;
  }
}
function applyGlide(gi, at, o, d, x, y) {
  var g = glideFor(at, o, d);
  if (!g || !gi.animate) return;
  var el2 = performance.now() - g.t0;
  if (el2 >= g.dur * gqK()) return;
  /* a figure walks, rides, sails or flies by itself (998-figure-move) */
  if (!gi.__clone && fmGlide(gi, g, at, o, d, x, y)) return;
  var fr;
  if (g.mp)
    fr = [
      { opacity: 0, transform: "scale(.2)", transformOrigin: x + "px " + y + "px" },
      { opacity: 0, transform: "scale(.2)", transformOrigin: x + "px " + y + "px", offset: 0.5 },
      { opacity: 1, transform: "translateY(-12px) scale(1.12)", transformOrigin: x + "px " + y + "px", offset: 0.78 },
      { opacity: 1, transform: "translateY(0) scale(1)", transformOrigin: x + "px " + y + "px" },
    ];
  else if (g.tp)
    fr = [
      { opacity: 0, transform: "scale(.4)", transformOrigin: x + "px " + y + "px" },
      { opacity: 1, transform: "scale(1)", transformOrigin: x + "px " + y + "px" },
    ];
  else if (g.rf && g.part && !gi.__clone) {
    Object.keys(g.srcs || {}).forEach(function (src) {
      var cl = gi.cloneNode(true);
      cl.__clone = 1;
      cl.removeAttribute("data-tok");
      cl.classList.add("rfclone");
      Array.prototype.forEach.call(cl.querySelectorAll("text.lbl,text.hpl"), function (t) {
        t.remove();
      });
      var nn = g.srcs[src];
      if (nn > 1) {
        var lt = el("text", { class: "lbl", x: x + 8, y: y - 6, style: "font-size:10.5px;font-weight:700" }, cl);
        lt.textContent = nn + "\u00d7";
      }
      cl.style.pointerEvents = "none";
      tokG.appendChild(cl);
      applyGlide2(cl, g, +src, x, y, el2);
      setTimeout(
        function () {
          if (cl.parentNode) cl.parentNode.removeChild(cl);
        },
        Math.max(0, g.dur - el2) + 30,
      );
    });
    return;
  } else if (g.rf) {
    var sp = cells[g.r[0]].p,
      vb = CAM.tgt || CAM.vb,
      m2 = Math.min(vb[2], vb[3]) * 0.06,
      sx = sp[0],
      sy = sp[1],
      inV = sx > vb[0] + m2 && sx < vb[0] + vb[2] - m2 && sy > vb[1] + m2 && sy < vb[1] + vb[3] - m2;
    if (!inV) {
      var dx0 = sx - x,
        dy0 = sy - y,
        tm = 1;
      [
        [vb[0] + m2, 0],
        [vb[0] + vb[2] - m2, 0],
      ].forEach(function (q) {
        if (dx0) {
          var tt = (q[0] - x) / dx0;
          if (tt > 0 && tt < tm) tm = tt;
        }
      });
      [[vb[1] + m2], [vb[1] + vb[3] - m2]].forEach(function (q) {
        if (dy0) {
          var tt = (q[0] - y) / dy0;
          if (tt > 0 && tt < tm) tm = tt;
        }
      });
      sx = x + dx0 * tm;
      sy = y + dy0 * tm;
    }
    var tr = "translate(" + (sx - x) + "px," + (sy - y) + "px)";
    fr = [
      { transform: tr, opacity: 0, offset: 0 },
      { transform: tr, opacity: 0, offset: 0.3 },
      { transform: tr, opacity: 1, offset: 0.4 },
      { transform: tr, opacity: 1, offset: 0.55, easing: "ease-in-out" },
      { transform: "translate(0px,0px)", opacity: 1, offset: 1 },
    ];
  } else fr = glideFrames(g, at);
  /* while tokens are drawn off the page (998-perf-tokens) the slide is started once the token is on the map, so a token that
     is already sliding can stay and stacks on the same route can slide as one piece */
  if (PTOK.busy && !gi.__clone) {
    gi.__gl = { g: g, fr: fr, same: !g.tp && !g.mp && !g.rf && !g.cb };
    return;
  }
  glideRun(gi, g, fr);
}
function glideRun(gi, g, fr) {
  try {
    var an = gi.animate(fr, {
      duration: g.dur,
      easing: g.tp ? "ease-out" : g.ug ? "steps(8,jump-none)" : g.rf ? "linear" : fr.length > 2 && fr[1].offset !== undefined ? "linear" : "ease-in-out",
      fill: "none",
    });
    an.currentTime = performance.now() - g.t0;
  } catch (e) {}
}
/* the frames of a slide along its route, as offsets from the space where it ends */
function glideFrames(g, at) {
    var fr, pts = g.r.map(function (z) {
      var c = cells[z];
      return [c.p[0] - cells[at].p[0], c.p[1] - cells[at].p[1]];
    });
    if (g.cb) {
      var zz = [pts[0]];
      for (var zi = 0; zi < pts.length - 1; zi++) {
        var za = pts[zi],
          zb = pts[zi + 1],
          zdx = zb[0] - za[0],
          zdy = zb[1] - za[1],
          zl = Math.hypot(zdx, zdy) || 1;
        for (var zs = 1; zs <= MAXP; zs++) {
          var zt = zs / 5,
            zo = (zs % 2 ? 1 : -1) * 8;
          zz.push([za[0] + zdx * zt - (zdy / zl) * zo, za[1] + zdy * zt + (zdx / zl) * zo]);
        }
        zz.push(zb);
      }
      pts = zz;
    }
    /* a move that crosses several spaces glides to one, stops for a moment, then glides to the next */
    var stepped = !g.cb && !g.tp && !g.ug && !g.rf && pts.length > 2;
    if (stepped) {
      var tot = pts.length - 1 + 0.55 * (pts.length - 2),
        at2 = 0;
      fr = pts.map(function (p, pi) {
        var o = at2 / tot;
        at2 += 1 + (pi > 0 && pi < pts.length - 1 ? 0.55 : 0);
        return { transform: "translate(" + p[0] + "px," + p[1] + "px)", offset: o, easing: "ease-in-out" };
      });
      /* hold at every space on the way */
      var held = [];
      fr.forEach(function (f, fi) {
        held.push(f);
        if (fi > 0 && fi < fr.length - 1) {
          var o2 = f.offset + 0.55 / tot;
          held.push({ transform: f.transform, offset: o2, easing: "ease-in-out" });
        }
      });
      fr = held;
      fr[fr.length - 1].offset = 1;
    } else
      fr = pts.map(function (p) {
        return { transform: "translate(" + p[0] + "px," + p[1] + "px)" };
      });
  return fr;
}
/* where a slide is now, as an offset from the end of its route (worked out, not measured) */
function glideEase(p) {
  /* the browser's ease-in-out curve (.42,0,.58,1) */
  var lo = 0,
    hi = 1,
    t = p;
  for (var i = 0; i < 14; i++) {
    t = (lo + hi) / 2;
    if (3 * t * (1 - t) * (1 - t) * 0.42 + 3 * t * t * (1 - t) * 0.58 + t * t * t < p) lo = t;
    else hi = t;
  }
  return 3 * t * t * (1 - t) + t * t * t;
}
function glideStops(g) {
  var end = g.r[g.r.length - 1],
    fr = glideFrames(g, end);
  return fr.map(function (f, i) {
    var m = /translate\((-?[\d.e-]+)px,(-?[\d.e-]+)px\)/.exec(f.transform);
    return { o: f.offset === undefined ? i / Math.max(1, fr.length - 1) : f.offset, x: +m[1], y: +m[2] };
  });
}
function glidePos(g, now) {
  var S = (g.st = g.st || glideStops(g)),
    p = Math.max(0, Math.min(1, (now - g.t0) / (g.dur * gqK())));
  if (p >= 1) return [0, 0];
  for (var i = 1; i < S.length; i++)
    if (p <= S[i].o) {
      var a = S[i - 1],
        b = S[i],
        e = glideEase(b.o > a.o ? (p - a.o) / (b.o - a.o) : 1);
      return [a.x + (b.x - a.x) * e, a.y + (b.y - a.y) * e];
    }
  return [0, 0];
}
