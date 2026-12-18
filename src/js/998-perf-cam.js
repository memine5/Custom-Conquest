/* ===== Smooth camera (Request GW) =====
   Redrawing every map shape on each frame of a pan, zoom or camera glide is slow. While the camera moves, the map keeps its last
   drawn viewBox and slides/scales as one picture (a CSS transform, which the graphics card handles); PCAMIDLE ms after the last
   move the real viewBox is set and the transform cleared, so the map redraws sharp once. CAM.vb always holds the target, so code
   that reads it is unchanged; a view that reaches past the drawn picture is drawn at once (no empty edges); getScreenCTM includes the transform, so clicks and drags still land on the right place. */
var PCAM = { base: null, w: 0, h: 0, t: 0, n: 0 },
  PCAMIDLE = 120;
function pcamCommit() {
  clearTimeout(PCAM.t);
  PCAM.t = 0;
  var m = document.getElementById("map");
  if (!m) return;
  m.style.transform = "";
  m.style.transformOrigin = "";
  m.style.willChange = "";
  m.setAttribute(
    "viewBox",
    CAM.vb
      .map(function (n) {
        return n.toFixed(1);
      })
      .join(" "),
  );
  PCAM.base = null;
  document.body.classList.remove("camslide");
}
function pcamOk(m, v) {
  if (!m || reduceMo() || !m.style || UI.screen !== "game") return false;
  if (typeof window.__PCAMOFF !== "undefined" && window.__PCAMOFF) return false;
  return v[2] > 0 && v[3] > 0;
}
(function () {
  var cs0 = camSet;
  camSet = function (v) {
    var m = document.getElementById("map");
    if (!pcamOk(m, v)) {
      if (PCAM.base) {
        CAM.vb = v;
        pcamCommit();
        return;
      }
      return cs0.apply(this, arguments);
    }
    CAM.vb = v;
    if (!PCAM.base) {
      var b = m.viewBox && m.viewBox.baseVal;
      if (!b || !b.width) return cs0.apply(this, arguments);
      PCAM.base = [b.x, b.y, b.width, b.height];
      PCAM.w = m.clientWidth;
      PCAM.h = m.clientHeight;
      if (!PCAM.w || !PCAM.h) {
        PCAM.base = null;
        return cs0.apply(this, arguments);
      }
      m.style.transformOrigin = "0 0";
      m.style.willChange = "transform";
      document.body.classList.add("camslide");
    }
    var B = PCAM.base;
    /* a different shape of view cannot be reached by one uniform scale: draw it directly */
    /* or a view reaching past the drawn picture (it would show empty edges): draw it now and slide from there */
    if (Math.abs(v[2] / v[3] - B[2] / B[3]) > 0.002) {
      pcamCommit();
      return;
    }
    var e = B[2] * 0.01;
    if (v[0] < B[0] - e || v[1] < B[1] - e || v[0] + v[2] > B[0] + B[2] + e || v[1] + v[3] > B[1] + B[3] + e) {
      /* draw a wider picture around the target once (1.5x its size) and keep sliding inside it: zooming out stays smooth */
      B = PCAM.base = [v[0] - v[2] * 0.25, v[1] - v[3] * 0.25, v[2] * 1.5, v[3] * 1.5];
      m.setAttribute(
        "viewBox",
        B.map(function (n) {
          return n.toFixed(1);
        }).join(" "),
      );
    }
    var k = Math.min(PCAM.w / B[2], PCAM.h / B[3]),
      ox = (PCAM.w - B[2] * k) / 2,
      oy = (PCAM.h - B[3] * k) / 2,
      s = B[2] / v[2],
      tx = ox * (1 - s) + k * s * (B[0] - v[0]),
      ty = oy * (1 - s) + k * s * (B[1] - v[1]);
    m.style.transform = "translate(" + tx.toFixed(2) + "px," + ty.toFixed(2) + "px) scale(" + s.toFixed(5) + ")";
    PCAM.n++;
    clearTimeout(PCAM.t);
    PCAM.t = setTimeout(pcamCommit, PCAMIDLE);
  };
})();
window.RealmPerfCam = {
  set: function (v) {
    camSet(v);
  },
  commit: pcamCommit,
  st: PCAM,
};
