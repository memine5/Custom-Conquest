/* ===== Cardboard copies and masks: one copy for the review page of the cards and the game (Request KC) =====
   vbcut(svg) = a figure as a painted cardboard cut-out on a wooden stand (an illusory copy as its owner sees it).
   vbwear(svg, id, as, col) = the figure of id with the mask of the unit the others see; the mask is the part k-mask.
   Needs BA (boss-art.js) and unitArt (unit-art.js). Every shape carries its own colours, the canvas of the game knows no inheriting. */
/* the cardboard behind a drawing: its own shape, wider, with a dark line round it. Folded parts (opacity 0) stay hidden */
function vbedge(svg, a, b) {
  var s = svg.replace(/ class="[^"]*"/g, "");
  function E(col, w) {
    return s
      .replace(/<g([^>]*)>/g, function (m, q) { return "<g" + q.replace(/ opacity="(?!0")[^"]*"/, "") + ">"; })
      .replace(/<(path|ellipse|circle)([^>]*?)\/?>(<\/\1>)?/g, function (m, t, q) {
        var st = /stroke="(?!none)/.test(q), n = st ? +(/stroke-width="([\d.]+)"/.exec(q) || [0, 1])[1] : 0, no = /fill="none"/.test(q);
        return "<" + t + q.replace(/ (fill|stroke|opacity)(-[a-z]+)?="[^"]*"/g, "").replace(/ pathLength="[^"]*"/, "") + ' fill="' + (no ? "none" : col) + '" stroke="' + col + '" stroke-width="' + (n + w) + '" stroke-linejoin="round" stroke-linecap="round"/>';
      });
  }
  return E(BA.o, a || 15) + E("#f4e6c4", b || 10) + s;
}
function vbcut(svg) {
  return '<path d="M-30 41L-22 33H22L30 41V50H-30Z" fill="#8a5a36" stroke="' + BA.o + '" stroke-width="3.4" stroke-linejoin="round"/>' + vbedge(svg) + '<path d="M-26 42H26V48H-26Z" fill="#b98250" stroke="' + BA.o + '" stroke-width="3" stroke-linejoin="round"/>';
}
/* ---- masks: a disguised unit as its owner sees it wears the painted face of the unit the others see ----
   VBMASK[id](colour) = the face, middle of the face at 0 0, about 50 wide; every other unit is a small cut-out of itself. VBHEAD[id] = where a unit wears its mask [x, y, size, turn] in figure units. */
