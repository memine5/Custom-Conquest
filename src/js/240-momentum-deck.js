/* ===== Momentum deck effects ===== */
function myGrp(k, at) {
  return G.units.filter(function (u) {
    return !u.dead && !u.cd && u.owner === k && u.at === at && u.def !== "castle" && u.def !== "fort";
  });
}
function trackCap(k, n) {
  var f = ensureFx();
  if (!f.cap || f.cap.t !== G.turn) f.cap = { t: G.turn, m: [0, 0, 0, 0, 0] };
  f.cap.m[k]++;
  if (n !== undefined) {
    f.cap.l = f.cap.l || [[], [], [], [], []];
    if (f.cap.l[k].length < 12) f.cap.l[k].push(n);
  }
}
function drawNoLimit(k, n) {
  var C = ensureCards(),
    g = 0;
  for (var i = 0; i < n; i++) {
    if (!C.pile[k].length && C.disc[k].length) {
      C.pile[k] = shuffleArr(C.disc[k].slice());
      C.disc[k] = [];
    }
    if (!C.pile[k].length) break;
    C.hand[k].push(C.pile[k].pop());
    g++;
  }
  return g;
}
function pickBar(k) {
  var C = ensureCards(),
    P = null,
    on = UI && UI.screen === "game";
  if (on && C.sp && C.sp[k])
    P = {
      t: C.sp[k].m === "wish" ? "\ud83c\udf20 Wishing Star" : "\ud83d\udd2d Stargazing",
      s:
        C.sp[k].m === "wish"
          ? "Take one Event card back from your discard pile"
          : "Gain a bonus copy of one of these Event cards. It is destroyed when played",
      ids: C.sp[k].ids,
      btn: "Take",
      act: function (j) {
        return { a: "spick", j: j };
      },
    };
  else if (on && C.ilpk && C.ilpk[k])
    P = {
      t: "\ud83c\udccf Pick a Card",
      s: F[C.ilpk[k].q].name + "\u2019s hand: pick one. If they pick a different Event card, you steal yours",
      ids: C.ilpk[k].ids,
      btn: "Pick",
      act: function (j) {
        return { a: "ilpickcard", j: j };
      },
    };
  else if (on && C.dpk && C.dpk[k])
    P = {
      t: "🔮 Dowsing",
      s: "Pick 1 of your top Event cards to draw (the rest are shuffled back)",
      ids: C.dpk[k].ids,
      btn: "Draw",
      act: function (j) {
        return { a: "dowsepick", j: j };
      },
    };
  else if (on && C.omen && C.omen[k])
    P = {
      t: "🔮 Omen",
      s: "Take 1 of your top Fate cards",
      ids: C.omen[k].ids,
      btn: "Draw",
      act: function (j) {
        return { a: "omenpick", j: j };
      },
    };
  else if (on && C.peek && C.peek[k])
    P = {
      t: "🕯️ Black Market",
      s: "Take one of " + F[C.peek[k].t].name + "’s top cards",
      ids: C.peek[k].ids,
      btn: "Take",
      act: function (j) {
        return { a: "bmpick", j: j };
      },
    };
  else if (on && C.scry && C.scry[k])
    P = {
      t: "👁️ Scry",
      s: F[C.scry[k].t].name + "’s hand" + (C.scry[k].ids.length ? "" : " is empty"),
      ids: C.scry[k].ids,
      done: function () {
        return { a: "scrydone" };
      },
    };
  var bar = document.getElementById("pickbar");
  if (!P) {
    if (bar) bar.remove();
    return;
  }
  var sig = P.t + "|" + P.ids.join(",");
  if (!bar) {
    bar = document.createElement("div");
    bar.id = "pickbar";
    document.body.appendChild(bar);
  }
  if (bar.__sig !== sig) {
    bar.__sig = sig;
    bar.innerHTML = "";
    var hd = mk("div", null, "pkhd");
    hd.appendChild(mk("b", P.t));
    hd.appendChild(mk("span", P.s));
    if (P.done) {
      var db = mk("button", "Done");
      db.type = "button";
      db.addEventListener("click", function () {
        var e = perform(P.done());
        if (e) {
          bmsg = e;
          render();
        }
      });
      hd.appendChild(db);
    }
    bar.appendChild(hd);
    var row = mk("div", null, "pkrow");
    bar.appendChild(row);
    P.ids.forEach(function (id, j) {
      var c = cardById(id),
        dd = c && deckById(c.deck),
        d = mk("div", null, "hcard pkcard");
      if (!c) {
        d.appendChild(mk("b", "(unknown card)"));
        row.appendChild(d);
        return;
      }
      d.dataset.deck = dd ? (dd.kind ? "" : dd.id) : "";
      if (dd && dd.color) d.style.setProperty("--dc", dd.color);
      d.title = c.text + (cardFlav(c) ? "\n\n\u201c" + cardFlav(c) + "\u201d" : "");
      d.appendChild(mk("b", c.name));
      d.appendChild(mk("span", (c.phase || "Any") + " phase" + (dd ? " \u00b7 " + dd.name : ""), "hph"));
      d.appendChild(mk("span", cardBlurb(c.id, c.text), "ht"));
      if (cardFlav(c)) d.appendChild(mk("span", "\u201c" + cardFlav(c) + "\u201d", "hq"));
      var hb = mk("div", null, "hb");
      if (P.btn) {
        var b = mk("button", P.btn);
        b.type = "button";
        b.addEventListener("click", function () {
          var e = perform(P.act(j));
          if (e) {
            bmsg = e;
            logs.unshift("\u26a0 " + e);
            render();
          }
        });
        hb.appendChild(b);
      }
      d.appendChild(hb);
      d.style.animationDelay = j * 70 + "ms";
      row.appendChild(d);
    });
  }
  var hbx = document.getElementById("handbar");
  if (hbx && !hbx.hidden) {
    var r = hbx.getBoundingClientRect();
    if (r.height) {
      bar.style.bottom = Math.max(8, innerHeight - r.top + 8) + "px";
      bar.style.left = r.left + "px";
      bar.style.width = r.width + "px";
    }
  }
}
function cpPrompt(k) {
  var C = ensureCards(),
    on = !!(C.cp && C.cp[k]) && UI && UI.screen === "game",
    el0 = document.getElementById("cpprompt");
  if (!on) {
    if (el0) el0.remove();
    return;
  }
  var d = el0;
  if (!d) {
    d = document.createElement("div");
    d.id = "cpprompt";
    d.setAttribute("role", "status");
    document.body.appendChild(d);
  }
  var nn = C.cp[k],
    tx =
      "<b>🗑️ " +
      ((C.cpn && C.cpn[k]) || "Discard") +
      "</b><span>Pick " +
      nn +
      " card" +
      (nn === 1 ? "" : "s") +
      " in your hand to discard</span>";
  if (d.__tx !== tx) {
    d.__tx = tx;
    d.innerHTML = tx;
  }
  var hb = document.getElementById("handbar");
  if (hb && !hb.hidden) {
    var r = hb.getBoundingClientRect();
    if (r.height) {
      d.style.bottom = Math.max(16, innerHeight - r.top + 14) + "px";
      d.style.left = r.left + r.width / 2 + "px";
    }
  }
}
function mustDiscard(k, n, src) {
  var C = ensureCards();
  C.cp = C.cp || [0, 0, 0, 0, 0];
  C.cpn = C.cpn || ["", "", "", "", ""];
  C.cp[k] = Math.min((C.cp[k] || 0) + n, C.hand[k].length);
  C.cpn[k] = src || "Discard";
  if (!C.cp[k]) C.cpn[k] = "";
}
function doCpDisc(k, i) {
  var C = ensureCards();
  if (!(C.cp && C.cp[k])) return "Nothing to discard.";
  if (!(i >= 0 && i < C.hand[k].length)) return "Pick an Event card.";
  var id = C.hand[k].splice(i, 1)[0];
  C.disc[k].push(id);
  C.cp[k] = Math.max(0, C.cp[k] - 1);
  if (!C.hand[k].length) C.cp[k] = 0;
  var src = (C.cpn && C.cpn[k]) || "";
  log(F[k].name + " discards an Event card" + (src ? " (" + src + ")" : "") + ".");
  return "";
}
function fxMoveOpts2(k, kind, P, o, id) {
  if (kind === "gat") {
    var capc = cells.findIndex(function (c) {
      return c.cap === k;
    });
    cells.forEach(function (c, n) {
      var g = myGrp(k, n);
      if (id === "fate-recall") {
        if (
          n === capc ||
          capc < 0 ||
          G.units.some(function (u) {
            return u.at === capc && !u.dead && u.owner !== k;
          })
        )
          return;
        g = g.filter(function (u) {
          return !isSeaU(u);
        });
      }
      if (id === "nature-root-bridge")
        g = g.filter(function (u) {
          return !isSeaU(u) && !hasKw(def(u.def), "flying");
        });
      if (g.length) o.push([n, c.name + " (" + g.length + " unit" + (g.length === 1 ? "" : "s") + ")"]);
    });
    return true;
  }
  if (kind === "bbat") {
    cells.forEach(function (c, n) {
      var b = battleAt(n);
      if (b && b.sides.indexOf(k) >= 0) o.push([n, c.name]);
    });
    return true;
  }
  if (kind === "rat") {
    cells.forEach(function (c, n) {
      if (myGrp(k, n).length && !battleAt(n)) o.push([n, c.name]);
    });
    return true;
  }
  if (kind === "rto") {
    var at = +P.rat,
      g = myGrp(k, at);
    if (!g.length || isNaN(at)) return true;
    cells[at].nb.forEach(function (w) {
      var z = cells[w];
      if (
        G.units.some(function (u) {
          return u.at === w && !u.dead && u.owner !== k;
        })
      )
        return;
      if (
        z.dungeon &&
        (dClosed(w) ||
          !g.every(function (u) {
            return hasKw(def(u.def), "hero");
          }))
      )
        return;
      if (
        !g.every(function (u) {
          return u.on || hasKw(def(u.def), "flying") || isSeaU(u) === z.sea;
        })
      )
        return;
      o.push([w, z.name]);
    });
    return true;
  }
  if (kind === "muid") {
    G.units.forEach(function (u) {
      var d = def(u.def);
      if (!u.dead && !u.cd && u.owner === k && d && d.move > 0 && u.def !== "castle" && u.def !== "fort")
        o.push([u.id, d.name + " at " + cells[u.at].name]);
    });
    return true;
  }
  return false;
}

