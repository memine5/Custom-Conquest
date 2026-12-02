/* ===== previews: momentum / fate / plague ===== */
(function () {
  var B = PV_BLUE,
    R = PV_RED,
    N = "#4a4a52",
    A = PV_C.A,
    Bc = PV_C.B,
    C = PV_C.C,
    ALL = { A: B, B: B, C: B },
    TWO = { A: B, B: N, C: R },
    BAT = { A: B, B: B, C: R };
  function T(S, p, ic, lb, col, dx) {
    var t = pvTok(S, p[0] + (dx || 0), p[1] + 4, ic, lb, col || B);
    return t;
  }
  function at(p, dx, dy) {
    return [p[0] + (dx || 0), p[1] + (dy || 0)];
  }
  function cellGl(S, k, ms, dl) {
    setTimeout(function () {
      var e = S.svg.querySelector('path[d="' + PV_SH[k] + '"]');
      if (!e) return;
      e.classList.add("fcell");
      setTimeout(function () {
        e.classList.remove("fcell");
      }, ms);
    }, dl || 0);
  }
  function tokGl(t, ms, dl) {
    setTimeout(function () {
      t.classList.add("tglt");
      setTimeout(function () {
        t.classList.remove("tglt");
      }, ms);
    }, dl || 0);
  }
  function vib(t, dl) {
    var kf = [];
    for (var j = 0; j < 14; j++)
      kf.push({ transform: "translate(" + (j % 2 ? 2 : -2) + "px," + rnd(-1, 1).toFixed(1) + "px)" });
    kf.push({ transform: "none" });
    t.animate(kf, { duration: 620, delay: dl || 0 });
  }
  function battle(S, k) {
    var b = T(S, PV_C[k], "⚔️", "2×", B, -9),
      r = T(S, PV_C[k], "🐺", "", R, 9);
    var g = pvG(S),
      x = el("text", { x: PV_C[k][0], y: PV_C[k][1] - 12, "text-anchor": "middle", style: "font-size:9px" }, g);
    x.textContent = "⚔";
    return [b, r];
  }
  function trailMove(S, t, a, b, dur, dl) {
    pvMove(S, t, a, b, dur, dl, true);
  }
  var P = {};
  /* momentum */
  P["momentum-clean-break"] = {
    cells: { A: B, B: R, C: N },
    cap: "A",
    toks: {},
    run: function (S) {
      T(S, Bc, "🐺", "2×", R, 6);
      var t = T(S, A, "🐴", "3×");
      trailMove(S, t, A, C, 1100, 300);
      return 3000;
    },
    cap2: "Your group streaks straight through the enemy lines with speed trails.",
  };

  P["momentum-flanking-maneuvers"] = {
    cells: BAT,
    cap: "A",
    toks: {},
    run: function (S) {
      battle(S, "B");
      eyeFx(pvG(S), Bc[0] - 9, Bc[1] - 22, 200);
      return 3200;
    },
    cap2: "An eye snaps open above your group, seeing every angle.",
  };
  P["momentum-rapid-retreat"] = {
    cells: BAT,
    cap: "A",
    toks: {},
    run: function (S) {
      var q = battle(S, "B");
      trailMove(S, q[0], at(Bc, -9, 4), at(A, 0, 4), 700, 700);
      vib(q[1], 1500);
      return 3000;
    },
    cap2: "Your units dash out of the battle with a speed trail.",
  };
  P["momentum-reposition"] = {
    cells: ALL,
    cap: "A",
    toks: { B: [["🏹", "2×"]] },
    run: function (S) {
      trailMove(S, S.tok.B[0], Bc, C, 800, 500);
      return 2800;
    },
    cap2: "After the fight, your group darts to a new position.",
  };
  P["momentum-fresh-legs"] = {
    cells: ALL,
    cap: "A",
    toks: {},
    run: function (S) {
      var t = T(S, A, "🗡️", "2×");
      t.style.transformBox = "fill-box";
      t.style.transformOrigin = "center";
      t.animate(
        [
          { transform: "scale(0)", opacity: 0 },
          { transform: "scale(1.2)", opacity: 1, offset: 0.6 },
          { transform: "scale(1)", opacity: 1 },
        ],
        { duration: 500, fill: "backwards" },
      );
      setTimeout(function () {
        trailMove(S, t, A, Bc, 700, 0);
      }, 900);
      return 3000;
    },
    cap2: "Freshly bought units sprint out of the castle.",
  };
  P["momentum-forced-march"] = {
    cells: ALL,
    cap: "A",
    toks: { A: [["🐴", ""]] },
    run: function (S) {
      var t = S.tok.A[0];
      pvMove(S, t, A, Bc, 700, 200);
      setTimeout(function () {
        var t2 = T(S, Bc, "🐴", "");
        t.style.opacity = 0;
        trailMove(S, t2, Bc, C, 700, 0);
      }, 1300);
      return 3400;
    },
    cap2: "The unit marches on again, trailing speed lines.",
  };
  [
    ["momentum-momentum", "Your group trembles with momentum, ready to run amok.", 0],
    ["momentum-preemptive-strike", "Your group shudders, poised to strike first.", 1],
    ["momentum-evasive-maneuvers", "Your units jink and weave, hard to hit.", 1],
  ].forEach(function (q) {
    P[q[0]] = {
      cells: q[2] ? BAT : ALL,
      cap: "A",
      toks: q[2] ? {} : { B: [["⚔️", "3×"]] },
      run: function (S) {
        var t = q[2] ? battle(S, "B")[0] : S.tok.B[0];
        vib(t, 400);
        vib(t, 1300);
        return 2600;
      },
      cap2: q[1],
    };
  });
  /* fate */
  P["fate-fated-ground"] = {
    cells: ALL,
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      cellGl(S, "B", 3200, 100);
      glitchBurst(g, Bc[0], Bc[1], 100);
      for (var i = 0; i < 14; i++) flipNum(g, Bc[0] + rnd(-18, 18), Bc[1] + rnd(-6, 14), 200 + i * 200);
      return 3800;
    },
    cap2: "The space glitches with shifting numbers: it can't be captured.",
  };
  P["fate-scry"] = {
    cells: TWO,
    cap: "A",
    cap3: "C",
    toks: {},
    run: function (S) {
      eyeFx(pvG(S), C[0], C[1] - 26, 200, "#f2f2f2");
      return 3200;
    },
    cap2: "An eye opens over a rival kingdom, reading their hand.",
  };
  P["fate-favoured"] = {
    cells: BAT,
    cap: "A",
    toks: {},
    run: function (S) {
      var q = battle(S, "B");
      tokGl(q[0], 1700, 400);
      glitchBurst(pvG(S), Bc[0] - 9, Bc[1], 400);
      return 2800;
    },
    cap2: "Your units glitch: the dice will reroll their misses.",
  };
  P["fate-unlucky"] = {
    cells: BAT,
    cap: "A",
    toks: {},
    run: function (S) {
      var q = battle(S, "B");
      tokGl(q[1], 1700, 400);
      glitchBurst(pvG(S), Bc[0] + 9, Bc[1], 400);
      return 2800;
    },
    cap2: "The enemy glitches: their hits must be rerolled.",
  };
  P["fate-dimension-hop"] = {
    cells: BAT,
    cap: "A",
    toks: {},
    run: function (S) {
      var q = battle(S, "B");
      tokGl(q[0], 1700, 300);
      tokGl(q[1], 1700, 300);
      glitchBurst(pvG(S), Bc[0], Bc[1], 300);
      setTimeout(function () {
        S.svg.classList.remove("glitch");
        void S.svg.getBoundingClientRect();
        S.svg.classList.add("glitch");
        setTimeout(function () {
          S.svg.classList.remove("glitch");
        }, 750);
      }, 300);
      return 2800;
    },
    cap2: "The whole battle glitches back 1 combat round.",
  };
  P["fate-reversal-of-fortune"] = {
    cells: TWO,
    cap: "A",
    cap3: "C",
    toks: {},
    run: function (S) {
      var t = T(S, C, "🐺", "2×", R);
      t.style.opacity = 0;
      setTimeout(function () {
        t.style.opacity = 1;
        tokGl(t, 1800, 0);
        glitchBurst(pvG(S), C[0], C[1], 0);
      }, 500);
      return 3000;
    },
    cap2: "Hidden enemy units glitch into view, for your eyes only.",
  };
  P["fate-counterspell"] = {
    cells: ALL,
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S),
        c = el("g", {}, g),
        x = 86,
        y = 22;
      el(
        "rect",
        { x: x, y: y, width: 48, height: 68, rx: 5, fill: "#2a2010", stroke: "#2e86c1", "stroke-width": 2 },
        c,
      );
      el("rect", { x: x + 6, y: y + 8, width: 30, height: 5, fill: "#f3e6c0" }, c);
      for (var i = 0; i < 4; i++)
        el("rect", { x: x + 6, y: y + 22 + i * 9, width: 36 - i * 4, height: 3, fill: "#a89a78" }, c);
      c.style.transformBox = "fill-box";
      c.style.transformOrigin = "center";
      c.animate(
        [
          { transform: "scale(.6)", opacity: 0 },
          { transform: "scale(1)", opacity: 1, offset: 0.5 },
          { transform: "scale(1)", opacity: 1 },
        ],
        { duration: 400, fill: "backwards" },
      );
      c.animate(
        stepK([
          { transform: "none", filter: "none" },
          {
            transform: "translate(-3px,1px) skewX(6deg)",
            filter: "drop-shadow(3px 0 0 rgba(255,0,200,.9)) drop-shadow(-3px 0 0 rgba(0,255,255,.9))",
            offset: 0.2,
          },
          { transform: "translate(3px,0)", offset: 0.45 },
          { transform: "translate(-1px,0) skewX(-5deg)", filter: "saturate(1.5) contrast(1.15)", offset: 0.7 },
          { transform: "none", filter: "none" },
        ]),
        { duration: 700, delay: 600, easing: "linear" },
      );
      setTimeout(function () {
        if (!S.svg.isConnected) return;
        var cx = x + 24 + rnd(-6, 6),
          cy = y + 32 + rnd(-6, 6);
        for (var a = 0; a < 6; a++) {
          var ang = (a / 6) * 6.283,
            d = "M" + cx + " " + cy,
            px = cx,
            py = cy;
          for (var st = 0; st < 3; st++) {
            px += Math.cos(ang + rnd(-0.5, 0.5)) * rnd(6, 11);
            py += Math.sin(ang + rnd(-0.5, 0.5)) * rnd(6, 11);
            d += " L" + px.toFixed(1) + " " + py.toFixed(1);
          }
          var pth = el("path", { d: d, fill: "none", stroke: "#e6fbff", "stroke-width": 0.9 }, g),
            L = pth.getTotalLength ? pth.getTotalLength() : 30;
          pth.setAttribute("stroke-dasharray", L);
          pth.animate(
            [
              { strokeDashoffset: L, opacity: 1 },
              { strokeDashoffset: 0, opacity: 1, offset: 0.5 },
              { opacity: 1, offset: 0.9 },
              { opacity: 0 },
            ],
            { duration: 600, delay: a * 30, fill: "both" },
          );
        }
        setTimeout(function () {
          if (!S.svg.isConnected) return;
          var df = el("defs", {}, g),
            C = 3,
            Rr = 3,
            uid = Math.floor(Math.random() * 1e6);
          for (var r = 0; r < Rr; r++)
            for (var q = 0; q < C; q++) {
              var x0 = x + q * 16 + (q ? rnd(-3, 3) : 0),
                x1 = x + (q + 1) * 16 + (q < C - 1 ? rnd(-3, 3) : 0),
                y0 = y + r * 22.7 + (r ? rnd(-3, 3) : 0),
                y1 = y + (r + 1) * 22.7 + (r < Rr - 1 ? rnd(-3, 3) : 0);
              [
                [
                  [x0, y0],
                  [x1, y0],
                  [x1, y1],
                ],
                [
                  [x0, y0],
                  [x1, y1],
                  [x0, y1],
                ],
              ].forEach(function (t, ti) {
                var id = "shp" + uid + "_" + r + q + ti,
                  cp = el("clipPath", { id: id }, df);
                el(
                  "polygon",
                  {
                    points: t
                      .map(function (v) {
                        return v[0].toFixed(1) + "," + v[1].toFixed(1);
                      })
                      .join(" "),
                  },
                  cp,
                );
                var sh = c.cloneNode(true);
                sh.setAttribute("clip-path", "url(#" + id + ")");
                sh.style.opacity = 1;
                g.appendChild(sh);
                var mx = (t[0][0] + t[1][0] + t[2][0]) / 3,
                  my = (t[0][1] + t[1][1] + t[2][1]) / 3,
                  vx = (mx - cx) * rnd(1.6, 3),
                  vy = (my - cy) * rnd(0.8, 1.6) - rnd(4, 14),
                  rot = rnd(-80, 80);
                sh.style.transformBox = "fill-box";
                sh.style.transformOrigin = "center";
                var kf = [];
                for (var k = 0; k <= 8; k++) {
                  var tt = k / 8;
                  kf.push({
                    transform:
                      "translate(" +
                      (vx * tt).toFixed(1) +
                      "px," +
                      (vy * tt + 70 * tt * tt).toFixed(1) +
                      "px) rotate(" +
                      (rot * tt).toFixed(0) +
                      "deg)",
                    opacity: tt < 0.55 ? 1 : 1 - (tt - 0.55) / 0.45,
                  });
                }
                sh.animate(kf, { duration: rnd(1000, 1300), easing: "cubic-bezier(.15,.6,.4,1)", fill: "forwards" });
              });
            }
          c.style.opacity = 0;
        }, 520);
      }, 1400);
      return 3400;
    },
    cap2: "The cancelled card cracks, then shatters into pieces.",
  };
  P["fate-expedite-profit"] = {
    cells: ALL,
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S),
        t = el(
          "text",
          {
            x: 110,
            y: 66,
            "text-anchor": "middle",
            style: "font:800 22px Cinzel,Georgia,serif;fill:#f5d77a;paint-order:stroke;stroke:#2a1a05;stroke-width:3px",
          },
          g,
        );
      t.textContent = "14g";
      t.style.transformBox = "fill-box";
      t.style.transformOrigin = "center";
      var n = 0;
      setTimeout(function () {
        t.style.filter = "drop-shadow(2px 0 0 rgba(255,0,200,.9)) drop-shadow(-2px 0 0 rgba(0,255,255,.9))";
        t.animate(stepK(CFGLK), { duration: 1100, easing: "linear" });
        var iv = setInterval(function () {
          if (++n > 16 || !S.svg.isConnected) {
            clearInterval(iv);
            t.textContent = "21g";
            t.style.filter = "";
            t.animate(
              [
                { transform: "scale(1.4)", filter: "brightness(1.8)" },
                { transform: "none", filter: "none" },
              ],
              { duration: 500 },
            );
            return;
          }
          t.textContent = (n % 5 === 0 ? "14" : String(Math.floor(Math.random() * 90 + 10))) + "g";
        }, 65);
      }, 500);
      return 3000;
    },
    cap2: "Your gold glitches, then reveals next turn's income early.",
  };
  P["fate-future-sight"] = {
    cells: { A: B, B: B, C: N },
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S),
        d = el("text", { x: C[0], y: C[1] + 5, "text-anchor": "middle", style: "font-size:14px" }, g);
      d.textContent = "❓";
      cellGl(S, "C", 2000, 300);
      glitchBurst(g, C[0], C[1], 300);
      glitchBurst(g, C[0], C[1], 1000);
      return 2900;
    },
    cap2: "The dungeon glitches as you glimpse its guardians.",
  };

  /* plague */
  P["undead-enfeeble"] = {
    cells: TWO,
    cap: "A",
    cap3: "C",
    toks: {},
    run: function (S) {
      T(S, C, "🐺", "3×", R);
      zombieHands(pvG(S), C[0], C[1] + 8);
      return 2600;
    },
    cap2: "Grasping hands slow the enemy group.",
  };
  P["undead-wither"] = {
    cells: { A: B, B: R, C: R },
    cap: "A",
    cap3: "C",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      coinDust(g, C[0], C[1] - 12, 200);
      coinDust(g, Bc[0], Bc[1] - 6, 450);
      return 3000;
    },
    cap2: "A gold coin crumbles to dust over every rival.",
  };
  [
    ["undead-silence", "Flies swarm the unit as its keywords rot away.", "B"],
    ["undead-blight", "Flies swarm the enemy group: no healing this turn.", "C"],
    ["undead-poisoned-wells", "Flies swarm the rival's fresh recruits.", "C"],
  ].forEach(function (q) {
    P[q[0]] = {
      cells: TWO,
      cap: "A",
      cap3: "C",
      toks: {},
      run: function (S) {
        var p = PV_C[q[2]];
        T(S, p, "🐺", "2×", R);
        fliesFx(pvG(S), p[0], p[1] + 2, 2600, 200, 14, 14);
        return 3200;
      },
      cap2: q[1],
    };
  });
  P["undead-pandemic"] = {
    cells: { A: B, B: R, C: R },
    cap: "A",
    toks: { A: [["🧟", "3×"]] },
    run: function (S) {
      T(S, Bc, "🐺", "", R);
      T(S, C, "🛡️", "2×", R);
      var g = pvG(S);
      fliesFx(g, Bc[0], Bc[1] + 2, 2600, 200, 12, 13);
      fliesFx(g, C[0], C[1] + 2, 2600, 450, 12, 13);
      return 3300;
    },
    cap2: "Disease spreads to every enemy group next to you.",
  };
  P["undead-touch-of-death"] = {
    cells: TWO,
    cap: "A",
    cap3: "C",
    toks: {},
    run: function (S) {
      T(S, C, "🐉", "", R);
      skullBite(pvG(S), C[0], C[1] - 2, 300, 1);
      return 2600;
    },
    cap2: "A skull bites the unit, leaving it with 1 max HP.",
  };

  P["undead-rot"] = {
    cells: { A: R, B: B, C: B },
    cap: "C",
    toks: {},
    run: function (S) {
      var g = pvG(S),
        ic = el("text", { x: Bc[0], y: Bc[1] + 4, "text-anchor": "middle", style: "font-size:13px" }, g);
      ic.textContent = "🦠";
      ic.style.transformBox = "fill-box";
      ic.style.transformOrigin = "center";
      ic.animate(
        [
          { opacity: 0 },
          { opacity: 0, offset: 0.3 },
          { opacity: 1, transform: "scale(1.6)", offset: 0.4 },
          { opacity: 0, transform: "scale(1)", offset: 0.6 },
          { opacity: 0 },
        ],
        { duration: 2400, fill: "both" },
      );
      var t = T(S, A, "🐺", "2×", R);
      pvMove(S, t, A, at(Bc, 0, 0), 700, 100);
      setTimeout(function () {
        zombieHands(g, Bc[0], Bc[1] + 8);
      }, 850);
      setTimeout(function () {
        zombieHands(g, Bc[0], Bc[1] + 8);
      }, 2600);
      return 4600;
    },
    cap2: "Miasma: hands grasp at enemies in the marked space.",
  };
  P["undead-noxious-gas"] = {
    cells: { A: R, B: B, C: B },
    cap: "C",
    toks: {},
    run: function (S) {
      var g = pvG(S),
        t = T(S, A, "🐺", "2×", R);
      pvMove(S, t, A, Bc, 700, 100);
      setTimeout(function () {
        var b = gasCloud(g, Bc[0], Bc[1], 1);
        b.style.transformBox = "fill-box";
        b.style.transformOrigin = "center";
        b.animate(
          [
            { transform: "scale(.2)", opacity: 0 },
            { transform: "scale(1.2)", opacity: 1, offset: 0.3 },
            { transform: "scale(1)", opacity: 1 },
          ],
          { duration: 1200, fill: "both" },
        );
      }, 800);
      return 4200;
    },
    cap2: "A cloud of gas blankets the marked space.",
  };
  P["undead-reanimate"] = {
    cells: ALL,
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      zombieHands(g, A[0], A[1] + 10);
      setTimeout(function () {
        var t = T(S, A, "🧟", "3×");
        t.style.transformBox = "fill-box";
        t.style.transformOrigin = "50% 100%";
        t.animate(
          [
            { transform: "translateY(8px) scaleY(.2)", opacity: 0 },
            { transform: "none", opacity: 1 },
          ],
          { duration: 600, fill: "backwards" },
        );
      }, 900);
      return 3000;
    },
    cap2: "Hands claw from the earth as your fallen rise again.",
  };
  P["undead-cannibalise"] = {
    cells: ALL,
    cap: "B",
    toks: {},
    run: function (S) {
      var g = pvG(S),
        ics = ["🗡️", "🏹", "🐴", "🛡️", "🧙"];
      ics.forEach(function (ic, j) {
        var x = Bc[0] + (j - 2) * 18,
          y = Bc[1] + 6,
          gg = el("g", {}, g);
        el("circle", { cx: x, cy: y, r: 7, fill: "#17130b", stroke: B, "stroke-width": 1.5 }, gg);
        var tt = el("text", { x: x, y: y + 2.8, "text-anchor": "middle", style: "font-size:7.5px" }, gg);
        tt.textContent = ic;
        gg.style.transformBox = "fill-box";
        gg.style.transformOrigin = "center";
        gg.animate(
          [
            { opacity: 0 },
            { opacity: 1, offset: 0.08 },
            { opacity: 1, offset: 0.5 },
            { opacity: 0, transform: "scale(.3)", offset: 0.65 },
            { opacity: 0 },
          ],
          { duration: 3400, delay: j * 320, fill: "both" },
        );
        skullBite(g, x, y, j * 320 + 450, 0.6);
      });
      return 5000;
    },
    cap2: "A skull devours your fallen units for gold.",
  };
  [
    ["undead-decay", "Flies gather over your capital: your next Wither strikes twice."],
    ["undead-restoring-decay", "Flies swarm your capital as rot turns back into gold."],
  ].forEach(function (q) {
    P[q[0]] = {
      cells: ALL,
      cap: "A",
      toks: {},
      run: function (S) {
        fliesFx(pvG(S), A[0], A[1] - 8, 3000, 100, 18, 20);
        return 3400;
      },
      cap2: q[1],
    };
  });
  Object.keys(P).forEach(function (k) {
    if (!PREVS[k]) PREVS[k] = P[k];
  });
})();

