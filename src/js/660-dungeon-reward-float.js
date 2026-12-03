/* ===== dungeon reward float ===== */
var DFXSEEN = -1;
function dfxWatch() {
  if (!G || !tokG) return;
  var L = G.dfx || [],
    top = G.dfxn || 0;
  if (DFXSEEN < 0) {
    DFXSEEN = top;
    return;
  }
  if (top <= DFXSEEN) return;
  L.forEach(function (x) {
    if (x.s <= DFXSEEN) return;
    var c = cells[x.at];
    if (!c || fogged(x.at)) return;
    var par = tokG.parentNode,
      g = el("g", { class: "dfxf", "pointer-events": "none" }, par),
      col = (PAL[FC[x.k]] || PAL[0]).c;
    var yb = c.p[1] < 80 ? c.p[1] + 44 : c.p[1] - 34,
      t = el(
        "text",
        {
          x: c.p[0],
          y: yb,
          "text-anchor": "middle",
          style: "font:800 15px Cinzel,Georgia,serif;fill:#ffe08a;stroke:#1a0f02;stroke-width:4px;paint-order:stroke",
        },
        g,
      );
    t.textContent = x.tx;
    var t2 = el(
      "text",
      {
        x: c.p[0],
        y: yb - 17,
        "text-anchor": "middle",
        style:
          "font:700 9.5px system-ui,sans-serif;fill:" +
          col +
          ";stroke:#000;stroke-width:3px;paint-order:stroke;letter-spacing:.06em",
      },
      g,
    );
    t2.textContent = (F[x.k] ? F[x.k].name : "") + " clears the dungeon";
    /* keep the camera on the dungeon while the reward text shows, then zoom back out a second later */
    try {
      if (!reduceMo()) {
        camBattle(x.at);
        clearTimeout(CAMHOME_T);
        CAMHOME_T = setTimeout(function () {
          CAMHOME_T = 0;
          if (!ABUSY && !AQ.length) camHome();
        }, 1000);
      }
    } catch (e) {}
    if (g.animate && !reduceMo()) {
      g.animate(
        [
          { transform: "translateY(8px)", opacity: 0 },
          { transform: "translateY(0)", opacity: 1, offset: 0.12 },
          { transform: "translateY(-6px)", opacity: 1, offset: 0.8 },
          { transform: "translateY(-16px)", opacity: 0 },
        ],
        { duration: 3600, easing: "ease-out", fill: "forwards" },
      );
    }
    setTimeout(function () {
      g.remove();
    }, 3700);
  });
  DFXSEEN = top;
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      dfxWatch();
    } catch (e) {}
    return r;
  };
})();
