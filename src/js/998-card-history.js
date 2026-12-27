/* ===== Card history (Request JD) =====
   G.chist = [{t: turn, k: seat, c: card id, at: space or -1, y: "p" played | "t" trap that went off | "x" countered, l: what it did, b/bk: the
   card that stopped it and its player}], newest last, 3 turns and CHISTN entries. Only the host writes it, and only what everybody has been
   shown: annCard leaves out secret cards until they are revealed, a hidden trap is added when it goes off, and l is made of log lines
   that are not private. Online it is only sent when it changed (998-perf-net). Drawn at the top of the Log tab while that is open. */
var CHISTN = 60;
var CHREC = null; /* public log lines written while a card runs */
var CHISTD = { sig: "", pop: null };
function chPush(x) {
  if (!G) return;
  var a = (G.chist = G.chist || []);
  x.t = G.turn;
  a.push(x);
  while (a.length && (a.length > CHISTN || a[0].t < G.turn - 2)) a.shift();
}
function chPlain(s) {
  return s.replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").trim();
}
/* the first two lines a card wrote, short */
function chLine(rec) {
  var s = (rec || []).slice(0, 2).map(chPlain).join(" ");
  return s.length > 170 ? s.slice(0, 168).replace(/\s\S*$/, "") + "…" : s;
}
function chRec(fn, me, args) {
  var old = CHREC;
  CHREC = [];
  try {
    return fn.apply(me, args);
  } finally {
    CHREC = old;
  }
}
(function () {
  var l0 = log;
  log = function (s) {
    if (CHREC && typeof s === "string" && s.charAt(0) !== "\u0001") CHREC.push(s);
    return l0.apply(this, arguments);
  };
  var w0 = wrapPlay;
  wrapPlay = function () {
    return chRec(w0, this, arguments);
  };
  var a0 = annCard;
  annCard = function (k, cid) {
    var t0 = G && G.cp && G.cp.t,
      c0 = G && G.cfx && G.cfx.t,
      nx = G && G.cfxNext && G.cfxNext.cid === cid && (G.cfxNext.at || []).length ? G.cfxNext.at[0] : -1,
      rec = CHREC,
      r = a0.apply(this, arguments);
    if (G && G.cfx && G.cfx.t !== c0 && G.cp && G.cp.k === k && G.cp.cid === cid) chPush({ k: k, c: cid, at: nx, y: "p", l: chLine(rec) });
    return r;
  };
  var t1 = trigTraps;
  trigTraps = function () {
    var was = G && G.tfx,
      old = CHREC,
      r;
    CHREC = [];
    try {
      r = t1.apply(this, arguments);
      if (G && G.tfx && G.tfx !== was)
        G.tfx.ev.forEach(function (e) {
          var cid = Object.keys(TRAPT).filter(function (i) { return TRAPT[i].t === e.k; })[0];
          if (cid && isSeat(e.o)) chPush({ k: e.o, c: cid, at: e.at, y: "t", l: chLine(CHREC.slice(0, 2)) });
        });
    } finally {
      CHREC = old;
    }
    return r;
  };
  /* a counter puts the game back to before the card, so the countered card is written down again */
  var d0 = doCounter;
  doCounter = function (k) {
    var pd = G && G.pend,
      r = chRec(d0, null, arguments);
    if (r || !pd || !G || pd.hid) return r;
    var a = G.chist || [];
    for (var n0 = a.length - 1; n0 >= 0; n0--)
      if (a[n0].k === k && a[n0].y === "p" && a[n0].t === G.turn) {
        a[n0] = { t: G.turn, k: pd.k, c: pd.cid, at: -1, y: "x", l: "", b: a[n0].c, bk: k };
        break;
      }
    return r;
  };
})();
function chSpace(x) {
  return x.at >= 0 && cells[x.at] ? x.at : -1;
}
/* the whole card with who played it and what it did */
function chBox(x) {
  var c = cardById(x.c),
    d = c && deckById(c.deck),
    p = mk("div", null, "chpop");
  p.id = "chpop";
  if (!c) return p;
  p.style.setProperty("--dc", c.col || (d && d.color) || "#c99b3f");
  p.style.setProperty("--ks", F[x.k].c);
  p.appendChild(mk("b", c.name));
  p.appendChild(mk("span", (c.when || (c.phase || "Any") + " phase") + (d ? " · " + d.name : ""), "hph"));
  p.appendChild(mk("span", cardBlurb(c.id, c.text), "ht"));
  var w = mk("span", null, "chwho"),
    dot = mk("i");
  w.appendChild(dot);
  w.appendChild(document.createTextNode((x.y === "t" ? "Set by " : c.when ? "Cast by " : "Played by ") + F[x.k].name + ", turn " + x.t));
  p.appendChild(w);
  if (x.b && cardById(x.b)) p.appendChild(mk("span", "Stopped by " + F[x.bk].name + " with " + cardById(x.b).name + ".", "chl"));
  if (x.l) p.appendChild(mk("span", x.l, "chl"));
  return p;
}
function chHide() {
  if (CHISTD.pop) CHISTD.pop.remove();
  CHISTD.pop = null;
}
function chShow(x, el0, touch) {
  chHide();
  hideTip();
  var p = (CHISTD.pop = chBox(x));
  if (touch) {
    p.classList.add("tap");
    if (chSpace(x) >= 0) {
      var b = mk("button", "Show on map");
      b.type = "button";
      b.addEventListener("click", function () {
        chHide();
        chGo(x);
      });
      p.appendChild(b);
    }
  }
  document.body.appendChild(p);
  var r = el0.getBoundingClientRect(),
    w = p.offsetWidth,
    h = p.offsetHeight,
    vv = window.visualViewport,
    H2 = vv ? vv.height : innerHeight,
    y = r.bottom + 6;
  if (y + h > H2 - 6) y = Math.max(6, r.top - h - 6);
  p.style.left = Math.max(6, Math.min(innerWidth - w - 6, r.left + r.width / 2 - w / 2)) + "px";
  p.style.top = y + "px";
}
function chGo(x) {
  var n = chSpace(x);
  if (n < 0) return;
  if (document.body.classList.contains("mobdr")) mobDrawer(false);
  umGlide(n);
  polPing(n);
}
function chistDraw() {
  var pane = document.getElementById("pane-log"),
    box = document.getElementById("chist"),
    f = document.getElementById("logf");
  if (!f || (pane && pane.hidden && !window.__LOGNOW)) {
    if (CHISTD.pop) chHide();
    return;
  }
  var a = ((G && G.chist) || []).filter(function (x) { return x.t >= G.turn - 2 && cardById(x.c); }).reverse(),
    sig = JSON.stringify(a) + acting + F.map(function (q) { return q ? q.c + q.name : ""; }).join();
  if (box && sig === CHISTD.sig) return;
  CHISTD.sig = sig;
  chHide();
  if (!box) {
    box = mk("div");
    box.id = "chist";
    box.setAttribute("aria-label", "Cards played in the last 3 turns");
    f.parentNode.insertBefore(box, f);
  }
  box.hidden = !a.length;
  box.innerHTML = "";
  var t = 0;
  a.forEach(function (x) {
    if (x.t !== t) {
      t = x.t;
      box.appendChild(mk("span", "Turn " + t, "cht"));
    }
    var c = cardById(x.c),
      d = deckById(c.deck),
      b = mk("button", null, "chc" + (x.y === "x" ? " off" : ""));
    b.type = "button";
    b.style.setProperty("--dc", c.col || (d && d.color) || "#c99b3f");
    b.style.setProperty("--ks", F[x.k].c);
    b.appendChild(mk("span", (x.y === "t" ? "⚠ " : "") + c.name, "chn"));
    if (x.b && cardById(x.b)) b.appendChild(mk("span", "✕ " + cardById(x.b).name, "chb"));
    b.setAttribute("aria-label", c.name + ", " + F[x.k].name + (x.y === "x" ? ", countered" : ""));
    var touch = false;
    b.addEventListener("pointerdown", function (e) { touch = e.pointerType === "touch"; });
    b.addEventListener("pointerenter", function (e) { if (e.pointerType !== "touch") chShow(x, b); });
    b.addEventListener("pointerleave", function (e) { if (e.pointerType !== "touch") chHide(); });
    b.addEventListener("focus", function () { if (SC.kbf) chShow(x, b); });
    b.addEventListener("blur", function () { if (SC.kbf) chHide(); });
    b.addEventListener("click", function () {
      if (touch) chShow(x, b, true);
      else chGo(x);
    });
    box.appendChild(b);
  });
}
(function () {
  var ld = logDraw;
  logDraw = function () {
    var r = ld.apply(this, arguments);
    try {
      chistDraw();
    } catch (e) {
      console.error("Card history failed", e);
    }
    return r;
  };
  /* a tap or scroll elsewhere closes the card on phones */
  document.addEventListener("pointerdown", function (e) {
    if (CHISTD.pop && CHISTD.pop.classList.contains("tap") && !CHISTD.pop.contains(e.target)) chHide();
  }, true);
})();
window.RealmHistory = { draw: chistDraw, push: chPush, line: chLine, box: chBox, go: chGo, st: CHISTD };
