(function(){
/* seats: up to 8 kingdoms; per-seat arrays have one slot per seat (index 0 unused) */
var MAXP = 8,
  SEATMAX = { s: 4, m: 6, l: 8 },
  SEATSUG = { s: 2, m: 4, l: 6 };
function newList() {
  return [];
}
function newObj() {
  return {};
}
function seatArr(v) {
  var a = [];
  for (var i = 0; i <= MAXP; i++) a.push(typeof v === "function" ? v() : v);
  return a;
}
function seatKs() {
  var a = [];
  for (var i = 1; i <= MAXP; i++) a.push(i);
  return a;
}
function lobCap(z) {
  /* against the Waking God: four kingdoms, and one player who can be the god */
  if (crMapOn()) return CRMOST + 1;
  /* a mode that picks the map size lets it grow with the players (998-presets.js) */
  if (!z && NET.lobby && NET.lobby.pz) return SEATMAX.l;
  return SEATMAX[z || (NET.lobby && NET.lobby.ms) || MSZ] || 4;
}
function lobOn() {
  var n = 0;
  if (NET.lobby && NET.lobby.cfg) {
    for (var k = 1; k <= MAXP; k++) if (NET.lobby.cfg[k] && !NET.lobby.cfg[k].off) n++;
    return n;
  }
  return ACT.length;
}
function isSeat(k) {
  return k >= 1 && k <= MAXP && k === Math.floor(k);
}
var W = 1000,
  H = 640,
  W0 = 1000,
  H0 = 640,
  MSZ = "m",
  MSF = 1,
  NS = "http://www.w3.org/2000/svg";
function setSize(z) {
  MSZ = z === "s" || z === "l" ? z : "m";
  MSF = MSZ === "s" ? Math.SQRT1_2 : MSZ === "l" ? Math.SQRT2 : 1;
  W = Math.round(W0 * MSF);
  H = Math.round(H0 * MSF);
}
function baseWH(fn) {
  var w = W,
    h = H;
  W = W0;
  H = H0;
  try {
    return fn();
  } finally {
    W = w;
    H = h;
  }
}
var F = [
  { name: "Unclaimed", c: "var(--c0)" },
  { name: "Crown of Valen", c: "var(--c1)" },
  { name: "Iron Legion", c: "var(--c2)" },
  { name: "Wild Court", c: "var(--c3)" },
  { name: "Ashen Host", c: "var(--c4)" },
  { name: "Sunspire Dominion", c: "var(--c5)" },
  { name: "Tidewatch League", c: "var(--c6)" },
  { name: "Ember Throne", c: "var(--c7)" },
  { name: "Moonveil Order", c: "var(--c8)" },
];
/* The three kinds of sides: a player's kingdom (isSeat), the neutral side 9 (guardians, bosses, units without a master) and the god's
   side in Corruption, a kingdom of its own without a capital or gold (CRS). noSeat = nobody's kingdom: neutral or the god.
   Ask neut(u), noSeat(o) or compare with CRS; a bare 9 means neutral units only. */
var CRS = 10;
F[9] = { name: "Guardians", c: "#c9955c" };
F[CRS] = { name: "The Corruption", c: "#a45cff" };
function noSeat(o) {
  return o === 9 || o === CRS;
}
function neut(u) {
  return u.owner === 9;
}
var TER = {
  plains: { c: "#86a64f", i: 0, l: "Plains" },
  forest: { c: "#2f5d3a", i: 0, l: "Forest" },
  desert: { c: "#d8b76a", i: 0, l: "Desert" },
  mountain: { c: "#8c8a84", i: 0, l: "Mountains" },
  marsh: { c: "#4f7a6e", i: 0, l: "Swamp" },
  tundra: { c: "#bcd3d9", i: 0, l: "Tundra" },
  volcanic: { c: "#7b3a2d", i: 0, l: "Volcano" },
  jungle: { c: "#1f9a55", i: 0, l: "Jungle" },
  badlands: { c: "#b8603a", i: 0, l: "Badlands" },
  moor: { c: "#7d6a9c", i: 0, l: "Flower fields" },
  crimson: { c: "#a8384c", i: 0, l: "Red woods" },
  steppe: { c: "#d4b23c", i: 0, l: "Grassland" },
  saltflat: { c: "#e6dfcf", i: 0, l: "Salt flats" },
  obsidian: { c: "#3d3d4a", i: 0, l: "Wasteland" },
  spore: { c: "#b45f9d", i: 0, l: "Mushroom grove" },
  mire: { c: "#5d6b2c", i: 0, l: "Bog" },
  savanna: { c: "#e0933b", i: 0, l: "Savanna" },
  heath: { c: "#d98a9a", i: 0, l: "Shrubland" },
  cliffs: { c: "#aebfa8", i: 0, l: "Cliffs" },
  canyon: { c: "#96703a", i: 0, l: "Canyon" },
  orchard: { c: "#b6d54a", i: 0, l: "Orchard" },
  glow: { c: "#3fb5a5", i: 0, l: "Caves" },
  twilight: { c: "#4a4f8f", i: 0, l: "Valley" },
  ironwood: { c: "#6b4a32", i: 0, l: "Dark forest" },
  barrens: { c: "#8f8fa8", i: 0, l: "Frozen lake" },
  dell: { c: "#6c8ed6", i: 0, l: "Meadow" },
  home1: { c: "#3472b3", i: 0, l: F[1].name + " Heartland" },
  home2: { c: "#b33f34", i: 0, l: F[2].name + " Heartland" },
  home3: { c: "#4e9d55", i: 0, l: F[3].name + " Heartland" },
  home4: { c: "#8656b3", i: 0, l: F[4].name + " Heartland" },
  home5: { c: "#b86a1f", i: 0, l: F[5].name + " Heartland" },
  home6: { c: "#98a51c", i: 0, l: F[6].name + " Heartland" },
  home7: { c: "#4a9cc0", i: 0, l: F[7].name + " Heartland" },
  home8: { c: "#b3558a", i: 0, l: F[8].name + " Heartland" },
  dungeon: { c: "#7b5230", i: 0, l: "dungeon" },
  sea: { c: "#1a4a5e", i: 0, l: "open sea" },
  barren: { c: "#5f5a4e", i: 0, l: "barren wilds" },
};
var LB = [
  "plains",
  "forest",
  "desert",
  "mountain",
  "marsh",
  "tundra",
  "volcanic",
  "jungle",
  "badlands",
  "moor",
  "crimson",
  "steppe",
  "saltflat",
  "obsidian",
  "spore",
  "mire",
  "savanna",
  "heath",
  "cliffs",
  "canyon",
  "orchard",
  "glow",
  "twilight",
  "ironwood",
  "barrens",
  "dell",
];
var GEO;
var SNB = [],
  S = 1,
  R,
  cells = [],
  regs = [],
  sel = -1,
  logs = [],
  mainLand = [],
  timer = null,
  NET = {
    role: "solo",
    seat: 0,
    seats: seatArr(null),
    conns: [],
    peer: null,
    conn: null,
    code: "",
    name: "",
    status: "",
  },
  G = null,
  acting = 1,
  moveSel = {},
  reach = null,
  tokG = null,
  RULES = { startGold: 20, base: 15, perSpace: 0, colour: 5, hit: 6, promoGold: 50 },
  DEL = null,
  VOR = null,
  PTS = null,
  SMAP = null,
  PH = ["Setup", "Draw", "Move", "Combat", "Conquest", "Recruit", "Income"];
function mb(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash(x, y) {
  var h = (x * 374761393 + y * 668265263 + S * 982451653) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function L(a, b, t) {
  return a + (b - a) * t;
}
function vn(x, y) {
  var xi = Math.floor(x),
    yi = Math.floor(y),
    xf = x - xi,
    yf = y - yi,
    u = xf * xf * (3 - 2 * xf),
    v = yf * yf * (3 - 2 * yf);
  return L(L(hash(xi, yi), hash(xi + 1, yi), u), L(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v);
}
function fbm(x, y, s) {
  return 0.55 * vn(x / s, y / s) + 0.3 * vn((2 * x) / s, (2 * y) / s) + 0.15 * vn((4 * x) / s, (4 * y) / s);
}
var MT = "continent";
function mapCode() {
  return (
    (MSTYLES[MT] ? MSTYLES[MT].c : MT === "ring" ? "r" : MT === "arch" ? "a" : MT === "isle" ? "i" : "c") +
    S.toString(36) +
    (MSZ !== "m" ? "-" + MSZ : "")
  );
}
function genGeo() {
  return baseWH(genGeo0);
}
function genGeo0() {
  if (MSTYLES[MT]) return msGeo();
  if (MT === "isle")
    return {
      type: "isle",
      m: [W / 2 + (R() - 0.5) * 30, H / 2 + (R() - 0.5) * 24],
      isl: [],
      lake: [0, 0, 0],
      rx: 265 + R() * 20,
      ry: 195 + R() * 15,
    };
  if (MT === "arch") {
    var ag = { type: "arch", m: [W / 2, H / 2], isl: [], lake: [0, 0, 0] },
      tr = 0;
    while (ag.isl.length < 10 && tr++ < 1500) {
      var q = [60 + R() * (W - 120), 55 + R() * (H - 110), 78 + R() * 20];
      if (
        ag.isl.every(function (o) {
          return Math.hypot(o[0] - q[0], o[1] - q[1]) > (o[2] + q[2]) * 1.07 + 44;
        })
      )
        ag.isl.push(q);
    }
    return ag;
  }
  if (MT === "ring") {
    var rg = {
        type: "ring",
        m: [W * (0.5 + (R() - 0.5) * 0.03), H * (0.5 + (R() - 0.5) * 0.04)],
        isl: [],
        lake: [0, 0, 0],
        rc: 0.93 + R() * 0.03,
        hw: 0.29 + R() * 0.03,
      },
      ni = 1 + Math.floor(R() * 3);
    var sl =
      ni === 1
        ? [[0, 0]]
        : ni === 2
          ? [
              [-100, 0],
              [100, 0],
            ]
          : [
              [-120, -40],
              [120, -40],
              [0, 68],
            ];
    sl.forEach(function (o) {
      rg.isl.push([
        rg.m[0] + o[0] + (R() - 0.5) * 16,
        rg.m[1] + o[1] + (R() - 0.5) * 14,
        (ni === 1 ? 62 : 52) + R() * 12,
      ]);
    });
    return rg;
  }
  var g = { m: [W * (0.37 + R() * 0.03), H * (0.46 + R() * 0.08)], isl: [] };
  for (var a = 0; a < 2; a++) {
    var ax = W * (0.74 + R() * 0.17),
      ay = H * (a ? 0.58 + R() * 0.3 : 0.12 + R() * 0.3),
      k = 3 + Math.floor(R() * 3);
    for (var i = 0; i < k; i++)
      g.isl.push([Math.min(W - 50, ax + (R() - 0.5) * 190), ay + (R() - 0.5) * 150, 40 + R() * 30]);
  }
  g.lake = [g.m[0] + (R() - 0.5) * W * 0.12, g.m[1] + (R() - 0.5) * H * 0.14, 125 + R() * 30];
  return g;
}
function elev(x, y) {
  return baseWH(function () {
    return elev0(x / MSF, y / MSF);
  });
}
function elev0(x, y) {
  if (GEO.mst) return msElev(x, y);
  var n = 0.5 * fbm(x, y, 190);
  if (GEO.type === "isle") {
    var ix = (x - GEO.m[0]) / GEO.rx,
      iy = (y - GEO.m[1]) / GEO.ry;
    return n + 0.14 + 0.62 * (1 - Math.sqrt(ix * ix + iy * iy));
  }
  if (GEO.type === "arch") {
    var ea = 0.2;
    GEO.isl.forEach(function (q) {
      ea = Math.max(ea, 0.47 + (0.62 * (q[2] * (0.92 + 0.5 * (n - 0.25)) - Math.hypot(x - q[0], y - q[1]))) / q[2]);
    });
    return ea;
  }
  if (GEO.type === "ring") {
    var dx = Math.abs(x - GEO.m[0]) / (W * 0.5),
      dy = Math.abs(y - GEO.m[1]) / (H * 0.5),
      r = Math.pow(Math.pow(dx, 1.25) + Math.pow(dy, 1.25), 0.8),
      e2 = n + 0.62 * (1 - Math.max(0, GEO.rc - r) / GEO.hw);
    GEO.isl.forEach(function (q) {
      e2 = Math.max(e2, n + 0.62 * (1 - Math.hypot(x - q[0], y - q[1]) / (q[2] * 1.55)));
    });
    return e2;
  }
  var e = n + 0.62 * (1 - Math.hypot((x - GEO.m[0]) / (W * 0.5), (y - GEO.m[1]) / (H * 0.66)));
  GEO.isl.forEach(function (q) {
    e = Math.max(e, n + 0.62 * (1 - Math.hypot(x - q[0], y - q[1]) / (q[2] * 1.55)));
  });
  var l = GEO.lake,
    dl = Math.hypot(x - l[0], y - l[1]) / l[2];
  if (dl < 1) e -= 0.6 * (1 - dl);
  /* the continent map always has open sea along its edge, so every kingdom can reach the coast and use ships */
  var de = Math.min(x, W - x, y, H - y);
  if (de < 72) e -= 6;
  else if (de < 95) e -= 6 * (1 - (de - 72) / 23);
  return e;
}
function shade(h, f) {
  var n = parseInt(h.slice(1), 16),
    r = Math.min(255, (n >> 16) * f) | 0,
    g = Math.min(255, ((n >> 8) & 255) * f) | 0,
    b = Math.min(255, (n & 255) * f) | 0;
  return "rgb(" + r + "," + g + "," + b + ")";
}
var A = [
    "Ar",
    "Bel",
    "Cor",
    "Dun",
    "El",
    "Fen",
    "Gor",
    "Hal",
    "Ith",
    "Kar",
    "Lor",
    "Mor",
    "Nor",
    "Oss",
    "Ral",
    "Sul",
    "Tor",
    "Val",
    "Wyn",
    "Zan",
    "Ash",
    "Brae",
    "Cael",
    "Drem",
  ],
  B = [
    "wick",
    "dale",
    "moor",
    "holt",
    "mere",
    "fall",
    "gard",
    "reach",
    "vale",
    "ford",
    "crest",
    "haven",
    "hollow",
    "watch",
  ],
  SA = [
    "Storm",
    "Pale",
    "Black",
    "Silent",
    "Drowned",
    "Sunken",
    "Weeping",
    "Iron",
    "Gilded",
    "Hollow",
    "Salt",
    "Grey",
    "Ember",
    "Frost",
    "Whisper",
    "Raven",
  ],
  SB = ["Deep", "Reach", "Strait", "Gulf", "Shallows", "Sound", "Run", "Bight"],
  RL = ["Marches", "Highlands", "Provinces", "Expanse", "Reaches"],
  RS = ["Seas", "Waters", "Currents", "Gulfs"];
function parea(p) {
  var a = 0;
  for (var i = 0; i < p.length - 1; i++) a += p[i][0] * p[i + 1][1] - p[i + 1][0] * p[i][1];
  return Math.abs(a) / 2;
}
function build(seed, owners, type, size) {
  MT = type === "ring" || type === "arch" || type === "isle" || MSTYLES[type] ? type : "continent";
  setSize(MT === "isle" ? "m" : size);
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
  S = seed;
  R = mb(seed);
  cells = [];
  sel = -1;
  GEO = genGeo();
  var pts = [],
    cols = Math.round(17 * MSF),
    rows = Math.round(11 * MSF),
    cw = W / cols,
    ch = H / rows,
    i,
    j;
  for (j = 0; j < rows; j++)
    for (i = 0; i < cols; i++) pts.push([(i + 0.5 + (R() - 0.5) * 0.8) * cw, (j + 0.5 + (R() - 0.5) * 0.8) * ch]);
  var vor;
  for (var k = 0; k < 3; k++) {
    vor = d3.Delaunay.from(pts).voronoi([0, 0, W, H]);
    pts = pts.map(function (p, n) {
      var c = vor.cellPolygon(n);
      if (!c) return p;
      var x = 0,
        y = 0;
      c.forEach(function (q) {
        x += q[0];
        y += q[1];
      });
      return [x / c.length, y / c.length];
    });
  }
  var del = d3.Delaunay.from(pts);
  vor = del.voronoi([0, 0, W, H]);
  var vk = pts.map(function (p, n) {
    var s = {};
    (vor.cellPolygon(n) || []).forEach(function (q) {
      s[q[0].toFixed(2) + "," + q[1].toFixed(2)] = 1;
    });
    return s;
  });
  SNB = pts.map(function (p, n) {
    var o = [];
    for (var w of del.neighbors(n)) {
      var c = 0;
      for (var k in vk[w]) if (vk[n][k]) c++;
      if (c >= 2) o.push(w);
    }
    return o;
  });
  if (GEO.type === "arch" || GEO.type === "cring")
    for (var at = 0; at < 80; at++) {
      var t0 = pts.map(function (p) {
          return elev(p[0], p[1]) < 0.47;
        }),
        sn = {},
        nc2 = 0,
        ok2 = GEO.type === "cring" || GEO.isl.length === 10;
      t0.forEach(function (v, n) {
        if (v || sn[n]) return;
        var cq = [n],
          ci = 0;
        sn[n] = 1;
        while (ci < cq.length)
          for (var w of SNB[cq[ci++]])
            if (!t0[w] && !sn[w]) {
              sn[w] = 1;
              cq.push(w);
            }
        if (GEO.type === "cring") {
          /* little specks do not count; every real island must be big enough for a homeland */
          if (cq.length < 4) return;
          if (cq.length < Math.max(4, homeN() - 2)) ok2 = false;
        } else if (cq.length < (MSZ === "s" ? 2 : 4)) ok2 = false;
        nc2++;
      });
      if (ok2 && nc2 === (GEO.type === "cring" ? GEO.isl.length + 1 : 10)) break;
      MSTRY = at + 1;
      GEO = genGeo();
    }
  MSTRY = 0;
  var isSea = pts.map(function (p) {
      return elev(p[0], p[1]) < 0.47;
    }),
    zone = [],
    nz = 0,
    zs = [],
    depth = [],
    outer = [],
    dq = [],
    oq = [],
    qi;
  if (GEO.type === "arch" || GEO.type === "cring") {
    var ps = {};
    pts.forEach(function (p, n) {
      if (isSea[n] || ps[n]) return;
      var cq = [n],
        ci = 0;
      ps[n] = 1;
      while (ci < cq.length)
        for (var w of SNB[cq[ci++]])
          if (!isSea[w] && !ps[w]) {
            ps[w] = 1;
            cq.push(w);
          }
      if (cq.length < 2)
        cq.forEach(function (x) {
          isSea[x] = true;
        });
    });
  }
  if (GEO.type === "cring") msFixIsles(pts, isSea);
  pts.forEach(function (p, n) {
    if (!isSea[n]) return;
    for (var w of SNB[n])
      if (!isSea[w]) {
        depth[n] = 1;
        dq.push(n);
        break;
      }
  });
  for (qi = 0; qi < dq.length; qi++)
    for (var w of SNB[dq[qi]])
      if (isSea[w] && depth[w] === undefined) {
        depth[w] = depth[dq[qi]] + 1;
        dq.push(w);
      }
  pts.forEach(function (p, n) {
    if (!isSea[n]) return;
    if (
      vor.cellPolygon(n).some(function (v) {
        return v[0] < 1 || v[0] > W - 1 || v[1] < 1 || v[1] > H - 1;
      })
    ) {
      outer[n] = true;
      oq.push(n);
    }
  });
  for (qi = 0; qi < oq.length; qi++)
    for (var w of SNB[oq[qi]])
      if (isSea[w] && !outer[w]) {
        outer[w] = true;
        oq.push(w);
      }
  if (GEO.type === "ring")
    pts.forEach(function (p, n) {
      if (isSea[n]) outer[n] = true;
    });
  var order = [];
  pts.forEach(function (p, n) {
    if (isSea[n]) order.push(n);
  });
  order.sort(function () {
    return R() - 0.5;
  });
  order.forEach(function (s0) {
    if (zone[s0] !== undefined) return;
    var mem = [s0],
      tgt = outer[s0] ? 2 : 1;
    zone[s0] = nz;
    while (mem.length < tgt) {
      var o = [],
        o2 = [];
      mem.forEach(function (q) {
        for (var w of SNB[q])
          if (isSea[w] && outer[w] && zone[w] === undefined) (depth[w] === depth[s0] ? o : o2).push(w);
      });
      var c = o.length ? o : o2;
      if (!c.length) break;
      var x = c[Math.floor(R() * c.length)];
      zone[x] = nz;
      mem.push(x);
    }
    zs[nz] = mem.length;
    nz++;
  });
  order.forEach(function (n) {
    if (!outer[n] || zs[zone[n]] !== 1) return;
    var best = -1;
    for (var w of SNB[n])
      if (isSea[w] && outer[w] && zone[w] !== zone[n] && zs[zone[w]] < 2 && (best < 0 || depth[w] === depth[n]))
        best = w;
    if (best >= 0) {
      zs[zone[n]] = 0;
      zone[n] = zone[best];
      zs[zone[best]]++;
    }
  });
  var map = {},
    used = {};
  function nameOf(sea) {
    var nm,
      tries = 0;
    do {
      nm = sea
        ? SA[Math.floor(R() * SA.length)] + " " + SB[Math.floor(R() * SB.length)]
        : A[Math.floor(R() * A.length)] + B[Math.floor(R() * B.length)];
    } while (used[nm] && tries++ < 60);
    used[nm] = 1;
    return nm.charAt(0).toUpperCase() + nm.slice(1);
  }
  pts.forEach(function (p, n) {
    if (isSea[n]) return;
    var e = elev(p[0], p[1]),
      fp = msFold(p),
      m = fbm(fp[0] + 700, fp[1] + 700, 150),
      rg = fbm(fp[0] + 300, fp[1] + 90, 110),
      t;
    if (rg > 0.6 && e > 0.5) t = "mountain";
    else if (m < 0.4) t = "desert";
    else if (m > 0.6) t = e < 0.56 ? "marsh" : "forest";
    else t = "plains";
    var pl = vor.cellPolygon(n),
      d =
        "M" +
        pl
          .map(function (q) {
            return q[0].toFixed(1) + " " + q[1].toFixed(1);
          })
          .join("L") +
        "Z";
    map[n] = cells.length;
    cells.push({
      sites: [n],
      p: p,
      d: d,
      bd: d,
      area: parea(pl),
      t: t,
      sea: false,
      reg: -1,
      sh: 1,
      bump: R() < 0.3 ? 1 : 0,
      inc: 0,
      name: nameOf(false),
      nb: [],
      owner: 0,
    });
  });
  for (var z = 0; z < nz; z++) {
    var sub = [];
    order.forEach(function (n) {
      if (zone[n] === z) sub.push(n);
    });
    if (!sub.length) continue;
    var gz = zoneGeom(sub, vor, pts);
    sub.forEach(function (n) {
      map[n] = cells.length;
    });
    cells.push({
      sites: sub,
      p: gz.p,
      d: gz.d,
      bd: gz.bd,
      area: gz.area,
      out: !!outer[sub[0]],
      t: "sea",
      sea: true,
      reg: -1,
      sh: 0.9 + 0.2 * hash(z, 9),
      bump: 0,
      inc: 0,
      name: nameOf(true),
      nb: [],
      owner: 0,
    });
  }
  cells.forEach(function (c, ci) {
    c.sites.forEach(function (n) {
      for (var q of SNB[n]) {
        var m = map[q];
        if (m !== undefined && m !== ci && c.nb.indexOf(m) < 0) c.nb.push(m);
      }
    });
  });
  DEL = del;
  VOR = vor;
  PTS = pts;
  SMAP = map;
  /* too few islands for everyone came out: take the next map (placing the capitals would never end) */
  if (msTooFew()) return build(seed + 1, owners, type, size);
  if (!crMapOn()) seedStart();
  else if (!crSeed(seed)) return build(crNextSeed(seed), owners, type, size);
  makeRegions();
  addDungeons();
  /* a centre island in too many small pieces for its dungeons */
  if (crMapOn() && !cells.some(function (c) { return c.dungeon; })) return build(seed + 1, owners, type, size);
  regs.forEach(function (g) {
    g.bonus = g.home ? 5 : g.cells.length;
  });
  if (owners && owners.length === cells.length)
    owners.forEach(function (o, n) {
      cells[n].owner = o;
    });
  draw();
}
function holder(r) {
  var g = regs[r],
    o = cells[g.cells[0]].owner;
  if (!o) return 0;
  for (var i = 1; i < g.cells.length; i++) if (cells[g.cells[i]].owner !== o) return 0;
  return o;
}
/* the outline of a space made of one or more map pieces. d = the outside as closed loops (no lines between its own pieces, a hole is
   its own loop running the other way), bd = the same border */
function zoneGeom(sites, vor, pts) {
  vor = vor || VOR;
  pts = pts || PTS;
  var ar = 0,
    cx = 0,
    cy = 0,
    ec = {},
    k1 = function (q) {
      return q[0].toFixed(2) + "," + q[1].toFixed(2);
    },
    pt = function (q) {
      return q[0].toFixed(1) + " " + q[1].toFixed(1);
    };
  sites.forEach(function (n) {
    var pl = vor.cellPolygon(n);
    cx += pts[n][0];
    cy += pts[n][1];
    ar += parea(pl);
    for (var m = 0; m < pl.length - 1; m++) {
      var ka = k1(pl[m]),
        kb = k1(pl[m + 1]),
        key = ka < kb ? ka + "|" + kb : kb + "|" + ka;
      if (ka === kb) continue;
      if (ec[key]) ec[key].n++;
      else ec[key] = { n: 1, a: pl[m], b: pl[m + 1], ka: ka, kb: kb };
    }
  });
  var out = Object.keys(ec)
      .map(function (k) {
        return ec[k];
      })
      .filter(function (e) {
        return e.n === 1;
      }),
    from = {},
    d = "",
    bd = "";
  out.forEach(function (e) {
    (from[e.ka] = from[e.ka] || []).push(e);
    bd += "M" + pt(e.a) + "L" + pt(e.b);
  });
  out.forEach(function (e) {
    if (e.u) return;
    var lp = [];
    while (e && !e.u) {
      e.u = 1;
      lp.push(pt(e.a));
      e = (from[e.kb] || []).filter(function (x) {
        return !x.u;
      })[0];
    }
    if (lp.length) d += "M" + lp.concat(lp[0]).join("L") + "Z";
  });
  return { d: d, bd: bd, area: ar, p: [cx / sites.length, cy / sites.length] };
}
function rebuildNb() {
  cells.forEach(function (c, ci) {
    c.nb = [];
    c.sites.forEach(function (n) {
      for (var q of SNB[n]) {
        var m = SMAP[q];
        if (m !== undefined && m !== ci && c.nb.indexOf(m) < 0) c.nb.push(m);
      }
    });
  });
}
function carveLand(w, g) {
  var c = cells[w],
    fs = [];
  g.cells.forEach(function (q) {
    cells[q].sites.forEach(function (n) {
      fs.push(n);
    });
  });
  var n = c.sites.filter(function (s) {
    for (var x of SNB[s]) if (fs.indexOf(x) >= 0) return true;
    return false;
  })[0];
  if (n === undefined) n = c.sites[0];
  if (c.sites.length === 1) {
    c.sea = false;
    c.sh = 1;
    c.t = "plains";
    c.bd = c.d;
    c.carved = true;
    return w;
  }
  c.sites = c.sites.filter(function (s) {
    return s !== n;
  });
  var gm = zoneGeom(c.sites);
  c.d = gm.d;
  c.bd = gm.bd;
  c.area = gm.area;
  c.p = gm.p;
  var gn = zoneGeom([n]),
    nm = A[Math.floor(R() * A.length)] + B[Math.floor(R() * B.length)],
    ni = cells.length;
  cells.push({
    sites: [n],
    p: PTS[n],
    d: gn.d,
    bd: gn.d,
    area: gn.area,
    t: "plains",
    sea: false,
    reg: -1,
    sh: 1,
    bump: 0,
    inc: 0,
    name: nm.charAt(0).toUpperCase() + nm.slice(1),
    nb: [],
    owner: 0,
    cap: 0,
    carved: true,
  });
  SMAP[n] = ni;
  rebuildNb();
  return ni;
}
function stillJoined(cs, rm) {
  var left = cs.filter(function (x) {
    return rm.indexOf(x) < 0;
  });
  if (left.length < 2) return true;
  var seen = {},
    st = [left[0]];
  seen[left[0]] = 1;
  var n = 1;
  while (st.length) {
    var a = st.pop();
    cells[a].nb.forEach(function (b) {
      if (!seen[b] && left.indexOf(b) >= 0) {
        seen[b] = 1;
        n++;
        st.push(b);
      }
    });
  }
  return n === left.length;
}
function addDungeons() {
  var MINR = GEO.type === "arch" ? 2 : GEO.type === "isle" ? 3 : 4,
    ND = GEO.type === "isle" ? 2 : MSZ === "s" ? 3 : MSZ === "l" ? 8 : 5;
  var elig = [],
    caps = [];
  cells.forEach(function (c, n) {
    if (c.cap) caps.push(n);
    if (c.hrt || c.nb.some(function (w) { return cells[w].hrt; })) return;
    if (c.sea || c.cap || c.owner || c.reg < 0 || (GEO.type === "cring" && !c.ctr) || regs[c.reg].home || regs[c.reg].cells.length < MINR) return;
    elig.push(n);
  });
  function dist(a, b) {
    return Math.hypot(cells[a].p[0] - cells[b].p[0], cells[a].p[1] - cells[b].p[1]);
  }
  var best = null,
    bs = -1;
  for (var t = 0; t < 3000 && elig.length >= ND; t++) {
    var pk = [],
      tr = 0;
    while (pk.length < ND && tr++ < 60) {
      var x = elig[Math.floor(R() * elig.length)];
      if (pk.indexOf(x) < 0) pk.push(x);
    }
    if (pk.length < ND) continue;
    var cnt = {},
      ok = true;
    pk.forEach(function (q) {
      var r = cells[q].reg;
      cnt[r] = (cnt[r] || 0) + 1;
      if (regs[r].cells.length - cnt[r] < MINR - 1) ok = false;
    });
    if (!ok) continue;
    for (var rk in cnt) {
      if (!ok) break;
      if (!stillJoined(regs[rk].cells, pk)) ok = false;
    }
    if (!ok) continue;
    var mn = 1e9;
    for (var i = 0; i < ND; i++) {
      caps.forEach(function (c) {
        mn = Math.min(mn, dist(pk[i], c));
      });
      for (var j = i + 1; j < ND; j++) mn = Math.min(mn, dist(pk[i], pk[j]));
    }
    if (mn > bs) {
      bs = mn;
      best = pk;
    }
  }
  if (!best || (NET.lobby && NET.lobby.set && NET.lobby.set.nodun && !crMapOn())) return;
  best.forEach(function (q) {
    var c = cells[q],
      g = regs[c.reg];
    g.cells = g.cells.filter(function (x) {
      return x !== q;
    });
    c.reg = -1;
    c.dungeon = true;
    c.t = "dungeon";
    c.sh = 1;
    c.inc = 0;
  });
  regs.forEach(function (g) {
    if (!g.cells.length || g.cells.indexOf(g.badge) >= 0) return;
    var sx = 0,
      sy = 0,
      b = g.cells[0],
      bd = 1e9;
    g.cells.forEach(function (q) {
      sx += cells[q].p[0];
      sy += cells[q].p[1];
    });
    sx /= g.cells.length;
    sy /= g.cells.length;
    g.cells.forEach(function (q) {
      var d = Math.hypot(cells[q].p[0] - sx, cells[q].p[1] - sy);
      if (d < bd) {
        bd = d;
        b = q;
      }
    });
    g.badge = b;
  });
}

function makeRegions() {
  regs = [];
  cells.forEach(function (c) {
    c.reg = -1;
  });
  for (var hf = 1; hf <= MAXP; hf++) {
    var hc = [];
    cells.forEach(function (c, n) {
      if (!c.sea && c.owner === hf) hc.push(n);
    });
    if (!hc.length) continue;
    hc.forEach(function (q) {
      cells[q].reg = regs.length;
    });
    regs.push({ cells: hc, home: hf });
  }
  var order = [];
  cells.forEach(function (c, n) {
    if (!c.sea) order.push(n);
  });
  order.sort(function () {
    return R() - 0.5;
  });
  order.forEach(function (s) {
    if (cells[s].reg >= 0) return;
    var tgt = GEO.type === "arch" ? 99 : 3 + Math.floor(R() * 8),
      mem = [s],
      r = regs.length;
    cells[s].reg = r;
    while (mem.length < tgt) {
      var o = [];
      mem.forEach(function (q) {
        cells[q].nb.forEach(function (w) {
          if (cells[w].reg < 0 && !cells[w].sea && o.indexOf(w) < 0) o.push(w);
        });
      });
      if (!o.length) break;
      var x = o[Math.floor(R() * o.length)];
      cells[x].reg = r;
      mem.push(x);
    }
    regs.push({ cells: mem });
  });
  regs.forEach(function (g, r) {
    if (!g.cells.length || g.cells.length >= 3) return;
    var best = -1;
    g.cells.forEach(function (q) {
      cells[q].nb.forEach(function (w) {
        var k = cells[w].reg;
        if (
          k >= 0 &&
          k !== r &&
          regs[k].cells.length + g.cells.length <= 10 &&
          (best < 0 || regs[k].cells.length < regs[best].cells.length)
        )
          best = k;
      });
    });
    if (best >= 0) {
      g.cells.forEach(function (q) {
        cells[q].reg = best;
        regs[best].cells.push(q);
      });
      g.cells = [];
    } else {
      for (var tr = 0; g.cells.length < 3 && tr < 6 && GEO.type !== "cring"; tr++) {
        var sc = [];
        g.cells.forEach(function (q) {
          cells[q].nb.forEach(function (w) {
            if (cells[w].sea && !cells[w].keep && sc.indexOf(w) < 0) sc.push(w);
          });
        });
        if (!sc.length) break;
        var x2 = carveLand(sc[Math.floor(R() * sc.length)], g);
        cells[x2].reg = r;
        g.cells.push(x2);
      }
      if (g.cells.length < 3) {
        var b2 = -1;
        g.cells.forEach(function (q) {
          cells[q].nb.forEach(function (w) {
            var k = cells[w].reg;
            if (
              k >= 0 &&
              k !== r &&
              !regs[k].home &&
              regs[k].cells.length &&
              (b2 < 0 || regs[k].cells.length < regs[b2].cells.length)
            )
              b2 = k;
          });
        });
        if (b2 >= 0) {
          g.cells.forEach(function (q) {
            cells[q].reg = b2;
            regs[b2].cells.push(q);
          });
        } else {
          g.cells.forEach(function (q) {
            cells[q].reg = -1;
          });
        }
        g.cells = [];
      }
    }
  });
  var ids = [];
  regs.forEach(function (g, r) {
    if (g.cells.length) ids.push(r);
  });
  ids.sort(function () {
    return R() - 0.5;
  });
  var pool = LB.slice().sort(function () {
      return R() - 0.5;
    }),
    pi = 0;
  ids.forEach(function (r) {
    var g = regs[r];
    g.biome = g.home ? "home" + g.home : pool[pi++ % pool.length];
    g.cells.forEach(function (q) {
      cells[q].t = g.biome;
    });
  });
  cells.forEach(function (c) {
    c.inc = 0;
    if (!c.sea && c.reg < 0) c.t = "barren";
  });
  regs.forEach(function (g) {
    if (!g.cells.length) return;
    var n = g.cells.length,
      sx = 0,
      sy = 0;
    g.cells.forEach(function (q) {
      sx += cells[q].p[0];
      sy += cells[q].p[1];
    });
    sx /= n;
    sy /= n;
    var b = g.cells[0],
      bd = 1e9;
    g.cells.forEach(function (q) {
      var d = Math.hypot(cells[q].p[0] - sx, cells[q].p[1] - sy);
      if (d < bd) {
        bd = d;
        b = q;
      }
    });
    g.badge = b;
    g.bonus = RULES.colour;
    g.name = g.home
      ? F[g.home].name + " Heartland"
      : A[Math.floor(R() * A.length)] + B[Math.floor(R() * B.length)] + " " + RL[Math.floor(R() * RL.length)];
  });
}

var ACT = [1, 2, 3, 4];
function syncAct() {
  if (NET.lobby && NET.lobby.cfg) {
    var a = seatKs().filter(function (k) {
      return !(NET.lobby.cfg[k] && NET.lobby.cfg[k].off);
    });
    /* alone is only possible against the Waking God */
    if (a.length >= (crMapOn() ? 1 : 2)) ACT = a;
  }
}
function seedArch() {
  var comps = [],
    seen = {};
  cells.forEach(function (c, n) {
    if (c.sea || seen[n]) return;
    var cq = [n],
      i = 0;
    seen[n] = 1;
    while (i < cq.length)
      cells[cq[i++]].nb.forEach(function (w) {
        if (!cells[w].sea && !seen[w]) {
          seen[w] = 1;
          cq.push(w);
        }
      });
    comps.push(cq);
  });
  function cen(c) {
    var x = 0,
      y = 0;
    c.forEach(function (q) {
      x += cells[q].p[0];
      y += cells[q].p[1];
    });
    return [x / c.length, y / c.length];
  }
  var big = comps.filter(function (c) {
    return c.length >= 4;
  });
  if (big.length < ACT.length)
    big = comps
      .slice()
      .sort(function (a, b) {
        return b.length - a.length;
      })
      .slice(0, Math.max(ACT.length, big.length));
  var cs = big.map(cen),
    best = null,
    bs = -1;
  for (var t = 0; t < 1500; t++) {
    var pk = [];
    while (pk.length < ACT.length) {
      var x = Math.floor(R() * big.length);
      if (pk.indexOf(x) < 0) pk.push(x);
    }
    var mn = 1e9;
    pk.forEach(function (a) {
      pk.forEach(function (b) {
        if (a !== b) mn = Math.min(mn, Math.hypot(cs[a][0] - cs[b][0], cs[a][1] - cs[b][1]));
      });
    });
    var sz = 0;
    pk.forEach(function (a) {
      sz += Math.min(big[a].length, 10);
    });
    var sc = mn + 8 * sz;
    if (sc > bs) {
      bs = sc;
      best = pk;
    }
  }
  cells.forEach(function (c) {
    c.cap = 0;
    c.owner = 0;
    c.keep = false;
  });
  mainLand = [];
  cells.forEach(function (c, n) {
    if (!c.sea) mainLand.push(n);
  });
  best.forEach(function (ix, k) {
    var isl = big[ix],
      c0 = cs[ix];
    isl.sort(function (a, b) {
      return (
        Math.hypot(cells[a].p[0] - c0[0], cells[a].p[1] - c0[1]) -
        Math.hypot(cells[b].p[0] - c0[0], cells[b].p[1] - c0[1])
      );
    });
    var cap = isl[0];
    for (var i = 0; i < isl.length; i++)
      if (
        cells[isl[i]].nb.some(function (w) {
          return cells[w].sea;
        })
      ) {
        cap = isl[i];
        break;
      }
    cells[cap].cap = ACT[k];
    cells[cap].nb.forEach(function (w) {
      if (cells[w].sea) cells[w].keep = true;
    });
    isl.slice(0, homeN()).forEach(function (q) {
      cells[q].owner = ACT[k];
    });
    cells[cap].owner = ACT[k];
  });
}
function homeN() {
  /* today's size up to 4 kingdoms; with more kingdoms every homeland shrinks so they all fit */
  var base = MSZ === "s" ? 6 : MSZ === "l" ? 12 : 10;
  return Math.max(5, Math.round(base * Math.min(1, 4 / Math.max(1, ACT.length))));
}
function seedStart() {
  if (GEO.type === "arch") return seedArch();
  if (GEO.type === "cring") return msSeedIsles();
  if (GEO.type === "mirror") return msSeedMirror();
  var land = [],
    seen = {};
  cells.forEach(function (c, n) {
    if (c.sea || seen[n]) return;
    var comp = [n],
      i = 0;
    seen[n] = 1;
    while (i < comp.length) {
      cells[comp[i++]].nb.forEach(function (w) {
        if (!cells[w].sea && !seen[w]) {
          seen[w] = 1;
          comp.push(w);
        }
      });
    }
    if (comp.length > land.length) land = comp;
  });
  function dist(a, b) {
    return Math.hypot(cells[a].p[0] - cells[b].p[0], cells[a].p[1] - cells[b].p[1]);
  }
  mainLand = land;
  var comp = {},
    csz = {},
    cid = 0;
  cells.forEach(function (c0, n0) {
    if (!c0.sea || comp[n0] !== undefined) return;
    var qq = [n0],
      i2 = 0;
    comp[n0] = cid;
    while (i2 < qq.length) {
      cells[qq[i2++]].nb.forEach(function (w) {
        if (cells[w].sea && comp[w] === undefined) {
          comp[w] = cid;
          qq.push(w);
        }
      });
    }
    csz[cid] = qq.length;
    cid++;
  });
  var edge = land.filter(function (c) {
    return cells[c].nb.some(function (w) {
      return cells[w].sea && csz[comp[w]] >= 6;
    });
  });
  if (edge.length < Math.max(4, ACT.length))
    edge = land.filter(function (c) {
      return cells[c].nb.some(function (w) {
        return cells[w].sea;
      });
    });
  if (edge.length < ACT.length) edge = land.slice();
  var best = null,
    bs = -1e9;
  for (var t = 0; t < 1500; t++) {
    var cs = [];
    while (cs.length < ACT.length) {
      var x = edge[Math.floor(R() * edge.length)];
      if (cs.indexOf(x) < 0) cs.push(x);
    }
    var mn = 1e9,
      mx = 0;
    cs.forEach(function (u) {
      var nn = 1e9;
      cs.forEach(function (v) {
        if (u !== v) nn = Math.min(nn, dist(u, v));
      });
      mn = Math.min(mn, nn);
      mx = Math.max(mx, nn);
    });
    var sc = mn - 0.3 * (mx - mn);
    if (sc > bs) {
      bs = sc;
      best = cs;
    }
  }
  cells.forEach(function (c) {
    c.cap = 0;
    c.owner = 0;
    c.keep = false;
  });
  var own = seatArr(newList);
  best.forEach(function (q, k) {
    cells[q].owner = ACT[k];
    cells[q].cap = ACT[k];
    own[k] = [q];
    cells[q].nb.forEach(function (w) {
      if (cells[w].sea && csz[comp[w]] >= 6) cells[w].keep = true;
    });
  });
  for (var r = 1; r < homeN(); r++)
    for (var f = 0; f < ACT.length; f++) {
      var cap = best[f],
        opts = [];
      own[f].forEach(function (q) {
        cells[q].nb.forEach(function (w) {
          if (!cells[w].owner && !cells[w].sea && opts.indexOf(w) < 0) opts.push(w);
        });
      });
      if (!opts.length) continue;
      var pick = opts[0],
        ps = 1e9;
      opts.forEach(function (w) {
        var v = dist(w, cap) + R() * 45;
        if (v < ps) {
          ps = v;
          pick = w;
        }
      });
      cells[pick].owner = ACT[f];
      own[f].push(pick);
    }
}
function path(poly) {
  return (
    "M" +
    poly
      .map(function (p) {
        return p[0].toFixed(1) + " " + p[1].toFixed(1);
      })
      .join("L") +
    "Z"
  );
}
function el(n, a, p) {
  var e = document.createElementNS(NS, n);
  for (var k in a) e.setAttribute(k, a[k]);
  if (p) p.appendChild(e);
  return e;
}
var svg = document.getElementById("map");
var CEL = [];
function fogOn() {
  return !!(G && G.fogOn);
}
function homeCells(k) {
  var r = [];
  regs.forEach(function (g) {
    if (g.home === k)
      g.cells.forEach(function (q) {
        r.push(q);
      });
  });
  return r;
}
function losVisFor(k) {
  var v = {},
    q = [];
  if (!G) return v;
  function add(n, d) {
    if (v[n] === undefined || v[n] > d) {
      v[n] = d;
      q.push(n);
    }
  }
  G.units.forEach(function (u) {
    if (!u.dead && u.owner === k) add(u.at, 0);
  });
  for (var i = 0; i < q.length; i++) {
    var n = q[i];
    if (v[n] >= 2 || !cells[n]) continue;
    cells[n].nb.forEach(function (w) {
      add(w, v[n] + 1);
    });
  }
  return v;
}
function fogVisFor(k) {
  var v = {};
  if (!G) return v;
  homeCells(k).forEach(function (q) {
    v[q] = 1;
  });
  G.units.forEach(function (u) {
    if (u.dead || u.owner !== k) return;
    v[u.at] = 1;
    if (cells[u.at])
      cells[u.at].nb.forEach(function (w) {
        v[w] = 1;
      });
  });
  return v;
}
function fogged(n) {
  return !!(G && G.fogOn && !(G.fog && G.fog.rev && G.fog.rev[acting] && G.fog.rev[acting][n]));
}
function updateFog() {
  if (!fogOn()) return;
  G.fog = G.fog || { rev: seatArr(newObj).map(function (o, i) { return i ? o : null; }) };
  for (var k = 1; k <= MAXP; k++) {
    var r = (G.fog.rev[k] = G.fog.rev[k] || {}),
      v = fogVisFor(k);
    for (var q in v) r[q] = 1;
  }
}
function draw() {
  CEL = [];
  svg.innerHTML = "";
  svg.setAttribute("viewBox", "0 0 " + W + " " + H);
  try {
    CAM.vb = [0, 0, W, H];
  } catch (e) {}
  var defs = el("defs", {}, svg);
  var rg = el("radialGradient", { id: "sea", cx: "50%", cy: "50%", r: "75%" }, defs);
  el("stop", { offset: "0", "stop-color": "#12384a" }, rg);
  el("stop", { offset: "1", "stop-color": "#061018" }, rg);
  el("rect", { width: W, height: H, fill: "url(#sea)", class: "oldmap" }, svg);
  var land = el("g", {}, svg),
    over = el("g", { "pointer-events": "none", id: "over" }, svg),
    lab = el("g", { "pointer-events": "none" }, svg);
  tokG = el("g", { "pointer-events": "none" }, svg);
  cells.forEach(function (c, n) {
    var d = c.d;
    var cp = el("clipPath", { id: "cp" + n }, defs);
    el("path", { d: d }, cp);
    var g = el("g", { class: "cell", tabindex: "0", role: "button", "data-cell": n }, land);
    var fc = shade(TER[c.t].c, c.sea ? 1 + (c.sh - 1) * 0.3 : c.sh);
    CEL[n] = { fc: fc };
    el("path", { d: d, fill: fc, stroke: fc, "stroke-width": 1, "stroke-linejoin": "round", class: "f" }, g);
    c.border = el(
      "path",
      {
        d: c.bd,
        fill: "none",
        "stroke-linejoin": "round",
        "stroke-linecap": "round",
        "clip-path": "url(#cp" + n + ")",
      },
      g,
    );
    c.g = g;
    g.addEventListener("click", function () {
      select(n);
    });
    g.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        select(n);
      }
    });
    if (c.inc) {
      var t = el("text", { class: "lbl", x: c.p[0], y: c.p[1] + 5 }, lab);
      t.textContent = c.inc;
      CEL[n].lb = t;
    }
  });
  cells.forEach(function (c, n) {
    if (c.dungeon)
      CEL[n].dg = el(
        "path",
        {
          d: "M-7 7V-1A7 7 0 0 1 7 -1V7Z",
          class: "olddg",
          transform: "translate(" + c.p[0].toFixed(1) + " " + (c.p[1] - 3).toFixed(1) + ")",
          fill: "#1b0f06",
          stroke: "#e0b27a",
          "stroke-width": 1.2,
        },
        lab,
      );
  });
  regs.forEach(function (g) {
    if (!g.cells.length) return;
    var p = cells[g.badge].p;
    g.tx = el("text", { class: "lbl bd", x: p[0], y: p[1] + (cells[g.badge].cap ? 25 : -6) }, lab);
    g.tx.textContent = "+" + g.bonus;
    g.tx2 = el("text", { class: "lbl bd2", x: p[0], y: p[1] + (cells[g.badge].cap ? 36 : 5) }, lab);
  });
  cells.forEach(function (c, n) {
    if (c.cap) {
      var t = el("text", { class: "lbl", x: c.p[0], y: c.p[1] - 10, style: "font-size:18px;fill:#ffd877" }, lab);
      t.textContent = "\u265B";
      CEL[n].cr = t;
    }
  });
  document.getElementById("seedtxt").textContent = "Map code: " + mapCode();
  try {
    mapArt(svg, land, lab, defs);
  } catch (e) {
    try {
      console.error(e);
    } catch (e2) {}
  }
  render();
}
function give(n, f) {
  var c = cells[n];
  c.own2 = 0;
  c.shp = null;
  if (c.owner === f) return;
  var old = F[c.owner].name,
    hb = c.reg >= 0 ? holder(c.reg) : 0;
  c.owner = f;
  var ha = c.reg >= 0 ? holder(c.reg) : 0;
  log(
    f
      ? F[f].name + " takes " + c.name + (old === "Unclaimed" ? "." : " from " + old + ".")
      : c.name + " slips from " + old + " and lies unclaimed.",
  );
  if (ha !== hb) {
    var rg = regs[c.reg];
    if (ha) log(F[ha].name + " now holds all of " + rg.name + " (+" + rg.bonus + " income).");
    else if (hb) log(F[hb].name + " loses the " + rg.name + " bonus.");
  }
  render();
  save();
}
function log(s) {
  logs.unshift(s + logTag(s));
  if (logs.length > 500) logs.length = 500;
}
function plog(k, s) {
  log("\u0001" + k + "\u0001" + s);
}
function logVis(l, v) {
  var m = /^\u0001(\d)\u0001/.exec(l);
  if (!m) return l;
  return +m[1] === v ? l.slice(m[0].length) + ' <small class="plog">(only you)</small>' : null;
}
function logViewer() {
  return NET.role === "guest" ? NET.seat : acting;
}
function secretCard(cid) {
  return !!(cid && ((TRAPT[cid] && TRAPT[cid].hid) || cid === "momentum-bullet-time" || cid === "smoke-jumpscare"));
}
function select(n) {
  if (Date.now() - NOCLICK < 400) return;
  if (RTSEL) {
    if (rtPick(n)) return;
    rtCancel();
    return;
  }
  if (fxSt && fxPickCell(n)) return;
  if (n !== sel) moveSel = {};
  sel = n;
  upOpen = true;
  if (G && PH[G.ph] !== "Combat") showTab("zone");
  render();
}
var pick = document.getElementById("pick");
F.forEach(function (f, k) {
  if (k > MAXP) return;
  var b = document.createElement("button");
  b.type = "button";
  b.setAttribute("aria-pressed", "false");
  b.dataset.f = k;
  b.innerHTML = '<span class="sw" style="border-color:' + (k ? f.c : "#6b6350") + '"></span>' + f.name;
  b.addEventListener("click", function () {
    if (sel >= 0) perform({ a: "give", zone: sel, owner: k });
  });
  pick.appendChild(b);
});
var SIMQUIET = false;
var OWNW = 20;
function ownRing(c, o) {
  if (!c.g) return;
  if (!o || c.sea) {
    if (c.ring) c.ring.style.display = "none";
    c.border.style.filter = "";
    return;
  }
  if (!c.ring || !c.ring.isConnected) {
    c.ring = el(
      "path",
      {
        d: c.bd,
        fill: "none",
        "stroke-linejoin": "round",
        "pointer-events": "none",
        class: "ownring",
        transform: "translate(" + c.p[0] + " " + c.p[1] + ") scale(.9) translate(" + -c.p[0] + " " + -c.p[1] + ")",
      },
      c.g,
    );
    c.ring.setAttribute("stroke", "rgba(255,246,210,.75)");
    c.ring.setAttribute("stroke-width", 2);
  }
  c.ring.style.display = "";
  c.border.style.filter = "drop-shadow(0 0 3px " + F[o].c + ")";
}
function halfBorder(c, n) {
  var on = !!(G && c.own2 && F[c.own2] && c.owner);
  if (!on) {
    if (c.b2) c.b2.parentNode.style.display = "none";
    return;
  }
  var svgE = document.getElementById("map"),
    defs = svgE && svgE.querySelector("defs");
  if (!defs) return;
  if (!c.b2 || !c.b2.isConnected) {
    var cpth = el("clipPath", { id: "hp" + n }, defs),
      poly = el("polygon", { points: "0,0" }, cpth),
      gg = el("g", { "clip-path": "url(#hp" + n + ")" }, c.g);
    c.b2 = el(
      "path",
      {
        d: c.bd,
        fill: "none",
        "stroke-linejoin": "round",
        "stroke-linecap": "round",
        "clip-path": "url(#cp" + n + ")",
      },
      gg,
    );
    c.b2p = poly;
  }
  c.b2.parentNode.style.display = "";
  c.b2.setAttribute("stroke", F[c.own2].c);
  c.b2.setAttribute("stroke-width", OWNW);
  var pa = capPos(c.owner),
    pb = capPos(c.own2),
    vx = 1,
    vy = 0;
  if (pa && pb) {
    vx = pb[0] - pa[0];
    vy = pb[1] - pa[1];
  } else if (pb) {
    vx = pb[0] - c.p[0];
    vy = pb[1] - c.p[1];
  } else if (pa) {
    vx = c.p[0] - pa[0];
    vy = c.p[1] - pa[1];
  }
  var L = Math.sqrt(vx * vx + vy * vy) || 1;
  vx /= L;
  vy /= L;
  var px = -vy,
    py = vx,
    cx = c.p[0],
    cy = c.p[1],
    B = 3000,
    pts = [
      [cx + px * B, cy + py * B],
      [cx + px * B + vx * B, cy + py * B + vy * B],
      [cx - px * B + vx * B, cy - py * B + vy * B],
      [cx - px * B, cy - py * B],
    ];
  c.b2p.setAttribute(
    "points",
    pts
      .map(function (q) {
        return q[0].toFixed(1) + "," + q[1].toFixed(1);
      })
      .join(" "),
  );
}
function render() {
  if (SIMQUIET) return;
  cells.forEach(function (c, n) {
    var o = c.owner;
    c.border.setAttribute("stroke", o ? F[o].c : c.sea ? "rgba(6,26,36,.38)" : c.dungeon ? "#3a2210" : "#1a120a");
    c.border.setAttribute("stroke-width", o ? OWNW : c.dungeon ? 8 : c.sea ? 1.6 : 4.5);
    /* a captured sea space has a see-through outline */
    c.border.setAttribute("stroke-opacity", o && c.sea ? 0.4 : 1);
    /* captured spaces: a bright thin line just inside the thick edge makes them stand out */
    try {
      ownRing(c, o);
    } catch (e) {}
    try {
      halfBorder(c, n);
    } catch (e) {}
    c.g.setAttribute(
      "aria-label",
      c.name +
        ", " +
        c.t +
        ", held by " +
        F[o].name +
        (c.own2 && F[c.own2] ? " and " + F[c.own2].name : "") +
        ", income " +
        c.inc,
    );
  });
  var FO = fogOn() || smkAny() || crVeilOn(),
    FR = FO ? fogRevealMap() : null;
  cells.forEach(function (c, n) {
    var fg = FO && !FR[n],
      f0 = c.g.firstChild,
      ce = CEL[n] || {};
    if (f0 && ce.fc) {
      var fgc = c.sea ? "#3a4c5e" : "#46464c",
        fc2 = fg ? fgc : ce.fc;
      f0.setAttribute("fill", fc2);
      f0.setAttribute("stroke", fc2);
    }
    if (fg) {
      c.border.setAttribute("stroke", c.sea ? "#2c3b4a" : "#2a2a2e");
      c.border.setAttribute("stroke-opacity", 1);
      c.border.setAttribute("stroke-width", 5);
      c.border.style.filter = "";
      if (c.ring) c.ring.style.display = "none";
      c.g.setAttribute("aria-label", "Unexplored space");
    }
    ["lb", "dg", "cr", "dt"].forEach(function (k) {
      if (ce[k]) ce[k].style.display = fg ? "none" : "";
    });
  });
  regs.forEach(function (g) {
    if (g.tx) g.tx.style.display = FO && !FR[g.badge] ? "none" : "";
    if (g.tx2) {
      var bs = typeof bfxShort === "function" ? bfxShort(g.badge) : "";
      g.tx2.textContent = bs;
      g.tx2.style.display = bs && !(FO && !FR[g.badge]) ? "" : "none";
    }
  });
  regs.forEach(function (g, r) {
    if (g.tx) {
      var h = holder(r);
      g.tx.style.fill = h ? F[h].c : "#b9ad8c";
      if (g.tx2) g.tx2.style.fill = g.tx.style.fill;
    }
  });
  calcReach();
  var ov = document.getElementById("over");
  ov.innerHTML = "";
  try {
    drawAoe(ov);
  } catch (e) {}
  try {
    rtDraw(ov);
  } catch (e) {}
  var hls = G
    ? (G.cardHl || [])
        .filter(function (h) {
          return h.t === G.turn && h.ph === G.ph;
        })
        .map(function (h) {
          return { c: h.c, k: h.k };
        })
    : [];
  if (G && G.fx && G.fx.offer) hls.push({ c: [G.fx.offer.a, G.fx.offer.b], k: G.fx.offer.from });
  var hseen = {};
  hls.forEach(function (h) {
    h.c.forEach(function (z) {
      if (!cells[z] || hseen[z]) return;
      hseen[z] = 1;
      el(
        "path",
        {
          d: cells[z].d,
          fill: "rgba(255,216,119,.18)",
          stroke: "#ffd877",
          "stroke-width": 5,
          "stroke-dasharray": "10 6",
          class: "cardhl",
        },
        ov,
      );
      el("path", { d: cells[z].d, fill: "none", stroke: F[h.k] ? F[h.k].c : "#fff", "stroke-width": 1.5 }, ov);
    });
  });
  /* on the painted map everything out of reach is dark instead (998-map-dim) */
  if (reach && !newMapOn())
    Object.keys(reach).forEach(function (z) {
      if (+z !== sel) el("path", { d: cells[z].d, fill: "rgba(120,200,255,.3)" }, ov);
    });
  if (sel >= 0) {
    var s = cells[sel];
    if (s.reg >= 0 && !(FO && !FR[sel]) && !newMapOn())
      regs[s.reg].cells.forEach(function (q) {
        el("path", { d: cells[q].d, fill: "rgba(255,235,170,.2)" }, ov);
      });
    if (!newMapOn()) s.nb.forEach(function (q) {
      el(
        "path",
        { d: cells[q].bd, fill: "none", stroke: "rgba(255,235,170,.6)", "stroke-width": 2, "stroke-dasharray": "3 3" },
        ov,
      );
    });
    el("path", { d: s.d, fill: "rgba(255,235,170,.12)" }, ov);
    el(
      "path",
      {
        d: s.bd,
        fill: "none",
        stroke: "#1a1206",
        "stroke-width": 6,
        "stroke-opacity": 0.75,
        "stroke-linejoin": "round",
      },
      ov,
    );
    el(
      "path",
      {
        d: s.bd,
        fill: "none",
        stroke: "#ffd877",
        "stroke-width": 3,
        "stroke-dasharray": "7 4",
        "stroke-linecap": "round",
      },
      ov,
    );
    document.getElementById("zname").textContent = s.name;
    var rt,
      g = s.reg >= 0 ? regs[s.reg] : null;
    if (g) {
      var cn = seatArr(0);
      g.cells.forEach(function (q) {
        cn[cells[q].owner]++;
      });
      rt =
        " Region bonus: +" +
        g.bonus +
        " gold. Held by: " +
        seatKs()
          .filter(function (k) {
            return cn[k];
          })
          .map(function (k) {
            return F[k].name + " " + cn[k];
          })
          .join(", ") +
        (cn[0] ? (cn[1] + cn[2] + cn[3] + cn[4] ? ", " : "") + "unclaimed " + cn[0] : "") +
        "." +
        (typeof bfxInfo === "function" ? bfxInfo(sel) : "");
    } else rt = s.dungeon ? " " + dungeonText(sel) : typeof bossLairText === "function" ? bossLairText(sel) : "";
    document.getElementById("zinfo").textContent =
      "Owner: " +
      ownerTxt(sel) +
      "." +
      rt +
      markTxt(sel);
    if (FO && !FR[sel]) {
      document.getElementById("zname").textContent = "Unexplored space";
      document.getElementById("zinfo").textContent = "Move a unit next to this space to reveal what it is.";
    }
    Array.prototype.forEach.call(pick.children, function (b) {
      b.setAttribute("aria-pressed", String(+b.dataset.f === s.owner));
    });
  }
  var tot = document.getElementById("totals");
  tot.innerHTML = "";
  F.forEach(function (f, k) {
    if (k > MAXP || isOff(k)) return;
    var n = 0,
      g = 0,
      bo = 0,
      nbm = 0;
    cells.forEach(function (c) {
      if (ownC(c, k)) {
        n++;
        g += c.inc;
      }
    });
    regs.forEach(function (rg, r) {
      if (rg.cells.length && holdsR(r, k)) {
        bo += rg.bonus + (tHas(k, "regp") ? 2 : 0);
        nbm++;
      }
    });
    var r = document.createElement("div");
    r.className = "tot";
    r.innerHTML =
      '<span class="sw" style="border-color:' +
      (k ? f.c : "#6b6350") +
      '"></span>' +
      f.name +
      " <small>" +
      n +
      " spaces" +
      (nbm ? ", " + nbm + (nbm === 1 ? " region" : " regions") : "") +
      "</small><b>" +
      (k && G ? G.gold[k] + "g (+" + income(k) + ")" + (G.art && G.art[k] ? " \u2728" : "") : "") +
      "</b>";
    tot.appendChild(r);
  });
  logDraw();
  if (G) {
    applyRoleUI();
    drawTokens();
    try {
      watchBattles();
    } catch (e) {}
    try {
      pkBar();
    } catch (e) {}
    try {
      rfBar();
    } catch (e) {}
    try {
      rtBar();
    } catch (e) {}
    try {
      watchCards();
    } catch (e) {}
    try {
      watchRetreat();
    } catch (e) {}
    renderTurn();
    renderBattles();
    renderUnits();
    renderBuy();
    renderHand();
    renderHandBar();
    renderPlayers();
    renderWin();
    renderSandbox();
  }
  renderOnline();
}
function save() {
  if (NET.role === "guest") return;
  try {
    localStorage.setItem(
      "realm-map20",
      JSON.stringify({
        s: S,
        o: cells.map(function (c) {
          return c.owner;
        }),
        g: G,
        f: facArr(),
        mt: MT,
        ms: MSZ,
        map: exportMap(true),
        room: NET.code || NET.savedRoom || null,
        known: NET.known || null,
      }),
    );
    save.full = false;
  } catch (e) {
    /* storage is full (or switched off): the older save stays, so say it once instead of losing turns silently */
    if (!save.full && G) {
      save.full = true;
      logs.unshift("\u26a0 This browser has no room left to save the game. Export the game as text to keep it.");
    }
  }
}
function roster() {
  return window.RealmRoster ? window.RealmRoster() : [];
}
function guardName(o) {
  return o === CRS ? "Corrupted Guardian" : "Guardian";
}
var GDEF = {
    id: "guardian",
    name: "Guardian",
    role: "Dungeon guardian",
    lvl: 1,
    hp: 1,
    cost: 0,
    move: 0,
    dmg: "",
    elite: false,
    icon: "💀",
    kw: [],
  },
  GF = [6, 8, 10, 12, 20];
/* the index is only a hint: a hit counts when that place in the live roster still holds the id, else the list is searched */
var DEFIX = {};
function def(id) {
  if (id === "guardian") return GDEF;
  var R = roster(),
    i = DEFIX[id];
  if (i !== undefined && R[i] && R[i].id === id) return R[i];
  for (i = 0; i < R.length; i++)
    if (R[i].id === id) {
      DEFIX[id] = i;
      return R[i];
    }
  return null;
}
function rndDice() {
  var n = 1 + Math.floor(Math.random() * 3),
    d = [];
  for (var i = 0; i < n; i++) d.push(GF[Math.floor(Math.random() * GF.length)]);
  return d.sort(function (a, b) {
    return a - b;
  });
}
var GKW = ["first strike", "training", "arcane sight", "powerful attack", "tough", "scary"],
  GKCH = 0.3;
function gname(k) {
  return k.charAt(0).toUpperCase() + k.slice(1);
}
function spawnGuardians(n, count) {
  for (var i = 0; i < count; i++) {
    var dc = rndDice(),
      g = { id: G.nid++, def: "guardian", owner: 9, at: n, hp: dc.length, left: 0, dice: dc, full: dc.slice() };
    if (Math.random() < GKCH) g.gk = GKW[Math.floor(Math.random() * GKW.length)];
    G.units.push(g);
  }
}
function hasKw(d, k) {
  return (
    !!d &&
    d.kw.some(function (x) {
      return x.n.toLowerCase() === k;
    })
  );
}
function isSeaU(u) {
  return hasKw(def(u.def), "seaborne");
}
function addUnit(id, owner, at) {
  var d = def(id),
    u = { id: G.nid++, def: id, owner: owner, at: at, hp: d ? d.hp : 1, left: d ? d.move : 0 };
  G.units.push(u);
  if (G.tr) tSync();
  return u;
}
function newGame() {
  G = {
    turn: 1,
    ph: 0,
    nid: 1,
    gold: seatArr(RULES.startGold).map(function (g, i) {
      return i ? g : 0;
    }),
    units: [],
    placed: {},
    castleBought: seatArr(0),
    dTok: {},
    art: seatArr(0),
    elites: true,
    ready: {},
    cards: {
      deck: seatArr(""),
      pile: seatArr(newList),
      hand: seatArr(newList),
      disc: seatArr(newList),
      started: false,
    },
  };
  cells.forEach(function (c, n) {
    if (c.cap) addUnit("castle", c.cap, n);
    if (c.dungeon) spawnGuardians(n, 1);
  });
  logs = [];
  moveSel = {};
  reach = null;
  log(
    "Setup: every faction has " + RULES.startGold + " gold. Pick a faction, select its capital and buy starting units.",
  );
}
function income(k) {
  if (isOff(k)) return 0;
  var v = incomeBase(k),
    f = G.fx;
  if (f) {
    if (f.wither) v -= f.wither[k] || 0;
    if (f.famine === G.turn) v = 0;
    if (f.expd) v -= f.expd[k] || 0;
  }
  return Math.max(0, v);
}
function incomeBase(k) {
  var n = 0,
    b = 0,
    v;
  cells.forEach(function (c, i) {
    if (ownC(c, k) && !crCor(i)) n++;
  });
  regs.forEach(function (g, r) {
    if (g.cells.length && holdsR(r, k)) b += g.bonus + (tHas(k, "regp") ? 2 : 0);
  });
  if (G.fx && G.fx.locust && G.fx.locust.t === G.turn && G.fx.locust.q === k) b = 0;
  v =
    RULES.base +
    n * RULES.perSpace +
    b +
    (tHas(k, "inc10") ? 10 : 0) +
    dungeonInc(k) +
    5 *
      G.units.filter(function (u) {
        return u.owner === k && !u.dead && hasKw(def(u.def), "the citadel");
      }).length;
  var cp = cells.filter(function (c) {
    return c.cap === k;
  })[0];
  if (cp && !ownC(cp, k)) v = Math.floor(v / 2);
  return v;
}
function contested() {
  var r = [];
  cells.forEach(function (c, n) {
    var o = {};
    G.units.forEach(function (u) {
      if (u.at === n) o[u.owner] = 1;
    });
    var k = Object.keys(o).map(Number);
    if (
      k.some(function (a) {
        return k.some(function (b) {
          return foe(a, b);
        });
      })
    )
      r.push(n);
  });
  return r;
}
function enemyAt(n, na) {
  return G.units.some(function (u) {
    return u.at === n && u.owner !== acting && !u.dead && !(na && allied(acting, u.owner));
  });
}
function enemyFlyAt(n, na) {
  return G.units.some(function (u) {
    return u.at === n && u.owner !== acting && !u.dead && kw(u, "flying") && !(na && allied(acting, u.owner));
  });
}
function foe(a, b) {
  return a !== b && !allied(a, b);
}
function ownC(c, k) {
  return !!c && !!k && (c.owner === k || c.own2 === k);
}
function shareCell(c, a, b) {
  if (c.owner !== a && c.owner !== b) c.owner = a;
  c.own2 = c.owner === a ? b : a;
  c.shp = [Math.min(a, b), Math.max(a, b)];
}
function shareFix() {
  if (!G) return;
  cells.forEach(function (c) {
    if (!c.own2) return;
    var sp = c.shp || [];
    if (!(sp.indexOf(c.owner) >= 0 && sp.indexOf(c.own2) >= 0 && c.owner !== c.own2)) {
      c.own2 = 0;
      c.shp = null;
      return;
    }
    if (!allied(c.owner, c.own2)) {
      c.owner = 0;
      c.own2 = 0;
      c.shp = null;
    }
  });
}
function allied(a, b) {
  if (!G || !a || !b || a === b) return false;
  return (G.ally || []).some(function (p) {
    return (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a);
  });
}
function allyTarget(k, n) {
  var c = cells[n];
  if (!c) return 0;
  var u = G.units.filter(function (x) {
    return x.at === n && !x.dead && x.owner !== k && allied(k, x.owner);
  })[0];
  if (u) return u.owner;
  if (!c.sea && c.owner && c.owner !== k && allied(k, c.owner)) return c.owner;
  if (!c.sea && c.own2 && c.own2 !== k && allied(k, c.own2)) return c.own2;
  return 0;
}
function allyId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}
function allyAnn(kind, a, b, by) {
  G.annc = { t: allyId(), kind: kind, a: a, b: b, by: by || 0 };
}
function allyForm(a, b) {
  G.ally = (G.ally || []).filter(function (p) {
    return !((p[0] === a && p[1] === b) || (p[0] === b && p[1] === a));
  });
  G.ally.push([Math.min(a, b), Math.max(a, b)]);
  G.allyReq = (G.allyReq || []).filter(function (r) {
    return !((r.f === a && r.to === b) || (r.f === b && r.to === a));
  });
  log("🤝 " + F[a].name + " and " + F[b].name + " form an alliance.");
  allyAnn("form", a, b);
}
function runBetray() {
  var L = G.betray || [];
  G.betray = [];
  L.forEach(function (x) {
    if (!allied(x.by, x.o)) return;
    if (
      !G.units.some(function (u) {
        return u.at === x.at && u.owner === x.by && !u.dead;
      })
    )
      return;
    allyBreak(x.by, x.o, "attack");
    log("⚔️ " + F[x.by].name + " turns on " + F[x.o].name + " at " + cells[x.at].name + "!");
  });
}
function allyBreak(by, o, why) {
  if (!allied(by, o)) return;
  G.ally = (G.ally || []).filter(function (p) {
    return !((p[0] === by && p[1] === o) || (p[0] === o && p[1] === by));
  });
  var lost = [];
  cells.forEach(function (c) {
    if (c.own2 && ownC(c, by) && ownC(c, o)) {
      c.owner = 0;
      c.own2 = 0;
      c.shp = null;
      if (!c.sea) lost.push(c.name);
    }
  });
  if (lost.length)
    log(
      "Shared space" +
        (lost.length > 1 ? "s" : "") +
        " " +
        lost.join(", ") +
        (lost.length > 1 ? " become" : " becomes") +
        " unclaimed.",
    );
  log(
    "⚔️ " +
      F[by].name +
      (why === "attack"
        ? " attacks its ally " + F[o].name + " — the alliance is broken."
        : " breaks its alliance with " + F[o].name + "."),
  );
  allyAnn(why === "attack" ? "betray" : "break", by, o, by);
}
/* an alliance offer costs 10g; it comes back if the offer is declined, withdrawn or can no longer be answered */
var ALLYCOST = 10;
function allyRefund(r) {
  if (!r || !r.paid || !G.gold) return;
  G.gold[r.f] = (G.gold[r.f] | 0) + r.paid;
  log(F[r.f].name + " gets " + r.paid + "g back.");
  r.paid = 0;
}
function allyIntent(k, it) {
  var o = +it.to;
  if (!isSeat(o) || o === k || isOff(o)) return "Pick another kingdom.";
  G.allyReq = G.allyReq || [];
  if (it.a === "allyreq") {
    if (allied(k, o)) return "You’re already allied with " + F[o].name + ".";
    if (
      G.allyReq.some(function (r) {
        return r.f === o && r.to === k;
      })
    ) {
      allyForm(k, o);
      return "";
    }
    if (
      G.allyReq.some(function (r) {
        return r.f === k && r.to === o;
      })
    )
      return "You’ve already asked " + F[o].name + ".";
    if (!G.sandbox) {
      if ((G.gold[k] | 0) < ALLYCOST) return "You need " + ALLYCOST + "g to offer an alliance.";
      G.gold[k] -= ALLYCOST;
    }
    G.allyReq.push({ f: k, to: o, t: allyId(), paid: G.sandbox ? 0 : ALLYCOST });
    log(F[k].name + " pays " + ALLYCOST + "g and proposes an alliance to " + F[o].name + ".");
    return "";
  }
  if (it.a === "allyans") {
    var r = G.allyReq.filter(function (x) {
      return x.f === o && x.to === k;
    })[0];
    if (!r) return "There’s no alliance offer from " + F[o].name + ".";
    G.allyReq = G.allyReq.filter(function (x) {
      return x !== r;
    });
    if (it.yes) allyForm(o, k);
    else {
      allyRefund(r);
      log(F[k].name + " turns down " + F[o].name + "’s alliance offer.");
    }
    return "";
  }
  if (it.a === "allycancel") {
    G.allyReq = G.allyReq.filter(function (x) {
      if (!(x.f === k && x.to === o)) return true;
      allyRefund(x);
      return false;
    });
    return "";
  }
  if (it.a === "allybrk") {
    if (!allied(k, o)) return "You aren’t allied with " + F[o].name + ".";
    allyBreak(k, o, "break");
    return "";
  }
  return "Unknown action.";
}
/* free seats on ALL of one player's transports in a space, added up (stacked ships carry more together) */
function seatsAt(w, owner) {
  return G.units
    .filter(function (t) {
      return t.at === w && t.owner === owner && !t.on && !t.dead && kw(t, "transportation");
    })
    .reduce(function (sum, t) {
      return sum + Math.max(0, freeCap(t));
    }, 0);
}
/* can a group step onto the sea space w? yes if there is at least one free seat; as many as fit will board */
function boardable(w, cnt) {
  return seatsAt(w, acting) > 0;
}
var reachPar = {};
function computeReach(ids, seat) {
  var sv = acting;
  acting = seat;
  try {
    return reachCore(ids);
  } finally {
    acting = sv;
  }
}
function sbFree() {
  return !!(G && G.sandbox && !G.sbph);
}
function xc() {
  return !!(G && G.xcombat && !sbFree());
}
function xDone(b) {
  return b.done || (xc() && b.xr === G.turn);
}
function inFight(u) {
  return G.units.some(function (x) {
    return x.at === u.at && !x.dead && !x.cd && x.def !== "cr-heart" && foe(x.owner, u.owner);
  });
}
/* a secret betrayal is queued until Combat: both sides' units in that space are held in place until then */
function betrayLock(u) {
  return (G.betray || []).some(function (b) {
    return b.at === u.at && (u.owner === b.by || u.owner === b.o);
  });
}
function canStep(u) {
  return (
    u.left > 0 &&
    !u.dead &&
    !hasSt(u,"Frozen") &&
    !(!sbFree() && (inFight(u) || betrayLock(u)) && !hasSt(u,"Slippery")) &&
    !(u.bt === G.turn - 1 && wellsAt(u.owner) && !lichClean(u)) &&
    (PH[G.ph] === "Move" || tpWingsU(u) || (u.fl === G.turn && (u.flp === undefined || u.flp === G.ph) && !inFight(u)))
  );
}
function reachCore(idm) {
  var sel = G.units.filter(function (u) {
    return idm[u.id] && u.owner === acting && canStep(u);
  });
  var sl = sel.filter(function (u) {
    return !(u.on && idm[u.on]);
  });
  if (!sl.length) return null;
  var cb = sl.every(function (u) {
      return hasSt(u,"Slippery");
    }),
    rb = sl.every(function (u) {
      return hasSt(u,"Bridging");
    });
  var from = sl[0].at;
  if (
    sl.some(function (u) {
      return u.at !== from;
    })
  )
    return null;
  var aboard = sl.filter(function (u) {
    return u.on;
  }).length;
  if (aboard && aboard !== sl.length) return null;
  var seaN = sl.filter(isSeaU).length,
    fly = sl.every(function (u) {
      return kw(u, "flying");
    });
  if (seaN && seaN !== sl.length && !fly) return null;
  var mv = Math.min.apply(
      null,
      sl.map(function (u) {
        return u.left;
      }),
    ),
    dist = {},
    par = {},
    q = [from];
  dist[from] = 0;
  var done = {};
  for (;;) {
    var c = null,
      bd = 1e9;
    Object.keys(dist).forEach(function (z) {
      if (!done[z] && dist[z] < bd) {
        bd = dist[z];
        c = +z;
      }
    });
    if (c === null) break;
    done[c] = 1;
    var d = dist[c];
    if (d >= mv) continue;
    if (c !== from) {
      if (trenchStop(c, acting)) continue;
      if (!cb && (fly ? enemyFlyAt(c, 1) : enemyAt(c, 1))) continue;
      if (!fly && !seaN && cells[c].sea && !(rb && c !== from) && !walkSea(c, acting)) continue;
    }
    sMvNb(c, acting).forEach(function (w) {
      var nd = d + 1 + (gasAt(w, acting) ? 1 : 0) + blzCost(c, w) + (seaN > 0 && !fly && pontoonAt(w, acting) ? 1 : 0),
        worm = cells[c].nb.indexOf(w) < 0; /* a wormhole link: preferred over normal movement when it is as short */
      if (!fly && !worm && mevWall(c, w)) return; /* The Sundering */
      if (dist[w] !== undefined && (dist[w] < nd || (dist[w] === nd && !worm))) return;
      if (nd > mv && seaN > 0 && !fly && pontoonAt(w, acting)) return; /* a ship needs both moves for a pontoon */
      if (rb && !seaN && !fly && c !== from && cells[c].sea && cells[w].sea && !walkSea(w, acting)) return;
      if (!fly) {
        if (seaN > 0) {
          if (!cells[w].sea && !bfxBog(w)) return;
        } else if (cells[w].sea && !boardable(w, sl.length) && !(rb && !cells[c].sea) && !walkSea(w, acting)) return;
      }
      dist[w] = nd;
      par[w] = c;
    });
  }
  if (
    !aboard &&
    !seaN &&
    sl.every(function (u) {
      return kw(u, "blink");
    })
  ) {
    dist = {};
    par = {};
    var bd2 = {},
      qq = [from];
    bd2[from] = 0;
    while (qq.length) {
      var cq = qq.shift();
      if (bd2[cq] >= mv) continue;
      cells[cq].nb.forEach(function (w) {
        if (bd2[w] !== undefined) return;
        bd2[w] = bd2[cq] + 1;
        qq.push(w);
      });
    }
    Object.keys(bd2).forEach(function (z) {
      z = +z;
      if (z === from) return;
      if (cells[z].sea && !boardable(z, sl.length) && !walkSea(z, acting)) return;
      dist[z] = bd2[z];
      par[z] = from;
    });
    dist[from] = 0;
  }
  if (rb && !seaN && !fly)
    Object.keys(dist).forEach(function (z) {
      if (cells[z].sea && !boardable(z, sl.length) && !walkSea(z, acting)) delete dist[z];
    });
  if (
    !sl.every(function (u) {
      return kw(u, "hero");
    })
  )
    Object.keys(dist).forEach(function (z) {
      if (cells[z].dungeon) delete dist[z];
    });
  Object.keys(dist).forEach(function (z) {
    if (cells[z].dungeon && dClosed(z)) delete dist[z];
  });
  delete dist[from];
  return { dist: dist, par: par };
}
/* the route a drag took: from the units' space through the spaces you dragged over (in that order) to n.
   Gaps between two spaces are filled with the shortest way; null when any part is blocked, out of reach or too long,
   and the normal shortest route is used instead. Returns { mid: [cells between], cost } */
function routeVia(idm, seat, via, n) {
  /* your stops, in order; if the whole queue doesn't work, keep as many of them as still do (dropping the last one each time) */
  var v = (via || []).slice();
  while (v.length) {
    var r = routeViaTry(idm, seat, v, n);
    if (r) {
      r.used = v.slice();
      return r;
    }
    v.pop();
  }
  return null;
}
function routeViaTry(idm, seat, via, n) {
  var sv = acting;
  acting = seat;
  try {
    if (!via || !via.length) return null;
    var r0 = reachCore(idm);
    if (!r0 || !(r0.dist[n] > 0)) return null;
    var sl = G.units.filter(function (u) {
        return idm[u.id] && u.owner === seat && canStep(u) && !(u.on && idm[u.on]);
      }),
      from = sl[0].at,
      cb = sl.every(function (u) {
        return hasSt(u,"Slippery");
      }),
      fly = sl.every(function (u) {
        return kw(u, "flying");
      }),
      seaN = sl.filter(isSeaU).length,
      rb = sl.every(function (u) {
        return hasSt(u,"Bridging");
      }),
      mv = Math.min.apply(
        null,
        sl.map(function (u) {
          return u.left;
        }),
      );
    var ok = function (c) {
      return c === from || c === n || r0.dist[c] > 0;
    };
    /* a space you can enter but not leave (enemy, trench, open sea for land units) can't be passed through */
    var stops = function (c) {
      if (c === from) return false;
      if (trenchStop(c, seat)) return true;
      if (!cb && (fly ? enemyFlyAt(c, 1) : enemyAt(c, 1))) return true;
      return !fly && !seaN && cells[c].sea && !(rb && c !== from) && !walkSea(c, seat);
    };
    var wps = [];
    via.forEach(function (c) {
      c = +c;
      if (c !== from && c !== n && wps.indexOf(c) < 0) wps.push(c);
    });
    wps.push(n);
    var cur = from,
      route = [from];
    for (var i = 0; i < wps.length; i++) {
      var tgt = wps[i];
      if (!cells[tgt] || !ok(tgt)) return null;
      if (tgt !== n && stops(tgt)) return null;
      /* shortest way cur -> tgt through spaces the units may use */
      var prev = {},
        q = [cur],
        seen = {};
      seen[cur] = 1;
      while (q.length && !seen[tgt]) {
        var c = q.shift();
        if (c !== cur && stops(c)) continue;
        sMvNb(c, seat).forEach(function (w) {
          if (seen[w] || !ok(w) || w === from) return;
          seen[w] = 1;
          prev[w] = c;
          q.push(w);
        });
      }
      if (!seen[tgt]) return null;
      var seg = [],
        z = tgt;
      while (z !== cur) {
        seg.push(z);
        z = prev[z];
      }
      seg.reverse().forEach(function (c2) {
        route.push(c2);
      });
      cur = tgt;
    }
    var cost = 0;
    for (var j = 1; j < route.length; j++)
      cost +=
        1 +
        (gasAt(route[j], seat) ? 1 : 0) +
        blzCost(route[j - 1], route[j]) +
        (seaN > 0 && !fly && pontoonAt(route[j], seat) ? 1 : 0);
    if (cost > mv || route.length > 40) return null;
    return { mid: route.slice(1, -1), cost: cost };
  } finally {
    acting = sv;
  }
}
function calcReach() {
  reach = null;
  reachPar = {};
  if (!G || !moveOn()) return;
  var r = computeReach(moveSel, acting);
  if (r) {
    reach = r.dist;
    reachPar = r.par;
  }
}
function oocRun(at, lab, src, ic, fn) {
  var pre = G.units
      .filter(function (u) {
        return u.at === at && !u.dead;
      })
      .map(function (u) {
        return { id: u.id, o: u.owner, d: u.def };
      }),
    ctx = { hx: [], rx: [] };
  fn(ctx);
  var alive = {};
  G.units.forEach(function (u) {
    if (!u.dead) alive[u.id] = 1;
  });
  var gone = pre
    .filter(function (p) {
      return !alive[p.id];
    })
    .map(function (p) {
      return { o: p.o, d: p.d, u: p.id };
    });
  if (!ctx.hx.length && !ctx.rx.length) return;
  var ph = !src || src.id < 0,
    fa = src && src.at !== at ? src.at : null,
    dec = function (x) {
      if (ph) x.ph = ic || "\u2694\ufe0f";
      else {
        x.ic = ic || icon(src);
        if (x.fa === undefined && fa !== null && fa !== undefined) x.fa = fa;
      }
    };
  ctx.hx.forEach(dec);
  ctx.rx.forEach(dec);
  G.oa = G.oa || { n: 0, ev: [] };
  G.oa.n++;
  G.oa.ev.push({
    n: G.oa.n,
    at: at,
    lab: lab,
    h: ctx.hx.slice(0, 40),
    r: ph ? [] : ctx.rx.slice(0, 40),
    g: gone.slice(0, 60),
  });
  oaTrim();
}
/* the last 12 attacks outside battles, and up to 40 quick ones: many surges can happen in one step */
function oaTrim() {
  var q = 0,
    o = 0;
  G.oa.ev = G.oa.ev
    .reverse()
    .filter(function (e) {
      return e.q ? ++q <= 40 : ++o <= 12;
    })
    .reverse();
}
/* quick hits: attacks on units that move (Storm surge, Neutron Star, Wall of Fire, Firestorm) show only their hits, many at once
   (998-quick-hits). on0 = qkMark() before the attack; qkMark(on0, n, kind, attackers) after it marks what it did, or notes a miss */
function qkMark(on0, n, kind, es) {
  if (on0 === undefined) return G.oa ? G.oa.n : 0;
  var oa = (G.oa = G.oa || { n: 0, ev: [] }),
    ev = oa.ev.filter(function (e) {
      return e.n > on0;
    });
  if (!ev.length) {
    ev = [{ n: ++oa.n, at: n, lab: "", h: [], g: [] }];
    oa.ev.push(ev[0]);
  }
  ev.forEach(function (e) {
    var by = {};
    e.q = kind;
    /* the dice are not drawn, so they are not sent either; the hits of one stack are one number */
    e.r = [];
    e.h.forEach(function (h) {
      var k = h.to + "|" + h.td;
      if (by[k]) by[k].a += h.a || 1;
      else by[k] = { to: h.to, td: h.td, a: h.a || 1 };
    });
    e.h = Object.keys(by).map(function (k) {
      return by[k];
    });
    if (es)
      e.sf = es
        .map(function (u) {
          return u.at;
        })
        .filter(function (a, i, L) {
          return a !== e.at && L.indexOf(a) === i;
        });
  });
  oaTrim();
}
function attackSpace(src, n, faces, count, label, only) {
  var fb = { at: n, att: {}, round: 0, log: [], remote: {}, assist: {} },
    rolls = [];
  for (var i = 0; i < count; i++) {
    var r = 1 + Math.floor(Math.random() * faces);
    rolls.push({ u: src, r: r, v: r, hit: r >= RULES.hit, o: src.owner });
  }
  var res;
  oocRun(n, label, src, null, function (cx) {
    fb.hx = cx.hx;
    fb.rx = cx.rx;
    res = applyHits(fb, rolls, only);
  });
  rep(fb, label, rolls, res);
  purge();
  fb.log
    .slice()
    .reverse()
    .forEach(function (l) {
      log(l);
    });
}
function stormSurge(n, mo, moved, from) {
  var was = function (e) {
    return from !== undefined && cells[from] && (from === e.at || cells[e.at].nb.indexOf(from) >= 0);
  };
  var es = G.units.filter(function (e) {
    return (
      e.owner !== mo &&
      !noSeat(e.owner) &&
      !allied(e.owner, mo) &&
      !e.dead &&
      (kw(e, "storm surge") || hasSt(e,"Granted: Storm surge")) &&
      (e.def === "maelstrom" && typeof maelAnch === "function" ? maelAnch(e) : [e.at]).some(function (a) {
        return cells[a].nb.indexOf(n) >= 0 && cells[a].sea === cells[n].sea;
      }) &&
      !(was(e) && cells[from].sea === cells[e.at].sea && !hasKw(def(e.def), "the maelstrom"))
    );
  });
  if (!es.length) return;
  if (
    !G.units.some(function (u) {
      return u.at === n && u.owner === mo && !u.dead;
    })
  )
    return;
  /* every surging unit rolls in ONE burst (one set of dice, one animation), like a combat round */
  var fb = { at: n, att: {}, round: 0, log: [], remote: {}, assist: {}, ss: 1 },
    r = rollSet(fb, es),
    on0 = qkMark(),
    res;
  oocRun(n, "Storm surge at " + cells[n].name, es[0], null, function (cx) {
    fb.hx = cx.hx;
    fb.rx = cx.rx;
    res = applyHits(fb, r, mo);
    /* each die is drawn beside the unit that rolled it */
    cx.rx.forEach(function (x, i) {
      if (r[i] && r[i].u && r[i].u.at !== n) x.fa = r[i].u.at;
    });
  });
  qkMark(on0, n, "surge", es);
  rep(fb, "Storm surge at " + cells[n].name, r, res);
  purge();
  fb.log
    .slice()
    .reverse()
    .forEach(function (l) {
      log(l);
    });
}
/* a secret reason that stops a move: shown as a vague popup, never naming who, what or where */
var HIDPOP = "",
  HIDMSG = {
    watched: "You feel something is watching you.",
    strange: "Your allies are giving you strange looks.",
  };
function hiddenReason(idm, seat) {
  if (sbFree()) return "";
  var us = G.units.filter(function (u) {
    return idm[u.id] && u.owner === seat && !u.dead && u.left > 0;
  });
  if (
    us.some(function (u) {
      return (G.betray || []).some(function (b) {
        return b.at === u.at && b.o === seat;
      });
    })
  )
    return "strange";
  if (
    us.some(function (u) {
      return (
        !hasSt(u,"Slippery") &&
        G.units.some(function (x) {
          return (
            x.at === u.at && !x.dead && !x.cd && foe(x.owner, u.owner) && autoHid(x) && !shownTo(x, seat)
          );
        })
      );
    })
  )
    return "watched";
  return "";
}
function doMove(idm, n, seat, via) {
  HIDPOP = "";
  if (!moveOn()) return "Units move during the Move phase.";
  var btc = btCur();
  if (btc && btc.k !== seat) return F[btc.k].name + " is in Bullet time: wait until they end their move.";
  var r = computeReach(idm, seat);
  if (!r || !(r.dist[n] > 0)) {
    var hr = hiddenReason(idm, seat);
    if (hr) {
      if (ctl(seat)) hidPopup(hr);
      else HIDPOP = hr;
      return HIDMSG[hr];
    }
    if (
      !sbFree() &&
      G.units.some(function (u) {
        return idm[u.id] && u.owner === seat && !u.dead && u.left > 0 && inFight(u) && !hasSt(u,"Slippery");
      })
    )
      return "Units in a battle can\u2019t move away. They can retreat after a combat round.";
    return "That move isn\u2019t possible.";
  }
  if (
    PH[G.ph] !== "Move" &&
    (cells[n].dungeon ||
      G.units.some(function (u) {
        return u.at === n && u.owner !== seat && !u.dead;
      }))
  )
    return "Units moved by a card in this phase can\u2019t enter enemy or dungeon spaces.";
  var tb = truceBlock(seat, n);
  if (tb) return tb;
  var d = r.dist[n],
    ok2 = {};
  G.units.forEach(function (u) {
    if (idm[u.id] && u.owner === seat && canStep(u)) ok2[u.id] = true;
  });
  var sl = G.units.filter(function (u) {
      return ok2[u.id] && !(u.on && ok2[u.on]);
    }),
    from = sl[0].at,
    path = [],
    z = r.par[n],
    rv = via && via.length ? routeVia(idm, seat, via, n) : null;
  if (rv) {
    /* follow the spaces the player dragged over */
    path = rv.mid.slice().reverse();
    d = rv.cost;
  } else
    while (z !== undefined && z !== from) {
      path.push(z);
      z = r.par[z];
    }
  sl.forEach(function (u) {
    if (hasKw(def(u.def), "the hydra"))
      path.forEach(function (pz) {
        if (
          G.units.some(function (x) {
            return x.at === pz && x.owner !== u.owner && !allied(x.owner, u.owner) && !x.dead;
          })
        )
          attackSpace(u, pz, 12, 5, "Hydra flyover at " + cells[pz].name);
      });
  });
  sl = sl.filter(function (u) {
    return !u.dead;
  });
  /* boarding: the seats of all your ships in that space add up; units that don't fit stay where they were */
  var boarders = cells[n].sea && !walkSea(n, seat)
    ? sl.filter(function (u) {
        return !u.on && !isSeaU(u) && !kw(u, "flying") && !kw(u, "amphibious");
      })
    : [];
  if (boarders.length) {
    var seats = seatsAt(n, seat);
    if (seats < 1) return "There are no free seats on a ship at " + cells[n].name + ".";
    if (seats < boarders.length) {
      var stay = boarders.slice(seats);
      sl = sl.filter(function (u) {
        return stay.indexOf(u) < 0;
      });
      log(F[seat].name + ": " + seats + " of " + boarders.length + " boarded; " + stay.length + " stayed behind.");
    }
  }
  var tpm =
    sl.length &&
    sl.every(function (u) {
      return kw(u, "blink");
    });
  G.mvseq = (G.mvseq || 0) + 1;
  var route = [from].concat(path.slice().reverse()).concat([n]),
    mvr = { s: G.mvseq, r: tpm ? [from, n] : route, tp: tpm ? 1 : 0 };
  sl.forEach(function (u) {
    u.mv = mvr;
    carriedBy(u.id).forEach(function (c) {
      c.mv = mvr;
    });
  });
  sl.forEach(function (u) {
    if (!u.moved || u.orgT !== G.turn) {
      u.org = u.at;
      u.orgT = G.turn;
    }
    u.at = n;
    u.left = Math.max(0, u.left - d);
    u.moved = true;
    u.on = 0;
    if (cells[n].sea && !isSeaU(u) && !kw(u, "flying")) {
      var t = G.units.filter(function (x) {
        return x.at === n && x.owner === seat && x !== u && !x.on && kw(x, "transportation") && freeCap(x) > 0;
      })[0];
      if (t) u.on = t.id;
    }
    carriedBy(u.id).forEach(function (c) {
      if (!c.moved || c.orgT !== G.turn) {
        c.org = c.at;
        c.orgT = G.turn;
      }
      c.at = n;
      c.moved = true;
    });
  });
  if (
    path.concat([n]).some(function (z) {
      return miasAt(z, seat);
    })
  )
    sl.forEach(function (u) {
      setSt(u, "Blinded", 0);
    });
  log(F[seat].name + " moves " + sl.length + (sl.length === 1 ? " unit" : " units") + " to " + cells[n].name + ".");
  sl.forEach(function (u) {
    delete u.hidx;
  });
  stormSurge(n, seat, sl, from);
  trigTraps(n, seat, sl);
  return "";
}
function allyChoice(n, ao, cb) {
  var ov = document.getElementById("achoice");
  if (ov) ov.parentNode.removeChild(ov);
  ov = document.createElement("div");
  ov.id = "achoice";
  ov.setAttribute("role", "dialog");
  ov.setAttribute("aria-modal", "true");
  ov.setAttribute("aria-labelledby", "achoice-t");
  var bx = mk("div", null, "acbox");
  bx.appendChild(mk("h3", cells[n].name + " is " + F[ao].name + "’s space"));
  bx.firstChild.id = "achoice-t";
  bx.appendChild(
    mk(
      "p",
      "You’re allied with " +
        F[ao].name +
        ". Share the space with them, or attack. If you attack, nobody finds out until combat starts \u2014 then the alliance breaks and the battle begins.",
      "hint",
    ),
  );
  var row = mk("div", null, "row"),
    close = function () {
      if (ov.parentNode) ov.parentNode.removeChild(ov);
      document.removeEventListener("keydown", esc);
    },
    esc = function (e) {
      if (e.key === "Escape") close();
    };
  var b1 = mk("button", "🤝 Share the space", "pri");
  b1.type = "button";
  b1.addEventListener("click", function () {
    close();
    cb(0);
  });
  var b2 = mk("button", "⚔️ Attack " + F[ao].name);
  b2.type = "button";
  b2.addEventListener("click", function () {
    close();
    cb(1);
  });
  var b3 = mk("button", "Cancel");
  b3.type = "button";
  b3.addEventListener("click", close);
  row.appendChild(b1);
  row.appendChild(b2);
  row.appendChild(b3);
  bx.appendChild(row);
  ov.appendChild(bx);
  ov.addEventListener("click", function (e) {
    if (e.target === ov) close();
  });
  document.body.appendChild(ov);
  document.addEventListener("keydown", esc);
  b1.focus();
}
var MVVIA = null;
function moveTo(n) {
  var via = MVVIA;
  MVVIA = null;
  var ids = {};
  Object.keys(moveSel).forEach(function (k) {
    if (moveSel[k]) ids[k] = true;
  });
  var ao = G && allyTarget(acting, n);
  if (ao && arguments[1] === undefined) {
    allyChoice(n, ao, function (atk) {
      MVVIA = via;
      moveTo(n, atk);
    });
    return;
  }
  var atk = arguments[1] ? 1 : 0;
  moveSel = {};
  reach = null;
  sel = n;
  var mi = { a: "move", ids: ids, to: n, atk: atk };
  if (via && via.length) mi.via = via;
  if (MVBOARD) mi.board = 1;
  MVBOARD = false;
  var err = perform(mi);
  if (err) {
    bmsg = err;
    render();
  }
}
function dungeonExit(n, hs) {
  var c = cells[n],
    said = 0;
  hs.forEach(function (h) {
    if (h.dead) return;
    var safe = function (w) {
      var z = cells[w];
      return (
        z &&
        !z.sea &&
        !z.dungeon &&
        !G.units.some(function (u) {
          return u.at === w && !u.dead && u.owner !== h.owner && !allied(u.owner, h.owner);
        })
      );
    };
    var opts = c.nb.filter(safe);
    if (!opts.length) {
      var lnd = c.nb.filter(function (w) {
        var z = cells[w];
        return z && !z.sea && !z.dungeon;
      });
      if (lnd.length) {
        var foeN = function (w) {
          return G.units.filter(function (u) {
            return u.at === w && !u.dead && foe(u.owner, h.owner);
          }).length;
        };
        lnd.sort(function (a, b) {
          return foeN(a) - foeN(b) || a - b;
        });
        opts = [lnd[0]];
        if (!said) {
          said = 1;
          log(
            F[h.owner].name +
              "\u2019s heroes are surrounded as they leave " +
              c.name +
              ", so they fight their way out into " +
              cells[lnd[0]].name +
              "! A battle will be fought there.",
          );
        }
      }
    }
    if (!opts.length) {
      var seen = {},
        q = [n];
      seen[n] = 1;
      for (var qi = 0; qi < q.length && !opts.length; qi++) {
        var lvl = [];
        cells[q[qi]].nb.forEach(function (w) {
          if (seen[w]) return;
          seen[w] = 1;
          var z = cells[w];
          if (!z || z.sea) return;
          if (safe(w)) lvl.push(w);
          if (!z.dungeon) q.push(w);
        });
        if (lvl.length) opts = lvl;
      }
    }
    var pref = opts
      .filter(function (w) {
        return cells[w].owner === h.owner;
      })
      .concat(
        opts.filter(function (w) {
          return cells[w].owner === 0;
        }),
        opts.filter(function (w) {
          return cells[w].owner !== h.owner && cells[w].owner !== 0;
        }),
      );
    if (pref.length) {
      h.at = pref[0];
      h.on = 0;
    }
  });
}
function dungeons(only) {
  cells.forEach(function (c, n) {
    if (!c.dungeon || (only !== undefined && n !== only)) return;
    var gs = G.units.filter(function (u) {
        return u.at === n && u.owner === 9 && !u.dead && !u.cd;
      }),
      hs = G.units.filter(function (u) {
        return u.at === n && !noSeat(u.owner) && !u.dead && !u.cd;
      });
    if (G.dd) {
      ddResolve(n, gs);
      return;
    }
    if (gs.length) {
      gs.forEach(function (u) {
        u.dice = u.full.slice();
        u.hp = u.dice.length;
      });
      return;
    }
    function exitHeroes() {
      dungeonExit(n, hs);
    }
    var wait = G.dRe && G.dRe[n],
      lk = G.dLK && G.dLK[n],
      /* every hero and guardian fell on the same turn: the kingdom that killed the last guardian still clears it */
      credit = !hs.length && !wait && lk && lk.t === G.turn ? lk.k : 0;
    if (G.dLK && G.dLK[n]) delete G.dLK[n];
    if (!hs.length && !credit) {
      if (wait) {
        spawnGuardians(n, wait);
        delete G.dRe[n];
      }
      return;
    }
    if (wait) {
      exitHeroes();
      if (
        !G.units.some(function (u) {
          return u.at === n && !noSeat(u.owner) && !u.dead;
        })
      ) {
        spawnGuardians(n, wait);
        delete G.dRe[n];
      }
      return;
    }
    var k = hs.length ? hs[0].owner : credit,
      tok = G.dTok[n] || 0,
      had = tok + 1,
      dtr = !!G.dtreas,
      gold = dtr ? 0 : (2 + 2 * had) * foDblTake(k) + (tHas(k, "dun5") ? 5 : 0),
      art = 0,
      tcard = null;
    /* you can hold one artifact at most, and none while one of your units is an elite */
    if (G.elites && !G.art[k] && !hasElite(k)) for (var i = 0; i < had && !art; i++) if (Math.random() * 6 >= 5) art++;
    var cm0 = dfxCardMark(k);
    G.gold[k] += gold;
    G.art[k] += art;
    G.dTok[n] = tok + 1;
    try {
      foClear(k, n, gold);
    } catch (e) {}
    if (dtr) {
      var T0 = ensureTr();
      if (T0.hand[k].length >= tmax(k)) tcard = "full";
      else if (!T0.pile[k].length) tcard = "empty";
      else {
        var te = tGain(k);
        tcard = te ? tName(te) : "empty";
      }
    }
    var msc = "";
    try {
      msc = mlDungeonCard(k);
    } catch (e) {}
    if (tHas(k, "dcap")) {
      (G.dcap = G.dcap || {})[n] = k;
    } else if (G.dcap) delete G.dcap[n];
    try {
      G.dfx = (G.dfx || []).filter(function (x) {
        return x.t >= G.turn - 1;
      });
      G.dfx.push({
        at: n,
        k: k,
        t: G.turn,
        s: (G.dfxn = (G.dfxn || 0) + 1),
        g: gold,
        a: art,
        c: dfxCardGet(cm0),
        tx:
          (dtr
            ? tcard && tcard !== "full" && tcard !== "empty"
              ? "\ud83c\udccf " + tcard
              : "No Treasure"
            : "+" + gold + "g") + (msc ? "  \ud83c\udccf +card" : "") + (art ? "  \u2728+" + art + " artifact" + (art === 1 ? "" : "s") : ""),
      });
    } catch (e) {}
    exitHeroes();
    (G.dCD = G.dCD || {})[n] = G.turn + 1;
    var trapped = G.units.some(function (u) {
      return u.at === n && !noSeat(u.owner) && !u.dead;
    });
    if (trapped) (G.dRe = G.dRe || {})[n] = tok + 2;
    else spawnGuardians(n, tok + 2);
    log(
      F[k].name +
        " clears " +
        c.name +
        ": " +
        (dtr
          ? tcard === "full"
            ? "its Treasure hand is full, so no Treasure"
            : tcard === "empty"
              ? "the Treasure pile is empty"
              : "gains the Treasure " + tcard
          : "+" + gold + " gold") +
        (art ? ", +" + art + (art === 1 ? " artifact" : " artifacts") : "") +
        (msc ? ", and draws " + msc : "") +
        (trapped
          ? ". Its heroes have nowhere to go, so its " + (tok + 2) + " guardians return once they leave."
          : ". It now holds " + (tok + 2) + " guardians."),
    );
  });
}
/* whose land a space is, in words (Corruption: 998-cr-map) */
function ownerTxt(n) {
  var c = cells[n];
  return F[c.owner].name + (c.own2 && F[c.own2] ? " and " + F[c.own2].name + " (shared)" : "");
}
function dungeonText(n) {
  var held = G && G.dcap && G.dcap[n] ? " Marked by " + F[G.dcap[n]].name + " (+1g per guardian each turn)." : "";
  return held + dungeonText0(n);
}
function dungeonText0(n) {
  var tok = G && G.dTok ? G.dTok[n] || 0 : 0,
    gs = G
      ? G.units.filter(function (u) {
          return u.at === n && u.owner === 9;
        })
      : [];
  return (
    " Only heroes can enter, and a dungeon can\u2019t be captured." +
    (G && G.dtreas ? " Clearing it gives a Treasure card." : "") +
    (G && G.milestone && G.turn <= 10 ? " Clearing it also draws a card." : "") +
    " Cleared " +
    tok +
    (tok === 1 ? " time" : " times") +
    (gs.length
      ? (gs.every(function (u) {
          return gSeen(u, acting);
        })
          ? ". Guarded by " +
            gs
              .map(function (u) {
                return (
                  "[" +
                  u.dice
                    .map(function (f) {
                      return "d" + f;
                    })
                    .join(" ") +
                  (typeof bsGk === "function" ? bsGk(u) : u.gk ? " \u00b7 " + gname(u.gk) : "") +
                  "]"
                );
              })
              .join(" ") +
            "."
          : ". Its " +
            gs.length +
            " guardian" +
            (gs.length === 1 ? " is" : "s are") +
            " hidden until a hero attacks.") + ""
      : G && G.dgc && G.dgc[n]
        ? ". Its " + G.dgc[n] + " guardian" + (G.dgc[n] === 1 ? " is" : "s are") + " hidden until a hero attacks."
        : ".") +
    (dClosed(n) ? " Sealed: heroes can\u2019t enter until turn " + (G.dCD[n] + 1) + "." : "")
  );
}
function conquest() {
  var cap = 0;
  dungeons();
  cells.forEach(function (c, n) {
    /* neutral guards (a conceded kingdom's units) hold their space: nobody claims it until they are beaten */
    if (
      !c.dungeon &&
      G.units.some(function (u) {
        return u.at === n && noSeat(u.owner) && !u.dead && !u.cd;
      })
    )
      return;
    if (crKeep(c, n)) return;
    var o = {};
    G.units.forEach(function (u) {
      if (u.at === n && !u.ag && !u.dead && !noSeat(u.owner)) o[u.owner] = 1;
    });
    var k = Object.keys(o).map(Number);
    /* Corruption: three or more teammates on free land, the first of them gets it */
    if (k.length > 2 && crOn()) k = [k[0]];
    if (k.length === 2 && allied(k[0], k[1]) && !c.dungeon && !(c.sea ? 0 : fatedAt(n))) {
      var was = c.own2 && ownC(c, k[0]) && ownC(c, k[1]);
      shareCell(c, k[0], k[1]);
      if (!was && !c.sea) {
        log(F[k[0]].name + " and " + F[k[1]].name + " share " + c.name + ".");
        cap++;
      }
    } else if (c.own2 && k.length === 1 && ownC(c, k[0]) && allied(c.owner, c.own2)) {
    } else if (c.sea) {
      /* a sea space stays captured: it only changes hands when exactly one kingdom has ships in it */
      var no = k.length === 1 ? k[0] : c.owner;
      if (k.length === 1 && (c.owner !== no || c.own2)) {
        c.owner = no;
        c.own2 = 0;
        c.shp = null;
      }
    } else if (!c.dungeon && k.length === 1 && (c.owner !== k[0] || c.own2) && !fatedAt(n)) {
      var ch = c.owner !== k[0];
      c.owner = k[0];
      c.own2 = 0;
      c.shp = null;
      if (ch) {
        log(F[k[0]].name + " captures " + c.name + ".");
        cap++;
        trackCap(k[0], n);
      }
    }
  });
  G.units.forEach(function (u) {
    if (u.dice) {
      u.dice = u.full.slice();
      u.hp = u.dice.length;
      return;
    }
    var d = def(u.def);
    /* a boss keeps its HP: it grows and heals in bossNewTurn */
    if ((typeof isBoss === "function" && isBoss(u)) || u.def === "firstguardian" || u.def === "cr-heart" || u.def === "cr-god") return;
    if (d && !hasSt(u,"Blighted") && !kw(u, "unstable"))
      u.hp = hasSt(u,"Frail")
        ? 1
        : (u.fhp ? foBaseHp(u) : chBaseHp(u, d)) + (u.tb || 0) + (u.xb && u.xbT === G.turn ? u.xb : 0);
  });
  if (!cap) log("No land spaces changed hands.");
}
function nextPhase() {
  if (!G) return;
  if (
    PH[G.ph] === "Combat" &&
    G.battles &&
    G.battles.some(function (b) {
      return !xDone(b) || b.rs;
    })
  ) {
    log(
      xc()
        ? "Every battle fights one round before moving on (or use Auto-resolve)."
        : "Resolve every battle before moving on, or use Auto-resolve.",
    );
    render();
    return;
  }
  G.ready = {};
  G.ph++;
  if (G.ph >= PH.length) {
    G.ph = 1;
    G.turn++;
    revertTransforms();
    expireSummons();
  }
  try {
    var fbt = G.fx && G.fx.bt;
    if (fbt && fbt.t === G.turn && PH[G.ph] === "Move" && !fbt.ann && !fbt.done) {
      fbt.ann = 1;
      G.cfxNext = null;
      annCard(fbt.k, "momentum-bullet-time", true);
      log("\u23f1 Bullet time! " + F[fbt.k].name + " moves first; nobody else can move until they end their move.");
    }
  } catch (e) {}
  var p = PH[G.ph];
  moveSel = {};
  reach = null;
  if (p === "Draw") drawPhase();
  if (p === "Move") {
    G.units.forEach(function (u) {
      var d = def(u.def);
      u.left = d
        ? Math.max(
            0,
            mvOf(u) -
              (hasSt(u, "Slowed") && !priClean(u) ? 1 : 0) -
              stormPen(u),
          )
        : 0;
      u.moved = false;
    });
    G.mvsnap = { t: G.turn, u: {} };
    G.units.forEach(function (u) {
      if (!u.dead) G.mvsnap.u[u.id] = [u.at, u.left, u.on || 0, hasSt(u, "Blinded") ? 1 : 0];
    });
    MVRECQ = 1;
  }
  if (p === "Combat") {
    runBetray();
    startBattles();
    log(
      G.battles.length
        ? "Battles at " +
            G.battles
              .map(function (x) {
                return cells[x.at].name;
              })
              .join(", ") +
            "."
        : "No battles this turn.",
    );
  }
  if (p === "Conquest") {
    conquest();
    winCheck("conquest");
  }
  if (p === "Recruit") {
    G.placed = {};
    runAmok();
  }
  if (p === "Income") {
    var cuS = cuSnap();
    seatKs().forEach(function (k) {
      var iv = income(k);
      if (ensureFx().crash === G.turn) iv = Math.floor(iv * 0.9);
      iv += cuIncome(cuS, k);
      G.fx.last[k] = iv;
      G.gold[k] += iv;
      if (G.fx.expd) G.fx.expd[k] = 0;
    });
    G.fx.incn = (G.fx.incn || 0) + 1;
    winCheck("end");
    log(
      "Income collected: " +
        actSeats()
          .map(function (k) {
            return F[k].name + " " + G.gold[k] + "g";
          })
          .join(", ") +
        ".",
    );
  }
  tSync();
  strandFix();
  sandGold();
  if (p === "Combat" && G.battles.length) showTab("zone");
  else if (p === "Move" || p === "Recruit") showTab("zone");
  autoSkip();
  render();
  save();
}
var bmsg = "";
function ppAt(k, z) {
  return G.units.filter(function (u) {
    return u.owner === k && u.at === z && !u.dead && !u.cd && !u.on && kw(u, "place pieces");
  });
}
function castlesOf(k) {
  return G.units.filter(function (u) {
    return u.owner === k && !u.dead && !u.cd && isCastle(u) && kw(u, "place pieces");
  });
}
function room(k, src, cs) {
  if (G.fx && G.fx.rd && G.fx.rd[k] === G.turn) return true;
  if (isCastle(src) && (cs.length === 1 || cells[src.at].cap === k)) return true;
  return (G.placed[src.id] || 0) < (tHas(k, "unlim") ? 10 : 5);
}
function placeCheck(d, k, z) {
  var zc = cells[z],
    sea = hasKw(d, "seaborne"),
    cs = castlesOf(k),
    r = { err: "", src: null, board: false };
  if (crCor(z)) {
    r.err = "Nobody can recruit on corrupted land. Clean it first.";
    return r;
  }
  if (d.id === "castle") {
    if (G.castleBought[k] >= 1 + (tHas(k, "castle2") ? 1 : 0))
      r.err =
        "Only " +
        (1 + (tHas(k, "castle2") ? 1 : 0)) +
        " castle" +
        (tHas(k, "castle2") ? "s" : "") +
        " can be bought per game.";
    else if (zc.sea || !ownC(zc, k)) r.err = "Castles go on a land space you own.";
    return r;
  }
  /* Rapid deployment: bought units go anywhere in your homeland this turn */
  if (!sea && !zc.sea && G.fx && G.fx.rd && G.fx.rd[k] === G.turn && zc.t === "home" + k && ownC(zc, k)) return r;
  var am = ambushAt(k, z);
  if (am && !sea && !zc.sea) return { err: "", src: null, board: false, amb: am };
  var cand;
  if (sea) {
    if (!zc.sea) {
      r.err = "Warships go on a sea space next to one of your castles.";
      return r;
    }
    if (
      G.units.some(function (u) {
        return u.at === z && !u.dead && !u.cd && foe(u.owner, k);
      })
    ) {
      r.err = "Enemy ships hold that sea space \u2014 pick another one.";
      return r;
    }
    cand = [];
    zc.nb.forEach(function (w) {
      ppAt(k, w).forEach(function (u) {
        if (isCastle(u)) cand.push(u);
      });
    });
  } else
    cand = ppAt(k, z).filter(function (u) {
      return !zc.sea || kw(u, "transportation");
    });
  cand = cand.filter(function (u) {
    return room(k, u, cs) && (!kw(u, "transportation") || isCastle(u) || freeCap(u) > 0);
  });
  cand.sort(function (a, b) {
    return (isCastle(b) ? 1 : 0) - (isCastle(a) ? 1 : 0);
  });
  if (cand.length) {
    r.src = cand[0];
    r.board = !isCastle(cand[0]) && kw(cand[0], "transportation");
    return r;
  }
  if (!cs.length && !sea && ownC(zc, k) && !zc.sea) return r;
  if (!cs.length && sea && ownC(zc, k)) return r;
  r.err = sea
    ? "That sea space isn\u2019t next to one of your castles with room left."
    : zc.sea
      ? "Select a sea space with your airship."
      : "Select a space with one of your castles (it may be full this turn).";
  return r;
}
function eliteFor(u) {
  return (
    roster().filter(function (x) {
      return x.elite && x.base && x.base === u.def;
    })[0] || null
  );
}
function hasElite(k) {
  return G.units.some(function (x) {
    var d = def(x.def);
    return x.owner === k && !x.dead && d && d.elite;
  });
}
function promoteCheck(u, k) {
  var el = eliteFor(u);
  if (!el) return "No elite version of this unit.";
  if (!G.elites) return "Elites are switched off for this game.";
  if (PH[G.ph] !== "Recruit") return "Promote units during the Recruit phase.";
  if (u.owner !== k) return "Not your unit.";
  if (hasElite(k)) return "You can only have one elite on the board.";
  if (G.gold[k] < RULES.promoGold) return "Needs " + RULES.promoGold + " gold.";
  if (G.art[k] < 1) return "Needs 1 artifact (earned in dungeons).";
  if (
    !castlesOf(k).some(function (c) {
      return c.at === u.at || (isSeaU(u) && adj(c.at, u.at));
    })
  )
    return "Must be at one of your castles.";
  return "";
}
function promote(id) {
  var err = perform({ a: "promote", uid: id });
  if (err) {
    bmsg = err;
    render();
  }
}
function doBuy(id, k, z) {
  var d = def(id);
  if (!d) return "Unknown unit.";
  var ph = PH[G.ph];
  if (ph !== "Recruit" && ph !== "Setup") return "Buy units in the Setup or Recruit phase.";
  if (!(z >= 0) || !cells[z]) return "Select a space to place the unit on.";
  if (G.gold[k] < priceFor(d, k)) return F[k].name + " can\u2019t afford a " + d.name + ".";
  var r = placeCheck(d, k, z);
  if (r.err) return r.err;
  G.gold[k] -= priceFor(d, k);
  usePrice(d, k);
  var u = addUnit(id, k, z);
  u.bt = G.turn;
  if (!r.amb) {
    /* the recruit animation and sound play once per entry (979) */
    G.fx = G.fx || {};
    G.fx.rcq = (G.fx.rcq || []).concat([{ id: G.nid++, at: z, def: id, o: k }]).slice(-30);
  }
  if (r.amb) {
    u.hid = true;
    u.hidx = 1;
    r.amb.bn = (r.amb.bt === G.turn ? r.amb.bn : 0) + 1;
    r.amb.bt = G.turn;
  }
  if (id === "castle") G.castleBought[k]++;
  if (r.src) {
    G.placed[r.src.id] = (G.placed[r.src.id] || 0) + 1;
    if (r.board) u.on = r.src.id;
  }
  (r.amb
    ? function (x) {
        plog(k, x);
      }
    : log)(
    F[k].name +
      " buys a " +
      (r.amb ? "hidden " : "") +
      d.name +
      " at " +
      cells[z].name +
      (r.board ? " (aboard)" : "") +
      ".",
  );
  return "";
}
function autoSpot(id, k) {
  var d = def(id),
    cs = castlesOf(k);
  if (!d || id === "castle" || cs.length !== 1) return -1;
  var c0 = cs[0].at;
  if (hasKw(d, "seaborne")) {
    var sp = cells[c0].nb.filter(function (w) {
      return cells[w].sea && !placeCheck(d, k, w).err;
    });
    return sp.length ? sp[0] : -1;
  }
  return c0;
}
function buy(id) {
  if (!G) return;
  var at = sel,
    d = def(id);
  if (id !== "castle" && (at < 0 || placeCheck(d, acting, at).err)) {
    var au = autoSpot(id, acting);
    if (au >= 0) at = au;
  }
  if (at < 0) {
    bmsg = "Select a space to place the unit on.";
    render();
    return;
  }
  var err = BATCH > 1 && id !== "castle" ? perform({ a: "buyN", def: id, at: at, n: BATCH }) : perform({ a: "buy", def: id, at: at });
  bmsg = err || "";
  if (err) render();
}
function renderTurn() {
  var P = document.getElementById("phases");
  P.innerHTML = "";
  var sbm = document.getElementById("sbmenu");
  if (sbm) sbm.hidden = !G.sandbox;
  var sbt = document.getElementById("sbphw");
  if (G.sandbox) {
    if (!sbt) {
      sbt = document.createElement("label");
      sbt.id = "sbphw";
      sbt.className = "sbphw";
      sbt.title =
        "Turn phases on to play through Draw, Move, Combat and so on in order; turn them off to do anything at any time";
      sbt.innerHTML = '<input type="checkbox" id="sbph"> Phases';
      P.parentNode.insertBefore(sbt, P.nextSibling);
      sbt.querySelector("input").addEventListener("change", function (e) {
        if (!G || !G.sandbox) return;
        G.sbph = !!e.target.checked;
        if (G.sbph) {
          if (!G.ph) G.ph = 1;
          log("Sandbox: phases on. Use Next to move through the turn.");
        } else {
          G.ph = SBPH;
          G.ready = {};
          sandboxTick();
          log("Sandbox: phases off. Do anything at any time.");
        }
        render();
        save();
      });
    }
    sbt.hidden = false;
    sbt.querySelector("input").checked = !!G.sbph;
  } else if (sbt) sbt.hidden = true;
  P.hidden = !!sbFree();
  PH.forEach(function (p, i) {
    if (i === 0 || sbFree()) return;
    var e = document.createElement("span");
    e.className = "ph" + (i === G.ph ? " on" : "");
    e.textContent = p;
    P.appendChild(e);
  });
  document.getElementById("tt").textContent = G.sandbox
    ? "Sandbox"
    : G.win && G.win.over
      ? "Game over"
      : G.ph === 0
        ? "Setup"
        : "Turn " + G.turn;
  nextLabel();
  var PHH = {
      Setup: "Buy your starting units under Recruit.",
      Draw: "Event cards are drawn. Play any Draw Event cards, then press Next. You can discard Event cards at any time.",
      Move: "Drag a unit token onto a highlighted space to move it. Click a space first to choose how many go.",
      Combat:
        "Plan: play Event cards, reinforce or retreat, then lock in. Strike: every battle plays out combat round by combat round. After each combat round you can retreat or fight on.",
      Conquest: "Spaces holding only your units become yours.",
      Recruit: "Select one of your castles and buy units. Promote elites here too.",
      Income: "Gold has been collected. Press Next to start the next turn.",
    },
    phh = document.getElementById("phelp");
  if (phh)
    phh.textContent = sbFree()
      ? "No turns: move, fight, buy and play any card whenever you like."
      : G.win && G.win.over
        ? ""
        : (PH[G.ph] === "Recruit" && crGpMe() ? "Pick minions under Recruit, and the god’s next attack." : PHH[PH[G.ph]]) || "";
  document.getElementById("eliteopt").textContent = "Elites: " + (G.elites ? "on" : "off");
  var ovb = document.getElementById("ovbtn");
  if (ovb) ovb.hidden = !G.intro || !!G.sandbox;
  document.getElementById("actsel").value = String(acting === CRS ? 100 + crMe() : acting);
  document.getElementById("actdot").style.borderColor = F[acting].c;
  var hud = document.getElementById("hud");
  hud.innerHTML = "";
  actSeats().forEach(function (k) {
    var c = document.createElement("span");
    c.className = "chip2" + (k === acting ? " on" : "");
    c.title = F[k].name + ": " + G.gold[k] + " gold, +" + income(k) + " income per turn";
    var d = document.createElement("span");
    d.className = "dot";
    d.style.borderColor = F[k].c;
    c.appendChild(d);
    c.appendChild(document.createTextNode(G.sandbox ? "∞" : G.gold[k] + "g"));
    var ic = mk("small", "+" + income(k), "inc");
    c.appendChild(ic);
    if (G.art && G.art[k]) {
      var ai = mk("span", "\u2728", "art");
      ai.title = F[k].name + " holds an artifact";
      c.appendChild(ai);
      c.title += " \u00b7 holds an artifact";
    }
    if (G.ready && G.ready[k]) {
      c.classList.add("locked");
      if (!(LOCKSEEN[G.turn + "|" + G.ph] || {})[k]) {
        (LOCKSEEN[G.turn + "|" + G.ph] = LOCKSEEN[G.turn + "|" + G.ph] || {})[k] = 1;
        c.classList.add("lockin");
      }
      var lk = mk("span", "\ud83d\udd12", "lk");
      lk.title = F[k].name + " is locked in for the next phase";
      c.appendChild(lk);
    }
    if (NET.seats[k]) c.title += " \u00b7 " + NET.seats[k].n;
    hud.appendChild(c);
  });
}
function moveOn() {
  if (PH[G.ph] === "Move") return true;
  var W = !!(G.bs && TROPHY && tpWingsHeld());
  return (
    G.units.some(function (u) {
      return (u.fl === G.turn && (u.flp === undefined || u.flp === G.ph) && u.left > 0 && !u.dead) || (W && tpWingsU(u));
    })
  );
}
function movable(u) {
  return moveOn() && (PH[G.ph] === "Move" || u.fl === G.turn || tpWingsU(u)) && u.owner === acting && u.left > 0 && !u.dead;
}
var upOpen = false,
  upSel = -2,
  upPos = null,
  upDrag = null;
function unitTip(d, anchor) {
  var t = document.getElementById("utip");
  if (typeof d === "function") d = d();
  if (!t || !d) return;
  /* out of .app, so that the phone buttons (children of the body) never lie on top of it */
  if (t.parentNode !== document.body) document.body.appendChild(t);
  if (DSP.on && !t.dataset.dlk) dspRoot(t);
  t.innerHTML = "";
  t.classList.remove("tall");
  t.classList.toggle("wide", !!d.rwd);
  var h3 = mk("h3", (d.icon || "\u2694\ufe0f") + " " + d.name + (d.elite ? " \u2605" : ""));
  t.appendChild(h3);
  var bd = d.elite && d.base ? def(d.base) : null;
  t.appendChild(mk("div", (d.role || "") + (bd ? " \u00b7 elite " + bd.name : ""), "role"));
  uRoleLines(t, d);
  var st = mk("div", null, "tst");
  [
    ["Lvl", d.lvl],
    ["HP", d.hp],
    ["Cost", d.cost],
    ["Move", d.move],
    ["Dmg", d.dmg],
  ].forEach(function (r) {
    var c = mk("div");
    c.appendChild(r[0] === "Dmg" ? dzIcons(mk("b"), r[1]) : mk("b", String(r[1])));
    c.appendChild(mk("span", r[0]));
    st.appendChild(c);
  });
  t.appendChild(st);
  if (d.wb) bossTipBlock(t, "btwb", "Worldbound", d.wb);
  (d.kw || []).forEach(function (k) {
    if (/^durable$/i.test(k.n)) return;
    var p = mk("p", null, "kwl");
    var kb = mk("b", (KWICON[k.n.toLowerCase()] ? KWICON[k.n.toLowerCase()] + " " : "") + k.n);
    kb.className = "gterm";
    kb.dataset.term = k.n;
    p.appendChild(kb);
    if (k.src) p.appendChild(mk("em", " (" + k.src + ")", "tsrc"));
    p.appendChild(mk("span", k.d ? ": " + k.d : ""));
    t.appendChild(p);
  });
  (d.inf || []).forEach(function (x) {
    var p = mk("p", null, "kwl");
    p.appendChild(mk("b", x.ic + " " + x.n));
    p.appendChild(mk("span", ": " + x.t));
    t.appendChild(p);
  });
  if (d.rwd) bossTipBlock(t, "btrw", "Reward", d.rwd);
  t.hidden = false;
  t.scrollTop = 0;
  if (t.offsetHeight > innerHeight - 16) t.classList.add("tall");
  var r = anchor.getBoundingClientRect(),
    w = t.offsetWidth,
    hh = t.offsetHeight,
    x = r.left - w - 8,
    y = r.top + r.height / 2 - hh / 2;
  if (x < 8) {
    x = Math.min(r.left, innerWidth - w - 8);
    y = r.bottom + 8;
  }
  if (y + hh > innerHeight - 8) y = innerHeight - hh - 8;
  if (y < 8) y = 8;
  t.style.left = Math.max(8, x) + "px";
  t.style.top = y + "px";
}
function cardTip(c, anchor) {
  var t = document.getElementById("utip");
  if (!t || !c) return;
  t.innerHTML = "";
  t.classList.remove("tall", "wide");
  var dd = deckById(c.deck);
  t.appendChild(mk("h3", c.name));
  t.appendChild(
    mk(
      "div",
      (c.phase || "Any") +
        " phase" +
        (dd ? " \u00b7 " + dd.name : "") +
        ((c.amount || 1) > 1 ? " \u00b7 \u00d7" + c.amount : ""),
      "role",
    ),
  );
  var p = mk("p", c.text, "kwl");
  p.style.marginTop = "6px";
  t.appendChild(p);
  t.hidden = false;
  var r = anchor.getBoundingClientRect(),
    w = t.offsetWidth,
    hh = t.offsetHeight,
    x = r.left - w - 8,
    y = r.top + r.height / 2 - hh / 2;
  if (x < 8) {
    x = Math.min(r.left, innerWidth - w - 8);
    y = r.bottom + 8;
  }
  if (y + hh > innerHeight - 8) y = innerHeight - hh - 8;
  if (y < 8) y = 8;
  t.style.left = Math.max(8, x) + "px";
  t.style.top = y + "px";
}
(function () {
  var cur = null;
  document.addEventListener("mouseover", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("[data-card]") : null;
    if (a && a.closest(".hcard,#handbar,#pickbar")) a = null;
    if (a === cur) return;
    cur = a;
    if (!a) {
      hideTip();
      return;
    }
    if (window.matchMedia && !window.matchMedia("(hover:hover)").matches) return;
    var c = cardById(a.getAttribute("data-card"));
    if (c) cardTip(c, a);
  });
})();
function hideTip() {
  var t = document.getElementById("utip");
  if (t) t.hidden = true;
}
function tipOn(el, d) {
  if (!d) return;
  el.__tip = d; /* press and hold on a touch screen (998-unit-roles) */
  if (window.matchMedia && !window.matchMedia("(hover:hover)").matches) return;
  el.addEventListener("mouseenter", function () {
    unitTip(d, el);
  });
  el.addEventListener("focus", function () {
    unitTip(d, el);
  });
  el.addEventListener("mouseleave", hideTip);
  el.addEventListener("blur", hideTip);
}
function positionPop() {
  var P = document.getElementById("upop");
  if (!P) return;
  var us =
    G && sel >= 0
      ? G.units.filter(function (u) {
          return u.at === sel && !u.dead && !hidU(u);
        })
      : [];
  if (!upOpen || (!us.length && !spaceFx(sel).length) || (fxSt && fxSt.pick) || (UI && UI.screen !== "game")) {
    P.hidden = true;
    return;
  }
  document.getElementById("upn").textContent = cells[sel].name || "Units here";
  P.hidden = false;
  if (sel !== upSel) {
    upSel = sel;
    upPos = null;
  }
  if (matchMedia("(max-width:820px)").matches) {
    P.style.left = "";
    P.style.top = "";
    return;
  }
  var wrap = P.parentNode,
    wr = wrap.getBoundingClientRect(),
    mp = document.getElementById("map"),
    x,
    y;
  if (upPos) {
    x = upPos.x;
    y = upPos.y;
  } else {
    try {
      var pt = mp.createSVGPoint();
      pt.x = cells[sel].p[0];
      pt.y = cells[sel].p[1];
      var sp = pt.matrixTransform(mp.getScreenCTM());
      x = sp.x - wr.left + 30;
      y = sp.y - wr.top - 40;
      if (x + P.offsetWidth > wr.width - 8) x = sp.x - wr.left - 30 - P.offsetWidth;
    } catch (e) {
      x = 12;
      y = 12;
    }
  }
  x = Math.max(4, Math.min(x, wr.width - P.offsetWidth - 4));
  y = Math.max(4, Math.min(y, wr.height - P.offsetHeight - 4));
  P.style.left = x + "px";
  P.style.top = y + "px";
}
function closePop() {
  upOpen = false;
  positionPop();
}
function initPop() {
  var P = document.getElementById("upop"),
    H = document.getElementById("uphead");
  if (!P || !H) return;
  document.getElementById("upx").addEventListener("click", closePop);
  H.addEventListener("pointerdown", function (e) {
    if (e.target.closest("button") || matchMedia("(max-width:820px)").matches) return;
    var pr = P.getBoundingClientRect();
    upDrag = { dx: e.clientX - pr.left, dy: e.clientY - pr.top };
    H.style.cursor = "grabbing";
    try {
      H.setPointerCapture(e.pointerId);
    } catch (x) {}
  });
  H.addEventListener("pointermove", function (e) {
    if (!upDrag) return;
    var wr = P.parentNode.getBoundingClientRect(),
      x = Math.max(4, Math.min(e.clientX - wr.left - upDrag.dx, wr.width - P.offsetWidth - 4)),
      y = Math.max(4, Math.min(e.clientY - wr.top - upDrag.dy, wr.height - P.offsetHeight - 4));
    upPos = { x: x, y: y };
    P.style.left = x + "px";
    P.style.top = y + "px";
  });
  function end() {
    upDrag = null;
    H.style.cursor = "";
  }
  H.addEventListener("pointerup", end);
  H.addEventListener("pointercancel", end);
  window.addEventListener("resize", positionPop);
}
function renderUnits() {
  _renderUnits();
  positionPop();
}
function aoeSrc() {
  var out = [];
  if (!G) return out;
  G.units.forEach(function (u) {
    if (u.dead || u.cd || noSeat(u.owner) || hidU(u) || fogged(u.at) || !cells[u.at]) return;
    var d = def(u.def),
      nm = d ? d.name : u.def;
    if (kw(u, "storm surge") || hasSt(u,"Granted: Storm surge"))
      out.push({
        o: u.owner,
        src: u,
        ic: "🌪️",
        n: "Storm surge range",
        mid: u.at /* only drawn: nothing happens in the unit's own space */,
        cells: cells[u.at].nb.filter(function (w) {
          return cells[w] && !!cells[w].sea === !!cells[u.at].sea && !cells[w].dungeon;
        }),
        tx:
          "Enemy units that move into this space from outside the range are attacked by " +
          F[u.owner].name +
          "’s " +
          nm +
          ".",
      });
    if (hasKw(d, "the maelstrom"))
      (typeof maelAnch === "function" ? maelAnch(u) : [u.at]).forEach(function (a) {
        out.push({
          o: u.owner,
          src: u,
          ic: "🌀",
          n: "Maelstrom range",
          mid: a,
          cells: cells[a].nb.filter(function (w) {
            return cells[w] && !!cells[w].sea === !!cells[a].sea && !cells[w].dungeon;
          }),
          tx:
            "Enemy units here are Silenced, and each enemy unit that moves within or into this range is attacked by " +
            F[u.owner].name +
            "’s " +
            nm +
            (a !== u.at ? ". The range lingers here for the rest of this turn and all of next turn." : "."),
        });
      });
  });
  return out;
}
/* the outlines stay as they are while the ranges are the same (AOEK = which spaces, whose, on which map) */
var AOEK = { k: null, g: null };
function drawAoe(ov) {
  if (!G || (UI && UI.screen !== "game")) return;
  var seen = {},
    want = [];
  aoeSrc().forEach(function (a) {
    a.cells.concat(a.mid).forEach(function (n) {
      if (fogged(n)) return;
      var key = n + "|" + a.o;
      if (seen[key]) return;
      seen[key] = 1;
      want.push([n, F[a.o].c]);
    });
  });
  if (!want.length) return;
  var sig = want.join(";");
  if (AOEK.g && AOEK.k === sig && AOEK.c === cells) return void ov.appendChild(AOEK.g);
  AOEK = { k: sig, c: cells, g: el("g", {}, ov) };
  want.forEach(function (w) {
    el(
      "path",
      {
        d: cells[w[0]].d,
        class: "aoe",
        style: "fill:" + w[1] + ";fill-opacity:.3;stroke:" + w[1] + ";stroke-opacity:.55;stroke-width:2;stroke-dasharray:6 5",
      },
      AOEK.g,
    );
  });
}
function spaceFx(n) {
  var out = [];
  if (!G || n < 0) return out;
  aoeSrc().forEach(function (a) {
    if (a.cells.indexOf(n) < 0 || fogged(n)) return;
    if (
      out.some(function (x) {
        return x.n === a.n && x.o === a.o;
      })
    )
      return;
    out.push({ ic: a.ic, n: a.n, o: a.o, tx: a.tx });
  });
  (G.traps || []).forEach(function (t) {
    if (t.at !== n || (t.hid && t.o !== acting && !shownTo(t, acting))) return;
    var cid = Object.keys(TRAPT).filter(function (id) {
        return TRAPT[id].t === t.t;
      })[0],
      tt = TRAPT[cid] || {},
      c = cid && cardById(cid);
    out.push({
      ic: tt.ic || "⚠️",
      n: (tt.n || t.t) + " trap",
      o: t.o,
      tx: (t.hid ? "Hidden from enemies. " : "") + (c ? c.text : ""),
    });
  });
  [
    ["gas", "☣️", "Noxious gas", "Enemy units that move through this space have their move score reduced by 1."],
    ["rot", "🦠", "Miasma", "Enemy units that move through this space get -1 to their next attack roll (d6 rolls excepted)."],
  ].forEach(function (m) {
    ((G.fx && G.fx[m[0]]) || []).forEach(function (x) {
      if (x.at !== n || G.turn < x.t || G.turn > x.t + 2 || fogged(n)) return;
      var left = x.t + 2 - G.turn + 1;
      out.push({
        ic: m[1],
        n: m[2] + " mark",
        o: x.o,
        tx: m[3] + " Lasts " + left + " more turn" + (left === 1 ? "" : "s") + ".",
      });
    });
  });
  return out;
}
function trapRows(L) {
  var fx = spaceFx(sel);
  if (!fx.length) return;
  var h = mk("div", "Traps, marks and ranges", "hint");
  h.style.cssText = "margin:8px 0 2px;color:var(--gold)";
  L.appendChild(h);
  fx.forEach(function (f) {
    var tr = mk("div", null, "urow");
    tr.style.alignItems = "flex-start";
    var dot = mk("span");
    dot.className = "dot";
    dot.style.borderColor = F[f.o] ? F[f.o].c : "#888";
    dot.style.marginTop = "5px";
    tr.appendChild(dot);
    var bx = mk("div");
    bx.style.flex = "1";
    bx.appendChild(mk("b", f.ic + " " + f.n));
    bx.appendChild(mk("div", f.tx, "hint"));
    tr.appendChild(bx);
    L.appendChild(tr);
  });
}
function _renderUnits() {
  var L = document.getElementById("ulistz"),
    hn = document.getElementById("uhint");
  L.innerHTML = "";
  hn.textContent = "";
  if (sel < 0) {
    hn.textContent = "Select a space to see its units.";
    return;
  }
  var us = G.units.filter(function (u) {
      return u.at === sel && !u.dead && !hidU(u);
    }),
    mv = moveOn();
  if (!us.length) {
    hn.textContent = spaceFx(sel).length ? "" : "No units here.";
    trapRows(L);
    return;
  }
  var mine = us.filter(movable);
  if (mine.length) {
    var tb = mk("div", null, "row");
    tb.style.marginBottom = "6px";
    var sa = mk("button", "Select all"),
      cl = mk("button", "Clear");
    sa.type = cl.type = "button";
    sa.dataset.k = "all"; /* its key is shown on it (998-shortcuts) */
    sa.addEventListener("click", function () {
      mine.forEach(function (u) {
        moveSel[u.id] = true;
      });
      render();
    });
    cl.addEventListener("click", function () {
      moveSel = {};
      render();
    });
    var hf = mk("button", "50%");
    hf.type = "button";
    hf.title = "Select half of each group (rounded up)";
    hf.addEventListener("click", function () {
      var gg = {};
      mine.forEach(function (u) {
        delete moveSel[u.id];
        var k = [u.def, u.hp, u.on || 0, mv ? u.left : 0].join("|");
        (gg[k] = gg[k] || []).push(u);
      });
      Object.keys(gg).forEach(function (k) {
        var a = gg[k],
          n = Math.ceil(a.length / 2);
        for (var i = 0; i < n; i++) moveSel[a[i].id] = true;
      });
      render();
    });
    tb.classList.add("ubrow");
    tb.appendChild(sa);
    var cq = null;
    if (mv) {
      cq = mk("button", "Conquer");
      cq.type = "button";
      cq.title = "Spread the selected units out to fill every neutral or empty enemy space they can reach";
      cq.className = "cqbar";
      cq.dataset.k = "conq";
      cq.addEventListener("click", function () {
        conquerMove();
      });
    }
    tb.appendChild(hf);
    tb.appendChild(cl);
    L.appendChild(tb);
    if (cq) {
      var cqr = mk("div", null, "cqrow"),
        spb = mk("button", "Spread");
      spb.type = "button";
      spb.className = "cqbar" + (SPREADON ? " on" : "");
      spb.dataset.k = "spr";
      spb.title = "Pick spaces the selected units can reach and spread them evenly between them";
      spb.addEventListener("click", function () {
        spreadToggle();
      });
      cqr.appendChild(cq);
      cqr.appendChild(spb);
      L.appendChild(cqr);
      if (SPREADON) {
        var spr = mk("div", null, "spreadrow");
        spr.appendChild(mk("span", spreadLine(), "hint2"));
        var sgo = mk("button", "Go"),
          scn = mk("button", "Cancel");
        sgo.type = scn.type = "button";
        sgo.addEventListener("click", function () {
          spreadMove();
        });
        scn.addEventListener("click", function () {
          spreadOff();
          render();
        });
        spr.appendChild(sgo);
        spr.appendChild(scn);
        L.appendChild(spr);
      }
    }
    var brw = mk("div", null, "batchrow");
    brw.appendChild(mk("span", "+ and \u2212 change by", "hint2"));
    brw.appendChild(batchCtl());
    L.appendChild(brw);
    hn.textContent =
      "Pick units with + and \u2212, or click a unit icon on the map, then drag them onto a blue space to move them.";
  }
  var groups = [],
    gi = {};
  us.forEach(function (u) {
    var k = [
        u.owner,
        u.def,
        u.hp,
        u.on || 0,
        (u.tmp || []).join("+"),
        (u.fkw || []).join("+"),
        typeof foOn === "function"
          ? foOn(u)
              .map(function (a) {
                return a.c;
              })
              .join("+")
          : "",
        mv ? u.left : 0,
        unitBadges(u, acting)
          .map(function (x) {
            return x.t;
          })
          .join(","),
      ].join("|"),
      g = gi[k];
    if (!g) {
      g = gi[k] = { u0: u, us: [], o: u.owner };
      groups.push(g);
    }
    g.us.push(u);
  });
  groups.sort(function (a, b) {
    return (b.o === acting) - (a.o === acting) || a.o - b.o;
  });
  groups.forEach(function (g) {
    var u = g.u0,
      d = def(u.def),
      row = mk("div", null, "urow"),
      mvb = g.us.filter(movable),
      nsel = mvb.filter(function (x) {
        return moveSel[x.id];
      }).length;
    var dot = mk("span");
    dot.className = "dot";
    dot.style.borderColor = F[u.owner].c;
    row.appendChild(dot);
    var cp = capOf(d),
      txt =
        icon(u) +
        " " +
        (u.dice ? guardName(u.owner) : d ? d.name : u.def) +
        (g.us.length > 1 ? " \u00d7" + g.us.length : "") +
        (u.dice
          ? " \u00b7 dice " +
            u.dice
              .map(function (f) {
                return "d" + f;
              })
              .join(", ") +
            (typeof bsGk === "function" ? bsGk(u) : u.gk ? " \u00b7 " + gname(u.gk) : "")
          : maxHp(u) <= 1
            ? ""
            : " \u00b7 " + u.hp + "/" + maxHp(u) + " HP") +
        (mv && u.owner === acting ? " \u00b7 " + u.left + " move left" : "") +
        (cp && !noSeat(u.owner) ? " \u00b7 carrying " + carriedBy(u.id).length + (cp < 99 ? "/" + cp : "") : "");
    var t = mk("span", txt);
    t.style.flex = "1";
    if (!u.dice)
      badgeEls(u, acting).forEach(function (be) {
        t.appendChild(document.createTextNode(" "));
        t.appendChild(be);
      });
    if (d && !u.dice) {
      t.tabIndex = 0;
      /* worked out when the popup opens */
      tipOn(t, function () {
        return uTipDef(u, typeof bossTipDef === "function" ? bossTipDef(u, typeof chTipDef === "function" ? chTipDef(u, typeof abTipDef === "function" ? abTipDef(u, typeof ascTipDef === "function" ? ascTipDef(u, d) : d) : d) : d) : d);
      });
    }
    row.appendChild(t);
    if (!u.dice && typeof statusRow === "function") {
      var sr = statusRow(u, acting);
      if (sr) t.appendChild(sr);
    }
    if (mvb.length) {
      var st = mk("span", null, "stk"),
        dec = mk("button", "\u2212"),
        inc = mk("button", "+"),
        lb = mk("span", null, "selamt"),
        ai = document.createElement("input");
      ai.type = "text";
      ai.inputMode = "numeric";
      ai.className = "selnum";
      ai.value = String(nsel);
      ai.size = 3;
      ai.setAttribute("aria-label", "How many to select");
      ai.addEventListener("focus", function () {
        ai.select();
      });
      ai.addEventListener("keydown", function (e) {
        e.stopPropagation();
        if (e.key === "Enter") ai.blur();
        else if (e.key === "Escape") {
          ai.value = String(nsel);
          ai.blur();
        }
      });
      ai.addEventListener("change", function () {
        var want = Math.max(0, Math.min(mvb.length, parseInt(ai.value, 10) || 0));
        mvb.forEach(function (x, i) {
          if (i < want) moveSel[x.id] = true;
          else delete moveSel[x.id];
        });
        render();
      });
      lb.appendChild(ai);
      lb.appendChild(document.createTextNode("/" + mvb.length));
      dec.type = inc.type = "button";
      dec.setAttribute("aria-label", "Fewer");
      inc.setAttribute("aria-label", "More");
      dec.addEventListener("click", function () {
        var nb = BATCH;
        for (var i = mvb.length - 1; i >= 0 && nb > 0; i--)
          if (moveSel[mvb[i].id]) {
            delete moveSel[mvb[i].id];
            nb--;
          }
        render();
      });
      inc.addEventListener("click", function () {
        var nb = BATCH;
        for (var i = 0; i < mvb.length && nb > 0; i++)
          if (!moveSel[mvb[i].id]) {
            moveSel[mvb[i].id] = true;
            nb--;
          }
        render();
      });
      st.appendChild(dec);
      st.appendChild(lb);
      st.appendChild(inc);
      row.appendChild(st);
    }
    L.appendChild(row);
  });
  trapRows(L);
}
function renderBuy() {
  var B = document.getElementById("buy"),
    bh = document.getElementById("bhint");
  B.innerHTML = "";
  var ph = PH[G.ph],
    can = ph === "Recruit" || ph === "Setup",
    bx = document.getElementById("buybox"),
    bk = G.turn + ":" + G.ph;
  if (bx && renderBuy.k !== bk) {
    renderBuy.k = bk;
    bx.open = can;
  }
  var bs = document.getElementById("bsumh");
  if (bs) bs.textContent = can ? "Buy units" : "View units";
  var oc = castlesOf(acting);
  bh.textContent = can
    ? bmsg ||
      F[acting].name +
        " has " +
        G.gold[acting] +
        " gold. " +
        (oc.length === 1
          ? "Units you buy go straight to your castle at " + cells[oc[0].at].name + "."
          : "Select a castle space, then buy.")
    : "Units can be bought in the Setup and Recruit phases." +
      (window.matchMedia && window.matchMedia("(hover:hover)").matches ? " Hover a unit to see what it does." : "");
  roster()
    .filter(function (d) {
      return d.cost > 0 && !d.elite && d.id !== "castle";
    })
    .forEach(function (d) {
      var b = document.createElement("button");
      b.type = "button";
      var bq = can && BATCH > 1 && d.id !== "castle" ? batchQuote(d, acting, BATCH) : null;
      b.textContent =
        (d.icon || "\u2694\ufe0f") +
        " " +
        d.name +
        (bq && bq.n > 0 ? " \u00d7" + bq.n : "") +
        " \u00b7 \u2764" +
        d.hp +
        " \u00b7 " +
        (bq && bq.n > 0 ? bq.gold : priceFor(d, acting)) +
        "g" +
        (d.elite ? " + \u2728" : "");
      if (d.elite) b.textContent = "\u2605 " + b.textContent;
      var eerr = d.elite && can ? eliteBuyErr(d, acting) : "";
      var off = !can || G.gold[acting] < priceFor(d, acting) || !!eerr;
      b.setAttribute("aria-disabled", String(off));
      if (off) b.className = "dis";
      b.addEventListener("click", function () {
        hideTip();
        if (off) {
          bmsg = can ? eerr || F[acting].name + " can\u2019t afford a " + d.name + "." : "";
          render();
          return;
        }
        buy(d.id);
      });
      tipOn(b, uTipBuy(d));
      B.appendChild(b);
    });
}
function maxHp(u) {
  if (hasSt(u,"Frail")) return 1;
  var d = def(u.def);
  return (u.mhp || (d ? d.hp : 1)) + (u.tb || 0);
}
function icon(u) {
  var d = def(u.def);
  if (d && d.elite && d.base) {
    var b = def(d.base);
    if (b && b.icon) return b.icon;
  }
  return d && d.icon ? d.icon : "\u2694\ufe0f";
}
/* modifier keys of the click that is being handled (set by the token's click / right-click handler) */
var TOKMOD = null;
/* how many units of a stack of len a click picks: right = one more than now, Shift = half, Shift+right = all but one;
   cur is how many are selected now (clicking the same thing again clears it). Plain drags pass cur = -1. */
