/* ===== Only one possible target (Request JF) =====
   While a card is being played, a step with exactly one choice is filled in. If nothing is left to choose after the card is picked, it
   plays at once (openFx in 280 calls fxAutoPlay). Steps that are really optional and "how many" steps are always asked.
   fxSt.noau = a play was refused, so nothing is filled in any more. */
/* optional only because their choices depend on another answer: with spaces to pick from they must be answered */
var FXAUREQ = { oa_en: 1, bt_tg: 1 };
function fxAutoFill() {
  if (!fxSt || fxSt.noau || !G) return;
  var id = fxSt.id,
    spec = specOf(id),
    P = fxSt.p,
    k = acting,
    did = false;
  /* one unit (or several exactly alike in one stack): the unit and its space are the same choice */
  if (spec.indexOf("usp") >= 0 && P.usp === undefined)
    spec.filter(isUK).forEach(function (q) {
      if (P[q] !== undefined && P[q] !== "") return;
      var us = fxOptsBase(k, q, id, P).map(function (x) {
          return unitById(x[0]);
        }),
        sig = {};
      if (!us.length || us.some(function (u) { return !u; })) return;
      us.forEach(function (u) {
        sig[unitSig(u, k)] = 1;
      });
      if (Object.keys(sig).length !== 1) return;
      P[q] = us[0].id;
      P.usp = us[0].at;
      did = true;
    });
  for (var i = 0; i < 12; i++) {
    var q = nextPick(spec, P);
    if (!q) break;
    if (OPTPK[q] && !FXAUREQ[q]) break;
    var op = fxOpts(k, q, id, P);
    if (op.length !== 1) break;
    P[q] = op[0][0];
    did = true;
    if (q === "tha" && cells[fxCell(P[q])] && cells[fxCell(P[q])].owner) P.pl = cells[fxCell(P[q])].owner;
  }
  /* steps that were skipped because they had no choices yet */
  Object.keys(FXAUREQ).forEach(function (q) {
    if (spec.indexOf(q) < 0 || P[q] !== "") return;
    var op = fxOpts(k, q, id, P);
    if (op.length !== 1) return;
    P[q] = op[0][0];
    did = true;
    if (fxSt.ak) delete fxSt.ak[q];
  });
  if (did) fxSt.pick = nextPick(spec, P);
}
/* is every step of the card answered (after renderFx has drawn it) */
function fxAutoReady() {
  if (!mobPickReady()) return false;
  var spec = specOf(fxSt.id),
    P = fxSt.p;
  return spec.every(function (q) {
    if (q === "oa_fs") return true; /* mobPickReady says no while there is Faith to spend */
    if (SPACEK.indexOf(q) >= 0) return true;
    return P[q] !== undefined && (P[q] !== "" || OPTPK[q]);
  });
}
function fxAutoPlay() {
  if (!fxSt || fxSt.noau || !fxAutoReady()) return;
  var s = fxSt,
    e = dcUse(dcCardEl(s.i, s.src), function () {
      return perform({ a: "playfx", i: s.i, p: s.p, src: s.src });
    });
  if (e) {
    fxCancel();
    bmsg = e;
    logs.unshift("⚠ " + e);
    render();
  } else {
    fxSt = null;
    renderFx();
  }
}
(function () {
  var r0 = renderFx;
  renderFx = function () {
    try {
      fxAutoFill();
    } catch (e) {}
    return r0.apply(this, arguments);
  };
})();
window.RealmAutoPick = { fill: fxAutoFill, ready: fxAutoReady, st: function () { return fxSt; } };
