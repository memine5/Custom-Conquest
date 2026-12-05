/* ===== Flavour: card quotes, wording fixes, deck effects ===== */
var FLAV = {
  "blood-offering": "The altar is never full. It only waits.",
  "blood-blood-gate": "Step through the red door. Try not to look at what holds it open.",
  "blood-sacrificial-pact": "Ten lives spent, a hundred taken. The ledger balances.",
  "blood-boiling-blood": "Their comrade's last breath becomes a fever in every vein.",
  "blood-blinding-blood": "A spray of red, a scream, and the enemy fights blind.",
  "blood-dissolve": "Flesh is only clay that has not been reshaped yet.",
  "blood-transmutation": "Pour the many into the mould, and draw out something worse.",
  "blood-blood-money": "Every coin in the treasury is still warm.",
  "blood-fresh-meat": "The drums call, and the hungry come running.",
  "blood-arcane-awakening": "The blood remembers the words the mind forgot.",
  "blood-martial-training": "One cut to the palm, and the peasant holds a sword like a veteran.",
  "blood-monstrous-transmutation": "It screamed as a man. It roars as something else.",
  "blood-vaporous-transmutation": "Red mist rises, and the mist begins to howl.",
  "blood-draconic-transmutation": "For one night, a beggar breathes fire.",
  "greed-truce": "Peace has a price, and today it is affordable.",
  "greed-bribe": "Every soldier has a price. Most are cheaper than you'd think.",
  "greed-tribute": "You lost the battle. Now you'll pay for the privilege.",
  "greed-plunder": "To the victor go the spoils, itemised and invoiced.",
  "greed-inflation": "Prices rise. Funny how they never rise for us.",
  "greed-mercenary": "Loyalty, by the hour.",
  "greed-bulk-order": "Buy five swords, get a discount on the graves.",
  "greed-shared-wealth": "A few coins tossed to the crowd buys a great deal of silence.",
  "greed-treasure-broker": "Everything is for sale, especially what isn't yours.",
  "greed-black-market": "Quiet coin opens quiet doors.",
  "greed-trade-embargo": "Shut the roads, and watch the neighbours come begging.",
  "greed-land-swap": "A handshake, a signature, and the border moves.",
  "greed-hostile-takeover": "Why defeat an army when you can simply buy it?",
  "greed-embezzlement": "The richest vault is always the least watched.",
  "greed-interest": "Gold, left alone, has children.",
  "greed-market-crash": "When everyone is poor, the clever get rich.",
  "nature-scavenge": "The forest floor is littered with useful sharp things.",
  "nature-forage": "Berries, roots, and a snare someone forgot to collect.",
  "nature-summon-storm": "The sky answers those who know its name.",
  "sleet-abyssal-aid": "The tide brings what the tide decides.",
  "nature-root-bridge": "Ask the old trees nicely, and they'll lend you a hand across.",
  "sleet-tsunami": "The sea is patient. Then it isn't.",
  "nature-sinkhole": "The ground here is hungry.",
  "nature-brambles": "Every thorn has an opinion about trespassers.",
  "nature-ambush": "The bushes have eyes, and spears.",
  "nature-bountiful-harvest": "A good year. The granaries overflow.",
  "nature-locust-swarm": "First the hum, then the dark, then nothing green remains.",
  "nature-whirlpool": "The sea spins, and the ships learn to spin with it.",
  "nature-verdant-growth": "Plant one seed of malice, and the whole valley blooms with it.",
  "momentum-sprint": "Run now. Rest when you're dead.",
  "momentum-bullet-time": "Everyone else is standing still. You\u2019re not.",
  "momentum-blink": "Faster than thought, faster than fear.",
  "momentum-clean-break": "Through their lines before they've finished shouting.",
  "momentum-rapid-retreat": "A tactical advance in the other direction.",
  "momentum-strafe": "The battle's done. The war is still moving.",
  "momentum-preemptive-strike": "The best defence lands first.",
  "momentum-flanking-maneuvers": "Look left. Now look left again.",
  "momentum-rapid-deployment": "Banners up, boots down, everywhere at once.",
  "momentum-taxes": "Every new road comes with a new toll.",
  "momentum-momentum": "Once the charge begins, nothing stops it. Not even its commander.",
  "momentum-forced-march": "Your feet will forgive you. Eventually.",
  "momentum-evasive-maneuvers": "You can't hit what refuses to stand still.",
  "momentum-change-of-plans": "No plan survives contact. Have another.",
  "fate-reroll": "Shuffle the threads and see what pattern falls out.",
  "fate-favoured": "The dice like you today. Don't ask why.",
  "fate-unlucky": "Somewhere, a thread snaps.",
  "fate-scry": "Every secret casts a reflection.",
  "fate-counterspell": "I\u2019ve already seen how this ends.",
  "fate-omen": "Five futures glimpsed. Choose one, and forget the rest.",
  "fate-unravel": "Let's try that again \u2014 without you.",
  "fate-rewrite": "What was written can be unwritten.",
  "fate-fated-ground": "This soil is spoken for. The stars have said so.",
  "fate-reversal-of-fortune": "For one turn of the wheel, nothing hides from you.",
  "fate-future-sight": "The guardians sleep. You see their dreams.",
  "fate-rewind": "You have already seen how this ends. Again.",
  "fate-expedite-profit": "Tomorrow's gold, today.",
  "fate-dimension-hop": "Blink, and the battle never happened. Blink again, and it does.",
  "fate-recall": "All roads lead home, if you pull the thread hard enough.",
  "undead-wither": "Fields grey. Coffers thin. The rot spreads quietly.",
  "undead-enfeeble": "Legs of lead, lungs of ash.",
  "undead-silence": "Whatever made it special has been buried.",
  "undead-blight": "Wounds that will not close. Flesh that will not mend.",
  "undead-noxious-gas": "Breathe deep. It's the last thing you'll taste.",
  "undead-rot": "The air itself is sick here.",
  "undead-zombie-horde": "The fallen get up. They're not on your side anymore.",
  "undead-reanimate": "Back on your feet, soldier. You're not finished.",
  "undead-poisoned-wells": "Drink up. The march can wait.",
  "undead-famine": "No harvest. No coin. Only hunger.",
  "undead-cannibalise": "Waste not.",
  "undead-restoring-decay": "What withers elsewhere grows fat here.",
  "undead-mounting-dread": "The shadow lengthens. It is coming back.",
  "undead-decay": "Rot breeds rot.",
  "undead-touch-of-death": "A single finger, and the strongest heart falters.",
  "undead-pandemic": "It starts with a cough.",
};
var TEXTFIX = {
  "fate-rewrite": [
    "Pick any roll: it rolls its highest or lowest value",
    "Pick a unit: every die of its next roll lands on its highest or lowest value",
  ],
  "fate-expedite-profit": [
    "Gain half of your income now",
    "Gain half of your income now. Your next income is reduced by the same amount",
  ],
  "fate-fated-ground": [
    "Choose an allied space: it can\u2019t be captured until the end of the round",
    "Choose an allied space: it can\u2019t be captured until the end of the next round",
  ],
  "greed-embezzlement": ["Steal 5g from the player with the most gold", "Steal 5g from the richest other player"],
  "blood-sacrificial-pact": [
    "Sacrifice up to 10 of foot soldiers: deal 1 hit per foot soldier sacrificed",
    "Sacrifice up to 10 foot soldiers: deal 1 hit per foot soldier sacrificed",
  ],
  "undead-touch-of-death": [
    "One non-elite enemy unit anywhere has it’s max hp reduced to 1",
    "One non-elite enemy unit anywhere has its max hp reduced to 1",
  ],
  "undead-famine": ["All players income is set to 0 for this turn", "All players’ income is set to 0 for this turn"],
  "greed-market-crash": [
    "Reduce all player’s income by 10% for this round",
    "Reduce all players’ income by 10% for this round",
  ],
  "greed-black-market": [
    "Look at the top three cards of another players deck, draw 1 and shuffle the rest",
    "Look at the top three cards of another player’s deck, draw 1 and shuffle the rest",
  ],
  "nature-scavenge": [
    "Create 1 random trap card to your hand that doesn't count for hand size but is destroyed after use (can be from other decks)",
    "Add 1 random trap card to your hand. It doesn't count towards your hand size and is destroyed after use (it can come from any deck)",
  ],
  "nature-ambush": [
    "Place a hidden Trap that allows you to buy up to 5 units a round at it. (any units you buy at it remain hidden) When it’s triggered reveal all units in that space",
    "Place a hidden trap where you can buy up to 5 units a round. Units bought there stay hidden. When it’s triggered, all units in that space are revealed",
  ],
};
function fixTexts() {
  try {
    ((LIB && LIB.cards) || []).forEach(function (c) {
      var f = TEXTFIX[c.id];
      if (f && c.text === f[0]) c.text = f[1];
    });
  } catch (e) {}
}
function cardFlav(c) {
  return (c && FLAV[c.id]) || "";
}
var DFX = {
  blood: { c: ["#8b0000", "#b0141c", "#6e0b10", "#c0392b"] },
  greed: { c: ["#f1c40f", "#d4ac0d", "#ffe27a"] },
  nature: { c: ["#27ae60", "#1e8449", "#7dcea0"] },
  momentum: { c: ["#2e86c1", "#85c1e9", "#d6eaf8"] },
  fate: { c: ["#ffffff", "#00ffff", "#ff00c8"] },
  undead: { c: ["#8e44ad", "#7dcea0", "#5b8a3a"] },
};
function rnd(a, b) {
  return a + Math.random() * (b - a);
}
function pk(a) {
  return a[Math.floor(Math.random() * a.length)];
}
/* --- popup particles (DOM) --- */

