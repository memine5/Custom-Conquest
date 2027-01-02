/* ===== The painted map (Request KD, Enhanced visuals) =====
   Land, homelands, sea, borders, dungeons, income banners, fog, smoke and captured sea as pictures behind the map. The drawings are docs/map-art
   (one copy for the review page and the game: assemble.js writes them into the page as RealmMapKit()).
   #nmwrap lies under #map inside .mapwrap; #nmin in it is measured in map units and follows the camera (mlPlace: one transform for all pictures).
   #nmland = the land, #nmcloud = fog and smoke. Under body.newmap the old ground, borders, scenery and labels are hidden by CSS (class oldmap
   and the rules at the end of 020); the spaces stay as see-through shapes, so clicks, picks and effects work as before.
   mlCells() = what THIS screen may know, one entry per space (never put anything hidden in there: it is painted). Every entry has a signature
   (mlSig); only the parts of the picture around changed spaces are painted again. The picture is never painted again for sharpness. */
var ML = { todo: [], later: 0, on: false, kit: null, C: null, E: null, cells: null, sig: null, csig: "", k: 0, box: null, land: null, cloud: null, at: [1, 0, 0], b: null, ban: {}, view: 0, full: 0, part: 0, ms: 0, clouds: 0 },
  MLPAD = 70;
