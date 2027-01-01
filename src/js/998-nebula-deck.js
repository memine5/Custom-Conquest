/* ===== Nebula deck (Request FK): stars and constellations. This replaces the old Stars cards (the old effect code in
   510-stars-deck.js stays, Arcana spells and the boss Starfall still use it). The deck id is still "stars".
   A star is a marker on a space its owner controls, one star per space: G.fx.nb[seat] = {on, st:{space:kind}, gd}
     on  Constellation Lore was played (without it stars only work on their own space)
     st  the stars, kind = red | white | brown | neutron | nebula | hole
     gd  turn Grand Design was played (all stars link this turn)
   A constellation = 3 or more stars on touching spaces (or all stars, from 2 on, with Grand Design). Its spaces are the star spaces and the
   spaces they surround. A star's effect works on its own space and, once it is in a constellation, on every space of that
   constellation. Effects never stack: nbAt(k, n) lists each kind once, 1 = own star only, 2 = through a constellation. ===== */
var NBKINDS = ["red", "white", "brown", "neutron", "nebula", "hole"],
  NBNAME = {
    red: "Red Supergiant",
    white: "White Dwarf",
    brown: "Brown Dwarf",
    neutron: "Neutron Star",
    nebula: "Nebula",
    hole: "Black Hole",
  },
  NBCOL = { red: "#e8483b", white: "#f4f4ff", brown: "#b07a44", neutron: "#6fdcff", nebula: "#c58cff", hole: "#1a0f2e" },
  NBICON = { red: "🔴", white: "⚪", brown: "🟤", neutron: "💫", nebula: "🌌", hole: "⚫" };
function nbId(n) {
  return { Supernova: "stars-nb-supernova", "Black Hole": "stars-nb-black-hole" }[n] || "stars-" + slug(n);
}
var NBCARD = {};
NBKINDS.forEach(function (k) {
  NBCARD[k] = nbId(NBNAME[k]);
});
var NBV = 0,
  NBC = { v: -1, g: null, o: {} };
