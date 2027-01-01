/* ===== What a unit is for (Request JA) =====
   UROLE[id] = [what it is for, good against, weak against], shown as three short lines in the unit pop-up (unitTip, 110). On a touch
   screen the pop-up opens by pressing and holding a unit in the Recruit list; that press never buys. */
var UROLE = {
  foot: ["Cheap blocker, and adds dice in big groups", "single strong units, soaking up hits", "Dragons and Siege Engines, which hit two at once"],
  fighter: ["Clears dungeons and helps nearby battles", "small groups, defending next to an ally", "big groups and flying units"],
  wizard: ["Hits first and picks better targets", "units with 1 HP, level 2 and 3 units", "anything that gets to hit back"],
  rogue: ["Hidden attacker that hits the best units first", "expensive high level units", "large groups of cheap units"],
  priest: ["Saves dying units, keep it with a big group", "long battles, slowing effects", "being alone, it hits rarely"],
  warship: ["Carries units over sea and holds the coast", "other ships, landing behind the front", "Storm Elementals, which can hit it first"],
  monster: ["Fast attacker that can fight twice", "weakly held spaces", "defending, it has 1 HP and no bonus there"],
  siege: ["Breaks castles and groups", "castles, Fortifications, many cheap units", "being attacked in the open"],
  storm: ["Flies and hurts units that come close", "ships, units moving past it", "strong units that reach it"],
  dragon: ["Strong flying fighter with many dice", "groups of level 1 units", "many attack rolls at once, it is expensive to lose"],
  general: ["Army leader, brings Foot Soldiers every turn", "large battles at your front", "being left without its army"],
  raider: ["Fast scout and dungeon hero", "hidden units and traps, weakly held spaces", "big armies, retreat in time"],
  infiltrator: ["Hidden killer that opens paths for others", "elites and other high level units", "large groups of cheap units"],
  lich: ["Keeps an army alive and brings back dead units", "long battles, negative statuses", "being caught without allies"],
  archmage: ["Changes its magic every turn", "level 2 and 3 units, dungeons", "large groups that hit back"],
  airship: ["Carries an army anywhere and drops it", "undefended spaces behind the front", "Storm Elementals and other flying units"],
  maelstrom: ["Controls the spaces around it", "ships, units moving past, units that need their keywords", "strong armies that reach it"],
  hydra: ["Strongest attacker on the map", "big armies and well defended spaces", "being Frozen, and every enemy aims for it"],
  chimera: ["Whatever you build it to be, and it grows", "what your build is made for", "early attacks, before it has grown"],
  juggernaut: ["Wall breaker, or long range support", "castles, Walls and Shields", "fast units that go around it"],
  citadel: ["Strongest defence and extra income", "holding a border", "being cut off, it can’t move"],
};
function uRoleLines(t, d) {
  var r = d && UROLE[d.id];
  if (!r) return;
  var b = mk("div", null, "urole");
  b.appendChild(mk("div", r[0]));
  [
    ["Good against", r[1], "good"],
    ["Weak against", r[2], "weak"],
  ].forEach(function (x) {
    var p = mk("div", null, x[2]);
    p.appendChild(mk("b", x[0] + " "));
    p.appendChild(mk("span", x[1]));
    b.appendChild(p);
  });
  t.appendChild(b);
}
/* press and hold shows the popup: the buy buttons and the pictures and labels of the unit strip */
var URHOLD = "#buybox button, .ust, .usl";
(function () {
  var H = null,
    done = 0;
  function stop() {
    if (H) clearTimeout(H.t);
    H = null;
  }
  document.addEventListener(
    "pointerdown",
    function (e) {
      stop();
      if (e.pointerType !== "touch" || !e.target || !e.target.closest) return;
      /* a finger on a long popup scrolls it */
      if (e.target.closest("#utip")) return;
      hideTip();
      var b = e.target.closest(URHOLD);
      if (!b || !b.__tip) return;
      H = { x: e.clientX, y: e.clientY };
      H.t = setTimeout(function () {
        H = null;
        done = Date.now();
        if (DRAG && !DRAG.on) dragEnd();
        unitTip(b.__tip, b);
      }, 450);
    },
    true,
  );
  document.addEventListener("pointermove", function (e) { if (H && Math.hypot(e.clientX - H.x, e.clientY - H.y) > 10) stop(); }, true);
  ["pointerup", "pointercancel"].forEach(function (t) {
    document.addEventListener(t, function () { if (done && Date.now() - done > 0) done = Date.now(); stop(); }, true);
  });
  /* the press that opened the pop-up is not a click */
  document.addEventListener(
    "click",
    function (e) {
      if (done && Date.now() - done < 600 && e.target && e.target.closest && e.target.closest(URHOLD)) {
        e.preventDefault();
        e.stopImmediatePropagation();
      } else if (!(done && Date.now() - done < 600) && e.target && e.target.closest && e.target.closest("#utip.tall") && !e.target.closest(".gterm")) {
        /* a popup as tall as the screen leaves nothing beside it to tap */
        hideTip();
      }
      done = 0;
    },
    true,
  );
  document.addEventListener(
    "contextmenu",
    function (e) {
      if (mobOn() && e.target && e.target.closest && e.target.closest(URHOLD)) e.preventDefault();
    },
    true,
  );
})();
window.RealmRoles = { all: UROLE };
