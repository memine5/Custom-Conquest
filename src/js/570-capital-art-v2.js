/* ===== capital city art v2 (shared with the evolution preview page) ===== */
var CITYTH = {
  field: { w: "#d6c7a2", wd: "#8f8064", sh: "cone", hs: "cottage" },
  dead: { w: "#6f7a6c", wd: "#2e3a2e", sh: "crooked", win: "#9dff8a", x: "graves", hs: "crooked", sail: "#2b2a30" },
  thorn: { w: "#a58456", wd: "#5e4528", sh: "cone", x: "brambles", hs: "hut", sail: "#cdb78a" },
  blood: { w: "#7a2c2c", wd: "#3a1214", sh: "spike", win: "#ff5a3a", x: "bloodpool", hs: "gothic", sail: "#5a0c10" },
  gold: { w: "#efdcab", wd: "#a8915a", sh: "dome", rr: "#e8b923", x: "stall", hs: "dome", sail: "#f4e2a6" },
  wind: { w: "#e1dccf", wd: "#9a9486", sh: "cone", x: "flags", hs: "mill", sail: "#f3f1ea" },
  fate: { w: "#f4f2ec", wd: "#b3aea3", sh: "spike", x: "rune", hs: "obelisk", sail: "#ffffff" },
  star: { w: "#cfc8ec", wd: "#7d76a8", sh: "dome", x: "star", hs: "observ", sail: "#e9e2ff" },
  rock: { w: "#a39d93", wd: "#625d55", sh: "flat", x: "wallseg", hs: "block", sail: "#c9c2b4" },
  forge: { w: "#625a53", wd: "#2f2925", sh: "flat", x: "smoke", win: "#ffa13a", hs: "workshop", sail: "#4a4440" },
  ember: { w: "#4a3d36", wd: "#1c1612", sh: "spike", win: "#ff7a1a", x: "embers", hs: "crooked", sail: "#3a2a24" },
  frost: { w: "#cfe8f0", wd: "#6a98ac", sh: "spike", win: "#8ff0d0", x: "ice", hs: "obelisk", sail: "#d6f2ff" },
  haze: { w: "#463d5e", wd: "#201a30", sh: "dome", win: "#ffd27a", x: "lantern", hs: "gothic", sail: "#9c8cc8" },
  mist: { w: "#54476a", wd: "#2a2236", sh: "crooked", x: "mirror", win: "#dccdff", hs: "tent", sail: "#bfb0e6" },
  beast: { w: "#9a7a52", wd: "#4a3320", sh: "cone", x: "pelt", hs: "hut", sail: "#d9c6a0" },
  chord: { w: "#e6d2a8", wd: "#9a7a48", sh: "dome", rr: "#c9852a", x: "notes", hs: "dome", sail: "#fff0c8" },
  eclipse: { w: "#8a8fa8", wd: "#3a3d52", sh: "dome", rr: "#d9a93a", x: "sunmoon", win: "#f2d27a", hs: "observ", sail: "#c8d2ff" },
  oath: { w: "#f1e8cc", wd: "#a8903f", sh: "dome", rr: "#e0b84a", win: "#fff6cf", x: "halos", hs: "dome", sail: "#fff6cf" },
  pact: { w: "#5a3a6a", wd: "#2a1630", sh: "spike", win: "#e8a0ff", x: "ring", hs: "crooked", sail: "#e8a0ff" },
  arcana: { w: "#4a4f9a", wd: "#23265a", sh: "spike", win: "#e8ebff", x: "runes", hs: "obelisk", sail: "#aab0ff" },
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
function cityRoofD(cx, top, w, h, sh) {
  var f = cityF;
  if (sh === "dome")
    return "M" + f(cx - w / 2) + " " + f(top) + "a" + f(w / 2) + " " + f(h * 0.9) + " 0 0 1 " + f(w) + " 0Z";
  if (sh === "flat") {
    var d = "M" + f(cx - w / 2) + " " + f(top) + "v" + f(-h * 0.35),
      n = Math.max(2, Math.round(w / 2.2)),
      sw = w / (2 * n - 1);
    for (var i = 0; i < 2 * n - 1; i++) {
      d += "h" + f(sw) + (i < 2 * n - 2 ? "v" + f(i % 2 ? -h * 0.35 : h * 0.35) : "");
    }
    return d + "v" + f(h * 0.35) + "Z";
  }
  if (sh === "spike")
    return (
      "M" +
      f(cx - w / 2) +
      " " +
      f(top) +
      "L" +
      f(cx) +
      " " +
      f(top - h * 1.5) +
      "L" +
      f(cx + w / 2) +
      " " +
      f(top) +
      "Z"
    );
  if (sh === "crooked")
    return (
      "M" +
      f(cx - w / 2) +
      " " +
      f(top) +
      "Q" +
      f(cx - w * 0.1) +
      " " +
      f(top - h * 0.8) +
      " " +
      f(cx + w * 0.35) +
      " " +
      f(top - h * 1.3) +
      "Q" +
      f(cx + w * 0.15) +
      " " +
      f(top - h * 0.5) +
      " " +
      f(cx + w / 2) +
      " " +
      f(top) +
      "Z"
    );
  return (
    "M" +
    f(cx - w / 2 - 0.6) +
    " " +
    f(top) +
    "L" +
    f(cx) +
    " " +
    f(top - h) +
    "L" +
    f(cx + w / 2 + 0.6) +
    " " +
    f(top) +
    "Z"
  );
}
/* ---- the castle (drawn unscaled around x,y; caller scales) ---- returns top y */
function cityCastle(mk, g, o) {
  var T = CITYTH[o.th] || CITYTH.field,
    lv = o.lv | 0,
    x = o.x,
    y = o.y,
    col = o.col || "#888",
    roof = T.rr || cityMix(col, 0.85),
    win = T.win || "#2a2118",
    f = cityF,
    topY = y;
  function P(d, fl, st, sw) {
    return cityP(mk, g, d, fl, st, sw);
  }
  function tower(cx, base, w, h, rh, op) {
    op = op || {};
    P("M" + f(cx - w / 2) + " " + f(base) + "v" + f(-h) + "h" + f(w) + "v" + f(h) + "Z", T.w, T.wd, 0.5);
    P("M" + f(cx + w * 0.1) + " " + f(base) + "v" + f(-h) + "h" + f(w * 0.4) + "v" + f(h) + "Z", T.wd).setAttribute(
      "opacity",
      ".28",
    );
    var sh = op.sh || T.sh;
    P(cityRoofD(cx, base - h, w + 1, rh, sh), op.gold ? "#f2c94c" : roof, cityMix(roof, 0.55), 0.45);
    if (h > 5) {
      var ww = Math.max(0.8, w * 0.22);
      P("M" + f(cx - ww / 2) + " " + f(base - h * 0.62) + "h" + f(ww) + "v" + f(ww * 1.5) + "h" + f(-ww) + "Z", win);
    }
    var top =
      base - h - (sh === "spike" ? rh * 1.5 : sh === "crooked" ? rh * 1.3 : sh === "flat" ? rh * 0.35 : rh * 0.9);
    if (top < topY) topY = top;
    if (op.flag || T.x === "flags") {
      P("M" + f(cx) + " " + f(top) + "v-4l3.2 1-3.2 1Z", col, cityMix(col, 0.5), 0.3);
      P("M" + f(cx) + " " + f(top) + "v-4", "none", "#2a1d0e", 0.4);
      if (top - 4 < topY) topY = top - 4;
    }
    if (T.x === "star" && op.big) {
      P(
        "M" + f(cx) + " " + f(top - 3.4) + "l.9 2 2.1.2-1.6 1.4.5 2.1-1.9-1.1-1.9 1.1.5-2.1-1.6-1.4 2.1-.2z",
        "#fff2a8",
        "#b8932c",
        0.3,
      );
    }
    if (T.x === "smoke" && op.big) {
      P(
        "M" + f(cx + w * 0.25) + " " + f(top) + "q-2 -2.4 0 -4.6t0 -4.6",
        "none",
        "rgba(90,84,80,.6)",
        1.4,
      ).setAttribute("class", "citysmoke");
    }
  }
  var b = y + 1,
    big = lv >= 4,
    grand = lv >= 7,
    W;
  if (!big) {
    W = 14;
    P("M" + f(x - 7) + " " + f(b) + "v-5h14v5Z", T.w, T.wd, 0.5);
    P(cityRoofD(x, b - 5, 14, 2.4, "flat"), T.w, T.wd, 0.4);
    P("M" + f(x - 1.4) + " " + f(b) + "v-2.6a1.4 1.4 0 0 1 2.8 0v2.6Z", T.wd);
    tower(x - 5, b, 3.4, 8, 2.6);
    tower(x + 5, b, 3.4, 8, 2.6);
    tower(x, b - 3, 5.6, 11, 3.4, { flag: true, big: true });
  } else {
    W = grand ? 30 : 22;
    var Hh = grand ? 8 : 6.5;
    P("M" + f(x - W / 2) + " " + f(b) + "v" + f(-Hh) + "h" + f(W) + "v" + f(Hh) + "Z", T.w, T.wd, 0.55);
    P(cityRoofD(x, b - Hh, W, 3, "flat"), T.w, T.wd, 0.45);
    P("M" + f(x - 2) + " " + f(b) + "v-3.6a2 2 0 0 1 4 0v3.6Z", T.wd);
    if (grand) {
      tower(x - W / 2, b, 5, 15, 3.4);
      tower(x + W / 2, b, 5, 15, 3.4);
      tower(x - 7.5, b - 4, 5.6, 17.5, 4, { flag: true });
      tower(x + 7.5, b - 4, 5.6, 17.5, 4, { flag: true });
      tower(x, b - 6, 9, 20, 5.4, { flag: true, big: true, gold: true });
      P("M" + f(x - 4.5) + " " + f(b - 16) + "h9", "none", "#f2c94c", 0.9);
    } else {
      tower(x - W / 2 + 1, b, 4.2, 10, 3);
      tower(x + W / 2 - 1, b, 4.2, 10, 3);
      tower(x, b - 4, 7.2, 15, 4.4, { flag: true, big: true });
    }
  }
  if (T.x === "brambles") {
    P("M" + f(x - W / 2 - 1) + " " + f(b) + "q1.5 -4 0 -7M" + f(x - W / 2 - 3) + " " + f(b) + "q-1 -3 .5 -5M" + f(x + W / 2 + 1) + " " + f(b) + "q-1.5 -4 0 -6", "none", "#4a3a22", 0.9);
    P("M" + f(x - W / 2 - 1.8) + " " + f(b - 4) + "l-1.2 -.8M" + f(x + W / 2 + 0.2) + " " + f(b - 3) + "l1.2 -.8", "none", "#6a3b2a", 0.7);
    P("M" + f(x - W / 2) + " " + f(b - 1) + "q3 -4 6 -1t6 -2t6 1", "none", "#3f7f3a", 0.9);
  }
  if (T.x === "graves") {
    P("M" + f(x - W / 2 - 4.4) + " " + f(b + 1) + "v-4a1.4 1.4 0 0 1 2.8 0v4z", "#8c8a96", "#34323c", 0.3);
    P("M" + f(x + W / 2 + 2) + " " + f(b + 0.6) + "v-2.4M" + f(x + W / 2 + 2) + " " + f(b - 1.8) + "l-.7 -1.1M" + f(x + W / 2 + 2) + " " + f(b - 1.8) + "v-1.3M" + f(x + W / 2 + 2) + " " + f(b - 1.8) + "l.7 -1.1", "none", "#d7e6c4", 0.6);
    P("M" + f(x - W / 2 - 6) + " " + f(b - 1) + "q3 -2.4 6 0t6 0", "none", "rgba(141,255,122,.5)", 1.1).setAttribute("class", "citymist");
  }
  if (T.x === "bloodpool") {
    P("M" + f(x + W / 2 + 1.5) + " " + f(b) + "a3.4 1.2 0 1 0 6.8 0a3.4 1.2 0 1 0 -6.8 0z", "#7d0c12", "none", 0).setAttribute("opacity", ".9");
    for (var s2 = -1; s2 <= 1; s2++)
      P("M" + f(x - W / 2 - 3 + s2 * 2.2 - 0.8) + " " + f(b + 0.6) + "l.8 -3.4l.8 3.4z", "#e9e2cf", "#3a2f22", 0.25);
  }
  if (T.x === "stall") {
    var sx = x + W / 2 + 2;
    P("M" + f(sx) + " " + f(b) + "v-4.6M" + f(sx + 5) + " " + f(b) + "v-4.6", "none", "#7a5a2a", 0.6);
    for (var c2 = 0; c2 < 4; c2++)
      P("M" + f(sx + c2 * 1.25) + " " + f(b - 4.6) + "h1.25l.3 1.6h-1.25z", c2 % 2 ? "#f4e2a6" : "#d6342a", "#5a3a12", 0.2);
    P("M" + f(sx + 0.8) + " " + f(b) + "v-1.2h3.4v1.2z", "#a8915a", "#5a3a12", 0.2);
    P("M" + f(sx - 5.4) + " " + f(b) + "a1.6 .8 0 1 1 3.2 0a1.6 .8 0 1 1 -3.2 0M" + f(sx - 5.4) + " " + f(b - 1.2) + "a1.6 .8 0 1 1 3.2 0a1.6 .8 0 1 1 -3.2 0", "#f2c43d", "#8a6a12", 0.3);
  }
  if (T.x === "rune") {
    P(
      "M" + f(x - 1.4) + " " + f(b - 6) + "l1.4 1.4l1.4 -1.4M" + f(x) + " " + f(b - 4.6) + "v1.6",
      "none",
      "#7a6cff",
      0.6,
    );
  }
  if (T.x === "embers") {
    [-1, 1].forEach(function (sd) {
      var fx = x + sd * (W / 2 + 3);
      P("M" + f(fx) + " " + f(b) + "v-2", "none", "#1c1612", 0.9);
      P("M" + f(fx) + " " + f(b - 2) + "q-1.5 -2.6 0 -5q1.5 2.4 0 5z", "#ff8a2a", "#a8330a", 0.25).setAttribute("class", "citysmoke");
    });
  }
  if (T.x === "ice") {
    [-1, 1].forEach(function (sd) {
      var fx = x + sd * (W / 2 + 2.4);
      P("M" + f(fx - 1.2) + " " + f(b + 0.5) + "l1.2 -5.4l1.2 5.4z", "#dff6ff", "#5a8aa0", 0.25);
      P("M" + f(fx + sd * 2.4) + " " + f(b + 0.5) + "l.8 -3.2l.8 3.2z", "#bfe6f0", "#5a8aa0", 0.2);
    });
    P("M" + f(x - W / 2 - 5) + " " + f(b + 0.5) + "q-2 -3 0 -6q2 -2 0 -4", "none", "#1d5a4a", 0.9);
  }
  if (T.x === "lantern") {
    P("M" + f(x + W / 2 + 2) + " " + f(b + 0.5) + "v-6.4h-2.2", "none", "#2a2040", 0.6);
    P("M" + f(x + W / 2 - 0.6) + " " + f(b - 5.6) + "h1.8v2.2h-1.8z", "#ffd27a", "#8a6a22", 0.25);
    P("M" + f(x - W / 2 - 8) + " " + f(b - 1) + "q4 -2.4 8 0t8 0", "none", "rgba(190,170,240,.5)", 1.1).setAttribute("class", "citymist");
  }
  if (T.x === "wallseg") {
    P("M" + f(x - W / 2 - 7) + " " + f(b + 0.8) + "v-3h5v3z", "#a39d93", "#4a463f", 0.3);
    for (var m2 = 0; m2 < 3; m2++) P("M" + f(x - W / 2 - 7 + m2 * 2.1) + " " + f(b - 2.2) + "h1.2v-1h-1.2z", "#a39d93", "#4a463f", 0.25);
    P("M" + f(x + W / 2 + 2) + " " + f(b + 0.6) + "l1.4 -1.6l1.4 1.6l1.4 -1.6l1.4 1.6", "none", "#2b2b30", 0.5);
  }
  if (T.x === "mirror") {
    P("M" + f(x - W / 2 - 5) + " " + f(b + 0.8) + "l1.4 -1.2l1.4 1.2", "none", "#6a5a8a", 0.5);
    P("M" + f(x - W / 2 - 3.6) + " " + f(b - 1.2) + "a1.6 2.8 0 1 0 .01 0z", "rgba(220,205,255,.45)", "#dccdff", 0.6);
    P("M" + f(x - W / 2 - 3.6 + 0.6) + " " + f(b - 4) + "l-1 1.4", "none", "#ffffff", 0.4);
    P("M" + f(x + W / 2 + 1) + " " + f(b - 1) + "q4 -2.4 8 0t8 0", "none", "rgba(230,220,255,.6)", 1.2).setAttribute("class", "citymist");
  }
  if (o.th === "forge") {
    var ax = x - W / 2 - 4;
    P("M" + f(ax - 2) + " " + f(b + 0.6) + "h4l-.7 -1.6h-2.6z", "#3b3835", "#161412", 0.25);
    P("M" + f(ax - 3.4) + " " + f(b - 1.2) + "l2 .4h3.4v-1.4h-5.4z", "#4a4642", "#161412", 0.25);
    P("M" + f(ax - 1) + " " + f(b - 2.8) + "h2v1.4h-2z", "#ff8a2a", "#a8330a", 0.2);
  }
  if (o.th === "star") {
    var cx0 = x - W / 2 - 6;
    P("M" + f(cx0) + " " + f(b - 3) + "L" + f(cx0 + 3) + " " + f(b - 5.4) + "L" + f(cx0 + 6) + " " + f(b - 3.2), "none", "#e9e2ff", 0.3).setAttribute("stroke-dasharray", "1 1");
    P("M" + f(cx0) + " " + f(b - 3) + "h.01M" + f(cx0 + 3) + " " + f(b - 5.4) + "h.01M" + f(cx0 + 6) + " " + f(b - 3.2) + "h.01", "none", "#fff3b8", 1.4);
  }
  if (T.x === "pelt") {
    var px2 = x + W / 2 + 2.6;
    P("M" + f(px2) + " " + f(b + 0.6) + "v-6M" + f(px2 - 2.4) + " " + f(b - 5.4) + "h4.8", "none", "#5a3f22", 0.6);
    P("M" + f(px2 - 2.2) + " " + f(b - 5.2) + "h4.4l-.5 3.4l-1 -.6l-1 .8l-.9 -1z", "#b8742f", "#5a3a14", 0.25);
    P("M" + f(x - W / 2 - 5) + " " + f(b + 0.5) + "a2 1.2 0 0 1 4 0z", "#8a5a2b", "#3a2410", 0.3);
  }
  if (T.x === "notes") {
    P("M" + f(x - W / 2 - 3) + " " + f(b - 3) + "a.9 .7 0 1 0 .01 0zM" + f(x - W / 2 - 2.1) + " " + f(b - 3) + "v-4.4q1.8 .4 1.4 2", "#2b2118", "#2b2118", 0.5);
    P("M" + f(x + W / 2 + 3) + " " + f(b - 5) + "a.8 .6 0 1 0 .01 0zM" + f(x + W / 2 + 3.8) + " " + f(b - 5) + "v-3.6q1.5 .3 1.2 1.7", "#2b2118", "#2b2118", 0.5);
  }
  if (T.x === "sunmoon") {
    var dx = x + W / 2 + 4;
    P("M" + f(dx) + " " + f(b - 7) + "a2.2 2.2 0 0 0 0 4.4z", "#f2c43d", "none", 0);
    P("M" + f(dx) + " " + f(b - 7) + "a2.2 2.2 0 0 1 0 4.4z", "#aab8ff", "none", 0);
    P("M" + f(dx) + " " + f(b - 2.6) + "v2.8", "none", "#3a3d52", 0.7);
  }
  if (T.x === "halos") {
    P("M" + f(x - W / 2 - 5) + " " + f(b + 0.4) + "a5 1.3 0 1 0 .01 0z", "rgba(255,246,207,.35)", "#e0b84a", 0.5);
    P("M" + f(x + W / 2 + 4) + " " + f(b - 7) + "a2.2 .8 0 1 0 .01 0z", "none", "#e0b84a", 0.7);
    P("M" + f(x + W / 2 + 4) + " " + f(b - 6.4) + "v6.2", "none", "#a8903f", 0.6);
  }
  if (T.x === "ring") {
    P("M" + f(x - W / 2 - 7) + " " + f(b + 0.4) + "a6 1.6 0 1 0 .01 0z", "rgba(232,160,255,.2)", "#e8a0ff", 0.5);
    [-4, -1.4, 1.4, 4].forEach(function (o) {
      P("M" + f(x - W / 2 - 7 + o) + " " + f(b - 0.2) + "a1 .9 0 0 1 2 0z", "#b86fd8", "#3a1f4a", 0.3);
    });
  }
  if (T.x === "runes") {
    P("M" + f(x - W / 2 - 8) + " " + f(b + 0.4) + "a8 1.8 0 1 0 .01 0z", "rgba(142,149,245,.2)", "#8e95f5", 0.5);
    P("M" + f(x + W / 2 + 4) + " " + f(b - 6) + "l.01.01M" + f(x - W / 2 - 4) + " " + f(b - 8) + "l.01.01", "none", "#e8ebff", 1.1);
  }
  return { top: topY, half: W / 2 + 2 };
}
/* ---- one building, in the colour's own architecture ---- */
function cityHouse(mk, g, hx, hy, s, o, r) {
  var T = CITYTH[o.th] || CITYTH.field,
    col = o.col || "#888",
    city = o.lv >= 5,
    roof = T.rr || (r() < 0.5 ? cityMix(col, 0.85) : cityMix(col, 0.62)),
    wl = cityMix(T.w, 1.06),
    wd = T.wd,
    win = T.win || "#2a2118",
    f = cityF,
    k = city ? 1.25 : 1;
  s *= k;
  function P(d, fl, st, sw) {
    return cityP(mk, g, d, fl, st, sw);
  }
  function box(w, h, fill) {
    P("M" + f(hx - w / 2) + " " + f(hy) + "v" + f(-h) + "h" + f(w) + "v" + f(h) + "Z", fill || wl, wd, 0.4);
  }
  function door() {
    P("M" + f(hx - 0.5 * s) + " " + f(hy) + "v" + f(-1.4 * s) + "h" + f(1 * s) + "v" + f(1.4 * s) + "Z", wd);
  }
  function wins(y0) {
    P(
      "M" +
        f(hx - 1.5 * s) +
        " " +
        f(y0) +
        "h" +
        f(0.9 * s) +
        "v" +
        f(0.9 * s) +
        "h" +
        f(-0.9 * s) +
        "ZM" +
        f(hx + 0.6 * s) +
        " " +
        f(y0) +
        "h" +
        f(0.9 * s) +
        "v" +
        f(0.9 * s) +
        "h" +
        f(-0.9 * s) +
        "Z",
      win,
    );
  }
  var hs = T.hs,
    tall = city && r() < 0.45;
  if (hs === "crooked") {
    var h = (tall ? 6.5 : 4.2) * s,
      w = 3.6 * s,
      lean = (r() - 0.5) * 1.6 * s;
    P(
      "M" +
        f(hx - w / 2) +
        " " +
        f(hy) +
        "L" +
        f(hx - w / 2 + lean * 0.4) +
        " " +
        f(hy - h) +
        "L" +
        f(hx + w / 2 + lean * 0.4) +
        " " +
        f(hy - h) +
        "L" +
        f(hx + w / 2) +
        " " +
        f(hy) +
        "Z",
      wl,
      wd,
      0.4,
    );
    P(
      "M" +
        f(hx - w / 2 + lean * 0.4 - 0.6) +
        " " +
        f(hy - h) +
        "Q" +
        f(hx + lean) +
        " " +
        f(hy - h - 2 * s) +
        " " +
        f(hx + lean * 1.6 + 1.2 * s) +
        " " +
        f(hy - h - 4.2 * s) +
        "Q" +
        f(hx + lean * 0.6) +
        " " +
        f(hy - h - 1 * s) +
        " " +
        f(hx + w / 2 + lean * 0.4 + 0.6) +
        " " +
        f(hy - h) +
        "Z",
      roof,
      cityMix(roof, 0.5),
      0.35,
    );
    P(
      "M" + f(hx - 0.4 * s) + " " + f(hy - h * 0.6) + "h" + f(0.9 * s) + "v" + f(1.1 * s) + "h" + f(-0.9 * s) + "Z",
      win,
    );
    if (r() < 0.3)
      P(
        "M" +
          f(hx + w / 2 + 1.2 * s) +
          " " +
          f(hy) +
          "v" +
          f(-2.2 * s) +
          "a" +
          f(0.9 * s) +
          " " +
          f(0.9 * s) +
          " 0 0 1 " +
          f(1.8 * s) +
          " 0v" +
          f(2.2 * s) +
          "Z",
        "#bdb6c4",
        "#3a3640",
        0.3,
      );
    return;
  }
  if (hs === "hut") {
    var rr = (tall ? 3.4 : 2.8) * s;
    P("M" + f(hx - rr) + " " + f(hy) + "v" + f(-1.6 * s) + "h" + f(2 * rr) + "v" + f(1.6 * s) + "Z", wl, wd, 0.4);
    P(
      "M" +
        f(hx - rr - 0.6) +
        " " +
        f(hy - 1.6 * s) +
        "Q" +
        f(hx) +
        " " +
        f(hy - 1.6 * s - rr * 1.9) +
        " " +
        f(hx + rr + 0.6) +
        " " +
        f(hy - 1.6 * s) +
        "Z",
      cityMix("#7a8a3a", 1.05),
      "#3c4a1c",
      0.4,
    );
    P(
      "M" + f(hx - rr * 0.6) + " " + f(hy - 2.4 * s) + "q" + f(rr * 0.6) + " " + f(-0.8 * s) + " " + f(rr * 1.2) + " 0",
      "none",
      "#3c4a1c",
      0.4,
    );
    door();
    if (tall) P("M" + f(hx + rr) + " " + f(hy - 1 * s) + "q1.4 -2 .2 -4", "none", "#3f7f3a", 0.6);
    return;
  }
  if (hs === "gothic") {
    var w2 = (tall ? 3.6 : 3.2) * s,
      h2 = (tall ? 7 : 4.6) * s;
    box(w2, h2);
    P(
      "M" +
        f(hx - w2 / 2 - 0.4) +
        " " +
        f(hy - h2) +
        "L" +
        f(hx) +
        " " +
        f(hy - h2 - 4.8 * s) +
        "L" +
        f(hx + w2 / 2 + 0.4) +
        " " +
        f(hy - h2) +
        "Z",
      roof,
      cityMix(roof, 0.45),
      0.35,
    );
    P(
      "M" +
        f(hx - 0.45 * s) +
        " " +
        f(hy - h2 * 0.7) +
        "v" +
        f(1.6 * s) +
        "h" +
        f(0.9 * s) +
        "v" +
        f(-1.6 * s) +
        "l" +
        f(-0.45 * s) +
        " " +
        f(-0.7 * s) +
        "Z",
      win,
    );
    P("M" + f(hx) + " " + f(hy - h2 - 4.8 * s) + "v" + f(-1.4 * s), "none", wd, 0.4);
    return;
  }
  if (hs === "dome") {
    var w3 = (tall ? 5 : 4.4) * s,
      h3 = (tall ? 4.6 : 3) * s;
    box(w3, h3);
    P(
      "M" + f(hx - w3 / 2) + " " + f(hy - h3) + "a" + f(w3 / 2) + " " + f(w3 * 0.45) + " 0 0 1 " + f(w3) + " 0Z",
      T.rr || "#e8b923",
      "#8a6a12",
      0.35,
    );
    P("M" + f(hx) + " " + f(hy - h3 - w3 * 0.45) + "v" + f(-1.2 * s), "none", "#8a6a12", 0.5);
    door();
    if (!tall && r() < 0.5)
      P(
        "M" + f(hx + w3 / 2) + " " + f(hy - 1.8 * s) + "l" + f(2.2 * s) + " " + f(1 * s) + "h" + f(-2.2 * s) + "Z",
        cityMix(col, 0.9),
        cityMix(col, 0.5),
        0.3,
      );
    return;
  }
  if (hs === "mill") {
    if (r() < 0.3) {
      P(
        "M" +
          f(hx - 1.8 * s) +
          " " +
          f(hy) +
          "L" +
          f(hx - 1.2 * s) +
          " " +
          f(hy - 6 * s) +
          "h" +
          f(2.4 * s) +
          "L" +
          f(hx + 1.8 * s) +
          " " +
          f(hy) +
          "Z",
        wl,
        wd,
        0.4,
      );
      P(cityRoofD(hx, hy - 6 * s, 2.8 * s, 1.8 * s, "cone"), roof, cityMix(roof, 0.5), 0.3);
      P(
        "M" +
          f(hx - 3.6 * s) +
          " " +
          f(hy - 8.8 * s) +
          "L" +
          f(hx + 3.6 * s) +
          " " +
          f(hy - 3 * s) +
          "M" +
          f(hx + 3.6 * s) +
          " " +
          f(hy - 8.8 * s) +
          "L" +
          f(hx - 3.6 * s) +
          " " +
          f(hy - 3 * s),
        "none",
        "#5a4630",
        0.55,
      ).setAttribute("class", "citymill");
      return;
    }
    var w4 = 4.6 * s,
      h4 = (tall ? 5 : 3) * s;
    box(w4, h4);
    P(
      "M" +
        f(hx - w4 / 2 - 0.5) +
        " " +
        f(hy - h4) +
        "L" +
        f(hx - w4 / 2 + 1) +
        " " +
        f(hy - h4 - 2.4 * s) +
        "L" +
        f(hx + w4 / 2 - 1) +
        " " +
        f(hy - h4 - 2.4 * s) +
        "L" +
        f(hx + w4 / 2 + 0.5) +
        " " +
        f(hy - h4) +
        "Z",
      roof,
      cityMix(roof, 0.5),
      0.35,
    );
    door();
    P(
      "M" +
        f(hx + w4 / 2 - 1) +
        " " +
        f(hy - h4 - 2.4 * s) +
        "v" +
        f(-2.6 * s) +
        "l" +
        f(2 * s) +
        " " +
        f(0.7 * s) +
        "l" +
        f(-2 * s) +
        " " +
        f(0.7 * s),
      col,
      cityMix(col, 0.5),
      0.25,
    );
    return;
  }
  if (hs === "obelisk") {
    if (r() < 0.35) {
      P(
        "M" +
          f(hx - 1 * s) +
          " " +
          f(hy) +
          "L" +
          f(hx - 0.7 * s) +
          " " +
          f(hy - 7 * s) +
          "L" +
          f(hx) +
          " " +
          f(hy - 8.2 * s) +
          "L" +
          f(hx + 0.7 * s) +
          " " +
          f(hy - 7 * s) +
          "L" +
          f(hx + 1 * s) +
          " " +
          f(hy) +
          "Z",
        wl,
        wd,
        0.4,
      );
      P(
        "M" +
          f(hx - 0.5 * s) +
          " " +
          f(hy - 5 * s) +
          "l" +
          f(0.5 * s) +
          " " +
          f(0.6 * s) +
          "l" +
          f(0.5 * s) +
          " " +
          f(-0.6 * s),
        "none",
        "#7a6cff",
        0.4,
      );
      return;
    }
    var rr2 = (tall ? 2.8 : 2.4) * s;
    P(
      "M" +
        f(hx - rr2) +
        " " +
        f(hy) +
        "v" +
        f(-2.6 * s) +
        "a" +
        f(rr2) +
        " " +
        f(rr2 * 0.7) +
        " 0 0 1 " +
        f(2 * rr2) +
        " 0v" +
        f(2.6 * s) +
        "Z",
      wl,
      wd,
      0.4,
    );
    P("M" + f(hx - rr2) + " " + f(hy - 2.6 * s) + "h" + f(2 * rr2), "none", roof, 0.8);
    door();
    return;
  }
  if (hs === "observ") {
    var w5 = 3.8 * s,
      h5 = (tall ? 6 : 3.6) * s;
    box(w5, h5);
    P(
      "M" + f(hx - w5 / 2) + " " + f(hy - h5) + "a" + f(w5 / 2) + " " + f(w5 / 2) + " 0 0 1 " + f(w5) + " 0Z",
      roof,
      cityMix(roof, 0.5),
      0.35,
    );
    P("M" + f(hx) + " " + f(hy - h5 - w5 * 0.3) + "l" + f(1.8 * s) + " " + f(-1.4 * s), "none", "#3a3450", 0.6);
    if (r() < 0.4)
      P(
        "M" + f(hx + 1.6 * s) + " " + f(hy - h5 - 3.4 * s) + "l.4 .9.9.1-.7.6.2.9-.8-.5-.8.5.2-.9-.7-.6.9-.1z",
        "#fff3b8",
      );
    P(
      "M" + f(hx - 0.4 * s) + " " + f(hy - h5 * 0.6) + "h" + f(0.8 * s) + "v" + f(0.8 * s) + "h" + f(-0.8 * s) + "Z",
      win,
    );
    return;
  }
  if (hs === "block") {
    var w6 = (tall ? 5.2 : 4.8) * s,
      h6 = (tall ? 5 : 3) * s;
    box(w6, h6);
    P(cityRoofD(hx, hy - h6, w6, 1.8 * s, "flat"), wl, wd, 0.35);
    P("M" + f(hx - w6 / 2) + " " + f(hy - h6 * 0.5) + "h" + f(w6), "none", wd, 0.3);
    door();
    return;
  }
  if (hs === "workshop") {
    var w7 = 5 * s,
      h7 = (tall ? 4.6 : 3.2) * s;
    box(w7, h7);
    P(
      "M" +
        f(hx - w7 / 2 - 0.4) +
        " " +
        f(hy - h7) +
        "L" +
        f(hx + w7 / 2 + 0.4) +
        " " +
        f(hy - h7 - 1.8 * s) +
        "V" +
        f(hy - h7) +
        "Z",
      "#4b4f55",
      "#24262a",
      0.35,
    );
    P(
      "M" +
        f(hx + w7 / 2 - 1.6 * s) +
        " " +
        f(hy - h7 - 1.2 * s) +
        "v" +
        f(-2.8 * s) +
        "h" +
        f(1.1 * s) +
        "v" +
        f(2.4 * s) +
        "Z",
      "#3a332e",
    );
    P("M" + f(hx - 1.6 * s) + " " + f(hy) + "v" + f(-1.6 * s) + "h" + f(1.8 * s) + "v" + f(1.6 * s) + "Z", win);
    if (r() < 0.6)
      P(
        "M" + f(hx + w7 / 2 - 1 * s) + " " + f(hy - h7 - 4.2 * s) + "q-1.4 -1.6 0 -3.2t0 -3.2",
        "none",
        "rgba(90,84,80,.55)",
        1,
      ).setAttribute("class", "citysmoke");
    return;
  }
  if (hs === "tent") {
    var w8 = (tall ? 3.4 : 4.4) * s;
    if (tall) {
      box(w8, 5 * s);
      P(
        "M" +
          f(hx - w8 / 2) +
          " " +
          f(hy - 5 * s) +
          "q" +
          f(w8 / 2) +
          " " +
          f(-1 * s) +
          " 0 " +
          f(-3.6 * s) +
          "q" +
          f(-w8 / 2) +
          " " +
          f(2.6 * s) +
          " " +
          f(-w8 / 2) +
          " " +
          f(3.6 * s) +
          "Z",
        roof,
        cityMix(roof, 0.5),
        0.35,
      );
      P(
        "M" +
          f(hx - w8 / 2) +
          " " +
          f(hy - 5 * s) +
          "q" +
          f(w8 / 2) +
          " " +
          f(-1 * s) +
          " " +
          f(w8 / 2) +
          " " +
          f(-3.6 * s) +
          "q0 " +
          f(2.6 * s) +
          " " +
          f(w8 / 2) +
          " " +
          f(3.6 * s) +
          "Z",
        roof,
        cityMix(roof, 0.5),
        0.35,
      );
      return;
    }
    P(
      "M" +
        f(hx - w8 / 2) +
        " " +
        f(hy) +
        "L" +
        f(hx) +
        " " +
        f(hy - 4.4 * s) +
        "L" +
        f(hx + w8 / 2) +
        " " +
        f(hy) +
        "Z",
      roof,
      cityMix(roof, 0.5),
      0.4,
    );
    P(
      "M" +
        f(hx) +
        " " +
        f(hy - 4.4 * s) +
        "L" +
        f(hx + 0.8 * s) +
        " " +
        f(hy) +
        "L" +
        f(hx - 0.6 * s) +
        " " +
        f(hy) +
        "Z",
      wd,
    );
    P(
      "M" +
        f(hx) +
        " " +
        f(hy - 4.4 * s) +
        "v" +
        f(-1.2 * s) +
        "l" +
        f(1.4 * s) +
        " " +
        f(0.4 * s) +
        "l" +
        f(-1.4 * s) +
        " " +
        f(0.4 * s),
      T.win || "#dccdff",
    );
    return;
  }
  var w9 = (city ? 4.6 : 4) * s,
    h9 = (tall ? 6.4 : city ? 4.4 : 3) * s;
  box(w9, h9);
  P(
    "M" +
      f(hx - w9 / 2 - 0.5) +
      " " +
      f(hy - h9) +
      "L" +
      f(hx) +
      " " +
      f(hy - h9 - 2.6 * s) +
      "L" +
      f(hx + w9 / 2 + 0.5) +
      " " +
      f(hy - h9) +
      "Z",
    roof,
    cityMix(roof, 0.5),
    0.35,
  );
  door();
  if (tall) wins(hy - h9 * 0.7);
}
function cityExtra(mk, g, hx, hy, s, o, r) {
  var T = CITYTH[o.th] || CITYTH.field,
    col = o.col || "#888",
    roof = T.rr || cityMix(col, 0.8),
    wl = cityMix(T.w, 1.06),
    wd = T.wd,
    win = T.win || "#2a2118",
    f = cityF,
    k = r();
  function P(d, fl, st, sw) {
    return cityP(mk, g, d, fl, st, sw);
  }
  if (k < 0.2) {
    var w = 8.4 * s,
      h = 2.8 * s;
    P("M" + f(hx - w / 2) + " " + f(hy) + "v" + f(-h) + "h" + f(w) + "v" + f(h) + "Z", wl, wd, 0.4);
    P(
      cityRoofD(hx, hy - h, w, 1.8 * s, T.sh === "dome" ? "dome" : T.sh === "flat" ? "flat" : "cone"),
      roof,
      cityMix(roof, 0.5),
      0.35,
    );
    for (var i = -1; i <= 1; i++)
      P(
        "M" +
          f(hx + i * 2.6 * s - 0.4 * s) +
          " " +
          f(hy - h * 0.7) +
          "h" +
          f(0.8 * s) +
          "v" +
          f(0.9 * s) +
          "h" +
          f(-0.8 * s) +
          "Z",
        win,
      );
    return;
  }
  if (k < 0.38) {
    var w2 = 2.6 * s,
      h2 = 7.5 * s;
    P("M" + f(hx - w2 / 2) + " " + f(hy) + "v" + f(-h2) + "h" + f(w2) + "v" + f(h2) + "Z", wl, wd, 0.4);
    P(cityRoofD(hx, hy - h2, w2 + 0.8, 2.6 * s, T.sh), roof, cityMix(roof, 0.5), 0.35);
    P(
      "M" + f(hx - 0.4 * s) + " " + f(hy - h2 * 0.65) + "h" + f(0.8 * s) + "v" + f(1.1 * s) + "h" + f(-0.8 * s) + "Z",
      win,
    );
    return;
  }
  if (k < 0.54) {
    var w3 = 4.4 * s,
      h3 = 3.6 * s;
    P("M" + f(hx - w3 / 2) + " " + f(hy) + "v" + f(-h3) + "h" + f(w3) + "v" + f(h3) + "Z", wl, wd, 0.4);
    P(
      "M" +
        f(hx - w3 / 2 - 0.4) +
        " " +
        f(hy - h3) +
        "L" +
        f(hx) +
        " " +
        f(hy - h3 - 2.2 * s) +
        "L" +
        f(hx + w3 / 2 + 0.4) +
        " " +
        f(hy - h3) +
        "Z",
      roof,
      cityMix(roof, 0.5),
      0.35,
    );
    P(
      "M" +
        f(hx + w3 / 2 - 1.6 * s) +
        " " +
        f(hy - h3 - 1 * s) +
        "v" +
        f(-4.4 * s) +
        "h" +
        f(1.6 * s) +
        "v" +
        f(5.4 * s) +
        "Z",
      wl,
      wd,
      0.35,
    );
    P(
      "M" +
        f(hx + w3 / 2 - 1.9 * s) +
        " " +
        f(hy - h3 - 5.4 * s) +
        "L" +
        f(hx + w3 / 2 - 0.8 * s) +
        " " +
        f(hy - h3 - 8 * s) +
        "L" +
        f(hx + w3 / 2 + 0.3 * s) +
        " " +
        f(hy - h3 - 5.4 * s) +
        "Z",
      roof,
      cityMix(roof, 0.5),
      0.3,
    );
    P(
      "M" +
        f(hx - 0.6 * s) +
        " " +
        f(hy) +
        "v" +
        f(-1.8 * s) +
        "a" +
        f(0.6 * s) +
        " " +
        f(0.6 * s) +
        " 0 0 1 " +
        f(1.2 * s) +
        " 0v" +
        f(1.8 * s) +
        "Z",
      wd,
    );
    return;
  }
  if (k < 0.68) {
    P("M" + f(hx - 3.6 * s) + " " + f(hy) + "h" + f(7.2 * s), "none", wd, 0.5);
    P(
      "M" + f(hx - 3 * s) + " " + f(hy) + "v" + f(-3 * s) + "M" + f(hx + 3 * s) + " " + f(hy) + "v" + f(-3 * s),
      "none",
      wd,
      0.5,
    );
    P(
      "M" +
        f(hx - 3.6 * s) +
        " " +
        f(hy - 3 * s) +
        "l" +
        f(1.2 * s) +
        " " +
        f(-1.6 * s) +
        "h" +
        f(4.8 * s) +
        "l" +
        f(1.2 * s) +
        " " +
        f(1.6 * s) +
        "Z",
      r() < 0.5 ? col : roof,
      cityMix(col, 0.5),
      0.3,
    );
    P(
      "M" +
        f(hx - 2.4 * s) +
        " " +
        f(hy - 0.4 * s) +
        "h" +
        f(1.4 * s) +
        "v" +
        f(-1 * s) +
        "h" +
        f(-1.4 * s) +
        "ZM" +
        f(hx + 1 * s) +
        " " +
        f(hy - 0.4 * s) +
        "h" +
        f(1.4 * s) +
        "v" +
        f(-1 * s) +
        "h" +
        f(-1.4 * s) +
        "Z",
      T.rr || "#c9a227",
    );
    return;
  }
  if (k < 0.8) {
    P(
      "M" +
        f(hx - 1.8 * s) +
        " " +
        f(hy) +
        "a" +
        f(1.8 * s) +
        " " +
        f(0.9 * s) +
        " 0 1 1 " +
        f(3.6 * s) +
        " 0a" +
        f(1.8 * s) +
        " " +
        f(0.9 * s) +
        " 0 1 1 " +
        f(-3.6 * s) +
        " 0",
      wl,
      wd,
      0.4,
    );
    P(
      "M" + f(hx - 1.6 * s) + " " + f(hy) + "v" + f(-3 * s) + "M" + f(hx + 1.6 * s) + " " + f(hy) + "v" + f(-3 * s),
      "none",
      wd,
      0.45,
    );
    P(cityRoofD(hx, hy - 3 * s, 4 * s, 1.6 * s, T.sh === "flat" ? "cone" : T.sh), roof, cityMix(roof, 0.5), 0.3);
    P(
      "M" + f(hx - 1 * s) + " " + f(hy - 0.2 * s) + "a" + f(1 * s) + " " + f(0.4 * s) + " 0 1 1 " + f(2 * s) + " 0Z",
      "#3d6f86",
    );
    return;
  }
  var tc =
    o.th === "dead"
      ? "#3a3540"
      : o.th === "blood"
        ? "#5a1a1a"
        : o.th === "gold"
          ? "#a89030"
          : o.th === "mist"
            ? "#4c3f66"
            : o.th === "star"
              ? "#b48cc8"
              : o.th === "forge"
                ? "#4a4a40"
                : o.th === "ember"
                  ? "#2a2420"
                  : o.th === "frost"
                    ? "#9fd8ee"
                    : o.th === "haze"
                      ? "#4a3f66"
                      : "#3f6f36";
  if (o.th === "dead" || o.th === "ember") {
    P(
      "M" +
        f(hx) +
        " " +
        f(hy) +
        "v" +
        f(-4.6 * s) +
        "M" +
        f(hx) +
        " " +
        f(hy - 2.4 * s) +
        "l" +
        f(-1.6 * s) +
        " " +
        f(-1.6 * s) +
        "M" +
        f(hx) +
        " " +
        f(hy - 3.4 * s) +
        "l" +
        f(1.4 * s) +
        " " +
        f(-1.4 * s),
      "none",
      tc,
      0.7,
    );
    if (o.th === "ember")
      P("M" + f(hx) + " " + f(hy - 4.4 * s) + "q" + f(-1.3 * s) + " " + f(-2.4 * s) + " 0 " + f(-4.2 * s) + "q" + f(1.3 * s) + " " + f(2 * s) + " 0 " + f(4.2 * s) + "z", "#ff8a2a", "#a8330a", 0.2);
    return;
  }
  P("M" + f(hx) + " " + f(hy) + "v" + f(-1.6 * s), "none", "#4a3018", 0.6);
  P(
    "M" +
      f(hx - 2 * s) +
      " " +
      f(hy - 1.4 * s - 1.8 * s) +
      "a" +
      f(2 * s) +
      " " +
      f(1.9 * s) +
      " 0 1 0 " +
      f(4 * s) +
      " 0a" +
      f(2 * s) +
      " " +
      f(1.9 * s) +
      " 0 1 0 " +
      f(-4 * s) +
      " 0",
    tc,
    cityMix(tc, 0.5),
    0.3,
  );
}
/* ---- geometry helpers ---- */
function cityPolyOf(d) {
  var n = (d.match(/-?\d+(\.\d+)?/g) || []).map(Number),
    p = [];
  for (var i = 0; i + 1 < n.length; i += 2) p.push([n[i], n[i + 1]]);
  return p;
}
function cityIn(p, x, y) {
  var c = false;
  for (var i = 0, j = p.length - 1; i < p.length; j = i++) {
    var a = p[i],
      b = p[j];
    if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
  }
  return c;
}
function cityEdgeD(p, x, y) {
  var m = 1e9;
  for (var i = 0, j = p.length - 1; i < p.length; j = i++) {
    var a = p[j],
      b = p[i],
      dx = b[0] - a[0],
      dy = b[1] - a[1],
      L = dx * dx + dy * dy || 1,
      t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L)),
      qx = a[0] + t * dx - x,
      qy = a[1] + t * dy - y;
    m = Math.min(m, Math.hypot(qx, qy));
  }
  return m;
}
function citySample(poly, step, margin, r, avoid) {
  var x0 = 1e9,
    y0 = 1e9,
    x1 = -1e9,
    y1 = -1e9;
  poly.forEach(function (q) {
    x0 = Math.min(x0, q[0]);
    x1 = Math.max(x1, q[0]);
    y0 = Math.min(y0, q[1]);
    y1 = Math.max(y1, q[1]);
  });
  var out = [];
  for (var y = y0 + step * 0.5; y < y1; y += step * 0.8)
    for (var x = x0 + step * 0.5 + (Math.round((y - y0) / step) % 2 ? step * 0.5 : 0); x < x1; x += step) {
      var px = x + (r() - 0.5) * step * 0.55,
        py = y + (r() - 0.5) * step * 0.45;
      if (!cityIn(poly, px, py) || cityEdgeD(poly, px, py) < margin) continue;
      if (
        avoid &&
        avoid.some(function (a) {
          return Math.abs(px - a[0]) < a[2] && py < a[1] + a[3] && py > a[1] - a[4];
        })
      )
        continue;
      out.push([px, py]);
    }
  return out;
}
/* ---- wall hugging the outer edge of the town's spaces ---- */
var CITYUID = 0;
function cityWall(mk, g, defs, polys, lv, opt) {
  if (lv < 3 || !polys.length) return;
  opt = opt || {};
  var stone = lv >= 6,
    id = "cw" + ++CITYUID,
    x0 = 1e9,
    y0 = 1e9,
    x1 = -1e9,
    y1 = -1e9;
  polys.forEach(function (p) {
    p.forEach(function (q) {
      x0 = Math.min(x0, q[0]);
      x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]);
      y1 = Math.max(y1, q[1]);
    });
  });
  var inset = opt.inset || 5,
    band = stone ? 3.4 : 2.4,
    d = polys
      .map(function (p) {
        return (
          "M" +
          p
            .map(function (q) {
              return cityF(q[0]) + " " + cityF(q[1]);
            })
            .join("L") +
          "Z"
        );
      })
      .join("");
  function ero(r) {
    var fl = mk(
      "filter",
      {
        id: id + "e" + Math.round(r * 10),
        x: x0 - 20,
        y: y0 - 20,
        width: x1 - x0 + 40,
        height: y1 - y0 + 40,
        filterUnits: "userSpaceOnUse",
      },
      defs,
    );
    mk("feMorphology", { operator: "erode", radius: r }, fl);
    return "url(#" + fl.id + ")";
  }
  var m = mk(
    "mask",
    { id: id, maskUnits: "userSpaceOnUse", x: x0 - 10, y: y0 - 10, width: x1 - x0 + 20, height: y1 - y0 + 20 },
    defs,
  );
  mk("path", { d: d, fill: "#fff", filter: ero(inset) }, m);
  mk("path", { d: d, fill: "#000", filter: ero(inset + band) }, m);
  var pat = mk(
    "pattern",
    { id: id + "p", patternUnits: "userSpaceOnUse", width: stone ? 3 : 1.6, height: stone ? 2 : 3 },
    defs,
  );
  if (stone) {
    mk("rect", { width: 3, height: 2, fill: "#a49e92" }, pat);
    mk(
      "path",
      { d: "M0 .1H3M0 1.1H3M1.5 .1V1.1M0 1.1V2.1", stroke: "#5e594f", "stroke-width": 0.25, fill: "none" },
      pat,
    );
  } else {
    mk("rect", { width: 1.6, height: 3, fill: "#6b4a28" }, pat);
    mk("rect", { width: 1, height: 3, fill: "#a87a45" }, pat);
  }
  var wg = mk("g", { class: "citywall" }, g);
  if (opt.filter) wg.setAttribute("filter", opt.filter);
  var mg = mk("g", { mask: "url(#" + id + ")" }, wg);
  mk("rect", { x: x0 - 10, y: y0 - 10, width: x1 - x0 + 20, height: y1 - y0 + 20, fill: "url(#" + id + "p)" }, mg);
  mk(
    "path",
    {
      d: d,
      fill: "none",
      stroke: stone ? "#3c3a36" : "#3a2614",
      "stroke-width": 0.9,
      filter: ero(inset + band),
      opacity: 0.9,
    },
    wg,
  );
  mk(
    "path",
    {
      d: d,
      fill: "none",
      stroke: stone ? "#3c3a36" : "#3a2614",
      "stroke-width": 0.9,
      filter: ero(inset),
      opacity: 0.9,
    },
    wg,
  );
  if (stone && opt.towers) {
    var T = CITYTH[opt.th] || CITYTH.field;
    opt.towers.forEach(function (q) {
      var tx = q[0],
        ty = q[1];
      cityP(mk, wg, "M" + cityF(tx - 2.2) + " " + cityF(ty + 1.6) + "v-5h4.4v5Z", "#a7a195", "#3c3a36", 0.4);
      cityP(mk, wg, cityRoofD(tx, ty - 3.4, 4.8, 2.2, T.sh === "dome" ? "dome" : "flat"), "#8f897d", "#3c3a36", 0.35);
    });
  }
}
/* ---- docks and ships in the sea beside the capital ---- */
function cityDocks(mk, g, o, r) {
  var lv = o.lv | 0;
  if (lv < 1 || !o.sea || !o.sea.length) return;
  var T = CITYTH[o.th] || CITYTH.field,
    col = o.col || "#888",
    sail = T.sail || "#f2efe6",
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
/* ---- put it all together. o:{x,y,SC,lv,th,col,cap:poly,spread:[{poly,c:[x,y]}],sea:[[x,y]],towers:[[x,y]],wallFilter,r} ---- */
function cityCompose(mk, g, defs, o) {
  var r = o.r || Math.random,
    lv = o.lv | 0,
    SC = o.SC || 1.65,
    x = o.x,
    y = o.y;
  var dock = mk("g", {}, g);
  cityDocks(mk, dock, { x: x, y: y, lv: lv, th: o.th, col: o.col, sea: o.sea }, r);
  var spread = lv >= 2 ? o.spread : [];
  if (lv >= 2)
    spread.forEach(function (s) {
      var dx = s.c[0] - x,
        dy = s.c[1] - y;
      cityP(
        mk,
        g,
        "M" + cityF(x) + " " + cityF(y + 2) + "L" + cityF(s.c[0]) + " " + cityF(s.c[1]),
        "none",
        "rgba(120,92,52,.7)",
        1.5,
      ).setAttribute("stroke-dasharray", "3 1.6");
    });
  cityWall(
    mk,
    g,
    defs,
    [o.cap].concat(
      spread.map(function (s) {
        return s.poly;
      }),
    ),
    lv,
    { filter: o.wallFilter, towers: lv >= 6 ? o.towers : null, th: o.th },
  );
  /* castle footprint in world units */
  var probe = mk("g", {}, null),
    info = cityCastle(
      function (t, a, p) {
        return mk(t, a, null);
      },
      probe,
      { x: x, y: y, lv: lv, th: o.th, col: o.col },
    );
  var hw = info.half * SC,
    top = (y - info.top) * SC,
    av = [[x, y + 3, hw + 2, 4, top + 2]];
  var mg = lv >= 3 ? 9 : 5,
    hs = lv >= 5 ? 1.45 : 1.3,
    pts = [];
  if (lv >= 1) {
    var step = lv >= 5 ? 10.5 : lv >= 2 ? 12 : 13;
    citySample(o.cap, step, mg, r, av).forEach(function (q) {
      pts.push(q);
    });
  }
  spread.forEach(function (s) {
    citySample(s.poly, lv >= 5 ? 11.5 : 16, mg, r, null).forEach(function (q) {
      pts.push(q);
    });
  });
  pts.sort(function (a, b) {
    return a[1] - b[1];
  });
  var cb = y + 1 * SC,
    drawn = false;
  function castle() {
    var cg = mk(
      "g",
      { transform: "translate(" + x + " " + y + ") scale(" + SC + ") translate(" + -x + " " + -y + ")" },
      g,
    );
    cityCastle(mk, cg, { x: x, y: y, lv: lv, th: o.th, col: o.col });
    drawn = true;
  }
  pts.forEach(function (q) {
    if (!drawn && q[1] > cb) castle();
    var vs = hs * (0.82 + r() * 0.36),
      oo = { th: o.th, col: o.col, lv: lv };
    if (r() < 0.3) cityExtra(mk, g, q[0], q[1], vs, oo, r);
    else cityHouse(mk, g, q[0], q[1], vs, oo, r);
  });
  if (!drawn) castle();
  return { top: y - top };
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
function cityTowers(set) {
  var m = cityVX(),
    out = [],
    seen = {};
  set.forEach(function (n) {
    cells[n]._poly.forEach(function (q) {
      var key = q[0].toFixed(1) + "," + q[1].toFixed(1);
      if (seen[key]) return;
      seen[key] = 1;
      var own = m[key] || [],
        ins = own.filter(function (z) {
          return set.indexOf(z) >= 0;
        });
      if (ins.length === own.length && own.length >= 3) return;
      var cx2 = 0,
        cy2 = 0;
      ins.forEach(function (z) {
        cx2 += cells[z].p[0];
        cy2 += cells[z].p[1];
      });
      cx2 /= ins.length;
      cy2 /= ins.length;
      var dx = cx2 - q[0],
        dy = cy2 - q[1],
        L = Math.hypot(dx, dy) || 1;
      out.push([q[0] + (dx / L) * 6.8, q[1] + (dy / L) * 6.8]);
    });
  });
  return out;
}
function cityDraw() {
  if (!MACITYG || !MACITYG.isConnected) return;
  var caps = [];
  cells.forEach(function (c, n) {
    if (c.cap) caps.push(n);
  });
  var plan = caps.map(function (n) {
    var c = cells[n],
      k = c.cap,
      lv = cityLv(k),
      nbs = lv >= 2
        ? cityHome(k)
            .slice(0, citySpread(k))
            .filter(function (w) {
              return cells[w].owner === k;
            })
        : [],
      sea = c.nb
        .filter(function (w) {
          return cells[w] && cells[w].sea;
        })
        .sort(function (a, b) {
          return a - b;
        });
    return { n: n, k: k, lv: lv, th: MADT[maKDeck(k)] || "field", nbs: nbs, sea: sea };
  });
  var fogs = fogOn()
      ? cells
          .map(function (c, n) {
            return cityFogHid(n) ? 1 : 0;
          })
          .join("")
      : "",
    sig = JSON.stringify(plan) + fogs + (F[1] && F[1].c) + (F[2] && F[2].c);
  if (sig === MACITYSIG) return;
  MACITYSIG = sig;
  while (MACITYG.firstChild) MACITYG.removeChild(MACITYG.firstChild);
  cells.forEach(function (c, n) {
    var ce = CEL[n];
    if (ce && ce.dt) for (var i = 1; i < ce.dt.childNodes.length; i++) ce.dt.childNodes[i].style.display = "";
  });
  var defs = document.querySelector("#map defs");
  cityVX();
  plan.forEach(function (q) {
    var c = cells[q.n],
      ce = CEL[q.n];
    if (cityFogHid(q.n)) {
      if (ce && ce.cr) ce.cr.style.display = "none";
      return;
    }
    var g = el("g", { "data-city": q.k, "data-lv": q.lv }, MACITYG);
    var col =
        getComputedStyle(document.documentElement)
          .getPropertyValue("--c" + q.k)
          .trim() || "#888",
      nbs = q.nbs.filter(function (w) {
        return !cityFogHid(w);
      }),
      spreadN = q.lv >= 2 ? nbs : [];
    var res = cityCompose(el, g, defs, {
      x: c.p[0],
      y: c.p[1] - 9,
      SC: 1.65,
      lv: q.lv,
      th: q.th,
      col: col,
      r: mb(S * 29 + q.n),
      cap: c._poly,
      spread: nbs.map(function (w) {
        return { poly: cells[w]._poly, c: cells[w].p };
      }),
      sea: q.sea
        .filter(function (w) {
          return !cityFogHid(w);
        })
        .map(function (w) {
          return cells[w].p;
        }),
      towers: q.lv >= 6 ? cityTowers([q.n].concat(spreadN)) : null,
    });
    if (ce && ce.cr) {
      ce.cr.setAttribute("y", Math.max(16, c.p[1] - 60, res.top - 2).toFixed(1));
      ce.cr.style.display = "";
    }
    spreadN.forEach(function (w) {
      var cw = CEL[w];
      if (cw && cw.dt) for (var i = 1; i < cw.dt.childNodes.length; i++) cw.dt.childNodes[i].style.display = "none";
    });
  });
}
function capTokHide() {
  if (!tokG || !G) return;
  var bat = function (n) {
    try {
      return !!battleAt(n);
    } catch (e) {
      return false;
    }
  };
  cells.forEach(function (c, n) {
    if (!c.cap) return;
    var show = sel === n || bat(n) || !!(fxSt && fxSt.pick) || !!RTSEL || (reach && reach[n] > 0);
    Array.prototype.forEach.call(tokG.querySelectorAll('[data-tok^="' + n + '|"][data-tok$="|castle"],[data-tok^="' + n + '|"][data-tok$="|citadel"]'), function (t) {
      t.style.transition = "opacity .25s";
      t.style.opacity = show ? "" : "0";
    });
  });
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
