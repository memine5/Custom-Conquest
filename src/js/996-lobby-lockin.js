/* ===== One Lock in button in the lobby (Request CZ): replaces Start game; all locked = 5 s countdown, then the game starts ===== */
var LOBCD = 5;
var LOBTM = 0;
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
    if (!L || UI.screen !== "lobby" || !LOBW) return;
    var host = NET.role !== "guest",
      pend = lobPend();
    if (host && !window.__LOBFAST) {
      if (pend) {
        if (L.cd || LOBTM) lobCdStop();
      } else if (!L.cd) {
        L.cd = Date.now() + LOBCD * 1000;
        L.cdl = LOBCD;
        if (!LOBTM) LOBTM = setInterval(lobCdTick, 200);
        broadcast();
      }
    }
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