function popSpecial(box, cd, c, cpk) {
  if (c && c.id === "fate-counterspell") {
    var vic = G && G.cfx && G.cfx.cid === "fate-counterspell" && G.cfx.q && G.cfx.q.vic;
    if (vic && CSD !== G.cfx.t)
      try {
        csDust(cd.parentNode, cd, vic);
      } catch (e) {}
  }
  if (c && (c.id === "greed-inflation" || c.id === "greed-market-crash"))
    centerGfx(function (w) {
      chartPop(w, { offsetLeft: 35, offsetTop: 110 }, c.id === "greed-inflation");
    });
  if (c && c.id === "greed-interest")
    centerGfx(function (w) {
      chartPop(w, { offsetLeft: 35, offsetTop: 110 }, true, "#2ecc71");
    });
  if (c && c.id === "greed-truce") {
    var pl = G && G.cfx && G.cfx.cid === "greed-truce" && G.cfx.q ? +G.cfx.q.pl : 0;
    centerTreaty(cpk, pl);
  }
}

/* --- map effects (SVG, in map units) --- */
var POOLC = {
  "blood-dissolve": "foot",
  "blood-transmutation": "*",
  "blood-arcane-awakening": "wizard",
  "blood-martial-training": "fighter",
  "blood-monstrous-transmutation": "monster",
  "blood-vaporous-transmutation": "storm",
  "blood-draconic-transmutation": "dragon",
};
function mfx(L, tag, attrs, txt) {
  var e = el(tag, attrs, L);
  if (txt) e.textContent = txt;
  if (tag !== "g") {
    e.style.transformBox = "fill-box";
    e.style.transformOrigin = "center";
  }
  return e;
}
function mapFx(fx) {
  if (!fx || reduceMo() || !G) return;
  try {
    if (bloodSpecial(fx)) return;
  } catch (e) {}
  var L = polLayer();
  if (!L) return;
  var c = cardById(fx.cid),
    dk = c ? c.deck : "fate",
    P = DFX[dk] || DFX.fate;
  var spots = (fx.at || [])
    .filter(function (n) {
      return cells[n] && !fogged(n);
    })
    .slice(0, 6);
  spots.forEach(function (n, si) {
    var x = cells[n].p[0],
      y = cells[n].p[1],
      g = mfx(L, "g", { "pointer-events": "none" }),
      dl = si * 150;
    setTimeout(function () {
      g.remove();
    }, 4200 + dl);
    function anim(e, kf, o) {
      o.fill = "both";
      o.delay = (o.delay || 0) + dl;
      if (e.animate) e.animate(kf, o);
    }
    var ring = mfx(g, "circle", { cx: x, cy: y, r: 6, fill: "none", stroke: P.c[0], "stroke-width": 3 });
    anim(
      ring,
      [
        { r: 6, opacity: 0.9 },
        { r: 46, opacity: 0 },
      ],
      { duration: 900, easing: "ease-out" },
    );
    if (POOLC[fx.cid]) {
      poolFx(g, x, y, fx, anim);
      return;
    }
    if (fx.cid === "nature-hunted" || fx.cid === "nature-strangling-vines") {
      natureNewBurst(g, x, y, anim, fx.cid);
      return;
    }
    if (fxCardBurst(g, x, y, anim, fx.cid, fx, si)) return;
    if (dk === "blood") {
      for (var i = 0; i < 12; i++) {
        var a = rnd(0, 6.28),
          d = rnd(10, 34),
          s = mfx(g, "circle", { cx: x, cy: y, r: rnd(1.6, 4.2), fill: pk(P.c) });
        anim(
          s,
          [
            { transform: "translate(0,0)", opacity: 1 },
            { transform: "translate(" + Math.cos(a) * d + "px," + Math.sin(a) * d + "px)", opacity: 1, offset: 0.2 },
            { transform: "translate(" + Math.cos(a) * d + "px," + (Math.sin(a) * d + 6) + "px)", opacity: 0 },
          ],
          { duration: 1800, easing: "ease-out" },
        );
      }
      var bl = mfx(g, "path", { d: blobPath(x, y, 10), fill: "#7a0a10", opacity: 0 });
      anim(bl, [{ opacity: 0 }, { opacity: 0.85, offset: 0.15 }, { opacity: 0.85, offset: 0.7 }, { opacity: 0 }], {
        duration: 2200,
      });
    } else if (dk === "stars") {
      starMapBurst(g, x, y, anim);
    } else if (dk === "stone") {
      stoneMapBurst(g, x, y, anim);
    } else if (dk === "forge") {
      forgeMapBurst(g, x, y, anim);
    } else if (dk === "illusion") {
      illusionMapBurst(g, x, y, anim);
    } else if (dk === "spark") {
      sparkMapBurst(g, x, y, anim);
    } else if (dk === "smoke") {
      smokeMapBurst(g, x, y, anim);
    } else if (dk === "sleet") {
      sleetMapBurst(g, x, y, anim);
    } else if (dk === "greed") {
      for (var i = 0; i < 12; i++) {
        var a = rnd(-2.6, -0.5),
          v = rnd(18, 40),
          cg = mfx(g, "g", {});
        mfx(cg, "circle", { cx: x, cy: y, r: 4.2, fill: "#f1c40f", stroke: "#9a7d0a", "stroke-width": 1.2 });
        mfx(
          cg,
          "text",
          { x: x, y: y + 2.6, "text-anchor": "middle", style: "font-size:6px;font-weight:800;fill:#7d6608" },
          "$",
        );
        anim(
          cg,
          [
            { transform: "translate(0,0)", opacity: 0 },
            {
              transform: "translate(" + Math.cos(a) * v * 0.6 + "px," + Math.sin(a) * v + "px)",
              opacity: 1,
              offset: 0.35,
            },
            { transform: "translate(" + Math.cos(a) * v + "px," + (Math.sin(a) * v * 0.2 + 16) + "px)", opacity: 0 },
          ],
          { duration: 1500, delay: i * 50, easing: "cubic-bezier(.2,.6,.5,1)" },
        );
      }
    } else if (dk === "nature") {
      var bdp = cells[n].bd || cells[n].d,
        vr = mfx(g, "path", {
          d: bdp,
          fill: "none",
          stroke: "#27ae60",
          "stroke-width": 3,
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
        }),
        VL = vr.getTotalLength ? vr.getTotalLength() : 200;
      vr.setAttribute("stroke-dasharray", VL);
      anim(
        vr,
        [
          { strokeDashoffset: VL, opacity: 1 },
          { strokeDashoffset: 0, opacity: 1, offset: 0.45 },
          { strokeDashoffset: 0, opacity: 1, offset: 0.8 },
          { strokeDashoffset: 0, opacity: 0 },
        ],
        { duration: 2800, easing: "ease-out" },
      );
      var nl = Math.max(6, Math.round(VL / 14));
      for (var vi2 = 0; vi2 < nl; vi2++) {
        try {
          var t1 = (VL * vi2) / nl,
            pa = vr.getPointAtLength(t1),
            pb = vr.getPointAtLength(Math.min(VL, t1 + 2)),
            dir = (Math.atan2(pb.y - pa.y, pb.x - pa.x) * 180) / Math.PI + (vi2 % 2 ? 55 : -55),
            lfg = el(
              "g",
              {
                transform: "translate(" + pa.x.toFixed(1) + " " + pa.y.toFixed(1) + ") rotate(" + dir.toFixed(0) + ")",
              },
              g,
            ),
            lfi = el("g", {}, lfg);
          el(
            "path",
            {
              d: "M0 0 Q3.5 -2.8 7 0 Q3.5 2.8 0 0 Z",
              fill: vi2 % 3 ? "#2ecc71" : "#58d68d",
              stroke: "#1a7a43",
              "stroke-width": 0.5,
            },
            lfi,
          );
          lfi.style.transformBox = "fill-box";
          lfi.style.transformOrigin = "0% 50%";
          anim(
            lfi,
            [
              { transform: "scale(0)", opacity: 0 },
              { transform: "scale(1.25)", opacity: 1, offset: 0.12 },
              { transform: "scale(1)", opacity: 1, offset: 0.75 },
              { transform: "scale(1)", opacity: 0 },
            ],
            { duration: 2600, delay: (1260 * vi2) / nl, easing: "ease-out" },
          );
        } catch (e) {}
      }
      for (var i = 0; i < 10; i++) {
        var a = rnd(0, 6.28),
          lf = mfx(
            g,
            "text",
            { x: x, y: y + 4, "text-anchor": "middle", style: "font-size:" + rnd(8, 12) + "px" },
            pk(["🍃", "🌿", "🍂"]),
          );
        anim(
          lf,
          [
            { transform: "translate(0,0) rotate(0)", opacity: 0 },
            { opacity: 1, offset: 0.2 },
            {
              transform:
                "translate(" +
                Math.cos(a) * 32 +
                "px," +
                (Math.sin(a) * 32 - 10) +
                "px) rotate(" +
                rnd(-300, 300) +
                "deg)",
              opacity: 0,
            },
          ],
          { duration: 1900, delay: i * 70, easing: "ease-out" },
        );
      }
    } else if (dk === "momentum") {
      for (var i = 0; i < 9; i++) {
        var yy = y + rnd(-18, 18),
          ln = mfx(g, "line", {
            x1: x - 30,
            y1: yy,
            x2: x - 10,
            y2: yy,
            stroke: pk(P.c),
            "stroke-width": 2,
            "stroke-linecap": "round",
          });
        anim(
          ln,
          [
            { transform: "translateX(-20px)", opacity: 0 },
            { opacity: 0.95, offset: 0.3 },
            { transform: "translateX(50px)", opacity: 0 },
          ],
          { duration: 600, delay: i * 90, easing: "ease-in" },
        );
      }
      var ch = mfx(
        g,
        "text",
        { x: x, y: y + 5, "text-anchor": "middle", style: "font-size:16px;font-weight:900;fill:#85c1e9" },
        "❯❯",
      );
      anim(
        ch,
        [
          { transform: "translateX(-20px)", opacity: 0 },
          { opacity: 1, offset: 0.4 },
          { transform: "translateX(22px)", opacity: 0 },
        ],
        { duration: 900, delay: 200 },
      );
    } else if (dk === "fate") {
      var rr = mfx(g, "circle", {
        cx: x,
        cy: y,
        r: 22,
        fill: "none",
        stroke: "#e8f8ff",
        "stroke-width": 1.6,
        "stroke-dasharray": "4 5",
      });
      rr.style.transformBox = "fill-box";
      rr.style.transformOrigin = "center";
      anim(
        rr,
        [
          { transform: "rotate(0) scale(.4)", opacity: 0 },
          { transform: "rotate(90deg) scale(1)", opacity: 1, offset: 0.3 },
          { transform: "rotate(270deg) scale(1.1)", opacity: 0 },
        ],
        { duration: 2400 },
      );
      for (var i = 0; i < 5; i++) {
        var nt = mfx(
          g,
          "text",
          {
            x: x + rnd(-20, 20),
            y: y + rnd(-12, 14),
            "text-anchor": "middle",
            style:
              "font:800 " +
              rnd(8, 12).toFixed(0) +
              "px system-ui,sans-serif;fill:#fff;paint-order:stroke;stroke:#141820;stroke-width:2px;filter:drop-shadow(1px 0 0 rgba(255,0,200,.9)) drop-shadow(-1px 0 0 rgba(0,255,255,.9))",
          },
          String(1 + Math.floor(Math.random() * 20)),
        );
        anim(
          nt,
          [
            { transform: "translateY(4px)", opacity: 0 },
            { transform: "translateY(-4px)", opacity: 1, offset: 0.25 },
            { transform: "translateY(-16px)", opacity: 0 },
          ],
          { duration: 1900, delay: i * 140, easing: "ease-out" },
        );
        (function (e) {
          var iv = setInterval(function () {
            e.textContent = String(1 + Math.floor(Math.random() * 20));
          }, 70);
          setTimeout(function () {
            clearInterval(iv);
          }, 2400);
        })(nt);
      }
      for (var j = 0; j < 8; j++) {
        var st = mfx(
          g,
          "text",
          { x: x + rnd(-26, 26), y: y + rnd(-22, 22), "text-anchor": "middle", style: "font-size:8px;fill:#ffe6b0" },
          "✦",
        );
        anim(st, [{ opacity: 0 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }], {
          duration: 700,
          delay: 300 + j * 160,
        });
      }
    } else if (dk === "undead") {
      for (var i = 0; i < 6; i++) {
        var m = mfx(g, "circle", {
          cx: x + rnd(-14, 14),
          cy: y + rnd(-4, 10),
          r: rnd(8, 13),
          fill: pk(["rgba(125,206,160,.35)", "rgba(142,68,173,.35)", "rgba(91,138,58,.4)"]),
        });
        anim(
          m,
          [
            { transform: "translateY(0) scale(.4)", opacity: 0 },
            { transform: "translateY(-10px) scale(1)", opacity: 1, offset: 0.35 },
            { transform: "translateY(-26px) scale(1.4)", opacity: 0 },
          ],
          { duration: 2200, delay: i * 140, easing: "ease-out" },
        );
      }
      var sk = mfx(g, "text", { x: x, y: y + 5, "text-anchor": "middle", style: "font-size:14px" }, "💀");
      anim(
        sk,
        [
          { transform: "translateY(4px)", opacity: 0 },
          { transform: "translateY(-8px)", opacity: 1, offset: 0.4 },
          { transform: "translateY(-26px)", opacity: 0 },
        ],
        { duration: 1900, delay: 200 },
      );
      for (var f = 0; f < 6; f++) {
        var fl = mfx(g, "circle", { cx: x + rnd(-16, 16), cy: y + rnd(-14, 8), r: 1.1, fill: "#111" }),
          kf = [];
        for (var q = 0; q < 6; q++)
          kf.push({
            transform: "translate(" + rnd(-8, 8) + "px," + rnd(-8, 8) + "px)",
            opacity: q === 0 || q === 5 ? 0 : 1,
          });
        anim(fl, kf, { duration: 2200, easing: "ease-in-out" });
      }
    }
  });
}
function blobPath(x, y, r) {
  var p = [],
    n = 12;
  for (var i = 0; i < n; i++) {
    var a = (i / n) * 6.283,
      rr = r * (i % 2 ? rnd(0.55, 0.8) : rnd(0.95, 1.25));
    p.push((x + Math.cos(a) * rr).toFixed(1) + "," + (y + Math.sin(a) * rr * 0.75).toFixed(1));
  }
  return "M" + p.join("L") + "Z";
}
function poolFx(g, x, y, fx, anim, noRise) {
  var py = y + 14,
    pool = mfx(g, "ellipse", { cx: x, cy: py, rx: 1, ry: 1, fill: "#5e0910", stroke: "#9b111e", "stroke-width": 1.5 });
  anim(
    pool,
    [
      { rx: 1, ry: 1, opacity: 0 },
      { rx: 24, ry: 9, opacity: 0.95, offset: 0.18 },
      { rx: 26, ry: 10, opacity: 0.95, offset: 0.75 },
      { rx: 28, ry: 11, opacity: 0 },
    ],
    { duration: 3600, easing: "ease-out" },
  );
  var hi = mfx(g, "ellipse", { cx: x - 6, cy: py - 2, rx: 6, ry: 1.6, fill: "rgba(255,140,140,.35)" });
  anim(
    hi,
    [
      { opacity: 0 },
      { opacity: 0, offset: 0.15 },
      { opacity: 1, offset: 0.3 },
      { opacity: 1, offset: 0.75 },
      { opacity: 0 },
    ],
    { duration: 3600 },
  );
  for (var i = 0; i < 3; i++) {
    var rp = mfx(g, "ellipse", { cx: x, cy: py, rx: 4, ry: 1.5, fill: "none", stroke: "#d9534f", "stroke-width": 1 });
    anim(
      rp,
      [
        { rx: 4, ry: 1.5, opacity: 0.9 },
        { rx: 22, ry: 8, opacity: 0 },
      ],
      { duration: 900, delay: 500 + i * 450, easing: "ease-out" },
    );
  }
  (fx.sac || []).slice(0, 3).forEach(function (d, i) {
    var dd = def(d),
      t = mfx(
        g,
        "text",
        { x: x + (i - 1) * 12, y: y - 4, "text-anchor": "middle", style: "font-size:15px" },
        (dd && dd.icon) || "🗡️",
      );
    anim(
      t,
      [
        { transform: "translateY(0) scale(1,1)", opacity: 1 },
        { transform: "translateY(10px) scale(1.1,.7)", opacity: 0.9, offset: 0.4 },
        { transform: "translateY(20px) scale(1.3,.1)", opacity: 0 },
      ],
      { duration: 800, delay: 120 + i * 120, easing: "ease-in" },
    );
  });
  for (var j = 0; j < 8; j++) {
    var a = rnd(-2.9, -0.25),
      dr = mfx(g, "circle", { cx: x, cy: py, r: rnd(1.2, 2.4), fill: "#b0141c" });
    anim(
      dr,
      [
        { transform: "translate(0,0)", opacity: 0 },
        { transform: "translate(0,0)", opacity: 1, offset: 0.05 },
        {
          transform: "translate(" + Math.cos(a) * rnd(8, 20) + "px," + Math.sin(a) * rnd(10, 22) + "px)",
          opacity: 1,
          offset: 0.5,
        },
        { transform: "translate(" + Math.cos(a) * rnd(14, 26) + "px,4px)", opacity: 0 },
      ],
      { duration: 900, delay: 650 + j * 60, easing: "ease-out" },
    );
  }
  if (!noRise)
    setTimeout(function () {
      riseTokens(fx);
    }, 40);
}
function riseTokens(fx) {
  if (!tokG) return;
  var want = POOLC[fx.cid];
  (fx.at || []).forEach(function (n) {
    Array.prototype.forEach.call(tokG.querySelectorAll('[data-tok^="' + n + "|" + fx.k + '|"]'), function (t) {
      var d = t.getAttribute("data-tok").split("|")[2];
      if (want !== "*" && want !== d) return;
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
  });
}