function stackCount(len, md, cur) {
  var n = md.right && md.shift ? Math.max(1, len - 1) : md.shift ? Math.ceil(len / 2) : Math.min(len, Math.max(0, cur) + 1);
  if (md.shift && cur === n) return 0;
  return n;
}
/* the Wizard that is blazing (Blaze of Glory) is its own stack on the map: a click on either stack picks only that stack's units */
var TOKBZ = 0,
  TOKHD = 0;
function bzOk(u) {
  return (!TOKBZ || (TOKBZ === 1) === (hasSt(u,"Primed"))) && (!TOKHD || (TOKHD === 1) === !!autoHid(u));
}
function tokClick(at, o, did) {
  if (!G || Date.now() - NOCLICK < 400) return;
  if (RTSEL) {
    if (rtPick(at)) return;
    rtCancel();
    return;
  }
  if (fxSt && fxPickCell(at)) return;
  if (moveOn() && o === acting) {
    if (sel !== at && !(TOKMOD && TOKMOD.ctrl)) moveSel = {};
    sel = at;
    upOpen = true;
    var us = G.units.filter(function (u) {
      return u.at === at && u.owner === acting && u.def === did && u.left > 0 && !u.dead && !u.on && !planLocked(u) && bzOk(u);
    });
    if (!us.length)
      us = G.units.filter(function (u) {
        return u.at === at && u.owner === acting && u.def === did && u.left > 0 && !u.dead && bzOk(u);
      });
    var md = TOKMOD || {};
    TOKMOD = null;
    if (md.right || md.shift) {
      /* right click = one more; Shift = half; Shift + right = all but one (a repeat of the same click clears it) */
      var cur = us.filter(function (u) {
          return moveSel[u.id];
        }).length,
        want = stackCount(us.length, md, cur);
      us.forEach(function (u) {
        delete moveSel[u.id];
      });
      us.slice(0, want).forEach(function (u) {
        moveSel[u.id] = true;
      });
    } else {
      var all =
        us.length &&
        us.every(function (u) {
          return moveSel[u.id];
        });
      us.forEach(function (u) {
        if (all) delete moveSel[u.id];
        else moveSel[u.id] = true;
      });
    }
    showTab("zone");
    render();
    return;
  }
  select(at);
}
