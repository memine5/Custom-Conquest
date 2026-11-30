/* ===== Castle capture animation ===== */
var CAPQ = [],
  CAPBUSY = false;
function castleWatch() {
  if (!G || !tokG) return;
  var cur = {};
  G.units.forEach(function (u) {
    if (!u.dead && isCastle(u)) cur[u.id] = { o: u.owner, at: u.at, d: u.def };
  });
  if (POL.cas && polOn() && !G.sandbox) {
    Object.keys(cur).forEach(function (id) {
      var a = POL.cas[id],
        b = cur[id];
      if (a && a.o !== b.o && a.at === b.at && b.o && F[b.o])
        CAPQ.push({ at: b.at, from: a.o, to: b.o, d: b.d, id: +id });
    });
  }
  POL.cas = cur;
  if (CAPQ.length) setTimeout(capRun, 350);
}
function capRun() {
  if (CAPBUSY || !CAPQ.length) return;
  if (ABUSY || document.getElementById("bsum") || AQ.length) {
    setTimeout(capRun, 250);
    return;
  }
  var c = CAPQ.shift();
  if (!cells[c.at] || fogged(c.at)) {
    capRun();
    return;
  }
  CAPBUSY = true;
  try {
    camBattle(c.at);
  } catch (e) {}
  setTimeout(function () {
    try {
      castleAnim(c);
    } catch (e) {
      CAPBUSY = false;
      capRun();
    }
  }, 700);
}
function castleAnim(c) {
  var L = pfxTop(),
    done = function () {
      CAPBUSY = false;
      if (CAPQ.length) capRun();
      else {
        try {
          afterAnims();
        } catch (e) {}
      }
    };
  if (!L || !tokG) {
    done();
    return;
  }
  var key = c.at + "|" + c.to + "|" + c.d,
    ct = tokG.querySelector('[data-tok="' + key + '"]'),
    cx,
    cy;
  if (ct) {
    cx = +ct.getAttribute("data-x");
    cy = +ct.getAttribute("data-y");
  } else {
    cx = cells[c.at].p[0];
    cy = cells[c.at].p[1];
  }
  var oc = F[c.from] ? F[c.from].c : "#888",
    nc = F[c.to].c,
    g = el("g", {}, L);
  var winners = Array.prototype.filter.call(
    tokG.querySelectorAll('[data-tok^="' + c.at + "|" + c.to + '|"]'),
    function (t) {
      return t !== ct;
    },
  );
  if (ct) ct.style.opacity = "0";
  winners.forEach(function (t) {
    t.style.opacity = "0";
  });
  var cg = el("g", {}, g),
    ring = el("circle", { cx: cx, cy: cy, r: 13, fill: "#17130b", stroke: oc, "stroke-width": 3 }, cg),
    ic = el("text", { x: cx, y: cy + 5, "text-anchor": "middle", style: "font-size:14px" }, cg);
  ic.textContent = (def(c.d) && def(c.d).icon) || "🏰";
  cg.style.transformBox = "fill-box";
  cg.style.transformOrigin = "center";
  winners.forEach(function (t, i) {
    var cl = t.cloneNode(true);
    cl.removeAttribute("data-tok");
    cl.style.opacity = "1";
    g.insertBefore(cl, cg);
    var tx = +t.getAttribute("data-x"),
      ty = +t.getAttribute("data-y"),
      dx = cx - tx,
      dy = cy - ty;
    cl.style.transformBox = "fill-box";
    cl.style.transformOrigin = "center";
    cl.animate(
      [
        { transform: "translate(0,0) scale(1)", opacity: 1 },
        { transform: "translate(" + dx * 0.15 + "px," + (dy * 0.15 - 4) + "px) scale(1.05)", opacity: 1, offset: 0.25 },
        { transform: "translate(" + dx + "px," + dy + "px) scale(.35)", opacity: 1, offset: 0.85 },
        { transform: "translate(" + dx + "px," + dy + "px) scale(.2)", opacity: 0 },
      ],
      { duration: 900, delay: i * 120, easing: "ease-in", fill: "forwards" },
    );
  });
  var t1 = 900 + winners.length * 120;
  cg.animate(
    [
      { transform: "rotate(0)" },
      { transform: "rotate(0)", offset: t1 / 2600 },
      { transform: "rotate(-9deg) scale(1.08)", offset: (t1 + 100) / 2600 },
      { transform: "rotate(8deg)", offset: (t1 + 200) / 2600 },
      { transform: "rotate(-5deg)", offset: (t1 + 300) / 2600 },
      { transform: "rotate(0) scale(1.15)", offset: (t1 + 420) / 2600 },
      { transform: "scale(1)" },
    ],
    { duration: 2600, fill: "both" },
  );
  ring.animate(
    [
      { stroke: oc },
      { stroke: oc, offset: (t1 + 380) / 2600 },
      { stroke: "#fff", offset: (t1 + 440) / 2600 },
      { stroke: nc, offset: (t1 + 560) / 2600 },
      { stroke: nc },
    ],
    { duration: 2600, fill: "both" },
  );
  for (var i = 0; i < 2; i++) {
    var bu = el("circle", { cx: cx, cy: cy, r: 12, fill: "none", stroke: nc, "stroke-width": 3 }, g);
    bu.animate(
      [
        { r: 12, opacity: 0 },
        { r: 12, opacity: 0, offset: (t1 + 420) / 2600 },
        { r: 12, opacity: 1, offset: (t1 + 440) / 2600 },
        { r: 44 + i * 14, opacity: 0, offset: Math.min(1, (t1 + 1100 + i * 150) / 2600) },
        { r: 50, opacity: 0 },
      ],
      { duration: 2600, fill: "both" },
    );
  }
  var fl = el("g", {}, g);
  el("line", { x1: cx + 9, y1: cy - 10, x2: cx + 9, y2: cy - 30, stroke: "#d9c8a0", "stroke-width": 1.6 }, fl);
  el(
    "path",
    { d: "M" + (cx + 9) + " " + (cy - 30) + " l14 4 l-14 5 Z", fill: nc, stroke: "#1a1206", "stroke-width": 0.8 },
    fl,
  );
  fl.style.transformBox = "fill-box";
  fl.style.transformOrigin = "0% 100%";
  fl.animate(
    [
      { transform: "scaleY(0)", opacity: 0 },
      { transform: "scaleY(0)", opacity: 0, offset: (t1 + 450) / 2600 },
      { transform: "scaleY(1.1)", opacity: 1, offset: (t1 + 700) / 2600 },
      { transform: "scaleY(1)", opacity: 1 },
    ],
    { duration: 2600, fill: "both" },
  );
  var pts = [];
  for (var j = 0; j < 10; j++) {
    var a = (j / 10) * 6.283,
      sp = el("circle", { cx: cx, cy: cy, r: 1.8, fill: nc }, g);
    sp.animate(
      [
        { transform: "translate(0,0)", opacity: 0 },
        { transform: "translate(0,0)", opacity: 0, offset: (t1 + 420) / 2600 },
        { transform: "translate(0,0)", opacity: 1, offset: (t1 + 440) / 2600 },
        {
          transform: "translate(" + (Math.cos(a) * 26).toFixed(1) + "px," + (Math.sin(a) * 26).toFixed(1) + "px)",
          opacity: 0,
          offset: Math.min(1, (t1 + 1000) / 2600),
        },
        { opacity: 0 },
      ],
      { duration: 2600, fill: "both" },
    );
  }
  setTimeout(function () {
    var cur = tokG.querySelector('[data-tok="' + key + '"]');
    if (cur) cur.style.opacity = "";
    Array.prototype.forEach.call(tokG.querySelectorAll('[data-tok^="' + c.at + "|" + c.to + '|"]'), function (t) {
      if (t === cur) return;
      t.style.opacity = "";
      t.style.transformBox = "fill-box";
      t.style.transformOrigin = "center";
      t.animate &&
        t.animate(
          [
            { scale: ".3", opacity: 0 },
            { scale: "1.15", opacity: 1, offset: 0.7 },
            { scale: "1", opacity: 1 },
          ],
          { duration: 380 },
        );
    });
    g.animate && g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" });
    setTimeout(function () {
      g.remove();
      done();
    }, 320);
  }, 2700);
}
