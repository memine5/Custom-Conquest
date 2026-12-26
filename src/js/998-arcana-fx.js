/* ===== Arcana card effects on the map (request FJ): indigo arcane pictures =====
   One hand-made picture per card (the Arcane Pact and the 20 spells), sized by the tier (FXT.t: 1 Small, 2 Medium, 3 Big): Small = the picture
   alone, Medium adds rings and sparks, Big adds a dim and more of everything. Ids are in FXNOSC (no generic scale/extras). */
var ARP = ["#e8ebff", "#8e95f5", "#3a3fb8"];
function arT() {
  return FXT ? FXT.t : 1;
}
/* the usual life of a mark: grow in, hold, fade */
var ARLIFE = [{ opacity: 0, transform: "scale(.4)" }, { opacity: 1, transform: "scale(1)", offset: 0.2 }, { opacity: 1, offset: 0.75 }, { opacity: 0, transform: "scale(1.1)" }];
function arRings(g, x, y, r, n, an, dl) {
  for (var i = 0; i < n; i++) {
    var e = mfx(g, "circle", { cx: x, cy: y, r: r, fill: "none", stroke: ARP[1], "stroke-width": 2.2, opacity: 0 });
    an(e, [{ opacity: 0.9, transform: "scale(.2)" }, { opacity: 0, transform: "scale(2)" }], { duration: 1000, delay: (dl || 0) + i * 220, easing: "ease-out" });
  }
}
function arSparks(g, x, y, n, an, dl) {
  for (var i = 0; i < n; i++) {
    var a = rnd(0, 6.28),
      d = rnd(18, 46),
      e = mfx(g, "circle", { cx: x, cy: y, r: rnd(1.4, 2.8), fill: pk(ARP), opacity: 0 });
    an(e, [{ opacity: 1, transform: "translate(0,0)" }, { opacity: 0, transform: "translate(" + (Math.cos(a) * d).toFixed(0) + "px," + (Math.sin(a) * d - 8).toFixed(0) + "px)" }], { duration: 900, delay: (dl || 0) + rnd(0, 250), easing: "ease-out" });
  }
}
function arDim(g, an) {
  var dim = mfx(g, "rect", { x: -9000, y: -9000, width: 18000, height: 18000, fill: "#0a0d33", opacity: 0 });
  an(dim, [{ opacity: 0 }, { opacity: 0.35, offset: 0.2 }, { opacity: 0.35, offset: 0.65 }, { opacity: 0 }], { duration: 2200 });
}
/* a ring of runes that spins in */
function arRune(g, x, y, r, an, dl) {
  var e = mfx(g, "circle", { cx: x, cy: y, r: r, fill: "none", stroke: ARP[1], "stroke-width": 1.6, "stroke-dasharray": "3 4", opacity: 0 });
  an(e, [{ opacity: 0, transform: "scale(.4) rotate(0deg)" }, { opacity: 0.9, transform: "scale(1) rotate(90deg)", offset: 0.25 }, { opacity: 0.9, transform: "scale(1) rotate(180deg)", offset: 0.75 }, { opacity: 0, transform: "scale(1.1) rotate(220deg)" }], { duration: 1700, delay: dl || 0, easing: "ease-out" });
}
function arLayers(g, x, y, an, t, dl, si) {
  if (t >= 2) {
    arRings(g, x, y, 14, t === 3 ? 3 : 2, an, dl || 0);
    arSparks(g, x, y, t === 3 ? 14 : 6, an, (dl || 0) + 150);
  }
  if (t === 3 && !si) arDim(g, an);
}
function arFlame(g, x, y, s, an, dl) {
  var f = mfx(g, "path", { d: "M" + x + " " + (y + 8 * s) + " q" + -10 * s + " " + -10 * s + " " + -4 * s + " " + -22 * s + " q" + 2 * s + " " + 8 * s + " " + 8 * s + " " + 4 * s + " q" + 4 * s + " " + -6 * s + " " + -1 * s + " " + -14 * s + " q" + 14 * s + " " + 8 * s + " " + 10 * s + " " + 26 * s + " q" + -4 * s + " " + 8 * s + " " + -13 * s + " " + 6 * s + "z", fill: ARP[2], stroke: ARP[0], "stroke-width": 1, opacity: 0 });
  an(f, ARLIFE, { duration: 1700, delay: dl || 0, easing: "ease-out" });
}
/* Gate, Magic Missile, Disintegrate and Meteor Shower play the pictures the same cards had in Stars (510), recoloured to the Arcana
   indigo: they draw into a child group, and every colour in it (also the parts made later by setTimeout) is turned to the indigo hue. */