function nbFx() {
  var f = ensureFx();
  if (!f.nb) f.nb = [];
  return f;
}
function nbSt(k) {
  var f = nbFx();
  if (!f.nb[k]) f.nb[k] = { on: 0, st: {}, gd: 0 };
  return f.nb[k];
}
function nbRaw(k) {
  var s = G && G.fx && G.fx.nb && G.fx.nb[k];
  return s && s.st ? s : null;
}
function nbOn(k) {
  var s = nbRaw(k);
  return !!(s && s.on);
}
function nbStarsOf(k) {
  var s = nbRaw(k);
  return s
    ? Object.keys(s.st)
        .map(Number)
        .filter(function (n) {
          return s.st[n];
        })
    : [];
}
function nbTouch() {
  NBV++;
}
/* the constellations of one seat: [{stars:[space], cover:[space], kinds:{kind:1}, n:star count}] */
function nbGroups(k) {
  if (NBC.g !== G || NBC.v !== NBV || NBC.t !== G.turn) NBC = { v: NBV, g: G, t: G.turn, o: {} };
  if (NBC.o[k]) return NBC.o[k];
  var s = nbRaw(k),
    out = [];
  NBC.o[k] = out;
  if (!s || !s.on) return out;
  var stars = nbStarsOf(k),
    seen = {},
    comps = [];
  if (s.gd === G.turn && stars.length >= 2) comps.push(stars.slice());
  else
    stars.forEach(function (n) {
      if (seen[n]) return;
      var comp = [],
        q = [n];
      seen[n] = 1;
      while (q.length) {
        var a = q.pop();
        comp.push(a);
        cells[a].nb.forEach(function (w) {
          if (!seen[w] && s.st[w]) {
            seen[w] = 1;
            q.push(w);
          }
        });
      }
      if (comp.length >= 3) comps.push(comp);
    });
  comps.forEach(function (comp) {
    var cover = comp.slice(),
      set = {},
      kinds = {};
    comp.forEach(function (n) {
      set[n] = 1;
      kinds[s.st[n]] = 1;
    });
    cells.forEach(function (c, m) {
      if (set[m] || c.dungeon || !c.nb.length) return;
      if (
        c.nb.every(function (w) {
          return set[w];
        })
      )
        cover.push(m);
    });
    out.push({ stars: comp, cover: cover, kinds: kinds, n: comp.length });
  });
  return out;
}
/* what the stars of seat k do on space n: {kind: 1 (its own star) | 2 (through a constellation)} */
function nbAt(k, n) {
  var s = nbRaw(k),
    r = {};
  if (!s) return r;
  if (s.st[n]) r[s.st[n]] = 1;
  nbGroups(k).forEach(function (g) {
    if (g.cover.indexOf(n) < 0) return;
    Object.keys(g.kinds).forEach(function (kd) {
      r[kd] = 2;
    });
  });
  return r;
}
function nbOwn(o, n, kind) {
  return nbAt(o, n)[kind] || 0;
}
/* the strongest effect of a star kind against seat o on space n, and which seat made it */
function nbFoe(o, n, kind) {
  var best = 0,
    who = 0;
  if (!G || !G.fx || !G.fx.nb) return { l: 0, k: 0 };
  for (var k = 1; k < G.fx.nb.length; k++) {
    if (!G.fx.nb[k] || k === o || !foe(k, o)) continue;
    var l = nbAt(k, n)[kind] || 0;
    if (l > best) {
      best = l;
      who = k;
    }
  }
  return { l: best, k: who };
}
function nbLand(n) {
  return !!cells[n] && !cells[n].dungeon;
}
function nbFree(k, n) {
  return nbLand(n) && ownC(cells[n], k) && !(nbRaw(k) && nbRaw(k).st[n]);
}
function nbPlace(k, n, kind) {
  n = +n;
  if (NBKINDS.indexOf(kind) < 0) return "Pick a star.";
  if (!nbLand(n) || !ownC(cells[n], k)) return "Pick a space you control.";
  var s = nbSt(k);
  if (s.st[n]) return "That space already has a star.";
  s.st[n] = kind;
  nbTouch();
  G.fx.nbq = (G.fx.nbq || []).concat([{ at: n, k: k, kind: kind, t: G.turn, id: G.nid++ }]).slice(-8);
  log(NBICON[kind] + " " + F[k].name + " places a " + NBNAME[kind] + " star at " + cells[n].name + ".");
  return "";
}
function nbRemove(k, n) {
  var s = nbRaw(k);
  if (s && s.st[n]) {
    delete s.st[n];
    nbTouch();
  }
}
/* a star is lost with its space */
function nbPrune() {
  if (!G || !G.fx || !G.fx.nb) return;
  G.fx.nb.forEach(function (s, k) {
    if (!s || !s.st || noSeat(k)) return;
    Object.keys(s.st).forEach(function (n) {
      if (!ownC(cells[n], k)) {
        delete s.st[n];
        nbTouch();
        log("✨ " + F[k].name + " loses the star at " + cells[n].name + " with the space.");
      }
    });
  });
}
(function () {
  var c0 = commit;
  commit = function () {
    try {
      nbPrune();
    } catch (e) {}
    return c0.apply(this, arguments);
  };
})();
function nbWithin(a, d) {
  var seen = {},
    q = [[a, 0]];
  seen[a] = 1;
  var out = [];
  while (q.length) {
    var e = q.shift();
    if (e[1] > 0) out.push(e[0]);
    if (e[1] >= d) continue;
    cells[e[0]].nb.forEach(function (w) {
      if (!seen[w]) {
        seen[w] = 1;
        q.push([w, e[1] + 1]);
      }
    });
  }
  return out;
}
/* ---- cards: texts, flavour, lasting ---- */
var NBGIFT = NBKINDS.map(function (kd) {
  return NBCARD[kd];
});
BC.stars.forEach(function (c) {
  var id = nbId(c[2]);
  CARDWORDS[id] = [c[3], c[3], c[3]];
});
Object.assign(FLAV, {
  "stars-constellation-lore": "Connect the dots, and the heavens draw your borders.",
  "stars-red-supergiant": "Old, swollen and stubborn.",
  "stars-white-dwarf": "Small and bright. It wants to win.",
  "stars-brown-dwarf": "A star that never quite lit.",
  "stars-neutron-star": "A teaspoon of it would crush a mountain.",
  "stars-nebula": "Where stars are born, there is gold in the dust.",
  "stars-nb-black-hole": "All things fall inward, eventually.",
  "stars-star-chart": "Every card you hold is a little piece of the sky.",
  "stars-grand-design": "Every dot, joined. One picture at last.",
  "stars-frozen-sky": "The night holds its breath.",
  "stars-nb-supernova": "Every star burns out. Some take an army with them.",
  "stars-echo-star": "The light you see left long ago. Now there is more of it.",
  "stars-stellar-drift": "Stars move. Slowly. Mostly.",
  "stars-twin-stars": "They orbit each other and nothing else.",
  "stars-stellar-gift": "Make a wish twice.",
  "stars-starfall-sky": "Where the sky falls, it falls in threes.",
});
SEALIDS.lasting.push(nbId("Constellation Lore"));
/* ---- effects of the stars ---- */
/* Red Supergiant: Tough */
(function () {
  var k0 = kw;
  kw = function (u, k) {
    if (k === "tough" && u && !u.dead && u.at !== undefined && G && G.fx && G.fx.nb) {
      try {
        if (nbOwn(u.owner, u.at, "red")) return true;
      } catch (e) {}
    }
    return k0.apply(this, arguments);
  };
  /* White Dwarf +1 and Brown Dwarf -1 to rolls (neither stacks) */
  var r0 = rollSet;
  rollSet = function (b, us) {
    var out = r0.apply(this, arguments);
    try {
      if (G && G.fx && G.fx.nb)
        out.forEach(function (x) {
          if (!x.u || x.u.at === undefined) return;
          var d = 0;
          if (nbOwn(x.o, x.u.at, "white")) d++;
          if (nbFoe(x.o, x.u.at, "brown").l && !priClean(x.u)) d--;
          if (d) {
            x.v += d;
            x.hit = x.v >= RULES.hit;
          }
        });
    } catch (e) {}
    return out;
  };
  /* Nebula: gold */
  var i0 = income;
  income = function (k) {
    var v = i0.apply(this, arguments);
    try {
      if (!isOff(k)) v += nbIncome(k);
    } catch (e) {}
    return v;
  };
  /* Black Hole: -1 move, and in a constellation no retreat and no reinforcing */
  var m0 = mvOf;
  mvOf = function (u) {
    var m = m0.apply(this, arguments);
    try {
      if (m > 0 && u && u.at !== undefined && G && G.fx && G.fx.nb && nbFoe(u.owner, u.at, "hole").l && !priClean(u)) return m - 1;
    } catch (e) {}
    return m;
  };
  var ro = retreatOptions;
  retreatOptions = function (b, o) {
    try {
      if (nbFoe(o, b.at, "hole").l === 2) return [];
    } catch (e) {}
    return ro.apply(this, arguments);
  };
  var rf = reinfOptions;
  reinfOptions = function (b, o) {
    var out = rf.apply(this, arguments);
    try {
      Object.keys(out).forEach(function (n) {
        if (nbFoe(o, +n, "hole").l === 2) delete out[n];
      });
    } catch (e) {}
    return out;
  };
  /* Neutron Star: enemy groups that enter take an attack; a Black Hole also drains one move on entering */
  var ss = stormSurge;
  stormSurge = function (n, mo, moved, from) {
    ss.apply(this, arguments);
    try {
      nbEnter(n, mo, moved, from);
    } catch (e) {}
  };
})();
function nbIncome(k) {
  var s = nbRaw(k);
  if (!s) return 0;
  var g = 0,
    inC = {};
  nbGroups(k).forEach(function (grp) {
    grp.stars.forEach(function (n) {
      inC[n] = 1;
    });
    if (grp.kinds.nebula) g += 2 * grp.n;
  });
  nbStarsOf(k).forEach(function (n) {
    if (s.st[n] === "nebula" && !inC[n]) g += 2;
  });
  return g;
}
/* like Storm surge, for the whole constellation: a group that comes in from outside is attacked once by every Neutron Star in it;
   a star outside a constellation does it for its own space. How many stars of seat k attack a group that goes from -> n */
