/* ===== Start-up, saving, side measurements and the idle sound engine (performance pass) =====
   Map: a new map is made at start-up and again when a lobby opens, but it is hidden behind the menu. Drawing it waits until the
   game screen opens; then it is drawn once. */
var PSTART = { boot: true, map: false, view: false, skipped: 0 };
(function () {
  var dr0 = draw,
    rn0 = render,
    ss0 = showScreen;
  function hidden() {
    /* the logic tests look at the map without opening the game screen (test/lib.js) */
    return !window.__DRAWNOW && (PSTART.boot || UI.screen !== "game");
  }
  draw = function () {
    if (hidden()) {
      PSTART.map = PSTART.view = true;
      PSTART.skipped++;
      return;
    }
    PSTART.map = false;
    return dr0.apply(this, arguments);
  };
  render = function () {
    if (hidden()) {
      PSTART.view = true;
      return;
    }
    if (PSTART.map) draw();
    PSTART.view = false;
    return rn0.apply(this, arguments);
  };
  showScreen = function (n) {
    PSTART.boot = false;
    var r = ss0.apply(this, arguments);
    if (n === "game" && (PSTART.map || PSTART.view)) render();
    return r;
  };
})();
/* Saving: the whole game is written out after every action. The first one is written at once, then at most one every 2 seconds;
   leaving or hiding the page writes what is waiting. */
var PSAVE = { gap: 2000, last: 0, tm: 0, n: 0, slow: false };
/* write a waiting save now (leaving the page, joining someone else's game) */
var saveNow = function () {};
(function () {
  var sv0 = save;
  function write() {
    clearTimeout(PSAVE.tm);
    PSAVE.tm = 0;
    PSAVE.last = Date.now();
    PSAVE.n++;
    sv0();
  }
  save = function () {
    if (NET.role === "guest") return;
    if (window.__LOBFAST && !PSAVE.slow) return write();
    var wait = PSAVE.last + PSAVE.gap - Date.now();
    if (wait <= 0 || wait > PSAVE.gap) return write();
    if (!PSAVE.tm) PSAVE.tm = setTimeout(write, wait);
  };
  saveNow = function () {
    if (PSAVE.tm) write();
  };
  addEventListener("pagehide", saveNow);
  addEventListener("beforeunload", saveNow);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) saveNow();
  });
})();
/* Side panel, map and hand positions (updSideVar) were measured every 0.4 s. Now: when one of them changes size, the window or the
   page's classes change, plus a slow check every 3 s for anything else that moves them. */
(function () {
  var pend = 0;
  function soon() {
    if (pend || document.hidden) return;
    pend = 1;
    requestAnimationFrame(function () {
      pend = 0;
      if (perfGame()) updSideVar();
    });
  }
  try {
    var ro = new ResizeObserver(soon);
    [".side", ".mapwrap", "#handbar", ".top"].forEach(function (q) {
      var e = document.querySelector(q);
      if (e) ro.observe(e);
    });
  } catch (e) {}
  try {
    var bc = "";
    new MutationObserver(function () {
      /* redraws often write the same classes again */
      if (document.body.className === bc) return;
      bc = document.body.className;
      soon();
    }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  } catch (e) {}
  document.addEventListener("transitionend", function (e) {
    var t = e.target;
    if (t && (t.id === "handbar" || (t.classList && t.classList.contains("side")))) soon();
  });
  setInterval(soon, 3000);
})();
/* The browser's sound engine keeps running (and warm) while silent. It sleeps after 12 quiet seconds; the next sound wakes it. */
var PSND = { last: 0, gap: 12000 };
function sndRest() {
  var c = SNDST.ctx;
  if (musOn()) return;
  if (!c || c.state !== "running" || !c.suspend || Date.now() - PSND.last < PSND.gap) return;
  PSND.rest = true;
  var p = c.suspend();
  if (p && p.catch) p.catch(function () {});
}
(function () {
  var s0 = sndCtx;
  sndCtx = function () {
    PSND.last = Date.now();
    var c = s0.apply(this, arguments);
    if (c && PSND.rest) {
      PSND.rest = false;
      if (c.resume) {
        var p = c.resume();
        if (p && p.catch) p.catch(function () {});
      }
    }
    return c;
  };
  setInterval(sndRest, 4000);
})();
window.RealmPerfStart = { start: PSTART, save: PSAVE, snd: PSND, rest: sndRest, now: function () { saveNow(); }, ctx: function () { return sndCtx(); } };