var ARHUE = 236;
function arRecol(c) {
  if (!c || typeof c !== "string" || c === "none" || /^(url|currentColor|transparent)/.test(c)) return c;
  var m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(c),
    r,
    g,
    b,
    a = null;
  if (m) {
    var hx = m[1].length === 3 ? m[1].replace(/./g, "$&$&") : m[1];
    r = parseInt(hx.slice(0, 2), 16);
    g = parseInt(hx.slice(2, 4), 16);
    b = parseInt(hx.slice(4, 6), 16);
  } else {
    m = /^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+))?\s*\)$/i.exec(c);
    if (!m) return c;
    r = +m[1];
    g = +m[2];
    b = +m[3];
    if (m[4] !== undefined) a = m[4];
  }
  var mx = Math.max(r, g, b) / 255,
    mn = Math.min(r, g, b) / 255,
    l = (mx + mn) / 2,
    d = mx - mn,
    s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (s < 0.15 || l > 0.97 || l < 0.04) return c;
  s = Math.max(s * 0.9, 0.5);
  var k = function (n) {
      var q = (n + ARHUE / 30) % 12,
        t = s * Math.min(l, 1 - l);
      return Math.round(255 * (l - t * Math.max(-1, Math.min(q - 3, 9 - q, 1))));
    },
    o = [k(0), k(8), k(4)];
  return a === null ? "rgb(" + o.join(",") + ")" : "rgba(" + o.join(",") + "," + a + ")";
}
var ARCOLP = ["fill", "stroke", "stop-color", "flood-color"];
function arRecolEl(e) {
  if (!e || e.nodeType !== 1) return;
  ARCOLP.forEach(function (p) {
    var v = e.getAttribute(p);
    if (v) e.setAttribute(p, arRecol(v));
    if (e.style && e.style[p]) e.style[p] = arRecol(e.style[p]);
  });
  for (var c = e.firstElementChild; c; c = c.nextElementSibling) arRecolEl(c);
}
function arStarG(g) {
  var h = mfx(g, "g", {});
  arRecolEl(h);
  try {
    var ob = new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        for (var i = 0; i < m.addedNodes.length; i++) arRecolEl(m.addedNodes[i]);
      });
    });
    ob.observe(h, { childList: true, subtree: true });
    setTimeout(function () {
      ob.disconnect();
    }, 4800);
  } catch (e) {}
  return h;
}
/* the middle of a group of tokens on a picked space (not in the Codex preview, whose spaces are not map spaces) */
function arGc(fx, n) {
  return (!fx.pv && n !== undefined && n !== "" && cells[+n] && grpCenter(+n, fx.k)) || null;
}
/* the position of a space: the picked one, else the given fallback space */
function arCell(n, fb) {
  var k = n !== undefined && n !== "" && cells[+n] ? +n : fb;
  return cells[k] ? cells[k].p : null;
}
var FXARCANA = {
  /* a book opens and writes itself in indigo ink */
  "arcana-arcane-pact": function (g, x, y, an, fx, si) {
    var t = arT();
    arRune(g, x, y, 24, an, 0);
    var b = mfx(g, "path", { d: "M" + (x - 16) + " " + (y - 8) + " q8 -4 16 2 q8 -6 16 -2 v18 q-8 -4 -16 2 q-8 -6 -16 -2z", fill: ARP[0], stroke: ARP[2], "stroke-width": 1.4, opacity: 0 });
    an(b, ARLIFE, { duration: 1900, easing: "ease-out" });
    for (var i = 0; i < 3; i++) {
      var l = mfx(g, "line", { x1: x - 11, y1: y - 3 + i * 4, x2: x - 2 + (i % 2) * 4, y2: y - 3 + i * 4, stroke: ARP[2], "stroke-width": 1.2, opacity: 0 });
      an(l, [{ opacity: 0, transform: "scaleX(0)" }, { opacity: 1, transform: "scaleX(1)", offset: 0.5 }, { opacity: 0, transform: "scaleX(1)" }], { duration: 1500, delay: 300 + i * 250 });
    }
    arLayers(g, x, y, an, t, 600, si);
  },
  /* a hand over a mouth of light: a muted ring pulls in */
  "arcana-silence": function (g, x, y, an, fx, si) {
    var t = arT();
    var c = mfx(g, "circle", { cx: x, cy: y, r: 13, fill: "rgba(58,63,184,.35)", stroke: ARP[1], "stroke-width": 2, opacity: 0 });
    an(c, ARLIFE, { duration: 1700, easing: "ease-out" });
    var s = mfx(g, "line", { x1: x - 9, y1: y + 9, x2: x + 9, y2: y - 9, stroke: ARP[0], "stroke-width": 2.6, "stroke-linecap": "round", opacity: 0 });
    an(s, [{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, transform: "scale(1)", offset: 0.3 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1700, delay: 150 });
    var r = mfx(g, "circle", { cx: x, cy: y, r: 30, fill: "none", stroke: ARP[1], "stroke-width": 1.6, opacity: 0 });
    an(r, [{ opacity: 0.9, transform: "scale(1.5)" }, { opacity: 0, transform: "scale(.2)" }], { duration: 900, easing: "ease-in" });
    arLayers(g, x, y, an, t, 500, si);
  },
  /* a clock face whose hands stop */
  "arcana-time-stop": function (g, x, y, an, fx, si) {
    var t = arT();
    var f = mfx(g, "circle", { cx: x, cy: y, r: 15, fill: ARP[0], stroke: ARP[2], "stroke-width": 2, opacity: 0 });
    an(f, ARLIFE, { duration: 2000, easing: "ease-out" });
    var h1 = mfx(g, "line", { x1: x, y1: y, x2: x, y2: y - 11, stroke: ARP[2], "stroke-width": 2, "stroke-linecap": "round", opacity: 0 }),
      h2 = mfx(g, "line", { x1: x, y1: y, x2: x + 8, y2: y, stroke: ARP[2], "stroke-width": 2, "stroke-linecap": "round", opacity: 0 });
    h1.style.transformBox = "view-box";
    h1.style.transformOrigin = x + "px " + y + "px";
    h2.style.transformBox = "view-box";
    h2.style.transformOrigin = x + "px " + y + "px";
    an(h1, [{ opacity: 1, transform: "rotate(-300deg)" }, { opacity: 1, transform: "rotate(0deg)", offset: 0.5 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 2000, easing: "ease-out" });
    an(h2, [{ opacity: 1, transform: "rotate(-120deg)" }, { opacity: 1, transform: "rotate(0deg)", offset: 0.5 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 2000, easing: "ease-out" });
    arRings(g, x, y, 15, 3, an, 900);
    var w = mfx(g, "circle", { cx: x, cy: y, r: 40, fill: "#9a96b0", opacity: 0 });
    an(w, [{ opacity: 0 }, { opacity: 0.25, offset: 0.4 }, { opacity: 0.25, offset: 0.8 }, { opacity: 0 }], { duration: 2000 });
    arLayers(g, x, y, an, t, 700, true);
  },
  /* a row of indigo flames */
  "arcana-wall-of-fire": function (g, x, y, an, fx, si) {
    var t = arT();
    for (var i = -2; i <= 2; i++) arFlame(g, x + i * 9, y, 0.6 + (2 - Math.abs(i)) * 0.08, an, Math.abs(i) * 90);
    arLayers(g, x, y, an, t, 300, si);
  },
  /* the Stars portal on each of the two spaces, joined by a glowing arc */
  "arcana-arcane-gate": function (g, x, y, an, fx, si) {
    var h = arStarG(g),
      q = fx.q || {},
      at = fx.at || [];
    portalFx(h, x, y + 6, si * 250, 1.1, 2800);
    if (!si) {
      var a = arCell(q.s_w1, at[0]),
        b = arCell(q.s_w2, at[1]);
      if (a && b) moonPath(h, a, b, 300, SVIO);
    }
  },
  /* a quick step in a puff of mist */
  "arcana-misty-step": function (g, x, y, an, fx, si) {
    var t = arT();
    for (var i = 0; i < 4; i++) {
      var m = mfx(g, "circle", { cx: x + (i - 1.5) * 8, cy: y + rnd(-3, 3), r: rnd(7, 11), fill: "rgba(185,195,255,.55)", opacity: 0 });
      an(m, [{ opacity: 0, transform: "translateX(-16px) scale(.5)" }, { opacity: 1, transform: "translateX(0) scale(1)", offset: 0.35 }, { opacity: 0, transform: "translateX(18px) scale(1.4)" }], { duration: 1400, delay: i * 90, easing: "ease-out" });
    }
    arLayers(g, x, y, an, t, 300, si);
  },
  /* sparkles rise over a halo */
  "arcana-blessing": function (g, x, y, an, fx, si) {
    var t = arT();
    var h = mfx(g, "ellipse", { cx: x, cy: y - 14, rx: 12, ry: 4, fill: "none", stroke: ARP[0], "stroke-width": 2, opacity: 0 });
    an(h, [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "translateY(0)", offset: 0.35 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1700, easing: "ease-out" });
    arSparks(g, x, y + 8, 8, an, 100);
    arLayers(g, x, y, an, t, 400, si);
  },
  /* a sickly beam from above with drips */
  "arcana-ray-of-sickness": function (g, x, y, an, fx, si) {
    var t = arT();
    var b = mfx(g, "polygon", { points: x - 3 + "," + (y - 50) + " " + (x + 3) + "," + (y - 50) + " " + (x + 13) + "," + (y + 10) + " " + (x - 13) + "," + (y + 10), fill: "rgba(150,190,90,.45)", opacity: 0 });
    an(b, [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: 1600 });
    for (var i = 0; i < 4; i++) {
      var d = mfx(g, "circle", { cx: x - 9 + i * 6, cy: y - 6, r: 2, fill: "#9bbf4a", opacity: 0 });
      an(d, [{ opacity: 0, transform: "translateY(0)" }, { opacity: 1, offset: 0.2 }, { opacity: 0, transform: "translateY(18px)" }], { duration: 900, delay: 300 + i * 120 });
    }
    arLayers(g, x, y, an, t, 400, si);
  },
  /* the Stars lance: a circle at the Wizards and a spear of light to the target */
  "arcana-magic-missile": function (g, x, y, an, fx, si) {
    if (si) return;
    var h = arStarG(g),
      q = fx.q || {},
      at = fx.at || [],
      a = arCell(q.s_wz, at[0]) || [x - 40, y],
      b = arCell(q.s_lt, at[1]) || [x, y],
      gc = arGc(fx, q.s_wz) || a;
    lanceFx(h, [gc[0], gc[1] - 4], b, 0, [0.9, 1.1, 1.3][arT() - 1] || 1);
  },
  /* motes stream inward */
  "arcana-siphon-mana": function (g, x, y, an, fx, si) {
    var t = arT();
    for (var i = 0; i < 8; i++) {
      var a = (i / 8) * 6.283,
        m = mfx(g, "circle", { cx: x + Math.cos(a) * 34, cy: y + Math.sin(a) * 34, r: 2.4, fill: ARP[1], opacity: 0 });
      an(m, [{ opacity: 0, transform: "translate(0,0)" }, { opacity: 1, offset: 0.2 }, { opacity: 0, transform: "translate(" + (-Math.cos(a) * 34).toFixed(0) + "px," + (-Math.sin(a) * 34).toFixed(0) + "px)" }], { duration: 1100, delay: i * 80, easing: "ease-in" });
    }
    arRune(g, x, y, 10, an, 400);
    arLayers(g, x, y, an, t, 600, si);
  },
  /* pale wisps rise */
  "arcana-soul-harvest": function (g, x, y, an, fx, si) {
    var t = arT();
    for (var i = 0; i < 5; i++) {
      var w = mfx(g, "path", { d: "M" + (x - 12 + i * 6) + " " + (y + 8) + " q6 -8 0 -16 q-6 -8 0 -16", fill: "none", stroke: ARP[0], "stroke-width": 2, "stroke-linecap": "round", opacity: 0 });
      an(w, [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 0.9, transform: "translateY(0)", offset: 0.3 }, { opacity: 0, transform: "translateY(-22px)" }], { duration: 1500, delay: i * 120, easing: "ease-out" });
    }
    arLayers(g, x, y, an, t, 500, si);
  },
  /* a hexagonal shield shimmers up */
  "arcana-shield": function (g, x, y, an, fx, si) {
    var t = arT(),
      pts = [];
    for (var i = 0; i < 6; i++) pts.push((x + Math.cos((i / 6) * 6.283 - 1.57) * 18).toFixed(1) + "," + (y + Math.sin((i / 6) * 6.283 - 1.57) * 18).toFixed(1));
    var h = mfx(g, "polygon", { points: pts.join(" "), fill: "rgba(58,63,184,.3)", stroke: ARP[0], "stroke-width": 2, opacity: 0 });
    an(h, ARLIFE, { duration: 1800, easing: "ease-out" });
    arRings(g, x, y, 18, 2, an, 400);
    arLayers(g, x, y, an, t, 500, si);
  },
  /* small figures step out of a rune circle */
  "arcana-conjure-army": function (g, x, y, an, fx, si) {
    var t = arT();
    arRune(g, x, y + 6, 20, an, 0);
    for (var i = 0; i < 4; i++) {
      var f = mfx(g, "circle", { cx: x - 15 + i * 10, cy: y + 4, r: 3.4, fill: ARP[2], stroke: ARP[0], "stroke-width": 1, opacity: 0 });
      an(f, [{ opacity: 0, transform: "translateY(10px) scale(.3)" }, { opacity: 1, transform: "translateY(0) scale(1)", offset: 0.35 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1600, delay: 300 + i * 120, easing: "ease-out" });
    }
    arLayers(g, x, y, an, t, 600, si);
  },
  /* lead turns to a gold coin */
  "arcana-alchemy": function (g, x, y, an, fx, si) {
    var t = arT();
    var c = mfx(g, "circle", { cx: x, cy: y, r: 9, fill: "#8a8794", stroke: "#555", "stroke-width": 1.4, opacity: 0 });
    an(c, [{ opacity: 0, transform: "scale(.4)" }, { opacity: 1, transform: "scale(1)", offset: 0.2 }, { opacity: 1, offset: 0.4 }, { opacity: 0 }], { duration: 1500 });
    var g2 = mfx(g, "circle", { cx: x, cy: y, r: 9, fill: "#f0c040", stroke: "#fff3c4", "stroke-width": 1.4, opacity: 0 });
    an(g2, [{ opacity: 0, transform: "scale(1)" }, { opacity: 0, offset: 0.35 }, { opacity: 1, transform: "scale(1.25)", offset: 0.55 }, { opacity: 1, transform: "scale(1)", offset: 0.7 }, { opacity: 0 }], { duration: 1500 });
    arSparks(g, x, y, 6, an, 600);
    arLayers(g, x, y, an, t, 600, si);
  },
  /* a chest lid lifts and coins pour */
  "arcana-conjure-treasure": function (g, x, y, an, fx, si) {
    var t = arT();
    var b = mfx(g, "rect", { x: x - 12, y: y - 2, width: 24, height: 14, rx: 2, fill: "#3a3fb8", stroke: ARP[0], "stroke-width": 1.4, opacity: 0 });
    an(b, ARLIFE, { duration: 2000, easing: "ease-out" });
    var l = mfx(g, "rect", { x: x - 12, y: y - 10, width: 24, height: 8, rx: 3, fill: "#3d35c8", stroke: ARP[0], "stroke-width": 1.4, opacity: 0 });
    l.style.transformBox = "view-box";
    l.style.transformOrigin = x - 12 + "px " + (y - 2) + "px";
    an(l, [{ opacity: 0, transform: "rotate(0deg)" }, { opacity: 1, transform: "rotate(0deg)", offset: 0.25 }, { opacity: 1, transform: "rotate(-55deg)", offset: 0.45 }, { opacity: 1, transform: "rotate(-55deg)", offset: 0.8 }, { opacity: 0 }], { duration: 2000 });
    for (var i = 0; i < 8; i++) {
      var c = mfx(g, "circle", { cx: x - 8 + i * 2.4, cy: y - 4, r: 2.6, fill: "#f0c040", stroke: "#fff3c4", "stroke-width": 0.8, opacity: 0 });
      an(c, [{ opacity: 0, transform: "translate(0,0)" }, { opacity: 1, offset: 0.1 }, { opacity: 1, transform: "translate(" + rnd(-12, 12).toFixed(0) + "px,-18px)", offset: 0.45 }, { opacity: 0, transform: "translate(" + rnd(-14, 14).toFixed(0) + "px,8px)" }], { duration: 1300, delay: 500 + i * 100, easing: "ease-out" });
    }
    arLayers(g, x, y, an, t, 700, si);
  },
  /* a ring sweeps outward and the marks inside it fade */
  "arcana-dispel": function (g, x, y, an, fx, si) {
    var t = arT();
    var r = mfx(g, "circle", { cx: x, cy: y, r: 18, fill: "none", stroke: ARP[0], "stroke-width": 2.6, opacity: 0 });
    an(r, [{ opacity: 1, transform: "scale(.2)" }, { opacity: 0.9, transform: "scale(1.2)", offset: 0.6 }, { opacity: 0, transform: "scale(1.8)" }], { duration: 1300, easing: "ease-out" });
    arRune(g, x, y, 14, an, 100);
    var xx = mfx(g, "path", { d: "M" + (x - 7) + " " + (y - 7) + " L" + (x + 7) + " " + (y + 7) + " M" + (x + 7) + " " + (y - 7) + " L" + (x - 7) + " " + (y + 7), stroke: ARP[0], "stroke-width": 2.4, "stroke-linecap": "round", fill: "none", opacity: 0 });
    an(xx, [{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, transform: "scale(1)", offset: 0.3 }, { opacity: 0 }], { duration: 1200, delay: 250 });
    arLayers(g, x, y, an, t, 400, si);
  },
  /* the Stars shooting star falls on the space (the big one at 4 hits) */
  "arcana-disintegrate": function (g, x, y, an, fx, si) {
    var h = arStarG(g),
      t = arT(),
      q = fx.q || {},
      gc = arGc(fx, q.s_hit) || [x, y];
    if (t >= 3) shootMax(h, gc[0], gc[1], 0, 1.15);
    else shootFx(h, gc[0], gc[1], 0, t === 2 ? 1.2 : 1);
  },
  /* the Stars meteor on the hit space, and streaks on each neighbouring space that is hit too */
  "arcana-meteor-shower": function (g, x, y, an, fx, si) {
    if (si) return;
    var h = arStarG(g),
      mx = arT() >= 3,
      q = fx.q || {},
      p = arCell(q.s_hit, (fx.at || [])[0]) || [x, y];
    magicCircle(h, p[0], p[1] + 4, mx ? 30 : 22, 0, mx ? 2400 : 1800, mx ? "#ffb86b" : SPK, 1);
    if (mx) meteorMax(h, p[0], p[1]);
    else starStreak(h, p[0], p[1], 0, 1.25);
    ((fx.x && fx.x.spl) || []).forEach(function (n, i) {
      var s = arCell(n);
      if (s) starStreak(h, s[0], s[1], (mx ? 900 : 350) + i * 140, mx ? 0.85 : 0.6);
    });
  },
  /* a ward glyph that shatters outward */
  "arcana-counterspell": function (g, x, y, an, fx, si) {
    var t = arT();
    var c = mfx(g, "circle", { cx: x, cy: y, r: 14, fill: "rgba(58,63,184,.35)", stroke: ARP[0], "stroke-width": 2.4, opacity: 0 });
    an(c, [{ opacity: 0, transform: "scale(.4)" }, { opacity: 1, transform: "scale(1)", offset: 0.25 }, { opacity: 1, offset: 0.5 }, { opacity: 0, transform: "scale(1.6)" }], { duration: 1500, easing: "ease-out" });
    for (var i = 0; i < 6; i++) {
      var a = (i / 6) * 6.283,
        s = mfx(g, "path", { d: "M" + (x + Math.cos(a) * 10) + " " + (y + Math.sin(a) * 10) + " l" + Math.cos(a) * 8 + " " + Math.sin(a) * 8, stroke: ARP[0], "stroke-width": 2.2, "stroke-linecap": "round", fill: "none", opacity: 0 });
      an(s, [{ opacity: 0, transform: "translate(0,0)" }, { opacity: 0, offset: 0.5 }, { opacity: 1, offset: 0.55 }, { opacity: 0, transform: "translate(" + (Math.cos(a) * 24).toFixed(0) + "px," + (Math.sin(a) * 24).toFixed(0) + "px)" }], { duration: 1500 });
    }
    arLayers(g, x, y, an, t, 700, si);
  },
  /* a spiral draws everything in */
  "arcana-gravity-well": function (g, x, y, an, fx, si) {
    var t = arT();
    for (var i = 0; i < 3; i++) {
      var r = mfx(g, "circle", { cx: x, cy: y, r: 20 - i * 4, fill: "none", stroke: ARP[1], "stroke-width": 1.8, "stroke-dasharray": "6 8", opacity: 0 });
      r.style.transformBox = "view-box";
      r.style.transformOrigin = x + "px " + y + "px";
      an(r, [{ opacity: 0, transform: "scale(1.3) rotate(0deg)" }, { opacity: 0.9, transform: "scale(1) rotate(120deg)", offset: 0.5 }, { opacity: 0, transform: "scale(.2) rotate(300deg)" }], { duration: 1600, delay: i * 140, easing: "ease-in" });
    }
    var c = mfx(g, "circle", { cx: x, cy: y, r: 5, fill: "#0a0d33", stroke: ARP[1], "stroke-width": 1.4, opacity: 0 });
    an(c, ARLIFE, { duration: 1800 });
    arLayers(g, x, y, an, t, 800, si);
  },
  /* an eye opens inside a ring */
  "arcana-truesight": function (g, x, y, an, fx, si) {
    var t = arT(),
      ey = y - 24; /* the eye floats above the units on the space */
    var e = mfx(g, "path", { d: "M" + (x - 16) + " " + ey + " q16 -14 32 0 q-16 14 -32 0z", fill: ARP[0], stroke: ARP[2], "stroke-width": 1.6, opacity: 0 });
    /* open and close in place: a px origin on the offset map viewBox made the squash run in from the top-left */
    e.style.transformBox = "fill-box";
    e.style.transformOrigin = "50% 50%";
    an(e, [{ opacity: 0, transform: "scaleY(.1)" }, { opacity: 1, transform: "scaleY(1)", offset: 0.3 }, { opacity: 1, offset: 0.75 }, { opacity: 0, transform: "scaleY(.1)" }], { duration: 1700, easing: "ease-out" });
    var p = mfx(g, "circle", { cx: x, cy: ey, r: 4.4, fill: ARP[2], opacity: 0 });
    an(p, [{ opacity: 0 }, { opacity: 1, offset: 0.35 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1700 });
    arRings(g, x, y, 16, 2, an, 500);
    arLayers(g, x, y, an, t, 600, si);
  },
};
Object.keys(FXARCANA).forEach(function (cid) {
  FXKIT[cid] = FXARCANA[cid];
  FXNOSC[cid] = 1;
});
/* Disintegrate and Meteor Shower scale by the hits rolled (1, 2-3, 4) */
(function () {
  var fp1 = fxPlays;
  fxPlays = function (cid) {
    if (cid === "arcana-disintegrate" || cid === "arcana-meteor-shower") return [1, 2, 3];
    return fp1.apply(this, arguments);
  };
})();
window.RealmArcanaMapFx = { T: arT, picts: FXARCANA };
