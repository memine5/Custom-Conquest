/* ===== First game tips (Request IZ) =====
   One slim line with a tip the first time each phase comes up. SETST.tips (Settings > Gameplay) is on for a new player and turns itself
   off when a game ends; SETST.tipd remembers which tips were seen, and switching the setting on again forgets them. On a PC the line
   takes the place of the help line in the header (#tipline), upright in Mobile mode it takes the place of the space info until
   another space is tapped, sideways it is not shown. */
var TIPS = {
  Setup: "Spend your starting gold: click your capital and buy units. Lock in when you’re done.",
  Draw: "New cards are in your hand at the bottom. Hover over or tap a card to read when you can play it.",
  "Move-prep": "Drag units onto a space to plan a move. Nothing moves until everyone locks in.",
  "Move-go": "Plans run now. Drag any other units you want to move. The number on the Next phase button takes you to the next stack that hasn’t moved.",
  "Combat-prep": "Battles are marked with swords. Click one to bring in reinforcements, or play a battle card.",
  "Combat-strike": "Battles play out one combat round at a time. After each round you can fight on, reinforce or retreat.",
  Conquest: "Units that hold a space take it. Full regions give extra gold.",
  Recruit: "Click a space with your castle to buy units there. Right-click a picture to take it back until you lock in.",
  get Income() {
    return (
      "You are paid for the land you hold. Think a space hides a trap? " +
      (document.body.classList.contains("mob") ? "Press and hold it" : "Hold Alt and click it") +
      " to leave a mark only you see." +
      (document.body.classList.contains("mob") ? "" : " Press ? to see every keyboard shortcut.")
    );
  },
};
var TIPST = { key: "", sel: -1 };
function tipKey() {
  if (!SETST.tips || !G || !UI || UI.screen !== "game" || G.sandbox || (G.win && G.win.over) || document.body.classList.contains("spec")) return "";
  var p = PH[G.ph];
  return p === "Move" ? "Move-" + (G.ms === "prep" ? "prep" : "go") : p === "Combat" ? "Combat-" + (G.cs === "prep" ? "prep" : "strike") : p;
}
function tipSeen(k) {
  if (!k) return;
  SETST.tipd = SETST.tipd || {};
  if (SETST.tipd[k]) return;
  SETST.tipd[k] = 1;
  setSave();
}
function tipOff() {
  SETST.tips = false;
  setSave();
  TIPST.key = "";
  tipDraw();
}
function tipClose() {
  tipSeen(TIPST.key);
  TIPST.key = "";
  tipDraw();
}
function tipBuild(id, tag) {
  var e = document.createElement(tag);
  e.id = id;
  e.appendChild(mk("span", "", "tiptx"));
  var off = mk("button", "Turn off tips", "tipoff"),
    x = mk("button", "✕", "tipx");
  off.type = x.type = "button";
  x.setAttribute("aria-label", "Close this tip");
  off.addEventListener("click", function (ev) {
    ev.stopPropagation();
    tipOff();
  });
  x.addEventListener("click", function (ev) {
    ev.stopPropagation();
    tipClose();
  });
  e.appendChild(off);
  e.appendChild(x);
  return e;
}
function tipDraw() {
  var k = tipKey();
  /* a new phase: the old tip has been seen, the new one shows if it is new */
  if (TIPST.key && k !== TIPST.key) {
    if (k) tipSeen(TIPST.key);
    TIPST.key = "";
  }
  if (k && !TIPST.key && TIPS[k] && !(SETST.tipd && SETST.tipd[k])) {
    TIPST.key = k;
    TIPST.sel = sel;
  }
  var txt = TIPST.key ? "💡 " + TIPS[TIPST.key] : "",
    mob = document.body.classList.contains("mob"),
    ph = document.getElementById("phelp"),
    a = document.getElementById("tipline"),
    info = document.getElementById("mobinfo"),
    b = document.getElementById("mobtip");
  if (!txt && !a && !b) return;
  if (!a && ph) {
    a = tipBuild("tipline", "span");
    ph.parentNode.insertBefore(a, ph.nextSibling);
  }
  if (!b && info) {
    b = tipBuild("mobtip", "div");
    info.appendChild(b);
  }
  var mt = !!txt && mob && sel === TIPST.sel;
  if (a) {
    if (a.firstChild.textContent !== txt) a.firstChild.textContent = txt;
    a.hidden = !txt || mob;
  }
  if (ph) ph.hidden = !!txt && !mob;
  if (b) {
    if (b.firstChild.textContent !== txt) b.firstChild.textContent = txt;
    b.hidden = !mt;
    info.classList.toggle("tipon", mt);
    if (mob) mobInfo();
    /* the panel and hand below start under this line, so they are placed again when it changes */
    if (mob && TIPST.fit !== (mt ? txt : "")) {
      TIPST.fit = mt ? txt : "";
      mobFit();
    }
  }
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      if (G && G.win && G.win.over && !G.sandbox && UI.screen === "game" && SETST.tips) {
        SETST.tips = false;
        setSave();
      }
      tipDraw();
    } catch (e) {}
    return r;
  };
})();
window.RealmTips = { st: TIPST, list: TIPS, draw: tipDraw, close: tipClose, off: tipOff, key: tipKey, set: SETST };
