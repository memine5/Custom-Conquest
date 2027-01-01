/* ===== Wheel zoom + drag pan ===== */
var PAN = null;
function zClamp(v) {
  var w = Math.min(W, Math.max(W * 0.1, v[2])),
    h = (w * H) / W;
  return [Math.max(0, Math.min(W - w, v[0])), Math.max(0, Math.min(H - h, v[1])), w, h];
}
function zStop() {
  cancelAnimationFrame(CAM.raf);
  clearTimeout(CAMHOME_T);
  CAMHOME_T = 0;
}
document.addEventListener(
  "wheel",
  function (e) {
    var m = e.target && e.target.closest ? e.target.closest("#map") : null;
    if (!m || !G || !UI || UI.screen !== "game") return;
    e.preventDefault();
    zStop();
    var v = CAM.vb.slice(),
      pt = m.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    var p = pt.matrixTransform(m.getScreenCTM().inverse()),
      dy = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1),
      f = Math.exp(Math.max(-300, Math.min(300, dy)) * 0.0018);
    var w = Math.min(W, Math.max(W * 0.1, v[2] * f)),
      k = w / v[2],
      nv = zClamp([p.x - (p.x - v[0]) * k, p.y - (p.y - v[1]) * k, w]);
    CAM.tgt = nv.slice();
    camSet(nv);
  },
  { passive: false },
);
document.addEventListener("pointerdown", function (e) {
  var tch = e.pointerType === "touch" && document.body.classList.contains("mob");
  if (!G || !UI || UI.screen !== "game" || (e.pointerType !== "mouse" && !tch) || (e.button !== 0 && e.button !== 1)) return;
  var m = e.target && e.target.closest ? e.target.closest("#map") : null;
  if (!m) return;
  /* a finger on units of your own drags them; on others it moves the map */
  if (tch && (e.target.closest("[data-tok]") || { style: {} }).style.pointerEvents === "auto") return;
  if (CAM.vb[2] >= W - 1) return;
  PAN = { x: e.clientX, y: e.clientY, v: CAM.vb.slice(), on: false, m: m };
  if (e.button === 1) e.preventDefault();
});
document.addEventListener("pointermove", function (e) {
  if (!PAN) return;
  if (DRAG) {
    PAN = null;
    return;
  }
  var dx = e.clientX - PAN.x,
    dy = e.clientY - PAN.y;
  if (!PAN.on) {
    if (Math.abs(dx) + Math.abs(dy) < 7) return;
    PAN.on = true;
    zStop();
    document.body.classList.add("panning");
  }
  var r = PAN.m.getBoundingClientRect(),
    sc = Math.max(PAN.v[2] / r.width, PAN.v[3] / r.height),
    nv = zClamp([PAN.v[0] - dx * sc, PAN.v[1] - dy * sc, PAN.v[2]]);
  CAM.tgt = nv.slice();
  camSet(nv);
});
document.addEventListener("pointerup", function () {
  if (PAN && PAN.on) {
    NOCLICK = Date.now();
    document.body.classList.remove("panning");
  }
  PAN = null;
});

