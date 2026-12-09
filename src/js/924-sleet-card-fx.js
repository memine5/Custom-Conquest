/* ===== Sleet card effects: map burst when a Sleet card is played + Codex preview clips for the Sleet cards without one ===== */
var SLTC2 = "#5fb3b3",
  SLTI2 = "#eaf8ff",
  SLTD2 = "#7ac0d2";
DFX.sleet = { c: [SLTC2, SLTI2, SLTD2] };
/* map: a dark ink ring spreads, small eyes blink open and tentacle tips curl up */
function sleetMapBurst(g, x, y, anim) {
  try {
    var T = pfxTop();
    if (T && g.parentNode !== T) T.appendChild(g);
  } catch (e) {}
  var fr = mfx(g, "circle", { cx: x, cy: y, r: 12, fill: "rgba(10,40,34,.35)", stroke: SLTC2, "stroke-width": 2, opacity: 0 });
  fr.style.transformBox = "fill-box";
  fr.style.transformOrigin = "50% 50%";
  anim(fr, [{ opacity: 0.9, transform: "scale(.3)" }, { opacity: 0.7, transform: "scale(1.8)", offset: 0.5 }, { opacity: 0, transform: "scale(2.4)" }], { duration: 1400, easing: "ease-out" });
  for (var i = 0; i < 6; i++) {
    var a = rnd(0, 6.2832),
      d = rnd(14, 32),
      ex = x + Math.cos(a) * d,
      ey = y + Math.sin(a) * d * 0.7,
      e = mfx(g, "g", { opacity: 0 });
    mfx(e, "path", { d: "M" + (ex - 5) + " " + ey + "Q" + ex + " " + (ey - 4) + " " + (ex + 5) + " " + ey + "Q" + ex + " " + (ey + 4) + " " + (ex - 5) + " " + ey + "Z", fill: "#0a1612", stroke: SLTC2, "stroke-width": 0.9 });
    mfx(e, "ellipse", { cx: ex, cy: ey, rx: 0.9, ry: 2.5, fill: "#8ff0d0" });
    anim(e, [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0.1, offset: 0.34 }, { opacity: 1, offset: 0.46 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1500, delay: 60 + i * 70 });
  }
  for (var j = 0; j < 3; j++) {
    var tx = x + (j - 1) * 14,
      t = mfx(g, "path", { d: "M" + tx + " " + (y + 12) + " q4 -8 0 -14 q-4 -6 1 -12", fill: "none", stroke: "#2a6a52", "stroke-width": 3, "stroke-linecap": "round", opacity: 0 });
    anim(t, [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "translateY(0)", offset: 0.4 }, { opacity: 0, transform: "translateY(6px)" }], { duration: 1500, delay: 150 + j * 120, easing: "ease-out" });
  }
}
/* Codex previews */
(function () {
  var B = PV_BLUE,
    R = PV_RED,
    A = PV_C.A,
    Bc = PV_C.B,
    C = PV_C.C,
    SEA = "#2a5a7a",
    ALL = { A: B, B: B, C: B },
    TWO = { A: B, B: B, C: R },
    LSL = { A: B, B: SEA, C: B };
  function tk(S, p, ic, lb, col) {
    var t = pvTok(S, p[0], p[1] + 6, ic, lb || "", col || B);
    S.tmp.push(t);
    t.style.transformBox = "fill-box";
    t.style.transformOrigin = "center";
    return t;
  }
  function label(g, x, y, txt, col, dl) {
    var t = el("text", { x: x, y: y, "text-anchor": "middle", style: "font:800 8px system-ui;fill:" + col + ";stroke:#000;stroke-width:2px;paint-order:stroke" }, g);
    t.textContent = txt;
    t.animate([{ opacity: 0 }, { opacity: 0, offset: dl / 3200 }, { opacity: 1 }], { duration: 3200, fill: "both" });
  }
  function hit(g, p, dl) {
    var h = el("text", { x: p[0], y: p[1] - 8, "text-anchor": "middle", style: "font-size:11px" }, g);
    h.textContent = "💥";
    h.style.transformBox = "fill-box";
    h.style.transformOrigin = "center";
    h.animate([{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, transform: "scale(1.2)", offset: 0.4 }, { opacity: 0, transform: "scale(1)" }], { duration: 800, delay: dl, fill: "both" });
  }
  function fade(t, from, to, dl, dur) {
    t.animate([{ opacity: from }, { opacity: to }], { duration: dur || 500, delay: dl, fill: "both" });
  }
  /* an ice slab over a space: pale wash, white outline, a snowflake */
  function slab(g, k, dl, keep) {
    var s = el("path", { d: PV_SH[k], fill: "#cdeffa", "fill-opacity": 0.55, stroke: SLTI2, "stroke-width": 2.4, "stroke-linejoin": "round" }, g);
    s.animate([{ opacity: 0 }, { opacity: 1 }, { opacity: keep ? 1 : 0 }], { duration: 1600, delay: dl, fill: "both" });
    var f = el("text", { x: PV_C[k][0], y: PV_C[k][1] + 6, "text-anchor": "middle", style: "font-size:16px;fill:#fff" }, g);
    f.textContent = "❄";
    f.animate([{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, transform: "scale(1)", offset: 0.5 }, { opacity: keep ? 1 : 0, transform: "scale(1)" }], { duration: 1600, delay: dl + 200, fill: "both" });
    f.style.transformBox = "fill-box";
    f.style.transformOrigin = "center";
    return s;
  }
  function wall(g, x, dl, hp) {
    var w = el("rect", { x: x - 3, y: 30, width: 6, height: 62, rx: 2, fill: "#cdeffa", "fill-opacity": 0.8, stroke: SLTI2, "stroke-width": 1.4 }, g);
    w.animate([{ opacity: 0, transform: "scaleY(.1)" }, { opacity: 1, transform: "scaleY(1)" }], { duration: 700, delay: dl, fill: "both" });
    w.style.transformBox = "fill-box";
    w.style.transformOrigin = "50% 100%";
    if (hp) label(g, x, 26, hp + " HP", SLTI2, dl + 500);
    return w;
  }
  function shards(g, p, dl, n) {
    for (var i = 0; i < (n || 10); i++) {
      var a = rnd(0, 6.2832),
        d = rnd(14, 36),
        s = el("path", { d: "M0 -5 L3 0 L0 5 L-3 0 Z", fill: pk([SLTI2, SLTD2]), opacity: 0 }, g);
      s.animate([{ transform: "translate(" + p[0] + "px," + p[1] + "px) scale(.3)", opacity: 1 }, { transform: "translate(" + (p[0] + Math.cos(a) * d).toFixed(0) + "px," + (p[1] + Math.sin(a) * d).toFixed(0) + "px) rotate(" + rnd(-120, 120).toFixed(0) + "deg)", opacity: 0 }], { duration: rnd(800, 1200), delay: dl + i * 30, fill: "both", easing: "ease-out" });
    }
  }
  function tentacle(g, x, y, dl, flip) {
    var t = el("path", { d: "M" + x + " " + (y + 18) + " q" + (flip ? -10 : 10) + " -10 0 -20 q" + (flip ? 8 : -8) + " -8 2 -16", fill: "none", stroke: "#2f6b5c", "stroke-width": 4, "stroke-linecap": "round", opacity: 0 }, g);
    t.animate([{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none", offset: 0.4 }, { opacity: 1, transform: "none" }], { duration: 1400, delay: dl, fill: "both" });
    return t;
  }
  /* a slit eye that blinks open at a point */
  function eye(g, x, y, sc, dl) {
    var e = el("g", { opacity: 0 }, g);
    el("path", { d: "M" + (x - 6 * sc) + " " + y + "Q" + x + " " + (y - 5 * sc) + " " + (x + 6 * sc) + " " + y + "Q" + x + " " + (y + 5 * sc) + " " + (x - 6 * sc) + " " + y + "Z", fill: "#0a1612", stroke: "#8ff0d0", "stroke-width": 1 }, e);
    el("ellipse", { cx: x, cy: y, rx: 1 * sc, ry: 3.2 * sc, fill: "#8ff0d0" }, e);
    e.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0.1, offset: 0.34 }, { opacity: 1, offset: 0.46 }, { opacity: 1 }], { duration: 1400, delay: dl, fill: "both" });
    return e;
  }
  function pv(id, o) {
    PREVS["sleet-" + id] = o;
  }
  pv("rime-of-r-lyeh", {
    cells: LSL,
    cap: "A",
    toks: { A: [["⚔️", "2×"]] },
    run: function (S) {
      var g = pvG(S);
      slab(g, "B", 100, 1);
      pvMove(S, S.tok.A[0], [A[0], A[1] + 4], [C[0] - 36, C[1] + 4], 1700, 1000);
      return 3400;
    },
    cap2: "A sea space freezes over, and land units cross it and can stop on it.",
  });
  pv("ice-wall", {
    cells: TWO,
    cap: "A",
    toks: { B: [["👹", "3×"]] },
    run: function (S) {
      var g = pvG(S),
        x = (Bc[0] + C[0]) / 2 + 2;
      wall(g, x, 200, 5);
      pvMove(S, S.tok.B[0], [Bc[0], Bc[1] + 4], [x - 12, Bc[1] + 4], 700, 1100);
      hit(g, [x, 60], 1800);
      shards(g, [x, 60], 1850, 6);
      return 3400;
    },
    cap2: "An ice wall with 10 HP runs along the border, and enemies must smash it to cross.",
  });
  pv("tentacle-snare", {
    cells: { A: B, B: SEA, C: R },
    cap: "A",
    toks: { C: [["👹", "2×"]] },
    run: function (S) {
      var g = pvG(S);
      pvMove(S, S.tok.C[0], [C[0], C[1] + 4], [Bc[0] + 4, Bc[1] + 4], 700, 400);
      tentacle(g, Bc[0] - 10, Bc[1] + 14, 1100, 0);
      tentacle(g, Bc[0] + 8, Bc[1] + 14, 1250, 1);
      var t = S.tok.C[0];
      t.animate([{ transform: "translate(" + (Bc[0] + 4 - C[0]) + "px,0)" }, { transform: "translate(" + (A[0] + 20 - C[0]) + "px,0)" }], { duration: 700, delay: 1700, fill: "forwards", easing: "ease-in-out" });
      return 3400;
    },
    cap2: "Hidden tentacles snatch the unit that steps here and drag it to another space.",
  });
  pv("iceberg", {
    cells: { A: B, B: SEA, C: SEA },
    cap: "A",
    toks: { C: [["🚢", "2×"]] },
    run: function (S) {
      var g = pvG(S);
      pvMove(S, S.tok.C[0], [C[0], C[1] + 4], [Bc[0] + 18, Bc[1] + 4], 800, 400);
      var sp = el("path", { d: "M" + (Bc[0] - 9) + " " + (Bc[1] + 14) + "L" + (Bc[0] - 5) + " " + (Bc[1] - 2) + "L" + (Bc[0] - 1) + " " + (Bc[1] - 10) + "L" + (Bc[0] + 3) + " " + (Bc[1] - 20) + "L" + (Bc[0] + 7) + " " + (Bc[1] - 8) + "L" + (Bc[0] + 11) + " " + (Bc[1] + 14) + "Z", fill: "#0f1f1b", stroke: "#8ff0d0", "stroke-width": 1.2, opacity: 0 }, g);
      sp.style.transformBox = "fill-box";
      sp.style.transformOrigin = "50% 100%";
      sp.animate([{ opacity: 0, transform: "translateY(14px) scaleY(.2)" }, { opacity: 0, transform: "translateY(14px) scaleY(.2)", offset: 0.4 }, { opacity: 1, transform: "none" }], { duration: 1800, fill: "both" });
      eye(g, Bc[0] + 2, Bc[1] - 4, 1, 1500);
      eye(g, Bc[0] - 16, Bc[1] + 4, 0.8, 1700);
      eye(g, Bc[0] + 20, Bc[1] - 8, 0.8, 1800);
      tentacle(g, Bc[0] - 18, Bc[1] + 12, 1500, 0);
      tentacle(g, Bc[0] + 22, Bc[1] + 12, 1650, 1);
      label(g, Bc[0] + 10, 26, "Frozen", "#8ff0d0", 1500);
      return 3400;
    },
    cap2: "A sunken spire rises under enemy units, and eyes and tentacles hold them in place. They are Frozen.",
  });
  pv("frozen-gaze", {
    cells: TWO,
    cap: "A",
    toks: { B: [["👹", "3×"]] },
    run: function (S) {
      var g = pvG(S),
        t = S.tok.B[0],
        ov = el("circle", { cx: Bc[0] - 9, cy: Bc[1] + 6, r: 18, fill: "rgba(4,22,18,.55)", stroke: "#8ff0d0", "stroke-width": 1.4, opacity: 0 }, g);
      ov.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: 600, fill: "both" });
      eye(g, Bc[0] - 9, Bc[1] - 16, 2, 200);
      for (var i = 0; i < 6; i++) {
        var a = (i / 6) * 6.2832;
        eye(g, Bc[0] - 9 + Math.cos(a) * 24, Bc[1] + 6 + Math.sin(a) * 17, 0.7, 700 + i * 110);
      }
      tentacle(g, Bc[0] - 20, Bc[1] + 16, 1100, 0);
      tentacle(g, Bc[0] + 2, Bc[1] + 16, 1250, 1);
      pvMove(S, t, [Bc[0], Bc[1] + 4], [C[0] - 20, C[1] + 4], 800, 1900);
      t.animate([{ transform: "translate(0,0)" }, { transform: "translate(0,0)" }], { duration: 1 });
      return 3400;
    },
    cap2: "A thousand eyes open over a group and tentacles hold it still. It is Frozen.",
  });
  pv("whispering-blizzard", {
    cells: ALL,
    cap: "A",
    toks: { A: [["⚔️", "2×"]] },
    run: function (S) {
      var g = pvG(S);
      for (var i = 0; i < 12; i++) {
        var f = el("circle", { cx: Bc[0] + rnd(-34, 34), cy: 24, r: rnd(1.4, 2.4), fill: i % 2 ? "#8ff0d0" : "#1d4a40", opacity: 0 }, g);
        f.animate([{ transform: "translate(0,0)", opacity: 0 }, { opacity: 0.9, offset: 0.2 }, { transform: "translate(" + rnd(-12, 12).toFixed(0) + "px," + rnd(60, 80).toFixed(0) + "px)", opacity: 0 }], { duration: rnd(1200, 1800), delay: i * 130, fill: "both" });
      }
      eye(g, Bc[0] - 16, 46, 1, 500);
      eye(g, Bc[0] + 14, 66, 1, 900);
      tentacle(g, Bc[0] - 26, 92, 700, 0);
      tentacle(g, Bc[0] + 26, 92, 900, 1);
      pvMove(S, S.tok.A[0], [A[0], A[1] + 4], [Bc[0] - 6, Bc[1] + 4], 1900, 400);
      label(g, Bc[0], 98, "+1 move to enter", "#8ff0d0", 900);
      return 3400;
    },
    cap2: "A whispering tide slows everyone: entering or leaving the region costs 1 extra move.",
  });
  pv("snowglobe", {
    cells: ALL,
    cap: "A",
    toks: { C: [["👹", "2×"]] },
    run: function (S) {
      var g = pvG(S),
        d = el("ellipse", { cx: Bc[0], cy: Bc[1] + 2, rx: 26, ry: 26, fill: "#bfe9f2", "fill-opacity": 0.45, stroke: SLTI2, "stroke-width": 2.4, opacity: 0 }, g);
      d.animate([{ opacity: 0, transform: "scale(.2)" }, { opacity: 1, transform: "scale(1)" }], { duration: 900, delay: 100, fill: "both" });
      d.style.transformBox = "fill-box";
      d.style.transformOrigin = "center";
      label(g, Bc[0], 22, "15 HP", SLTI2, 700);
      pvMove(S, S.tok.C[0], [C[0], C[1] + 4], [Bc[0] + 18, Bc[1] + 4], 700, 1200);
      shards(g, [Bc[0] + 26, Bc[1]], 1900, 5);
      return 3400;
    },
    cap2: "An ice dome shields a space and soaks up damaging effects.",
  });
  pv("shatter", {
    cells: TWO,
    cap: "A",
    toks: { C: [["👹", "2×"]] },
    run: function (S) {
      var g = pvG(S),
        x = (Bc[0] + C[0]) / 2 + 2,
        w = wall(g, x, 0, 0);
      fade(w, 1, 1, 0, 1);
      w.animate([{ opacity: 1 }, { opacity: 1, offset: 0.99 }, { opacity: 0 }], { duration: 1200, delay: 800, fill: "both" });
      shards(g, [x, 60], 1900, 14);
      shards(g, [x, 45], 1950, 8);
      hit(g, C, 2000);
      hit(g, Bc, 2100);
      return 3600;
    },
    cap2: "Your ice wall explodes into shards and hits the enemy groups around it.",
  });
  pv("defrost", {
    cells: LSL,
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S),
        s = slab(g, "B", 0, 1);
      s.animate([{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }], { duration: 3000, fill: "both" });
      for (var i = 0; i < 7; i++) {
        var d = el("path", { d: "M0 -4 Q3 0 0 4 Q-3 0 0 -4Z", fill: "#9fe0ff", opacity: 0, transform: "translate(" + (Bc[0] + rnd(-20, 20)).toFixed(0) + " " + (Bc[1] + rnd(-6, 12)).toFixed(0) + ")" }, g);
        d.animate([{ opacity: 0 }, { opacity: 0.9, offset: 0.3 }, { opacity: 0, transform: d.getAttribute("transform") + " translateY(14px)" }], { duration: 900, delay: 1400 + i * 180, fill: "both" });
      }
      return 3400;
    },
    cap2: "The ice melts back into open sea after one turn.",
  });
  pv("gift-of-the-deep", {
    cells: LSL,
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      for (var i = 0; i < 4; i++) {
        var c = el("circle", { cx: Bc[0] + (i - 1.5) * 9, cy: Bc[1] + 10, r: 3.6, fill: "#f1c40f", stroke: "#9a7d0a", "stroke-width": 1, opacity: 0 }, g);
        c.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "translateY(-10px)", offset: 0.4 }, { opacity: 0, transform: "translateY(-32px)" }], { duration: 1500, delay: 300 + i * 200, fill: "both", easing: "ease-out" });
        var b = el("circle", { cx: Bc[0] + rnd(-16, 16), cy: Bc[1] + 14, r: rnd(1.5, 3), fill: "none", stroke: "#bff", "stroke-width": 1, opacity: 0 }, g);
        b.animate([{ opacity: 0, transform: "translateY(0)" }, { opacity: 0.8, offset: 0.2 }, { opacity: 0, transform: "translateY(-30px)" }], { duration: 1500, delay: 200 + i * 150, fill: "both" });
      }
      label(g, Bc[0], 22, "+1g per sea space", "#f1c40f", 600);
      return 3400;
    },
    cap2: "The deep gives up its treasure: 1g for every sea space you control, up to 10g.",
  });
  pv("trawl", {
    cells: ALL,
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S),
        net = el("path", { d: "M" + (A[0] - 14) + " 34 q" + 14 + " 40 28 0 M" + (A[0] - 10) + " 40 l20 0 M" + (A[0] - 7) + " 48 l14 0", fill: "none", stroke: "#cfe", "stroke-width": 1.6, opacity: 0 }, g);
      net.animate([{ opacity: 0, transform: "translateY(-20px)" }, { opacity: 1, transform: "none", offset: 0.4 }, { opacity: 0.4, transform: "translateY(-6px)" }], { duration: 1500, fill: "both" });
      var a = tk(S, [A[0] + 4, A[1] - 2], "🃏", "", B),
        b = tk(S, [A[0] + 4, A[1] - 2], "🐙", "", SLTC2);
      a.animate([{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }], { duration: 700, delay: 900, fill: "both" });
      b.animate([{ opacity: 0, transform: "translateY(16px)" }, { opacity: 0, transform: "translateY(16px)", offset: 0.4 }, { opacity: 1, transform: "translateX(24px)" }], { duration: 1700, delay: 1000, fill: "both" });
      return 3400;
    },
    cap2: "A net of tentacles hauls up your draw: 2 Event cards or 1 Treasure card.",
  });
  pv("deep-ones-landing", {
    cells: LSL,
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      tentacle(g, Bc[0] - 12, Bc[1] + 20, 200, 0);
      tentacle(g, Bc[0] + 12, Bc[1] + 20, 350, 1);
      [A, C].forEach(function (p, i) {
        var t = tk(S, [p[0], p[1] - 2], "🗡️", "1×", B);
        t.animate([{ opacity: 0, transform: "translateY(18px) scale(.4)" }, { opacity: 1, transform: "none" }], { duration: 700, delay: 900 + i * 300, fill: "both" });
      });
      return 3400;
    },
    cap2: "Foot Soldiers climb out of the surf onto every shore next to your sea.",
  });
  pv("spreading-madness", {
    cells: TWO,
    cap: "A",
    toks: { B: [["⚔️", "2×"]], C: [["👹", "3×"]] },
    run: function (S) {
      var g = pvG(S);
      tentacle(g, C[0] - 12, C[1] + 22, 300, 0);
      tentacle(g, C[0] + 10, C[1] + 22, 450, 1);
      var e = el("text", { x: C[0], y: C[1] - 18, "text-anchor": "middle", style: "font-size:12px" }, g);
      e.textContent = "🌀";
      e.animate([{ opacity: 0, transform: "rotate(0)" }, { opacity: 1, transform: "rotate(360deg)" }], { duration: 2000, delay: 600, fill: "both" });
      hit(g, C, 1400);
      hit(g, [C[0] + 12, C[1] + 6], 1600);
      return 3400;
    },
    cap2: "Madness seeps up from the deep and the enemies in your battle roll one die tier lower.",
  });
})();
window.RealmSleetFx2 = { sleetMapBurst: sleetMapBurst, PREVS: PREVS, pvTok: pvTok };
