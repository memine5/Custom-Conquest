/* ===== Who is ahead, who is in danger: the mood of the music =====
   musJudge(k) = {win, danger} from 0 to 1 for kingdom k, only from what this screen shows (fogged spaces, hidden units and disguises
   are never looked through). What cannot be seen counts as about even, so fog never makes a player think they are ahead.
   musLook() runs it in idle time when the board changed, but not while a battle still plays (the music must not give away the result). */
var MJ = { sig: "", win: 0, danger: 0, k: 0, caps: null, got: {}, lost: {}, job: 0, ms: 0, n: 0, lead: {} };
function mjPow(us) {
  /* a disguised unit counts as what it looks like */
  return botPow(
    us.map(function (u) {
      var lk = ilLook(u, acting);
      return lk && lk !== u.def ? { id: u.id, def: lk, owner: u.owner, at: u.at, hp: (def(lk) || {}).hp || 1 } : u;
    }),
  );
}
function mjMen(f) {
  return G.units.filter(function (u) {
    return !u.dead && !u.cd && u.def !== "castle" && u.def !== "citadel" && (u.owner === acting || botSeen(u)) && f(u);
  });
}
/* land and army of every kingdom as seen from here, and how many spaces are out of sight */
function mjBoard() {
  var los = G.hideUnits ? losVisFor(acting) : null,
    B = { ks: actSeats(), land: {}, pow: {}, dark: 0, blind: 0, all: 0 },
    by = {};
  B.ks.forEach(function (k) {
    B.land[k] = 0;
    by[k] = [];
  });
  cells.forEach(function (c, n) {
    if (c.sea || c.dungeon) return;
    B.all++;
    if (fogged(n)) {
      B.dark++;
      B.blind++;
      return;
    }
    if (los && los[n] === undefined && !rvAll(acting)) B.blind++;
    B.ks.forEach(function (k) {
      if (ownC(c, k)) B.land[k]++;
    });
  });
  mjMen(function () {
    return true;
  }).forEach(function (u) {
    if (by[u.owner]) by[u.owner].push(u);
  });
  B.ks.forEach(function (k) {
    B.pow[k] = mjPow(by[k]);
  });
  return B;
}
/* how far k is ahead of the best rival: 1 = even. sure = only what is seen of the others counts (to be sure of being behind) */
function mjLead(B, k, sure) {
  var rv = B.ks.filter(function (q) {
      return q !== k && !allied(q, k);
    }),
    L = Math.max(1, B.land[k]),
    P = Math.max(0.5, B.pow[k]),
    best = 0,
    low = 1e9;
  if (!rv.length) return 1;
  rv.forEach(function (q) {
    var fill = function (mine, seen, un) {
        return sure ? seen : seen + Math.max(0, mine - seen) * Math.min(1, un / rv.length / L);
      },
      x = (fill(L, B.land[q], B.dark) / L + fill(P, B.pow[q], B.blind) / P) / 2;
    best = Math.max(best, x);
    low = Math.min(low, x);
  });
  return 1 / Math.max(0.05, sure ? low : best);
}
function mjCaps() {
  var o = {};
  cells.forEach(function (c, n) {
    if (c.cap && !fogged(n)) o[n] = c.owner;
  });
  return o;
}
/* close to a win condition */
function mjNear(B, k, caps) {
  var W = G.win,
    m = W && W.m;
  if (!m || W.over) return false;
  var n = Object.keys(caps),
    own = n.filter(function (i) {
      return ownC(cells[i], k);
    }).length,
    t = cells.filter(function (c) {
      return c.cap;
    }).length;
  if (m.cap && own >= 2 && own >= t - 1) return true;
  if (m.dom && B.all && (B.land[k] * 100) / B.all >= domGoal() * 0.85) return true;
  if (m.koth && W.hold && W.hold.t && W.hold.t[k] >= Math.max(1, m.koth * 0.7)) return true;
  if (m.race && G.turn >= m.race - 2 && raceLead() === k) return true;
  if (m.turn && G.turn >= m.turn - 1 && !B.dark) {
    var s = spaceScore(k);
    return B.ks.every(function (q) {
      return q === k || spaceScore(q) < s;
    });
  }
  return false;
}
/* could k take a capital it sees on its next move? Every unit that is close enough against the defenders */
function mjTake(k, caps) {
  var mine = null;
  return Object.keys(caps).some(function (id) {
    var at = +id,
      o = cells[at].owner;
    if (!isSeat(o) || o === k || allied(o, k) || isOff(o)) return false;
    mine =
      mine ||
      mjMen(function (u) {
        return u.owner === k && !isSeaU(u) && mvOf(u) > 0;
      });
    var dist = {},
      q = [at];
    dist[at] = 0;
    while (q.length) {
      var c = q.shift();
      if (dist[c] >= 4) continue;
      sMvNb(c, k).forEach(function (w) {
        if (dist[w] === undefined && !cells[w].sea && !cells[w].dungeon) {
          dist[w] = dist[c] + 1;
          q.push(w);
        }
      });
    }
    var att = mine.filter(function (u) {
      return dist[u.at] !== undefined && dist[u.at] <= mvOf(u);
    });
    if (!att.length) return false;
    var de = G.units.filter(function (u) {
      return u.at === at && !u.dead && (u.owner === o || allied(u.owner, o)) && botSeen(u);
    });
    return mjPow(att) >= mjPow(de) * 1.15;
  });
}
function musJudge(k) {
  var r = { win: 0, danger: 0, why: [] };
  /* the god's side feels the opposite of the team */
  if (k === CRS && crOn() && crMe()) {
    var tm = crJudge(actSeats()[0] || 1, r);
    return { win: tm.danger, danger: tm.win, why: tm.why };
  }
  if (!G || !G.units || !isSeat(k)) return r;
  var B = mjBoard(),
    caps = mjCaps(),
    free = sbFree();
  if (B.ks.indexOf(k) < 0) return r;
  if (crOn()) return crJudge(k, r);
  function up(w, v, why) {
    if (v > r[w]) r[w] = v;
    r.why.push(why);
  }
  /* capitals that changed hands since the last look */
  if (MJ.caps && MJ.cells === cells)
    Object.keys(caps).forEach(function (n) {
      if (MJ.caps[n] === undefined || MJ.caps[n] === caps[n]) return;
      MJ.got[caps[n]] = G.turn;
      if (cells[n].cap !== caps[n]) MJ.lost[cells[n].cap] = G.turn;
    });
  else {
    MJ.got = {};
    MJ.lost = {};
    MJ.lead = {};
  }
  MJ.caps = Object.assign({}, MJ.cells === cells ? MJ.caps : null, caps);
  MJ.cells = cells;
  if (G.ph === 0 && !free) return r;
  var lead = mjLead(B, k),
    late = G.turn >= 2 || free;
  /* a small lead keeps counting until it is really gone, so the mood does not flicker */
  MJ.lead[k] = late && lead >= (MJ.lead[k] ? 1 : 1.05);
  if (MJ.lead[k]) up("win", lead >= 1.35 ? 0.6 : 0.3, "lead");
  if (MJ.got[k] !== undefined && G.turn - MJ.got[k] <= 1) up("win", 1, "took a capital");
  if (late && mjNear(B, k, caps)) up("win", 1, "near a win");
  if (late && mjTake(k, caps)) up("win", 0.8, "can take a capital");
  /* danger */
  var home = cells.findIndex(function (c) {
    return c.cap === k;
  });
  if (home >= 0 && !ownC(cells[home], k) && isSeat(cells[home].owner) && !allied(cells[home].owner, k)) up("danger", MJ.lost[k] !== undefined && G.turn - MJ.lost[k] <= 2 ? 1 : 0.5, "capital lost");
  if (CAPST.on && CAPST.k === k && k === acting) up("danger", 0.8, "capital threatened");
  var inn = function (u) {
      var c = cells[u.at],
        g = c && c.reg >= 0 && regs[c.reg];
      return !!(g && g.home === k);
    },
    bad = mjMen(function (u) {
      return isSeat(u.owner) && u.owner !== k && !allied(u.owner, k) && inn(u);
    });
  if (bad.length && mjPow(bad) >= Math.max(1, B.pow[k] * 0.3)) up("danger", 0.6, "homeland invaded");
  if (
    late &&
    B.ks.some(function (q) {
      return q !== k && !allied(q, k) && mjNear(B, q, caps);
    })
  )
    up("danger", 1, "a rival is near a win");
  if (G.turn >= 3 && mjLead(B, k, true) <= 0.6) up("danger", 0.3, "far behind");
  return r;
}
/* whose mood: the kingdom on this screen, or for watchers and kingdoms that are out the one in the lead */
function musSeat() {
  var ks = actSeats();
  if (!document.body.classList.contains("spec") && isSeat(acting) && ks.indexOf(acting) >= 0) return acting;
  var B = mjBoard(),
    sum = function (q) {
      return B.land[q] + B.pow[q];
    };
  return (
    ks.sort(function (a, b) {
      return sum(b) - sum(a);
    })[0] || 0
  );
}
function mjSig() {
  var s = 0;
  cells.forEach(function (c) {
    s = (s * 33 + (c.owner || 0) + (c.own2 || 0) * 9) | 0;
  });
  return capSig() + "|" + s + "|" + (CAPST.on ? 1 : 0) + "|" + document.body.classList.contains("spec");
}
function musLook(now) {
  if (!G || !UI || UI.screen !== "game" || !G.units || (G.win && G.win.over)) return;
  if (!now && (MJ.job || arBusy())) return;
  var sig = mjSig();
  if (!now && sig === MJ.sig) return;
  var run = function () {
    MJ.job = 0;
    if (!G || UI.screen !== "game" || (!now && arBusy())) return;
    var t0 = performance.now(),
      k = musSeat(),
      r = musJudge(k);
    MJ.sig = sig;
    MJ.k = k;
    MJ.win = r.win;
    MJ.danger = r.danger;
    MJ.why = r.why;
    MJ.ms = performance.now() - t0;
    MJ.n++;
  };
  if (now) return run();
  MJ.job = 1;
  if (window.requestIdleCallback) window.requestIdleCallback(run, { timeout: 1500 });
  else setTimeout(run, 50);
}
window.RealmMood = { st: MJ, look: musLook, judge: musJudge, board: mjBoard, lead: mjLead, seat: musSeat };
