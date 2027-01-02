/* ===== Click what you see (Request KP) =====
   A press on the map or the battle window goes to the unit whose picture is under the pointer, else to the nearest one just beside it.
   The tokens keep their own handlers: when the browser would give the press to another token (their circles overlap), the press is
   stopped at the window and sent again to the right one, so card picks, hit picks, moves and drags work as they always did.
   Solid parts: a figure is drawn once small from its shapes (ucMask, kept); a round token is its circle as drawn; the number counts too.
   Only what is drawn on this screen can be found or named here. With a mouse the unit under the pointer is shown in front with a ring and
   its name (ucShow): a copy of its token in a layer of its own (#uclayer, .ucl), the tokens themselves are only faded (class ucf). */
var UC = { mask: {}, n: 0, mt: 0, cur: null, ov: null, fade: [], p: null, raf: 0, by: "", list: null },
  UCL = 130; /* a mask is UCL x UCL points, 2 units of the figure each, its middle is 0,0 */
/* where a figure is solid, or null when that can't be found out; lazy = at most one new figure per frame (undefined = ask again) */
function ucMask(f, lazy) {
  var k = figKey(f),
    m = UC.mask[k],
    now = performance.now();
  if (m !== undefined) return m;
  if (lazy && now - UC.mt < 12) return undefined;
  if (++UC.n > 90) {
    UC.mask = {};
    UC.n = 1;
  }
  m = null;
  try {
    var cv = UC.cv || (UC.cv = document.createElement("canvas")),
      c = cv.getContext("2d", { willReadFrequently: true }),
      i,
      D;
    cv.width = cv.height = UCL;
    c.setTransform(0.5, 0, 0, 0.5, UCL / 2, UCL / 2);
    figWalk(c, figNode(f), null, 1);
    D = c.getImageData(0, 0, UCL, UCL).data;
    m = new Uint8Array(UCL * UCL);
    for (i = 0; i < m.length; i++) m[i] = D[i * 4 + 3] > 70 ? 1 : 0;
  } catch (e) {
    m = null;
  }
  UC.mt = performance.now();
  return (UC.mask[k] = m);
}
function ucSolid(m, x, y) {
  var i = Math.round(x / 2 + UCL / 2),
    j = Math.round(y / 2 + UCL / 2);
  return i >= 0 && j >= 0 && i < UCL && j < UCL && m[j * UCL + i] === 1;
}
/* how far a point (in the units the token is drawn in) is from what is drawn: 0 = on it, up to max, else 1e9.
   q = {x, y, r, fig, ft, dir}: a circle, or a figure with its foot at x, ft */
