/* ===== Arcana animations (request FJ): draw = Quill writes, discard = a mote flying into the mana bar ===== */
/* the card stays hidden while the quill writes, then is revealed top to bottom as if the writing finished it */
var ARCANAKF = [
  { opacity: 0, clipPath: "inset(0 0 100% 0)", filter: "brightness(1.4)" },
  { opacity: 0, clipPath: "inset(0 0 100% 0)", filter: "brightness(1.4)", offset: 0.5 },
  { opacity: 1, clipPath: "inset(0 0 100% 0)", filter: "brightness(1.3)", offset: 0.52 },
  { opacity: 1, clipPath: "inset(0 0 0% 0)", filter: "brightness(1.1)", offset: 0.9 },
  { opacity: 1, clipPath: "inset(0 0 0% 0)", filter: "none" },
];
/* draw: a quill scratches indigo ink lines across blank parchment, line by line, then the parchment fades and the card is revealed */
function arcanaDrawFx(L, W, H, dur) {
  var px = W * 0.08,
    py = H * 0.08,
    pw = W * 0.84,
    ph = H * 0.84,
    sheet = dfxEl(L, "dcar", "left:" + px.toFixed(0) + "px;top:" + py.toFixed(0) + "px;width:" + pw.toFixed(0) + "px;height:" + ph.toFixed(0) + "px;border-radius:6px;background:linear-gradient(160deg,#efe3c6,#d9c8a0);box-shadow:0 0 18px rgba(75,79,214,.55)");
  sheet.animate(
    [
      { opacity: 0, transform: "scale(.92)" },
      { opacity: 1, transform: "scale(1)", offset: 0.12 },
      { opacity: 1, transform: "scale(1)", offset: 0.5 },
      { opacity: 0, transform: "scale(1.03)" },
    ],
    { duration: dur, easing: "ease-out", fill: "both" },
  );
  var n = 5,
    lt = dur * 0.46,
    per = lt / n,
    qx = px + pw * 0.1,
    qy = py + ph * 0.22,
    path = [],
    t0 = dur * 0.08;
  for (var i = 0; i < n; i++) {
    var y = py + ph * (0.2 + i * 0.14),
      w = pw * rnd(0.55, 0.8),
      ln = dfxEl(L, "dcar", "left:" + (px + pw * 0.1).toFixed(0) + "px;top:" + y.toFixed(0) + "px;width:" + w.toFixed(0) + "px;height:3px;border-radius:2px;background:#2a2f9a;transform-origin:0 50%");
    ln.animate(
      [
        { opacity: 1, transform: "scaleX(0)", offset: 0 },
        { opacity: 1, transform: "scaleX(0)", offset: (t0 + i * per) / dur },
        { opacity: 1, transform: "scaleX(1)", offset: (t0 + (i + 1) * per * 0.9) / dur },
        { opacity: 1, transform: "scaleX(1)", offset: 0.5 },
        { opacity: 0, transform: "scaleX(1)" },
      ],
      { duration: dur, easing: "linear", fill: "both" },
    );
    path.push({ x: px + pw * 0.1, y: y, off: (t0 + i * per) / dur }, { x: px + pw * 0.1 + w, y: y, off: (t0 + (i + 1) * per * 0.9) / dur });
  }
  var q = dfxEl(L, "dcar", "left:" + (qx - 6).toFixed(0) + "px;top:" + (qy - 34).toFixed(0) + "px;font-size:" + Math.max(22, W * 0.2).toFixed(0) + "px;line-height:1;transform-origin:0 100%", "🪶");
  q.animate(
    [{ opacity: 0, transform: "translate(" + (path[0].x - qx).toFixed(0) + "px," + (path[0].y - qy).toFixed(0) + "px)", offset: 0 }]
      .concat(
        path.map(function (p) {
          return { opacity: 1, transform: "translate(" + (p.x - qx).toFixed(0) + "px," + (p.y - qy).toFixed(0) + "px) rotate(-8deg)", offset: Math.min(0.98, Math.max(0.01, p.off)) };
        }),
      )
      .concat([{ opacity: 0, transform: "translate(" + (path[path.length - 1].x - qx + 20).toFixed(0) + "px," + (path[path.length - 1].y - qy - 20).toFixed(0) + "px) rotate(10deg)", offset: 0.58 }, { opacity: 0, offset: 1 }]),
    { duration: dur, easing: "linear", fill: "both" },
  );
  for (var s = 0; s < 8; s++) {
    var d = dfxEl(L, "dcar", "left:" + (px + pw * rnd(0.1, 0.8)).toFixed(0) + "px;top:" + (py + ph * rnd(0.2, 0.8)).toFixed(0) + "px;width:4px;height:4px;border-radius:50%;background:#aab0ff");
    d.animate(
      [
        { opacity: 0, transform: "translate(0,0) scale(.4)" },
        { opacity: 1, transform: "translate(0,0) scale(1)", offset: 0.15 },
        { opacity: 0, transform: "translate(" + rnd(-20, 20).toFixed(0) + "px," + (-rnd(14, 40)).toFixed(0) + "px) scale(.6)" },
      ],
      { duration: 700, delay: dur * (0.5 + s * 0.04), easing: "ease-out", fill: "both" },
    );
  }
}
/* discard: the card glows and folds into a mote of light, which flies in a curve to the mana bar and bursts into it (without a mana bar it rises and fades).
   The bar can move while the mote flies (the hand opens), so the flight is three short legs and the bar is read once at the start of each, never every frame. */
