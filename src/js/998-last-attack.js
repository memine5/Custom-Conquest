/* ===== Last attacks (Request KN) =====
   Attacks of a combat round happen at the same time in the rules, one after another on the screen. So a group can lose its last unit
   before its own attacks were shown. It then stays where it stood in the battle window, badly hurt (T.dying, ARN.dy), makes those
   attacks and falls. ARN.was = where every group of this battle stood: whoever still attacks and isn't there any more comes back to
   that place, never to the edge (only helpers from another space stand there, arVisitor in 905).
   LASTN = the stages of the running animation that are still to come (set by runAnims in 150). */
var LASTN = [],
  LA = { held: 0, fell: 0, back: 0, edge: 0 };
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
    T.g.insertBefore(figStill(T.g, T.fig, T.x, T.ft, T.dir), old);
    old.remove();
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
/* how a badly hurt figure holds itself during its attack: P = the pose of the healthy one */
function laPose(f, P, t) {
  var U = figKit().UNITART[f.id],
    k = U.ct ? 0 : U.bs ? 0.45 : 1;
  return Object.assign({}, P, {
    r: (P.r || 0) + k * (-7 + 2.5 * Math.sin(t * 9)),
    x: (P.x || 0) + k * 1.4 * Math.sin(t * 31),
    y: P.y || 0,
    sy: (P.sy || 1) * (1 - 0.05 * k),
    tn: 0.34,
  });
}
/* the same on a still picture (figArt) */
function laArt(f, s) {
  var U = figKit().UNITART[f.id],
    r = U.ct ? 0 : U.bs ? -4 : -9;
  return (
    '<filter id="lah" x="-.2" y="-.2" width="1.4" height="1.4"><feColorMatrix values=".62 .12 .06 0 .06 .08 .5 .06 0 0 .08 .1 .5 0 .01 0 0 0 1 0"/></filter><g filter="url(#lah)"><g transform="translate(0 42) rotate(' +
    r + ") scale(1 " + (r ? 0.95 : 1) + ') translate(0 -42)">' + s + "</g></g>"
  );
}
window.RealmLast = { st: LA, owes: laOwes, hold: laHold, fall: laFall, sweep: laSweep };
