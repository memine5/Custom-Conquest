/* ===== New card effects: the scenes of the cards on the real map (Request KJ) =====
   Settings, Gameplay: SETST.cscn = null (not chosen: on for a PC, off on a phone), true or false, for this screen only. The scenes are the lists of
   docs/card-art/<deck>-cards.js, one copy for the review page and the game; the code of a deck runs only when one of its cards plays (csCard).
   A scene was drawn on a small sample map. Nearly every place in it is asked for as "space n of the sample, moved by x, y" (cp, cpath, cabs in
   game-env.js), so the game only hands over another list of spaces: CMAP.cells[n] = the real space that plays the part of sample space n.
   - Which one that is says the row of the card in 998-card-scene-map.js. A space without a row entry is the real one that lies there.
   - The figures of the scene stand for the real stacks in those spaces (csRoles), in their own look; more stacks than drawn do the same, and a unit falls
     only when the card really destroyed it.
   - Land, borders and things that the card changed stay hidden under a picture of the old ground (CSH) until the scene uncovers them.
   - Hits, numbers and gold wait for the moment the scene hits (csTook, csLand).
   Drawn on the canvas of the figures (FMV). A card without a row, a scene over the limit or one that fails: the older picture, or a small flash.
   What only the host knows about a play travels in G.cfx.cs (csFacts); what a player may not see is cut out of it in the snapshot.
   window.__NOSCENE (tests) = the older pictures without a choice of its own. */
