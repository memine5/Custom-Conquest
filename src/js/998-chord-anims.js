/* ===== Chord animations (request FD): draw = lute strum, discard = notes scatter ===== */
var CHORDKF = [
  { opacity: 0, transform: "translateY(16px) scale(.92)", filter: "brightness(1.8)" },
  { opacity: 0, transform: "translateY(16px) scale(.92)", filter: "brightness(1.8)", offset: 0.5 },
  { opacity: 1, transform: "translateY(-4px) scale(1.02)", filter: "brightness(1.3)", offset: 0.75 },
  { opacity: 1, transform: "none", filter: "none" },
];
var CHNOTES = ["♪", "♫", "♩", "♬"],
  CHCOL = ["#e6d0f5", "#c9a0e8", "#9b59b6", "#f2e8d0"];
/* draw: a lute swings in from the left, a strum sweeps across it, six notes fly up and the card appears out of them */
function chordDrawFx(L, W, H, dur) {
  var lute = dfxEl(L, "dcho", "left:" + (W * 0.5 - 34).toFixed(0) + "px;top:" + (H * 0.42).toFixed(0) + "px;font-size:68px;line-height:1;z-index:13", "🪕"),
    cx = W * 0.5,
    cy = H * 0.5;
  lute.animate(
    [
      { transform: "translateX(" + (-W * 0.8).toFixed(0) + "px) rotate(-30deg)", opacity: 0 },
      { transform: "translateX(0) rotate(-10deg)", opacity: 1, offset: 0.2 },
      { transform: "translateX(0) rotate(-4deg)", opacity: 1, offset: 0.32 },
      { transform: "translateX(0) rotate(-12deg)", opacity: 1, offset: 0.4 },
      { transform: "translateX(0) rotate(-10deg)", opacity: 1, offset: 0.6 },
      { transform: "translateX(0) rotate(-10deg)", opacity: 0 },
    ],
    { duration: dur, easing: "ease-out", fill: "both" },
  );
  /* the strum: a bright sweep across the strings */
  var st = dfxEl(L, "dcho", "left:" + (cx - 40).toFixed(0) + "px;top:" + (cy - 14).toFixed(0) + "px;width:80px;height:5px;border-radius:3px;background:linear-gradient(90deg,transparent,#fff,transparent);z-index:14");
  st.animate(
    [
      { transform: "translateY(-14px) scaleX(.3)", opacity: 0 },
      { transform: "translateY(-14px) scaleX(.3)", opacity: 0, offset: 0.28 },
      { transform: "translateY(0) scaleX(1)", opacity: 1, offset: 0.34 },
      { transform: "translateY(26px) scaleX(1.2)", opacity: 0, offset: 0.46 },
      { transform: "translateY(26px)", opacity: 0 },
    ],
    { duration: dur, easing: "ease-out", fill: "both" },
  );
  for (var i = 0; i < 6; i++) {
    var n = dfxEl(L, "dcho", "left:" + (cx - 9 + (i - 2.5) * 12).toFixed(0) + "px;top:" + (cy - 6).toFixed(0) + "px;font-size:22px;line-height:1;color:" + CHCOL[i % 4] + ";z-index:13;text-shadow:0 0 6px #9b59b6", CHNOTES[i % 4]),
      dx = (i - 2.5) * rnd(22, 34),
      dy = -rnd(60, 110);
    n.animate(
      [
        { transform: "translate(0,0) scale(.4)", opacity: 0 },
        { transform: "translate(0,0) scale(.4)", opacity: 0, offset: 0.3 + i * 0.015 },
        { transform: "translate(" + (dx * 0.5).toFixed(0) + "px," + (dy * 0.5).toFixed(0) + "px) scale(1.1) rotate(" + rnd(-20, 20).toFixed(0) + "deg)", opacity: 1, offset: 0.5 },
        { transform: "translate(" + dx.toFixed(0) + "px," + dy.toFixed(0) + "px) scale(1) rotate(" + rnd(-30, 30).toFixed(0) + "deg)", opacity: 0 },
      ],
      { duration: dur, easing: "ease-out", fill: "both" },
    );
  }
  /* a ring of sound from the strings */
  var rg = dfxEl(L, "dcho", "left:" + (cx - 20).toFixed(0) + "px;top:" + (cy - 20).toFixed(0) + "px;width:40px;height:40px;border-radius:50%;border:3px solid rgba(201,160,232,.8);z-index:12");
  rg.animate(
    [
      { transform: "scale(.3)", opacity: 0 },
      { transform: "scale(.3)", opacity: 0, offset: 0.32 },
      { transform: "scale(.6)", opacity: 0.9, offset: 0.36 },
      { transform: "scale(4)", opacity: 0 },
    ],
    { duration: dur, easing: "ease-out", fill: "both" },
  );
}
/* discard: the card comes apart into musical notes that drift up and away */
function chordDisc(c, L, W, H, A, E) {
  var T = 1500;
  A(c, [{ opacity: 1, filter: "none", transform: "none" }, { opacity: 0.8, filter: "brightness(1.5)", transform: "scale(1.03)", offset: 0.3 }, { opacity: 0, filter: "brightness(2)", transform: "scale(.9)" }], { duration: 560, easing: "ease-in" });
  for (var i = 0; i < 18; i++) {
    var x = rnd(W * 0.08, W * 0.85),
      y = rnd(H * 0.1, H * 0.85),
      n = E("dcho", "left:" + x.toFixed(0) + "px;top:" + y.toFixed(0) + "px;font-size:" + rnd(18, 30).toFixed(0) + "px;line-height:1;color:" + CHCOL[i % 4] + ";z-index:10;text-shadow:0 0 6px #9b59b6", CHNOTES[i % 4]);
    A(
      n,
      [
        { transform: "translate(0,0) scale(.5) rotate(0)", opacity: 0 },
        { transform: "translate(" + rnd(-8, 8).toFixed(0) + "px," + rnd(-14, -6).toFixed(0) + "px) scale(1) rotate(" + rnd(-15, 15).toFixed(0) + "deg)", opacity: 1, offset: 0.2 },
        { transform: "translate(" + rnd(-40, 40).toFixed(0) + "px," + (-rnd(70, 150)).toFixed(0) + "px) scale(.9) rotate(" + rnd(-40, 40).toFixed(0) + "deg)", opacity: 0 },
      ],
      { duration: rnd(900, 1300), delay: rnd(0, 220), easing: "ease-out" },
    );
  }
  return T;
}
window.RealmChordFx = { chordDrawFx: chordDrawFx, chordDisc: chordDisc, CHORDKF: CHORDKF };