function needGrp(k, at) {
  var g = myGrp(k, +at);
  return g.length ? g : null;
}
FX["momentum-sprint"] = function (k, p) {
  var n = 0,
    sf = ensureFx();
  sf.spr = sf.spr || {};
  sf.spr[k] = G.turn;
  G.units.forEach(function (u) {
    var d = def(u.def);
    if (!u.dead && !u.cd && u.owner === k && d && d.move > 0) {
      u.left += 1;
      n++;
    }
  });
  log(F[k].name + " sprints: " + n + " units gain +1 move.");
  return "";
};
FXSPEC["momentum-sprint"] = [];
function btCur() {
  var f = G && G.fx;
  return f && f.bt && f.bt.t === G.turn && PH[G.ph] === "Move" && !f.bt.done ? f.bt : null;
}
function btOn(o) {
  var b = btCur();
  return !!(b && b.k === o);
}
function btEnd(why) {
  var b = btCur();
  if (!b) return false;
  b.done = 1;
  log(F[b.k].name + "\u2019s Bullet time ends" + (why ? " (" + why + ")" : "") + ": everyone else may now move.");
  return true;
}
FX["momentum-bullet-time"] = function (k, p) {
  var f = ensureFx(),
    mi = PH.indexOf("Move"),
    t = G.ph < mi ? G.turn : G.turn + 1;
  if (f.bt && f.bt.t === t && !f.bt.done) return F[f.bt.k].name + " already has Bullet time for that Move phase.";
  f.bt = { k: k, t: t, done: 0 };
  plog(
    k,
    F[k].name +
      " readies Bullet time: in " +
      (t === G.turn ? "this" : "next") +
      " turn\u2019s Move phase you move first.",
  );
  return "";
};
FXSPEC["momentum-bullet-time"] = [];
FX["momentum-reflexes"] = function (k, p) {
  var g = needGrp(k, p.gat);
  if (!g) return "Pick a space with your units.";
  g.forEach(function (u) {
    u.alertT = G.turn;
  });
  log(F[k].name + "’s group at " + cells[+p.gat].name + " gains Alert this turn.");
  return "";
};
FXSPEC["momentum-reflexes"] = ["gat"];
FX["momentum-clean-break"] = function (k, p) {
  var g = needGrp(k, p.gat);
  if (!g) return "Pick a space with your units.";
  g.forEach(function (u) {
    u.cb = G.turn;
  });
  log(F[k].name + "’s group at " + cells[+p.gat].name + " can move through enemy-held spaces this turn.");
  return "";
};
FXSPEC["momentum-clean-break"] = ["gat"];
FX["momentum-rapid-retreat"] = function (k, p) {
  var f = ensureFx();
  f.rr = f.rr || [false, false, false, false, false];
  if (f.rr[k]) return "Rapid Retreat is already active.";
  f.rr[k] = true;
  log(F[k].name + " will automatically succeed their next retreat roll.");
  return "";
};
FXSPEC["momentum-rapid-retreat"] = [];
FX["momentum-reposition"] = function (k, p) {
  var at = +p.rat,
    to = +p.rto,
    g = myGrp(k, at),
    o = [];
  if (!g.length) return "Pick a space with your units.";
  if (battleAt(at)) return "That space still has an unresolved battle.";
  fxMoveOpts2(k, "rto", { rat: at }, o);
  if (
    !o.some(function (x) {
      return x[0] === to;
    })
  )
    return "That group can’t move to that space.";
  G.mvseq = (G.mvseq || 0) + 1;
  var rpm = { s: G.mvseq, r: [at, to], tp: 0, spd: 1 };
  g.forEach(function (u) {
    u.mv = rpm;
    u.at = to;
    carriedBy(u.id).forEach(function (c) {
      c.mv = rpm;
      c.at = to;
    });
  });
  log(F[k].name + " repositions " + g.length + " unit" + (g.length === 1 ? "" : "s") + " to " + cells[to].name + ".");
  return "";
};
FXSPEC["momentum-reposition"] = ["rat", "rto"];
function battleGroup(k, at, key, txt) {
  var b = battleAt(+at);
  if (!b || b.sides.indexOf(k) < 0) return "Pick a battle you are in.";
  b[key] = b[key] || {};
  pres(b)
    .filter(function (u) {
      return u.owner === k;
    })
    .forEach(function (u) {
      b[key][u.id] = 1;
    });
  b.log.push(F[k].name + " " + txt);
  log(F[k].name + " " + txt);
  return "";
}
function groupFlag(k, p, key, txt) {
  var g = needGrp(k, p.gat);
  if (!g) return "Pick a space with your units.";
  g.forEach(function (u) {
    u[key] = G.turn;
  });
  log(F[k].name + "’s group at " + cells[+p.gat].name + " " + txt);
  return "";
}
FX["momentum-preemptive-strike"] = function (k, p) {
  return groupFlag(k, p, "preT", "gains First strike this turn.");
};
FXSPEC["momentum-preemptive-strike"] = ["gat"];
FX["momentum-flanking-maneuvers"] = function (k, p) {
  return groupFlag(k, p, "flkT", "gains Arcane sight this turn.");
};
FXSPEC["momentum-flanking-maneuvers"] = ["gat"];
FX["momentum-rapid-deployment"] = function (k, p) {
  var f = ensureFx();
  f.rd = f.rd || [0, 0, 0, 0, 0];
  f.rd[k] = G.turn;
  log(F[k].name + " ignores castle placement limits this turn.");
  return "";
};
FXSPEC["momentum-rapid-deployment"] = [];
FX["momentum-fresh-legs"] = function (k, p) {
  var n = 0;
  G.units.forEach(function (u) {
    if (!u.dead && u.owner === k && u.bt === G.turn && def(u.def) && def(u.def).move > 0) {
      u.fl = G.turn;
      u.flp = G.ph;
      u.left = 1;
      n++;
    }
  });
  if (!n) return "You haven’t bought any units this turn.";
  log(F[k].name + "’s " + n + " new unit" + (n === 1 ? "" : "s") + " can move 1 space.");
  return "";
};
FXSPEC["momentum-fresh-legs"] = [];
FX["momentum-taxes"] = function (k, p) {
  var f = ensureFx(),
    n = f.cap && f.cap.t === G.turn ? f.cap.m[k] : 0,
    g = Math.min(10, n);
  if (!n) return "You haven’t captured any spaces this turn.";
  G.gold[k] += g;
  log(F[k].name + " collects " + g + "g in Taxes.");
  return "";
};
FXSPEC["momentum-taxes"] = [];
FX["momentum-momentum"] = function (k, p) {
  var g = needGrp(k, p.gat);
  if (!g) return "Pick a space with your units.";
  g.forEach(function (u) {
    u.amokT = G.turn;
  });
  log(F[k].name + "’s group at " + cells[+p.gat].name + " gains Run amok this turn.");
  return "";
};
FXSPEC["momentum-momentum"] = ["gat"];
FX["momentum-forced-march"] = function (k, p) {
  var u = G.units.filter(function (x) {
      return x.id === +p.muid;
    })[0],
    ph = PH[G.ph];
  if (!u || u.dead || u.owner !== k || !def(u.def) || !(def(u.def).move > 0) || u.def === "castle" || u.def === "fort")
    return "Pick one of your units.";
  if (ph !== "Move" && inFight(u)) return "That unit is in a battle.";
  u.left = def(u.def).move;
  u.fm = G.turn;
  if (ph !== "Move") {
    u.fl = G.turn;
    u.flp = G.ph;
  }
  log(F[k].name + "’s " + def(u.def).name + " moves again.");
  return "";
};
FXSPEC["momentum-forced-march"] = ["muid"];
FX["momentum-evasive-maneuvers"] = function (k, p) {
  var b = battleAt(+p.bbat);
  if (!b || b.sides.indexOf(k) < 0) return "Pick a battle you are in.";
  b.evade = b.evade || {};
  b.evade[k] = 1;
  b.log.push(F[k].name + " uses Evasive maneuvers: enemies need 7+ to hit them for 1 combat round.");
  log(F[k].name + " uses Evasive maneuvers.");
  return "";
};
FXSPEC["momentum-evasive-maneuvers"] = ["bbat"];
FX["momentum-change-of-plans"] = function (k, p) {
  var C = ensureCards();
  C.cp = C.cp || [0, 0, 0, 0, 0];
  if (C.cp[k]) return "Finish discarding first.";
  var n = drawNoLimit(k, 2);
  if (!n) return "Your deck has no Event cards left to draw.";
  mustDiscard(k, 1, "Change of plans");
  log(F[k].name + " draws " + n + " Event cards and must discard 1.");
  return "";
};
FXSPEC["momentum-change-of-plans"] = [];
