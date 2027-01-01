/* ===== New card effects that come later than the card (Request KJ) =====
   Blaze of Glory explodes when Combat starts, a Smoke Bomb bursts a turn later, a group under Shadow Step comes out of the ground where it arrives.
   The host notes each in G.fx.csl {id, cid, at, k, to, cs, h}, every screen plays it once (csLater). Fire that hits units on their way (Wall of Fire,
   Firestorm, Scorched Earth) stays a quick hit (998-quick-hits); only its picture is the new one (csFire). */
var CSLSEEN = -1,
  CSLG = null;
function csNote(cid, k, at, x) {
  var f = ensureFx(),
    e = Object.assign({ id: G.nid++, tn: G.turn, cid: cid, k: k, at: at }, x || {});
  f.csl = (f.csl || []).slice(-9);
  f.csl.push(e);
  return e;
}
/* the hits since then wait for the scene of this entry */
function csNoteHits(e, a) {
  ((G.oa && G.oa.ev) || []).forEach(function (x) {
    if (x.n > a.n && !x.cf) x.cf = "l" + e.id;
  });
  return e;
}
/* the answer of a game against another player (Illusion) is told when its scene shows it */
function csIlWait(r) {
  if (!r.cs || !csCan()) return false;
  var W = CS.run.filter(function (w) {
    return w.fx.t === "l" + r.cs;
  })[0];
  if (W) return !W.hitOn;
  return CSLSEEN < r.cs && !!csLaterOf("l" + r.cs) && Date.now() - parseInt(r.t.slice(0, -3), 36) < 3000;
}
/* a card played in secret: only its player sees the scene, nobody else gets the entry (own) */
var CSSECRET = ["illusion-stunt-double", "illusion-sleight-of-hand", "momentum-bullet-time", "smoke-jumpscare"];
function csSecret(k, cid, q, cs) {
  if (cid === "illusion-encore" && ilLastOf(k) && CSSECRET.indexOf(ilLastOf(k)) >= 0) cid = ilLastOf(k);
  if (CSSECRET.indexOf(cid) < 0) return;
  var u = unitById(q.il_u),
    at = u ? u.at : q.sm_own !== undefined ? +q.sm_own : homeIdx(k);
  if (cells[at]) csNote(cid, k, at, { own: k, q: Object.assign({}, q), cs: cs });
}
/* an entry as a play of its card */
function csLaterFx(e) {
  if (!e || (e.h && e.h.indexOf(acting) >= 0) || (e.own && e.own !== acting)) return null;
  return { t: "l" + e.id, cid: e.cid, k: e.k, at: [e.at], q: e.q || {}, x: Object.assign({ to: e.to }, e.x), cs: e.cs || csNone(), trig: 1 };
}
function csLaterOf(t) {
  return ((G.fx && G.fx.csl) || []).filter(function (e) {
    return "l" + e.id === t;
  })[0];
}
function csLater() {
  if (!G) return;
  if (G !== CSLG) {
    CSLG = G;
    if (fxNewGame()) CSLSEEN = -1;
  }
  var L = (G.fx && G.fx.csl) || [],
    first = CSLSEEN < 0;
  if (first) CSLSEEN = 0;
  L.forEach(function (e) {
    if (e.id <= CSLSEEN) return;
    CSLSEEN = e.id;
    if (first || !cardScenes()) return;
    if (e.af && arBusy() && ARN) return void csAfter(e, 0);
    var f = csLaterFx(e);
    if (f) csPlay(f);
  });
}
/* a card that waited in secret works now, in the middle of a round */
function csOathDone(cid, k, at) {
  if (NET.role !== "guest" && !SIMQUIET && !(CW && CW.dry)) csNote(cid, k, at, { af: 1 });
}
/* one that belongs to a blow of the battle comes when the window has shown that blow */
function csAfter(e, i) {
  setTimeout(
    function () {
      if (!G || !csLaterOf("l" + e.id)) return;
      if (i < 60 && (ABUSY || AQ.length)) return csAfter(e, i + 1);
      try {
        csPlay(csLaterFx(e));
      } catch (x) {
        CS.err = x;
      }
    },
    i ? 200 : 700,
  );
}
/* smoke that the scene of a Smoke Bomb brings right now */
function csBombed(n) {
  return ((G && G.fx && G.fx.csl) || []).some(function (e) {
    return e.cid === "smoke-smoke-bomb" && e.tn === G.turn && cells[e.at].nb.indexOf(n) >= 0 && csShows(csLaterFx(e));
  });
}
/* where a card that is countered was played (nothing for a secret one): the counter happens there */
function ctrAt(cid, pk) {
  var c = G.cfx && G.cfx.cid === cid && G.cfx.k === pk && !secretCard(cid) ? G.cfx.at || [] : [],
    h = homeIdx(pk);
  return c.length ? c.slice(0, 1) : h >= 0 ? [h] : [];
}
/* the picture of a quick fire: only the flames of the scene, its hit on the hit of the units */
function csFire(n) {
  if (!csCan() || !cells[n] || fogged(n) || CS.run.length + (CS.fires || 0) >= csCap() + 1) return 0;
  var e = ((G.oa && G.oa.ev) || []).filter(function (x) {
      return x.q === "fire" && x.at === n;
    }).pop(),
    l = String((e && e.lab) || ""),
    cid = /Wall/.test(l) ? "spark-wall-of-fire" : /storm/i.test(l) ? "spark-firestorm" : /corch/.test(l) ? "spark-scorched-earth" : "",
    C = cid && csCard(cid),
    w,
    fx,
    X,
    m,
    S;
  if (!C) return 0;
  if (cid === "spark-wall-of-fire")
    w = ((G.fx && G.fx.wall) || []).filter(function (w) {
      return w.a === n || w.b === n;
    })[0];
  fx = { t: "f", cid: cid, k: w ? w.o : acting, at: [n], q: {}, x: {}, trig: 1 };
  X = csX(fx);
  X.v = 1;
  X.px = fmPx();
  m = w ? { 40: n, 39: n, 27: w.a === n ? w.b : w.a } : { 28: n };
  S = csScene(fx, C, { mir: 0 }, X, m, {});
  S.role = [];
  S.use = [];
  S.map.show = S.map.cut = function () {};
  var t0 = S.hit - QKHIT / 1000;
  CS.fires = (CS.fires || 0) + 1;
  fmStart({
    y: cells[n].p[1] + 30,
    dur: (S.T - t0) * 1000,
    hold: 1,
    draw: function (c, ms) {
      csDraw(S, c, t0 + ms / 1000);
    },
    done: function () {
      CS.fires--;
    },
  });
  return QKHIT;
}
(function () {
  var b0 = spBlaze,
    z0 = bzPlay,
    k0 = smkTick,
    m0 = doMove,
    s0 = snapshot,
    d0 = drawTokens,
    q0 = qkDraw,
    p0 = fxTeleport,
    host = function () {
      return NET.role !== "guest" && !SIMQUIET && !(CW && CW.dry);
    };
  /* Lay on Hands, Smite, Revivify: a scene for every unit that is picked */
  ["oalay", "oasmite", "oarev"].forEach(function (kd) {
    var c0 = CHCRUN[kd],
      cid = { oalay: "oath-lay-on-hands", oasmite: "oath-smite", oarev: "oath-revivify" }[kd];
    CHCRUN[kd] = function (k, o) {
      if (!host()) return c0.apply(this, arguments);
      var pk = oaSt(k).pk,
        u = o && unitById(o.v),
        d = kd === "oarev" && oaDead(k).filter(function (x) { return x.i === o.v; })[0],
        a = csLook(),
        z = d || u,
        p = pk && pk.x,
        r;
      z = z && { at: z.at, d: z.def };
      r = c0.apply(this, arguments);
      if (z && pk) csNoteHits(csNote(cid, k, z.at, { cs: csFacts(a), x: { d: z.d, p: p } }), a);
      return r;
    };
  });
  spBlaze = function () {
    if (!host()) return b0.apply(this, arguments);
    var a = csLook(),
      ids = ((G.fx && G.fx.bzq) || []).map(function (q) { return q.id; }),
      W = {};
    G.units.forEach(function (u) {
      if (!u.dead && hasSt(u, "Primed")) W[u.at] = u.owner;
    });
    var r = b0.apply(this, arguments);
    try {
      var N = ((G.fx && G.fx.bzq) || []).filter(function (q) { return ids.indexOf(q.id) < 0; });
      N.forEach(function (q, i) {
        var e = csNote("spark-blaze-of-glory", W[q.at], q.at, { cs: i ? csNone() : csFacts(a) });
        q.cs = e.id;
        G.oa.ev.forEach(function (x) {
          if (x.n > a.n && !x.cf && x.at === q.at) x.cf = "l" + e.id;
        });
      });
      if (N.length === 1)
        G.oa.ev.forEach(function (x) {
          if (x.n > a.n && !x.cf) x.cf = "l" + N[0].cs;
        });
    } catch (e) {
      CS.err = e;
    }
    return r;
  };
  bzPlay = function (n) {
    var q = ((G.fx && G.fx.bzq) || []).filter(function (q) { return q.at === n; }).pop(),
      e = q && q.cs && csLaterOf("l" + q.cs);
    if (e && csShows(csLaterFx(e))) return;
    return z0.apply(this, arguments);
  };
  smkTick = function () {
    var s = host() && G && G.fx && G.fx.smoke,
      L = [];
    if (s)
      Object.keys(s).forEach(function (n) {
        if (s[n].bomb !== undefined && !s[n].spd) L.push(n);
      });
    var r = k0.apply(this, arguments);
    if (L.length) {
      s = G.fx.smoke || {};
      L.slice(0, 3).forEach(function (n) {
        if (s[n] && s[n].spd) csNote("smoke-smoke-bomb", s[n].o, +n);
      });
    }
    return r;
  };
  doMove = function (n, sl, seat) {
    var u = host() && Array.isArray(sl) ? sl.filter(function (u) { return u && u.stp && !u.dead; })[0] : null,
      from = u && u.at,
      h = u && csHidFrom(u),
      r = m0.apply(this, arguments);
    if (u && !r && u.at !== from && !u.dead) csNote("smoke-shadow-step", u.owner, u.at, { to: from, h: h.concat(csHidFrom(u)) });
    return r;
  };
  snapshot = function (k) {
    var o = s0.apply(this, arguments);
    try {
      var f = o && o.G && o.G !== G && o.G.fx;
      if (f && f.csl)
        o.G.fx = Object.assign({}, f, {
          csl: f.csl
            .filter(function (e) {
              return (!e.h || e.h.indexOf(k) < 0) && (!e.own || e.own === k);
            })
            .map(function (e) {
              return Object.assign({}, e, { h: undefined, cs: e.cs && csFor(e.cs, k) });
            }),
        });
    } catch (e) {}
    return o;
  };
  drawTokens = function () {
    var r = d0.apply(this, arguments);
    try {
      csLater();
    } catch (e) {
      CS.err = e;
    }
    return r;
  };
  qkDraw = function (n, b, hit) {
    var t = 0;
    if (hit && b.q === "fire")
      try {
        t = csFire(n);
      } catch (e) {
        CS.err = e;
      }
    return t || q0.apply(this, arguments);
  };
  fxTeleport = function (a, b) {
    if (
      CS.run.some(function (W) {
        return W.fx.cid === "smoke-shadow-step" && W.fx.trig && W.fx.at[0] === b;
      })
    )
      return;
    return p0.apply(this, arguments);
  };
})();
