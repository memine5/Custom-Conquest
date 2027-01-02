/* ===== Plague deck effects ===== */
function trackDead(t) {
  if (!G || neut(t) || !t.owner) return;
  var f = ensureFx();
  f.dead = (f.dead || []).filter(function (x) {
    return x.t >= G.turn - 1;
  });
  f.dead.push({ def: t.def, o: t.owner, at: t.at, t: G.turn });
}
function wellsAt(o) {
  var f = G.fx;
  return !!(
    f &&
    f.wells &&
    f.wells.some(function (w) {
      return w.q === o && w.t === G.turn - 1;
    })
  );
}
FX["undead-wither"] = function (k, p) {
  var f = ensureFx();
  f.wither = f.wither || seatArr(0);
  f.wk = f.wk || seatArr(0);
  var n = f.decay && f.decay[k] ? 2 : 1;
  if (n === 2) f.decay[k] = false;
  if (!crOn())
    seatKs().forEach(function (q) {
      if (q !== k) f.wither[q] += n;
    });
  f.wk[k] += n;
  log(
    F[k].name +
      " casts Wither" +
      (n === 2 ? " twice (Decay)" : "") +
      (crOn() ? ": the god gains " + crWither() + " less mana each turn (3 at most)." : ": all other players permanently lose " + n + "g income."),
  );
  return "";
};
FXSPEC["undead-wither"] = [];
FX["undead-decay"] = function (k, p) {
  var f = ensureFx();
  f.decay = f.decay || seatArr(false);
  if (f.decay[k]) return "Decay is already active.";
  f.decay[k] = true;
  log(F[k].name + "’s next Wither will play twice.");
  return "";
};
FXSPEC["undead-decay"] = [];
FX["undead-enfeeble"] = function (k, p) {
  var at = +p.eat2,
    n = 0;
  G.units.forEach(function (u) {
    if (!u.dead && u.at === at && u.owner !== k && !offT(u, k) && !hidU(u)) {
      setSt(u, "Slowed", G.turn, { pg: 1 });
      n++;
    }
  });
  if (!n) return "Pick a space with enemy units.";
  log(
    F[k].name +
      " enfeebles " +
      n +
      " enemy unit" +
      (n === 1 ? "" : "s") +
      " at " +
      cells[at].name +
      ": -1 move this turn.",
  );
  return "";
};
FXSPEC["undead-enfeeble"] = ["eat2"];
FX["undead-silence"] = function (k, p) {
  var u = unitById(p.auid);
  if (!u || u.dead || u.dice || hidU(u) || crMate(u, k)) return "Pick a unit.";
  var d = def(u.def);
  if (!d || d.elite || u.def === "castle" || u.def === "fort") return "Pick a non-elite unit.";
  setSt(u, "Silenced", 0, { pg: 1 });
  log(F[k].name + " inflicts Atrophy on " + F[u.owner].name + "’s " + d.name + ": its keywords wither away for good.");
  return "";
};
FXSPEC["undead-silence"] = ["auid"];
FX["undead-blight"] = function (k, p) {
  var at = +p.eat2,
    n = 0;
  G.units.forEach(function (u) {
    if (!u.dead && u.at === at && u.owner !== k && !offT(u, k) && !hidU(u)) {
      setSt(u, "Blighted", G.turn, { pg: 1 });
      n++;
    }
  });
  if (!n) return "Pick a space with enemy units.";
  log(
    F[k].name +
      " blights " +
      n +
      " enemy unit" +
      (n === 1 ? "" : "s") +
      " at " +
      cells[at].name +
      ": no healing this turn.",
  );
  return "";
};
FXSPEC["undead-blight"] = ["eat2"];
FX["undead-zombie-horde"] = function (k, p) {
  var at = +p.zat,
    o = [];
  fxNatOpts(k, "zat", "undead-zombie-horde", {}, o);
  if (
    !o.some(function (x) {
      return x[0] === at;
    })
  )
    return "Pick a space where an enemy unit was destroyed this turn.";
  for (var i = 0; i < 5; i++) addUnit("foot", k, at);
  log(F[k].name + " raises a Zombie horde of 5 foot soldiers at " + cells[at].name + ".");
  return "";
};
FXSPEC["undead-zombie-horde"] = ["zat"];
FX["undead-reanimate"] = function (k, p) {
  var to = +p.to,
    f = ensureFx();
  if (myCastleSpaces(k).indexOf(to) < 0) return "Pick one of your castles.";
  var list = (f.dead || []).filter(function (x) {
    var d = def(x.def);
    return (
      x.t === G.turn && x.o === k && d && !d.elite && x.def !== "castle" && x.def !== "fort" && !hasKw(d, "seaborne")
    );
  });
  if (!list.length) return "None of your land units were destroyed this turn.";
  list.sort(function (a, b) {
    return def(b.def).cost - def(a.def).cost;
  });
  var take = list.slice(0, 5);
  take.forEach(function (x) {
    var u = addUnit(x.def, k, to);
    u.hp = 1;
    u.mhp = 1;
    f.dead.splice(f.dead.indexOf(x), 1);
  });
  log(
    F[k].name +
      " reanimates " +
      take.length +
      " unit" +
      (take.length === 1 ? "" : "s") +
      " at " +
      cells[to].name +
      " with 1 max HP.",
  );
  return "";
};
FXSPEC["undead-reanimate"] = ["to"];
FX["undead-poisoned-wells"] = function (k, p) {
  var q = +p.pl;
  if (!otherSeat(k, q)) return "Pick another player.";
  var f = ensureFx();
  f.wells = f.wells || [];
  f.wells.push({ q: q, t: G.turn });
  log(F[k].name + " poisons the wells: " + F[q].name + "’s units placed this turn can’t move next turn.");
  return "";
};
FXSPEC["undead-poisoned-wells"] = ["pl"];
FX["undead-famine"] = function (k, p) {
  var f = ensureFx();
  if (f.famine === G.turn) return "Famine is already in effect.";
  f.famine = G.turn;
  log(F[k].name + " brings Famine: everyone’s income is 0 this turn.");
  return "";
};
FXSPEC["undead-famine"] = [];
FX["undead-cannibalise"] = function (k, p) {
  var f = ensureFx(),
    n = (f.dead || []).filter(function (x) {
      return x.t === G.turn && x.o === k;
    }).length;
  if (!n) return "None of your units died this turn.";
  G.gold[k] += n;
  log(F[k].name + " cannibalises " + n + " fallen unit" + (n === 1 ? "" : "s") + " for " + n + "g.");
  return "";
};
FXSPEC["undead-cannibalise"] = [];
FX["undead-restoring-decay"] = function (k, p) {
  var f = ensureFx(),
    lost = Math.min(10, (f.wk && f.wk[k] ? f.wk[k] : 0) * 3);
  if (!lost) return "You haven’t played Wither.";
  G.gold[k] += lost;
  log(F[k].name + " restores " + lost + "g from decay.");
  return "";
};
FXSPEC["undead-restoring-decay"] = [];
FX["undead-mounting-dread"] = function (k, p) {
  var C = ensureCards(),
    i = C.pile[k].indexOf("undead-wither");
  if (i >= 0) {
    C.pile[k].push(C.pile[k].splice(i, 1)[0]);
  } else {
    var di = C.disc[k].lastIndexOf("undead-wither");
    if (di >= 0) {
      C.disc[k].splice(di, 1);
      C.pile[k].push("undead-wither");
    }
  }
  var n = drawFor(k, 2);
  log(F[k].name + " feels Mounting dread: Wither moved to the top, " + n + " card" + (n === 1 ? "" : "s") + " drawn.");
  return "";
};
FXSPEC["undead-mounting-dread"] = [];
FX["undead-touch-of-death"] = function (k, p) {
  var u = unitById(p.xuid);
  if (!u || u.dead || u.dice || u.owner === k || offT(u, k) || hidU(u)) return "Pick an enemy unit.";
  var d = def(u.def);
  if (!d || d.elite || u.def === "castle" || u.def === "fort") return "Pick a non-elite enemy unit.";
  if (lichClean(u)) return "The Lich protects that unit.";
  u.mhp = 1;
  setSt(u, "Frail", 0);
  u.hp = Math.min(u.hp, 1);
  log(F[k].name + " touches " + F[u.owner].name + "’s " + d.name + ": its max HP is now 1.");
  return "";
};
FXSPEC["undead-touch-of-death"] = ["xuid"];
FX["undead-pandemic"] = function (k, p) {
  var mine = {},
    hits = 0;
  G.units.forEach(function (u) {
    if (!u.dead && !u.cd && u.owner === k) mine[u.at] = 1;
  });
  var seen = {};
  Object.keys(mine).forEach(function (a) {
    cells[+a].nb.forEach(function (w) {
      if (cells[w].dungeon) return;
      G.units
        .filter(function (u) {
          return u.at === w && !u.dead && !u.cd && u.owner !== k && !offT(u, k);
        })
        .map(function (u) {
          return u.owner;
        })
        .filter(function (o, i, ar) {
          return ar.indexOf(o) === i;
        })
        .forEach(function (o) {
          var key = w + "-" + o;
          if (seen[key]) return;
          seen[key] = 1;
          if (G.cfxNext && G.cfxNext.cid === "undead-pandemic" && G.cfxNext.at.indexOf(w) < 0) G.cfxNext.at.push(w);
          trapHit({ o: k, t: "pandemic" }, w, o, 1);
          hits++;
        });
    });
  });
  if (!hits) return "No enemy groups are next to your units.";
  log(F[k].name + " spreads a Pandemic to " + hits + " enemy group" + (hits === 1 ? "" : "s") + ".");
  return "";
};
FXSPEC["undead-pandemic"] = [];
function doPlayFx(k, i, p, src) {
  var C = ensureCards(),
    L = src === "th" ? (C.th && C.th[k]) || [] : C.hand[k],
    id = L[i],
    c = id && cardById(id);
  if (!c) return "That Event card isn\u2019t in your hand.";
  var f = FX[id];
  if (!f) return src === "th" ? "That trap can\u2019t be played." : doPlay(k, i);
  var ph = PH[G.ph];
  if (c.phase && c.phase !== "Any" && c.phase !== ph) return "Play " + c.name + " during the " + c.phase + " phase.";
  var q = {};
  Object.keys(p).forEach(function (x) {
    q[x] = p[x];
  });
  if (q.bat !== undefined && q.at === undefined) q.at = q.bat;
  var fxat = [],
    fxsac = [];
  try {
    Object.keys(q).forEach(function (x) {
      if (x === "tat") return;
      if (isUK(x)) {
        [].concat(q[x]).forEach(function (uid) {
          var uu = unitById(uid);
          if (uu) {
            fxat.push(uu.at);
            fxsac.push(uu.def);
          }
        });
      } else if (SPACEK.indexOf(x) >= 0) {
        var v = +q[x];
        if (q[x] !== "" && q[x] !== undefined && cells[v]) fxat.push(v);
      }
    });
    if ((POOLC[id] && POOLC[id] !== "*") || id === "blood-transmutation" || id === "blood-offering" || BCOVER[id])
      fxsac = fxsac.length ? fxsac : ["foot"];
    var fxgrp =
      id === "blood-blood-gate"
        ? G.units
            .filter(function (u) {
              return u.at === +q.at && u.owner === k && !u.dead;
            })
            .map(function (u) {
              return u.def;
            })
        : null;
    if (id === "blood-transmutation") {
      var nf = 0;
      try {
        nf = +q.n || 0;
      } catch (e) {}
    }
  } catch (e) {}
  var fxx = null;
  if (id === "sleet-tsunami") {
    try {
      fxx = [];
      cells.forEach(function (c, sn) {
        if (!(
          c.sea &&
          (ownC(c, k) ||
            G.units.some(function (u) {
              return u.at === sn && u.owner === k && !u.dead;
            }))
        ))
          return;
        c.nb.forEach(function (w) {
          if (cells[w].dungeon || cells[w].sea) return;
          if (
            G.units.some(function (u) {
              return u.at === w && !u.dead && !u.cd && u.owner !== k && !offT(u, k);
            }) &&
            !fxx.some(function (z) {
              return z[1] === w;
            })
          )
            fxx.push([sn, w]);
        });
      });
    } catch (e) {}
  }
  var fq = {};
  Object.keys(q).forEach(function (x) {
    if (x !== "tat" && (typeof q[x] === "number" || typeof q[x] === "string") && String(q[x]).length < 12) fq[x] = q[x];
  });
  G.cfxNext = {
    cid: id,
    at: fxat.filter(function (v, i, a) {
      return a.indexOf(v) === i;
    }),
    sac: fxsac,
    q: fq,
    grp: fxgrp,
    g0: (G.gold || []).slice(),
    x: fxx,
  };
  var pre = id === "fate-reroll" || id === "undead-mounting-dread" || id === "nature-forage" || id === "blood-offering";
  /* cards that draw leave the hand first, so a full hand still has the room (Request IE) */
  try {
    pre = pre || [bsId("Trapper\u2019s Cache"), chId("Tuning Fork"), nbId("Star Chart"), paFxId("Bottled Moonlight")].indexOf(id) >= 0;
  } catch (e) {}
  if (pre) {
    var j0 = L.indexOf(id);
    if (j0 >= 0) L.splice(j0, 1);
    C.disc[k].push(id);
  }
  var _snap = fxSnap();
  var e = f(k, q);
  if (!e && G.cfxNext && G.cfxNext.cid === id)
    try {
      G.cfxNext.aff = fxDiff(_snap);
    } catch (x) {}
  if (e) {
    if (pre) {
      var jd = C.disc[k].lastIndexOf(id);
      if (jd >= 0) C.disc[k].splice(jd, 1);
      L.splice(i, 0, id);
    }
    return e;
  }
  if (!pre) {
    var j = L.indexOf(id);
    if (j >= 0) L.splice(j, 1);
    if (src !== "th" && !bonusTake(C, k, id)) C.disc[k].push(id);
  }
  (secretCard(id)
    ? function (x) {
        plog(k, x);
      }
    : log)(F[k].name + " plays " + c.name + (src === "th" ? " (destroyed after use)" : "") + ".");
  if (src !== "th") {
    var hc = [];
    SPACEK.forEach(function (x) {
      if (x === "tat") return;
      var v = q[x];
      if (v !== undefined && v !== "" && cells[+v] && hc.indexOf(+v) < 0) hc.push(+v);
    });
    if (hc.length) {
      G.cardHl = (G.cardHl || []).filter(function (h) {
        return h.t === G.turn && h.ph === G.ph;
      });
      G.cardHl.push({ c: hc, k: k, n: c.name, t: G.turn, ph: G.ph });
    }
  }
  return "";
}
function isUK(q) {
  return q === "uid" || q === "euid" || q === "muid" || q === "auid" || q === "xuid";
}
function specOf(id) {
  var out = [];
  (FXSPEC[id] || []).forEach(function (q) {
    if (isUK(q)) out.push("usp");
    out.push(q);
  });
  return out;
}
function unitById(i) {
  return G.units.filter(function (u) {
    return u.id === +i;
  })[0];
}
function fxOpts(k, kind, id, P) {
  P = P || {};
  if (kind === "usp") {
    var uk = (FXSPEC[id] || []).filter(isUK)[0] || "uid",
      seen = {},
      o = [];
    fxOptsBase(k, uk, id, {}).forEach(function (x) {
      var u = unitById(x[0]);
      if (u && !seen[u.at]) {
        seen[u.at] = 1;
        o.push([u.at, cells[u.at].name]);
      }
    });
    return o;
  }
  var o2 = fxOptsBase(k, kind, id, P);
  if (isUK(kind) && P.usp !== undefined && P.usp !== "")
    o2 = o2.filter(function (x) {
      var u = unitById(x[0]);
      return u && u.at === +P.usp;
    });
  return o2;
}
var fxSt = null,
  SPACEK = [
    "at",
    "bat",
    "to",
    "mya",
    "tha",
    "own",
    "eat",
    "usp",
    "gat",
    "bbat",
    "rat",
    "rto",
    "sto",
    "tat",
    "sat",
    "anyat",
    "rv1",
    "rv2",
    "dun",
    "eat2",
    "zat",
    "uat",
  ];
