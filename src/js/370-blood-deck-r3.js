/* ===== Blood deck effects (round 3) ===== */
var BEXPL = { "blood-offering": 1, "blood-blood-money": 1 },
  BCOVER = { "blood-boiling-blood": "ally", "blood-blinding-blood": "enemy", "blood-sacrificial-pact": "enemy" };
function pfxTop() {
  var svg = document.getElementById("map");
  if (!svg) return null;
  var g = document.getElementById("pfxt");
  if (!g || g.parentNode !== svg) g = el("g", { id: "pfxt", "pointer-events": "none" }, svg);
  if (g.nextSibling) svg.appendChild(g);
  return g;
}
function bIcon(d) {
  var dd = def(d);
  return (dd && dd.icon) || "🗡️";
}
function explodeFx(x, y, ic, dl) {
  var L = pfxTop();
  if (!L) return;
  var g = mfx(L, "g", {});
  setTimeout(function () {
    g.remove();
  }, 3200 + dl);
  function A(e, kf, o) {
    o.fill = "both";
    o.delay = (o.delay || 0) + dl;
    if (e.animate) e.animate(kf, o);
  }
  var t = mfx(g, "text", { x: x, y: y + 4, "text-anchor": "middle", style: "font-size:13px" }, ic);
  A(
    t,
    [
      { transform: "scale(1) rotate(0)", opacity: 1 },
      { transform: "scale(1.25) rotate(-8deg)", opacity: 1, offset: 0.35 },
      { transform: "scale(1.15) rotate(8deg)", opacity: 1, offset: 0.55 },
      { transform: "scale(1.9)", opacity: 0 },
    ],
    { duration: 420, easing: "ease-in" },
  );
  var fl = mfx(g, "circle", { cx: x, cy: y, r: 4, fill: "#ff4d4d" });
  A(
    fl,
    [
      { transform: "scale(.4)", opacity: 0 },
      { transform: "scale(.4)", opacity: 0, offset: 0.5 },
      { transform: "scale(4)", opacity: 0.8, offset: 0.65 },
      { transform: "scale(6)", opacity: 0 },
    ],
    { duration: 650 },
  );
  var st = mfx(g, "path", { d: blobPath(x, y + 6, 15), fill: "#6e0b10" });
  A(
    st,
    [
      { transform: "scale(.2)", opacity: 0 },
      { transform: "scale(.2)", opacity: 0, offset: 0.15 },
      { transform: "scale(1)", opacity: 0.8, offset: 0.25 },
      { transform: "scale(1)", opacity: 0.75, offset: 0.8 },
      { opacity: 0 },
    ],
    { duration: 3000 },
  );
  for (var i = 0; i < 22; i++) {
    var a = Math.random() * 6.283,
      d = rnd(16, 46),
      r = rnd(1.4, 3.6),
      c = mfx(g, "circle", { cx: x, cy: y, r: r, fill: pk(["#8b0000", "#b0141c", "#c0392b", "#6e0b10"]) });
    A(
      c,
      [
        { transform: "translate(0,0)", opacity: 0 },
        { transform: "translate(0,0)", opacity: 1, offset: 0.12 },
        {
          transform:
            "translate(" + (Math.cos(a) * d).toFixed(1) + "px," + (Math.sin(a) * d * 0.7 - 8).toFixed(1) + "px)",
          opacity: 1,
          offset: 0.45,
        },
        {
          transform:
            "translate(" + (Math.cos(a) * d * 1.1).toFixed(1) + "px," + (Math.sin(a) * d * 0.7 + 4).toFixed(1) + "px)",
          opacity: 0.85,
          offset: 0.6,
        },
        { opacity: 0 },
      ],
      { duration: 1900, delay: rnd(0, 60), easing: "cubic-bezier(.2,.7,.4,1)" },
    );
  }
  for (var j = 0; j < 6; j++) {
    var a2 = Math.random() * 6.283,
      d2 = rnd(14, 34),
      sp = mfx(g, "path", {
        d: blobPath(x + Math.cos(a2) * d2, y + Math.sin(a2) * d2 * 0.7, rnd(3, 6)),
        fill: "#7a0a10",
      });
    A(
      sp,
      [
        { opacity: 0 },
        { opacity: 0, offset: 0.25 },
        { opacity: 0.85, offset: 0.3 },
        { opacity: 0.8, offset: 0.8 },
        { opacity: 0 },
      ],
      { duration: 2800 },
    );
  }
}
function coverFx(n, k, mode, dl) {
  var L = pfxTop();
  if (!L || !tokG) return;
  var x = cells[n].p[0],
    y = cells[n].p[1];
  explodeFx(x, y, bIcon("foot"), dl);
  setTimeout(function () {
    Array.prototype.forEach.call(tokG.querySelectorAll('[data-tok^="' + n + '|"]'), function (t) {
      var o = +t.getAttribute("data-tok").split("|")[1],
        al = o === k || (typeof allied === "function" && allied(o, k));
      if (mode === "ally" ? !al : al) return;
      var tx = +t.getAttribute("data-x"),
        ty = +t.getAttribute("data-y");
      if (!isFinite(tx)) return;
      var g = mfx(L, "g", {});
      setTimeout(function () {
        g.remove();
      }, 3000);
      for (var i = 0; i < 5; i++) {
        var c = mfx(g, "circle", { cx: x, cy: y, r: rnd(1.6, 2.6), fill: "#b0141c" }),
          mx = (tx - x) / 2 + rnd(-6, 6),
          my = (ty - y) / 2 - rnd(14, 24);
        if (c.animate)
          c.animate(
            [
              { transform: "translate(0,0)", opacity: 1 },
              { transform: "translate(" + mx.toFixed(1) + "px," + my.toFixed(1) + "px)", opacity: 1, offset: 0.5 },
              {
                transform:
                  "translate(" + (tx - x + rnd(-5, 5)).toFixed(1) + "px," + (ty - y + rnd(-5, 5)).toFixed(1) + "px)",
                opacity: 1,
                offset: 0.95,
              },
              { opacity: 0 },
            ],
            { duration: 520, delay: i * 40, easing: "ease-in", fill: "both" },
          );
      }
      var sp = mfx(g, "path", { d: blobPath(tx, ty, 9), fill: "#8b0000", "fill-opacity": 0.75 });
      if (sp.animate)
        sp.animate(
          [
            { transform: "scale(.2)", opacity: 0 },
            { transform: "scale(.2)", opacity: 0, offset: 0.18 },
            { transform: "scale(1.15)", opacity: 1, offset: 0.24 },
            { transform: "scale(1)", opacity: 0.9, offset: 0.35 },
            { transform: "scale(1)", opacity: 0.8, offset: 0.8 },
            { opacity: 0 },
          ],
          { duration: 2800, fill: "both" },
        );
      for (var j = 0; j < 2; j++) {
        var dr = mfx(g, "ellipse", { cx: tx + rnd(-5, 5), cy: ty + 6, rx: 1.4, ry: 2.2, fill: "#8b0000" });
        if (dr.animate)
          dr.animate(
            [
              { transform: "translateY(0)", opacity: 0 },
              { transform: "translateY(0)", opacity: 1, offset: 0.3 },
              { transform: "translateY(12px) scaleY(1.6)", opacity: 0 },
            ],
            { duration: 1600, delay: 600 + j * 300, fill: "both" },
          );
      }
    });
  }, dl + 380);
}
function sinkAt(n, defs) {
  var L = pfxTop();
  if (!L) return;
  var x = cells[n].p[0],
    y = cells[n].p[1];
  defs
    .filter(function (d) {
      return d !== "foot";
    })
    .concat(["foot"])
    .slice(0, 3)
    .forEach(function (d, i) {
      var t = mfx(
        L,
        "text",
        { x: x + (i - 1) * 13, y: y + 4, "text-anchor": "middle", style: "font-size:13px" },
        bIcon(d),
      );
      t.style.transformOrigin = "50% 100%";
      if (t.animate)
        t.animate(
          [
            { transform: "translateY(0) scale(1,1)", opacity: 1 },
            { transform: "translateY(8px) scale(1.1,.7)", opacity: 0.9, offset: 0.45 },
            { transform: "translateY(16px) scale(1.3,.1)", opacity: 0 },
          ],
          { duration: 900, delay: i * 120, easing: "ease-in", fill: "both" },
        );
      setTimeout(function () {
        t.remove();
      }, 1200);
    });
}
function riseAt(n, k, want) {
  if (CUTIN) return;
  if (!tokG) return;
  Array.prototype.forEach.call(tokG.querySelectorAll('[data-tok^="' + n + '|"]'), function (t) {
    var pp = t.getAttribute("data-tok").split("|");
    if (k && +pp[1] !== k) return;
    if (want && want !== "*" && pp[2] !== want) return;
    t.style.transformBox = "fill-box";
    t.style.transformOrigin = "50% 100%";
    t.animate(
      [
        { translate: "0 22px", scale: "1 .1", opacity: 0 },
        { translate: "0 22px", scale: "1 .1", opacity: 0, offset: 0.35 },
        { translate: "0 -4px", scale: ".9 1.15", opacity: 1, offset: 0.8 },
        { translate: "0 0", scale: "1 1", opacity: 1 },
      ],
      { duration: 1500, easing: "ease-out" },
    );
  });
}
function bloodSpecial(fx) {
  if (reduceMo() || !G) return false;
  var cid = fx.cid,
    L = polLayer();
  if (!L) return false;
  if (BEXPL[cid]) {
    (fx.at || []).slice(0, 1).forEach(function (n) {
      if (cells[n] && !fogged(n)) explodeFx(cells[n].p[0], cells[n].p[1], bIcon((fx.sac || [])[0] || "foot"), 0);
    });
    return true;
  }
  if (BCOVER[cid]) {
    (fx.at || []).slice(0, 1).forEach(function (n) {
      if (cells[n] && !fogged(n)) coverFx(n, fx.k, BCOVER[cid], 0);
    });
    return true;
  }
  if (cid === "blood-blood-gate" && fx.q) {
    var a = +fx.q.at,
      b = +fx.q.to;
    if (cells[a] && !fogged(a)) explodeFx(cells[a].p[0], cells[a].p[1], bIcon("foot"), 0);
    [
      [a, 0],
      [b, 1],
    ].forEach(function (q) {
      var n = q[0];
      if (!cells[n] || fogged(n)) return;
      var g = mfx(L, "g", {});
      setTimeout(function () {
        g.remove();
      }, 5200);
      var dl = q[1] ? 1500 : 550;
      poolFx(
        g,
        cells[n].p[0],
        cells[n].p[1],
        { cid: "x", at: [], sac: q[1] ? [] : (fx.grp || fx.sac || []).slice(0, 3), k: fx.k },
        function (e, kf, o) {
          o.fill = "both";
          o.delay = (o.delay || 0) + dl;
          if (e.animate) e.animate(kf, o);
        },
        true,
      );
      if (q[1])
        setTimeout(function () {
          riseAt(n, fx.k, "*");
        }, dl + 40);
      else
        setTimeout(function () {
          sinkAt(n, fx.grp || []);
        }, dl);
    });
    return true;
  }
  if (cid === "blood-fresh-meat" && fx.spawn) {
    (fx.at || []).slice(0, 8).forEach(function (n, i) {
      if (!cells[n] || fogged(n)) return;
      var g = mfx(L, "g", {});
      setTimeout(function () {
        g.remove();
      }, 4500);
      poolFx(
        g,
        cells[n].p[0],
        cells[n].p[1],
        { cid: "x", at: [], sac: [], k: 0 },
        function (e, kf, o) {
          o.fill = "both";
          o.delay = (o.delay || 0) + i * 120;
          if (e.animate) e.animate(kf, o);
        },
        true,
      );
      setTimeout(
        function () {
          riseAt(n, 0, "foot");
        },
        40 + i * 120,
      );
    });
    return true;
  }
  return false;
}

