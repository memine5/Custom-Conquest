/* ===== Draw-time memory (performance pass) =====
   One redraw asks "is this unit hidden?" and "which statuses does it show?" many times for every unit, and each answer looks
   through all the units. While a draw runs (render, drawTokens) the answers are kept per unit and thrown away when it ends, so
   the rules never see a remembered answer. The key holds everything that changes in the middle of a draw: Illusion disguises
   swap a unit's type and some panels switch the viewer. RealmPerfCache.check = true compares every answer with a fresh one. */
var PCACHE = { on: 0, hid: new Map(), see: new Map(), st: new Map(), check: false, bad: [], hits: 0, off: false };
function pcClear() {
  PCACHE.hid.clear();
  PCACHE.see.clear();
  PCACHE.st.clear();
  PCACHE.arch = null;
}
function pcScope(fn) {
  return function () {
    if (!PCACHE.on) pcClear();
    PCACHE.on++;
    try {
      return fn.apply(this, arguments);
    } finally {
      if (!--PCACHE.on) pcClear();
    }
  };
}
function pcMemo(map, name, fn) {
  return function (u) {
    if (!PCACHE.on || PCACHE.off || !u || arguments.length > 1) return fn.apply(this, arguments);
    var e = map.get(u);
    if (e && e.d === u.def && e.o === u.owner && e.at === u.at && e.v === acting && e.h === u.hid && e.x === u.dead && e.g === G) {
      PCACHE.hits++;
      if (PCACHE.check) {
        var f = fn.apply(this, arguments);
        if (JSON.stringify(f) !== JSON.stringify(e.r)) PCACHE.bad.push(name + " " + u.def + " " + JSON.stringify(e.r) + " > " + JSON.stringify(f));
        return f;
      }
      return e.r;
    }
    var r = fn.apply(this, arguments);
    map.set(u, { d: u.def, o: u.owner, at: u.at, v: acting, h: u.hid, x: u.dead, g: G, r: r });
    return r;
  };
}
/* def(): straight to the roster entry when its place is known (bosses, goblins and disguises never get a place, so they still
   go through the modules that add them) */
(function () {
  var d0 = def;
  def = function (id) {
    var i = DEFIX[id];
    if (i !== undefined) {
      var u = roster()[i];
      if (u && u.id === id) return u;
    }
    return d0.apply(this, arguments);
  };
})();
/* the list of Archmages is asked for once per unit (Warded): build it once per draw */
(function () {
  var a0 = archmages;
  archmages = function (k) {
    if (!PCACHE.on || PCACHE.off || k) return a0.apply(this, arguments);
    if (!PCACHE.arch) PCACHE.arch = a0();
    return PCACHE.arch;
  };
})();
autoHid = pcMemo(PCACHE.hid, "autoHid", autoHid);
hidU = pcMemo(PCACHE.see, "hidU", hidU);
statusInfo = pcMemo(PCACHE.st, "statusInfo", statusInfo);
render = pcScope(render);
drawTokens = pcScope(drawTokens);
window.RealmPerfCache = PCACHE;
