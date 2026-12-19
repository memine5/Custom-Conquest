/* ===== Pact animations (request HW): draw = Fae grin (slanted eyes and a toothy grin spread in the dark, the card fades in over the lingering face),
   discard = Signed and burned (a quill signs the bottom of the card, the last stroke flares and the card burns to sparks). ===== */
var PACTKF = [
  { opacity: 0, transform: "scale(.96)", filter: "brightness(1.3)" },
  { opacity: 0, transform: "scale(.96)", filter: "brightness(1.3)", offset: 0.42 },
  { opacity: 1, transform: "none", filter: "brightness(1.1)", offset: 0.62 },
  { opacity: 1, transform: "none", filter: "none" },
];
var PACTSEQ = 0;
/* draw: two slanted eyes, a grin that spreads out from the middle (small pointed teeth), the face lingers while the card fades in */
function pactDrawFx(L, W, H, dur) {
  var id = "pg" + ++PACTSEQ,
    teeth = "",
    P = [[14, 26], [70, 72], [150, 72], [206, 26]];
  function bz(t) {
    var u = 1 - t;
    return [
      u * u * u * P[0][0] + 3 * u * u * t * P[1][0] + 3 * u * t * t * P[2][0] + t * t * t * P[3][0],
      u * u * u * P[0][1] + 3 * u * u * t * P[1][1] + 3 * u * t * t * P[2][1] + t * t * t * P[3][1],
    ];
  }
  for (var k = 0; k < 12; k++) {
    var A = bz(k / 12),
      B = bz((k + 1) / 12);
    teeth += '<polygon points="' + A[0] + "," + A[1] + " " + B[0] + "," + B[1] + " " + (A[0] + B[0]) / 2 + "," + ((A[1] + B[1]) / 2 + 13) + '" fill="#fbeaff"/>';
  }
  var f = dfxEl(
    L,
    "dcpa",
    "left:" + (W / 2 - 110).toFixed(0) + "px;top:" + (H / 2 - 85).toFixed(0) + "px;width:220px;height:170px;filter:drop-shadow(0 0 9px #e8a0ff)",
  );
  f.innerHTML =
    '<svg width="220" height="170" viewBox="0 0 220 170" fill="none"><g class="e"><path d="M28 36 Q55 24 82 42 Q55 46 28 36Z" fill="#f3d0ff"/><path d="M192 36 Q165 24 138 42 Q165 46 192 36Z" fill="#f3d0ff"/><path d="M22 20 L86 32" stroke="#e8a0ff" stroke-width="4" stroke-linecap="round"/><path d="M198 20 L134 32" stroke="#e8a0ff" stroke-width="4" stroke-linecap="round"/></g><g class="m"><clipPath id="' +
    id +
    '"><path d="M14 90 C70 136 150 136 206 90 C190 168 30 168 14 90Z"/></clipPath><path d="M14 90 C70 136 150 136 206 90 C190 168 30 168 14 90Z" fill="#1a0626" stroke="#f3d0ff" stroke-width="4" stroke-linejoin="round"/><g clip-path="url(#' +
    id +
    ')"><g transform="translate(0 64)">' +
    teeth +
    '</g></g><path d="M14 90 Q6 76 10 64 M206 90 Q214 76 210 64" stroke="#f3d0ff" stroke-width="4" stroke-linecap="round"/></g></svg>';
  var E = f.querySelector(".e"),
    M = f.querySelector(".m");
  E.style.cssText = "transform-box:fill-box;transform-origin:center";
  E.animate(
    [
      { opacity: 0, transform: "scaleY(.2)" },
      { opacity: 1, transform: "scaleY(1)", offset: 0.18 },
      { opacity: 1, transform: "scaleY(1)", offset: 0.4 },
      { opacity: 1, transform: "scaleY(.55)", offset: 0.5 },
      { opacity: 0.5, transform: "scaleY(.55)", offset: 0.8 },
      { opacity: 0, transform: "scaleY(.55)" },
    ],
    { duration: dur, fill: "both" },
  );
  M.animate(
    [
      { opacity: 1, clipPath: "inset(0 50% 0 50%)" },
      { opacity: 1, clipPath: "inset(0 50% 0 50%)", offset: 0.18 },
      { opacity: 1, clipPath: "inset(0 0 0 0)", offset: 0.45 },
      { opacity: 0.5, clipPath: "inset(0 0 0 0)", offset: 0.8 },
      { opacity: 0, clipPath: "inset(0 0 0 0)" },
    ],
    { duration: dur, fill: "both", easing: "ease-in-out" },
  );
}
/* discard: the quill signs along the bottom of the card, the signature flares and the card burns in lilac flames, leaving sparks */
function pactDisc(c, L, W, H, A, E) {
  var SX = W / 2 - 58,
    SY = H / 2 + 40,
    WD = 1000,
    g = E(
      "dcpa",
      "left:" + SX.toFixed(0) + "px;top:" + SY.toFixed(0) + "px;width:116px;height:39px;filter:drop-shadow(0 0 6px #e8a0ff)",
    );
  g.innerHTML =
    '<svg width="116" height="39" viewBox="0 0 150 50" fill="none"><path d="M6 34 C14 4 22 4 20 24 C18 44 30 8 40 22 C48 34 52 14 62 20 C72 26 66 40 80 30 C92 22 96 14 108 24 C118 32 124 28 144 14" stroke="#f3d0ff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var sp = g.querySelector("path"),
    SL = sp.getTotalLength ? sp.getTotalLength() : 300;
  sp.style.strokeDasharray = SL;
  sp.style.strokeDashoffset = SL;
  A(sp, [{ strokeDashoffset: SL }, { strokeDashoffset: 0 }], { duration: WD, easing: "linear", fill: "forwards" });
  var qu = E("dcpa", "left:0;top:0;font-size:30px;line-height:1;transform-origin:0 100%;opacity:0", "🪶"),
    t0 = performance.now();
  function step() {
    if (!qu.isConnected) return;
    var t = Math.min(1, (performance.now() - t0) / WD),
      pt = sp.getPointAtLength ? sp.getPointAtLength(SL * t) : { x: 0, y: 0 };
    qu.style.opacity = 1;
    qu.style.transform = "translate(" + (SX + pt.x * 0.773 - 4).toFixed(0) + "px," + (SY + pt.y * 0.773 - 28).toFixed(0) + "px) rotate(" + (Math.sin(t * 14) * 6).toFixed(1) + "deg)";
    if (t < 1) requestAnimationFrame(step);
    else A(qu, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "both" });
  }
  requestAnimationFrame(step);
  setTimeout(function () {
    if (!g.isConnected) return;
    A(g, [{ filter: "drop-shadow(0 0 6px #e8a0ff)" }, { filter: "drop-shadow(0 0 20px #fff) drop-shadow(0 0 30px #e8a0ff)" }], { duration: 200, fill: "both" });
    A(
      c,
      [
        { opacity: 1, filter: "none" },
        { opacity: 1, filter: "brightness(2.2) sepia(1) hue-rotate(220deg)", offset: 0.3 },
        { opacity: 0, filter: "brightness(.3)" },
      ],
      { duration: 900, fill: "both" },
    );
    for (var i = 0; i < 9; i++) {
      var f = E("dcpa", "left:" + (W / 2 + (i - 4) * 13 - 17).toFixed(0) + "px;top:" + (H / 2 + 30 - 17).toFixed(0) + "px;font-size:34px;filter:hue-rotate(250deg) saturate(1.4) brightness(1.2)", "🔥");
      A(
        f,
        [
          { transform: "translateY(0) scale(.3)", opacity: 0 },
          { transform: "translateY(-90px) scale(1.2)", opacity: 1, offset: 0.4 },
          { transform: "translateY(" + -(150 + (i % 3) * 25) + "px) scale(.5)", opacity: 0 },
        ],
        { duration: 1100, delay: i * 60, fill: "both" },
      );
    }
    for (var j = 0; j < 10; j++) {
      var d = E("dcpa", "left:" + (W / 2 + (j - 4.5) * 13 - 3).toFixed(0) + "px;top:" + (H / 2 - 3).toFixed(0) + "px;width:6px;height:6px;border-radius:50%;box-shadow:0 0 8px #e8a0ff;background:" + (j % 2 ? "#f3d0ff" : "#e8a0ff"));
      A(
        d,
        [
          { transform: "translate(0,0)", opacity: 1 },
          { transform: "translate(" + (j - 4.5) * 9 + "px," + -(70 + (j % 4) * 22) + "px)", opacity: 0 },
        ],
        { duration: 1000, delay: 300 + j * 50, fill: "both" },
      );
    }
    A(g, [{ opacity: 1 }, { opacity: 0 }], { duration: 500, delay: 200, fill: "both" });
  }, WD + 250);
  return 2600;
}
window.RealmPactFx = { pactDrawFx: pactDrawFx, pactDisc: pactDisc, PACTKF: PACTKF };
