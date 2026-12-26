/* ===== Region completed (Request JA) =====
   Part of the space capture animation: 290 compares the owners and flashes every captured space (polRipple); it then calls
   rgnCaptured(changed, before, delays, anim). When a captured space gives one of this screen's players a whole region, the glow runs
   out from that space around the region's border, the region's own bonus pops up and a short sound plays. Everything only fades or
   moves and is removed after one play. */
var RGNST = { log: [], edge: {}, cells: null, of: null };
/* the region a space belongs to, or -1 */
function rgnOf(n) {
  if (RGNST.cells !== cells || !RGNST.of) {
    RGNST.cells = cells;
    RGNST.edge = {};
    RGNST.of = {};
    regs.forEach(function (g, r) {
      g.cells.forEach(function (c) {
        RGNST.of[c] = r;
      });
    });
  }
  return RGNST.of[n] === undefined ? -1 : RGNST.of[n];
}
/* the bonus kingdom k gets from region r */
function rgnBonus(r, k) {
  return regs[r].bonus + (tHas(k, "regp") ? 2 : 0);
}
/* would kingdom k hold region r if it held exactly the spaces has(n) says? (the rule of holdsR) */
function rgnHeld(r, k, has) {
  if (tHas(k, "regsp") || !regs[r].cells.length) return false;
  var n = regs[r].cells.filter(has).length,
    all = regs[r].cells.length;
  return n === all || (tHas(k, "nearreg") && n >= 1 && n >= all - 1);
}
/* the outer border of a region as segments (an edge that belongs to one of its spaces only) */
function rgnEdge(r) {
  rgnOf(0);
  if (RGNST.edge[r]) return RGNST.edge[r];
  var cnt = {},
    seg = {};
  regs[r].cells.forEach(function (n) {
    var s = slSegs(n);
    Object.keys(s).forEach(function (k) {
      cnt[k] = (cnt[k] || 0) + 1;
      seg[k] = s[k];
    });
  });
  return (RGNST.edge[r] = Object.keys(cnt)
    .filter(function (k) {
      return cnt[k] === 1;
    })
    .map(function (k) {
      return seg[k];
    }));
}
function rgnSound(dl) {
  if (!sndOk("turn")) return;
  sndPlay("ui-region", 0, function () {
    [392, 523, 659].forEach(function (f, i) {
      sndTone({ at: dl + i * 90, dur: i === 2 ? 520 : 240, type: "triangle", f0: f, f1: f, gain: 0.06, atk: 0.01, wet: 0.2 });
    });
    sndTone({ at: dl, dur: 260, type: "sine", f0: 131, f1: 98, gain: 0.07, atk: 0.005 });
  });
}
function rgnGlow(r, k, n, dl) {
  var L = pfxTop();
  if (!L) return;
  var col = (F[k] && F[k].c) || "#ffe08a",
    lvl = fxLevel(),
    full = lvl > 0 && fxSlot(1900),
    g = el("g", { class: "rgndone", "pointer-events": "none" }, L),
    p = cells[n].p;
  if (full) {
    /* the border in rings, by distance from the space that completed it: each ring only fades */
    var E = rgnEdge(r).map(function (s) {
        return { s: s, d: Math.hypot((s[0][0] + s[1][0]) / 2 - p[0], (s[0][1] + s[1][1]) / 2 - p[1]) };
      }),
      far = Math.max.apply(
        null,
        E.map(function (e) {
          return e.d;
        }).concat(1),
      ),
      N = lvl > 1 ? 5 : 2,
      d = [];
    E.forEach(function (e) {
      var b = Math.min(N - 1, Math.floor((e.d / far) * N));
      d[b] = (d[b] || "") + "M" + e.s[0].join(" ") + "L" + e.s[1].join(" ");
    });
    d.forEach(function (path, i) {
      if (!path) return;
      var b = el("g", { opacity: 0 }, g),
        a = { d: path, fill: "none", "stroke-linecap": "round" };
      el("path", Object.assign({ stroke: col, "stroke-width": 9, "stroke-opacity": 0.45 }, a), b);
      el("path", Object.assign({ stroke: "#fff6d0", "stroke-width": 3 }, a), b);
      b.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], {
        duration: 1300,
        delay: dl + 180 + i * 90,
        easing: "ease-out",
      });
    });
  }
  var q = regs[r].badge,
    b = cells[q] ? cells[q].p : p,
    t = mfx(g, "text", { style: "font-size:" + Math.round(Math.max(26, Math.min(80, (19 * CAM.vb[2]) / Math.max(1, svg.clientWidth || VPS.w)))) + "px", x: b[0], y: b[1] - 10, "text-anchor": "middle", class: "rgnnum", opacity: 0 }, "+" + rgnBonus(r, k));
  t.animate(
    [
      { opacity: 0, transform: "translateY(8px) scale(.4)" },
      { opacity: 1, transform: "translateY(-4px) scale(1.25)", offset: 0.22 },
      { opacity: 1, transform: "translateY(-8px) scale(1)", offset: 0.7 },
      { opacity: 0, transform: "translateY(-24px) scale(1)" },
    ],
    { duration: 1500, delay: dl + 260, easing: "ease-out" },
  );
  polKill(g, (dl + 2100) * gqK());
}
function rgnCaptured(ch, before, delays, anim) {
  if (!G || G.ph === 0) return [];
  var got = [],
    was = {};
  ch.forEach(function (n) {
    var r = rgnOf(n);
    if (r < 0) return;
    seatKs().forEach(function (k) {
      if (!ctl(k) || isOff(k) || !ownC(cells[n], k)) return;
      var key = r + "|" + k;
      if (was[key] !== undefined) return;
      was[key] =
        !holdsR(r, k) ||
        rgnHeld(r, k, function (c) {
          return String(before[c]).split("/").indexOf(String(k)) >= 0;
        });
      if (was[key]) return;
      /* the last of its captured spaces to flash is the one that completes it */
      var last = n;
      ch.forEach(function (m) {
        if (rgnOf(m) === r && (delays[m] || 0) >= (delays[last] || 0)) last = m;
      });
      got.push({ r: r, k: k, n: last, dl: delays[last] || 0, b: rgnBonus(r, k) });
    });
  });
  got.slice(0, 4).forEach(function (x) {
    if (anim) rgnGlow(x.r, x.k, x.n, x.dl);
  });
  if (got.length) {
    RGNST.log.push.apply(RGNST.log, got);
    if (RGNST.log.length > 40) RGNST.log.splice(0, RGNST.log.length - 40);
    rgnSound(got[0].dl + 200);
  }
  return got;
}
window.RealmRegion = { st: RGNST, of: rgnOf, bonus: rgnBonus, held: rgnHeld, edge: rgnEdge, captured: rgnCaptured };
