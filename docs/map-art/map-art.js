/* ===== Art of the map (one copy for the review page and the game, see src/js/998-map-look.js). mapArt(canvas, M) paints a piece of map once onto a canvas; nothing moves.
   M = {box: [x, y, w, h], cells: [{d: outline, p: middle, t: terrain, s: 1 = sea, r: region, o: owner colour or 0, o2: colour of an ally who holds the space too, side: [x, y] = where the ally's half lies, cap: 1 = a castle stands here,
   inc: income of its region, only on the space with the banner, pay: colour of the kingdom that gets it or 0}], ways: see route-art.js}. Fog, smoke and captured sea: see cover-art.js.
   All sizes are map units (a space is about 55 wide). Every region is one raised board tile with a band in the
   owner's colour around touching spaces of one kingdom, see rim-art.js.
   GROUND = colours of a terrain and its little strokes, SCEN = what stands along the edges of a space, IT = the drawings. The middle stays free. */
var GROUND = {
  /* main, light patches, dark patches, strokes: g grass, s sand, c cracks, w water, n none, v veins, f slabs, d dots in the fifth colour */
  plains: ["#8fb457", "#a5c76a", "#7aa048", "g"], forest: ["#4f8a48", "#62a056", "#3d7139", "g"], desert: ["#e6c57e", "#f2d99b", "#d3aa60", "s"], mountain: ["#9c9a8c", "#b3b1a2", "#838174", "c"],
  marsh: ["#5f8a6c", "#76a07c", "#4a7059", "w"], tundra: ["#dfeaf0", "#f6fbfd", "#c3d5e0", "s"], volcanic: ["#54403e", "#6b524d", "#3f2f2f", "v"], jungle: ["#2f9a56", "#48b56a", "#217a43", "g"],
  badlands: ["#c06a40", "#d68456", "#a15332", "c"], moor: ["#8f9f6a", "#a9b67e", "#77885a", "g"], crimson: ["#8f4a44", "#a86052", "#743836", "g"], steppe: ["#d2bb52", "#e5d06c", "#b69d3e", "g"],
  saltflat: ["#ece6d8", "#faf7ee", "#d3cbb9", "c"], obsidian: ["#4d4b58", "#605e6c", "#3a3844", "c"], spore: ["#a8689c", "#c07fb2", "#8b5282", "g"], mire: ["#66702f", "#7d8840", "#4f5824", "w"],
  savanna: ["#e0a24c", "#eeb865", "#c5863a", "g"], heath: ["#b59a78", "#c9b08d", "#9a8163", "g"], cliffs: ["#a9b9a2", "#bfcdb8", "#8c9d87", "c"], canyon: ["#a87a45", "#c0935c", "#8b6136", "c"],
  orchard: ["#a9c94c", "#bedb65", "#90ae3a", "g"], glow: ["#3d6f78", "#4e8890", "#2d565f", "c"], twilight: ["#7a6f9e", "#9185b4", "#645a86", "g"], ironwood: ["#75694f", "#897c5e", "#5f553f", "g"],
  /* land that belongs to no region */
  barren: ["#8f8671", "#a29a84", "#776f5c", "c"],
  barrens: ["#d3dcd9", "#e6edea", "#b8c6c4", "n"], dell: ["#83bb6a", "#9bd07e", "#6da457", "g"],
};
var MAPINK = "#231a26";
function mapRnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function mapMix(a, b, u) { var A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), r = "#"; [16, 8, 0].forEach(function (s) { var v = Math.round(((A >> s) & 255) * (1 - u) + ((B >> s) & 255) * u); r += (v < 16 ? "0" : "") + v.toString(16); }); return r; }

