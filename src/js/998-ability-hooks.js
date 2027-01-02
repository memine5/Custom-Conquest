/* ===== Abilities played with figures: when they play on the map (Request KB) =====
   The host notes what happened in one short list, G.fx.abq = [{n, a: ability, v: version, at, from, to: [spaces], o, d: whose unit, own: 1 =
   only for its owner and allies}] (abNote, called where the rule happens). Every screen plays each note once, after the tokens are drawn
   (abCheck). What a screen can work out from the units it sees is not noted: a Rogue that hides or is found, a Raider's discovery, the
   silence of a Maelstrom or of the Crypt Sovereign's lair (abWatch).
   abTook(entry) = the scene brings this old picture, sound or hit itself; true only on a screen where the scene really plays.
   A new ability with a scene needs a note where it happens and a line in abSetup. */
var ABSKY = 0,
  ABNMAX = 40;
function abNote(id, o) {
  /* a dry walk (the faint arrows of the Plan step) and guests note nothing */
  if (!G || (CW && CW.dry) || NET.role === "guest") return 0;
  G.fx = G.fx || {};
  var e = { n: (G.fx.abn = (G.fx.abn || 0) + 1), a: id },
    k;
  for (k in o) if (o[k] !== undefined) e[k] = o[k];
  G.fx.abq = (G.fx.abq || []).concat([e]).slice(-ABNMAX);
  return e.n;
}
function abNoteOf(n) {
  var q = (G && G.fx && G.fx.abq) || [];
  for (var i = q.length - 1; i >= 0; i--) if (q[i].n === n) return q[i];
  return null;
}
/* fn deals the damage of the noted ability in space n: its hits belong to the scene */
function abHits(ab, n, fn) {
  var was = G.oa ? G.oa.n : 0,
    e = abNoteOf(ab);
  fn();
  if (!e) return;
  if (e.to && e.to.indexOf(n) < 0) e.to = e.to.concat([n]);
  ((G.oa && G.oa.ev) || []).forEach(function (x) {
    if (x.n > was) x.ab = ab;
  });
}
/* the Airship drops units: they leave a ship that stays where it is */
function abDrop(L, seat) {
  try {
    var by = {};
    L.forEach(function (x) {
      if (x.u.at === x.at || x.u.dead) return;
      var ship = G.units.filter(function (s) {
          return s.at === x.at && !s.dead && s.def === "airship" && (s.owner === seat || allied(s.owner, seat));
        })[0],
        k = x.at + ">" + x.u.at;
      if (!ship || by[k]) return;
      by[k] = 1;
      abNote("airship", { at: x.at, o: ship.owner, d: ship.def, to: [x.u.at], tk: [x.u.owner, x.u.def] });
    });
  } catch (e) {}
}
(function () {
  /* what only the owner may know never leaves the host */
  var s0 = snapshot;
  snapshot = function (k) {
    var o = s0.apply(this, arguments);
    try {
      var g = o && o.G;
      if (g && g !== G && g.fx && g.fx.abq)
        g.fx.abq = g.fx.abq.filter(function (e) {
          return !e.own || e.o === k || allied(e.o, k);
        });
    } catch (e) {}
    return o;
  };
  /* Tithe: when the income is paid */
  var np = nextPhase;
  nextPhase = function () {
    var p0 = G && G.ph,
      r = np.apply(this, arguments);
    try {
      if (G && G.bs && G.ph !== p0 && PH[G.ph] === "Income") {
        var u = wbUnit("tithe"),
          to = u
            ? G.bs.lairs[u.lair].cells.filter(function (n) {
                return G.units.some(function (x) {
                  return x.at === n && !x.dead && !x.cd && isSeat(x.owner) && bossFoe(bossSide(u), x.owner);
                });
              })
            : [];
        if (to.length) abNote("tithe", { at: u.at, o: u.owner, d: u.def, to: to });
      }
    } catch (e) {}
    return r;
  };
})();