/* more Codex previews (blood round 3) */
function pvExplode(S, x, y, ic) {
  var g = pvG(S);
  var t = el("text", { x: x, y: y + 4, "text-anchor": "middle", style: "font-size:11px" }, g);
  t.textContent = ic;
  t.style.transformBox = "fill-box";
  t.style.transformOrigin = "center";
  t.animate(
    [
      { transform: "scale(1)", opacity: 1 },
      { transform: "scale(1.3) rotate(-8deg)", opacity: 1, offset: 0.4 },
      { transform: "scale(2)", opacity: 0 },
    ],
    { duration: 420, delay: 400, fill: "both" },
  );
  var st = el("path", { d: blobPath(x, y + 5, 13), fill: "#6e0b10" }, g);
  st.style.transformBox = "fill-box";
  st.style.transformOrigin = "center";
  st.animate(
    [
      { transform: "scale(.2)", opacity: 0 },
      { transform: "scale(.2)", opacity: 0, offset: 0.2 },
      { transform: "scale(1)", opacity: 0.8, offset: 0.3 },
      { transform: "scale(1)", opacity: 0.75, offset: 0.85 },
      { opacity: 0 },
    ],
    { duration: 3000, fill: "both" },
  );
  for (var i = 0; i < 18; i++) {
    var a = Math.random() * 6.283,
      d = 12 + Math.random() * 28,
      c = el("circle", { cx: x, cy: y, r: 1.2 + Math.random() * 2, fill: ["#8b0000", "#b0141c", "#c0392b"][i % 3] }, g);
    c.animate(
      [
        { transform: "translate(0,0)", opacity: 0 },
        { transform: "translate(0,0)", opacity: 0, offset: 0.2 },
        {
          transform:
            "translate(" + (Math.cos(a) * d).toFixed(1) + "px," + (Math.sin(a) * d * 0.7 - 6).toFixed(1) + "px)",
          opacity: 1,
          offset: 0.5,
        },
        {
          transform:
            "translate(" + (Math.cos(a) * d * 1.1).toFixed(1) + "px," + (Math.sin(a) * d * 0.7 + 4).toFixed(1) + "px)",
          opacity: 0.8,
          offset: 0.65,
        },
        { opacity: 0 },
      ],
      { duration: 2000, fill: "both", easing: "cubic-bezier(.2,.7,.4,1)" },
    );
  }
}
function pvCover(S, x, y, targets) {
  pvExplode(S, x, y, "🗡️");
  var g = el("g", {}, S.svg);
  S.tmp.push(g);
  targets.forEach(function (tp, j) {
    for (var i = 0; i < 4; i++) {
      var c = el("circle", { cx: x, cy: y, r: 1.8, fill: "#b0141c" }, g),
        mx = (tp[0] - x) / 2,
        my = (tp[1] - y) / 2 - 14;
      c.animate(
        [
          { transform: "translate(0,0)", opacity: 0 },
          { transform: "translate(0,0)", opacity: 1, offset: 0.01 },
          { transform: "translate(" + mx + "px," + my + "px)", opacity: 1, offset: 0.5 },
          { transform: "translate(" + (tp[0] - x) + "px," + (tp[1] - y) + "px)", opacity: 1, offset: 0.95 },
          { opacity: 0 },
        ],
        { duration: 520, delay: 800 + i * 40 + j * 60, easing: "ease-in", fill: "both" },
      );
    }
    var sp = el("path", { d: blobPath(tp[0], tp[1], 8), fill: "#8b0000", "fill-opacity": 0.75 }, g);
    sp.style.transformBox = "fill-box";
    sp.style.transformOrigin = "center";
    sp.animate(
      [
        { transform: "scale(.2)", opacity: 0 },
        { transform: "scale(.2)", opacity: 0, offset: 0.4 },
        { transform: "scale(1.15)", opacity: 1, offset: 0.46 },
        { transform: "scale(1)", opacity: 0.85, offset: 0.85 },
        { opacity: 0 },
      ],
      { duration: 3000, fill: "both" },
    );
  });
}
(function () {
  var B = PV_BLUE,
    R = PV_RED,
    ex = { cells: { A: B, B: B, C: B }, cap: "A" };
  PREVS["blood-offering"] = {
    cells: ex.cells,
    cap: "A",
    toks: { B: [["🗡️", ""]] },
    run: function (S) {
      var t = S.tok.B[0];
      setTimeout(function () {
        t.style.opacity = 0;
      }, 500);
      pvExplode(S, PV_C.B[0], PV_C.B[1] + 4, "🗡️");
      var g = pvG(S);
      [0, 1].forEach(function (i) {
        var c = cardG(g, PV_C.B[0], PV_C.B[1], "#c0392b");
        flyArc(c, PV_C.B, [PV_C.B[0] + (i ? 34 : -34), -12], 1300, 700 + i * 220, 30, i ? 340 : -340);
      });
      return 3300;
    },
    cap2: "The sacrifice bursts into blood, and two cards pop out of it.",
  };
  PREVS["blood-blood-money"] = {
    cells: ex.cells,
    cap: "A",
    toks: { B: [["👹", ""]] },
    run: function (S) {
      setTimeout(function () {
        try {
          coinFlight(pvG(S), PV_C.B, PV_C.A, 6, 0);
        } catch (e) {}
      }, 1300);
      var t = S.tok.B[0];
      setTimeout(function () {
        t.style.opacity = 0;
      }, 500);
      pvExplode(S, PV_C.B[0], PV_C.B[1] + 4, "👹");
      return 3300;
    },
    cap2: "The unit bursts into blood, and its worth turns to gold.",
  };
  ["blood-boiling-blood", "blood-blinding-blood", "blood-sacrificial-pact"].forEach(function (id) {
    var en = id !== "blood-boiling-blood";
    PREVS[id] = {
      cells: { A: B, B: B, C: R },
      cap: "A",
      toks: {
        B: [
          ["🗡️", ""],
          [en ? "👹" : "🐴", "2×"],
        ],
      },
      run: function (S) {
        var a = S.tok.B[0];
        setTimeout(function () {
          a.style.opacity = 0;
        }, 500);
        var tp = [PV_C.B[0] + 16, PV_C.B[1] + 4];
        if (en) {
          var e2 = pvTok(S, PV_C.B[0] + 16, PV_C.B[1] + 4, "👹", "2×", R);
          S.tmp.push(e2);
          S.tok.B[1].style.opacity = 0;
        }
        pvCover(S, PV_C.B[0], PV_C.B[1] + 4, [tp]);
        return 3500;
      },
      cap2: en
        ? "A soldier bursts, and blood splashes over the enemy."
        : "A soldier bursts, and blood splashes over your units, driving them into a frenzy.",
    };
  });
  PREVS["blood-blood-gate"] = {
    cells: { A: B, B: B, C: B },
    cap: "A",
    toks: { C: [["🐴", "3×"]] },
    run: function (S) {
      pvExplode(S, PV_C.C[0] - 14, PV_C.C[1] + 4, "🗡️");
      var g = pvG(S);
      var mk1 = function (k, dl, sink) {
        var x = PV_C[k][0],
          y = PV_C[k][1] + 12,
          pl = el(
            "ellipse",
            { cx: x, cy: y, rx: 1, ry: 1, fill: "#5e0910", stroke: "#9b111e", "stroke-width": 1.3 },
            g,
          );
        pl.animate(
          [
            { rx: 1, ry: 1, opacity: 0 },
            { rx: 20, ry: 7, opacity: 0.95, offset: 0.25 },
            { rx: 20, ry: 7, opacity: 0.95, offset: 0.8 },
            { rx: 22, ry: 8, opacity: 0 },
          ],
          { duration: 2800, delay: dl, fill: "both" },
        );
      };
      mk1("C", 0);
      mk1("A", 900);
      var t = S.tok.C[0];
      t.style.transformBox = "fill-box";
      t.style.transformOrigin = "50% 100%";
      t.animate(
        [
          { transform: "translateY(0) scale(1,1)", opacity: 1 },
          { transform: "translateY(0) scale(1,1)", opacity: 1, offset: 0.3 },
          { transform: "translateY(14px) scale(1.2,.1)", opacity: 0 },
        ],
        { duration: 1000, fill: "forwards" },
      );
      var n = pvTok(S, PV_C.A[0] + 14, PV_C.A[1] + 4, "🐴", "3×", B);
      n.style.transformBox = "fill-box";
      n.style.transformOrigin = "50% 100%";
      n.animate(
        [
          { transform: "translateY(16px) scale(1,.1)", opacity: 0 },
          { transform: "translateY(16px) scale(1,.1)", opacity: 0, offset: 0.55 },
          { transform: "translateY(-3px) scale(.9,1.15)", opacity: 1, offset: 0.85 },
          { transform: "none", opacity: 1 },
        ],
        { duration: 2200, fill: "both" },
      );
      S.tmp.push(n);
      return 3800;
    },
    cap2: "A soldier is sacrificed, and the group sinks into the blood and surfaces at your castle.",
  };
  PREVS["blood-fresh-meat"] = {
    cells: ex.cells,
    cap: "A",
    toks: { A: [["🏰", ""]] },
    run: function (S) {
      var g = pvG(S),
        x = PV_C.A[0] + 16,
        y = PV_C.A[1] + 16,
        pl = el("ellipse", { cx: x, cy: y, rx: 1, ry: 1, fill: "#5e0910", stroke: "#9b111e", "stroke-width": 1.3 }, g);
      pl.animate(
        [
          { rx: 1, ry: 1, opacity: 0 },
          { rx: 14, ry: 5, opacity: 0.95, offset: 0.2 },
          { rx: 14, ry: 5, opacity: 0.95, offset: 0.8 },
          { rx: 16, ry: 6, opacity: 0 },
        ],
        { duration: 3000, fill: "both" },
      );
      var n = pvTok(S, x, y - 4, "🗡️", "", B);
      n.style.transformBox = "fill-box";
      n.style.transformOrigin = "50% 100%";
      n.animate(
        [
          { transform: "translateY(14px) scale(1,.1)", opacity: 0 },
          { transform: "translateY(14px) scale(1,.1)", opacity: 0, offset: 0.3 },
          { transform: "translateY(-3px) scale(.9,1.15)", opacity: 1, offset: 0.7 },
          { transform: "none", opacity: 1 },
        ],
        { duration: 1600, fill: "both" },
      );
      S.tmp.push(n);
      return 3400;
    },
    cap2: "Each Draw phase, a fresh soldier crawls out of a pool of blood at your castles.",
  };
})();