var CS = { kit: null, by: {}, run: [], dec: {}, n: 0, flash: 0, old: 0, err: null, log: [], held: [], calm: 0, fig: {} };
function cardScenes() {
  return SETST.cscn === null ? !window.__NOSCENE && !mobOn() : SETST.cscn;
}
function csCan() {
  return cardScenes() && !reduceMo() && !SETST.skipfx && fxLevel() > 0 && typeof Path2D !== "undefined" && UI && UI.screen === "game";
}
function csKit() {
  return CS.kit || (CS.kit = dcKit().scenes());
}
/* the scene of a card, or null */
function csCard(id) {
  if (CS.by[id] !== undefined) return CS.by[id];
  var c = cardById(id),
    dk = (c && c.deck) || String(id).split("-")[0],
    K = csKit(),
    i;
  if (K.decks[dk]) {
    K.decks[dk]();
    delete K.decks[dk];
    var L = K.CARDS[dk].list;
    for (i = 0; i < L.length; i++) CS.by[L[i].id] = L[i];
  }
  return CS.by[id] || (CS.by[id] = null);
}
/* a second version of a card starts without the drawings behind and at the end, like on the page */
function csVer(C, v) {
  var o = Object.create(C),
    q = v && C["v" + v],
    k;
  if (q) {
    ["after", "bk", "st", "fire", "sco", "aft"].forEach(function (k) {
      o[k] = null;
    });
    for (k in q) o[k] = q[k];
  }
  return o;
}
/* ---------- the host: what a card changed ---------- */
var CSP = null;
function csHidFrom(u) {
  var L = [],
    was = acting;
  try {
    if (u.gl || u.ph) L = seatKs().filter(function (k) { return k !== u.owner && !allied(k, u.owner); });
    else
      seatKs().forEach(function (k) {
        if (k === u.owner) return;
        acting = k;
        if (hidU(u)) L.push(k);
      });
  } catch (e) {
  } finally {
    acting = was;
  }
  return L;
}
function csLook() {
  var m = {};
  G.units.forEach(function (u) {
    if (!u.dead && !u.cd && cells[u.at]) m[u.id] = [u.at, u.owner, u.def, autoHid(u) || u.gl || u.ph || G.hideUnits || smkAny() ? csHidFrom(u) : null];
  });
  return { u: m, o: cells.map(function (c) { return c.owner; }), n: G.oa ? G.oa.n : 0, g: (G.gold || []).slice() };
}
/* c = captured spaces, n = new units, d = gone, m = moved, g = {seat: gold more or less} */
function csFacts(a) {
  var o = { c: [], n: [], d: [], m: [], g: {} },
    now = {},
    put = function (L, e, h) {
      if (L.length > 30) return;
      if (h && h.length) e.h = h;
      L.push(e);
    };
  cells.forEach(function (c, i) {
    if (c.owner !== a.o[i]) o.c.push(i);
  });
  G.units.forEach(function (u) {
    if (u.dead || u.cd || !cells[u.at]) return;
    now[u.id] = 1;
    var w = a.u[u.id];
    if (!w) put(o.n, { at: u.at, o: u.owner, d: u.def }, csHidFrom(u));
    /* one that became another kind of unit is a new one */
    else if (w[2] !== u.def) put(o.n, { at: u.at, o: u.owner, d: u.def, was: w[2] }, csHidFrom(u));
    else if (w[0] !== u.at) put(o.m, { from: w[0], at: u.at, o: u.owner, d: u.def }, csHidFrom(u).concat(w[3] || []));
  });
  Object.keys(a.u).forEach(function (id) {
    var w = a.u[id];
    if (!now[id]) put(o.d, { at: w[0], o: w[1], d: w[2], u: +id }, w[3]);
  });
  seatKs().forEach(function (k) {
    var d = (G.gold[k] || 0) - (a.g[k] || 0);
    if (d) o.g[k] = d;
  });
  return o;
}
(function () {
  var p0 = doPlayFx,
    a0 = annCard,
    s0 = snapshot;
  doPlayFx = function (k, i, q, src) {
    if (NET.role === "guest" || SIMQUIET || (CW && CW.dry)) return p0.apply(this, arguments);
    var a = null,
      C = G.cards || {},
      id = ((src === "th" ? C.th && C.th[k] : C.hand && C.hand[k]) || [])[i];
    try {
      a = csLook();
    } catch (e) {}
    CSP = null;
    var r = p0.apply(this, arguments);
    try {
      if (a && !r) {
        CSP = { k: k, cs: csFacts(a), a: a.n, b: G.oa ? G.oa.n : 0 };
        csSecret(k, id, q || {}, CSP.cs);
      }
    } catch (e) {
      CS.err = e;
    }
    return r;
  };
  annCard = function (k, cid, force) {
    var t0 = G && G.cfx && G.cfx.t,
      r = a0.apply(this, arguments);
    try {
      var f = G && G.cfx;
      if (f && f.t !== t0 && f.cid === cid && CSP && CSP.k === k) {
        f.cs = CSP.cs;
        ((G.oa && G.oa.ev) || []).forEach(function (e) {
          if (e.n > CSP.a && e.n <= CSP.b) e.cf = f.t;
        });
      }
    } catch (e) {}
    CSP = null;
    return r;
  };
  snapshot = function (k) {
    var o = s0.apply(this, arguments);
    try {
      var g = o && o.G;
      if (g && g !== G && g.cfx && g.cfx.cs) g.cfx = Object.assign({}, g.cfx, { cs: csFor(g.cfx.cs, k) });
    } catch (e) {}
    return o;
  };
})();
function csFor(q, k) {
  var o = { c: q.c, g: q.g };
  ["n", "d", "m"].forEach(function (x) {
    o[x] = (q[x] || [])
      .filter(function (e) {
        return !e.h || e.h.indexOf(k) < 0;
      })
      .map(function (e) {
        var z = Object.assign({}, e);
        delete z.h;
        return z;
      });
  });
  return o;
}
/* ---------- which real space plays which part ---------- */
/* what a row of 998-card-scene-map.js gets */
function csParts() {
  return mobOn() ? 1 : fxLevel() > 1 ? 3 : 2;
}
function csSub(X) {
  var Y = Object.create(X);
  Y.more = {};
  Y.dup = null;
  Y.set = null;
  Y.fit = X.fitFor(Y);
  return Y;
}
function csX(fx) {
  var M = csKit().SMAP,
    q = csFor(fx.cs || { c: [], n: [], d: [], m: [], g: {} }, acting),
    X = { fx: fx, k: fx.k, at: (fx.at || []).filter(function (n) { return cells[n]; }), cs: q, cap: homeIdx(fx.k), more: {}, v: 0, hit: [], rest: [], trig: !!fx.trig, to: fx.x ? fx.x.to : undefined };
  ((G.oa && G.oa.ev) || []).forEach(function (e) {
    if (e.cf === fx.t)
      (e.h || []).concat(e.g || [], [e]).forEach(function (h) {
        var n = h.sp !== undefined ? h.sp : e.at;
        if (X.hit.indexOf(n) < 0) X.hit.push(n);
      });
  });
  X.mine = function (o) {
    return o === fx.k || allied(o, fx.k);
  };
  /* units of one side this screen sees in a space */
  X.has = function (n, own) {
    return (
      !X.fog(n) &&
      G.units.some(function (u) {
        return u.at === n && !u.dead && !u.cd && !isCastle(u) && !hidU(u) && X.mine(u.owner) === !!own;
      })
    );
  };
  /* under fog. A card that lays smoke shows it where this screen could see before */
  X.fog = function (n) {
    if (!cells[n] || !fogged(n)) return !cells[n];
    return !(X.cover && smkHid(n) && !crVeiled(n) && !(fogOn() && !((G.fog && G.fog.rev && G.fog.rev[acting]) || {})[n]));
  };
  /* one scene for each of these spaces */
  X.parts = function (L, fn) {
    var cap = csParts(),
      out = [];
    L = L.filter(function (n) {
      return n && n.at !== undefined ? !X.fog(n.at) : !X.fog(n);
    });
    L.forEach(function (n) {
      if (out.length >= cap) return void X.rest.push(n && n.at !== undefined ? n.at : n);
      var Y = csSub(X),
        m = fn(n, Y);
      if (m) out.push({ m: m, X: Y });
    });
    return out;
  };
  /* spaces R in groups that lie close together, each group a scene over the sample spaces S. pin(Y, m) adds the rest */
  X.groups = function (S, R, pin) {
    var free = R.filter(function (n, i) {
        return R.indexOf(n) === i && !X.fog(n);
      }),
      out = [],
      cap = csParts();
    while (free.length) {
      var a = free[0],
        g = free
          .slice()
          .sort(X.far(a))
          .filter(function (n) {
            return X.far(a)(n, a) < 105;
          })
          .slice(0, out.length === cap - 1 ? 9 : S.length);
      free = free.filter(function (n) {
        return g.indexOf(n) < 0;
      });
      if (out.length >= cap) {
        X.rest = X.rest.concat(g);
        continue;
      }
      var Y = csSub(X),
        m = Y.fit(S, g);
      if (pin) pin(Y, m);
      out.push({ m: m, X: Y });
    }
    return out;
  };
  X.owned = function (n) {
    return !!cells[n].owner && X.mine(cells[n].owner);
  };
  /* the neighbour of real space r that lies the way sample b lies from sample a (or its mirror image); ok = which are allowed, best first */
  X.nb = function (r, a, b, ok) {
    if (r === undefined || !cells[r]) return undefined;
    var w = Math.atan2(M[b][1] - M[a][1], M[b][0] - M[a][0]),
      L = cells[r].nb.filter(function (n) {
        return !!cells[n].sea === !!M[b][2] && (!ok || ok(n));
      }),
      d = function (n) {
        var v = Math.atan2(cells[n].p[1] - cells[r].p[1], cells[n].p[0] - cells[r].p[0]),
          e = function (z) {
            z = Math.abs(z) % 6.2832;
            return Math.min(z, 6.2832 - z);
          };
        return Math.min(e(v - w), e(3.1416 - v - w) + 0.05);
      };
    return L.sort(function (m, n) {
      return d(m) - d(n);
    })[0];
  };
  /* the own group beside a target, else any own space there */
  X.by = function (r, a, b) {
    var n = X.nb(r, a, b, function (z) {
      return X.has(z, true);
    });
    return n === undefined ? X.nb(r, a, b, X.owned) : n;
  };
  X.far = function (from) {
    return function (a, b) {
      var c = cells[from].p;
      return Math.hypot(cells[a].p[0] - c[0], cells[a].p[1] - c[1]) - Math.hypot(cells[b].p[0] - c[0], cells[b].p[1] - c[1]);
    };
  };
  /* own (or any) spaces of a kind, nearest to `from` first */
  X.find = function (from, ok) {
    return cells
      .map(function (c, n) {
        return n;
      })
      .filter(ok)
      .sort(X.far(from));
  };
  X.region = function (n) {
    return regs[cells[n].reg] ? regs[cells[n].reg].cells.slice() : [n];
  };
  /* a set of sample spaces over a set of real ones: by where they lie. Real spaces left over do what their neighbour does (X.more) */
  X.fitFor = function (Y) {
    return function (S, R, m) {
      return csFit(Y, S, R, m || {});
    };
  };
  X.fit = X.fitFor(X);
  return X;
}
function csFit(X, S, R, m) {
    var M = csKit().SMAP;
    R = R.filter(function (n, i) {
      return cells[n] && !X.fog(n) && R.indexOf(n) === i;
    });
    if (!R.length) return m;
    var mid = function (L, f) {
        return [0, 1].map(function (i) {
          return (
            L.reduce(function (s, n) {
              return s + f(n)[i];
            }, 0) / L.length
          );
        });
      },
      sp = function (n) {
        return M[n];
      },
      rp = function (n) {
        return cells[n].p;
      },
      a = mid(S, sp),
      b = mid(R, rp),
      P = [],
      free = R.slice(),
      left = S.slice();
    S.forEach(function (n) {
      R.forEach(function (r) {
        P.push([Math.hypot(M[n][0] - a[0] - cells[r].p[0] + b[0], M[n][1] - a[1] - cells[r].p[1] + b[1]) + (S.indexOf(n) === 0 && r === R[0] ? -500 : 0), n, r]);
      });
    });
    P.sort(function (x, y) {
      return x[0] - y[0];
    }).forEach(function (q) {
      if (m[q[1]] !== undefined || free.indexOf(q[2]) < 0) return;
      m[q[1]] = q[2];
      free.splice(free.indexOf(q[2]), 1);
      left.splice(left.indexOf(q[1]), 1);
    });
    free.forEach(function (r) {
      var n = S.filter(function (z) {
        return m[z] !== undefined;
      }).sort(function (x, y) {
        return X.far(r)(m[x], m[y]);
      })[0];
      (X.more[n] = X.more[n] || []).push(r);
    });
    /* fewer real spaces than drawn: two parts play in the same one */
    left.forEach(function (n) {
      var z = S.filter(function (q) {
        return left.indexOf(q) < 0;
      }).sort(function (x, y) {
        return Math.hypot(M[x][0] - M[n][0], M[x][1] - M[n][1]) - Math.hypot(M[y][0] - M[n][0], M[y][1] - M[n][1]);
      })[0];
      m[n] = m[z];
      (X.dup = X.dup || {})[n] = 1;
    });
    return m;
}
/* every stack this screen sees in a space, as figures (also while the round tokens are shown) */
function csToks(at) {
  var L = [];
  if (!tokG || !tokG.querySelectorAll) return L;
  Array.prototype.forEach.call(tokG.querySelectorAll('[data-tok^="' + at + '|"]'), function (t) {
    var k = t.getAttribute("data-tok"),
      p = k.split("|"),
      f = t.__fig || null,
      d = p[2].split("~")[0];
    if (!f) {
      var u = G.units.filter(function (x) {
        return x.at === at && x.owner === +p[1] && x.def === d && !x.dead && !x.cd && !hidU(x);
      })[0];
      if (u && !isCastle(u)) f = figOf(u, u.owner, ilLook(u, acting) || u.def);
      if (f) f = Object.assign({ z0: f.z }, f);
    }
    L.push({ key: k, el: t, f: f, o: +p[1], d: d, at: at, x: +t.getAttribute("data-x"), y: t.__fig ? +t.getAttribute("data-ft") : +t.getAttribute("data-y") + 13, dir: t.__fdir < 0 ? -1 : 1 });
  });
  return L;
}
/* the castle in a space as a figure */
function csCastle(n) {
  var q = (CL.plan || []).filter(function (z) {
      return z.n === n && !z.hid;
    })[0],
    g = q && document.querySelector('#map [data-castle="' + n + '"] .clcastle');
  if (!g) return null;
  var f = q.k ? (q.lv >= 7 ? "cap3" : q.lv >= 4 ? "cap2" : "cap1") : "castle",
    z = CLZ[f],
    p = cells[n].p;
  return { key: "", el: g, ct: 1, f: { id: f, sh: "ram", col: q.col, st: q.st, ring: "", z: z }, x: p[0], y: p[1] + (q.k ? -1 : 4), at: n, o: clOwner(n), dir: 1 };
}
/* d of a space, moved or mirrored */
function csPath(d, s) {
  if (s > 0) return d;
  var i = 0;
  return d.replace(/-?[\d.]+/g, function (v) {
    return i++ % 2 ? v : String(-v);
  });
}
/* m = {sample space: real space}; answers the list CMAP.cells for a scene and which real space each one is */
function csCells(m, more, s, ar) {
  var K = csKit(),
    M = K.SMAP,
    ks = Object.keys(m).map(Number),
    used = {},
    out = [],
    real = {},
    make = function (r) {
      var c = cells[r];
      /* the floor of the battle window */
      if (ar && r === ar.at) return { p: [s * c.p[0], c.p[1]], d: csFloor(s * c.p[0], c.p[1]), s: c.sea ? 1 : 0, t: ML.C && ML.C[r] ? ML.C[r].t : "plains", o: 0, r: c.reg };
      return { p: [s * c.p[0], c.p[1]], d: csPath(c.d, s), s: c.sea ? 1 : 0, t: ML.C && ML.C[r] ? ML.C[r].t : c.sea ? "sea" : "plains", o: 0, r: c.reg };
    },
    mo = {};
  ks.forEach(function (n) {
    used[m[n]] = 1;
    out[n] = make(m[n]);
    real[n] = m[n];
  });
  Object.keys(more || {}).forEach(function (n) {
    mo[n] = more[n].map(function (r) {
      used[r] = 1;
      return make(r);
    });
  });
  M.forEach(function (q, n) {
    if (out[n]) return;
    var z = ks
      .filter(function (k) {
        return M[k];
      })
      .sort(function (a, b) {
        return Math.hypot(M[a][0] - q[0], M[a][1] - q[1]) - Math.hypot(M[b][0] - q[0], M[b][1] - q[1]);
      })[0];
    if (z === undefined) z = ks[0];
    var w = M[z] || q,
      x = s * (cells[m[z]].p[0]) + q[0] - w[0],
      y = cells[m[z]].p[1] + q[1] - w[1],
      b = -1,
      bd = 34;
    cells.forEach(function (c, r) {
      var d = Math.hypot(s * c.p[0] - x, c.p[1] - y);
      if (!ar && d < bd && !used[r] && !!c.sea === !!q[2]) {
        bd = d;
        b = r;
      }
    });
    if (b >= 0) {
      used[b] = 1;
      out[n] = make(b);
      real[n] = b;
      return;
    }
    var P = [];
    for (var i = 0; i < 6; i++) P.push((x + 21 * Math.cos(i * 1.047)).toFixed(1) + " " + (y + 19 * Math.sin(i * 1.047)).toFixed(1));
    out[n] = { p: [x, y], d: "M" + P.join("L") + "Z", s: q[2], t: q[2] ? "sea" : "plains", o: 0 };
  });
  return { cells: out, more: mo, real: real };
}
/* ---------- one scene ---------- */
/* what the scene draws with instead of the sample map; everything goes back afterwards */
function csWith(S, fn) {
  var K = csKit(),
    A = K.CARDS[S.dk],
    own = A.own,
    foe = A.foe;
  K.setMap(S.map);
  A.own = S.own;
  A.foe = S.foe;
  try {
    return fn();
  } finally {
    A.own = own;
    A.foe = foe;
  }
}
function csHome(F, T, i) {
  /* where a figure of the scene belongs: where it stands at the start, or at the end when it only comes later */
  var vis = function (q) {
      return q && !q.h && !(q.P && q.P.o === 0);
    },
    a = F[0][i],
    z = F[F.length - 1][i];
  return { a: vis(a) ? a : null, z: vis(z) ? z : null };
}
function csNear(x, y, L, C, CK) {
  var b = L[0],
    bd = 1e9;
  L.forEach(function (n) {
    var d = Math.hypot(C[n].p[0] * CK - x, (C[n].p[1] + 9) * CK - y);
    if (d < bd) {
      bd = d;
      b = n;
    }
  });
  return [b, bd];
}
var CSN = 0;
function csScene(fx, C0, row, X, m, taken) {
  var K = csKit(),
    FK = figKit(),
    CK = K.CK,
    AZ = K.AZ,
    M = K.SMAP,
    v = X.v || 0,
    C = csVer(C0, v),
    dk = (cardById(fx.cid) || {}).deck || String(fx.cid).split("-")[0],
    S = { fx: fx, row: row, C: C, v: v, T: C.T, hit: C.hit, dk: dk, id: ++CSN, own: X.col || clCol(fx.k), foe: "#d8574d", use: [], role: [], X: X, m: m },
    N = 12,
    i;
  if (X.set)
    Object.keys(X.set).forEach(function (k) {
      C[k] = X.set[k];
    });
  C.B = C0.b.map(function (z) {
    return z * CK;
  });
  /* on the sample map first: who stands where in the scene */
  var smp = M.map(function (q) {
      return { p: q, d: "M" + (q[0] - 20) + " " + (q[1] - 18) + "H" + (q[0] + 20) + "V" + (q[1] + 18) + "H" + (q[0] - 20) + "Z", s: q[2], t: "plains", o: 0 };
    }),
    C1 = csVer(C0, v),
    F0 = [],
    ks = Object.keys(m).map(Number),
    sk = ks.filter(function (n) {
      return M[n];
    }),
    all = M.map(function (q, n) {
      return n;
    });
  C1.B = C.B;
  /* places of the row that decide who stands where */
  ["ES", "EN"].forEach(function (k) {
    if (X.set && X.set[k]) C1[k] = X.set[k];
  });
  S.map = { cells: smp, smp: 1 };
  csWith(S, function () {
    for (i = 0; i <= N; i++) F0.push(C1.at((C1.T * i) / N, v));
  });
  /* the stacks that are there */
  var by = {},
    foes = X.foe === undefined ? 0 : 1,
    T = [];
  if (foes) S.foe = clCol(X.foe);
  ks.forEach(function (n) {
    [m[n]].concat(X.more[n] || []).forEach(function (r) {
      if (by[r] || X.fog(r)) return;
      by[r] = (X.ar ? csArToks(X.ar) : csToks(r)).filter(function (t) {
        return t.f && (!X.only || t.key === X.only.key) && !(taken && taken[t.key]);
      });
      by[r].forEach(function (t) {
        t.own = X.mine(t.o);
        /* a stack that is there only since the card */
        t.fresh =
          X.cs.n.some(function (e) {
            return e.at === t.at && e.o === t.o && (e.d === t.d || e.d === t.f.id);
          }) &&
          G.units.filter(function (u) {
            return u.at === t.at && u.owner === t.o && u.def === t.d && !u.dead && !u.cd;
          }).length <=
            X.cs.n.filter(function (e) {
              return e.at === t.at && e.o === t.o && e.d === t.d;
            }).length;
        t.kill = !X.ar && !row.gone && !G.units.some(function (u) {
          return u.at === t.at && u.owner === t.o && !u.dead && !u.cd && (u.def === t.d || ilLook(u, acting) === t.d);
        });
        T.push(t);
        if (taken) taken[t.key] = 1;
        if (!t.own && !foes++) S.foe = t.f.ring && t.f.ring[0] === "#" ? t.f.ring : S.foe;
      });
    });
  });
  /* new units of the card in this space: one who only comes in the scene is one of them, not somebody who was there before */
  function brought(t) {
    return X.cs.n.some(function (e) {
      return e.at === t.at && X.mine(e.o) === t.own;
    });
  }
  /* never more figures than units that really came or went */
  var some = {};
  function oneOf(k, L) {
    var i = some[k] || 0;
    some[k] = i + 1;
    return L[i];
  }
  /* a unit the card takes: it steps out of its group (gave: {place in the cast: which of them}) */
  var GV = [];
  function victim(j) {
    if (GV[j]) return GV[j];
    var L = X.give || X.cs.d.filter(function (e) {
        return X.mine(e.o) && !X.fog(e.at);
      }),
      e = L[j],
      t,
      g;
    if (!e) return null;
    t = T.filter(function (t) {
      return t.at === e.at && t.o === e.o && (t.d === e.d || t.f.id === e.d) && !t.ct;
    })[0];
    g = { d: e.d, at: e.at, t: t || null };
    if (t) g.f = Object.assign({}, t.f);
    else {
      var near = T.filter(function (t) { return t.at === e.at && !t.ct; })[0];
      g.f = figOf({ id: e.u || 0, def: e.d, owner: e.o, hp: 1 }, e.o, e.d);
      g.p = near ? [near.x, near.y] : null;
    }
    /* the last of its kind: the group itself steps in */
    if (t && t.kill && took.indexOf(t) < 0) {
      took.push(t);
      g.all = t;
      S.use.push(t);
    }
    if (t) g.p = [t.x, t.y];
    return (GV[j] = g);
  }
  /* a sign for one stack: the place of one figure, each stack another one */
  var took = [],
    lone = X.only && Math.max(1, C.cast.filter(function (a) { return a[2] !== "c" && /^[oe]$/.test(a[1]) && !(a[3] && a[3].sil); }).length);
  C.cast.forEach(function (a, i) {
    var o = a[3] || {},
      h = csHome(F0, C1.T, i),
      r = { i: i, a: a, o: o, side: a[1] === "o" ? 1 : a[1] === "e" ? 0 : -1, h: h },
      at = null,
      who = (X.who || row.who || {})[i],
      kind = X.d && X.d[i],
      pick = function (q) {
        if (!q) return null;
        var z = csNear(q.x, q.y, all, smp, CK);
        if (m[z[0]] === undefined) return null;
        r.sn = z[0];
        if (a[2] === "c") return X.ar ? null : csCastle(m[z[0]]);
        var L = (by[m[z[0]]] || []).filter(function (t) {
          return t.own === (r.side === 1) && took.indexOf(t) < 0 && (!kind || t.d === kind) && (h.a ? !t.fresh : t.fresh || !brought(t));
        });
        /* the same kind of unit first */
        return (
          L.filter(function (t) {
            return t.f.id === a[0];
          })[0] || L[0]
        );
      };
    /* one who lies there first and gets up is new all the same */
    if (row.fresh && row.fresh[i]) h.a = null;
    /* only when this screen really sees such a unit there */
    if (row.must && row.must[i]) r.must = 1;
    /* the other side plays it, or the one with a colour of its own */
    if (who === "e") r.side = 0;
    if (who === "o") r.side = 1;
    var gj = row.gave && row.gave[i];
    if (gj !== undefined) {
      var g = X.trig || lone ? null : victim(gj);
      r.side = -1;
      if (g && g.f) {
        r.f = g.f;
        r.gv = g;
        if (o.sil) r.f = Object.assign({}, g.f, { sil: o.sil });
      } else r.no = 1;
    } else if (r.side >= 0) {
      if (who === 0) r.side = -1;
      else if (lone && i !== X.only.i % lone) at = null;
      else at = row.start ? pick(h.a) || pick(h.z) : pick(h.z) || pick(h.a);
    }
    /* one that walked away with the card and is not there any more: its own figure all the same */
    if (!at && r.side >= 0 && h.a && a[2] !== "c") {
      var z0 = csNear(h.a.x, h.a.y, all, smp, CK)[0],
        mv = X.cs.m.filter(function (e) {
          return e.from === m[z0] && m[z0] !== undefined && X.mine(e.o) === (r.side === 1) && !X.fog(e.at);
        });
      mv = mv.length && oneOf("m" + m[z0] + r.side, mv);
      if (mv) {
        var mu = G.units.filter(function (u) {
          return u.at === mv.at && u.owner === mv.o && u.def === mv.d && !u.dead && !hidU(u);
        })[0];
        if (mu) {
          r.f = figOf(mu, mu.owner, mu.def);
          r.keep = 1;
        }
      }
    }
    /* new, but others of its kind stood there before: it only looks like them */
    if (r.side >= 0 && !h.a && a[2] !== "c" && r.sn !== undefined) {
      var ne = oneOf(
          "n" + m[r.sn] + r.side,
          X.cs.n.filter(function (e) {
            return e.at === m[r.sn] && X.mine(e.o) === (r.side === 1);
          }),
        ),
        nu = !at && ne && G.units.filter(function (u) { return u.at === m[r.sn] && u.def === ne.d && u.owner === ne.o && !u.dead && !hidU(u); })[0];
      if (nu) r.f = figOf(nu, nu.owner, nu.def);
      if (r.f) r.nw = 1;
    }
    if (at) {
      r.t = at;
      at.sn = r.sn;
      took.push(at);
    }
    /* it looks like the one who plays another part */
    if (row.as && row.as[i] !== undefined && !r.t) {
      var af = S.role[row.as[i]];
      if (af && (af.t || af.keep || af.nw || af.gv)) {
        r.f = Object.assign({}, af.t ? af.t.f : af.f, { sil: o.sil });
        r.mate = 1;
      } else if (af) r.no = 1;
    }
    if (r.must && !r.t) r.no = 1;
    S.role.push(r);
  });
  /* the pale copies of a fast unit stand before it in the cast: they look like it too */
  if (row.as)
    S.role.forEach(function (r) {
      var o = S.role[row.as[r.i]];
      if (!o || row.as[r.i] < r.i || r.t) return;
      if (o.t || o.keep || o.nw || o.gv) {
        r.f = Object.assign({}, o.t ? o.t.f : o.f, { sil: r.o.sil });
        r.mate = 1;
      } else r.no = 1;
    });
  /* A unit seen in a scene is a real one on the map: one that stands there, walked away, just came or is given away, or the pale twin of such a one.
     Everything else needs a word in the row of the card: prop = it is no unit, or the card shows one unit changing (1 = all of them),
     keep = the same, and it doesn't fade at the end. Nobody there for a part: that part stays empty */
  S.role.forEach(function (r) {
    var p = row.prop;
    r.on = !r.no && !!(r.t || r.keep || r.nw || r.gv || r.mate || p === 1 || (p && p[r.i]) || (row.keep && row.keep[r.i]));
  });
  /* mirrored: when the spaces, or the unit, face the other way */
  var tr = 0;
  sk.forEach(function (a) {
    sk.forEach(function (b) {
      if (a < b && !(X.dup && (X.dup[a] || X.dup[b]))) tr += (M[b][0] - M[a][0]) * (cells[m[b]].p[0] - cells[m[a]].p[0]);
    });
  });
  if (Math.abs(tr) < 200) {
    var one = S.role.filter(function (r) {
      return r.t && !r.t.ct;
    })[0];
    tr = one ? one.t.dir * ((one.h.a || one.h.z).f || 1) : 1;
    if (!X.ar && !lone && sk.length < 2) tr = csSide(sk[0], m) || tr;
  }
  var s = (S.s = row.mir === 0 || tr >= 0 ? 1 : -1),
    q = csCells(m, X.more, s, X.ar);
  S.map = { cells: q.cells, more: q.more, id: "s" + S.id, W: X.set && X.set.W };
  /* is this member of the cast on the stage? (chas in card-help.js) */
  S.map.cape = X.set && X.set.CAPE;
  /* only the ground of spaces where nobody stands who has no part in the scene: a picture of the ground would hide them (Fate) */
  S.map.spare = function (c) {
    if (!S.sp) {
      var Q = (S.sp = new Path2D()),
        on = {},
        b = S.B,
        z = Object.keys(q.real).map(function (n) { return q.real[n]; });
      G.units.forEach(function (u) {
        if (!u.dead) on[u.at] = 1;
      });
      cells.forEach(function (e, n) {
        var x = e.p[0] * s;
        if (x < b[0] - 30 || x > b[0] + b[2] + 30 || e.p[1] < b[1] - 30 || e.p[1] > b[1] + b[3] + 30) return;
        if (on[n] && z.indexOf(n) < 0) return;
        Q.addPath(new Path2D(e.d), new DOMMatrix([s * CK, 0, 0, CK, 0, 0]));
      });
    }
    c.clip(S.sp);
  };
  S.map.has = function (i) {
    var r = S.role[i];
    return !!r && r.on && (lone ? !!r.t : !(r.t && r.t.lost));
  };
  /* is this space of the sample map a real one in this scene? (chsp in card-help.js) */
  S.map.on = function (n) {
    return q.real[n] !== undefined;
  };
  S.map.look = function (i) {
    return S.role[i] && S.role[i].t ? S.role[i].t.f.id : null;
  };
  if (row.buoy)
    S.map.buoys = (C.after || []).map(function (n) {
      var b = q.real[n] === undefined ? null : mlKit().buoyAt(ML.C, q.real[n]);
      return b && [s * b[0], b[1], b[2], b[3]];
    });
  /* a place given on the sample map goes with the nearest space of the scene */
  S.map.abs = function (x, y) {
    var b = sk[0],
      bd = 1e9;
    sk.forEach(function (n) {
      var d = Math.hypot(M[n][0] - x, M[n][1] - y);
      if (d < bd) {
        bd = d;
        b = n;
      }
    });
    if (b === undefined) return [x * CK, y * CK];
    return [(x + q.cells[b].p[0] - M[b][0]) * CK, (y + q.cells[b].p[1] - M[b][1]) * CK];
  };
  /* the part of the map: around everything that takes part, at least as big as on the page */
  var P = [];
  ks.forEach(function (n) {
    P.push(q.cells[n].p);
    (q.more[n] || []).forEach(function (z) {
      P.push(z.p);
    });
  });
  var x0 = Math.min.apply(null, P.map(function (p) { return p[0]; })) - 60,
    x1 = Math.max.apply(null, P.map(function (p) { return p[0]; })) + 60,
    y0 = Math.min.apply(null, P.map(function (p) { return p[1]; })) - 70,
    y1 = Math.max.apply(null, P.map(function (p) { return p[1]; })) + 50,
    w = Math.max(x1 - x0, C0.b[2], X.ar ? 270 : 0),
    hh = Math.max(y1 - y0, C0.b[3], X.ar ? 160 : 0);
  x0 = (x0 + x1 - w) / 2;
  y0 = (y0 + y1 - hh) / 2;
  C.B = [x0 * CK, y0 * CK, w * CK, hh * CK];
  S.B = [x0, y0, w, hh];
  S.map.z = Math.min(((X.px || 2) / CK) * 1, 1400 / C.B[2]);
  /* places near a real stack move along with it, so that what lies on the third soldier lies on the real unit */
  var A = [],
    R0;
  csWith(S, function () {
    R0 = [C.at(0, v), C.at(C.T, v)];
  });
  S.role.forEach(function (r) {
    var e = r.h.z && !(r.h.a && r.t && r.t.sn !== undefined && csNear(r.h.a.x, r.h.a.y, all, smp, CK)[0] === r.t.sn) ? 1 : r.h.a ? 0 : 1,
      f = R0[e][r.i];
    r.end = e;
    if (r.t) {
      r.rx = s * r.t.x * CK - f.x;
      r.ry = r.t.y * CK - f.y;
      if (!r.t.ct) A.push([f.x, f.y, r.rx, r.ry]);
    }
  });
  /* the places of the others then lie far away */
  var off = lone
    ? S.role
        .filter(function (r) {
          return !r.t && r.side >= 0 && A.every(function (a) { return Math.hypot(a[0] - R0[r.end][r.i].x, a[1] - R0[r.end][r.i].y) > 3; });
        })
        .map(function (r) {
          return R0[r.end][r.i];
        })
    : [];
  S.map.w = function (x, y) {
    if (off.length && A.length) {
      var me = Math.hypot(x - A[0][0], y - A[0][1]);
      if (off.some(function (f) { return Math.hypot(x - f.x, y - f.y) < me; })) return [x + 1e5, y];
    }
    var X1 = 0,
      Y1 = 0,
      W1 = 1 / 2.4e6,
      i,
      d,
      e,
      z;
    for (i = 0; i < A.length; i++) {
      d = x - A[i][0];
      e = y - A[i][1];
      z = d * d + e * e;
      if (z < 0.5) return [x + A[i][2], y + A[i][3]];
      z = 1 / (z * z);
      X1 += z * A[i][2];
      Y1 += z * A[i][3];
      W1 += z;
    }
    return [x + X1 / W1, y + Y1 / W1];
  };
  /* what is left between the place in the scene and the real one is added to the figure itself */
  var F1 = [];
  csWith(S, function () {
    for (i = 0; i <= N; i++) F1.push(C.at((C.T * i) / N, v));
  });
  S.role.forEach(function (r) {
    if (!r.t) return;
    var f = F1[r.end ? N : 0][r.i];
    r.dx = s * r.t.x * CK - f.x;
    r.dy = r.t.y * CK - f.y;
    S.use.push(r.t);
    r.goes = F1.some(function (F) {
      var g = F[r.i];
      return g.h || (g.P && (g.P.o === 0 || Math.hypot(g.P.x || 0, g.P.y || 0) > 9)) || Math.hypot(g.x - f.x, g.y - f.y) > 14;
    });
    /* in the scene this one falls or vanishes for good */
    r.falls = !!r.h.a && !r.h.z && !r.o.sil;
    if (r.falls)
      for (i = 0; i <= N && !r.ft; i++) {
        var g = F1[i][r.i],
          p = g.P || {};
        if (g.h || g.ct !== undefined || p.ko !== undefined || (p.o !== undefined && p.o < 0.95) || Math.abs(p.r || 0) > 24) r.ft = (C.T * i) / N;
      }
    r.t.goes = r.goes || r.t.kill;
  });
  /* drained twins: the pale picture of a real unit stays where that unit is */
  S.role.forEach(function (r) {
    var o = (r.o.gray > 1 || r.o.tint) && row.as && S.role[row.as[r.i]];
    if (!o || !o.t) return;
    o.tw = r;
    o.falls = 0;
    r.no = 1;
  });
  /* the other stacks in these spaces: they do what one of their side does there, or just stand (they are drawn too, the ground of the scene lies over their tokens) */
  T.forEach(function (t) {
    if (took.indexOf(t) >= 0) return;
    var sn = ks.filter(function (n) {
        return m[n] === t.at || (X.more[n] || []).indexOf(t.at) >= 0;
      })[0],
      L = row.alone ? [] : S.role.filter(function (r) {
        return r.t && !r.cp && !r.t.ct && r.side === (t.own ? 1 : 0) && r.t.sn === sn;
      }),
      r = L.length ? L[t.f.id.length % L.length] : null;
    if (S.use.length > 24) return;
    t.sn = sn;
    t.goes = t.kill || !!(r && r.t.goes);
    S.use.push(t);
    S.role.push(r ? Object.assign({}, r, { t: t, cp: 1, dx: r.dx + s * (t.x - r.t.x) * CK, dy: r.dy + (t.y - r.t.y) * CK }) : { t: t, idle: 1, i: -1, a: [t.f.id], o: {}, side: t.own ? 1 : 0 });
  });
  S.y = S.use.length
    ? Math.max.apply(
        null,
        S.use.map(function (t) {
          return t.y;
        }),
      )
    : y1;
  return S;
}
/* a scene around one space may be mirrored: so that what stands beside it on land doesn't stand on the sea. 0 = no difference */
function csSide(a, m) {
  var M = csKit().SMAP,
    n = [0, 0],
    r = cells[m[a]];
  if (a === undefined || !r) return 0;
  M.forEach(function (q, b) {
    var x = q[0] - M[a][0],
      y = q[1] - M[a][1],
      d = Math.hypot(x, y);
    if (b === a || q[2] || d > 95) return;
    [1, -1].forEach(function (s, i) {
      var c = cells.slice().sort(function (u, v) {
        return Math.hypot(u.p[0] - r.p[0] - s * x, u.p[1] - r.p[1] - y) - Math.hypot(v.p[0] - r.p[0] - s * x, v.p[1] - r.p[1] - y);
      })[0];
      if (!c.sea && Math.hypot(c.p[0] - r.p[0] - s * x, c.p[1] - r.p[1] - y) < 34) n[i] += 60 / d;
    });
  });
  return Math.abs(n[0] - n[1]) < 0.4 ? 0 : n[0] - n[1];
}
/* seconds until a unit that is given away has left its group */
var CSGIVE = 0.5;
/* the pose of one figure at t */
function csPose(S, r, F, t) {
  var P = Object.assign({}, F.P),
    K = figKit(),
    id = r.t ? r.t.f.id : r.a[0],
    same = id === r.a[0],
    out = { x: F.x + (r.dx || 0), y: F.y + (r.dy || 0), f: F.f || 1, P: P, r: F.r === undefined ? 1 : F.r, h: F.h, m: 0, c: F.c, ct: F.ct, gl: F.gl, gh: F.gh };
  /* the pieces go along with the real unit */
  var gy = out.y - F.y;
  if (out.gl && Math.abs(gy) > 0.5)
    out.gl = out.gl.map(function (g) {
      return [g[0] + gy, g[1] + gy].concat(g.slice(2));
    });
  if (r.t && !r.t.ct && !r.o.sil) {
    var th = r.falls && r.ft ? Math.max(0.05, r.ft - S.C.T / 12) : S.C.hit;
    if (r.t.kill && !(r.falls && same)) {
      /* destroyed: its own death */
      if (t >= th) {
        var D = K.DIE[id];
        if (t - th > (D.t || 1.2)) return null;
        out.P = K.ahurt(id, t - th, 0, true, null, 274) || {};
        out.x = r.lx === undefined ? out.x : r.lx;
        out.y = r.ly === undefined ? out.y : r.ly;
        out.h = 0;
        out.ct = undefined;
        out.m = K.AZ.s;
        out.dead = 1;
        out.r = Math.max(0, 1 - (t - th) * 1.4);
        return out;
      }
    } else if (!r.t.kill && r.falls && r.ft && t >= th) {
      /* it falls in the scene, but the real stack is still there: it only flinches */
      out.P = K.ahurt(id, t - th, 0, false, null, 274) || {};
      out.x = r.lx === undefined ? out.x : r.lx;
      out.y = r.ly === undefined ? out.y : r.ly;
      out.h = 0;
      out.ct = undefined;
      out.r = 1;
      out.m = K.AZ.s;
      return out;
    }
    r.lx = out.x;
    r.ly = out.y;
    /* one that only runs along in the scene is back in its place at the end */
    var hm = r.end ? 0 : figKit().KIT.ez(figKit().KIT.seg(t, S.C.T - 0.4, S.C.T));
    if (hm > 0) {
      out.x += (S.s * r.t.x * csKit().CK - out.x) * hm;
      out.y += (r.t.y * csKit().CK - out.y) * hm;
    }
  }
  if (!same && P.k) delete P.k;
  /* given away: it comes out of its group first */
  if (r.gv && r.gv.p) {
    var u = K.KIT.ez(K.KIT.seg(t, 0.02, CSGIVE));
    if (u < 1) {
      out.x += (S.s * r.gv.p[0] * csKit().CK - out.x) * (1 - u);
      out.y += (r.gv.p[1] * csKit().CK - out.y) * (1 - u);
      if (u > 0.02) Object.assign(P, { y: (P.y || 0) - 5 * Math.abs(Math.sin(t * 16)), r: (P.r || 0) + 4 * Math.sin(t * 16) });
    }
  }
  return out;
}
function csFigOf(S, r) {
  if (r.t) return r.t.f;
  if (r.f) {
    /* a painted copy, or a unit that wears a mask (Illusion) */
    if ((r.o.cut || r.o.mask) && !r.dr) {
      r.f = Object.assign({}, r.f, { cut: r.o.cut, mask: r.o.mask });
      r.dr = 1;
    }
    return r.f;
  }
  var a = r.a,
    K = figKit(),
    col = a[1] === "o" ? S.own : a[1] === "e" ? S.foe : a[1];
  if (K.ABART[a[0]] && !K.UNITART[a[0]]) K.UNITART[a[0]] = { mk: K.ABART[a[0]], rx: 26 };
  return (r.f = { id: a[0], col: col, cut: r.o.cut, mask: r.o.mask, sh: r.o.shape || "ram", ring: col, st: K.UNITART[a[0]].ct ? clStyle(S.fx.k) : 0, sil: r.o.sil });
}
/* t = seconds of the scene. c = a canvas in map units */
function csDraw(S, c, t) {
  var CK = csKit().CK,
    FK = figKit(),
    AZ = FK.AZ,
    C = S.C,
    v = S.v,
    fr0 = c.fillRect,
    ft0 = c.fillText,
    st0 = c.strokeText,
    end = t >= C.T;
  t = Math.max(0, Math.min(C.T, t));
  csWith(S, function () {
    c.save();
    c.scale(S.s / CK, 1 / CK);
    var a0 = c.globalAlpha,
      B = C.B;
    /* light or dark over the whole picture ends softly: there is more map around it */
    c.fillRect = function (x, y, w, h) {
      if (w < B[2] - 1 || h < B[3] - 1) return fr0.call(c, x, y, w, h);
      csVeil(c, B);
    };
    if (S.s < 0) {
      c.fillText = csText(c, ft0);
      c.strokeText = csText(c, st0);
    }
    try {
      c.save();
      if (C.after && S.hold) csOpen(S, C.after.map(function (n, i) { return [[n], C.ta + i * C.td, 0.5]; }), t);
      if (C.bk) C.bk(c, t, v);
      c.restore();
      c.globalAlpha = 1;
      var F = C.at(t, v),
        L = [];
      S.role.forEach(function (r) {
        if (r.t && r.t.lost) return;
        if (r.idle && S.row.empty) {
          /* the stage is for the players of the scene alone: everybody else steps aside until it is over */
          var ea = Math.max(1 - FK.KIT.seg(t, 0.05, 0.4), FK.KIT.seg(t, C.T - 0.4, C.T - 0.05));
          if (ea > 0.01) L.push([r, { x: S.s * r.t.x * CK, y: r.t.y * CK, f: r.t.dir * S.s, P: { o: ea }, r: ea }, r.t.y]);
          return;
        }
        if (r.idle && r.t.fresh && t < C.hit) return;
        if (r.idle) return void L.push([r, { x: S.s * r.t.x * CK, y: r.t.y * CK, f: r.t.dir * S.s, P: {}, r: r.t.goes ? 1 : 0 }, r.t.y]);
        if (!r.on || r.no) return;
        var q = r.t && r.t.fresh && r.cp && t < C.hit ? null : csPose(S, r, F[r.i], t);
        if (q && !q.h) L.push([r, q, r.a[2] === "c" ? -1e4 : q.y / CK]);
        if (q && r.tw && !q.dead && !F[r.tw.i].h && q.P.o !== undefined && q.P.o < 1)
          L.push([Object.assign({}, r, { o: { gray: 2, nr: 1 } }), Object.assign({}, q, { h: 0, r: 0, P: Object.assign({}, q.P, { o: F[r.tw.i].P.o }) }), (r.a[2] === "c" ? -1e4 : q.y / CK) - 0.01]);
      });
      if (!S.row.order)
        L.sort(function (a, b) {
          return a[2] - b[2];
        });
      L.forEach(function (e) {
        csFig(S, c, e[0], e[1], t);
      });
      c.save();
      if (!end && C.fx) C.fx(c, t, v);
      c.restore();
      c.globalAlpha = 1;
      c.save();
      if (C.st) C.st(c, t, v);
      c.restore();
      c.globalAlpha = a0;
    } finally {
      delete c.fillRect;
      delete c.fillText;
      delete c.strokeText;
    }
    c.restore();
  });
}
function csFig(S, c, r, q, t) {
  var CK = csKit().CK,
    FK = figKit(),
    f = csFigOf(S, r),
    P = Object.assign({}, q.P),
    z = r.t || r.keep || r.nw || r.gv || r.mate ? f.z * CK : FK.AZ[r.a[2]],
    m = q.m || z,
    g = q.f,
    cut = (r.o.clip || q.ct !== undefined) && !q.dead,
    al = 1;
  /* a figure that comes in the scene but is none of the real stacks leaves at the end */
  if (!r.t && !r.keep && !r.gv && !r.o.sil && r.h && r.h.z && !(S.row.keep && S.row.keep[r.i])) al = Math.min(1, (S.C.T - t) / 0.25);
  if (al <= 0.01) return;
  if (!r.o.nr && !(r.t && r.t.ct) && q.r > 0.02 && (!r.t || r.t.goes)) {
    c.save();
    fmRing(c, f, q.x, q.y, z, Math.max(0, Math.min(1, q.r * al)));
    c.restore();
  }
  P.x = (P.x || 0) * g;
  P.sx = (P.sx || 1) * g;
  if (q.gl && !q.dead) return csPieces(c, f, P, [q.x, q.y, z, m], q, al, r.o);
  if (cut) {
    c.save();
    c.beginPath();
    var top = q.ct === undefined ? q.y - 900 : q.ct;
    c.rect(q.x - 400, top, 800, Math.max(0, (q.c === 0 ? q.y + 500 : q.y + 3 * z) - top));
    c.clip();
  }
  if (r.o.sil || r.o.gray || r.o.tint) csSil(c, f, P, [q.x, q.y, z, m], al, r.o);
  else figDraw(c, f, P, [q.x, q.y, z, m], false, P.w || 0, al);
  if (cut) c.restore();
}
/* a figure in one dark colour (its shadow) or without its colours */
function csSil(c, f, P, b, al, o) {
  var T = c.getTransform(),
    px = Math.hypot(T.a, T.b),
    cv = CS.sil || (CS.sil = document.createElement("canvas")),
    R = Math.ceil(170 * b[2] * px * Math.max(1, Math.abs(P.sy || 1), Math.abs(P.sx || 1))),
    x,
    al2 = P.o === undefined ? 1 : P.o,
    Q = Object.assign({}, P, { o: 1 });
  R = Math.min(R, 700);
  /* a hidden unit: see-through as a whole */
  if (f.hd) {
    al *= f.hd;
    f = Object.assign({}, f, { hd: 0 });
  }
  if (al * al2 <= 0.01) return;
  if (cv.width < 2 * R || cv.height < 2 * R) cv.width = cv.height = 2 * R;
  x = cv.getContext("2d");
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalCompositeOperation = "source-over";
  x.globalAlpha = 1;
  x.clearRect(0, 0, 2 * R, 2 * R);
  x.setTransform(px, 0, 0, px, R, R + 40 * b[2] * px);
  x.lineCap = x.lineJoin = "round";
  figDraw(x, f, Q, [0, 0, b[2], b[3]], false, 0, 1);
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalAlpha = 1;
  if (o.tint) {
    /* the same figure in another light: glowing, frozen */
    x.globalCompositeOperation = "source-over";
    x.fillStyle = o.tint;
    x.fillRect(0, 0, 2 * R, 2 * R);
    x.globalCompositeOperation = "destination-in";
    x.setTransform(px, 0, 0, px, R, R + 40 * b[2] * px);
    figDraw(x, f, Q, [0, 0, b[2], b[3]], false, 0, 1);
    x.setTransform(1, 0, 0, 1, 0, 0);
  } else if (o.gray) {
    x.globalCompositeOperation = "saturation";
    x.fillStyle = "#808080";
    x.fillRect(0, 0, 2 * R, 2 * R);
    /* drained of life: a sickly tint on top */
    if (o.gray > 1) {
      x.globalCompositeOperation = "source-over";
      x.fillStyle = "rgba(74,84,44,.42)";
      x.fillRect(0, 0, 2 * R, 2 * R);
    }
    x.globalCompositeOperation = "destination-in";
    x.setTransform(px, 0, 0, px, R, R + 40 * b[2] * px);
    figDraw(x, f, Q, [0, 0, b[2], b[3]], false, 0, 1);
    x.setTransform(1, 0, 0, 1, 0, 0);
  } else {
    x.globalCompositeOperation = "source-atop";
    x.fillStyle = o.sil[0];
    x.fillRect(0, 0, 2 * R, 2 * R);
  }
  c.save();
  c.globalAlpha = al * al2;
  c.drawImage(cv, 0, 0, 2 * R, 2 * R, b[0] - R / px, b[1] - R / px - 40 * b[2], (2 * R) / px, (2 * R) / px);
  c.restore();
}
/* Fate: a figure in pieces that have slipped apart, gl = [top, bottom, shift, how see-through it is], gh = its flat pink and blue copies */
function csPieces(c, f, P, b, q, al, o) {
  var gh = q.gh === undefined ? 1 : q.gh,
    o0 = P.o === undefined ? 1 : P.o,
    far = q.gl.reduce(function (m, g) { return Math.max(m, Math.abs(g[2]) * (g[3] === undefined ? 1 : g[3])); }, 0),
    draw = function (a, sil, dx) {
      q.gl.forEach(function (g) {
        var k = (g[3] === undefined ? 1 : g[3]) * a;
        if (k <= 0.01) return;
        c.save();
        c.beginPath();
        c.rect(b[0] - 600, g[0], 1200, g[1] - g[0]);
        c.clip();
        var w = [b[0] + g[2] + dx, b[1], b[2], b[3]];
        if (sil || o.sil) csSil(c, f, P, w, al * k, { sil: sil || o.sil });
        else figDraw(c, f, Object.assign({}, P, { o: o0 * k }), w, false, 0, al);
        c.restore();
      });
    };
  if (gh > 0 && far > 3 && !o.sil) {
    draw(0.8 * gh, ["#ff3f9a"], -5);
    draw(0.8 * gh, ["#3fe0ff"], 5);
  }
  draw(1, null, 0);
}
function csText(c, f) {
  return function (t, x, y) {
    c.save();
    c.translate(x, y);
    c.scale(-1, 1);
    f.call(c, t, 0, 0);
    c.restore();
  };
}
function csVeil(c, B) {
  var cv = CS.veil || (CS.veil = document.createElement("canvas")),
    x,
    a = c.globalAlpha;
  if (!cv.width || cv.width !== 160) {
    cv.width = 160;
    cv.height = 120;
  }
  x = cv.getContext("2d");
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalCompositeOperation = "source-over";
  x.clearRect(0, 0, 160, 120);
  x.setTransform(160 / B[2], 0, 0, 120 / B[3], (-B[0] * 160) / B[2], (-B[1] * 120) / B[3]);
  x.fillStyle = c.fillStyle;
  x.fillRect(B[0], B[1], B[2], B[3]);
  x.setTransform(160, 0, 0, 120, 0, 0);
  var g = x.createRadialGradient(0.5, 0.5, 0.12, 0.5, 0.5, 0.5);
  g.addColorStop(0, "#000");
  g.addColorStop(0.6, "rgba(0,0,0,.8)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  x.globalCompositeOperation = "destination-in";
  x.fillStyle = g;
  x.fillRect(0, 0, 1, 1);
  c.globalAlpha = a;
  c.drawImage(cv, B[0] - B[2] * 0.2, B[1] - B[3] * 0.2, B[2] * 1.4, B[3] * 1.4);
}
/* ---------- the old ground over what the card has changed ---------- */
/* called before the map paints the new state. rs = real spaces */
/* up = something of the card stands up this far over the edge of its spaces */
function csHoldNew(rs, up) {
  if (!newMapOn() || !ML.land || !ML.land.isConnected || !rs.length) return null;
  var B = ML.box,
    k = ML.k,
    X = [],
    Y = [];
  rs.forEach(function (n) {
    X.push(cells[n].p[0]);
    Y.push(cells[n].p[1]);
    /* a wide space at the edge of the map reaches further */
    if (up)
      (cells[n].d.match(/-?[\d.]+/g) || []).forEach(function (v, i) {
        (i % 2 ? Y : X).push(+v);
      });
  });
  var x = Math.max(B[0], Math.min.apply(null, X) - 60),
    y = Math.max(B[1], Math.min.apply(null, Y) - 80),
    w = Math.min(B[0] + B[2], Math.max.apply(null, X) + 60) - x,
    h = Math.min(B[1] + B[3], Math.max.apply(null, Y) + 60) - y,
    cv = document.createElement("canvas"),
    c = cv.getContext("2d");
  cv.width = Math.round(w * k);
  cv.height = Math.round(h * k);
  cv.className = "cshold";
  cv.style.cssText = "left:" + x + "px;top:" + y + "px;width:" + w + "px;height:" + h + "px";
  c.setTransform(k, 0, 0, k, -x * k, -y * k);
  c.lineJoin = "round";
  [ML.land, ML.cloud].forEach(function (p) {
    if (p && p.width) c.drawImage(p, B[0], B[1], B[2], B[3]);
  });
  /* only these spaces, with what stands up out of them */
  c.globalCompositeOperation = "destination-in";
  c.beginPath();
  var Q = new Path2D();
  rs.forEach(function (n) {
    Q.addPath(new Path2D(cells[n].d));
    Q.rect(cells[n].p[0] - 24, cells[n].p[1] - 44, 48, 50);
    if (up) Q.addPath(new Path2D(cells[n].d), new DOMMatrix([1, 0, 0, 1, 0, -up]));
  });
  var one = document.createElement("canvas"),
    o = one.getContext("2d");
  one.width = cv.width;
  one.height = cv.height;
  o.setTransform(k, 0, 0, k, -x * k, -y * k);
  o.lineJoin = "round";
  o.lineWidth = up ? 40 : 16;
  o.fill(Q);
  o.stroke(Q);
  c.drawImage(one, x, y, w, h);
  mlFree(one);
  c.globalCompositeOperation = "destination-out";
  document.getElementById("nmin").appendChild(cv);
  return { cv: cv, c: c, k: k, x: x, y: y, done: {} };
}
/* the scene uncovers the new ground: L = [[sample spaces, start, length, from x, y] ...] */
function csOpen(S, L, t) {
  var H = S.hold,
    CK = csKit().CK,
    KT = figKit().KIT;
  if (!H) return;
  L.forEach(function (g, i) {
    var u = KT.ez(KT.seg(t, g[1], g[1] + g[2])),
      id = g[0].join() + "|" + g[1].toFixed(2),
      c = H.c;
    if (u <= 0 || H.done[id] === u) return;
    H.done[id] = u;
    c.save();
    c.scale(S.s, 1);
    var ds = [];
    g[0].forEach(function (n) {
      ds.push(S.map.cells[n]);
      ((S.map.more || {})[n] || []).forEach(function (q) {
        ds.push(q);
      });
    });
    if (u < 1) {
      var W = new Path2D(),
        p = g[3] === undefined ? ds[0].p : [g[3], g[4]],
        R = (ds.length > 1 ? 480 : 120) / CK;
      if (g[3] !== undefined) p = S.map.abs(g[3], g[4]).map(function (z) { return z / CK; });
      ds.forEach(function (q) {
        W.addPath(new Path2D(q.d));
      });
      c.clip(W);
      c.beginPath();
      c.ellipse(p[0], p[1], R * u, R * 0.8 * u, 0, 0, 6.2832);
      c.fill();
    } else
      ds.forEach(function (q) {
        var W = new Path2D(q.d);
        W.rect(q.p[0] - 25, q.p[1] - 45, 50, 50);
        c.lineWidth = 18;
        c.fill(W);
        c.stroke(W);
      });
    c.restore();
  });
}
/* uncovers a part of these spaces: shape(c) puts the path in scene units (0 = all of them) */
function csCut(S, L, shape) {
  var c = S.hold.c,
    CK = csKit().CK,
    k = L.join() + !!shape;
  if (!shape && S.hold.done[k]) return;
  S.hold.done[k] = 1;
  c.save();
  c.scale(S.s / CK, 1 / CK);
  csWith(S, function () {
    if (shape) {
      shape(c);
      c.clip();
    }
    c.beginPath();
    L.forEach(function (n) {
      [S.map.cells[n]].concat((S.map.more || {})[n] || []).forEach(function (q) {
        (q.d.match(/-?[\d.]+/g) || []).map(Number).forEach(function (v, i, a) {
          if (i % 2) return;
          if (i) c.lineTo(v * CK, a[i + 1] * CK);
          else c.moveTo(v * CK, a[1] * CK);
        });
        c.closePath();
        c.rect((q.p[0] - 24) * CK, (q.p[1] - 44) * CK, 48 * CK, 50 * CK);
      });
    });
    c.lineWidth = 16 * CK;
    c.fill();
  });
  c.restore();
}
function csHoldEnd(H, now) {
  if (!H || H.off) return;
  H.off = 1;
  if (now) return mlFree(H.cv);
  H.cv.style.transition = "opacity .28s";
  H.cv.style.opacity = "0";
  setTimeout(function () {
    mlFree(H.cv);
  }, 320);
}
/* ---------- playing it ---------- */
function csCap() {
  return SETST.fxn === "auto" ? (mobOn() ? 1 : 3) : Math.max(1, Math.min(6, fxCap() / 4));
}
/* yours and what hits you first, then the biggest card */
function csPri(fx) {
  var C = CS.by[fx.cid],
    m = ctl(fx.k) || fx.k === acting,
    h =
      !m &&
      G.units.some(function (u) {
        return !u.dead && (u.owner === acting || ctl(u.owner)) && (fx.at || []).indexOf(u.at) >= 0;
      });
  return (m || h ? 10 : 0) + ((C && C.k) || 1);
}
/* does the scene of this card play on this screen? decided once */
function csShows(fx) {
  if (!fx || !fx.t) return null;
  var D = CS.dec;
  if (D[fx.t + (fx.trig ? "!" : "")] !== undefined) return D[fx.t + (fx.trig ? "!" : "")];
  var r = null;
  try {
    r = csWant(fx);
  } catch (e) {
    CS.err = e;
  }
  return (D[fx.t + (fx.trig ? "!" : "")] = r);
}
function csWant(fx) {
  if (!csCan()) return null;
  /* Encore! plays the scene of the card it repeats; its own trick with the torn card plays at the capital when there is room for it */
  if (fx.cid === "illusion-encore" && fx.x && fx.x.as) {
    var E = csWant(Object.assign({}, fx, { cid: fx.x.as, x: Object.assign({}, fx.x, { as: "" }) }));
    if (E) E.enc = { t: fx.t + "e", cid: fx.cid, k: fx.k, at: [homeIdx(fx.k)], q: {}, x: {}, cs: csNone() };
    return E;
  }
  var row = CSROW[fx.cid];
  if (!row) return null;
  /* its scenes come one by one with the next choices */
  if (fx.x && fx.x.later) return { fx: fx, X: { ar: 1 }, L: [], mute: 1 };
  if (typeof row === "function") row = { m: row };
  var C = csCard(fx.cid);
  if (!C) return null;
  var X = csX(fx),
    r,
    L = [];
  r = row.m(X);
  if (!r) return null;
  X.ar = csArWant(X, r);
  if (X.ar) {
    /* in the battle window only the part of the fight plays */
    r = (Array.isArray(r) ? r : [{ m: r, X: X }]).filter(function (p) {
      return Object.keys(p.m).some(function (n) {
        return p.m[n] === X.ar.at;
      });
    });
    if (!r.length) return null;
    r = r.slice(0, 1);
    Object.keys(r[0].m).forEach(function (n) {
      if (r[0].m[n] !== X.ar.at) delete r[0].m[n];
    });
    r[0].X.more = {};
    r[0].X.ar = X.ar;
  }
  (Array.isArray(r) ? r : [{ m: r, X: X }]).forEach(function (p) {
    Object.keys(p.m).forEach(function (n) {
      if (p.m[n] === undefined || !cells[p.m[n]]) delete p.m[n];
    });
    var ns = Object.keys(p.m);
    if (
      !ns.some(function (n) {
        return !X.fog(p.m[n]);
      })
    )
      return;
    /* under fog nothing is told */
    Object.keys(p.X.more).forEach(function (n) {
      p.X.more[n] = p.X.more[n].filter(function (r) {
        return !X.fog(r);
      });
    });
    p.X.v = X.v;
    L.push(p);
  });
  /* nothing to do it to: only a small flash where it was played */
  if (!L.length && !(Array.isArray(r) && !X.rest.length)) return null;
  return { fx: fx, row: row, X: X, L: L, C: C, pri: csPri(fx), short: 0 };
}
function csEach(W, fn) {
  W.L.forEach(function (p) {
    Object.keys(p.m).forEach(function (n) {
      [p.m[n]].concat(p.X.more[n] || []).forEach(function (r) {
        fn(r);
      });
    });
  });
}
/* mapFx: true = the scene (or its short version) plays, the older picture stays away */
function csPlay(fx) {
  var W = csShows(fx);
  if (!W) return false;
  if (W.on || W.mute) return true;
  W.on = 1;
  if (!W.L.length) {
    W.L = [
      {
        m: fx.at.slice(0, 1).filter(function (n) {
          return cells[n] && !fogged(n);
        }),
        X: W.X,
      },
    ];
    csFlash(W);
    return true;
  }
  if (W.X.ar) return csArena(W);
  /* never two theatres in front of each other */
  if (W.enc && CS.run.length < csCap() - 1) {
    var far = true,
      h0 = cells[W.enc.at[0]];
    csEach(W, function (r) {
      if (!h0 || Math.hypot(cells[r].p[0] - h0.p[0], cells[r].p[1] - h0.p[1]) < 190) far = false;
    });
    if (far) csPlay(W.enc);
  }
  var cap = csCap();
  if (CS.run.length >= cap) {
    var low = CS.run.slice().sort(function (a, b) {
      return a.pri - b.pri;
    })[0];
    if (low.pri < W.pri) csStop(low);
    else {
      csFlash(W);
      return true;
    }
  }
  var rs = [];
  csEach(W, function (r) {
    if (rs.indexOf(r) < 0) rs.push(r);
  });
  (W.X.cs.c || []).forEach(function (r) {
    if (rs.indexOf(r) < 0 && !W.X.fog(r)) rs.push(r);
  });
  W.rs = rs;
  W.col = (deckById((cardById(fx.cid) || {}).deck) || {}).color;
  if (W.row.land !== 0)
    try {
      W.hold = csHoldNew(rs, W.row.up);
    } catch (e) {
      CS.err = e;
    }
  CS.calm = 1;
  /* those the card destroyed stay until they are hit */
  W.gh = [];
  W.X.cs.d.forEach(function (d) {
    if (fogged(d.at)) return;
    var o = { o: d.o, d: d.d, u: d.u };
    (GHOST[d.at] = GHOST[d.at] || []).push(o);
    W.gh.push([d.at, o]);
  });
  /* new ones are counted when they come */
  W.late = [];
  if (W.C.hit > 0.3)
    W.X.cs.n.forEach(function (e) {
      var k = e.at + "|" + e.o + "|" + e.d;
      CSLATE[k] = (CSLATE[k] || 0) + 1;
      W.late.push(k);
    });
  csGold(W);
  CS.run.push(W);
  csAside(W);
  requestAnimationFrame(function () {
    CS.calm = 0;
    try {
      csStart(W);
    } catch (e) {
      CS.err = e;
      csFail(W);
    }
  });
  return true;
}
/* gold that comes or goes is counted at the hit */
function csGold(W) {
  var g = W.X.cs.g || {};
  Object.keys(g).forEach(function (k) {
    if (+k === W.fx.k ? g[k] > 0 : 1) CS.held.push({ k: +k, g: g[k], a: 0, s: "cs", w: W });
  });
}
/* a scene that breaks: the older picture plays instead */
function csFail(W) {
  if (W.bad) return;
  W.bad = 1;
  hqStop(W.snd);
  CS.fail = (CS.fail || 0) + 1;
  CS.dec[W.fx.t + (W.fx.trig ? "!" : "")] = null;
  csHit(W);
  csOver(W);
  try {
    if (W.fx.trig) mfsTrap(((G.tfx && G.tfx.ev) || []).filter(function (e) { return e.id === W.fx.t; })[0]);
    else if (String(W.fx.t).slice(0, 2) !== "tp") mapFx(W.fx);
  } catch (e) {}
}
/* over the limit: a small flash on every space, and everything happens at once */
/* the row of card pop-ups moves to the left or right when it would lie over the spaces of the scene */
function csAside(W) {
  var st = cpStackEl(),
    was = st.style.justifyContent || "center";
  if (CPSHOW.length > 1 || !document.getElementById("map")) return;
  try {
    fmBox(performance.now());
    var M = fmMat(),
      cv = FMV.cv.getBoundingClientRect(),
      b = st.getBoundingClientRect(),
      w = parseFloat(getComputedStyle(st).getPropertyValue("--cpw")) || 0,
      best = was,
      low = 1e9;
    if (!(w > 60)) w = Math.min(270, b.width - 24);
    var h = w * 1.7;
    ["center", "flex-start", "flex-end"].forEach(function (k, i) {
      var x = k === "center" ? b.left + (b.width - w) / 2 : k === "flex-start" ? b.left : b.right - w,
        n = i * 0.1;
      csEach(W, function (r) {
        var p = cells[r].p,
          X = cv.left + M[1] + p[0] * M[0],
          Y = cv.top + M[2] + p[1] * M[0],
          d = 26 * M[0];
        if (X + d > x && X - d < x + w && Y + d > b.top && Y - d * 1.6 < b.top + h) n++;
      });
      if (n < low - 0.01) {
        low = n;
        best = k;
      }
    });
    st.style.justifyContent = best;
  } catch (e) {
    CS.err = e;
  }
}
function csFlash(W) {
  CS.flash++;
  var col = (deckById((cardById(W.fx.cid) || {}).deck) || {}).color,
    rs = [];
  csEach(W, function (r) {
    if (rs.indexOf(r) < 0 && !fogged(r)) rs.push(r);
  });
  try {
    if (!hqCard(W, 40, 1)) fxSound(W.fx);
  } catch (e) {}
  rs.slice(0, 6).forEach(function (r, i) {
    abFlash(cells[r].p[0], cells[r].p[1] + 9, col, i * 60);
  });
  csLand(W, 0);
}
function csStart(W) {
  if (W.over) return;
  if (W.gh.length || W.late.length) drawTokens();
  W.X.px = fmPx();
  var now = performance.now(),
    ms = 0,
    taken = {},
    y = -1e9;
  W.S = W.L.map(function (p) {
    var S = csScene(W.fx, W.C, W.row, p.X, p.m, taken);
    S.hold = W.hold;
    if (W.row.gr || S.C.tear) S.C.gr = csGround(S, W.hold);
    S.map.show = function (L, t) {
      if (W.hold) csOpen(S, L, t);
    };
    S.map.cut = function (L, shape) {
      if (W.hold) csCut(S, L, shape);
    };
    y = Math.max(y, S.y);
    ms = S.T * 1000;
    return S;
  });
  W.acts = [];
  W.S.forEach(function (S) {
    S.use.forEach(function (t) {
      if (t.ct) {
        if (t.el) t.el.style.visibility = "hidden";
        return;
      }
      W.acts.push({ key: t.key, fk: t.el && t.el.getAttribute("data-fk"), hide: t.goes ? "fgmv" : "fgact", hold: 1, t0: now, y: t.y, dur: ms, ab: 1, cs: 1, draw: function () {} });
    });
  });
  W.acts.forEach(fmStart);
  W.main = fmStart({
    y: y + 0.4,
    t0: now,
    dur: ms,
    ab: "cs",
    cs: 1,
    draw: function (c, m) {
      /* a stack that walks away is let go */
      if (!CSCAM) csLoose(W);
      try {
        W.S.forEach(function (S) {
          csDraw(S, c, m / 1000);
        });
      } catch (e) {
        CS.err = e;
        setTimeout(csFail, 0, W);
      }
    },
    done: function () {
      csOver(W);
    },
  });
  W.t0 = now;
  csCam(W);
  var S = W.S[0],
    hit = S.hit * 1000 * gqK();
  csSound(W, hit);
  csLand(W, hit);
  W.tm = setTimeout(csHit, hit, W);
  CS.n++;
  CS.log.push(W.fx.cid + (S.v ? "#" + S.v : ""));
  if (CS.log.length > 80) CS.log.shift();
}
function fmPx() {
  try {
    fmBox(performance.now());
    return fmMat()[0] * Math.min(window.devicePixelRatio || 1, 2);
  } catch (e) {
    return 2;
  }
}
/* the ground as a picture for the scene (High Ground lifts it) */
function csGround(S, H) {
  var B = S.B,
    cv = document.createElement("canvas"),
    c = cv.getContext("2d"),
    k = H ? H.k : 1;
  cv.width = Math.ceil(B[2] * k);
  cv.height = Math.ceil(B[3] * k);
  c.setTransform(k * S.s, 0, 0, k, -B[0] * k, -B[1] * k);
  if (ML.land) c.drawImage(ML.land, ML.box[0], ML.box[1], ML.box[2], ML.box[3]);
  if (H) c.drawImage(H.cv, H.x, H.y, H.cv.width / H.k, H.cv.height / H.k);
  S.free = cv;
  return cv;
}
function csUse(W, fn) {
  (W.S || []).forEach(function (S) {
    S.use.forEach(fn);
  });
}
function csLoose(W) {
  csUse(W, function (t) {
    if (t.ct || t.lost || t.kill) return;
    var a = FMV.key[t.key];
    if (a && !a.cs) t.lost = 1;
    else if (!a) t.lost = !tokG.querySelector('[data-tok="' + t.key + '"]');
    else if (!W.hitOn && !(W.n = (W.n || 0) + 1) % 20 && !tokG.querySelector('[data-tok="' + t.key + '"]')) t.lost = 1;
  });
}
function csUnghost(W) {
  var any = (W.late || []).length > 0;
  (W.late || []).forEach(function (k) {
    if (!--CSLATE[k]) delete CSLATE[k];
  });
  W.late = [];
  W.gh.forEach(function (x) {
    var L = GHOST[x[0]],
      i = L ? L.indexOf(x[1]) : -1;
    if (i < 0) return;
    any = true;
    L.splice(i, 1);
    if (!L.length) delete GHOST[x[0]];
  });
  W.gh = [];
  if (any) drawTokens();
}
/* the moment it works */
function csHit(W) {
  if (W.hitOn) return;
  W.hitOn = 1;
  clearTimeout(W.tm);
  csUnghost(W);
  var L = CS.held.length;
  CS.held = CS.held.filter(function (h) {
    return h.w !== W;
  });
  if (L !== CS.held.length) render();
  /* the same card at more places than scenes play */
  W.X.rest.slice(0, 8).forEach(function (r, i) {
    if (!fogged(r)) abFlash(cells[r].p[0], cells[r].p[1] + 9, W.col, i * 40);
  });
  if (W.hold && !(W.C.after || W.row.land !== undefined)) csHoldEnd(W.hold);
  if (typeof W.row.land === "number")
    setTimeout(
      function () {
        csHoldEnd(W.hold);
      },
      Math.max(0, (W.row.land - W.C.hit) * 1000 * gqK()),
    );
}
function csOver(W) {
  if (W.over) return;
  W.over = 1;
  /* whatever fails here, the rest is still cleared away */
  [csHit, function () { csHoldEnd(W.hold); }, csCamEnd].forEach(function (fn) {
    try {
      fn(W);
    } catch (e) {
      CS.err = e;
    }
  });
  if (W.main && !W.main.off) fmStop(W.main);
  (W.acts || []).forEach(function (a) {
    if (!a.off) fmStop(a);
  });
  csUse(W, function (t) {
    if (t.ct && t.el) t.el.style.visibility = "";
  });
  (W.S || []).forEach(function (S) {
    if (S.free) S.free.width = S.free.height = 0;
    var q = S.C.cv;
    if (q && typeof q === "object")
      Object.keys(q).forEach(function (z) {
        if (q[z] && q[z].getContext) q[z].width = 0;
      });
    if (Object.prototype.hasOwnProperty.call(S.C, "dc") && S.C.dc) S.C.dc.width = 0;
  });
  CS.run = CS.run.filter(function (x) {
    return x !== W;
  });
  if (W.done) W.done();
}
function csStop(W) {
  hqStop(W.snd);
  if (W.main && !W.main.off) fmStop(W.main);
  else csOver(W);
}
/* the new sound of the card (998-sound-mix); the older one when it is not there, moved so that its hit falls on the hit of the scene */
function csSound(W, hit) {
  var fx = W.fx,
    t = fxTier(fx.cid, fx, fx.trig ? "trig" : "play"),
    q = SNDCUE[fx.cid + "|" + (t || 2)],
    at = q && q.length ? q[0][1] : 550;
  if (String(fx.t).slice(0, 2) === "tp") return;
  try {
    if (hqCard(W, hit)) return;
  } catch (e) {
    HQ.err = e;
  }
  if (W.row.snd !== undefined) at = W.row.snd * 1000;
  setTimeout(
    function () {
      try {
        fxSound(fx);
      } catch (e) {}
    },
    Math.max(0, hit - at),
  );
}
/* the hits of the card land when the scene hits (998-quick-hits draws them) */
function csTook(x) {
  if (!x || !x.cf) return false;
  if (G.cfx && G.cfx.t === x.cf) return csMapped(csShows(G.cfx));
  var e = ((G.tfx && G.tfx.ev) || []).filter(function (e) {
    return e.id === x.cf;
  })[0];
  if (e) return csMapped(csShows(csTrapFx(e)));
  if (/^l\d/.test(x.cf)) return csMapped(csShows(csLaterFx(csLaterOf(x.cf))));
  return csMapped(CS.dec[x.cf]) || csMapped(CS.dec[x.cf + "!"]);
}
/* in the battle window the hits come through the window itself */
function csMapped(W) {
  return !!W && !W.X.ar;
}
function csLand(W, dl) {
  ((G.oa && G.oa.ev) || []).forEach(function (x) {
    if (x.cf !== W.fx.t || x.__cs) return;
    Object.defineProperty(x, "__cs", { value: 1, enumerable: false });
    QKDUE.push({ t: Date.now() + Math.max(0, dl - QKHIT), e: x, gh: [] });
  });
  setTimeout(qkPlay, Math.max(0, dl - QKHIT));
}
(function () {
  var m0 = mapFx,
    t0 = abTook,
    h0 = dfxHeld,
    d0 = drawTokens;
  mapFx = function (fx) {
    try {
      /* a part of a card that comes later (fxQueue) has neither a number nor an owner of its own */
      if (fx && fx.trig && !fx.t && CSROW[fx.cid] && G.fx) {
        var e = (G.fx.tq || []).filter(function (q) { return q.cid === fx.cid && q.at === fx.at; }).pop();
        if (e && e.k) Object.assign(fx, { t: "q" + e.id, k: e.k });
      }
      if (fx && G && csPlay(fx)) return;
    } catch (e) {
      CS.err = e;
    }
    if (fx) CS.old++;
    if (fx && /^q\d/.test(fx.t)) fx.k = 0;
    return m0.apply(this, arguments);
  };
  abTook = function (x) {
    return t0.apply(this, arguments) || csTook(x);
  };
  dfxHeld = function () {
    var L = h0.apply(this, arguments);
    return CS.held.length ? L.concat(CS.held) : L;
  };
  var fq0 = fxQueue;
  fxQueue = function (cid, at) {
    var r = fq0.apply(this, arguments),
      q = G && G.fx && G.fx.tq,
      u =
        CSROW[cid] &&
        G.units.filter(function (u) {
          return u.at === at[0] && !u.dead && (u.bsT === G.turn || u.asn1 === G.turn);
        })[0];
    if (u && q && q.length) q[q.length - 1].k = u.owner;
    return r;
  };
  /* the older extras of a card (flights, cut-in, seals) belong to the older picture */
  function mute(f) {
    return function (fx) {
      if (fx && fx.t && CS.dec[fx.t]) return;
      return f.apply(this, arguments);
    };
  }
  cardSpecial = mute(cardSpecial);
  greedSpecial = mute(greedSpecial);
  greedSpecial2 = mute(greedSpecial2);
  natureSpecial = mute(natureSpecial);
  mfsSpecial = mute(mfsSpecial);
  cutIn = mute(cutIn);
  /* spaces a card captures change colour in its scene, a finished region glows after the hit */
  function capd(n) {
    var f = G.cfx;
    return !!(f && f.t !== POL.cfx && f.cs && f.cs.c && f.cs.c.indexOf(n) >= 0 && csShows(f));
  }
  var rp0 = polRipple,
    rc0 = rgnCaptured;
  polRipple = function (n) {
    if (!capd(n)) return rp0.apply(this, arguments);
  };
  rgnCaptured = function (ch, was, cdl) {
    ch.forEach(function (n) {
      if (capd(n)) cdl[n] = ((csCard(G.cfx.cid) || {}).hit || 1) * 1000;
    });
    return rc0.apply(this, arguments);
  };
  /* what the scene brings doesn't build itself up a second time */
  function calm(f) {
    return function () {
      if (CS.calm) return;
      return f.apply(this, arguments);
    };
  }
  mtMoveSoon = calm(mtMoveSoon);
  mlRunSoon = calm(mlRunSoon);
  mlPartSoon = calm(mlPartSoon);
  drawTokens = function () {
    var r = d0.apply(this, arguments);
    /* round tokens don't know about the canvas: hide them again */
    if (CS.run.length)
      FMV.acts.forEach(function (a) {
        if (a.cs && a.key) fmMark(a);
      });
    csNewTraps();
    return r;
  };
  /* smoke that a card lays comes with its scene */
  var sf0 = fxSmokeFill;
  fxSmokeFill = function (n) {
    var f = G && G.cfx;
    if (csBombed(n)) return 0;
    if (f && csShows(f) && (f.t !== POL.cfx || CS.run.some(function (W) { return W.fx.t === f.t; }))) return 0;
    return sf0.apply(this, arguments);
  };
  var p0 = mtPlaced;
  mtPlaced = function (fx) {
    return !csShows(fx) && p0.apply(this, arguments);
  };
})();
/* a hidden trap says nothing when it is placed. Its owner sees a small moment on this screen, nobody else is told */
function csNewTraps() {
  if (!G || !cardScenes()) return void (CS.trp = null);
  var old = CS.trp,
    now = {},
    fresh = [];
  if (CS.trpG !== G && fxNewGame()) old = null;
  CS.trpG = G;
  (G.traps || []).forEach(function (t) {
    if (!t.hid || !(t.o === acting || ctl(t.o))) return;
    now[t.id] = 1;
    if (old && !old[t.id]) fresh.push(t);
  });
  CS.trp = now;
  fresh.slice(0, 3).forEach(function (t) {
    var id = csTrapCard(t.t);
    try {
      if (id) csPlay({ t: "tp" + [t.id, t.t, t.at, G.turn].join("."), cid: id, k: t.o, at: [t.at], aff: [], q: {}, x: {}, cs: csNone() });
    } catch (e) {
      CS.err = e;
    }
  });
}
function csNone() {
  return { c: [], n: [], d: [], m: [], g: {} };
}
function csTrapCard(k) {
  return Object.keys(TRAPT).filter(function (c) {
    return TRAPT[c].t === k;
  })[0];
}
function csSettings() {
  var s = document.getElementById("set-cscn");
  s.checked = cardScenes();
  s.addEventListener("change", function () {
    SETST.cscn = s.checked;
    setSave();
    CS.run.slice().forEach(csStop);
  });
}
/* ---------- traps ---------- */
/* the host notes on every trap that goes off what it changed (cs) and, for the Tentacle Snare, where the units land */
(function () {
  var t0 = trigTraps,
    m0 = mfsTrap,
    s0 = mtSnap,
    w0 = mtTrapWait,
    h0 = sinkholeFx,
    n0 = thornsFx,
    b0 = bushBurst,
    g0 = startGlides,
    sn0 = snapshot;
  trigTraps = function (n, seat, moved) {
    if (NET.role === "guest" || SIMQUIET || (CW && CW.dry) || !G.traps || !G.traps.length) return t0.apply(this, arguments);
    var a = null,
      old = G.tfx,
      dst = {};
    try {
      G.traps.forEach(function (t) {
        if (t.at === n && t.dst !== undefined) dst[t.t] = t.dst;
      });
      a = Object.keys(G.traps).some(function (i) { return G.traps[i].at === n && foe(G.traps[i].o, seat); }) ? csLook() : null;
    } catch (e) {}
    var r = t0.apply(this, arguments);
    try {
      if (a && G.tfx && G.tfx !== old) {
        var cs = csFacts(a);
        G.tfx.ev.forEach(function (e, i) {
          e.cs = i ? csNone() : cs;
          e.id = G.tfx.t + "." + i;
          if (dst[e.k] !== undefined) e.to = dst[e.k];
        });
        ((G.oa && G.oa.ev) || []).forEach(function (x) {
          if (x.n > a.n) x.cf = G.tfx.t + ".0";
        });
      }
    } catch (e) {
      CS.err = e;
    }
    return r;
  };
  /* Volcanic Fumes go off when a fire next to them starts */
  var i0 = spIgnite,

  spIgnite = function () {
    var t = G.tfx,
      n = G.oa ? G.oa.n : 0,
      a = null;
    if (NET.role !== "guest" && !SIMQUIET && (G.traps || []).some(function (x) { return x.t === "fumes"; })) a = csLook();
    var r = i0.apply(this, arguments);
    try {
      if (a && G.tfx !== t && G.tfx.ev.length === 1 && G.tfx.ev[0].k === "fumes" && !G.tfx.ev[0].id) {
        var e = G.tfx.ev[0];
        e.id = G.tfx.t + ".0";
        e.cs = csFacts(a);
        G.oa &&
          (G.oa.ev || []).forEach(function (x) {
            if (x.n > n && x.at === e.at) x.cf = e.id;
          });
      }
    } catch (x) {
      CS.err = x;
    }
    return r;
  };
  snapshot = function (k) {
    var o = sn0.apply(this, arguments);
    try {
      var g = o && o.G;
      if (g && g !== G && g.tfx && g.tfx.ev)
        g.tfx = Object.assign({}, g.tfx, {
          ev: g.tfx.ev.map(function (e) {
            return e.cs ? Object.assign({}, e, { cs: csFor(e.cs, k) }) : e;
          }),
        });
    } catch (e) {}
    return o;
  };
  mfsTrap = function (e) {
    CS.mute = 0;
    var f = csTrapFx(e);
    try {
      if (f && csPlay(f)) {
        /* what the older code draws right after this belongs to the older picture */
        CS.mute = 1;
        setTimeout(function () {
          CS.mute = 0;
        }, 0);
        return;
      }
    } catch (x) {
      CS.err = x;
    }
    return m0.apply(this, arguments);
  };
  mtSnap = function (e) {
    return csShows(csTrapFx(e)) ? 0 : s0.apply(this, arguments);
  };
  mtTrapWait = function (n) {
    var f = G.tfx;
    if (
      f &&
      (f.ev || []).some(function (e) {
        return e.at === n && csShows(csTrapFx(e));
      })
    )
      return 0;
    return w0.apply(this, arguments);
  };
  function mute(f) {
    return function () {
      if (!CS.mute) return f.apply(this, arguments);
    };
  }
  sinkholeFx = mute(h0);
  thornsFx = mute(n0);
  bushBurst = mute(b0);
  /* units a card has moved don't walk: the scene brings them there */
  startGlides = function () {
    var L = [],
      f = G && G.cfx;
    try {
      if (f && f.t !== POL.cfx && f.cs && f.cs.m && f.cs.m.length && csShows(f))
        G.units.forEach(function (u) {
          if (u.mv && !u.dead && u.mv.s > 0 && L.indexOf(u.mv) < 0 && f.cs.m.some(function (e) { return e.at === u.at && e.o === u.owner && e.d === u.def && u.mv.r && u.mv.r[0] === e.from; })) L.push(u.mv);
        });
    } catch (e) {}
    var S = L.map(function (m) {
      return m.s;
    });
    L.forEach(function (m) {
      m.s = -1;
    });
    try {
      return g0.apply(this, arguments);
    } finally {
      L.forEach(function (m, i) {
        m.s = S[i];
      });
    }
  };
})();
/* a trap as a play of its card */
function csTrapFx(e) {
  var f = G && G.tfx;
  if (!e || !f || !f.ev) return null;
  var i = f.ev.indexOf(e),
    id = csTrapCard(e.k);
  if (i < 0) return null;
  return id ? { t: e.id || f.t + "." + i, cid: id, k: e.o, at: [e.at], q: {}, x: { to: e.to }, cs: e.cs, trig: 1 } : null;
}
window.RealmCardScenes = { st: CS, old: function (f) { return mapFx(f); },
  push: function () { return commit(); }, get signs() { return CSSG; }, on: cardScenes, card: csCard, kit: csKit, plan: csWant, scene: csScene, draw: csDraw, play: csPlay, shows: csShows, x: csX, stop: csStop, facts: csFor, later: csLaterFx, trap: function (id) { return TRAPT[id] && TRAPT[id].t; }, trig: function (n, k, us) { return trigTraps(n, k, us); }, queue: function (id, L) { return fxQueue(id, L, 2); }, note: function (a, b, c, d) { return csNote(a, b, c, d); }, blaze: function () { return spBlaze(); }, ignite: function (n, k, t) { return spIgnite(n, k, t); } };
