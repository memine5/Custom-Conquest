/* ===== Nebula card effects on the map (request FM): the Stars look (pink and violet twinkles, light lines, rings) =====
   One hand-made picture per card, sized by the tier (FXT.t: 1 Small, 2 Medium, 3 Big): Small = the picture alone, Medium adds a twinkle ring
   and sparkles, Big adds a dim and more of everything (the Stars extras strExtras/strDim). Ids are in FXNOSC (no generic scale/extras).
   Cards that show a whole constellation read their spaces from fx.x, written at play time by the FX wrappers at the end of this module. */
function nbT() {
  return FXT ? FXT.t : 1;
}
var NBREV = {};
NBKINDS.forEach(function (kd) {
  NBREV[NBCARD[kd]] = kd;
});
function nbPts(list) {
  var out = [];
  (list || []).slice(0, 24).forEach(function (n) {
    var p = sP(n);
    if (p) out.push(p);
  });
  return out;
}
/* a light line that draws itself from a to b, holds and fades */
function nbLink(g, a, b, an, dl, col, w) {
  var len = Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1])),
    l = mfx(g, "line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: col || SPK2, "stroke-width": w || 1.6, "stroke-linecap": "round", "stroke-dasharray": len, opacity: 0 });
  an(l, [{ opacity: 0, strokeDashoffset: len }, { opacity: 0.95, strokeDashoffset: 0, offset: 0.3 }, { opacity: 0.95, strokeDashoffset: 0, offset: 0.78 }, { opacity: 0, strokeDashoffset: 0 }], { duration: 2000, delay: dl || 0, easing: "ease-out" });
}
/* a star of one kind pops onto its space */
function nbStarPic(g, x, y, kd, an, dl) {
  var c = NBCOL[kd] || SPK,
    hole = kd === "hole";
  function ring(r, col, w, kf, o) {
    var e = mfx(g, "circle", { cx: x, cy: y, r: r, fill: "none", stroke: col, "stroke-width": w, opacity: 0 });
    an(e, kf, Object.assign({ duration: 1500, delay: dl, easing: "ease-out" }, o || {}));
  }
  function disc(r, col, op, kf, o) {
    var e = mfx(g, "circle", { cx: x, cy: y, r: r, fill: col, opacity: 0 });
    an(e, kf, Object.assign({ duration: 1700, delay: dl, easing: "ease-out" }, o || {}));
    return op;
  }
  if (kd === "red") disc(15, "rgba(232,72,59,.4)", 0, [{ opacity: 0, transform: "scale(.4)" }, { opacity: 0.9, transform: "scale(1.1)", offset: 0.35 }, { opacity: 0 , transform: "scale(1.7)"}]);
  if (kd === "white") disc(12, "#fff", 0, [{ opacity: 0.95, transform: "scale(.3)" }, { opacity: 0, transform: "scale(2.6)" }], { duration: 900 });
  if (kd === "brown") ring(26, "#b07a44", 2, [{ opacity: 0, transform: "scale(1.5)" }, { opacity: 0.85, offset: 0.3 }, { opacity: 0, transform: "scale(.5)" }]);
  if (kd === "neutron") {
    ring(8, "#6fdcff", 2, [{ opacity: 0.9, transform: "scale(.4)" }, { opacity: 0, transform: "scale(3)" }]);
    ring(8, "#6fdcff", 1.4, [{ opacity: 0.8, transform: "scale(.4)" }, { opacity: 0, transform: "scale(3.6)" }], { delay: dl + 260 });
  }
  if (kd === "nebula")
    [[-7, -3], [6, -5], [1, 7]].forEach(function (o, i) {
      disc(10, "rgba(197,140,255,.3)", 0, [{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, transform: "scale(1.2)", offset: 0.4 }, { opacity: 0, transform: "scale(1.6)" }], { delay: dl + i * 120 });
      var e = g.lastChild;
      e.setAttribute("cx", x + o[0]);
      e.setAttribute("cy", y + o[1]);
    });
  if (hole) {
    disc(11, "#120a24", 0, [{ opacity: 0, transform: "scale(.2)" }, { opacity: 1, transform: "scale(1)", offset: 0.3 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }]);
    var d = mfx(g, "circle", { cx: x, cy: y, r: 24, fill: "none", stroke: SVIO, "stroke-width": 1.6, "stroke-dasharray": "3 4", opacity: 0 });
    an(d, [{ opacity: 0, transform: "scale(1.6) rotate(0deg)" }, { opacity: 0.9, offset: 0.3 }, { opacity: 0, transform: "scale(.4) rotate(160deg)" }], { duration: 1500, delay: dl, easing: "ease-in" });
  }
  var s = mfx(g, "path", { d: sStarP(x, y, hole ? 7 : 9), fill: hole ? "#120a24" : c, stroke: hole ? SVIO : SPK2, "stroke-width": hole ? 1.6 : 0.8, opacity: 0 });
  an(s, [{ opacity: 0, transform: "scale(.2) rotate(-40deg)" }, { opacity: 1, transform: "scale(1.25) rotate(0deg)", offset: 0.3 }, { opacity: 1, transform: "scale(1)", offset: 0.5 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1900, delay: dl, easing: "ease-out" });
  sTwinkle(g, x + 9, y - 8, 3, dl + 300, SPK2);
}
/* the size's own layers on one spot (Stars extras) */
function nbLayers(g, x, y, si, t, dl) {
  if (t >= 2) strExtras(g, [x, y], si, t);
  if (t === 3 && !si) strDim(g, 2400);
}
function nbAll(fx) {
  return (fx.x && fx.x.stars) || [];
}
var FXNEBULA = {};
NBKINDS.forEach(function (kd) {
  FXNEBULA[NBCARD[kd]] = function (g, x, y, an, fx, si) {
    nbStarPic(g, x, y, kd, an, 0);
    nbLayers(g, x, y, si, nbT(), 0);
  };
});
/* a small chart of dotted constellation lines draws itself, then the star lands */
FXNEBULA["stars-star-chart"] = function (g, x, y, an, fx, si) {
  var kd = (fx.q && fx.q.nb_kind) || "white",
    pts = [[x - 30, y - 18], [x - 12, y - 30], [x + 14, y - 24], [x + 30, y - 6], [x + 18, y + 20]];
  for (var i = 0; i < pts.length - 1; i++) nbLink(g, pts[i], pts[i + 1], an, i * 160, SVIO, 1.2);
  pts.forEach(function (p, i) {
    sTwinkle(g, p[0], p[1], 2.2, i * 160, SPK2);
  });
  nbStarPic(g, x, y, kd, an, 600);
  nbLayers(g, x, y, si, nbT(), 0);
};
/* a copy of a star streaks over from the original */
FXNEBULA["stars-echo-star"] = function (g, x, y, an, fx, si) {
  var kd = (fx.x && fx.x.kind) || "white",
    f = fx.x && sP(fx.x.from);
  if (f) {
    sTwinkle(g, f[0], f[1], 6, 0, SPK2);
    nbLink(g, f, [x, y], an, 100, SPK, 2);
  }
  nbStarPic(g, x, y, kd, an, 500);
  nbLayers(g, x, y, si, nbT(), 0);
};
/* the star slides from its old space to the new one on a light trail */
FXNEBULA["stars-stellar-drift"] = function (g, x, y, an, fx, si) {
  var kd = (fx.x && fx.x.kind) || "white",
    f = fx.x && sP(fx.x.from);
  if (f) {
    nbLink(g, f, [x, y], an, 0, SVIO, 2.4);
    var s = mfx(g, "path", { d: sStarP(x, y, 8), fill: NBCOL[kd] || SPK, stroke: SPK2, "stroke-width": 0.8, opacity: 0 });
    an(s, [{ opacity: 1, transform: "translate(" + (f[0] - x).toFixed(0) + "px," + (f[1] - y).toFixed(0) + "px) rotate(0deg)" }, { opacity: 1, transform: "translate(0,0) rotate(360deg)", offset: 0.55 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1700, easing: "ease-in-out" });
    sTwinkle(g, x, y, 6, 900, SPK2);
  } else nbStarPic(g, x, y, kd, an, 0);
  nbLayers(g, x, y, si, nbT(), 0);
};
/* two stars of one kind, joined by a line */
FXNEBULA["stars-twin-stars"] = function (g, x, y, an, fx, si) {
  var kd = (fx.q && fx.q.nb_kind) || "white",
    at = (fx.at || []).map(sP).filter(Boolean);
  if (!si && at.length > 1) nbLink(g, at[0], at[1], an, 450, SPK, 2);
  nbStarPic(g, x, y, kd, an, si ? 120 : 0);
  nbLayers(g, x, y, si, nbT(), 0);
};
/* a star streaks down onto each of three spaces and they link up */
FXNEBULA["stars-starfall-sky"] = function (g, x, y, an, fx, si) {
  var kd = ((fx.x && fx.x.kinds) || [])[si] || "white",
    at = (fx.at || []).map(sP).filter(Boolean);
  starStreak(g, x, y, si * 200, 1);
  nbStarPic(g, x, y, kd, an, 520 + si * 200);
  if (!si && at.length === 3) {
    nbLink(g, at[0], at[1], an, 900, SPK, 1.8);
    nbLink(g, at[1], at[2], an, 1100, SPK, 1.8);
    nbLink(g, at[2], at[0], an, 1300, SPK, 1.8);
  }
  nbLayers(g, x, y, si, nbT(), 0);
};
/* Constellation Lore: the stars you hold light up one by one and join where they touch */
FXNEBULA["stars-constellation-lore"] = function (g, x, y, an, fx, si) {
  var t = nbT(),
    list = nbAll(fx),
    pts = nbPts(list);
  if (!pts.length) pts = [[x - 26, y + 10], [x - 8, y - 22], [x + 18, y - 12], [x + 28, y + 14], [x + 2, y + 24]];
  var dl = 0;
  pts.forEach(function (p, i) {
    sTwinkle(g, p[0], p[1], 5, i * 140, i % 2 ? SPK2 : "#fff");
    var s = mfx(g, "path", { d: sStarP(p[0], p[1], 6), fill: SPK2, opacity: 0 });
    an(s, [{ opacity: 0, transform: "scale(.2)" }, { opacity: 1, transform: "scale(1.2)", offset: 0.3 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 2100, delay: i * 140, easing: "ease-out" });
  });
  for (var i = 0; i < pts.length; i++)
    for (var j = i + 1; j < pts.length; j++)
      if (Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]) < 150) nbLink(g, pts[i], pts[j], an, 500 + (i + j) * 90, SPK, 1.6);
  strRing(g, [x, y], t === 3 ? 70 : 50, 200, SVIO);
  if (!si) strDim(g, 2600);
  nbLayers(g, x, y, 1, t, 0);
};
/* Grand Design: every star of yours joins one giant outline */
FXNEBULA["stars-grand-design"] = function (g, x, y, an, fx, si) {
  var t = nbT(),
    pts = nbPts(nbAll(fx));
  if (pts.length < 3) pts = [[x - 40, y + 10], [x, y - 36], [x + 40, y + 10]];
  var cx = 0,
    cy = 0;
  pts.forEach(function (p) {
    cx += p[0] / pts.length;
    cy += p[1] / pts.length;
  });
  pts.sort(function (a, b) {
    return Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx);
  });
  pts.forEach(function (p, i) {
    sTwinkle(g, p[0], p[1], 6, i * 100, i % 2 ? SPK2 : "#fff");
    nbLink(g, p, pts[(i + 1) % pts.length], an, 300 + i * 160, SPK, 2.2);
    nbLink(g, p, [cx, cy], an, 800 + i * 90, SVIO, 1);
  });
  strRing(g, [cx, cy], 66, 900, SPK);
  sBurst(g, cx, cy, 10, 50, 1000, 1);
  if (!si) strDim(g, 2800);
  nbLayers(g, x, y, 1, t, 0);
};
/* Frozen Sky: frost spreads over the constellation */
FXNEBULA["stars-frozen-sky"] = function (g, x, y, an, fx, si) {
  var t = nbT(),
    stars = nbPts((fx.x && fx.x.stars) || []),
    cover = nbPts((fx.x && fx.x.cover) || []);
  if (!cover.length) cover = [[x, y]];
  for (var i = 1; i < stars.length; i++) nbLink(g, stars[i - 1], stars[i], an, i * 90, "#bfe9ff", 1.4);
  cover.forEach(function (p, i) {
    var f = mfx(g, "g", {});
    for (var k = 0; k < 3; k++) {
      var a = (k / 3) * Math.PI,
        l = mfx(f, "line", { x1: p[0] - Math.cos(a) * 11, y1: p[1] - Math.sin(a) * 11, x2: p[0] + Math.cos(a) * 11, y2: p[1] + Math.sin(a) * 11, stroke: "#dff4ff", "stroke-width": 1.8, "stroke-linecap": "round" });
    }
    an(f, [{ opacity: 0, transform: "scale(.2)" }, { opacity: 1, transform: "scale(1.15)", offset: 0.3 }, { opacity: 1, offset: 0.78 }, { opacity: 0 }], { duration: 2000, delay: 200 + i * 80, easing: "ease-out" });
    f.style.transformBox = "fill-box";
    f.style.transformOrigin = "center";
    var r = mfx(g, "circle", { cx: p[0], cy: p[1], r: 16, fill: "rgba(191,233,255,.22)", opacity: 0 });
    an(r, [{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, transform: "scale(1)", offset: 0.35 }, { opacity: 0.8, offset: 0.78 }, { opacity: 0 }], { duration: 2000, delay: 200 + i * 80 });
    sTwinkle(g, p[0] + 6, p[1] - 7, 2.6, 400 + i * 80, "#dff4ff");
  });
  nbLayers(g, x, y, 1, t, 0);
};
/* Supernova: the stars flash white and a shock wave rolls over the constellation */
FXNEBULA["stars-nb-supernova"] = function (g, x, y, an, fx, si) {
  var t = nbT(),
    stars = nbPts((fx.x && fx.x.stars) || []),
    cover = nbPts((fx.x && fx.x.cover) || []);
  if (!stars.length) stars = [[x, y]];
  if (!cover.length) cover = stars;
  stars.forEach(function (p, i) {
    var f = mfx(g, "circle", { cx: p[0], cy: p[1], r: 14, fill: "#fff", opacity: 0 });
    an(f, [{ opacity: 0, transform: "scale(.2)" }, { opacity: 1, transform: "scale(1)", offset: 0.25 }, { opacity: 0, transform: "scale(2.6)" }], { duration: 1100, delay: 250 + i * 70, easing: "ease-out" });
    sBurst(g, p[0], p[1], 8, 32, 280 + i * 70, 1);
  });
  cover.forEach(function (p, i) {
    strRing(g, p, 52, 450 + i * 60, SPK);
  });
  strDim(g, 2200);
  nbLayers(g, x, y, 1, t, 0);
};
/* Stellar Gift: two stars rise out of your capital like gifts */
FXNEBULA["stars-stellar-gift"] = function (g, x, y, an, fx, si) {
  var t = nbT(),
    kinds = (fx.x && fx.x.kinds) || ["white", "nebula"];
  kinds.slice(0, 2).forEach(function (kd, i) {
    var s = mfx(g, "path", { d: sStarP(x + (i ? 12 : -12), y, 8), fill: NBCOL[kd] || SPK, stroke: SPK2, "stroke-width": 0.8, opacity: 0 });
    an(s, [{ opacity: 0, transform: "translate(0,12px) scale(.3)" }, { opacity: 1, transform: "translate(" + (i ? 6 : -6) + "px,-18px) scale(1.2)", offset: 0.5 }, { opacity: 1, transform: "translate(" + (i ? 10 : -10) + "px,-34px) scale(1)", offset: 0.8 }, { opacity: 0, transform: "translate(" + (i ? 12 : -12) + "px,-44px) scale(.8)" }], { duration: 2000, delay: i * 250, easing: "ease-out" });
    sTwinkle(g, x + (i ? 14 : -14), y - 30, 3, 700 + i * 250, SPK2);
  });
  strRing(g, [x, y], 40, 100, SVIO);
  nbLayers(g, x, y, si, t, 0);
};
Object.keys(FXNEBULA).forEach(function (cid) {
  FXKIT[cid] = FXNEBULA[cid];
  FXNOSC[cid] = 1;
});
/* the spaces a picture needs are written at play time (the stars may be gone afterwards) */
(function () {
  function wrap(id, pre, post) {
    var f0 = FX[id];
    if (!f0) return;
    FX[id] = function (k, p) {
      var a = pre ? pre(k, p) : null,
        r = f0.apply(this, arguments);
      if (!r && G.cfxNext && G.cfxNext.cid === id) G.cfxNext.x = Object.assign(G.cfxNext.x || {}, a || {}, post ? post(k, p) : {});
      return r;
    };
  }
  function grp(k, p) {
    var g = nbGroupAt(k, +p.nb_cn);
    var s = nbRaw(k);
    return g ? { stars: g.stars.slice(0, 24), cover: g.cover.slice(0, 40), sk: g.stars.slice(0, 24).map(function (n) { return s && s.st[n]; }) } : null;
  }
  function frm(k, p) {
    var s = nbRaw(k);
    return s && s.st[+p.nb_st] ? { from: +p.nb_st, kind: s.st[+p.nb_st] } : null;
  }
  function all(k) {
    return { stars: nbStarsOf(k).slice(0, 24) };
  }
  wrap("stars-constellation-lore", null, all);
  wrap("stars-grand-design", null, all);
  wrap("stars-frozen-sky", grp);
  wrap("stars-nb-supernova", grp);
  wrap("stars-echo-star", frm);
  wrap("stars-stellar-drift", frm);
  wrap("stars-starfall-sky", null, function (k, p) {
    var s = nbRaw(k);
    return {
      kinds: [p.nb_t1, p.nb_t2, p.nb_t3].map(function (n) {
        return (s && s.st[+n]) || "white";
      }),
    };
  });
  wrap("stars-stellar-gift", null, function (k, p) {
    return { kinds: [NBREV[p.nb_g1] || "white", NBREV[p.nb_g2] || "nebula"] };
  });
})();
window.RealmNebulaFx = { T: nbT, picts: FXNEBULA };