(function () {
  var B = PV_BLUE,
    A = PV_C.A,
    Bc = PV_C.B,
    C = PV_C.C,
    ALL = { A: B, B: B, C: B };
  PREVS["fate-omen"] = {
    cells: ALL,
    cap: "A",
    toks: {},
    run: function (S) {
      eyeFx(pvG(S), A[0], A[1] - 26, 200, "#f2f2f2");
      return 3200;
    },
    cap2: "An eye snaps open over your capital as you glimpse your future.",
  };
  PREVS["momentum-taxes"] = {
    cells: ALL,
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      coinFlight(g, Bc, A, 1, 200);
      coinFlight(g, C, A, 1, 450);
      return 2400;
    },
    cap2: "Each space you captured this turn sends 1 gold home.",
  };
  PREVS["momentum-rapid-deployment"] = {
    cells: ALL,
    cap: "A",
    toks: { A: [["🏰", ""]] },
    run: function (S) {
      var g = pvG(S),
        b = bannerG(g, A[0] + 9, A[1] + 2, B);
      b.animate(
        [
          { opacity: 0, transform: "translateY(14px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 900, delay: 200, easing: "cubic-bezier(.2,.8,.3,1.2)", fill: "backwards" },
      );
      return 3600;
    },
    cap2: "A banner flies over your castles while placement limits are lifted.",
  };
})();
