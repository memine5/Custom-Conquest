/* ===== New card effects in the battle window (Request KJ) =====
   A card that is aimed at the battle in the open window plays there, between the real figures. The window becomes the space of the card: its floor
   is the space, its stacks stand where they stand, in map units CSQ times smaller (figures keep their proportion to the scene). Hits come through the
   window itself (watchBattles), moved to the moment the scene hits; the next dice wait until then (runAnims). */
function csArWant(X, r) {
  if (!ARN || !ARN.root || !ARN.root.isConnected || !document.body.classList.contains("inarena")) return null;
  var on = (Array.isArray(r) ? r : [{ m: r }]).some(function (p) {
    return Object.keys(p.m).some(function (n) {
      return p.m[n] === ARN.at;
    });
  });
  if (!on) return null;
  return { at: ARN.at, A: ARN, q: ((ARN.fz || 0.58) * 1) / 0.25 };
}
function csFloor(x, y) {
  var P = [],
    i;
  for (i = 0; i < 28; i++) P.push((x + 118 * Math.cos((i * 6.2832) / 28)).toFixed(1) + " " + (y + 12 + 46 * Math.sin((i * 6.2832) / 28)).toFixed(1));
  return "M" + P.join("L") + "Z";
}
/* the stacks of the window as stacks of the map */
function csArToks(Q) {
  var c = cells[Q.at].p,
    A = Q.A;
  return Object.keys(A.tok)
    .map(function (k) {
      var T = A.tok[k],
        e = T.e,
        f = T.fig;
      if (T.gone || !T.g.isConnected || isCastle({ def: e.d }) || e.d === "fort") return null;
      if (!f) {
        var u = e.u || G.units.filter(function (x) { return x.at === Q.at && x.owner === e.o && x.def === e.d && !x.dead; })[0];
        f = u ? figOf(u, e.o, ilLook(u, acting) || e.d) : null;
        if (f) f = Object.assign({ z0: f.z }, f);
      } else f = Object.assign({}, f, { z: f.z / Q.q });
      return { key: "ar" + k, T: T, f: f, o: e.o, d: e.d, at: Q.at, x: c[0] + (T.x - ARW / 2) / Q.q, y: c[1] + 12 + ((T.fig ? T.ft : T.y + 24) - 236) / Q.q, dir: T.dir || (T.x < ARW / 2 ? 1 : -1) };
    })
    .filter(Boolean);
}
function csArShow(T, h) {
  if (!T || !T.g) return;
  T.g.classList.toggle("fgact", h === "fgact");
  T.g.classList.toggle("fgmv", h === "fgmv");
}
function csArena(W) {
  var Q = W.X.ar,
    A = Q.A,
    S,
    c0 = cells[Q.at].p,
    T0;
  CS.run.slice().forEach(function (x) {
    if (x.X.ar) csArEnd(x);
  });
  if (!A.fgl) A.fgl = A.svg.insertBefore(el("g", { "pointer-events": "none" }), A.dg);
  if (!fbCanvas()) return false;
  W.col = (deckById((cardById(W.fx.cid) || {}).deck) || {}).color;
  W.gh = [];
  W.rs = [Q.at];
  W.X.px = A.fcv.s * Q.q;
  csGold(W);
  try {
    S = csScene(W.fx, W.C, W.row, W.L[0].X, W.L[0].m, {});
  } catch (e) {
    CS.err = e;
    CS.held = CS.held.filter(function (h) {
      return h.w !== W;
    });
    return false;
  }
  S.map.show = S.map.cut = function () {};
  if (W.row.gr) S.C.gr = csArGround(S, Q);
  W.S = [S];
  CS.run.push(W);
  S.use.forEach(function (t) {
    if (t.T) {
      if (t.T.actA) t.T.actA.noA = true;
      if (t.T.actD) t.T.actD.noD = true;
      t.T.actA = t.T.actD = null;
      csArShow(t.T, "fgact");
    }
  });
  W.act = {
    ab: "cs",
    draw: function (c, ms) {
      var t = ms / gqK() / 1000;
      if (W.over || t > S.T) return false;
      /* a stack that falls or fights again belongs to the window */
      S.use.forEach(function (u) {
        if (u.T && !u.lost && (u.T.gone || u.T.actA || u.T.actD)) u.lost = 1;
      });
      c.translate(ARW / 2, 236 - 12 * Q.q);
      c.scale(Q.q, Q.q);
      c.translate(-c0[0], -c0[1]);
      try {
        csDraw(S, c, t);
      } catch (e) {
        CS.err = e;
        setTimeout(csFail, 0, W);
        return false;
      }
      return true;
    },
    done: function () {
      csArEnd(W);
    },
  };
  fbAdd(W.act);
  T0 = S.hit * 1000 * gqK();
  W.busy = Date.now() + T0 + 250;
  csSound(W, T0);
  W.tm = setTimeout(csHit, T0, W);
  CS.n++;
  CS.log.push("b:" + W.fx.cid + (S.v ? "#" + S.v : ""));
  return true;
}
function csArEnd(W) {
  if (W.over) return;
  (W.S[0].use || []).forEach(function (u) {
    if (u.T && !u.T.actA && !u.T.actD) csArShow(u.T, u.T.gone ? "fgmv" : "");
  });
  var A = W.X.ar.A;
  if (A.fcv && A.fq && !A.fq.length) A.fcv.cv.width = A.fcv.cv.width;
  csOver(W);
}
/* the ground of the space for a scene that lifts it: its own colour, with a soft edge */
function csArGround(S, Q) {
  var cv = document.createElement("canvas"),
    c = cv.getContext("2d"),
    p = cells[Q.at].p,
    k = ML.land ? ML.land.width / ML.box[2] : 0;
  cv.width = 220;
  cv.height = Math.max(1, Math.round((220 * S.B[3]) / S.B[2]));
  c.fillStyle = "#7a5a44";
  c.fillRect(0, 0, cv.width, cv.height);
  c.imageSmoothingEnabled = true;
  if (k) c.drawImage(ML.land, (p[0] - ML.box[0] - 3) * k, (p[1] - ML.box[1] - 3) * k, 6 * k, 6 * k, 0, 0, cv.width, cv.height);
  S.free = cv;
  return cv;
}
/* the next blow waits until the card has hit */
function csArBusy() {
  var t = 0;
  CS.run.forEach(function (W) {
    if (W.X.ar && W.busy) t = Math.max(t, W.busy - Date.now());
  });
  return t;
}
/* the window goes: its card ends with it */
function csArGone() {
  CS.run.slice().forEach(function (W) {
    if (W.X.ar && W.S && W.X.ar.A !== ARN) csArEnd(W);
  });
}
(function () {
  var k0 = arenaKill,
    c0 = arenaClose;
  arenaKill = function () {
    var r = k0.apply(this, arguments);
    csArGone();
    return r;
  };
  arenaClose = function () {
    var r = c0.apply(this, arguments);
    csArGone();
    return r;
  };
})();
(function () {
  var r0 = runAnims,
    tm = 0;
  runAnims = function () {
    var w = CS.run.length && !ABUSY && AQ.length ? csArBusy() : 0,
      q = w && AQ[0].anim && AQ[0].anim.ooc;
    /* the hits of the card itself are shown half a second after they are asked for */
    if (q) w -= 790;
    if (w > 20) {
      clearTimeout(tm);
      tm = setTimeout(runAnims, w);
      return;
    }
    return r0.apply(this, arguments);
  };
})();
