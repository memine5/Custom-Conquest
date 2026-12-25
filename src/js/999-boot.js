initTurnUI();
try {
  document.getElementById("sbmenu").addEventListener("click", function () {
    try {
      save();
    } catch (e) {}
    showScreen("menu");
  });
} catch (e) {}
var d = null;
try {
  d = JSON.parse(localStorage.getItem("realm-map20"));
} catch (e) {}
var restored = false;
try {
  if (d && d.s) {
    /* the map itself is saved: making it again from its number would lose everything that changed since the start */
    if (d.map && d.map.cells) importMap(d.map);
    else build(d.s, d.o, d.mt, d.ms);
    if (d.g && d.g.units) G = d.g;
    else newGame();
    render();
    NET.savedRoom = d.room || null;
    NET.known = d.known || [];
    restored = true;
  }
} catch (e) {
  /* a saved game this version can't read: forget it and start fresh, so the menu buttons still get wired up */
  try {
    localStorage.removeItem("realm-map20");
  } catch (x) {}
  d = null;
}
if (!restored) {
  try {
    fresh();
  } catch (e) {}
}
/* each start-up step on its own: one failing must never leave the menu buttons dead */
function bootCards() {
  try {
    initCards();
  } catch (e) {
    /* unreadable saved card library: drop it and load the built-in cards */
    try {
      localStorage.removeItem("realm-cards3");
    } catch (x) {}
    initCards();
  }
}
[checkHashJoin, bootCards, initMenu, initPop].forEach(function (step) {
  try {
    step();
  } catch (e) {
    try {
      console.error("start-up step failed", e);
    } catch (x) {}
  }
});
/* kingdom names and colours need the deck colours, which come with the card library */
try {
  if (restored && d && d.f) applyFac(d.f);
} catch (e) {}
showScreen("menu");
if (d && d.g && d.g.units) {
  var mc2 = $g("m-cont");
  mc2.hidden = false;
  $g("m-hostgame").hidden = false;
  mc2.textContent = "Continue saved game (turn " + d.g.turn + ")";
}
})();
