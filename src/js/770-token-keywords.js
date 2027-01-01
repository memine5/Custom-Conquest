/* ===== Keyword icons =====
   Every keyword has its own small icon (unit hover tips use them). On the map, a unit token also shows
   a small row of icons underneath for keywords it was GIVEN (Treasure cards such as Tough Foot Soldiers)
   and for active unit effects (Alert, Clean break, ...). Keywords a unit has by default stay off the token. */
var KWICON = {
  "sure footed": "🥾",
  "strength in numbers": "👥",
  hero: "🦸",
  stealth: "🌫️",
  cutthroat: "🔪",
  training: "🎯",
  alert: "🚨",
  "first strike": "⚡",
  "arcane sight": "👁️",
  durable: "🛡️",
  seaborne: "⚓",
  transportation: "🚢",
  "manned guns": "💣",
  rampage: "🐗",
  "run amok": "💢",
  "powerful attack": "💪",
  "siege warfare": "🪜",
  battlement: "🧱",
  flying: "🪽",
  capsize: "🌊",
  "storm surge": "🌪️",
  "draconic breath": "🔥",
  "one per game": "☆",
  "place pieces": "🏰",
  capturable: "⛓️",
  fortress: "🛡️",
  grit: "🪨",
  "the gladiator": "🤺",
  tactics: "♟️",
  "the general": "🎖️",
  "eldritch blast": "🔮",
  attune: "🧙",
  "the airship": "🎈",
  "blind rage": "😡",
  stampede: "🐂",
  "the abomination": "🧟",
  "unstoppable force": "☄️",
  "immovable object": "⛰️",
  "the warwolf": "🐺",
  "slashing winds": "🌬️",
  "the maelstrom": "🌀",
  "draconic wrath": "🐲",
  "the hydra": "🐍",
  bastion: "🏰",
  "the citadel": "🏯",
};
var TOKICMAX = 3;
/* the icons a group of identical units (one token) shows: [{ic, n, t, all}] */
function tokenKwIcons(us) {
  var by = {},
    ord = [];
  function add(k, ic, n, id) {
    var e = by[k];
    if (!e) {
      e = by[k] = { ic: ic, t: n, ids: {} };
      ord.push(e);
    }
    e.ids[id] = 1;
  }
  us.forEach(function (u) {
    var d = def(u.def);
    Object.keys(TKW).forEach(function (name) {
      if (!hasKw(d, name) && tGrant(u, name)) add("k:" + name, KWICON[name] || "★", name.charAt(0).toUpperCase() + name.slice(1), u.id);
    });
    unitFxList(u, true).forEach(function (x) {
      add("e:" + x[1], x[0], x[1], u.id);
      if (x[3]) by["e:" + x[1]].left = x[3];
    });
  });
  return ord.map(function (e) {
    var n = Object.keys(e.ids).length;
    return { ic: e.ic, t: e.t, n: n, all: n >= us.length, left: e.left || 0 };
  });
}
function drawTokenKw() {
  if (!tokG || !G) return;
  var gs = tokG.querySelectorAll("g[data-tok]"),
    by = {};
  G.units.forEach(function (u) {
    if (u.dead || u.cd || hidU(u)) return;
    var k = u.at + "|" + u.owner + "|" + u.def;
    (by[k] = by[k] || []).push(u);
  });
  for (var i = 0; i < gs.length; i++) {
    var g = gs[i],
      p = g.getAttribute("data-tok").split("|"),
      us = by[p[0] + "|" + p[1] + "|" + p[2]];
    if (!us) continue;
    var ic = tokenKwIcons(us);
    if (!ic.length) continue;
    var ci = g.querySelector("circle"),
      x = +g.getAttribute("data-x"),
      y = +g.getAttribute("data-y"),
      /* figures have them above the head */
      r = g.hasAttribute("data-tp") ? +g.getAttribute("data-tp") - y - 10 : ci ? +ci.getAttribute("r") || 9.5 : 9.5,
      shown = ic.slice(0, TOKICMAX),
      more = ic.length - shown.length,
      cells0 = shown.length + (more ? 1 : 0),
      step = 8.5,
      x0 = x - ((cells0 - 1) * step) / 2,
      ar = g.querySelector(".fgar");
    if (ar) ar.setAttribute("transform", "translate(" + x + " " + (+g.getAttribute("data-tp") - 14) + ")");
    shown.forEach(function (e, j) {
      var t = el(
        "text",
        {
          class: "tokkw",
          x: x0 + j * step,
          y: y + r + 7.5,
          "text-anchor": "middle",
          style: "font-size:8px;pointer-events:none;paint-order:stroke;stroke:#000;stroke-width:1.6px" + (e.all ? "" : ";opacity:.7"),
        },
        g,
      );
      t.textContent = e.ic;
      if (e.left) {
        var nm = el(
          "text",
          {
            class: "tokkw",
            x: x0 + j * step + 3.5,
            y: y + r + 3,
            "text-anchor": "middle",
            style: "font:700 5px system-ui,sans-serif;fill:#fff;pointer-events:none;paint-order:stroke;stroke:#000;stroke-width:1.2px" + (e.all ? "" : ";opacity:.7"),
          },
          g,
        );
        nm.textContent = String(e.left);
      }
      var tt = document.createElementNS("http://www.w3.org/2000/svg", "title");
      tt.textContent = e.t + (e.all ? "" : " (" + e.n + " of " + us.length + ")");
      t.appendChild(tt);
    });
    if (more) {
      var m = el(
        "text",
        {
          class: "tokkw",
          x: x0 + shown.length * step,
          y: y + r + 7.5,
          "text-anchor": "middle",
          style: "font:700 7px system-ui,sans-serif;fill:#fff6c8;pointer-events:none;paint-order:stroke;stroke:#000;stroke-width:1.6px",
        },
        g,
      );
      m.textContent = "+" + more;
    }
  }
}
(function () {
  var d0 = drawTokens;
  drawTokens = function () {
    var r = d0.apply(this, arguments);
    try {
      drawTokenKw();
    } catch (e) {}
    return r;
  };
})();
