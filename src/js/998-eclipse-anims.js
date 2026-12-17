/* ===== Eclipse animations (requests FH, FT): tarot cards. Draw = a sun card flips over into the hand, discard = a moon card; at Night the two swap sides ===== */
/* the real card turns from edge-on to face-up while the tarot back has already turned away */
var ECLIPSEKF = [
  { opacity: 0, transform: "perspective(700px) rotateY(-90deg)", filter: "brightness(1.7)" },
  { opacity: 0, transform: "perspective(700px) rotateY(-90deg)", filter: "brightness(1.7)", offset: 0.6 },
  { opacity: 1, transform: "perspective(700px) rotateY(0deg)", filter: "brightness(1.35)", offset: 0.76 },
  { opacity: 1, transform: "none", filter: "none" },
];
var ECTCOL = {
  sun: {
    day: { bg0: "#5a1226", bg1: "#240810", hi: "#f6c860", mid: "#f2b050", acc: "#d6405a", soft: "#ffe9c0", glow: "rgba(242,176,80,.6)", band: "rgba(20,0,6,.6)" },
    night: { bg0: "#2b1236", bg1: "#0f0818", hi: "#c8b78a", mid: "#a8946a", acc: "#7a2a56", soft: "#e8dcc0", glow: "rgba(168,148,106,.4)", band: "rgba(0,0,0,.65)" },
  },
  moon: {
    day: { bg0: "#2a2f6a", bg1: "#0e1030", hi: "#cfd6ee", mid: "#9aa6d8", acc: "#6a74c4", soft: "#eef2ff", glow: "rgba(190,205,255,.5)", band: "rgba(255,255,255,.22)" },
    night: { bg0: "#1c2468", bg1: "#070a2a", hi: "#f4f7ff", mid: "#b8c4f4", acc: "#7f8cf0", soft: "#ffffff", glow: "rgba(215,228,255,.8)", band: "rgba(255,255,255,.3)" },
  },
};
var ECTN = 0;
/* Day for the viewer's own track (Night = below 0) */
function ecNight() {
  try {
    return ecV(typeof acting === "number" ? acting : 0) < 0;
  } catch (e) {
    return false;
  }
}
/* the back of a tarot card as one SVG: kind sun|moon, night = the Night colours; W x H = the card, the picture is drawn around its middle */
function ecTarot(kind, night, W, H) {
  var P = ECTCOL[kind][night ? "night" : "day"],
    vh = (100 * H) / W,
    s = Math.min(1, vh / 150),
    id = "ect" + ++ECTN,
    r = function (n) {
      return Math.round(n * 10) / 10;
    },
    o = "",
    i,
    a,
    c1,
    s1;
  o += '<defs><linearGradient id="' + id + 'g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + P.bg0 + '"/><stop offset="1" stop-color="' + P.bg1 + '"/></linearGradient>';
  o += '<radialGradient id="' + id + 'f"><stop offset="0" stop-color="' + P.soft + '"/><stop offset="1" stop-color="' + P.mid + '"/></radialGradient>';
  if (kind === "moon") o += '<mask id="' + id + 'm"><rect x="-30" y="-30" width="60" height="60" fill="#fff"/><circle cx="9" cy="-4" r="18" fill="#000"/></mask>';
  o += "</defs>";
  o += '<rect x="0" y="0" width="100" height="' + r(vh) + '" fill="url(#' + id + 'g)"/>';
  o += '<rect x="3" y="3" width="94" height="' + r(vh - 6) + '" rx="6" fill="none" stroke="' + P.hi + '" stroke-width="1.4"/>';
  o += '<rect x="6.5" y="6.5" width="87" height="' + r(vh - 13) + '" rx="4" fill="none" stroke="' + P.mid + '" stroke-width=".6" stroke-dasharray="2 1.5"/>';
  o += '<g transform="translate(50 ' + r(vh / 2) + ") scale(" + r(s) + ')">';
  /* the rays turn slowly while the card waits (the group is symmetric around its middle) */
  o += '<g class="ecrays" style="transform-box:fill-box;transform-origin:center">';
  for (i = 0; i < 16; i++) {
    a = (i * Math.PI) / 8;
    c1 = Math.cos(a);
    s1 = Math.sin(a);
    if (kind === "sun") {
      if (i % 2 === 0) {
        o += '<path d="M' + r(c1 * 24 - s1 * 3.4) + " " + r(s1 * 24 + c1 * 3.4) + " L" + r(c1 * 44) + " " + r(s1 * 44) + " L" + r(c1 * 24 + s1 * 3.4) + " " + r(s1 * 24 - c1 * 3.4) + 'Z" fill="' + P.hi + '"/>';
      } else {
        o += '<path d="M' + r(c1 * 24) + " " + r(s1 * 24) + " Q" + r(c1 * 30 - s1 * 5) + " " + r(s1 * 30 + c1 * 5) + " " + r(c1 * 34) + " " + r(s1 * 34) + " T" + r(c1 * 40) + " " + r(s1 * 40) + '" fill="none" stroke="' + P.acc + '" stroke-width="2" stroke-linecap="round"/>';
      }
    } else {
      var L2 = i % 2 === 0 ? 46 : 38;
      o += '<line x1="' + r(c1 * 26) + '" y1="' + r(s1 * 26) + '" x2="' + r(c1 * L2) + '" y2="' + r(s1 * L2) + '" stroke="' + (i % 2 ? P.acc : P.mid) + '" stroke-width="' + (i % 2 ? 1 : 1.6) + '" stroke-linecap="round" opacity=".85"/>';
    }
  }
  o += "</g>";
  o += '<circle r="22" fill="none" stroke="' + P.hi + '" stroke-width=".8"/><circle r="26" fill="none" stroke="' + P.mid + '" stroke-width=".6" stroke-dasharray="1.2 2"/>';
  if (kind === "sun") {
    o += '<circle r="17" fill="url(#' + id + 'f)" stroke="' + P.hi + '" stroke-width="1"/>';
    o += '<path d="M-9 -3 q3 -3 6 0 M3 -3 q3 -3 6 0" fill="none" stroke="' + P.bg0 + '" stroke-width="1.3" stroke-linecap="round"/>';
    o += '<path d="M0 -2 l-2 7 h3" fill="none" stroke="' + P.bg0 + '" stroke-width="1" stroke-linecap="round"/>';
    o += '<path d="M-6 9 q6 5 12 0" fill="none" stroke="' + P.acc + '" stroke-width="1.4" stroke-linecap="round"/>';
    o += '<circle cx="-9" cy="5" r="2.2" fill="' + P.acc + '" opacity=".6"/><circle cx="9" cy="5" r="2.2" fill="' + P.acc + '" opacity=".6"/>';
  } else {
    o += '<g mask="url(#' + id + 'm)"><circle r="21" fill="url(#' + id + 'f)" stroke="' + P.hi + '" stroke-width="1"/></g>';
    o += '<path d="M-10 -2 q3 3 7 1" fill="none" stroke="' + P.hi + '" stroke-width="1.2" stroke-linecap="round"/>';
    o += '<circle cx="9" cy="-4" r="18" fill="none" stroke="' + P.mid + '" stroke-width=".5" stroke-dasharray="1 2" opacity=".7"/>';
  }
  o += "</g>";
  /* corners: little suns for the sun card, little crescents for the moon card */
  [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ].forEach(function (q) {
    var x = 50 + q[0] * 36,
      y = vh / 2 + q[1] * Math.min(60, vh / 2 - 14);
    if (kind === "sun")
      o += '<g transform="translate(' + r(x) + " " + r(y) + ')"><circle r="3.2" fill="' + P.mid + '"/><path d="M0 -7 V-4.6 M0 7 V4.6 M-7 0 H-4.6 M7 0 H4.6 M-5 -5 L-3.4 -3.4 M5 5 L3.4 3.4 M-5 5 L-3.4 3.4 M5 -5 L3.4 -3.4" stroke="' + P.hi + '" stroke-width="1" stroke-linecap="round"/></g>';
    else o += '<path transform="translate(' + r(x) + " " + r(y) + ')" d="M2 -5 a5.5 5.5 0 1 0 0 10 a4.2 4.2 0 1 1 0 -10Z" fill="' + P.hi + '"/>';
  });
  if (kind === "moon") {
    for (i = 0; i < 5; i++) o += '<circle cx="' + r(50 - 16 + i * 8) + '" cy="' + r(vh / 2 + Math.min(54, vh / 2 - 18)) + '" r="2.4" fill="' + P.hi + '" fill-opacity="' + [0.15, 0.55, 1, 0.55, 0.15][i] + '" stroke="' + P.hi + '" stroke-width=".5"/>';
    [
      [18, 22, 2.4],
      [80, 30, 1.8],
      [24, 60, 1.6],
      [78, 66, 2.2],
      [14, 98, 1.8],
      [84, 104, 2.4],
      [30, 124, 1.6],
      [72, 128, 1.8],
    ].forEach(function (p) {
      var x = p[0],
        y = (p[1] / 150) * vh,
        q = p[2];
      o += '<path d="M' + x + " " + r(y - q * 2) + " L" + r(x + q * 0.5) + " " + r(y - q * 0.5) + " L" + r(x + q * 2) + " " + r(y) + " L" + r(x + q * 0.5) + " " + r(y + q * 0.5) + " L" + x + " " + r(y + q * 2) + " L" + r(x - q * 0.5) + " " + r(y + q * 0.5) + " L" + r(x - q * 2) + " " + r(y) + " L" + r(x - q * 0.5) + " " + r(y - q * 0.5) + 'Z" fill="' + P.soft + '" opacity=".85"/>';
    });
  } else {
    for (i = 0; i < 5; i++) o += '<path d="M' + r(50 - 16 + i * 8) + " " + r(vh / 2 + Math.min(54, vh / 2 - 18) - 3) + " l2.4 3 l-2.4 3 l-2.4 -3Z" + '" fill="' + P.mid + '"/>';
  }
  return { svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 ' + r(vh) + '" width="100%" height="100%" style="display:block">' + o + "</svg>", pal: P, kind: kind, night: !!night };
}
/* a ring of thin rays used for the flip burst and the flare on the discard */
function ecBurst(L, W, H, P, tail) {
  var n = 16,
    sz = Math.max(W, H) * 1.5,
    o = "",
    i;
  for (i = 0; i < n; i++) {
    var a = (i * Math.PI * 2) / n;
    o += '<line x1="' + (50 + Math.cos(a) * 18).toFixed(1) + '" y1="' + (50 + Math.sin(a) * 18).toFixed(1) + '" x2="' + (50 + Math.cos(a) * (i % 2 ? 34 : 46)).toFixed(1) + '" y2="' + (50 + Math.sin(a) * (i % 2 ? 34 : 46)).toFixed(1) + '" stroke="' + (i % 2 ? P.mid : P.hi) + '" stroke-width="' + (i % 2 ? 1.2 : 2) + '" stroke-linecap="round"/>';
  }
  var b = dfxEl(L, "dcec", "left:" + ((W - sz) / 2).toFixed(0) + "px;top:" + ((H - sz) / 2).toFixed(0) + "px;width:" + sz.toFixed(0) + "px;height:" + sz.toFixed(0) + "px;z-index:14");
  b.innerHTML = '<svg viewBox="0 0 100 100" width="100%" height="100%" style="display:block;overflow:visible">' + o + "</svg>";
  return b;
}
/* a dark (sun) or light (moon) band sweeping across the back */
function ecBand(back, W, P, kind, dur) {
  var bd = document.createElement("i");
  bd.style.cssText = "position:absolute;top:0;bottom:0;left:-60%;width:60%;background:linear-gradient(100deg,transparent 0%," + P.band + " 50%,transparent 100%);pointer-events:none";
  back.appendChild(bd);
  bd.animate(
    [
      { transform: "translateX(0)", opacity: 0 },
      { transform: "translateX(40%)", opacity: 1, offset: 0.15 },
      { transform: "translateX(" + (kind === "sun" ? 230 : 200) + "%)", opacity: 1, offset: 0.85 },
      { transform: "translateX(260%)", opacity: 0 },
    ],
    { duration: dur, easing: "ease-in-out", fill: "both" },
  );
}
/* draw: the tarot back (sun by Day, moon by Night) waits face-down while its rays turn and a band of shadow or light crosses it, then it turns edge-on and the real card flips up behind a burst of rays */
function eclipseDrawFx(L, W, H, dur) {
  var night = ecNight(),
    t = ecTarot(night ? "moon" : "sun", night, W, H),
    P = t.pal,
    back = dfxEl(L, "dcec", "left:0;top:0;width:" + W.toFixed(0) + "px;height:" + H.toFixed(0) + "px;border-radius:9px;overflow:hidden;z-index:13;box-shadow:0 0 18px " + P.glow);
  back.innerHTML = t.svg;
  back.animate(
    [
      { opacity: 0, transform: "perspective(700px) rotateY(0deg) scale(.9)" },
      { opacity: 1, transform: "perspective(700px) rotateY(0deg) scale(1)", offset: 0.12 },
      { opacity: 1, transform: "perspective(700px) rotateY(0deg) scale(1.02)", offset: 0.5 },
      { opacity: 1, transform: "perspective(700px) rotateY(90deg) scale(1.02)", offset: 0.6 },
      { opacity: 0, transform: "perspective(700px) rotateY(90deg) scale(1.02)" },
    ],
    { duration: dur, easing: "ease-in-out", fill: "both" },
  );
  var rays = back.querySelector(".ecrays");
  if (rays) rays.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(" + (night ? -50 : 50) + "deg)" }], { duration: dur, easing: "linear", fill: "both" });
  ecBand(back, W, P, t.kind, dur * 0.5);
  var bu = ecBurst(L, W, H, P);
  bu.animate(
    [
      { opacity: 0, transform: "scale(.3)" },
      { opacity: 0, transform: "scale(.3)", offset: 0.58 },
      { opacity: 0.95, transform: "scale(.7)", offset: 0.67 },
      { opacity: 0, transform: "scale(1.5)" },
    ],
    { duration: dur, easing: "ease-out", fill: "both" },
  );
}
/* discard: the card flips over to a tarot back (moon by Day, sun by Night), the back flares and cracks into drifting shadow and star dust */
function eclipseDisc(c, L, W, H, A, E) {
  var T = 1500,
    night = ecNight(),
    t = ecTarot(night ? "sun" : "moon", night, W, H),
    P = t.pal,
    back = E("dcec", "left:0;top:0;width:" + W.toFixed(0) + "px;height:" + H.toFixed(0) + "px;border-radius:9px;overflow:hidden;z-index:13;box-shadow:0 0 18px " + P.glow),
    i;
  back.innerHTML = t.svg;
  A(
    c,
    [
      { opacity: 1, transform: "perspective(700px) rotateY(0deg)" },
      { opacity: 1, transform: "perspective(700px) rotateY(88deg)", offset: 0.97 },
      { opacity: 0, transform: "perspective(700px) rotateY(90deg)" },
    ],
    { duration: T * 0.26, easing: "ease-in" },
  );
  A(
    back,
    [
      { opacity: 0, transform: "perspective(700px) rotateY(-90deg)", filter: "none" },
      { opacity: 0, transform: "perspective(700px) rotateY(-90deg)", filter: "none", offset: 0.25 },
      { opacity: 1, transform: "perspective(700px) rotateY(0deg)", filter: "brightness(1.2)", offset: 0.42 },
      { opacity: 1, transform: "perspective(700px) rotateY(0deg) scale(1.04)", filter: "brightness(1.45)", offset: 0.66 },
      { opacity: 0, transform: "perspective(700px) rotateY(0deg) scale(.97) translateY(8px)", filter: "brightness(1.9)" },
    ],
    { duration: T, easing: "ease-in-out" },
  );
  var rays = back.querySelector(".ecrays");
  if (rays) A(rays, [{ transform: "rotate(0deg)" }, { transform: "rotate(" + (night ? 40 : -40) + "deg)" }], { duration: T, easing: "linear" });
  var bu = ecBurst(L, W, H, P);
  A(
    bu,
    [
      { opacity: 0, transform: "scale(.4)" },
      { opacity: 0, transform: "scale(.4)", offset: 0.4 },
      { opacity: 0.95, transform: "scale(.8)", offset: 0.5 },
      { opacity: 0, transform: "scale(1.5)" },
    ],
    { duration: T, easing: "ease-out" },
  );
  for (i = 0; i < 26; i++) {
    var x = rnd(W * 0.08, W * 0.9),
      y = rnd(H * 0.1, H * 0.85),
      sz = rnd(3, 7),
      star = (t.kind === "moon") === (i % 3 !== 0),
      d = E("dcec", "left:" + x.toFixed(0) + "px;top:" + y.toFixed(0) + "px;width:" + sz.toFixed(1) + "px;height:" + sz.toFixed(1) + "px;border-radius:" + (star ? "50%" : "40% 60% 55% 45%") + ";background:" + (star ? [P.hi, P.soft, P.mid][i % 3] : P.band.replace(/[\d.]+\)$/, "0.8)")) + ";box-shadow:0 0 " + (star ? 6 : 8) + "px " + (star ? P.glow : "rgba(0,0,0,.6)") + ";z-index:15");
    A(
      d,
      [
        { transform: "translate(0,0) scale(.4)", opacity: 0 },
        { transform: "translate(" + rnd(-6, 6).toFixed(0) + "px," + rnd(-4, 4).toFixed(0) + "px) scale(1)", opacity: 1, offset: 0.2 },
        { transform: "translate(" + rnd(-30, 30).toFixed(0) + "px," + rnd(40, 110).toFixed(0) + "px) scale(.6)", opacity: 0 },
      ],
      { duration: rnd(800, 1100), delay: T * 0.62 + rnd(0, 250), easing: "ease-in" },
    );
  }
  return T;
}
window.RealmEclipseFx = { eclipseDrawFx: eclipseDrawFx, eclipseDisc: eclipseDisc, ECLIPSEKF: ECLIPSEKF, ecTarot: ecTarot, ecNight: ecNight };
