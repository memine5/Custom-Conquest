/* ===== Corruption, step 6: the parts the god grows =====
   On turns 3, 6 and 9, while it sleeps, the god picks 1 of 3 parts in Draw. G.cr.ppk = {t: turn, r: row, id: picked ("" = not yet), sg: what
   the game would pick} is a secret of the god's side; when Draw ends the part goes to G.cr.parts and everyone sees it grow (crPartGrow).
   The parts work once the god walks: crHasPart(id) is asked where the god steps, attacks, is hit and rolls (998-cr-god, here).
   G.cr.core = the turn Beating Core was used. G.cr.bl = HP lost that has not bled yet. A Shade that bled out (u.crb = turn) waits a turn. */
var CRPROW = [3, 6, 9];
var CRPART = {
  wings: { r: 3, ic: "🦇", n: "Wings", d: "Walks 2 spaces a turn and flies over Walls. Both spaces become corrupted, and Crushing Step hits where it lands." },
  hide: { r: 3, ic: "🐢", n: "Thick Hide", d: "It wakes with a quarter more HP." },
  eyes: { r: 3, ic: "👁️", n: "Many Eyes", d: "Gaze is a line of 5 spaces instead of 3. Hidden units and units in smoke within 3 spaces of the god are shown to its side." },
  maw: { r: 6, ic: "🦷", n: "Great Maw", d: "Devour eats up to 10 units instead of 5." },
  tend: { r: 6, ic: "🪝", n: "Tendrils", d: "After its step, every player group next to it takes 2 hits." },
  blood: { r: 6, ic: "🩸", n: "Black Blood", d: "For every 5 HP it loses, a Shade rises on a free space next to it. It acts from next turn." },
  crown: { r: 9, ic: "👑", n: "Crown", d: "Minions and champions within 2 spaces of it get +1 to attack rolls." },
  mad: { r: 9, ic: "🌀", n: "Corrupting Madness", d: "A unit it destroys with its dice in battle becomes a minion at once. Never an elite or a Castle." },
  core: { r: 9, ic: "💜", n: "Beating Core", d: "The first time it would die, it stays alive with a quarter of its full HP and loses no more HP that turn." },
};
function crParts() {
  return (crOn() && G.cr.parts) || [];
}
function crHasPart(id) {
  return crParts().indexOf(id) >= 0;
}
function crRowParts(r) {
  return Object.keys(CRPART).filter(function (id) {
    return CRPART[id].r === r;
  });
}
/* what the parts change in the text of an attack */
function crAtkD(k) {
  var d = CRATK[k].d;
  if (k === "gaze" && crHasPart("eyes")) d = d.replace("line of 3", "line of 5");
  if (k === "devour" && crHasPart("maw")) d = d.replace("up to 5", "up to 10");
  if (k === "crush" && crHasPart("wings")) d = d.replace("it enters", "it lands on");
  return d;
}
/* ---- choosing ---- */
/* how much each part would help now, only from what the god's side can see */
function crPartScore(r) {
  var seen = crSeen(),
    big = 0,
    n = 0,
    grp = 0,
    hid = 0,
    mins = 0;
  Object.keys(seen).forEach(function (q) {
    var us = crMen(seen[q]);
    if (!us.length) return;
    grp++;
    n += us.length;
    big = Math.max(big, us.length);
  });
  G.units.forEach(function (u) {
    if (u.owner === CRS && crIs(u) && !u.dead) mins++;
  });
  hid = Object.keys((G.fx && G.fx.smoke) || {}).length;
  var d = crDist(crCaps()),
    far = crHearts().reduce(function (a, h) {
      return Math.min(a, d[h.at] === undefined ? 9 : d[h.at]);
    }, 9),
    team = Math.max(1, G.cr.n),
    S = {
      wings: 0.8 + Math.min(1, far / 8),
      hide: 1.1,
      eyes: 0.8 + Math.min(1, hid / 6),
      maw: 0.6 + Math.min(1.2, big / 14),
      tend: 0.7 + Math.min(1, grp / team / 5),
      blood: 1,
      crown: 0.7 + Math.min(1, mins / team / 10),
      mad: 0.7 + Math.min(1, n / team / 20),
      core: 1.2,
    };
  return crRowParts(r).map(function (id) {
    return { id: id, s: S[id] };
  });
}
function crPartBest(r) {
  var o = crPartScore(r).map(function (x) {
      return { id: x.id, s: x.s * x.s };
    }),
    t = Math.random() * o.reduce(function (a, x) { return a + x.s; }, 0);
  for (var i = 0; i < o.length; i++) if ((t -= o[i].s) <= 0) return o[i].id;
  return o[0].id;
}
function crRowDone(r) {
  return crParts().some(function (id) {
    return CRPART[id].r === r;
  });
}
/* Draw begins: a new part, while the god still sleeps */
function crPartOffer() {
  var C = G.cr;
  if (window.__NOPARTS || C.god.st !== "sleep" || CRPROW.indexOf(G.turn) < 0 || crRowDone(G.turn)) return;
  var sg = crPartBest(G.turn);
  C.ppk = { t: G.turn, r: G.turn, id: "", sg: sg };
}
/* the pick that is open now, or null */
function crPartOpen() {
  var p = crOn() && G.cr.ppk;
  return p && p.t === G.turn && PH[G.ph] === "Draw" ? p : null;
}
/* does the god's player still owe an answer? */
function crPartOwed() {
  var p = crPartOpen();
  return !!p && !p.id && crGpOn();
}
/* Draw is over */
function crPartGrow() {
  var C = G.cr,
    p = C.ppk;
  if (!p || crPartOpen()) return;
  delete C.ppk;
  if (C.god.st !== "sleep" || crRowDone(p.r)) return;
  var id = p.id || p.sg,
    P = CRPART[id];
  C.parts = (C.parts || []).concat([id]);
  crFx({ k: "part", id: id, at: [] });
  log(P.ic + " The sleeping god grows " + P.n + ". " + P.d);
}
/* ---- what it sees with Many Eyes ---- */
var CREYE = { k: "", m: {} };
function crEyesAt(n) {
  if (!crHasPart("eyes")) return false;
  var g = crGod();
  if (!g) return false;
  var k = g.at + ":" + cells.length + ":" + G.turn;
  if (CREYE.k !== k || CREYE.c !== cells) {
    CREYE = { k: k, c: cells, m: {} };
    crNear(g.at, 3).forEach(function (w) {
      CREYE.m[w] = 1;
    });
  }
  return !!CREYE.m[n];
}
/* ---- after the step ---- */
function crTendrils(g) {
  if (!crHasPart("tend")) return;
  var by = {};
  G.units.forEach(function (u) {
    if (!crTeam(u) || crBld(u) || u.on || cells[u.at].dungeon || cells[g.at].nb.indexOf(u.at) < 0) return;
    var q = u.at + "|" + u.owner;
    (by[q] = by[q] || []).push(u.id);
  });
  var l = Object.keys(by);
  if (!l.length) return;
  crFx({ k: "tend", at: l.map(function (q) { return +q.split("|")[0]; }), from: g.at });
  log("🪝 Tendrils: " + l.length + (l.length === 1 ? " group takes" : " groups take") + " 2 hits.");
  l.forEach(function (q) {
    var p = q.split("|");
    trapHit({ t: "crtend", o: CRS }, +p[0], +p[1], 2, 0, false, by[q]);
  });
}
/* ---- Black Blood, from commit ---- */
function crBleed() {
  var C = G.cr,
    n = Math.floor((C.bl || 0) / 5),
    g = crGod();
  if (!n) return;
  C.bl -= n * 5;
  if (!g || !crHasPart("blood")) return;
  var free = cells[g.at].nb.filter(function (w) {
      return !cells[w].dungeon && !crHeld(w) && !(cells[w].cap && C.fallen.indexOf(cells[w].cap) < 0);
    }),
    at = [];
  if (!free.length) return;
  shuffleArr(free);
  for (var i = 0; i < n; i++) {
    var w = free[i % free.length];
    crSpawn("cr-shade", w, 1)[0].crb = G.turn;
    at.push(w);
  }
  log("🩸 Black Blood: " + n + (n === 1 ? " Shade rises" : " Shades rise") + " next to the god.");
  crFx({ k: "rise", at: at });
}
/* ---- Beating Core: true = it would have died and lives on ---- */
function crCoreSaves(x, t, amt) {
  var C = G.cr;
  if (amt < t.hp || C.core || !crHasPart("core")) return false;
  C.core = G.turn;
  /* the blow still counts for whoever dealt it */
  var h0 = t.hp;
  t.hp = 0;
  if (x) crPtHit(x.o || (x.u && x.u.owner), t, h0, false);
  t.hp = C.god.hp = Math.max(1, Math.ceil(t.mhp / 4));
  C.god.elN = Math.max(crLostNow(), crThird());
  C.god.elT = G.turn;
  crFx({ k: "core", at: [t.at] });
  log("💜 Beating Core: the god does not die. Its heart beats again with " + t.hp + " HP, and it can’t lose more this turn.");
  return true;
}
/* ---- Corrupting Madness: t just died to the god's dice ---- */
function crMadden(x, t, o) {
  if (!x || !x.u || x.nd || x.u.def !== "cr-god" || !isSeat(o) || !crHasPart("mad")) return false;
  var d = def(t.def);
  if (!d || d.elite || crBld(t) || t.dice || t.ph || t.cd || t.on || cells[t.at].dungeon || lichClean(t)) return false;
  t.lrz = 1;
  var id = crTurned(d)[0];
  crSpawn(id, t.at, 1);
  crFx({ k: "mad", at: [t.at] });
  log("🌀 Corrupting Madness: a " + d.name + " of " + F[o].name + " becomes a " + def(id).name + ".");
  return true;
}
(function () {
  TRAPT["cr-tend"] = { t: "crtend", ic: "🪝", n: "Tendrils" };
  /* Many Eyes shows units, never Traps */
  var st0 = shownTo;
  shownTo = function (x, s) {
    return st0.apply(this, arguments) || (s === CRS && !!x && !!x.def && x.at !== undefined && crOn() && crEyesAt(x.at));
  };
  var un0 = crUnseen;
  crUnseen = function (u) {
    if (!un0.apply(this, arguments)) return false;
    return !!u.snt || !!cells[u.at].dungeon || !crEyesAt(u.at);
  };
  var sh0 = smkHidFor;
  smkHidFor = function (n, seat) {
    var r = sh0.apply(this, arguments);
    return r && !(seat === CRS && crOn() && crEyesAt(n));
  };
  /* what is offered and picked stays with the god's side until Draw ends */
  var sn0 = snapshot;
  snapshot = function (k) {
    var o = sn0.apply(this, arguments),
      g = o && o.G;
    if (!k || !g || !g.cr || !g.cr.ppk || crNine(k)) return o;
    if (g === G) g = o.G = JSON.parse(JSON.stringify(G));
    delete g.cr.ppk;
    return o;
  };
  /* one screen for everyone: Next waits for the pick too */
  var ap0 = applyIntent;
  applyIntent = function (from, it) {
    if (it && it.a === "next" && !multi() && crPartOwed()) return "The god has to pick a part first.";
    return ap0.apply(this, arguments);
  };
  /* Crown */
  var rs0 = rollSet;
  rollSet = function () {
    var out = rs0.apply(this, arguments),
      g = crHasPart("crown") && crGod();
    if (!g) return out;
    var nr = {};
    crNear(g.at, 2).forEach(function (w) {
      nr[w] = 1;
    });
    out.forEach(function (x) {
      if (!x.u || x.u.owner !== CRS || !nr[x.u.at] || x.u.def === "cr-god" || !(crIs(x.u) || x.u.chm || x.u.def === "guardian")) return;
      x.v += 1;
      x.hit = x.v >= RULES.hit;
    });
    return out;
  };
})();
window.RealmParts = {
  parts: CRPART,
  offer: crPartOffer,
  grow: crPartGrow,
  open: crPartOpen,
  has: crHasPart,
  eyes: crEyesAt,
  spots: function () {
    return crSpotAll();
  },
  tend: crTendrils,
  bleed: crBleed,
  score: crPartScore,
  opts: crAtkOpts,
  text: crAtkD,
};
