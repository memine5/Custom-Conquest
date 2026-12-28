/* ===== A capital falls (Request JB) =====
   watchCastles (410) sends a capital that changed hands here instead of to the arena. Everyone sees it, also through fog: only the
   castle, the banners and the two names are drawn. x = {at, o: old owner, n: new owner (0 = destroyed)}. */
function capFell(at, o, n) {
  if (!SETST) return;
  momAdd({
    key: "capital",
    pri: 1,
    at: at,
    cap: { cap: 1, o: o, n: n, d: "castle" },
    catch: "map",
    box: function () {
      return camBoxAt(at);
    },
    run: function (M) {
      return capScene(M, at, o, n);
    },
  });
}
function capText(at, o, n) {
  var h = cells[at].cap;
  if (n === h) return [F[h].name + " takes back their capital", "From " + F[o].name];
  return ["The capital of " + F[h].name + " falls", n && isSeat(n) ? "Taken by " + F[n].name : n ? (crOn() ? "The corruption takes it" : "Taken by the guardians") : "The castle is destroyed"];
}
function capScene(M, at, o, n) {
  var t = capText(at, o, n),
    nc = n && F[n] ? F[n].c : "#cbb98a",
    oc = F[o] ? F[o].c : "#888",
    lv = fxLevel(),
    end = 2500;
  momSay(t[0], t[1], nc, end, "cap");
  momSound("capital", n && ctl(n) ? "new" : ctl(o) ? "old" : "other");
  var P = momPt(at),
    s = Math.min(P.w, P.h) * (M.still ? 0.0019 : 0.0036),
    S = momSvg(),
    df = el("defs", {}, S),
    rg = el("radialGradient", { id: "momgr" }, df),
    cp = el("clipPath", { id: "momcp" }, df);
  el("stop", { offset: "45%", "stop-color": "#0d0a06", "stop-opacity": 0.9 }, rg);
  el("stop", { offset: "100%", "stop-color": "#0d0a06", "stop-opacity": 0 }, rg);
  var dg = el("radialGradient", { id: "momdu" }, df);
  el("stop", { offset: "0%", "stop-color": "#cdbf9f", "stop-opacity": 0.95 }, dg);
  el("stop", { offset: "55%", "stop-color": "#a3967a", "stop-opacity": 0.7 }, dg);
  el("stop", { offset: "100%", "stop-color": "#8d8168", "stop-opacity": 0 }, dg);
  el("rect", { x: -160, y: -200, width: 320, height: 203 }, cp);
  var R = el("g", { transform: "translate(" + P.x.toFixed(1) + "," + (P.y + 26 * s).toFixed(1) + ") scale(" + s.toFixed(3) + ")" }, S),
    gr = el("ellipse", { cx: 0, cy: -22, rx: 118, ry: 86, fill: "url(#momgr)" }, R);
  momAnim(gr, [{ opacity: 0 }, { opacity: 1 }], { duration: 250 });
  /* the new colour runs over the space itself */
  var wash = el("path", { d: cells[at].d || "", transform: "translate(" + P.ox.toFixed(1) + "," + P.oy.toFixed(1) + ") scale(" + P.k.toFixed(4) + ")", fill: nc, opacity: 0 }, S);
  S.insertBefore(wash, R);
  el("ellipse", { cx: 0, cy: 2, rx: 74, ry: 11, fill: "#4a4132", stroke: "#231c12", "stroke-width": 2 }, R);
  if (!M.still && lv > 0) {
    var C = el("g", { "clip-path": "url(#momcp)" }, R),
      A = { fill: "#968b76", stroke: "#2a2217", "stroke-width": 2, "stroke-linejoin": "round" },
      B = { fill: "#83795f", stroke: "#2a2217", "stroke-width": 2, "stroke-linejoin": "round" },
      tower = function (x, w, h, col, a) {
        var g = el("g", {}, C),
          q = w / 5,
          d = "M" + (x - w / 2) + " 4V" + -h;
        for (var i = 0; i < 5; i++) d += (i % 2 ? "v5h" : i ? "v-5h" : "h") + q;
        el("path", Object.assign({ d: d + "V4z" }, a), g);
        el("path", { d: "M" + (x - 2.5) + " " + (-h + 26) + "v-8a2.5 2.5 0 0 1 5 0v8z", fill: "#1c150c" }, g);
        el("path", { d: "M" + (x - w / 2 + 2) + " " + (-h + 9) + "h" + (w - 4), stroke: col, "stroke-width": 4, "stroke-opacity": 0.85 }, g);
        return g;
      },
      wall = el("g", {}, C),
      keep = tower(0, 40, 82, oc, A),
      lf = tower(-46, 26, 58, oc, B),
      rt = tower(46, 26, 58, oc, B);
    el("path", Object.assign({ d: "M-50 4V-34h8v5h8v-5h8v5h8v-5h8v5h20v-5h8v5h8v-5h8v5h8v-5h8V4z" }, B), wall);
    C.insertBefore(wall, keep.nextSibling);
    el("path", { d: "M-9 4v-14a9 9 0 0 1 18 0v14z", fill: "#1c150c" }, wall);
    var fl = el("g", {}, keep),
      f2 = momFlag(fl, oc, 40);
    fl.setAttribute("transform", "translate(0,-84)");
    /* cracks, then each part sinks on its own beat */
    [
      [keep, "M-12 -80l7 13l-6 10l9 14l-5 12l8 13", 0, 82, 1, 1150],
      [lf, "M-52 -56l5 12l-5 9l6 12", 0, 58, -5, 850],
      [rt, "M50 -56l-6 11l5 11l-5 12", 0, 58, 6, 980],
    ].forEach(function (q, i) {
      var cr = el("path", { d: q[1], fill: "none", stroke: "#17110a", "stroke-width": 2.6, "stroke-linejoin": "bevel" }, q[0]);
      momAnim(cr, [{ opacity: 0 }, { opacity: 1 }], { duration: 160, delay: 250 + i * 130 });
      momAnim(
        q[0],
        [
          { transform: "translate(0,0) rotate(0)" },
          { transform: "translate(0," + q[3] * 0.18 + "px) rotate(" + q[4] * 0.5 + "deg)", offset: 0.3 },
          { transform: "translate(0," + (q[3] + 46) + "px) rotate(" + q[4] + "deg)" },
        ],
        { duration: 720, delay: q[5] - 150, easing: "cubic-bezier(.5,0,.9,.6)" },
      );
    });
    momAnim(f2, [{ transform: "rotate(0)" }, { transform: "rotate(70deg)" }], { duration: 500, delay: 800, easing: "ease-in" });
    momAnim(wall, [{ transform: "translate(0,0)" }, { transform: "translate(0,46px)" }], { duration: 620, delay: 1050, easing: "ease-in" });
    for (var i = 0, N = lv > 1 ? 12 : 6; i < N; i++) {
      var x = -62 + (124 * i) / (N - 1),
        du = el("circle", { cx: x, cy: -4 - (i % 3) * 6, r: 19, fill: "url(#momdu)", opacity: 0 }, R);
      du.style.transformBox = "fill-box";
      du.style.transformOrigin = "center";
      momAnim(du, [{ opacity: 0, transform: "scale(.4)" }, { opacity: 0.75, transform: "translate(0,-6px) scale(1.4)", offset: 0.3 }, { opacity: 0, transform: "translate(" + x * 0.25 + "px,-26px) scale(2.3)" }], {
        duration: 1050,
        delay: 800 + (i % 4) * 110,
        easing: "ease-out",
      });
    }
    momAt(820, function () {
      momShake(5, 700);
    });
  }
  var rub = el("g", {}, R);
  el("path", { d: "M-66 4l10 -13l12 4l9 -11l13 6l10 -12l14 5l11 -7l12 10l13 -5l10 9l14 -3l8 17z", fill: "#7b715b", stroke: "#2a2217", "stroke-width": 2, "stroke-linejoin": "round" }, rub);
  el("path", { d: "M-52 -2l14 -5l9 6M-24 -1l13 -9l12 8M12 -2l12 -8l14 7M44 -1l9 -5", fill: "none", stroke: "#4b4334", "stroke-width": 1.8, "stroke-linejoin": "round" }, rub);
  momAnim(rub, [{ opacity: 0, transform: "translate(0,12px)" }, { opacity: 1, transform: "translate(0,0)" }], { duration: 350, delay: 1300 });
  if (n) {
    var g = el("g", { transform: "translate(0,-8)" }, R),
      f = momFlag(g, nc, 84),
      ring = el("ellipse", { cx: 0, cy: 0, rx: 70, ry: 34, fill: "none", stroke: nc, "stroke-width": 5, opacity: 0 }, R);
    momAnim(f, [{ transform: "scale(1,0)", opacity: 0 }, { transform: "scale(1,1.12)", opacity: 1, offset: 0.65 }, { transform: "scale(1,1)", opacity: 1 }], { duration: 420, delay: 1750, easing: "ease-out" });
    momAnim(ring, [{ opacity: 0.9, transform: "scale(.2)" }, { opacity: 0, transform: "scale(2.2)" }], { duration: 750, delay: 1900, easing: "ease-out", fill: "none" });
    if (M.still) wash.setAttribute("opacity", 0.5);
    else momAnim(wash, [{ opacity: 0 }, { opacity: 0.6, offset: 0.4 }, { opacity: 0.4 }], { duration: 700, delay: 1880 });
  }
  return end;
}
