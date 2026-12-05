/* ===== Smoke animations: "Shade and form" (draw) and "Shredded by wind" (discard) ===== */
/* draw: a dark shade of the card appears a step to the side, slides into the card, and the card forms out of it in a few puffs of smoke */
var SMOKEKF = [
  { opacity: 0 },
  { opacity: 0, offset: 0.62 },
  { opacity: 1 },
];
function smokeDrawFx(L, W, H, dur) {
  var sh = dfxEl(
    L,
    "dsmo",
    "left:" + (W * 0.28).toFixed(0) + "px;top:0;width:" + W + "px;height:" + H + "px;border-radius:9px;background:#0f0a16;box-shadow:0 0 14px 3px rgba(123,106,156,.7);z-index:9",
  );
  sh.animate(
    [
      { opacity: 0, transform: "none" },
      { opacity: 0.85, transform: "none", offset: 0.3 },
      { opacity: 0.85, transform: "translateX(" + (-W * 0.28).toFixed(0) + "px)", offset: 0.75 },
      { opacity: 0, transform: "translateX(" + (-W * 0.28).toFixed(0) + "px)" },
    ],
    { duration: dur, easing: "ease-in-out", fill: "both" },
  );
  /* smoke particles swirling inside the shade, trailing behind it as it slides */
  for (var j = 0; j < 22; j++) {
    var sz = rnd(4, 11),
      sx = W * 0.28 + rnd(W * 0.05, W * 0.95),
      sy = rnd(H * 0.05, H * 0.95),
      q = dfxEl(
        L,
        "dsmo",
        "left:" + sx.toFixed(0) + "px;top:" + sy.toFixed(0) + "px;width:" + sz.toFixed(0) + "px;height:" + sz.toFixed(0) +
          "px;border-radius:50%;background:radial-gradient(circle,rgba(176,154,214,.85),rgba(90,70,130,.45) 55%,rgba(40,30,60,0) 75%);z-index:11",
      );
    q.animate(
      [
        { transform: "translate(0,0) scale(.4)", opacity: 0 },
        { transform: "translate(" + rnd(-6, 6).toFixed(0) + "px," + rnd(-12, 0).toFixed(0) + "px) scale(1)", opacity: 0.9, offset: 0.3 },
        { transform: "translate(" + (-W * 0.28 + rnd(-14, 6)).toFixed(0) + "px," + rnd(-26, -4).toFixed(0) + "px) scale(1.8)", opacity: 0.6, offset: 0.75 },
        { transform: "translate(" + (-W * 0.28 + rnd(-24, 8)).toFixed(0) + "px," + rnd(-48, -14).toFixed(0) + "px) scale(2.4)", opacity: 0 },
      ],
      { duration: dur * 0.8, delay: rnd(0, dur * 0.18), easing: "ease-in-out", fill: "both" },
    );
  }
  for (var i = 0; i < 8; i++) {
    var p = dfxEl(
      L,
      "dsmo",
      "left:" + (W / 2 + rnd(-W * 0.3, W * 0.3)).toFixed(0) + "px;top:" + (H / 2 + rnd(-H * 0.3, H * 0.3)).toFixed(0) +
        "px;width:" + rnd(W * 0.22, W * 0.4).toFixed(0) + "px;height:" + rnd(W * 0.22, W * 0.4).toFixed(0) +
        "px;margin:-" + (W * 0.15).toFixed(0) + "px 0 0 -" + (W * 0.15).toFixed(0) +
        "px;border-radius:50%;background:radial-gradient(circle,rgba(160,138,200,.8),rgba(96,76,138,.5) 45%,rgba(60,45,90,0) 72%);z-index:10",
    );
    p.animate(
      [
        { transform: "scale(.3)", opacity: 0 },
        { transform: "scale(1)", opacity: 0.9, offset: 0.4 },
        { transform: "translate(" + rnd(-20, 20).toFixed(0) + "px," + rnd(-30, -8).toFixed(0) + "px) scale(1.7)", opacity: 0 },
      ],
      { duration: dur * 0.45, delay: dur * 0.5 + i * 40, easing: "ease-out", fill: "both" },
    );
  }
}
/* discard: the card tears into 7 strips that stream off to the right, tumbling and fading */
function smokeDisc(c, L, W, H, A, E) {
  var T = 1500,
    n = 7;
  A(c, [{ opacity: 1 }, { opacity: 1, offset: 0.001 }, { opacity: 0 }], { duration: 40, easing: "linear" });
  for (var i = 0; i < n; i++) {
    var s = c.cloneNode(true);
    s.classList.add("dsmo");
    s.style.clipPath = "inset(" + ((i * 100) / n).toFixed(1) + "% 0 " + (100 - ((i + 1) * 100) / n).toFixed(1) + "% 0)";
    s.style.zIndex = 8;
    L.appendChild(s);
    A(
      s,
      [
        { transform: "none", opacity: 1, filter: "none" },
        {
          transform: "translate(" + (W * 1.3 + rnd(0, W * 0.4)).toFixed(0) + "px," + rnd(-H * 0.12, H * 0.12).toFixed(0) + "px) rotate(" + rnd(-30, 30).toFixed(0) + "deg)",
          opacity: 0,
          filter: "brightness(.4)",
        },
      ],
      { duration: rnd(800, 1200), delay: i * 70, easing: "ease-in" },
    );
  }
  return T;
}
window.RealmSmokeFx = { smokeDrawFx: smokeDrawFx, smokeDisc: smokeDisc, SMOKEKF: SMOKEKF };
