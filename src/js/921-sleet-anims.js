/* ===== Salt animations: "Eyes in the deep" (draw) and "Dragged under" (discard) ===== */
/* draw: bubbles through dark green water, eyes blink open round the card and tentacles lift it up, then let go */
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
/* an eye made of two elements: a dark almond with a glowing slit pupil; returns the almond (the pupil is its child) */
function sleetEye(L, x, y, w, extra) {
  var h = Math.max(6, w * 0.45),
    e = dfxEl(L, "dslt", "left:" + (x - w / 2).toFixed(0) + "px;top:" + (y - h / 2).toFixed(0) + "px;width:" + w.toFixed(0) + "px;height:" + h.toFixed(0) + "px;border-radius:50%;background:#0a1612;border:1.5px solid #8ff0d0;box-shadow:0 0 8px rgba(143,240,208,.8);box-sizing:border-box;z-index:14;opacity:0;" + (extra || "")),
    p = document.createElement("i");
  p.style.cssText = "position:absolute;left:50%;top:50%;width:" + Math.max(2, w * 0.12).toFixed(0) + "px;height:" + (h * 0.8).toFixed(0) + "px;margin:" + (-h * 0.4).toFixed(0) + "px 0 0 " + -Math.max(1, w * 0.06).toFixed(0) + "px;border-radius:50%;background:#8ff0d0";
  e.appendChild(p);
  return e;
}
/* a tentacle: a green bar that curls up from the bottom edge */
function sleetTent(L, x, y, len, wd, rot) {
  return dfxEl(L, "dslt", "left:" + x.toFixed(0) + "px;top:" + y.toFixed(0) + "px;width:" + wd + "px;height:" + len.toFixed(0) + "px;border-radius:" + wd + "px;background:linear-gradient(90deg,#1d4a40,#2f7a62 55%,#1d4a40);box-shadow:0 0 6px rgba(143,240,208,.5);transform-origin:50% 100%;transform:rotate(" + rot + "deg);z-index:11;opacity:0");
}
function sleetDrawFx(L, W, H, dur) {
  var water = dfxEl(L, "dslt", "left:-10px;top:-10px;width:" + (W + 20) + "px;height:" + (H + 20) + "px;background:linear-gradient(180deg,rgba(11,30,34,0),rgba(11,30,34,.85));z-index:7");
  water.animate([{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: dur, fill: "both" });
  for (var i = 0; i < 12; i++) {
    var r = rnd(2, 6),
      b = dfxEl(L, "dslt", "left:" + rnd(W * 0.05, W * 0.95).toFixed(0) + "px;top:" + (H + 10) + "px;width:" + (2 * r).toFixed(0) + "px;height:" + (2 * r).toFixed(0) + "px;border-radius:50%;background:rgba(190,255,240,.55);z-index:9");
    b.animate(
      [
        { transform: "translateY(0)", opacity: 0 },
        { opacity: 0.9, offset: 0.2 },
        { transform: "translateY(" + -rnd(H * 0.5, H * 1.1).toFixed(0) + "px)", opacity: 0 },
      ],
      { duration: rnd(dur * 0.5, dur * 0.8), delay: i * (dur / 24), fill: "both" },
    );
  }
  /* tentacles curl up from below the card, carry it, then slide away */
  [[W * 0.12, -8], [W * 0.5, 4], [W * 0.82, 10]].forEach(function (t, k) {
    var len = H * rnd(0.55, 0.8),
      e = sleetTent(L, t[0] - 4, H - len + 6, len, 8, t[1]);
    e.animate(
      [
        { opacity: 0, transform: "translateY(" + len.toFixed(0) + "px) rotate(" + t[1] + "deg)" },
        { opacity: 1, transform: "translateY(0) rotate(" + t[1] + "deg)", offset: 0.35 + k * 0.05 },
        { opacity: 1, transform: "translateY(0) rotate(" + (t[1] * -1) + "deg)", offset: 0.6 },
        { opacity: 0, transform: "translateY(" + (len * 0.8).toFixed(0) + "px) rotate(" + t[1] + "deg)" },
      ],
      { duration: dur, delay: k * 90, fill: "both", easing: "ease-in-out" },
    );
  });
  /* eyes blink open all round the card, then close */
  for (var j = 0; j < 7; j++) {
    var a = (j / 7) * 6.2832,
      ex = W / 2 + Math.cos(a) * (W * 0.62),
      ey = H / 2 + Math.sin(a) * (H * 0.58),
      e = sleetEye(L, ex, ey, rnd(16, 24));
    e.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0.1, offset: 0.28 }, { opacity: 1, offset: 0.36 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: dur * 0.9, delay: j * (dur / 16), fill: "both" });
  }
}
/* discard: the card dims, tentacles wrap it and drag it under in a stream of bubbles while the eyes close */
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
  [[W * 0.15, -14], [W * 0.5, 0], [W * 0.85, 14]].forEach(function (t, k) {
    var len = H * 0.9,
      e = E("dslt", "left:" + (t[0] - 5).toFixed(0) + "px;top:" + (H - len + 10).toFixed(0) + "px;width:10px;height:" + len.toFixed(0) + "px;border-radius:10px;background:linear-gradient(90deg,#1d4a40,#2f7a62 55%,#1d4a40);box-shadow:0 0 6px rgba(143,240,208,.5);transform-origin:50% 100%;z-index:12;opacity:0");
    A(
      e,
      [
        { opacity: 0, transform: "translateY(" + len.toFixed(0) + "px) rotate(" + t[1] + "deg)" },
        { opacity: 1, transform: "translateY(0) rotate(" + t[1] + "deg)", offset: 0.3 },
        { opacity: 1, transform: "translateY(0) rotate(" + -t[1] + "deg)", offset: 0.5 },
        { opacity: 0.9, transform: "translateY(" + (H * 0.6).toFixed(0) + "px) rotate(" + -t[1] + "deg)", offset: 0.85 },
        { opacity: 0, transform: "translateY(" + H + "px)" },
      ],
      { duration: T, delay: hold * 0.3 + k * 90, easing: "ease-in-out" },
    );
  });
  for (var j = 0; j < 5; j++) {
    var ew = rnd(16, 24),
      e2 = E("dslt", "left:" + (rnd(0.15, 0.85) * W - ew / 2).toFixed(0) + "px;top:" + (rnd(0.15, 0.7) * H).toFixed(0) + "px;width:" + ew.toFixed(0) + "px;height:" + (ew * 0.45).toFixed(0) + "px;border-radius:50%;background:#0a1612;border:1.5px solid #8ff0d0;box-shadow:0 0 8px rgba(143,240,208,.8);box-sizing:border-box;z-index:14;opacity:0");
    A(e2, [{ opacity: 0, transform: "scaleY(.1)" }, { opacity: 1, transform: "scaleY(1)", offset: 0.25 }, { opacity: 1, transform: "scaleY(1)", offset: 0.55 }, { opacity: 0, transform: "scaleY(.05)" }], { duration: 900, delay: hold * 0.4 + j * 110, easing: "ease-out" });
  }
  for (var i = 0; i < 22; i++) {
    var r = rnd(2, 6),
      s = E("dslt", "left:" + rnd(W * 0.1, W * 0.9).toFixed(0) + "px;top:" + rnd(H * 0.4, H * 0.9).toFixed(0) + "px;width:" + (2 * r).toFixed(0) + "px;height:" + (2 * r).toFixed(0) + "px;border-radius:50%;background:rgba(190,255,240,.55);z-index:13;opacity:0");
    A(s, [{ transform: "translateY(0)", opacity: 0 }, { opacity: 0.9, offset: 0.2 }, { transform: "translateY(" + -rnd(H * 0.3, H * 0.8).toFixed(0) + "px)", opacity: 0 }], { duration: rnd(700, 1100), delay: hold + i * 40, easing: "ease-out" });
  }
  return T;
}
window.RealmSleetFx = { sleetDrawFx: sleetDrawFx, sleetDisc: sleetDisc, SLEETKF: SLEETKF };
