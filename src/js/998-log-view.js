/* ===== Log grouped by turn, with filters (Request IZ) =====
   Every line ends in a hidden tag "\u0002turn|kind\u0002" (kind b battles, c cards, g gold, m map), written by log() in 110. The kind
   is what the game was doing (LOGK, set by the wrappers below), else it is read from the words. logDraw() is called by render and
   only builds the list while the Log tab is open; a line that names a space can be clicked to go there. */
var LOGK = "";
var LOGV = { kind: "", mine: false, open: {}, sig: "", names: null, nk: "" };
var LOGKINDS = [
  ["", "All"],
  ["b", "⚔️ Battles"],
  ["c", "🃏 Cards"],
  ["g", "🪙 Gold"],
  ["m", "🗺️ Map"],
];
function logKind(s) {
  if (/battle|combat round|\bhits?\b|retreat|destroy|defeat|reinforce|Run amok/i.test(s)) return "b";
  if (/\bcards?\b|\bdraws?\b|discards?|\bplays\b|\btraps?\b|Trophy|Equip/i.test(s)) return "c";
  if (/\d+g\b|\bgold\b|income|\bbuys?\b|recruits?/i.test(s)) return "g";
  return "m";
}
function logTag(s) {
  return "\u0002" + ((G && G.turn) || 0) + "|" + (LOGK || logKind(s)) + "\u0002";
}
/* a line split up for one viewer: {t: turn or null, k: kind, h: html, p: private}; null = not for them */
function logParse(l, v) {
  var m = /\u0002(\d+)\|(\w)\u0002/.exec(l),
    raw = m ? l.replace(m[0], "") : l,
    h = logVis(raw, v);
  if (h === null) return null;
  return { t: m ? +m[1] : null, k: m ? m[2] : logKind(raw), h: h, p: raw.charAt(0) === "\u0001" };
}
/* the first space a line names, or -1 (longer names first, so "New Oak" is not read as "Oak") */
function logSpace(h) {
  var key = cells.length + "|" + (cells[0] && cells[0].name) + "|" + (cells.length ? cells[cells.length - 1].name : "");
  if (!LOGV.names || LOGV.nk !== key) {
    LOGV.nk = key;
    var by = {};
    cells.forEach(function (c, i) {
      if (c.name && by[c.name] === undefined) by[c.name] = i;
    });
    var ns = Object.keys(by).sort(function (a, b) {
      return b.length - a.length;
    });
    LOGV.names = {
      by: by,
      re: ns.length
        ? new RegExp("(^|[^\\w])(" + ns.map(function (n) { return n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("|") + ")(?![\\w])")
        : null,
    };
  }
  var m = LOGV.names.re && LOGV.names.re.exec(h.replace(/<[^>]*>/g, ""));
  return m ? LOGV.names.by[m[2]] : -1;
}
function logRows() {
  var v = logViewer(),
    me = F[v] ? F[v].name : "",
    esc = me.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
    re = me ? new RegExp("(^|[^\\w])" + esc + "(?![\\w])") : null,
    out = [],
    t = (G && G.turn) || 0;
  logs.forEach(function (l) {
    var x = logParse(l, v);
    if (!x) return;
    if (x.t === null) x.t = t;
    else t = x.t;
    if (LOGV.kind && x.k !== LOGV.kind) return;
    if (LOGV.mine && !x.p && !(re && re.test(x.h.replace(/<[^>]*>/g, "")))) return;
    out.push(x);
  });
  return out;
}
function logGo(n) {
  if (!(n >= 0) || !cells[n]) return;
  var b = document.body;
  if (b.classList.contains("mobdr")) mobDrawer(false);
  try {
    var c = cells[n],
      w = Math.min(CAM.vb[2], W * 0.5),
      h = (w * CAM.vb[3]) / CAM.vb[2],
      v = zClamp([c.p[0] - w / 2, c.p[1] - h / 2, w]);
    camTo(v, 450);
  } catch (e) {}
  [0, 450, 900].forEach(function (d) {
    setTimeout(function () {
      polPing(n);
    }, d);
  });
}
function logDraw() {
  var box = document.getElementById("log"),
    pane = document.getElementById("pane-log");
  if (!box) return;
  if (pane && pane.hidden && !window.__LOGNOW) return;
  logFilters();
  var sig = [logs.length, logs[0], logs[1], logs[logs.length - 1], logViewer(), LOGV.kind, LOGV.mine, (G && G.turn) || 0].join("\u0003");
  if (sig === LOGV.sig) return;
  LOGV.sig = sig;
  var rows = logRows(),
    cur = -1,
    ul = null,
    first = true;
  box.innerHTML = "";
  if (!rows.length) {
    box.appendChild(mk("p", logs.length && (LOGV.kind || LOGV.mine) ? "Nothing to show with this filter." : "The realm waits for its first conquest.", "hint"));
    return;
  }
  rows.forEach(function (x) {
    if (x.t !== cur) {
      cur = x.t;
      var d = document.createElement("details"),
        t = x.t;
      d.className = "logt";
      d.open = LOGV.open[t] !== undefined ? LOGV.open[t] : first;
      first = false;
      d.appendChild(mk("summary", t ? "Turn " + t : "Before turn 1"));
      d.addEventListener("click", function (e) {
        /* remembered as the player's own choice; read a moment later because the section unrolls */
        if (e.target.closest("summary"))
          setTimeout(function () {
            LOGV.open[t] = d.open && !d.classList.contains("reroll");
          }, 0);
      });
      ul = document.createElement("ul");
      d.appendChild(ul);
      box.appendChild(d);
    }
    var li = document.createElement("li");
    li.innerHTML = x.h;
    li.dataset.k = x.k;
    ul.appendChild(li);
  });
}
function logFilters() {
  var f = document.getElementById("logf");
  if (!f) return;
  if (!f.firstChild) {
    LOGKINDS.forEach(function (o) {
      var b = mk("button", o[1], "logb");
      b.type = "button";
      b.dataset.k = o[0];
      b.addEventListener("click", function () {
        LOGV.kind = o[0];
        logDraw();
      });
      f.appendChild(b);
    });
    var m = mk("button", "Only about me", "logb");
    m.type = "button";
    m.dataset.k = "me";
    m.addEventListener("click", function () {
      LOGV.mine = !LOGV.mine;
      logDraw();
    });
    f.appendChild(m);
    var box = document.getElementById("log");
    box.addEventListener("click", function (e) {
      var li = e.target.closest && e.target.closest("li");
      if (li && !e.target.closest("a,button")) logGo(logSpace(li.innerHTML));
    });
    /* only the line under the pointer is checked for a space name */
    box.addEventListener("pointerover", function (e) {
      var li = e.target.closest && e.target.closest("li");
      if (!li || li.dataset.s) return;
      var s = logSpace(li.innerHTML) >= 0;
      li.dataset.s = s ? "1" : "0";
      if (s) li.title = "Click to see this space on the map.";
    });
  }
  Array.prototype.forEach.call(f.children, function (b) {
    b.setAttribute("aria-pressed", String(b.dataset.k === "me" ? LOGV.mine : b.dataset.k === LOGV.kind));
  });
}
function logAs(kind, fn) {
  return function () {
    var k0 = LOGK;
    LOGK = kind;
    try {
      return fn.apply(this, arguments);
    } finally {
      LOGK = k0;
    }
  };
}
startBattles = logAs("b", startBattles);
fightRound = logAs("b", fightRound);
settle = logAs("b", settle);
doRetreat = logAs("b", doRetreat);
doPlayFx = logAs("c", doPlayFx);
doDiscard = logAs("c", doDiscard);
trigTraps = logAs("c", trigTraps);
doTSell = logAs("g", doTSell);
doBuy = logAs("g", doBuy);
(function () {
  var s0 = showTab;
  showTab = function () {
    var r = s0.apply(this, arguments);
    logDraw();
    return r;
  };
})();
window.RealmLog = { v: LOGV, parse: logParse, kind: logKind, rows: logRows, space: logSpace, go: logGo, draw: logDraw, tag: logTag, tab: function (t) { return showTab(t); } };
