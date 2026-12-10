/* ===== One Lock in button in the lobby (Request CZ): replaces Start game; all locked = 5 s countdown, then the game starts ===== */
var LOBCD = 5;
var LOBTM = 0;
var LOBSN = { cdl: 0, go: 0, log: [] };
window.RealmLockin = LOBSN;
SNDUIM.cdtick = function (n) {
  var f = 520 * Math.pow(1.122, 5 - n);
  sndPlay("uim-cdtick", 0, function () {
    sndNoise({ at: 0, dur: 24, type: "bandpass", f0: 3000, f1: 2400, q: 1.2, gain: 0.02, atk: 0.002 });
    sndTone({ at: 0, dur: 110, type: "sine", f0: f, f1: f, gain: 0.04, atk: 0.004 });
  });
};
SNDUIM.cdgo = function () {
  sndPlay("uim-cdgo", 0, function () {
    sndTone({ at: 0, dur: 140, type: "triangle", f0: 523, f1: 523, gain: 0.04, atk: 0.005 });
    sndTone({ at: 90, dur: 140, type: "triangle", f0: 659, f1: 659, gain: 0.04, atk: 0.005 });
    sndTone({ at: 180, dur: 380, type: "triangle", f0: 784, f1: 784, gain: 0.045, atk: 0.005, wet: 0.2 });
    sndTone({ at: 180, dur: 380, type: "sine", f0: 1568, f1: 1568, gain: 0.012, atk: 0.005 });
  });
};
SNDUIM.cdstop = function () {
  sndPlay("uim-cdstop", 0, function () {
    sndTone({ at: 0, dur: 90, type: "sine", f0: 600, f1: 420, gain: 0.03, atk: 0.005 });
    sndTone({ at: 80, dur: 120, type: "sine", f0: 420, f1: 300, gain: 0.026, atk: 0.005 });
  });
};
function lobSound(L) {
  var n = (L && L.cdl) || 0;
  if (n === LOBSN.cdl) return;
  var was = LOBSN.cdl;
  LOBSN.cdl = n;
  if (n) {
    LOBSN.log.push("tick" + n);
    if (sndOk("ui")) SNDUIM.cdtick(n);
    if (n === 1) {
      if (LOBSN.go) clearTimeout(LOBSN.go);
      LOBSN.go = setTimeout(function () {
        LOBSN.go = 0;
        LOBSN.cdl = 0;
        LOBSN.log.push("go");
        if (sndOk("ui")) SNDUIM.cdgo();
      }, 1000);
    }
  } else if (was) {
    if (LOBSN.go) clearTimeout(LOBSN.go);
    LOBSN.go = 0;
    LOBSN.log.push("stop");
    if (sndOk("ui")) SNDUIM.cdstop();
  }
}
function lobMine() {
  var L = NET.lobby,
    a = [];
  if (!L) return a;
  for (var k = 1; k <= MAXP; k++) if (!L.cfg[k].off && !L.cfg[k].bot && canEdit(k)) a.push(k);
  return a;
}
function lobPend() {
  var L = NET.lobby,
    n = 0;
  if (!L) return 1;
  for (var k = 1; k <= MAXP; k++) if (!L.cfg[k].off && !L.cfg[k].rd) n++;
  return n;
}
function lobLockClick() {
  var L = NET.lobby;
  if (!L) return;
  if (window.__LOBFAST && NET.role !== "guest" && !lobPend()) return startLobby();
  var mine = lobMine(),
    allOn = mine.length > 0 && mine.every(function (k) { return L.cfg[k].rd; });
  mine.forEach(function (k) {
    lobbyEdit(k, { rd: !allOn });
  });
}
function lobCdStop() {
  if (LOBTM) clearInterval(LOBTM);
  LOBTM = 0;
  var L = NET.lobby;
  if (L && (L.cd || L.cdl)) {
    delete L.cd;
    delete L.cdl;
    if (NET.role !== "guest") broadcast();
  }
}
function lobCdTick() {
  var L = NET.lobby;
  if (!L || UI.screen !== "lobby" || NET.role === "guest" || lobPend() || !L.cd) return lobCdStop();
  var left = Math.ceil((L.cd - Date.now()) / 1000);
  if (left <= 0) {
    lobCdStop();
    LOBSN.st = true;
    startLobby();
    return;
  }
  if (left !== L.cdl) {
    L.cdl = left;
    renderLobby();
    broadcast();
  }
}
(function () {
  var rl0 = renderLobby;
  renderLobby = function () {
    rl0.apply(this, arguments);
    var L = NET.lobby;
    if (!L || UI.screen !== "lobby" || !LOBW) {
      if (!LOBSN.go) LOBSN.cdl = 0;
      LOBSN.st = false;
      return;
    }
    var host = NET.role !== "guest",
      pend = lobPend();
    if (host && !window.__LOBFAST && !LOBSN.st) {
      if (pend) {
        if (L.cd || LOBTM) lobCdStop();
      } else if (!L.cd) {
        L.cd = Date.now() + LOBCD * 1000;
        L.cdl = LOBCD;
        if (!LOBTM) LOBTM = setInterval(lobCdTick, 200);
        broadcast();
      }
    }
    lobSound(L);
    var sw = $g("l-sw");
    sw.innerHTML = "";
    var names = [];
    for (var k = 1; k <= MAXP; k++) {
      var c = L.cfg[k];
      if (c.off) continue;
      var i = document.createElement("i");
      i.style.setProperty("--sc", (PAL[c.col] || PAL[0]).c);
      i.className = c.rd ? "on" : "";
      i.title = (c.kn || DEFN[k]) + (c.rd ? " is locked in" : " is not locked in yet");
      i.textContent = c.rd ? "✓" : "";
      sw.appendChild(i);
      if (!c.rd) names.push(c.kn || DEFN[k]);
    }
    var mine = lobMine(),
      allOn = mine.length > 0 && mine.every(function (q) { return L.cfg[q].rd; }),
      st = $g("l-start");
    st.hidden = false;
    st.disabled = !mine.length;
    st.classList.toggle("cd", !!L.cdl);
    st.textContent = L.cdl ? "Starting in " + L.cdl + "… (click to cancel)" : allOn ? "\u{1F512} Locked in (click to unlock)" : "\u{1F513} Lock in";
    st.title = allOn
      ? "Click to unlock and change your kingdom."
      : "Lock in your kingdom's setup. When everyone is locked in, the game starts after a " + LOBCD + " second countdown.";
    $g("l-status").textContent = L.cdl
      ? "Everyone is locked in. The game starts in " + L.cdl + "…"
      : "Waiting for " + names.join(", ") + " to lock in.";
  };
})();
