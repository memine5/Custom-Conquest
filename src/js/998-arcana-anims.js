/* ===== Arcana animations (request FJ): draw = Quill writes, discard = Ink blot ===== */
/* the card stays hidden while the quill writes, then is revealed top to bottom as if the writing finished it */
var ARCANAKF = [
  { opacity: 0, clipPath: "inset(0 0 100% 0)", filter: "brightness(1.4)" },
  { opacity: 0, clipPath: "inset(0 0 100% 0)", filter: "brightness(1.4)", offset: 0.5 },
  { opacity: 1, clipPath: "inset(0 0 100% 0)", filter: "brightness(1.3)", offset: 0.52 },
  { opacity: 1, clipPath: "inset(0 0 0% 0)", filter: "brightness(1.1)", offset: 0.9 },
  { opacity: 1, clipPath: "inset(0 0 0% 0)", filter: "none" },
];
/* draw: a quill scratches violet ink lines across blank parchment, line by line, then the parchment fades and the card is revealed */
function arcanaDrawFx(L, W, H, dur) {
  var px = W * 0.08,
    py = H * 0.08,
    pw = W * 0.84,
    ph = H * 0.84,
    sheet = dfxEl(L, "dcar", "left:" + px.toFixed(0) + "px;top:" + py.toFixed(0) + "px;width:" + pw.toFixed(0) + "px;height:" + ph.toFixed(0) + "px;border-radius:6px;background:linear-gradient(160deg,#efe3c6,#d9c8a0);box-shadow:0 0 18px rgba(155,107,255,.55)");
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
      ln = dfxEl(L, "dcar", "left:" + (px + pw * 0.1).toFixed(0) + "px;top:" + y.toFixed(0) + "px;width:" + w.toFixed(0) + "px;height:3px;border-radius:2px;background:#4a2a9a;transform-origin:0 50%");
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
    var d = dfxEl(L, "dcar", "left:" + (px + pw * rnd(0.1, 0.8)).toFixed(0) + "px;top:" + (py + ph * rnd(0.2, 0.8)).toFixed(0) + "px;width:4px;height:4px;border-radius:50%;background:#c3a6ff");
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
/* discard: ink blooms from one point over the card until it is black, then dries away and is gone */
function arcanaDisc(c, L, W, H, A, E) {
  var T = 1500,
    ox = W * rnd(0.3, 0.7),
    oy = H * rnd(0.3, 0.6),
    R = Math.hypot(W, H) * 0.75,
    blot = E("dcar", "left:" + (ox - R).toFixed(0) + "px;top:" + (oy - R).toFixed(0) + "px;width:" + (2 * R).toFixed(0) + "px;height:" + (2 * R).toFixed(0) + "px;border-radius:50%;background:radial-gradient(circle at 50% 50%,#1b0f3a 60%,#2d1766 100%);z-index:9");
  A(
    blot,
    [
      { transform: "scale(0)", opacity: 1 },
      { transform: "scale(.55)", opacity: 1, offset: 0.55, easing: "ease-out" },
      { transform: "scale(1)", opacity: 1, offset: 0.62 },
      { transform: "scale(1)", opacity: 1, offset: 0.78 },
      { transform: "scale(1)", opacity: 0 },
    ],
    { duration: T, easing: "ease-in", fill: "both" },
  );
  A(
    c,
    [
      { opacity: 1, filter: "none" },
      { opacity: 1, filter: "none", offset: 0.35 },
      { opacity: 0, filter: "brightness(.2)", offset: 0.7 },
      { opacity: 0, filter: "brightness(.2)" },
    ],
    { duration: T, easing: "linear", fill: "both" },
  );
  for (var i = 0; i < 6; i++) {
    var a = rnd(0, 6.28),
      r = rnd(4, 8),
      d = E("dcar", "left:" + (ox + Math.cos(a) * 10).toFixed(0) + "px;top:" + (oy + Math.sin(a) * 10).toFixed(0) + "px;width:" + r.toFixed(1) + "px;height:" + r.toFixed(1) + "px;border-radius:50%;background:#2d1766;z-index:10");
    A(
      d,
      [
        { transform: "translate(0,0) scale(.4)", opacity: 0 },
        { transform: "translate(" + (Math.cos(a) * rnd(40, 90)).toFixed(0) + "px," + (Math.sin(a) * rnd(40, 90)).toFixed(0) + "px) scale(1)", opacity: 1, offset: 0.35 },
        { transform: "translate(" + (Math.cos(a) * rnd(60, 120)).toFixed(0) + "px," + (Math.sin(a) * rnd(60, 120) + 30).toFixed(0) + "px) scale(.8)", opacity: 0 },
      ],
      { duration: 800, delay: 150 + i * 60, easing: "ease-out", fill: "both" },
    );
  }
  return T;
}
window.RealmArcanaFx = { arcanaDrawFx: arcanaDrawFx, arcanaDisc: arcanaDisc, ARCANAKF: ARCANAKF };