/* ---- drawings: c = canvas, moved so that 0,0 is the point on the ground; w = half width, h = height, used to keep them inside their space ---- */
var MP = function (c, d, f, w) { var p = new Path2D(d); if (f) { c.fillStyle = f; c.fill(p); } if (w !== 0) { c.strokeStyle = MAPINK; c.lineWidth = w || 1.5; c.stroke(p); } };
var ML = function (c, d, col, w) { c.strokeStyle = col; c.lineWidth = w; c.stroke(new Path2D(d)); };
var MT = function (c, d, col, w) { ML(c, d, MAPINK, w + 2.4); ML(c, d, col, w); };
var MS = function (c, w) { c.fillStyle = "rgba(20,14,30,.22)"; c.beginPath(); c.ellipse(1.6, 0.4, w, w * 0.3, 0, 0, 6.283); c.fill(); };
var MB = function (c, pts, r, cols, w) { pts.forEach(function (q, i) { MP(c, "M" + (q[0] - r) + " " + q[1] + "a" + r + " " + r + " 0 1 1 " + 2 * r + " 0a" + r + " " + r + " 0 1 1 " + -2 * r + " 0Z", cols[i % cols.length], w || 0.8); }); };
/* a leafy tree: main, shade, light, fruit */
var mtree = function (c, a, b, l, fr, tr) { MS(c, 8); MP(c, "M-1.8 0V-8H1.8V0Z", tr || "#7a4f30"); MP(c, "M-9-10C-11-16-6-19-5-19C-4-25 5-25 6-19C11-18 11-10 7-8C3-6-6-6-9-10Z", a); MP(c, "M6-19C11-18 11-10 7-8C3-6-3-6-6-7.6C2-8 6-12 6-19Z", b, 0); ML(c, "M-5-16C-4-19-2-20.5 0-20.6", l, 1.5); if (fr) MB(c, [[-5, -11], [0, -14.5], [4.4, -10], [-0.6, -9]], 1.5, [fr], 0.8); };
var mpine = function (c, a, b, l, sn) { MS(c, 7); MP(c, "M-1.5 0V-5H1.5V0Z", "#6b4329"); MP(c, "M0-28L6-18H3.4L8-10H4.6L9-3H-9L-4.6-10H-8L-3.4-18H-6Z", a); MP(c, "M0-28L6-18H3.4L8-10H4.6L9-3H1L3-10L1-18Z", b, 0); ML(c, "M-3-17L-1.4-21M-5-9L-3-12.6", l, 1.3); if (sn) MP(c, "M0-28L6-18C3-19.6 1-17-1-18.6C-3-17-4-18-6-18ZM-8-10C-5-12.4-3-9.6 0-11C3-9.4 5-12 8-10L5.6-14H-5.6Z", "#fbfeff", 0.9); };
var mpeak = function (c, a, b, top, l) { MS(c, 17); MP(c, "M-18 0L-8-20L-4-17L3-33L9-20L12-22L20 0Z", a, 1.8); MP(c, "M3-33L9-20L12-22L20 0H4L8-9L3-18Z", b, 0); if (top) MP(c, "M3-33L-3.4-18.4L0-20.6L2.6-16.4L5.4-20L8.8-17.6L9-20Z", top, 1.2); ML(c, "M-10-9L-6-14M-4-4L-1-9", l, 1.2); };
var mbush = function (c, a, b, dots) { MS(c, 7); MP(c, "M-8 0C-11-5-7-9-4-8C-3-12 4-12 5-8C9-9 11-4 8 0Z", a, 1.4); MP(c, "M5-8C9-9 11-4 8 0H-2C4-1 6-4 5-8Z", b, 0); if (dots) MB(c, [[-4.5, -4], [0, -7.4], [3.6, -3.4]], 1.3, dots, 0.7); };
var mshroom = function (c, a, dot, h) { MS(c, 6); MP(c, "M-2 0C-1.4-4-1.6-" + (h - 5) + "-1.6-" + (h - 4) + "H1.6C1.6-" + (h - 5) + " 1.4-4 2.4 0Z", "#f0e2cc", 1.3); MP(c, "M-8-" + (h - 5) + "C-8-" + (h + 5) + " 8-" + (h + 5) + " 8-" + (h - 5) + "C4-" + (h - 7) + "-4-" + (h - 7) + "-8-" + (h - 5) + "Z", a, 1.4); MB(c, [[-3.6, -h + 1.6], [1, -h - 0.6], [4.4, -h + 2.6]], 1.2, [dot], 0.01); };
var IT = {
  tree: { w: 8, h: 23, f: function (c) { mtree(c, "#5fa045", "#437a35", "#b9e584"); } }, tree2: { w: 8, h: 23, f: function (c) { mtree(c, "#7cb84e", "#5a953a", "#d2f09a"); } },
  redtree: { w: 8, h: 23, f: function (c) { mtree(c, "#c94a3c", "#97302f", "#ff9a7c", 0, "#4d2f2a"); } }, orangetree: { w: 8, h: 23, f: function (c) { mtree(c, "#d8752f", "#a95424", "#ffbd6e", 0, "#4d2f2a"); } },
  fruittree: { w: 8, h: 23, f: function (c) { mtree(c, "#69ad43", "#4d8a34", "#c4ea86", "#e8413a"); } }, blossom: { w: 8, h: 23, f: function (c) { mtree(c, "#f3b1c8", "#d587a6", "#fff"); } }, bluetree: { w: 8, h: 23, f: function (c) { mtree(c, "#5b78b4", "#435b91", "#a9c4f0", 0, "#3c3348"); } },
  pine: { w: 7, h: 26, f: function (c) { mpine(c, "#2f6a3e", "#235231", "#7fbf72"); } }, pine2: { w: 7, h: 26, f: function (c) { mpine(c, "#3f8048", "#2d633a", "#92cf83"); } }, snowpine: { w: 7, h: 26, f: function (c) { mpine(c, "#41786b", "#2e5b55", "#8fc4b4", 1); } }, darkpine: { w: 7, h: 26, f: function (c) { mpine(c, "#2b3a30", "#1c2822", "#5c7562"); } },
  peak: { w: 16, h: 31, f: function (c) { mpeak(c, "#8f8c84", "#67645f", "#f7fbff", "#b9b6ab"); } }, icepeak: { w: 16, h: 31, f: function (c) { mpeak(c, "#b9d0dc", "#8eabbd", "#ffffff", "#e4f2f8"); } },
  volcano: { w: 17, h: 28, f: function (c) { MS(c, 17); MP(c, "M-19 0L-7-24L-4-22L0-25L5-22L8-24L20 0Z", "#6a4c47", 1.8); MP(c, "M8-24L20 0H6L4-12L5-22Z", "#46312f", 0); MP(c, "M-7-24L-4-22L0-25L5-22L8-24L6-18L4-14L2-17L0-7L-3-16L-5-18Z", "#ff8a2a", 1.2); ML(c, "M-3-21L0-22.4L3-20.6M0-18V-12", "#ffe07a", 1.4); } },
  lava: { w: 9, h: 4, f: function (c) { MP(c, "M-11 0C-11-4-4-5 0-4C6-6 12-3 11 0C8 3-8 3-11 0Z", "#ff7a26", 1.3); ML(c, "M-6-0.8C-3-2.4 1-2.6 5-1.4", "#ffe27a", 1.5); } },
  rock: { w: 7, h: 9, f: function (c) { MS(c, 7); MP(c, "M-7 0L-6-6L-1-9L5-7L8 0Z", "#a09c90"); MP(c, "M-1-9L5-7L8 0H1L2-4Z", "#7a766c", 0); } }, darkrock: { w: 7, h: 9, f: function (c) { MS(c, 7); MP(c, "M-7 0L-6-6L-1-9L5-7L8 0Z", "#5d5450"); MP(c, "M-1-9L5-7L8 0H1L2-4Z", "#403937", 0); } },
  mossrock: { w: 7, h: 9, f: function (c) { IT.rock.f(c); MP(c, "M-6-6L-1-9L5-7C3-4 1-6-1-4.6C-3-3.6-4-5.6-6-6Z", "#7fae52", 0.9); } },
  dune: { w: 16, h: 9, f: function (c) { MP(c, "M-17 0C-10-9-2-12 5-9C10-7 13-3 18 0Z", "#f1d692"); MP(c, "M5-9C10-7 13-3 18 0H3C7-3 8-6 5-9Z", "#cf9f55", 0); ML(c, "M-10-2C-6-5-2-6 2-6", "#fdf0c4", 1.2); } }, drift: { w: 14, h: 8, f: function (c) { MP(c, "M-15 0C-9-7-2-10 4-7C9-6 12-3 16 0Z", "#ffffff", 1.3); MP(c, "M4-7C9-6 12-3 16 0H2C6-2 6-5 4-7Z", "#c5dae6", 0); } },
  cactus: { w: 6, h: 17, f: function (c) { MS(c, 5); MT(c, "M0 0V-16M0-6H-5V-11M0-9H5V-13", "#5f9a4c", 3.4); ML(c, "M-0.8-2V-15", "#96c973", 1); } },
  palm: { w: 11, h: 26, f: function (c) { MS(c, 6); MT(c, "M-1 0C1-6 0-12 2-17", "#9a6a3c", 2.2); MP(c, "M2-17C-4-23-9-21-12-15C-7-18-3-17 2-17C-2-27 6-28 11-25C6-24 4-20 2-17C8-22 13-20 15-13C11-17 7-17 2-17Z", "#4fa850"); } },
  fern: { w: 9, h: 12, f: function (c) { MS(c, 6); MP(c, "M0 0C-8-1-11-5-11-9C-6-8-3-5-1-2C-4-7-4-11-2-14C1-10 2-6 1-2C4-6 7-9 11-9C11-4 7-1 0 0Z", "#7fdc6c", 1.4); ML(c, "M-7-6L-1-1M-1.6-10L0-2M7-6L2-1", "#1f7a40", 1); } },
  mesa: { w: 14, h: 22, f: function (c) { MS(c, 15); MP(c, "M-16 0L-11-9H-10L-8-21H8L10-9H11L16 0Z", "#cc7044", 1.8); MP(c, "M3-21H8L10-9H11L16 0H5L6-9Z", "#99492c", 0); ML(c, "M-9-14.6H8.6M-10.4-9.4H10M-13-4.6H13", "#f0a575", 1.4); } }, arch2: { w: 13, h: 17, f: function (c) { MS(c, 13); MP(c, "M-14 0C-14-16-6-18 2-17C11-17 14-10 14 0H7C7-7 5-10 0-10C-5-10-6-6-6 0Z", "#c56a40", 1.6); ML(c, "M-11-9C-8-14-2-14.6 6-13.4", "#f0a575", 1.3); } },
  reed: { w: 6, h: 19, f: function (c) { MT(c, "M-3 0C-3-6-5-9-6-12M0 0V-15M3 0C3-6 5-8 6-11", "#7fae52", 1.4); MP(c, "M-1.5-15V-20H1.5V-15Z", "#7a4c2c", 1.1); MP(c, "M4.6-11V-15H7.4V-11Z", "#7a4c2c", 1.1); } }, grass: { w: 7, h: 13, f: function (c) { MT(c, "M-5 0C-5-5-7-7-8-9M-2 0C-2-7-3-10-4-13M1.4 0C1.4-7 2-10 3-14M4.6 0C5-5 7-7 9-9", "#ecd673", 1.5); } },
  pool: { w: 12, h: 5, f: function (c) { MP(c, "M-12 0C-13-4-5-6 0-5C6-7 13-4 12 0C10 4-9 4-12 0Z", "#3f7f86", 1.3); ML(c, "M-6-1.4C-3-3 1-3 3-2", "#9fdad6", 1.1); MP(c, "M4 1.4C4-0.4 9-0.4 9 1.4C8 2.6 5 2.6 4 1.4Z", "#8bc25c", 0.8); } }, mud: { w: 12, h: 5, f: function (c) { MP(c, "M-12 0C-13-4-5-6 0-5C6-7 13-4 12 0C10 4-9 4-12 0Z", "#3d3a1e", 1.3); ML(c, "M-6-1.4C-3-3 1-3 3-2", "#8d9450", 1.1); MB(c, [[5, 0.4], [-3, 1]], 1.3, ["#6b7034"], 0.8); } },
  dead: { w: 8, h: 19, f: function (c) { MS(c, 5); MT(c, "M0 0C-1-7 1-11 0-19M0-8L-6-14M-6-14V-18M0-11L6-17M6-17L10-17", "#75655a", 1.9); } }, bones: { w: 9, h: 11, f: function (c) { MS(c, 8); MT(c, "M-7 0C-9-6-6-10-2-10M-1 0C-3-6 0-10 4-10M5 0C3-5 6-8 9-8", "#e9e2d0", 2); } }, shard: { w: 7, h: 20, f: function (c) { MS(c, 7); MP(c, "M-7 0L-5-10L-2-6L1-20L5-8L7-11L8 0Z", "#6d6a80", 1.5); MP(c, "M1-20L5-8L7-11L8 0H2Z", "#45425a", 0); ML(c, "M-0.6-10L0.6-15", "#b9b4d6", 1.2); } },
  bloom: { w: 7, h: 8, f: function (c) { ML(c, "M-5 1V-2M0-2V-5M5 2V-1M1 4V1", "#4f8a3c", 1.1); MB(c, [[-5, -2], [0, -5], [5, -1], [1, 1]], 2.1, ["#ff8fb0", "#ffd84f"]); } }, bloom2: { w: 7, h: 8, f: function (c) { ML(c, "M-5 1V-2M0-2V-5M5 2V-1M1 4V1", "#4f8a3c", 1.1); MB(c, [[-5, -2], [0, -5], [5, -1], [1, 1]], 2.1, ["#c79bff", "#ffffff"]); } },
  tulips: { w: 11, h: 9, f: function (c) { var v, i; for (v = 0; v < 2; v++) for (i = 0; i < 5; i++) { var x = -9 + i * 4.5 + v * 1.6, y = -3 + v * 5; ML(c, "M" + x + " " + y + "v-3", "#3f7a37", 1.2); MP(c, "M" + (x - 1.8) + " " + (y - 6.4) + "l1 1.2l.8-1.4l.8 1.4l1-1.2v2.6c0 2-3.6 2-3.6 0Z", ["#b06cff", "#ff6f91"][v], 0.8); } } }, tulips2: { w: 11, h: 9, f: function (c) { var v, i; for (v = 0; v < 2; v++) for (i = 0; i < 5; i++) { var x = -9 + i * 4.5 + v * 1.6, y = -3 + v * 5; ML(c, "M" + x + " " + y + "v-3", "#3f7a37", 1.2); MP(c, "M" + (x - 1.8) + " " + (y - 6.4) + "l1 1.2l.8-1.4l.8 1.4l1-1.2v2.6c0 2-3.6 2-3.6 0Z", ["#ffd24a", "#ff9a3d"][v], 0.8); } } },
  salt: { w: 8, h: 12, f: function (c) { MS(c, 7); MP(c, "M-8 0L-6-6L-3-4L0-12L4-6L6-8L9 0Z", "#ffffff", 1.3); MP(c, "M0-12L4-6L6-8L9 0H2Z", "#c9d3da", 0); } }, saltpile: { w: 9, h: 9, f: function (c) { MS(c, 8); MP(c, "M-9 0L-1-9L2-9L10 0Z", "#fffdf5", 1.3); MP(c, "M2-9L10 0H2L1-5Z", "#d9d0bf", 0); } },
  shroom: { w: 8, h: 19, f: function (c) { mshroom(c, "#e4557c", "#ffe9f2", 15); } }, shroom2: { w: 8, h: 15, f: function (c) { mshroom(c, "#8a63d8", "#e6d8ff", 11); } }, shroom3: { w: 7, h: 13, f: function (c) { c.scale(0.8, 0.8); mshroom(c, "#f0a040", "#fff1cf", 11); } },
  acacia: { w: 12, h: 20, f: function (c) { MS(c, 10); MT(c, "M0 0C0-5-1-8-5-13M0-7C2-10 4-11 6-13", "#7c5434", 1.9); MP(c, "M-14-13C-13-19-5-20 0-19.6C7-21 14-18 14-13C8-11-8-11-14-13Z", "#7d9c3a", 1.5); MP(c, "M6-20C11-19 14-17 14-13C9-11.4 1-11.4-3-11.8C5-13 8-16 6-20Z", "#5c7a2b", 0); } },
  bush: { w: 8, h: 10, f: function (c) { mbush(c, "#7f9a58", "#617a42"); } }, bush2: { w: 8, h: 10, f: function (c) { mbush(c, "#94a05f", "#75804a", ["#e87a94"]); } }, drybush: { w: 8, h: 10, f: function (c) { mbush(c, "#b58a4a", "#8f6a36"); } },
  cliff: { w: 16, h: 19, f: function (c) { MS(c, 16); MP(c, "M-17 0L-15-13L-8-18H7L15-14L17 0Z", "#8d9488", 1.8); MP(c, "M-15-13L-8-18H7L15-14L10-10L3-11L-4-9L-9-11Z", "#86b365", 1.2); ML(c, "M-9-11L-10-2M-4-9L-3-1M3-11L4-3M10-10L11-1", "#5f665d", 1.4); } }, crack: { w: 13, h: 8, f: function (c) { MP(c, "M-15 1L-9-4L-4-3L1-7L7-4L14-6L10 0L4 0L0 3L-6 1Z", "#5b3a21", 1.4); ML(c, "M-13 0.6L-8-3L-3.6-2L1.4-5.6L7-2.8L12-4.6", "#e2b57c", 1.2); } }, step: { w: 14, h: 15, f: function (c) { MS(c, 14); MP(c, "M-15 0L-13-6H-10L-8-11H-4L-2-15H9L11-8H13L15 0Z", "#b98450", 1.6); MP(c, "M4-15H9L11-8H13L15 0H6L7-7Z", "#8a5c33", 0); ML(c, "M-10-6H11M-8-11H9.6", "#e6bd86", 1.2); } },
  crystal: { w: 7, h: 19, f: function (c) { c.fillStyle = "rgba(110,255,232,.22)"; c.beginPath(); c.arc(0, -8, 14, 0, 6.283); c.fill(); MP(c, "M-7 0L-8-8L-5-11L-2-7L-2.6-16L1-20L4-15L4-7L7-9L8 0Z", "#59e0cf", 1.5); MP(c, "M1-20L4-15L4-7L7-9L8 0H1Z", "#2a9f9f", 0); ML(c, "M-0.4-6V-14M-5.4-3V-7", "#dcfff8", 1.2); } }, hole: { w: 11, h: 13, f: function (c) { MS(c, 12); MP(c, "M-13 0L-11-9L-4-14L5-13L11-8L13 0Z", "#5b7f84", 1.6); MP(c, "M-7 0C-7-9 7-9 7 0Z", "#0e1c22", 1.2); ML(c, "M-8-9L-4-11.6", "#9ccbcd", 1.3); } },
  hill: { w: 16, h: 14, f: function (c) { MS(c, 15); MP(c, "M-17 0C-12-14-4-17 1-14C8-13 14-7 17 0Z", "#8f82bd", 1.5); MP(c, "M1-14C8-13 14-7 17 0H4C8-5 6-10 1-14Z", "#675a96", 0); ML(c, "M-15-3.4H-5M-2-3.4H12M-11-6H3", "rgba(236,242,255,.75)", 1.5); } },
  icecrack: { w: 13, h: 7, f: function (c) { MP(c, "M-14 0C-13-6-4-7 1-6C8-7 14-4 14 0C11 4-10 4-14 0Z", "#d8eef8", 1.1); ML(c, "M-9-1L-3-3L1 0L7-3.4M-3-3L-1.6-5M1 0L0 2.4", "#7ea7c0", 1.2); } }, icespike: { w: 7, h: 15, f: function (c) { MS(c, 7); MP(c, "M-7 0L-5-8L-2-4L1-16L4-6L6-8L8 0Z", "#e6f6fd", 1.3); MP(c, "M1-16L4-6L6-8L8 0H2Z", "#a4c8dc", 0); } },
  house: { w: 9, h: 15, f: function (c, own) { MS(c, 9); MP(c, "M-7 0V-8H7V0Z", "#ecdcbc"); MP(c, "M2 0V-8H7V0Z", "#c7b18a", 0); MP(c, "M-9-7L-5-15H5L9-7Z", own || "#b5563f"); MP(c, "M1-15H5L9-7H3Z", "rgba(20,14,30,.3)", 0); MP(c, "M-2 0V-5H1.6V0Z", "#5f3f2a", 1.1); } },
  field: { w: 12, h: 7, f: function (c) { MP(c, "M-12 2L-8-7L11-8L13 1Z", "#9c6b3d", 1.1); ML(c, "M-7 1L-4.6-6.6M-1.6 1L0-7M4-0.4L4.8-7.4M9 0L8.6-7.4", "#6f4526", 1.4); } }, wheat: { w: 12, h: 7, f: function (c) { MP(c, "M-12 2L-8-7L11-8L13 1Z", "#e4bf4e", 1.1); ML(c, "M-7 1L-4.6-6.6M-1.6 1L0-7M4-0.4L4.8-7.4M9 0L8.6-7.4", "#b98a2a", 1.4); } },
};
/* terrain -> things for the back of a space, things low enough for the front */
var SCEN = {
  plains: ["tree2 house wheat", "wheat field house"], forest: ["pine pine2 tree pine", "pine2 mossrock"], desert: ["palm cactus dune", "dune rock"], mountain: ["peak rock peak pine", "rock"], marsh: ["reed dead pool", "pool reed"], tundra: ["icepeak snowpine drift", "drift rock"],
  volcanic: ["volcano darkrock dead", "lava darkrock"], jungle: ["palm fern tree palm", "fern"], badlands: ["mesa arch2 rock", "rock drybush"], moor: ["tulips tulips2 tulips", "tulips tulips2"], crimson: ["redtree orangetree redtree", "redtree rock"], steppe: ["grass grass tree2", "grass"],
  saltflat: ["salt saltpile salt", "saltpile salt"], obsidian: ["shard dead bones", "bones darkrock"], spore: ["shroom shroom2 shroom", "shroom3 shroom2"], mire: ["dead reed mud", "mud"], savanna: ["acacia grass acacia", "grass drybush"], heath: ["bush bush2 drybush", "bush2 bush"],
  cliffs: ["cliff cliff mossrock", "mossrock"], canyon: ["step step rock", "crack rock"], orchard: ["fruittree blossom fruittree", "fruittree"], glow: ["crystal hole crystal", "crystal darkrock"], twilight: ["hill bluetree hill", "bloom2 bluetree"], ironwood: ["darkpine darkpine dead", "darkpine darkrock"],
  barren: ["dead rock drybush", "rock drybush"],
  barrens: ["snowpine icespike snowpine", "icespike rock"], dell: ["tree2 bloom bloom2", "bloom bloom2"],
};

