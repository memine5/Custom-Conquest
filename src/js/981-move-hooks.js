/* ===== Moves and units sounds (request CE): the hooks =====
   One render wrapper with its own memory (move batches, ships boarded, space owners) plus small wrappers on perform and select.
   Gated by the "move" kind in Settings, everyone hears them, they also play with reduced motion. The first look at a game is silent and a
   new game object (a guest gets one with every update) is only a new game when fxNewGame says so. */
var MV981 = { g: null, ok: false, seq: 0, on: {}, own: {} };
function mvOk() {
  return sndOk("move");
}
function mvPlay() {
  try {
    if (mvOk()) mvSound.apply(null, arguments);
  } catch (e) {}
}
function mv981Snap() {
  var s = { seq: G.mvseq || 0, on: {}, own: {} };
  G.units.forEach(function (u) {
    if (!u.dead) s.on[u.id] = u.on || 0;
  });
  cells.forEach(function (c, n) {
    if (!c.sea) s.own[n] = c.owner || 0;
  });
  return s;
}
function mv981Check() {
  if (!G || !G.units || !cells.length) return;
  if (G !== MV981.g) {
    MV981.g = G;
    if (fxNewGame()) MV981.ok = false;
  }
  var s = mv981Snap(),
    o = MV981,
    held = false;
  if (o.ok && mvOk()) {
    if (s.seq > o.seq) {
      var kind = "",
        boarded = false;
      G.units.forEach(function (u) {
        var m = u.mv;
        if (!m || m.s <= o.seq || u.dead) return;
        if (!ctl(u.owner) && fogged(u.at)) return;
        var d = def(u.def);
        if ((u.on || 0) !== (o.on[u.id] === undefined ? u.on || 0 : o.on[u.id])) boarded = true;
        var k = m.tp ? "tp" : isSeaU(u) ? "ship" : hasKw(d, "flying") || (typeof kw === "function" && kw(u, "flying")) ? "fly" : /^(fighter|general|gladiator)$/.test(u.def) ? "horse" : "foot";
        var rank = { tp: 4, ship: 3, fly: 2, horse: 1, foot: 0 };
        if (!kind || rank[k] > rank[kind]) kind = k;
      });
      if (kind === "tp") mvSound("teleport");
      else if (kind) mvSound("glide", kind);
      if (boarded) setTimeout(function () {
        mvPlay("board");
      }, 250);
    }
    if (PH[G.ph] !== "Setup" && !G.sandbox) {
      var flip = false;
      Object.keys(s.own).forEach(function (n) {
        if (o.own[n] !== undefined && o.own[n] !== s.own[n] && !fogged(+n)) flip = true;
      });
      /* a space that changed hands in a fight plays its flag sound after the arena has closed */
      if (flip && arBusy()) held = true;
      else if (flip) mvSound("flag");
    }
  }
  MV981.ok = true;
  MV981.seq = s.seq;
  MV981.on = s.on;
  if (!held) MV981.own = s.own;
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      mv981Check();
    } catch (e) {}
    return r;
  };
  /* my own intents: a refused move or purchase buzzes, a move that went through thuds (lower when it attacks) */
  var p0 = perform;
  perform = function (it) {
    var err = p0.apply(this, arguments);
    try {
      if (it && (it.a === "move" || it.a === "buy") && mvOk()) {
        if (err) mvSound("bad");
        else if (it.a === "move" && reduceMo()) {
          /* with motion the thud plays when the stack lands (998-move-weight) */
          var to = +it.to,
            mover = G.units.filter(function (x) {
              return it.ids && it.ids[x.id];
            })[0],
            atk = !!mover && G.units.some(function (u) {
              return !u.dead && u.at === to && foe(u.owner, mover.owner);
            });
          mvSound("drop", atk);
        }
      }
    } catch (e) {}
    return err;
  };
  var s0 = select;
  select = function (n) {
    var before = sel;
    var r = s0.apply(this, arguments);
    try {
      if (mvOk() && sel !== before && sel >= 0) mvSound("select");
    } catch (e) {}
    return r;
  };
})();
window.RealmMoveSound = { check: mv981Check, st: MV981, play: mvSound, snd: SNDMV };
