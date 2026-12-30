/* ===== Card effects with the new figures (review page only) =====
   CARDS[deck] = {n name, vibe, own / foe colours, style of the castles, list: [{id, n name, x card text, w what happens, vs versions, k 1 Small 2 Medium 3 Big, T length, hit moment for still pictures,
     b [x, y, w, h] part of the sample map (map units), own [cells drawn as captured by the player], foes [cells of the enemy], afoes = spaces that go to the enemy with after, after [cells captured by the card],
     cast [[figure, colour "o" own / "e" enemy / raw, size s m e c(astle), {clip: 1 = hidden below its feet (F.c 0 = not) and above F.ct, nr: 1 = no ring, sil: [fill, line] = a shadow of the figure, gray: 1 = the figure without colour, gl: 1 = it can be cut into strips: F.gl = up to 4 pieces [top, bottom, shift, see-through] in scene coordinates, with a pink and a blue copy behind it}] ...], at(t, v) = frames as in abil-art.js, bare [spaces without scenery], fire [burning spaces], sco [Scorched Earth], aft {burn, burnt, own: spaces} = a second ground that the card shows piece by piece (this.fa), pre: 1 = bk and st are also drawn at t = 0 (things that already stand there), clear [[x, y, radius] in map units kept free of scenery], ter {terrain: [spaces]} = other ground for these spaces (aft.ter = afterwards),
     bk(c, t, v) behind the figures, fx(c, t, v) in front of them, st(c, t, v) = in front too and also drawn at the end: the still sign that stays}]}.
   Everything is worked out from t. Coordinates are map units x CK, so the figures have the size they have on the map. */