function mapArt(cv, M) {
  var c = cv.getContext("2d"), B = M.box, k = cv.width / B[2], C = M.cells, RM, E = M.edges || mapEdges(C), P = M.part, i, x, y;
  c.save(); c.setTransform(k, 0, 0, k, -B[0] * k, -B[1] * k); c.lineJoin = c.lineCap = "round";
  /* M.part = [x, y, w, h]: only this part is painted again, M.edges = mapEdges of these spaces, kept from before */
  if (P) { c.beginPath(); c.rect(P[0], P[1], P[2], P[3]); c.clip(); }
  var poly = function (q) { cvPoly(c, q); };
  var one = function (q) { c.beginPath(); poly(q); }, land = function () { c.beginPath(); C.forEach(function (q) { if (!q.s) poly(q); }); };
  var edges = function (fn) { c.beginPath(); E.forEach(function (e) { var a = C[e.c[0]], b = C[e.c[1]]; if (b && fn(a, b) && (!P || (Math.max(e.a[0], e.b[0]) > P[0] - 50 && Math.min(e.a[0], e.b[0]) < P[0] + P[2] + 50 && Math.max(e.a[1], e.b[1]) > P[1] - 50 && Math.min(e.a[1], e.b[1]) < P[1] + P[3] + 50))) { c.moveTo(e.a[0], e.a[1]); c.lineTo(e.b[0], e.b[1]); } }); };
  var coast = function (a, b) { return a.s !== b.s; };
  var stroke = function (col, w, dash) { c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash || []); c.stroke(); };
  var blob = function (x, y, r, col, s) { var p = [], i, m; for (i = 0; i < 8; i++) { var a = (i / 8) * 6.283, R = r * (0.72 + 0.5 * mapRnd(s + i)); p.push([x + Math.cos(a) * R * 1.35, y + Math.sin(a) * R * 0.8]); } c.beginPath(); for (i = 0; i <= 8; i++) { var u = p[i % 8], w = p[(i + 1) % 8]; m = [(u[0] + w[0]) / 2, (u[1] + w[1]) / 2]; i ? c.quadraticCurveTo(u[0], u[1], m[0], m[1]) : c.moveTo(m[0], m[1]); } c.fillStyle = col; c.fill(); };

  var PL = M.plan || mapPlan(M);
  /* ---- sea: shallow at the coast, deep further out ---- */
  c.fillStyle = "#17496b"; c.fillRect(B[0], B[1], B[2], B[3]);
  [[86, "#1a5478"], [64, "#1f6388"], [46, "#287699"], [30, "#378fab"], [17, "#56afbd"]].forEach(function (q) { edges(coast); stroke(q[1], q[0]); });
  for (i = 0; i < (B[2] * B[3]) / 500; i++) { x = B[0] + mapRnd(i) * B[2]; y = B[1] + mapRnd(i + 5000) * B[3]; if (P && (x < P[0] - 6 || x > P[0] + P[2] + 6 || y < P[1] - 6 || y > P[1] + P[3] + 6)) continue; c.beginPath(); c.moveTo(x - 5, y); c.quadraticCurveTo(x - 2.5, y - 2.6, x, y); c.quadraticCurveTo(x + 2.5, y - 2.6, x + 5, y); stroke("rgba(190,232,240,.2)", 0.8); }
  edges(function (a, b) { return a.s && b.s; }); stroke("rgba(6,30,48,.42)", 1.1);
  if (M.moon) moonPaint(c, M);
  /* open sea: from the edge of the map outwards it gets darker until it has the colour of the page around it (M.open = the map, MAPDEEP) */
  if (M.open) seaEdge(c, M.open, B);
  c.save(); c.translate(1.4, 3.4); land(); c.fillStyle = "rgba(10,26,44,.4)"; c.fill(); c.restore();

  /* ---- every region is one raised board tile (rim-art.js); on it the ground of every space ---- */
  RM = mapRims(c, C, E, poly, stroke, P);
  RM.each(function (n) {
    var q = C[n]; if (!cvNear(q, P, 70)) return;
    var g = GROUND[q.t] || GROUND.plains, j, a, R;
    c.save(); one(q); c.fillStyle = g[0]; c.fill(); stroke(g[0], 0.8); one(q); c.clip();
    c.globalAlpha = 0.5;
    for (j = 0; j < 17; j++) { a = mapRnd(n * 31 + j) * 6.283; R = 34 * Math.sqrt(mapRnd(n * 17 + j + 333)); blob(q.p[0] + Math.cos(a) * R, q.p[1] + Math.sin(a) * R, 4 + 7 * mapRnd(n + j * 3), g[1 + (j % 2)], n * 7 + j); }
    c.globalAlpha = 1;
    /* slabs of stone */
    if (g[3] === "f") for (j = 0; j < 9; j++) { y = q.p[1] - 42 + j * 9.4; c.beginPath(); c.moveTo(q.p[0] - 44, y); c.lineTo(q.p[0] + 44, y); for (i = 0; i < 8; i++) { x = q.p[0] - 44 + i * 12.4 + (j % 2) * 6 + 3 * mapRnd(n + j * 9 + i); c.moveTo(x, y); c.lineTo(x, y + 9.4); } stroke(g[2], 1.1); }
    /* in front of the vault: the ring of the lock, let into the floor */
    if (q.t === "dungeon") { x = q.p[0]; y = q.p[1] + 11; [["#2c2521", 3.8], ["#b98d30", 2]].forEach(function (z) { c.beginPath(); c.ellipse(x, y, 13, 6.6, 0, 0, 6.283); for (i = 0; i < 8; i++) { var A = (i + 0.5) * 0.7854; c.moveTo(x + 13 * Math.cos(A), y + 6.6 * Math.sin(A)); c.lineTo(x + 16 * Math.cos(A), y + 8.4 * Math.sin(A)); } stroke(z[0], z[1]); }); }
    for (j = 0; j < (g[3] === "n" || g[3] === "f" ? 0 : 22); j++) {
      x = q.p[0] + (mapRnd(n * 13 + j) - 0.5) * 64; y = q.p[1] + (mapRnd(n * 19 + j + 777) - 0.5) * 60; c.beginPath();
      if (g[3] === "d") { c.arc(x, y, j % 4 ? 0.7 : 1.2, 0, 6.283); c.globalAlpha = 0.8; c.fillStyle = g[4]; c.fill(); c.globalAlpha = 1; continue; }
      if (g[3] === "s") { c.moveTo(x - 5, y); c.quadraticCurveTo(x, y - 2.4, x + 6, y - 0.4); }
      else if (g[3] === "c" || g[3] === "v") { c.moveTo(x, y); c.lineTo(x + 2.6, y + 1.2); c.lineTo(x + 4, y + 3.4); }
      else if (g[3] === "w") { c.moveTo(x - 3.4, y); c.lineTo(x + 3.4, y); }
      else { c.moveTo(x - 1.4, y); c.lineTo(x - 2, y - 2.2); c.moveTo(x, y); c.lineTo(x, y - 3); c.moveTo(x + 1.4, y); c.lineTo(x + 2.2, y - 2); }
      stroke(g[3] === "v" && j % 4 === 0 ? "#ff7a2a" : j % 3 ? g[2] : g[1], g[3] === "v" && j % 4 === 0 ? 1.1 : 0.75);
    }
    /* the lake of a frozen lake lies under the units */
    if (g[3] === "n") { var X = q.p[0], Y = q.p[1] + 1; blob(X, Y, 20.5, "#231a26", n); blob(X, Y, 19.4, "#f4fbfd", n); blob(X, Y + 0.6, 17.6, "#8cc3dc", n); blob(X - 4, Y - 3, 9, "#a9d8ea", n + 3); [[-14, -3, -3, 1, 4, -2, 13, 2], [-3, 1, -6, 9, -4, 12, -4, 12], [4, -2, 6, -9, 9, -11, 9, -11]].forEach(function (z) { c.beginPath(); c.moveTo(X + z[0], Y + z[1]); c.lineTo(X + z[2], Y + z[3]); c.lineTo(X + z[4], Y + z[5]); c.lineTo(X + z[6], Y + z[7]); stroke("#e9f8fd", 1); }); }
    if (q.o) { c.globalAlpha = 0.07; one(q); c.fillStyle = q.o; c.fill(); c.globalAlpha = 1; }
    /* the land of the player at this screen: a little brighter and richer (998-my-kingdom.js) */
    if (q.me) { one(q); c.globalCompositeOperation = "overlay"; c.fillStyle = "rgba(255,246,214,.2)"; c.fill(); c.globalCompositeOperation = "source-over"; }
    c.restore();
  });
  RM.done();
  var BM = { cells: C, edges: E, part: P, builds: PL.BM.builds.filter(function (b) { return !P || !b.k || buildNear(C, b, P); }) }, ways = PL.ways;
  effectGround(c, BM, E, RM); eventGround(c, BM, RM); markGround(c, BM, RM);

  seaPaint(c, M, E, k);
  if (ways.length) {
    c.save(); c.beginPath(); C.forEach(function (q) { if (q.s) poly(q); }); c.clip(); wayPaint(c, ways.filter(function (w) { return w.k === "slip"; }), PL.W); c.restore();
    wayPaint(c, ways.filter(function (w) { return w.k !== "wind" && w.k !== "slip"; }), PL.W);
  }
  var all = []; C.forEach(function (q) { if (q.sl && cvNear(q, P, 80)) all = all.concat(q.sl); });
  /* the wind blows over the land, the banners stay readable in front of it */
  var put2 = function (L) { itemsPaint(c, L, P); }, wind = ways.filter(function (w) { return w.k === "wind"; });
  buildItems(BM, E, all); effectItems(BM, all, ways); markItems(BM, all); eventItems(BM, E, all);
  put2(all.filter(function (q) { return q[2] !== "banner" && q[2] !== "ribbon"; })); domePaint(c, BM, E, RM); if (wind.length) wayPaint(c, wind); put2(all.filter(function (q) { return q[2] === "banner" || q[2] === "ribbon"; }));
  if (!M.nocover) coverPaint(c, M, E); chalkPaint(c, BM, RM); c.restore();
}
/* spaces at sea are often bent: there a point counts when it is inside the line and far enough from it */
var mapBent = function (q, x, y, d) { var v = q.v, on = false, i, j; for (i = 0, j = v.length - 1; i < v.length; j = i++) { var a = v[i], b = v[j], X = b[0] - a[0], Y = b[1] - a[1], L = X * X + Y * Y; if (a[1] > y !== b[1] > y && x < (X * (y - a[1])) / Y + a[0]) on = !on; if (L > 0.01) { var u = Math.max(0, Math.min(1, ((x - a[0]) * X + (y - a[1]) * Y) / L)); if (Math.hypot(a[0] + X * u - x, a[1] + Y * u - y) < d) return false; } } return on; };
var mapTurns = function (q) { var v = q.v, s = q.dir > 0 ? 1 : -1; return v.some(function (a, i) { var b = v[(i + 1) % v.length], e = v[(i + 2) % v.length]; return s * ((b[0] - a[0]) * (e[1] - b[1]) - (b[1] - a[1]) * (e[0] - b[0])) < -1; }); };
var mapInside = function (q, x, y, d) { if (q.bent === undefined) q.bent = mapTurns(q); if (q.bent) return mapBent(q, x, y, d); for (var i = 0, v = q.v, s = q.dir > 0 ? 1 : -1; i < v.length; i++) { var a = v[i], b = v[(i + 1) % v.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L > 0.01 && (s * ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]))) / L < d) return false; } return true; };
/* everything that has to be known before painting: the curves of the ways, which spaces are bare, and the scenery of every space, which keeps clear of ways and things.
   What was worked out stays on the spaces (q.sk, q.sl) and in M.memo; ch = the spaces whose scenery is not the same as before, they have to be painted again as a whole. */
