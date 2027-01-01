/* ===== Homelands by deck and the dungeon as the First Guardian's vault (one copy for the review page and the game, see src/js/998-map-look.js) =====
   Terrain "h-<style>" = the homeland of a deck, style = the ids of CITYTH (570) and of the castles (castle-art.js). HOMES = the names of the decks.
   Every homeland has its own ground, its own houses (roofs in the owner's colour) and two or three things from the deck's cards. */
var HOMES = { dead: "Plague", thorn: "Nature", blood: "Blood", gold: "Greed", wind: "Momentum", fate: "Fate", star: "Nebula", rock: "Stone", forge: "Forge", mist: "Illusion", ember: "Spark", frost: "Salt", haze: "Smoke", beast: "Beast", chord: "Chord", eclipse: "Eclipse", arcana: "Arcana", oath: "Oath", pact: "Pact", field: "No deck" };
(function () {
  var RF = "#b5563f", SH = "rgba(20,14,30,.3)";
  var gl = function (c, x, y, r, col) { c.fillStyle = col; [1, 0.62].forEach(function (k) { c.beginPath(); c.arc(x, y, r * k, 0, 6.283); c.fill(); }); };
  var disc = function (x, y, rx, ry) { return "M" + (x - rx) + " " + y + "a" + rx + " " + ry + " 0 1 0 " + 2 * rx + " 0a" + rx + " " + ry + " 0 1 0 " + -2 * rx + " 0Z"; };
  var fl = function (c, x, y, z) { c.save(); c.translate(x, y); c.scale(z, z); gl(c, 0, -5, 11, "rgba(255,150,50,.16)"); MP(c, "M-4 0C-7-5-3-7-3-12C0-10 0.6-8 1-6.6C2-8 2.4-9 2-11C6-7 6-3 4 0Z", "#ff7a26", 1.2); MP(c, "M-2 0C-3-3-1-4-0.6-7C1.6-5 2.6-2 1.8 0Z", "#ffdf6e", 0); c.restore(); };
  var add = function (id, w, h, f) { IT[id] = { w: w, h: h, f: f }; };
  /* houses: walls w, shade d, window n */
  var hut = function (c, own, w, d, n) { MS(c, 9); MP(c, "M-7 0V-8H7V0Z", w); MP(c, "M2 0V-8H7V0Z", d, 0); MP(c, "M-10-7C-6-10-3-15 0-20C3-15 6-10 10-7C5-5-5-5-10-7Z", own || RF); MP(c, "M0-20C3-15 6-10 10-7C7-6 5-5.6 2-5.5C4-10 2-15 0-20Z", SH, 0); MP(c, "M-2.4 0V-5H1.4V0Z", n || "#4a3020", 1.1); };
  var spire = function (c, own, w, d, n) { MS(c, 8); MP(c, "M-6 0V-12H6V0Z", w); MP(c, "M1.6 0V-12H6V0Z", d, 0); MP(c, "M-8-11L0-26L8-11Z", own || RF); MP(c, "M0-26L8-11H2.6Z", SH, 0); MP(c, "M-2.2-3.4V-7.4L0-10L2.2-7.4V-3.4Z", n, 1.1); };
  var dome = function (c, own, w, d, n) { MS(c, 9); MP(c, "M-7 0V-8H7V0Z", w); MP(c, "M2 0V-8H7V0Z", d, 0); MP(c, "M-8.6-7.6C-9-18 9-18 8.6-7.6Z", own || RF); MP(c, "M2-15.4C7-15 9-12 8.6-7.6H3.6C5-11 4-13.6 2-15.4Z", SH, 0); ML(c, "M0-15.4V-19", MAPINK, 1.6); MP(c, disc(0, -19.4, 1.5, 1.5), "#ffe08a", 0.9); MP(c, "M-2.2 0V-4C-2.2-6.6 2.2-6.6 2.2-4V0Z", n || "#4a3020", 1.1); };
  var askew = function (c, own, w, d, n) { MS(c, 9); MP(c, "M-6 0L-7.4-10L5-12L7 0Z", w); MP(c, "M2.4 0L1.6-11.4L5-12L7 0Z", d, 0); MP(c, "M-10-8.4L-4-21L1-19.6L8-12.4Z", own || RF); MP(c, "M-4-21L1-19.6L8-12.4L2-11.4Z", SH, 0); MP(c, "M-4.4-3.6L-4.8-7.4L-1.2-7.8L-1-3.8Z", n, 1.1); };

  /* ---- Undead: graves, a hand, a poisoned well ---- */
  GROUND["h-dead"] = ["#75805f", "#8b9671", "#5b664a", "g"];
  add("deadhouse", 9, 20, function (c, o) { askew(c, o, "#8a917e", "#5d6656", "#9dff8a"); });
  add("grave", 10, 12, function (c) { MS(c, 9); MP(c, "M-8 0V-8C-8-13 1-13 1-8V0Z", "#a3a2a8", 1.4); MP(c, "M-1.4-10.6C0.4-10 1-9 1-8V0H-2V-8Z", "#74737d", 0); ML(c, "M-4-9V-3.4M-6-7H-2", "#4b4a55", 1.2); MP(c, "M2 1C4-2 10-2 12 1Z", "#4a3b2c", 1.1); MT(c, "M7 0V-5M7-5L4.6-8M7-5V-9.4M7-5L9.6-8", "#c5d8ac", 1.2); });
  add("plaguewell", 9, 12, function (c) { gl(c, 0, -6, 13, "rgba(140,255,110,.17)"); MS(c, 9); MP(c, "M-9-5V-1C-7 3 7 3 9-1V-5Z", "#6d6c76", 1.5); MP(c, disc(0, -5, 9, 3.6), "#8f8e98", 1.4); MP(c, disc(0, -5, 6.4, 2.3), "#8dff6a", 1); MP(c, "M-3-6C-4-12 4-12 3-6L2-4.4H-2Z", "#ece5d2", 1.1); MB(c, [[-1.3, -7.4], [1.5, -7.4]], 0.9, ["#1d1520"], 0.01); });
  SCEN["h-dead"] = ["deadhouse plaguewell dead grave", "grave bones plaguewell"];
  /* ---- Nature: root arch, brambles, sinkhole ---- */
  GROUND["h-thorn"] = ["#5f9a4a", "#7cb35c", "#47793a", "g"];
  add("thornhouse", 9, 20, function (c, o) { hut(c, o, "#a58456", "#77592f"); MB(c, [[-7, -7], [6, -7.4]], 1.8, ["#6fbf5a"], 0.9); });
  add("rootarch", 12, 21, function (c) { MS(c, 12); MT(c, "M-10 0C-13-12-6-19 1-18C9-18 12-9 9 0M-10 0L-13 1M9 0L13 1M-9-9C-5-10-4-6-6-3", "#7d5631", 3.2); ML(c, "M-10-3C-11-12-5-17 0-17", "#b08250", 1.1); MP(c, "M-6-16C-11-17-12-21-9-23C-5-23-3-19-3-16Z", "#7cc25a", 1); MP(c, "M4-17C5-21 9-22 11-20C11-16 8-14 5-15Z", "#5aa446", 1); });
  add("bramble", 9, 11, function (c) { MS(c, 8); MT(c, "M-9 0C-7-10-2-10 0 0C1-12 7-12 9 0M-5-7L-8-10M2-5L-1-8M7-8L10-10", "#5d4626", 1.7); MB(c, [[-3, -7.4], [5, -9], [0, -3]], 1.6, ["#d8344e", "#8fd267"], 0.8); });
  add("sinkhole", 10, 5, function (c) { MP(c, disc(0, -1, 11, 4.6), "#7d5f38", 1.3); MP(c, disc(0, -0.4, 8, 3), "#1c130c", 0); ML(c, "M-7-4L-5-0.6M6-4.4L5 0", "#7cc25a", 1.3); });
  SCEN["h-thorn"] = ["rootarch thornhouse tree", "bramble sinkhole"];
  /* ---- Blood: gate, pool, ritual circle ---- */
  GROUND["h-blood"] = ["#7c3f3c", "#955049", "#5f2d2e", "c"];
  add("bloodhouse", 8, 26, function (c, o) { spire(c, o, "#a04a44", "#6c2a2b", "#ffb04a"); });
  add("bloodgate", 9, 22, function (c) { MS(c, 10); gl(c, 0, -9, 13, "rgba(255,50,50,.13)"); MP(c, "M-9 0V-13C-9-23 9-23 9-13V0H5V-12C5-17-5-17-5-12V0Z", "#4a1a1e", 1.6); MP(c, "M-5 0V-12C-5-17 5-17 5-12V0Z", "#c8202c", 1); ML(c, "M-2-2C-3-7 2-8 0-12M-9-10V-5M9-9V-3", "#ff8070", 1.2); MP(c, "M-9-18L-12-23L-5-20.6ZM9-18L12-23L5-20.6Z", "#4a1a1e", 1.2); });
  add("bloodpool", 11, 5, function (c) { MP(c, "M-12 0C-13-4-5-6 0-5C6-7 13-4 12 0C10 4-9 4-12 0Z", "#a3141f", 1.3); ML(c, "M-7-1.4C-3-3.4 1-3 3-2", "#f0605a", 1.3); MB(c, [[5, 0.8], [-4, 1.6]], 1.4, ["#c92a30"], 0.7); });
  add("ritual", 11, 6, function (c) { c.save(); c.scale(1, 0.46); MT(c, disc(0, -4, 11, 11) + "M0-15L6.5 5L-10.4-7.4H10.4L-6.5 5Z", "#e23a3a", 1.3); c.restore(); MB(c, [[-11, -1], [11, -1]], 1.3, ["#ffd36a"], 0.8); });
  SCEN["h-blood"] = ["bloodgate bloodhouse dead", "bloodpool ritual"];
  /* ---- Greed: stall, coins, chest ---- */
  GROUND["h-gold"] = ["#d9bd78", "#ead196", "#bf9f58", "f"];
  add("goldhouse", 9, 21, function (c, o) { dome(c, o, "#f3e3b8", "#c6a96b"); });
  add("stall", 11, 18, function (c) { MS(c, 11); MT(c, "M-9 0V-12M9 0V-12", "#8a6230", 1.6); MP(c, "M-9 0V-5H9V0Z", "#b98a4a", 1.4); MB(c, [[-5, -5.4], [0, -5.8], [5, -5.4]], 1.9, ["#f7ca45", "#e8413a", "#8bc25c"], 0.9); MP(c, "M-9-17H9L12-10H-12Z", "#f7ecd0", 1.5); MP(c, "M-9-17H-4.5L-6-10H-12ZM0-17H4.5L6-10H0Z", "#d6342a", 0); ML(c, "M-12-10L-9-17H9L12-10Z", MAPINK, 1.4); });
  add("coins", 8, 10, function (c) { MS(c, 8); [0, 1, 2, 3].forEach(function (i) { MP(c, disc(-3, -1.4 - i * 2.2, 5, 2), "#f2c43d", 1.1); }); [0, 1].forEach(function (i) { MP(c, disc(5.4, 0.6 - i * 2.2, 4, 1.6), "#e8b923", 1.1); }); ML(c, "M-5.6-8.4C-4-9-2-9-1-8.6", "#fff3c0", 1.1); });
  add("chest", 8, 11, function (c) { MS(c, 8); MP(c, "M-7-5C-8-11 8-11 7-5Z", "#7c4c22", 1.4); MP(c, disc(0, -5.4, 6, 2.4), "#ffd54a", 1); MP(c, "M-8 0V-5H8V0Z", "#a5692d", 1.4); ML(c, "M-4.6-4.4V-0.6M4.6-4.4V-0.6", "#f2c43d", 1.5); MP(c, "M-1.4-4.4H1.4V-1.6H-1.4Z", "#f2c43d", 0.9); });
  SCEN["h-gold"] = ["stall goldhouse coins", "chest coins"];
  /* ---- Momentum: windmill, pennant, bent grass ---- */
  GROUND["h-wind"] = ["#a9cf83", "#c4e2a0", "#8bb567", "s"];
  add("mill", 11, 27, function (c, o) { MS(c, 9); MP(c, "M-6 0L-4-14H4L6 0Z", "#f1ead9", 1.6); MP(c, "M1.4 0L1-14H4L6 0Z", "#c4baa3", 0); MP(c, "M-5.4-13.6C-5-20 5-20 5.4-13.6Z", o || RF, 1.5); MP(c, "M-1.8 0V-4.6H1.6V0Z", "#5f3f2a", 1); c.save(); c.translate(0, -15); c.rotate(0.45); for (var i = 0; i < 4; i++) { c.rotate(1.5708); ML(c, "M0 0V-12", MAPINK, 1.8); MP(c, "M0-3H4V-12H0Z", "#fffaf0", 1.1); } c.restore(); MP(c, disc(0, -15, 1.7, 1.7), "#7c5434", 1); });
  add("pennant", 8, 21, function (c, o) { MS(c, 4); MT(c, "M-5 0V-20", "#8a6a42", 1.5); MP(c, "M-4-20C0-22 3-18 11-18C6-16 4-13-4-12.4Z", o || "#e8553a", 1.3); });
  add("bentgrass", 10, 9, function (c) { MT(c, "M-9 0C-8-4-4-7 1-8M-5 0C-4-4 0-6 5-6.6M0 0C1-4 5-7 10-8", "#7fae4c", 1.6); });
  add("gust", 12, 9, function (c) { MT(c, "M-11-2H5C10-2 10-8 6-8C4-8 3.4-6 4.6-5.4M-8-5.4H0M-5 1H9", "#ffffff", 1.2); });
  SCEN["h-wind"] = ["mill pennant bentgrass tree2", "bentgrass gust"];
  /* ---- Fate: dice, glitches ---- */
  GROUND["h-fate"] = ["#cfcad9", "#e4e0ec", "#b3adc3", "f"];
  add("fatehouse", 7, 26, function (c, o) { spire(c, o, "#f7f5f0", "#bdb7c8", "#53e0e6"); MP(c, "M-9-9H-3V-7H-9Z", "#53e0e6", 0); MP(c, "M4-14.4H10V-12.4H4Z", "#ff5aa8", 0); });
  add("die", 9, 17, function (c) { MS(c, 9); MP(c, "M0-17L9-12.4L0-8L-9-12.4Z", "#ffffff", 1.4); MP(c, "M-9-12.4L0-8V2L-9-3Z", "#e6e2ee", 1.4); MP(c, "M9-12.4L0-8V2L9-3Z", "#b7afc9", 1.4); MB(c, [[-6.4, -8.4], [-2.6, -1.4], [-4.5, -5]], 1.2, ["#1d1520"], 0.01); MB(c, [[0, -12.4]], 1.6, ["#e23a5a"], 0.01); MB(c, [[3, -3], [6, -8]], 1.2, ["#1d1520"], 0.01); });
  add("glitch", 10, 15, function (c) { [[-8, -13, 9, "#53e0e6"], [-3, -10.4, 12, "#1d1520"], [-10, -7.6, 11, "#ff5aa8"], [-2, -5, 8, "#ffffff"], [-7, -2.4, 14, "#53e0e6"]].forEach(function (q) { MP(c, "M" + q[0] + " " + q[1] + "h" + q[2] + "v1.9h" + -q[2] + "Z", q[3], 0.7); }); });
  SCEN["h-fate"] = ["die fatehouse glitch", "glitch die"];
  /* ---- Nebula: observatory, constellation, fallen star ---- */
  GROUND["h-star"] = ["#4a4180", "#5f549c", "#383066", "d", "#fff3c4"];
  add("observatory", 10, 22, function (c, o) { MS(c, 10); MT(c, "M1-14L11-20", "#e8dfff", 3); MP(c, "M-8 0V-8H8V0Z", "#cfc8ec", 1.5); MP(c, "M2.4 0V-8H8V0Z", "#948bc2", 0); MP(c, "M-9-7.6C-9-20 9-20 9-7.6Z", o || RF, 1.5); MP(c, "M0-16.6L4.4-15.6L6-8H1Z", "#241d45", 0.9); MP(c, "M-2 0V-4.6H2V0Z", "#ffe79a", 1); });
  add("constel", 12, 17, function (c) { ML(c, "M-10-3L-5-12L2-8L10-15M2-8L5-1", "#cfc4ff", 1); [[-10, -3, 2], [-5, -12, 2.7], [2, -8, 3.6], [10, -15, 2.4], [5, -1, 2]].forEach(function (q) { var r = q[2]; gl(c, q[0], q[1], r * 2, "rgba(255,240,180,.14)"); MP(c, "M" + q[0] + " " + (q[1] - r * 1.5) + "l" + r * 0.45 + " " + r * 1.05 + "l" + r * 1.05 + " " + r * 0.45 + "l" + -r * 1.05 + " " + r * 0.45 + "l" + -r * 0.45 + " " + r * 1.05 + "l" + -r * 0.45 + " " + -r * 1.05 + "l" + -r * 1.05 + " " + -r * 0.45 + "l" + r * 1.05 + " " + -r * 0.45 + "Z", "#fff3c4", 0.7); }); });
  add("starfall", 9, 12, function (c) { MP(c, disc(0, -0.6, 10, 3.6), "#2b2450", 1.2); gl(c, 0, -5, 11, "rgba(255,225,130,.2)"); MP(c, "M0-12L2.4-7L8-6.6L3.8-3L5 1.6L0-1L-5 1.6L-3.8-3L-8-6.6L-2.4-7Z", "#ffe27a", 1.3); });
  SCEN["h-star"] = ["observatory constel starfall crystal", "starfall"];
  /* ---- Stone: watchtower, wall, razorwire ---- */
  GROUND["h-rock"] = ["#a8a294", "#bdb7a9", "#8a8477", "f"];
  add("stonehouse", 9, 15, function (c, o) { MS(c, 9); MP(c, "M-8 0V-9H8V0Z", "#c4bcab", 1.5); MP(c, "M3 0V-9H8V0Z", "#8c8473", 0); MP(c, "M-9.4-8V-14.6H-5V-12H-2V-14.6H2V-12H5V-14.6H9.4V-8Z", o || RF, 1.4); MP(c, "M-2.4 0V-5.4H2V0Z", "#4a3020", 1.1); });
  add("watchtower", 7, 28, function (c, o) { MS(c, 8); MP(c, "M-5.6 0L-4.6-17H4.6L5.6 0Z", "#b5ad9c", 1.6); MP(c, "M1.4 0V-17H4.6L5.6 0Z", "#7d7566", 0); ML(c, "M-4.8-5H-1M0-9H4.4M-4.4-12.6H0", "#6b6355", 1); MP(c, "M-7.4-16V-22H-4V-20H-1.6V-22H1.6V-20H4V-22H7.4V-16Z", "#cfc7b6", 1.4); ML(c, "M0-22V-29", MAPINK, 1.4); MP(c, "M0-29L7-27L0-24.6Z", o || RF, 1.1); });
  add("wallseg", 13, 10, function (c) { MS(c, 13); MP(c, "M-13 0V-9H-9V-6.6H-5V-9H-1.4V-6.6H2.4V-9H6V-6.6H10V-9H13V0Z", "#b9b1a0", 1.5); ML(c, "M-13-3.4H13M-7-6.6V-3.4M3-6.6V-3.4M-2-3.4V0M8-3.4V0", "#736b5c", 1); });
  add("wire", 12, 8, function (c) { MT(c, "M-11 1V-7M11 1V-7", "#7a5a38", 1.8); ML(c, "M-11-4C-9-9-6-9-6-4C-6 0-2 0-2-4C-2-9 2-9 2-4C2 0 6 0 6-4C6-9 9-9 11-4", MAPINK, 1.9); ML(c, "M-11-4C-9-9-6-9-6-4C-6 0-2 0-2-4C-2-9 2-9 2-4C2 0 6 0 6-4C6-9 9-9 11-4", "#dfe4ea", 0.7); });
  SCEN["h-rock"] = ["watchtower stonehouse rock", "wallseg wire"];
  /* ---- Forge: workshop, anvil, mine cart ---- */
  GROUND["h-forge"] = ["#76655a", "#8d796b", "#5a4b43", "d", "#ff9a3c"];
  add("workshop", 10, 24, function (c, o) { MS(c, 10); [[8, -26, 3.4], [5, -22, 2.4]].forEach(function (q) { c.fillStyle = "rgba(225,215,205,.6)"; c.beginPath(); c.arc(q[0], q[1], q[2], 0, 6.283); c.fill(); }); MP(c, "M3-8V-20H7.4V-8Z", "#4a4039", 1.3); MP(c, "M-9 0V-8H9V0Z", "#94806f", 1.5); MP(c, "M3 0V-8H9V0Z", "#5f5047", 0); MP(c, "M-11-7L-7-14H7L11-7Z", o || RF, 1.5); MP(c, "M1-14H7L11-7H4Z", SH, 0); gl(c, -2.6, -3, 7, "rgba(255,150,40,.2)"); MP(c, "M-5.6 0V-5H0.4V0Z", "#ffab3d", 1.1); });
  add("anvil", 9, 11, function (c) { MS(c, 8); gl(c, 0, -10, 9, "rgba(255,150,40,.18)"); MP(c, "M-5 0L-3-3.4H3L5 0Z", "#6d4a2c", 1.2); MP(c, "M-9-9H8L6-6C3-6 2.6-5 3-3H-3C-2.6-5-4-6-6-6.4Z", "#8d95a2", 1.3); MP(c, "M-3-11H5V-9H-3Z", "#ffb03d", 1); });
  add("cart", 11, 12, function (c) { ML(c, "M-13 2H13M-9 0.6V3.4M-2 0.6V3.4M5 0.6V3.4", "#3a2c24", 1.5); MB(c, [[-5, -8], [0, -9.4], [5, -8]], 2.6, ["#6fd0e8", "#f2c43d", "#e06a4a"], 1); MP(c, "M-10-7H10L7.4-1H-7.4Z", "#7a6656", 1.5); ML(c, "M-8.6-4.4H8.6", "#b19a84", 1.2); MB(c, [[-4.6, 0.6], [4.6, 0.6]], 2, ["#4a4550"], 1.1); });
  SCEN["h-forge"] = ["workshop anvil darkrock", "cart anvil"];
  /* ---- Illusion: mirror, mask, tent, tree with a ghost double ---- */
  GROUND["h-mist"] = ["#8a7ab4", "#a393cb", "#6f6097", "g"];
  add("tent", 11, 23, function (c, o) { MS(c, 11); var r = o || RF; MP(c, "M-10 0V-8L0-19L10-8V0Z", "#f1eafc", 1.5); MP(c, "M-10-8L0-19L10-8V0H6V-8.6L0-19L2.6-8.6L-2.6-8.6L0-19L-6-8.6V0H-10Z", r, 0); MP(c, "M-3 0L0-9L3 0Z", "#33244d", 1); ML(c, "M-10 0V-8L0-19L10-8V0Z", MAPINK, 1.5); MP(c, "M0-19V-24L5-22.4L0-21Z", r, 1); });
  add("mirror", 8, 24, function (c) { MS(c, 7); MP(c, "M-6 0L-4-4H4L6 0Z", "#a87a35", 1.3); MP(c, "M-7-12C-7-26 7-26 7-12C7-6 5-3 0-3C-5-3-7-6-7-12Z", "#d9a848", 1.5); MP(c, "M-4.6-12C-4.6-22 4.6-22 4.6-12C4.6-7 3-5.4 0-5.4C-3-5.4-4.6-7-4.6-12Z", "#bfe4f7", 1); ML(c, "M-2.4-9L1.6-17M0.6-8L3-13", "#ffffff", 1.2); });
  add("maskit", 9, 11, function (c) { MS(c, 8); MP(c, "M-9-10C-5-8-1-9 0-10C1-3-2 0-4 0C-7-1-9-5-9-10Z", "#ffffff", 1.2); MP(c, "M0-9C3-7 7-8 9.4-10C10-4 8 0 5 0.6C2 0 0-4 0-9Z", "#3b2c57", 1.2); ML(c, "M-7-6.6C-6-7.6-5-7.6-4.6-6.6M-3-6.6C-2.4-7.4-1.6-7.4-1-6.8M-6-3.4C-5-1.8-3-1.8-2-3.4", "#1d1520", 1); ML(c, "M2-5.4H4M6-5.6H8M3.4-1.6C4.4-3 6-3 7-1.8", "#e9defc", 1); });
  add("ghosttree", 11, 23, function (c) { c.save(); c.globalAlpha = 0.42; c.translate(6, -1.6); mtree(c, "#d9c9ff", "#bba6ee", "#ffffff"); c.restore(); c.save(); c.translate(-3, 0); mtree(c, "#a85fc4", "#7f439c", "#e2a8f2"); c.restore(); });
  SCEN["h-mist"] = ["tent mirror ghosttree", "maskit"];
  /* ---- Spark: brazier, burning tree, embers ---- */
  GROUND["h-ember"] = ["#86503c", "#a1644a", "#653a2d", "d", "#ffb14a"];
  add("emberhouse", 9, 20, function (c, o) { askew(c, o, "#7a6458", "#4b3a33", "#ff9a2e"); });
  add("brazier", 7, 21, function (c) { MS(c, 6); fl(c, 0, -9, 1.05); MT(c, "M0-7V-3M-5 0L0-4L5 0", "#5a4b48", 1.7); MP(c, "M-7-10H7L4-5.6H-4Z", "#6d5c58", 1.4); });
  add("firetree", 9, 24, function (c) { MS(c, 5); MT(c, "M0 0C-1-7 1-10 0-15M0-7L-6-12M0-9L6-14", "#3a2925", 2); fl(c, -6, -10, 0.6); fl(c, 6, -12, 0.62); fl(c, 0, -13, 0.9); });
  add("campfire", 8, 13, function (c) { MS(c, 8); MT(c, "M-7 1L6-2M7 1L-6-2", "#6a4326", 2.2); fl(c, 0, -1, 1); });
  SCEN["h-ember"] = ["firetree emberhouse brazier", "campfire lava"];
  /* ---- Salt: tentacles, eyes, sunken stone ---- */
  GROUND["h-frost"] = ["#4f8f8d", "#68a9a4", "#397270", "w"];
  add("salthouse", 7, 26, function (c, o) { spire(c, o, "#cfe5e4", "#7fa5a6", "#8ff0d0"); ML(c, "M-7 0C-9-4-5-6-6-10", MAPINK, 3); ML(c, "M-7 0C-9-4-5-6-6-10", "#2a6a52", 1.4); });
  add("tentacle", 9, 23, function (c) { MP(c, disc(0, 0, 9, 3), "#1f4a4c", 1.2); MP(c, "M-5 0C-7-9 1-12-1-17C-2-20-6-19-6-16.6C-8-21-3-24 1-22C8-18 2-10 5 0Z", "#33805f", 1.6); MP(c, "M1-22C8-18 2-10 5 0H1.6C0-9 5-15 1-22Z", "#1f5a45", 0); MB(c, [[-2.4, -3], [-1.8, -7], [0.4, -11]], 1.3, ["#8ff0d0"], 0.7); });
  add("eyeit", 10, 9, function (c) { gl(c, 0, -3.4, 12, "rgba(120,255,215,.13)"); MP(c, "M-11-3C-6-10 6-10 11-3C6 3-6 3-11-3Z", "#d8f3e4", 1.5); MP(c, disc(0, -3.6, 4, 4), "#3fcf9e", 1.1); MP(c, "M0-7C1.4-5 1.4-2 0-0.2C-1.4-2-1.4-5 0-7Z", "#10151d", 0); MB(c, [[-1.6, -4.6]], 0.9, ["#ffffff"], 0.01); });
  SCEN["h-frost"] = ["tentacle salthouse icespike", "eyeit pool"];
  /* ---- Smoke: incense, lantern, half-buried dagger ---- */
  GROUND["h-haze"] = ["#6d6588", "#837a9e", "#544d6d", "s"];
  add("hazehouse", 8, 26, function (c, o) { spire(c, o, "#7b7096", "#4a4163", "#ffd27a"); });
  add("lantern", 7, 23, function (c) { MS(c, 5); gl(c, 4, -12, 11, "rgba(255,205,110,.19)"); MT(c, "M-4 0V-20C-4-22 4-22 4-18", "#3a3148", 1.7); MP(c, "M0.6-16H7.4V-8H0.6Z", "#ffd27a", 1.3); MP(c, "M-0.4-16L4-19L8.4-16Z", "#3a3148", 1); ML(c, "M4-15.4V-8.6", "#a5712a", 1); });
  add("incense", 9, 22, function (c) { ML(c, "M-2-9C-7-13 3-15-1-19C-3-21 0-23 2-24M3-9C6-12 1-14 5-18", "rgba(238,232,250,.75)", 2.2); MS(c, 7); MP(c, "M-7-7C-7 1 7 1 7-7Z", "#a5803f", 1.4); MP(c, "M1.6-7H7C7-2 4-0.8 0-0.8C3-2 3-5 1.6-7Z", "#765724", 0); MP(c, disc(0, -7, 7.4, 2.2), "#3a2c33", 1.2); MB(c, [[-3, -7], [2, -7.4]], 1, ["#ff8a3a"], 0.01); });
  add("dagger", 6, 16, function (c) { MP(c, disc(0, 0, 7, 2.4), "#443c5a", 1); MP(c, "M-2-1V-9H2V-1L0 1Z", "#dde2ee", 1.2); MP(c, "M0 1V-9H2V-1Z", "#9aa2b8", 0); MP(c, "M-5-10.6H5V-8.6H-5Z", "#c99b3a", 1.1); MT(c, "M0-10.6V-15", "#4a2f4f", 2); });
  SCEN["h-haze"] = ["hazehouse lantern incense", "dagger incense"];
  /* ---- Beast: totem, pelt, nest, drum ---- */
  GROUND["h-beast"] = ["#a99350", "#c0ab69", "#8a763b", "g"];
  add("beasthouse", 9, 23, function (c, o) { hut(c, o, "#a9824f", "#765630"); ML(c, "M-3-15L3-24M3-15L-3-24", MAPINK, 2.6); ML(c, "M-3-15L3-24M3-15L-3-24", "#efe4c8", 1); });
  add("totem", 7, 26, function (c) { MS(c, 6); MP(c, "M-4 0V-23H4V0Z", "#a5662f", 1.5); MP(c, "M1.4 0V-23H4V0Z", "#754219", 0); MP(c, "M-4-20L-11-24L-9-16L-4-15ZM4-20L11-24L9-16L4-15Z", "#d8583a", 1.2); ML(c, "M-4-13H4M-4-7H4", MAPINK, 1.1); MB(c, [[-1.8, -18], [1.8, -18], [-1.8, -10], [1.8, -10]], 1.1, ["#ffd24a"], 0.8); MP(c, "M-2-15.6H2L0-13.4ZM-2-4.6H2V-3H-2Z", "#f7efdd", 0.8); });
  add("nest", 9, 9, function (c) { MS(c, 9); MB(c, [[-3.6, -4], [0.4, -5.4], [4, -3.8]], 2.8, ["#f3ead2", "#d5e2c0"], 1.1); MP(c, "M-10-3C-6 0 6 0 10-3L7 2H-7Z", "#7c5a2e", 1.4); ML(c, "M-8-1L-2 1.4M-3-1.2L4 1.4M3-1.2L8-0.6", "#c79c5b", 1.1); });
  add("drum", 7, 13, function (c) { MS(c, 7); MP(c, "M-7-9L-5 0C-2 1.6 2 1.6 5 0L7-9Z", "#b04a2c", 1.4); ML(c, "M-6.6-8L-2 0.4L0-7.4L3 0.4L6.4-8", "#f0dcae", 1); MP(c, disc(0, -9.4, 7.2, 2.8), "#f0e0bc", 1.3); });
  SCEN["h-beast"] = ["totem beasthouse palm", "nest drum bones"];
  /* ---- Chord: lute, notes, tuning fork ---- */
  GROUND["h-chord"] = ["#c3cf7a", "#dbe39b", "#a3b05c", "g"];
  add("chordhouse", 9, 21, function (c, o) { dome(c, o, "#fbe9c0", "#cfae6d", "#7a4a26"); });
  add("note", 8, 21, function (c) { MT(c, "M-3.4-3V-17L6-20V-6", "#4a2f6b", 2); MP(c, "M-4.6-19L7.2-22.4V-18.4L-4.6-15Z", "#4a2f6b", 1); MP(c, disc(-5.6, -2.6, 3.6, 2.6) + disc(3.8, -5.6, 3.6, 2.6), "#8a5fc0", 1.2); });
  add("lute", 9, 22, function (c) { MS(c, 8); c.save(); c.rotate(0.42); MT(c, "M0-10V-23", "#6b4326", 2.4); MP(c, "M-3-24H3V-21H-3Z", "#6b4326", 1); MP(c, "M0-13C5-12 8-7 6-3C4 1-4 1-6-3C-8-7-5-12 0-13Z", "#d98f3c", 1.5); MP(c, "M0-13C5-12 8-7 6-3C5-0.6 2 0 0 0C5-4 4-9 0-13Z", "#a86322", 0); MP(c, disc(0, -6, 2, 2), "#3a2214", 0.8); ML(c, "M-0.8-21V-2.4M0.9-21V-2.4", "#fff3cf", 0.6); c.restore(); });
  add("fork", 8, 23, function (c) { ML(c, "M-9-19C-12-16-12-11-9-8M9-19C12-16 12-11 9-8", "#ffffff", 1.3); MS(c, 6); MT(c, "M-4.4-21V-12C-4.4-6 4.4-6 4.4-12V-21M0-8V-2", "#dfe6ee", 2.2); MP(c, "M-6 0L-4-4H4L6 0Z", "#a39d93", 1.3); });
  SCEN["h-chord"] = ["lute chordhouse note fork", "bloom drum"];
  /* ---- Eclipse: sun and moon stone, watchfire ---- */
  GROUND["h-eclipse"] = ["#7c7f9f", "#9496b4", "#62648a", "s"];
  add("eclhouse", 9, 21, function (c, o) { dome(c, o, "#c3c7dc", "#80849f", "#f2d27a"); });
  add("sunstone", 9, 29, function (c) { MS(c, 8); MP(c, "M-5 0L-4-13H4L5.4 0Z", "#a3a6b8", 1.5); MP(c, "M1-13H4L5.4 0H1.6Z", "#6d7088", 0); gl(c, 0, -19, 13, "rgba(255,226,140,.12)"); [2.3, 2.8, 3.33, 3.9].forEach(function (a) { ML(c, "M" + (Math.cos(a) * 9.4).toFixed(1) + " " + (-19 + Math.sin(a) * 9.4).toFixed(1) + "L" + (Math.cos(a) * 12.4).toFixed(1) + " " + (-19 + Math.sin(a) * 12.4).toFixed(1), "#ffd24a", 1.6); }); MP(c, disc(0, -19, 7.6, 7.6), "#ffc93f", 1.5); MP(c, "M0-26.6A7.6 7.6 0 0 1 0-11.4C3-16 3-22 0-26.6Z", "#e3e9ff", 0.8); MB(c, [[4.6, -20.6], [4.2, -16]], 1, ["#aeb7dd"], 0.01); });
  add("watchfire", 7, 19, function (c) { MS(c, 6); fl(c, 0, -7, 0.95); MP(c, "M-7-8H7L4.6-4H2V0H-2V-4H-4.6Z", "#7f8299", 1.4); });
  add("moonstone", 7, 13, function (c) { MS(c, 6); MP(c, "M-6 0L-5-11L0-13L5-10L6 0Z", "#a3a6b8", 1.4); MP(c, "M1.8-10C-4-10-4-3 1.8-3C-1-4.6-1-8.4 1.8-10Z", "#eef2ff", 0.9); });
  SCEN["h-eclipse"] = ["sunstone eclhouse watchfire", "moonstone watchfire"];
  /* ---- Arcana: floating book, gate, rune circle ---- */
  GROUND["h-arcana"] = ["#4c57a6", "#6270c0", "#3a4386", "d", "#b9c4ff"];
  add("arcanehouse", 7, 26, function (c, o) { spire(c, o, "#aab0ea", "#6b71b8", "#fff0a0"); });
  add("arcgate", 10, 25, function (c) { gl(c, 0, -11, 15, "rgba(150,170,255,.15)"); MS(c, 10); MP(c, "M-10 0V-13C-10-26 10-26 10-13V0H6V-12C6-20-6-20-6-12V0Z", "#c9cdf0", 1.6); MP(c, "M-6 0V-12C-6-20 6-20 6-12V0Z", "#2b2f86", 1.1); MT(c, "M0-14C5-13 5-5 0-5C-3.6-5-3.6-10 0-10", "#a9c0ff", 1.3); MB(c, [[-8, -7], [8, -7], [0, -20.4]], 1.2, ["#ffe27a"], 0.8); });
  add("book", 10, 18, function (c) { c.fillStyle = "rgba(14,16,50,.35)"; c.beginPath(); c.ellipse(0, 0, 8, 2.4, 0, 0, 6.283); c.fill(); gl(c, 0, -9, 13, "rgba(180,195,255,.14)"); MP(c, "M-10-13L0-10L10-13V-5L0-2L-10-5Z", "#8a3f9c", 1.4); MP(c, "M0-10.6C-3-14-7-14-9-13.4V-6C-6-7-3-6 0-4C3-6 6-7 9-6V-13.4C7-14 3-14 0-10.6Z", "#fff8e2", 1.1); ML(c, "M0-10V-4.4M-7-11L-2.4-9.6M-7-8.6L-2.4-7.2M7-11L2.4-9.6M7-8.6L2.4-7.2", "#8b87b8", 0.9); MB(c, [[-6, -17], [5, -18], [0, -16]], 1, ["#fff0a0"], 0.5); });
  add("runering", 12, 6, function (c) { c.save(); c.scale(1, 0.45); MT(c, disc(0, -4, 12, 12) + disc(0, -4, 8, 8) + "M0-12L7 0H-7Z", "#cfd8ff", 1.2); c.restore(); });
  SCEN["h-arcana"] = ["arcgate arcanehouse book", "runering book"];
  /* ---- Oath: halo stone, bell, candles ---- */
  GROUND["h-oath"] = ["#e3d59c", "#f3e9bf", "#c9b877", "g"];
  add("chapel", 9, 23, function (c, o) { dome(c, o, "#fffaf0", "#d6c89a", "#ffe79a"); });
  add("halostone", 9, 28, function (c) { MS(c, 8); MP(c, "M-6 0L-5-15C-4-20 4-20 5-15L6 0Z", "#fbf6e6", 1.6); MP(c, "M1.4-18.6C4-18 5-16.6 5-15L6 0H1.6C2.4-7 2.6-13 1.4-18.6Z", "#cfc194", 0); ML(c, "M0-14V-5M-3-11H3", "#c9982c", 1.7); gl(c, 0, -24, 11, "rgba(255,240,160,.24)"); MT(c, disc(0, -24, 7, 2.6), "#ffd54a", 1.6); });
  add("bell", 9, 20, function (c) { MS(c, 9); MT(c, "M-8 0V-17M8 0V-17M-10-17H10", "#9a7442", 2); MP(c, "M-5-5C-3-7-4-14 0-14C4-14 3-7 5-5Z", "#f4c33c", 1.4); MP(c, "M1-14C4-13 3-7 5-5H1.6Z", "#bf8a1e", 0); MB(c, [[0, -4.4]], 1.4, ["#7a5414"], 0.8); });
  add("candles", 9, 13, function (c) { MS(c, 8); [[-5, 7], [0, 10], [5, 6]].forEach(function (q) { gl(c, q[0], -q[1] - 2, 5, "rgba(255,225,120,.2)"); MP(c, "M" + (q[0] - 1.8) + " 0V-" + q[1] + "H" + (q[0] + 1.8) + "V0Z", "#fffaf0", 1.1); MP(c, "M" + q[0] + " " + (-q[1] - 4.4) + "c2 2.4 1.6 4 0 4c-1.6 0-2-1.6 0-4Z", "#ffb03a", 0.8); }); });
  SCEN["h-oath"] = ["halostone chapel bell", "candles bloom2"];
  /* ---- Pact: toadstool houses, fairy ring, thorn, contract ---- */
  GROUND["h-pact"] = ["#80578f", "#9a6fa9", "#643f73", "g"];
  add("toadhouse", 11, 23, function (c, o) { MS(c, 9); MP(c, "M-5.6 0C-5-5-5-8-6-11H6C5-8 5-5 6 0Z", "#f5e6d2", 1.5); MP(c, "M2 0C2-5 2-8 2-11H6C5-8 5-5 6 0Z", "#cdb394", 0); MP(c, "M-11-10C-11-25 11-25 11-10C6-7.6-6-7.6-11-10Z", o || RF, 1.6); MP(c, "M4-20.6C9-19 11-15 11-10C8-8.6 5-8.4 2.6-8.3C6-12 6-17 4-20.6Z", SH, 0); MB(c, [[-6, -12.6], [-1, -17.4], [5, -13]], 1.9, ["#fff3f8"], 0.01); MP(c, "M-2.2 0V-4C-2.2-6.4 2-6.4 2-4V0Z", "#5a2f5f", 1.1); });
  add("fairyring", 12, 9, function (c) { gl(c, 0, -2, 12, "rgba(235,170,255,.15)"); [[-7, -3.4], [0, -5], [7, -3.4], [-10.4, 0], [10.4, 0], [-5, 2.4], [5, 2.4]].forEach(function (q) { MP(c, "M" + (q[0] - 0.8) + " " + (q[1] + 1.4) + "v-2.6h1.6v2.6Z", "#fbeedd", 0.7); MP(c, "M" + (q[0] - 2.6) + " " + (q[1] - 1) + "c0-4 5.2-4 5.2 0Z", "#ff6fae", 0.9); }); });
  add("feythorn", 9, 21, function (c) { MS(c, 7); MT(c, "M-2 0C-8-7 6-9 0-16C-2-19-6-18-6-15M0-8C5-8 8-11 7-14M-3-5L-7-7M2-11L-2-12", "#3d2446", 2); MB(c, [[-6, -13.6], [7, -13.4], [0, -16]], 2.7, ["#e8a0ff", "#ffd0f2"], 1); });
  add("contract", 8, 17, function (c) { MS(c, 8); MP(c, "M-7 0L-6-6H6L7 0Z", "#7a4f35", 1.4); MP(c, disc(0, -6, 6, 2), "#c79a68", 1.1); MP(c, "M-4-6L-5-16H4L6-6.6C3-5.4-2-5-4-6Z", "#fbf0cf", 1.2); ML(c, "M-3-13.4H2.6M-2.6-11H3M-2.4-8.8H1", "#8a6a4a", 0.9); MB(c, [[3.4, -7.4]], 1.7, ["#d8344e"], 0.9); });
  SCEN["h-pact"] = ["toadhouse feythorn contract", "fairyring contract"];

  /* ---- No deck and Chaos: farmland ---- */
  GROUND["h-field"] = ["#9cbf5c", "#b3d272", "#83a749", "g"];
  add("farmhouse", 12, 20, function (c, o) { MS(c, 12); MP(c, "M-11 0V-8H4V0Z", "#efe0bf", 1.5); MP(c, "M4 0V-9L7.6-13L11-9V0Z", "#c9b48a", 1.5); MP(c, "M-13-7L-9-16H7.6L3.4-7Z", o || RF, 1.5); MP(c, "M3.4-7L7.6-16L13-8L11-6.6L7.6-12L4.6-6.8Z", o || RF, 1.3); MP(c, "M3.4-7L7.6-16L13-8L11-6.6L7.6-12L4.6-6.8Z", SH, 0); MP(c, "M-6-15V-20H-2.6V-15Z", "#a08a78", 1.2); MP(c, "M-5.6 0V-5H-2V0Z", "#5f3f2a", 1.1); MP(c, "M6-3V-7H9V-3Z", "#ffe08a", 1); });
  add("haystack", 8, 11, function (c) { MS(c, 8); MP(c, "M-8 0C-9-7-4-11 0-11C5-11 9-7 8 0Z", "#edc659", 1.4); MP(c, "M0-11C5-11 9-7 8 0H2.6C5-4 4-8 0-11Z", "#c4932f", 0); ML(c, "M-5-2.4L-3.6-6M-1-2L-0.4-7", "#a87a24", 1.2); });
  SCEN["h-field"] = ["mill farmhouse tree2", "wheat field haystack"];

  /* ---- the dungeon = the vault of the First Guardian: his stone, his golden battlements, his gate with the lock and the light in the keyhole ---- */
  var S = "#94897a", D = "#5f564a", H = "#c0b6a2", GO = "#edbf45", GD = "#a87a1f", L = "#ffe79a";
  GROUND.dungeon = ["#6b6257", "#7c7265", "#544c42", "f"];
  add("vault", 21, 34, function (c) {
    MS(c, 22); gl(c, 0, -11, 19, "rgba(255,216,119,.1)");
    MP(c, "M-14 0V-23H14V0Z", S, 1.8); MP(c, "M9 0V-23H14V0Z", D, 0);
    MP(c, "M-15-22V-29H-10.6V-26H-5.4V-32H-2V-34H2V-32H5.4V-26H10.6V-29H15V-22Z", GO, 1.6); MP(c, "M9-22.7V-25.1H11.5V-28.2H14.2V-22.7Z", GD, 0); ML(c, "M-13.4-23.6H8", "#fff0b0", 1); MB(c, [[0, -27.6]], 1.9, ["#d8344e"], 1.1);
    /* the two doors with golden bands */
    MP(c, "M-10 0V-13C-10-22 10-22 10-13V0Z", "#7d5636", 1.7); MP(c, "M4-19C8-18 10-16 10-13V0H5.4V-13C5.4-16 5-18 4-19Z", "#53361f", 0); ML(c, "M-5.4-18V0M5-18V0", "#53361f", 1); ML(c, "M-9.6-14.4H9.6M-9.6-3.2H9.6", MAPINK, 3.8); ML(c, "M-9.6-14.4H9.6M-9.6-3.2H9.6", GO, 2.2); ML(c, "M0-19.6V0", MAPINK, 1.4);
    /* the lock */
    c.save(); c.translate(0, -9); for (var i = 0; i < 8; i++) { c.rotate(0.7854); MP(c, "M-1.1-7.6H1.1V-5H-1.1Z", H, 0.8); } c.restore();
    MP(c, disc(0, -9, 5.8, 5.8), GO, 1.4); MP(c, disc(0, -9, 3.9, 3.9), "#3a3128", 1); MP(c, disc(0, -10.2, 1.5, 1.5) + "M-0.9-10H0.9L1.7-6.4H-1.7Z", L, 0);
    /* a tower on each side, like his shoulders */
    [-1, 1].forEach(function (s) { c.save(); c.translate(17.4 * s, 0); MP(c, "M-4.6 0L-4-19H4L4.6 0Z", S, 1.7); MP(c, s > 0 ? "M0.6 0V-19H4L4.6 0Z" : "M-4.6 0L-4-19H-2.4L-2.8 0Z", s > 0 ? D : H, 0); MP(c, "M-5.6-18V-24H-2.4V-21.6H2.4V-24H5.6V-18Z", s > 0 ? "#847969" : H, 1.4); ML(c, "M-4.6-17H4.6", GO, 1.6); ML(c, "M-1.4-12V-6M-1.4-9L1.8-11.6", "#c2831e", 2.6); ML(c, "M-1.4-12V-6M-1.4-9L1.8-11.6", L, 1.1); c.restore(); });
    MP(c, "M-22.4-18.4H-12.4C-12.2-15-14.2-14-15-16.4C-15.6-11.6-18-12.4-18.2-16C-19.4-13.6-22.2-14.4-22.4-18.4Z", "#6f8f4a", 1);
  });
  add("runepost", 5, 17, function (c) { MS(c, 5); MP(c, "M-4.4 0L-3.6-13H3.6L4.4 0Z", S, 1.4); MP(c, "M1-13H3.6L4.4 0H1.4Z", D, 0); MP(c, "M-4.6-12.6V-16H4.6V-12.6Z", GO, 1.2); ML(c, "M-1.4-9.4L1.2-7L-1.4-4.6", "#c2831e", 2.6); ML(c, "M-1.4-9.4L1.2-7L-1.4-4.6", L, 1.1); });
  add("keystand", 6, 17, function (c) { MS(c, 6); MT(c, "M0-9V0", GO, 1.9); MP(c, "M1-5H5V-3H3.4V-1.8H5V0H1Z", GO, 1); MP(c, disc(0, -12, 4.4, 4.4), GO, 1.3); MP(c, disc(0, -12, 2.2, 2.2), "#54493f", 1); });
  add("rubble", 9, 7, function (c) { MS(c, 9); MP(c, "M-9 0L-8-5L-2-6L0 0Z", H, 1.2); MP(c, "M0 0L1.4-4L7-3.6L9 0Z", S, 1.2); MP(c, "M-8-5L-2-6L-1.4-4C-4-2.6-6-4-8-3Z", "#6f8f4a", 0.7); });
  SCEN.dungeon = ["vault runepost keystand", "rubble runepost"];
})();
