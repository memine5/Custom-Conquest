/* ===== Abilities played with figures: in the battle window (Request KB) =====
   The rules note what works in a fight (abB), the notes ride along in the stage of the battle they belong to (b.stg[..].ab, sent with
   b.anim), and every screen plays them in the arena (abStage, called by runAnims in 150). A note = {a: ability, v: version, w: when, o, d:
   whose stack, to: [[o, d] ...]}.
   w 0 = before the dice (what changes the rolls), 1 = in place of that stack's own attacks (their hits land when the scene says so),
   2 = after the hits (Mend).
   The first time in a battle a scene plays in full, after that in its short version; three in full per stage at most.
   A new ability of this kind needs an abB call where it works, or a line in abOwn when it is a way to attack. */
var ABROLL = null,
  ABAR = null,
  ABT = { k: "", seen: {}, n: 0 },
  /* ways to attack that are shown once per battle, after that the stack attacks as always */
  ABONCE = { savage: 1, phantom: 1, longnight: 1, preordained: 1 },
  ABRANK = { siphon: 1, tribute: 1, salvage: 2, bloodfeast: 3, reforge: 3, madness: 3 };
/* the rules: ability id works for unit u (its stack) on unit t */
function abB(id, u, t, w, v, force) {
  var b = force || ABROLL || CTX;
  if (!b || !u || (G.battles || []).indexOf(b) < 0) return;
  if (!w && !force && !ABROLL) return;
  var L;
  if (!w) {
    /* the same thing works once per combat round, not once per roll */
    if (!b.abr || b.abr.r !== b.round) b.abr = { r: b.round, k: {} };
    L = b.abw = b.abw || [];
  } else {
    if (!b.stg || !b.stg.length) return;
    var st = b.stg[b.stg.length - 1];
    L = st.ab = st.ab || [];
  }
  var k = id + "|" + u.owner + "|" + u.def,
    e = null,
    i;
  for (i = 0; i < L.length; i++) if (L[i].a === id && L[i].o === u.owner && L[i].d === u.def && (L[i].v || 0) === (v || 0)) e = L[i];
  if (!e) {
    if (!w && b.abr.k[k]) return;
    if (!w) b.abr.k[k] = 1;
    if (L.length > 11) return;
    e = { a: id, w: w || 0, o: u.owner, d: u.def };
    if (v) e.v = v;
    if (u.def === "guardian") e.u = u.id;
    L.push(e);
  }
  if (t && !(e.to || []).some(function (q) { return q[0] === t.owner && q[1] === t.def; })) (e.to = e.to || []).push([t.owner, t.def]);
  return e;
}
/* the notes from before the dice go into the stage of these dice (mkQ, bSeg in 150) */
function abFlush(b, st) {
  if (!b.abw || !b.abw.length || !st) return;
  st.ab = b.abw.concat(st.ab || []);
  delete b.abw;
}
/* stages without rolls and hits are left out of what is shown: their notes move to the one before (or after) */
function abKeep(L) {
  var out = [],
    left = [];
  L.forEach(function (s) {
    var ok = s.h.length || s.r.length;
    if (ok) {
      if (left.length) s.ab = left.concat(s.ab || []);
      left = [];
      out.push(s);
    } else if (s.ab) {
      if (out.length) out[out.length - 1].ab = (out[out.length - 1].ab || []).concat(s.ab);
      else left = left.concat(s.ab);
    }
  });
  return out;
}
/* which scene shows this attack of u on t? was = what it had before the hit */
function abOwn(b, u, t, was) {
  var kill = t.dead || t.cd || (was.o !== t.owner && t.cmo !== undefined);
  if (u.def === "juggernaut" && u.jm === "art" && u.at !== b.at) return "jstrike";
  if (u.def === "warship" && u.mg && u.mg.at === b.at && u.at !== b.at) return "broadside";
  if (kw(u, "draconic wrath") && u.def === "hydra" && b.round % 2 === 1) return "hydra";
  if (!isBoss(u)) return "";
  if (kill && t.cmo !== undefined && was.o !== t.owner) return "madness";
  if ((u.rf || []).length > was.rf) return "reforge";
  if ((u.bfx || 0) > was.bf) return "bloodfeast";
  if (kill && bkw(u, "salvage")) return "salvage";
  if (kill && bkw(u, "tribute") && G.gold[was.o] < was.g) return "tribute";
  if (bkw(u, "siphon") && !t.dice) return "siphon";
  if (b.round === 0 && bwk(u, "savage charge")) return "savage";
  if (b.round === 0 && bwk(u, "phantom")) return "phantom";
  if (b.round === 0 && gfNight() && bwk(u, "long night")) return "longnight";
  if (bwk(u, "preordained")) return "preordained";
  return "";
}
(function () {
  var r0 = rollSet;
  rollSet = function (b) {
    var was = ABROLL;
    ABROLL = b;
    try {
      return r0.apply(this, arguments);
    } finally {
      ABROLL = was;
    }
  };
  var d0 = dealHit;
  dealHit = function (x, t) {
    var b = CTX,
      u = x && x.u,
      on = b && b.stg && b.stg.length && u && t && u.id > 0 && (def(u.def) || {}).role !== "castle",
      was = on && { o: t.owner, rf: (u.rf || []).length, bf: u.bfx || 0, g: (G.gold || [])[t.owner] },
      r = d0.apply(this, arguments);
    if (on)
      try {
        var id = abOwn(b, u, t, was);
        if (id) {
          var st = b.stg[b.stg.length - 1],
            e = ((st && st.ab) || []).filter(function (q) {
              return q.w === 1 && q.o === u.owner && q.d === u.def;
            })[0];
          if (e) {
            if ((ABRANK[id] || 0) > (ABRANK[e.a] || 0)) e.a = id;
          } else e = abB(id, u, null, 1);
        }
      } catch (z) {}
    return r;
  };
})();

