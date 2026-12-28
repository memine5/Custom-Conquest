/* ===== Corruption, step 6: how the parts look =====
   CRPARTART[id] = {b: drawn behind the god, f: in front of it}, in the units of crGodArt (998-cr-map), which draws the parts it is given
   (default: those the god has). The sleeping body is the same picture in one dark colour under the middle of the map: #crbody, right above
   the colours of the land and below its borders, scenery and units; drawn again only together with #crlayer. The scene when a part grows is a big moment (998-moments). */
var CRPARTART = {
  wings: {
    b: function (g) {
      var d = "M-14-10C-26-38-48-42-66-34C-58-30-56-24-58-16C-51-20-46-16-46-6C-39-12-33-9-31 2C-26-3-20-3-15 2ZM14-10C26-38 48-42 66-34C58-30 56-24 58-16C51-20 46-16 46-6C39-12 33-9 31 2C26-3 20-3 15 2Z";
      el("path", { d: d, fill: "#1b0f2b", stroke: "#7b3fd0", "stroke-width": 1.8, "stroke-linejoin": "round" }, g);
      el("path", { d: "M-14-10L-58-16M-14-10L-46-6M-14-10L-31 2M14-10L58-16M14-10L46-6M14-10L31 2", fill: "none", stroke: "#5b2f96", "stroke-width": 1.2 }, g);
    },
  },
  hide: {
    b: function (g) {
      el("path", { d: "M-24 28L-34 22L-27 16L-37 6L-27 3L-34-9L-22-9L-24-21L-13-19L0-26L13-19L24-21L22-9L34-9L27 3L37 6L27 16L34 22L24 28Z", fill: "#2c2438", stroke: "#8d7aa8", "stroke-width": 1.8, "stroke-linejoin": "round" }, g);
    },
    f: function (g) {
      el("path", { d: "M-24 22C-20 14-20 6-23 0M24 22C20 14 20 6 23 0M-19 28C-13 24-13 18-16 14M19 28C13 24 13 18 16 14", fill: "none", stroke: "#8d7aa8", "stroke-width": 3, "stroke-linecap": "round" }, g);
    },
  },
  eyes: {
    f: function (g) {
      [[-23, -13, 3], [23, -13, 3], [-21, 17, 3], [22, 16, 3], [-7, 18, 2.6], [10, 18, 2.6], [-9, -17, 2.6], [10, -17, 2.6]].forEach(function (e) {
        el("ellipse", { class: "creye", cx: e[0], cy: e[1], rx: e[2], ry: e[2] * 0.66, fill: "#ffe27a", stroke: "#2a1040", "stroke-width": 0.7 }, g);
        el("ellipse", { cx: e[0], cy: e[1], rx: 0.7, ry: e[2] * 0.6, fill: "#120718" }, g);
      });
    },
  },
  maw: {
    f: function (g) {
      el("path", { d: "M-17 15C-9 21 9 21 17 15C15 30-15 30-17 15Z", fill: "#6a0f22", stroke: "#ff5a6e", "stroke-width": 1.3, "stroke-linejoin": "round" }, g);
      el("path", { d: "M-14 17L-11 23L-8 19L-4 25L0 20L4 25L8 19L11 23L14 17M-10 26L-7 22L-3 27M10 26L7 22L3 27", fill: "none", stroke: "#fff1e0", "stroke-width": 1.7, "stroke-linejoin": "round" }, g);
    },
  },
  tend: {
    b: function (g) {
      var d = "M-20 14C-40 2-46 22-60 12M20 14C40 2 46 22 60 12M-18 24C-36 28-38 44-56 40M18 24C36 28 38 44 56 40";
      el("path", { d: d, fill: "none", stroke: "#150b20", "stroke-width": 7, "stroke-linecap": "round" }, g);
      el("path", { d: d, fill: "none", stroke: "#a45cff", "stroke-width": 1.6, "stroke-linecap": "round" }, g);
      el("path", { d: "M-60 12L-64 5M-60 12L-66 14M60 12L64 5M60 12L66 14M-56 40L-62 36M-56 40L-60 46M56 40L62 36M56 40L60 46", fill: "none", stroke: "#e3c6ff", "stroke-width": 2, "stroke-linecap": "round" }, g);
    },
  },
  blood: {
    b: function (g) {
      el("ellipse", { cx: 0, cy: 39, rx: 27, ry: 5.5, fill: "#3a0718", stroke: "#a01740", "stroke-width": 1.2 }, g);
    },
    f: function (g) {
      el("path", { d: "M-16 26V36M-6 30V39M5 30V37M15 27V38", fill: "none", stroke: "#b01c48", "stroke-width": 3, "stroke-linecap": "round" }, g);
    },
  },
  crown: {
    f: function (g) {
      el("path", { d: "M-15-42L-18-57L-8-49L0-62L8-49L18-57L15-42Z", fill: "#4a2380", stroke: "#ffd76a", "stroke-width": 2, "stroke-linejoin": "round" }, g);
      [[-18, -57], [0, -62], [18, -57]].forEach(function (p) {
        el("circle", { cx: p[0], cy: p[1], r: 2.2, fill: "#ffd76a" }, g);
      });
    },
  },
  mad: {
    f: function (g) {
      el("path", { d: "M0-7C2-9 5-7 4-4C3 0-4 0-6-4C-9-10-3-16 4-15C12-14 15-6 11 0", fill: "none", stroke: "#ff6ad5", "stroke-width": 2, "stroke-linecap": "round" }, g);
      [[-31, -26], [31, -26]].forEach(function (p) {
        el("path", { d: "M" + (p[0] - 6) + " " + (p[1] - 6) + "h12c1 9-3 14-6 14s-7-5-6-14Z", fill: "#efe6ff", stroke: "#2a1040", "stroke-width": 1 }, g);
        el("path", { d: "M" + (p[0] - 3.4) + " " + (p[1] - 1.5) + "h2.4M" + (p[0] + 1) + " " + (p[1] - 1.5) + "h2.4M" + (p[0] - 2.4) + " " + (p[1] + 4) + "q2.4-2.6 4.8 0", fill: "none", stroke: "#2a1040", "stroke-width": 1.5, "stroke-linecap": "round" }, g);
      });
    },
  },
  core: {
    f: function (g) {
      el("circle", { cx: 0, cy: 9, r: 9, fill: "#c04bff", "fill-opacity": 0.28 }, g);
      el("path", { d: "M0 16C-7 12-9 7-7 4C-5 1-2 2 0 5C2 2 5 1 7 4C9 7 7 12 0 16Z", fill: "#e05cff", stroke: "#ffe3ff", "stroke-width": 1.2 }, g);
    },
  },
};
(function () {
  var a0 = crGodArt;
  crGodArt = function (g, parts) {
    parts = parts || crParts();
    function draw(w) {
      parts.forEach(function (id) {
        var A = CRPARTART[id];
        if (A && A[w]) A[w](el("g", { class: "crp-" + id }, g));
      });
    }
    draw("b");
    a0(g);
    draw("f");
  };
})();
/* the picture of a part for its card: the god with only this part, the rest of it dimmed */
function crPartPic(id) {
  var v = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  v.setAttribute("viewBox", "-68 -66 136 114");
  v.setAttribute("aria-hidden", "true");
  var A = CRPARTART[id],
    g = el("g", {}, v);
  if (A.b) A.b(el("g", {}, g));
  crGodArt(el("g", { opacity: 0.55 }, g), []);
  if (A.f) A.f(el("g", {}, g));
  return v;
}
/* ---- the body that sleeps under the map ---- */
function crBody() {
  var old = document.getElementById("crbody"),
    ref = document.querySelector("#map .madet");
  if (old) old.remove();
  if (G.cr.god.st !== "sleep" || !ref) return;
  var p = crParts(),
    s = Math.min(W / 150, H / 118) * 0.94,
    g = el("g", { id: "crbody", "pointer-events": "none", opacity: (0.17 + 0.07 * p.length).toFixed(2), transform: "translate(" + (W / 2).toFixed(1) + "," + (H / 2 + 6 * s).toFixed(1) + ") scale(" + s.toFixed(3) + ")" });
  ref = ref.previousElementSibling || ref;
  ref.parentNode.insertBefore(g, ref);
  crGodArt(g, p);
  Array.prototype.forEach.call(g.querySelectorAll("*"), function (e) {
    if (e.tagName === "g") return;
    /* closed eyes: only a line is left of them */
    if (e.tagName === "ellipse" && e.getAttribute("cy") !== "39") {
      if (e.getAttribute("class") !== "creye") return e.remove();
      var x = +e.getAttribute("cx"),
        y = +e.getAttribute("cy"),
        r = +e.getAttribute("rx");
      el("path", { d: "M" + (x - r) + " " + y + "Q" + x + " " + (y + r) + " " + (x + r) + " " + y, fill: "none", stroke: "#c9a4ff", "stroke-width": 1.1, "stroke-linecap": "round" }, e.parentNode);
      return e.remove();
    }
    if (e.getAttribute("fill") !== "none") e.setAttribute("fill", "#0b0514");
    if (e.getAttribute("stroke")) e.setAttribute("stroke", +e.getAttribute("stroke-width") > 5 ? "#0b0514" : "#3a2257");
  });
}
/* ---- a part grows ---- */
function crPartMoment(e) {
  if (momHas("crpart" + e.s)) return;
  momAdd({
    key: "crpart" + e.s,
    pri: 1,
    catch: "map",
    run: function (M) {
      return crPartScene(M, e.id);
    },
  });
}
function crPartScene(M, id) {
  var P = CRPART[id],
    end = M.still ? 2600 : 3400,
    r = M.ov.getBoundingClientRect(),
    S = momSvg(),
    lv = fxLevel(),
    s = Math.min(r.width, r.height) * 0.0062,
    had = crParts().filter(function (x) {
      return x !== id;
    });
  momSay("The sleeping god grows " + P.n, P.d, "#c79aff", end, "cap");
  crSound("part");
  var bg = el("rect", { x: 0, y: 0, width: r.width, height: r.height, fill: "#07040c", opacity: 0.66 }, S),
    R = el("g", { transform: "translate(" + (r.width / 2).toFixed(1) + "," + (r.height * 0.56).toFixed(1) + ") scale(" + s.toFixed(3) + ")" }, S),
    A = CRPARTART[id],
    back = el("g", {}, R),
    body = el("g", { opacity: 0.5 }, R),
    front = el("g", {}, R);
  crGodArt(body, had);
  if (A.b) A.b(back);
  if (A.f) A.f(front);
  if (M.still) return end;
  momAnim(bg, [{ opacity: 0 }, { opacity: 0.66, offset: 0.14 }, { opacity: 0.66, offset: 0.86 }, { opacity: 0 }], { duration: end });
  momAnim(body, [{ opacity: 0, transform: "scale(.9)" }, { opacity: 0.5, transform: "scale(1)", offset: 0.2 }, { opacity: 0.5, transform: "scale(1.03)", offset: 0.6 }, { opacity: 0.5, transform: "scale(1)", offset: 0.86 }, { opacity: 0 }], { duration: end });
  [back, front].forEach(function (g) {
    momAnim(g, [{ opacity: 0, transform: "scale(.2)" }, { opacity: 0, transform: "scale(.2)", offset: 0.24 }, { opacity: 1, transform: "scale(1.16)", offset: 0.5 }, { opacity: 1, transform: "scale(1)", offset: 0.6 }, { opacity: 1, transform: "scale(1)", offset: 0.86 }, { opacity: 0 }], { duration: end, easing: "ease-out" });
  });
  if (lv > 0) {
    var c = el("circle", { r: 74, fill: "none", stroke: "#c79aff", "stroke-width": 3, opacity: 0 }, R);
    momAnim(c, [{ opacity: 0.9, transform: "scale(.1)" }, { opacity: 0, transform: "scale(1)" }], { duration: 900, delay: end * 0.42, easing: "ease-out" });
  }
  if (lv > 1) momAt(end * 0.45, function () { momShake(5, 380); });
  return end;
}
/* ---- on the map while it walks ---- */
Object.assign(CRPIC, {
  tend: function (at, e, lv) {
    crFlash(at, "#7a1fd0", 800, 0.55);
    if (lv < 1 || !cells[e.from]) return;
    var L = pfxTop(),
      a = cells[e.from].p;
    at.slice(0, lv > 1 ? 6 : 3).forEach(function (n) {
      var b = cells[n].p,
        x = b[0] - a[0],
        y = b[1] - a[1],
        d = "M" + a[0] + " " + a[1] + "C" + (a[0] + x * 0.3 - y * 0.3) + " " + (a[1] + y * 0.3 + x * 0.3) + " " + (a[0] + x * 0.7 + y * 0.25) + " " + (a[1] + y * 0.7 - x * 0.25) + " " + b[0] + " " + b[1];
      ["#150b20", "#a45cff"].forEach(function (c, i) {
        var p = el("path", { d: d, fill: "none", stroke: c, "stroke-width": i ? 2 : 8, "stroke-linecap": "round", pathLength: 1, "stroke-dasharray": 1, "pointer-events": "none" }, L);
        p.animate([{ opacity: 1, strokeDashoffset: 1 }, { opacity: 1, strokeDashoffset: 0, offset: 0.35 }, { opacity: 1, strokeDashoffset: 0, offset: 0.7 }, { opacity: 0, strokeDashoffset: 0.6 }], { duration: 850, easing: "ease-out" });
        polKill(p, 900 * gqK());
      });
    });
  },
  mad: function (at, e, lv) {
    crPopUp(at[0], "🌀", 26, 1000);
    if (lv > 0) crRing(at[0], 34, "#ff6ad5", 700, 3);
  },
  core: function (at, e, lv) {
    crPopUp(at[0], "💜", 44, 1500);
    if (lv > 0) {
      crRing(at[0], 70, "#e05cff", 800, 5, 250);
      crRing(at[0], 95, "#c79aff", 900, 3, 650);
    }
  },
});
Object.assign(CRDL, { tend: 1700, mad: 0, core: 0, part: 0 });
Object.assign(CRSND, {
  part: function () {
    crGroan(0, 52, 74, 1500, 0.13);
    [900, 1040, 1160, 1300, 1420].forEach(function (t, i) {
      sndNoise({ at: t, dur: 100, type: "bandpass", f0: 900 + i * 260, f1: 400, q: 2.2, gain: 0.06, atk: 0.002 });
    });
    crThud(1500, 34, 0.28, 900);
    crGroan(1500, 82, 55, 1100, 0.12);
  },
  tend: function () {
    sndNoise({ at: 0, dur: 300, type: "bandpass", f0: 400, f1: 1900, q: 1.3, gain: 0.08, atk: 0.12 });
    crThud(290, 62, 0.16, 240);
    crThud(380, 54, 0.12, 260);
  },
  mad: function () {
    sndTone({ at: 0, dur: 460, type: "sine", f0: 300, f1: 640, gain: 0.05, atk: 0.04, wet: 0.35 });
    sndTone({ at: 40, dur: 460, type: "sine", f0: 640, f1: 210, gain: 0.05, atk: 0.04, wet: 0.35 });
  },
  core: function () {
    [0, 520].forEach(function (t) {
      crThud(t, 40, 0.28, 300);
      crThud(t + 200, 36, 0.2, 420);
    });
    crGroan(700, 49, 98, 1100, 0.14);
  },
});
