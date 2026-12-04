/* ===== dungeon reward float ===== */
var DFXSEEN = -1;
/* the reward text over the dungeon; cb runs once it has been read */
function dfxShow(x, cb) {
  var c = cells[x.at];
  if (!c || !tokG) {
    cb();
    return;
  }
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
  var dur = reduceMo() ? 2200 : 3600;
  if (g.animate && !reduceMo()) {
    g.animate(
      [
        { transform: "translateY(8px)", opacity: 0 },
        { transform: "translateY(0)", opacity: 1, offset: 0.12 },
        { transform: "translateY(-6px)", opacity: 1, offset: 0.8 },
        { transform: "translateY(-16px)", opacity: 0 },
      ],
      { duration: dur, easing: "ease-out", fill: "forwards" },
    );
  }
  setTimeout(function () {
    g.remove();
  }, dur + 100);
  setTimeout(cb, dur - 300);
}
function dfxWatch() {
  if (!G || !tokG) return;
  var L = G.dfx || [],
    top = G.dfxn || 0;
  if (DFXSEEN < 0) {
    DFXSEEN = top;
    return;
  }
  if (top <= DFXSEEN) return;
  /* queue this snapshot's battle animations first, so the reward always plays after the fight that earned it (a guest
     can get both in one snapshot) */
  try {
    watchBattles();
  } catch (e) {}
  L.forEach(function (x) {
    if (x.s <= DFXSEEN) return;
    if (!cells[x.at] || fogged(x.at)) return;
    /* the reward waits in the animation queue: combat, summary, then the dungeon closes and pays out */
    AQ.push({ at: x.at, anim: { dfx: x } });
  });
  runAnims();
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
