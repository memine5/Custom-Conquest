/* ===== Spark Codex previews: an animated clip for every Spark card (the map burst already lives in 917) ===== */
(function () {
  var B = PV_BLUE,
    R = PV_RED,
    A = PV_C.A,
    Bc = PV_C.B,
    C = PV_C.C,
    ALL = { A: B, B: B, C: B },
    TWO = { A: B, B: B, C: R },
    CAP = { A: B, B: R, C: R };
  function tk(S, p, ic, lb, col) {
    var t = pvTok(S, p[0], p[1] + 6, ic, lb || "", col || B);
    S.tmp.push(t);
    t.style.transformBox = "fill-box";
    t.style.transformOrigin = "center";
    return t;
  }
  /* a flame that swells up, flickers for a while and shrinks (keep=1 leaves it burning) */
  function flame(g, x, y, s, dl, dur, keep) {
    var h = el("g", { transform: "translate(" + x + " " + y + ") scale(" + s + ")" }, g),
      f = spFlameSvg(h, 0, 0, 1),
      parts = [f, f.nextSibling];
    parts.forEach(function (e) {
      e.style.transformBox = "fill-box";
      e.style.transformOrigin = "50% 100%";
      e.animate(
        [
          { transform: "scale(.1)", opacity: 0 },
          { transform: "scale(1)", opacity: 1, offset: 0.25 },
          { transform: "scale(.9,1.2)", opacity: 1, offset: 0.55 },
          { transform: "scale(1.05,.95)", opacity: 1, offset: 0.8 },
          { transform: keep ? "scale(1)" : "scale(.2,.3)", opacity: keep ? 1 : 0 },
        ],
        { duration: dur || 1400, delay: dl || 0, fill: "both" },
      );
    });
    return f;
  }
  function embers(g, p, dl, n) {
    for (var i = 0; i < (n || 7); i++) {
      var e = el("circle", { cx: p[0] + rnd(-10, 10), cy: p[1] + 4, r: rnd(0.9, 1.9), fill: pk(["#ffe08a", "#ffb02e", "#ff7a1a"]), opacity: 0 }, g);
      e.animate([{ transform: "translate(0,0)", opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: "translate(" + rnd(-10, 10).toFixed(0) + "px," + (-rnd(16, 34)).toFixed(0) + "px)", opacity: 0 }], { duration: rnd(900, 1400), delay: dl + rnd(0, 500), fill: "both", easing: "ease-out" });
    }
  }
  /* a burning space: red-orange wash with a few flames */
  function ignite(g, k, dl, keep) {
    var s = el("path", { d: PV_SH[k], fill: "#e2571f", "fill-opacity": 0.35, stroke: "#ff9a2a", "stroke-width": 2, "stroke-linejoin": "round" }, g);
    s.animate([{ opacity: 0 }, { opacity: 1 }, { opacity: keep ? 1 : 0 }], { duration: 1800, delay: dl, fill: "both" });
    var p = PV_C[k];
    flame(g, p[0] - 10, p[1] + 14, 1, dl, 1800, keep);
    flame(g, p[0] + 8, p[1] + 16, 1.3, dl + 150, 1800, keep);
    flame(g, p[0], p[1] + 10, 0.8, dl + 300, 1800, keep);
    embers(g, p, dl + 200, 6);
    return s;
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
  function pv(id, o) {
    PREVS["spark-" + id] = o;
  }
  pv("ignite", {
    cells: ALL,
    cap: "A",
    toks: {},
    run: function (S) {
      ignite(pvG(S), "B", 200, 1);
      return 3200;
    },
    cap2: "An allied space bursts into flame.",
  });
  pv("hurl-torch", {
    cells: TWO,
    cap: "A",
    toks: { B: [["⚔️", "2×"]] },
    run: function (S) {
      var g = pvG(S),
        t = el("text", { x: 0, y: 0, "text-anchor": "middle", style: "font-size:11px" }, g);
      t.textContent = "🔥";
      t.animate([{ transform: "translate(" + Bc[0] + "px," + (Bc[1] - 6) + "px) rotate(0)", opacity: 1 }, { transform: "translate(" + ((Bc[0] + C[0]) / 2) + "px," + (Bc[1] - 40) + "px) rotate(180deg)", opacity: 1, offset: 0.5 }, { transform: "translate(" + C[0] + "px," + (C[1] + 6) + "px) rotate(360deg)", opacity: 1 }], { duration: 900, delay: 300, fill: "both" });
      t.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1, delay: 1200, fill: "forwards" });
      ignite(g, "C", 1200, 1);
      return 3400;
    },
    cap2: "A torch lands in a space next to your unit and sets it alight.",
  });
  pv("wildfire", {
    cells: ALL,
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      ignite(g, "B", 100, 1);
      ignite(g, "A", 1400, 1);
      ignite(g, "C", 1400, 1);
      return 3400;
    },
    cap2: "Fire jumps from an ignited space to every land space next to it.",
  });
  pv("scorched-earth", {
    cells: CAP,
    cap: "A",
    toks: { B: [["👹", "2×"]] },
    run: function (S) {
      var g = pvG(S);
      ignite(g, "B", 0, 1);
      pvMove(S, S.tok.B[0], [Bc[0], Bc[1] + 4], [C[0] - 18, C[1] + 4], 900, 700);
      for (var i = 0; i < 3; i++) {
        var c = el("circle", { cx: Bc[0] + 8 + i * 4, cy: Bc[1] + 4, r: 3.4, fill: "#f1c40f", stroke: "#9a7d0a", "stroke-width": 1, opacity: 0 }, g);
        c.animate([{ opacity: 0, transform: "translate(0,0)" }, { opacity: 1, transform: "translate(" + (A[0] - Bc[0] - 6 - i * 4) + "px,-14px)", offset: 0.5 }, { opacity: 0, transform: "translate(" + (A[0] - Bc[0] - 6 - i * 4) + "px,0)" }], { duration: 1200, delay: 1000 + i * 150, fill: "both" });
      }
      label(g, A[0], 24, "+1g", "#f1c40f", 1100);
      return 3400;
    },
    cap2: "Enemies that move through the scorched region pay you 1g (max 10g in total and from each player).",
  });
  pv("wall-of-fire", {
    cells: TWO,
    cap: "A",
    toks: { C: [["👹", "2×"]] },
    run: function (S) {
      var g = pvG(S),
        x = (Bc[0] + C[0]) / 2 + 2;
      for (var i = 0; i < 6; i++) flame(g, x, 28 + i * 11, 1.1, 150 + i * 120, 2000, 1);
      embers(g, [x, 60], 600, 8);
      pvMove(S, S.tok.C[0], [C[0], C[1] + 4], [x + 10, C[1] + 4], 700, 1100);
      hit(g, [x + 10, C[1] + 4], 1800);
      return 3400;
    },
    cap2: "A wall of fire stands between two spaces, one next to your land, and units entering them take an attack.",
  });
  pv("fireball", {
    cells: CAP,
    cap: "A",
    toks: { B: [["👹", ""]], C: [["👹", ""]] },
    run: function (S) {
      var g = pvG(S),
        f = el("circle", { cx: 0, cy: 0, r: 5, fill: "#ffb02e", stroke: "#ff7a1a", "stroke-width": 2 }, g);
      f.animate([{ transform: "translate(" + (A[0] - 6) + "px," + (A[1] - 30) + "px)" }, { transform: "translate(" + Bc[0] + "px," + (Bc[1] + 4) + "px)" }], { duration: 800, delay: 200, fill: "both", easing: "ease-in" });
      f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1, delay: 1000, fill: "forwards" });
      ignite(g, "B", 1000, 1);
      hit(g, Bc, 1050);
      hit(g, C, 1250);
      var ring = el("circle", { cx: Bc[0], cy: Bc[1] + 4, r: 10, fill: "none", stroke: "#ff9a2a", "stroke-width": 3, opacity: 0 }, g);
      ring.style.transformBox = "fill-box";
      ring.style.transformOrigin = "center";
      ring.animate([{ opacity: 0.9, transform: "scale(.4)" }, { opacity: 0, transform: "scale(4.5)" }], { duration: 900, delay: 1000, fill: "both" });
      return 3400;
    },
    cap2: "A fireball ignites its space and hits it and every space next to it.",
  });
  pv("firestorm", {
    cells: ALL,
    cap: "A",
    toks: { A: [["⚔️", "2×"]], C: [["👹", "2×"]] },
    run: function (S) {
      var g = pvG(S);
      [A, Bc, C].forEach(function (p, j) {
        for (var i = 0; i < 4; i++) flame(g, p[0] + (i - 1.5) * 9, p[1] + 16, 0.8, 100 + j * 150 + i * 90, 2400, 1);
      });
      pvMove(S, S.tok.A[0], [A[0], A[1] + 4], [Bc[0] - 8, Bc[1] + 4], 800, 800);
      pvMove(S, S.tok.C[0], [C[0], C[1] + 4], [Bc[0] + 18, Bc[1] + 4], 800, 800);
      hit(g, [Bc[0] - 8, Bc[1] + 4], 1700);
      hit(g, [Bc[0] + 18, Bc[1] + 4], 1800);
      return 3400;
    },
    cap2: "A firestorm rages over a region and burns every unit that moves inside it.",
  });
  pv("ember-trap", {
    cells: TWO,
    cap: "A",
    toks: { A: [["⚔️", "2×"]], C: [["👹", "2×"]] },
    run: function (S) {
      var g = pvG(S),
        tr = el("text", { x: Bc[0], y: Bc[1] + 8, "text-anchor": "middle", style: "font-size:11px" }, g);
      tr.textContent = "🔥";
      tr.animate([{ opacity: 0.35 }, { opacity: 0.35, offset: 0.4 }, { opacity: 0, offset: 0.5 }, { opacity: 0 }], { duration: 3000, fill: "both" });
      pvMove(S, S.tok.C[0], [C[0], C[1] + 4], [Bc[0] + 4, Bc[1] + 4], 800, 400);
      ignite(g, "B", 1300, 1);
      return 3400;
    },
    cap2: "A hidden trap goes off: enemies stop dead and the space ignites.",
  });
  pv("volcanic-fumes", {
    cells: ALL,
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      [A, C].forEach(function (p, j) {
        for (var i = 0; i < 4; i++) {
          var c = el("circle", { cx: p[0] + rnd(-10, 10), cy: p[1] + 10, r: rnd(4, 7), fill: "#8a8a52", opacity: 0 }, g);
          c.animate([{ opacity: 0, transform: "translateY(0)" }, { opacity: 0.5, transform: "translateY(-8px)", offset: 0.4 }, { opacity: 0, transform: "translateY(-22px)" }], { duration: 1500, delay: i * 200 + j * 100, fill: "both" });
        }
      });
      ignite(g, "B", 1000, 0);
      ignite(g, "A", 1900, 1);
      ignite(g, "C", 1900, 1);
      return 3600;
    },
    cap2: "Two traps wait. When a space next to them ignites, they burst into flame at once.",
  });
  pv("rising-heat", {
    cells: ALL,
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      for (var j = 0; j < 3; j++) {
        var r = el("circle", { cx: Bc[0], cy: Bc[1] + 4, r: 12, fill: "none", stroke: "#ff9a2a", "stroke-width": 2, opacity: 0 }, g);
        r.style.transformBox = "fill-box";
        r.style.transformOrigin = "center";
        r.animate([{ opacity: 0.9, transform: "scale(.4)" }, { opacity: 0, transform: "scale(" + (4 + j) + ")" }], { duration: 1500, delay: 300 + j * 500, fill: "both", easing: "ease-out" });
      }
      label(g, Bc[0], 24, "Storm surge +1", "#ffb02e", 600);
      embers(g, Bc, 200, 9);
      return 3200;
    },
    cap2: "The air shimmers and the storm surge reaches one space further this turn.",
  });
  pv("kindle", {
    cells: ALL,
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      ignite(g, "A", 0, 1);
      ignite(g, "B", 150, 1);
      [A, Bc].forEach(function (p, j) {
        var c = el("circle", { cx: p[0], cy: p[1] + 4, r: 3.4, fill: "#f1c40f", stroke: "#9a7d0a", "stroke-width": 1, opacity: 0 }, g);
        c.animate([{ opacity: 0, transform: "translateY(0)" }, { opacity: 1, transform: "translateY(-14px)", offset: 0.4 }, { opacity: 0, transform: "translateY(-30px)" }], { duration: 1300, delay: 900 + j * 200, fill: "both" });
      });
      for (var i = 0; i < 2; i++) {
        var cd = tk(S, [C[0] - 6 + i * 12, C[1] - 6], "🃏", "", B);
        cd.animate([{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }], { duration: 600, delay: 1500 + i * 250, fill: "both" });
      }
      label(g, Bc[0], 20, "+1g per ignited space", "#f1c40f", 900);
      return 3400;
    },
    cap2: "Every ignited space pays you 1g (max 10g), and you draw 2 Event cards.",
  });
  pv("blaze-of-glory", {
    cells: TWO,
    cap: "A",
    toks: { A: [["🧙", ""]], C: [["👹", "3×"]] },
    run: function (S) {
      var g = pvG(S),
        w = S.tok.A[0];
      pvMove(S, w, [A[0], A[1] + 4], [C[0] - 14, C[1] + 4], 1200, 300);
      var gl = el("circle", { cx: C[0] - 14, cy: C[1] + 4, r: 13, fill: "#ffb02e", opacity: 0 }, g);
      gl.animate([{ opacity: 0 }, { opacity: 0.6, offset: 0.5 }, { opacity: 0 }], { duration: 1200, delay: 300, fill: "both" });
      fade(w, 1, 0, 1700, 150);
      ignite(g, "C", 1700, 0);
      hit(g, C, 1750);
      hit(g, [C[0] - 34, C[1] - 6], 1800);
      hit(g, [C[0] + 30, C[1] + 8], 1850);
      hit(g, [C[0] - 14, C[1] + 4], 1900);
      return 3600;
    },
    cap2: "A Wizard flies in blazing, then explodes when combat starts and deals 5 hits to its space and 2 to each space next to it.",
  });
  pv("smouldering-ruins", {
    cells: CAP,
    cap: "A",
    toks: { A: [["⚔️", "3×"]] },
    run: function (S) {
      var g = pvG(S);
      pvMove(S, S.tok.A[0], [A[0], A[1] + 4], [Bc[0] - 4, Bc[1] + 4], 900, 200);
      var f = el("path", { d: PV_SH.B, fill: "#3a3028", "fill-opacity": 0.6, stroke: "#3a3028", "stroke-width": 2 }, g);
      f.animate([{ opacity: 0 }, { opacity: 0, offset: 0.35 }, { opacity: 1 }], { duration: 1600, fill: "both" });
      ignite(g, "B", 1300, 1);
      return 3400;
    },
    cap2: "Spaces you capture this turn are left smouldering.",
  });
  pv("backflash", {
    cells: { A: B, B: B, C: R },
    cap: "A",
    toks: { C: [["👹", "2×"]] },
    run: function (S) {
      var g = pvG(S);
      ignite(g, "B", 0, 1);
      var bl = el("path", { d: "M" + (Bc[0] + 14) + " " + Bc[1] + " L" + (C[0] - 14) + " " + C[1], stroke: "#ffb02e", "stroke-width": 3, "stroke-linecap": "round", opacity: 0 }, g);
      bl.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0 }], { duration: 700, delay: 1200, fill: "both" });
      hit(g, C, 1400);
      return 3200;
    },
    cap2: "The fire flashes back across the border and hits every enemy space next to it.",
  });
  pv("napalm", {
    cells: TWO,
    cap: "A",
    toks: { B: [["⚔️", "2×"]], C: [["👹", "2×"]] },
    run: function (S) {
      var g = pvG(S);
      var sw = el("text", { x: Bc[0] + 6, y: Bc[1] - 2, "text-anchor": "middle", style: "font-size:10px" }, g);
      sw.textContent = "⚔";
      ignite(g, "C", 700, 1);
      hit(g, C, 1000);
      hit(g, [C[0] + 12, C[1] + 6], 1200);
      var nap = el("path", { d: "M" + (C[0] - 16) + " " + (C[1] + 20) + " q8 -6 16 0 t16 0", fill: "none", stroke: "#ff7a1a", "stroke-width": 3, opacity: 0 }, g);
      nap.animate([{ opacity: 0 }, { opacity: 1, offset: 0.4 }, { opacity: 0.7 }], { duration: 1500, delay: 700, fill: "both" });
      return 3400;
    },
    cap2: "Burning fuel rains on the enemies in your battle: the space ignites and they take 2 hits.",
  });
})();
window.RealmSparkFx2 = { PREVS: PREVS, pvTok: pvTok };