var OPTPK = { s_c3: 1, ch_c2: 1, ch_c3: 1 };
function nextPick(spec, P) {
  for (var i = 0; i < spec.length; i++)
    if (SPACEK.indexOf(spec[i]) >= 0 && (P[spec[i]] === undefined || (P[spec[i]] === "" && !OPTPK[spec[i]])))
      return spec[i];
  return null;
}
function fxHl(valid) {
  cells.forEach(function (c) {
    if (c.g && c.g.classList) c.g.classList.remove("fxok");
  });
  (valid || []).forEach(function (n) {
    var c = cells[n];
    if (c && c.g && c.g.classList) c.g.classList.add("fxok");
  });
}
/* a card that targets a kingdom: clicking one of that kingdom's spaces on the map chooses it */
function fxPickKingdom(n) {
  if (!fxSt || !G || !cells[n] || !cells[n].owner) return false;
  var pk = ["pl", "bpl", "il_pl"].filter(function (q) {
    return specOf(fxSt.id).indexOf(q) >= 0;
  })[0];
  if (!pk) return false;
  var o = cells[n].owner;
  if (
    !fxOpts(acting, pk, fxSt.id, fxSt.p).some(function (x) {
      return +x[0] === o;
    })
  )
    return false;
  fxSt.p[pk] = o;
  fxSt.err = "";
  renderFx();
  return true;
}
/* picks whose value is "space|owner" (a group) still live on a space: the space part is what the map shows */
function fxCell(v) {
  return +String(v).split("|")[0];
}
function fxPickCell(n) {
  if (!fxSt || !G) return false;
  if (!fxSt.pick) return fxPickKingdom(n);
  var kind = fxSt.pick,
    all = fxOpts(acting, kind, fxSt.id, fxSt.p),
    here = all.filter(function (x) {
      return fxCell(x[0]) === n;
    }),
    ok = here.length > 0;
  fxSt.chs = null;
  if (ok && here.length > 1) {
    /* several groups share this space (e.g. two enemies in one battle): ask which */
    fxSt.chs = { kind: kind, opts: here };
    fxSt.err = "";
    renderFx();
    return true;
  }
  if (ok && String(here[0][0]).indexOf("|") >= 0) {
    fxSt.p[kind] = here[0][0];
    fxSt.err = "";
    fxSt.pick = nextPick(specOf(fxSt.id), fxSt.p);
    renderFx();
    return true;
  }
  /* Land Swap: clicking THEIR space while asked for yours fills in the kingdom and that space; yours comes next */
  if (!ok && kind === "mya" && specOf(fxSt.id).indexOf("tha") >= 0 && cells[n] && cells[n].owner) {
    var tp = fxOpts(acting, "tha", fxSt.id, {}).some(function (x) {
      return +x[0] === n;
    });
    if (tp) {
      fxSt.p.pl = cells[n].owner;
      fxSt.p.tha = n;
      fxSt.err = "";
      renderFx();
      return true;
    }
  }
  if (!ok) {
    fxSt.err = fxWhyNot(kind, fxSt.id, n);
    renderFx();
    return true;
  }
  fxSt.p[kind] = n;
  if (kind === "tha" && cells[n] && cells[n].owner) fxSt.p.pl = cells[n].owner;
  if (kind === "usp") fxSt.narrowAt = n;
  fxSt.err = "";
  fxSt.pick = nextPick(specOf(fxSt.id), fxSt.p);
  renderFx();
  return true;
}
/* why a space can't be picked for this step (replaced with specific reasons in 904-card-space-pick.js) */
function fxWhyNot(kind, id, n) {
  return "That space can\u2019t be used for this card \u2014 pick one of the glowing spaces.";
}
function fxCancel() {
  fxSt = null;
  try {
    perform({ a: "cardsel", i: -1 });
  } catch (e) {}
  renderFx();
}
function openFx(i, id, src) {
  var spec = specOf(id);
  if (fxNoTgt(id, acting)) {
    var cn0 = cardById(id);
    bmsg = "No valid targets for " + (cn0 ? cn0.name : "that card") + " right now.";
    render();
    return;
  }
  if (!spec.length) {
    var e = dcUse(dcCardEl(i, src), function () {
      return perform({ a: "playfx", i: i, p: {}, src: src });
    });
    if (e) {
      bmsg = e;
      logs.unshift("⚠ " + e);
      render();
    }
    return;
  }
  fxSt = { i: i, id: id, src: src, p: {}, err: "", pick: null };
  try {
    perform({ a: "cardsel", i: i, src: src || "" });
  } catch (e) {}
  if (!fxSt) return; /* the card left the hand meanwhile */
  fxSt.pick = nextPick(spec, fxSt.p);
  renderFx();
  fxAutoPlay(); /* 998-auto-pick.js: nothing to choose = play at once */
}
function fxOptsBase(k, kind, id, P) {
  var o = [],
    seen = {};
  if (fxOpts2(k, kind, id, P || {}, o)) return o;
  if (kind === "at" && id === "blood-create-abomination") {
    abSpaces(k).forEach(function (a) {
      o.push([a, cells[a].name + " (" + abGroup(k, a).length + " units)"]);
    });
  } else if (kind === "at" || kind === "bat") {
    G.units.forEach(function (u) {
      if (u.dead || u.cd || u.owner !== k || u.def !== "foot" || seen[u.at]) return;
      if (kind === "bat" && !battleAt(u.at)) return;
      seen[u.at] = 1;
      o.push([u.at, cells[u.at].name + " (" + footAt(k, u.at).length + " foot)"]);
    });
  } else if (kind === "to") {
    (id === "blood-blood-gate" ? bgCastles(k) : myCastleSpaces(k)).forEach(function (a) {
      if (id === "blood-blood-gate" && P && P.at !== undefined && +P.at === a) return;
      o.push([a, cells[a].name + (id === "blood-blood-gate" ? "" : " (castle)")]);
    });
  } else if (kind === "uid") {
    sacUnits(k).forEach(function (u) {
      if (id === "blood-dissolve" && (u.def === "foot" || cells[u.at].sea)) return;
      o.push([u.id, def(u.def).name + " at " + cells[u.at].name + " (cost " + def(u.def).cost + ")"]);
    });
  } else if (kind === "type") {
    roster().forEach(function (d) {
      if (d.elite || d.id === "castle" || d.id === "fort" || hasKw(d, "seaborne") || isFusedForm(d)) return;
      o.push([d.id, d.name + " (cost " + d.cost + ")"]);
    });
  }
  return o;
}
function renderFx() {
  renderFx0();
  positionFx();
  try {
    unitPickGlow();
  } catch (e) {}
}
function positionFx() {
  var X = document.getElementById("cd-fx");
  if (!X) return;
  X.hidden = !X.children.length;
  var hb = document.getElementById("handbar");
  if (hb)
    Array.prototype.forEach.call(hb.querySelectorAll(".hcard"), function (c) {
      c.classList.toggle("playing", !!fxSt && c.dataset.key === (fxSt.src || "h") + ":" + fxSt.i);
    });
  /* the hand stays visible while a card is being played, so other cards can still be seen */
}
function fxPickedName(kind, vo) {
  var v = fxSt.p[kind],
    m = vo.filter(function (x) {
      return String(x[0]) === String(v);
    })[0];
  return m && String(v).indexOf("|") >= 0 ? m[1] : cells[fxCell(v)].name;
}
var FXLB = {}; /* names of the steps of a card */
function renderFx0() {
  var X = document.getElementById("cd-fx");
  if (!X) return;
  X.innerHTML = "";
  fxHl(null);
  if (!G) return;
  var k = acting,
    C = ensureCards();
  pendingUI(X, k);
  if (!fxSt) return;
  if (fxSt.src !== "ar" && (fxSt.src === "th" ? (C.th && C.th[k]) || [] : C.hand[k])[fxSt.i] !== fxSt.id) {
    fxSt = null;
    return;
  }
  var c = cardById(fxSt.id),
    spec = specOf(fxSt.id);
  var box = mk("div", null, "crd");
  box.appendChild(mk("b", "Play " + c.name));
  var sr0 = sealRow(fxSt.id, fxSt.src === "th" ? "th" : "h");
  if (sr0) box.appendChild(sr0);
  box.appendChild(mk("div", c.text));
  var LB = {
    oa_fs: "Spend Faith",
    pa_en2: "Second enemy group",
    pa_mode: "Gold or cards",
    pa_pl: "Player",
    oa_mode: "Version",
    oa_en: "Enemy space",
    il_u: "Your unit",
    il_eu: "Enemy unit",
    il_grp: "Your group (space)",
    sp_own: "Allied space",
    sl_sea: "Sea space to freeze",
    sl_w1: "First space",
    sl_w2: "Second space (next to the first)",
    sl_wt: "Space you or an ally control",
    sl_dom: "Space at the centre of the dome",
    sl_snare: "Move units that step on it to",
    sl_ice: "Sea space for the trap",
    sl_reg: "Region (pick a space in it)",
    sl_brk: "Space with your wall or dome",
    sl_bat: "Battle space",
    sl_ctl: "Space you control",
    sl_frz: "Frozen sea space",
    sl_fgz: "Enemy group",
    sl_dlr: "Enemy group (no castle)",
    sl_sgs: "Sea space you control",
    sl_mon: "Empty land space for the trap",
    sm_adj: "Space to cover",
    sm_own: "Smoke space",
    sm_dst: "Leap to",
    sm_ag: "Allied group",
    sm_rg: "Region you control (pick a space in it)",
    sm_twin: "Copy of",
    sp_foe: "Space next to your units",
    sp_ign: "Ignited space",
    sp_any: "Space",
    sp_reg: "Region (pick a space in it)",
    sp_w1: "First space",
    sp_w2: "Second space",
    sp_wz: "Wizard (space)",
    sp_bat: "Battle space",
    sp_t2: "Place the second trap on",
    sp_rb1: "First allied space",
    sp_rb2: "Second allied space",
    il_bg: "Group to banish",
    il_to: "Becomes",
    il_eg: "Enemy group",
    il_pl: "Player",
    il_rps: "Your throw",
    il_ci: "Their card",
    il_n: "Your secret number",
    fuid: "Unit",
    fo_att: "Equipment",
    fo_tr: "Treasure to discard",
    fo_grp: "Group (space)",
    fo_tp: "Treasure to take",
    fo_dun: "Dungeon",
    st_own: "Space you control",
    st_con: "Castle or construction to link to your capital",
    st_mv: "Construction to move",
    st_to: "Its new space",
    st_cas: "Castle or Fortification",
    st_grp: "Group (space)",
    s_hit: "Target space",
    s_grp: "Group (space)",
    s_to: "Teleport to",
    s_bh: "Centre of the black hole",
    s_c1: "First space",
    s_c2: "Second space",
    s_c3: "Third space (optional)",
    s_w1: "First portal",
    s_w2: "Second portal",
    s_sf: "Space",
    s_wz: "Your wizards",
    s_lt: "Target space",
    at: "Space",
    bat: "Battle space",
    to: "Destination castle",
    uid: "Unit",
    type: "Create",
    mix: "Create",
    fuse: "Units to fuse",
    bt_sp: "Space you control",
    bt_gr: "Space with allied guardians",
    bt_dn: "Dungeon",
    bt_dna: "Dungeon next to your spaces",
    bt_tg: "Target space",
    bt_us: "Space with your units",
    bt_td: "Dungeon",
    ch_c1: "Empty land space",
    ch_c2: "Second space (Song only)",
    ch_c3: "Third space (Song only)",
    ch_en: "Enemy group (space)",
    ch_kc: "Space to teleport to",
    bt_cc: "Bonus copy",
    nb_kind: "Star",
    nb_sp: "Space you control (no star)",
    nb_st: "Space with your star",
    nb_to: "Move the star to",
    nb_s1: "First space",
    nb_s2: "Second space (touching the first)",
    nb_t1: "First space",
    nb_t2: "Second space (touching the first)",
    nb_t3: "Third space (touching both)",
    nb_cn: "Star in your constellation",
    nb_g1: "First bonus card",
    nb_g2: "Second bonus card",
    bt_bf: "Buff",
    bt_od: "Order",
    n: "How many",
    pl: "Player",
    mya: "Your empty space",
    tha: "Their empty space",
    euid: "Enemy unit",
    bmu: "Enemy units to bribe",
    tkn: "Units to buy out",
    eat: "Space",
    etype: "Unit type",
    mtype: "Unit",
    own: "Space you control",
    usp: "Space with the unit",
    gat: "Group (space)",
    bbat: "Battle space",
    rat: "Group (space)",
    rto: "Move to",
    sto: "Move to (next to the space)",
    smix: "Units to move",
    muid: "Unit",
    tat: "Place the trap on",
    sat: "Sea space",
    anyat: "Space",
    eat2: "Enemy group",
    uat: "Enemy group that moved",
    zat: "Space",
    xuid: "Enemy unit",
    rv1: "Your space",
    rv2: "Their space",
    dun: "Dungeon",
    bpl: "Enemy",
    hl: "Roll",
    auid: "Unit",
    tcard: "Treasure to steal",
  };
  FXLB = LB;
  fxSt.ukind = null;
  fxSt.cands = null;
  fxSt.ukOpen = false;
  fxSt.ukinds = [];
  spec.forEach(function (kind) {
    /* the "space with the unit" step is no longer a separate chore: pick the unit itself (list or map) */
    if (kind === "usp" && spec.some(isUK)) return;
    var lab = document.createElement("label");
    lab.textContent = LB[kind] || kind;
    if (SPACEK.indexOf(kind) >= 0) {
      var vo = fxOpts(k, kind, fxSt.id, fxSt.p),
        vv = vo.map(function (x) {
          return fxCell(x[0]);
        });
      if (fxSt.p[kind] !== undefined && fxSt.p[kind] !== "" && vv.indexOf(fxCell(fxSt.p[kind])) < 0) delete fxSt.p[kind];
      var opt = OPTPK[kind];
      if (opt && fxSt.ak && fxSt.ak[kind] && vv.length && fxSt.p[kind] === "") {
        /* an optional pick that had no spaces (skipped on its own) and now has some: ask for it */
        delete fxSt.p[kind];
        delete fxSt.ak[kind];
        fxSt.pick = kind;
      }
      if (opt && !vv.length && fxSt.p[kind] === undefined) {
        fxSt.p[kind] = "";
        (fxSt.ak = fxSt.ak || {})[kind] = 1;
        if (fxSt.pick === kind) fxSt.pick = nextPick(spec, fxSt.p);
      }
      var has = fxSt.p[kind] !== undefined && fxSt.p[kind] !== "",
        sp = mk(
          "span",
          has
            ? " " + fxPickedName(kind, vo)
            : opt && fxSt.p[kind] === ""
              ? " none (just link two)"
              : vv.length
                ? " click a space on the map"
                : " no valid space available",
        );
      sp.style.fontWeight = "600";
      lab.appendChild(sp);
      var pbt = mk("button", fxSt.pick === kind ? "Picking\u2026" : has ? "Change" : "Pick on map");
      pbt.type = "button";
      pbt.style.marginLeft = "8px";
      pbt.addEventListener("click", function () {
        fxSt.pick = fxSt.pick === kind ? null : kind;
        renderFx();
      });
      lab.appendChild(pbt);
      if (opt && kind !== "oa_en" && kind !== "bt_tg" && fxSt.p[kind] !== "" && vv.length) {
        var skb = mk("button", "Skip");
        skb.type = "button";
        skb.style.marginLeft = "6px";
        skb.addEventListener("click", function () {
          fxSt.p[kind] = "";
          if (fxSt.pick === kind) fxSt.pick = nextPick(spec, fxSt.p);
          renderFx();
        });
        lab.appendChild(skb);
      }
      if (fxSt.pick === kind) fxHl(vv);
      box.appendChild(lab);
      if (fxSt.chs && fxSt.chs.kind === kind) {
        var chb = mk("div", null, "row");
        fxSt.chs.opts.forEach(function (x) {
          var cb2 = mk("button", x[1]);
          cb2.type = "button";
          cb2.addEventListener("click", function () {
            fxSt.p[kind] = x[0];
            fxSt.chs = null;
            fxSt.pick = nextPick(spec, fxSt.p);
            renderFx();
          });
          chb.appendChild(cb2);
        });
        box.appendChild(chb);
      }
      return;
    }
    if (kind === "bmu" || kind === "tkn") {
      var mo = fxOpts(k, kind, fxSt.id, fxSt.p),
        mw2 = mk("div"),
        sm2 = mk("div", null, "hint"),
        tk = kind === "tkn";
      fxSt.p[kind] = tk ? fxSt.p[kind] || {} : fxSt.p[kind] || [];
      function upd2() {
        var tot = 0,
          cnt = 0;
        mo.forEach(function (x) {
          if (tk) {
            var n = +fxSt.p.tkn[x[0]] || 0;
            tot += n * x[3];
            cnt += n;
          } else if (fxSt.p.bmu.indexOf(x[0]) >= 0) {
            tot += x[2];
            cnt++;
          }
        });
        sm2.textContent =
          (cnt || "No") + " unit" + (cnt === 1 ? "" : "s") + " picked \u00b7 total " + tot + "g (you have " + G.gold[k] + "g)" + (tot > G.gold[k] ? " \u2014 not enough" : "");
      }
      if (!mo.length) mw2.appendChild(mk("span", "(none available)", "hint"));
      mo.forEach(function (x) {
        var rw = mk("div");
        rw.style.cssText = "display:flex;align-items:center;gap:8px;margin:3px 0";
        if (tk) {
          var nm = mk("span", x[1] + " \u00b7 " + x[3] + "g each");
          nm.style.flex = "1";
          var ni = document.createElement("input");
          ni.type = "number";
          ni.min = 0;
          ni.max = x[2];
          ni.style.width = "64px";
          ni.value = fxSt.p.tkn[x[0]] || 0;
          ni.setAttribute("aria-label", "How many of " + x[1]);
          ni.addEventListener("input", function () {
            var v = Math.max(0, Math.min(x[2], Math.floor(+ni.value || 0)));
            if (v) fxSt.p.tkn[x[0]] = v;
            else delete fxSt.p.tkn[x[0]];
            upd2();
          });
          rw.appendChild(nm);
          rw.appendChild(mk("span", "of " + x[2]));
          rw.appendChild(ni);
        } else {
          var lb2 = document.createElement("label"),
            cb = document.createElement("input");
          lb2.style.cssText = "display:flex;align-items:center;gap:6px;flex-direction:row";
          cb.type = "checkbox";
          cb.checked = fxSt.p.bmu.indexOf(x[0]) >= 0;
          cb.addEventListener("change", function () {
            var ix = fxSt.p.bmu.indexOf(x[0]);
            if (cb.checked && ix < 0) fxSt.p.bmu.push(x[0]);
            else if (!cb.checked && ix >= 0) fxSt.p.bmu.splice(ix, 1);
            upd2();
          });
          lb2.appendChild(cb);
          lb2.appendChild(document.createTextNode(x[1]));
          rw.appendChild(lb2);
        }
        mw2.appendChild(rw);
      });
      upd2();
      mw2.appendChild(sm2);
      lab.appendChild(mw2);
      box.appendChild(lab);
      return;
    }
    if (kind === "smix") {
      var sat0 = fxSt.p.gat,
        sw = mk("div");
      if (sat0 === undefined || sat0 === "") {
        sw.appendChild(mk("span", "Pick the space first.", "hint"));
      } else {
        var sg0 = myGrp(k, +sat0),
          sc = {},
          sn = [];
        sg0.forEach(function (u) {
          if (!sc[u.def]) {
            sc[u.def] = 0;
            sn.push(u.def);
          }
          sc[u.def]++;
        });
        if (!fxSt.p.smix || fxSt.p.smixAt !== sat0) {
          fxSt.p.smix = {};
          sn.forEach(function (id) {
            fxSt.p.smix[id] = sc[id];
          });
          fxSt.p.smixAt = sat0;
        }
        sn.forEach(function (id) {
          var rw = mk("div");
          rw.style.cssText = "display:flex;align-items:center;gap:8px;margin:3px 0";
          var nm = mk("span", def(id).name);
          nm.style.flex = "1";
          var ni = document.createElement("input");
          ni.type = "number";
          ni.min = 0;
          ni.max = sc[id];
          ni.style.width = "64px";
          ni.value = fxSt.p.smix[id] || 0;
          ni.setAttribute("aria-label", "How many " + def(id).name + " move");
          ni.addEventListener("input", function () {
            fxSt.p.smix[id] = Math.max(0, Math.min(sc[id], Math.floor(+ni.value || 0)));
          });
          rw.appendChild(nm);
          rw.appendChild(mk("span", "of " + sc[id]));
          rw.appendChild(ni);
          sw.appendChild(rw);
        });
      }
      lab.appendChild(sw);
      box.appendChild(lab);
      return;
    }
    if (kind === "fuse") {
      var fat = fxSt.p.at,
        fw = mk("div");
      if (fat === undefined || fat === "") {
        fw.appendChild(mk("span", "Pick the space first.", "hint"));
      } else {
        var fg = abGroup(k, +fat),
          fc = {},
          fn = [];
        fg.forEach(function (u) {
          if (!fc[u.def]) {
            fc[u.def] = 0;
            fn.push(u.def);
          }
          fc[u.def]++;
        });
        if (!fxSt.p.fuse || fxSt.p.fuseAt !== fat) {
          fxSt.p.fuse = {};
          /* up to 10 units are picked for you, with more you choose which ones */
          if (fg.length <= ABMAX)
            fn.forEach(function (id) {
              fxSt.p.fuse[id] = fc[id];
            });
          fxSt.p.fuseAt = fat;
        }
        var fs = mk("div", null, "hint");
        var fupd = function () {
          var t = 0;
          fn.forEach(function (id) {
            t += +fxSt.p.fuse[id] || 0;
          });
          fs.textContent = t + " / " + ABMAX + " units" + (t < 2 ? " (pick at least 2)" : t > ABMAX ? " (too many)" : "");
        };
        fn.forEach(function (id) {
          var rw = mk("div");
          rw.style.cssText = "display:flex;align-items:center;gap:8px;margin:3px 0";
          var nm = mk("span", def(id).name);
          nm.style.flex = "1";
          var ni = document.createElement("input");
          ni.type = "number";
          ni.min = 0;
          ni.max = fc[id];
          ni.style.width = "64px";
          ni.value = fxSt.p.fuse[id] || 0;
          ni.setAttribute("aria-label", "How many " + def(id).name + " to fuse");
          ni.addEventListener("input", function () {
            fxSt.p.fuse[id] = Math.max(0, Math.min(fc[id], Math.floor(+ni.value || 0)));
            fupd();
          });
          rw.appendChild(nm);
          rw.appendChild(mk("span", "of " + fc[id]));
          rw.appendChild(ni);
          fw.appendChild(rw);
        });
        fupd();
        fw.appendChild(fs);
      }
      lab.appendChild(fw);
      box.appendChild(lab);
      return;
    }
    if (kind === "mix") {
      if (!fxSt.p.mix) fxSt.p.mix = {};
      var mw = mk("div"),
        sm = mk("div", null, "hint");
      function upd() {
        var tc = 0,
          tn = 0;
        roster().forEach(function (d) {
          var c = +fxSt.p.mix[d.id] || 0;
          tc += c * d.cost;
          tn += c;
        });
        var av = fxSt.p.at !== undefined && fxSt.p.at !== "" ? footAt(k, +fxSt.p.at).length : 0;
        sm.textContent =
          "Total cost " + tc + " \u00b7 foot soldiers on the space: " + av + (tc > av ? " (not enough)" : "");
      }
      roster().forEach(function (d) {
        if (d.elite || d.id === "castle" || d.id === "fort" || hasKw(d, "seaborne") || isFusedForm(d)) return;
        var rw = mk("div");
        rw.style.cssText = "display:flex;align-items:center;gap:8px;margin:3px 0";
        var nm = mk("span", d.name + " (cost " + d.cost + ")");
        nm.style.flex = "1";
        var ni = document.createElement("input");
        ni.type = "number";
        ni.min = 0;
        ni.max = 20;
        ni.style.width = "64px";
        ni.value = fxSt.p.mix[d.id] || 0;
        ni.setAttribute("aria-label", "How many " + d.name);
        ni.addEventListener("input", function () {
          var v = Math.max(0, Math.min(20, Math.floor(+ni.value || 0)));
          if (v) fxSt.p.mix[d.id] = v;
          else delete fxSt.p.mix[d.id];
          upd();
        });
        rw.appendChild(nm);
        rw.appendChild(ni);
        mw.appendChild(rw);
      });
      upd();
      mw.appendChild(sm);
      lab.appendChild(mw);
      box.appendChild(lab);
      return;
    }
    if (kind === "oa_fs") {
      var fmax = typeof oaFaith === "function" ? oaFaith(k) : 0,
        fw2 = mk("span", null, "faithstep");
      fxSt.p.oa_fs = Math.max(0, Math.min(fmax, Math.floor(+fxSt.p.oa_fs || 0)));
      var fmin = mk("button", "\u2212"),
        fplus = mk("button", "+"),
        fval = mk("b", String(fxSt.p.oa_fs)),
        fnote = mk("span", " of " + fmax + " Faith", "hint");
      fmin.type = fplus.type = "button";
      fmin.setAttribute("aria-label", "Spend 1 less Faith");
      fplus.setAttribute("aria-label", "Spend 1 more Faith");
      fmin.disabled = fxSt.p.oa_fs <= 0;
      fplus.disabled = fxSt.p.oa_fs >= fmax;
      fmin.addEventListener("click", function () {
        fxSt.p.oa_fs = Math.max(0, fxSt.p.oa_fs - 1);
        renderFx();
      });
      fplus.addEventListener("click", function () {
        fxSt.p.oa_fs = Math.min(fmax, fxSt.p.oa_fs + 1);
        renderFx();
      });
      fw2.appendChild(fmin);
      fw2.appendChild(fval);
      fw2.appendChild(fplus);
      fw2.appendChild(fnote);
      lab.appendChild(fw2);
      box.appendChild(lab);
      return;
    }
    if (kind === "n") {
      var inp = document.createElement("input");
      inp.type = "number";
      inp.min = 1;
      inp.max = fxSt.id === "blood-sacrificial-pact" ? 10 : fxSt.id === "greed-hostile-takeover" ? 5 : 20;
      if (fxSt.p.n === undefined) fxSt.p.n = 1;
      inp.value = fxSt.p.n;
      inp.addEventListener("input", function () {
        fxSt.p.n = +inp.value || 1;
      });
      lab.appendChild(inp);
    } else {
      if (UNITK[kind]) {
        var ul = unitPickBlock(k, kind, spec);
        if (ul) {
          lab.appendChild(ul);
          box.appendChild(lab);
          return;
        }
      }
      if (isUK(kind) && (fxSt.p.usp === undefined || fxSt.p.usp === "")) {
        lab.appendChild(mk("span", " click a space first"));
        box.appendChild(lab);
        return;
      }
      var s = document.createElement("select"),
        op = fxOpts(k, kind, fxSt.id, fxSt.p),
        ask = op.length > 1;
      if (!op.length || ask) {
        var o0 = mk("option", ask ? "Choose\u2026" : "(none available)");
        o0.value = "";
        s.appendChild(o0);
      }
      op.forEach(function (x) {
        var o = mk("option", x[1]);
        o.value = x[0];
        s.appendChild(o);
      });
      var pk = kind === "bat" ? "bat" : kind;
      if (
        fxSt.p[pk] === undefined ||
        !op.some(function (x) {
          return String(x[0]) === String(fxSt.p[pk]);
        })
      )
        fxSt.p[pk] = op.length && !ask ? op[0][0] : "";
      s.value = fxSt.p[pk];
      s.addEventListener("change", function () {
        fxSt.p[pk] = s.value;
        renderFx();
      });
      if (ask && typeof fxTileBtn === "function") lab.appendChild(fxTileBtn(pk, op));
      else lab.appendChild(s);
    }
    box.appendChild(lab);
  });
  if (fxSt.err) box.appendChild(mk("p", fxSt.err, "hint"));
  var row = mk("div", null, "row"),
    go = mk("button", "Confirm");
  go.type = "button";
  go.addEventListener("click", function () {
    var miss = (fxSt.ukinds || []).filter(function (q) {
      return fxSt.p[q] === undefined || fxSt.p[q] === "";
    })[0];
    if (miss) {
      fxSt.err = "Pick a unit first \u2014 click one in the list or on the map.";
      renderFx();
      return;
    }
    var unch = spec.filter(function (q) {
      return (
        SPACEK.indexOf(q) < 0 && !isUK(q) && ["n", "mix", "smix", "fuse", "bmu", "tkn", "oa_fs"].indexOf(q) < 0 && fxSt.p[q] === "" && fxOpts(k, q, fxSt.id, fxSt.p).length > 1
      );
    })[0];
    if (unch) {
      fxSt.err = "Choose \u201c" + (LB[unch] || unch) + "\u201d first.";
      renderFx();
      return;
    }
    var np = nextPick(spec, fxSt.p);
    if (np) {
      fxSt.pick = np;
      fxSt.err = "Click a space on the map first.";
      renderFx();
      return;
    }
    var e = dcUse(dcCardEl(fxSt.i, fxSt.src), function () {
      return perform({ a: "playfx", i: fxSt.i, p: fxSt.p, src: fxSt.src });
    });
    if (e) {
      fxSt.err = e;
      renderFx();
    } else {
      fxSt = null;
      renderFx();
    }
  });
  var cn = mk("button", "Cancel");
  cn.type = "button";
  cn.addEventListener("click", fxCancel);
  row.appendChild(go);
  row.appendChild(cn);
  box.appendChild(row);
  X.appendChild(box);
}
function doDiscard(k, i) {
  var C = ensureCards(),
    id = C.hand[k][i],
    c = id && cardById(id);
  if (!c) return "That Event card isn\u2019t in your hand.";
  if (!G.ph && !sbFree()) return "You can discard once the game has started.";
  C.hand[k].splice(i, 1);
  if (bonusTake(C, k, id)) log(F[k].name + " discards a bonus " + c.name + ". It is destroyed.");
  else {
    C.disc[k].push(id);
    log(F[k].name + " discards " + c.name + ".");
  }
  return "";
}
/* Stargazing's bonus copies: C.bz[k][id] counts copies that are destroyed (not discarded) when played or discarded */
function bonusAdd(C, k, id) {
  C.bz = C.bz || [];
  C.bz[k] = C.bz[k] || {};
  C.bz[k][id] = (C.bz[k][id] || 0) + 1;
}
function bonusTake(C, k, id) {
  var b = C.bz && C.bz[k];
  if (!b || !b[id]) return false;
  b[id]--;
  return true;
}
function bonusCount(C, k, id) {
  return (C.bz && C.bz[k] && C.bz[k][id]) || 0;
}
function renderHand() {
  var H = document.getElementById("cd-hand");
  if (!H || !G) return;
  var ctb = document.getElementById("tab-cards");
  if (G.noCards) {
    var tb0 = document.getElementById("tr-box");
    if (G.dtreas) {
      try {
        renderTreasure();
      } catch (e) {}
      if (tb0) tb0.hidden = false;
    } else if (tb0) tb0.hidden = true;
    renderPlayers();
    return;
  }
  var C = ensureCards(),
    k = acting;
  document.getElementById("cd-who").textContent = "Your Event deck";
  var sd = document.getElementById("cd-mydeck"),
    sig = LIB.decks
      .map(function (d) {
        return d.id;
      })
      .join(",");
  if (sd.getAttribute("data-sig") !== sig) {
    sd.innerHTML = "";
    var o0 = mk("option", "Choose a deck\u2026");
    o0.value = "";
    sd.appendChild(o0);
    LIB.decks.forEach(function (d) {
      var o = mk("option", d.name);
      o.value = d.id;
      sd.appendChild(o);
    });
    sd.setAttribute("data-sig", sig);
  }
  sd.value = C.deck[k] || "";
  sd.disabled = G.ph !== 0 || !LIB.decks.length;
  var dk = deckById(C.deck[k]),
    info = document.getElementById("cd-deckinfo");
  info.textContent = !LIB.decks.length
    ? "Import cards first."
    : dk
      ? dk.tagline +
        (dk.kind === "none"
          ? "."
          : " \u00b7 " + C.pile[k].length + " cards in the draw pile.")
      : G.ph === 0
        ? "Pick your deck during Setup."
        : "No deck chosen.";
  H.innerHTML = "";
  var hand = C.hand[k];
  if (!hand.length) H.appendChild(mk("p", "Your hand is empty.", "hint"));
  hand.forEach(function (id, i) {
    var c = id && cardById(id);
    if (!c) {
      H.appendChild(mk("div", "(hidden card)", "crd"));
      return;
    }
    var r = mk("div", null, "crd"),
      dd = deckById(c.deck);
    r.appendChild(mk("b", c.name));
    r.appendChild(mk("span", c.phase || "\u2014", "pb"));
    if (dd) {
      var dn = mk("span", dd.name, "pb");
      dn.style.borderColor = dd.color;
      dn.style.color = dd.color;
      r.appendChild(dn);
    }
    r.appendChild(mk("div", c.text));
    var row = mk("div", null, "row");
    row.style.marginTop = "6px";
    var pb = mk("button", "Play"),
      ok = !c.phase || c.phase === "Any" || c.phase === PH[G.ph];
    pb.type = "button";
    pb.disabled = !ok;
    pb.title = ok ? "Announce the card and discard it" : "Play during the " + c.phase + " phase";
    pb.addEventListener("click", function () {
      if (FX[id]) {
        openFx(i, id);
        return;
      }
      var e = perform({ a: "play", i: i });
      if (e) {
        bmsg = e;
        logs.unshift("\u26a0 " + e);
        render();
      }
    });
    var db = mk("button", "Discard");
    db.type = "button";
    db.addEventListener("click", function () {
      perform({ a: "discard", i: i });
    });
    row.appendChild(pb);
    row.appendChild(db);
    r.appendChild(row);
    H.appendChild(r);
  });
  var thl = (C.th && C.th[k]) || [];
  thl.forEach(function (id, i) {
    var c = id && cardById(id);
    if (!c) {
      H.appendChild(mk("div", "(hidden trap)", "crd"));
      return;
    }
    var r = mk("div", null, "crd");
    r.appendChild(mk("b", c.name));
    r.appendChild(mk("span", "Trap \u00b7 not in hand", "pb"));
    r.appendChild(mk("div", c.text));
    var row = mk("div", null, "row");
    row.style.marginTop = "6px";
    var pb = mk("button", "Play"),
      okp = !c.phase || c.phase === "Any" || c.phase === PH[G.ph];
    pb.type = "button";
    pb.disabled = !okp;
    pb.title = okp ? "Place this trap (it is destroyed after use)" : "Play during the " + c.phase + " phase";
    pb.addEventListener("click", function () {
      openFx(i, id, "th");
    });
    row.appendChild(pb);
    r.appendChild(row);
    H.appendChild(r);
  });
  renderTreasure();
  renderPend();
  try {
    renderChat();
  } catch (e) {}
  var dr = document.getElementById("cd-draw");
  dr.disabled = !dk || dk.kind === "none" || hand.length >= hmax(k);
  var A = document.getElementById("cd-all");
  A.innerHTML = "";
  actSeats().forEach(function (q) {
    var r = mk("div", null, "urow"),
      dt = mk("span");
    dt.className = "dot";
    dt.style.borderColor = F[q].c;
    r.appendChild(dt);
    var d2 = deckById(C.deck[q]);
    r.appendChild(
      mk(
        "span",
        F[q].name +
          ": " +
          (d2 ? d2.name : "no deck yet") +
          " \u00b7 hand " +
          C.hand[q].length +
          " \u00b7 pile " +
          C.pile[q].length +
          " \u00b7 discard " +
          C.disc[q].length,
      ),
    );
    A.appendChild(r);
  });
  renderFx();
}
function renderTreasure() {
  var H = document.getElementById("tr-hand");
  if (!H || !G) return;
  var T = G.tr || { pile: seatArr(newList), hand: seatArr(newList), pk: seatArr(0), br: seatArr(0) },
    k = acting,
    hand = T.hand[k] || [];
  var info = document.getElementById("tr-info");
  info.textContent =
    (G.dtreas
      ? "Treasure comes from clearing dungeons: one card each time your heroes clear a whole dungeon (none while your hand is full)."
      : "In the Draw phase you draw a Treasure from your own deck instead of an Event card once your Event hand is full (no draw while your Treasure hand is full).") +
    " Hold up to " +
    tmax(k) +
    (sellPay(k)
      ? ". Sell any card for " + (T.br[k] === G.turn ? "10g (Treasure Broker)" : sellPay(k) + "g")
      : ". Discard any card for no gold") +
    "; it goes straight back into your deck. " +
    (T.pile[k] || []).length +
    " cards in the deck.";
  H.innerHTML = "";
  if (!hand.length) H.appendChild(mk("p", "You hold no Treasure.", "hint"));
  hand.forEach(function (e, i) {
    var r = mk("div", null, "crd");
    r.appendChild(mk("b", tName(e)));
    r.appendChild(mk("div", tText(e)));
    var row = mk("div", null, "row");
    row.style.marginTop = "6px";
    var sb = mk("button", sellPay(k, e) ? "Sell for " + sellPay(k, e) + "g" : "Discard");
    sb.type = "button";
    var fw = flyWarn(k, e);
    if (fw) sb.title = fw;
    sb.addEventListener("click", function () {
      if (flyWarn(k, e) && !window.confirm(flyWarn(k, e) + " Sell it anyway?")) return;
      var er = perform({ a: "tsell", i: i });
      if (er) {
        bmsg = er;
        logs.unshift("⚠ " + er);
        render();
      }
    });
    row.appendChild(sb);
    r.appendChild(row);
    H.appendChild(r);
  });
  var A = document.getElementById("tr-all");
  A.innerHTML = "";
  actSeats().forEach(function (q) {
    if (q === k) return;
    var r = mk("div", null, "urow"),
      dt = mk("span");
    dt.className = "dot";
    dt.style.borderColor = F[q].c;
    r.appendChild(dt);
    var l = (T.hand[q] || []).map(function (e) {
      return tName(e) + ": " + tText(e);
    });
    r.appendChild(mk("span", F[q].name + ": " + (l.length ? l.join(" · ") : "no Treasure")));
    A.appendChild(r);
  });
}
function renderPlayers() {
  var A = document.getElementById("cd-all");
  if (!A || !G) return;
  A.innerHTML = "";
  var C = ensureCards(),
    T = G.tr || { hand: seatArr(newList) },
    me = document.getElementById("cd-mine");
  if (me) me.hidden = !!G.noCards;
  if (crOn()) crPtRows(A);
  actSeats().forEach(function (q) {
    if (q === acting && actSeats().length > 1 && !(NET.role === "solo" || !multi()) && false) return;
    if (q === acting) return;
    var box = mk("div", null, "crd");
    var hd = mk("div", null, "row");
    hd.style.cssText = "align-items:center;gap:8px;margin:0";
    var dt = mk("span");
    dt.className = "dot";
    dt.style.borderColor = F[q].c;
    dt.style.background = F[q].c;
    hd.appendChild(dt);
    hd.appendChild(mk("b", F[q].name));
    hd.appendChild(cuTag(q));
    if (crOn()) hd.appendChild(crPtTag(q));
    box.appendChild(hd);
    var sp = cells.filter(function (c) {
        return ownC(c, q) && !c.sea;
      }).length,
      d2 = deckById(C.deck[q]);
    box.appendChild(
      mk(
        "div",
        sp + " spaces" + (G.art && G.art[q] ? " · " + G.art[q] + " artifact" + (G.art[q] === 1 ? "" : "s") : ""),
        "hint",
      ),
    );
    try {
      var cl = cuLine(q);
      if (cl) box.appendChild(mk("div", cl, "hint culine"));
    } catch (e) {}
    if (!G.noCards && G.sandbox) {
      var ch = mk("div", null);
      ch.style.margin = "4px 0";
      (C.hand[q] || []).forEach(function (id) {
        var c = cardById(id);
        if (!c) return;
        var sp = mk("span", c.name, "pb");
        sp.setAttribute("data-card", c.id);
        sp.style.cursor = "help";
        sp.style.marginRight = "4px";
        ch.appendChild(sp);
      });
      if (!(C.hand[q] || []).length) ch.appendChild(mk("span", "No Event cards", "hint"));
      box.appendChild(ch);
    }
    if (!G.noCards) {
      box.appendChild(
        mk(
          "div",
          "Deck: " +
            (d2 ? d2.name : "none yet") +
            " · " +
            (C.hand[q] || []).length +
            " Event card" +
            ((C.hand[q] || []).length === 1 ? "" : "s") +
            " in hand" +
            (C.th && C.th[q] && C.th[q].length
              ? " · " + C.th[q].length + " bonus card" + (C.th[q].length === 1 ? "" : "s") + " ready"
              : "") +
            " · " +
            (C.pile[q] || []).length +
            " left in deck",
          "hint",
        ),
      );
    }
    if (trOn()) {
      var tl = T.hand[q] || [];
      var tt = mk("div", null);
      tt.style.marginTop = "4px";
      if (!tl.length) tt.appendChild(mk("div", "No Treasure", "hint"));
      tl.forEach(function (e) {
        var r = mk("div", null);
        r.style.cssText = "border-left:2px solid #6b5a2a;padding:2px 0 2px 8px;margin:4px 0";
        r.appendChild(mk("b", tName(e)));
        r.appendChild(mk("div", tText(e), "hint"));
        tt.appendChild(r);
      });
      box.appendChild(tt);
    }
    if (!G.sandbox && isSeat(acting)) {
      var me = acting,
        ar = mk("div", null, "row allyrow"),
        rq = G.allyReq || [],
        inc = rq.filter(function (r) {
          return r.f === q && r.to === me;
        })[0],
        out = rq.filter(function (r) {
          return r.f === me && r.to === q;
        })[0],
        ab = function (t, it, cls) {
          var b = mk("button", t, cls || "");
          b.type = "button";
          b.addEventListener("click", function () {
            var e = perform(it);
            if (e) {
              bmsg = e;
              logs.unshift("⚠ " + e);
              render();
            }
          });
          ar.appendChild(b);
          return b;
        };
      if (crOn()) crGoldRow(box, me, q);
      else if (allied(me, q)) {
        (function () {
          var hu = G.units.filter(function (u) {
              return u.owner === me && !u.dead && autoHid(u);
            }),
            ht = (G.traps || []).filter(function (t) {
              return t.o === me && t.hid;
            });
          var dt = document.createElement("details");
          dt.className = "allyshare";
          var su = mk("summary", "Show hidden units & traps to " + F[q].name + " (" + (hu.length + ht.length) + ")");
          dt.appendChild(su);
          if (ALLYOPEN[q]) dt.open = true;
          dt.addEventListener("toggle", function () {
            ALLYOPEN[q] = dt.open;
          });
          if (!hu.length && !ht.length) dt.appendChild(mk("p", "You have no hidden units or traps right now.", "hint"));
          var grp = {};
          hu.forEach(function (u) {
            var key = u.at + "|" + u.def;
            (grp[key] = grp[key] || []).push(u);
          });
          var addRow = function (label, ids, tids, on) {
            var lb = document.createElement("label");
            lb.className = "chk";
            var cb = document.createElement("input");
            cb.type = "checkbox";
            cb.checked = on;
            cb.addEventListener("change", function () {
              var e = perform({ a: "allyshow", to: q, ids: ids, tids: tids, on: cb.checked });
              if (e) {
                bmsg = e;
                logs.unshift("\u26a0 " + e);
                render();
              }
            });
            lb.appendChild(cb);
            lb.appendChild(document.createTextNode(label));
            dt.appendChild(lb);
          };
          Object.keys(grp).forEach(function (key) {
            var us = grp[key],
              d = def(us[0].def);
            addRow(
              icon(us[0]) +
                " " +
                (d ? d.name : us[0].def) +
                (us.length > 1 ? " \u00d7" + us.length : "") +
                " at " +
                cells[us[0].at].name,
              us.map(function (u) {
                return u.id;
              }),
              [],
              us.every(function (u) {
                return u.shw && u.shw[q];
              }),
            );
          });
          ht.forEach(function (t) {
            addRow(
              trapIcon(t.t) + " " + TRAPT_NAME(t.t) + " trap at " + cells[t.at].name,
              [],
              [t.id],
              !!(t.shw && t.shw[q]),
            );
          });
          box.appendChild(dt);
        })();
        box.appendChild(
          mk(
            "div",
            "🤝 Allied — your units can pass through and share each other’s spaces and fight side by side. Shared spaces count as yours for both of you, and become unclaimed if the alliance breaks.",
            "hint allyst on",
          ),
        );
        ab("Break alliance", { a: "allybrk", to: q });
      } else if (inc) {
        box.appendChild(mk("div", "🤝 " + F[q].name + " wants to form an alliance with you.", "hint allyst ask"));
        ab("Accept alliance", { a: "allyans", to: q, yes: 1 }, "pri");
        ab("Decline", { a: "allyans", to: q, yes: 0 });
      } else if (out) {
        box.appendChild(mk("div", "Alliance offer sent — waiting for " + F[q].name + " to answer.", "hint allyst"));
        ab("Withdraw offer", { a: "allycancel", to: q });
      } else if (!G.noally) {
        var pb = ab("Offer an alliance (" + ALLYCOST + "g)", { a: "allyreq", to: q });
        if (pb && !G.sandbox && (G.gold[me] | 0) < ALLYCOST) pb.disabled = true;
      }
      ar.style.marginTop = "6px";
      box.appendChild(ar);
    }
    A.appendChild(box);
  });
  if (!A.children.length) A.appendChild(mk("p", "No other kingdoms.", "hint"));
}
function renderHandBar() {
  var H = document.getElementById("handbar");
  if (!H) return;
  if (!G || (G.noCards && !G.dtreas) || G.ph === undefined) {
    H.hidden = true;
    ["pickbar", "cpprompt"].forEach(function (x) {
      var e = document.getElementById(x);
      if (e) e.remove();
    });
    return;
  }
  H.hidden = false;
  H.innerHTML = "";
  var C = ensureCards(),
    k = acting,
    ph = PH[G.ph],
    T = G.tr || { hand: seatArr(newList), br: [] },
    n = 0;
  var lb = mk("span", "Your hand", "hlb");
  H.appendChild(lb);
  function card(cls, name, sub, text, btn, fn, ok, tip, key, cid, wy) {
    var d = mk("div", null, "hcard" + (cls ? " " + cls : ""));
    if (key) d.dataset.key = key;
    if (cid) d.setAttribute("data-card", cid);
    d.title = text;
    d.appendChild(mk("b", name));
    d.appendChild(mk("span", sub, "hph"));
    d.appendChild(mk("span", cid ? cardBlurb(cid, text) : text, "ht"));
    if (cid) {
      var fq = cardFlav(cardById(cid));
      if (fq) d.appendChild(mk("span", "\u201c" + fq + "\u201d", "hq"));
    }
    var row = mk("div", null, "hb");
    if (btn && !ok && cls !== "tre") d.classList.add("nop");
    if (wy) row.appendChild(wnButton(wy, k));
    else if (btn) {
      var b = mk("button", btn);
      b.type = "button";
      b.disabled = !ok;
      if (tip) b.title = tip;
      b.addEventListener("click", fn);
      row.appendChild(b);
    }
    d.appendChild(row);
    if (btn && fn && cls !== "tre") {
      d.classList.add("hdragable");
      d.addEventListener("pointerdown", function (ev) {
        cardDown(ev, d, fn, ok, tip);
      });
    }
    H.appendChild(d);
    n++;
    return row;
  }
  (C.hand[k] || []).forEach(function (id, i) {
    var c = id && cardById(id);
    if (!c) return;
    var dd = deckById(c.deck),
      /* why it can't be played now, null = it can (998-why-not) */
      wy = whyNot(id, k),
      ok = !wy;
    var iscs = id === "fate-counterspell" || id === "stars-counterspell" || id === "pact-unweave",
      cdr = iscs
        ? card(
            "",
            c.name,
            (c.phase || "Any") + " phase" + (dd ? " · " + dd.name : ""),
            c.text,
            "Counter",
            function () {
              var e = dcUse(cdr.parentNode, function () {
                return perform({ a: "counter", as: k, cid: id });
              });
              if (e) {
                bmsg = e;
                logs.unshift("\u26a0 " + e);
                render();
              }
            },
            false,
            crOn() ? "Lights up when the god casts a surprise spell" : "Lights up when another player plays an Event card",
            "h:" + i,
          )
        : card(
            "",
            c.name,
            (c.phase || "Any") + " phase" + (dd ? " · " + dd.name : ""),
            c.text,
            "Play",
            function () {
              if (FX[id]) {
                openFx(i, id);
                return;
              }
              var e = dcUse(cdr.parentNode, function () {
                return perform({ a: "play", i: i });
              });
              if (e) {
                bmsg = e;
                logs.unshift("\u26a0 " + e);
                render();
              }
            },
            ok,
            wy ? wy.l : "",
            "h:" + i,
            id,
            wy,
          );
    if (iscs) {
      cdr.parentNode.dataset.cs = "1";
      cdr.parentNode.classList.remove("hdragable");
    }
    try {
      cdr.parentNode.dataset.deck = dd ? (dd.kind ? "" : dd.id) : "";
      if (dd && dd.color) cdr.parentNode.style.setProperty("--dc", dd.color);
      if (cardFlav(c)) cdr.parentNode.title = crTx(c.text) + "\n\n\u201c" + cardFlav(c) + "\u201d";
    } catch (e) {}
    var cpm = !!(C.cp && C.cp[k]),
      dok = cpm || !!G.ph || sbFree(),
      db = mk("button", "Discard");
    db.type = "button";
    db.disabled = !dok;
    db.title = cpm
      ? ((C.cpn && C.cpn[k]) || "Discard") + ": discard this card"
      : dok
        ? "Discard this Event card (any phase)"
        : "Discard once the game has started";
    if (cpm) {
      db.classList.add("cpdb");
      cdr.parentNode.classList.add("cpsel");
    }
    db.addEventListener("click", function () {
      var e = dcUse(cdr.parentNode, function () {
        return perform(cpm ? { a: "cpdisc", i: i } : { a: "discard", i: i });
      });
      if (e) {
        bmsg = e;
        logs.unshift("\u26a0 " + e);
        render();
      }
    });
    cdr.appendChild(db);
  });
  try {
    cpPrompt(k);
  } catch (e) {}
  try {
    pickBar(k);
  } catch (e) {}
  ((C.th && C.th[k]) || []).forEach(function (id, i) {
    var c = id && cardById(id);
    if (!c) return;
    var twy = whyNot(id, k, "th"),
      ok = !twy;
    var trw = card(
      "trp",
      c.name,
      "Trap · " + (c.phase || "Any") + " phase",
      c.text,
      "Place",
      function () {
        openFx(i, id, "th");
      },
      ok,
      twy ? twy.l : "",
      "th:" + i,
      id,
      twy,
    );
    try {
      var tdd = deckById(c.deck);
      trw.parentNode.dataset.deck = tdd ? tdd.id : "";
      if (tdd && tdd.color) trw.parentNode.style.setProperty("--dc", tdd.color);
    } catch (e) {}
  });
  hoSort(H, k); /* 998-hand-order.js */
  (T.hand[k] || []).forEach(function (e, i) {
    var pay = sellPay(k, e);
    var trr = card(
      "tre",
      tName(e),
      "Treasure · passive",
      tText(e),
      pay ? "Sell " + pay + "g" : "Discard",
      function () {
        if (flyWarn(k, e) && !window.confirm(flyWarn(k, e) + " Sell it anyway?")) return;
        var er = dcUse(trr.parentNode, function () {
          return perform({ a: "tsell", i: i });
        });
        if (er) {
          bmsg = er;
          logs.unshift("⚠ " + er);
          render();
        }
      },
      true,
    );
  });
  try {
    renderPend();
  } catch (e) {}
  positionFx();
  if (!n)
    H.appendChild(
      mk(
        "span",
        G.ph === 0
          ? "No Event cards yet. Event cards are drawn automatically each Draw phase."
          : G.sandbox
            ? "No Event cards in hand. Add any Event card from Sandbox tools."
            : "No Event cards in hand. You draw automatically each Draw phase.",
        "hempty",
      ),
    );
}
function initHand() {
  document.getElementById("cd-mydeck").addEventListener("change", function (e) {
    if (!e.target.value) return;
    var err = perform({ a: "deck", deck: e.target.value });
    if (err) {
      bmsg = err;
      logs.unshift("\u26a0 " + err);
      render();
    }
  });
  document.getElementById("cd-draw").addEventListener("click", function () {
    var err = perform({ a: "draw" });
    if (err) {
      logs.unshift("\u26a0 " + err);
      render();
    }
  });
}
window.RealmCards = {
  parse: parseCards,
  get: function () {
    return LIB;
  },
  set: function (l) {
    LIB = l;
    libChanged();
  },
  builtin: builtinLib,
};
window.RealmSim = function () {
  return {
    get G() {
      return G;
    },
    cells: cells,
    regs: regs,
    PH: PH,
    FX: FX,
    fxOpts: fxOpts,
    specOf: specOf,
    nextPick: nextPick,
    SPACEK: SPACEK,
    computeReach: computeReach,
    castlesOf: castlesOf,
    priceFor: priceFor,
    placeCheck: placeCheck,
    actSeats: actSeats,
    roster: roster,
    def: def,
    kw: kw,
    cardById: cardById,
    perform: perform,
    income: income,
    eliteFor: eliteFor,
    promoteCheck: promoteCheck,
    retreatOptions: retreatOptions,
    reinfOptions: reinfOptions,
    quiet: function (v) {
      SIMQUIET = !!v;
    },
    render: function () {
      render();
    },
    tmax: tmax,
    endPend: function () {
      if (G && G.pend) endPend(G.pend.tok);
    },
    deckById: deckById,
    LIB: function () {
      return LIB;
    },
    logs: function () {
      return logs;
    },
    acting: function (k) {
      acting = k;
    },
  };
};
window.RealmDebug = function () {
  return {
    chatGot: chatGot,
    chatRoute: chatRoute,
    NET: NET,
    perform: perform,
    applyIntent: applyIntent,
    exportMap: exportMap,
    snapshot: snapshot,
    G: G,
    cells: cells,
    regs: regs,
    api: {
      kw: kw,
      contested: function () {
        return contested();
      },
      tDraw: tDraw,
      applyHit: function (x, t, res, a) {
        return dealHit(x, t, res, a);
      },
      fstrike: fstrike,
      karc: karc,
      build: build,
      promote: promote,
      promoteCheck: promoteCheck,
      eliteFor: eliteFor,
      income: income,
      assistRolls: assistRolls,
      stormSurge: stormSurge,
      dungeons: dungeons,
      routeVia: routeVia,
      stRoadChains: stRoadChains,
      drawFor: drawFor,
      clockText: clockText,
      polWin: polWin,
      winRank: winRank,
      ilSmokeScreen: ilSmokeScreen,
      cardShort: function () {
        return CARDSHORT;
      },
      cardBlurb: cardBlurb,
      cardSeals: cardSeals,
      seals: function () {
        return SEALS;
      },
      helpOpen: helpOpen,
      setMoveSel: function (ids, at) {
        moveSel = ids;
        sel = at;
      },
      moveTo: moveTo,
      fxPickCell: fxPickCell,
      batchQuote: batchQuote,
      waitingForMe: waitingForMe,
      declaredBattles: declaredBattles,
      showScreen: showScreen,
      render: render,
      tokenKwIcons: tokenKwIcons,
      rollBoxPos: rollBoxPos,
      openFx: openFx,
      fxState: function () {
        return fxSt;
      },
      unitBadges: unitBadges,
      unitFxList: unitFxList,
      showSum: showSum,
      unitGroupLine: unitGroupLine,
      cardSeals: cardSeals,
      sealClean: sealClean,
      unitLook: unitLook,
      moveSelIds: function () {
        return Object.keys(moveSel)
          .filter(function (k) {
            return moveSel[k];
          })
          .map(Number);
      },
      exportGame: exportGame,
      decodeGame: decodeGame,
      importGame: importGame,
      animBusy: function () {
        return !!ABUSY || AQ.length > 0;
      },
      attackSpace: attackSpace,
      tokClick: tokClick,
      legalDist: legalDist,
      applyHits: applyHits,
      rollSet: rollSet,
      pickTarget: pickTarget,
      fightRound: fightRound,
      startBattles: startBattles,
      inB: inB,
      calcReach: calcReach,
      reinfOptions: reinfOptions,
      joinFrom: joinFrom,
      runAmok: runAmok,
      placeCheck: placeCheck,
      dealHit: dealHit,
      pres: pres,
      sidesOf: sidesOf,
    },
  };
};
var CHAT = { log: {}, unread: {}, to: 0, built: false };
function chatMe() {
  return NET.role === "guest" ? NET.seat : 1;
}
function chatOn() {
  return (NET.role === "host" || NET.role === "guest") && !!G && !G.sandbox;
}
function chatPeers() {
  var me = chatMe();
  return seatKs().filter(function (k) {
    return k !== me && NET.seats && NET.seats[k] && (!isOff(k) || crNine(k)) && crPals(me, k);
  });
}
function chatRoute(from, to, tx) {
  tx = String(tx || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 300);
  if (!tx) return "Write a message first.";
  if (!isSeat(to) || to === from || !NET.seats[to]) return "That kingdom isn’t in this game.";
  if (!crPals(from, to)) return "The god’s side and the team can’t write to each other.";
  var m = { f: from, to: to, tx: tx, ts: Date.now() },
    send = function (k) {
      if (k === 1) chatGot(m);
      else {
        var c = NET.conns[k];
        if (c && c.open) c.send({ t: "chat", m: m });
      }
    };
  if (to !== 1 && !(NET.conns[to] && NET.conns[to].open)) return F[to].name + " isn’t connected right now.";
  send(to);
  send(from);
  return "";
}
function chatSend(to, tx) {
  if (NET.role === "guest") {
    if (NET.conn && NET.conn.open) {
      NET.conn.send({ t: "chat", to: to, tx: tx });
      return "";
    }
    return "Not connected to the host.";
  }
  if (NET.role === "host") return chatRoute(1, to, tx);
  return "Messages work in online games.";
}
function chatGot(m) {
  if (!m || !F[m.f] || !F[m.to]) return;
  var me = chatMe(),
    o = m.f === me ? m.to : m.f;
  (CHAT.log[o] = CHAT.log[o] || []).push(m);
  if (CHAT.log[o].length > 200) CHAT.log[o].shift();
  if (m.f !== me) {
    var seeing = chatSeen() && CHAT.to === o && !document.hidden;
    if (!seeing) {
      CHAT.unread[o] = (CHAT.unread[o] || 0) + 1;
      chatToast(m);
    }
    if (!CHAT.to) CHAT.to = o;
  }
  renderChat();
}
function chatToast(m) {
  notifyToast(m.f, (crGpSeat(m.f) ? crGpName() : F[m.f].name) + " messaged you", m.tx.length > 70 ? m.tx.slice(0, 70) + "\u2026" : m.tx, function () {
    CHAT.to = m.f;
    showTab("cards");
    renderChat();
    var i = document.getElementById("chat-in");
    if (i) i.focus();
  });
}
function notifyToast(seat, title, text, onClick) {
  try {
    var t = document.getElementById("chattoast");
    if (t) t.parentNode.removeChild(t);
    t = document.createElement("button");
    t.type = "button";
    t.id = "chattoast";
    t.setAttribute("role", "status");
    var sw = mk("span", null, "cpsw");
    sw.style.background = (PAL[FC[seat]] || PAL[0]).c;
    t.appendChild(sw);
    var tx = mk("span");
    tx.appendChild(mk("b", title));
    tx.appendChild(mk("span", text, "ctx"));
    t.appendChild(tx);
    t.addEventListener("click", function () {
      if (t.parentNode) t.parentNode.removeChild(t);
      if (onClick) onClick();
    });
    document.body.appendChild(t);
    setTimeout(function () {
      t.classList.add("out");
      setTimeout(function () {
        if (t.parentNode) t.parentNode.removeChild(t);
      }, 400);
    }, 6000);
    uiChime("chat");
  } catch (e) {}
}
function renderChat() {
  var sec = document.getElementById("chatsec");
  if (!sec) return;
  var on = chatOn(),
    peers = on ? chatPeers() : [];
  sec.hidden = !on;
  var tot = 0;
  Object.keys(CHAT.unread).forEach(function (k) {
    if (peers.indexOf(+k) >= 0) tot += CHAT.unread[k] || 0;
  });
  var arq =
    G && !G.sandbox
      ? (G.allyReq || []).filter(function (r) {
          return ctl(r.to);
        }).length
      : 0;
  var kb = document.getElementById("kbadge");
  if (kb) {
    kb.textContent = arq ? String(arq) : "";
    kb.hidden = !arq;
  }
  var tcb = document.getElementById("tab-cards");
  if (tcb) {
    tcb.hidden = false;
  }
  var cbd = document.getElementById("chatbadge");
  if (cbd) {
    cbd.textContent = tot ? String(tot) : "";
    cbd.hidden = !tot;
  }
  var bd = document.getElementById("cardbadge");
  if (bd) {
    bd.textContent = tot ? String(tot) : "";
    bd.hidden = !tot;
  }
  try {
    allyWatch();
  } catch (e) {}
  if (!on) return;
  if (!CHAT.built) {
    CHAT.built = true;
    document.getElementById("chatsec").addEventListener("toggle", function () {
      if (this.open) renderChat();
    });
    document.getElementById("chat-f").addEventListener("submit", function (ev) {
      ev.preventDefault();
      var i = document.getElementById("chat-in");
      if (!CHAT.to || !i.value.trim()) return;
      var e = chatSend(CHAT.to, i.value);
      if (e) {
        logs.unshift("⚠ " + e);
        render();
      } else i.value = "";
    });
  }
  if (peers.indexOf(CHAT.to) < 0) CHAT.to = peers[0] || 0;
  if (chatSeen() && CHAT.to) CHAT.unread[CHAT.to] = 0;
  var bar = document.getElementById("chat-to");
  bar.innerHTML = "";
  peers.forEach(function (k) {
    var b = mk("button", null, "chatk");
    b.type = "button";
    b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", String(k === CHAT.to));
    var dt = mk("span");
    dt.className = "dot";
    dt.style.borderColor = F[k].c;
    dt.style.background = F[k].c;
    b.appendChild(dt);
    b.appendChild(document.createTextNode(crGpSeat(k) ? crGpName() : F[k].name));
    if (CHAT.unread[k]) {
      var u = mk("span", String(CHAT.unread[k]), "badge");
      b.appendChild(u);
    }
    b.addEventListener("click", function () {
      CHAT.to = k;
      CHAT.unread[k] = 0;
      renderChat();
    });
    bar.appendChild(b);
  });
  var L = document.getElementById("chat-log"),
    f = document.getElementById("chat-f"),
    list = CHAT.log[CHAT.to] || [],
    me = chatMe(),
    key = CHAT.to + ":" + list.length;
  f.hidden = !peers.length;
  if (!peers.length) {
    L.innerHTML = "";
    L.appendChild(mk("p", "No other players are connected yet.", "hint"));
    return;
  }
  if (L.getAttribute("data-k") === key) return;
  L.setAttribute("data-k", key);
  L.innerHTML = "";
  if (!list.length) L.appendChild(mk("p", "No messages with " + F[CHAT.to].name + " yet.", "hint"));
  list.forEach(function (m) {
    var r = mk("div", null, "cmsg" + (m.f === me ? " me" : ""));
    r.style.borderColor = (PAL[FC[m.f]] || PAL[0]).c;
    var hd = mk(
      "div",
      (m.f === me ? "You" : F[m.f].name) +
        " · " +
        new Date(m.ts).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
      "cmh",
    );
    r.appendChild(hd);
    r.appendChild(mk("div", m.tx, "cmt"));
    L.appendChild(r);
  });
  L.scrollTop = L.scrollHeight;
}
var curTab = "zone",
  TABS = ["zone", "roster", "online", "cards", "log"];
