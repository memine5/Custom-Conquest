/* ===== Corruption: where the Hearts lie, how big the map is, and the calm first turns =====
   The map is made as if every Heart were a kingdom too: crSeed (called by build in 110 in place of seedStart) tries a few layouts of
   the capitals, finds the best spaces for the Hearts in each (crSites) and keeps the best one. The spaces get the mark c.hrt; dungeons
   stay away from them (addDungeons) and crSetup puts the Hearts there. Everything runs once, while the map is made. */
var CRFAR = 4 /* steps from every homeland */,
  CRCALM = 3 /* turns in which the god's side stays on corrupted land */,
  CRMOST = 4 /* kingdoms */,
  CRMK = null,
  CRFULL = "Corruption has room for 4 players and one volunteer for the god.",
  CRPENT = "Minions stay on corrupted land until turn " + (CRCALM + 1) + ". They still fight anyone who comes there.";
function crHeartN(n) {
  return Math.max(2, n);
}
function crMapOn() {
  return crLobbyOn();
}
/* in the first turns nothing of the god's side leaves corrupted land: w = may it step there? */
function crPenned() {
  return crOn() && G.turn <= CRCALM;
}
function crPen(w) {
  return !crPenned() || crCor(w);
}
/* steps between any two spaces, as rows of bytes (99 = no way) */
function crHops() {
  var N = cells.length,
    A = [],
    q = new Int32Array(N);
  for (var s = 0; s < N; s++) {
    var d = new Uint8Array(N).fill(99),
      e = 1;
    d[s] = 0;
    q[0] = s;
    for (var i = 0; i < e; i++) {
      if (cells[q[i]].dungeon) continue;
      cells[q[i]].nb.forEach(function (w) {
        if (d[w] !== 99) return;
        d[w] = Math.min(98, d[q[i]] + 1);
        q[e++] = w;
      });
    }
    A.push(d);
  }
  return A;
}
/* the best spaces for the Hearts on the map as it is: {at, far, s} or null. far = steps to the nearest homeland, s = how good */
function crSites(A, ks, rnd) {
  var H = crHeartN(ks.length),
    home = [],
    caps = {},
    isl = {},
    comps = msLandComps(),
    taken = {};
  cells.forEach(function (c, n) {
    if (c.owner && !c.sea) home.push(n);
    if (c.cap) caps[c.cap] = n;
  });
  comps.forEach(function (q, i) {
    q.forEach(function (n) {
      isl[n] = i;
      if (cells[n].owner) taken[i] = 1;
    });
  });
  var hd = cells.map(function (c, n) {
      var m = 99;
      home.forEach(function (h) {
        if (A[h][n] < m) m = A[h][n];
      });
      return m;
    }),
    /* lakes and coasts leave little land to corrupt */
    room = cells.map(function (c) {
      return c.nb.filter(function (w) {
        return !cells[w].sea;
      }).length;
    }),
    /* a Heart at the rim of the map would be cut off */
    rim = cells.map(function (c) {
      return Math.min(c.p[0], c.p[1], W - c.p[0], H0 * MSF - c.p[1]) < 40;
    });
  function pool(min) {
    var o = [];
    cells.forEach(function (c, n) {
      if (!c.sea && !c.dungeon && !c.owner && hd[n] >= min && hd[n] < 99) o.push(n);
    });
    return o;
  }
  var many = comps.length >= 4,
    best = null;
  for (var min = CRFAR; min > 0 && !best; min--) {
    var P = pool(min);
    if (P.length < H) continue;
    for (var t = 0; t < 700; t++) {
      var at = [];
      for (var g = 0; g < 12 && at.length < H; g++) {
        var x = P[Math.floor(rnd() * P.length)];
        if (at.every(function (y) { return A[x][y] >= 3; })) at.push(x);
      }
      if (at.length < H) continue;
      var far = 99,
        apart = 99,
        s = 0,
        seen = {};
      at.forEach(function (n, i) {
        far = Math.min(far, hd[n]);
        for (var j = 0; j < i; j++) apart = Math.min(apart, A[n][at[j]]);
        s += Math.min(4, room[n]) * 0.35 - (rim[n] ? 3 : 0);
        if (many && !taken[isl[n]] && !seen[isl[n]]) s += 4;
        seen[isl[n]] = 1;
      });
      /* how far each kingdom is from its nearest Heart: about the same for all */
      var lo = 99,
        hi = 0;
      ks.forEach(function (k) {
        var m = 99;
        at.forEach(function (n) {
          m = Math.min(m, A[caps[k]][n]);
        });
        lo = Math.min(lo, m);
        hi = Math.max(hi, m);
      });
      s += Math.min(6, far) * 2 + Math.min(6, apart) * 1.2 - (apart < 4 ? 3 : 0) - (hi - lo) * 2.5;
      if (!best || s > best.s) best = { at: at, far: far, s: s, gap: hi - lo };
    }
  }
  return best;
}
/* the distance counts most, then that nobody is much closer to a Heart than the others */
function crSiteQ(b) {
  return Math.min(b.far, CRFAR) * 50 - Math.max(0, b.gap - 2) * 10;
}
/* capitals, homelands and Hearts of a new map. false = this map has no room, build takes the next one */
function crSeed(seed) {
  var A = crHops(),
    win = null;
  function keep() {
    return cells.map(function (c) {
      return [c.cap, c.owner, c.keep, c.ctr];
    });
  }
  for (var t = 0; t < 5; t++) {
    seedStart();
    var b = crSites(A, ACT, R);
    if (b && (!win || crSiteQ(b) + b.s > crSiteQ(win) + win.s)) {
      win = b;
      win.map = keep();
    }
  }
  var far = win ? crSiteQ(win) : 0,
    K = CRMK || { n: 0, far: -1, seed: seed };
  if (far < CRFAR * 50 && !K.last) {
    if (far > K.far) {
      K.far = far;
      K.seed = seed;
    }
    K.n++;
    CRMK = K;
    if (K.n >= 10) K.last = true;
    return false;
  }
  CRMK = null;
  if (!win) return true;
  win.map.forEach(function (m, n) {
    var c = cells[n];
    c.cap = m[0];
    c.owner = m[1];
    c.keep = m[2];
    c.ctr = m[3];
  });
  win.at.forEach(function (n) {
    cells[n].hrt = 1;
  });
  return true;
}
/* the next number to try: a fresh one, or the best of all when the tries are used up */
function crNextSeed(seed) {
  return CRMK && CRMK.last ? CRMK.seed : seed + 1;
}
/* the Hearts of this game, one for each player and at least two; k = the player it lies closest to */
function crPlaceHearts(ks) {
  var at = [];
  cells.forEach(function (c, n) {
    if (c.hrt && !c.sea && !c.dungeon) at.push(n);
  });
  if (at.length !== crHeartN(ks.length)) {
    var b = crSites(crHops(), ks, Math.random);
    at = b ? b.at : [];
  }
  var left = ks.slice(),
    d = {};
  ks.forEach(function (k) {
    d[k] = crDist([crCap(k)]);
  });
  return at
    .map(function (n) {
      if (!left.length) left = ks.slice();
      var k = left.slice().sort(function (a, b) {
        return (d[a][n] === undefined ? 99 : d[a][n]) - (d[b][n] === undefined ? 99 : d[b][n]) || a - b;
      })[0];
      left.splice(left.indexOf(k), 1);
      return { k: k, at: n };
    })
    .sort(function (a, b) {
      return a.k - b.k;
    });
}
