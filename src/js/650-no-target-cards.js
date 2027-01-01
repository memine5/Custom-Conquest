/* ===== cards with no valid targets can't be started ===== */
function fxNoTgt(id, k) {
  try {
    if (!G || !FX[id]) return false;
    var spec = specOf(id);
    if (!spec || !spec.length) return false;
    var kind = spec[0];
    if ((SPACEK.indexOf(kind) < 0 && WNLIST.indexOf(kind) < 0) || OPTPK[kind]) return false;
    var o = fxOpts(k, kind, id, {});
    return Array.isArray(o) && !o.length;
  } catch (e) {
    return false;
  }
}
