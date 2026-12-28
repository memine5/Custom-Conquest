/* ===== The mark wheel (Request JC) =====
   PC: Alt + click a space, or the Mark button beside Codex and then a click. Phones: press and hold a space without your units, or Mark in
   the Menu and then a tap. The listeners sit on window (capture), so the click never reaches the map: nothing is selected or moved. */
var MKW = { at: -1, t0: 0, eat: 0, arm: false, sure: 0 };
var MKLP = null;
function mkwSvg(k) {
  var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", "-12 -12 24 24");
  s.setAttribute("aria-hidden", "true");
  mrkBadge(s, k, "#ffd877", 0, 0, 1);
  return s;
}
/* where the middle of a space is on the screen */
function mkwPt(n) {
  var m = document.getElementById("map"),
    p = m.createSVGPoint();
  p.x = cells[n].p[0];
  p.y = cells[n].p[1];
  return p.matrixTransform(m.getScreenCTM());
}
function mkwBuild() {
  var w = mk("div");
  w.id = "mkwheel";
  w.hidden = true;
  w.setAttribute("role", "dialog");
  w.setAttribute("aria-label", "Mark this space");
  var ring = mk("div", null, "mkring");
  MRKORD.forEach(function (k, i) {
    var b = mk("button", null, "mkb mkb" + i);
    b.type = "button";
    b.setAttribute("data-mk", k);
    b.appendChild(mkwSvg(k));
    b.appendChild(mk("span", MRKK[k]));
    ring.appendChild(b);
  });
  w.appendChild(ring);
  var f = mk("div", null, "mkfoot");
  f.appendChild(mk("b", "", "mknm"));
  var l = mk("label", null, "mkshare"),
    c = mk("input");
  c.type = "checkbox";
  c.addEventListener("change", function () {
    mrkSend({ a: "on", on: c.checked });
  });
  l.appendChild(c);
  l.appendChild(mk("span", "", "mksh"));
  f.appendChild(l);
  var x = mk("button", "", "mkclear");
  x.type = "button";
  f.appendChild(x);
  w.appendChild(f);
  w.addEventListener("click", function (e) {
    if (Date.now() - MKW.t0 < 250) return;
    var b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.mk) {
      mrkSend({ a: "set", at: MKW.at, k: b.dataset.mk });
      mkwClose();
    } else if (b === x) {
      if (!MKW.sure) MKW.sure = 1;
      else {
        mrkSend({ a: "clear" });
        MKW.sure = 0;
        mkwClose();
        return;
      }
    }
    mkwSync();
  });
  document.body.appendChild(w);
  return w;
}
function mkwSync() {
  var w = document.getElementById("mkwheel");
  if (!w || w.hidden) return;
  var mine = mrkMine(MKW.at),
    M = (G.marks && G.marks[mrkMe()]) || { on: false, m: {} },
    tot = Object.keys(M.m).length;
  var sh = w.querySelector(".mksh");
  if (sh) sh.textContent = "Share my marks with " + (acting === CRS ? "the god’s side" : "allies");
  w.querySelectorAll(".mkb").forEach(function (b) {
    var on = !!mine && mine.k === b.dataset.mk;
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", String(on));
    b.title = on ? "Remove this mark" : "";
  });
  w.querySelector(".mknm").textContent = cells[MKW.at].name || "";
  w.querySelector(".mkshare input").checked = !!M.on;
  var x = w.querySelector(".mkclear");
  x.hidden = !tot;
  x.textContent = MKW.sure ? "Click again to clear " + tot + (tot === 1 ? " mark" : " marks") : "Clear all my marks";
  x.classList.toggle("sure", !!MKW.sure);
}
function mkwOpen(n) {
  if (!cells[n] || !mrkCan()) return;
  mkArm(false);
  mkwClose();
  zStop();
  var w = document.getElementById("mkwheel") || mkwBuild();
  MKW.at = n;
  MKW.t0 = Date.now();
  MKW.sure = 0;
  w.hidden = false;
  mkwSync();
  /* the space it is about */
  if (tokG && tokG.parentNode) {
    var a = el("path", { id: "mkaim", d: cells[n].d, fill: "#ffd877", "fill-opacity": 0.22, stroke: "#ffd877", "stroke-width": 3, "pointer-events": "none" });
    tokG.parentNode.insertBefore(a, tokG);
  }
  /* the ring sits around the space, pushed in where the screen ends */
  var p = mkwPt(n),
    r = w.querySelector(".mkring").offsetHeight / 2,
    W2 = w.offsetWidth / 2,
    vv = window.visualViewport,
    T = vv ? vv.offsetTop : 0,
    H2 = vv ? vv.height : innerHeight,
    x = Math.max(6, Math.min(innerWidth - 6 - W2 * 2, p.x - W2)),
    y = Math.max(T + 6, Math.min(T + H2 - 6 - w.offsetHeight, p.y - r));
  w.style.left = Math.round(x) + "px";
  w.style.top = Math.round(y) + "px";
}
function mkwClose() {
  var w = document.getElementById("mkwheel");
  var a = document.getElementById("mkaim");
  if (w) w.hidden = true;
  if (a) a.remove();
  MKW.at = -1;
}
/* Mark button: the next click on the map opens the wheel */
function mkArm(on) {
  on = !!on && mrkCan();
  if (on === MKW.arm) return;
  MKW.arm = on;
  document.body.classList.toggle("mkarm", on);
  var h = document.getElementById("mkhint"),
    b = document.getElementById("markbtn");
  if (b) b.setAttribute("aria-pressed", String(on));
  if (on) {
    if (!h) {
      /* only its ✕ takes clicks, the spaces under it can still be picked */
      h = mk("div");
      h.id = "mkhint";
      h.appendChild(mk("span", "📍 Pick a space to mark"));
      var hx = mk("button", "✕");
      hx.type = "button";
      hx.setAttribute("aria-label", "Cancel");
      hx.addEventListener("click", function () {
        mkArm(false);
      });
      h.appendChild(hx);
      document.querySelector(".mapwrap").appendChild(h);
    }
  }
  if (h) h.hidden = !on;
}
function mkBtn() {
  var b = document.getElementById("markbtn"),
    cx = document.getElementById("cxbtn");
  if (!b) {
    if (!cx) return;
    b = mk("button", "📍 Mark");
    b.id = "markbtn";
    b.type = "button";
    b.title = "Mark a space with a note only you can see. Or hold Alt and click the space.";
    b.className = cx.className;
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", function () {
      mkArm(!MKW.arm);
    });
    cx.parentNode.insertBefore(b, cx.nextSibling);
  } else if (cx && b.previousSibling !== cx) cx.parentNode.insertBefore(b, cx.nextSibling);
  var can = !!(G && UI && UI.screen === "game" && !NET.spec && mrkSeatOk(acting) && !(G.win && G.win.over));
  if (b.hidden === can) b.hidden = !can;
  var mi = document.getElementById("mobmark");
  if (mi && mi.hidden === can) mi.hidden = !can;
}
(function () {
  var onMap = function (e) {
      return e.target && e.target.closest ? e.target.closest("#map") : null;
    },
    stop = function (e) {
      e.preventDefault();
      e.stopImmediatePropagation();
    },
    lpOff = function () {
      if (MKLP) clearTimeout(MKLP.t);
      MKLP = null;
    };
  window.addEventListener(
    "pointerdown",
    function (e) {
      MKW.eat = 0;
      var w = document.getElementById("mkwheel"),
        touch = e.pointerType === "touch";
      if (MKLP) lpOff(); /* a second finger: pinching */
      if (w && !w.hidden && !w.contains(e.target)) {
        /* a click outside only closes the wheel */
        mkwClose();
        if (onMap(e) && !(e.altKey && !touch)) {
          MKW.eat = 1;
          return stop(e);
        }
      }
      if (!onMap(e) || !mrkCan()) return;
      if (e.altKey && !touch && e.button === 0) {
        MKW.eat = 2;
        return stop(e);
      }
      if (!touch || MKW.arm || !document.body.classList.contains("mob") || !e.isPrimary) return;
      var tk = e.target.closest("[data-tok]");
      if (tk && +tk.getAttribute("data-tok").split("|")[1] === acting) return;
      MKLP = { x: e.clientX, y: e.clientY, id: e.pointerId };
      MKLP.t = setTimeout(function () {
        var q = MKLP;
        MKLP = null;
        if (!q || !mrkCan() || (typeof DRAG !== "undefined" && DRAG && DRAG.on)) return;
        var n = cellUnder({ clientX: q.x, clientY: q.y });
        if (n < 0) return;
        PAN = null;
        NOCLICK = Date.now();
        MKW.eat = 1;
        mkwOpen(n);
      }, 500);
    },
    true,
  );
  window.addEventListener(
    "pointermove",
    function (e) {
      if (MKLP && e.pointerId === MKLP.id && Math.hypot(e.clientX - MKLP.x, e.clientY - MKLP.y) > 8) lpOff();
    },
    true,
  );
  ["pointerup", "pointercancel"].forEach(function (ev) {
    window.addEventListener(
      ev,
      function (e) {
        lpOff();
        /* the map's own touch bookkeeping still has to see a finger go up */
        if (MKW.eat && e.pointerType !== "touch") e.stopImmediatePropagation();
      },
      true,
    );
  });
  window.addEventListener(
    "click",
    function (e) {
      var k = MKW.eat;
      MKW.eat = 0;
      /* letting go after a press and hold is never a press on the wheel that came up under the finger */
      if (k === 1) return stop(e);
      if (!onMap(e)) return;
      if (k === 2 || (MKW.arm && !k)) {
        stop(e);
        if (Date.now() - NOCLICK < 150) return; /* the end of a drag */
        var n = cellUnder(e);
        if (n >= 0) mkwOpen(n);
      } else if (k) stop(e);
    },
    true,
  );
  window.addEventListener(
    "keydown",
    function (e) {
      if (e.key !== "Escape") return;
      var w = document.getElementById("mkwheel");
      if (!MKW.arm && !(w && !w.hidden)) return;
      stop(e);
      mkArm(false);
      mkwClose();
    },
    true,
  );
  /* the view moves away under an open wheel */
  window.addEventListener("wheel", mkwClose, { capture: true, passive: true });
  window.addEventListener("resize", mkwClose);
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      mkBtn();
      if (MKW.at >= 0 || MKW.arm) {
        if (!mrkCan()) {
          mkwClose();
          mkArm(false);
        } else mkwSync();
      }
    } catch (e) {}
    return r;
  };
  var d0 = mrkDraw;
  mrkDraw = function () {
    var r = d0.apply(this, arguments);
    if (MKW.at >= 0) mkwSync();
    return r;
  };
})();
window.RealmMarkWheel = { open: mkwOpen, close: mkwClose, arm: mkArm, st: MKW };
