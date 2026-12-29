/* ===== Capitals: how a town grows, the ships in its harbour, scenery of the homelands. Castles, houses and walls are drawn in 998-castle-look.js ===== */
/* sails of the ships beside a capital, per style */
var CITYSAIL = {
  dead: "#2b2a30",
  thorn: "#cdb78a",
  blood: "#5a0c10",
  gold: "#f4e2a6",
  wind: "#f3f1ea",
  fate: "#ffffff",
  star: "#e9e2ff",
  rock: "#c9c2b4",
  forge: "#4a4440",
  ember: "#3a2a24",
  frost: "#d6f2ff",
  haze: "#9c8cc8",
  mist: "#bfb0e6",
  beast: "#d9c6a0",
  chord: "#fff0c8",
  eclipse: "#c8d2ff",
  oath: "#fff6cf",
  pact: "#e8a0ff",
  arcana: "#aab0ff",
};
function cityHex(c) {
  if (!c) return [128, 128, 128];
  var m = /rgb\((\d+),\s*(\d+),\s*(\d+)\)/.exec(c);
  if (m) return [+m[1], +m[2], +m[3]];
  if (c[0] !== "#") return [128, 128, 128];
  var n = parseInt(c.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}
function cityMix(c, f) {
  var a = cityHex(c),
    t = f > 1 ? [255, 250, 235] : [14, 10, 6],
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
function cityF(v) {
  return (+v).toFixed(1);
}
function cityP(mk, par, d, fl, st, sw) {
  return mk(
    "path",
    {
      d: d,
      fill: fl,
      stroke: st || "none",
      "stroke-width": sw || 0,
      "stroke-linejoin": "round",
      "stroke-linecap": "round",
    },
    par,
  );
}
/* ---- the harbour ---- */
function cityPolyOf(d) {
  var n = (d.match(/-?\d+(\.\d+)?/g) || []).map(Number),
    p = [];
  for (var i = 0; i + 1 < n.length; i += 2) p.push([n[i], n[i + 1]]);
  return p;
}
function cityDocks(mk, g, o, r) {
  var lv = o.lv | 0;
  if (lv < 1 || !o.sea || !o.sea.length) return;
  var col = o.col || "#888",
    sail = CITYSAIL[o.th] || "#f2efe6",
    f = cityF,
    cx = o.x,
    cy = o.y,
    use = lv >= 5 ? o.sea : o.sea.slice(0, 1);
  function P(d, fl, st, sw) {
    return cityP(mk, g, d, fl, st, sw);
  }
  function ship(x, y, s, big) {
    var bg = mk("g", { class: "cityboat" }, g);
    bg.style.animationDelay = (-r() * 3).toFixed(2) + "s";
    function Q(d, fl, st, sw) {
      return cityP(mk, bg, d, fl, st, sw);
    }
    var dir = r() < 0.5 ? 1 : -1,
      L = (big ? 11 : 6) * s;
    Q(
      "M" +
        f(x - L / 2) +
        " " +
        f(y - 1.2 * s) +
        "h" +
        f(L) +
        "l" +
        f(-1.4 * s * dir * 0 + -1.4 * s) +
        " " +
        f(2.2 * s) +
        "h" +
        f(-(L - 2.8 * s)) +
        "Z",
      "#6b4426",
      "#2e1c0e",
      0.4,
    );
    Q("M" + f(x) + " " + f(y - 1.2 * s) + "v" + f(-(big ? 10 : 6) * s), "none", "#2e1c0e", 0.5);
    Q(
      "M" +
        f(x + 0.4 * s) +
        " " +
        f(y - (big ? 9.6 : 5.6) * s) +
        "q" +
        f(3 * s * dir) +
        " " +
        f(2 * s) +
        " 0 " +
        f((big ? 7.2 : 4.2) * s) +
        "Z",
      sail,
      cityMix(sail, 0.6),
      0.3,
    );
    if (big) {
      Q("M" + f(x - 3.6 * s) + " " + f(y - 1.2 * s) + "v" + f(-6.5 * s), "none", "#2e1c0e", 0.45);
      Q(
        "M" +
          f(x - 3.2 * s) +
          " " +
          f(y - 7.4 * s) +
          "q" +
          f(2.2 * s * dir) +
          " " +
          f(1.6 * s) +
          " 0 " +
          f(5 * s) +
          "Z",
        sail,
        cityMix(sail, 0.6),
        0.3,
      );
      Q(
        "M" +
          f(x) +
          " " +
          f(y - 10.6 * s) +
          "l" +
          f(3 * s) +
          " " +
          f(0.8 * s) +
          "l" +
          f(-3 * s) +
          " " +
          f(0.8 * s) +
          "Z",
        col,
      );
    } else
      Q(
        "M" + f(x) + " " + f(y - 7 * s) + "l" + f(2 * s) + " " + f(0.5 * s) + "l" + f(-2 * s) + " " + f(0.5 * s) + "Z",
        col,
      );
    Q(
      "M" + f(x - L / 2 - 1) + " " + f(y + 1.4 * s) + "q" + f(L / 2 + 1) + " " + f(1.2 * s) + " " + f(L + 2) + " 0",
      "none",
      "rgba(220,240,245,.55)",
      0.5,
    );
  }
  use.forEach(function (q, i) {
    var dx = q[0] - cx,
      dy = q[1] - cy,
      D = Math.hypot(dx, dy) || 1,
      ux = dx / D,
      uy = dy / D,
      px = -uy,
      py = ux,
      a = 0.38,
      b = lv >= 5 ? 0.66 : 0.56,
      stone = lv >= 6;
    var x1 = cx + dx * a,
      y1 = cy + dy * a,
      x2 = cx + dx * b,
      y2 = cy + dy * b,
      w = lv >= 5 ? 2.6 : 1.8;
    P(
      "M" +
        f(x1 + px * w) +
        " " +
        f(y1 + py * w) +
        "L" +
        f(x2 + px * w) +
        " " +
        f(y2 + py * w) +
        "L" +
        f(x2 - px * w) +
        " " +
        f(y2 - py * w) +
        "L" +
        f(x1 - px * w) +
        " " +
        f(y1 - py * w) +
        "Z",
      stone ? "#a39d92" : "#8a6238",
      stone ? "#4a463f" : "#3a2614",
      0.5,
    );
    var n = Math.max(2, Math.round((D * (b - a)) / 3));
    for (var k = 0; k <= n; k++) {
      var t = a + ((b - a) * k) / n;
      P(
        "M" +
          f(cx + dx * t + px * w) +
          " " +
          f(cy + dy * t + py * w) +
          "L" +
          f(cx + dx * t - px * w) +
          " " +
          f(cy + dy * t - py * w),
        "none",
        stone ? "#5e594f" : "#4a3018",
        0.35,
      );
    }
    if (lv >= 5) {
      var tx = cx + dx * (b - 0.04) + px * (w + 3),
        ty = cy + dy * (b - 0.04) + py * (w + 3);
      P(
        "M" + f(x2 - px * w) + " " + f(y2 - py * w) + "l" + f(px * -8 + ux * 0) + " " + f(py * -8) + "",
        "none",
        stone ? "#a39d92" : "#8a6238",
        2.2,
      );
    }
    if (lv >= 6 && i === 0) {
      var lx = cx + dx * b + ux * 2,
        ly = cy + dy * b + uy * 2;
      P(
        "M" +
          f(lx - 1.6) +
          " " +
          f(ly) +
          "L" +
          f(lx - 1.1) +
          " " +
          f(ly - 8) +
          "h2.2L" +
          f(lx + 1.6) +
          " " +
          f(ly) +
          "Z",
        "#efe9dc",
        "#4a463f",
        0.4,
      );
      P("M" + f(lx - 1.6) + " " + f(ly - 3) + "h3.2M" + f(lx - 1.4) + " " + f(ly - 6) + "h2.8", "none", "#b33f34", 0.9);
      P("M" + f(lx - 1.3) + " " + f(ly - 8) + "h2.6v-1.6h-2.6Z", "#ffd36a", "#4a463f", 0.3);
    }
    var ships = lv >= 7 ? 3 : lv >= 5 ? 2 : lv >= 2 ? 1 : 0;
    for (var s = 0; s < ships; s++) {
      var t2 = b + 0.08 + s * 0.1 + r() * 0.06,
        side = (s % 2 ? 1 : -1) * (4 + r() * 4);
      ship(cx + dx * t2 + px * side, cy + dy * t2 + py * side, lv >= 5 ? 1.15 : 1, lv >= 7 && s === 0);
    }
  });
}
var MACITYG = null,
  MACITYSIG = "",
  CITYT = [0, 24, 30, 36, 43, 52, 62, 75],
  CITYMSG = [
    "",
    "A town springs up around",
    "The town spills into the lands around",
    "A wooden palisade rises around",
    "The castle grows greater at",
    "The town becomes a city at",
    "Stone walls now ring",
    "The castle reaches its grandest form at",
  ];
function cityScore(k) {
  var sp = 0;
  cells.forEach(function (c) {
    if (c.owner === k && !c.dungeon) sp += c.sea ? 0.25 : 1;
  });
  var inc = 0;
  try {
    inc = incomeBase(k);
  } catch (e) {}
  return sp + inc * 0.6 + Math.min(150, (G.gold && G.gold[k]) || 0) * 0.2;
}
function cityLv(k) {
  return G && G.city && G.city.lv ? G.city.lv[k] | 0 : 0;
}
/* the homeland spaces around a capital, nearest first (the order the town spreads over them) */
function cityHome(k) {
  var cp = cells.findIndex(function (c) {
      return c.cap === k;
    }),
    out = [];
  if (cp < 0) return out;
  var seen = {},
    q = [cp];
  seen[cp] = 1;
  while (q.length) {
    var n = q.shift();
    cells[n].nb
      .slice()
      .sort(function (a, b) {
        return a - b;
      })
      .forEach(function (w) {
        var cw = cells[w];
        if (seen[w] || !cw || cw.sea || cw.dungeon || cw.cap || cw.t !== "home" + k) return;
        seen[w] = 1;
        out.push(w);
        q.push(w);
      });
  }
  return out;
}
function citySpread(k) {
  return G && G.city && G.city.sp ? G.city.sp[k] | 0 : 0;
}
function cityTick() {
  if (!G || G.sandbox || !G.turn || (G.ph === 0 && G.turn <= 1 && !G.city)) return;
  var C = (G.city = G.city || { lv: seatArr(0), t: seatArr(0) });
  C.sp = C.sp || seatArr(0);
  C.sg = C.sg || seatArr(0);
  actSeats().forEach(function (k) {
    if (isOff(k)) return;
    /* the town spreads over one more homeland space per turn; the capital can't level up while it still has room to spread */
    var hl = cityHome(k).length;
    if (C.lv[k] >= 2 && C.sg[k] !== G.turn) {
      C.sg[k] = G.turn;
      if (C.sp[k] < hl) C.sp[k]++;
    }
    var sc = cityScore(k),
      tg = 0;
    for (var i = CITYT.length - 1; i > 0; i--)
      if (sc >= CITYT[i]) {
        tg = i;
        break;
      }
    if (tg > C.lv[k] && C.t[k] !== G.turn && !((C.lv[k] === 2 || C.lv[k] === 5) && C.sp[k] < hl)) {
      C.lv[k]++;
      C.t[k] = G.turn;
      var cp = cells.findIndex(function (c) {
        return c.cap === k;
      });
      log(CITYMSG[C.lv[k]] + " " + F[k].name + "\u2019s capital" + (cp >= 0 ? " (" + cells[cp].name + ")" : "") + ".");
    }
  });
}
function cityFogHid(n) {
  return fogged(n);
}
var CITYVX = null,
  CITYVXK = "";
function cityVX() {
  var k = S + "|" + cells.length;
  if (CITYVXK === k && CITYVX) return CITYVX;
  var m = {};
  cells.forEach(function (c, n) {
    c._poly = cityPolyOf(c.d);
    c._poly.forEach(function (q) {
      var key = q[0].toFixed(1) + "," + q[1].toFixed(1);
      (m[key] = m[key] || []).push(n);
    });
  });
  CITYVX = m;
  CITYVXK = k;
  return m;
}
(function () {
  var dt = drawTokens;
  drawTokens = function () {
    var r = dt.apply(this, arguments);
    try {
      capTokHide();
    } catch (e) {}
    return r;
  };
})();
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      cityDraw();
    } catch (e) {}
    return r;
  };
})();
(function () {
  var c0 = commit;
  commit = function () {
    try {
      cityTick();
    } catch (e) {}
    return c0.apply(this, arguments);
  };
})();
var MACTX = null;
function maPts(c, ty, s, r) {
  if (!MACTX) {
    try {
      MACTX = document.createElement("canvas").getContext("2d");
    } catch (e) {}
  }
  if (!MACTX || typeof Path2D === "undefined") return [];
  var P;
  try {
    P = new Path2D(c.d);
  } catch (e) {
    return [];
  }
  var nums = (c.d.match(/-?\d+(\.\d+)?/g) || []).map(Number),
    x0 = 1e9,
    y0 = 1e9,
    x1 = -1e9,
    y1 = -1e9;
  for (var i = 0; i + 1 < nums.length; i += 2) {
    x0 = Math.min(x0, nums[i]);
    x1 = Math.max(x1, nums[i]);
    y0 = Math.min(y0, nums[i + 1]);
    y1 = Math.max(y1, nums[i + 1]);
  }
  var big = ty === "mtn" || ty === "volc",
    st =
      (c.sea
        ? 22
        : big
          ? 14
          : ty === "forge"
            ? 14
            : ty === "fate" || ty === "mist" || ty === "haze" || ty === "frost" || ty === "lake"
              ? 11
              : ty === "blood" || ty === "gold" || ty === "star" || ty === "rock" || ty === "beast" || ty === "chord" || ty === "eclipse" || ty === "arcana" || ty === "oath" || ty === "pact"
                ? 11
                : ty === "wind"
                  ? 10.5
                  : ty === "dead" || ty === "ember"
                    ? 8.6
                    : ty === "thorn"
                      ? 7.4
                      : ty === "field"
                        ? 13
                        : ty === "hill"
                          ? 12.5
                          : ty === "tree" || ty === "pine" || ty === "orch" || ty === "shroom"
                            ? 7.2
                            : 9) * s,
    mg = (big ? 6 : 3.5) * s,
    av = c.sea ? 14 : c.cap ? 18 : 9,
    out = [];
  function ins(x, y) {
    return MACTX.isPointInPath(P, x, y);
  }
  for (var y = y0 + st * 0.5; y < y1; y += st * 0.87)
    for (var x = x0 + st * 0.5 + (Math.round((y - y0) / st) % 2 ? st * 0.5 : 0); x < x1; x += st) {
      var px = x + (r() - 0.5) * st * 0.6,
        py = y + (r() - 0.5) * st * 0.5;
      if (Math.hypot(px - c.p[0], py - c.p[1]) < av) continue;
      if (!ins(px, py) || !ins(px - mg, py) || !ins(px + mg, py) || !ins(px, py - mg * 1.3) || !ins(px, py + mg * 0.6))
        continue;
      if (c.sea && r() < 0.45) continue;
      if (!c.sea && !big && r() < 0.12) continue;
      out.push([px, py]);
    }
  out.sort(function (a, b) {
    return a[1] - b[1];
  });
  return out;
}
/* paints the glyph paths that carry their own colours (D.x), after the fixed channels */
function maDrawX(mk, g, D) {
  (D.x || []).forEach(function (q) {
    var a = { d: q.d, fill: q.fill || "none", opacity: q.op == null ? 1 : q.op };
    if (q.stroke) {
      a.stroke = q.stroke;
      a["stroke-width"] = q.sw || 1;
      a["stroke-linecap"] = "round";
      a["stroke-linejoin"] = "round";
    }
    if (q.da) a["stroke-dasharray"] = q.da;
    mk("path", a, g);
  });
}
function maGlyph(D, ty, x, y, s, r) {
  function f(v) {
    return v.toFixed(1);
  }
  function xp(d, fill, stroke, sw, op, da) {
    (D.x = D.x || []).push({ d: d, fill: fill, stroke: stroke, sw: sw, op: op, da: da });
  }
  function oval(cx, cy, rx, ry) {
    return "M" + f(cx - rx) + " " + f(cy) + "a" + f(rx) + " " + f(ry) + " 0 1 0 " + f(2 * rx) + " 0a" + f(rx) + " " + f(ry) + " 0 1 0 " + f(-2 * rx) + " 0z";
  }
  /* Frozen lake: a pale frozen pond with a dark shore line, a shine and thin cracks across the ice */
  if (ty === "lake") {
    var lrx = (4.2 + r() * 1.8) * s,
      lry = lrx * (0.5 + r() * 0.12);
    xp(oval(x, y, lrx, lry), "#dcf1fa", "#5f8aa3", 0.7 * s, 0.95);
    xp(oval(x - lrx * 0.25, y - lry * 0.25, lrx * 0.45, lry * 0.3), "#ffffff", null, 0, 0.6);
    xp("M" + f(x - lrx * 0.6) + " " + f(y + lry * 0.2) + "l" + f(lrx * 0.55) + " " + f(-lry * 0.45) + "l" + f(lrx * 0.35) + " " + f(lry * 0.6) + "l" + f(lrx * 0.5) + " " + f(-lry * 0.3), null, "#7da6bd", 0.4 * s, 0.9);
    if (r() < 0.6) xp("M" + f(x + lrx * 0.1) + " " + f(y) + "l" + f(lrx * 0.2) + " " + f(lry * 0.7), null, "#7da6bd", 0.4 * s, 0.9);
    return;
  }
  /* Spark: burnt trees with small flames. Sleet: tentacles and ice blocks carved with a rune. Smoke: eyes in the haze and lanterns */
  if (ty === "ember") {
    if (r() < 0.3) {
      D.dk += "M" + f(x - 3 * s) + " " + f(y + 0.6 * s) + "a" + f(3 * s) + " " + f(1.3 * s) + " 0 1 1 " + f(6 * s) + " 0z";
      D.ex += "M" + f(x) + " " + f(y) + "q" + f(-2.4 * s) + " " + f(-3 * s) + " 0 " + f(-6.4 * s) + "q" + f(2.4 * s) + " " + f(3.2 * s) + " 0 " + f(6.4 * s) + "z";
      return;
    }
    var th = (4.8 + r() * 2.4) * s;
    D.tk += "M" + f(x) + " " + f(y) + "v" + f(-th) + "M" + f(x) + " " + f(y - th * 0.55) + "l" + f(-1.8 * s) + " " + f(-1.6 * s) + "M" + f(x) + " " + f(y - th * 0.75) + "l" + f(1.6 * s) + " " + f(-1.4 * s);
    if (r() < 0.45) D.ex += "M" + f(x + 1.6 * s) + " " + f(y - th * 0.75 - 1.4 * s) + "q" + f(-1 * s) + " " + f(-2 * s) + " 0 " + f(-3.2 * s) + "q" + f(1 * s) + " " + f(1.6 * s) + " 0 " + f(3.2 * s) + "z";
    return;
  }
  if (ty === "frost") {
    /* Salt: the card-effect look: curling dark-green tentacles with a pale highlight, or a watching almond eye half-sunk in the ground with a tentacle beside it */
    var tent = function (tx, ty0, len, sg, curl) {
      var d = "M" + f(tx) + " " + f(ty0) + "C" + f(tx + 1.9 * s * sg) + " " + f(ty0 - len * 0.3) + " " + f(tx - 1.9 * s * sg * curl) + " " + f(ty0 - len * 0.65) + " " + f(tx + 1.6 * s * sg) + " " + f(ty0 - len);
      xp(d, null, "#2a6a52", 1.9 * s, 1);
      xp(d, null, "#8ff0d0", 0.5 * s, 0.9, f(0.7 * s) + " " + f(1.3 * s));
    };
    if (r() < 0.55) {
      var tn = 2 + (r() < 0.5 ? 1 : 0);
      for (var ti = 0; ti < tn; ti++) tent(x + (ti - (tn - 1) / 2) * 3.4 * s, y, (6 + r() * 4) * s, ti % 2 ? -1 : 1, 0.7 + r() * 0.8);
      return;
    }
    var ew = (3.6 + r() * 0.8) * s,
      ey = y - 1.2 * s;
    /* the eye from Gaze of the Deep: dark almond with a pale-green outline, round green iris, tall slit pupil */
    xp("M" + f(x - ew) + " " + f(ey) + "Q" + f(x) + " " + f(ey - 0.83 * ew) + " " + f(x + ew) + " " + f(ey) + "Q" + f(x) + " " + f(ey + 0.83 * ew) + " " + f(x - ew) + " " + f(ey) + "Z", "#0a1612", "#8ff0d0", 0.7 * s, 1);
    xp(oval(x, ey, 0.44 * ew, 0.44 * ew), "#8ff0d0", null, 0, 1);
    xp(oval(x, ey, 0.1 * ew, 0.39 * ew), "#05100c", null, 0, 1);
    tent(x + (r() < 0.5 ? -1 : 1) * (ew + 1.8 * s), y + 0.6 * s, (5 + r() * 2.5) * s, r() < 0.5 ? 1 : -1, 1);
    return;
  }
  if (ty === "haze") {
    /* Smoke: smoking incense, or a dagger stuck in the ground, over a low patch of haze */
    D.fl += oval(x, y, 5.5 * s, 2.2 * s);
    if (r() < 0.5) {
      /* incense: a small burner with three sticks, a glowing tip on each and puffs of smoke above */
      D.dk += "M" + f(x - 3 * s) + " " + f(y - 0.2 * s) + "h" + f(6 * s) + "q" + f(-0.5 * s) + " " + f(1.9 * s) + " " + f(-3 * s) + " " + f(1.9 * s) + "q" + f(-2.5 * s) + " 0 " + f(-3 * s) + " " + f(-1.9 * s) + "z";
      var tips = [[-2.3, -6.4], [0.3, -7.6], [2.5, -6.1]];
      tips.forEach(function (t, ti2) {
        var tx = x + t[0] * s,
          tyy = y + t[1] * s;
        xp("M" + f(x + (ti2 - 1) * 0.5 * s) + " " + f(y) + "L" + f(tx) + " " + f(tyy), null, "#5a4630", 0.55 * s, 1);
        D.ex += oval(tx, tyy, 0.5 * s, 0.5 * s);
        D.fl += oval(tx + 0.4 * s, tyy - 2 * s, (1.1 - ti2 * 0.05) * s, 0.9 * s) + oval(tx - 0.3 * s, tyy - 3.9 * s, 0.9 * s, 0.75 * s);
        if (ti2 === 1) D.fl += oval(tx + 0.5 * s, tyy - 5.5 * s, 0.7 * s, 0.6 * s);
      });
      return;
    }
    /* dagger: blade down in the ground at a slight tilt, crossguard, wrapped grip, round pommel, cracks in the earth */
    var dagger = function (dx, a) {
      var sa = Math.sin(a),
        ca = Math.cos(a);
      var P = function (h, w) {
        return f(dx + sa * h * s + ca * w * s) + " " + f(y - ca * h * s + sa * w * s);
      };
      /* half buried: only the upper half of the blade shows, cut off flat at the ground */
      xp("M" + P(0, -0.53) + "L" + P(2.4, -0.95) + "L" + P(2.4, 0.95) + "L" + P(0, 0.53) + "Z", "#c9d3e0", "#3a3f4d", 0.3 * s, 1);
      xp("M" + P(0.2, 0) + "L" + P(2.2, 0), null, "#7d8696", 0.3 * s, 1);
      xp("M" + P(2.6, -1.8) + "L" + P(2.6, 1.8), null, "#6b5a3c", 0.8 * s, 1);
      xp("M" + P(2.9, 0) + "L" + P(5.3, 0), null, "#3a2a22", 0.9 * s, 1);
      xp(oval(dx + sa * 5.9 * s, y - ca * 5.9 * s, 0.75 * s, 0.75 * s), "#d9b66a", "#3a2a22", 0.25 * s, 1);
      xp(oval(dx + sa * 5.9 * s, y - ca * 5.9 * s, 0.3 * s, 0.3 * s), "#c9a4ff", null, 0, 0.9);
      xp(oval(dx, y + 0.2 * s, 1.5 * s, 0.55 * s), "#2b2420", null, 0, 0.9);
      D.st += "M" + f(dx - 2.1 * s) + " " + f(y + 0.5 * s) + "l" + f(1.4 * s) + " " + f(-0.2 * s) + "M" + f(dx + 2.2 * s) + " " + f(y + 0.6 * s) + "l" + f(-1.3 * s) + " " + f(-0.3 * s) + "M" + f(dx + 0.4 * s) + " " + f(y + 1.8 * s) + "l" + f(-0.3 * s) + " " + f(-1.0 * s);
    };
    if (r() < 0.3) {
      dagger(x - 1 * s, -0.4);
      dagger(x + 1 * s, 0.4);
    } else dagger(x, (r() - 0.5) * 0.5);
    return;
  }
  if (ty === "dead") {
    var q0 = r();
    if (q0 < 0.22) {
      var sx = x,
        sy = y;
      D.bn +=
        "M" +
        f(sx - 2.4 * s) +
        " " +
        f(sy - 3 * s) +
        "a" +
        f(2.4 * s) +
        " " +
        f(2.2 * s) +
        " 0 1 1 " +
        f(4.8 * s) +
        " 0v" +
        f(1.6 * s) +
        "h" +
        f(-4.8 * s) +
        "z";
      D.dk +=
        "M" +
        f(sx - 1.5 * s) +
        " " +
        f(sy - 3.6 * s) +
        "h" +
        f(1.1 * s) +
        "v" +
        f(1 * s) +
        "h" +
        f(-1.1 * s) +
        "zM" +
        f(sx + 0.4 * s) +
        " " +
        f(sy - 3.6 * s) +
        "h" +
        f(1.1 * s) +
        "v" +
        f(1 * s) +
        "h" +
        f(-1.1 * s) +
        "z";
      D.tk +=
        "M" +
        f(sx - 3.4 * s) +
        " " +
        f(sy + 1.4 * s) +
        "L" +
        f(sx + 3.4 * s) +
        " " +
        f(sy - 0.4 * s) +
        "M" +
        f(sx - 3.4 * s) +
        " " +
        f(sy - 0.4 * s) +
        "L" +
        f(sx + 3.4 * s) +
        " " +
        f(sy + 1.4 * s);
      return;
    }
    if (q0 < 0.36) {
      D.bn +=
        "M" +
        f(x - 2 * s) +
        " " +
        f(y) +
        "v" +
        f(-3.6 * s) +
        "a" +
        f(2 * s) +
        " " +
        f(2 * s) +
        " 0 0 1 " +
        f(4 * s) +
        " 0v" +
        f(3.6 * s) +
        "z";
      D.tk +=
        "M" +
        f(x) +
        " " +
        f(y - 4.8 * s) +
        "v" +
        f(2.8 * s) +
        "M" +
        f(x - 1 * s) +
        " " +
        f(y - 3.8 * s) +
        "h" +
        f(2 * s);
      return;
    }
    var h = 7 * s,
      lean = (r() - 0.5) * 2 * s;
    D.tk +=
      "M" +
      f(x) +
      " " +
      f(y) +
      "L" +
      f(x + lean) +
      " " +
      f(y - h) +
      "M" +
      f(x + lean * 0.5) +
      " " +
      f(y - h * 0.5) +
      "l" +
      f(-2.6 * s) +
      " " +
      f(-2.4 * s) +
      "l" +
      f(-0.6 * s) +
      " " +
      f(-1.4 * s) +
      "M" +
      f(x + lean * 0.7) +
      " " +
      f(y - h * 0.7) +
      "l" +
      f(2.4 * s) +
      " " +
      f(-2.2 * s) +
      "l" +
      f(1.2 * s) +
      " " +
      f(-0.4 * s) +
      "M" +
      f(x + lean) +
      " " +
      f(y - h) +
      "l" +
      f(-1 * s) +
      " " +
      f(-1.6 * s);
    if (r() < 0.4) D.st += "M" + f(x - 3 * s) + " " + f(y + 0.6 * s) + "h" + f(6 * s);
    return;
  }
  if (ty === "thorn") {
    var R2 = 3.3 * s;
    D.dk +=
      "M" +
      f(x - R2) +
      " " +
      f(y - 2.2 * s - R2) +
      "a" +
      f(R2) +
      " " +
      f(R2) +
      " 0 1 0 " +
      f(2 * R2) +
      " 0a" +
      f(R2) +
      " " +
      f(R2) +
      " 0 1 0 " +
      f(-2 * R2) +
      " 0";
    D.lt +=
      "M" +
      f(x - R2 * 0.8) +
      " " +
      f(y - 2.2 * s - R2 * 1.2) +
      "a" +
      f(R2 * 0.45) +
      " " +
      f(R2 * 0.45) +
      " 0 1 0 " +
      f(R2 * 0.9) +
      " 0a" +
      f(R2 * 0.45) +
      " " +
      f(R2 * 0.45) +
      " 0 1 0 " +
      f(-R2 * 0.9) +
      " 0";
    if (r() < 0.55) {
      var vx = x + (r() - 0.5) * 6 * s,
        vy = y + 1.5 * s,
        dir = r() < 0.5 ? 1 : -1;
      D.tk +=
        "M" +
        f(vx - 5 * s) +
        " " +
        f(vy) +
        "q" +
        f(2.5 * s) +
        " " +
        f(-3.5 * dir * s) +
        " " +
        f(5 * s) +
        " 0t" +
        f(5 * s) +
        " 0";
      for (var ti = 0; ti < 4; ti++) {
        var tx2 = vx - 4 * s + ti * 2.6 * s,
          ty3 = vy - (ti % 2 ? -1 : 1) * 1.4 * dir * s;
        D.tk += "M" + f(tx2) + " " + f(ty3) + "l" + f(0.6 * s) + " " + f(-(ti % 2 ? -1 : 1) * 1.4 * s);
      }
    }
    return;
  }
  if (ty === "blood") {
    if (r() < 0.65) {
      var pw = (3 + r() * 2.5) * s;
      D.ex +=
        "M" +
        f(x - pw) +
        " " +
        f(y) +
        "a" +
        f(pw) +
        " " +
        f(pw * 0.42) +
        " 0 1 0 " +
        f(2 * pw) +
        " 0a" +
        f(pw) +
        " " +
        f(pw * 0.42) +
        " 0 1 0 " +
        f(-2 * pw) +
        " 0";
      D.sl += "M" + f(x - pw * 0.5) + " " + f(y - pw * 0.15) + "h" + f(pw * 0.5);
    } else {
      D.bn +=
        "M" +
        f(x - 1.4 * s) +
        " " +
        f(y) +
        "L" +
        f(x + 0.3 * s) +
        " " +
        f(y - 6.5 * s) +
        "L" +
        f(x + 1.4 * s) +
        " " +
        f(y) +
        "Z";
      D.bn +=
        "M" +
        f(x + 2 * s) +
        " " +
        f(y + 0.5 * s) +
        "L" +
        f(x + 3 * s) +
        " " +
        f(y - 3.8 * s) +
        "L" +
        f(x + 3.8 * s) +
        " " +
        f(y + 0.5 * s) +
        "Z";
    }
    return;
  }
  if (ty === "gold") {
    if (r() < 0.5) {
      for (var ci2 = 0; ci2 < 3; ci2++) {
        var cx2 = x + (ci2 - 1) * 2.6 * s,
          cy2 = y - (ci2 === 1 ? 1.8 * s : 0);
        D.ex +=
          "M" +
          f(cx2 - 1.8 * s) +
          " " +
          f(cy2) +
          "a" +
          f(1.8 * s) +
          " " +
          f(1.1 * s) +
          " 0 1 0 " +
          f(3.6 * s) +
          " 0a" +
          f(1.8 * s) +
          " " +
          f(1.1 * s) +
          " 0 1 0 " +
          f(-3.6 * s) +
          " 0";
      }
      D.st += "M" + f(x - 4.4 * s) + " " + f(y + 1.2 * s) + "h" + f(8.8 * s);
    } else {
      maGlyph(D, "field", x, y, s, r);
      if (r() < 0.5)
        D.ex +=
          "M" +
          f(x + 3 * s) +
          " " +
          f(y - 3 * s) +
          "l" +
          f(0.6 * s) +
          " " +
          f(1.2 * s) +
          "l" +
          f(1.2 * s) +
          " " +
          f(0.4 * s) +
          "l" +
          f(-1.2 * s) +
          " " +
          f(0.4 * s) +
          "l" +
          f(-0.6 * s) +
          " " +
          f(1.2 * s) +
          "l" +
          f(-0.6 * s) +
          " " +
          f(-1.2 * s) +
          "l" +
          f(-1.2 * s) +
          " " +
          f(-0.4 * s) +
          "l" +
          f(1.2 * s) +
          " " +
          f(-0.4 * s) +
          "z";
    }
    return;
  }
  if (ty === "wind") {
    if (r() < 0.18) {
      D.dk +=
        "M" +
        f(x - 1.6 * s) +
        " " +
        f(y) +
        "L" +
        f(x - 1 * s) +
        " " +
        f(y - 6 * s) +
        "h" +
        f(2 * s) +
        "L" +
        f(x + 1.6 * s) +
        " " +
        f(y) +
        "Z";
      D.tk +=
        "M" +
        f(x - 3.4 * s) +
        " " +
        f(y - 9 * s) +
        "L" +
        f(x + 3.4 * s) +
        " " +
        f(y - 3.4 * s) +
        "M" +
        f(x + 3.4 * s) +
        " " +
        f(y - 9 * s) +
        "L" +
        f(x - 3.4 * s) +
        " " +
        f(y - 3.4 * s);
      return;
    }
    D.st +=
      "M" +
      f(x - 2 * s) +
      " " +
      f(y) +
      "q" +
      f(0.4 * s) +
      " " +
      f(-2 * s) +
      " " +
      f(2.4 * s) +
      " " +
      f(-2.8 * s) +
      "M" +
      f(x) +
      " " +
      f(y) +
      "q" +
      f(0.6 * s) +
      " " +
      f(-2.4 * s) +
      " " +
      f(3 * s) +
      " " +
      f(-3.4 * s);
    if (r() < 0.5)
      D.sl +=
        "M" +
        f(x - 6 * s) +
        " " +
        f(y - 4 * s) +
        "h" +
        f(6 * s) +
        "a" +
        f(1.6 * s) +
        " " +
        f(1.6 * s) +
        " 0 1 0 " +
        f(-1.6 * s) +
        " " +
        f(-1.6 * s);
    return;
  }
  if (ty === "fate") {
    /* Fate: a small frozen glitch: thin horizontal bars shifted against each other in magenta, cyan and white, sometimes with a few loose pixels */
    var gm = "",
      gc = "",
      gw = "",
      bar = function (bx, by, bw, bh, d1) {
        var rc = function (qx, qw) {
          return "M" + f(qx) + " " + f(by) + "h" + f(qw) + "v" + f(bh) + "h" + f(-qw) + "z";
        };
        gm += rc(bx - d1, bw);
        gc += rc(bx + d1, bw);
        gw += rc(bx + bw * 0.2, bw * 0.6);
      };
    if (r() < 0.5) {
      /* a die, slightly tilted, with a pip and small motion dashes */
      var dsz = 2.2 * s,
        dl = (r() - 0.5) * 1.2 * s;
      xp("M" + f(x - dsz + dl) + " " + f(y - dsz) + "h" + f(2 * dsz) + "v" + f(2 * dsz) + "h" + f(-2 * dsz) + "Z", "#f7f7f7", "rgba(255,0,200,.85)", 0.35 * s, 1);
      var dv = 1 + Math.floor(r() * 6),
        dg = 1.2 * s,
        dps = 0.8 * s,
        dpp = {
          1: [[0, 0]],
          2: [[-1, -1], [1, 1]],
          3: [[-1, -1], [0, 0], [1, 1]],
          4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
          5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
          6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]
        }[dv],
        dpd = "";
      for (var dpi = 0; dpi < dpp.length; dpi++)
        dpd += "M" + f(x + dpp[dpi][0] * dg - dps / 2 + dl) + " " + f(y + dpp[dpi][1] * dg - dps / 2) + "h" + f(dps) + "v" + f(dps) + "h" + f(-dps) + "z";
      xp(dpd, "#1a1a24", null, 0, 1);
      xp("M" + f(x - dsz - 1.4 * s + dl) + " " + f(y - dsz * 0.5) + "h" + f(0.9 * s) + "M" + f(x + dsz + 0.5 * s + dl) + " " + f(y + dsz * 0.4) + "h" + f(0.9 * s), null, "rgba(0,255,255,.85)", 0.4 * s, 1);
      return;
    }
    var gn = 3 + Math.floor(r() * 3);
    for (var gi = 0; gi < gn; gi++) bar(x - (2 + r() * 3) * s + (r() - 0.5) * 3 * s, y - 3.4 * s + gi * 1.5 * s, (3 + r() * 6) * s, (0.5 + r() * 0.4) * s, (0.7 + r() * 0.6) * s);
    if (r() < 0.5) {
      var pn = 2 + Math.floor(r() * 3);
      for (var pi2 = 0; pi2 < pn; pi2++) {
        var qx = x + (r() - 0.5) * 11 * s,
          qy = y + (r() - 0.5) * 7 * s,
          qs = (0.55 + r() * 0.35) * s,
          sq = "M" + f(qx) + " " + f(qy) + "h" + f(qs) + "v" + f(qs) + "h" + f(-qs) + "z";
        if (pi2 % 3 === 0) gm += sq;
        else if (pi2 % 3 === 1) gc += sq;
        else gw += sq;
      }
    }
    xp(gm, "rgba(255,0,200,.85)", null, 0, 1);
    xp(gc, "rgba(0,255,255,.85)", null, 0, 1);
    xp(gw, "rgba(255,255,255,.92)", null, 0, 1);
    return;
  }
  if (ty === "star") {
    if (r() < 0.55) {
      D.lt +=
        "M" + f(x) + " " + f(y - 7 * s) + "L" + f(x + 1.8 * s) + " " + f(y) + "L" + f(x - 1.8 * s) + " " + f(y) + "Z";
      D.dk +=
        "M" + f(x) + " " + f(y - 7 * s) + "L" + f(x + 1.8 * s) + " " + f(y) + "L" + f(x + 0.3 * s) + " " + f(y) + "Z";
      D.lt +=
        "M" +
        f(x + 2.4 * s) +
        " " +
        f(y - 4 * s) +
        "L" +
        f(x + 3.8 * s) +
        " " +
        f(y) +
        "L" +
        f(x + 1.6 * s) +
        " " +
        f(y) +
        "Z";
    } else {
      var k2 = 1.6 * s;
      D.ex +=
        "M" +
        f(x) +
        " " +
        f(y - k2 * 1.6) +
        "L" +
        f(x + k2 * 0.4) +
        " " +
        f(y - k2 * 0.4) +
        "L" +
        f(x + k2 * 1.6) +
        " " +
        f(y) +
        "L" +
        f(x + k2 * 0.4) +
        " " +
        f(y + k2 * 0.4) +
        "L" +
        f(x) +
        " " +
        f(y + k2 * 1.6) +
        "L" +
        f(x - k2 * 0.4) +
        " " +
        f(y + k2 * 0.4) +
        "L" +
        f(x - k2 * 1.6) +
        " " +
        f(y) +
        "L" +
        f(x - k2 * 0.4) +
        " " +
        f(y - k2 * 0.4) +
        "Z";
    }
    return;
  }
  if (ty === "rock") {
    if (r() < 0.3) {
      D.lt +=
        "M" +
        f(x - 1.8 * s) +
        " " +
        f(y) +
        "L" +
        f(x - 1.3 * s) +
        " " +
        f(y - 7 * s) +
        "L" +
        f(x + 0.4 * s) +
        " " +
        f(y - 7.6 * s) +
        "L" +
        f(x + 0.2 * s) +
        " " +
        f(y) +
        "Z";
      D.dk +=
        "M" +
        f(x + 0.2 * s) +
        " " +
        f(y) +
        "L" +
        f(x + 0.4 * s) +
        " " +
        f(y - 7.6 * s) +
        "L" +
        f(x + 1.8 * s) +
        " " +
        f(y - 6.6 * s) +
        "L" +
        f(x + 2 * s) +
        " " +
        f(y) +
        "Z";
      return;
    }
    var br = (2 + r() * 1.6) * s;
    D.dk += "M" + f(x - br) + " " + f(y) + "a" + f(br) + " " + f(br * 0.8) + " 0 0 1 " + f(2 * br) + " 0Z";
    D.lt +=
      "M" +
      f(x - br * 0.8) +
      " " +
      f(y - br * 0.1) +
      "a" +
      f(br * 0.6) +
      " " +
      f(br * 0.55) +
      " 0 0 1 " +
      f(br * 0.9) +
      " " +
      f(-br * 0.4) +
      "L" +
      f(x - br * 0.1) +
      " " +
      f(y) +
      "Z";
    if (r() < 0.6) {
      var b2x = x + br * 1.3;
      D.dk +=
        "M" +
        f(b2x - br * 0.55) +
        " " +
        f(y) +
        "a" +
        f(br * 0.55) +
        " " +
        f(br * 0.45) +
        " 0 0 1 " +
        f(br * 1.1) +
        " 0Z";
    }
    return;
  }
  if (ty === "forge") {
    if (r() < 0.6) {
      D.dk +=
        "M" +
        f(x - 3.4 * s) +
        " " +
        f(y) +
        "v" +
        f(-3.6 * s) +
        "l" +
        f(3.4 * s) +
        " " +
        f(-2.4 * s) +
        "l" +
        f(3.4 * s) +
        " " +
        f(2.4 * s) +
        "v" +
        f(3.6 * s) +
        "Z";
      D.dk += "M" + f(x + 1.4 * s) + " " + f(y - 5 * s) + "v" + f(-3 * s) + "h" + f(1.6 * s) + "v" + f(4.2 * s) + "Z";
      D.ex += "M" + f(x - 1 * s) + " " + f(y) + "v" + f(-1.8 * s) + "h" + f(2 * s) + "v" + f(1.8 * s) + "Z";
      D.sl +=
        "M" +
        f(x + 2.2 * s) +
        " " +
        f(y - 8.4 * s) +
        "q" +
        f(-2 * s) +
        " " +
        f(-1.6 * s) +
        " 0 " +
        f(-3 * s) +
        "t0 " +
        f(-3 * s);
    } else {
      D.dk +=
        "M" +
        f(x - 3.2 * s) +
        " " +
        f(y - 3 * s) +
        "h" +
        f(6.4 * s) +
        "q" +
        f(-1.6 * s) +
        " " +
        f(1 * s) +
        " " +
        f(-2 * s) +
        " " +
        f(1.6 * s) +
        "v" +
        f(1.4 * s) +
        "h" +
        f(1.6 * s) +
        "v" +
        f(0.8 * s) +
        "h" +
        f(-5 * s) +
        "v" +
        f(-0.8 * s) +
        "h" +
        f(1.6 * s) +
        "v" +
        f(-1.4 * s) +
        "q" +
        f(-0.6 * s) +
        " " +
        f(-0.6 * s) +
        " " +
        f(-2.2 * s) +
        " " +
        f(-1.6 * s) +
        "Z";
      if (r() < 0.5) D.ex += "M" + f(x + 3.4 * s) + " " + f(y - 4 * s) + "h.01";
    }
    return;
  }
  if (ty === "mist") {
    if (r() < 0.5) {
      D.sl +=
        "M" +
        f(x - 6 * s) +
        " " +
        f(y) +
        "q" +
        f(3 * s) +
        " " +
        f(-2.4 * s) +
        " " +
        f(6 * s) +
        " 0t" +
        f(6 * s) +
        " 0M" +
        f(x - 3 * s) +
        " " +
        f(y - 2.6 * s) +
        "q" +
        f(2 * s) +
        " " +
        f(-1.6 * s) +
        " " +
        f(4 * s) +
        " 0";
    } else {
      D.ex +=
        "M" +
        f(x - 1.4 * s) +
        " " +
        f(y) +
        "L" +
        f(x - 0.4 * s) +
        " " +
        f(y - 6 * s) +
        "L" +
        f(x + 1.8 * s) +
        " " +
        f(y - 1 * s) +
        "Z";
      D.dk +=
        "M" +
        f(x + 2.6 * s) +
        " " +
        f(y - 2 * s) +
        "a" +
        f(2.2 * s) +
        " " +
        f(1.8 * s) +
        " 0 0 1 " +
        f(4.4 * s) +
        " 0Z";
      D.ex += "M" + f(x + 4.4 * s) + " " + f(y - 2 * s) + "v" + f(2 * s) + "h" + f(0.8 * s) + "v" + f(-2 * s) + "Z";
    }
    return;
  }
  if (ty === "tree" || ty === "orch") {
    var R = (ty === "orch" ? 2.4 : 3.3) * s;
    D.st += "M" + f(x) + " " + f(y) + "v" + f(-2.6 * s);
    D.dk +=
      "M" +
      f(x - R) +
      " " +
      f(y - 2.6 * s - R) +
      "a" +
      f(R) +
      " " +
      f(R) +
      " 0 1 0 " +
      f(2 * R) +
      " 0a" +
      f(R) +
      " " +
      f(R) +
      " 0 1 0 " +
      f(-2 * R) +
      " 0";
    D.lt +=
      "M" +
      f(x - R * 0.75) +
      " " +
      f(y - 2.6 * s - R * 1.15) +
      "a" +
      f(R * 0.5) +
      " " +
      f(R * 0.5) +
      " 0 1 0 " +
      f(R) +
      " 0a" +
      f(R * 0.5) +
      " " +
      f(R * 0.5) +
      " 0 1 0 " +
      f(-R) +
      " 0";
    if (ty === "orch" && r() < 0.6) D.ex += "M" + f(x + R * 0.3) + " " + f(y - 2.6 * s - R * 0.5) + "h.01";
    return;
  }
  if (ty === "pine" || ty === "snow") {
    var h = 8 * s,
      w = 3.4 * s;
    D.dk += "M" + f(x) + " " + f(y - h) + "L" + f(x + w) + " " + f(y) + "L" + f(x - w) + " " + f(y) + "Z";
    D.lt += "M" + f(x) + " " + f(y - h) + "L" + f(x - w) + " " + f(y) + "L" + f(x - w * 0.15) + " " + f(y) + "Z";
    D.st += "M" + f(x) + " " + f(y) + "v" + f(1.6 * s);
    if (ty === "snow") {
      D.ex +=
        "M" +
        f(x) +
        " " +
        f(y - h) +
        "L" +
        f(x + w * 0.38) +
        " " +
        f(y - h * 0.6) +
        "L" +
        f(x - w * 0.38) +
        " " +
        f(y - h * 0.6) +
        "Z";
      for (var i = 0; i < 2; i++)
        D.sl += "M" + f(x + (r() - 0.5) * 14 * s) + " " + f(y + (r() - 0.3) * 6 * s) + "h" + f(2 * s);
    }
    return;
  }
  if (ty === "mtn" || ty === "volc") {
    var w2 = 8 * s,
      h2 = 10 * s,
      o = (r() - 0.5) * 2 * s;
    D.lt +=
      "M" + f(x - w2) + " " + f(y) + "L" + f(x + o) + " " + f(y - h2) + "L" + f(x + o + 1.2 * s) + " " + f(y) + "Z";
    D.dk +=
      "M" + f(x + o) + " " + f(y - h2) + "L" + f(x + w2) + " " + f(y) + "L" + f(x + o + 1.2 * s) + " " + f(y) + "Z";
    D.st += "M" + f(x - w2) + " " + f(y) + "L" + f(x + o) + " " + f(y - h2) + "L" + f(x + w2) + " " + f(y);
    if (ty === "volc") {
      D.ex +=
        "M" +
        f(x + o - 1.6 * s) +
        " " +
        f(y - h2 + 0.6) +
        "q" +
        f(1.6 * s) +
        " " +
        f(-2.6 * s) +
        " " +
        f(3.2 * s) +
        " 0z";
      D.sl += "M" + f(x + o) + " " + f(y - h2 - 2 * s) + "q" + f(2 * s) + " " + f(-3 * s) + " 0 " + f(-6 * s);
    } else
      D.ex +=
        "M" +
        f(x + o) +
        " " +
        f(y - h2) +
        "L" +
        f(x + o + 2.6 * s) +
        " " +
        f(y - h2 * 0.66) +
        "L" +
        f(x + o + 0.6 * s) +
        " " +
        f(y - h2 * 0.72) +
        "L" +
        f(x + o - 0.8 * s) +
        " " +
        f(y - h2 * 0.6) +
        "L" +
        f(x + o - 2.8 * s) +
        " " +
        f(y - h2 * 0.68) +
        "Z";
    var w3 = 5 * s,
      x3 = x + (r() < 0.5 ? -1 : 1) * 7 * s,
      y3 = y + 1.5 * s;
    D.lt +=
      "M" + f(x3 - w3) + " " + f(y3) + "L" + f(x3) + " " + f(y3 - 6 * s) + "L" + f(x3 + 0.8 * s) + " " + f(y3) + "Z";
    D.dk +=
      "M" + f(x3) + " " + f(y3 - 6 * s) + "L" + f(x3 + w3) + " " + f(y3) + "L" + f(x3 + 0.8 * s) + " " + f(y3) + "Z";
    D.st += "M" + f(x3 - w3) + " " + f(y3) + "L" + f(x3) + " " + f(y3 - 6 * s) + "L" + f(x3 + w3) + " " + f(y3);
    return;
  }
  if (ty === "hill") {
    var w4 = 7 * s;
    D.dk += "M" + f(x - w4) + " " + f(y) + "Q" + f(x) + " " + f(y - 8 * s) + " " + f(x + w4) + " " + f(y) + "Z";
    D.lt +=
      "M" +
      f(x - w4) +
      " " +
      f(y) +
      "Q" +
      f(x - 2 * s) +
      " " +
      f(y - 8 * s) +
      " " +
      f(x + 0.5 * s) +
      " " +
      f(y - 3.6 * s) +
      "Q" +
      f(x - 2 * s) +
      " " +
      f(y - 1 * s) +
      " " +
      f(x - w4 * 0.2) +
      " " +
      f(y) +
      "Z";
    D.st += "M" + f(x + 2.5 * s) + " " + f(y - 2 * s) + "l1.2 1.6M" + f(x + 4.5 * s) + " " + f(y - 1.2 * s) + "l1 1.2";
    return;
  }
  if (ty === "tuft") {
    D.st +=
      "M" +
      f(x - 2 * s) +
      " " +
      f(y) +
      "l" +
      f(-0.6 * s) +
      " " +
      f(-2.4 * s) +
      "M" +
      f(x) +
      " " +
      f(y) +
      "v" +
      f(-3.2 * s) +
      "M" +
      f(x + 2 * s) +
      " " +
      f(y) +
      "l" +
      f(0.6 * s) +
      " " +
      f(-2.4 * s);
    if (r() < 0.5) D.sl += "M" + f(x - 4 * s) + " " + f(y + 2 * s) + "h" + f(8 * s);
    return;
  }
  if (ty === "field") {
    var a = (r() - 0.5) * 0.8,
      c1 = Math.cos(a),
      s1 = Math.sin(a),
      fw = 7 * s,
      fh = 4.4 * s;
    function pt(u, v) {
      return f(x + u * c1 - v * s1) + " " + f(y + u * s1 + v * c1);
    }
    D.fl += "M" + pt(-fw, -fh) + "L" + pt(fw, -fh) + "L" + pt(fw, fh) + "L" + pt(-fw, fh) + "Z";
    for (var q = -1; q <= 1; q++) D.sl += "M" + pt(-fw + 1.2, q * fh * 0.55) + "L" + pt(fw - 1.2, q * fh * 0.55);
    if (r() < 0.5) {
      var tx = x + (r() - 0.5) * 10 * s,
        ty2 = y + fh + 2 * s;
      D.dk +=
        "M" +
        f(tx - 2 * s) +
        " " +
        f(ty2 - 2 * s) +
        "a" +
        f(2 * s) +
        " " +
        f(2 * s) +
        " 0 1 0 " +
        f(4 * s) +
        " 0a" +
        f(2 * s) +
        " " +
        f(2 * s) +
        " 0 1 0 " +
        f(-4 * s) +
        " 0";
    }
    return;
  }
  if (ty === "reed") {
    D.st +=
      "M" +
      f(x - 1.5 * s) +
      " " +
      f(y) +
      "v" +
      f(-4 * s) +
      "M" +
      f(x) +
      " " +
      f(y) +
      "v" +
      f(-5.4 * s) +
      "M" +
      f(x + 1.5 * s) +
      " " +
      f(y) +
      "v" +
      f(-3.6 * s);
    D.dk += "M" + f(x - 0.4 * s) + " " + f(y - 6.6 * s) + "h" + f(0.8 * s) + "v" + f(2 * s) + "h" + f(-0.8 * s) + "Z";
    D.sl +=
      "M" +
      f(x - 5 * s) +
      " " +
      f(y + 1.6 * s) +
      "h" +
      f(4 * s) +
      "M" +
      f(x + 1 * s) +
      " " +
      f(y + 2.4 * s) +
      "h" +
      f(4 * s);
    return;
  }
  if (ty === "dune") {
    D.st +=
      "M" +
      f(x - 7 * s) +
      " " +
      f(y) +
      "q" +
      f(3.5 * s) +
      " " +
      f(-3.4 * s) +
      " " +
      f(7 * s) +
      " 0q" +
      f(3.5 * s) +
      " " +
      f(-3.4 * s) +
      " " +
      f(7 * s) +
      " 0";
    D.sl += "M" + f(x - 5 * s) + " " + f(y - 1.2 * s) + "q" + f(2.5 * s) + " " + f(-2.4 * s) + " " + f(5 * s) + " 0";
    return;
  }
  if (ty === "crack") {
    D.st +=
      "M" +
      f(x - 5 * s) +
      " " +
      f(y) +
      "l" +
      f(3 * s) +
      " " +
      f(-1.5 * s) +
      "l" +
      f(2.5 * s) +
      " " +
      f(2 * s) +
      "l" +
      f(3 * s) +
      " " +
      f(-2 * s) +
      "M" +
      f(x - 2 * s) +
      " " +
      f(y - 1.5 * s) +
      "l" +
      f(-0.5 * s) +
      " " +
      f(-2.5 * s);
    return;
  }
  if (ty === "glow") {
    for (var gi = 0; gi < 3; gi++) {
      var gx = x + (r() - 0.5) * 9 * s,
        gy = y + (r() - 0.5) * 7 * s,
        gr = (0.6 + r() * 0.8) * s;
      D.ex +=
        "M" +
        f(gx - gr) +
        " " +
        f(gy) +
        "a" +
        f(gr) +
        " " +
        f(gr) +
        " 0 1 0 " +
        f(2 * gr) +
        " 0a" +
        f(gr) +
        " " +
        f(gr) +
        " 0 1 0 " +
        f(-2 * gr) +
        " 0";
    }
    D.st += "M" + f(x - 3 * s) + " " + f(y + 2 * s) + "q" + f(3 * s) + " " + f(-2 * s) + " " + f(6 * s) + " 0";
    return;
  }
  if (ty === "shroom") {
    var cr = 3 * s;
    D.dk += "M" + f(x - cr) + " " + f(y - 2.4 * s) + "a" + f(cr) + " " + f(cr * 0.85) + " 0 0 1 " + f(2 * cr) + " 0Z";
    D.ex += "M" + f(x - 0.7 * s) + " " + f(y - 2.4 * s) + "h" + f(1.4 * s) + "v" + f(2.6 * s) + "h" + f(-1.4 * s) + "Z";
    D.lt += "M" + f(x - cr * 0.4) + " " + f(y - 4 * s) + "a" + f(0.6 * s) + " " + f(0.6 * s) + " 0 1 0 .1 0";
    return;
  }
  if (ty === "wave") {
    D.st +=
      "M" +
      f(x - 6 * s) +
      " " +
      f(y) +
      "q" +
      f(1.5 * s) +
      " " +
      f(-2.2 * s) +
      " " +
      f(3 * s) +
      " 0t" +
      f(3 * s) +
      " 0t" +
      f(3 * s) +
      " 0t" +
      f(3 * s) +
      " 0";
    return;
  }
}
