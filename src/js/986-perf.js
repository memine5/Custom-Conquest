// Request CJ: shared guard for the always-on background timers. They only do work while a game is on screen
// and the browser tab is visible (a hidden tab or the main menu has nothing to refresh).
function perfGame() {
  return !!G && !!UI && UI.screen === "game" && !document.hidden;
}