function chatSeen() {
  var d = document.getElementById("chatsec");
  return curTab === "zone" && !!d && d.open && !d.hidden && !document.hidden;
}
function showTab(t) {
  if (t === "cards") {
    t = "zone";
    var cs = document.getElementById("chatsec");
    if (cs && !cs.hidden) cs.open = true;
    setTimeout(function () {
      var kx = document.getElementById("kbox");
      if (kx && kx.scrollIntoView) kx.scrollIntoView({ block: "nearest" });
    }, 0);
  }
  curTab = t;
  setTimeout(renderChat, 0);
  TABS.forEach(function (k) {
    var p = document.getElementById("pane-" + k),
      b = document.getElementById("tab-" + k);
    if (p) p.hidden = k !== t;
    if (b) b.setAttribute("aria-selected", String(k === t));
  });
}
function badge(n) {
  var e = document.getElementById("tabbadge");
  e.textContent = n || "";
  e.hidden = !n;
}
function initTurnUI() {
  var A = document.getElementById("actsel");
  A.addEventListener("change", function () {
    CRLOC = +A.value > 100 ? +A.value - 100 : 0;
    acting = CRLOC ? CRS : +A.value;
    moveSel = {};
    bmsg = "";
    render();
  });
  document.getElementById("nextph").addEventListener("click", function () {
    if (!multi()) perform({ a: "next" });
    else perform({ a: "ready", as: 1 });
  });
  document.getElementById("eliteopt").addEventListener("click", function () {
    perform({ a: "elites" });
  });
  document.getElementById("ovbtn").addEventListener("click", function () {
    showIntro(true);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && G) {
      hideTip();
      if (upOpen && !reach && !Object.keys(moveSel).length) {
        closePop();
        return;
      }
      moveSel = {};
      reach = null;
      render();
    }
  });
  TABS.forEach(function (k) {
    var tb = document.getElementById("tab-" + k);
    if (tb)
      tb.addEventListener("click", function () {
        showTab(k);
      });
  });
  document.getElementById("net-host").addEventListener("click", hostGame);
  document.getElementById("net-join").addEventListener("click", joinGame);
  document.getElementById("net-leave").addEventListener("click", leaveNet);
  document.getElementById("net-copy").addEventListener("click", function () {
    var u = location.href.split("#")[0] + "#join=" + NET.code;
    try {
      navigator.clipboard.writeText(u).then(
        function () {
          netMsg("Invite link copied.");
        },
        function () {
          netMsg(u);
        },
      );
    } catch (e) {
      netMsg(u);
    }
  });
  var mb = document.getElementById("menubtn"),
    ml = document.getElementById("menulist");
  function closeMenu() {
    ml.hidden = true;
    mb.setAttribute("aria-expanded", "false");
  }
  mb.addEventListener("click", function (e) {
    e.stopPropagation();
    var open = ml.hidden;
    ml.hidden = !open;
    mb.setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("click", closeMenu);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenu();
  });
}
function expandPlan(off) {
  off = off || [];
  var own = cells.map(function (c) {
      return off[c.owner] ? 0 : c.owner || 0;
    }),
    caps = seatArr(0).slice(1);
  cells.forEach(function (c, n) {
    if (c.cap) caps[c.cap - 1] = n;
  });
  var land = [];
  cells.forEach(function (c, n) {
    if (!c.sea && !c.dungeon) land.push(n);
  });
  function ok(w) {
    return !own[w] && !cells[w].sea && !cells[w].dungeon;
  }
  function jit(n, f) {
    return (((((n + 1) * 2654435761 + (f + 1) * 40503) >>> 0) % 1000) / 1000) * 30;
  }
  for (var more = true; more;) {
    more = false;
    for (var f = 0; f < MAXP; f++) {
      if (off[f + 1] || !cells.some(function (c) { return c.cap === f + 1; })) continue;
      var opts = [];
      land.forEach(function (q) {
        if (own[q] === f + 1)
          cells[q].nb.forEach(function (w) {
            if (ok(w)) {
              if (opts.indexOf(w) < 0) opts.push(w);
            } else if (cells[w].dungeon)
              cells[w].nb.forEach(function (w2) {
                if (ok(w2) && opts.indexOf(w2) < 0) opts.push(w2);
              });
          });
      });
      if (!opts.length) continue;
      var cp = cells[caps[f]].p,
        pick = opts[0],
        ps = 1e9;
      opts.forEach(function (w) {
        var v = Math.hypot(cells[w].p[0] - cp[0], cells[w].p[1] - cp[1]) + jit(w, f);
        if (v < ps) {
          ps = v;
          pick = w;
        }
      });
      own[pick] = f + 1;
      more = true;
    }
  }
  var lc = [],
    lseen = {};
  land.forEach(function (q) {
    if (own[q] || lseen[q]) return;
    var cp = [q];
    lseen[q] = 1;
    for (var i = 0; i < cp.length; i++)
      cells[cp[i]].nb.forEach(function (w) {
        if (ok(w) && !lseen[w]) {
          lseen[w] = 1;
          cp.push(w);
        }
      });
    lc.push(cp);
  });
  lc.sort(function (a, b) {
    return b.length - a.length;
  });
  lc.forEach(function (comp) {
    var cnt = seatArr(0);
    land.forEach(function (q) {
      if (own[q]) cnt[own[q]]++;
    });
    var best = 1,
      bs = 1e9;
    for (var k = 1; k <= MAXP; k++) {
      if (off[k]) continue;
      var nd = 1e9;
      comp.forEach(function (q) {
        land.forEach(function (o) {
          if (own[o] === k) {
            var d = Math.hypot(cells[o].p[0] - cells[q].p[0], cells[o].p[1] - cells[q].p[1]);
            if (d < nd) nd = d;
          }
        });
      });
      var sc = cnt[k] * 1000 + nd;
      if (sc < bs) {
        bs = sc;
        best = k;
      }
    }
    comp.forEach(function (q) {
      own[q] = best;
    });
  });
  return own;
}
function expandHomelands(off) {
  var own = expandPlan(off);
  cells.forEach(function (c, n) {
    if (!c.sea && !c.dungeon) c.owner = own[n];
  });
  regs.forEach(function (g) {
    if (!g.home) {
      g.cells.forEach(function (q) {
        cells[q].reg = -1;
      });
      g.cells = [];
    }
  });
  for (var k = 1; k <= MAXP; k++) {
    var g = regs.filter(function (x) {
      return x.home === k;
    })[0];
    if (!g) continue;
    g.cells = [];
    g.biome = "home" + k;
    cells.forEach(function (c, n) {
      if (c.owner === k && !c.sea && !c.dungeon) {
        c.reg = regs.indexOf(g);
        c.t = "home" + k;
        g.cells.push(n);
      }
    });
    var n2 = g.cells.length,
      sx = 0,
      sy = 0;
    g.cells.forEach(function (q) {
      sx += cells[q].p[0];
      sy += cells[q].p[1];
    });
    sx /= n2;
    sy /= n2;
    var b = g.cells[0],
      bd2 = 1e9;
    g.cells.forEach(function (q) {
      var d = Math.hypot(cells[q].p[0] - sx, cells[q].p[1] - sy);
      if (d < bd2) {
        bd2 = d;
        b = q;
      }
    });
    g.badge = b;
    g.bonus = n2;
  }
  regs.forEach(function (g) {
    delete g.tx;
  });
  draw();
  log("Each homeland has expanded to fill the map.");
}
function spread() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
  var caps = seatArr(-1).slice(1);
  cells.forEach(function (c, n) {
    if (c.cap) caps[c.cap - 1] = n;
  });
  cells.forEach(function (c) {
    c.owner = 0;
  });
  caps.forEach(function (q, k) {
    if (q >= 0) cells[q].owner = k + 1;
  });
  logs = [];
  log("Influence spreads outward from the capitals.");
  render();
  timer = setInterval(function () {
    var moved = 0;
    for (var f = 0; f < MAXP; f++) {
      if (caps[f] < 0) continue;
      var opts = [];
      mainLand.forEach(function (q) {
        if (cells[q].owner === f + 1)
          cells[q].nb.forEach(function (w) {
            if (!cells[w].owner && !cells[w].sea && opts.indexOf(w) < 0) opts.push(w);
          });
      });
      if (!opts.length) continue;
      var cp = cells[caps[f]].p,
        pick = opts[0],
        ps = 1e9;
      opts.forEach(function (w) {
        var v = Math.hypot(cells[w].p[0] - cp[0], cells[w].p[1] - cp[1]) + R() * 30;
        if (v < ps) {
          ps = v;
          pick = w;
        }
      });
      cells[pick].owner = f + 1;
      moved++;
    }
    render();
    if (!moved) {
      clearInterval(timer);
      timer = null;
      log("The whole island has been claimed.");
      render();
      save();
    }
  }, 90);
}
function pickType() {
  var m = (NET.lobby && NET.lobby.mt) || "random";
  if (m !== "random") return m;
  var q = Math.random();
  var all = ["ring", "arch", "continent"].concat(Object.keys(MSTYLES));
  return all[Math.floor(q * all.length)];
}
function pickSize() {
  /* against the Waking God the number of kingdoms decides */
  if (crMapOn()) return lobOn() > 2 ? "l" : "m";
  if (NET.lobby && NET.lobby.pz) NET.lobby.ms = psSize(NET.lobby);
  var z = NET.lobby && NET.lobby.ms;
  return z === "s" || z === "l" ? z : "m";
}
