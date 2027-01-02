/* ===== Opening overview: kingdoms, decks and rules ===== */
var INTRO = { seen: {} },
  SBSTART = 0;
function introData(L) {
  var pl = [null],
    dk = [null],
    bot = [""];
  for (var k = 1; k <= MAXP; k++) {
    pl.push(NET.seats && NET.seats[k] ? String(NET.seats[k].n || "") : "");
    dk.push(L.cfg[k].dk || "");
    bot.push(L.cfg[k].off ? "" : L.cfg[k].bot || "");
  }
  var m = modeById(L.set && L.set.mode) || {};
  return {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    mode: { t: crMapOn() ? "Corruption" : psName() || "Classic", d: crMapOn() ? "" : m.d || "" },
    set: JSON.parse(JSON.stringify(L.set || {})),
    mt: L.mt || "random",
    ms: crMapOn() ? (ACT.length > 2 ? "l" : "m") : L.ms || "m",
    pl: pl,
    dk: dk,
    bot: bot,
    on: NET.role === "host",
  };
}
function introEmbers(host) {
  var e = document.createElement("div");
  e.className = "embers";
  e.setAttribute("aria-hidden", "true");
  for (var i = 0; i < 26; i++) {
    var s = document.createElement("i");
    s.style.left = Math.random() * 100 + "%";
    s.style.animationDelay = -Math.random() * 14 + "s";
    s.style.animationDuration = 9 + Math.random() * 9 + "s";
    s.style.setProperty("--dx", (Math.random() - 0.5) * 120 + "px");
    var z = 1.5 + Math.random() * 2.5;
    s.style.width = z + "px";
    s.style.height = z + "px";
    e.appendChild(s);
  }
  host.appendChild(e);
}
/* the page itself: 998-overview.js */
function showIntro(again) {
  return ovShow(again);
}
