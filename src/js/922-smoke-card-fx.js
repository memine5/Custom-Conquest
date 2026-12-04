/* ===== Smoke card effects: map burst when a Smoke card is played + Codex preview clips for every Smoke card ===== */
var SMKC2 = "#7b6a9c",
  SMKD = "#2b2438",
  SMKL = "#cbb8ee";
DFX.smoke = { c: [SMKC2, SMKD, SMKL] };
/* map: dark-violet puffs swell and rise from the space, and a pair of eyes blinks in the haze */
function smokeMapBurst(g, x, y, anim) {
  try {
    var T = pfxTop();
    if (T && g.parentNode !== T) T.appendChild(g);
  } catch (e) {}
  for (var i = 0; i < 9; i++) {
    var p = mfx(g, "circle", { cx: x + rnd(-14, 14), cy: y + rnd(-6, 10), r: rnd(7, 13), fill: pk([SMKD, "#3c3150", SMKC2]), opacity: 0 });
    anim(
      p,
      [
        { transform: "translate(0,0) scale(.3)", opacity: 0 },
        { transform: "translate(" + rnd(-6, 6).toFixed(0) + "px," + (-rnd(4, 10)).toFixed(0) + "px) scale(1)", opacity: 0.8, offset: 0.35 },
        { transform: "translate(" + rnd(-18, 18).toFixed(0) + "px," + (-rnd(24, 44)).toFixed(0) + "px) scale(1.8)", opacity: 0 },
      ],
      { duration: rnd(1300, 1900), delay: i * 80, easing: "ease-out" },
    );
  }
  var eg = mfx(g, "g", { opacity: 0 });
  mfx(eg, "ellipse", { cx: x - 6, cy: y - 4, rx: 3, ry: 1.6, fill: "#ffe08a" });
  mfx(eg, "ellipse", { cx: x + 6, cy: y - 4, rx: 3, ry: 1.6, fill: "#ffe08a" });
  anim(eg, [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0.1, offset: 0.3 }, { opacity: 1, offset: 0.4 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: 1500, delay: 300 });
}
/* Codex previews */
(function () {
  var B = PV_BLUE,
    R = PV_RED,
    A = PV_C.A,
    Bc = PV_C.B,
    C = PV_C.C,
    ALL = { A: B, B: B, C: B },
    TWO = { A: B, B: B, C: R };
  function tk(S, p, ic, lb, col, dx) {
    var t = pvTok(S, p[0] + (dx || 0), p[1] + 6, ic, lb || "", col || B);
    S.tmp.push(t);
    t.style.transformBox = "fill-box";
    t.style.transformOrigin = "center";
    return t;
  }
  function puff(g, x, y, r, dl, dur, keep) {
    var p = el("circle", { cx: x, cy: y, r: r, fill: pk([SMKD, "#3c3150", SMKC2]), opacity: 0 }, g);
    p.style.transformBox = "fill-box";
    p.style.transformOrigin = "center";
    p.animate(
      [
        { transform: "scale(.2)", opacity: 0 },
        { transform: "scale(1)", opacity: 0.85, offset: 0.4 },
        { transform: "scale(1.2) translateY(-4px)", opacity: keep ? 0.55 : 0 },
      ],
      { duration: dur || 900, delay: dl || 0, fill: "both", easing: "ease-out" },
    );
    return p;
  }
  function burstAt(g, p, dl, n) {
    for (var i = 0; i < (n || 6); i++) puff(g, p[0] + rnd(-12, 12), p[1] + rnd(-8, 10), rnd(5, 9), dl + i * 50, 900);
  }
  /* a whole space filled with smoke, fading in and staying as a translucent cover */
  function cover(g, k, dl) {
    var s = el("path", { d: PV_SH[k], fill: SMKD, "fill-opacity": 0.82, stroke: SMKC2, "stroke-width": 2, "stroke-linejoin": "round" }, g);
    s.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: dl, fill: "both" });
    burstAt(g, PV_C[k], dl, 5);
    return s;
  }
  function fade(t, from, to, dl, dur) {
    t.animate([{ opacity: from }, { opacity: to }], { duration: dur || 500, delay: dl, fill: "both" });
  }
  function eyes(g, p, dl, col) {
    var e = el("g", {}, g);
    el("ellipse", { cx: p[0] - 6, cy: p[1], rx: 3.2, ry: 1.8, fill: col || "#ffe08a" }, e);
    el("ellipse", { cx: p[0] + 6, cy: p[1], rx: 3.2, ry: 1.8, fill: col || "#ffe08a" }, e);
    e.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0.15, offset: 0.3 }, { opacity: 1, offset: 0.4 }, { opacity: 1 }], { duration: 1200, delay: dl, fill: "both" });
    return e;
  }
  function blade(g, p, dl, ang) {
    var l = el("path", { d: "M-9 0 L9 0", stroke: "#fff", "stroke-width": 2.4, "stroke-linecap": "round", transform: "translate(" + p[0] + " " + p[1] + ") rotate(" + (ang || -35) + ")" }, g);
    l.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0 }], { duration: 420, delay: dl, fill: "both" });
    return l;
  }
  function wind(g, y, dl) {
    for (var i = 0; i < 3; i++) {
      var w = el("path", { d: "M" + (PV_C.A[0] - 6) + " " + (y + i * 7) + " h40", stroke: SMKL, "stroke-width": 1.3, "stroke-linecap": "round", opacity: 0 }, g);
      w.animate([{ transform: "translateX(0)", opacity: 0 }, { opacity: 0.8, offset: 0.3 }, { transform: "translateX(" + (C[0] - A[0] + 10) + "px)", opacity: 0 }], { duration: 1300, delay: dl + i * 160, fill: "both" });
    }
  }
  function slide(t, a, b, dl, dur) {
    pvMove({ fx: null }, t, a, b, dur || 1100, dl);
  }
  function pv(id, o) {
    PREVS["smoke-" + id] = o;
  }
  pv("shroud-of-night", {
    cells: ALL,
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      cover(g, "A", 200);
      cover(g, "B", 600);
      cover(g, "C", 1000);
      return 3000;
    },
    cap2: "Smoke rolls over a whole region you control and covers it.",
  });
  pv("shadow-walk", {
    cells: ALL,
    cap: "A",
    toks: { A: [["🐴", "2×"]] },
    run: function (S) {
      var g = pvG(S);
      cover(g, "B", 100);
      wind(g, 40, 500);
      slide(S.tok.A[0], [A[0], A[1] + 4], [C[0] - 36, C[1] + 4], 1400, 500);
      return 3000;
    },
    cap2: "Units moving through your smoke fly over the ground.",
  });
  pv("night-wind", {
    cells: ALL,
    cap: "A",
    toks: { A: [["🦅", "Fly"]] },
    run: function (S) {
      var g = pvG(S);
      wind(g, 32, 100);
      wind(g, 66, 300);
      slide(S.tok.A[0], [A[0], A[1] + 4], [C[0] - 8, C[1] + 4], 1700, 400);
      var t = el("text", { x: C[0], y: C[1] - 14, "text-anchor": "middle", style: "font:800 9px system-ui;fill:#fff;stroke:#000;stroke-width:2px;paint-order:stroke" }, g);
      t.textContent = "+1 move";
      t.animate([{ opacity: 0 }, { opacity: 0 , offset: 0.55 }, { opacity: 1 }], { duration: 2400, fill: "both" });
      return 3200;
    },
    cap2: "A fresh wind carries your flying units one space further.",
  });
  pv("vanish", {
    cells: ALL,
    cap: "A",
    toks: { B: [["⚔️", "3×"]] },
    run: function (S) {
      var g = pvG(S);
      burstAt(g, Bc, 500, 7);
      fade(S.tok.B[0], 1, 0.25, 700, 700);
      var ring = el("circle", { cx: Bc[0], cy: Bc[1] + 6, r: 12, fill: "none", stroke: SMKL, "stroke-width": 1.5, "stroke-dasharray": "3 3", opacity: 0 }, g);
      ring.animate([{ opacity: 0 }, { opacity: 1, offset: 0.4 }, { opacity: 1 }], { duration: 1600, delay: 900, fill: "both" });
      return 3200;
    },
    cap2: "An allied group melts into the shadows and cannot be seen.",
  });
  pv("backstab", {
    cells: TWO,
    cap: "A",
    toks: { C: [["👹", "2×"]], B: [["🗡️", "3×"]] },
    run: function (S) {
      var g = pvG(S);
      burstAt(g, Bc, 100, 4);
      slide(S.tok.B[0], [Bc[0], Bc[1] + 4], [C[0] - 22, C[1] + 4], 900, 500);
      blade(g, [C[0], C[1] - 2], 1650, -35);
      blade(g, [C[0] + 3, C[1] + 2], 1800, 35);
      var t = el("text", { x: C[0], y: C[1] - 16, "text-anchor": "middle", style: "font:800 8px system-ui;fill:#ff8a3a;stroke:#000;stroke-width:2px;paint-order:stroke" }, g);
      t.textContent = "Rampage";
      t.animate([{ opacity: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1 }], { duration: 2400, fill: "both" });
      return 3200;
    },
    cap2: "Strike from behind and your attackers go on a Rampage.",
  });
  pv("choking-smoke", {
    cells: { A: B, B: R, C: B },
    cap: "A",
    toks: { B: [["👹", "2×"]] },
    run: function (S) {
      var g = pvG(S);
      cover(g, "A", 100);
      slide(S.tok.B[0], [Bc[0], Bc[1] + 4], [A[0] + 22, A[1] + 4], 900, 400);
      var t = el("text", { x: A[0], y: A[1] - 14, "text-anchor": "middle", style: "font:800 9px system-ui;fill:#ff8a7a;stroke:#000;stroke-width:2px;paint-order:stroke" }, g);
      t.textContent = "-1";
      t.animate([{ opacity: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1 }], { duration: 2400, fill: "both" });
      return 3200;
    },
    cap2: "Your capital fills with choking smoke, and enemy attacks in any of your smoke get worse.",
  });
  pv("shadow-step", {
    cells: ALL,
    cap: "A",
    toks: { A: [["⚔️", "2×"]] },
    run: function (S) {
      var g = pvG(S),
        t = S.tok.A[0];
      burstAt(g, A, 300, 5);
      fade(t, 1, 0, 450, 350);
      t.animate([{ transform: "translate(0,0)" }, { transform: "translate(" + (C[0] - A[0]) + "px,0)" }], { duration: 1, delay: 1000, fill: "forwards" });
      burstAt(g, C, 1300, 5);
      fade(t, 0, 0.3, 1400, 500);
      return 3200;
    },
    cap2: "Pick units. Their next move jumps straight to the target, unseen.",
  });
  pv("smoke-bomb", {
    cells: ALL,
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S),
        b = tk(S, Bc, "💣", "", B, 0);
      b.animate([{ transform: "translateY(-40px)", opacity: 0 }, { transform: "none", opacity: 1, offset: 0.6 }, { transform: "none", opacity: 0 }], { duration: 900, fill: "both", easing: "ease-in" });
      cover(g, "B", 800);
      cover(g, "A", 1900);
      cover(g, "C", 1900);
      return 3400;
    },
    cap2: "A bomb covers a space in smoke. The smoke then spreads to the spaces next to it.",
  });
  pv("watching-eyes", {
    cells: TWO,
    cap: "A",
    toks: { A: [["⚔️", "2×"]], C: [["👹", "2×"]] },
    run: function (S) {
      var g = pvG(S);
      eyes(g, [Bc[0], Bc[1] - 2], 300);
      eyes(g, [Bc[0] - 8, Bc[1] + 16], 500);
      eyes(g, [Bc[0] + 10, Bc[1] + 14], 700);
      slide(S.tok.C[0], [C[0], C[1] + 6], [Bc[0] + 24, Bc[1] + 6], 700, 700);
      return 3200;
    },
    cap2: "Unseen eyes watch your units, and enemies cannot move towards them.",
  });
  pv("jumpscare", {
    cells: { A: B, B: B, C: B },
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      cover(g, "B", 100);
      for (var i = 0; i < 5; i++) {
        var t = tk(S, Bc, ["👹", "🐉", "🧙", "🐺", "⚔️"][i], "", R, (i - 2) * 11);
        t.animate([{ opacity: 0, transform: "scale(.2)" }, { opacity: 0, transform: "scale(.2)", offset: 0.4 }, { opacity: 1, transform: "scale(1.2)", offset: 0.6 }, { opacity: 0.85, transform: "scale(1)" }], { duration: 1900, delay: 400 + i * 100, fill: "both" });
      }
      return 3400;
    },
    cap2: "Five illusions leap out of your smoke.",
  });
  pv("assassinate", {
    cells: TWO,
    cap: "A",
    toks: { B: [["🗡️", "3×"]], C: [["👹", "3×"]] },
    run: function (S) {
      var g = pvG(S);
      fade(S.tok.B[0], 0.3, 0.3, 0, 100);
      slide(S.tok.B[0], [Bc[0], Bc[1] + 4], [C[0] - 22, C[1] + 4], 800, 400);
      fade(S.tok.B[0], 0.3, 1, 1300, 200);
      blade(g, [C[0], C[1] - 2], 1500, -35);
      blade(g, [C[0] + 3, C[1] + 2], 1700, 35);
      eyes(g, [C[0], C[1] - 18], 1400, "#c9b3ff");
      return 3200;
    },
    cap2: "Hidden units that start a battle hit for 2 HP, and they see everything in the first combat round.",
  });
  pv("smoke-trail", {
    cells: ALL,
    cap: "A",
    toks: { A: [["🐴", "2×"]] },
    run: function (S) {
      var g = pvG(S);
      slide(S.tok.A[0], [A[0], A[1] + 4], [C[0] - 36, C[1] + 4], 1800, 100);
      cover(g, "A", 700);
      cover(g, "B", 1500);
      return 3200;
    },
    cap2: "Every space you captured is covered in smoke.",
  });
  pv("creeping-shadow", {
    cells: ALL,
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      cover(g, "A", 0);
      for (var i = 0; i < 6; i++) puff(g, A[0] + 28 + i * 8, A[1] + 4 + rnd(-8, 8), 5, 700 + i * 150, 700);
      cover(g, "B", 1700);
      return 3200;
    },
    cap2: "Smoke creeps from your smoke into the next space.",
  });
  pv("cloak-of-shadows", {
    cells: { A: B, B: B, C: B },
    cap: "A",
    toks: { B: [["⚔️", "2×"]] },
    run: function (S) {
      var g = pvG(S);
      cover(g, "B", 100);
      var t = el("text", { x: Bc[0], y: Bc[1] - 14, "text-anchor": "middle", style: "font:800 9px system-ui;fill:#ffd877;stroke:#000;stroke-width:2px;paint-order:stroke" }, g);
      t.textContent = "Training";
      t.animate([{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 1 }], { duration: 2200, fill: "both" });
      var r = el("circle", { cx: Bc[0], cy: Bc[1] + 6, r: 12, fill: "none", stroke: "#ffd877", "stroke-width": 1.6, opacity: 0 }, g);
      r.animate([{ opacity: 0, transform: "scale(.5)" }, { opacity: 1, transform: "scale(1)", offset: 0.5 }, { opacity: 0, transform: "scale(1.6)" }], { duration: 1400, delay: 900, fill: "both" });
      return 3200;
    },
    cap2: "Units fighting inside your smoke gain Training this turn.",
  });
  pv("shadow-leap", {
    cells: ALL,
    cap: "A",
    toks: { A: [["⚔️", "3×"]] },
    run: function (S) {
      var g = pvG(S),
        t = S.tok.A[0];
      cover(g, "A", 0);
      cover(g, "C", 0);
      fade(t, 1, 0, 700, 300);
      t.animate([{ transform: "translate(0,0)" }, { transform: "translate(" + (C[0] - A[0]) + "px,0)" }], { duration: 1, delay: 1100, fill: "forwards" });
      burstAt(g, C, 1300, 4);
      fade(t, 0, 1, 1400, 400);
      return 3200;
    },
    cap2: "Units step into one smoke space and step out of another.",
  });
  pv("thieves-cut", {
    cells: ALL,
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      cover(g, "A", 100);
      cover(g, "B", 300);
      [A, Bc].forEach(function (p, j) {
        for (var i = 0; i < 3; i++) {
          var c = el("circle", { cx: p[0] + (i - 1) * 7, cy: p[1], r: 3.4, fill: "#f1c40f", stroke: "#9a7d0a", "stroke-width": 1, opacity: 0 }, g);
          c.animate([{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "translateY(-12px)", offset: 0.4 }, { opacity: 0, transform: "translateY(-30px)" }], { duration: 1300, delay: 900 + j * 200 + i * 150, fill: "both", easing: "ease-out" });
        }
      });
      var t = el("text", { x: Bc[0], y: 20, "text-anchor": "middle", style: "font:800 10px system-ui;fill:#f1c40f;stroke:#000;stroke-width:2px;paint-order:stroke" }, g);
      t.textContent = "+1g per smoke space";
      t.animate([{ opacity: 0 }, { opacity: 0, offset: 0.5 }, { opacity: 1 }], { duration: 2400, fill: "both" });
      return 3400;
    },
    cap2: "Every smoke space pays you 1g.",
  });
  pv("twin-shadows", {
    cells: ALL,
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S),
        a = tk(S, [A[0] + 10, A[1]], "🃏", "", B, 0),
        b = tk(S, [A[0] + 10, A[1]], "🃏", "", SMKC2, 0);
      b.style.filter = "brightness(.45)";
      a.animate([{ opacity: 0, transform: "translateY(20px)" }, { opacity: 1, transform: "none" }], { duration: 700, fill: "both" });
      b.animate([{ opacity: 0, transform: "translateY(20px)" }, { opacity: 0, transform: "translateY(20px)", offset: 0.4 }, { opacity: 1, transform: "translateX(22px)" }], { duration: 1700, fill: "both", delay: 300 });
      burstAt(g, [A[0] + 32, A[1] + 6], 1200, 4);
      return 3000;
    },
    cap2: "You draw a card, and a shadow copy of it joins your hand.",
  });
})();
window.RealmSmokeFx2 = { smokeMapBurst: smokeMapBurst, PREVS: PREVS, pvTok: pvTok, cardPreview: cardPreview };
