/* ===== Beast animations (request FA): draw = the card leaps out of the tall grass, discard = claw rake and blood ===== */
/* draw: the card waits low and dark behind the grass with a pair of amber eyes at the top middle, then leaps up out of the grass and lights up */
/* the clip hides the part of the card below the ground line, so no card shows under the grass (it moves with the card) */
var BEASTKF = [
  { opacity: 0, transform: "translateY(50%)", filter: "brightness(.04)", clipPath: "inset(-16% -16% 50% -16%)" },
  { opacity: 1, transform: "translateY(50%)", filter: "brightness(.04)", clipPath: "inset(-16% -16% 50% -16%)", offset: 0.12 },
  { opacity: 1, transform: "translateY(50%)", filter: "brightness(.04)", clipPath: "inset(-16% -16% 50% -16%)", offset: 0.5, easing: "cubic-bezier(.2,.7,.3,1)" },
  { opacity: 1, transform: "translateY(-16%)", filter: "brightness(.6)", clipPath: "inset(-16% -16% -16% -16%)", offset: 0.68, easing: "ease-in-out" },
  { opacity: 1, transform: "translateY(3%)", filter: "brightness(1)", clipPath: "inset(-16% -16% -16% -16%)", offset: 0.82 },
  { opacity: 1, transform: "none", filter: "none", clipPath: "inset(-16% -16% -16% -16%)" },
];
function beastDrawFx(L, W, H, dur) {
  var ew = 22;
  /* tall grass along the bottom: sways, then bends away to both sides as the card leaps */
  for (var i = 0; i < 22; i++) {
    var x = (i / 21) * (W - 6),
      h = H * rnd(0.3, 0.46),
      g = dfxEl(
        L,
        "dbst",
        "left:" + x.toFixed(0) + "px;top:" + (H - h + rnd(0, 8)).toFixed(0) + "px;width:5px;height:" + h.toFixed(0) +
          "px;border-radius:3px 3px 0 0;background:linear-gradient(#5aa84a,#2e6b32);transform-origin:50% 100%;z-index:12",
      ),
      sw = rnd(2, 7),
      out = x < W / 2 ? -rnd(40, 70) : rnd(40, 70);
    g.animate(
      [
        { transform: "scaleY(0)", opacity: 0 },
        { transform: "rotate(" + -sw + "deg)", opacity: 1, offset: 0.12 },
        { transform: "rotate(" + sw + "deg)", opacity: 1, offset: 0.3 },
        { transform: "rotate(" + -sw + "deg)", opacity: 1, offset: 0.5 },
        { transform: "rotate(" + out + "deg)", opacity: 0.9, offset: 0.72 },
        { transform: "rotate(" + out + "deg)", opacity: 0 },
      ],
      { duration: dur, easing: "ease-in-out", fill: "both" },
    );
  }
  /* the eyes sit at the top middle of the card: glint, blink, then ride the leap and fade as the card lights up */
  var ey = dfxEl(L, "dbst", "left:" + ((W - ew) / 2).toFixed(0) + "px;top:" + (H * 0.08).toFixed(0) + "px;width:" + ew + "px;height:8px;z-index:13");
  [0, ew - 8].forEach(function (o) {
    var e = document.createElement("i");
    e.style.cssText = "position:absolute;left:" + o + "px;top:0;width:8px;height:8px;border-radius:50%;background:#ffb21e;box-shadow:0 0 8px 2px #ffb21e";
    ey.appendChild(e);
  });
  ey.animate(
    [
      { transform: "translateY(" + (H * 0.5).toFixed(0) + "px)", opacity: 0 },
      { transform: "translateY(" + (H * 0.5).toFixed(0) + "px)", opacity: 1, offset: 0.16 },
      { transform: "translateY(" + (H * 0.5).toFixed(0) + "px)", opacity: 0.05, offset: 0.2 },
      { transform: "translateY(" + (H * 0.5).toFixed(0) + "px)", opacity: 1, offset: 0.24 },
      { transform: "translateY(" + (H * 0.5).toFixed(0) + "px)", opacity: 1, offset: 0.5, easing: "cubic-bezier(.2,.7,.3,1)" },
      { transform: "translateY(" + (-H * 0.16).toFixed(0) + "px)", opacity: 1, offset: 0.68, easing: "ease-in-out" },
      { transform: "translateY(" + (H * 0.03).toFixed(0) + "px)", opacity: 0.6, offset: 0.82 },
      { transform: "translateY(0)", opacity: 0 },
    ],
    { duration: dur, easing: "linear", fill: "both" },
  );
}
/* discard: three claw slashes appear at once and the card comes apart along them into four strips that fall away in a spray of blood */
var BEAST_CUT = { t: [0.35, 0.6, 0.85], b: [-0.05, 0.2, 0.45] };
function beastDisc(c, L, W, H, A, E) {
  var T = 1500,
    tt = [-0.5].concat(BEAST_CUT.t, [1.5]),
    bb = [-0.9].concat(BEAST_CUT.b, [1.1]);
  A(c, [{ opacity: 1 }, { opacity: 1, offset: 0.001 }, { opacity: 0 }], { duration: 40, easing: "linear" });
  for (var i = 0; i < 4; i++) {
    var s = c.cloneNode(true);
    s.classList.add("dbst");
    s.style.clipPath =
      "polygon(" + (tt[i] * 100).toFixed(1) + "% 0," + (tt[i + 1] * 100).toFixed(1) + "% 0," + (bb[i + 1] * 100).toFixed(1) + "% 100%," + (bb[i] * 100).toFixed(1) + "% 100%)";
    s.style.zIndex = 8;
    L.appendChild(s);
    A(
      s,
      [
        { transform: "none", opacity: 1, filter: "none" },
        {
          transform: "translate(" + ((i - 1.5) * W * 0.32).toFixed(0) + "px," + (H * rnd(0.5, 0.8)).toFixed(0) + "px) rotate(" + ((i - 1.5) * 9 + rnd(-4, 4)).toFixed(0) + "deg)",
          opacity: 0,
          filter: "brightness(.5) sepia(1) saturate(4) hue-rotate(-30deg)",
        },
      ],
      { duration: rnd(900, 1200), easing: "ease-in" },
    );
  }
  /* the three slashes flash on the cut lines in the same moment */
  var sv = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  sv.setAttribute("viewBox", "0 0 " + W + " " + H);
  sv.style.cssText = "left:0;top:0;width:" + W + "px;height:" + H + "px;z-index:11;overflow:visible";
  var ln = "";
  for (var k = 0; k < 3; k++) {
    var x0 = BEAST_CUT.t[k] * W,
      x1 = BEAST_CUT.b[k] * W;
    ln += '<path d="M' + (x0 + (x0 - x1) * 0.08).toFixed(1) + " " + (-H * 0.08).toFixed(1) + " L" + (x1 - (x0 - x1) * 0.08).toFixed(1) + " " + (H * 1.08).toFixed(1) + '"/>';
  }
  sv.innerHTML = '<g fill="none" stroke="#f2e2b8" stroke-width="4" stroke-linecap="round">' + ln + "</g>";
  L.appendChild(sv);
  sv.animate([{ opacity: 1 }, { opacity: 1, offset: 0.25 }, { opacity: 0 }], { duration: 520, fill: "both" });
  /* blood: drops thrown from the cuts and a few splats */
  for (var n = 0; n < 22; n++) {
    var kk = n % 3,
      u = Math.random(),
      px = (BEAST_CUT.t[kk] + (BEAST_CUT.b[kk] - BEAST_CUT.t[kk]) * u) * W,
      py = u * H,
      r = rnd(2, 5),
      dr = E("dbst", "left:" + (px - r).toFixed(0) + "px;top:" + (py - r).toFixed(0) + "px;width:" + 2 * r + "px;height:" + 2 * r + "px;border-radius:50%;background:" + pk(["#9e1a10", "#c0392b", "#7a0f08"]) + ";z-index:12");
    A(
      dr,
      [
        { transform: "translate(0,0) scale(.4)", opacity: 0 },
        { transform: "translate(" + rnd(-18, 18).toFixed(0) + "px," + rnd(-14, 6).toFixed(0) + "px) scale(1)", opacity: 1, offset: 0.2 },
        { transform: "translate(" + rnd(-50, 50).toFixed(0) + "px," + rnd(30, 120).toFixed(0) + "px) scale(.8)", opacity: 0 },
      ],
      { duration: rnd(700, 1200), delay: rnd(0, 60), easing: "ease-out" },
    );
  }
  for (var m = 0; m < 4; m++) {
    var sx = rnd(W * 0.15, W * 0.85),
      sy = rnd(H * 0.15, H * 0.85),
      sr = rnd(10, 20),
      sp = E("dbst", "left:" + (sx - sr).toFixed(0) + "px;top:" + (sy - sr).toFixed(0) + "px;width:" + 2 * sr + "px;height:" + 1.6 * sr + "px;border-radius:50% 40% 55% 45%;background:radial-gradient(#b02418,#6a0d06);z-index:9");
    A(
      sp,
      [
        { transform: "scale(0)", opacity: 0 },
        { transform: "scale(1.2)", opacity: 0.9, offset: 0.15 },
        { transform: "scale(1)", opacity: 0.8, offset: 0.55 },
        { transform: "scale(1)", opacity: 0 },
      ],
      { duration: 1200, delay: rnd(0, 80), easing: "ease-out" },
    );
  }
  return T;
}
window.RealmBeastFx = { beastDrawFx: beastDrawFx, beastDisc: beastDisc, BEASTKF: BEASTKF };
