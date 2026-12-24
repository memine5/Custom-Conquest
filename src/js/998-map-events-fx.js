/* ===== Map events: one Big map animation per event (Request IK) =====
   MEVFX[id](c): c = {g (svg group), anim(el, keyframes, opts), P [marked points], D [marked space outlines],
   S [wall segments], x, y (the event's own point), cx, cy (middle of the map), W, H, u (about half a space)}.
   "id#s" is the picture for a strike that happens again during an event. Only kit helpers are used, so the card
   effect clips page runs the same code. */
var MEVFX = {};
(function () {
  function dim(c, col, op, dur) {
    var e = mfx(c.g, "rect", { x: -9000, y: -9000, width: 18000, height: 18000, fill: col, opacity: 0 });
    c.anim(e, [{ opacity: 0 }, { opacity: op, offset: 0.15 }, { opacity: op, offset: 0.7 }, { opacity: 0 }], { duration: dur || 3400 });
    return e;
  }
  /* rays of light turning behind a point */
  function rays(c, x, y, col, n, len, dl) {
    var h = mfx(c.g, "g", { transform: "translate(" + x + " " + y + ")" }),
      s = mfx(h, "g", {});
    for (var i = 0; i < n; i++) {
      var a = (i / n) * 6.2832,
        w = 6.2832 / n / 3;
      mfx(s, "path", { d: "M0 0L" + Math.cos(a - w) * len + " " + Math.sin(a - w) * len + "L" + Math.cos(a + w) * len + " " + Math.sin(a + w) * len + "Z", fill: col, opacity: 0.28 });
    }
    s.style.transformOrigin = "0 0";
    s.style.transformBox = "view-box";
    c.anim(s, [{ transform: "rotate(0deg) scale(.1)", opacity: 0 }, { transform: "rotate(20deg) scale(1)", opacity: 1, offset: 0.25 }, { transform: "rotate(60deg) scale(1.1)", opacity: 0 }], { duration: 3000, delay: dl || 0 });
  }
  function rings(c, x, y, col, n, r, dl) {
    for (var i = 0; i < n; i++) fxRing(c.g, x, y, c.u * 0.5, (r || c.u * 6) * (1 - i * 0.14), c.anim, (dl || 0) + i * 260, col, 5 - i, 1400);
  }
  /* a character that moves from one place to another and fades */
  function fly(c, ch, x0, y0, x1, y1, size, dl, dur, spin, keep) {
    var h = mfx(c.g, "g", {}),
      t = mfx(h, "text", { x: 0, y: 0, "text-anchor": "middle", "dominant-baseline": "central", style: "font-size:" + size.toFixed(1) + "px" }, ch);
    t.style.transformOrigin = "0 0";
    t.style.transformBox = "view-box";
    c.anim(
      h,
      [
        { transform: "translate(" + x0 + "px," + y0 + "px) rotate(0deg) scale(.3)", opacity: 0 },
        { transform: "translate(" + (x0 + (x1 - x0) * 0.5) + "px," + (y0 + (y1 - y0) * 0.5) + "px) rotate(" + (spin || 0) / 2 + "deg) scale(1.2)", opacity: 1, offset: 0.45 },
        { transform: "translate(" + x1 + "px," + y1 + "px) rotate(" + (spin || 0) + "deg) scale(1)", opacity: keep ? 1 : 0 },
      ],
      { duration: dur || 1800, delay: dl || 0, easing: "ease-in-out" },
    );
    return h;
  }
  function tint(c, col, op, dl, step) {
    c.D.forEach(function (d, i) {
      var e = mfx(c.g, "path", { d: d, fill: col, stroke: "#ffffff", "stroke-width": 1.5, opacity: 0 });
      c.anim(e, [{ opacity: 0 }, { opacity: op, offset: 0.3 }, { opacity: op, offset: 0.75 }, { opacity: 0 }], { duration: 2800, delay: (dl || 0) + i * (step === undefined ? 90 : step) });
    });
  }
  /* many small things drifting across the whole picture */
  function weather(c, ch, n, size, vx, vy, dl) {
    for (var i = 0; i < n; i++) {
      var x = rnd(c.cx - c.W / 2, c.cx + c.W / 2),
        y = rnd(c.cy - c.H / 2, c.cy + c.H / 2);
      fly(c, ch, x - vx / 2, y - vy / 2, x + vx / 2, y + vy / 2, size * rnd(0.6, 1.4), (dl || 0) + rnd(0, 900), rnd(1600, 2600), rnd(-180, 180));
    }
  }
  function banner(c, ch, col) {
    rays(c, c.cx, c.cy, col, 14, Math.max(c.W, c.H) * 0.4);
    fly(c, ch, c.cx, c.cy + c.u * 2, c.cx, c.cy - c.u, c.u * 4.5, 0, 2600, 0);
  }
  function shake(a, d, dl) {
    if (typeof fxShake === "function") fxShake(a, d, dl);
  }
  MEVFX.calm = function (c) {
    dim(c, "#fff3c4", 0.14);
    banner(c, "\uD83C\uDF3E", "#ffe08a");
    rings(c, c.cx, c.cy, "#ffe08a", 3, c.W * 0.4, 400);
    weather(c, "\uD83C\uDF43", 26, c.u * 1.1, c.u * 8, c.u * 3);
    weather(c, "\u2728", 14, c.u * 0.9, 0, -c.u * 4, 500);
  };
  MEVFX.frost = function (c) {
    dim(c, "#9fd8ff", 0.28);
    banner(c, "\u2744\uFE0F", "#dff4ff");
    tint(c, "#cfeeff", 0.85, 500, 140);
    c.P.forEach(function (p, i) {
      rings(c, p[0], p[1], "#ffffff", 2, c.u * 2.4, 600 + i * 140);
      fly(c, "\u2744\uFE0F", p[0], p[1] - c.u * 4, p[0], p[1], c.u * 1.5, 500 + i * 140, 1500, 220);
    });
    weather(c, "\u2744", 40, c.u * 0.9, c.u * 2, c.u * 8);
  };
  MEVFX.tide = function (c) {
    dim(c, "#0b3a5c", 0.42);
    banner(c, "\uD83C\uDF0A", "#6fd0ff");
    for (var k = 0; k < 4; k++) {
      var y = c.cy - c.H * 0.3 + k * c.H * 0.2,
        d = "M" + (c.cx - c.W) + " " + y;
      for (var i = 0; i < 24; i++) d += "q" + c.W / 24 + " " + (i % 2 ? c.u * 1.6 : -c.u * 1.6) + " " + c.W / 12 + " 0";
      var w = mfx(c.g, "path", { d: d, fill: "none", stroke: k % 2 ? "#bfe9ff" : "#3fa9e0", "stroke-width": c.u * 0.45, "stroke-linecap": "round", opacity: 0 });
      c.anim(w, [{ transform: "translate(" + c.W * 0.5 + "px,0)", opacity: 0 }, { opacity: 0.9, offset: 0.3 }, { transform: "translate(" + -c.W * 0.5 + "px," + c.u + "px)", opacity: 0 }], { duration: 2400, delay: k * 250 });
    }
    tint(c, "#2487c4", 0.92, 900, 130);
    c.P.forEach(function (p, i) {
      fxSparks(c.g, p[0], p[1], 8, c.anim, 1000 + i * 130, c.u * 2.6, ["#ffffff", "#9fdcff"]);
    });
    shake(5, 900, 900);
  };
  MEVFX.cinder = function (c) {
    dim(c, "#3a0d00", 0.5);
    banner(c, "\uD83C\uDF0B", "#ff7a1a");
    tint(c, "#ff5a1a", 0.7, 400, 110);
    c.P.forEach(function (p, i) {
      fxFlash(c.g, p[0], p[1], c.u * 1.6, c.anim, 500 + i * 110, "#ffd27a", 700);
      fly(c, "\uD83D\uDD25", p[0], p[1] + c.u * 0.5, p[0], p[1] - c.u * 1.8, c.u * 1.7, 550 + i * 110, 1700, 0);
      fxSparks(c.g, p[0], p[1], 9, c.anim, 600 + i * 110, c.u * 3, ["#fff3b0", "#ffb02e", "#ff5a1a"]);
    });
    weather(c, "\u25CF", 30, c.u * 0.35, c.u * 2, -c.u * 9);
    shake(7, 800, 500);
  };
  MEVFX.growth = function (c) {
    dim(c, "#06220f", 0.42);
    banner(c, "\uD83C\uDF3F", "#7ddc6a");
    tint(c, "#2e8b3d", 0.75, 400, 130);
    c.P.forEach(function (p, i) {
      var a = rnd(0, 6.28),
        r = c.u * 1.5,
        d = "M" + p[0] + " " + p[1];
      for (var k = 1; k <= 14; k++) d += "L" + (p[0] + Math.cos(a + k * 0.7) * r * (k / 14)).toFixed(1) + " " + (p[1] + Math.sin(a + k * 0.7) * r * (k / 14)).toFixed(1);
      var v = mfx(c.g, "path", { d: d, fill: "none", stroke: "#8fe07a", "stroke-width": c.u * 0.18, "stroke-linecap": "round", pathLength: 100, "stroke-dasharray": 100, "stroke-dashoffset": 100 });
      c.anim(v, [{ strokeDashoffset: 100, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, offset: 0.55 }, { strokeDashoffset: 0, opacity: 0 }], { duration: 2400, delay: 500 + i * 120 });
      fly(c, i % 3 ? "\uD83C\uDF43" : "\uD83C\uDF38", p[0], p[1], p[0] + rnd(-c.u, c.u), p[1] - rnd(c.u, c.u * 2.5), c.u * 1.1, 1100 + i * 120, 1600, rnd(-200, 200));
    });
    weather(c, "\uD83C\uDF43", 20, c.u, c.u * 5, c.u * 4);
  };
  MEVFX.vaults = function (c) {
    dim(c, "#120c02", 0.5);
    banner(c, "\uD83D\uDDDD\uFE0F", "#ffd877");
    tint(c, "#c9a24a", 0.5, 700, 20);
    var pts = c.P.length > 8 ? c.P.filter(function (p, i) { return i % Math.ceil(c.P.length / 8) === 0; }) : c.P;
    pts.forEach(function (p, i) {
      var x = p[0],
        y = p[1],
        s = c.u * 0.9;
      [-1, 1].forEach(function (side) {
        var door = mfx(c.g, "rect", { x: side < 0 ? x - s : x, y: y - s, width: s, height: s * 2, fill: "#4a3216", stroke: "#ffd877", "stroke-width": 1.5, opacity: 0 });
        c.anim(door, [{ opacity: 0, transform: "translate(0,0)" }, { opacity: 1, transform: "translate(0,0)", offset: 0.25 }, { opacity: 1, transform: "translate(" + side * s + "px,0)", offset: 0.65 }, { opacity: 0, transform: "translate(" + side * s * 1.4 + "px,0)" }], { duration: 2000, delay: 500 + i * 130 });
      });
      fxSparks(c.g, x, y, 10, c.anim, 1200 + i * 130, c.u * 3, ["#fff3b0", "#ffd24a"]);
      fly(c, "\uD83D\uDDE1\uFE0F", x, y, x + rnd(-c.u * 2, c.u * 2), y - c.u * 2, c.u * 1.3, 1300 + i * 130, 1500, rnd(-90, 90));
    });
    rings(c, c.cx, c.cy, "#ffd877", 3, c.W * 0.45, 900);
    shake(5, 500, 1100);
  };
  MEVFX.sunder = function (c) {
    dim(c, "#1a120a", 0.48);
    banner(c, "\u26F0\uFE0F", "#c9a783");
    c.S.forEach(function (s, i) {
      var dl = 500 + i * 110,
        mx = (s[0][0] + s[1][0]) / 2,
        my = (s[0][1] + s[1][1]) / 2;
      var l = mfx(c.g, "line", { x1: s[0][0], y1: s[0][1], x2: s[1][0], y2: s[1][1], stroke: "#e8cfa8", "stroke-width": c.u * 0.6, "stroke-linecap": "round", opacity: 0 });
      c.anim(l, [{ opacity: 0, transform: "translate(0," + -c.u * 2 + "px)" }, { opacity: 1, transform: "translate(0,0)", offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 2600, delay: dl, easing: "ease-in" });
      fly(c, "\uD83E\uDEA8", mx, my, mx + rnd(-c.u * 2, c.u * 2), my - rnd(c.u, c.u * 2.5), c.u * 1.1, dl + 350, 1100, rnd(-300, 300));
      fxSparks(c.g, mx, my, 6, c.anim, dl + 400, c.u * 2, ["#e8cfa8", "#8a6a48"]);
    });
    shake(10, 1200, 700);
    rings(c, c.cx, c.cy, "#c9a783", 3, c.W * 0.5, 800);
  };
  function twist(c, x, y, dl, big) {
    for (var i = 0; i < 9; i++) {
      var ry = c.u * 0.35,
        rx = c.u * (0.5 + i * 0.28) * (big || 1),
        e = mfx(c.g, "ellipse", { cx: x, cy: y + c.u - i * c.u * 0.45, rx: rx, ry: ry, fill: "none", stroke: i % 2 ? "#dfe8f4" : "#8fa6c4", "stroke-width": c.u * 0.22, opacity: 0 });
      c.anim(e, [{ opacity: 0, transform: "translate(" + -c.u + "px,0) scale(.4)" }, { opacity: 0.95, transform: "translate(" + (i % 2 ? c.u * 0.5 : -c.u * 0.5) + "px,0) scale(1)", offset: 0.3 }, { opacity: 0.9, transform: "translate(" + (i % 2 ? -c.u * 0.5 : c.u * 0.5) + "px,0) scale(1.1)", offset: 0.7 }, { opacity: 0, transform: "translate(" + c.u + "px,0) scale(.6)" }], { duration: 2400, delay: (dl || 0) + i * 45 });
    }
  }
  MEVFX.storm = function (c) {
    dim(c, "#0d1422", 0.55);
    banner(c, "\uD83C\uDF29\uFE0F", "#8fb4ff");
    twist(c, c.x, c.y, 500, 1.4);
    weather(c, "\uD83C\uDF43", 22, c.u * 0.9, c.u * 10, c.u * 2);
    [700, 1500, 2100].forEach(function (t) {
      fxFlash(c.g, c.x + rnd(-c.u * 3, c.u * 3), c.y - c.u * 3, c.u * 3, c.anim, t, "#dfe8ff", 260);
      fly(c, "\u26A1", c.x + rnd(-c.u * 2, c.u * 2), c.y - c.u * 5, c.x + rnd(-c.u, c.u), c.y, c.u * 2.4, t, 420, 0);
    });
    rings(c, c.x, c.y, "#dfe8f4", 3, c.u * 8, 900);
    shake(6, 900, 700);
  };
  MEVFX["storm#s"] = function (c) {
    dim(c, "#0d1422", 0.3, 2200);
    c.P.forEach(function (p, i) {
      twist(c, p[0], p[1], i * 320, 0.9);
      fly(c, "\u26A1", p[0], p[1] - c.u * 4, p[0], p[1], c.u * 1.8, i * 320 + 250, 420, 0);
      fxSparks(c.g, p[0], p[1], 6, c.anim, i * 320 + 400, c.u * 2.5, ["#ffffff", "#8fb4ff"]);
    });
    shake(4, 500, 500);
  };
  MEVFX.star = function (c) {
    dim(c, "#070718", 0.68, 3800);
    rays(c, c.x, c.y, "#ffe08a", 18, c.u * 14, 1100);
    var tail = mfx(c.g, "line", { x1: c.x - c.u * 14, y1: c.y - c.u * 14, x2: c.x, y2: c.y, stroke: "#ffd27a", "stroke-width": c.u * 0.8, "stroke-linecap": "round", pathLength: 100, "stroke-dasharray": "35 100", "stroke-dashoffset": 35 });
    c.anim(tail, [{ strokeDashoffset: 35, opacity: 1 }, { strokeDashoffset: -100, opacity: 1, offset: 0.9 }, { strokeDashoffset: -100, opacity: 0 }], { duration: 1100 });
    fly(c, "\uD83C\uDF20", c.x - c.u * 14, c.y - c.u * 14, c.x, c.y, c.u * 3.4, 0, 1050, 40);
    fxFlash(c.g, c.x, c.y, c.u * 9, c.anim, 1000, "#ffffff", 800);
    [["#a8230a", 3.6], ["#ff7a1a", 2.6], ["#ffd24a", 1.8], ["#fffbe0", 1]].forEach(function (q, i) {
      var e = mfx(c.g, "circle", { cx: c.x, cy: c.y, r: c.u * q[1], fill: q[0], opacity: 0 });
      c.anim(e, [{ opacity: 0, transform: "scale(.05)" }, { opacity: 1, transform: "scale(1)", offset: 0.3 }, { opacity: 0, transform: "scale(1.7)" }], { duration: 1500, delay: 1000 + i * 60, easing: "ease-out" });
    });
    rings(c, c.x, c.y, "#ffe08a", 4, c.u * 11, 1050);
    fxSparks(c.g, c.x, c.y, 50, c.anim, 1050, c.u * 9, ["#ffffff", "#fff3b0", "#ffb02e"]);
    shake(14, 900, 1050);
    fly(c, "\u2B50", c.x, c.y, c.x, c.y - c.u * 2, c.u * 2.2, 1900, 1600, 180);
  };
  MEVFX.winds = function (c) {
    dim(c, "#0c2630", 0.35);
    banner(c, "\uD83D\uDCA8", "#bfe6f5");
    for (var i = 0; i < 34; i++) {
      var y = rnd(c.cy - c.H / 2, c.cy + c.H / 2),
        x = rnd(c.cx - c.W / 2, c.cx),
        len = rnd(c.u * 3, c.u * 8),
        p = mfx(c.g, "path", { d: "M" + x + " " + y + "q" + len / 2 + " " + -c.u + " " + len + " 0t" + len / 2 + " " + -c.u * 0.4, fill: "none", stroke: i % 3 ? "#e6f7ff" : "#5fb4ff", "stroke-width": c.u * 0.18, "stroke-linecap": "round", pathLength: 100, "stroke-dasharray": "45 100", "stroke-dashoffset": 45 });
      c.anim(p, [{ strokeDashoffset: 45, opacity: 0 }, { opacity: 1, offset: 0.2 }, { strokeDashoffset: -100, opacity: 0, transform: "translate(" + c.u * 6 + "px,0)" }], { duration: rnd(900, 1600), delay: rnd(0, 1600) });
    }
    weather(c, "\uD83C\uDF43", 20, c.u, c.u * 14, 0, 300);
    rings(c, c.cx, c.cy, "#bfe6f5", 3, c.W * 0.45, 500);
  };
  MEVFX.blood = function (c) {
    dim(c, "#2a0004", 0.6, 3800);
    rays(c, c.cx, c.cy - c.u * 2, "#ff2a2a", 16, Math.max(c.W, c.H) * 0.45);
    var m = mfx(c.g, "circle", { cx: c.cx, cy: c.cy - c.u * 2, r: c.u * 3.4, fill: "#c11a1a", stroke: "#ff7a6a", "stroke-width": c.u * 0.3, opacity: 0 });
    c.anim(m, [{ opacity: 0, transform: "translate(0," + c.u * 6 + "px) scale(.5)" }, { opacity: 1, transform: "translate(0,0) scale(1)", offset: 0.35 }, { opacity: 1, transform: "translate(0,0) scale(1.08)", offset: 0.75 }, { opacity: 0 }], { duration: 3600 });
    [[-1.2, -0.8, 0.7], [0.9, 0.3, 0.9], [0, 1.4, 0.5]].forEach(function (q) {
      var k = mfx(c.g, "circle", { cx: c.cx + q[0] * c.u, cy: c.cy - c.u * 2 + q[1] * c.u, r: q[2] * c.u, fill: "#8a0f10", opacity: 0 });
      c.anim(k, [{ opacity: 0 }, { opacity: 0.9, offset: 0.4 }, { opacity: 0.9, offset: 0.75 }, { opacity: 0 }], { duration: 3600 });
    });
    weather(c, "\uD83E\uDE78", 30, c.u, 0, c.u * 9, 600);
    weather(c, "\uD83E\uDD87", 10, c.u * 1.5, c.u * 14, -c.u * 3, 900);
    rings(c, c.cx, c.cy - c.u * 2, "#ff4a3a", 3, c.W * 0.4, 1100);
  };
  MEVFX.fog = function (c) {
    dim(c, "#20262e", 0.45, 3800);
    for (var i = 0; i < 34; i++) {
      var x = rnd(c.cx - c.W / 2, c.cx + c.W / 2),
        y = rnd(c.cy - c.H / 2, c.cy + c.H / 2),
        side = i % 2 ? 1 : -1,
        e = mfx(c.g, "ellipse", { cx: x, cy: y, rx: rnd(c.u * 2.5, c.u * 6), ry: rnd(c.u, c.u * 2.4), fill: i % 3 ? "#c9d2dc" : "#8f9aa8", opacity: 0 });
      c.anim(e, [{ opacity: 0, transform: "translate(" + side * c.W * 0.35 + "px,0) scale(.6)" }, { opacity: rnd(0.35, 0.65), transform: "translate(0,0) scale(1.2)", offset: 0.55 }, { opacity: 0, transform: "translate(" + -side * c.u * 4 + "px,0) scale(1.5)" }], { duration: 3600, delay: rnd(0, 500) });
    }
    fly(c, "\uD83D\uDC41\uFE0F", c.cx, c.cy, c.cx, c.cy - c.u, c.u * 3.5, 900, 2400, 0);
  };
  MEVFX.gates = function (c) {
    dim(c, "#0d0626", 0.5);
    banner(c, "\uD83C\uDF00", "#b58cff");
    c.P.forEach(function (p, i) {
      var dl = 500 + i * 160;
      for (var k = 0; k < 4; k++) {
        var e = mfx(c.g, "ellipse", { cx: p[0], cy: p[1], rx: c.u * (1.5 - k * 0.28), ry: c.u * (2 - k * 0.38), fill: k === 3 ? "#efe4ff" : "none", stroke: k % 2 ? "#c46bff" : "#6fd0ff", "stroke-width": c.u * 0.22, "stroke-dasharray": k === 3 ? "none" : "14 7", opacity: 0 });
        c.anim(e, [{ opacity: 0, transform: "rotate(0deg) scale(.05)" }, { opacity: 1, transform: "rotate(" + (k % 2 ? -200 : 200) + "deg) scale(1.15)", offset: 0.35 }, { opacity: 1, transform: "rotate(" + (k % 2 ? -360 : 360) + "deg) scale(1)", offset: 0.75 }, { opacity: 0, transform: "rotate(" + (k % 2 ? -420 : 420) + "deg) scale(.2)" }], { duration: 2400, delay: dl });
      }
      fxSparks(c.g, p[0], p[1], 10, c.anim, dl + 500, c.u * 3, ["#ffffff", "#c46bff", "#6fd0ff"]);
    });
    rings(c, c.cx, c.cy, "#c46bff", 3, c.W * 0.45, 700);
  };
  function coins(c, x, y, n, dl) {
    for (var i = 0; i < n; i++) {
      var a = rnd(-2.8, -0.35),
        d = rnd(c.u * 2, c.u * 6);
      fly(c, "\uD83E\uDE99", x, y, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.6 + c.u * 2, c.u * 1.1, (dl || 0) + i * 45, 1300, rnd(-360, 360));
    }
  }
  MEVFX.goblin = function (c) {
    dim(c, "#1c1600", 0.45);
    rays(c, c.x, c.y, "#ffd24a", 16, c.u * 12, 300);
    var x = c.x,
      y = c.y;
    fly(c, "\uD83D\uDC7A", x - c.u * 9, y, x - c.u * 3, y - c.u * 2, c.u * 3, 200, 700, -30);
    fly(c, "\uD83D\uDC7A", x - c.u * 3, y - c.u * 2, x + c.u * 2, y - c.u * 2.6, c.u * 3, 850, 700, 30);
    fly(c, "\uD83D\uDC7A", x + c.u * 2, y - c.u * 2.6, x, y, c.u * 3.6, 1500, 1800, 0);
    coins(c, x, y, 34, 900);
    fxSparks(c.g, x, y, 24, c.anim, 1500, c.u * 6, ["#ffffff", "#ffd24a"]);
    rings(c, x, y, "#ffd24a", 3, c.u * 8, 1500);
  };
  MEVFX["goblin#s"] = function (c) {
    fxFlash(c.g, c.x, c.y, c.u * 4, c.anim, 0, "#ffe08a", 600);
    rays(c, c.x, c.y, "#ffd24a", 14, c.u * 8, 0);
    coins(c, c.x, c.y, 48, 100);
    rings(c, c.x, c.y, "#ffd24a", 3, c.u * 7, 200);
  };
  MEVFX.boss = function (c) {
    dim(c, "#12001c", 0.66, 3800);
    rays(c, c.x, c.y, "#a53bd6", 18, c.u * 15, 800);
    for (var i = 0; i < 9; i++) {
      var a = (i / 9) * 6.2832,
        d = "M" + c.x + " " + c.y;
      for (var k = 1; k <= 5; k++) d += "L" + (c.x + Math.cos(a) * c.u * 1.3 * k + rnd(-c.u, c.u) * 0.6).toFixed(1) + " " + (c.y + Math.sin(a) * c.u * 1.3 * k + rnd(-c.u, c.u) * 0.6).toFixed(1);
      var cr = mfx(c.g, "path", { d: d, fill: "none", stroke: "#e25cff", "stroke-width": c.u * 0.24, pathLength: 100, "stroke-dasharray": 100, "stroke-dashoffset": 100 });
      c.anim(cr, [{ strokeDashoffset: 100, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, offset: 0.35 }, { strokeDashoffset: 0, opacity: 0 }], { duration: 2400, delay: 300 + i * 40 });
    }
    var v = mfx(c.g, "ellipse", { cx: c.x, cy: c.y, rx: c.u * 3, ry: c.u * 1.4, fill: "#050008", opacity: 0 });
    c.anim(v, [{ opacity: 0, transform: "scale(.1)" }, { opacity: 0.95, transform: "scale(1)", offset: 0.3 }, { opacity: 0.9, offset: 0.75 }, { opacity: 0 }], { duration: 3000, delay: 300 });
    fly(c, "\uD83D\uDC51", c.x, c.y + c.u, c.x, c.y - c.u * 2.5, c.u * 5, 1000, 2400, 0);
    rings(c, c.x, c.y, "#e25cff", 4, c.u * 11, 1300);
    shake(12, 1300, 900);
  };
  function meteor(c, x, y, dl, size) {
    fly(c, "\u2604\uFE0F", x + c.u * 9, y - c.u * 11, x, y, c.u * (size || 2.4), dl, 800, -20);
    fxFlash(c.g, x, y, c.u * 2.6, c.anim, dl + 760, "#ffd27a", 500);
    fxRing(c.g, x, y, c.u * 0.5, c.u * 4, c.anim, dl + 780, "#ff7a1a", 4, 800);
    fxSparks(c.g, x, y, 10, c.anim, dl + 780, c.u * 4, ["#fff3b0", "#ffb02e", "#ff5a1a"]);
  }
  MEVFX.sky = function (c) {
    dim(c, "#3a0a00", 0.55, 3800);
    banner(c, "\u2604\uFE0F", "#ff6b3a");
    for (var i = 0; i < 16; i++) meteor(c, rnd(c.cx - c.W * 0.4, c.cx + c.W * 0.4), rnd(c.cy - c.H * 0.35, c.cy + c.H * 0.35), 300 + i * 150, rnd(1.4, 2.4));
    shake(6, 1800, 1100);
  };
  MEVFX["sky#s"] = function (c) {
    dim(c, "#3a0a00", 0.45, 2400);
    for (var i = 0; i < 7; i++) meteor(c, c.x + rnd(-c.u, c.u), c.y + rnd(-c.u, c.u), i * 150, i === 6 ? 3.6 : 2);
    rings(c, c.x, c.y, "#ffb02e", 3, c.u * 7, 1500);
    shake(10, 700, 900);
  };
  MEVFX.hoard = function (c) {
    dim(c, "#001c2e", 0.55);
    rays(c, c.x, c.y - c.u, "#6fffe0", 14, c.u * 12, 700);
    for (var k = 0; k < 4; k++) rings(c, c.x, c.y, "#6fd0ff", 2, c.u * (5 + k), k * 330);
    for (var i = 0; i < 26; i++) {
      var x = c.x + rnd(-c.u * 3, c.u * 3),
        b = mfx(c.g, "circle", { cx: x, cy: c.y + c.u * 3, r: rnd(c.u * 0.12, c.u * 0.45), fill: "none", stroke: "#cdf4ff", "stroke-width": 1.5, opacity: 0 });
      c.anim(b, [{ opacity: 0, transform: "translate(0,0)" }, { opacity: 0.9, offset: 0.3 }, { opacity: 0, transform: "translate(" + rnd(-c.u, c.u) + "px," + -rnd(c.u * 4, c.u * 8) + "px)" }], { duration: rnd(1200, 2000), delay: rnd(0, 1400) });
    }
    fly(c, "\uD83D\uDCB0", c.x, c.y + c.u * 4, c.x, c.y - c.u, c.u * 3.6, 700, 2400, 0);
    fly(c, "\uD83D\uDC8E", c.x - c.u * 0.5, c.y, c.x - c.u * 3, c.y - c.u * 3, c.u * 1.6, 1500, 1500, -90);
    fly(c, "\uD83D\uDC51", c.x + c.u * 0.5, c.y, c.x + c.u * 3, c.y - c.u * 3, c.u * 1.6, 1650, 1500, 90);
    coins(c, c.x, c.y - c.u, 20, 1500);
  };
})();
