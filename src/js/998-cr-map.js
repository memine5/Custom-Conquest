/* ===== Corruption, step 1: what lies on the map =====
   One layer (#crlayer) under the roads and units: corrupted land is a single dark shape with one path of roots and one of cracks, next
   turn's spaces, the god's plan and small signs come on top. It is only drawn again when one of them changed (CRMAP.sig). The cracks of a
   space are worked out once for each map. Tokens of the god's side: crTok, called from drawTokens. Nothing here is animated. */
var CRMAP = { sig: "", cells: null, art: {}, draws: 0 };
var CRICE = { root: "#1d1129", rootL: "#3a2352", crack: "#a45cff", black: "#0c0712" };
function crRnd(n) {
  var s = (n + 3) * 48271;
  return function () {
    s = (s * 16807) % 2147483647;
    return (s % 10000) / 10000;
  };
}
/* the roots and cracks of one space: two path strings */
function crCrackOf(n) {
  if (CRMAP.cells !== cells) {
    CRMAP.cells = cells;
    CRMAP.art = {};
    CRMAP.sig = "";
  }
  if (CRMAP.art[n]) return CRMAP.art[n];
  var c = cells[n],
    r = crRnd(n),
    x0 = c.p[0],
    y0 = c.p[1],
    R = 1e9,
    root = "",
    crack = "",
    a0 = r() * 6.283,
    F1 = function (v) {
      return v.toFixed(1);
    };
  /* stay inside: half the way to the nearest neighbour */
  c.nb.forEach(function (w) {
    R = Math.min(R, Math.hypot(cells[w].p[0] - x0, cells[w].p[1] - y0) / 2);
  });
  R = Math.max(9, Math.min(30, R)) * 0.95;
  for (var i = 0; i < 4; i++) {
    var a = a0 + i * 1.571 + (r() - 0.5) * 0.7,
      q = R * (0.75 + r() * 0.25),
      b = a + (r() - 0.5) * 1.1,
      ex = x0 + Math.cos(a) * q,
      ey = y0 + Math.sin(a) * q;
    if (i % 2) {
      root += "M" + F1(x0 + Math.cos(b) * 3) + " " + F1(y0 + Math.sin(b) * 3) + "Q" + F1(x0 + Math.cos(b) * q * 0.6) + " " + F1(y0 + Math.sin(b) * q * 0.6) + " " + F1(ex) + " " + F1(ey);
      root += "M" + F1(x0 + Math.cos(b) * q * 0.5) + " " + F1(y0 + Math.sin(b) * q * 0.5) + "Q" + F1(x0 + Math.cos(a + 0.5) * q * 0.7) + " " + F1(y0 + Math.sin(a + 0.5) * q * 0.7) + " " + F1(x0 + Math.cos(a + 0.75) * q * 0.85) + " " + F1(y0 + Math.sin(a + 0.75) * q * 0.85);
    } else {
      var px = x0,
        py = y0;
      crack += "M" + F1(px) + " " + F1(py);
      for (var j = 1; j <= 4; j++) {
        var t = (q * j) / 4,
          of = j === 4 ? 0 : (r() - 0.5) * 9;
        px = x0 + Math.cos(a) * t - Math.sin(a) * of;
        py = y0 + Math.sin(a) * t + Math.cos(a) * of;
        crack += "L" + F1(px) + " " + F1(py);
        if (j === 2) crack += "l" + F1((r() - 0.5) * 11) + " " + F1((r() - 0.5) * 11) + "M" + F1(px) + " " + F1(py);
      }
    }
  }
  return (CRMAP.art[n] = { root: root, crack: crack });
}
/* real fog hides corruption too; the Heart of Veils does not hide that the land is corrupted */
function crShownAt(n) {
  return !fogged(n) || crVeiled(n);
}
function crDraw() {
  var old = document.getElementById("crlayer");
  if (!crOn()) {
    if (old) {
      old.remove();
      if (document.getElementById("crbody")) document.getElementById("crbody").remove();
    }
    CRMAP.sig = "";
    return;
  }
  var C = G.cr,
    ref = document.getElementById("roadlayer") || (typeof tokG !== "undefined" && tokG);
  if (!ref || !ref.parentNode) return;
  var on = Object.keys(C.cor)
      .map(Number)
      .filter(crShownAt),
    nx = crNextSeen().filter(crShownAt),
    dead = C.dead.filter(function (x) {
      return crShownAt(x.n);
    }),
    veil = on.filter(crVeiled),
    g9 = C.god.st === "walk" ? C.god : null,
    own = on.map(function (n) {
      return cells[n].owner;
    }),
    sig = JSON.stringify([on, nx, dead, veil, own, C.omen, crSpellSig(), g9 && [g9.at, g9.to, crAtkSeen()], mtOn(), crHidMe("kd"), applyFac.sig || 0, C.god.st, crParts()]);
  if (old && old.isConnected && CRMAP.cells === cells && CRMAP.sig === sig) return;
  if (old) old.remove();
  var L = el("g", { id: "crlayer", "pointer-events": "none" }),
    big = "",
    root = "",
    crack = "",
    by = {};
  ref.parentNode.insertBefore(L, ref);
  on.forEach(function (n) {
    var a = crCrackOf(n);
    big += cells[n].d || "";
    root += a.root;
    crack += a.crack;
    if (isSeat(cells[n].owner) && !isOff(cells[n].owner)) by[cells[n].owner] = (by[cells[n].owner] || "") + cells[n].d;
  });
  CRMAP.sig = sig;
  CRMAP.draws++;
  crBody();
  /* the ground is part of the painted map (998-map-things); signs and warnings stay here */
  if (mtOn()) {
    big = "";
    by = {};
    veil = nx = [];
  }
  if (big) {
    el("path", { d: big, fill: CRICE.black, "fill-opacity": 0.87, stroke: "#2a1840", "stroke-width": 1.4 }, L);
    el("path", { d: root, fill: "none", stroke: CRICE.root, "stroke-width": 5, "stroke-linecap": "round" }, L);
    el("path", { d: root, fill: "none", stroke: CRICE.rootL, "stroke-width": 2, "stroke-linecap": "round" }, L);
    el("path", { d: crack, fill: "none", stroke: "#4b1f86", "stroke-width": 3.2, "stroke-linejoin": "round", "stroke-opacity": 0.7 }, L);
    el("path", { d: crack, fill: "none", stroke: CRICE.crack, "stroke-width": 1.3, "stroke-linejoin": "round" }, L);
  }
  Object.keys(by).forEach(function (k) {
    el("path", { class: "crown", d: by[k], fill: "none", stroke: F[k].c, "stroke-width": 1.6, "stroke-opacity": 0.9 }, L);
  });
  if (veil.length) el("path", { d: veil.map(function (n) { return cells[n].d; }).join(""), fill: "#8d86a0", "fill-opacity": 0.3 }, L);
  nx.forEach(function (n) {
    el("path", { class: "crnext", d: cells[n].d, fill: CRICE.crack, "fill-opacity": 0.2, stroke: "#c79aff", "stroke-width": 2.2, "stroke-dasharray": "3 5", "stroke-linecap": "round" }, L);
  });
  function sign(n, t, dx, dy, tip) {
    var x = el("text", { class: "crsign", x: cells[n].p[0] + dx, y: cells[n].p[1] + dy, "text-anchor": "middle" }, L);
    x.textContent = t;
    if (tip) el("title", {}, x).textContent = tip;
    return x;
  }
  dead.forEach(function (x) {
    sign(x.n, "🪦" + x.c * (crLives("graves") ? 2 : 1), -13, -12);
  });
  if (C.omen) {
    var o = sign(C.omen.at, "🐉 next turn", 0, -34);
    o.setAttribute("class", "crsign cromen");
  }
  crSpellMarks(L, sign);
  if (g9) {
    var a = crAtkSeen();
    if (a && a.k === "deep") {
      a.at.forEach(function (n) {
        if (crShownAt(n)) sign(n, "🌊", 12, 18);
      });
    } else if (a) {
      var d = "";
      a.at.forEach(function (n) {
        d += cells[n].d;
      });
      el("path", { class: "cratk", d: d, fill: "#ff3d55", "fill-opacity": 0.2, stroke: "#ff5a6e", "stroke-width": 2.6, "stroke-dasharray": a.k === "devour" ? "2 5" : "9 5" }, L);
      a.at.forEach(function (n) {
        sign(n, CRATK[a.k].ic, 0, -20);
      });
    }
    if (g9.to !== undefined && g9.to !== null && cells[g9.to]) {
      var p = cells[g9.at].p,
        q = cells[g9.to].p,
        l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1,
        ux = (q[0] - p[0]) / l,
        uy = (q[1] - p[1]) / l,
        ax = q[0] - ux * 8,
        ay = q[1] - uy * 8;
      el(
        "path",
        {
          class: "crstep",
          d: "M" + (p[0] + ux * 18) + " " + (p[1] + uy * 18) + "L" + ax + " " + ay + "M" + (ax - ux * 11 - uy * 8) + " " + (ay - uy * 11 + ux * 8) + "L" + ax + " " + ay + "L" + (ax - ux * 11 + uy * 8) + " " + (ay - uy * 11 - ux * 8),
          fill: "none",
          stroke: "#e3c6ff",
          "stroke-width": 3.4,
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
        },
        L,
      );
    }
  }
}
/* ---- pictures of the Hearts and the god, about 40 and 60 units wide at s = 1 ---- */
var CRHEART = "M0 17C-15 7-20-1-17-9-14-17-4-17 0-8 4-17 14-17 17-9 20-1 15 7 0 17Z";
function crHeartArt(g, s, dead) {
  el("path", { d: "M-13 7C-22 8-26 16-34 17M13 7C22 8 26 16 34 17M-7 12C-10 20-17 21-20 27M7 12C10 20 17 21 20 27M0 16C1 21-2 24 0 29M-15-8C-22-12-26-8-32-12M15-8C22-12 26-8 32-12", fill: "none", stroke: "#1a0f26", "stroke-width": 5, "stroke-linecap": "round" }, g);
  el("path", { d: "M-13 7C-22 8-26 16-34 17M13 7C22 8 26 16 34 17M-7 12C-10 20-17 21-20 27M7 12C10 20 17 21 20 27", fill: "none", stroke: "#43285f", "stroke-width": 1.6, "stroke-linecap": "round" }, g);
  el("path", { d: "M-6-12V-19M6-11C7-16 11-17 11-20", fill: "none", stroke: "#1a0f26", "stroke-width": 5, "stroke-linecap": "round" }, g);
  el("path", { d: CRHEART, fill: "#170c22", stroke: "#6d38b8", "stroke-width": 1.8 }, g);
  el("path", { d: "M-12-9C-10-13-6-13-4-10", fill: "none", stroke: "#5b3a86", "stroke-width": 2.4, "stroke-linecap": "round" }, g);
  el("path", { d: "M0-7l-3 6 5 4-4 5 2 6M-13-3l6 3-1 6M13-4l-6 5 2 5", fill: "none", stroke: dead ? "#fff3c4" : "#b478ff", "stroke-width": 1.7, "stroke-linejoin": "round", "stroke-linecap": "round" }, g);
}
function crGodArt(g) {
  var eye = function (x, y, r, big) {
    el("ellipse", { class: "creye", cx: x, cy: y, rx: r, ry: r * 0.62, fill: big ? "#ffe27a" : "#d7a6ff", stroke: "#2a1040", "stroke-width": 0.8 }, g);
    el("ellipse", { cx: x, cy: y, rx: r * 0.22, ry: r * 0.56, fill: "#120718" }, g);
  };
  el("path", { d: "M-20 22C-30 24-32 32-40 32M20 22C30 24 32 32 40 32M-10 26C-12 34-19 34-21 38M10 26C12 34 19 34 21 38", fill: "none", stroke: "#150b20", "stroke-width": 7, "stroke-linecap": "round" }, g);
  el("path", { d: "M-24 28C-28 8-25-10-15-20C-9-26 9-26 15-20C25-10 28 8 24 28C15 33-15 33-24 28Z", fill: "#0f0818", stroke: "#7b3fd0", "stroke-width": 2 }, g);
  el("path", { d: "M-18-17L-22-35L-11-26L-7-41L0-27L7-41L11-26L22-35L18-17C8-23-8-23-18-17Z", fill: "#241337", stroke: "#a45cff", "stroke-width": 1.7, "stroke-linejoin": "round" }, g);
  el("path", { d: "M-20 10l7 4-3 7 6 5M20 8l-7 5 4 6-6 6M0 16l-3 5 4 4-2 5", fill: "none", stroke: "#b478ff", "stroke-width": 1.6, "stroke-linejoin": "round" }, g);
  eye(0, -7, 8.5, 1);
  eye(-14, -4, 4.2);
  eye(14, -4, 4.2);
  eye(-8, 6, 3.6);
  eye(9, 7, 3.6);
  eye(-17, 7, 2.6);
  eye(18, 5, 2.4);
  eye(1, 11, 2.8);
}
function crHpLine(g, w, y, v, col) {
  el("rect", { x: -w / 2 - 1, y: y - 1, width: w + 2, height: 6, rx: 3, fill: "#0b0612", stroke: "#d9c2f5", "stroke-width": 0.8 }, g);
  if (v > 0) el("rect", { x: -w / 2, y: y, width: Math.max(1.5, w * Math.min(1, v)), height: 4, rx: 2, fill: col }, g);
}
/* the spaces of the Hearts come first, so their roots lie under the tokens next to them */
function crHeartsLow(ks) {
  if (!crOn()) return ks;
  var h = {};
  G.cr.hearts.forEach(function (q) {
    if (!q.dead) h[q.at] = 1;
  });
  return ks.sort(function (a, b) {
    return (h[b] || 0) - (h[a] || 0) || a - b;
  });
}
/* the inside of a token of the god's side; r = the radius a token of its size has */
function crTok(gi, e, x, y, r, at) {
  var g = el("g", { transform: "translate(" + x + "," + y + ")", "pointer-events": "none" }, gi);
  if (e.d === "cr-god") {
    var C = G.cr.god;
    el("circle", { cx: x, cy: y, r: 13, fill: "#000", "fill-opacity": 0 }, gi);
    var b = el("g", { transform: "translate(0,-9)" }, g);
    crGodArt(b);
    var up = crHasPart("crown") ? 17 : 0;
    crHpLine(b, 62, -51 - up, C.hp / C.mhp, "#ff4d6a");
    var h = el("text", { class: "crhpt", x: 0, y: -55 - up, "text-anchor": "middle" }, b);
    h.textContent = C.hp + "/" + C.mhp;
    return;
  }
  if (e.d === "cr-heart") {
    var hs = G.cr.hearts.filter(function (q) {
      return q.at === at && !q.dead;
    })[0];
    el("circle", { cx: x, cy: y, r: 13, fill: "#000", "fill-opacity": 0 }, gi);
    if (mtOn()) {
      /* the Heart itself is painted in the middle of its space, with its HP: only the sign of its kind is left */
      var p0 = cells[at].p;
      g.setAttribute("transform", "translate(" + (p0[0] + 5) + "," + (p0[1] - 17) + ")");
    } else crHeartArt(g, 1);
    if (hs) {
      if (!mtOn()) crHpLine(g, 34, -27, hs.hp / hs.mhp, "#c77dff");
      el("circle", { cx: 15, cy: 13, r: 7.5, fill: "#1b1028", stroke: "#a45cff", "stroke-width": 1.2 }, g);
      var k = el("text", { x: 15, y: 16.6, "text-anchor": "middle", class: "crkd" }, g);
      k.textContent = crKd(hs).ic;
    }
    return;
  }
  /* a minion: the round token of a unit, black with a violet ring */
  el("circle", { r: r, fill: "#0f0818", stroke: e.sl ? "#7fd1ff" : CRCOL, "stroke-width": e.sl ? 3 : 2.2, "pointer-events": "all" }, g);
  var t = el("text", { y: 0.44 * r, "text-anchor": "middle", class: "crmi", style: "font-size:" + (1.24 * r).toFixed(1) + "px" }, g);
  t.textContent = e.ic;
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      crDraw();
    } catch (e) {}
    return r;
  };
  /* corrupted land belongs to the god; whose it was is kept underneath, cleaning gives it back */
  var ow0 = ownerTxt;
  ownerTxt = function (n) {
    return crOn() && crCor(n) && crShownAt(n) ? F[CRS].name : ow0.apply(this, arguments);
  };
  var dt0 = dungeonText;
  dungeonText = function (n) {
    if (!crOn() || !crCor(n) || !crShownAt(n)) return dt0.apply(this, arguments);
    var g = (G.cr.dun && G.cr.dun[n]) || 0;
    return "A corrupted dungeon. It is empty and gives no reward." + (g ? " Its " + g + (g === 1 ? " guardian returns" : " guardians return") + " once the team has cleaned it." : "");
  };
  /* what a space says about it */
  var mt0 = markTxt;
  markTxt = function (n) {
    var s = mt0.apply(this, arguments),
      a = [];
    if (!crOn()) return s;
    var C = G.cr;
    if (crCor(n)) a.push("🕸️ Corrupted: no income and no recruiting. A group that holds it in a Conquest phase without enemies on it cleans it.");
    else if (crNextSeen().indexOf(n) >= 0 && crShownAt(n)) a.push("🕸️ Corruption spreads here next turn.");
    C.dead.forEach(function (x) {
      if (x.n === n) a.push("🪦 " + x.c * (crLives("graves") ? 2 : 1) + " dead rise here as Shades on turn " + (x.t + 2) + ", unless the space is cleaned.");
    });
    crSpellTxt(n, a);
    C.hearts.forEach(function (h) {
      if (h.at === n && !h.dead) a.push(crKd(h).ic + " " + crKd(h).n + ", " + h.hp + "/" + h.mhp + " HP. " + crKd(h).on);
    });
    var at = C.god.st === "walk" && crAtkSeen();
    if (at && at.at.indexOf(n) >= 0) a.push(CRATK[at.k].ic + " Turn " + at.t + ", " + CRATK[at.k].n + ": " + crAtkD(at.k));
    return s + (a.length ? " " + a.join(" ") : "");
  };
})();
