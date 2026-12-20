/* ===== Mobile mode, stage 1 (Request GR) =====
   A personal setting (SETST.mob = auto | on | off, Settings > Gameplay). `mobOn()` decides; the body gets class `mob`
   (and `moblan` in landscape). Everything lives behind those classes so the desktop is unchanged.
   Landscape layout: the map fills the screen, the side panel is a drawer (#mobdrw toggle), a big Next phase button sits bottom
   right, the Menu button top left (#mobmenu -> #mobsheet), gold is moved into the header, and a strip (#mobinfo) shows the
   selected space. Touch on the map: two-finger pinch zoom, one-finger pan on empty map (the mouse pan in 130 also accepts touch
   in Mobile mode), double-tap zoom in and out. */
var MOBHOME = null;
var MOBTP = {};
var MOBPINCH = null;
var MOBTAP = { t: 0, x: 0, y: 0 };
function mobOn() {
  var m = typeof SETST !== "undefined" ? SETST.mob : "auto";
  if (m === "on") return true;
  if (m === "off") return false;
  try {
    return !!(
      window.matchMedia &&
      window.matchMedia("(pointer:coarse)").matches &&
      Math.max(window.innerWidth, window.innerHeight) <= 950
    );
  } catch (e) {
    return false;
  }
}
function mobEls() {
  var b = document.body;
  if (document.getElementById("mobmenu")) return;
  var mk = function (tag, id, txt, cls) {
    var e = document.createElement(tag);
    e.id = id;
    if (cls) e.className = cls;
    if (txt) e.textContent = txt;
    if (tag === "button") e.type = "button";
    return e;
  };
  var menu = mk("button", "mobmenu", "\u2630 Menu", "mobbtn");
  var drw = mk("button", "mobdrw", "\u25c0", "mobbtn");
  drw.setAttribute("aria-label", "Open the side panel");
  var info = mk("div", "mobinfo", "", "");
  info.appendChild(mk("span", "mobinfot", ""));
  var sheet = mk("div", "mobsheet", "", "");
  sheet.hidden = true;
  var items = [
    ["\ud83c\udff0 Overview", "ovbtn"],
    ["\ud83d\udcdc Codex", "cxbtn"],
    ["\u2699 Settings", function () { setOpen(); }],
    ["\ud83d\udcc4 Side panel", function () { mobDrawer(true); }],
  ];
  items.forEach(function (it) {
    var bt = mk("button", "", it[0], "mobitem");
    bt.addEventListener("click", function () {
      sheet.hidden = true;
      if (typeof it[1] === "function") it[1]();
      else {
        var o = document.getElementById(it[1]);
        if (o) o.click();
      }
    });
    sheet.appendChild(bt);
  });
  var close = mk("button", "", "Close", "mobitem mobclose");
  close.addEventListener("click", function () {
    sheet.hidden = true;
  });
  sheet.appendChild(close);
  menu.addEventListener("click", function () {
    sheet.hidden = !sheet.hidden;
  });
  drw.addEventListener("click", function () {
    mobDrawer();
  });
  info.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest("button")) return;
    mobDrawer(true);
  });
  b.appendChild(menu);
  b.appendChild(drw);
  b.appendChild(info);
  b.appendChild(sheet);
}
function mobDrawer(open) {
  var b = document.body;
  var on = open === undefined ? !b.classList.contains("mobdr") : !!open;
  b.classList.toggle("mobdr", on);
  var d = document.getElementById("mobdrw");
  if (d) d.textContent = on ? "\u25b6" : "\u25c0";
}
/* the gold bar moves into the header while Mobile mode is on */
function mobGold(on) {
  var hud = document.getElementById("sidehud"),
    top = document.querySelector(".top");
  if (!hud || !top) return;
  if (on) {
    if (hud.parentNode === top) return;
    MOBHOME = { p: hud.parentNode, n: hud.nextSibling };
    top.insertBefore(hud, top.querySelector(".status"));
  } else if (MOBHOME) {
    MOBHOME.p.insertBefore(hud, MOBHOME.n);
    MOBHOME = null;
  }
}
/* the game height follows the visible area (browser bars sliding in and out) */
function mobVh() {
  var vv = window.visualViewport,
    h = vv ? vv.height : window.innerHeight,
    t = vv ? vv.offsetTop : 0,
    r = document.documentElement.style;
  r.setProperty("--mobvh", Math.round(h) + "px");
  r.setProperty("--mobtop", Math.round(t) + "px");
}
var MOBSIZES = ["small", "normal", "large", "xlarge"];
function mobSizeIdx() {
  var i = MOBSIZES.indexOf(SETST.mobsz);
  return i < 0 ? 1 : i;
}
/* the screen stays awake while a game is on screen in Mobile mode (Wake Lock, silently skipped when the browser has none) */
var MOBWL = null;
function mobWake() {
  try {
    var want = mobOn() && typeof perfGame === "function" && perfGame();
    if (want && !MOBWL && navigator.wakeLock && navigator.wakeLock.request) {
      MOBWL = 1;
      navigator.wakeLock
        .request("screen")
        .then(function (l) {
          if (!(mobOn() && perfGame())) {
            l.release();
            MOBWL = null;
            return;
          }
          MOBWL = l;
          l.addEventListener("release", function () {
            if (MOBWL === l) MOBWL = null;
          });
        })
        .catch(function () {
          MOBWL = null;
        });
    } else if (!want && MOBWL && MOBWL !== 1) {
      var l = MOBWL;
      MOBWL = null;
      l.release();
    }
  } catch (e) {
    MOBWL = null;
  }
}
function mobApply() {
  var b = document.body,
    on = mobOn();
  if (on) mobEls();
  b.classList.toggle("mob", on);
  if (on) mobVh();
  var lan = window.innerWidth > window.innerHeight;
  b.classList.toggle("moblan", on && lan);
  b.classList.toggle("mobport", on && !lan);
  b.classList.toggle("mobfast", on && SETST.mobfast !== false);
  [0, 1, 2, 3].forEach(function (i) {
    b.classList.toggle("mobsz" + i, on && mobSizeIdx() === i);
  });
  if (!on) {
    b.classList.remove("mobdr");
    var sh = document.getElementById("mobsheet");
    if (sh) sh.hidden = true;
  }
  try {
    mobGold(on);
  } catch (e) {}
  if (on) mobInfo();
  mobWake();
}
function mobInfo() {
  var el = document.getElementById("mobinfo");
  if (!el) return;
  var n = document.getElementById("zname"),
    i = document.getElementById("zinfo");
  var t =
    n && i && G && G.ph !== undefined && !/^No space/.test(n.textContent)
      ? n.textContent + (i.textContent ? ": " + i.textContent : "")
      : "";
  var sp = document.getElementById("mobinfot") || el;
  if (sp.textContent !== t) sp.textContent = t;
  el.hidden = !t || !!(UI && UI.screen !== "game");
}
(function () {
  var r0 = render;
  render = function () {
    r0.apply(this, arguments);
    if (document.body.classList.contains("mob")) {
      try {
        mobInfo();
      } catch (e) {}
    }
  };
  window.addEventListener("resize", mobApply);
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", mobVh);
    window.visualViewport.addEventListener("scroll", mobVh);
  }
  window.addEventListener("orientationchange", mobApply);
  document.addEventListener("visibilitychange", mobWake);
  setInterval(mobWake, 2000);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mobApply);
  else mobApply();
})();
/* ---- touch on the map: pinch, double-tap ---- */
function mobMid() {
  var k = Object.keys(MOBTP);
  var a = MOBTP[k[0]],
    c = MOBTP[k[1]];
  return { x: (a.x + c.x) / 2, y: (a.y + c.y) / 2, d: Math.hypot(a.x - c.x, a.y - c.y) || 1 };
}
document.addEventListener("pointerdown", function (e) {
  if (e.pointerType !== "touch" || !document.body.classList.contains("mob") || !G || !UI || UI.screen !== "game") return;
  var m = e.target && e.target.closest ? e.target.closest("#map") : null;
  if (!m) return;
  MOBTP[e.pointerId] = { x: e.clientX, y: e.clientY };
  if (Object.keys(MOBTP).length === 2 && !(typeof DRAG !== "undefined" && DRAG && DRAG.on)) {
    if (typeof DRAG !== "undefined" && DRAG) dragEnd();
    PAN = null;
    var md = mobMid();
    zStop();
    MOBPINCH = { d: md.d, v: CAM.vb.slice(), p: svgPt({ clientX: md.x, clientY: md.y }) };
    NOCLICK = Date.now();
  }
});
document.addEventListener("pointermove", function (e) {
  if (!MOBTP[e.pointerId]) return;
  MOBTP[e.pointerId] = { x: e.clientX, y: e.clientY };
  if (!MOBPINCH || Object.keys(MOBTP).length < 2) return;
  var md = mobMid(),
    v0 = MOBPINCH.v,
    w = Math.min(W, Math.max(W * 0.1, (v0[2] * MOBPINCH.d) / md.d));
  var nv = zClamp([v0[0], v0[1], w]);
  camSet(nv);
  var p = svgPt({ clientX: md.x, clientY: md.y });
  nv = zClamp([nv[0] + MOBPINCH.p.x - p.x, nv[1] + MOBPINCH.p.y - p.y, nv[2]]);
  CAM.tgt = nv.slice();
  camSet(nv);
  NOCLICK = Date.now();
});
function mobUp(e) {
  var was = MOBTP[e.pointerId];
  delete MOBTP[e.pointerId];
  if (MOBPINCH && Object.keys(MOBTP).length < 2) {
    MOBPINCH = null;
    NOCLICK = Date.now();
  }
  if (!was || e.type !== "pointerup" || !document.body.classList.contains("mob")) return;
  var m = e.target && e.target.closest ? e.target.closest("#map") : null;
  if (!m || (e.target.closest && e.target.closest("[data-tok]"))) return;
  var now = Date.now();
  if (Date.now() - NOCLICK < 150) return;
  if (now - MOBTAP.t < 320 && Math.hypot(e.clientX - MOBTAP.x, e.clientY - MOBTAP.y) < 30) {
    MOBTAP.t = 0;
    mobDoubleTap(e);
  } else MOBTAP = { t: now, x: e.clientX, y: e.clientY };
}
function mobDoubleTap(e) {
  zStop();
  var v = CAM.vb.slice(),
    nv;
  if (v[2] < W * 0.7) nv = [0, 0, W, H];
  else {
    var p = svgPt(e),
      w = W * 0.45,
      h = (w * H) / W;
    nv = zClamp([p.x - w / 2, p.y - h / 2, w, h]);
  }
  CAM.tgt = nv.slice();
  camSet(nv);
  NOCLICK = Date.now();
}
document.addEventListener("pointerup", mobUp);
document.addEventListener("pointercancel", mobUp);
window.RealmMobile = { vh: mobVh, on: mobOn, apply: mobApply, drawer: mobDrawer, info: mobInfo, tp: MOBTP };