function svgPt(ev) {
  var m = document.getElementById("map"),
    pt = m.createSVGPoint();
  pt.x = ev.clientX;
  pt.y = ev.clientY;
  return pt.matrixTransform(m.getScreenCTM().inverse());
}
function cellUnder(ev) {
  var e = document.elementFromPoint(ev.clientX, ev.clientY);
  if (e && e.closest) {
    var t = e.closest("[data-tok]");
    if (t && !t.classList.contains("dragghost")) return +t.getAttribute("data-tok").split("|")[0];
    var c = e.closest("[data-cell]");
    if (c) return +c.getAttribute("data-cell");
  }
  var p = svgPt(ev);
  for (var n = 0; n < cells.length; n++) {
    var f = cells[n].g && cells[n].g.querySelector("path.f");
    try {
      var dp = new DOMPoint(p.x, p.y);
      if (f && f.isPointInFill(dp)) return n;
    } catch (x) {}
  }
  return -1;
}
var RIGHTDRAG = 0;
/* no browser menu popping up when a right-drag ends */
window.addEventListener("contextmenu", function (ev) {
  if (Date.now() - RIGHTDRAG < 800) ev.preventDefault();
});
function tokDown(ev, at, o, d) {
  if (!G || !moveOn() || o !== acting || (ev.button !== undefined && ev.button > 2) || ev.button === 1 || (fxSt && fxSt.pick))
    return;
  var here = G.units.filter(function (u) {
      return u.at === at && u.owner === o && u.def === d && !u.dead && u.left > 0 && bzOk(u);
    }),
    us = here.filter(function (u) {
      return !u.on && !planLocked(u);
    });
  /* in the Plan step units that already have a plan are skipped, so one stack can be split into several plans */
  if (!us.length)
    us = here.filter(function (u) {
      return !u.on;
    });
  /* a token made only of units aboard a transporter can be dragged too (that is how they disembark) */
  if (!us.length) us = here;
  if (!us.length) return;
  DRAG = {
    sx: ev.clientX,
    sy: ev.clientY,
    at: at,
    o: o,
    d: d,
    us: us,
    on: false,
    md: { right: ev.button === 2, shift: !!ev.shiftKey },
  };
  window.addEventListener("pointermove", dragMove);
  window.addEventListener("pointerup", dragUp);
  window.addEventListener("pointercancel", dragEnd);
}
function dragMove(ev) {
  var D = DRAG;
  if (!D) return;
  var dx = ev.clientX - D.sx,
    dy = ev.clientY - D.sy;
  if (!D.on) {
    if (dx * dx + dy * dy < 64) return;
    D.on = true;
    var here = Object.keys(moveSel).filter(function (id) {
        return (
          moveSel[id] &&
          G.units.some(function (u) {
            return u.id === +id && u.at === D.at && !u.dead;
          })
        );
      }),
      ids = {};
    if (D.md && (D.md.right || D.md.shift)) {
      /* the same pick as the matching click: right = one, Shift = half, Shift + right = all but one */
      D.us.slice(0, stackCount(D.us.length, D.md, -1)).forEach(function (u) {
        ids[u.id] = true;
      });
    } else if (
      sel === D.at &&
      here.length &&
      D.us.some(function (u) {
        return moveSel[u.id];
      })
    )
      here.forEach(function (id) {
        ids[id] = true;
      });
    else
      D.us.forEach(function (u) {
        ids[u.id] = true;
      });
    moveSel = ids;
    sel = D.at;
    calcReach();
    render();
    var tk = tokAt(D.at, D.o, D.d);
    if (!tk) {
      dragEnd();
      return;
    }
    var gh = mwLift(tk);
    /* the preview shows how many units this drag moves */
    var gl = gh.querySelector("text.lbl"),
      gn = Object.keys(ids).length;
    if (gl) {
      if (gn > 1) gl.textContent = gn + "\u00d7";
      else if (gl.parentNode) gl.parentNode.removeChild(gl);
    }
    tokG.parentNode.appendChild(gh);
    D.gh = gh;
    D.x0 = +tk.getAttribute("data-x");
    D.y0 = +tk.getAttribute("data-y");
    tk.style.opacity = ".35";
    document.body.classList.add("dragging");
  }
  var p = svgPt(ev);
  D.gh.setAttribute("transform", "translate(" + (p.x - D.x0) + "," + (p.y - D.y0) + ")");
  ev.preventDefault();
}
function dragEnd() {
  window.removeEventListener("pointermove", dragMove);
  window.removeEventListener("pointerup", dragUp);
  window.removeEventListener("pointercancel", dragEnd);
  if (DRAG && DRAG.gh && DRAG.gh.parentNode) DRAG.gh.parentNode.removeChild(DRAG.gh);
  document.body.classList.remove("dragging");
  var was = DRAG;
  DRAG = null;
  return was;
}
function dragUp(ev) {
  var D = dragEnd();
  if (!D || !D.on) return;
  NOCLICK = Date.now();
  if (D.md && D.md.right) RIGHTDRAG = Date.now();
  var n = cellUnder(ev);
  if (n >= 0 && n !== D.at && reach && reach[n] > 0) {
    MVVIA = dragVia(D, n);
    moveTo(n);
  }
  else {
    var why = n >= 0 && n !== D.at ? mvWhy(moveSel, n) : "";
    bmsg = n >= 0 && n !== D.at ? "Those units can’t reach " + cells[n].name + "." + (why ? " " + why + "." : "") : "";
    if (bmsg) mvTipSay(n, why || bmsg, true, 2600);
    render();
  }
}
