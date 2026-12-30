/* ===== Cardboard copies and masks (Request KC, Enhanced visuals) =====
   With figures, an illusory copy is a painted cardboard cut-out for its owner (f.cut) and a disguised unit wears the mask of the unit the
   others see (f.mask); figOf sets both through disFlags, the art is docs/boss-art/disguise-art.js. Everyone else sees what they saw before:
   nothing about a copy or a disguise that still holds is sent to them (disCut).
   disPop / disGone = a copy is found out: everyone sees the cardboard, it tips over and is gone in purple smoke (entries of G.ilpf).
   disDrop = a disguise ends: the mask falls off (entries G.ilmk from disNote; the end of Smoke and Mirrors and seeing through a disguise
   are noticed by each screen itself, disWatch). */
var DIS = { n: 0, drops: 0, seen: {}, was: null, wait: [], tm: 0 },
  DISP = 1.05,
  DISMOVE = {
    /* cardboard slides along stiffly and wobbles a little */
    at: function (m) {
      var s = Math.sin(m.t * 15);
      return { r: 5 * s * m.g + 5 * m.b - 4 * m.o, y: -2.5 * Math.abs(s) * m.g };
    },
    fx: function () {},
  };
function disOn() {
  return enhanced() && figCan();
}
/* the last three signs of an entry are its own, before them the time it was made */
function disAge(p) {
  return Date.now() - parseInt(String(p.t).slice(0, -3), 36);
}
function disFlags(f, u, d) {
  if (!isSeat(u.owner) || u.owner !== acting || BOSSDEFS[d] || ilSmoke(acting)) return;
  if (u.ph) f.cut = 1;
  var as = G.fx && G.fx.ilsmk && G.fx.ilsmk[acting] === G.turn ? ilRandDef(u) : u.gl;
  if (as && as !== d && figKit().UNITART[as]) f.mask = as;
}
/* what this screen saw of a copy that is gone: f = its figure, cf = the same as cardboard, key = its stack on the map */
function disSeen(x) {
  var u = { id: 0, def: x.d, owner: x.o, ph: 1, lid: x.i, gl: x.gl || undefined },
    own = x.o === acting,
    look = ilLook(u, acting),
    d = look || x.d,
    f = figOf(u, x.o, d);
  if (!f) return null;
  return {
    f: f,
    cf: f.cut ? f : Object.assign({}, f, { cut: 1 }),
    own: !!f.cut,
    key: x.o + "|" + d + (own && !look ? "~ph" + (x.gl ? "~g" + x.gl : "") : ""),
  };
}
/* copies of one look are one group */
function disKinds(us) {
  var by = {},
    out = [];
  us.forEach(function (x) {
    var q = disSeen(x);
    if (!q) return;
    if (by[q.key]) return by[q.key].n++;
    q.n = 1;
    out.push((by[q.key] = q));
  });
  return out;
}
function disBlind(at, o) {
  return fogged(at) || (G.hideUnits && o !== acting && losVisFor(acting)[at] === undefined);
}
/* one cardboard copy: v = seconds, own = its owner knew, for the others it turns round first */
function disTip(c, q, x, y, z, flip, v) {
  var K = figKit(),
    seg = K.KIT.seg,
    t0 = q.own ? 0 : 0.26,
    tn = q.own ? 1 : Math.max(0.07, Math.abs(Math.cos(seg(v, 0, t0) * 3.1416))),
    w = seg(v, t0, t0 + 0.34),
    u = seg(v, t0 + 0.34, DISP - 0.13),
    r = 7 * Math.sin(w * 9.42) * (1 - w * 0.4) + 86 * u * u + (v > DISP - 0.13 ? -5 * Math.sin(seg(v, DISP - 0.13, DISP) * 3.14) : 0),
    a = 1 - seg(v, DISP, DISP + 0.13),
    real = !q.own && v < t0 / 2,
    s = flip ? -1 : 1;
  if (a > 0) figDraw(c, real ? q.f : q.cf, { r: r, sx: tn }, [x, y, z, z], flip, 0, a);
  K.vbsmoke(c, v - DISP + 0.03, x + s * 26 * z, y - 12 * z, 46 * z);
}
/* q.n copies at x, y: three are drawn at most, side by side */
function disTips(c, q, x, y, z, flip, v) {
  var n = Math.min(3, q.n);
  for (var i = 0; i < n; i++) disTip(c, q, x + (i - (n - 1) / 2) * 30 * z, y + (i % 2 ? 4 : 0) * z, z, flip, v - i * 0.05);
}
var DISLEN = (DISP + 0.75) * 1000;
/* where a stack stands or last stood on the map: [x, foot, size, looks left] */
function disPlace(at, q) {
  var k = at + "|" + q.key,
    t = tokG && tokG.querySelector('[data-tok="' + k + '"]'),
    p = FMV.pos[k],
    z = (t && t.__fig ? t.__fig.z : q.f.z * (mobOn() ? 1.25 : 1)) || 0.25,
    c = cells[at].p;
  if (t && t.__fig) return [+t.getAttribute("data-x"), +t.getAttribute("data-ft"), z, t.__fdir < 0];
  if (t) return [+t.getAttribute("data-x"), +t.getAttribute("data-y") + 20 * z, z, false];
  if (p && p[2] > performance.now() - 60000) return [p[0], p[1], z, FIG.dir[k] < 0];
  return [c[0], c[1] + 27, z, false];
}
function disMap(at, kinds, places) {
  var n = 0;
  kinds.forEach(function (q, i) {
    if (disBlind(at, +q.key.split("|")[0]) || abBusy() >= fmCap()) return;
    var p = places[i];
    n++;
    DIS.n++;
    fmStart({
      y: p[1] + 1,
      dur: DISLEN,
      draw: function (c, ms) {
        disTips(c, q, p[0], p[1], p[2], p[3], ms / 1000);
      },
    });
  });
  return n;
}
/* ---- the copies of a battle, before the first dice ---- */
/* they stand in the window like all others until then (from arGroups): their owner sees them apart, for everyone else they are part of the group */
function disPend(at) {
  if (!disOn() || !G) return [];
  var out = [];
  (G.ilpf || []).forEach(function (p) {
    if (p.bt && p.us && p.at === at && (ILTMP[p.t] || (!ILPF[p.t] && disAge(p) < 8000))) out = out.concat(p.us);
  });
  return out;
}
function disGroups(at, by, mk2) {
  disPend(at).forEach(function (x) {
    var u = { id: 0, def: x.d, owner: x.o, at: at, hp: x.hp, ph: 1, lid: x.i, gl: x.gl || undefined },
      own = x.o === acting && !ilSmoke(acting),
      key = own ? x.d + "~ph" + (x.gl ? "~g" + x.gl : "") : x.d,
      e = mk2(x.o, key, u);
    if (!e.n) e.dis = u;
    e.n++;
    e.c++;
    e.h += x.hp;
    e.m += x.hp;
    e.pm = Math.max(e.pm, x.hp);
    e.xc = (e.xc || 0) + 1;
    e.xh = (e.xh || 0) + x.hp;
  });
}
/* the moment they are found out (from ilPuffWatch): true = shown here */
function disPop(p, key) {
  if (!disOn()) return false;
  var kinds = disKinds(p.us),
    A = ARN && ARN.at === p.at && fbOn() ? ARN : null,
    places;
  if (A) {
    Object.keys(A.tok).forEach(function (k) {
      var T = A.tok[k],
        e = T.e,
        f = T.fig,
        q;
      if (!e.xc || !f) return;
      q = { n: e.xc, own: !!f.cut, f: f, cf: f.cut ? f : Object.assign({}, f, { cut: 1 }) };
      e.n -= e.xc;
      e.c -= e.xc;
      e.h = T.hv.h = Math.max(0, T.hv.h - e.xh);
      e.m = T.hv.m = Math.max(0, T.hv.m - e.xh);
      e.xc = e.xh = 0;
      if (e.n < 1) {
        T.g.remove();
        delete A.tok[k];
        A.list = A.list.filter(function (o) {
          return o !== e;
        });
      } else {
        if (T.hv.c !== undefined) T.hv.c = e.c;
        arLabel(T);
      }
      DIS.n++;
      var x = T.x - (e.n ? T.dir * 30 * f.z : 0),
        y = T.ft + (e.n ? 5 * f.z : 0);
      fbAdd({
        draw: function (c, ms) {
          disTips(c, q, x, y, f.z, T.dir < 0, ms / 1000);
          return ms < DISLEN;
        },
      });
    });
  } else
    places = kinds.map(function (q) {
      return disPlace(p.at, q);
    });
  delete ILTMP[key];
  if (!A && fmCan()) disMap(p.at, kinds, places);
  try {
    drawTokens();
  } catch (e) {}
  return true;
}
/* a copy hit outside a battle, or one that fades at the end of the turn */
function disGone(p) {
  if (!disOn() || !fmCan()) return false;
  var kinds = disKinds(p.us);
  if (!kinds.length) return false;
  disMap(
    p.at,
    kinds,
    kinds.map(function (q) {
      return disPlace(p.at, q);
    }),
  );
  return true;
}
/* ---- masks that fall ---- */
/* the rules say: this disguise ends now (called before it is taken away) */
function disNote(u) {
  if (!u || !u.gl || u.dead || !G) return;
  G.ilmk = (G.ilmk || []).concat({ t: Date.now().toString(36) + Math.random().toString(36).slice(2, 5).padEnd(3, "0"), at: u.at, i: u.id, o: u.owner, d: u.def, gl: u.gl }).slice(-8);
}
/* m = the mask alone, on its figure at x, y */
function disFall(c, m, x, y, z, flip, v) {
  var K = figKit(),
    seg = K.KIT.seg,
    h = K.VBHEAD[m.id] || [0, -28, 0.9],
    gr = 30 - h[1],
    u = seg(v, 0.42, 0.86),
    b = seg(v, 0.86, 1.04),
    a = 1 - seg(v, 1.06, 1.2),
    dx = 16 * u + 5 * b;
  if (a > 0)
    figDraw(
      c,
      m,
      { k: { "k-mask": [5 * Math.sin(seg(v, 0.12, 0.42) * 12.6) + 74 * u + 12 * b, h[0], h[1], dx, gr * u * u - 9 * Math.sin(b * 3.14), 1, 1, a] } },
      [x, y, z, z],
      flip,
      0,
    );
  K.vbsmoke(c, v - 1.02, x + (flip ? -1 : 1) * (h[0] + dx) * z, y - 10 * z, 30 * z);
}
var DISFALL = 1650;
function disMask(f, as) {
  return figKit().UNITART[as] ? Object.assign({}, f, { mask: as, only: 1, cut: 0 }) : null;
}
/* on the map, at the token of the stack */
function disDrop(t, as) {
  var f = t && t.__fig,
    m = f && disMask(f, as),
    x,
    y,
    fl;
  if (!m || !fmCan() || abBusy() >= fmCap()) return false;
  x = +t.getAttribute("data-x");
  y = +t.getAttribute("data-ft");
  fl = t.__fdir < 0;
  DIS.drops++;
  fmStart({
    y: y + 2,
    dur: DISFALL,
    draw: function (c, ms) {
      disFall(c, m, x, y, f.z, fl, ms / 1000);
    },
  });
  return true;
}
/* entries wait while a battle is being played: in its window the mask falls there, else on the map afterwards */
function disRun() {
  DIS.tm = 0;
  if (!disOn()) return void (DIS.wait = []);
  DIS.wait = DIS.wait.filter(function (e) {
    if (disAge(e) > 15000) return false;
    var T = ARN && ARN.at === e.at && fbOn() && ARN.tok[e.o + "|" + e.d],
      u,
      d,
      m;
    if (T && T.fig) {
      if ((m = disMask(T.fig, e.gl))) {
        DIS.drops++;
        fbAdd({
          draw: function (c, ms) {
            disFall(c, m, T.x, T.ft, T.fig.z, T.dir < 0, ms / 1000);
            return ms < DISFALL && T.g.isConnected;
          },
        });
      }
      return false;
    }
    if (arBusy()) return true;
    u = unitById(e.i);
    if (!u || u.dead || hidU(u) || fogged(u.at)) return false;
    d = ilView(u, acting) || u.def;
    disDrop(tokG.querySelector('[data-tok="' + u.at + "|" + u.owner + "|" + d + '"]'), e.gl);
    return false;
  });
  if (DIS.wait.length) DIS.tm = setTimeout(disRun, 250);
}
/* what each screen notices by itself: Smoke and Mirrors is over, or it now sees through disguises */
function disWatch() {
  if (!G || !G.units) return;
  (G.ilmk || []).forEach(function (e) {
    if (DIS.seen[e.t]) return;
    DIS.seen[e.t] = 1;
    if (disOn()) DIS.wait.push(e);
  });
  if (DIS.wait.length && !DIS.tm) DIS.tm = setTimeout(disRun, 60);
  var rv = rvAll(acting),
    me = !!(G.fx && G.fx.ilsmk && G.fx.ilsmk[acting] === G.turn),
    now = { a: acting, t: G.turn, rv: rv, sm: me ? 1 : !rv && ilSmoke(acting) ? 2 : 0 },
    p = DIS.was,
    sm;
  DIS.was = now;
  if (!p || p.a !== now.a || now.t < p.t || now.t > p.t + 1 || !disOn() || !tokG) return;
  sm = p.sm && !now.sm ? p.sm : 0;
  if (!sm && !(rv && !p.rv)) return;
  var done = {};
  G.units.forEach(function (u) {
    if (u.dead || u.cd || u.on || neut(u) || u.dice || (sm === 1 && u.owner !== acting) || hidU(u) || fogged(u.at)) return;
    var as = sm ? ilRandDef(u, p.t) : u.owner !== acting ? u.glr || u.gl : null,
      k = u.at + "|" + u.owner + "|" + (ilView(u, acting) || u.def);
    if (!as || done[k]) return;
    done[k] = 1;
    disDrop(tokG.querySelector('[data-tok="' + k + '"]'), as);
  });
}
/* a slide is found by the name of its token, and the token of a copy, a disguised or an equipped unit has the look in its name */
startGlides = ilSwap(startGlides);
(function () {
  var r0 = render;
  render = function () {
    r0.apply(this, arguments);
    try {
      disWatch();
    } catch (e) {
      DIS.err = e;
    }
  };
})();
/* ---- online: what other players may know ---- */
function disCut(g, seat) {
  if (g.ilpf)
    g.ilpf = g.ilpf.map(function (p) {
      return !p.us
        ? p
        : Object.assign({}, p, {
            us: p.us.map(function (x) {
              if (x.o === seat) return x;
              /* the copy of a disguised unit stays in its disguise: the real one may still wear it */
              return { d: ilLook({ id: x.i, def: x.d, owner: x.o, gl: x.gl }, seat) || x.d, o: x.o, hp: x.hp, i: x.i };
            }),
          });
    });
  if (g.ilmk)
    g.ilmk = g.ilmk.filter(function (e) {
      var u = unitById(e.i);
      return e.o === seat || !u || !mrkAs(seat, function () {
        return hidU(u);
      });
    });
  if (rvAll(seat))
    (g.units || []).forEach(function (u) {
      var lu = u.owner !== seat && unitById(u.id);
      if (lu && lu.gl && lu.owner !== seat) u.glr = lu.gl;
    });
}
window.RealmDisguise = { st: DIS, flags: disFlags, seen: disSeen, pend: disPend, cut: disCut, watch: disWatch, run: disRun, note: disNote, tip: disTips, fall: disFall, mask: disMask };