function mapPlan(M) {
  var C = M.cells, E = M.edges || mapEdges(C), BM = { cells: C, builds: M.builds || [], edges: E }, memo = M.memo || {}, ch = [], x, y;
  var W = { sea: function (x, y) { return !C.some(function (q) { return !q.s && Math.abs(q.p[0] - x) < 60 && Math.abs(q.p[1] - y) < 60 && mapInside(q, x, y, 0); }); } };
  var FL = {}, curve = function (w) { var air = w.k === "wind" || w.k === "slip", P = air && wayFlow(w.c, C, FL[w.k] = FL[w.k] || {}, w.b), k = w.k + (air ? P.join() : w.c.join()); return memo[k] || (memo[k] = wayCurve(air ? P : w.c.map(function (i) { return C[i].p; }), WAYBEND[w.k])); };
  C.forEach(function (q) { q.bare = q.clean || 0; });
  BM.builds.forEach(function (b) { if (/^(burn|burnt|corrupt|growth|cinder|crater)$/.test(b.k)) [].concat(b.c).forEach(function (n) { C[n].bare = 1; }); });
  /* ---- roads and the other ways, see route-art.js ---- */
  var PF = {}, ways = (M.ways || []).map(function (w) { return { k: w.k, o: w.o, b: w.b, last: w.last, c: w.c, K: curve(w), pf: (w.pf || []).map(function (i) { return PF[i] || (PF[i] = [C[i].p[0], C[i].p[1]]); }) }; }), clear = (M.clear || []).concat(markClear(BM), eventClear(BM), effectClear(BM));
  if (ways.length) {
    /* a Root Bridge holds on to the edge of the land, the middle of the space stays free */
    ways.forEach(function (w) { if (w.k !== "roots") return; var a = -1, b = 0; w.K.forEach(function (p, i) { if (W.sea(p[0], p[1])) { if (a < 0) a = i; b = i; } }); if (a >= 0) w.K = w.K.slice(Math.max(0, a - 11), b + 12); });
    ways.forEach(function (w) { if (w.k === "road" || w.k === "trail" || w.k === "scent" || w.k === "roots") w.K.forEach(function (p, i) { if (i % 4 === 0 && !(w.k === "scent" && i > w.K.length - 34)) clear.push([p[0], p[1], w.k === "road" ? 7.5 : w.k === "roots" ? 10 : 7]); }); });
  }
  BM.builds.forEach(function (b) { if (b.k === "firewall") for (var j = 0, a = C[b.a].p, z = C[b.b].p; j <= 12; j++) clear.push([a[0] + ((z[0] - a[0]) * j) / 12, a[1] + ((z[1] - a[1]) * j) / 12, 9]); });
  /* ---- scenery: along the edges, whole inside its space, never in the middle, low things in front ---- */
  C.forEach(function (q, n) {
    var all = [], near = clear.filter(function (z) { return Math.abs(z[0] - q.p[0]) < 40 && Math.abs(z[1] - q.p[1]) < 40; }), own = BM.builds.filter(function (b) { return b.c === n && /^(fort|worm|star)$/.test(b.k); }), lair = BM.builds.filter(function (b) { return b.k === "lair" && b.st && b.c.indexOf(n) >= 0; })[0];
    /* the same surroundings give the same scenery: it is only worked out again when something here has changed */
    var key = q.s ? "s" + (q.o || 0) : q.cap || q.bare ? "-" : [q.t, q.o || 0, q.inc, q.pay, q.bfx, q.open, lair ? lair.st : "", near.map(function (z) { return Math.round(z[0]) + "," + Math.round(z[1]) + "," + z[2]; }).join(";"), own.map(function (b) { return b.k + (b.x || 0) + "," + (b.y || 0); }).join()].join("|");
    if (key === q.sk) return;
    q.sk = key; q.sl = all; ch.push(n);
    if (q.s) { seaBuoys([q], mapInside, n).forEach(function (z) { all.push(z); }); return; }
    if (q.cap || q.bare) return;
    var kept = function (x, y, w, h) { return near.some(function (z) { return Math.abs(z[0] - x) < w * 0.8 + z[2] && z[1] > y - h * 0.45 - z[2] && z[1] < y + z[2]; }); };
    var S = (lair ? lairScen(lair.st) : SCEN[q.t] || SCEN.plains).map(function (z) { return z.split(" "); }), put = [], j, r, pad = q.o ? 6 : 4, hm = !!lair || /^(h-|dun)/.test(q.t), use = {}, gap = hm ? 13 : 9;
    BM.builds.forEach(function (b) { if (b.c === n && b.k === "fort") put.push([q.p[0] + (b.x || 0), q.p[1] + (b.y || 0) - 4, 17], [q.p[0] + (b.x || 0), q.p[1] + (b.y || 0) - 16, 15]); if (b.c === n && b.k === "worm") { var w = wormSpot(q); put.push([w[0], w[1], 14], [w[0], w[1] + 8, 13]); } if (b.c === n && b.k === "star") put.push([q.p[0] - 14, q.p[1] - 8, 13], [q.p[0] - 14, q.p[1] + 2, 13], [q.p[0] - 14, q.p[1] - 18, 11]); });
    /* the banner of the region stands at the back, away from the middle */
    if (q.inc !== undefined) {
      var bw = null, sc = 0.86; for (r = 0; r < 40; r++) for (j = 0; j < 17; j++) { var a0 = -1.5708 + (j % 2 ? 1 : -1) * Math.ceil(j / 2) * 0.12, X0 = q.p[0] + Math.cos(a0) * r, Y0 = q.p[1] + Math.sin(a0) * r + 8; if (mapInside(q, X0 - 11 * sc, Y0 - 19 * sc, 1) && mapInside(q, X0 + 11 * sc, Y0 - 19 * sc, 1) && (!bw || Y0 < bw[1] - 0.5 || (Y0 < bw[1] + 0.5 && Math.abs(X0 - q.p[0]) < Math.abs(bw[0] - q.p[0])))) bw = [X0, Y0]; }
      bw = bw || [q.p[0], q.p[1]]; put.push([bw[0], bw[1] - 6, 16]); put.push([bw[0], bw[1] + 6, 12]); all.push([bw[0], bw[1], "banner", sc, q.pay || 0, q.inc]); if (q.bfx) { all.push([bw[0], bw[1] + 3, "ribbon", sc, q.pay || 0, q.bfx]); put.push([bw[0] - 9, bw[1] + 6, 12], [bw[0] + 9, bw[1] + 6, 12]); }
    }
    /* first the thing the terrain is known for, at the back and as big as it fits; then smaller things all around */
    var free = function (x, y, w) { return !put.some(function (o) { return Math.abs(o[0] - x) < (o[2] + w) * 0.9 && Math.abs(o[1] - y) < gap; }); };
    var big = S[0][0], bt = IT[big], bs = 0, bx, by;
    for (r = big === "vault" ? 1.4 : 0.86; r > 0.44 && !bs; r -= 0.06) for (j = 0; j < 27 && !bs; j++) { bx = q.p[0] + (j % 9 - 4) * 4 * (mapRnd(n) < 0.5 ? -1 : 1); by = q.p[1] - (big === "vault" ? 1 : 6) - 3 * Math.floor(j / 9); if (mapInside(q, bx - bt.w * r, by, pad) && mapInside(q, bx + bt.w * r, by, pad) && mapInside(q, bx, by - bt.h * r, pad - 1) && !kept(bx, by, bt.w * r, bt.h * r) && free(bx, by, bt.w * r)) bs = r; }
    if (bs) { put.push([bx, by, bt.w * bs]); all.push([bx, by, big === "vault" && q.open ? "openvault" : big, bs, q.o]); use[big] = 2; }
    for (j = 0; j < 16; j++) {
      var a = (j * 5 % 16) / 16 * 6.283 + mapRnd(n) * 2, dx = Math.cos(a), dy = Math.sin(a), T = S[dy > 0.3 ? 1 : 0], id = hm ? T.slice().sort(function (a, b) { return (use[a] || 0) - (use[b] || 0); })[0] : T[Math.floor(mapRnd(n * 5 + j * 3) * T.length)], t = IT[id], z = 0.62 + 0.14 * mapRnd(n * 3 + j), w = t.w * z, h = t.h * z, ok = false;
      for (r = 38; r > 13 && !ok; r -= 1) { x = q.p[0] + dx * r; y = q.p[1] + dy * r + h * 0.35; ok = mapInside(q, x - w, y, pad) && mapInside(q, x + w, y, pad) && mapInside(q, x, y - h, pad - 1) && mapInside(q, x, y + 1, pad); }
      if (!ok) continue;
      /* the units stand in the middle */
      if (Math.abs(x - q.p[0]) < 9 + w && y > q.p[1] - 9 && y - h < q.p[1] + 13) continue;
      if (!free(x, y, w) || kept(x, y, w, h)) continue;
      use[id] = (use[id] || 0) + 1; put.push([x, y, w]); all.push([x, y, id, z, q.o]);
      if (put.length > 6) break;
    }
  });
  return { BM: BM, ways: ways, W: W, ch: ch };
}
/* does a thing reach into the part that is painted */
function buildNear(C, b, P) { if (b.e) return true; return [].concat(b.c === undefined ? [] : b.c, b.a === undefined ? [] : b.a, b.b === undefined ? [] : b.b).some(function (n) { return C[n] && cvNear(C[n], P, 110); }); }
/* things of a list [x, y, name, size, colour, data], from back to front */
function itemPaint(c, q) { c.save(); c.translate(q[0], q[1]); c.scale(q[3], q[3]); IT[q[2]].f(c, q[4], q[5]); c.restore(); }
function itemsPaint(c, L, P) { L.sort(function (a, b) { return a[1] - b[1]; }).forEach(function (q) { if (!P || q[2] === "starlink" || (q[0] > P[0] - 40 && q[0] < P[0] + P[2] + 40 && q[1] > P[1] - 30 && q[1] < P[1] + P[3] + 80)) itemPaint(c, q); }); }
/* everything that stands because of these builds, without painting it: for the moments when something new grows (998-map-things-move) */
function buildList(C, B, E) { var all = [], D = { cells: C, builds: B, edges: E }; buildItems(D, E, all); effectItems(D, all, []); markItems(D, all); eventItems(D, E, all); return all; }
var WAYBEND = { road: 3.5, scent: 4, trail: 3, pontoon: 3.5, roots: 3, wind: 6, slip: 5 };
var MAPDEEP = "#0a2236";
function seaEdge(c, A, B) {
  var x0 = A[0], y0 = A[1], x1 = A[0] + A[2], y1 = A[1] + A[3], d = 46, m = Math.max(1, x0 - B[0]);
  /* four sides, each a strip from inside the map to the end of the picture; the corners get both, which only makes them darker */
  [[x0 + d, 0, x0 - m, 0, B[0], B[1], x0 + d - B[0], B[3]], [x1 - d, 0, x1 + m, 0, x1 - d, B[1], B[0] + B[2] - x1 + d, B[3]], [0, y0 + d, 0, y0 - m, B[0], B[1], B[2], y0 + d - B[1]], [0, y1 - d, 0, y1 + m, B[0], y1 - d, B[2], B[1] + B[3] - y1 + d]].forEach(function (z) {
    var g = c.createLinearGradient(z[0], z[1], z[2], z[3]); g.addColorStop(0, "rgba(10,34,54,0)"); g.addColorStop(0.24, "rgba(10,34,54,.28)"); g.addColorStop(0.4, "rgba(10,34,54,.8)"); g.addColorStop(0.75, MAPDEEP); g.addColorStop(1, MAPDEEP); c.fillStyle = g; c.fillRect(z[4], z[5], z[6], z[7]);
  });
}
