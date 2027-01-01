/* ===== What moves on the painted map (Request KD): the colour of a captured space, clouds that part =====
   The new picture is painted at once. A small canvas per space lies over it and still shows the space as it was; for half a second its old picture is
   wiped away once around the middle (a capture) or its clouds drift apart (fog). Then the canvas is gone and nothing moves. No more than MLRMAX at once. */
var MLR = { L: [], raf: 0, n: 0 },
  MLRMS = 500,
  MLRMAX = 40;
function mlMoveOk() {
  return !reduceMo() && !document.hidden && !document.body.classList.contains("inarena");
}
function mlSheet(n, pad) {
  var b = ML.C[n].bb,
    k = Math.min(ML.k, 2),
    cv = document.createElement("canvas"),
    x = b[0] - pad,
    y = b[1] - pad,
    w = b[2] - b[0] + 2 * pad,
    h = b[3] - b[1] + 2 * pad,
    c = cv.getContext("2d");
  cv.className = "nmrun";
  cv.width = Math.ceil(w * k);
  cv.height = Math.ceil(h * k);
  cv.style.cssText = "left:" + x + "px;top:" + y + "px;width:" + w + "px;height:" + h + "px";
  c.setTransform(k, 0, 0, k, -x * k, -y * k);
  document.getElementById("nmin").appendChild(cv);
  return { cv: cv, c: c, q: ML.C[n], n: n, x: x, y: y, w: w, h: h };
}
function mlMoveStop() {
  cancelAnimationFrame(MLR.raf);
  MLR.raf = 0;
  MLR.L.forEach(function (a) {
    mlFree(a.cv);
  });
  MLR.L = [];
}
function mlGo(a, wait) {
  a.t0 = performance.now() + wait;
  MLR.L.push(a);
  MLR.n++;
  if (!MLR.raf) MLR.raf = requestAnimationFrame(mlFrame);
}
/* before the land is painted again: keep the old picture of every space that got a new owner */
function mlRunSoon(C, was, ch) {
  var L = ch.filter(function (z) {
    var w = was[z[0]],
      q = C[z[0]];
    return w && !w.fog && !q.fog && (w.o !== q.o || w.o2 !== q.o2) && !!(q.o || w.o);
  });
  if (!L.length || L.length > MLRMAX || !mlMoveOk()) return;
  L.forEach(function (z, i) {
    MLR.L.filter(function (a) { return a.n === z[0] && a.k === "run"; }).forEach(function (a) {
      mlFree(a.cv);
      MLR.L.splice(MLR.L.indexOf(a), 1);
    });
    var a = mlSheet(z[0], 1),
      B = ML.box,
      k = ML.k;
    a.k = "run";
    a.u = 0;
    a.c.save();
    a.c.beginPath();
    mlKit().cvPoly(a.c, a.q);
    a.c.clip();
    a.c.drawImage(ML.land, (a.x - B[0]) * k, (a.y - B[1]) * k, a.w * k, a.h * k, a.x, a.y, a.w, a.h);
    a.c.restore();
    /* one after the other, together with the flash of a capture (290) */
    mlGo(a, Math.min(i, 12) * 70);
  });
}
function mlPartSoon(C, was) {
  var L = [];
  C.forEach(function (q, n) {
    if (was[n] && was[n].fog && !q.fog && !q.smk && !q.veil) L.push(n);
  });
  if (!L.length || L.length > MLRMAX || !mlMoveOk()) return;
  L.forEach(function (n) {
    var a = mlSheet(n, 24);
    a.k = "fog";
    if (was[n].veil) a.q = Object.assign({}, a.q, { veil: 1 });
    mlKit().fogPart(a.c, a.q, 0);
    mlGo(a, 0);
  });
}
function mlFrame(now) {
  MLR.raf = 0;
  MLR.L.slice().forEach(function (a) {
    var u = (now - a.t0) / MLRMS;
    if (u < 0) return;
    if (u >= 1) {
      mlFree(a.cv);
      MLR.L.splice(MLR.L.indexOf(a), 1);
      return;
    }
    var c = a.c,
      p = a.q.p;
    if (a.k === "fog") {
      c.clearRect(a.x, a.y, a.w, a.h);
      mlKit().fogPart(c, a.q, u);
      return;
    }
    /* the old picture goes piece by piece, once around, starting at the top */
    var r = a.w + a.h,
      e = u * u * (3 - 2 * u);
    c.globalCompositeOperation = "destination-out";
    c.beginPath();
    c.moveTo(p[0], p[1]);
    c.arc(p[0], p[1], r, a.u * 6.2832 - 1.62, e * 6.2832 - 1.5708);
    c.closePath();
    c.fillStyle = "#000";
    c.fill();
    a.u = e;
  });
  if (MLR.L.length) MLR.raf = requestAnimationFrame(mlFrame);
}