var CGN = 0, CK = 2.147, CMAP, CARDS = {}; AZ.c = 0.773; AZ.t = 0.6;
/* a place on the map: cell n, moved by x, y map units; the feet of a figure in the middle of its space */
function cp(n, x, y) { var p = CMAP.cells[n].p; return [(p[0] + (x || 0)) * CK, (p[1] + 9 + (y || 0)) * CK]; }
function cpath(c, L) { c.beginPath(); L.forEach(function (n) { (CMAP.cells[n].d.match(/-?[\d.]+/g) || []).map(Number).forEach(function (v, i, a) { if (i % 2) return; i ? c.lineTo(v * CK, a[i + 1] * CK) : c.moveTo(v * CK, a[1] * CK); }); c.closePath(); }); }
function mix2(a, b, u) { return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }
/* where the face of a figure is, in figure units, and how big it is */
var CFACE = { foot: [8, -19, 1], fighter: [-3, -34, 0.95, "k-rider"], wizard: [3, -19, 0.95], priest: [2, -22, 1], rogue: [0, -23, 1], monster: [2, -21, 1.3], general: [0, -21, 1] };
function cface(F, z, id) { var q = CFACE[id]; return abp(F, z, q[3] || "", q[0], q[1]); }
/* a figure that sinks to its knees, raises an arm, lifts its head */
function craise(id, u, t) { var w = Math.sin(t * 9) * 2 * u; return { y: -2 * u, r: -5 * u + w * 0.4, k: id === "wizard" ? { "k-staff": [-12 * u + w, 30, 5, 2 * u, -14 * u], "k-hand": [-60 * u, -12, 8, 0, -10 * u] } : id === "priest" ? { "k-staff": [-10 * u + w, 28, 5, 2 * u, -14 * u], "k-hand": [10 * u, -26, 0, 0, -9 * u] } : { "k-spear": [-14 * u + w, 28, 6, 2 * u, -16 * u], "k-shield": [16 * u, -20, 11, -3 * u, -13 * u] } }; }
/* a piece that is wiped along: grey version of a figure = its colour drained away */
var CGREY = "#8b8d92";
function cflat(b, col) { b.querySelectorAll("*").forEach(function (e) { ["fill", "stroke"].forEach(function (k) { if (e.getAttribute(k) && e.getAttribute(k) !== "none") e.setAttribute(k, col); if (e.style[k] && e.style[k] !== "none") e.style[k] = col; }); }); }
/* the scene player: map = canvas with the ground, af = canvas with the ground after the card */
function cardScene(el, C, v, D) {
  var B = C.b.map(function (x) { return x * CK; }), svg = el.svg, cs = [el.bk.getContext("2d"), el.fr.getContext("2d")], gls = [], CG = ++CGN, ring = [], fig = [], cl = [], n = 0, old = CASTLE.s;
  svg.setAttribute("viewBox", B.join(" ")); CASTLE.s = D.style;
  svg.innerHTML = C.cast.map(function (a, i) {
    var o = a[3] || {}, c = a[1] === "o" ? D.own : a[1] === "e" ? D.foe : a[1], z = AZ[a[2]], rx = ((UNITART[a[0]] || {}).rx || 44) * z, m = ABART[a[0]] ? ABART[a[0]](c) : unitArt(a[0], c, o.shape || "ram");
    return "<g" + (o.nr ? ' visibility="hidden"' : "") + '><ellipse rx="' + rx + '" ry="' + 8 * z + '" cy="' + -z + '" fill="' + c + '" fill-opacity=".3" stroke="' + BA.o + '" stroke-width="' + 5 * z + '"/><ellipse rx="' + rx + '" ry="' + 8 * z + '" cy="' + -z + '" fill="none" stroke="' + c + '" stroke-width="' + 2.8 * z + '"/></g>' + (o.clip ? '<clipPath id="ccl' + i + '"><rect x="' + B[0] + '" y="' + (B[1] - 200) + '" width="' + B[2] + '" height="10"/></clipPath><g clip-path="url(#ccl' + i + ')"><g>' + m + "</g></g>" : o.gl ? '<g><g>' + m + "</g><g>" + m + "</g>" + [0, 1, 2, 3].map(function (j) { var id = "cgl" + CG + "_" + i + "_" + j; return '<g><clipPath id="' + id + '"><rect x="' + (B[0] - 99) + '" y="' + (B[1] - 200) + '" width="' + (B[2] + 198) + '" height="' + (B[3] + 400) + '"/></clipPath><g clip-path="url(#' + id + ')"><g>' + m + "</g></g></g>"; }).join("") + "</g>" : "<g>" + m + "</g>");
  }).join(""); CASTLE.s = old;
  C.cast.forEach(function (a, i) { ring[i] = svg.children[n++]; if ((a[3] || {}).clip) { cl[i] = svg.children[n++].firstChild; fig[i] = svg.children[n++].firstChild; } else fig[i] = svg.children[n++]; if ((a[3] || {}).gl) { var q = [].slice.call(fig[i].children); gls[i] = { g: q.slice(0, 2), p: q.slice(2).map(function (e) { return { e: e, r: e.firstChild.firstChild, b: e.lastChild.firstChild }; }) }; gls[i].g.forEach(function (b, j) { cflat(b, j ? "#3fe0ff" : "#ff3f9a"); }); } });
  /* sil: the figure as a dark shadow of itself */
  C.cast.forEach(function (a, i) { if ((a[3] || {}).sil) fig[i].querySelectorAll("*").forEach(function (e) { ["fill", "stroke"].forEach(function (k) { if (e.getAttribute(k) && e.getAttribute(k) !== "none") e.setAttribute(k, a[3].sil[k === "fill" ? 0 : 1]); if (e.style[k] && e.style[k] !== "none") e.style[k] = a[3].sil[k === "fill" ? 0 : 1]; }); }); });
  /* gray: the figure without its colour */
  C.cast.forEach(function (a, i) { if ((a[3] || {}).gray) fig[i].querySelectorAll("*").forEach(function (e) { ["fill", "stroke"].forEach(function (k) { [0, 1].forEach(function (j) { var h = j ? e.style[k] : e.getAttribute(k), m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(h || ""); if (!m) return; m = m[1].length < 6 ? m[1].replace(/./g, "$&$&") : m[1]; var y = Math.round(0.3 * parseInt(m.slice(0, 2), 16) + 0.55 * parseInt(m.slice(2, 4), 16) + 0.15 * parseInt(m.slice(4), 16)); if (j) e.style[k] = "rgb(" + y + "," + y + "," + y + ")"; else e.setAttribute(k, "rgb(" + y + "," + y + "," + y + ")"); }); }); }); });
  ring.slice().reverse().forEach(function (r) { svg.insertBefore(r, svg.firstChild); });
  C.gr = el.gr; C.fa = el.fa; C.B = B;
  var draw = function (t) {
    t = Math.max(0, Math.min(C.T, t)); var end = t >= C.T, k = el.bk.width / B[2];
    C.at(t, v).forEach(function (F, i) {
      var z = AZ[C.cast[i][2]], P = F.P;
      fig[i].style.display = F.h ? "none" : ""; if (F.h) { ring[i].setAttribute("opacity", 0); return; }
      var PP = Object.assign({}, P, { x: F.f * (P.x || 0), sx: F.f * (P.sx || 1), r: P.r || 0 }), Z = [F.x, F.y, z, z];
      if (gls[i]) {
        var G = F.gl, W = gls[i], gh = F.gh === undefined ? 1 : F.gh;
        W.g.forEach(function (b, j) { b.style.display = G && gh ? "" : "none"; if (G && gh) apose(b, Object.assign({}, PP, { o: (PP.o === undefined ? 1 : PP.o) * gh }), [F.x + (j ? 5 : -5), F.y + (j ? 1 : -1), z, z]); });
        W.p.forEach(function (q, j) { var g = G ? G[j] : j ? null : [B[1] - 200, B[1] + B[3] + 200, 0]; q.e.style.display = g ? "" : "none"; if (!g) return; q.r.setAttribute("y", g[0].toFixed(1)); q.r.setAttribute("height", Math.max(0, g[1] - g[0]).toFixed(1)); q.e.setAttribute("transform", "translate(" + g[2].toFixed(1) + ",0)"); q.e.setAttribute("opacity", g[3] === undefined ? 1 : g[3].toFixed(2)); apose(q.b, PP, Z); });
      } else apose(fig[i], PP, Z);
      ring[i].setAttribute("transform", "translate(" + F.x.toFixed(1) + "," + F.y.toFixed(1) + ")"); ring[i].setAttribute("opacity", (F.r === undefined ? 1 : Math.max(0, F.r)).toFixed(2));
      if (cl[i]) { var top = F.ct === undefined ? B[1] - 200 : F.ct; cl[i].setAttribute("y", top.toFixed(1)); cl[i].setAttribute("height", Math.max(0, (F.c === 0 ? B[1] + B[3] + 200 : F.y + 3 * z) - top).toFixed(1)); }
    });
    cs.forEach(function (c, i) {
      c.setTransform(k, 0, 0, k, -B[0] * k, -B[1] * k); c.clearRect(B[0], B[1], B[2], B[3]); if (t <= 0 && !C.pre) return; c.lineCap = c.lineJoin = "round";
      if (!i) { if (C.after && el.af) cafter(c, C, t, el.af, B); if (C.bk) C.bk(c, t, v); }
      else { if (C.fx && !end) C.fx(c, t, v); c.globalAlpha = 1; if (C.st) C.st(c, t, v); }
      c.globalAlpha = 1;
    });
  };
  return { draw: draw, hit: C.hit - 0.08, len: C.T, rest: function () { draw(C.T); } };
}
/* spaces the card captures: their new look opens like a stain, one after another */
function cafter(c, C, t, af, B) {
  C.after.concat(C.afoes || []).forEach(function (n, i) {
    var u = KIT.ez(KIT.seg(t, C.ta + i * C.td, C.ta + i * C.td + 0.5)); if (u <= 0) return; var p = CMAP.cells[n].p;
    c.save(); cpath(c, [n]); c.clip(); if (u < 1) { c.beginPath(); c.ellipse(p[0] * CK, p[1] * CK, 150 * u, 110 * u, 0, 0, 6.283); c.clip(); }
    c.drawImage(af, B[0], B[1], B[2], B[3]); c.restore();
  });
}