function mlKit() {
  return ML.kit || (ML.kit = window.RealmMapKit());
}
function mlWant() {
  /* ML.bad = the game in which painting went wrong: the old map stays */
  return !!(G && ML.bad !== G && enhanced() && UI && UI.screen === "game" && typeof Path2D !== "undefined" && cells.length && cells[0].g);
}
/* true while the painted map is shown */
function newMapOn() {
  return ML.on;
}
/* ---- what there is to paint ---- */
function mlGeo() {
  if (ML.cells === cells && ML.C && ML.C.length === cells.length && cells.every(function (c, n) { return ML.C[n].d === c.d; })) return false;
  ML.cells = cells;
  ML.C = cells.map(function (c) {
    return { d: c.d, p: c.p };
  });
  ML.E = mlKit().mapEdges(ML.C);
  ML.C.forEach(function (q) {
    var b = [1e9, 1e9, -1e9, -1e9];
    q.v.forEach(function (z) {
      b = [Math.min(b[0], z[0]), Math.min(b[1], z[1]), Math.max(b[2], z[0]), Math.max(b[3], z[1])];
    });
    q.bb = b;
  });
  ML.sig = null;
  ML.ban = {};
  ML.memo = {};
  return true;
}
/* the ally's half of a shared space lies on the side of the ally's capital */
function mlSide(c) {
  var a = capPos(c.owner),
    b = capPos(c.own2),
    v = a && b ? [b[0] - a[0], b[1] - a[1]] : b ? [b[0] - c.p[0], b[1] - c.p[1]] : a ? [c.p[0] - a[0], c.p[1] - a[1]] : [1, 0],
    L = Math.hypot(v[0], v[1]) || 1;
  return [v[0] / L, v[1] / L];
}
function mlTerrain(c) {
  var m = /^home(\d)$/.exec(c.t || "");
  if (c.dungeon) return "dungeon";
  return m ? "h-" + clStyle(+m[1]) : c.t;
}
/* the banner of a region: on its middle space, or on the next one while units (that this screen sees) or a castle stand there */
function mlBanner(g, r, open, busy) {
  if (!g.cells.length || !g.tx || !open(g.badge)) return -1;
  var p = cells[g.badge].p,
    ok = function (n) {
      return n !== undefined && g.cells.indexOf(n) >= 0 && open(n) && !busy[n] && !cells[n].sea;
    },
    was = ML.ban[r];
  if (ok(g.badge)) return (ML.ban[r] = g.badge);
  /* it stays where it went until that space is needed too */
  if (ok(was)) return was;
  var L = g.cells.filter(ok).sort(function (a, b) {
    return Math.hypot(cells[a].p[0] - p[0], cells[a].p[1] - p[1]) - Math.hypot(cells[b].p[0] - p[0], cells[b].p[1] - p[1]);
  });
  return (ML.ban[r] = L.length ? L[0] : g.badge);
}
function mlCells() {
  var C = ML.C,
    FO = fogOn() || smkAny() || crVeilOn(),
    FR = FO ? fogRevealMap() : null,
    smoke = (G.fx && G.fx.smoke) || {},
    col = {},
    co = function (o) {
      return o ? col[o] || (col[o] = clCol(o)) : 0;
    },
    open = function (n) {
      return !FO || !!FR[n];
    },
    busy = {},
    town = {};
  G.units.forEach(function (u) {
    if (cells[u.at] && erSee(u)) busy[u.at] = 1;
  });
  (CL.plan || []).forEach(function (q) {
    if (!q.hid) town[q.n] = 2;
    /* figures at a castle reach into the space below it: no banner there */
    if (!q.hid && busy[q.n])
      cells[q.n].nb.forEach(function (w) {
        var y = cells[w].p[1] - cells[q.n].p[1];
        if (y > 0 && y < 66 && Math.abs(cells[w].p[0] - cells[q.n].p[0]) < 36) busy[w] = 1;
      });
    (q.sp || []).forEach(function (w) {
      town[w] = town[w] || 1;
    });
  });
  /* what a map event has put on a space needs its middle too */
  var ev = G.mev && mevOn(G.mev.cur.id) ? G.mev.cur : null,
    vault = {};
  if (ev && /^(star|hoard)$/.test(ev.id)) busy[ev.at] = 1;
  if (ev && ev.id === "storm") busy[G.mev.d.at] = 1;
  if (ev && ev.id === "vaults")
    (ev.cells || []).forEach(function (n) {
      vault[n] = 1;
    });
  cells.forEach(function (c, n) {
    var q = C[n],
      see = open(n),
      e = smoke[n];
    q.t = c.sea ? "sea" : mlTerrain(c);
    q.s = c.sea ? 1 : 0;
    q.r = c.reg;
    q.o = see ? co(c.owner) : 0;
    q.me = see && myLand(c, n) ? 1 : 0;
    q.o2 = see && c.own2 && F[c.own2] && c.owner ? co(c.own2) : 0;
    q.side = q.o2 ? mlSide(c) : 0;
    q.cap = see && town[n] === 2 ? 1 : 0;
    q.clean = see && town[n] === 1 ? 1 : 0;
    q.open = vault[n] && c.dungeon ? 1 : 0;
    q.inc = undefined;
    q.pay = q.bfx = 0;
    /* smoke counts only where the player would otherwise see the space */
    var hid = !!e && smkHid(n),
      base = fogged(n) || crVeiled(n);
    q.fog = !see && (base || !hid) ? 1 : 0;
    /* grey mist of the Heart of Veils: the corrupted ground shows through it, who stands there stays unknown (and its owner is not painted) */
    q.veil = q.fog && crVeiled(n) ? 1 : 0;
    if (q.veil) q.fog = 0;
    q.smk = e && !q.fog ? co(e.o) || "#7b6d92" : 0;
    q.see = q.smk && !hid ? 1 : 0;
    q.wall = "";
  });
  regs.forEach(function (g, r) {
    var n = mlBanner(g, r, open, busy),
      h = g.cells.length && g.cells.every(function (z) { return C[z].o === C[g.cells[0]].o; }) ? C[g.cells[0]].o : 0;
    if (h)
      g.cells.forEach(function (z) {
        C[z].wall = h;
        cells[z].nb.forEach(function (w) {
          if (cells[w].dungeon) C[w].wall += h;
        });
      });
    if (n < 0) return;
    var k = holder(r);
    C[n].inc = g.bonus;
    C[n].pay = k ? co(k) : 0;
    C[n].bfx = bfxShort(g.badge) || 0;
  });
  return C;
}
function mlSig(q) {
  return [q.t, q.s, q.r, q.o, q.o2, q.side ? q.side[0].toFixed(2) + q.side[1].toFixed(2) : "", q.cap, q.clean, q.open, q.inc === undefined ? "" : q.inc, q.pay, q.bfx, q.wall, q.me].join("|");
}
/* ---- the pictures ---- */
function mlCanvas(id) {
  var cv = document.createElement("canvas"),
    B = ML.box;
  cv.id = id;
  cv.width = Math.round(B[2] * ML.k);
  cv.height = Math.round(B[3] * ML.k);
  cv.style.cssText = "left:" + B[0] + "px;top:" + B[1] + "px;width:" + B[2] + "px;height:" + B[3] + "px";
  return cv;
}
function mlFree(cv) {
  if (!cv) return;
  /* a canvas without size gives its memory back at once */
  cv.width = cv.height = 0;
  cv.remove();
}
function mlMake() {
  var w = document.querySelector(".mapwrap"),
    m = document.getElementById("map"),
    o = document.getElementById("nmwrap"),
    B = [-MLPAD, -MLPAD, W + 2 * MLPAD, H + 2 * MLPAD];
  if (!o) {
    o = document.createElement("div");
    o.id = "nmwrap";
    o.setAttribute("aria-hidden", "true");
    o.appendChild(document.createElement("div")).id = "nmin";
    w.insertBefore(o, m);
  }
  mlFree(ML.land);
  mlFree(ML.cloud);
  ML.cloud = null;
  ML.box = B;
  /* at most 8 million points on a PC (32 MB), 3.2 on a phone */
  ML.k = Math.min(3, Math.sqrt((mobOn() ? 3.2e6 : 8e6) / (B[2] * B[3])));
  ML.land = mlCanvas("nmland");
  document.getElementById("nmin").appendChild(ML.land);
  ML.sig = null;
  ML.csig = "";
}
/* what the art kit gets; plan = curves and scenery, worked out once per change */
function mlArt(part) {
  return { box: ML.box, cells: ML.C, edges: ML.E, part: part, open: [0, 0, W, H], nocover: 1, ways: MTH.L.ways, builds: MTH.L.builds, memo: ML.memo, plan: ML.plan, moon: ML.moon ? 1 : 0 };
}
/* much has changed at once (an event, much Corruption): one piece per frame, so that a phone never stops for long. Until then the old picture stays */
function mlLater(R) {
  var k = ML.land.width / ML.box[2],
    max = 0.1 * W * H,
    cut = function (r) {
      if (r[2] * r[3] < max) return void ML.todo.push(r);
      var i = r[2] > r[3] ? 2 : 3,
        h = Math.floor((r[i] / 2) * k) / k,
        a = r.slice(),
        b = r.slice();
      a[i] = h;
      b[i - 2] += h;
      b[i] -= h;
      cut(a);
      cut(b);
    };
  R.forEach(cut);
  if (!ML.later) ML.later = requestAnimationFrame(mlNext);
}
function mlNext() {
  ML.later = 0;
  if (!ML.on || !ML.land || !ML.todo.length) return void (ML.todo = []);
  try {
    mlPaint(ML.todo.shift());
  } catch (e) {
    ML.todo = [];
  }
  if (ML.todo.length) ML.later = requestAnimationFrame(mlNext);
}
function mlPaint(part) {
  if (!part) ML.todo = [];
  var t = performance.now(),
    C = ML.C;
  mlKit().mapArt(ML.land, mlArt(part));
  part ? ML.part++ : ML.full++;
  ML.ms = performance.now() - t;
}
/* the rectangles around changed spaces, joined when they (nearly) touch */
function mlRects(L) {
  var R = [];
  L.forEach(function (q) {
    var d = q[1],
      b = ML.C[q[0]].bb,
      r = [b[0] - d, b[1] - d, b[2] + d, b[3] + d],
      i;
    for (i = 0; i < R.length; i++) {
      var o = R[i],
        u = [Math.min(o[0], r[0]), Math.min(o[1], r[1]), Math.max(o[2], r[2]), Math.max(o[3], r[3])],
        A = function (z) {
          return (z[2] - z[0]) * (z[3] - z[1]);
        };
      if (A(u) > 1.15 * (A(o) + A(r))) continue;
      r = u;
      R.splice(i, 1);
      i = -1;
    }
    R.push(r);
  });
  return R.map(function (r) {
    /* whole points of the picture, else the edge of the part would show as a fine line (the canvas is a hair wider than its box, so its own scale counts) */
    var B = ML.box,
      k = ML.land.width / B[2],
      x = Math.floor((r[0] - B[0]) * k) / k + B[0],
      y = Math.floor((r[1] - B[1]) * k) / k + B[1];
    return [x, y, Math.ceil((r[2] - x) * k) / k, Math.ceil((r[3] - y) * k) / k];
  });
}
function mlClouds() {
  var C = ML.C,
    s = C.map(function (q) {
      return q.fog || q.smk || q.veil ? q.fog + q.smk + q.see + q.s + (q.veil ? "v" : "") : "";
    }).join(),
    over = MTH.L.builds.filter(function (b) {
      return b.over && b.cs.some(function (n) { return C[n].fog || C[n].veil || (C[n].smk && !C[n].see); });
    });
  if (over.length)
    s += over.map(function (b) {
      return b.sg;
    }).join();
  if (s === ML.csig) return;
  ML.csig = s;
  if (!C.some(function (q) { return q.fog || q.smk || q.veil; })) {
    mlFree(ML.cloud);
    ML.cloud = null;
    return;
  }
  if (!ML.cloud) {
    var k = ML.k;
    /* clouds are soft and big: half the points are enough */
    ML.k = k * 0.6;
    ML.cloud = mlCanvas("nmcloud");
    ML.k = k;
    document.getElementById("nmin").insertBefore(ML.cloud, ML.land.nextSibling);
  }
  var c = ML.cloud.getContext("2d"),
    z = ML.cloud.width / ML.box[2];
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, ML.cloud.width, ML.cloud.height);
  c.setTransform(z, 0, 0, z, -ML.box[0] * z, -ML.box[1] * z);
  c.lineJoin = c.lineCap = "round";
  mlKit().coverPaint(c, { cells: C, open: [0, 0, W, H], box: ML.box }, ML.E);
  mlKit().overPaint(c, { cells: C, over: over }, ML.E);
  ML.clouds++;
}
/* ---- the camera: the pictures get the same place and size as the shapes of the map ---- */
function mlMeasure() {
  var m = document.getElementById("map"),
    w = document.querySelector(".mapwrap");
  if (!m || !w) return;
  var t = m.style.transform;
  if (t) m.style.transform = "";
  var q = m.getBoundingClientRect(),
    r = w.getBoundingClientRect();
  if (t) m.style.transform = t;
  ML.b = [q.left - r.left - w.clientLeft, q.top - r.top - w.clientTop, q.width, q.height];
}
function mlPlace() {
  var o = document.getElementById("nmin"),
    m = document.getElementById("map");
  if (!ML.on || !o || !m) return;
  if (!ML.b || !ML.b[2]) mlMeasure();
  var b = ML.b,
    v = m.getAttribute("viewBox").split(" ").map(Number);
  if (!b || !b[2] || !v[2]) return;
  var k = Math.min(b[2] / v[2], b[3] / v[3]),
    x = (b[2] - v[2] * k) / 2 - v[0] * k,
    y = (b[3] - v[3] * k) / 2 - v[1] * k,
    t = /translate\((-?[\d.]+)px, ?(-?[\d.]+)px\) scale\(([\d.]+)\)/.exec(m.style.transform || "");
  if (t) {
    x = +t[1] + x * t[3];
    y = +t[2] + y * t[3];
    k *= +t[3];
  }
  ML.at = [k, b[0] + x, b[1] + y];
  o.style.transform = "translate(" + ML.at[1].toFixed(2) + "px," + ML.at[2].toFixed(2) + "px) scale(" + k.toFixed(5) + ")";
}
(function () {
  var m = document.getElementById("map"),
    w = document.querySelector(".mapwrap");
  /* every camera move ends in the viewBox or the transform of #map: both are followed, before the next picture is shown */
  if (typeof MutationObserver !== "undefined" && m) new MutationObserver(mlPlace).observe(m, { attributes: true, attributeFilter: ["viewBox", "style"] });
  if (typeof ResizeObserver !== "undefined" && m)
    [m, w].forEach(function (e) {
      new ResizeObserver(function () {
        if (!ML.on) return;
        mlMeasure();
        mlPlace();
      }).observe(e);
    });
})();
/* ---- on, off, and everything that changed ---- */
function mlOff() {
  if (!ML.on) return;
  ML.on = false;
  mlMoveStop();
  mtStop();
  mlFree(ML.land);
  mlFree(ML.cloud);
  ML.land = ML.cloud = ML.sig = ML.C = ML.cells = ML.plan = MTH.L = null;
  MTH.sig = "";
  MTH.tips = {};
  mtTips();
  var o = document.getElementById("nmwrap");
  if (o) o.remove();
  document.body.classList.remove("newmap");
  mlCss(false);
}
function mlSync() {
  if (!mlWant()) return mlOff();
  var first = !ML.on,
    geo = mlGeo();
  if (first || geo || !ML.land || !ML.land.isConnected || ML.box[2] !== W + 2 * MLPAD) {
    ML.on = true;
    document.body.classList.add("newmap");
    mlCss(true);
    mlMoveStop();
    mtStop();
    mlMake();
    mlMeasure();
    mlPlace();
  }
  var old = ML.sig,
    was = ML.was || [],
    C = mlCells(),
    now = C.map(mlSig),
    th = mtThings(C),
    tsig = th.ways.concat(th.builds).map(function (x) { return x.id + x.sg + (x.own || ""); }).join("~"),
    moon = mtMoon(),
    ch = [],
    /* another player looks at this screen now: nothing has happened, only the view is a different one */
    calm = first || geo || !old || ML.view !== acting || ML.g !== G;
  ML.view = acting;
  ML.g = G;
  if (old)
    now.forEach(function (s, n) {
      if (s === old[n]) return;
      var a = s.split("|"),
        b = old[n].split("|");
      /* a space that sinks or rises changes the shallow water around it */
      ch.push([n, a[1] !== b[1] ? 50 : 14]);
    });
  if (!old || ch.length || tsig !== MTH.sig || moon !== ML.moon) {
    var df = old && MTH.L ? mtDiff(MTH.L, th) : { D: [], gone: [] },
      full = !old || moon !== ML.moon;
    MTM.old = MTH.L ? MTH.L.ways : [];
    MTH.L = th;
    MTH.sig = tsig;
    ML.moon = moon;
    ML.plan = null;
    ML.plan = mlKit().mapPlan(mlArt());
    if (full) mlPaint();
    else {
      if (!calm) mlRunSoon(C, was, ch);
      ML.plan.ch.forEach(function (n) {
        ch.push([n, 14]);
      });
      if (!calm) mtMoveSoon(C, was, df, th);
      var R = mlRects(ch.concat(df.D)),
        ar = R.reduce(function (z, r) {
          return z + r[2] * r[3];
        }, 0);
      if (ar > 0.6 * W * H) mlPaint();
      else if (calm || ar < 0.1 * W * H || !mlMoveOk()) R.forEach(mlPaint);
      else mlLater(R);
    }
    mtTips();
  }
  if (!calm) mlPartSoon(C, was);
  ML.sig = now;
  ML.was = C.map(function (q) {
    return { o: q.o, o2: q.o2, fog: q.fog || q.veil, veil: q.veil, smk: q.smk };
  });
  mlClouds();
  dimDraw();
}
(function () {
  var r0 = render,
    ss0 = showScreen,
    dt0 = drawTokens,
    busy = false;
  /* some things change without a redraw of everything, like the end of a fight on the map */
  drawTokens = function () {
    var r = dt0.apply(this, arguments);
    if (!busy && ML.on && !SIMQUIET)
      try {
        mlSync();
      } catch (e) {}
    return r;
  };
  render = function () {
    busy = true;
    var r;
    try {
      r = r0.apply(this, arguments);
    } finally {
      busy = false;
    }
    if (!SIMQUIET)
      try {
        mlSync();
      } catch (e) {
        /* never leave a map without land: back to the old one */
        try {
          console.error(e);
        } catch (e2) {}
        ML.bad = G;
        mlOff();
        r = r0.apply(this, arguments);
      }
    return r;
  };
  showScreen = function (s) {
    var r = ss0.apply(this, arguments);
    if (s !== "game") mlOff();
    return r;
  };
})();
/* parts of the map that the painted one replaces: the small cameras must not copy them (rules under body.newmap do not reach a copy) */
function mlHides(e) {
  return ML.on && /\b(oldmap|madet|malandw|maframe)\b/.test(e.getAttribute("class") || "");
}
/* and what sits among other things (labels, smoke, doors): a rule that also counts inside a copy */
function mlCss(on) {
  var s = document.getElementById("nmcss");
  if (!on) return s && s.remove();
  if (s) return;
  s = document.createElement("style");
  s.id = "nmcss";
  s.textContent = ".lbl.bd,.lbl.bd2,.smoke-mark:not(.pv *),.dgseal>g,.olddg{display:none}";
  document.head.appendChild(s);
}
/* a cut-out of the land for the small cameras (480, 902): they copy the shapes of the map, the land is a picture */
function mlCrop(sv, v) {
  if (!ML.on || !ML.land) return null;
  var B = ML.box,
    x = Math.max(v[0], B[0]),
    y = Math.max(v[1], B[1]),
    w = Math.min(v[0] + v[2], B[0] + B[2]) - x,
    h = Math.min(v[1] + v[3], B[1] + B[3]) - y;
  if (w <= 0 || h <= 0) return null;
  var cv = document.createElement("canvas"),
    c = cv.getContext("2d"),
    z = Math.min(ML.k, 700 / w);
  cv.width = Math.round(w * z);
  cv.height = Math.round(h * z);
  [ML.land, ML.cloud].forEach(function (p) {
    if (!p) return;
    var k = p.width / B[2];
    c.drawImage(p, (x - B[0]) * k, (y - B[1]) * k, w * k, h * k, 0, 0, cv.width, cv.height);
  });
  var im = el("image", { href: cv.toDataURL("image/jpeg", 0.88), x: x, y: y, width: w, height: h, preserveAspectRatio: "none", class: "nmcrop" });
  sv.insertBefore(im, sv.firstChild);
  return im;
}
window.RealmMapLook = {
  parts: { geo: mlGeo, cells: mlCells, sig: function () { return ML.C.map(mlSig); }, clouds: mlClouds, dim: dimDraw },
  st: ML,
  sync: mlSync,
  off: mlOff,
  place: mlPlace,
  rects: mlRects,
  crop: mlCrop,
  paint: mlPaint,
};
