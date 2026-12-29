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
    /* the capital as it stands on the map (998-castle-look), in the colour of the old owner: each part cracks away on its own beat */
    var C = el("g", { "clip-path": "url(#momcp)" }, R),
      cz = 0.74,
      cl = cityLv(cells[at].cap),
      cf = cl >= 7 ? "cap3" : cl >= 4 ? "cap2" : "cap1",
      cs = el("g", { transform: "translate(0," + (3 - 42 * cz) + ") scale(" + cz + ")" }, C);
    cs.innerHTML = clKit().castleArt(cf, clStyle(cells[at].cap), clCol(o), true);
    [
      [".k-vl", -7, 640],
      [".k-vr", 8, 720],
      [".k-ul", -6, 700],
      [".k-ur", 7, 800],
      [".k-tl", -5, 780],
      [".k-tr", 6, 880],
      [".k-tm", 2, 1040],
      [".k-wall", 0, 960],
    ].forEach(function (q) {
      var e = cs.querySelector(q[0]);
      if (!e) return;
      momAnim(
        e,
        [
          { transform: "translate(0px,0px) rotate(0deg)" },
          { transform: "translate(0px,14px) rotate(" + q[1] * 0.5 + "deg)", offset: 0.3 },
          { transform: "translate(0px,170px) rotate(" + q[1] + "deg)" },
        ],
        { duration: 720, delay: q[2], easing: "cubic-bezier(.5,0,.9,.6)" },
      );
    });
    var fl = cs.querySelector(".k-fl");
    if (fl) momAnim(fl, [{ transform: "translate(0px,0px)" }, { transform: "translate(0px,60px)" }], { duration: 420, delay: 760, easing: "ease-in" });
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
