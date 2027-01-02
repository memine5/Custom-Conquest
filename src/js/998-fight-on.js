/* ===== Fight on, locked (Requests IZ and JH): one press answers "Fight on" for the rest of a battle =====
   G.fte[seat] = {at, t}: this side fights on by itself in the battle at `at` this turn. The round menu still opens for the other
   sides; the host (or solo game) answers for such a seat with the normal `rwgo` once the round has been shown. Other players never
   get to see it (snapshot). rwUI (700) leaves locked seats out of the menu.
   Locking: right-click the menu's Fight on button, press and hold it (touch, FTHOLD ms) or press W. A lit button (.ftlk) stands in the
   battle title, or in the menu bar while that covers the title; any press on it unlocks. */
function fteOn(o, at) {
  var x = G && G.fte && G.fte[o];
  return !!(x && x.at === at && x.t === G.turn && PH[G.ph] === "Combat");
}
function fteSet(k, at, on) {
  var b = bAt(at);
  if (!on) {
    if (G.fte) delete G.fte[k];
    return "";
  }
  if (!csOn() || (G.cs !== "strike" && !rlOf(k, at)) || !b || b.done || b.sides.indexOf(k) < 0) return "That battle is not being fought.";
  G.fte = G.fte || {};
  G.fte[k] = { at: at, t: G.turn };
  return "";
}
/* my own seats that have Fight on locked, with their battle */
function fteAll() {
  var r = [];
  if (G && G.fte)
    Object.keys(G.fte).forEach(function (o) {
      o = +o;
      if (!ctl(o) || !fteOn(o, G.fte[o].at)) return;
      var b = bAt(G.fte[o].at);
      if (b && !b.done && !xDone(b)) r.push({ o: o, at: b.at });
    });
  return r;
}
function fteMine() {
  return fteAll()[0] || null;
}
var FTE = { key: "", since: 0 };
/* answers the open round menu for the seats that fight to the end; waits until the round has been shown here (at most 20 s) */
function fteTick(now) {
  if (!G || NET.role === "guest" || !G.fte || !G.rwin) {
    FTE.key = "";
    return false;
  }
  var w = G.rwin,
    key = w.at + "|" + w.t;
  if (key !== FTE.key) {
    FTE.key = key;
    FTE.since = now;
  }
  var who = (w.need || []).filter(function (o) {
    return !w.ok[o] && fteOn(o, w.at);
  });
  if (!who.length || ((ABUSY || AQ.length) && now - FTE.since < 20000) || now - FTE.since < 500) return false;
  who.forEach(function (o) {
    if (!rlAnswer(o, w.at)) applyIntent(o, { a: "rwgo", at: w.at });
  });
  commit();
  return true;
}
var FTHOLD = 500,
  FTL = { at: 0, hold: null, glow: 0 };
