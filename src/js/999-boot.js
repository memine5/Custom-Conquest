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
if (d && d.f) applyFac(d.f);
if (d && d.s) {
  build(d.s, d.o, d.mt, d.ms);
  if (d.g && d.g.units) G = d.g;
  else newGame();
  render();
} else fresh();
checkHashJoin();
initCards();
initMenu();
initPop();
showScreen("menu");
if (d && d.g && d.g.units) {
  var mc2 = $g("m-cont");
  mc2.hidden = false;
  mc2.textContent = "Continue saved game (turn " + d.g.turn + ")";
}
})();