function arcanaDisc(c, L, W, H, A, E) {
  var T = 1700,
    cx = W * 0.5,
    cy = H * 0.5,
    last = null;
  /* where the mana bar is now, relative to the card's centre (null without a visible bar); read at most once per 100 ms */
  function target() {
    var now = Date.now();
    if (last && now - last.t < 100) return last.v;
    var bar = document.querySelector("#manabar .arm"),
      v = null;
    if (bar) {
      var br = bar.getBoundingClientRect(),
        lb = L.getBoundingClientRect();
      if (br.width > 0 && br.height > 0) v = { x: br.left + br.width * 0.5 - lb.left - cx, y: br.top + br.height * 0.5 - lb.top - cy };
    }
    last = { t: now, v: v };
    return v;
  }
  var t0 = target(),
    hit = !!t0;
  /* the card folds into a point of light */
  A(
    c,
    [
      { opacity: 1, filter: "none", transform: "none", borderRadius: "0" },
      { opacity: 1, filter: "brightness(1.6) saturate(1.4)", transform: "scale(1.03)", offset: 0.12 },
      { opacity: 1, filter: "brightness(2.4)", transform: "scale(.2)", borderRadius: "50%", offset: 0.34 },
      { opacity: 0, filter: "brightness(3)", transform: "scale(.04)", borderRadius: "50%", offset: 0.4 },
      { opacity: 0, transform: "scale(.04)" },
    ],
    { duration: T, easing: "ease-in", fill: "both" },
  );
  function tr(x, y, s) {
    return "translate(" + x.toFixed(0) + "px," + y.toFixed(0) + "px) scale(" + s + ")";
  }
  /* one flying dot: it appears at 40%, swings out to the side (leg 1), homes in (leg 2) and lands (leg 3), each leg aimed at the bar as it is then */
  function fly(el, dx, dy, delay, op) {
    A(el, [{ transform: tr(0, 0, 1), opacity: 0 }, { transform: tr(0, 0, 1), opacity: 0, offset: 0.85 }, { transform: tr(0, 0, 1), opacity: op }], { duration: T * 0.4, delay: delay, easing: "linear" });
    var mid = null;
    setTimeout(function () {
      var g = target() || { x: 0, y: -90 };
      mid = { x: g.x * 0.45 + (g.x >= 0 ? -1 : 1) * 40 + dx, y: g.y * 0.3 - 50 + dy };
      A(el, [{ transform: tr(0, 0, 1), opacity: op }, { transform: tr(mid.x, mid.y, 1.05), opacity: op }], { duration: T * 0.22, easing: "ease-in" });
    }, delay + T * 0.4);
    setTimeout(function () {
      var g = target() || { x: 0, y: -90 };
      A(el, [{ transform: tr(mid.x, mid.y, 1.05), opacity: op }, { transform: tr(g.x * 0.9, g.y * 0.9, 0.9), opacity: op }], { duration: T * 0.18, easing: "linear" });
    }, delay + T * 0.62);
    setTimeout(function () {
      var g = target() || { x: 0, y: -90 };
      A(
        el,
        [
          { transform: tr(g.x * 0.9, g.y * 0.9, 0.9), opacity: op },
          { transform: tr(g.x, g.y, 0.5), opacity: hit ? op : 0, offset: 0.3 },
          { transform: tr(g.x, g.y, 0.2), opacity: 0 },
        ],
        { duration: T * 0.2, easing: "ease-out" },
      );
    }, delay + T * 0.8);
  }
  var mote = E("dcar", "left:" + (cx - 9).toFixed(0) + "px;top:" + (cy - 9).toFixed(0) + "px;width:18px;height:18px;border-radius:50%;background:radial-gradient(circle,#ffffff 0%,#e8ebff 30%,#7f86ff 62%,rgba(61,53,200,0) 100%);box-shadow:0 0 16px 5px rgba(150,160,255,.85);z-index:12");
  fly(mote, 0, 0, 0, 1);
  for (var i = 0; i < 6; i++) {
    var d = E("dcar", "left:" + (cx - 3).toFixed(0) + "px;top:" + (cy - 3).toFixed(0) + "px;width:6px;height:6px;border-radius:50%;background:#aab0ff;box-shadow:0 0 6px #8e95f5;z-index:11");
    fly(d, rnd(-6, 6), rnd(-6, 6), 40 + i * 55, 0.7);
  }
  /* arrival: a ring and sparks at the bar where it is then, and the bar flashes */
  if (hit)
    setTimeout(function () {
      var g = target();
      if (!g || !L.isConnected) return;
      var ax = cx + g.x,
        ay = cy + g.y,
        ring = E("dcar", "left:" + (ax - 12).toFixed(0) + "px;top:" + (ay - 12).toFixed(0) + "px;width:24px;height:24px;border-radius:50%;border:2px solid #aab0ff;box-shadow:0 0 10px #8e95f5;z-index:12");
      A(ring, [{ opacity: 1, transform: "scale(.6)" }, { opacity: 0, transform: "scale(1.8)" }], { duration: T * 0.14, easing: "ease-out" });
      for (var k = 0; k < 8; k++) {
        var a = (k / 8) * 6.283 + rnd(-0.2, 0.2),
          sp = E("dcar", "left:" + (ax - 2).toFixed(0) + "px;top:" + (ay - 2).toFixed(0) + "px;width:4px;height:4px;border-radius:50%;background:#e8ebff;z-index:12");
        A(sp, [{ opacity: 1, transform: "translate(0,0)" }, { opacity: 0, transform: "translate(" + (Math.cos(a) * rnd(14, 26)).toFixed(0) + "px," + (Math.sin(a) * rnd(10, 20)).toFixed(0) + "px)" }], { duration: T * 0.14, easing: "ease-out" });
      }
      var b = document.querySelector("#manabar .arm");
      if (b && b.animate)
        b.animate(
          [
            { boxShadow: "0 0 0 0 rgba(150,160,255,0)", filter: "none" },
            { boxShadow: "0 0 12px 4px rgba(150,160,255,.9)", filter: "brightness(1.6)", offset: 0.3 },
            { boxShadow: "0 0 0 0 rgba(150,160,255,0)", filter: "none" },
          ],
          { duration: 600, easing: "ease-out" },
        );
    }, T * 0.86);
  return T;
}
window.RealmArcanaFx = { arcanaDrawFx: arcanaDrawFx, arcanaDisc: arcanaDisc, ARCANAKF: ARCANAKF };