/* Sacrificial Pact preview: blood strikes hurt the enemy */
(function () {
  var P0 = PREVS["blood-sacrificial-pact"];
  if (!P0) return;
  var run0 = P0.run;
  PREVS["blood-sacrificial-pact"] = {
    cells: P0.cells,
    cap: P0.cap,
    toks: {
      B: [
        ["🗡️", "2×"],
        ["👹", "2×"],
      ],
    },
    run: function (S) {
      var d = run0(S),
        tx = PV_C.B[0] + 16,
        ty = PV_C.B[1] + 4,
        g = el("g", {}, S.svg);
      S.tmp.push(g);
      var mon = S.tmp.filter(function (e) {
        return e.querySelector && e.querySelector("text") && /👹/.test(e.textContent);
      })[0];
      [1300, 1900].forEach(function (t0, i) {
        var ph = el("g", {}, g);
        el(
          "circle",
          { cx: PV_C.B[0] - 14, cy: PV_C.B[1] - 14, r: 7, fill: "#2a1f10", stroke: "#ffd84a", "stroke-width": 1.5 },
          ph,
        );
        var pt = el(
          "text",
          { x: PV_C.B[0] - 14, y: PV_C.B[1] - 11, "text-anchor": "middle", style: "font-size:8px" },
          ph,
        );
        pt.textContent = "🩸";
        var dx = tx - (PV_C.B[0] - 14),
          dy = ty - (PV_C.B[1] - 14);
        ph.animate(
          [
            { transform: "translate(0,0)", opacity: 0 },
            { transform: "translate(0,0)", opacity: 1, offset: 0.15 },
            { transform: "translate(" + -dx * 0.15 + "px," + -dy * 0.15 + "px)", opacity: 1, offset: 0.35 },
            { transform: "translate(" + dx * 0.85 + "px," + dy * 0.85 + "px)", opacity: 1, offset: 0.55 },
            { transform: "translate(0,0)", opacity: 1, offset: 0.85 },
            { opacity: 0 },
          ],
          { duration: 600, delay: t0, fill: "both" },
        );
        var fl = el("circle", { cx: tx, cy: ty, r: 10, fill: "none", stroke: "#ff5a4a", "stroke-width": 3 }, g);
        fl.animate([{ opacity: 0 }, { opacity: 0, offset: 0.5 }, { opacity: 1, offset: 0.55 }, { opacity: 0 }], {
          duration: 900,
          delay: t0,
          fill: "both",
        });
        var dm = el(
          "text",
          {
            x: tx + 12,
            y: ty + 4,
            style: "font:800 9px system-ui,sans-serif;fill:#ff5a4a;stroke:#1a0a05;stroke-width:2px;paint-order:stroke",
          },
          g,
        );
        dm.textContent = "-1";
        dm.animate(
          [
            { opacity: 0, transform: "translate(0,0)" },
            { opacity: 0, offset: 0.3 },
            { opacity: 1, transform: "translate(0,-2px)", offset: 0.4 },
            { opacity: 0, transform: "translate(0,-12px)" },
          ],
          { duration: 1100, delay: t0, fill: "both" },
        );
      });
      var hp = el(
        "text",
        {
          x: tx,
          y: ty - 12,
          "text-anchor": "middle",
          style: "font:800 7px system-ui,sans-serif;fill:#ffb3a8;stroke:#000;stroke-width:2px;paint-order:stroke",
        },
        g,
      );
      hp.textContent = "❤ 2/2";
      setTimeout(function () {
        hp.textContent = "❤ 1/2";
      }, 1650);
      setTimeout(function () {
        hp.textContent = "❤ 0/2";
      }, 2250);
      setTimeout(function () {
        var all = S.toks.querySelectorAll("g");
        var m = Array.prototype.filter.call(all, function (e) {
          return /👹/.test(e.textContent) && e.style.opacity !== "0";
        })[0];
        if (m) {
          m.style.transformBox = "fill-box";
          m.style.transformOrigin = "center";
          m.animate(
            [
              { opacity: 1, transform: "scale(1)" },
              { opacity: 0, transform: "scale(.3)" },
            ],
            { duration: 350, fill: "forwards" },
          );
        }
        hp.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: "forwards" });
      }, 2500);
      return 4000;
    },
    cap2: "Soldiers are sacrificed, and the blood strikes the enemy for 1 hit each.",
  };
})();