function ucDist(q, px, py, max, lazy) {
  var f = q.fig,
    d;
  if (f) {
    var b = figEdge(f) || figBox(f),
      bw = figEdge(f) ? b[2] : b[0] + b[2],
      u = ((px - q.x) / f.z) * (q.dir < 0 ? -1 : 1),
      v = (py - q.ft) / f.z + 42,
      a = max / f.z,
      m,
      r,
      i;
    if (u < b[0] - a || u > bw + a || v < b[1] - a || v > 56 + a) return 1e9;
    m = ucMask(f, lazy);
    if (m) {
      if (ucSolid(m, u, v)) return 0;
      for (r = 2.5; r <= a; r += 2.5) for (i = 0; i < 12; i++) if (ucSolid(m, u + r * Math.cos(i * 0.5236), v + r * Math.sin(i * 0.5236))) return r * f.z;
      return 1e9;
    }
  }
  d = Math.hypot(px - q.x, py - q.y) - q.r;
  return d <= 0 ? 0 : d <= max ? d : 1e9;
}
/* the number beside a token */
function ucNum(q, px, py) {
  if (!q.n) return false;
  return px > q.n[0] - 1 && px < q.n[0] + q.n[2] + 1 && py > q.n[1] - q.n[3] && py < q.n[1] + 2;
}
function ucLabel(t) {
  if (!t) return null;
  var s = parseFloat(t.style.fontSize) || 10;
  return [+t.getAttribute("x"), +t.getAttribute("y"), s * 0.55 * t.textContent.length, s * 0.8];
}
/* what is drawn for a token of the map */
function ucTok(g) {
  var f = g.__fig || g.__ctf,
    c = f ? null : g.querySelector("circle"),
    k = g.getAttribute("data-tok").split("|"),
    x = +g.getAttribute("data-x"),
    y = +g.getAttribute("data-y");
  return {
    g: g,
    at: +k[0],
    o: +k[1],
    d: k[2],
    x: x,
    y: c ? +c.getAttribute("cy") || y : y,
    r: f ? 42 * f.z : c ? +c.getAttribute("r") || 9.5 : 9.5,
    fig: f || null,
    ft: f ? +g.getAttribute("data-ft") - (g.querySelector(".fgar") ? 2.5 : 0) : 0,
    dir: g.__fdir || 1,
    n: ucLabel(g.querySelector(".lbl:not(.fghp):not(.fgn2)")),
    crowd: !!g.querySelector(".fgn2"),
  };
}
/* a token somebody may choose right now (a card, a hit or a reinforcement waits for a unit) */
function ucPick(g) {
  var c = g.classList;
  return c.contains("fxtok") || c.contains("pkme") || c.contains("rfopt") || c.contains("rfsel") || c.contains("arpkopt");
}
function ucPicking() {
  return !!((fxSt && fxSt.pick) || RSEL || RTSEL || (G.battles || []).some(function (b) { return b.pk; }));
}
/* is this token standing still and on the screen? */
function ucShown(g) {
  var s = g.__gl && g.__gl.g;
  return g.isConnected && g.style.opacity !== "0" && !g.classList.contains("fgmv") && !g.classList.contains("fgact") && !(s && performance.now() < s.t0 + s.dur + 30);
}
function ucList() {
  if (!UC.list || UC.list.of !== tokG || UC.list.k !== cells) {
    UC.list = Array.prototype.map.call(tokG.querySelectorAll("g[data-tok]"), ucTok);
    UC.list.of = tokG;
    UC.list.k = cells;
  }
  return UC.list;
}
/* the space under a point of the map (spaces are the nearest-middle areas) */
function ucCell(x, y) {
  var b = -1,
    bd = 1e9;
  for (var n = 0; n < cells.length; n++) {
    var p = cells[n].p,
      d = (p[0] - x) * (p[0] - x) + (p[1] - y) * (p[1] - y);
    if (d < bd) {
      bd = d;
      b = n;
    }
  }
  return b;
}
function ucPt(g, x, y) {
  var m = g && g.getScreenCTM && g.getScreenCTM();
  if (!m) return null;
  var q = m.inverse();
  return { x: q.a * x + q.c * y + q.e, y: q.b * x + q.d * y + q.f, s: Math.hypot(m.a, m.b) || 1 };
}
/* the best of a list (back to front) for a point of the screen: {t: entry, d: distance} or null */
function ucBest(L, x, y, o) {
  var best = null,
    rank = 9,
    i,
    q,
    p,
    d,
    k,
    tol,
    pick;
  for (i = L.length - 1; i >= 0; i--) {
    q = L[i];
    if (o.at && (Math.abs(q.x - o.at.x) > 130 || Math.abs(q.y - o.at.y) > 130)) continue;
    if (!o.arena && !ucShown(q.g)) continue;
    /* its own matrix only where a style or an animation moves it */
    p = o.at && !o.own && !q.g.__an && !q.g.__gl ? o.at : ucPt(q.g, x, y);
    if (!p) return null;
    tol = o.tol / p.s;
    pick = ucPick(q.g);
    /* in a crowd the numbers are written over everybody */
    d = !ucNum(q, p.x, p.y) ? ucDist(q, p.x, p.y, tol, o.lazy) : o.arena || o.crowd[q.at] ? -1 : 0;
    if (d > 1e8) continue;
    if (d > 0 && o.cell >= 0 && q.at !== o.cell) continue;
    /* what may be chosen goes before what may not, on the picture goes before beside it */
    k = (d <= 0 ? 0 : 2) + (pick ? 0 : 1) + (d < 0 ? -0.5 : d > 0 ? d / 1000 : 0);
    if (k < rank) {
      rank = k;
      best = { t: q, d: Math.max(0, d) };
    }
  }
  return best;
}
/* the unit of the map at a point of the screen */
function ucAt(x, y, touch, lazy) {
  if (!tokG || !tokG.isConnected) return null;
  var p = ucPt(tokG, x, y),
    crowd = {},
    L;
  if (!p) return null;
  L = ucList();
  L.forEach(function (q) {
    if (q.crowd) crowd[q.at] = 1;
  });
  var n = ucCell(p.x, p.y);
  return ucBest(L, x, y, {
    at: p,
    tol: touch ? 15 : 7,
    lazy: lazy,
    cell: n,
    crowd: crowd,
    own: document.body.classList.contains("mob"),
  });
}
/* the unit of the battle window at a point of the screen */
function ucArena(x, y, touch, lazy) {
  var A = typeof ARN !== "undefined" && ARN;
  if (!A || !A.tok || !A.tg || !A.tg.isConnected) return null;
  var L = Array.prototype.map
    .call(A.tg.children, function (g) {
      var k = g.getAttribute("data-ar"),
        T = k && A.tok[k];
      if (!T || T.g !== g || T.dying || g.style.opacity === "0") return null;
      var c = T.fig ? null : g.querySelector("circle");
      return { g: g, T: T, at: A.at, o: T.e.o, d: T.e.d, x: T.x, y: T.y, r: T.fig ? 36 * T.fig.z : c ? +c.getAttribute("r") || 16 : 16, fig: T.fig || null, ft: T.ft, dir: T.dir || 1, n: T.lbl && T.lbl.textContent ? ucLabel(T.lbl) : null };
    })
    .filter(Boolean);
  return ucBest(L, x, y, { arena: 1, tol: touch ? 15 : 8, lazy: lazy, cell: -1, crowd: {} });
}
/* the token an event is about, for code that only has the event (hover texts) */
function ucOver(t) {
  if (UC.cur && UC.by !== "strip" && UC.cur.g.isConnected && UC.cur.g.hasAttribute("data-tok")) return UC.cur.g;
  return t && t.closest ? t.closest("[data-tok]") : null;
}
/* ---- send a press to the right unit ---- */
function ucSend(ev, t) {
  var P = ev.type === "pointerdown" && typeof PointerEvent === "function" ? PointerEvent : MouseEvent,
    o = { bubbles: true, cancelable: true, composed: true, view: window },
    e2;
  ["detail", "screenX", "screenY", "clientX", "clientY", "ctrlKey", "shiftKey", "altKey", "metaKey", "button", "buttons", "pointerId", "pointerType", "isPrimary", "pressure", "width", "height"].forEach(function (k) {
    if (ev[k] !== undefined) o[k] = ev[k];
  });
  e2 = new P(ev.type, o);
  e2.__uc = 1;
  ev.stopImmediatePropagation();
  if (!t.dispatchEvent(e2)) ev.preventDefault();
}
function ucPress(ev) {
  if (ev.__uc || !G || !UI || UI.screen !== "game" || !ev.target || !ev.target.closest || ev.altKey) return;
  if (typeof MKW !== "undefined" && MKW && (MKW.arm || MKW.eat || MKW.at >= 0)) return;
  /* a press of the keyboard has no place */
  if (ev.type === "click" && !ev.detail && !ev.clientX && !ev.clientY) return;
  var t = ev.target,
    touch = (ev.pointerType || UC.pt) === "touch",
    B,
    N;
  if (ev.type === "pointerdown") {
    UC.pt = ev.pointerType;
    UC.dn = [ev.clientX, ev.clientY];
  }
  /* browsers round the place of a click: where the press began is exact */
  var x = ev.clientX,
    y = ev.clientY;
  if (UC.dn && Math.abs(UC.dn[0] - x) < 3 && Math.abs(UC.dn[1] - y) < 3) {
    x = UC.dn[0];
    y = UC.dn[1];
  }
  if (ARN && ARN.svg && ARN.svg.contains(t)) {
    if (ev.type !== "click") return;
    B = ucArena(x, y, touch);
    N = t.closest("[data-ar]");
    if (B && B.t.g !== N) ucSend(ev, B.t.g);
    return;
  }
  var m = document.getElementById("map");
  if (!m || !m.contains(t)) return;
  N = t.closest("[data-tok]");
  if (!N && !t.closest("[data-cell]")) return;
  B = ucAt(x, y, touch);
  var own = B && B.t.g.style.pointerEvents === "auto";
  if (!B) return;
  if (B.t.g === N) return;
  /* pressing on units that are not yours moves the map: the space gets it */
  if (ev.type === "pointerdown" && !own) {
    if (N) ucSend(ev, cells[B.t.at].g);
    return;
  }
  ucSend(ev, B.t.g);
}
["pointerdown", "click", "contextmenu"].forEach(function (t) {
  window.addEventListener(t, ucPress, true);
});
/* ---- pointing at a unit (mouse) ---- */
function ucFade(on) {
  UC.fade.forEach(function (g) {
    g.classList.remove("ucf");
    if (!g.getAttribute("class")) g.removeAttribute("class");
  });
  UC.fade = [];
  if (!on) return;
  on.forEach(function (g) {
    g.classList.add("ucf");
    UC.fade.push(g);
  });
}
function ucOff() {
  if (UC.ov) UC.ov.remove();
  UC.ov = null;
  UC.cur = null;
  UC.by = "";
  if (UC.fade.length) ucFade();
}
function ucName(q) {
  var d = def(q.d.split("~")[0]),
    nm = q.d.slice(0, 8) === "guardian" ? guardName(q.o) : d ? d.name : "",
    n = q.T ? q.T.e.n : q.g.__fgn || parseInt((q.g.querySelector(".lbl") || {}).textContent, 10) || 1;
  return (n > 1 ? n + "\u00d7 " : "") + nm;
}
/* the unit q in front of everything, with ring and name */
function ucShow(q, by) {
  if (UC.cur && UC.cur.g === q.g && UC.by === by) return;
  ucOff();
  var par = q.T ? ARN.svg : tokG && tokG.parentNode,
    m = q.T ? ARN.svg : tokG,
    s = (ucPt(m, 0, 0) || { s: 1 }).s,
    nm = ucName(q),
    f = q.fig,
    b = f && figEdge(f),
    top = f ? q.ft - (CLTOP[f.id] || 42 - (b ? b[1] : -78)) * f.z : q.y - q.r,
    g,
    c;
  if (!par || !nm) return;
  UC.cur = q;
  UC.by = by;
  g = UC.ov = el("g", { class: "ucl", "pointer-events": "none" });
  if (!q.T) g.id = "uclayer";
  if (f) {
    var rx = (figKit().UNITART[f.id].rx || 42) * f.z;
    el("ellipse", { cx: q.x, cy: q.ft - (q.g.__ctf ? 6 : 0), rx: rx + 3.5, ry: 9 * f.z + 3.5, fill: "#ffe07a", "fill-opacity": 0.55, stroke: "#17121c", "stroke-width": 1 }, g);
  } else el("circle", { cx: q.x, cy: q.y, r: q.r + 3, fill: "#ffe07a", stroke: "#17121c", "stroke-width": 1 }, g);
  c = q.g.cloneNode(true);
  ["data-tok", "data-ar", "id"].forEach(function (a) {
    c.removeAttribute(a);
  });
  c.classList.remove("ucf", "fxtok", "arpkopt", "rfopt");
  c.classList.add("ucc");
  if (q.g.__ctf) {
    var pc = clPainted(q.g);
    if (pc) g.appendChild(pc.cloneNode(true));
  }
  g.appendChild(c);
  /* the name keeps its size on the screen, above status icons and the arrow */
  var fs = Math.max(6, 14 / s),
    up = (c.querySelector(".fgar") ? 18 : 3) + (c.querySelector(".tokkw") && f ? 9 : 0) + (q.T ? 4 : 0),
    w = nm.length * fs * 0.56 + fs,
    v = q.T ? [0, 0, ARW, ARH] : CAM.vb,
    x = Math.max(v[0] + w / 2 + 2, Math.min(v[0] + v[2] - w / 2 - 2, q.x)),
    y = Math.max(v[1] + fs * 1.5, top - up);
  el("rect", { x: x - w / 2, y: y - fs * 1.2, width: w, height: fs * 1.5, rx: fs * 0.35, fill: "#15100c", "fill-opacity": 0.92, stroke: "#ffe07a", "stroke-width": 1.2 / s }, g);
  el("text", { class: "ucn", x: x, y: y - fs * 0.1, "text-anchor": "middle", style: "font-size:" + fs.toFixed(2) + "px" }, g).textContent = nm;
  if (q.T) par.appendChild(g);
  else par.insertBefore(g, tokG.nextSibling);
  /* those drawn over it let it show */
  var L = q.T ? [] : ucList(),
    at = L.indexOf(q),
    r0 = q.r + 4;
  ucFade(
    L.filter(function (z, i) {
      return i > at && at >= 0 && z.at === q.at && z.g.isConnected && z.g.style.opacity !== "0" && Math.abs(z.x - q.x) < (r0 + z.r) * 0.85 && Math.abs(z.y - q.y) < (r0 + z.r) * 1.1;
    }).map(function (z) {
      return z.g;
    }),
  );
}
/* show the stack [space, side, look] on the map (the strip points at it) */
function ucShowKey(at, o, d) {
  var q =
    tokG &&
    ucList().filter(function (z) {
      return z.at === at && z.o === o && z.d === d && ucShown(z.g);
    })[0];
  if (q) ucShow(q, "strip");
  else ucOff();
}
function ucTick() {
  UC.raf = 0;
  var p = UC.p,
    B = null;
  if (!p) return;
  if (!G || !UI || UI.screen !== "game" || DRAG || PAN || (typeof CDRAG !== "undefined" && CDRAG && CDRAG.on) || document.body.classList.contains("camslide")) return void (UC.by !== "strip" && ucOff());
  if (ARN && ARN.svg && p.t.isConnected && ARN.svg.contains(p.t)) {
    if (!ABUSY && !AQ.length) B = ucArena(p.x, p.y, false, true);
  } else if (p.t.closest && p.t.closest("#map")) B = ucAt(p.x, p.y, false, true);
  else if (UC.by === "strip") return;
  if (B && ucPicking() && !ucPick(B.t.g)) B = null;
  if (B) ucShow(B.t, "map");
  else if (UC.cur) ucOff();
  /* a figure whose solid parts are not known yet: look again in the next frame */
  if (performance.now() - UC.mt < 12 && (!B || B.t.fig)) ucAsk();
}
function ucAsk() {
  if (!UC.raf) UC.raf = requestAnimationFrame(ucTick);
}
window.addEventListener(
  "pointermove",
  function (e) {
    if (e.pointerType !== "mouse") {
      if (UC.cur && UC.by !== "strip") ucOff();
      UC.p = null;
      return;
    }
    if (UC.p && UC.p.x === e.clientX && UC.p.y === e.clientY && UC.p.t === e.target) return;
    UC.p = { x: e.clientX, y: e.clientY, t: e.target };
    /* away from the map there is nothing to look for */
    if (UC.cur || (e.target.ownerSVGElement && e.target.closest)) ucAsk();
  },
  { capture: true, passive: true },
);
document.documentElement.addEventListener("mouseleave", function () {
  UC.p = null;
  if (UC.cur) ucOff();
});
window.RealmUnitClick = { st: UC, at: ucAt, arena: ucArena, mask: ucMask, show: ucShowKey, off: ucOff, tok: ucTok };
