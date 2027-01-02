/* ===== The Codex shows a card with its new scene (Request KL) =====
   The same scene as on the map, on the small sample map it was drawn for (docs/card-art/sample-map.js). Every card in view has a still picture,
   painted one per frame; only the card you look at moves: the one under the pointer, else the one nearest to the middle. With New card effects
   switched off the old small previews come back. */
var CPV = { q: [], on: null, raf: 0, hover: null, all: [], t: 0, t0: 0, made: 0, drawn: 0, w: 340 };
function cpvDpr() {
  return Math.min(2, window.devicePixelRatio || 1);
}
/* the colour of a deck; the enemy is red, for the red decks blue */
function cpvCol(d) {
  return (deckById(d) || {}).color || "#8f8a78";
}
/* the ground of a scene: a = what the card changes, extra = spaces it captures */
function cpvGround(P, C, W, H, extra, a) {
  var K = csKit(),
    D = K.CARDS[P.dk],
    A = a || {},
    cv = document.createElement("canvas"),
    own = (C.own || []).concat(extra || []),
    frost = cpvCol("sleet"),
    builds = (C.fire || []).concat(A.burn || []).map(function (c) {
      return { k: "burn", c: c, nf: 1 };
    }),
    cs = P.cells.map(function (q, n) {
      var r = Object.assign({}, q),
        T = A.ter || C.ter || {},
        k;
      if (own.indexOf(n) >= 0 || q.t === "h-frost") {
        r.o = P.own;
        if (q.t === "h-frost") r.t = "h-" + D.home;
      } else if (P.dk !== "sleet" && q.o === frost) r.o = 0;
      if ((A.eat || []).indexOf(n) >= 0) r.t = "eaten";
      for (k in T) if (T[k].indexOf(n) >= 0 && !r.s && r.t !== "dungeon") r.t = k;
      if ((A.foes || C.foes || []).indexOf(n) >= 0) r.o = P.foe;
      if ((C.bare || []).indexOf(n) >= 0) r.clean = 1;
      return r;
    });
  if (C.sco || A.burnt) builds.push({ k: "burnt", c: C.sco || A.burnt, o: P.own, nf: 1 });
  cv.width = W;
  cv.height = H;
  mlKit().withBuoys(
    function (o, inside) {
      if (!extra) return o;
      return function (x, y, n0) {
        var L = o(x, y, n0);
        if (n0 === undefined && x.length > 1)
          P.buoys = extra.map(function (n) {
            return L.filter(function (z) {
              return inside(cs[n], z[0], z[1] + 2, 1);
            })[0];
          });
        return L;
      };
    },
    function () {
      mlKit().mapArt(cv, { box: C.b, cells: cs, clear: C.clear || [], builds: builds });
    },
  );
  return cv;
}
/* one version of the scene, ready to be drawn */
function cpvScene(P, v) {
  var K = csKit(),
    C0 = csCard(P.id),
    C = csVer(C0, v),
    D = K.CARDS[P.dk],
    W = P.cv.width,
    H = P.cv.height,
    S,
    i;
  P.v = v;
  P.own = cpvCol(P.dk);
  P.foe = P.dk === "blood" ? "#3f8fe0" : cpvCol("blood");
  P.cells = P.cells || K.SMAP.map(function (q, n) {
    var z = K.SMAPC[n];
    return Object.assign({}, z, { p: [q[0], q[1]], s: q[2], o: deckById(z.o) ? cpvCol(z.o) : z.o });
  });
  C.B = C0.b.map(function (z) {
    return z * K.CK;
  });
  P.buoys = null;
  P.ground = cpvGround(P, C, W, H);
  P.cap = C.after ? cpvGround(P, C, W, H, C.after, C.afoes && { foes: C.afoes }) : null;
  C.gr = P.ground;
  C.fa = C.aft ? cpvGround(P, C, W, H, C.aft.own, C.aft) : null;
  S = P.S = { C: C, v: v, T: C.T, hit: C.hit, dk: P.dk, id: "p" + ++CPV.made, own: P.own, foe: P.foe, use: [], role: [], X: {}, m: {}, s: 1, row: { keep: {} }, fx: { k: 0 } };
  S.map = { cells: P.cells, z: W / C.B[2], buoys: P.buoys, spare: function () {} };
  C.cast.forEach(function (a, i) {
    var o = a[3] || {},
      U = figKit().UNITART,
      A = figKit().ABART,
      col = a[1] === "o" ? P.own : a[1] === "e" ? P.foe : a[1];
    if (A[a[0]] && !U[a[0]]) U[a[0]] = { mk: A[a[0]], rx: 26 };
    S.row.keep[i] = 1;
    S.role.push({ on: 1, i: i, a: a, o: o, side: -1, h: { a: {}, z: {} }, f: { id: a[0], col: col, cut: o.cut, mask: o.mask, sh: o.shape || "ram", ring: col, st: U[a[0]].ct ? D.style : 0, sil: o.sil } });
  });
  return S;
}
function cpvDraw(P, t) {
  var S = P.S,
    C = S.C,
    CK = csKit().CK,
    c = P.cv.getContext("2d"),
    b = C.b,
    k = P.cv.width / b[2],
    KT = figKit().KIT;
  CPV.drawn++;
  P.at = t;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1;
  c.drawImage(P.ground, 0, 0);
  c.setTransform(k, 0, 0, k, -b[0] * k, -b[1] * k);
  c.lineCap = c.lineJoin = "round";
  if (P.cap)
    C.after.concat(C.afoes || []).forEach(function (n, i) {
      var u = KT.ez(KT.seg(t, C.ta + i * C.td, C.ta + i * C.td + 0.5)),
        q = P.cells[n];
      if (u <= 0) return;
      c.save();
      c.clip(new Path2D(q.d));
      if (u < 1) {
        c.beginPath();
        c.ellipse(q.p[0], q.p[1], (150 * u) / CK, (110 * u) / CK, 0, 0, 6.283);
        c.clip();
      }
      c.drawImage(P.cap, b[0], b[1], b[2], b[3]);
      c.restore();
    });
  c.save();
  csDraw(S, c, t);
  c.restore();
}
/* still: the moment after the hit */
function cpvStill(P) {
  if (!P.S) cpvScene(P, 0);
  cpvDraw(P, Math.min(P.S.T - 0.05, P.S.hit + 0.12));
}
function cpvBad(P, e) {
  /* something went wrong: the old preview stands there instead */
  CPV.err = e;
  P.bad = 1;
  cpvStop(P);
  var o = CPV.old(P.id);
  if (P.el.parentNode) {
    if (o) P.el.parentNode.replaceChild(o, P.el);
    else P.el.remove();
  }
}
function cpvStop(P) {
  if (CPV.on === P) CPV.on = null;
  P.S = P.ground = P.cap = null;
}
/* which card is looked at */
function cpvPick() {
  var L = CPV.all.filter(function (P) {
      return P.in && !P.bad && P.el.isConnected;
    }),
    b = null,
    bd = 1e9;
  if (CPV.hover && L.indexOf(CPV.hover) >= 0) return CPV.hover;
  L.forEach(function (P) {
    var r = P.el.getBoundingClientRect(),
      d = Math.abs((r.top + r.bottom) / 2 - window.innerHeight / 2);
    if (d < bd) {
      bd = d;
      b = P;
    }
  });
  return b;
}
function cpvLook() {
  var P = cpvPick(),
    o = CPV.on;
  if (P === o) return;
  CPV.on = P;
  CPV.t0 = 0;
  if (o && o.in && !o.bad && CPV.q.indexOf(o) < 0) {
    if (o.v) o.S = null;
    CPV.q.push(o);
  }
  cpvGo();
}
function cpvGo() {
  if (!CPV.raf && (CPV.on || CPV.q.length)) CPV.raf = requestAnimationFrame(cpvTick);
}
function cpvTick(now) {
  CPV.raf = 0;
  var P = CPV.q.shift();
  if (P && P.in && P !== CPV.on && P.el.isConnected) {
    try {
      cpvStill(P);
      if (P !== CPV.on) P.S.C.gr = P.S.C.fa = P.ground = P.cap = P.S = null;
    } catch (e) {
      cpvBad(P, e);
    }
  }
  P = CPV.on;
  if (P && (!P.el.isConnected || !P.in)) {
    CPV.on = P = null;
  }
  if (P && !document.hidden && !reduceMo()) {
    try {
      var C0 = csCard(P.id);
      if (!P.S || !P.ground) {
        cpvScene(P, 0);
        CPV.t0 = 0;
      }
      if (!CPV.t0) {
        CPV.t0 = now;
        P.say.textContent = C0.vs ? C0.vs[P.v] : "";
      }
      var t = (now - CPV.t0) / 1000;
      if (t < P.S.T || P.at !== P.S.T) cpvDraw(P, Math.min(t, P.S.T));
      if (t > P.S.T + 0.9) {
        /* the other versions of the card take turns */
        if (C0.vs && C0.vs.length > 1) cpvScene(P, (P.v + 1) % C0.vs.length);
        CPV.t0 = 0;
      }
    } catch (e) {
      cpvBad(P, e);
      cpvLook();
    }
  } else if (P && reduceMo() && P.at === undefined) CPV.q.push(P), (CPV.on = null);
  cpvGo();
}
function cpvOn() {
  return cardScenes() && typeof Path2D !== "undefined" && window.IntersectionObserver;
}
function cpvMake(id) {
  var C = csCard(id);
  if (!C || !C.cast) return null;
  var el = mk("div", null, "cxprev cxnew"),
    cv = document.createElement("canvas"),
    c = cardById(id),
    P = { id: id, dk: c ? c.deck : id.split("-")[0], el: el, cv: cv };
  cv.width = Math.round(CPV.w * cpvDpr());
  cv.height = Math.round((cv.width * C.b[3]) / C.b[2]);
  cv.setAttribute("role", "img");
  cv.setAttribute("aria-label", "What " + (c ? c.name : "this card") + " looks like when it is played");
  el.appendChild(cv);
  P.say = el.appendChild(mk("small", C.vs ? C.vs[0] : "", "cxpc"));
  CPV.all = CPV.all.filter(function (q) {
    return q.el.isConnected || !q.seen;
  });
  CPV.all.push(P);
  var row = function () {
    return el.closest(".cxcard") || el;
  };
  new IntersectionObserver(
    function (E) {
      var e = E[E.length - 1];
      P.seen = 1;
      P.in = e.isIntersecting;
      if (!P.ov) {
        P.ov = 1;
        row().addEventListener("pointerenter", function () {
          CPV.hover = P;
          cpvLook();
        });
        row().addEventListener("pointerleave", function () {
          if (CPV.hover === P) CPV.hover = null;
        });
      }
      if (P.in) CPV.q.push(P);
      else cpvStop(P);
      cpvLook();
      cpvGo();
    },
    { threshold: 0.15 },
  ).observe(el);
  return el;
}
(function () {
  var c0 = (CPV.old = cardPreview);
  cardPreview = function (id) {
    try {
      var e = cpvOn() && cpvMake(id);
      if (e) return e;
    } catch (e) {
      CPV.err = e;
    }
    return c0.apply(this, arguments);
  };
  window.cardPreview = cardPreview;
  document.addEventListener(
    "scroll",
    function () {
      clearTimeout(CPV.t);
      if (CPV.all.length) CPV.t = setTimeout(cpvLook, 150);
    },
    true,
  );
})();
window.RealmCardPreviews = { st: CPV, make: cpvMake, scene: cpvScene, draw: cpvDraw };