var FTTIP = "Right-click to lock: your side fights on by itself until the battle is over.";
/* lock or unlock for one of my seats */
function fteLock(o, at, on) {
  if (fteOn(o, at) === on) return;
  /* before perform: that already draws the lit button */
  if (on) {
    FTL.glow = Date.now();
    SETST.tipd = SETST.tipd || {};
    if (!SETST.tipd.ftlock) {
      SETST.tipd.ftlock = 1;
      setSave();
    }
  }
  if (perform({ a: "fte", as: o, at: at, on: on })) return;
  FTL.at = Date.now();
  uiPlay(on ? "latch" : "unlatch");
  rwUI();
  fteTitle();
}
/* the seat and battle that W is about, or null when no battle of mine is being fought */
function fteTarget() {
  var m = fteMine();
  if (m) return { o: m.o, at: m.at, on: true };
  if (!G || !csOn() || G.cs !== "strike" || PH[G.ph] !== "Combat") return null;
  var w = G.rwin,
    o = w && (w.need || []).filter(function (q) { return ctl(q) && !w.ok[q]; })[0];
  if (o) return { o: o, at: w.at, on: false };
  var b = ARN && bAt(ARN.at);
  if (!b || b.done || xDone(b)) return null;
  o = b.sides.filter(function (q) { return !noSeat(q) && ctl(q); })[0];
  return o ? { o: o, at: b.at, on: false } : null;
}
function fteToggle() {
  var x = fteTarget();
  if (!x) return false;
  fteLock(x.o, x.at, !x.on);
  return true;
}
/* the lit button of a locked seat */
function fteLit(x) {
  var b = mk("button", "\u2694\ufe0f Fight on ", "ftlk"),
    two = fteAll().length > 1;
  b.type = "button";
  b.dataset.o = x.o;
  b.setAttribute("aria-pressed", "true");
  b.appendChild(mk("span", "\ud83d\udd12", "ftk"));
  if (rlOf(x.o, x.at)) b.appendChild(mk("small", " \u21a9 " + rlText(x.o, x.at)));
  if (two) b.appendChild(mk("small", " " + F[x.o].name));
  b.title = "Locked: your side fights on by itself until the battle is over. Click to unlock.";
  if (Date.now() - FTL.glow < 700) b.classList.add("glow");
  function off(e) {
    e.preventDefault();
    e.stopPropagation();
    /* the end of the press that locked it */
    if (e.pointerType !== "mouse" && Date.now() - FTL.at < 700 && FTL.touch) return;
    fteLock(x.o, x.at, false);
  }
  b.addEventListener("click", off);
  b.addEventListener("contextmenu", off);
  return b;
}
/* the battle title shows the lit buttons at its right end */
function fteTitle() {
  var hd = ARN ? ARN.root.querySelector(".arhd") : null,
    l = hd ? fteAll().filter(function (x) { return x.at === ARN.at; }) : [],
    w = document.getElementById("ftwrap"),
    sig = l.map(function (x) { return x.o + rlText(x.o, x.at); }).join();
  if (!l.length) {
    if (w) w.remove();
    return;
  }
  if (w && w.parentNode === hd && w.dataset.sig === sig) return;
  if (w) w.remove();
  w = mk("span");
  w.id = "ftwrap";
  w.dataset.sig = sig;
  l.forEach(function (x) { w.appendChild(fteLit(x)); });
  hd.appendChild(w);
}
/* called by rwUI (700) for the Fight on button of the menu */
function fteDress(b, o, at) {
  b.classList.add("ftgo");
  b.dataset.o = o;
  b.dataset.at = at;
  b.title = FTTIP;
  b.appendChild(mk("span", " \ud83d\udd13", "ftk"));
  if (document.body.classList.contains("mob") && !(SETST.tipd && SETST.tipd.ftlock)) b.appendChild(mk("small", "Hold to lock", "fth"));
}
(function () {
  function stop() {
    if (!FTL.hold) return;
    clearTimeout(FTL.hold.t);
    if (FTL.hold.b) FTL.hold.b.classList.remove("hold");
    FTL.hold = null;
  }
  function go(e) {
    return e.target && e.target.closest ? e.target.closest("#rwbar .ftgo") : null;
  }
  document.addEventListener("pointerdown", function (e) {
    stop();
    FTL.touch = e.pointerType === "touch" || e.pointerType === "pen";
    var b = FTL.touch && e.isPrimary !== false ? go(e) : null;
    if (!b) return;
    var o = +b.dataset.o,
      at = +b.dataset.at;
    b.classList.add("hold");
    FTL.hold = { b: b, x: e.clientX, y: e.clientY, s: Date.now() };
    FTL.hold.t = setTimeout(function () {
      stop();
      fteLock(o, at, true);
    }, FTHOLD);
  }, true);
  document.addEventListener("pointermove", function (e) { if (FTL.hold && Math.hypot(e.clientX - FTL.hold.x, e.clientY - FTL.hold.y) > 12) stop(); }, true);
  document.addEventListener("pointerup", function () {
    /* a quick tap fights one round; a hold that was let go too early does nothing */
    if (FTL.hold && Date.now() - FTL.hold.s > 250) FTL.eat = Date.now();
    stop();
  }, true);
  document.addEventListener("pointercancel", stop, true);
  /* the press that locked it is not a click on whatever is there now */
  document.addEventListener("click", function (e) {
    var n = Date.now();
    if (!FTL.touch || (n - FTL.at > 700 && n - (FTL.eat || 0) > 400) || !e.target || !e.target.closest || !e.target.closest("#rwbar,.arena")) return;
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);
  document.addEventListener("contextmenu", function (e) {
    var b = go(e);
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    if (!FTL.touch) fteLock(+b.dataset.o, +b.dataset.at, true);
  }, true);
})();
(function () {
  var a0 = applyIntent;
  applyIntent = function (from, it) {
    if (G && it && it.a === "fte") {
      var k = from || +it.as || acting;
      if (!from && !ctl(k)) return "That faction is played by someone else.";
      return fteSet(k, +it.at, !!it.on);
    }
    return a0.apply(this, arguments);
  };
  var s0 = snapshot;
  snapshot = function (forSeat) {
    var s = s0.apply(this, arguments);
    if (forSeat && s && s.G && s.G.fte) {
      if (s.G === G) s.G = Object.assign({}, G);
      var mine = G.fte[forSeat];
      s.G.fte = {};
      if (mine) s.G.fte[forSeat] = mine;
    }
    return s;
  };
  var np0 = nextPhase;
  nextPhase = function () {
    var r = np0.apply(this, arguments);
    if (G && G.fte && PH[G.ph] !== "Combat") delete G.fte;
    return r;
  };
  setInterval(function () {
    try {
      if (!G || !G.fte) {
        if (document.getElementById("ftwrap")) fteTitle();
        return;
      }
      fteTick(Date.now());
      if (perfGame()) fteTitle();
    } catch (e) {}
  }, 400);
})();
window.RealmFightOn = { on: fteOn, tick: fteTick, mine: fteMine, title: fteTitle, lock: fteLock, toggle: fteToggle, all: fteAll, ui: function () { return rwUI(); }, snap: function (k) { return snapshot(k); }, run: function () { return strikeRun(); }, now: FTE, dbg: function () { return [UI.screen, csOn(), G.cs, !!G.rwin, ABUSY || !!AQ.length]; } };
