/* ===== Capital under threat (Request JA) =====
   When a phase starts or the board changes, the browser's idle time is used to ask which enemy stacks this player can see could
   reach their capital on the next move (erCompute, 998-enemy-reach; only stacks close enough, one at a time). The warning is on when
   their strength is at least CAPR of the defenders', or when they would probably destroy a CAPL part of the units' HP there in two
   combat rounds (and at least CAPM hits, so a lone weak unit is never enough). A red edge (#caplayer) pulses three times and then
   holds still; the heartbeat plays once per threat and at most once a turn. */
var CAPR = 0.6,
  CAPL = 1 / 3,
  CAPM = 1.5;
var CAPST = { sig: "", on: false, at: -1, k: 0, beat: {}, job: 0, ms: 0, beats: 0, pow: null };
function capSeat() {
  if (!G || !UI || UI.screen !== "game" || G.sandbox || G.ph === 0 || (G.win && G.win.over) || document.body.classList.contains("spec")) return -1;
  var n = homeIdx(acting);
  return n >= 0 && ctl(acting) && !isOff(acting) && ownC(cells[n], acting) ? n : -1;
}
/* enemy stacks this player sees that are near enough, strongest first */
function capNear(at) {
  var dist = {},
    q = [at],
    by = {};
  dist[at] = 0;
  while (q.length) {
    var c = q.shift();
    if (dist[c] >= 8) continue;
    sMvNb(c, acting).forEach(function (w) {
      if (dist[w] === undefined) {
        dist[w] = dist[c] + 1;
        q.push(w);
      }
    });
  }
  G.units.forEach(function (u) {
    if (u.def === "castle" || !isSeat(u.owner) || u.owner === acting || allied(acting, u.owner) || u.at === at || !erSee(u)) return;
    var d = dist[u.at],
      lk = def(ilLook(u, acting) || u.def),
      m = Math.max(u.on ? 3 : 0, mvOf(u), (lk && lk.move) || 0);
    if (d === undefined || !m || d > m + 3) return;
    var k = erKey(u);
    (by[k] = by[k] || []).push(u);
  });
  return Object.keys(by)
    .map(function (k) {
      return { k: k, us: by[k], p: botPow(by[k]) };
    })
    .sort(function (a, b) {
      return b.p - a.p;
    });
}
function capSum(us) {
  var s = 0;
  us.forEach(function (u) {
    s += botHits(u);
  });
  return s;
}
function capDanger(at, att) {
  if (!att.length) return false;
  var D = G.units.filter(function (u) {
      return u.at === at && !u.dead && !u.cd && (u.owner === acting || allied(acting, u.owner));
    }),
    men = D.filter(function (u) {
      return u.def !== "castle" && u.def !== "citadel";
    }),
    hp = men.reduce(function (s, u) {
      return s + botHp(u);
    }, 0),
    a = botPow(att),
    d = botPow(D),
    hits = capSum(att) * 2;
  CAPST.pow = [a, d, hits, hp];
  return a >= d * CAPR || (hp > 0 && hits >= CAPM && hits >= hp * CAPL);
}
function capSet(on, at) {
  var was = CAPST.on;
  CAPST.on = on;
  CAPST.at = at;
  CAPST.k = acting;
  if (on && !was && CAPST.beat[acting] !== G.turn) {
    CAPST.beat[acting] = G.turn;
    CAPST.beats++;
    CAPST.fresh = true;
    if (sndOk("turn") && !swHeart())
      sndPlay("ui-heart", 0, function () {
        [0, 190, 820, 1010].forEach(function (t, i) {
          sndTone({ at: t, dur: i % 2 ? 190 : 150, type: "sine", f0: i % 2 ? 62 : 74, f1: 38, gain: i % 2 ? 0.13 : 0.17, atk: 0.006 });
        });
      });
  }
  capDraw();
}
function capDraw() {
  var g = document.getElementById("caplayer"),
    show = CAPST.on && CAPST.k === acting && capSeat() === CAPST.at,
    ref = document.getElementById("roadlayer") || (typeof tokG !== "undefined" && tokG);
  if (!show) {
    if (g) g.remove();
    return;
  }
  if (g && g.isConnected && +g.getAttribute("data-at") === CAPST.at) return;
  if (g) g.remove();
  if (!ref || !ref.parentNode) return;
  g = el("g", { id: "caplayer", "pointer-events": "none", "data-at": CAPST.at });
  ref.parentNode.insertBefore(g, ref);
  var c = cells[CAPST.at];
  el("path", { d: c.bd || c.d, fill: "#e01818", "fill-opacity": 0.14, stroke: "#ff3b2e", "stroke-width": 5, "stroke-linejoin": "round", "stroke-opacity": 0.9 }, g);
  if (CAPST.fresh && g.animate && !reduceMo()) {
    CAPST.fresh = false;
    g.animate([{ opacity: 0.25 }, { opacity: 1, offset: 0.3 }, { opacity: 0.25 }], { duration: 820, iterations: 3 });
  }
}
/* the whole check at once (tests), or one stack per idle moment */
function capCheck(now) {
  var at = capSeat(),
    k = acting,
    sig = capSig(),
    L = at < 0 ? [] : capNear(at),
    hit = [],
    i = 0;
  if (at < 0 || !L.length) return capSet(false, at);
  /* everything near together is not enough: no need to look at how it moves */
  if (
    !capDanger(
      at,
      L.reduce(function (a, x) {
        return a.concat(x.us);
      }, []),
    )
  )
    return capSet(false, at);
  function step() {
    CAPST.job = 0;
    if (!G || acting !== k || sig !== capSig()) return;
    var t0 = performance.now();
    while (i < L.length && i < 24) {
      var r = erCompute(L[i].k);
      if (r && r.set.indexOf(at) >= 0) {
        L[i].us.forEach(function (u) {
          /* a ship does not attack land: its crew does */
          var us = isSeaU(u) && !cells[at].sea && !kw(u, "flying") ? carriedBy(u.id).filter(erSee) : [u];
          us.forEach(function (x) {
            if (hit.indexOf(x) < 0) hit.push(x);
          });
        });
        if (capDanger(at, hit)) return capSet(true, at);
      }
      i++;
      if (!now && performance.now() - t0 > 6) break;
    }
    if (i >= L.length || i >= 24) return capSet(false, at);
    capLater(step);
  }
  step();
}
function capLater(fn) {
  if (CAPST.job) clearTimeout(CAPST.job);
  CAPST.job = setTimeout(function () {
    if (window.requestIdleCallback) window.requestIdleCallback(fn, { timeout: 1500 });
    else fn();
  }, 60);
}
function capSig() {
  if (!G || !G.units) return "";
  var s = 0;
  G.units.forEach(function (u) {
    if (!u.dead && !noSeat(u.owner)) s = (s * 31 + u.id * 7 + u.at * 131 + u.owner + (u.hp | 0) * 3) | 0;
  });
  return [acting, G.turn, G.ph, G.units.length, s, JSON.stringify(G.ally || 0)].join("|");
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      var s = capSig();
      if (s !== CAPST.sig) {
        CAPST.sig = s;
        if (capSeat() < 0) capSet(false, -1);
        else if (!arBusy())
          capLater(function () {
            CAPST.job = 0;
            capCheck();
          });
        else CAPST.sig = "";
      }
      if (CAPST.on || document.getElementById("caplayer")) capDraw();
    } catch (e) {}
    return r;
  };
  var m0 = markTxt;
  markTxt = function (n) {
    var t = m0.apply(this, arguments);
    return CAPST.on && CAPST.k === acting && n === CAPST.at ? t + " Danger: enemy units you can see could attack your capital on their next move." : t;
  };
})();
window.RealmCapital = { st: CAPST, check: function () { capCheck(true); return CAPST.on; }, near: capNear, seat: capSeat, danger: capDanger };
