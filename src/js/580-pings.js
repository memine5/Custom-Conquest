/* ===== pings: double-click the map to drop a marker everyone sees ===== */
var PINGT = {},
  PINGLAST = null;
function pingShow(p) {
  var svg = document.getElementById("map");
  if (!svg || !p || !isFinite(p.x) || !isFinite(p.y) || !F[p.k]) return;
  var vb = (CAM && CAM.vb) || [0, 0, W, H],
    sc = Math.max(0.35, Math.min(1.6, (vb[2] / W) * 1.15)),
    col = F[p.k].c,
    NS2 = "http://www.w3.org/2000/svg";
  var g = document.createElementNS(NS2, "g");
  g.setAttribute("class", "pingm");
  g.setAttribute("pointer-events", "none");
  g.setAttribute("transform", "translate(" + p.x + " " + p.y + ") scale(" + sc + ")");
  svg.appendChild(g);
  function mk2(t, a, par) {
    var e = document.createElementNS(NS2, t);
    for (var k in a) e.setAttribute(k, a[k]);
    (par || g).appendChild(e);
    return e;
  }
  for (var i = 0; i < 3; i++) {
    var rg = mk2("circle", { r: 6, fill: "none", stroke: col, "stroke-width": 3 });
    rg.style.transformBox = "fill-box";
    rg.style.transformOrigin = "center";
    rg.animate(
      [
        { transform: "scale(.4)", opacity: 0.95 },
        { transform: "scale(4.2)", opacity: 0 },
      ],
      { duration: 1100, delay: i * 380, iterations: 2, easing: "ease-out", fill: "both" },
    );
  }
  var pin = mk2("g", {});
  pin.appendChild(document.createElementNS(NS2, "g"));
  mk2("ellipse", { cx: 0, cy: 1, rx: 5, ry: 2, fill: "rgba(0,0,0,.45)" }, pin);
  mk2(
    "path",
    { d: "M0 0C-2 -6 -8 -9 -8 -16a8 8 0 0 1 16 0C8 -9 2 -6 0 0Z", fill: col, stroke: "#120c04", "stroke-width": 1.6 },
    pin,
  );
  mk2("circle", { cx: 0, cy: -16, r: 3.2, fill: "#fff8e2", stroke: "#120c04", "stroke-width": 1 }, pin);
  pin.animate(
    [
      { transform: "translateY(-26px)", opacity: 0 },
      { transform: "translateY(2px)", opacity: 1, offset: 0.7 },
      { transform: "translateY(0)", opacity: 1 },
    ],
    { duration: 420, easing: "cubic-bezier(.3,1.4,.6,1)", fill: "both" },
  );
  var t = mk2("text", {
    x: 0,
    y: -28,
    "text-anchor": "middle",
    style: "font:700 10px Cinzel,Georgia,serif;fill:#fff8e2;paint-order:stroke;stroke:#120c04;stroke-width:3px",
  });
  t.textContent = F[p.k].name;
  g.animate([{ opacity: 1 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: 4200, fill: "forwards" });
  setTimeout(function () {
    g.remove();
  }, 4300);
}
function pingRelay(k, x, y) {
  var now = Date.now();
  if (!(k >= 1 && k <= 4) || !isFinite(x) || !isFinite(y)) return;
  if (PINGT[k] && now - PINGT[k] < 450) return;
  PINGT[k] = now;
  var p = { k: k, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
  pingShow(p);
  if (NET.role === "host")
    NET.conns.forEach(function (c) {
      if (c && c.open) c.send({ t: "ping", p: p });
    });
}
function pingSend(x, y) {
  if (NET.role === "guest") {
    if (NET.conn && NET.conn.open) NET.conn.send({ t: "ping", x: x, y: y });
    return;
  }
  pingRelay(NET.role === "host" ? 1 : acting, x, y);
}
(function () {
  var last = null;
  document.addEventListener(
    "pointerup",
    function (e) {
      var m = e.target && e.target.closest ? e.target.closest("#map") : null;
      if (!m || !G || !UI || UI.screen !== "game" || (e.button !== undefined && e.button !== 0)) return;
      var now = performance.now();
      if (last && now - last.t < 350 && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 14) {
        last = null;
        try {
          var pt = m.createSVGPoint();
          pt.x = e.clientX;
          pt.y = e.clientY;
          var q = pt.matrixTransform(m.getScreenCTM().inverse());
          pingSend(q.x, q.y);
        } catch (er) {}
        return;
      }
      last = { t: now, x: e.clientX, y: e.clientY };
    },
    true,
  );
})();