var VBMASK = (function () {
  var o = BA.o, P = function (d, f, w) { return '<path d="' + d + '" fill="' + f + '"' + (w === 0 ? "" : ' stroke="' + o + '" stroke-width="' + (w || 3) + '" stroke-linejoin="round"') + "/>"; }, L = function (d, w, c) { return '<path d="' + d + '" fill="none" stroke="' + (c || o) + '" stroke-width="' + (w || 3) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }, C = function (x, y, r, f, w) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (w ? ' stroke="' + o + '" stroke-width="' + w + '"' : "") + "/>"; }, eyes = function (y, d, r) { return C(-d, y, r, o) + C(d, y, r, o); };
  return {
    foot: function () { return P("M-18-6H18C19 12 10 22 0 22C-10 22-19 12-18-6Z", "#f0c9a0") + eyes(4, 7, 3.2) + L("M-6 13C-2 16 2 16 6 13", 2.8) + P("M-19-7C-19-30 19-30 19-7Z", "#c3ccd6") + P("M4-23C14-21 18-15 18-7H8C9-13 8-18 4-23Z", "#94a1b0", 0) + P("M-28-9H28V-1H-28Z", "#aeb9c6"); },
    fighter: function (c) { return P("M-2-20C-16-40 12-46 22-34C14-34 8-28 4-18Z", c) + P("M-18-20C-8-27 8-27 18-20L17 12L0 24L-17 12Z", "#c3ccd6") + P("M0-25C8-25 14-23 18-20L17 12L0 24Z", "#94a1b0", 0) + P("M-14-5H14V3H4V17H-4V3H-14Z", o, 0) + L("M-18-20C-8-27 8-27 18-20L17 12L0 24L-17 12Z", 3); },
    wizard: function (c) { return P("M-17-6H17C18 4 14 10 0 10C-14 10-18 4-17-6Z", "#f0c9a0") + eyes(-1, 7, 3) + P("M-18 3C-8 8-4 4 0 5C4 4 8 8 18 3C19 18 8 28 0 36C-8 28-19 18-18 3Z", "#f4f1ea") + L("M-6 14L-3 24M6 14L3 24", 2.4, "#c9c3b8") + P("M-19-8C-12-22-8-36 6-46C6-36 14-20 19-8Z", c) + P("M-30-6C-14-14 14-14 30-6C14 0-14 0-30-6Z", c) + P("M0-29L2.6-23L9-22L4-18L5.6-12L0-15L-5.6-12L-4-18L-9-22L-2.6-23Z", "#ffd76a", 0); },
    rogue: function () { return P("M0-32C18-28 26-8 22 20C10 28-10 28-22 20C-26-8-18-28 0-32Z", "#3f3b4e") + P("M0-18C12-16 17-4 15 14C6 20-6 20-15 14C-17-4-12-16 0-18Z", "#f0c9a0") + P("M-15.6 6C-6 2 6 2 15.6 6L15 14C6 20-6 20-15 14Z", "#2a2636", 2.4) + eyes(-1, 6.4, 2.8) + L("M-12-8L-4-4M12-8L4-4", 3); },
    priest: function () { return P("M0-32C20-28 27-8 23 22C10 29-10 29-23 22C-27-8-20-28 0-32Z", "#f7f1e2") + P("M0-19C12-17 17-4 14 12C6 19-6 19-14 12C-17-4-12-17 0-19Z", "#f0c9a0") + L("M-10 0C-8 3-5 3-3 0M3 0C5 3 8 3 10 0M-4 9C-1 11 1 11 4 9", 2.7) + P("M-3-33H3V-28H8V-23H3V-17H-3V-23H-8V-28H-3Z", "#e2ac3c", 2); },
    monster: function () { return P("M-16-14C-32-16-34-32-26-40C-24-30-16-26-8-24ZM16-14C32-16 34-32 26-40C24-30 16-26 8-24Z", "#f4ead2") + P("M0-24C18-24 26-10 24 6C22 20 10 25 0 25C-10 25-22 20-24 6C-26-10-18-24 0-24Z", "#c8643c") + P("M-13 7C-6 3 6 3 13 7C12 18 6 20 0 20C-6 20-12 18-13 7Z", "#4a1a1a", 2.6) + P("M-10 14L-7 2L-3 12ZM10 14L7 2L3 12Z", "#ffffff", 2) + C(-9, -5, 4.6, "#ffd23c", 2) + C(9, -5, 4.6, "#ffd23c", 2) + eyes(-4, 9, 1.9) + L("M-17-14L-4-8M17-14L4-8", 4); },
    dragon: function () { return P("M-12-16L-24-42L-2-22ZM12-16L24-42L2-22Z", "#efe6cc") + P("M-14-22C-6-28 6-28 14-22L26-8L16 2L13 22C6 28-6 28-13 22L-16 2L-26-8Z", "#4aa564") + P("M4-26C10-25 12-23 14-22L26-8L16 2L13 22C10 25 7 26 4 26C10 10 10-10 4-26Z", "#2f7d4b", 0) + P("M-15-9L-3-3L-6 3C-11 3-14-2-15-9ZM15-9L3-3L6 3C11 3 14-2 15-9Z", "#ffd23c", 2.4) + L("M-8.6-4V1M8.6-4V1", 2.8) + C(-5, 14, 2.2, o) + C(5, 14, 2.2, o) + P("M-11 20L-8 29L-5 22ZM11 20L8 29L5 22Z", "#ffffff", 2); },
    warship: function (c) { return P("M-3-36H3V10H-3Z", "#8a5a36", 2.6) + P("M-20-30H20C25-20 25-8 20 2H-20C-15-8-15-20-20-30Z", c) + P("M-18-20H23C24-14 23-10 22-7H-16.6C-15.6-11-16-16-18-20Z", "#f6ecd6", 0) + L("M-20-30H20C25-20 25-8 20 2H-20C-15-8-15-20-20-30Z", 3) + P("M-30 4C-14 10 14 10 30 4C28 18 18 26 0 26C-18 26-28 18-30 4Z", "#8a5a36") + P("M-29 9C-14 15 14 15 29 9L28 14C14 20-14 20-28 14Z", "#e2ac3c", 0); },
    siege: function (c) { return P("M-26-16L-20-22L16 10L10 16Z", "#8a5a36") + C(-22, -22, 11, "#9aa3ad", 3) + P("M6-12H16V14H6Z", "#8a5a36") + P("M-26 6H27V17H-26Z", c) + C(-14, 19, 10, "#b98250", 3) + C(15, 19, 10, "#b98250", 3) + C(-14, 19, 3.4, o) + C(15, 19, 3.4, o); },
    storm: function () { return P("M-20 16C-36 14-34-6-22-7C-24-24-4-30 3-20C14-30 30-18 23-6C36-4 34 15 20 16C12 22-12 22-20 16Z", "#7d8fb0") + P("M3-20C14-30 30-18 23-6C36-4 34 15 20 16C14 20 8 20 3 20C18 12 18-6 3-20Z", "#5a6a8c", 0) + P("M-17-5L-3 1C-5 8-15 7-17-5ZM17-5L3 1C5 8 15 7 17-5Z", "#ffe45c", 2.4) + P("M-3 14H10L4 22H11L-6 40L-1 27H-8Z", "#ffd23c", 2.4); },
  };
})(), VBHEAD = { foot: [0, -23, 0.92, -5], fighter: [-4, -36, 0.72, -4], wizard: [4, -22, 0.84, -5], rogue: [0, -24, 0.86, -5], priest: [1, -24, 0.86, -5], warship: [44, 12, 0.94, 6], monster: [-1, -21, 1.06, -5], siege: [25, 13, 0.86, 5], storm: [0, -20, 1.1, -5], dragon: [12, -41, 0.94, 5], general: [-2, -32, 0.9, -5], raider: [-3, -40, 0.78, -5], infiltrator: [0, -30, 0.84, -5], lich: [1, -30, 0.92, -5], archmage: [0, -28, 0.9, -5], airship: [42, 16, 0.94, 6], maelstrom: [0, -36, 1.12, -5], hydra: [44, -20, 1, 6], chimera: [19, -29, 0.9, 4], juggernaut: [4, 0, 1.05, -4], abomination: [-6, -24, 1, -5], abherald: [1, -28, 0.76, -5], abvessel: [3, -36, 0.8, -5], abmanif: [30, -38, 0.86, 5], faceless: [0, -52, 1, -5] };
/* the part of a figure its mask moves with (without one: with the whole body) */
var VBTIE = { fighter: "k-rider", raider: "k-rider", general: "k-man", wizard: "k-rest", archmage: "k-rest", infiltrator: "k-rest", lich: "k-rest", dragon: "k-head", hydra: "k-h1", abomination: "k-h1", chimera: "k-lion", airship: "k-hull" };
/* one mask as a drawing */
function vbmask(id, col) { return VBMASK[id] ? vbedge(VBMASK[id](col), 12, 8) : '<g transform="translate(0,4) scale(.44)">' + vbedge(unitArt(id, col), 26, 18) + "</g>"; }
/* the mask in its place on a unit */
function vbon(id, as, col) { var h = VBHEAD[id] || [0, -28, 0.9, 0], L = function (w, q) { return '<path d="M-22-2L-34-8M22-2L34-8" fill="none" stroke="' + q + '" stroke-width="' + w + '" stroke-linecap="round"/>'; }; return '<g class="k-mask"><g transform="translate(' + h[0] + "," + h[1] + ") rotate(" + h[3] + ") scale(" + h[2] + ')">' + L(6, BA.o) + L(3, "#a3242f") + vbmask(as, col) + "</g></g>"; }
function vbwear(svg, id, as, col) { return svg + vbon(id, as, col); }
function vbworn(id, as, col) { return vbwear(unitArt(id, col), id, as, col); }
/* the cloud of the Illusion deck, like in the base game: white puffs, then sparkles in white, lilac and gold. t = seconds since it began, all over after 0.6 s; r = its size; k = how many times slower; h = how tall (1 = wider than high) */
function vbsmoke(c, t, x, y, r, k, h) {
  var u = t / 0.6 / (k || 1), i, j, a, Q = [], e, f;
  if (u <= 0 || u >= 1) return;
  h = h || 1;
  f = Math.max(0, (u - 0.36) / 0.64); /* the puffs shrink away and stay white */
  e = 1 - (1 - u) * (1 - u) * (1 - u) * (1 - u);
  for (i = 0; i < 12; i++) {
    a = i * 2.4 + 0.3;
    var q = i < 8 ? 1 : i < 11 ? 0.5 : 0;
    Q.push([x + Math.cos(a) * r * q * (0.3 + 0.7 * e), y + Math.sin(a) * r * 0.6 * h * q * (0.3 + 0.7 * e) - r * 0.22 * u, r * (0.32 + 0.09 * (i % 3)) * (0.7 + 0.4 * e) * (1 - 0.8 * f)]);
  }
  c.save();
  c.globalAlpha *= 0.97 * (1 - f * f * f);
  [["#7d739c", 1, Math.min(4, r * 0.07), 0], ["#d9d2e6", 1, 0, 0], ["#f3f0f9", 0.84, 0, 0.1], ["#ffffff", 0.5, 0, 0.26]].forEach(function (g) {
    c.beginPath();
    for (j = 0; j < Q.length; j++) {
      var z = Q[j], R = z[2] * g[1] + g[2];
      c.moveTo(z[0] + R - z[2] * g[3], z[1] - z[2] * g[3]);
      c.arc(z[0] - z[2] * g[3], z[1] - z[2] * g[3], R, 0, 6.2832);
    }
    c.fillStyle = g[0];
    c.fill();
  });
  c.restore();
  c.save();
  c.lineJoin = "round";
  for (i = 0; i < 7; i++) {
    var w = (u - 0.14 - 0.065 * i) / 0.46;
    if (w <= 0 || w >= 1) continue;
    a = i * 2.4 + 1;
    var R = Math.max(7, r * 0.2) * Math.sin(w * 3.1416) * (0.8 + 0.12 * (i % 3)), n = R * 0.24, X = x + Math.cos(a) * r * (0.8 + 0.13 * (i % 4)), Y = y + Math.sin(a) * r * h * (0.6 + 0.1 * (i % 3)) - r * (0.12 + 0.25 * w);
    c.beginPath();
    c.moveTo(X, Y - R); c.lineTo(X + n, Y - n); c.lineTo(X + R, Y); c.lineTo(X + n, Y + n); c.lineTo(X, Y + R); c.lineTo(X - n, Y + n); c.lineTo(X - R, Y); c.lineTo(X - n, Y - n); c.closePath();
    c.strokeStyle = BA.o; c.lineWidth = Math.min(4, R * 0.35); c.stroke();
    c.fillStyle = ["#ffffff", "#ffe08a", "#d3bdff"][i % 3]; c.fill();
  }
  c.restore();
}
