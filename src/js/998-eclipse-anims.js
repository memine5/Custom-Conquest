/* ===== Eclipse animations (request FH): draw = Eclipse pass, discard = Burnt gold ===== */
var ECLIPSEKF = [
  { opacity: 0, transform: "scale(.9)", filter: "brightness(1.8)" },
  { opacity: 0, transform: "scale(.9)", filter: "brightness(1.8)", offset: 0.55 },
  { opacity: 1, transform: "scale(1.02)", filter: "brightness(1.4)", offset: 0.75 },
  { opacity: 1, transform: "none", filter: "none" },
];
/* draw: a gold sun shows, a dark disc slides across it, only a ring of gold is left and the card appears inside the ring while the sun fades */
function eclipseDrawFx(L, W, H, dur) {
  var cx = W * 0.5,
    cy = H * 0.5,
    R = Math.min(W, H) * 0.3,
    sun = dfxEl(L, "dcec", "left:" + (cx - R).toFixed(0) + "px;top:" + (cy - R).toFixed(0) + "px;width:" + (2 * R).toFixed(0) + "px;height:" + (2 * R).toFixed(0) + "px;border-radius:50%;background:radial-gradient(#fff3c4,#f7d56a 60%,#f0a830);box-shadow:0 0 40px #f0a830;z-index:12"),
    mo = dfxEl(L, "dcec", "left:" + (cx - R).toFixed(0) + "px;top:" + (cy - R).toFixed(0) + "px;width:" + (2 * R).toFixed(0) + "px;height:" + (2 * R).toFixed(0) + "px;border-radius:50%;background:#0b0d1a;z-index:13"),
    ring = dfxEl(L, "dcec", "left:" + (cx - R * 1.25).toFixed(0) + "px;top:" + (cy - R * 1.25).toFixed(0) + "px;width:" + (2.5 * R).toFixed(0) + "px;height:" + (2.5 * R).toFixed(0) + "px;border-radius:50%;border:3px solid rgba(247,213,106,.9);box-shadow:0 0 20px #f0a830;z-index:11");
  sun.animate(
    [
      { opacity: 0, transform: "scale(.5)" },
      { opacity: 1, transform: "scale(1)", offset: 0.2 },
      { opacity: 1, transform: "scale(1)", offset: 0.62 },
      { opacity: 0, transform: "scale(1.1)" },
    ],
    { duration: dur, easing: "ease-out", fill: "both" },
  );
  mo.animate(
    [
      { transform: "translateX(" + (-2.4 * R).toFixed(0) + "px)", opacity: 1 },
      { transform: "translateX(" + (-2.4 * R).toFixed(0) + "px)", opacity: 1, offset: 0.18 },
      { transform: "translateX(0)", opacity: 1, offset: 0.46 },
      { transform: "translateX(0)", opacity: 1, offset: 0.58 },
      { transform: "translateX(" + (2.4 * R).toFixed(0) + "px)", opacity: 0 },
    ],
    { duration: dur, easing: "ease-in-out", fill: "both" },
  );
  ring.animate(
    [
      { opacity: 0, transform: "scale(.7)" },
      { opacity: 0, transform: "scale(.7)", offset: 0.35 },
      { opacity: 1, transform: "scale(1)", offset: 0.5 },
      { opacity: 0, transform: "scale(1.35)" },
    ],
    { duration: dur, easing: "ease-out", fill: "both" },
  );
}
/* discard: the card warms to burnt gold, curls and crumbles into gold dust that drifts up and away */
function eclipseDisc(c, L, W, H, A, E) {
  var T = 1500;
  A(
    c,
    [
      { opacity: 1, filter: "none", transform: "none" },
      { opacity: 1, filter: "sepia(1) saturate(5) brightness(1.2)", transform: "scale(1.02) rotate(1deg)", offset: 0.45 },
      { opacity: 0, filter: "sepia(1) saturate(6) brightness(1.5)", transform: "scale(.96) rotate(-2deg)" },
    ],
    { duration: T * 0.75, easing: "ease-in", fill: "both" },
  );
  for (var i = 0; i < 26; i++) {
    var x = rnd(W * 0.08, W * 0.9),
      y = rnd(H * 0.1, H * 0.9),
      s = rnd(3, 6),
      d = E("dcec", "left:" + x.toFixed(0) + "px;top:" + y.toFixed(0) + "px;width:" + s.toFixed(1) + "px;height:" + s.toFixed(1) + "px;border-radius:50%;background:" + ["#f7d56a", "#f0b84a", "#fff3c4", "#c98a2a"][i % 4] + ";box-shadow:0 0 6px #f0a830;z-index:9");
    A(
      d,
      [
        { transform: "translate(0,0) scale(.4)", opacity: 0 },
        { transform: "translate(" + rnd(-6, 6).toFixed(0) + "px," + rnd(-8, 0).toFixed(0) + "px) scale(1)", opacity: 1, offset: 0.25 },
        { transform: "translate(" + rnd(-30, 50).toFixed(0) + "px," + (-rnd(60, 140)).toFixed(0) + "px) scale(.7)", opacity: 0 },
      ],
      { duration: rnd(900, 1300), delay: rnd(250, 600), easing: "ease-out" },
    );
  }
  return T;
}
window.RealmEclipseFx = { eclipseDrawFx: eclipseDrawFx, eclipseDisc: eclipseDisc, ECLIPSEKF: ECLIPSEKF };
