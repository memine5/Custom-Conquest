/* ===== Menus and UI sounds (request CF): the hooks =====
   One click listener works out what a button press did (a popup opened or closed, a tab changed, or just a click), a render wrapper
   watches the lobby seats and the card-pick banner, and perform tells a refusal. Gated by the "ui" kind in Settings; they also play
   with reduced motion (only the small flashes are skipped). The first look at the lobby is silent. */
var UI983 = { last: 0, seats: -1, pick: false, btn: null, btnAt: 0 };
function uiVisCount() {
  var n = document.querySelectorAll(".ov:not([hidden])").length,
    ml = document.getElementById("menulist");
  return n + (ml && !ml.hidden ? 1 : 0);
}
function uiPlay(key) {
  try {
    if (sndOk("ui")) uiMSound(key);
    UI983.last = Date.now();
  } catch (e) {}
}
function uiFlash(e, cls, ms) {
  if (!e || reduceMo()) return;
  e.classList.add(cls);
  setTimeout(function () {
    e.classList.remove(cls);
  }, ms);
}
document.addEventListener(
  "click",
  function (ev) {
    var t = ev.target && ev.target.closest ? ev.target.closest("button") : null;
    if (!t || t.disabled) return;
    var before = uiVisCount(),
      tab = t.getAttribute("role") === "tab" || t.classList.contains("pvtab") || t.hasAttribute("data-cx");
    UI983.btn = t;
    UI983.btnAt = Date.now();
    setTimeout(function () {
      var now = uiVisCount();
      if (now > before) uiPlay("open");
      else if (now < before) uiPlay("close");
      else if (tab) uiPlay("tab");
      else if (Date.now() - UI983.last > 50) uiPlay("click");
    }, 0);
  },
  true
);
(function () {
  var r0 = render;
  render = function () {
    r0.apply(this, arguments);
    try {
      var B = document.getElementById("fxbanner"),
        on = !!(B && !B.hidden);
      if (on && !UI983.pick) uiPlay("pick");
      UI983.pick = on;
    } catch (e) {}
  };
  var rl = renderLobby;
  renderLobby = function () {
    rl.apply(this, arguments);
    try {
      if (!NET || !NET.lobby) return;
      var n = 0;
      for (var k = 1; k <= MAXP; k++) if (seatTaken(k)) n++;
      if (UI983.seats >= 0 && n !== UI983.seats) {
        uiPlay(n > UI983.seats ? "join" : "leave");
        var sc = document.querySelectorAll("#l-seats .sc");
        uiFlash(sc[0] && sc[0].parentNode, "uipulse", 700);
      }
      UI983.seats = n;
    } catch (e) {}
  };
  var p0 = perform;
  perform = function (it) {
    var r = p0.apply(this, arguments);
    try {
      if (typeof r === "string" && r && it && it.a !== "move" && it.a !== "buy") {
        uiPlay("error");
        if (UI983.btn && Date.now() - UI983.btnAt < 600) uiFlash(UI983.btn, "uierr", 500);
      }
    } catch (e) {}
    return r;
  };
})();
window.RealmUiSound = { st: UI983, play: uiPlay };
