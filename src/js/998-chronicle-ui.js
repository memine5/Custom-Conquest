/* ===== Chronicle page (Request IL) =====
   A Chronicle button on the winner box opens the story of the war: timeline, map replay, awards and Copy. */
var CHICON = {
  battle: ["\u2694\ufe0f", "Battle"],
  capital: ["\ud83d\udc51", "Capital falls"],
  elite: ["\ud83d\udc80", "Elite destroyed"],
  boss: ["\ud83d\udc09", "Boss beaten"],
  betray: ["\ud83d\udde1\ufe0f", "Betrayal"],
  castle: ["\ud83c\udff0", "Castle captured"],
  event: ["\ud83c\udf29\ufe0f", "Map event"],
};
var CHREP = { timer: 0, i: 0 };
function chMk(tag, cls, text, parent) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  if (parent) parent.appendChild(e);
  return e;
}
function chEvents() {
  var ev = ((G.chron && G.chron.ev) || []).slice(),
    top = null;
  ev.forEach(function (e) {
    if (e.k === "battle" && (!top || e.n > top.n)) top = e;
  });
  return ev.map(function (e) {
    return { t: e.t, k: e.k, x: e.x, at: e.at, big: !!e.big || e === top };
  });
}
function chText() {
  var ev = chEvents(),
    lines = ["The Chronicle of the war"],
    last = 0;
  if (G.win && G.win.over)
    lines.push((G.win.over.w ? F[G.win.over.w].name + " wins. " : "") + (G.win.over.why || ""));
  ev.forEach(function (e) {
    if (e.t !== last) {
      lines.push("");
      lines.push("Turn " + e.t);
      last = e.t;
    }
    lines.push("- " + e.x);
  });
  if (!ev.length) lines.push("", "A quiet war: nothing was written down.");
  lines.push("", "Awards");
  chAwards((G.chron && G.chron.st) || {}, actSeats()).forEach(function (a) {
    lines.push("- " + F[a.k].name + ": " + a.name + " (" + a.why.charAt(0).toLowerCase() + a.why.slice(1) + ")");
  });
  return lines.join("\n");
}
function chTimeline(box) {
  var ev = chEvents();
  if (!ev.length) {
    chMk("p", "", "A quiet war: nothing was written down.", box);
    return;
  }
  var line = chMk("div", "chrline", undefined, box),
    lines = chMk("div", "chrlines", undefined, box),
    byT = {},
    cols = {};
  ev.forEach(function (e) {
    (byT[e.t] = byT[e.t] || []).push(e);
  });
  function pick(t) {
    lines.textContent = "";
    chMk("h4", "", "Turn " + t, lines);
    (byT[t] || []).forEach(function (e) {
      chMk("p", e.big ? "big" : "", CHICON[e.k][0] + " " + e.x, lines);
    });
    if (!byT[t]) chMk("p", "", "Nothing of note.", lines);
    Object.keys(cols).forEach(function (k) {
      cols[k].setAttribute("aria-pressed", String(+k === t));
    });
  }
  var best = 0;
  for (var t = 1; t <= G.turn; t++) {
    var col = chMk("button", "chrturn", undefined, line),
      mk = chMk("span", "chrmarks", undefined, col);
    col.type = "button";
    (byT[t] || []).forEach(function (e) {
      var m = chMk("span", "chrmark" + (e.big ? " big" : ""), CHICON[e.k][0], mk);
      m.title = CHICON[e.k][1] + ": " + e.x;
      if (e.big && !best) best = t;
    });
    chMk("span", "chrnum", String(t), col);
    col.setAttribute("aria-label", "Turn " + t + ", " + (byT[t] || []).length + " moments");
    cols[t] = col;
    col.addEventListener("click", pick.bind(null, t));
  }
  pick(best || ev[ev.length - 1].t);
}
function chReplayStop() {
  if (CHREP.timer) clearInterval(CHREP.timer);
  CHREP.timer = 0;
}
function chReplay(box) {
  var map = (G.chron && G.chron.map) || {},
    turns = Object.keys(map)
      .map(Number)
      .sort(function (a, b) {
        return a - b;
      });
  if (!turns.length) return;
  var NS = "http://www.w3.org/2000/svg",
    s = document.createElementNS(NS, "svg");
  s.setAttribute("viewBox", "0 0 " + W + " " + H);
  s.setAttribute("class", "chrmap");
  s.setAttribute("role", "img");
  s.setAttribute("aria-label", "Map replay");
  var paths = cells.map(function (c) {
    var p = document.createElementNS(NS, "path");
    p.setAttribute("d", c.d);
    s.appendChild(p);
    return p;
  });
  var marks = document.createElementNS(NS, "g");
  s.appendChild(marks);
  box.appendChild(s);
  var bar = chMk("div", "chrbar", undefined, box),
    lab = chMk("span", "chrturnlab", "", bar),
    again = chMk("button", "", "Play again", bar),
    ev = chEvents();
  again.type = "button";
  function show(i) {
    var t = turns[i],
      own = map[t];
    paths.forEach(function (p, n) {
      var o = +own.charAt(n);
      p.setAttribute("fill", o && F[o] ? F[o].c : cells[n].sea ? "#27506e" : "#8d8a7c");
      p.setAttribute("fill-opacity", o && cells[n].sea ? "0.55" : "1");
    });
    while (marks.firstChild) marks.removeChild(marks.firstChild);
    ev.forEach(function (e) {
      if (e.t !== t || e.at === undefined || !cells[e.at] || !cells[e.at].p) return;
      var x = document.createElementNS(NS, "text");
      x.setAttribute("x", cells[e.at].p[0]);
      x.setAttribute("y", cells[e.at].p[1]);
      x.setAttribute("class", "chrpin" + (e.big ? " big" : ""));
      x.textContent = CHICON[e.k][0];
      marks.appendChild(x);
    });
    lab.textContent = t ? "Turn " + t : "The start";
  }
  function play() {
    chReplayStop();
    CHREP.i = 0;
    show(0);
    /* about 20 seconds in all; without motion it goes a turn at a time, more slowly */
    var ms = Math.max(120, Math.min(1500, Math.round(20000 / Math.max(1, turns.length))));
    if (reduceMo()) ms = Math.max(ms, 1000);
    CHREP.timer = setInterval(function () {
      if (!s.isConnected || CHREP.i >= turns.length - 1) {
        chReplayStop();
        return;
      }
      show(++CHREP.i);
    }, ms);
  }
  again.addEventListener("click", play);
  play();
}
function chAwardList(box) {
  var tb = chMk("table", "chraw", undefined, box),
    hr = chMk("tr", "", undefined, tb);
  ["Player", "Award", "For"].forEach(function (t) {
    chMk("th", "", t, hr);
  });
  chAwards((G.chron && G.chron.st) || {}, actSeats()).forEach(function (a) {
    var tr = chMk("tr", "", undefined, tb),
      who = chMk("td", "", F[a.k].name, tr);
    who.style.color = F[a.k].c;
    chMk("td", "chrname", a.name, tr);
    chMk("td", "", a.why, tr);
  });
}
function chClose() {
  chReplayStop();
  var o = document.getElementById("chrov");
  if (o) o.remove();
}
function chOpen() {
  chClose();
  var o = chMk("div", "", undefined, document.body);
  o.id = "chrov";
  o.setAttribute("role", "dialog");
  o.setAttribute("aria-label", "Chronicle");
  var box = chMk("div", "chrbox", undefined, o),
    head = chMk("div", "chrhead", undefined, box);
  chMk("h2", "", "Chronicle", head);
  var copy = chMk("button", "", "Copy", head),
    x = chMk("button", "", "Close", head);
  copy.type = x.type = "button";
  x.addEventListener("click", chClose);
  copy.addEventListener("click", function () {
    var t = chText();
    function fallback() {
      var a = box.querySelector("textarea") || chMk("textarea", "chrcopy", undefined, box);
      a.value = t;
      a.focus();
      a.select();
      copy.textContent = "Press Ctrl+C to copy";
    }
    if (navigator.clipboard && navigator.clipboard.writeText)
      navigator.clipboard.writeText(t).then(function () {
        copy.textContent = "Copied";
      }, fallback);
    else fallback();
  });
  chMk("h3", "", "Timeline", box);
  chTimeline(chMk("div", "", undefined, box));
  chMk("h3", "", "Map replay", box);
  chReplay(chMk("div", "", undefined, box));
  chMk("h3", "", "Awards", box);
  chAwardList(box);
  x.focus();
}
(function () {
  var pw0 = polWin;
  polWin = function () {
    chClose();
    pw0.apply(this, arguments);
    try {
      var br = document.querySelector("#polwin .pwbtns");
      if (!br || !G || !G.chron || (G.sandbox && sbFree())) return;
      var b = chMk("button", "", "\ud83d\udcdc Chronicle");
      b.type = "button";
      b.id = "chrbtn";
      b.addEventListener("click", chOpen);
      br.insertBefore(b, br.lastChild);
    } catch (e) {}
  };
  var ss0 = showScreen;
  showScreen = function () {
    chClose();
    return ss0.apply(this, arguments);
  };
})();
window.RealmChronicleUI = { open: chOpen, close: chClose, text: chText };
