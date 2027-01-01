/* ===== Last attacks (Request KN) =====
   Attacks of a combat round happen at the same time in the rules, one after another on the screen. So a group can lose its last unit
   before its own attacks were shown. It then stays where it stood in the battle window, bent and swaying (T.dying, ARN.dy), and makes
   those attacks. The very last one (laLast) is the unit's last attack (LAST in docs/boss-art/last-*.js, played by fbAttack), which uses it
   up: T.spent, nothing falls over afterwards. Hits only: a group that hit nothing just falls. ARN.was = where every group of this battle stood: whoever still attacks and isn't there any more comes back to
   that place, never to the edge (only helpers from another space stand there, arVisitor in 905).
   LASTN = the stages of the running animation that are still to come (set by runAnims in 150). */
var LASTN = [],
  /* log = the latest attacks for tests: [who, was it the last one, whom, was it dying, ms until the hit] */
  LA = { held: 0, fell: 0, back: 0, edge: 0, log: [] };
function laHit(k, h) {
  return h.abl
    ? h.hs.some(function (x) {
        return laHit(k, x);
      })
    : !h.ic && !h.ph && !h.miss && h.ao + "|" + h.ad + (k.indexOf("#") > 0 && h.au ? "#" + h.au : "") === k;
}
function laIn(k, st) {
  return (st || []).some(function (s) {
    return (s.h || []).some(function (h) {
      return laHit(k, h);
    });
  });
}
/* does this group (key of its token) still have attacks to show in this battle? */
function laOwes(k) {
  if (!ARN) return false;
  if (OUTLEFT[k] > 0 || laIn(k, LASTN)) return true;
  var at = ARN.at,
    b = bAt(at),
    S = b && !b.done && b.rs,
    Q = S && S.q,
    e = (ARN.dy || {})[k];
  if (
    AQ.some(function (q) {
      return q.at === at && q.anim && !q.anim.ooc && laIn(k, q.anim.st && q.anim.st.length ? q.anim.st : [q.anim]);
    })
  )
    return true;
  /* hits that still wait for a player to pick their target */
  if (
    Q &&
    Q.rolls.slice(Q.i).some(function (r) {
      return r.hit && r.uc && r.uc.owner + "|" + r.uc.def + (k.indexOf("#") > 0 ? "#" + r.id : "") === k;
    })
  )
    return true;
  /* a dying Wizard with the Deathcurse throws it after the round's other attacks */
  try {
    return !!(S && e && e.d === "wizard" && tU({ owner: e.o, def: e.d }, "wizadj"));
  } catch (x) {
    return false;
  }
}
/* is the attack it starts now the last one it owes? Then its last attack plays */
function laLast(T) {
  if (!T.dying || !T.fig || T.fig.cut || !(fxLevel() > 0) || !figKit().LAST[T.fig.id]) return false;
  var k = T.e.k,
    n = OUTLEFT[k];
  OUTLEFT[k] = (n || 1) - 1;
  try {
    return !laOwes(k);
  } finally {
    OUTLEFT[k] = n;
  }
}
/* an ability scene in place of the attacks of a dying group: it makes them one by one instead, so that its last attack can come */
function laSkip(e) {
  if (!fbOn() || !figCan()) return false;
  var k = e.o + "|" + e.d + (e.u ? "#" + e.u : ""),
    d = ARN.dy || {};
  return !!(d[k] || d[e.o + "|" + e.d] || (!abKeyT(e.o, e.d, e.u) && (ARN.was || {})[k]));
}
/* its last unit is gone, its attacks are not */
function laHold(T) {
  if (!ARN || T.dying) return;
  T.dying = true;
  LA.held++;
  (ARN.dy = ARN.dy || {})[T.e.k] = T.e;
  laLook(T);
}
function laLook(T) {
  T.g.classList.add("ardying");
  T.lbl.textContent = T.hpl.textContent = "";
  if (!T.fig) return;
  var old = T.g.querySelector(".fgimg");
  T.fig.hurt = 1;
  if (old) {
    var g = el("g", { class: "fgimg" }, T.g);
    T.g.insertBefore(g, old);
    figStill(g, T.fig, T.x, T.ft, T.dir);
    old.remove();
    /* it sways on its feet (one picture that turns a little); a castle stands still */
    if (!figKit().UNITART[T.fig.id].ct && !reduceMo() && g.animate) {
      var to = function (a) {
        return { transform: "translate(" + T.x + "px," + T.ft + "px) rotate(" + a + "deg) translate(" + -T.x + "px," + -T.ft + "px)" };
      };
      T.sway = g.animate([to(-2.2), to(2.2)], { duration: 900, direction: "alternate", iterations: 40, easing: "ease-in-out", delay: -450 });
    }
  }
}
function laFall(k, sp) {
  var T = ARN && ARN.tok[k];
  if (ARN && ARN.dy) delete ARN.dy[k];
  if (!T) return false;
  LA.fell++;
  arDie(T, sp || 1);
  return true;
}
/* groups whose attacks never came (nobody left to hit) fall too; answers how many */
function laSweep(sp) {
  var n = 0;
  if (ARN && ARN.dy)
    Object.keys(ARN.dy).forEach(function (k) {
      if (!laOwes(k) && laFall(k, sp)) n++;
    });
  return n;
}
/* how a dying figure holds itself during an attack that is not its last one: P = the pose of the healthy one */
function laPose(f, P, t) {
  var U = figKit().UNITART[f.id],
    k = U.ct ? 0 : U.bs ? 0.45 : 1;
  return Object.assign({}, P, {
    r: (P.r || 0) + k * (-7 + 2.5 * Math.sin(t * 9)),
    x: (P.x || 0) + k * 1.4 * Math.sin(t * 31),
    y: P.y || 0,
    sy: (P.sy || 1) * (1 - 0.05 * k),
  });
}
/* the same on a still picture (figArt) */
function laArt(f, s) {
  var U = figKit().UNITART[f.id],
    r = U.ct ? 0 : U.bs ? -4 : -9;
  return (
    '<g transform="translate(0 42) rotate(' + r + ") scale(1 " + (r ? 0.95 : 1) + ') translate(0 -42)">' + s + "</g>"
  );
}
window.RealmLast = { st: LA, owes: laOwes, last: laLast, hold: laHold, fall: laFall, sweep: laSweep };
