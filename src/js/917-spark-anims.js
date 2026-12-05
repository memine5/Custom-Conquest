/* ===== Spark animations: Kindling (draw), Flash fire (discard), fire burst on the map, flame marks, fire wall =====
   Fire, embers and ash. All of it is skipped under prefers-reduced-motion (the callers already check). */
var SPKFL = "radial-gradient(ellipse at 50% 85%,#fff6c4 0,#ffc23a 32%,#f0701c 62%,rgba(226,87,31,0) 74%)";
function spFlameDom(L, x, yb, w, dl, dur, z) {
  var e = dfxEl(
    L,
    "dspk",
    "left:" + (x - w / 2).toFixed(0) + "px;top:" + (yb - w * 1.5).toFixed(0) + "px;width:" + w.toFixed(0) + "px;height:" +
      (w * 1.5).toFixed(0) + "px;border-radius:50% 50% 46% 46%/70% 70% 30% 30%;background:" + SPKFL +
      ";transform-origin:50% 100%;z-index:" + (z || 8),
  );
  e.animate(
    [
      { transform: "scale(.15,.1)", opacity: 0 },
      { transform: "scale(1,1)", opacity: 1, offset: 0.25 },
      { transform: "scale(.85,1.15) skewX(5deg)", opacity: 1, offset: 0.5 },
      { transform: "scale(1,.95) skewX(-5deg)", opacity: 0.9, offset: 0.75 },
      { transform: "scale(.4,.6)", opacity: 0 },
    ],
    { duration: dur, delay: dl, easing: "ease-out", fill: "both" },
  );
  return e;
}
function spGlowDom(L, x, y, r, dl, dur) {
  var g = dfxEl(
    L,
    "dspk",
    "left:" + (x - r).toFixed(0) + "px;top:" + (y - r).toFixed(0) + "px;width:" + (2 * r).toFixed(0) + "px;height:" +
      (2 * r).toFixed(0) + "px;border-radius:50%;background:radial-gradient(circle,rgba(255,190,80,.85),rgba(240,100,30,.45) 45%,rgba(240,100,30,0) 72%);z-index:3",
  );
  g.animate(
    [
      { transform: "scale(.3)", opacity: 0 },
      { transform: "scale(1)", opacity: 1, offset: 0.35 },
      { transform: "scale(1.4)", opacity: 0 },
    ],
    { duration: dur, delay: dl, easing: "ease-out", fill: "both" },
  );
}
function spEmbersDom(L, x, y, n, dl, spread, rise) {
  for (var i = 0; i < n; i++) {
    var e = dfxEl(
        L,
        "dspk",
        "left:" + (x + rnd(-spread, spread)).toFixed(0) + "px;top:" + y.toFixed(0) + "px;width:" + rnd(3, 6).toFixed(1) +
          "px;height:" + rnd(3, 6).toFixed(1) + "px;border-radius:50%;box-shadow:0 0 6px 1px rgba(255,150,40,.8);background:" +
          pk(["#ffe08a", "#ffb02e", "#ff7a1a"]) + ";z-index:11",
      ),
      up = rise * rnd(0.6, 1.2);
    e.animate(
      [
        { transform: "translate(0,0) scale(1)", opacity: 0 },
        { opacity: 1, offset: 0.12 },
        { transform: "translate(" + rnd(-22, 22).toFixed(0) + "px," + -up.toFixed(0) + "px) scale(.3)", opacity: 0 },
      ],
      { duration: rnd(900, 1500), delay: dl + rnd(0, 500), easing: "ease-out", fill: "both" },
    );
  }
}
/* draw ("Kindling"): sparks strike, a flame catches and roars up, the card steps out of the fire as it dies down */
function sparkDrawFx(L, W, H, dur) {
  var k = dur / 2300,
    cx = W / 2,
    cy = H / 2;
  for (var i = 0; i < 4; i++) {
    var s = dfxEl(
      L,
      "dspk",
      "left:" + (cx + rnd(-W * 0.11, W * 0.11)).toFixed(0) + "px;top:" + (cy + H * 0.36).toFixed(0) +
        "px;font-size:" + rnd(12, 18).toFixed(0) + "px;color:#ffd27a;text-shadow:0 0 8px #ff7a1a;line-height:1;z-index:9",
      "✦",
    );
    s.animate(
      [
        { transform: "translate(-50%,-50%) scale(0)", opacity: 0 },
        { transform: "translate(-50%,-50%) scale(1.2)", opacity: 1, offset: 0.4 },
        { transform: "translate(-50%,-50%) scale(.2)", opacity: 0 },
      ],
      { duration: 360 * k, delay: i * 160 * k, fill: "both" },
    );
  }
  var yb = cy + H * 0.42;
  spGlowDom(L, cx, cy + H * 0.24, W * 0.75, 700 * k, 1400 * k);
  spFlameDom(L, cx, yb, W * 0.5, 700 * k, 1400 * k);
  spFlameDom(L, cx - W * 0.23, yb, W * 0.33, 850 * k, 1200 * k);
  spFlameDom(L, cx + W * 0.23, yb, W * 0.36, 950 * k, 1200 * k);
  spEmbersDom(L, cx, cy + H * 0.24, 10, 900 * k, W * 0.25, H * 0.37);
  /* the gold outline rides the card (same lift and size as SPARKKF) so it always hugs it, and lands with it */
  var ring = dfxEl(
    L,
    "dspk",
    "left:-1px;top:-1px;width:" + (W + 2) + "px;height:" + (H + 2) + "px;border-radius:2px;box-sizing:border-box;border:2px solid #ffd27a;box-shadow:0 0 14px 4px #ff8a2a,inset 0 0 12px 2px #ffb02e;z-index:9;transform-origin:50% 50%",
  );
  ring.animate(
    [
      { opacity: 0, transform: "translateY(30%) scale(.7)" },
      { opacity: 0, transform: "translateY(30%) scale(.7)", offset: 0.62 },
      { opacity: 1, transform: "translateY(8%) scale(.93)", offset: 0.86 },
      { opacity: 1, transform: "none", offset: 1 },
    ],
    { duration: dur, easing: "ease-out", fill: "both" },
  );
  ring.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, delay: dur, fill: "forwards" });
}
var SPARKKF = [
  { opacity: 0, transform: "translateY(30%) scale(.7)" },
  { opacity: 0, transform: "translateY(30%) scale(.7)", offset: 0.62 },
  { opacity: 1, transform: "none" },
];
/* discard ("Burn to ash"): a row of flames rides a burn front up the card, blackening it behind them, then the card crumbles into drifting ash */
function sparkDisc(c, L, W, H, A, E) {
  var T = 2100,
    BT = 1500,
    f = BT / T;
  A(c, [{ opacity: 1 }, { opacity: 1, offset: f }, { opacity: 0, offset: f + 0.02 }, { opacity: 0 }], { duration: T, easing: "linear" });
  var ch = E(
    "dspk",
    "left:0;top:0;width:" + W + "px;height:" + H + "px;border-radius:9px;background:linear-gradient(0deg,#120d07,#241a10 70%,#2e2218);transform-origin:50% 100%;z-index:7",
  );
  A(
    ch,
    [
      { transform: "scaleY(0)", opacity: 1 },
      { transform: "scaleY(1)", opacity: 1, offset: f },
      { transform: "scaleY(1)", opacity: 0.9, offset: f + 0.02 },
      { transform: "scaleY(1)", opacity: 0 },
    ],
    { duration: T, easing: "linear" },
  );
  var fr = E("dspk", "left:0;top:" + H + "px;width:" + W + "px;height:0;z-index:11");
  for (var i = 0; i < 7; i++) {
    var fw = rnd(W * 0.2, W * 0.28),
      fe = dfxEl(
        fr,
        "dspk",
        "position:absolute;display:block;left:" + (i * (W - fw)) / 6 + "px;top:" + (-fw * 1.5 + 8) + "px;width:" + fw + "px;height:" + fw * 1.5 +
          "px;border-radius:50% 50% 46% 46%/70% 70% 30% 30%;background:" + SPKFL + ";transform-origin:50% 100%",
      );
    fe.animate(
      [
        { transform: "scale(1,1)" },
        { transform: "scale(.85,1.2) skewX(6deg)" },
        { transform: "scale(1.05,.9) skewX(-6deg)" },
        { transform: "scale(.9,1.15) skewX(3deg)" },
        { transform: "scale(1,1)" },
      ],
      { duration: rnd(300, 420), delay: -rnd(0, 300), iterations: Infinity },
    );
  }
  A(
    fr,
    [
      { transform: "translateY(0)", opacity: 1 },
      { transform: "translateY(" + -(H + 6) + "px)", opacity: 1, offset: f * 0.95 },
      { transform: "translateY(" + -(H + 6) + "px)", opacity: 0, offset: f },
      { transform: "translateY(" + -(H + 6) + "px)", opacity: 0 },
    ],
    { duration: T, easing: "linear" },
  );
  spGlowDom(L, W / 2, H / 2, W * 1.1, 0, BT);
  for (var k = 0; k < 5; k++) spEmbersDom(L, W / 2, H * (1 - (k + 0.5) / 5), 3, (BT * (k + 0.5)) / 5, W * 0.4, H * 0.3);
  for (var j = 0; j < 28; j++) {
    var x = rnd(0, W),
      y = rnd(0, H),
      e = dfxEl(
        L,
        "dspk",
        "left:" + x.toFixed(0) + "px;top:" + y.toFixed(0) + "px;width:" + rnd(4, 8).toFixed(1) + "px;height:" + rnd(3, 5).toFixed(1) +
          "px;border-radius:40%;background:" + pk(["#5a554f", "#7a746c", "#3a3632", "#9a948a"]) + ";z-index:10",
      );
    A(
      e,
      [
        { transform: "translate(0,0) rotate(0)", opacity: 0 },
        { transform: "translate(0,0) rotate(0)", opacity: 0, offset: f },
        { opacity: 1, offset: f + 0.04 },
        { transform: "translate(" + rnd(-40, 40).toFixed(0) + "px," + rnd(40, 110).toFixed(0) + "px) rotate(" + rnd(-260, 260).toFixed(0) + "deg)", opacity: 0 },
      ],
      { duration: T, easing: "ease-in-out", delay: 0 },
    );
  }
  return T;
}
/* map: flame shape in SVG (outer orange, inner yellow) */
function spFlameSvg(g, x, y, s) {
  /* the flicker animation owns `transform` on the flame paths, so the position lives on a wrapping group */
  var h = el("g", { transform: "translate(" + x + " " + y + ") scale(" + s + ")" }, g);
  var o = el("path", { d: "M0 -14C7 -6 9 0 5 6C3 9.5 -3 9.5 -5 6C-9 0 -7 -6 0 -14Z", fill: "#f0701c" }, h);
  var i = el("path", { d: "M0 -8C4 -3 5 1 2.5 4.5C1 6.5 -1 6.5 -2.5 4.5C-5 1 -4 -3 0 -8Z", fill: "#ffd27a" }, h);
  o.setAttribute("class", "sp-fl");
  i.setAttribute("class", "sp-fl sp-fl2");
  return o;
}
/* map burst: flames bloom up from the space, a heat ring ripples out and embers drift up (the ring comes from mapFx) */
function sparkMapBurst(g, x, y, anim) {
  try {
    var T = pfxTop();
    if (T && g.parentNode !== T) T.appendChild(g);
  } catch (e) {}
  var gl = mfx(g, "circle", { cx: x, cy: y, r: 30, fill: "#ff9a2a", opacity: 0 });
  anim(gl, [{ opacity: 0, transform: "scale(.4)" }, { opacity: 0.45, transform: "scale(1)", offset: 0.35 }, { opacity: 0, transform: "scale(1.5)" }], { duration: 1300, easing: "ease-out" });
  for (var i = 0; i < 6; i++) {
    var fx = x + rnd(-14, 14),
      fy = y + 10 + rnd(-4, 4),
      f = mfx(g, "path", { d: "M0 -14C7 -6 9 0 5 6C3 9.5 -3 9.5 -5 6C-9 0 -7 -6 0 -14Z", fill: pk(["#f0701c", "#ffb02e", "#e2571f"]), transform: "translate(" + fx.toFixed(1) + " " + fy.toFixed(1) + ") scale(" + rnd(0.8, 1.5).toFixed(2) + ")" });
    f.style.transformBox = "fill-box";
    f.style.transformOrigin = "50% 100%";
    anim(
      f,
      [
        { transform: f.getAttribute("transform") + " scale(.1)", opacity: 0 },
        { transform: f.getAttribute("transform") + " scale(1)", opacity: 1, offset: 0.25 },
        { transform: f.getAttribute("transform") + " scale(.9,1.2)", opacity: 1, offset: 0.55 },
        { transform: f.getAttribute("transform") + " scale(.3,.5)", opacity: 0 },
      ],
      { duration: 1200, delay: i * 90, easing: "ease-out" },
    );
  }
  for (var j = 0; j < 12; j++) {
    var e = mfx(g, "circle", { cx: x + rnd(-12, 12), cy: y, r: rnd(1, 2.4), fill: pk(["#ffe08a", "#ffb02e", "#ff7a1a"]) });
    anim(
      e,
      [
        { transform: "translate(0,0)", opacity: 0 },
        { opacity: 1, offset: 0.15 },
        { transform: "translate(" + rnd(-14, 14).toFixed(0) + "px," + (-rnd(24, 48)).toFixed(0) + "px) scale(.3)", opacity: 0 },
      ],
      { duration: rnd(900, 1500), delay: 100 + rnd(0, 500), easing: "ease-out" },
    );
  }
}
/* lasting flame marks on ignited spaces and along fire walls (CSS-animated, so they keep flickering between renders) */
function sparkMark(g, cx, cy) {
  if (reduceMo()) {
    spFlameSvg(g, cx, cy + 6, 1.2);
    return;
  }
  [[-0.9, 0, 0.9, "0s"], [-9, 3, 0.7, "-.2s"], [9, 3, 0.75, "-.35s"]].forEach(function (f, i) {
    var o = spFlameSvg(g, cx + (i ? f[0] : 0), cy + 6 + (i ? f[1] : 0), f[2] * (i ? 1 : 1.35));
    o.style.animationDelay = f[3];
    o.nextSibling.style.animationDelay = f[3];
  });
  for (var i = 0; i < 3; i++) {
    var e = el("circle", { cx: cx + (i - 1) * 6, cy: cy - 2, r: 1.5, fill: "#ffb02e", class: "sp-em" }, g);
    e.style.animationDelay = i * 0.7 + "s";
  }
}
function sparkWallLine(g, a, b) {
  var dx = b.p[0] - a.p[0],
    dy = b.p[1] - a.p[1],
    len = Math.hypot(dx, dy),
    n = Math.max(3, Math.round(len / 16));
  el("line", { x1: a.p[0], y1: a.p[1], x2: b.p[0], y2: b.p[1], stroke: "#ff8a2a", "stroke-width": 5, "stroke-linecap": "round", opacity: 0.5 }, g);
  for (var i = 0; i < n; i++) {
    var t = (i + 0.5) / n,
      o = spFlameSvg(g, a.p[0] + dx * t, b.p[1] - dy * (1 - t) + 6, 0.8 + (i % 2) * 0.25);
    if (!reduceMo()) {
      o.style.animationDelay = -(i * 0.13) + "s";
      o.nextSibling.style.animationDelay = -(i * 0.13) + "s";
    }
  }
  if (!reduceMo())
    for (var j = 0; j < 4; j++) {
      var tt = (j + 0.5) / 4,
        e = el("circle", { cx: a.p[0] + dx * tt, cy: a.p[1] + dy * tt, r: 1.4, fill: "#ffb02e", class: "sp-em" }, g);
      e.style.animationDelay = j * 0.5 + "s";
    }
}
window.RealmSparkFx = { sparkDrawFx: sparkDrawFx, sparkDisc: sparkDisc, sparkMapBurst: sparkMapBurst, sparkMark: sparkMark, sparkWallLine: sparkWallLine, SPARKKF: SPARKKF };
