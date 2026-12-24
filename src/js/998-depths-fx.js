/* ===== First Guardian attack: Vault door slam (request IM) =====
   Two tall stone doors with gold runes rise on either side of the target, grind, and crash shut on it: a gold flash along the
   seam, dust, a shockwave and the elite layer's shake. Registered into the Bash animations (913) like the boss attacks;
   drawn on the arena canvas round the target (x 258, y 112), the damage lands as the doors meet. Visual only. */
(function () {
  var B = window.RealmBashFx;
  if (!B || !B.kit) return;
  var K = B.kit,
    TX = K.TX,
    Y = K.Y,
    seg = K.seg,
    rnd = K.rnd,
    ez = K.ez;
  var HITAT = 1.55,
    W = 38,
    H = 118,
    BASE = Y + 46;
  /* one door: x is its left edge, rise 0..1 how far it has come out of the ground */
  function door(c, x, rise, alpha, glowA) {
    if (rise <= 0 || alpha <= 0) return;
    var h = H * rise,
      top = BASE - h;
    c.save();
    c.globalAlpha = alpha;
    var g = c.createLinearGradient(x, 0, x + W, 0);
    g.addColorStop(0, "#4a4438");
    g.addColorStop(0.5, "#6d6553");
    g.addColorStop(1, "#3a352b");
    c.fillStyle = g;
    c.fillRect(x, top, W, h);
    c.strokeStyle = "#1c1912";
    c.lineWidth = 2.5;
    c.strokeRect(x, top, W, h);
    /* block seams */
    c.lineWidth = 1;
    for (var i = 1; i < 5; i++) {
      var y = top + (H / 5) * i;
      if (y >= BASE) break;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + W, y);
      c.stroke();
    }
    /* gold runes, carved down the middle */
    c.strokeStyle = "#ffd877";
    c.shadowColor = "#ffb629";
    c.shadowBlur = 4 + glowA * 14;
    c.globalAlpha = alpha * (0.55 + 0.45 * glowA);
    c.lineWidth = 1.8;
    for (var r = 0; r < 4; r++) {
      var ry = top + 18 + r * 26,
        rx = x + W / 2;
      if (ry + 8 >= BASE) break;
      c.beginPath();
      c.moveTo(rx - 7, ry - 7);
      c.lineTo(rx + (r % 2 ? 7 : -1), ry);
      c.lineTo(rx - 7 + (r % 3) * 4, ry + 8);
      c.moveTo(rx + 7, ry - 6);
      c.lineTo(rx + 7, ry + (r % 2 ? 2 : 8));
      c.stroke();
    }
    c.restore();
  }
  K.reg("firstguardian", HITAT, function (c, t) {
    var rise = ez(seg(t, 0.45, 0.95)),
      shut = seg(t, HITAT - 0.2, HITAT),
      open = 1 - seg(t, 2.15, 2.5),
      /* a shudder while they grind, before they swing */
      j = t > 0.95 && t < HITAT - 0.2 ? Math.sin(t * 90) * 1.6 : 0,
      gap = 62 * (1 - shut * shut),
      glowA = t > HITAT ? 1 - seg(t, HITAT, 2.1) : seg(t, 0.9, HITAT);
    door(c, TX - W - gap + j, rise, open, glowA);
    door(c, TX + gap - j, rise, open, glowA);
    /* dust where they break out of the ground */
    if (t > 0.45 && t < 1.2) {
      for (var i = 0; i < 12; i++) {
        var u = seg(t, 0.45 + i * 0.03, 1.05 + i * 0.02);
        if (u <= 0 || u >= 1) continue;
        c.globalAlpha = (1 - u) * 0.6;
        c.fillStyle = "#b7a67f";
        c.beginPath();
        c.arc(TX + (i % 2 ? 1 : -1) * (62 + rnd(i) * 30), BASE - u * 14, 3 + u * 9, 0, 6.283);
        c.fill();
      }
      c.globalAlpha = 1;
    }
    var after = seg(t, HITAT, HITAT + 0.5);
    if (t >= HITAT && after < 1) {
      /* gold flash along the seam */
      var g = c.createLinearGradient(TX - 34, 0, TX + 34, 0);
      g.addColorStop(0, "rgba(255,216,119,0)");
      g.addColorStop(0.5, "#fff6d0");
      g.addColorStop(1, "rgba(255,216,119,0)");
      c.globalAlpha = 1 - after;
      c.fillStyle = g;
      c.fillRect(TX - 34, BASE - H - 22, 68, H + 36);
      c.globalAlpha = 1;
      for (var k = 0; k < 18; k++) {
        var a = rnd(k + 3) * 6.283,
          d = 12 + after * (40 + rnd(k + 21) * 50);
        c.globalAlpha = (1 - after) * 0.8;
        c.fillStyle = k % 3 ? "#b7a67f" : "#ffd877";
        c.beginPath();
        c.arc(TX + Math.cos(a) * d, BASE - 6 - Math.abs(Math.sin(a)) * d * 0.55, k % 3 ? 4 + after * 7 : 2, 0, 6.283);
        c.fill();
      }
      c.globalAlpha = 1;
    }
    K.ring(c, t, HITAT, TX, Y + 20, 96, "#ffd877", 0.55, 4);
    K.ring(c, t, HITAT + 0.12, TX, Y + 20, 70, "#fff", 0.45, 2);
    for (var r = 0; r < 6; r++)
      if (t > HITAT && t < HITAT + 0.7)
        K.rock(c, TX + (rnd(r) - 0.5) * 120, BASE - Math.sin(seg(t, HITAT, HITAT + 0.7) * Math.PI) * (20 + rnd(r + 9) * 46), 3 + rnd(r + 3) * 5, t * 6 + r);
  });
  K.ELITE.firstguardian = { col: "#ffd877", ty: 6 };
})();
