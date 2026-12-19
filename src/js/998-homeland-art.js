/* ===== Homeland scenery taken from each deck's cards (Request GE) =====
   maGlyph (570) draws the small scenery on a kingdom's land, keyed by MADT (560). These glyphs replace the older ones
   for the decks below; Fate (fate), Salt (frost), Spark (ember) and Smoke (haze) keep theirs. All shapes carry their own colours
   (D.x) so they read the same on any land colour. Castle extras (the `x` entries of CITYTH) are drawn in cityCastle (570). */
var HLG = {};
(function () {
  function f(v) {
    return v.toFixed(1);
  }
  function oval(cx, cy, rx, ry) {
    return "M" + f(cx - rx) + " " + f(cy) + "a" + f(rx) + " " + f(ry) + " 0 1 0 " + f(2 * rx) + " 0a" + f(rx) + " " + f(ry) + " 0 1 0 " + f(-2 * rx) + " 0z";
  }
  function rect(x, y, w, h) {
    return "M" + f(x) + " " + f(y) + "h" + f(w) + "v" + f(h) + "h" + f(-w) + "z";
  }
  function xp(D, d, fill, stroke, sw, op, da) {
    (D.x = D.x || []).push({ d: d, fill: fill, stroke: stroke, sw: sw, op: op, da: da });
  }

  /* Plague: a hand reaching out of a grave, a gravestone, a green-glowing well with a skull (Zombie horde, Poisoned wells) */
  HLG.dead = function (D, x, y, s, r) {
    var k = r();
    if (k < 0.45) {
      xp(D, oval(x, y + 0.4 * s, 3.2 * s, 1.1 * s), "#2b2a30", null, 0, 0.55);
      xp(D, "M" + f(x - 2.2 * s) + " " + f(y) + "v" + f(-4.6 * s) + "a" + f(2.2 * s) + " " + f(2.2 * s) + " 0 0 1 " + f(4.4 * s) + " 0v" + f(4.6 * s) + "z", "#8c8a96", "#34323c", 0.45);
      xp(D, "M" + f(x) + " " + f(y - 4.8 * s) + "v" + f(2.6 * s) + "M" + f(x - 1 * s) + " " + f(y - 4 * s) + "h" + f(2 * s), "none", "#34323c", 0.7);
      xp(D, "M" + f(x + 4.6 * s) + " " + f(y + 0.4 * s) + "v" + f(-2.8 * s) + "M" + f(x + 4.6 * s) + " " + f(y - 2.4 * s) + "l" + f(-1 * s) + " " + f(-1.6 * s) + "M" + f(x + 4.6 * s) + " " + f(y - 2.4 * s) + "v" + f(-1.9 * s) + "M" + f(x + 4.6 * s) + " " + f(y - 2.4 * s) + "l" + f(1 * s) + " " + f(-1.6 * s), "none", "#d7e6c4", 0.8);
    } else if (k < 0.72) {
      xp(D, "M" + f(x - 3.2 * s) + " " + f(y) + "q" + f(3.2 * s) + " " + f(-3.4 * s) + " " + f(6.4 * s) + " 0z", "#3b3a2e", null, 0, 0.8);
      xp(D, "M" + f(x - 0.1 * s) + " " + f(y - 1.4 * s) + "v" + f(-4.2 * s) + "M" + f(x - 1.6 * s) + " " + f(y - 4.4 * s) + "h" + f(3 * s), "none", "#6a4c2c", 0.9);
    } else {
      xp(D, oval(x, y, 3.6 * s, 1.5 * s), "#4a4a52", "#26242c", 0.6);
      xp(D, oval(x, y - 0.1 * s, 2.5 * s, 0.9 * s), "#8dff7a", null, 0, 0.85);
      xp(D, "M" + f(x - 1 * s) + " " + f(y - 0.6 * s) + "a" + f(1 * s) + " " + f(1.1 * s) + " 0 1 1 " + f(2 * s) + " 0v" + f(0.7 * s) + "h" + f(-2 * s) + "z", "#ece5d2", "#26242c", 0.3);
      xp(D, "M" + f(x - 0.5 * s) + " " + f(y - 0.1 * s) + "h.01M" + f(x + 0.5 * s) + " " + f(y - 0.1 * s) + "h.01", "none", "#26242c", 0.8);
    }
  };

  /* Nature: bramble thickets, a root arch, a round sinkhole (Brambles, Root Bridge, Sinkhole) */
  HLG.thorn = function (D, x, y, s, r) {
    var k = r();
    if (k < 0.45) {
      for (var i = -1; i <= 1; i++) {
        var tx = x + i * 2.4 * s,
          th = (4 + r() * 2.6) * s;
        xp(D, "M" + f(x + i * 1.2 * s) + " " + f(y) + "q" + f(i * 1.6 * s) + " " + f(-th * 0.6) + " " + f(i * 1.2 * s) + " " + f(-th), "none", "#4a3a22", 0.9);
        xp(D, "M" + f(tx) + " " + f(y - th * 0.5) + "l" + f(-1.3 * s) + " " + f(-0.8 * s) + "M" + f(tx) + " " + f(y - th * 0.8) + "l" + f(1.3 * s) + " " + f(-0.7 * s), "none", "#6a3b2a", 0.8);
      }
      xp(D, "M" + f(x - 3.4 * s) + " " + f(y + 0.2 * s) + "q" + f(1.7 * s) + " " + f(-1.6 * s) + " " + f(3.4 * s) + " 0t" + f(3.4 * s) + " 0", "none", "#3f7f3a", 0.9);
    } else if (k < 0.75) {
      xp(D, "M" + f(x - 3.6 * s) + " " + f(y) + "c0 " + f(-5 * s) + " " + f(1.2 * s) + " " + f(-7 * s) + " " + f(3.6 * s) + " " + f(-7 * s) + "s" + f(3.6 * s) + " " + f(2 * s) + " " + f(3.6 * s) + " " + f(7 * s), "none", "#6a4a28", 1.5);
      xp(D, "M" + f(x - 1.4 * s) + " " + f(y - 5.2 * s) + "q" + f(-1.8 * s) + " " + f(-0.4 * s) + " " + f(-2.2 * s) + " " + f(-2.2 * s) + "q" + f(1.8 * s) + " " + f(0.2 * s) + " " + f(2.2 * s) + " " + f(2.2 * s) + "z", "#6fbf5a", "#2f6a2a", 0.3);
    } else {
      xp(D, oval(x, y, 4 * s, 1.7 * s), "#3a2c1a", "#6a4a28", 0.7);
      xp(D, oval(x, y + 0.2 * s, 2.5 * s, 0.9 * s), "#150f08", null, 0, 0.9);
    }
  };

  /* Blood: a pool, a ritual circle, a dripping gate arch (Offering, Boiling Blood, Blood Gate) */
  HLG.blood = function (D, x, y, s, r) {
    var k = r();
    if (k < 0.4) {
      xp(D, oval(x, y, 3.6 * s, 1.4 * s), "#7d0c12", null, 0, 0.9);
      xp(D, oval(x - 1 * s, y - 0.3 * s, 1.2 * s, 0.4 * s), "#d23a3a", null, 0, 0.7);
      if (r() < 0.6) xp(D, oval(x + 3.8 * s, y + 0.3 * s, 0.9 * s, 0.4 * s), "#7d0c12", null, 0, 0.8);
    } else if (k < 0.7) {
      xp(D, oval(x, y, 4.6 * s, 1.9 * s), "none", "#8f1018", 0.8, 0.95);
      xp(D, "M" + f(x - 3 * s) + " " + f(y + 1 * s) + "L" + f(x) + " " + f(y - 1.8 * s) + "L" + f(x + 3 * s) + " " + f(y + 1 * s) + "L" + f(x - 3.6 * s) + " " + f(y - 0.4 * s) + "L" + f(x + 3.6 * s) + " " + f(y - 0.4 * s) + "Z", "none", "#8f1018", 0.5, 0.9);
    } else {
      var h = (6 + r() * 1.5) * s;
      xp(D, "M" + f(x - 2.6 * s) + " " + f(y) + "v" + f(-h * 0.6) + "a" + f(2.6 * s) + " " + f(2.6 * s) + " 0 0 1 " + f(5.2 * s) + " 0v" + f(h * 0.6), "none", "#3a1214", 1.7);
      xp(D, "M" + f(x - 1.4 * s) + " " + f(y) + "v" + f(-h * 0.6) + "a" + f(1.4 * s) + " " + f(1.4 * s) + " 0 0 1 " + f(2.8 * s) + " 0v" + f(h * 0.6) + "z", "#5a0c10", null, 0, 0.75);
      xp(D, "M" + f(x - 2.6 * s) + " " + f(y - h * 0.5) + "v" + f(1.8 * s) + "M" + f(x + 2.6 * s) + " " + f(y - h * 0.4) + "v" + f(1.4 * s), "none", "#c01a24", 0.9);
    }
  };

  /* Greed: a market stall with a striped awning, a coin stack, an open chest (Black Market, Tribute, Mercenary) */
  HLG.gold = function (D, x, y, s, r) {
    var k = r();
    if (k < 0.4) {
      var w = 7 * s;
      xp(D, "M" + f(x - w / 2) + " " + f(y) + "v" + f(-4.6 * s) + "M" + f(x + w / 2) + " " + f(y) + "v" + f(-4.6 * s), "none", "#7a5a2a", 0.9);
      for (var i = 0; i < 4; i++) xp(D, "M" + f(x - w / 2 + (w / 4) * i) + " " + f(y - 4.6 * s) + "h" + f(w / 4) + "l" + f(0.5 * s) + " " + f(2 * s) + "h" + f(-w / 4) + "z", i % 2 ? "#f4e2a6" : "#d6342a", "#5a3a12", 0.25);
      xp(D, rect(x - w / 2 + 0.6 * s, y - 1.6 * s, w - 1.2 * s, 1.6 * s), "#a8915a", "#5a3a12", 0.3);
      xp(D, oval(x - 1 * s, y - 2 * s, 0.9 * s, 0.45 * s) + oval(x + 1.2 * s, y - 2 * s, 0.9 * s, 0.45 * s), "#f2c43d", "#8a6a12", 0.2);
    } else if (k < 0.72) {
      for (var j = 0; j < 4; j++) xp(D, oval(x, y - j * 1.1 * s, 2.1 * s, 0.9 * s), "#f2c43d", "#8a6a12", 0.35);
      xp(D, oval(x + 3.4 * s, y, 1.7 * s, 0.7 * s) + oval(x + 3.4 * s, y - 1 * s, 1.7 * s, 0.7 * s), "#e8b923", "#8a6a12", 0.3);
    } else {
      xp(D, rect(x - 3 * s, y - 3 * s, 6 * s, 3 * s), "#8a5a22", "#3a2410", 0.4);
      xp(D, "M" + f(x - 3 * s) + " " + f(y - 3 * s) + "l" + f(0.8 * s) + " " + f(-2.8 * s) + "h" + f(4.4 * s) + "l" + f(0.8 * s) + " " + f(2.8 * s) + "z", "#a56a28", "#3a2410", 0.4);
      xp(D, oval(x, y - 3.2 * s, 2.4 * s, 0.8 * s), "#f2c43d", null, 0, 0.95);
      xp(D, "M" + f(x - 3 * s) + " " + f(y - 1.4 * s) + "h" + f(6 * s), "none", "#e8b923", 0.6);
    }
  };

  /* Momentum: a pennant on a pole, speed streaks, grass leaning in the wind (Sprint, Rapid deployment, Strafe) */
  HLG.wind = function (D, x, y, s, r) {
    var k = r();
    if (k < 0.4) {
      xp(D, "M" + f(x) + " " + f(y) + "v" + f(-7.6 * s), "none", "#5a4a32", 0.9);
      xp(D, "M" + f(x) + " " + f(y - 7.6 * s) + "l" + f(5 * s) + " " + f(1.2 * s) + "l" + f(-5 * s) + " " + f(1.2 * s) + "z", r() < 0.5 ? "#e8553a" : "#f4f1ea", "#5a4a32", 0.3);
      xp(D, "M" + f(x + 1.2 * s) + " " + f(y - 6.8 * s) + "h" + f(2 * s), "none", "#5a4a32", 0.4, 0.7);
    } else if (k < 0.75) {
      for (var i = 0; i < 3; i++) {
        var yy = y - 3 * s + i * 1.7 * s,
          len = (5 - i * 0.8) * s;
        xp(D, "M" + f(x - len) + " " + f(yy) + "h" + f(len * 2), "none", "#fbfaf4", 0.9 - i * 0.1, 0.8);
      }
      xp(D, "M" + f(x + 4.4 * s) + " " + f(y - 4.4 * s) + "l" + f(1.6 * s) + " " + f(1.4 * s) + "l" + f(-1.6 * s) + " " + f(1.4 * s) + "M" + f(x + 2.8 * s) + " " + f(y - 4.4 * s) + "l" + f(1.6 * s) + " " + f(1.4 * s) + "l" + f(-1.6 * s) + " " + f(1.4 * s), "none", "#8a8574", 0.7);
    } else {
      for (var j = -1; j <= 1; j++) xp(D, "M" + f(x + j * 1.8 * s) + " " + f(y) + "q" + f(1.8 * s) + " " + f(-2.4 * s) + " " + f(3.4 * s) + " " + f(-3.6 * s), "none", "#6f8a3a", 0.8);
    }
  };

  /* Nebula: a small constellation, dots joined by thin dashed lines, one brighter star (Constellation Lore, Twin Stars) */
  HLG.star = function (D, x, y, s, r) {
    var n = 3 + ((r() * 3) | 0),
      pts = [];
    for (var i = 0; i < n; i++) pts.push([x - 4.5 * s + (i / (n - 1)) * 9 * s, y - 2.5 * s + (r() - 0.5) * 5 * s]);
    xp(D, "M" + pts.map(function (p) { return f(p[0]) + " " + f(p[1]); }).join("L"), "none", "#e9e2ff", 0.45, 0.8, "1.4 1.2");
    pts.forEach(function (p, i) {
      var b = i === 0 ? 1.7 * s : (0.7 + r() * 0.5) * s;
      xp(D, "M" + f(p[0]) + " " + f(p[1] - b * 1.5) + "L" + f(p[0] + b * 0.4) + " " + f(p[1] - b * 0.4) + "L" + f(p[0] + b * 1.5) + " " + f(p[1]) + "L" + f(p[0] + b * 0.4) + " " + f(p[1] + b * 0.4) + "L" + f(p[0]) + " " + f(p[1] + b * 1.5) + "L" + f(p[0] - b * 0.4) + " " + f(p[1] + b * 0.4) + "L" + f(p[0] - b * 1.5) + " " + f(p[1]) + "L" + f(p[0] - b * 0.4) + " " + f(p[1] - b * 0.4) + "z", "#fff3b8", null, 0, 0.95);
    });
  };

  /* Stone: wall segments, a watchtower, a trench with razorwire (Reinforced Walls, Watchtowers, Trench Line, Razorwire) */
  HLG.rock = function (D, x, y, s, r) {
    var k = r();
    if (k < 0.38) {
      xp(D, rect(x - 4 * s, y - 2.6 * s, 8 * s, 2.6 * s), "#a39d93", "#4a463f", 0.4);
      for (var i = 0; i < 3; i++) xp(D, rect(x - 4 * s + i * 3.2 * s, y - 4 * s, 1.6 * s, 1.4 * s), "#a39d93", "#4a463f", 0.35);
      xp(D, "M" + f(x - 4 * s) + " " + f(y - 1.3 * s) + "h" + f(8 * s) + "M" + f(x) + " " + f(y - 2.6 * s) + "v" + f(2.6 * s), "none", "#625d55", 0.3);
    } else if (k < 0.68) {
      xp(D, rect(x - 1.8 * s, y - 7 * s, 3.6 * s, 7 * s), "#b0aa9f", "#4a463f", 0.4);
      xp(D, rect(x - 2.8 * s, y - 8.6 * s, 5.6 * s, 1.6 * s), "#8f897d", "#4a463f", 0.4);
      xp(D, "M" + f(x - 1 * s) + " " + f(y) + "v" + f(-1.8 * s) + "a" + f(1 * s) + " " + f(1 * s) + " 0 0 1 " + f(2 * s) + " 0v" + f(1.8 * s) + "z", "#3a352f");
      xp(D, rect(x - 0.4 * s, y - 5.4 * s, 0.8 * s, 1.4 * s), "#2a2622");
    } else {
      xp(D, oval(x, y, 5 * s, 1.3 * s), "#3a3128", "#625d55", 0.5, 0.9);
      var zz = "M" + f(x - 5 * s) + " " + f(y - 1.8 * s);
      for (var j = 0; j < 6; j++) zz += "l" + f(1.7 * s) + " " + f((j % 2 ? 1 : -1) * 1.8 * s);
      xp(D, zz, "none", "#2b2b30", 0.6);
    }
  };

  /* Forge: an anvil with a glowing ingot, a mine cart on rails (Delver's Anvil, Tempering, Prospector's Claim) */
  HLG.forge = function (D, x, y, s, r) {
    if (r() < 0.6) {
      xp(D, "M" + f(x - 2 * s) + " " + f(y) + "h" + f(4 * s) + "l" + f(-0.8 * s) + " " + f(-1.8 * s) + "h" + f(-2.4 * s) + "z", "#3b3835", "#161412", 0.3);
      xp(D, "M" + f(x - 4 * s) + " " + f(y - 2.2 * s) + "l" + f(2.2 * s) + " " + f(0.4 * s) + "h" + f(3.6 * s) + "v" + f(-1.6 * s) + "h" + f(-5.8 * s) + "z", "#4a4642", "#161412", 0.35);
      xp(D, rect(x - 1.4 * s, y - 3.4 * s, 2.8 * s, 1.2 * s), "#ff8a2a", "#a8330a", 0.25);
      xp(D, "M" + f(x - 0.6 * s) + " " + f(y - 4.4 * s) + "h.01M" + f(x + 1 * s) + " " + f(y - 5 * s) + "h.01", "none", "#ffd27a", 0.9);
    } else {
      xp(D, "M" + f(x - 5 * s) + " " + f(y) + "h" + f(10 * s) + "M" + f(x - 4 * s) + " " + f(y + 0.8 * s) + "h" + f(8 * s), "none", "#3a2f22", 0.5);
      xp(D, "M" + f(x - 3 * s) + " " + f(y - 4 * s) + "h" + f(6 * s) + "l" + f(-0.8 * s) + " " + f(3 * s) + "h" + f(-4.4 * s) + "z", "#6a4a28", "#2a1c0e", 0.4);
      xp(D, oval(x - 1.8 * s, y - 0.2 * s, 0.9 * s, 0.9 * s) + oval(x + 1.8 * s, y - 0.2 * s, 0.9 * s, 0.9 * s), "#2b2724", "#8a857c", 0.3);
      xp(D, "M" + f(x - 2 * s) + " " + f(y - 4 * s) + "q" + f(1 * s) + " " + f(-1.6 * s) + " " + f(2 * s) + " 0t" + f(2 * s) + " 0", "#c9852a", "#7a4a10", 0.3);
    }
  };

  /* Illusion: a standing mirror, a theatre mask, a tree with a ghost double (Hall of Mirrors, Masquerade, Doppelgangers) */
  HLG.mist = function (D, x, y, s, r) {
    var k = r();
    if (k < 0.4) {
      xp(D, "M" + f(x - 1.6 * s) + " " + f(y) + "l" + f(1.6 * s) + " " + f(-1.4 * s) + "l" + f(1.6 * s) + " " + f(1.4 * s), "none", "#6a5a8a", 0.7);
      xp(D, oval(x, y - 4.6 * s, 2.4 * s, 3.6 * s), "rgba(220,205,255,.4)", "#dccdff", 1.1);
      xp(D, "M" + f(x - 0.8 * s) + " " + f(y - 6.8 * s) + "l" + f(1.2 * s) + " " + f(-1 * s) + "M" + f(x - 1.2 * s) + " " + f(y - 5.4 * s) + "l" + f(2 * s) + " " + f(-1.6 * s), "none", "#ffffff", 0.5, 0.8);
    } else if (k < 0.7) {
      xp(D, "M" + f(x - 2.4 * s) + " " + f(y - 4.6 * s) + "q" + f(2.4 * s) + " " + f(-1.4 * s) + " " + f(4.8 * s) + " 0q" + f(0.4 * s) + " " + f(3.6 * s) + " " + f(-2.4 * s) + " " + f(4.6 * s) + "q" + f(-2.8 * s) + " " + f(-1 * s) + " " + f(-2.4 * s) + " " + f(-4.6 * s) + "z", "#ece4ff", "#54476a", 0.4);
      xp(D, "M" + f(x - 1.4 * s) + " " + f(y - 3.4 * s) + "q" + f(0.6 * s) + " " + f(0.5 * s) + " " + f(1.2 * s) + " 0M" + f(x + 0.2 * s) + " " + f(y - 3.4 * s) + "q" + f(0.6 * s) + " " + f(0.5 * s) + " " + f(1.2 * s) + " 0M" + f(x - 1 * s) + " " + f(y - 1.6 * s) + "q" + f(1 * s) + " " + f(0.8 * s) + " " + f(2 * s) + " 0", "none", "#2a2236", 0.6);
    } else {
      var th = 5.4 * s;
      xp(D, "M" + f(x) + " " + f(y) + "v" + f(-th * 0.6), "none", "#2a2236", 0.9);
      xp(D, oval(x, y - th * 0.8, 2.6 * s, 2.4 * s), "#54476a", "#2a2236", 0.3);
      xp(D, "M" + f(x + 3.2 * s) + " " + f(y) + "v" + f(-th * 0.6), "none", "#dccdff", 0.9, 0.45, "1 1");
      xp(D, oval(x + 3.2 * s, y - th * 0.8, 2.6 * s, 2.4 * s), "rgba(220,205,255,.3)", "#dccdff", 0.5, 0.6, "1.2 1");
    }
  };

  /* Beast: paw prints, a nest of bones and eggs, a pelt on a pole, a tribal drum (Prowl, Hidden Nest, Trophy Pelts, Tribal Drums) */
  HLG.beast = function (D, x, y, s, r) {
    var k = r();
    if (k < 0.3) {
      [[0, 0], [3.4, -3]].forEach(function (o, i) {
        var px = x + o[0] * s,
          py = y + o[1] * s;
        xp(D, oval(px, py, 1.4 * s, 1.1 * s), "#3a2f22", null, 0, 0.7 - i * 0.15);
        [[-1.6, -1.9], [-0.55, -2.6], [0.55, -2.6], [1.6, -1.9]].forEach(function (t) {
          xp(D, oval(px + t[0] * s, py + t[1] * s, 0.5 * s, 0.6 * s), "#3a2f22", null, 0, 0.7 - i * 0.15);
        });
      });
    } else if (k < 0.55) {
      xp(D, oval(x, y, 3.6 * s, 1.5 * s), "#5a3f22", "#2a1c0e", 0.7);
      xp(D, oval(x, y, 2.4 * s, 0.9 * s), "#2a1c0e");
      xp(D, oval(x - 0.8 * s, y - 0.2 * s, 0.8 * s, 0.6 * s) + oval(x + 0.9 * s, y - 0.1 * s, 0.8 * s, 0.6 * s), "#efe6cf", "#8a7a5a", 0.25);
      xp(D, "M" + f(x + 3 * s) + " " + f(y - 1 * s) + "l" + f(2.4 * s) + " " + f(-1 * s), "none", "#ece5d2", 0.9);
    } else if (k < 0.8) {
      xp(D, "M" + f(x - 2.4 * s) + " " + f(y) + "v" + f(-7 * s) + "M" + f(x - 3 * s) + " " + f(y - 7 * s) + "h" + f(6 * s), "none", "#5a3f22", 0.9);
      xp(D, "M" + f(x - 2.6 * s) + " " + f(y - 6.8 * s) + "h" + f(5.2 * s) + "l" + f(-0.6 * s) + " " + f(4.2 * s) + "l" + f(-1.2 * s) + " " + f(-0.8 * s) + "l" + f(-1.2 * s) + " " + f(1 * s) + "l" + f(-1 * s) + " " + f(-1.2 * s) + "z", "#b8742f", "#5a3a14", 0.3);
      xp(D, "M" + f(x - 1.2 * s) + " " + f(y - 5.6 * s) + "h.01M" + f(x + 0.6 * s) + " " + f(y - 4.8 * s) + "h.01", "none", "#4a2a10", 1.1);
    } else {
      xp(D, "M" + f(x - 2.6 * s) + " " + f(y - 3 * s) + "v" + f(2.6 * s) + "a" + f(2.6 * s) + " " + f(1.1 * s) + " 0 0 0 " + f(5.2 * s) + " 0v" + f(-2.6 * s) + "z", "#8a5a2b", "#3a2410", 0.4);
      xp(D, oval(x, y - 3 * s, 2.6 * s, 1.1 * s), "#e9d9b0", "#3a2410", 0.4);
      xp(D, "M" + f(x - 2.4 * s) + " " + f(y - 1.6 * s) + "l" + f(1.2 * s) + " " + f(1.4 * s) + "l" + f(1.2 * s) + " " + f(-1.4 * s) + "l" + f(1.2 * s) + " " + f(1.4 * s), "none", "#e9d9b0", 0.4);
    }
  };

  /* Chord: floating notes, a lute, a tuning-fork stone with sound rings (Verse, Tune, Tuning Fork, Take the Stage) */
  HLG.chord = function (D, x, y, s, r) {
    var k = r();
    if (k < 0.4) {
      var nx = x - 1.6 * s;
      xp(D, oval(nx, y, 1.5 * s, 1.1 * s), "#2b2118");
      xp(D, "M" + f(nx + 1.4 * s) + " " + f(y) + "v" + f(-6 * s) + "q" + f(2.4 * s) + " " + f(0.6 * s) + " " + f(2 * s) + " " + f(3 * s), "none", "#2b2118", 0.8);
      if (r() < 0.5) {
        xp(D, oval(nx + 4.2 * s, y - 1.8 * s, 1.2 * s, 0.9 * s), "#2b2118");
        xp(D, "M" + f(nx + 5.3 * s) + " " + f(y - 1.8 * s) + "v" + f(-4.4 * s) + "q" + f(1.8 * s) + " " + f(0.4 * s) + " " + f(1.6 * s) + " " + f(2.2 * s), "none", "#2b2118", 0.7);
      }
    } else if (k < 0.72) {
      xp(D, "M" + f(x - 2 * s) + " " + f(y) + "q" + f(-1.4 * s) + " " + f(-3 * s) + " " + f(0.6 * s) + " " + f(-4 * s) + "q" + f(1.8 * s) + " " + f(-0.6 * s) + " " + f(2.8 * s) + " " + f(0.6 * s) + "q" + f(1 * s) + " " + f(3 * s) + " " + f(-1.6 * s) + " " + f(3.4 * s) + "z", "#b8742f", "#5a3a14", 0.4);
      xp(D, oval(x - 0.4 * s, y - 2.2 * s, 0.7 * s, 0.7 * s), "#2a1c0e");
      xp(D, "M" + f(x + 1.4 * s) + " " + f(y - 3.4 * s) + "l" + f(3.4 * s) + " " + f(-3.4 * s), "none", "#5a3a14", 0.9);
      xp(D, "M" + f(x + 4.8 * s) + " " + f(y - 6.8 * s) + "l" + f(1 * s) + " " + f(-0.6 * s), "none", "#2a1c0e", 1.3);
    } else {
      xp(D, "M" + f(x - 1.4 * s) + " " + f(y) + "v" + f(-4.4 * s) + "M" + f(x + 1.4 * s) + " " + f(y) + "v" + f(-4.4 * s) + "M" + f(x - 1.4 * s) + " " + f(y) + "h" + f(2.8 * s), "none", "#c9c2b4", 1.3);
      xp(D, "M" + f(x - 3.4 * s) + " " + f(y - 4.2 * s) + "q" + f(-0.8 * s) + " " + f(-1 * s) + " 0 " + f(-2 * s) + "M" + f(x + 3.4 * s) + " " + f(y - 4.2 * s) + "q" + f(0.8 * s) + " " + f(-1 * s) + " 0 " + f(-2 * s), "none", "#f2e2a0", 0.6, 0.85);
    }
  };

  /* Eclipse: a standing stone with a half-gold half-silver disc, a watchfire bowl (Turning Sky, Watchfire) */
  HLG.eclipse = function (D, x, y, s, r) {
    if (r() < 0.62) {
      xp(D, "M" + f(x - 2 * s) + " " + f(y) + "v" + f(-7 * s) + "h" + f(4 * s) + "v" + f(7 * s) + "z", "#6b6f7a", "#2c2f3a", 0.4);
      var cy = y - 4.2 * s,
        R = 1.7 * s;
      xp(D, "M" + f(x) + " " + f(cy - R) + "a" + f(R) + " " + f(R) + " 0 0 0 0 " + f(2 * R) + "z", "#f2c43d", null, 0, 1);
      xp(D, "M" + f(x) + " " + f(cy - R) + "a" + f(R) + " " + f(R) + " 0 0 1 0 " + f(2 * R) + "z", "#aab8ff", null, 0, 1);
      xp(D, oval(x, cy, R, R), "none", "#2c2f3a", 0.35);
    } else {
      xp(D, "M" + f(x - 2.2 * s) + " " + f(y - 2.6 * s) + "h" + f(4.4 * s) + "l" + f(-0.8 * s) + " " + f(2.6 * s) + "h" + f(-2.8 * s) + "z", "#5a4a3a", "#2a1c0e", 0.4);
      xp(D, "M" + f(x - 1.4 * s) + " " + f(y - 2.8 * s) + "q" + f(-0.4 * s) + " " + f(-2.4 * s) + " " + f(1.4 * s) + " " + f(-4.2 * s) + "q" + f(0.2 * s) + " " + f(1.6 * s) + " " + f(1.2 * s) + " " + f(2 * s) + "q" + f(0.8 * s) + " " + f(-0.8 * s) + " " + f(0.4 * s) + " " + f(-1.6 * s) + "q" + f(1.2 * s) + " " + f(1.6 * s) + " " + f(-0.4 * s) + " " + f(3.8 * s) + "z", "#ff9a3a", "#b8470a", 0.3);
    }
  };

  /* Arcana: a glowing rune circle, a floating book, a small gate arch (Arcane Gate, Conjure, Truesight) */
  HLG.arcana = function (D, x, y, s, r) {
    var k = r();
    if (k < 0.42) {
      xp(D, oval(x, y, 4.6 * s, 1.9 * s), "rgba(142,149,245,.18)", "#8e95f5", 0.8, 0.95);
      xp(D, oval(x, y, 3 * s, 1.2 * s), "none", "#e8ebff", 0.4, 0.8);
      for (var i = 0; i < 6; i++) {
        var a = (i / 6) * 6.283,
          px = x + Math.cos(a) * 3.8 * s,
          py = y + Math.sin(a) * 1.5 * s;
        xp(D, "M" + f(px) + " " + f(py - 0.6 * s) + "v" + f(1.2 * s), "none", "#e8ebff", 0.5, 0.9);
      }
    } else if (k < 0.74) {
      xp(D, oval(x, y + 0.2 * s, 2.2 * s, 0.6 * s), "#2a2f80", null, 0, 0.35);
      xp(D, "M" + f(x - 2.6 * s) + " " + f(y - 3 * s) + "l" + f(2.4 * s) + " " + f(-1.2 * s) + "l" + f(2.8 * s) + " " + f(1 * s) + "l" + f(-0.4 * s) + " " + f(3.2 * s) + "l" + f(-2.6 * s) + " " + f(-0.8 * s) + "l" + f(-2.2 * s) + " " + f(1.2 * s) + "z", "#3a3fb8", "#e8ebff", 0.5);
      xp(D, "M" + f(x - 0.2 * s) + " " + f(y - 4.2 * s) + "v" + f(3.6 * s), "none", "#e8ebff", 0.4);
      xp(D, "M" + f(x + 3 * s) + " " + f(y - 5.6 * s) + "l.01.01M" + f(x - 3.4 * s) + " " + f(y - 5 * s) + "l.01.01", "none", "#e8ebff", 1.2);
    } else {
      var h = 6.4 * s;
      xp(D, "M" + f(x - 2.4 * s) + " " + f(y) + "v" + f(-h * 0.6) + "a" + f(2.4 * s) + " " + f(2.4 * s) + " 0 0 1 " + f(4.8 * s) + " 0v" + f(h * 0.6), "none", "#8e95f5", 1.5);
      xp(D, "M" + f(x - 1.2 * s) + " " + f(y) + "v" + f(-h * 0.6) + "a" + f(1.2 * s) + " " + f(1.2 * s) + " 0 0 1 " + f(2.4 * s) + " 0v" + f(h * 0.6) + "z", "rgba(232,235,255,.55)", null, 0, 1);
    }
  };

  /* Oath: a standing stone under a gold halo, a small bell frame, a candle shrine */
  HLG.oath = function (D, x, y, s, r) {
    var k = r();
    if (k < 0.4) {
      xp(D, "M" + f(x - 1.8 * s) + " " + f(y) + "v" + f(-6.6 * s) + "q" + f(1.8 * s) + " " + f(-1.2 * s) + " " + f(3.6 * s) + " 0v" + f(6.6 * s) + "z", "#d9d0b8", "#8a7a52", 0.4);
      xp(D, oval(x, y - 8.4 * s, 2.4 * s, 0.9 * s), "none", "#f3dc8a", 0.8, 0.95);
      xp(D, "M" + f(x) + " " + f(y - 5.6 * s) + "v" + f(-2.6 * s) + "M" + f(x - 1 * s) + " " + f(y - 4.6 * s) + "h" + f(2 * s), "none", "#a8903f", 0.5);
    } else if (k < 0.72) {
      xp(D, "M" + f(x - 3 * s) + " " + f(y) + "v" + f(-6 * s) + "h" + f(6 * s) + "v" + f(6 * s), "none", "#7a5a2a", 1.2);
      xp(D, "M" + f(x - 1.6 * s) + " " + f(y - 4.2 * s) + "a" + f(1.6 * s) + " " + f(1.8 * s) + " 0 0 1 " + f(3.2 * s) + " 0z", "#f3dc8a", "#a8903f", 0.4);
      xp(D, "M" + f(x) + " " + f(y - 2 * s) + "l.01.01", "none", "#fff6cf", 1);
    } else {
      xp(D, "M" + f(x - 3 * s) + " " + f(y) + "h" + f(6 * s) + "v" + f(-1.6 * s) + "h" + f(-6 * s) + "z", "#d9d0b8", "#8a7a52", 0.4);
      [-1.6, 0, 1.6].forEach(function (o) {
        xp(D, "M" + f(x + o * s) + " " + f(y - 1.6 * s) + "v" + f(-2.2 * s), "none", "#f6ecc8", 1.1);
        xp(D, "M" + f(x + o * s) + " " + f(y - 4.2 * s) + "l.01.01", "none", "#ffb347", 1.1);
      });
    }
  };

  /* Pact: a toadstool fairy ring, a thorn bramble with a lilac bloom, a crooked signed scroll on a stump */
  HLG.pact = function (D, x, y, s, r) {
    var k = r();
    if (k < 0.4) {
      xp(D, oval(x, y, 4.4 * s, 1.7 * s), "rgba(232,160,255,.16)", "#e8a0ff", 0.6, 0.9);
      for (var i = 0; i < 5; i++) {
        var a = (i / 5) * 6.283 + 0.4,
          px = x + Math.cos(a) * 3.6 * s,
          py = y + Math.sin(a) * 1.3 * s;
        xp(D, "M" + f(px) + " " + f(py) + "v" + f(-1 * s), "none", "#efe6f5", 0.6);
        xp(D, "M" + f(px - 1 * s) + " " + f(py - 1 * s) + "a" + f(1 * s) + " " + f(0.9 * s) + " 0 0 1 " + f(2 * s) + " 0z", "#b86fd8", "#3a1f4a", 0.3);
      }
    } else if (k < 0.74) {
      xp(D, "M" + f(x - 3 * s) + " " + f(y) + "q" + f(1 * s) + " " + f(-4 * s) + " " + f(2.4 * s) + " " + f(-1.6 * s) + "q" + f(0.8 * s) + " " + f(-3 * s) + " " + f(1.8 * s) + " " + f(-0.4 * s) + "q" + f(1.4 * s) + " " + f(-2.6 * s) + " " + f(1.6 * s) + " " + f(2 * s), "none", "#3a1f4a", 1.2);
      [-2.2, -0.2, 1.8].forEach(function (o, j) {
        xp(D, "M" + f(x + o * s) + " " + f((y - (2 + j) * s)) + "l" + f(0.9 * s) + " " + f(-0.7 * s), "none", "#6a4a7a", 0.6);
      });
      xp(D, oval(x + 0.4 * s, y - 4.4 * s, 1 * s, 1 * s), "#e8a0ff", "#fff0ff", 0.3);
    } else {
      xp(D, "M" + f(x - 2.4 * s) + " " + f(y) + "v" + f(-2.4 * s) + "h" + f(4.8 * s) + "v" + f(2.4 * s) + "z", "#5a3a4a", "#2a1630", 0.4);
      xp(D, "M" + f(x - 1.8 * s) + " " + f(y - 2.4 * s) + "l" + f(0.4 * s) + " " + f(-3.6 * s) + "l" + f(3.4 * s) + " " + f(-0.4 * s) + "l" + f(-0.2 * s) + " " + f(3.8 * s) + "z", "#efe6f5", "#8a6a9a", 0.4);
      xp(D, "M" + f(x - 1 * s) + " " + f(y - 4.6 * s) + "l" + f(2 * s) + " " + f(-0.2 * s) + "M" + f(x - 1 * s) + " " + f(y - 3.6 * s) + "l" + f(1.4 * s) + " " + f(-0.1 * s), "none", "#6a4a7a", 0.4);
      xp(D, "M" + f(x + 1.2 * s) + " " + f(y - 2.8 * s) + "l.01.01", "none", "#c4208a", 1.1);
    }
  };

  var g0 = maGlyph;
  maGlyph = function (D, ty, x, y, s, r) {
    if (HLG[ty]) return HLG[ty](D, x, y, s, r);
    return g0.apply(this, arguments);
  };
  window.RealmHomeland = {
    types: function () {
      return Object.keys(HLG);
    },
    glyph: function (D, ty, x, y, s, r) {
      return maGlyph(D, ty, x, y, s, r);
    },
  };
})();
