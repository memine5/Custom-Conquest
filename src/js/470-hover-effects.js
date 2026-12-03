/* ===== hover: show temporary effects on units and kingdoms ===== */
function unitFxList(u, noBadges) {
  var o = [],
    f = G.fx || {},
    T = G.turn;
  function A(ic, n, t) {
    if (
      o.every(function (x) {
        return x[1] !== n;
      })
    )
      o.push([ic, n, t]);
  }
  if (u.alertT === T) A("👁️", "Reflexes", "Alert this turn");
  if (u.cb === T) A("💨", "Clean break", "Can move through enemy-held spaces this turn");
  if (u.amokT === T) A("💢", "Momentum", "Run amok this turn");
  if (u.el && u.def === "archmage" && SCHOOLS[u.el]) A(SCHOOLS[u.el].i, SCHOOLS[u.el].n, SCHOOLS[u.el].t);
  if (u.preT === T) A("⚡", "Preemptive strike", "First strike this turn");
  if (u.flkT === T) A("👁️", "Flanking maneuvers", "Arcane sight this turn");
  if (u.fm === T) A("💨", "Forced march", "Can move again this turn");
  else if (u.fl === T && u.bt === T) A("💨", "Fresh legs", "Can move 1 space this phase");
  if (u.unr === T) A("⏪", "Unravelled", "Can’t move again this turn");
  if (u.enf === T) A("🖐️", "Enfeebled", "−1 move this turn");
  if (u.blt === T) A("🪰", "Blighted", "Durable units don’t heal this turn");
  if (u.mias) A("🦠", "Miasma", "−1 to its next attack roll");
  if (u.rw)
    A("🎲", "Rewrite", "Every die of its next roll lands on its " + (u.rw === "max" ? "highest" : "lowest") + " value");
  if (u.rb === T) A("🌉", "Root Bridge", "May cross one sea space this turn");
  if (u.ssT === T) A("🌀", "Whirlpool", "Storm surge this turn");
  if (u.def === "storm" && u.exp === T) A("⚡", "Summon Storm", "Disappears at the end of the turn");
  if (u.stuck === T) A("🌿", "Brambles", "Can’t move for the rest of the turn");
  if (u.brb === T) A("🤝", "Bribed", "Can’t rejoin the battle this turn");
  if (u.rv) {
    var rd = u.rv.t - T;
    A("🩸", "Transmuted", "Turns back " + (rd <= 1 ? "at the end of this turn" : "in " + rd + " rounds"));
  }
  (f.wells || []).forEach(function (w) {
    if (w.q === u.owner && u.bt === w.t && u.def !== "castle") {
      if (T === w.t) A("☠️", "Poisoned wells", "Can’t move next turn");
      else if (T === w.t + 1) A("☠️", "Poisoned wells", "Can’t move this turn");
    }
  });
  /* the same badges the unit lists show (copy, attachments, disguise, hidden, aboard, temporary...) */
  if (!noBadges)
    try {
      unitBadges(u, acting).forEach(function (bd) {
        A(bd.s || BADGEIC[bd.c] || "\u2022", bd.t, bd.tip || "");
      });
    } catch (e) {}
  (G.battles || []).forEach(function (b) {
    if (b.done || b.at !== u.at) return;
    if (b.pre && b.pre[u.id]) A("⚡", "Preemptive strike", "First strike for the next combat round");
    if (b.flk && b.flk[u.id]) A("👁️", "Flanking maneuvers", "Arcane sight for the next combat round");
    if (b.evade && b.evade[u.owner]) A("💨", "Evasive maneuvers", "Only hit on 7+ next combat round");
    if (b.fav && b.fav[u.owner]) A("🍀", "Favoured", "Rerolls missed attacks this combat round");
    if (b.unl && b.unl[u.owner]) A("🐈‍⬛", "Unlucky", "Must reroll hits this combat round");
    (b.mods || []).forEach(function (m) {
      if (m.o === u.owner)
        A(
          "🩸",
          m.v > 0 ? "Boiling Blood" : "Blinding Blood",
          (m.v > 0 ? "+" : "") + m.v + " to attack rolls next combat round",
        );
    });
  });
  return o;
}
function kingFxList(k) {
  var o = [],
    f = G.fx || {},
    T = G.turn;
  function A(ic, n, t) {
    o.push([ic, n, t]);
  }
  if (f.spr && f.spr[k] === T) A("💨", "Sprint", "All units +1 move this turn");
  if (f.rr && f.rr[k]) A("🏃", "Rapid Retreat", "Next retreat roll automatically succeeds");
  if (f.bt && f.bt.k === k && !f.bt.done && f.bt.t >= G.turn && (f.bt.ann || csSeat() === k))
    A(
      "\u23f1",
      "Bullet time",
      f.bt.t === G.turn && PH[G.ph] === "Move"
        ? "Moving first: others wait until you end your move"
        : "You move first in " + (f.bt.t === G.turn ? "this" : "next") + " turn\u2019s Move phase",
    );
  if (f.rd && f.rd[k] === T) A("🚩", "Rapid deployment", "No castle placement limit this turn");
  if (f.fresh && f.fresh[k] > 0)
    A(
      "🩸",
      "Fresh Meat",
      "Free foot soldier at each castle for the next " + f.fresh[k] + " Draw phase" + (f.fresh[k] === 1 ? "" : "s"),
    );
  if (f.decay && f.decay[k]) A("🪰", "Decay", "Your next Wither plays twice");
  (f.truce || []).forEach(function (t) {
    if (t.t !== T) return;
    var w = t.a === k ? t.b : t.b === k ? t.a : 0;
    if (w && F[w]) A("🤝", "Truce", "No battles with " + F[w].name + " this turn");
  });
  (f.infl || []).forEach(function (x) {
    if (x.t === T && x.left > 0 && x.by !== k) A("📈", "Inflation", "Units cost 1g more (" + x.left + " left)");
  });
  (f.bulk || []).forEach(function (x) {
    if (x.t === T && x.left > 0 && x.k === k) A("📦", "Bulk Order", "Units cost 1g less (" + x.left + " left)");
  });
  if (f.crash === T) A("📉", "Market crash", "Income −10% this turn");
  if (f.famine === T) A("🌾", "Famine", "Income is 0 this turn");
  if (f.expd && f.expd[k]) A("⏩", "Expedite Profit", "Next income is " + f.expd[k] + "g lower (already collected)");
  if (f.locust && f.locust.t === T && f.locust.q === k) A("🦗", "Locust swarm", "Region bonuses don’t count this turn");
  (f.wells || []).forEach(function (w) {
    if (w.q === k && (T === w.t || T === w.t + 1))
      A(
        "☠️",
        "Poisoned wells",
        T === w.t ? "Units placed this turn can’t move next turn" : "Units placed last turn can’t move this turn",
      );
  });
  if (f.rvall && f.rvall[k] && rvAll(k) && csSeat() === k)
    A("🔮", "Reversal of fortune", "You can see all hidden units this turn");
  return o;
}
(function () {
  var tip = null,
    lastK = "";
  function hide() {
    if (tip) tip.hidden = true;
    lastK = "";
  }
  document.addEventListener("mousemove", function (e) {
    if (!G || !UI || UI.screen !== "game" || DRAG) {
      hide();
      return;
    }
    if (window.matchMedia && !window.matchMedia("(hover:hover)").matches) return;
    var tg = e.target,
      m = document.getElementById("map");
    if (!m || !tg || !tg.closest || !m.contains(tg)) {
      hide();
      return;
    }
    var tk = tg.closest("[data-tok]"),
      ce = tg.closest("[data-cell]"),
      secs = [],
      key = "";
    if (tk && !tk.classList.contains("dragghost")) {
      var a = tk.getAttribute("data-tok").split("|"),
        at = +a[0],
        ow = +a[1],
        dd = a[2];
      key = "t" + tk.getAttribute("data-tok");
      var us = G.units.filter(function (u) {
          return u.at === at && u.owner === ow && u.def === dd && !u.dead && !hidU(u);
        }),
        seen = {},
        L = [];
      us.forEach(function (u) {
        unitFxList(u).forEach(function (x) {
          if (!seen[x[1]]) {
            seen[x[1]] = 1;
            L.push(x);
          }
        });
      });
      var d0 = def(dd);
      if (L.length) secs.push([(F[ow] ? F[ow].name + "’s " : "") + (d0 ? d0.name : "unit"), L]);
    } else if (ce) {
      var n = +ce.getAttribute("data-cell");
      key = "c" + n;
      actSeats().forEach(function (k) {
        if (homeIdx(k) === n) {
          var L = kingFxList(k);
          if (L.length) secs.push([F[k].name, L]);
        }
      });
    }
    if (!secs.length) {
      hide();
      return;
    }
    if (!tip) {
      tip = document.createElement("div");
      tip.id = "fxtip";
      tip.setAttribute("role", "tooltip");
      document.body.appendChild(tip);
    }
    if (key + "|" + G.turn + "|" + G.ph !== lastK) {
      lastK = key + "|" + G.turn + "|" + G.ph;
      tip.innerHTML = "";
      secs.forEach(function (s) {
        tip.appendChild(mk("h4", s[0]));
        s[1].forEach(function (x) {
          var r = mk("div", null, "fxr");
          r.appendChild(mk("i", x[0]));
          var tx = mk("span");
          tx.appendChild(mk("b", x[1]));
          tx.appendChild(document.createTextNode(" " + x[2]));
          r.appendChild(tx);
          tip.appendChild(r);
        });
      });
    }
    tip.hidden = false;
    var w = tip.offsetWidth,
      h = tip.offsetHeight,
      x = e.clientX + 16,
      y = e.clientY + 14;
    if (x + w > innerWidth - 8) x = e.clientX - w - 14;
    if (y + h > innerHeight - 8) y = e.clientY - h - 12;
    tip.style.left = Math.max(8, x) + "px";
    tip.style.top = Math.max(8, y) + "px";
  });
  document.addEventListener("mouseleave", hide);
  window.addEventListener("blur", hide);
})();
