/* ===== Boss attack animations (request GI) =====
   Every world boss attacks in the battle arena with its own big animation in the look of its deck's card effects.
   They are registered into the Bash animations (913-bash-fx.js) as `boss-<deck>` and are elite-sized: the same smash
   (flash, rings, rays, particles, embers, shake) is added by the elite layer, except for Greed which has no hit effect.
   Drawn on the arena canvas along the line from the attacker (x 62) to the target (x 258), y 112; t is animation time,
   the damage lands at the hit time given to reg. Visual only. */
(function () {
  var B = window.RealmBashFx;
  if (!B || !B.kit) return;
  var K = B.kit,
    AX = K.AX,
    TX = K.TX,
    Y = K.Y,
    seg = K.seg,
    rnd = K.rnd,
    ez = K.ez;
  function em(c, ch, x, y, sz, a, rot, sx) {
    c.save();
    c.globalAlpha = a == null ? 1 : Math.max(0, Math.min(1, a));
    c.translate(x, y);
    if (rot) c.rotate(rot);
    if (sx != null) c.scale(sx, 1);
    c.font = sz + "px serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(ch, 0, 0);
    c.restore();
  }
  function dot(c, x, y, r, col, a) {
    c.globalAlpha = Math.max(0, Math.min(1, a == null ? 1 : a));
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, y, Math.max(0.1, r), 0, 6.283);
    c.fill();
    c.globalAlpha = 1;
  }
  function glow(c, x, y, r, col, a) {
    var g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.globalAlpha = Math.max(0, Math.min(1, a == null ? 1 : a));
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, r, 0, 6.283);
    c.fill();
    c.globalAlpha = 1;
  }
  function line(c, x0, y0, x1, y1, col, w, a) {
    c.globalAlpha = Math.max(0, Math.min(1, a == null ? 1 : a));
    c.strokeStyle = col;
    c.lineWidth = w;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(x0, y0);
    c.lineTo(x1, y1);
    c.stroke();
    c.globalAlpha = 1;
  }
  function fade(t, a, b, c2, d) {
    return seg(t, a, b) * (1 - seg(t, c2, d));
  }
  /* a curved path from a to b with a bulge */
  function curve(u, x0, y0, x1, y1, bulge) {
    return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * bulge];
  }
  function puffs(c, t, t0, x, y, n, col, dur) {
    var u = seg(t, t0, t0 + dur);
    if (u <= 0 || u >= 1) return;
    for (var i = 0; i < n; i++) {
      var a = rnd(i + 7) * 6.283,
        d = 10 + rnd(i + 40) * 26 * u;
      dot(c, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7 - u * 14, 7 + u * 12, col, (1 - u) * 0.7);
    }
  }
  function reg(dk, hit, fn, elite, melee) {
    var id = "boss-" + dk;
    K.reg(id, hit, fn);
    if (elite) K.ELITE[id] = elite;
    if (melee) K.MELEE[id] = 1;
  }

  /* Blood: blood flies from the target into the boss, which glows red */
  reg("blood", 1.45, function (c, t) {
    for (var i = 0; i < 16; i++) {
      var t0 = 0.55 + i * 0.045,
        u = seg(t, t0, t0 + 0.5);
      if (u <= 0 || u >= 1) continue;
      var p = curve(ez(u), TX - 4, Y - 18 + rnd(i) * 40, AX + 14, Y, -30 + rnd(i + 9) * 60);
      dot(c, p[0], p[1], 3.5, "#c0392b", 1 - u * 0.3);
    }
    var g = fade(t, 0.9, 1.15, 1.2, 1.7);
    if (g > 0) glow(c, AX, Y, 52, "#ff3a2a", g * 0.85);
  }, { col: "#c0392b", ty: 0 });

  /* Nature: a vine grows up from under the target and strikes it */
  reg("nature", 1.3, function (c, t) {
    var u = ez(seg(t, 0.55, 1.05)),
      lash = seg(t, 1.05, 1.3),
      f = 1 - seg(t, 1.9, 2.4);
    if (u <= 0 || f <= 0) return;
    c.globalAlpha = f;
    var h = 74 * u,
      sway = Math.sin(t * 9) * 4 * (1 - lash) + lash * 18,
      pts = [];
    for (var i = 0; i <= 10; i++) pts.push([TX + sway * (i / 10) * (i / 10) + Math.sin(i * 0.9) * 3, Y + 34 - (h * i) / 10]);
    K.trail(c, pts, "#1e6b34", 11);
    K.trail(c, pts, "#3fae5a", 7);
    for (var j = 2; j < pts.length; j += 3) {
      var side = j % 2 ? 1 : -1;
      line(c, pts[j][0], pts[j][1], pts[j][0] + side * 13, pts[j][1] - 5, "#5fd06f", 4, 1);
    }
    c.globalAlpha = 1;
    if (t > 1.3) for (var k = 0; k < 8; k++) em(c, "🍃", TX + (rnd(k) - 0.5) * 70 * seg(t, 1.3, 1.9), Y - 10 - seg(t, 1.3, 2) * 40 * (0.5 + rnd(k + 5)) + seg(t, 1.6, 2.3) * 30, 14, 1 - seg(t, 1.5, 2.3), t * 3 + k);
  }, { col: "#3fae5a", ty: 0 });

  /* Momentum: charge, leaving arrows behind along the path */
  reg("momentum", 1.2, function (c, t) {
    for (var i = 0; i < 8; i++) {
      var t0 = 0.55 + i * 0.07,
        a = fade(t, t0, t0 + 0.08, t0 + 0.4, t0 + 0.85);
      if (a > 0) {
        c.fillStyle = "#6ec1ff";
        c.shadowColor = "#2e86c1";
        c.shadowBlur = 8;
        em(c, "›", AX + 24 + (i * (TX - AX - 70)) / 7, Y + (i % 2 ? 8 : -8), 34, a);
        c.shadowBlur = 0;
      }
    }
    puffs(c, t, 1.2, TX - 24, Y + 20, 5, "rgba(200,180,140,.8)", 0.6);
  }, { col: "#2e86c1", ty: 0 }, 1);

  /* Fate: the target is sliced into strips that slip sideways with a colour split, plus static bars */
  reg("fate", 1.4, function (c, t) {
    var a = fade(t, 1.0, 1.1, 1.7, 2.1);
    if (a <= 0) return;
    var f = Math.floor(t * 20);
    for (var k = 0; k < 3; k++) {
      var dx = (rnd(f + k * 7) - 0.5) * 22;
      c.globalAlpha = a * 0.5;
      c.fillStyle = k % 2 ? "#35e8ff" : "#ff4ad6";
      c.fillRect(TX - 18 + dx, Y - 26 + k * 18, 36, 14);
    }
    for (var i = 0; i < 7; i++) {
      var on = rnd(f * 3 + i) > 0.35;
      if (!on) continue;
      c.globalAlpha = a;
      c.fillStyle = ["#ff4ad6", "#35e8ff", "#fff"][i % 3];
      c.fillRect(TX - 40 + rnd(f + i * 3) * 30, Y - 44 + rnd(f + i * 5 + 1) * 88, 24 + rnd(f + i) * 56, 3 + rnd(f + i + 9) * 6);
    }
    c.globalAlpha = 1;
  }, { col: "#ff4ad6", ty: 0 });

  /* Plague: dead hands claw up out of the ground and grab the target */
  reg("undead", 1.5, function (c, t) {
    var u = ez(seg(t, 0.7, 1.2)),
      f = 1 - seg(t, 1.9, 2.4);
    if (u <= 0 || f <= 0) return;
    [-18, 0, 18].forEach(function (dx, i) {
      em(c, "🫳", TX + dx, Y + 44 - u * 40 - (i % 2) * 6, 28, f, dx * 0.012);
    });
    for (var k = 0; k < 6; k++) dot(c, TX + (rnd(k) - 0.5) * 60, Y + 40 - seg(t, 1.2, 2) * 50 * (0.4 + rnd(k + 3)), 3 + rnd(k + 8) * 4, "#9fe05a", f * 0.7);
  }, { col: "#8fe04a", ty: 0 });

  /* Greed: the target spins into a coin, the boss runs over, collects it and runs back (no hit effect) */
  reg("greed", 1.5, function (c, t) {
    var a = fade(t, 0.6, 0.75, 1.4, 1.55);
    if (a > 0) {
      var sx = Math.abs(Math.cos(t * 9));
      em(c, "🪙", TX, Y, 34 + seg(t, 1.2, 1.5) * 6, a, 0, 0.15 + sx * 0.85);
    }
    var s = seg(t, 0.55, 0.8) * (1 - seg(t, 0.8, 1.0));
    if (s > 0) glow(c, TX, Y, 34, "rgba(255,220,90,.9)", s * 0.7);
  }, null, 1);

  /* Nebula: stars link up in the sky and fall one by one onto the target */
  reg("stars", 1.5, function (c, t) {
    var pts = [[TX - 40, Y - 94], [TX - 6, Y - 78], [TX + 26, Y - 100], [TX + 8, Y - 62]],
      a = seg(t, 0.4, 0.7) * (1 - seg(t, 1.2, 1.5));
    if (a > 0) {
      c.setLineDash([4, 3]);
      c.strokeStyle = "rgba(255,211,239,.8)";
      c.lineWidth = 1.5;
      c.globalAlpha = a;
      c.beginPath();
      pts.forEach(function (p, i) {
        i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]);
      });
      c.stroke();
      c.setLineDash([]);
      c.globalAlpha = 1;
      pts.forEach(function (p, i) {
        c.fillStyle = "#ffd3ef";
        em(c, "✦", p[0], p[1], 22 + Math.sin(t * 12 + i) * 4, a * (0.75 + 0.25 * Math.sin(t * 10 + i)));
      });
    }
    for (var k = 0; k < 4; k++) {
      var t0 = 1.0 + k * 0.1,
        u = seg(t, t0, t0 + 0.28);
      if (u > 0 && u < 1) {
        var x = pts[k][0] + (TX - 6 + k * 4 - pts[k][0]) * u,
          y = pts[k][1] + (Y - 6 + k * 6 - pts[k][1]) * u;
        line(c, x - (TX - pts[k][0]) * 0.25, y - (Y - pts[k][1]) * 0.25, x, y, "#ff8fd0", 4, 0.9);
        em(c, "✦", x, y, 16, 1);
      }
      if (t > t0 + 0.28) K.burst(c, t, t0 + 0.28, TX - 6 + k * 4, Y - 6 + k * 6, ["#ff8fd0", "#fff", "#ffd6ec"], 8, 30, 0.5, 3);
    }
  }, { col: "#ec5fa6", ty: 0 });

  /* Stone: a glowing fissure splits the ground from the boss to the target and bursts open under it */
  reg("stone", 1.6, function (c, t) {
    var u = ez(seg(t, 0.6, 1.1)),
      f = 1 - seg(t, 2.0, 2.5);
    if (u <= 0 || f <= 0) return;
    var x1 = AX + 26 + (TX - AX - 26) * u,
      pts = [];
    for (var x = AX + 26; x < x1; x += 14) pts.push([x, Y + 34 + (rnd(Math.floor(x)) - 0.5) * 12]);
    pts.push([x1, Y + 34]);
    c.globalAlpha = f;
    c.shadowColor = "#ff9a3a";
    c.shadowBlur = 14;
    K.trail(c, pts, "rgba(255,154,58,.6)", 9);
    c.shadowBlur = 0;
    K.trail(c, pts, "#1b1610", 5);
    K.trail(c, pts, "#ffb347", 1.6);
    c.globalAlpha = 1;
    var s = seg(t, 1.1, 1.45);
    if (s > 0 && f > 0) {
      c.globalAlpha = f * (1 - seg(t, 1.7, 2.2));
      for (var k = -1; k <= 1; k++) {
        c.fillStyle = "#c2561a";
        c.beginPath();
        c.moveTo(TX + k * 22 - 9, Y + 36);
        c.lineTo(TX + k * 22, Y + 36 - 52 * ez(s));
        c.lineTo(TX + k * 22 + 9, Y + 36);
        c.fill();
      }
      c.globalAlpha = 1;
      for (var r = 0; r < 6; r++) K.rock(c, TX + (rnd(r) - 0.5) * 70, Y + 30 - Math.sin(seg(t, 1.1, 1.9) * Math.PI) * (30 + rnd(r + 9) * 40), 4 + rnd(r + 3) * 4, t * 5 + r);
    }
  }, { col: "#e67e22", ty: 6 });

  /* Forge: gears fly out and shred the target */
  reg("forge", 1.5, function (c, t) {
    for (var i = 0; i < 6; i++) {
      var t0 = 0.6 + i * 0.1,
        u = seg(t, t0, t0 + 0.5);
      if (u > 0 && u < 1) {
        var p = curve(u, AX + 24, Y - 6, TX - 4 + (i % 3) * 4, Y - 14 + i * 5, -26 + (i % 3) * 14);
        em(c, "⚙️", p[0], p[1], 20, 1, u * 12);
      }
      if (t > t0 + 0.5 && t < t0 + 1) em(c, "⚙️", TX - 4 + (i % 3) * 4, Y - 14 + i * 5, 18, 1 - seg(t, t0 + 0.6, t0 + 1), t * 8);
    }
    for (var k = 0; k < 4; k++) K.burst(c, t, 1.5 + k * 0.05, TX, Y, ["#fffbe8", "#ffb347"], 10, 50, 0.5, 2);
  }, { col: "#ffb347", ty: 0 });

  /* Illusion: a copy of the boss appears behind the target, strikes it and poofs into smoke */
  reg("illusion", 1.4, function (c, t) {
    var a = fade(t, 0.55, 0.9, 1.45, 1.65);
    if (a > 0) {
      var lean = Math.sin(seg(t, 1.1, 1.4) * Math.PI) * 28;
      em(c, "🪞", TX + 36 - lean, Y, 40, a * 0.9);
    }
    K.slash(c, t, 1.35, TX - 2, Y - 2, "#e6d9ff", -0.55, 80, 0.4);
    puffs(c, t, 1.55, TX + 34, Y, 8, "rgba(170,150,210,.8)", 0.7);
  }, { col: "#9b84c9", ty: 0 });

  /* Spark: a violent jet of flame from the boss, with flames that linger on the target */
  reg("spark", 1.2, function (c, t) {
    var u = seg(t, 0.55, 1.3);
    if (u > 0) {
      var f = 1 - seg(t, 1.4, 1.8);
      for (var i = 0; i < 26; i++) {
        var p = seg(t, 0.55 + i * 0.022, 0.55 + i * 0.022 + 0.45);
        if (p <= 0 || p >= 1) continue;
        var x = AX + 26 + (TX - AX - 26) * p,
          y = Y - 6 + Math.sin(i * 2.1 + t * 14) * 14 * p;
        glow(c, x, y, 16 + 20 * p, i % 3 ? "#ff7a1a" : "#ffd27a", (1 - p * 0.2) * f);
      }
    }
    var l = fade(t, 1.2, 1.4, 2.0, 2.5);
    if (l > 0)
      for (var k = 0; k < 7; k++) {
        var fl = 0.8 + 0.3 * Math.sin(t * 20 + k * 2);
        glow(c, TX - 30 + k * 10, Y + 14 - rnd(k) * 10, 14 * fl, "#ff9a2a", l);
        glow(c, TX - 30 + k * 10, Y + 10 - rnd(k) * 10, 7 * fl, "#fff2b0", l);
      }
  }, { col: "#ff7a1a", ty: 0 });

  /* Smoke: a quick teleport strike, half a second, no eyes */
  reg("smoke", 1.0, function (c, t) {
    puffs(c, t, 0.55, AX, Y, 5, "rgba(120,100,160,.8)", 0.45);
    puffs(c, t, 0.92, TX - 26, Y, 6, "rgba(120,100,160,.8)", 0.6);
    K.slash(c, t, 0.95, TX - 8, Y - 4, "#fff", -0.2, 90, 0.25);
  }, { col: "#7b6a9c", ty: 0 });

  /* Beast: three claw hits, each three claw marks, with blood and grass */
  reg("beast", 1.4, function (c, t) {
    [[1.0, -0.9], [1.12, -0.5], [1.26, -0.75]].forEach(function (h, i) {
      for (var m = -1; m <= 1; m++) K.slash(c, t, h[0], TX + m * 9 + (i - 1) * 6, Y + m * 3 - 6 + (i - 1) * 8, m ? "#e8c070" : "#fff", h[1], 90, 0.35);
    });
    if (t > 1.3) {
      K.burst(c, t, 1.3, TX, Y, ["#8e1b13", "#c0392b"], 12, 44, 0.6, 3);
      for (var g = 0; g < 5; g++) em(c, "🌿", TX + (rnd(g) - 0.5) * 60, Y + 38 - seg(t, 1.3, 1.9) * 30 * (0.4 + rnd(g + 5)), 12, 1 - seg(t, 1.5, 2.1));
    }
  }, { col: "#c0392b", ty: 0 }, 1);

  /* Chord: notes fly faster and faster at the target */
  reg("chord", 1.5, function (c, t) {
    var tt = 0.55;
    for (var i = 0; i < 16; i++) {
      var u = seg(t, tt, tt + 0.5);
      if (u > 0 && u < 1) {
        var p = curve(u, AX + 24, Y - 8, TX - 6, Y + (i % 5) * 6 - 12, -24 + (i % 4) * 16);
        c.fillStyle = ["#8be04e", "#c8f58a", "#fff"][i % 3];
        em(c, ["♪", "♫", "♩"][i % 3], p[0], p[1], 28, 1, (i % 5 - 2) * 0.1);
      }
      tt += Math.max(0.03, 0.12 - i * 0.006);
    }
    for (var r = 0; r < 3; r++) K.ring(c, t, 1.5 + r * 0.14, TX, Y, 56, "#8be04e", 0.6, 3);
  }, { col: "#8be04e", ty: 0 });

  /* Eclipse: a solar beam by day, a heavier shadow beam by night (sch 0 day, 1 night) */
  reg("eclipse", 1.4, function (c, t, n) {
    var night = n === 1,
      u = seg(t, 0.6, 0.9),
      f = fade(t, 0.6, 0.9, 1.6, 2.0);
    if (night) {
      c.globalAlpha = f * 0.35;
      c.fillStyle = "#05020a";
      c.fillRect(-200, -200, 800, 800);
      c.globalAlpha = 1;
    }
    glow(c, AX, Y, night ? 54 : 46, night ? "#b0206a" : "#fff6c8", u * (1 - seg(t, 1.6, 2.0)));
    var b = seg(t, 0.85, 1.0) * (1 - seg(t, 1.5, 1.9));
    if (b > 0) {
      var w = (night ? 44 : 26) * b,
        g = c.createLinearGradient(AX, 0, TX, 0);
      if (night) {
        g.addColorStop(0, "#1a0420");
        g.addColorStop(0.5, "#b0206a");
        g.addColorStop(1, "#0a0210");
      } else {
        g.addColorStop(0, "#fff6c8");
        g.addColorStop(0.6, "#ffd36a");
        g.addColorStop(1, "#fff");
      }
      c.shadowColor = night ? "#8a1450" : "#ffd36a";
      c.shadowBlur = 26;
      c.fillStyle = g;
      c.fillRect(AX + 24, Y - w / 2, TX - AX - 24, w);
      c.shadowBlur = 0;
      c.fillStyle = night ? "#ff5a9a" : "#fff";
      c.fillRect(AX + 24, Y - w / 6, TX - AX - 24, w / 3);
    }
    if (night && t > 1.4) K.ring(c, t, 1.5, TX, Y + 18, 120, "#b0206a", 0.7, 4);
  }, { col: null, pal: ["#ffd36a", "#b0206a"], ty: 0 });

  /* Arcana: a rune circle appears around the boss, then it casts a barrage of glowing motes */
  reg("arcana", 1.5, function (c, t) {
    var a = fade(t, 0.3, 0.6, 1.4, 1.9);
    if (a > 0) {
      c.save();
      c.translate(AX, Y + 4);
      c.scale(1, 0.8);
      c.globalAlpha = a;
      c.strokeStyle = "#8e86ff";
      c.shadowColor = "#8e86ff";
      c.shadowBlur = 8;
      c.lineWidth = 2;
      c.beginPath();
      c.arc(0, 0, 46, 0, 6.283);
      c.stroke();
      c.lineWidth = 1.2;
      c.beginPath();
      for (var i = 0; i < 5; i++) c.lineTo(Math.cos(t * 2 + i * 1.2566 - 1.57) * 46, Math.sin(t * 2 + i * 1.2566 - 1.57) * 46);
      c.closePath();
      c.stroke();
      c.restore();
      c.globalAlpha = 1;
    }
    for (var m = 0; m < 10; m++) {
      var t0 = 0.95 + m * 0.045,
        u = seg(t, t0, t0 + 0.5);
      if (u <= 0 || u >= 1) continue;
      var bulge = (m % 2 ? 1 : -1) * (30 + rnd(m) * 40),
        p = curve(u, AX + 26, Y - 10 + rnd(m + 3) * 24, TX - 4, Y + (rnd(m + 8) - 0.5) * 20, bulge);
      for (var j = 7; j >= 1; j--) {
        var uj = u - j * 0.035;
        if (uj <= 0) continue;
        var q = curve(uj, AX + 26, Y - 10 + rnd(m + 3) * 24, TX - 4, Y + (rnd(m + 8) - 0.5) * 20, bulge);
        glow(c, q[0], q[1], 9 - j, "#b9b4ff", (1 - j / 8) * 0.7);
      }
      glow(c, p[0], p[1], 13, "#8e86ff", 1);
      glow(c, p[0], p[1], 8, "#fff", 1);
    }
  }, { col: "#8e86ff", ty: 0 });

  /* Salt: eyes open on the target and tentacles lash up, as the Faceless One does */
  reg("sleet", 1.3, function (c, t) {
    var u = ez(seg(t, 1.2, 1.6)),
      f = 1 - seg(t, 2.0, 2.5);
    if (u <= 0 || f <= 0) return;
    c.globalAlpha = f;
    [-1, 1].forEach(function (sd) {
      var pts = [];
      for (var i = 0; i <= 10; i++) pts.push([TX + sd * (22 + Math.sin(i * 0.7 + t * 6) * 5 - i * 1.2), Y + 38 - 80 * u * (i / 10)]);
      K.trail(c, pts, "#10302f", 12);
      K.trail(c, pts, "#2f7f78", 7);
      K.trail(c, pts, "#7fffd4", 1.6);
    });
    c.globalAlpha = f;
    var open = Math.max(0.1, Math.abs(Math.sin(seg(t, 1.3, 2.0) * 3.14)));
    [[TX, Y - 30, 30], [TX - 28, Y + 14, 20]].forEach(function (e) {
      c.fillStyle = "#2f7f78";
      c.shadowColor = "#7fffd4";
      c.shadowBlur = 14;
      c.beginPath();
      c.ellipse(e[0], e[1], e[2] / 2, (e[2] * 0.3 * open) + 1, 0, 0, 6.283);
      c.fill();
      c.shadowBlur = 0;
      c.fillStyle = "#0a1a1c";
      c.beginPath();
      c.arc(e[0], e[1], Math.max(0.5, e[2] * 0.12), 0, 6.283);
      c.fill();
    });
    c.globalAlpha = 1;
    for (var k = 0; k < 8; k++) dot(c, TX + (rnd(k) - 0.5) * 70, Y + 40 - seg(t, 1.3, 2.2) * 90 * (0.4 + rnd(k + 4)), 2 + rnd(k + 9) * 3, "rgba(190,250,240,.8)", f);
  }, { col: "#37e08a", ty: 0 });
})();
