/* ===== High quality sounds of the game itself (Request KX) =====
   Units, bosses, battles, dice, map, events, turns, gold, menus: the sounds of docs/game-sound/ (SDECK.units in the sound kit), played by hqPlay (998-sound-mix).
   Who decides: Enhanced visuals (swOn) = units, battles, dice, map, events, big moments; Deck screen (swDk) = turns, gold, lock in, buttons, tabs, pop-ups, lobby.
   Switch off, no sound engine or not ready in time = the sound of before. Nothing here asks Settings > Sounds: the callers of before did that already.
   - Small sounds: swWrap puts the new one in front of a recipe of SNDBT / SNDMV / SNDUI / SNDUIM / MEVSND, so every caller stays as it is (a new recipe there = one line here).
   - What belongs to a figure is played where the figure acts: bfxPlay (attack, block, fall), fmGlide (moves), rcSound (arrivals), abMap / abArena (abilities), fmHit (falls on the map).
   - In a fight the first SWFULL attacks of a combat round in full, then only the hit; elites, bosses and castles always in full. A fight without your units: hits only, softer.
   - At most SWMOVE moving sounds at once, your own first. Another player's ability: its hit only, softer. What this screen doesn't show makes no sound.
   - swSmall / swPhase / swMenu = what is mixed ahead. */
var SWFULL = 5,
  SWMOVE = 3,
  SW = { n: 0, rk: "", at: null, mv: [], mvq: [], mvT: -1e9, ban: -1e9, hp: {}, mev: null, dd: null, evo: 0, die: [], log: [], err: null, home: null };