/* ---- every screen ---- */
var AB = { seen: -1, g: null, dec: {}, mem: null, wait: 0, played: 0 };
/* scenes that take the place of a walk */
var ABWALK = { amok: 1, scorch: 1, trample: 1, stampede: 1 };
function abKey(e) {
  return e.at + "|" + e.o + "|" + e.d;
}
function abMine(o) {
  return ctl(o) || o === acting || allied(o, acting);
}
/* does this scene play here? decided once, so that a picture is never shown twice and never missing */
function abShows(e) {
  if (AB.dec[e.n] !== undefined) return AB.dec[e.n];
  var ok = false;
  /* it goes on in the place where this player saw it last */
  if (e.last) ok = fmCan() && fxLevel() > 0;
  else if (fmCan() && fxLevel() > 0 && cells[e.at] && !fogged(e.at) && (!e.own || abMine(e.o))) {
    var tk = abTok(abKey(e));
    ok = !!(tk && tk.f);
  }
  return (AB.dec[e.n] = ok);
}
function abTook(x) {
  if (!x || !x.ab || !fmCan()) return false;
  var e = abNoteOf(x.ab);
  return !!e && abShows(e);
}
/* the soldiers of an army that the scene is about: the biggest stacks in these spaces */
function abFoes(to, ok, n) {
  var L = [];
  (to || []).forEach(function (at) {
    if (!fogged(at)) L = L.concat(abToks(at, ok));
  });
  return L.slice(0, n || 6);
}
/* places of the sample map around the middle, for scenes that reach the whole lair */
var ABROUND = [
  [262, 562],
  [516, 566],
  [528, 694],
  [410, 530],
  [280, 662],
  [404, 742],
];
function abPins(me, L) {
  var left = L.filter(function (n) {
      var c = cells[n];
      return c && Math.hypot(c.p[0] - me.x, c.p[1] - me.y) > 30;
    }),
    out = [];
  ABROUND.forEach(function (q) {
    if (!left.length) return;
    var a = Math.atan2(q[1] - 648, q[0] - 400);
    left.sort(function (m, n) {
      var d = function (z) {
        var c = cells[z].p,
          w = Math.abs(Math.atan2(c[1] + 12 - me.y, c[0] - me.x) - a);
        return Math.min(w, 6.2832 - w) + Math.hypot(c[0] - me.x, c[1] - me.y) / 400;
      };
      return d(m) - d(n);
    });
    out.push([q[0], q[1], abSpot(left.shift())]);
  });
  return out;
}
/* what the player (abMap) needs for a note, or null */
function abSetup(e) {
  var me = e.last || abTok(abKey(e)),
    o,
    foe1 = function (w) {
      return foe(e.o, w);
    },
    t;
  if (!me || !me.f) return null;
  o = { id: e.a, v: e.v || 0, me: me };
  if (e.from !== undefined && cells[e.from]) {
    /* it starts where it came from */
    o.ends = { x: me.x, y: me.y };
    o.self = [me.f.id];
    o.me = { key: me.key, el: me.el, f: me.f, dir: me.dir, x: cells[e.from].p[0], y: me.y - cells[e.at].p[1] + cells[e.from].p[1] };
    o.walk = !!ABWALK[e.a];
  }
  if (e.a === "general" || e.a === "lich") {
    t = abTok((e.to ? e.to[0] : e.at) + "|" + e.o + "|foot");
    if (t && t.f) {
      o.mates = [t];
      o.clones = true;
    }
  } else if (e.a === "airship") {
    t = abTok(e.to[0] + "|" + e.tk[0] + "|" + e.tk[1]);
    if (t && t.f) o.mates = [t];
    else o.pins = [[405, 645, abSpot(e.to[0])]];
  } else if (e.a === "amok") o.to = abFoes([e.at], foe1);
  else if (e.a === "inferno") o.pins = abPins(me, e.to);
  else if (e.a === "overgrowth" || e.a === "wildgrowth") {
    /* the seed flies up and away: where it lands is a secret */
    var up = { x: me.x + (me.dir < 0 ? -46 : 46), y: me.y - 300 };
    o.pins = [[516, 572, up]];
    if (e.a === "wildgrowth") o.pins.push([500, 690, { x: me.x + (me.dir < 0 ? -110 : 110), y: me.y - 280 }]);
    o.win = [0, e.a === "wildgrowth" ? 1.02 : 0.86];
    o.fade = o.win[1] - 0.22;
  } else if (e.a === "starfall" || e.a === "fallingsky") {
    var P = e.a === "starfall" ? [[508, 582], [516, 706]] : [[508, 582], [404, 660], [516, 706]];
    o.pins = P.map(function (q, i) {
      var s = abSpot(e.to[i % e.to.length]);
      if (i >= e.to.length) s = { x: s.x + (i % 2 ? 13 : -13), y: s.y + 7 };
      return [q[0], q[1], s];
    });
  } else if (e.a === "melody") {
    t = abTok(e.to[0] + "|" + e.tk[0] + "|" + e.tk[1]);
    if (!t || !t.f) return null;
    o.only = [3, 4];
    o.to = [{ f: figOf({ def: e.tk[1], owner: e.was, at: e.to[0] }, e.was, e.tk[1]) || t.f, x: t.x, y: t.y, dir: t.dir }, t];
  } else if (e.a === "reflect") {
    o.mates = [];
    e.to.forEach(function (n) {
      var q = abTok(n + "|" + e.o + "|" + e.d);
      if (q && q.f && q.key !== me.key && !o.mates.some(function (z) { return z.key === q.key; })) o.mates.push(q);
    });
  } else if (e.a === "perfect") o.win = [2.02, figKit().ABIL.perfect.T];
  else if (e.a === "weaving") {
    var n = e.to.length;
    o.pins = [[440, 540], [548, 596], [454, 690]].map(function (q, i) {
      return [q[0], q[1], abSpot(e.to[Math.max(0, n - 3 + i)])];
    });
    if (n < 3) o.pins[0][2] = o.pins[1][2] = abSpot(e.to[Math.max(0, n - 2)]);
  } else if (e.a === "packcall") {
    o.mates = abFoes(
      e.to.filter(function (z, i) {
        return e.to.indexOf(z) === i;
      }),
      function (w, d) {
        return w === e.o && d === "guardian";
      },
      2,
    );
  } else if (e.a === "dusk") o.win = [0, 1.41];
  else if (e.a === "tithe") o.to = abFoes(e.to, isSeat, 7);
  else if (e.a === "vow" || e.a === "demand") {
    var L = G.bs && cells[e.at].lair ? G.bs.lairs[cells[e.at].lair - 1].cells : [e.at].concat(cells[e.at].nb);
    o.to = [];
    (e.qs || [e.q]).forEach(function (q) {
      var z = abFoes(L, function (w) { return w === q; }, 1)[0];
      if (z) o.to.push(z);
    });
    if (e.a === "vow") o.only = [3, 4, 5];
    else o.grp = 3;
    if (!o.to.length) o.pins = [[552, 660, { x: me.x + 70 * (me.dir || 1), y: me.y }]];
  } else if (e.a === "raider") {
    t = e.tk ? abTok(e.tk) : null;
    o.to = [t && t.f ? t : abSpot(e.to[0])];
  } else if (e.a === "maelstrom" || e.a === "withering" || e.a === "longnight") {
    o.to = (e.tks || []).map(abTok).filter(function (z) {
      return z && z.f;
    });
    if (!o.to.length) return null;
  }
  if (o.to && !o.to.length) delete o.to;
  if (o.mates && !o.mates.length) delete o.mates;
  return o;
}
function abSound(e, dl) {
  setTimeout(function () {
    try {
      if (e.a === "general" || e.a === "lich") rcSound("foot");
      ((G && G.fx && G.fx.tq) || []).forEach(function (q) {
        if (q.ab && q.ab === e.n) fxSound({ cid: q.cid, at: q.at, k: 0, trig: 1, tier: q.tier, q: q.q, x: q.x });
      });
    } catch (x) {}
  }, dl);
}
/* the hits of a scene land when it says so (998-quick-hits draws them) */
function abLand(e, dl) {
  var ev = ((G.oa && G.oa.ev) || []).filter(function (x) {
    return x.ab === e.n && !x.__ab;
  });
  if (!ev.length) return;
  ev.forEach(function (x) {
    var gh = x.__gh || [];
    QKDUE.push({ t: Date.now() + Math.max(0, dl - QKHIT), e: x, gh: gh });
  });
  setTimeout(qkPlay, Math.max(0, dl - QKHIT));
}
/* units that fall in the scene stay until they are hit */
function abGhosts(e) {
  var any = false;
  ((G.oa && G.oa.ev) || []).forEach(function (x) {
    if (x.ab !== e.n || x.__gh) return;
    Object.defineProperty(x, "__gh", { value: [], enumerable: false });
    (x.g || []).forEach(function (g) {
      var o = { o: g.o, d: g.d, u: g.u },
        s = g.sp !== undefined ? g.sp : x.at;
      (GHOST[s] = GHOST[s] || []).push(o);
      x.__gh.push([s, o]);
      any = true;
    });
  });
  return any;
}
function abHeld(key) {
  var a = FMV.key[key];
  return a && a.ab ? Math.max(0, a.t0 + a.dur * gqK() - performance.now()) : 0;
}
/* a scene waits for the battle window, for the stacks in it that are still walking, and for the scene its unit already plays */
function abGo(e, t0, n) {
  try {
    if (!G || !UI || UI.screen !== "game" || !fmCan()) return;
    if (ARN || document.body.classList.contains("inarena")) {
      if (Date.now() - t0 < 20000) return void setTimeout(abGo, 300, e, t0, n);
      return abLand(e, 0);
    }
    var o = abSetup(e),
      w = 0;
    if (!o) return abLand(e, 0);
    if (!o.walk) w = Math.max(abArrive(o.me.key), abHeld(o.me.key));
    (o.to || []).concat(o.mates || []).forEach(function (k) {
      if (k && k.key && k.key !== o.me.key) w = Math.max(w, abArrive(k.key), abHeld(k.key));
    });
    if (w > 30 && (n || 0) < 8) return void setTimeout(abGo, w + 20, e, t0, (n || 0) + 1);
    var hit = 0;
    o.must = !!e.must;
    var ms = abMap(o);
    if (ms) {
      AB.played++;
      var A = figKit().ABIL[o.id];
      hit = (A.hit - (o.win ? o.win[0] : 0)) * 1000 * gqK();
      if (o.walk) {
        /* what waits for the walk waits for the scene */
        var g = glideFor(e.at, e.o, e.d);
        if (g) g.dur = performance.now() - g.t0 + ms;
      }
    }
    /* the scene brought its own sound (998-sound-world) */
    if (!o.swd) abSound(e, hit);
    abLand(e, hit);
  } catch (x) {
    ABP.err = x;
    abLand(e, 0);
  }
}
/* how far from the middle of the view */
function abFar(n) {
  var v = CAM.tgt || CAM.vb,
    c = cells[n];
  return c && v ? Math.hypot(c.p[0] - v[0] - v[2] / 2, c.p[1] - v[1] - v[3] / 2) : 0;
}
function abPut(L) {
  var ghost = false;
  L = L.filter(function (e) {
    if (!abShows(e)) return false;
    ghost = abGhosts(e) || ghost;
    return true;
  });
  if (ghost) drawTokens();
  L.sort(function (a, b) {
    return abFar(a.at) - abFar(b.at);
  }).forEach(function (e) {
    abGo(e, Date.now(), 0);
  });
}
function abCheck() {
  if (!G || !tokG || !UI || UI.screen !== "game") return;
  if (G !== AB.g) {
    AB.g = G;
    if (fxNewGame()) {
      AB.seen = -1;
      AB.dec = {};
      AB.mem = null;
    }
  }
  var q = (G.fx && G.fx.abq) || [],
    top = (G.fx && G.fx.abn) || 0;
  if (AB.seen < 0 || AB.seen > top) AB.seen = top;
  var nw = q.filter(function (e) {
    return e.n > AB.seen && figHas(e.a);
  });
  AB.seen = top;
  if (!fmCan()) {
    AB.mem = null;
    return;
  }
  /* the same thing twice in one moment is one scene */
  var by = {};
  nw = nw.filter(function (e) {
    var k = e.a + "|" + abKey(e) + "|" + (e.a === "lich" || e.a === "airship" ? e.to[0] : e.from);
    if ((e.a === "starfall" || e.a === "fallingsky") && !e.to.length) return false;
    if (by[k]) {
      /* its sounds and hits come with the first one */
      AB.dec[e.n] = abShows(by[k]);
      return false;
    }
    by[k] = e;
    return true;
  });
  nw = nw.concat(abWatch());
  if (nw.length) abPut(nw);
}
function figHas(id) {
  return typeof Path2D !== "undefined" && !!figKit().ABIL[id];
}
/* ---- what a screen sees by itself ---- */
function abWatch() {
  var m0 = AB.mem,
    m = { st: {}, rd: {}, si: {}, k: acting, c: cells },
    out = [],
    has = {},
    me = acting,
    fresh = !m0 || m0.k !== acting || m0.c !== cells;
  G.units.forEach(function (u) {
    if (!u.dead && !u.cd) has[u.def] = 1;
  });
  var nn = function (e) {
    AB.wait--;
    e.n = AB.wait;
    out.push(e);
  };
  /* Stealth: into its shadow (seen by its owner and allies only) and found (seen by all who see it now) */
  if (has.rogue || has.infiltrator) {
    var S = {};
    G.units.forEach(function (u) {
      if (u.dead || u.cd || (u.def !== "rogue" && u.def !== "infiltrator") || u.on) return;
      var h = autoHid(u) ? 1 : 0,
        v = !hidU(u),
        w = m0 && m0.st[u.id];
      m.st[u.id] = [h, v ? 1 : 0, u.at];
      if (fresh || !w || !v || w[0] === h) return;
      if (h && !abMine(u.owner)) return;
      S[u.at + "|" + u.owner + "|" + u.def] = [u, h];
    });
    Object.keys(S).forEach(function (k) {
      var u = S[k][0];
      nn({ a: "stealth", v: S[k][1] ? 0 : 1, at: u.at, o: u.owner, d: u.def });
    });
  }
  /* the Raider finds a hidden unit or a trap */
  if (has.raider) {
    var found = {};
    G.units.forEach(function (u) {
      if (!u.dead && !u.cd && foe(u.owner, me) && autoHid(u) && !fogged(u.at) && raiderSees(me, u.at)) found["u" + u.id] = [u.at, u.at + "|" + u.owner + "|" + u.def];
    });
    (G.traps || []).forEach(function (t) {
      if (t.hid && t.o !== me && foe(t.o, me) && !fogged(t.at) && raiderSees(me, t.at)) found["t" + t.id] = [t.at, ""];
    });
    m.rd = found;
    var done = 0;
    if (!fresh && m0.has && m0.has.raider)
      Object.keys(found).forEach(function (k) {
        if (m0.rd[k] || done) return;
        var at = found[k][0],
          r = G.units
            .filter(function (u) {
              return u.def === "raider" && !u.dead && !u.cd && abMine(u.owner);
            })
            .sort(function (a, b) {
              return Math.hypot(cells[a.at].p[0] - cells[at].p[0], cells[a.at].p[1] - cells[at].p[1]) - Math.hypot(cells[b.at].p[0] - cells[at].p[0], cells[b.at].p[1] - cells[at].p[1]);
            })[0];
        if (!r) return;
        done = 1;
        nn({ a: "raider", at: r.at, o: r.owner, d: r.def, to: [at], tk: found[k][1] });
      });
  }
  /* the Veiled Stalker was in sight and its smoke rolls over it: shown where it was seen, not where it is */
  if (has["boss-smoke"]) {
    m.sm = {};
    G.units.forEach(function (u) {
      if (u.dead || u.cd || u.def !== "boss-smoke") return;
      var w = m0 && m0.sm && m0.sm[u.id];
      if (!hidU(u) && !fogged(u.at)) {
        var t = abTok(u.at + "|" + u.owner + "|" + u.def);
        if (t && t.f) m.sm[u.id] = { key: "", el: null, f: t.f, x: t.x, y: t.y, dir: t.dir, at: u.at };
      } else if (!fresh && w && smkHid(w.at)) nn({ a: "vanishing", at: w.at, o: u.owner, d: u.def, last: w });
    });
  }
  /* new enemies in the range of a Maelstrom, or in the lair of the Crypt Sovereign */
  var wb = G.bs ? wbUnit("withering") : null,
    ln = G.bs && gfNight() ? wbUnit("long night") : null,
    src = {};
  if (has.maelstrom || wb || ln) {
    G.units.forEach(function (u) {
      if (u.dead || u.cd || !isSeat(u.owner) || hidU(u) || fogged(u.at)) return;
      var b = null;
      if (has.maelstrom && maelSilenced(u))
        b = G.units.filter(function (x) {
          return (
            x.def === "maelstrom" &&
            !x.dead &&
            !x.cd &&
            foe(x.owner, u.owner) &&
            maelAnch(x).some(function (a) {
              return a === u.at || cells[a].nb.indexOf(u.at) >= 0;
            })
          );
        })[0];
      var id = "maelstrom";
      if (!b)
        [wb, ln].forEach(function (q, i) {
          if (b || !q || !G.bs.lairs[q.lair] || G.bs.lairs[q.lair].cells.indexOf(u.at) < 0 || !bossFoe(bossSide(q), u.owner)) return;
          b = q;
          id = i ? "longnight" : "withering";
        });
      if (!b) return;
      m.si[u.id] = 1;
      if (fresh || m0.si[u.id]) return;
      var k = id + b.id,
        e = (src[k] = src[k] || { a: id, at: b.at, o: b.owner, d: b.def, tks: [] }),
        tk = u.at + "|" + u.owner + "|" + u.def;
      if (e.tks.indexOf(tk) < 0 && e.tks.length < 6) e.tks.push(tk);
    });
    Object.keys(src).forEach(function (k) {
      nn(src[k]);
    });
  }
  m.has = has;
  AB.mem = m;
  return out;
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      abCheck();
    } catch (e) {
      ABP.err = e;
    }
    return r;
  };
  /* the battle after Run amok waits for the run */
  var ra = runAnims,
    tm = 0;
  runAnims = function () {
    if (!ABUSY && AQ.length && !AQ[0].anim.ooc && fmCan()) {
      var at = AQ[0].at,
        w = ((G.fx && G.fx.abq) || []).some(function (e) {
          return e.n > AB.seen && AB.seen >= 0 && e.at === at && ABWALK[e.a] && abShows(e);
        })
          ? 60
          : 0;
      Object.keys(FMV.key).forEach(function (k) {
        if (+k.split("|")[0] === at && FMV.key[k].wlk) w = Math.max(w, abHeld(k));
      });
      if (w > 0) {
        clearTimeout(tm);
        tm = setTimeout(runAnims, w + 20);
        return;
      }
    }
    return ra.apply(this, arguments);
  };
})();
window.RealmAbil.st2 = AB;
window.RealmAbil.note = abNote;
window.RealmAbil.setup = abSetup;
window.RealmAbil.watch = abWatch;
