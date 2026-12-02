/* ===== "Artifact found!" popup + fanfare for the player whose heroes get one =====
   Watches the dungeon reward log (G.dfx); only entries for this viewer's kingdom that mention an artifact count. */
var ARTSEEN = null;
function artFanfare() {
  try {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    CHAT.ac = CHAT.ac || new AC();
    var a = CHAT.ac,
      t0 = a.currentTime;
    [523, 659, 784, 1047].forEach(function (f, i) {
      var o = a.createOscillator(),
        g = a.createGain(),
        st = t0 + i * 0.13;
      o.type = i === 3 ? "triangle" : "square";
      o.frequency.setValueAtTime(f, st);
      g.gain.setValueAtTime(0.0001, st);
      g.gain.exponentialRampToValueAtTime(0.07, st + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, st + (i === 3 ? 0.7 : 0.22));
      o.connect(g);
      g.connect(a.destination);
      o.start(st);
      o.stop(st + (i === 3 ? 0.75 : 0.25));
    });
  } catch (e) {}
}
function artPopup() {
  var w = document.querySelector(".mapwrap");
  if (!w) return;
  var old = document.getElementById("artpop");
  if (old) old.remove();
  var p = document.createElement("div");
  p.id = "artpop";
  p.setAttribute("role", "status");
  p.appendChild(mk("div", "✨", "apic"));
  p.appendChild(mk("b", "Artifact found!"));
  p.appendChild(mk("small", "Your heroes brought back an artifact. Promote a unit to an elite with it in the Reinforce phase."));
  if (!reduceMo())
    for (var i = 0; i < 18; i++) {
      var s = document.createElement("i");
      s.className = "aps";
      s.style.setProperty("--ax", Math.cos((i / 18) * 6.283) * (70 + Math.random() * 60) + "px");
      s.style.setProperty("--ay", Math.sin((i / 18) * 6.283) * (50 + Math.random() * 40) + "px");
      s.style.animationDelay = Math.random() * 0.4 + "s";
      p.appendChild(s);
    }
  p.addEventListener("click", function () {
    p.remove();
  });
  w.appendChild(p);
  setTimeout(function () {
    if (p.parentNode) {
      p.classList.add("out");
      setTimeout(function () {
        p.remove();
      }, 500);
    }
  }, 4200);
  artFanfare();
}
function artCheck() {
  if (!G || !UI || UI.screen !== "game" || G.sandbox) return;
  var me = logViewer(),
    top = 0,
    hit = false;
  (G.dfx || []).forEach(function (e) {
    if (e.s > top) top = e.s;
    if (ARTSEEN !== null && e.s > ARTSEEN && e.k === me && /artifact/.test(e.tx || "")) hit = true;
  });
  if (ARTSEEN === null || top < ARTSEEN) ARTSEEN = top;
  else ARTSEEN = Math.max(ARTSEEN, top);
  if (hit) artPopup();
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      artCheck();
    } catch (e) {}
    return r;
  };
})();
