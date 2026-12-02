/* ===== Game timer: play time (hours and minutes) next to the turn number =====
   G.pt = milliseconds of actual play. It only counts while the game screen is open and the page is visible, stops at
   game over, is saved with the game, and online the host's value reaches everyone with each state update. */
function clockText(ms) {
  var m = Math.floor((ms || 0) / 60000),
    h = Math.floor(m / 60);
  return h ? h + "h " + (m % 60) + "m" : m + "m";
}
function clockOn() {
  return !!(G && !G.sandbox && G.ph > 0 && !(G.win && G.win.over));
}
function clockShow() {
  var tt = document.getElementById("tt");
  if (!tt || !G) return;
  var m = /^Turn \d+/.exec(tt.textContent);
  if (m && !G.sandbox) tt.textContent = m[0] + " · " + clockText(G.pt || 0);
}
setInterval(function () {
  try {
    if (!clockOn() || !UI || UI.screen !== "game" || document.hidden) return;
    G.pt = (G.pt || 0) + 1000;
    clockShow();
  } catch (e) {}
}, 1000);
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      if (clockOn() || (G && G.win && G.win.over)) clockShow();
    } catch (e) {}
    return r;
  };
})();
