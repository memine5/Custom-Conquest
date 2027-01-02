/* ===== White screens (Request KZ) =====
   Every look of 998-deck-screen.js has dark grounds and light words but one: Fate (lt: 1 in docs/ui-art/ui-looks3.js) is white with dark words.
   Most colours of the game are written for a dark screen all over the style sheets. klOn(el, 1) marks a box as white (class klight; 0 = kdark, a box of
   another look inside it), and the first time that happens klSheet() writes a second style sheet: every rule that sets a colour once more, in the same
   order and with the same weight (:where adds none), only for what lies in a white box, with light words turned dark and dark grounds turned light.
   Cards, pictures and the battle window stay as they are. New CSS therefore needs nothing for white screens. */
var KLP = /^(color|background|background-color|background-image|border|border-(top|right|bottom|left)|border-color|border-(top|right|bottom|left)-color|outline|outline-color|text-shadow|box-shadow)$/,
  KLNO = /hcard|#map|svg|lcard|\.arena|#arena|#menu|#lobby|#intro|cxprev|dskof|skcard|#dmgcam|canvas|\.ar-|\.cell/,
  KLW = ":where(.klight,.klight *:not(.kdark,.kdark *,.hcard,.hcard *,svg *,.arena,.arena *))",
  KLS = null;
function klOn(el, on) {
  el.classList.toggle("klight", !!on);
  el.classList.toggle("kdark", !on);
  if (on) klSheet();
}
/* one colour turned round: what is light gets dark and the other way round, the tone stays. txt = words, which must become dark enough */
function klFlip(r, g, b, a, txt) {
  var M = Math.max(r, g, b) / 255,
    m = Math.min(r, g, b) / 255,
    l = (M + m) / 2,
    d = M - m,
    s = d ? d / (1 - Math.abs(2 * l - 1)) : 0,
    h = !d ? 0 : M === r / 255 ? ((g - b) / 255 / d + 6) % 6 : M === g / 255 ? (b - r) / 255 / d + 2 : (r - g) / 255 / d + 4;
  l = txt ? Math.min(0.34, 1 - l) : 1 - l;
  /* green and yellow look lighter than they are */
  if (txt && s > 0.3 && h > 0.6 && h < 3.2) l = Math.min(l, 0.25);
  if (!txt) s *= 0.6;
  return "hsla(" + Math.round(h * 60) + "," + Math.round(Math.min(1, s) * 100) + "%," + Math.round(l * 100) + "%," + a + ")";
}
function klValue(p, v) {
  var txt = p === "color",
    f = function (r, g, b, a, all) {
      var L = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
      if (txt ? L < 0.42 : L > 0.42) return all;
      return klFlip(r, g, b, a, txt);
    };
  v = v
    .replace(/#([0-9a-f]{3,8})\b/gi, function (all, h) {
      if (h.length < 5) h = h.replace(/./g, "$&$&");
      return f(parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), h.length > 6 ? Math.round(parseInt(h.slice(6, 8), 16) / 2.55) / 100 : 1, all);
    })
    .replace(/rgba?\(([^()]*)\)/gi, function (all, q) {
      var n = q.split(/[ ,/]+/).map(parseFloat);
      return f(n[0], n[1], n[2], n.length > 3 ? n[3] : 1, all);
    });
  if (p === "text-shadow") return "none" + (/!important/.test(v) ? " !important" : "");
  /* the colours of the kingdoms, as words */
  if (txt) v = v.replace(/^\s*(var\(--(c\d|me|cc|col)\b[^()]*\))\s*$/, "color-mix(in srgb,$1 42%,#1a1030)").replace(/^\s*white\s*$/, "#241a3e");
  return v;
}
/* "a: b; c: d" cut at the semicolons that are not inside brackets */
function klDecl(t) {
  var D = [],
    n = 0,
    s = "";
  for (var i = 0; i <= t.length; i++) {
    var c = t[i];
    if (c === "(") n++;
    if (c === ")") n--;
    if ((c === ";" && !n) || i === t.length) {
      var k = s.indexOf(":");
      if (k > 0) D.push([s.slice(0, k).trim(), s.slice(k + 1).trim()]);
      s = "";
    } else s += c;
  }
  return D;
}
/* the parts of a list of selectors, not cut inside brackets */
function klSel(t) {
  var L = [],
    n = 0,
    s = "";
  for (var i = 0; i < t.length; i++) {
    if (t[i] === "(" || t[i] === "[") n++;
    if (t[i] === ")" || t[i] === "]") n--;
    if (t[i] === "," && !n) {
      L.push(s.trim());
      s = "";
    } else s += t[i];
  }
  L.push(s.trim());
  return L;
}
function klRules(R) {
  var o = "";
  Array.prototype.forEach.call(R, function (r) {
    if (r.selectorText && r.style) {
      var S = klSel(r.selectorText).filter(function (q) {
        return !KLNO.test(q) && !/^(:root|html|body)$/.test(q);
      });
      if (!S.length) return;
      var D = klDecl(r.style.cssText).filter(function (d) {
        return KLP.test(d[0]);
      });
      if (!D.length) return;
      o +=
        S.map(function (q) {
          var i = q.search(/::|:(before|after)\b/);
          return i < 0 ? q + KLW : q.slice(0, i) + KLW + q.slice(i);
        }).join(",") +
        "{" +
        D.map(function (d) {
          return d[0] + ":" + klValue(d[0], d[1]);
        }).join(";") +
        "}\n";
    } else if (r.cssRules && r.media) {
      var q = klRules(r.cssRules);
      if (q) o += "@media " + r.media.mediaText + "{" + q + "}\n";
    }
  });
  return o;
}
function klSheet() {
  if (KLS) return;
  var o = "";
  try {
    Array.prototype.forEach.call(document.styleSheets, function (s) {
      if (!s.href) o += klRules(s.cssRules);
    });
  } catch (e) {
    console.error(e);
  }
  KLS = document.createElement("style");
  KLS.id = "klsheet";
  KLS.textContent =
    ".klight{--text:#2a2144;--muted:#5d5080;--gold:#6b3f00;--gold-dim:#7d5a1c;--line:#b9abdb;--panel:#f4effd;--bg:#fdfbff;--me-txt:#4a2f9a;--mt:#55487c;color-scheme:light}\n" +
    o +
    ".klight .dskof:is(.dsk-next,.dsk-tab){color:#1d1633!important}\n.klight option{background:#fff;color:#241a3e}\n";
  /* after the style sheets of the page, which are not all in its head */
  document.body.appendChild(KLS);
}