function swOn() {
  return enhanced() && hqCan();
}
function swDk() {
  return deckScreen() && hqCan();
}
function swE(key) {
  return hqKit().SDECK.units.cards[key];
}
/* plays one; o as in hqPlay */
function swPlay(key, v, o) {
  if (!swE(key)) return null;
  o = o || {};
  if (v && !swE(key)["v" + v]) v = 0;
  return hqPlay("units", key, v || 0, o);
}
function swMine(o) {
  return !!ctl(+o) || +o === acting;
}
/* ---------- recipes that get a new sound in front ---------- */
function swWrap(R, name, on, fn) {
  var r0 = R[name];
  R[name] = function () {
    var a = Array.prototype.slice.call(arguments),
      me = this,
      h = null,
      old = function () {
        if (r0) r0.apply(me, a);
      };
    try {
      if (on()) h = fn.apply(null, [old].concat(a));
    } catch (e) {
      SW.err = e;
    }
    if (!h) old();
  };
}
function swLook() {
  try {
    return perfGame() ? dskLook() : "neutral";
  } catch (e) {
    return "neutral";
  }
}
function swDice(n) {
  return n < 2 ? 0 : n < 4 ? 1 : n < 10 ? 2 : 3;
}
(function () {
  function P(key, v, o) {
    return function (old) {
      return swPlay(key, v, Object.assign({ old: old }, o));
    };
  }
  /* battles */
  swWrap(SNDBT, "open", swOn, function (old) {
    /* a big battle: the blades of the two banners (momSound) are its start */
    setTimeout(function () {
      if (performance.now() - SW.ban < 400) return;
      var big = false;
      try {
        big = !!(ARN && ARN.big);
      } catch (e) {}
      if (!swPlay(big ? "battle-big" : "battle-open", 0, { mid: 500, old: old })) old();
    }, 40);
    return true;
  });
  swWrap(SNDBT, "dice", swOn, function (old, n, side, ms, hits) {
    var s = [4, 6, 8, 10, 12, 20].indexOf(side) >= 0 ? side : side > 12 ? 20 : 6,
      h = swPlay("dice-" + s, swDice(n), { at: ms - 750, lead: 700, old: old });
    if (h && !h.off && ms)
      setTimeout(function () {
        if (!h.old && sndOk("battle")) swPlay(hits ? "dice-hit" : "dice-miss", hits ? Math.min(4, hits) - 1 : 0, {});
      }, ms + 30);
    return h;
  });
  swWrap(SNDBT, "retreatRoll", swOn, function (old, ms) {
    return swPlay("dice-6", 1, { at: ms - 750, lead: 700, old: old });
  });
  swWrap(SNDBT, "retreatWin", swOn, P("retreat-go", 0, { mid: 300 }));
  swWrap(SNDBT, "retreatFail", swOn, P("retreat-no", 0, { mid: 300 }));
  swWrap(SNDBT, "menu", swOn, P("battle-menu", 0, { late: 400 }));
  swWrap(SNDBT, "castle", swOn, function (old, role, tIn) {
    musDip(2);
    /* the gate breaks 1.9 s before the last of them is in (arCastle in 998-figure-battle) */
    return swPlay("castle-taken", 0, { at: Math.max(0, tIn - 1900), mid: 800, old: old });
  });
  swWrap(SNDBT, "dungeon", swOn, P("map-dungeon", 0, { late: 500 }));
  swWrap(SNDBT, "summary", swOn, function (old, win) {
    var none = SW.sum === 0;
    return swPlay(win ? "battle-won" : win === false && !none ? "battle-lost" : "battle-none", 0, { late: 600, vol: win === null && !none ? 0.5 : 1, old: old });
  });
  var s0 = showSum;
  showSum = function (b, sm) {
    try {
      SW.sum = ((sm && (sm.wins || [sm.win])) || []).filter(Boolean).length;
    } catch (e) {}
    return s0.apply(this, arguments);
  };
  /* orders and moves */
  swWrap(SNDMV, "teleport", swOn, P("map-teleport", 0, { mid: 500 }));
  swWrap(SNDMV, "board", swOn, P("map-board", 0, { mid: 300 }));
  swWrap(SNDMV, "bad", swOn, P("map-no"));
  swWrap(SNDMV, "select", swOn, P("map-select"));
  swWrap(SNDMV, "drop", swOn, function (old, atk) {
    return swPlay(atk ? "map-attack" : "map-order", 0, { old: old });
  });
  swWrap(SNDMV, "flag", swOn, function (old, n) {
    return swPlay(n > 1 ? "map-spaces" : "map-space", 0, { late: 500, old: old });
  });
  swWrap(SNDMV, "build", swOn, P("castle-come", 0, { mid: 800 }));
  /* figures that walk have their own sound, its end is the landing */
  swWrap(SNDMV, "glide", swOn, function (old) {
    setTimeout(function () {
      if (performance.now() - SW.mvT > 500) old();
    }, 60);
    return true;
  });
  swWrap(SNDMV, "land", swOn, function () {
    return performance.now() - SW.mvT < 6000;
  });
  /* turns, gold */
  swWrap(SNDUI, "phase", swDk, function (old, name) {
    return swPlay("turn-" + String(name || "").toLowerCase(), 0, { late: 400, old: old });
  });
  swWrap(SNDUI, "turn", swDk, P("turn-horn", 0, { late: 500 }));
  swWrap(SNDUI, "goldUp", swDk, function (old, a) {
    return swPlay("gold-up", a < 3 ? 0 : a < 6 ? 1 : a < 21 ? 2 : 3, { old: old });
  });
  swWrap(SNDUI, "goldDown", swDk, P("gold-pay"));
  swWrap(SNDUI, "bet", swDk, function (old, z) {
    return swPlay("gold-bet", { s: 0, m: 1, l: 2 }[z] || 0, { late: 400, old: old });
  });
  /* locking in = the sound of your deck; with a deck named it is the lobby's own call (hqPick) */
  swWrap(SNDUI, "lock", swDk, function (old, dk) {
    if (dk) return null;
    dk = (G && G.intro && G.intro.dk && G.intro.dk[acting]) || "";
    return hqKit().SDECK[dk] ? hqPlay(dk, "pick", 0, { late: 250, vol: 0.7, old: old }) : null;
  });
  swWrap(SNDUI, "unlock", swDk, P("turn-unlock"));
  swWrap(SNDUI, "otherLock", swDk, P("turn-other"));
  swWrap(SNDUI, "ally", swDk, P("turn-ally", 0, { late: 400 }));
  swWrap(SNDUI, "vote", swDk, P("turn-vote", 0, { late: 400 }));
  swWrap(SNDUI, "win", swOn, P("mom-win", 0, { late: 900 }));
  swWrap(SNDUI, "lose", swOn, P("mom-lose", 0, { late: 900 }));
  /* menus */
  ["click", "tab", "open", "close"].forEach(function (k) {
    swWrap(SNDUIM, k, swDk, function (old) {
      return swPlay("ui-" + swLook() + "-" + k, 0, { old: old });
    });
  });
  swWrap(SNDUIM, "latch", swDk, P("turn-latch"));
  swWrap(SNDUIM, "unlatch", swDk, P("turn-unlatch"));
  swWrap(SNDUIM, "error", swDk, P("ui-error"));
  swWrap(SNDUIM, "pick", swDk, P("ui-pick"));
  swWrap(SNDUIM, "join", swDk, P("ui-join", 0, { late: 400 }));
  swWrap(SNDUIM, "leave", swDk, P("ui-leave", 0, { late: 400 }));
  swWrap(SNDUIM, "intro", swDk, P("ui-intro", 0, { late: 900 }));
  swWrap(SNDUIM, "enter", swDk, P("ui-enter", 0, { late: 300 }));
  swWrap(SNDUIM, "cdtick", swDk, function (old, n) {
    return swPlay("ui-tick", Math.max(0, Math.min(4, 5 - n)), { old: old });
  });
  swWrap(SNDUIM, "cdgo", swDk, P("ui-go", 0, { mid: 300 }));
  swWrap(SNDUIM, "cdstop", swDk, P("ui-stop"));
  /* map events */
  Object.keys(MEVSND).forEach(function (k) {
    swWrap(MEVSND, k, swOn, function (old) {
      musDip(2);
      return swPlay("ev-" + k.replace("#s", "-s"), 0, { mid: 1000, old: old });
    });
  });
  /* big moments */
  var m0 = momSound;
  momSound = function (key, a) {
    var me = this,
      args = arguments,
      h = null,
      old = function () {
        m0.apply(me, args);
      },
      t = performance.now();
    if (key === "banner") SW.ban = t;
    try {
      if (swOn() && sndOk(key === "out" || key === "fire" ? "turn" : "battle")) {
        MOM.snd = key;
        if (key === "capital") h = swPlay("mom-capital", a === "old" ? 0 : a === "new" ? 1 : 2, { old: old });
        else if (key === "out") h = swPlay("mom-out", 0, { mid: 800, old: old });
        else if (key === "banner") h = swPlay("mom-clash", 0, { at: (a || 500) - 500, lead: 220, old: old });
        else if (key === "blow") h = swPlay("mom-blow", 0, { mid: 150, old: old });
        else if (key === "fire") h = t - (SW.fire || -1e9) < 1300 ? { off: 1 } : (SW.fire = t) && swPlay("mom-fireworks", 0, { at: (a[0] || 0) * gqK() - 500, lead: 400, old: old });
        if (h && !h.off && /capital|out|banner/.test(key)) musDip(2);
      }
    } catch (e) {
      SW.err = e;
    }
    if (!h) old();
  };
  var g0 = rgnSound;
  rgnSound = function (dl) {
    if (!(swOn() && sndOk("turn") && swPlay("map-region", 0, { at: dl - 100, lead: 100, mid: 400, old: function () { g0(0); } }))) g0.apply(this, arguments);
  };
  var c0 = uiChime;
  uiChime = function (k) {
    if (!(k === "fanfare" && swOn() && sndOk("chime") && swPlay("map-artifact", 0, { late: 700, old: function () { c0(k); } }))) c0.apply(this, arguments);
  };
  var tp0 = trophyPop;
  trophyPop = function (e) {
    var p0 = SNDUIM.pick;
    try {
      if (swOn() && sndOk("ui")) {
        SNDUIM.pick = function () {
          if (!swPlay(e.to && swMine(e.to) ? "map-trophy" : "map-stolen", 0, { late: 700, old: p0 })) p0();
        };
      }
      return tp0.apply(this, arguments);
    } finally {
      SNDUIM.pick = p0;
    }
  };
  var ts0 = sndTrapSet;
  sndTrapSet = function () {
    if (!(swOn() && swPlay("map-trap", 0, { late: 400, old: ts0 }))) ts0();
  };
  /* constructions have no card sound of their own */
  var f0 = fxSound;
  fxSound = function (fx) {
    var k = fx && { "stone-build-wall": "wall", "stone-build-shield": "dome", "stone-build-fort": "fort", "stone-build-road": "road", "stone-build-pontoon": "pontoon" }[fx.cid],
      me = this,
      a = arguments;
    SW.card = performance.now();
    if (k && swOn() && sndOk("card") && swPlay("map-" + k, 0, { mid: 400, vol: !fx.k || swMine(fx.k) ? 1 : HQHIT, old: function () { f0.apply(me, a); } })) return;
    return f0.apply(this, arguments);
  };
})();
function swHeart() {
  return !!(swOn() && swPlay("map-danger", 0, { late: 800 }));
}
/* ---------- units in a fight ---------- */
/* whose sounds: the picture the figure shows, never what it hides */
function swId(f) {
  return /^cap\d$/.test(f.id) ? "castle" : f.id;
}
function swGreat(f) {
  var U = figKit().UNITART[f.id] || {};
  return !!(U.bs || U.e || U.ct || f.id === "faceless");
}
function swVs(f) {
  var n = f.id;
  if (n === "archmage") return { evo: 0, abj: 1, enc: 2, div: 3 }[f.sch] || 0;
  if (f.sh === "tre" && !/^cap|^castle|^citadel/.test(n)) return 1;
  return n === "eclipse" && gfNight() ? 4 : 0;
}
function swFightMine() {
  return document.body.classList.contains("spec") || Object.keys((ARN && ARN.side) || {}).some(swMine);
}
/* one fall; at = ms until the blow; two at the same moment at most */
function swDie(f, at, vol) {
  var t = performance.now() + at;
  SW.die = SW.die.filter(function (x) {
    return Math.abs(x - t) < 350;
  });
  if (SW.die.length >= 2) return;
  SW.die.push(t);
  swPlay(swId(f) + "-die", 0, { at: at, mid: 350, vol: vol || 1 });
}
/* r = {lead: ms until the hit}; A = attacker, D = target (figures), res hit / miss / kill, lst = last attack; old = the sound of before */
function swAttack(A, D, res, r, lst, rate, old) {
  if (!swOn() || !sndOk("battle")) return old(r.lead);
  if (SW.rk !== FB.rk) {
    SW.rk = FB.rk;
    SW.n = 0;
  }
  SW.n++;
  var mine = swFightMine(),
    great = swGreat(A) || lst,
    full = mine && (great || SW.n <= SWFULL),
    vol = mine ? 1 : HQHIT,
    key = swId(A) + (lst ? "-last" : "-atk"),
    v = swVs(A),
    E = swE(key),
    miss = res === "miss",
    h;
  if (!E) return old(r.lead);
  var at = r.lead - (v && E["v" + v] ? E["v" + v] : E).h * 1000,
    till = r.lead + 1300 / Math.max(1, Math.min(1.5, rate || 1)) + (great ? 700 : 0);
  if (full) h = swPlay(key, v, { at: at, part: "pre", mid: 400, till: till });
  if (!miss) {
    h = swPlay(key, v, { at: at, part: "hit", vol: vol, lead: 230, till: till, old: function () { old(260); } });
    if (!h) old(r.lead);
    if (full && great) musDip(r.lead / 1000 + 0.5);
    if (res === "kill" && D) swDie(D, r.lead, vol * (full ? 1 : 0.8));
  } else if (D && mine && swE(swId(D) + "-def")) {
    E = swE(swId(D) + "-def");
    swPlay(swId(D) + "-def", 0, { at: r.lead - E.h * 1000, mid: 300, vol: full ? 1 : 0.7 });
  }
}
(function () {
  var a0 = fbAttack;
  fbAttack = function (Atk, T, res, sp, last, lst) {
    var r = a0.apply(this, arguments);
    SW.at = r && { A: Atk.fig, D: T.fig, res: res, lst: !!lst, rate: Atk.rate };
    return r;
  };
  var b0 = bfxPlay;
  bfxPlay = function (h) {
    SW.at = null;
    var r = b0.apply(this, arguments),
      q = SW.at;
    SW.at = null;
    if (r && q)
      try {
        /* the sound of before came much too early with figures: it is given the real time of the hit as well */
        BTH.played = true;
        swAttack(q.A, q.D, q.res, r, q.lst, q.rate, function (lead) {
          if (q.res !== "miss") bthAttack(h, lead);
        });
      } catch (e) {
        SW.err = e;
      }
    return r;
  };
  var h0 = fbHurt;
  fbHurt = function (T, kill) {
    if (kill && T.fig && swOn() && sndOk("battle") && !T.spent) swDie(T.fig, 0, swFightMine() ? 1 : HQHIT);
    return h0.apply(this, arguments);
  };
  var s0 = fbStage;
  fbStage = function (S, hs, at, rnd) {
    var was = FB.rk,
      r = s0.apply(this, arguments);
    if (FB.rk !== was && was && was.split("|")[0] === String(at) && was.split("|")[2] === String(G.turn) && swOn() && sndOk("battle") && swFightMine()) swPlay("battle-round", 0, { late: 400 });
    return r;
  };
  /* a stack that falls on the map (cards, traps, fire) */
  var m0 = fmHit;
  fmHit = function (tk, kill) {
    var f = tk && tk.__fig,
      r = m0.apply(this, arguments);
    if (r && kill && f && swOn() && sndOk("battle")) swDie(f, 0, 0.7);
    return r;
  };
})();
/* ---------- arrivals ---------- */
(function () {
  var r0 = rcSound;
  rcSound = function (id, o) {
    var me = this,
      a = arguments;
    try {
      if (swOn() && sndOk("move") && swPlay(id + "-come", 0, { mid: 700, vol: o === undefined || swMine(o) ? 1 : HQHIT, part: o === undefined || swMine(o) ? "" : "hit", old: function () { r0.apply(me, a); } })) return;
    } catch (e) {
      SW.err = e;
    }
    return r0.apply(this, arguments);
  };
})();
/* ---------- moves ---------- */
/* everything that sets off in the same moment is looked at together: your own first, then what is nearest to the middle of the view */
function swMoves() {
  var L = SW.mvq,
    now = performance.now(),
    seen = {};
  SW.mvq = [];
  SW.mv = SW.mv.filter(function (x) {
    return x.end > now && !(x.h && x.h.off);
  });
  L.sort(function (a, b) {
    return b.mine - a.mine || a.far - b.far;
  }).forEach(function (q) {
    var k = q.key + q.v;
    if (seen[k] || SW.mv.length >= (hqPhone() ? 2 : SWMOVE)) return;
    seen[k] = 1;
    var h = swPlay(q.key, q.v, { at: q.t - now, mid: q.ms * 0.6, vol: q.mine ? 1 : HQHIT, till: q.t - now + q.ms + 550 });
    if (h) SW.mv.push({ h: h, end: q.t + q.ms });
  });
}
(function () {
  var g0 = fmGlide;
  fmGlide = function (gi, g, at, o, d) {
    var had = g.fm,
      r = g0.apply(this, arguments),
      a = g.fm;
    try {
      if (r && a && a !== had && !a.__sw) {
        a.__sw = 1;
        SW.mvT = performance.now();
        if (swOn() && sndOk("move")) {
          var f = gi.__fig,
            /* helpers that join come from one space away */
            n = g.rf && g.part ? 1 : g.r.length - 1,
            ms = (a.arr || a.dur) * gqK() - (g.rf ? g.dur * 0.4 * gqK() : 0);
          if (!SW.mvq.length) setTimeout(swMoves, 0);
          SW.mvq.push({ key: swId(f) + (swVs(f) === 1 && swE(f.id + "-mvb") ? "-mvb" : "-mv"), v: Math.max(0, Math.min(4, n - 1)), t: a.t0 + (g.rf ? g.dur * 0.4 * gqK() : 0), ms: ms, mine: swMine(o) ? 1 : 0, far: abFar(at) });
        }
      }
    } catch (e) {
      SW.err = e;
    }
    return r;
  };
})();
/* ---------- abilities ---------- */
var SWAB = { general: "general-muster", raider: "raider-reveal", infiltrator: "infiltrator-slip", lich: "lich-raise", archmage: "archmage-school", airship: "airship-drop", maelstrom: "maelstrom-silence", hydra: "hydra-flyby", chimera: "chimera-rebuild", jstrike: "juggernaut-strike", jswitch: "juggernaut-shape" };
function swAbKey(id, f) {
  if (SWAB[id]) return SWAB[id];
  if (f && swE(f.id + "-" + id)) return f.id + "-" + id;
  return Object.keys(hqKit().SDECK.units.cards).filter(function (k) {
    return k.slice(-id.length - 1) === "-" + id;
  })[0];
}
/* o = the scene (abScene), t0 = ms until it starts, hit = ms until it works, ms = its length; slow = it runs at its own speed from its beginning */
function swAbil(o, t0, hit, ms, slow) {
  var f = o.me.f,
    key = swAbKey(o.id, f),
    own = f.ring && o.me.key ? swMine(o.me.key.split("|")[1]) : swFightMine(),
    E = key && swE(key),
    v = o.v || 0,
    h;
  if (!E) return false;
  if (v && E["v" + v]) E = E["v" + v];
  var part = own && !o.short ? "" : "hit",
    at = slow && !part ? t0 - (o.win ? o.win[0] * 1000 : 0) : t0 + hit - E.h * 1000;
  h = swPlay(key, v, { at: at, part: part, mid: 700, vol: own ? 1 : HQHIT, till: t0 + ms + 650 });
  if (!h) return false;
  if (!o.short)
    (o.to || [])
      .filter(function (q) {
        return q && q.kill && q.f;
      })
      .slice(0, 2)
      .forEach(function (q) {
        swDie(q.f, t0 + hit, 0.7);
      });
  return true;
}
(function () {
  var m0 = abMap;
  abMap = function (o) {
    var ms = m0.apply(this, arguments);
    try {
      var A = figKit().ABIL[o.id],
        k = o.sp || 1;
      if (ms && A && swOn() && sndOk(/^evo/.test(o.id) ? "card" : "battle")) {
        o.swd = swAbil(o, o.dl || 0, o.short ? abTime({ T: A.T, hit: A.hit }, 1).hit : ((A.hit - (o.win ? o.win[0] : 0)) * 1000) / k, ms, k === 1 && !o.short);
        if (o.swd && /^evo/.test(o.id)) SW.evo = performance.now() + (o.dl || 0);
      }
    } catch (e) {
      SW.err = e;
    }
    return ms;
  };
  var a0 = abArena;
  abArena = function (o) {
    var ms = a0.apply(this, arguments);
    try {
      if (ms && swOn() && sndOk("battle")) ABP.last.swd = swAbil(o, 0, ABP.last.hitMs, ms, false) ? 1 : 0;
    } catch (e) {
      SW.err = e;
    }
    return ms;
  };
  /* Storm surge: the bolt, or only the storm */
  var g0 = abSurge;
  abSurge = function (n, b, hit) {
    var ms = g0.apply(this, arguments);
    try {
      if (ms && swOn() && sndOk("battle") && swE("storm-surge")) swPlay("storm-surge", hit ? 0 : 1, { at: ms - swE("storm-surge").h * 1000, part: hit ? "" : "pre", mid: 400, vol: 0.9 });
    } catch (e) {
      SW.err = e;
    }
    return ms;
  };
})();
function swEvo() {
  return performance.now() - SW.evo < 6000;
}
/* ---------- what changes on the painted map ---------- */
/* not more often than every ms */
function swOnce(k, ms) {
  var t = performance.now();
  if (t - (SW["t_" + k] || -1e9) < ms) return false;
  SW["t_" + k] = t;
  return true;
}
(function () {
  var t0 = mtMoveSoon;
  mtMoveSoon = function (C, was, df, th) {
    try {
      if (swOn() && sndOk("move")) swThings(C, was, df, th);
      else SW.hp = {};
    } catch (e) {
      SW.err = e;
    }
    return t0.apply(this, arguments);
  };
  var p0 = mlPartSoon;
  mlPartSoon = function (C, was) {
    try {
      if (swOn() && sndOk("move")) {
        var clear = 0,
          smoke = 0;
        C.forEach(function (q, n) {
          if (!was[n]) return;
          if (was[n].fog && !q.fog && !q.smk) clear++;
          if (!was[n].smk && q.smk && !q.fog && !was[n].fog) smoke++;
        });
        /* a card that brings the smoke has its own sound */
        if (smoke && performance.now() - (SW.card || -1e9) > 1500 && !CS.run.length && swOnce("smoke", 1500)) swPlay("map-smoke", 0, { mid: 500 });
        if (clear && clear < 60 && !CS.run.length && swOnce("clear", 2500)) swPlay("map-clears", 0, { mid: 400, vol: 0.6 });
      }
    } catch (e) {
      SW.err = e;
    }
    return p0.apply(this, arguments);
  };
  var n0 = mtSnap;
  mtSnap = function (e) {
    var ms = n0.apply(this, arguments);
    /* it snaps shut after 0.62 of its way */
    if (ms && swOn() && sndOk("card")) swPlay("map-snap", 0, { at: (MTMS + 120) * 0.62 - 80, mid: 200 });
    return ms;
  };
  var q0 = qkLand;
  qkLand = function (by, ns) {
    var r = q0.apply(this, arguments);
    try {
      if (swOn() && sndOk("battle") && !reduceMo() && ns.some(function (n) { return by[n] && by[n].q === "fire" && Object.keys(by[n].h).length && !fogged(+n); }) && swOnce("burns", 400)) swPlay("map-burns", 0, {});
    } catch (e) {
      SW.err = e;
    }
    return r;
  };
  /* a captured sea space among the changes */
  var r0 = mlRunSoon;
  mlRunSoon = function (C, was, ch) {
    try {
      var l = 0,
        s = 0;
      ch.forEach(function (z) {
        var q = C[z[0]],
          w = was[z[0]];
        if (w && !w.fog && !q.fog && q.o && w.o !== q.o) q.s ? s++ : l++;
      });
      if (s && !l && swOn() && sndOk("move") && G.ph && !arBusy() && swOnce("sea", 400)) swPlay("map-sea", 0, { late: 500 });
    } catch (e) {
      SW.err = e;
    }
    return r0.apply(this, arguments);
  };
  var d0 = render;
  render = function () {
    var r = d0.apply(this, arguments);
    try {
      swWatch();
    } catch (e) {
      SW.err = e;
    }
    return r;
  };
})();
/* walls, Shields and Fortifications that are hit or break; ground that catches fire. Only what this screen sees is in these lists */
function swThings(C, was, df, th) {
  var hp = {},
    hit = "",
    gone = "",
    burn = 0,
    own = /^(wall|dome|fort)$/;
  th.builds.forEach(function (x) {
    if (own.test(x.k)) {
      hp[x.id] = x.hp;
      if (SW.hp[x.id] !== undefined && x.hp < SW.hp[x.id]) hit = x.k;
    } else if (x.k === "burn" && x.fresh) burn++;
  });
  df.gone.forEach(function (x) {
    if (own.test(x.k) && hp[x.id] === undefined) gone = x.k;
  });
  SW.hp = hp;
  if (gone) swPlay("map-" + gone + "-break", 0, { late: 500 });
  else if (hit) swPlay("map-" + hit + "-hit", 0, { late: 400 });
  if (burn && performance.now() - (SW.card || -1e9) > 1500 && !CS.run.length) swPlay("map-ignite", 0, { mid: 500 });
}
/* map events that are announced or end, dungeons that go deeper or are sealed; the first look at a game is silent */
function swWatch() {
  if (!G || SIMQUIET) return;
  var M = G.mev,
    m = M ? { cur: (M.cur && M.cur.id + "|" + M.cur.from) || "", nx: (M.nx && M.nx.id + "|" + M.nx.from) || "" } : null,
    d = {},
    o = SW.home === cells ? SW : {},
    on = swOn() && o.home && UI && UI.screen === "game",
    S = (G.dd && G.dd.s) || {};
  Object.keys(S).forEach(function (n) {
    d[n] = [S[n].f || 0, S[n].dead ? 1 : 0];
  });
  if (on && m && o.mev && sndOk("event")) {
    if (m.nx && m.nx !== o.mev.nx) swPlay("ev-soon", 0, { late: 700 });
    else if (o.mev.cur && !m.cur) swPlay("ev-ends", 0, { late: 700 });
  }
  if (on && o.dd && sndOk("battle"))
    Object.keys(d).forEach(function (n) {
      var w = o.dd[n];
      if (!w || fogged(+n)) return;
      if (d[n][1] && !w[1]) swPlay("map-sealed", 0, { late: 600 });
      else if (d[n][0] > w[0]) swPlay("map-deeper", 0, { late: 600 });
    });
  SW.home = cells;
  SW.mev = m;
  SW.dd = d;
}
/* ---------- what is mixed ahead ---------- */
/* bytes of a sound that is not made yet */
function swSize(x) {
  var E = swE(x[1]);
  return ((x[3] === "hit" ? 1.2 : ((E && E.T) || 1) + 0.6) * (hqPhone() ? 32000 : 44100) * 4) | 0;
}
/* on a PC what is needed in a fight is mixed even while it plays (small steps); a phone keeps its strength for the pictures and mixes in the pauses */
function swHurry(j) {
  return j.deck === "units" && !document.hidden && !hqPhone();
}
function swAsk(L, key, v, part) {
  var E = swE(key);
  if (!E || (v && !E["v" + v])) return;
  if (part && part !== "pre" && !E[part]) part = "";
  L.push(["units", key, v || 0, part || ""]);
}
/* menus and lobby */
function swMenu() {
  var L = [];
  if (!swDk()) return L;
  if (sndOk("ui")) {
    ["click", "tab", "open", "close"].forEach(function (k) {
      swAsk(L, "ui-neutral-" + k);
    });
    if (NET && NET.lobby) {
      ["ui-join", "ui-leave", "ui-go", "ui-stop"].forEach(function (k) {
        swAsk(L, k);
      });
      for (var i = 0; i < 5; i++) swAsk(L, "ui-tick", i);
    }
  }
  return L;
}
/* the short ones that are heard all the time */
function swSmall() {
  var L = [],
    k = swLook();
  if (swDk()) {
    if (sndOk("ui"))
      ["ui-" + k + "-click", "ui-" + k + "-tab", "ui-" + k + "-open", "ui-" + k + "-close", "ui-pick", "ui-error"].forEach(function (x) {
        swAsk(L, x);
      });
    if (sndOk("turn")) {
      var p = String(PH[G.ph] || "").toLowerCase(),
        R = ["income", "draw", "move", "combat", "conquest", "recruit"],
        i = R.indexOf(p),
        dk = (G.intro && G.intro.dk && G.intro.dk[acting]) || "";
      swAsk(L, "turn-" + R[(i + 1) % 6]);
      swAsk(L, "turn-" + R[(i + 2) % 6]);
      if (i === 5 || i < 0) swAsk(L, "turn-horn");
      if (hqKit().SDECK[dk]) L.push([dk, "pick", 0, ""]);
      ["turn-unlock", "turn-other", "gold-pay"].forEach(function (x) {
        swAsk(L, x);
      });
      for (i = 0; i < 4; i++) swAsk(L, "gold-up", i);
    }
  }
  if (swOn() && sndOk("move"))
    ["map-select", "map-no", "map-space", "map-spaces"].forEach(function (x) {
      swAsk(L, x);
    });
  if (swOn() && sndOk("event") && G.mev && G.mev.nx) {
    swAsk(L, "ev-" + G.mev.nx.id);
  }
  return L;
}
/* visible figures of a space or of the battle window: [figure, mine], each kind once */
function swKinds(us) {
  var by = {},
    L = [];
  us.forEach(function (u) {
    if (u.dead || isCastle(u) || hidU(u)) return;
    var f = figOf(u, u.owner, ilLook(u, acting) || u.def),
      k = f && swId(f) + swVs(f);
    if (f && !by[k]) {
      by[k] = 1;
      L.push([f, swMine(u.owner)]);
    }
  });
  return L;
}
function swFightList(L, K, cas) {
  var mine = K.some(function (q) { return q[1]; }),
    Q = K.map(function (q) { return [swId(q[0]), swVs(q[0])]; }).concat(cas ? [[cas, 0]] : []),
    all = function (what, part) {
      Q.forEach(function (q) {
        swAsk(L, q[0] + what, /-(def|die)/.test(what) ? 0 : q[1], part);
      });
    };
  /* the blows first: they matter most */
  all("-atk", "hit");
  if (mine) all("-atk", "pre");
  all("-die");
  if (mine) all("-def");
  all("-last", "hit");
  if (mine) all("-last", "pre");
}
/* what the phase brings: the fights that are coming, moves of your units, what you can recruit */
function swPhase() {
  var L = [],
    ph = PH[G.ph],
    at = {},
    i;
  if (!swOn()) return L;
  if (/^(Move|Combat)$/.test(ph) && sndOk("battle")) {
    G.units.forEach(function (u) {
      if (!u.dead && !fogged(u.at)) (at[u.at] = at[u.at] || []).push(u);
    });
    var W = Object.keys(at).filter(function (n) {
      var us = at[n];
      return us.some(function (u) {
        return us.some(function (w) {
          return u.owner < w.owner && foe(u.owner, w.owner) && !hidU(u) && !hidU(w);
        });
      });
    });
    /* the one that plays, then your own */
    W.sort(function (a, b) {
      var s = function (n) {
        return (ARN && +n === ARN.at ? 2 : 0) + (at[n].some(function (u) { return swMine(u.owner); }) ? 1 : 0);
      };
      return s(b) - s(a);
    });
    if (W.length || ARN) {
      ["battle-open", "mom-clash", "battle-menu", "mom-blow"].forEach(function (k) {
        swAsk(L, k);
      });
      [6, 8, 10, 20].forEach(function (s) {
        swAsk(L, "dice-" + s, 1);
        swAsk(L, "dice-" + s, 2);
      });
      for (i = 0; i < 4; i++) swAsk(L, "dice-hit", i);
      swAsk(L, "dice-miss");
    }
    W.slice(0, 5).forEach(function (n) {
      var c = at[n].filter(isCastle)[0];
      swFightList(L, swKinds(at[n]), c && c.def !== "fort" ? (c.def === "citadel" ? "citadel" : "castle") : "");
    });
    /* a capital or castle that may fall */
    if (
      W.slice(0, 5).some(function (n) {
        return cells[n].cap || at[n].some(isCastle);
      })
    ) {
      swAsk(L, "castle-taken");
      swAsk(L, "mom-capital", 0);
      swAsk(L, "mom-capital", 1);
    }
    if (W.length)
      ["battle-won", "battle-lost", "battle-none", "battle-round", "retreat-go", "retreat-no"].forEach(function (k) {
        swAsk(L, k);
      });
  }
  if (ph === "Move" && sndOk("move")) {
    var mine = G.units.filter(function (u) {
      return !u.dead && swMine(u.owner);
    });
    swKinds(
      mine.sort(function (a, b) {
        return (b.at === sel) - (a.at === sel);
      }),
    ).forEach(function (q) {
      for (i = 0; i < 3; i++) swAsk(L, swId(q[0]) + (swVs(q[0]) === 1 && swE(q[0].id + "-mvb") ? "-mvb" : "-mv"), i);
    });
  }
  if (/^(Recruit|Setup)$/.test(ph) && sndOk("move")) {
    var gold = (G.gold || [])[acting] || 0;
    roster().forEach(function (d) {
      if (d.cost && d.cost <= gold) swAsk(L, d.id + "-come");
    });
  }
  return L;
}
window.RealmSoundWorld = { st: SW, play: swPlay, attack: swAttack, small: swSmall, phase: swPhase, menu: swMenu, abKey: swAbKey, on: swOn, deck: swDk, snd: { bt: SNDBT, mv: SNDMV, ui: SNDUI, uim: SNDUIM, ev: MEVSND }, mom: function (k, a) { return momSound(k, a); } };