/* ---- every screen ---- */
function abKeyT(o, d, u) {
  return ARN && (ARN.tok[o + "|" + d + (u ? "#" + u : "")] || ARN.tok[o + "|" + d]);
}
/* full the first time in this battle, then short: "" = not at all */
function abLong(e) {
  var rk = ARN.at + "|" + G.turn,
    k = e.a + (e.v || 0) + "|" + e.o + "|" + e.d;
  if (ABT.k !== rk) ABT = { k: rk, seen: {}, n: 0 };
  if (ABT.seen[k]) return ABONCE[e.a] ? "" : "short";
  ABT.seen[k] = 1;
  if (ABT.n >= 3) return "short";
  ABT.n++;
  return "full";
}
/* what the player needs; hs = the hits that belong to the scene */
function abArSetup(e, hs) {
  var M = abKeyT(e.o, e.d, e.u) || (hs && hs.length && typeof arVisitor === "function" ? arVisitor(e.o, e.d) : null),
    o,
    seen = {},
    B;
  if (!M || !M.fig || M.gone) return null;
  o = { id: e.a, v: e.v || 0, me: abArTok(M), to: [] };
  B = M.fig.z / figKit().AZ[figKit().ABIL[e.a].cast.filter(function (a) { return a[1] === "o"; }).pop()[2]];
  (hs || []).forEach(function (h) {
    var T = ARN.tok[h.to + "|" + h.td + (h.tu ? "#" + h.tu : "")] || ARN.tok[h.to + "|" + h.td];
    if (!T || !T.fig || T.gone) return;
    var q = seen[T.e.k];
    if (!q) {
      q = seen[T.e.k] = abArTok(T);
      q.n = T.e.n;
      o.to.push(q);
    }
    if (h.k) q.n -= h.kn || 1;
    q.kill = q.n <= 0;
  });
  if (e.a === "rot" || e.a === "resonance")
    /* the whole enemy army fights with smaller dice */
    Object.keys(ARN.tok).forEach(function (k) {
      var T = ARN.tok[k];
      if (T.fig && !T.gone && !T.visitor && ARN.side[T.e.o] !== ARN.side[e.o]) o.to.push(abArTok(T));
    });
  else if (!hs)
    (e.to || []).forEach(function (q) {
      var T = abKeyT(q[0], q[1]);
      if (T && T.fig && !T.gone && T !== M && !seen[T.e.k]) o.to.push((seen[T.e.k] = abArTok(T)));
    });
  if (e.a === "mend" || e.a === "cleanse") {
    /* its own side */
    o.mates = o.to;
    o.to = [];
    if (e.v && o.mates[0]) o.mates[0].kill = o.mates[0].T.e.n <= 0;
    if (!o.mates.length) {
      if (e.a === "mend") return null;
      delete o.mates;
    }
  } else if (e.a === "broadside") {
    o.mates = [{ x: M.x, y: M.ft - 22 * B, dir: M.dir, f: M.fig }];
    o.clones = true;
  } else if (e.a === "dusk") {
    if (e.w === 0) o.win = [1.5, figKit().ABIL.dusk.T];
  }
  if (e.a === "madness" && o.to.length) {
    /* one of them falls and climbs out again on the other side */
    var F1 = o.to[0].f;
    o.extra = { 4: F1, 5: Object.assign({}, F1, { col: M.fig.col, ring: M.fig.ring }) };
  }
  if (!o.to.length) {
    delete o.to;
    /* about an enemy that isn't here (any more) */
    if (figKit().ABIL[e.a].cast.some(function (a) { return a[1] === "e"; })) return null;
  }
  return o;
}
/* one after another: scenes without hits of their own */
function abSeq(L, sp, cb) {
  var i = 0;
  (function nx() {
    if (!ARN || i >= L.length) return cb();
    var e = L[i++],
      ms = 0;
    try {
      ms = e.go(sp);
    } catch (x) {
      ABP.err = x;
    }
    if (ms > 0) setTimeout(nx, ms);
    else nx();
  })();
}
function abPace(sp) {
  return (sp || 1) * Math.pow(ARN.pace || 1, 0.6);
}
/* a stage of the battle on this screen: {pre, post: scenes before the dice and after the hits, hs: its hits, those of a scene as one entry} */
function abStage(ab, hs, ooc) {
  ABT.n = 0;
  if (!ab || !ab.length || !fbOn() || !figCan() || !(fxLevel() > 0)) return null;
  var R = { pre: [], post: [], hs: hs.slice() };
  ab.forEach(function (e) {
    if (!figKit().ABIL[e.a]) return;
    if (e.w === 1) {
      var mine = R.hs.filter(function (h) {
        return !h.abl && !h.miss && (ooc || (h.ao === e.o && h.ad === e.d));
      });
      if (!mine.length) return;
      var i = R.hs.indexOf(mine[0]);
      R.hs = R.hs.filter(function (h) {
        return mine.indexOf(h) < 0 && !(h.miss && h.ao === e.o && h.ad === e.d);
      });
      R.hs.splice(Math.min(i, R.hs.length), 0, { abl: e, hs: ooc ? abSum(mine) : mine });
      return;
    }
    var hold = "";
    if (e.a === "mend" && e.v && e.to) {
      /* Mend failed: the stack falls in the scene, not before */
      hold = e.to[0][0] + "|" + e.to[0][1];
      OUTADD.push(hold);
    }
    (e.w === 2 ? R.post : R.pre).push({
      go: function (sp) {
        var o = abArSetup(e, null),
          lg = o && abLong(e),
          ms = 0;
        if (o && lg) {
          o.short = lg === "short";
          ms = abArena(o, abPace(sp));
        }
        if (hold) {
          var T = ARN.tok[hold],
            q = ABP.last;
          setTimeout(
            function () {
              if (T && ms && T.e.n <= 0) T.dies = q;
              arOut(hold);
            },
            ms ? ms * 0.8 : 0,
          );
        }
        return ms;
      },
    });
  });
  return R;
}
var OUTADD = [];
/* many hits of one blow from outside: one number per stack */
function abSum(hs) {
  var by = {},
    L = [];
  hs.forEach(function (h) {
    var k = h.to + "|" + h.td + "|" + (h.tu || ""),
      q = by[k];
    if (!q) {
      q = by[k] = Object.assign({}, h, { a: 0, k: 0, kn: 0 });
      L.push(q);
    }
    q.a += h.a || 1;
    if (h.k) {
      q.k = h.k;
      q.kn += h.kn || 1;
    }
  });
  return L;
}
/* the attacks of one stack as a scene; answers how long it takes, like arHit */
function abFight(x, sp) {
  var e = x.abl,
    o = null,
    lg = "",
    was = ABAR,
    took = 0;
  try {
    o = abArSetup(e, x.hs);
    lg = o && abLong(e);
  } catch (z) {
    ABP.err = z;
  }
  if (o && lg) {
    var s = abPace(sp);
    o.short = lg === "short";
    took = abArena(o, s);
    if (took) {
      ABAR = { lead: ABP.last.hitMs, dur: took, snd: ABP.last.swd };
      (o.to || []).forEach(function (q) {
        /* the scene shows how it falls */
        if (q.kill && ABP.last.ko.indexOf(q.T) >= 0) q.T.dies = ABP.last;
      });
    }
  }
  if (took) {
    x.hs.forEach(function (h) {
      arHit(h, sp);
    });
    ABAR = was;
    /* the Hydra has flown through them: it comes home */
    var T = o.me.T,
      E = ABP.last.end;
    if (E && Math.hypot(E[0] - T.x, E[1] - T.ft) > 20) {
      var ms = Math.min(700, 380 * gqK());
      setTimeout(function () {
        if (ARN && !T.gone) fbWalk(T, E[0], E[1], T.x, T.ft, ms, true);
      }, took);
      took += ms;
    }
    return took;
  }
  /* not here: one normal attack after another */
  x.hs.forEach(function (h) {
    setTimeout(function () {
      if (ARN) arHit(h, sp);
    }, took);
    took += 420 / (sp || 1);
  });
  return took;
}
(function () {
  var p0 = bfxPlay;
  bfxPlay = function (h) {
    if (!ABAR) return p0.apply(this, arguments);
    BTH.played = true;
    try {
      if (!ABAR.snd) bthAttack(h, ABAR.lead);
      ABAR.snd = 1;
    } catch (e) {}
    return ABAR;
  };
})();
window.RealmAbil.stage = abStage;
window.RealmAbil.b = abB;
window.RealmAbil.fight = abFight;
/* fn = a blow outside the dice (trapHit): the attack it makes is shown as this scene when the battle window is open */
function abOoc(ab, fn) {
  var was = G.oa ? G.oa.n : 0;
  fn();
  if (ab)
    ((G.oa && G.oa.ev) || []).forEach(function (x) {
      if (x.n > was) {
        x.abb = ab;
        x.lab = (ab.a === "judgement" ? "Dawn’s judgement at " : "Supernova at ") + cells[x.at].name;
      }
    });
}
/* what plays in the battle window right now (tests) */
window.RealmAbil.playing = function () {
  var a = ((ARN && ARN.fq) || []).filter(function (q) {
    return q.ab;
  })[0];
  return a ? a.ab + (a.sh ? "*" : "") : "";
};