function nbNeutrons(k, n, from) {
  var s = nbRaw(k),
    c = 0,
    inC = false;
  if (!s) return 0;
  nbGroups(k).forEach(function (g) {
    if (g.stars.indexOf(n) >= 0) inC = true;
    if (g.cover.indexOf(n) < 0 || g.cover.indexOf(from) >= 0) return;
    g.stars.forEach(function (w) {
      if (s.st[w] === "neutron") c++;
    });
  });
  if (!inC && s.st[n] === "neutron" && from !== n) c++;
  return c;
}
function nbEnter(n, mo, moved, from) {
  if (!G || !G.fx || !G.fx.nb || mo === 9) return;
  var mu = (moved || []).filter(function (u) {
    return u && !u.dead && u.at === n && u.owner === mo;
  });
  if (!mu.length) return;
  G.fx.nb.forEach(function (s, k) {
    if (!s || k === mo || !foe(k, mo)) return;
    var c = nbNeutrons(k, n, from);
    if (!c) return;
    var h = spDice(c, 6),
      on0 = qkMark();
    log("💫 " + (c === 1 ? "A Neutron Star attacks " : c + " Neutron Stars attack ") + F[mo].name + "’s units that moved to " + cells[n].name + ": " + h + (h === 1 ? " hit." : " hits."));
    spHit(k, n, mo, h, "nb-neutron", mu.map(function (u) { return u.id; }));
    qkMark(on0, n, "star");
  });
  if (nbFoe(mo, n, "hole").l)
    mu.forEach(function (u) {
      if (u.left > 0) u.left--;
    });
}
(function () {
  var NM = { "nb-neutron": "Neutron Star", "nb-nova": "Supernova" },
    IC = { "nb-neutron": "💫", "nb-nova": "💥" },
    tn = TRAPT_NAME,
    ti = trapIcon;
  TRAPT_NAME = function (t) {
    return NM[t] || tn(t);
  };
  trapIcon = function (t) {
    return IC[t] || ti(t);
  };
})();
/* what a kind of star does: the text of its card */
function nbText(kd) {
  var c = null;
  BC.stars.forEach(function (x) {
    if (nbId(x[2]) === NBCARD[kd]) c = x;
  });
  return c ? c[3] : "";
}
/* the star rules for a space, shown when you click it */
(function () {
  var m0 = markTxt;
  markTxt = function (n) {
    var o = m0.apply(this, arguments);
    try {
      if (!G || !G.fx || !G.fx.nb) return o;
      G.fx.nb.forEach(function (s, k) {
        if (!s || !s.st || noSeat(k) || !F[k]) return;
        var grp = nbGroups(k).filter(function (g) {
          return g.cover.indexOf(n) >= 0;
        })[0];
        if (grp) {
          /* the whole constellation: one line per kind of star, with how many there are (counted amounts grow with the count) */
          var cnt = {};
          grp.stars.forEach(function (q) {
            cnt[s.st[q]] = (cnt[s.st[q]] || 0) + 1;
          });
          o += " ✨ " + F[k].name + "’s constellation of " + grp.n + " stars:";
          NBKINDS.forEach(function (kd) {
            if (!cnt[kd]) return;
            var t = nbText(kd).replace(/^Place an? [^.]*? on a space you control\. /, "");
            if (kd === "nebula") t = "Gain " + 2 * grp.n + "g each Income phase (2g for each of the " + grp.n + " stars).";
            o += " " + NBICON[kd] + " " + NBNAME[kd] + (cnt[kd] > 1 ? " x" + cnt[kd] : "") + ": " + t;
          });
          return;
        }
        var kd0 = s.st[n];
        if (kd0) o += " ✨ " + F[k].name + "’s " + NBNAME[kd0] + " star: " + nbText(kd0).replace(/^Place an? [^.]*? on a space you control\. /, "");
      });
    } catch (e) {}
    return o;
  };
})();
/* ---- the cards ---- */
function nbNeedLore(k) {
  return nbOn(k) ? "" : "Play Constellation Lore first. Constellations only work after that.";
}
FX[nbId("Constellation Lore")] = function (k) {
  nbSt(k).on = 1;
  nbTouch();
  log("🌌 " + F[k].name + " studies Constellation Lore. Their stars can link into constellations.");
  return "";
};
FXSPEC[nbId("Constellation Lore")] = [];
NBKINDS.forEach(function (kd) {
  FX[NBCARD[kd]] = function (k, p) {
    return nbPlace(k, p.nb_sp, kd);
  };
  FXSPEC[NBCARD[kd]] = ["nb_sp"];
});
FX[nbId("Star Chart")] = function (k, p) {
  var n = +p.nb_sp,
    kd = String(p.nb_kind);
  if (NBKINDS.indexOf(kd) < 0) return "Pick a star.";
  if (!nbFree(k, n)) return "Pick a space you control with no star.";
  drawFor(k, 1);
  return nbPlace(k, n, kd);
};
FXSPEC[nbId("Star Chart")] = ["nb_kind", "nb_sp"];
FX[nbId("Grand Design")] = function (k) {
  var e = nbNeedLore(k);
  if (e) return e;
  if (nbStarsOf(k).length < 2) return "You need at least 2 stars.";
  nbSt(k).gd = G.turn;
  nbTouch();
  log("🌌 " + F[k].name + "’s Grand Design links all " + nbStarsOf(k).length + " stars into one constellation this turn.");
  return "";
};
FXSPEC[nbId("Grand Design")] = [];
function nbGroupAt(k, n) {
  return nbGroups(k).filter(function (g) {
    return g.stars.indexOf(n) >= 0;
  })[0];
}
FX[nbId("Frozen Sky")] = function (k, p) {
  var g = nbGroupAt(k, +p.nb_cn);
  if (!g) return "Pick a star in one of your constellations.";
  var n = 0;
  G.units.forEach(function (u) {
    if (u.dead || u.cd || u.owner === k || !foe(k, u.owner) || g.cover.indexOf(u.at) < 0 || isCastle(u)) return;
    setSt(u, "Frozen", G.turn, { nq: 1 });
    n++;
  });
  log("🌌 " + F[k].name + "’s Frozen Sky freezes " + n + " enemy unit" + (n === 1 ? "" : "s") + " in their constellation.");
  return "";
};
FXSPEC[nbId("Frozen Sky")] = ["nb_cn"];
FX[nbId("Supernova")] = function (k, p) {
  var g = nbGroupAt(k, +p.nb_cn);
  if (!g) return "Pick a star in one of your constellations.";
  var h = 2 * g.n,
    spots = g.cover.filter(function (n) {
      return nbLand(n);
    });
  g.stars.forEach(function (n) {
    nbRemove(k, n);
  });
  log("💥 " + F[k].name + "’s " + g.n + " stars go Supernova. Each enemy space in the constellation takes " + h + " hits.");
  spots.forEach(function (n) {
    sEnemyOwners(k, n).forEach(function (o) {
      trapHit({ o: k, t: "nb-nova" }, n, o, h);
    });
  });
  return "";
};
FXSPEC[nbId("Supernova")] = ["nb_cn"];
FX[nbId("Echo Star")] = function (k, p) {
  var a = +p.nb_st,
    n = +p.nb_sp,
    s = nbRaw(k);
  if (!s || !s.st[a]) return "Pick one of your stars.";
  if (!nbFree(k, n)) return "Pick another space you control with no star.";
  return nbPlace(k, n, s.st[a]);
};
FXSPEC[nbId("Echo Star")] = ["nb_st", "nb_sp"];
FX[nbId("Stellar Drift")] = function (k, p) {
  var a = +p.nb_st,
    n = +p.nb_to,
    s = nbRaw(k);
  if (!s || !s.st[a]) return "Pick one of your stars.";
  if (!nbFree(k, n) || nbWithin(a, 2).indexOf(n) < 0) return "Pick a space you control with no star, up to 2 spaces away.";
  var kd = s.st[a];
  delete s.st[a];
  s.st[n] = kd;
  nbTouch();
  log("🌌 " + F[k].name + " drifts a " + NBNAME[kd] + " star from " + cells[a].name + " to " + cells[n].name + ".");
  return "";
};
FXSPEC[nbId("Stellar Drift")] = ["nb_st", "nb_to"];
FX[nbId("Twin Stars")] = function (k, p) {
  var a = +p.nb_s1,
    b = +p.nb_s2,
    kd = String(p.nb_kind);
  if (NBKINDS.indexOf(kd) < 0) return "Pick a star.";
  if (!nbFree(k, a) || !nbFree(k, b) || a === b || !adj(a, b)) return "Pick two touching spaces you control with no star.";
  nbPlace(k, a, kd);
  return nbPlace(k, b, kd);
};
FXSPEC[nbId("Twin Stars")] = ["nb_kind", "nb_s1", "nb_s2"];
FX[nbId("Stellar Gift")] = function (k, p) {
  var a = String(p.nb_g1),
    b = String(p.nb_g2);
  if (NBGIFT.indexOf(a) < 0 || NBGIFT.indexOf(b) < 0) return "Pick two star cards.";
  var C = ensureCards();
  C.th = C.th || seatArr(newList);
  C.th[k].push(a, b);
  plog(k, "🌌 Stellar Gift: you gain a bonus " + cardById(a).name + " and a bonus " + cardById(b).name + ".");
  log("🌌 " + F[k].name + " gains two bonus star cards from a Stellar Gift.");
  return "";
};
FXSPEC[nbId("Stellar Gift")] = ["nb_g1", "nb_g2"];
FX[nbId("Starfall Sky")] = function (k, p) {
  var t = [+p.nb_t1, +p.nb_t2, +p.nb_t3];
  if (
    t.some(function (n) {
      return !nbFree(k, n);
    }) ||
    t[0] === t[1] ||
    t[1] === t[2] ||
    t[0] === t[2] ||
    !adj(t[0], t[1]) ||
    !adj(t[1], t[2]) ||
    !adj(t[0], t[2])
  )
    return "Pick three spaces you control with no star that all touch each other.";
  t.forEach(function (n) {
    nbPlace(k, n, NBKINDS[Math.floor(Math.random() * NBKINDS.length)]);
  });
  return "";
};
FXSPEC[nbId("Starfall Sky")] = ["nb_t1", "nb_t2", "nb_t3"];
/* ---- pick lists ---- */
var NBSPK = ["nb_sp", "nb_st", "nb_to", "nb_s1", "nb_s2", "nb_t1", "nb_t2", "nb_t3", "nb_cn"];
SPACEK.push.apply(SPACEK, NBSPK);
(function () {
  var o2 = fxOpts2;
  fxOpts2 = function (k, kind, id, P, o) {
    if (NBSPK.indexOf(kind) < 0 && ["nb_kind", "nb_g1", "nb_g2"].indexOf(kind) < 0) return o2(k, kind, id, P, o);
    function add(n) {
      o.push([n, cells[n].name]);
    }
    var free = function (n) {
      return nbFree(k, n);
    };
    if (kind === "nb_kind") {
      NBKINDS.forEach(function (kd) {
        o.push([kd, NBICON[kd] + " " + NBNAME[kd], nbText(kd)]);
      });
    } else if (kind === "nb_g1" || kind === "nb_g2") {
      NBKINDS.forEach(function (kd) {
        o.push([NBCARD[kd], NBICON[kd] + " " + NBNAME[kd], nbText(kd)]);
      });
    } else if (kind === "nb_sp") {
      cells.forEach(function (c, n) {
        if (free(n) && (id !== nbId("Echo Star") || !P.nb_st || +P.nb_st !== n)) add(n);
      });
    } else if (kind === "nb_st") {
      nbStarsOf(k).forEach(function (n) {
        o.push([n, cells[n].name + " (" + NBNAME[nbRaw(k).st[n]] + ")"]);
      });
    } else if (kind === "nb_to") {
      if (P.nb_st !== undefined && P.nb_st !== "")
        nbWithin(+P.nb_st, 2).forEach(function (n) {
          if (free(n)) add(n);
        });
    } else if (kind === "nb_s1" || kind === "nb_t1") {
      cells.forEach(function (c, n) {
        if (free(n)) add(n);
      });
    } else if (kind === "nb_s2" || kind === "nb_t2") {
      var a = kind === "nb_s2" ? P.nb_s1 : P.nb_t1;
      if (a !== undefined && a !== "")
        cells[+a].nb.forEach(function (n) {
          if (free(n)) add(n);
        });
    } else if (kind === "nb_t3") {
      if (P.nb_t1 !== undefined && P.nb_t1 !== "" && P.nb_t2 !== undefined && P.nb_t2 !== "")
        cells[+P.nb_t1].nb.forEach(function (n) {
          if (free(n) && n !== +P.nb_t2 && adj(n, +P.nb_t2)) add(n);
        });
    } else if (kind === "nb_cn") {
      nbGroups(k).forEach(function (g) {
        g.stars.forEach(add);
      });
    }
    return true;
  };
  var w0 = fxWhyNot;
  fxWhyNot = function (kind, id, n) {
    var m = {
      nb_sp: "Choice: a space you control with no star.",
      nb_st: "Choice: a space with one of your stars.",
      nb_to: "Choice: a space you control with no star, up to 2 spaces from the star.",
      nb_s1: "Choice: a space you control with no star.",
      nb_s2: "Choice: a space you control with no star that touches the first space.",
      nb_t1: "Choice: a space you control with no star.",
      nb_t2: "Choice: a space you control with no star that touches the first space.",
      nb_t3: "Choice: a space you control with no star that touches both other spaces.",
      nb_cn: "Choice: a star in one of your constellations.",
    };
    return m[kind] || w0(kind, id, n);
  };
})();
/* ---- the map: star markers and constellation outlines ---- */
var NBSIG = "";
(function () {
  var r0 = render;
  render = function () {
    r0.apply(this, arguments);
    try {
      var old = document.getElementById("starlayer");
      if (!G || !G.fx || !G.fx.nb || mtOn() || !G.fx.nb.some(function (s) { return s && s.st && Object.keys(s.st).length; })) {
        if (old) old.remove();
        NBSIG = "";
        return;
      }
      var sig = G.fx.nb
        .map(function (s, k) {
          return s && s.st ? k + ":" + s.on + ":" + s.gd + ":" + JSON.stringify(s.st) : "";
        })
        .join("|") + "@" + G.turn + abMarksOn();
      if (old && old.isConnected && sig === NBSIG) return;
      if (old) old.remove();
      NBSIG = sig;
      var ref = document.getElementById("roadlayer") || (typeof tokG !== "undefined" && tokG);
      if (!ref || !ref.parentNode) return;
      var g = el("g", { id: "starlayer", "pointer-events": "none" });
      ref.parentNode.insertBefore(g, ref);
      G.fx.nb.forEach(function (s, k) {
        /* the stars of the Void Weaver have their own picture (998-ability-marks) */
        if (!s || !s.st || (noSeat(k) && abMarksOn())) return;
        var col = (F[k] && F[k].c) || "#ec5fa6";
        nbGroups(k).forEach(function (grp) {
          var set = {};
          grp.cover.forEach(function (n) {
            set[n] = 1;
            el("path", { d: cells[n].d, fill: col, "fill-opacity": 0.16, stroke: "none" }, g);
          });
          if (!(s.gd === G.turn)) {
            var edges = [];
            grp.cover.forEach(function (n) {
              cells[n].nb.forEach(function (w) {
                if (set[w]) return;
                try {
                  edges = edges.concat(slEdge(n, w));
                } catch (e) {}
              });
            });
            ["#0c0818", col].forEach(function (c, i) {
              edges.forEach(function (sg) {
                el("path", { d: "M" + sg[0][0] + " " + sg[0][1] + "L" + sg[1][0] + " " + sg[1][1], stroke: c, "stroke-width": i ? 2.6 : 5, "stroke-linecap": "round", fill: "none" }, g);
              });
            });
          }
          /* the lines between the stars (each star joins the nearest one already joined) */
          var done = [grp.stars[0]],
            rest = grp.stars.slice(1);
          while (rest.length) {
            var best = null;
            rest.forEach(function (a) {
              done.forEach(function (b) {
                var d = Math.hypot(cells[a].p[0] - cells[b].p[0], cells[a].p[1] - cells[b].p[1]);
                if (!best || d < best[0]) best = [d, a, b];
              });
            });
            el("line", { x1: cells[best[1]].p[0], y1: cells[best[1]].p[1] - 12, x2: cells[best[2]].p[0], y2: cells[best[2]].p[1] - 12, stroke: col, "stroke-opacity": 0.9, "stroke-width": 1.6, "stroke-dasharray": "4 3" }, g);
            done.push(best[1]);
            rest.splice(rest.indexOf(best[1]), 1);
          }
        });
        Object.keys(s.st).forEach(function (n) {
          var kd = s.st[n],
            x = cells[n].p[0],
            y = cells[n].p[1] - 12;
          el("circle", { cx: x, cy: y, r: 8.5, fill: "#0c0818", "fill-opacity": 0.8, stroke: col, "stroke-width": 1.6 }, g);
          el("circle", { cx: x, cy: y, r: 5.2, fill: NBCOL[kd], stroke: kd === "hole" ? "#8a6bff" : "none", "stroke-width": 1.2 }, g);
          if (kd === "neutron" || kd === "nebula") el("circle", { cx: x, cy: y, r: 7.2, fill: "none", stroke: NBCOL[kd], "stroke-opacity": 0.7, "stroke-width": 0.8 }, g);
        });
      });
    } catch (e) {}
  };
})();
window.RealmNebula = {
  st: nbSt,
  on: nbOn,
  stars: nbStarsOf,
  groups: nbGroups,
  at: nbAt,
  place: nbPlace,
  income: nbIncome,
  id: nbId,
  kinds: NBKINDS,
  card: NBCARD,
  prune: nbPrune,
  touch: nbTouch,
  text: nbText,
  opts: function (k, kind, id) {
    return fxOptsBase(k, kind, id, {});
  },
  tileText: fxTileText,
  seals: cardSeals,
  mark: function (n) {
    return markTxt(n);
  },
};
