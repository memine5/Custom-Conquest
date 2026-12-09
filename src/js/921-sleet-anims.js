/* ===== Salt animations: "Rising from the deep" (draw) and "Dragged under" (discard) ===== */
/* draw: bubbles through dark green water, the card floats up through it and the water drips off */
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
var SLEETFRZ = "brightness(.55) saturate(1.5) hue-rotate(110deg)";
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
  /* once the card has risen, water drips off it */
  for (var j = 0; j < 8; j++) {
    var d = dfxEl(L, "dslt", "left:" + rnd(W * 0.1, W * 0.9).toFixed(0) + "px;top:" + rnd(H * 0.5, H * 0.9).toFixed(0) + "px;width:5px;height:8px;border-radius:50%;background:rgba(143,230,208,.8);z-index:13");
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
/* discard: the card dims, one tentacle curls up, wraps it and drags it down with a ripple and bubbles */
function sleetDisc(c, L, W, H, A, E) {
  var T = 1700,
    hold = 600;
  if (!reduceMo()) sleetRuneText(c, hold, hold * 5);
  A(
    c,
    [
      { filter: "none", opacity: 1, transform: "none" },
      { filter: SLEETFRZ, opacity: 1, transform: "none", offset: 0.35 },
      { filter: SLEETFRZ, opacity: 0, transform: "translateY(" + (H * 0.5).toFixed(0) + "px) scale(.7)" },
    ],
    { duration: T - 200, easing: "ease-in" },
  );
  var len = H * 0.95,
    t = E("dslt", "left:" + (W / 2 - 6).toFixed(0) + "px;top:" + (H - len + 10).toFixed(0) + "px;width:12px;height:" + len.toFixed(0) + "px;border-radius:12px;background:linear-gradient(90deg,#1d4a40,#2f7a62 55%,#1d4a40);box-shadow:0 0 6px rgba(143,240,208,.5);transform-origin:50% 100%;z-index:12;opacity:0");
  A(
    t,
    [
      { opacity: 0, transform: "translateY(" + len.toFixed(0) + "px) rotate(-12deg)" },
      { opacity: 1, transform: "translateY(0) rotate(-12deg)", offset: 0.3 },
      { opacity: 1, transform: "translateY(0) rotate(10deg)", offset: 0.5 },
      { opacity: 0.9, transform: "translateY(" + (H * 0.6).toFixed(0) + "px) rotate(10deg)", offset: 0.85 },
      { opacity: 0, transform: "translateY(" + H + "px)" },
    ],
    { duration: T, delay: hold * 0.3, easing: "ease-in-out" },
  );
  var rp = E("dslt", "left:" + (W / 2 - 30).toFixed(0) + "px;top:" + (H - 14) + "px;width:60px;height:16px;border-radius:50%;border:2px solid rgba(143,240,208,.8);box-sizing:border-box;z-index:12;opacity:0");
  A(rp, [{ opacity: 0, transform: "scale(.2)" }, { opacity: 0.9, transform: "scale(1)", offset: 0.4 }, { opacity: 0, transform: "scale(2)" }], { duration: 900, delay: hold + 500, easing: "ease-out" });
  for (var i = 0; i < 14; i++) {
    var r = rnd(2, 6),
      b = E("dslt", "left:" + rnd(W * 0.15, W * 0.85).toFixed(0) + "px;top:" + rnd(H * 0.5, H * 0.95).toFixed(0) + "px;width:" + (2 * r).toFixed(0) + "px;height:" + (2 * r).toFixed(0) + "px;border-radius:50%;background:rgba(190,255,240,.55);z-index:13;opacity:0");
    A(b, [{ transform: "translateY(0)", opacity: 0 }, { opacity: 0.9, offset: 0.2 }, { transform: "translateY(" + -rnd(H * 0.3, H * 0.8).toFixed(0) + "px)", opacity: 0 }], { duration: rnd(700, 1100), delay: hold + i * 45, easing: "ease-out" });
  }
  return T;
}
window.RealmSleetFx = { sleetDrawFx: sleetDrawFx, sleetDisc: sleetDisc, SLEETKF: SLEETKF };
