/* ===== The Archmage: Attune (a school chosen at the start of each Draw phase, lasting until the next Draw phase) ===== */
var SCHOOLS = {
  nec: {
    i: "💀",
    n: "Necromancy",
    t: "When a unit other than a Foot Soldier dies in its space, a Foot Soldier of yours appears there.",
  },
  div: { i: "🔮", n: "Divination", t: "Gain +5g income and draw 1 extra Event card when you choose it." },
  evo: { i: "⚡", n: "Evocation", t: "It rolls 4d20 and has Powerful attack." },
  enc: { i: "🌀", n: "Enchantment", t: "It gets +1 move, Flying and Storm surge (1d20)." },
  abj: {
    i: "🛡️",
    n: "Abjuration",
    t: "Units in its space can only be hit on 7+, and the first 5 hits against that space each turn are negated.",
  },
};
function archmages(k) {
  return G
    ? G.units.filter(function (u) {
        return !u.dead && !u.cd && u.def === "archmage" && (k === undefined || u.owner === k);
      })
    : [];
}
function archWard(a) {
  if (a.wardT !== G.turn) {
    a.wardT = G.turn;
    a.ward = 5;
  }
  return a.ward;
}
function archFor(u) {
  return archmages().filter(function (a) {
    return a.el === "abj" && a.at === u.at && (a.owner === u.owner || allied(a.owner, u.owner)) && archWard(a) > 0;
  })[0];
}
function wardedSpace(u) {
  return !!(G && u && !u.dice && u.owner !== 9 && archmages().some(function (a) {
    return a.el === "abj" && a.at === u.at && (a.owner === u.owner || allied(a.owner, u.owner));
  }));
}
function doSchool(k, uid, s) {
  if (PH[G.ph] !== "Draw") return "Choose a school in the Draw phase.";
  var u = archmages(k).filter(function (x) {
    return x.id === uid;
  })[0];
  if (!u) return "You have no Archmage.";
  if (!SCHOOLS[s]) return "Pick a school.";
  u.el = s;
  log(F[k].name + "’s Archmage attunes to " + SCHOOLS[s].n + ".");
  /* Divination draws its extra Event card when chosen, once per Archmage each turn */
  if (s === "div" && u.divT !== G.turn) {
    u.divT = G.turn;
    try {
      var d = G.noCards || isOff(k) ? null : deckById(ensureCards().deck[k]);
      if (d && d.kind !== "none" && drawFor(k, 1)) log(F[k].name + "’s Divination draws an extra Event card.");
    } catch (e) {}
  }
  return "";
}
(function () {
  var a0 = applyIntent;
  applyIntent = function (from, it) {
    if (G && it && it.a === "school") return doSchool(from || +it.as || acting, +it.uid, it.s);
    return a0.apply(this, arguments);
  };
})();
/* the school effects that react to damage: Abjuration absorbs hits, Necromancy raises a Foot Soldier */
(function () {
  var dh = dealHit;
  dealHit = function (x, t, res, amt) {
    var ab = t && !t.dice && !t.dead && !t.cd ? archFor(t) : null;
    if (ab) {
      ab.ward--;
      if (CTX && CTX.log) CTX.log.push("Abjuration negates a hit on " + F[t.owner].name + "’s " + def(t.def).name + ".");
      return;
    }
    var wasD = !!(t && (t.dead || t.cd)),
      r = dh.apply(this, arguments);
    try {
      if (t && !wasD && t.dead && t.def !== "foot")
        archmages().forEach(function (a) {
          if (a.el === "nec" && a.at === t.at && a.id !== t.id) {
            addUnit("foot", a.owner, a.at);
            log(F[a.owner].name + "’s Archmage raises a Foot Soldier at " + cells[a.at].name + ".");
          }
        });
    } catch (e) {}
    return r;
  };
})();
(function () {
  var kw0 = kw;
  kw = function (u, k) {
    if (k === "powerful attack" && u && u.def === "archmage" && u.el === "evo") return true;
    if ((k === "flying" || k === "storm surge") && u && u.def === "archmage" && u.el === "enc") return true;
    return kw0(u, k);
  };
})();
(function () {
  var ib = incomeBase;
  incomeBase = function (k) {
    var v = ib(k);
    try {
      if (
        archmages(k).some(function (a) {
          return a.el === "div";
        })
      )
        v += 5;
    } catch (e) {}
    return v;
  };
})();
/* every Archmage loses its school when the Draw phase starts; the new one is chosen then */
(function () {
  var dp = drawPhase;
  drawPhase = function () {
    try {
      if (G)
        G.units.forEach(function (u) {
          if (u.def === "archmage") delete u.el;
        });
    } catch (e) {}
    return dp.apply(this, arguments);
  };
})();
/* the Draw phase is not skipped while an Archmage still needs a school */
(function () {
  var pi = phaseIdle;
  phaseIdle = function () {
    var r = pi.apply(this, arguments);
    try {
      if (
        r &&
        G &&
        PH[G.ph] === "Draw" &&
        actSeats().some(function (k) {
          return archmages(k).some(function (a) {
            return !a.el;
          });
        })
      )
        return false;
    } catch (e) {}
    return r;
  };
})();
/* the school picker: a bar in the Draw phase */
var ARCHMIN = { t: -1, open: false };
(function () {
  var pb0 = pickBar;
  pickBar = function (k) {
    var r = pb0.apply(this, arguments);
    try {
      var on = UI && UI.screen === "game" && G && PH[G.ph] === "Draw",
        am = on ? archmages(k) : [],
        bar = document.getElementById("pickbar");
      if (!am.length) {
        if (bar && bar.__arch) bar.remove();
        return r;
      }
      if (bar && !bar.__arch) return r;
      var a = am[0];
      /* minimised to a chip once a school is chosen (until the chip is clicked) */
      if (ARCHMIN.t !== G.turn) ARCHMIN = { t: G.turn, open: !a.el };
      var mini = !ARCHMIN.open,
        sig = "arch|" + a.id + "|" + (a.el || "") + "|" + (mini ? "m" : "o");
      if (!bar) {
        bar = document.createElement("div");
        bar.id = "pickbar";
        document.body.appendChild(bar);
      }
      bar.__arch = 1;
      if (bar.__sig !== sig) {
        bar.__sig = sig;
        bar.innerHTML = "";
        bar.classList.toggle("archmini", mini);
        if (mini) {
          var chip = mk("button", "🧙 " + (a.el ? SCHOOLS[a.el].i + " " + SCHOOLS[a.el].n : "No school") + " · change");
          chip.type = "button";
          chip.addEventListener("click", function () {
            ARCHMIN = { t: G.turn, open: true };
            render();
          });
          bar.appendChild(chip);
          return r;
        }
        var hd = mk("div", null, "pkhd");
        hd.appendChild(mk("b", "🧙 Attune the Archmage"));
        hd.appendChild(mk("span", "Choose a school. It lasts until your next Draw phase."));
        var x = mk("button", "✕");
        x.type = "button";
        x.setAttribute("aria-label", "Hide");
        x.addEventListener("click", function () {
          ARCHMIN = { t: G.turn, open: false };
          render();
        });
        hd.appendChild(x);
        bar.appendChild(hd);
        var row = mk("div", null, "pkrow");
        bar.appendChild(row);
        Object.keys(SCHOOLS).forEach(function (s, j) {
          var S = SCHOOLS[s],
            d = mk("div", null, "hcard pkcard" + (a.el === s ? " archon" : ""));
          d.appendChild(mk("b", S.i + " " + S.n));
          d.appendChild(mk("span", a.el === s ? "Current school" : "School", "hph"));
          d.appendChild(mk("span", S.t, "ht"));
          var hb = mk("div", null, "hb"),
            b = mk("button", a.el === s ? "Keep" : "Attune");
          b.type = "button";
          b.addEventListener("click", function () {
            ARCHMIN = { t: G.turn, open: false };
            var er = perform({ a: "school", as: k, uid: a.id, s: s });
            if (er) {
              bmsg = er;
              logs.unshift("⚠ " + er);
            }
            render();
          });
          hb.appendChild(b);
          d.appendChild(hb);
          d.style.animationDelay = j * 70 + "ms";
          row.appendChild(d);
        });
      }
      var hbx = document.getElementById("handbar");
      if (hbx && !hbx.hidden) {
        var rr = hbx.getBoundingClientRect();
        if (rr.height) {
          bar.style.bottom = Math.max(8, innerHeight - rr.top + 8) + "px";
          bar.style.left = rr.left + "px";
          bar.style.width = rr.width + "px";
        }
      }
    } catch (e) {}
    return r;
  };
})();
window.RealmArch = function () {
  return { SCHOOLS: SCHOOLS, archmages: archmages, doSchool: doSchool, wardedSpace: wardedSpace };
};
(function () {
  var m0 = mvOf;
  mvOf = function (u) {
    return m0(u) + (u && u.def === "archmage" && u.el === "enc" ? 1 : 0);
  };
})();
