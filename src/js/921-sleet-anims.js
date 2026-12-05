/* ===== Sleet animations: "Rising from the deep" (draw) and "Shatter" (discard) ===== */
/* draw: bubbles through dark green water, the card floats up frozen in a block of ice, and the ice melts in drips once it has fully risen */
/* Sleet's counterpart to Fate's swapping numbers: glyphs flick between runes every 70 ms, then settle on the real text */
var SLRUNES = "\u16a0\u16a2\u16a6\u16a8\u16b1\u16b2\u16b7\u16b9\u16ba\u16be\u16c1\u16c3\u16c7\u16c8\u16c9\u16ca\u16cf\u16d2\u16d6\u16d7\u16da\u16dc\u16de\u16df";
function sleetRuneChar() {
  return SLRUNES.charAt(Math.floor(Math.random() * SLRUNES.length));
}
/* every letter of the card's text becomes a rune; the runes settle back left to right so the text is real again after `settle` ms.
   Returns the number of text nodes it is swapping. */
function sleetRuneText(el, ms, settle, still) {
  var tn = [];
  (function walk(n) {
    if (n.nodeType === 3) {
      if (n.nodeValue.trim()) {
        var f = still
          ? n.nodeValue.replace(/\S/g, function () {
              return sleetRuneChar();
            })
          : null;
        tn.push({ n: n, o: n.nodeValue, f: f });
      }
    } else Array.prototype.forEach.call(n.childNodes, walk);
  })(el);
  if (!tn.length) return 0;
  var t0 = Date.now(),
    iv = setInterval(function () {
      var p = (Date.now() - t0) / (settle || ms);
      tn.forEach(function (x) {
        if (!x.n.isConnected) return;
        var len = x.o.length;
        x.n.nodeValue = x.o.replace(/\S/g, function (ch, i) {
          return i / len < p - 0.02 ? ch : x.f ? x.f.charAt(i) : sleetRuneChar();
        });
      });
      if (Date.now() - t0 >= ms) {
        clearInterval(iv);
        tn.forEach(function (x) {
          x.n.nodeValue = x.o;
        });
      }
    }, 70);
  return tn.length;
}
var SLEETFRZ = "saturate(.3) brightness(1.3) hue-rotate(150deg)";
var SLEETKF = [
  { opacity: 0, transform: "translateY(60px)", filter: SLEETFRZ },
  { opacity: 1, transform: "none", filter: SLEETFRZ, offset: 0.6 },
  { opacity: 1, transform: "none", filter: "none" },
];
function sleetDrawFx(L, W, H, dur) {
  var water = dfxEl(L, "dslt", "left:-10px;top:-10px;width:" + (W + 20) + "px;height:" + (H + 20) + "px;background:linear-gradient(180deg,rgba(11,30,34,0),rgba(11,30,34,.85));z-index:7");
  water.animate([{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: dur, fill: "both" });
  for (var i = 0; i < 16; i++) {
    var r = rnd(2, 6),
      b = dfxEl(L, "dslt", "left:" + rnd(W * 0.05, W * 0.95).toFixed(0) + "px;top:" + (H + 10) + "px;width:" + (2 * r).toFixed(0) + "px;height:" + (2 * r).toFixed(0) + "px;border-radius:50%;background:rgba(190,255,240,.55);z-index:9");
    b.animate(
      [
        { transform: "translateY(0)", opacity: 0 },
        { opacity: 0.9, offset: 0.2 },
        { transform: "translateY(" + -rnd(H * 0.5, H * 1.1).toFixed(0) + "px)", opacity: 0 },
      ],
      { duration: rnd(dur * 0.5, dur * 0.8), delay: i * (dur / 30), fill: "both" },
    );
  }
  var ice = dfxEl(L, "dslt", "left:0;top:0;width:" + W + "px;height:" + H + "px;border-radius:9px;background:linear-gradient(135deg,rgba(220,250,255,.75),rgba(150,215,235,.5));border:2px solid rgba(235,255,255,.9);box-shadow:0 0 18px rgba(160,230,255,.7);z-index:12;transform-origin:50% 100%;box-sizing:border-box");
  ice.animate(
    [
      { opacity: 0, transform: "translateY(60px)" },
      { opacity: 1, transform: "none", offset: 0.35 },
      { opacity: 1, transform: "none", offset: 0.55 },
      { opacity: 0, transform: "scaleY(.2)" },
    ],
    { duration: dur, easing: "ease-out", fill: "both" },
  );
  for (var j = 0; j < 8; j++) {
    var d = dfxEl(L, "dslt", "left:" + rnd(W * 0.1, W * 0.9).toFixed(0) + "px;top:" + rnd(H * 0.5, H * 0.9).toFixed(0) + "px;width:5px;height:8px;border-radius:50%;background:rgba(190,240,255,.8);z-index:13");
    d.animate(
      [
        { transform: "translateY(0)", opacity: 0 },
        { opacity: 0.9, offset: 0.3 },
        { transform: "translateY(" + (H * 0.4).toFixed(0) + "px)", opacity: 0 },
      ],
      { duration: rnd(dur * 0.22, dur * 0.35), delay: dur * 0.6 + j * 80, fill: "both" },
    );
  }
}
/* discard: the card turns pale and brittle, then breaks into ice shards that scatter and fade */
function sleetDisc(c, L, W, H, A, E) {
  var T = 1600,
    hold = 500;
  if (!reduceMo()) sleetRuneText(c, hold, hold * 5);
  A(
    c,
    [
      { filter: "none", opacity: 1 },
      { filter: "brightness(1.5) saturate(.3) hue-rotate(150deg)", opacity: 1, offset: 0.98 },
      { filter: "brightness(1.5) saturate(.3) hue-rotate(150deg)", opacity: 0 },
    ],
    { duration: hold, easing: "linear" },
  );
  for (var i = 0; i < 30; i++) {
    var sz = rnd(3, 9),
      a = rnd(0, 6.2832),
      dd = rnd(W * 0.4, W * 0.9),
      s = E(
        "dslt",
        "left:" + (W / 2 + rnd(-W * 0.3, W * 0.3) - sz).toFixed(0) + "px;top:" + (H / 2 + rnd(-H * 0.35, H * 0.35) - sz).toFixed(0) + "px;width:" + (2 * sz).toFixed(0) + "px;height:" + (2 * sz).toFixed(0) +
          "px;border-radius:30%;background:linear-gradient(135deg,#eaf8ff,#7ac0d2);z-index:11;opacity:0",
      );
    A(
      s,
      [
        { transform: "translate(0,0) scale(.4)", opacity: 1 },
        { transform: "translate(" + (Math.cos(a) * dd).toFixed(0) + "px," + (Math.sin(a) * dd).toFixed(0) + "px) rotate(" + rnd(-90, 90).toFixed(0) + "deg) scale(1)", opacity: 0 },
      ],
      { duration: rnd(700, 1000), delay: hold, easing: "ease-out" },
    );
  }
  return T;
}
window.RealmSleetFx = { sleetDrawFx: sleetDrawFx, sleetDisc: sleetDisc, SLEETKF: SLEETKF };
