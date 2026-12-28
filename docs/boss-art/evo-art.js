/* ===== The nine evolutions of the Faceless One (for review, not in the game yet) =====
   Every keyword picked in Abyssal Ascension (ASCL in 937) grows a part that stays through the later stages.
   EVO[keyword] = {n: name, t: what grows, b / f: function(A) for the part behind / in front of the figure}; A = the places on that
   stage: x half width, hy height of the arms, ty top, s scale, my / ms the maw. ascArt(stage id, [keywords]) = the whole figure. The last
   stage has all six keywords of the first two picks by itself. */
var EVOROW = [
  ["training", "first strike", "arcane sight"],
  ["powerful attack", "rampage", "storm surge"],
  ["shape shift", "horrifying", "forbidden knowledge"],
];
var EVOAT = {
  abherald: { x: 25, hy: -4, ty: -48, s: 0.8, my: 25, ms: 0.58 },
  abvessel: { x: 30, hy: -4, ty: -46, s: 0.86, my: 25, ms: 0.62 },
  abmanif: { x: 42, hy: -2, ty: -44, s: 1, my: 24, ms: 1, sp: 5 },
  faceless: { x: 58, hy: -2, ty: -62, s: 1.06, my: 21, ms: 0.86, sp: 15 },
};
var EVO = {};
(function () {
  var o = BA.o, p = BA.p, l = BA.l, c = BA.c, e = BA.e, g = BA.g, at = BA.at, eye = BA.eye;
  var put = function (s, x, y, k, r, cl) {
    return g(cl || "", s, "translate(" + x.toFixed(1) + "," + y.toFixed(1) + ") rotate(" + (r || 0) + ") scale(" + k + ")");
  };
  var both = function (f) {
    return f + '<g transform="scale(-1,1)">' + f + "</g>";
  };
  var tent = function (d, w) {
    return l(d, o, w + 3) + l(d, "#3d6f7a", w) + l(d, "#7fd0c4", w * 0.24);
  };
  EVO.training = {
    n: "Training", t: "A coral trident, held in a tentacle",
    b: function () { return ""; },
    f: function (A) {
      var x = -A.x - 14 * A.s;
      return (
        g("a-sw", l("M" + x + " 44V" + (A.hy - 34 * A.s), o, 5.4) + l("M" + x + " 44V" + (A.hy - 34 * A.s), "#d9a04a", 2.6) +
          put(p("M-2.4 12V2C-12 2-14-6-12-18L-8-8C-7-4-5-3-2.4-3V-24L0-30L2.4-24V-3C5-3 7-4 8-8L12-18C14-6 12 2 2.4 2V12Z", "#ff8f6b", o, 1.7) + l("M-9-4C-8-1-5 0-3 0", "#ffd0b8", 1.2), x, A.hy - 32 * A.s, A.s)) +
        tent("M" + -A.x * 0.55 + " " + (A.hy + 12) + "C" + (x + 6) + " " + (A.hy + 22) + " " + (x - 10) + " " + (A.hy + 14) + " " + (x - 4) + " " + (A.hy + 5) + "C" + x + " " + (A.hy + 1) + " " + (x + 6) + " " + (A.hy + 3) + " " + (x + 5) + " " + (A.hy + 8), 5 * A.s)
      );
    },
  };
  EVO["first strike"] = {
    n: "First strike", t: "Two long scythes of bone, raised to strike",
    b: function (A) {
      var a = A.x * 0.5, k = A.x + 6 * A.s, y = A.hy - 34 * A.s;
      var one = l("M" + a + " " + (A.hy - 4) + "L" + k + " " + y, o, 8.4 * A.s) + l("M" + a + " " + (A.hy - 4) + "L" + k + " " + y, "#4f9484", 5 * A.s) +
        put(p("M-5 3C2-10 22-8 28 24C18 8 8 6-2 8Z", "#f3ecd4", o, 1.9) + p("M1 1C10-2 20 6 28 24C18 8 8 6-2 8Z", "#c9b98e") + l("M6-3L8 2M14-1L14 4", "#8a7a52", 1.2) + c(-2, 3, 4.4, "#4f9484", o, 1.5), k, y, A.s * 1.15);
      return g("a-sx", one) + '<g transform="scale(-1,1)">' + g("a-sx", one) + "</g>";
    },
    f: function () { return ""; },
  };
  EVO["arcane sight"] = {
    n: "Arcane sight", t: "Violet eyes that float beside it",
    b: function () { return ""; },
    f: function (A) {
      var one = p(BA.star, "#7a3fd0") .replace("<path", '<path transform="scale(2.7)"') + p("M-10 0Q0-13 10 0Q0 13-10 0Z", "#f1e4ff", o, 1.7) + g("a-eye", c(0, 0, 4.8, "#a45cff", o, 0.9) + e(0, 0, 1.3, 4.4, "#1a0830"));
      return put(one, -A.x * 0.62 - 8, A.ty - 2, 0.95 * A.s, -12, "a-fo") + put(one, A.x * 0.62 + 8, A.ty - 2, 0.95 * A.s, 12, "a-fo");
    },
  };
  EVO["powerful attack"] = {
    n: "Powerful attack", t: "Two huge crab claws",
    b: function () { return ""; },
    f: function (A) {
      var a = A.x * 0.45, k = A.x + 10 * A.s, d = "M" + a + " " + (A.hy + 20) + "C" + (a + 10) + " " + (A.hy + 34) + " " + (k - 8) + " " + (A.hy + 34) + " " + k + " " + (A.hy + 24);
      var one = l(d, o, 10 * A.s) + l(d, "#a8502a", 6.6 * A.s) +
        put(p("M-8-2C-20-10-20-28-6-36C-9-28-8-22-4-17L-7-13L-2-12L-4-7L2-4Z", "#ef8b45", o, 2) + p("M6-4C6-10 9-14 12-18L9-22L14-24C15-28 14-32 10-37C24-32 26-14 16-2Z", "#d8702f", o, 2) + p("M-11 2C-10-8 16-9 18 1C19 11 10 16 3 16C-5 16-12 11-11 2Z", "#d8702f", o, 2) + p("M-7 1C-4-5 8-6 12-1C6-1 0 1-5 5Z", "#ffb27a") + l("M-14-14C-14-21-12-26-9-29", "#ffc08a", 2), k, A.hy + 16 * A.s, A.s * 0.94, 10);
      return g("a-sx", one) + '<g transform="scale(-1,1)">' + g("a-sx", one) + "</g>";
    },
  };
  EVO.rampage = {
    n: "Rampage", t: "Red spines and a great open maw",
    b: function (A) {
      var s = "";
      [-62, -40, -20, 0, 20, 40, 62].forEach(function (r, i) {
        s += '<g transform="translate(0,' + (A.ty + A.x * 0.72 + 4).toFixed(1) + ") rotate(" + r + ") translate(0," + (-A.x * 0.72 - (A.sp || 0) + (Math.abs(r) > 50 ? (A.sp || 0) * 0.4 - 4 : 0)).toFixed(1) + ") scale(" + (A.s * (i % 2 ? 0.95 : 1.2)).toFixed(2) + ')">' + p("M-7 8L0-17L7 8Z", "#e0383f", o, 1.9) + p("M0-17L7 8H1Z", "#9c1f30") + "</g>";
      });
      return s;
    },
    f: function (A) {
      return put(p("M-19-4C-10-12 10-12 19-4C17 14 8 17 0 17C-8 17-17 14-19-4Z", "#7a0f22", o, 2) + p("M-9 9C-4 5 4 5 9 9C6 15-6 15-9 9Z", "#ff5a62") + p("M-17-5L-13 3L-10-7.6L-6 2L-3-9L0 2L3-9L6 2L10-7.6L13 3L17-5C10-11-10-11-17-5ZM-14 9L-11 3L-7 13L-4 7L0 15L4 7L7 13L11 3L14 9C10 17-10 17-14 9Z", "#fff8e4", o, 1), 0, A.my, A.ms, 0, "a-br");
    },
  };
  EVO["storm surge"] = {
    n: "Storm surge", t: "A wave at its foot and lightning around it",
    b: function (A) {
      var b = p("M4-20L-7 1H-1L-6 18L9-5H2L8-20Z", "#ffe25a", o, 1.7);
      return put(b, -A.x - 12 * A.s, A.hy - 14, A.s * 1.05, 16, "a-fl") + put(b, A.x + 12 * A.s, A.hy - 14, A.s * 1.05, -10, "a-fl");
    },
    f: function (A) {
      var w = (A.x + 16) / 62;
      return '<g transform="translate(0,34) scale(' + w.toFixed(2) + ',1)">' + g("a-br", p("M-64 6C-66-8-56-17-46-13C-39-9-42-2-47-4C-40 4-32-8-22-8C-13-8-12 2-5 1C2 0 2-11 13-12C22-13 26-6 22-2C30 2 36-8 45-12C56-16 66-6 64 6C40 11-40 11-64 6Z", "#2f93c8", o, 2) + l("M-59 0C-59-7-53-11-48-9M-30-2C-25-5-21-4-18-1M6-5C9-8 15-9 18-6M42-6C48-10 56-8 58-1", "#e6fbff", 2.2) + p("M-62 5C-40-1-20 6 0 4C20 1 40 0 62 5C40 10-40 10-62 5Z", "#1c6a9a")) + "</g>";
    },
  };
  EVO["shape shift"] = {
    n: "Shape shift", t: "Stolen human faces that hang over it like masks",
    b: function () { return ""; },
    f: function (A) {
      var mask = function (sk, m) {
        return p("M-10-10C-6-14 6-14 10-10C12 0 8 11 0 14C-8 11-12 0-10-10Z", sk, o, 1.8) + p("M4-13C7-13 9-11 10-10C12 0 8 11 0 14C6 6 8-4 4-13Z", "#000", "", 0).replace("<path", '<path fill-opacity=".16"') + p("M-7-3C-5-6-3-6-1.6-3C-3-1-6-1-7-3ZM7-3C5-6 3-6 1.6-3C3-1 6-1 7-3Z", o) + l(m, o, 1.6);
      };
      /* they hang over it on thin tentacles */
      return [[-1, "#f0c9a4", "M-3.6 5Q0 9 3.6 5", -14], [1, "#b9835c", "M-3.6 8Q0 4 3.6 8", 14], [0, "#f7e3cf", "M-2 7H2", 0]].map(function (q) {
        var x = q[0] * 25 * A.s, y = A.ty - (q[0] ? 13 : 20) * A.s;
        return g("a-fo", tent("M" + x * 0.4 + " " + (A.ty + 12) + "Q" + x * 1.2 + " " + (A.ty + 6) + " " + x + " " + (y + 6), 3.4 * A.s) + put(mask(q[1], q[2]), x, y, A.s * 0.98, q[3]));
      }).join("");
    },
  };
  EVO.horrifying = {
    n: "Horrifying", t: "Black horns and a shadow full of red eyes",
    b: function (A) {
      var w = A.x + 22 * A.s, t = A.ty - 16 * A.s, s = p("M" + -w + " 34C" + (-w - 8) + " 0 " + (-w + 2) + " " + (t + 22) + " " + -w * 0.72 + " " + (t + 8) + "L" + -w * 0.5 + " " + (t + 14) + "L" + -w * 0.26 + " " + t + "L0 " + (t + 9) + "L" + w * 0.26 + " " + t + "L" + w * 0.5 + " " + (t + 14) + "L" + w * 0.72 + " " + (t + 8) + "C" + (w - 2) + " " + (t + 22) + " " + (w + 8) + " 0 " + w + " 34Z", "#0d0710").replace("<path", '<path fill-opacity=".78"');
      var r = p("M-5-1L0-3L-1 1ZM5-1L0-3L1 1Z", "#ff3b4a");
      return s + at(r, [[-w * 0.86, A.hy - 6, 1.1], [w * 0.86, A.hy - 6, 1.1], [-w * 0.8, A.hy + 14, 0.8], [w * 0.8, A.hy + 14, 0.8], [-w * 0.42, t + 22, 0.9], [w * 0.42, t + 22, 0.9]], "a-fl");
    },
    f: function (A) {
      var one = p("M0 6C10 4 18-4 16-14C24-12 22-26 14-32C16-22 8-20 9-12C4-14-2-8-6 0Z", "#241a2c", o, 2) + l("M6 2C12-2 14-8 12-13", "#8a2f4a", 1.8);
      return put(one, A.x * 0.3, A.ty + 8, A.s * 1.05) + '<g transform="scale(-1,1)">' + put(one, A.x * 0.3, A.ty + 8, A.s * 1.05) + "</g>";
    },
  };
  EVO["forbidden knowledge"] = {
    n: "Forbidden knowledge", t: "An open book above it and loose golden pages",
    b: function () { return ""; },
    f: function (A) {
      var page = p("M-7-9L6-10L8 9L-6 10Z", "#fff0c4", o, 1.5) + l("M-3-5L3-5.5M-3-1L4-1.5M-2 3L4 2.6M-2 6.4L2 6", "#b8862a", 1.3);
      var book = p("M-20-9C-12-13-5-12 0-8C5-12 12-13 20-9V9C12 5 5 6 0 10C-5 6-12 5-20 9Z", "#5a2f7a", o, 2) + p("M-17-9C-11-12-4-11 0-7V7C-4 4-11 3-17 6ZM17-9C11-12 4-11 0-7V7C4 4 11 3 17 6Z", "#fff0c4", o, 1.2) + l("M-13-5L-5-4M-13-1L-5 0M13-5L5-4M13-1L5 0", "#b8862a", 1.4) + g("a-fl", l("M0-12V-21M-9-14L-13-21M9-14L13-21", "#ffd36a", 2.4));
      var k = 30 * A.s + A.x * 0.12, h = A.ty - 22 * A.s;
      return put(book, 0, A.ty - 13 * A.s, A.s, 0, "a-fo") + put(page, -k, h, A.s * 0.95, -16, "a-fo") + put(page, k, h - 2, A.s * 0.95, 14, "a-fo");
    },
  };
})();
function ascArt(id, picks) {
  var A = EVOAT[id],
    n = { abherald: 1, abvessel: 2, abmanif: 3, faceless: 3 }[id],
    has = id === "faceless" ? EVOROW[0].concat(EVOROW[1], picks.slice(2, 3)) : picks.slice(0, n);
  /* the big shadow lies at the very back */
  var part = function (side) {
    return EVOROW[2].concat(EVOROW[1], EVOROW[0]).filter(function (k) { return has.indexOf(k) >= 0; }).map(function (k) {
      return '<g class="ev" data-k="' + k + '">' + EVO[k][side](A) + "</g>";
    }).join("");
  };
  return part("b") + BOSSART[id].m + part("f");
}
