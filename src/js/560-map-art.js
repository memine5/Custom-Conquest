/* ===== map art: terrain detail, coast rings, waves, paper texture, compass, frame ===== */
var TGLY = {
  forest: "tree",
  jungle: "tree",
  crimson: "tree",
  orchard: "orch",
  dell: "tree",
  twilight: "tree",
  ironwood: "pine",
  tundra: "snow",
  mountain: "mtn",
  cliffs: "mtn",
  obsidian: "mtn",
  volcanic: "volc",
  barrens: "lake",
  saltflat: "crack",
  barren: "crack",
  desert: "dune",
  savanna: "tuft",
  steppe: "tuft",
  plains: "tuft",
  heath: "hill",
  moor: "hill",
  badlands: "hill",
  canyon: "hill",
  marsh: "reed",
  mire: "reed",
  glow: "glow",
  spore: "shroom",
  home1: "field",
  home2: "field",
  home3: "field",
  home4: "field",
  home5: "field",
  home6: "field",
  home7: "field",
  home8: "field",
};
function maRGB(c) {
  if (!c) return [128, 128, 128];
  var m = /rgb\((\d+),(\d+),(\d+)\)/.exec(c);
  if (m) return [+m[1], +m[2], +m[3]];
  var n = parseInt(c.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}
function maMix(c, f, to) {
  var a = maRGB(c),
    t = to || (f > 1 ? [255, 248, 225] : [18, 12, 6]),
    k = f > 1 ? f - 1 : 1 - f;
  return (
    "rgb(" +
    a
      .map(function (v, i) {
        return Math.round(v + (t[i] - v) * k);
      })
      .join(",") +
    ")"
  );
}
function maNoiseURL() {
  try {
    var cw = 900,
      ch = Math.round((900 * H) / W),
      cv = document.createElement("canvas");
    cv.width = cw;
    cv.height = ch;
    var x = cv.getContext("2d");
    if (!x) return null;
    var im = x.createImageData(cw, ch),
      d = im.data,
      r = mb(S * 7 + 3);
    for (var j = 0; j < ch; j++)
      for (var i = 0; i < cw; i++) {
        var lo = vn(i / 90, j / 90) * 0.6 + vn(i / 30 + 40, j / 30 + 40) * 0.4,
          v = 228 + lo * 27 - r() * 26 - (r() < 0.012 ? 40 : 0),
          p = (j * cw + i) * 4;
        d[p] = v;
        d[p + 1] = v * 0.97;
        d[p + 2] = v * 0.9;
        d[p + 3] = 255;
      }
    x.putImageData(im, 0, 0);
    return cv.toDataURL("image/jpeg", 0.82);
  } catch (e) {
    return null;
  }
}
var MANOISE = null,
  MANOISEK = "";
function mapArt(svg, land, lab, defs) {
  if (!svg || !land) return;
  var sp = Math.sqrt((W * H) / Math.max(1, (PTS || []).length || cells.length * 4)),
    rnd2 = mb(S * 13 + 7);
  /* sea backdrop */
  var shf = el("filter", { id: "maShadow", x: "-10%", y: "-10%", width: "120%", height: "120%" }, defs);
  el("feGaussianBlur", { stdDeviation: "9" }, shf);
  var shr = el("rect", {
    x: -2,
    y: 4,
    width: W + 4,
    height: H + 4,
    fill: "rgba(60,36,12,.55)",
    class: "oldmap",
    filter: "url(#maShadow)",
    "pointer-events": "none",
  });
  svg.insertBefore(shr, svg.firstChild.nextSibling);
  var MAI = 12,
    mcp = el("clipPath", { id: "maRect" }, defs);
  el("rect", { x: MAI, y: MAI, width: W - 2 * MAI, height: H - 2 * MAI }, mcp);
  var lw = el("g", { "clip-path": "url(#maRect)", class: "malandw" });
  land.parentNode.insertBefore(lw, land);
  lw.appendChild(land);

  var rg = defs.querySelector("#sea");
  if (rg) {
    rg.children[0].setAttribute("stop-color", "#2b6a80");
    rg.children[1].setAttribute("stop-color", "#0f2d3c");
  }
  /* coast rings: drawn in the sea only */
  var seaClip = el("clipPath", { id: "maSea" }, defs);
  cells.forEach(function (c) {
    if (c.sea) el("path", { d: c.d }, seaClip);
  });
  var cg = el("g", { "pointer-events": "none", class: "macoast" }),
    ci = el("g", { "clip-path": "url(#maSea)" }, cg);
  var cgw = el("g", { "clip-path": "url(#maRect)", class: "oldmap" });
  cgw.appendChild(cg);
  svg.insertBefore(cgw, lw.nextSibling);
  var landD = cells
    .filter(function (c) {
      return !c.sea;
    })
    .map(function (c) {
      return c.d;
    })
    .join(" ");
  [
    [34, 0.07],
    [22, 0.1],
    [12, 0.16],
  ].forEach(function (q) {
    var g = el("g", { opacity: q[1] }, ci);
    el("path", { d: landD, fill: "#d8f2f4", stroke: "#d8f2f4", "stroke-width": q[0], "stroke-linejoin": "round" }, g);
  });
  var mk = el("mask", { id: "maRing", maskUnits: "userSpaceOnUse", x: 0, y: 0, width: W, height: H }, defs);
  el("rect", { width: W, height: H, fill: "#000" }, mk);
  el("path", { d: landD, fill: "none", stroke: "#fff", "stroke-width": 21, "stroke-linejoin": "round" }, mk);
  el("path", { d: landD, fill: "#000", stroke: "#000", "stroke-width": 18, "stroke-linejoin": "round" }, mk);
  el("rect", { width: W, height: H, fill: "#e6f7f7", opacity: 0.32, mask: "url(#maRing)" }, ci);
  el(
    "path",
    { d: landD, fill: "none", stroke: "#f1fbf8", "stroke-width": 4, "stroke-linejoin": "round", opacity: 0.55 },
    ci,
  );
  /* detail layer above the land, below overlays */
  var dg = el("g", { "pointer-events": "none", class: "madet" });
  var ov = svg.querySelector("#over");
  svg.insertBefore(dg, ov);
  MACITYG = el("g", { "pointer-events": "none", class: "macity" });
  svg.insertBefore(MACITYG, ov);
  MACITYSIG = "";
  cells.forEach(function (c, n) {
    var ce = CEL[n] || (CEL[n] = {});
    var g = el("g", {}, dg);
    ce.dt = g;
    /* the soft dark inner edge is for land only: in the sea it made every space look stitched to its neighbours */
    if (!c.sea)
      el(
        "path",
        { d: c.d, fill: "none", stroke: "rgba(20,12,4,.22)", "stroke-width": 9, "clip-path": "url(#cp" + n + ")" },
        g,
      );
  });
  var PL = maPlan(
    cells.map(function (c, n) {
      return n;
    }),
    sp,
  );
  cells.forEach(function (c, n) {
    if (CEL[n] && CEL[n].dt) maFill(c, n, CEL[n].dt, sp, PL[n]);
  });
  MAHSIG = maHomeSig();
  /* paper grain over everything on the map */
  var key = S + "|" + W + "|" + H;
  if (MANOISEK !== key) {
    MANOISE = maNoiseURL();
    MANOISEK = key;
  }
  if (MANOISE) {
    var im = el("image", {
      href: MANOISE,
      class: "oldmap",
      x: 0,
      y: 0,
      width: W,
      height: H,
      preserveAspectRatio: "none",
      "pointer-events": "none",
      opacity: 0.55,
      style: "mix-blend-mode:multiply",
    });
    svg.insertBefore(im, ov);
  }
  /* compass in the emptiest sea corner */
  var best = null;
  [
    [0.09, 0.13],
    [0.91, 0.13],
    [0.09, 0.87],
    [0.91, 0.87],
  ].forEach(function (q) {
    var x = q[0] * W,
      y = q[1] * H,
      sea = 0,
      tot = 0;
    cells.forEach(function (c) {
      var d = Math.hypot(c.p[0] - x, c.p[1] - y);
      if (d < 90) {
        tot++;
        if (c.sea) sea++;
      }
    });
    var sc = tot ? sea / tot : 0;
    if (!best || sc > best.s) best = { s: sc, x: x, y: y };
  });

  /* frame */
  var fr = el("g", { "pointer-events": "none", class: "maframe" }, svg);
  el(
    "path",
    {
      d:
        "M-40 -40H" +
        (W + 40) +
        "V" +
        (H + 40) +
        "H-40Z M" +
        MAI +
        " " +
        MAI +
        "V" +
        (H - MAI) +
        "H" +
        (W - MAI) +
        "V" +
        MAI +
        "Z",
      "fill-rule": "evenodd",
      fill: "#1b130a",
    },
    fr,
  );
  el(
    "rect",
    { x: 4.5, y: 4.5, width: W - 9, height: H - 9, fill: "none", stroke: "#c9a45a", "stroke-width": 0.6, opacity: 0.5 },
    fr,
  );
  el(
    "rect",
    {
      x: MAI - 0.7,
      y: MAI - 0.7,
      width: W - 2 * MAI + 1.4,
      height: H - 2 * MAI + 1.4,
      fill: "none",
      stroke: "#c9a45a",
      "stroke-width": 1.4,
      opacity: 0.85,
    },
    fr,
  );
  el(
    "rect",
    {
      x: MAI + 0.9,
      y: MAI + 0.9,
      width: W - 2 * MAI - 1.8,
      height: H - 2 * MAI - 1.8,
      fill: "none",
      stroke: "rgba(0,0,0,.45)",
      "stroke-width": 1.2,
    },
    fr,
  );
}
var MAHSIG = "",
  MADT = {
    undead: "dead",
    nature: "thorn",
    blood: "blood",
    greed: "gold",
    momentum: "wind",
    fate: "fate",
    stars: "star",
    stone: "rock",
    forge: "forge",
    illusion: "mist",
    spark: "ember",
    sleet: "frost",
    smoke: "haze",
    beast: "beast",
    chord: "chord",
    eclipse: "eclipse",
    arcana: "arcana",
    oath: "oath",
    pact: "pact",
  },
  MAEX = {
    volc: "#ff7a2a",
    glow: "#bffcf0",
    blood: "#7d0c12",
    gold: "#f2c43d",
    star: "#fff3b8",
    forge: "#ff8a2a",
    mist: "#ece4ff",
    fate: "#f7f7f7",
    ember: "#ff8a2a",
    frost: "#8ff0c8",
    haze: "#ffd88a",
  };
function maKDeck(k) {
  try {
    var ci = FC[k] != null ? FC[k] : DEFC[k];
    if (
      typeof UI !== "undefined" &&
      UI &&
      UI.screen !== "game" &&
      NET &&
      NET.lobby &&
      NET.lobby.cfg &&
      NET.lobby.cfg[k] &&
      NET.lobby.cfg[k].col != null
    )
      ci = NET.lobby.cfg[k].col;
    var p = PAL[ci];
    return (p && p.dk) || "";
  } catch (e) {
    return "";
  }
}
(function () {
  var r0 = renderLobby;
  renderLobby = function () {
    var r = r0.apply(this, arguments);
    try {
      maRefreshHomes();
    } catch (e) {}
    return r;
  };
})();
function maHomeTy(c) {
  var m = /^home(\d)$/.exec(c.t || "");
  if (!m) return null;
  return MADT[maKDeck(+m[1])] || "field";
}
function maHomeSig() {
  var o = [];
  for (var k = 1; k <= MAXP; k++) o.push(maKDeck(k));
  return o.join(",");
}
function maRefreshHomes() {
  var sig = maHomeSig();
  if (sig === MAHSIG) return;
  MAHSIG = sig;
  var sp = Math.sqrt((W * H) / Math.max(1, (PTS || []).length || cells.length * 4));
  var hs = [];
  cells.forEach(function (c, n) {
    if (CEL[n] && CEL[n].dt && /^home\d$/.test(c.t || "")) hs.push(n);
  });
  var PL = maPlan(hs, sp);
  hs.forEach(function (n) {
    var ce = CEL[n];
    while (ce.dt.childNodes.length > 1) ce.dt.removeChild(ce.dt.lastChild);
    maFill(cells[n], n, ce.dt, sp, PL[n]);
  });
}
/* the drawings in a region follow the region's colour: greens grow trees, sand gets dunes, greys are rock, and so on */
function maColTy(fc) {
  if (!fc || !/^(#|rgb)/.test(fc)) return null;
  var c = maRGB(fc),
    r = c[0] / 255,
    g = c[1] / 255,
    b = c[2] / 255,
    mx = Math.max(r, g, b),
    mn = Math.min(r, g, b),
    l = (mx + mn) / 2,
    d = mx - mn,
    sat = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1)),
    h = 0;
  if (d) {
    if (mx === r) h = ((g - b) / d + 6) % 6;
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  if (sat < 0.14) return l > 0.82 ? "snow" : l < 0.5 ? "mtn" : "crack";
  if (h < 20 || h >= 340) return l < 0.42 ? "volc" : "hill";
  if (h < 45) return l > 0.6 ? "dune" : "hill";
  if (h < 70) return l > 0.62 ? "dune" : "tuft";
  if (h < 100) return "tuft";
  if (h < 165) return l < 0.3 ? "pine" : l > 0.62 ? "orch" : "tree";
  if (h < 200) return "reed";
  if (h < 260) return l > 0.7 ? "snow" : "reed";
  if (h < 300) return "shroom";
  return "glow";
}
function maTy(c) {
  if (c.sea) return "wave";
  var h = maHomeTy(c);
  if (h) return h;
  var f0 = c.g && c.g.firstChild,
    fc = f0 && f0.getAttribute && f0.getAttribute("fill");
  if (c.t === "barrens") return "lake";
  return maColTy(fc) || TGLY[c.t] || "tuft";
}
function maS(sp) {
  return Math.max(0.9, Math.min(1.3, sp / 26));
}
function maPlan(list, sp) {
  var out = {};
  list.forEach(function (n) {
    var c = cells[n];
    out[n] = [];
    if (!c || c.dungeon || c.cap) return;
    var r = mb(S * 17 + n * 13 + 3),
      pool = maPts(c, maTy(c), maS(sp), r);
    if (!pool.length) return;
    var k = c.sea ? (r() < 0.5 ? 1 : 2) : 1 + Math.floor(r() * 3);
    k = Math.min(k, pool.length);
    var pick = [pool[Math.floor(r() * pool.length)]],
      md = pool.map(function (q) {
        return Math.hypot(q[0] - pick[0][0], q[1] - pick[0][1]);
      });
    while (pick.length < k) {
      var bi = 0,
        bv = -1;
      for (var i = 0; i < pool.length; i++) {
        var v = md[i] * (0.8 + r() * 0.4);
        if (v > bv) {
          bv = v;
          bi = i;
        }
      }
      var q = pool[bi];
      pick.push(q);
      for (var j = 0; j < pool.length; j++) {
        var d = Math.hypot(pool[j][0] - q[0], pool[j][1] - q[1]);
        if (d < md[j]) md[j] = d;
      }
    }
    out[n] = pick;
  });
  return out;
}
function maFill(c, n, g, sp, pts) {
  if (c.dungeon) return;
  var ce = CEL[n] || {},
    f0 = c.g && c.g.firstChild,
    fc = (f0 && f0.getAttribute && f0.getAttribute("fill")) || ce.fc || "#777",
    rnd2 = mb(S * 31 + n * 7 + 1);
  if (!/^(#|rgb)/.test(fc)) fc = ce.fc || "#777";
  var dk = maMix(fc, 0.58),
    dk2 = maMix(fc, 0.4),
    lt = maMix(fc, 1.28),
    D = { dk: "", lt: "", st: "", sl: "", ex: "", fl: "", tk: "", bn: "", x: [] };
  var ty = maTy(c),
    s = maS(sp);
  g.setAttribute("data-ty", ty);
  (pts || []).forEach(function (q) {
    maGlyph(D, ty, q[0], q[1], s * (0.85 + rnd2() * 0.35), rnd2);
  });
  if (D.fl) el("path", { d: D.fl, fill: lt, opacity: 0.28 }, g);
  if (D.dk) el("path", { d: D.dk, fill: dk, opacity: 0.9 }, g);
  if (D.lt) el("path", { d: D.lt, fill: lt, opacity: 0.75 }, g);
  if (D.tk)
    el(
      "path",
      {
        d: D.tk,
        fill: "none",
        stroke: ty === "thorn" ? maMix(fc, 0.32) : ty === "frost" ? "#1d5a4a" : ty === "haze" ? "#2a2040" : ty === "ember" ? "#17110d" : "#2b2118",
        "stroke-width": ty === "thorn" ? 0.8 : 1.25,
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        opacity: 0.95,
      },
      g,
    );
  if (D.ex)
    el("path", { d: D.ex, fill: MAEX[ty] || "#f4f1ea", opacity: ty === "glow" || ty === "mist" ? 0.85 : 0.95 }, g);
  if (D.bn) el("path", { d: D.bn, fill: "#e9e2cf", stroke: "#3a2f22", "stroke-width": 0.45 }, g);
  if (D.st)
    el(
      "path",
      {
        d: D.st,
        fill: "none",
        stroke: c.sea ? "rgba(210,240,245,.42)" : dk2,
        "stroke-width": c.sea ? 1.1 : 0.9,
        "stroke-linecap": "round",
        opacity: c.sea ? 1 : 0.85,
      },
      g,
    );
  maDrawX(el, g, D);
  if (D.sl)
    el(
      "path",
      {
        d: D.sl,
        fill: "none",
        stroke: ty === "mist" ? "rgba(240,232,255,.75)" : ty === "forge" ? "rgba(70,62,58,.55)" : lt,
        "stroke-width": ty === "mist" || ty === "forge" ? 1.1 : 0.8,
        "stroke-linecap": "round",
        opacity: 0.8,
      },
      g,
    );
}
/* the dark map border is drawn UNDER the effects and tokens, so it only frames the edge and never covers a unit */
function maFrameDown() {
  var svg = document.getElementById("map"),
    fr = svg && svg.querySelector(":scope > .maframe"),
    ref = document.getElementById("pfx");
  if (!ref || ref.parentNode !== svg) ref = tokG && tokG.parentNode === svg ? tokG : null;
  if (fr && ref && fr.nextSibling !== ref) svg.insertBefore(fr, ref);
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      maRefreshHomes();
    } catch (e) {}
    try {
      maFrameDown();
    } catch (e) {}
    return r;
  };
})();
