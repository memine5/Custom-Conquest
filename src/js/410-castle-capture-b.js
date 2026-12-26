/* ===== Castle capture animation ===== */
function castleCapAnim(at, A, cb) {
  var L = pfxTop(),
    c = cells[at];
  if (!L || !c || !tokG) {
    cb();
    return;
  }
  var oc = F[A.o] ? F[A.o].c : "#888",
    nc = F[A.n] ? F[A.n].c : "#fff";
  var ct = tokG.querySelector('[data-tok="' + at + "|" + A.n + "|" + A.d + '"]'),
    cc = ct && ct.querySelector("circle"),
    cx = ct ? +ct.getAttribute("data-x") : c.p[0],
    cy = ct ? +ct.getAttribute("data-y") : c.p[1];
  if (cc) cc.setAttribute("stroke", oc);
  var ban = mfx(
    L,
    "text",
    {
      x: c.p[0],
      y: c.p[1] - 34,
      "text-anchor": "middle",
      style:
        "font:800 12px Cinzel,Georgia,serif;fill:" +
        nc +
        ";stroke:#0b0906;stroke-width:3px;paint-order:stroke;letter-spacing:.06em",
    },
    "🏰 Castle captured!",
  );
  ban.animate &&
    ban.animate(
      [
        { transform: "translateY(6px) scale(.6)", opacity: 0 },
        { transform: "translateY(6px) scale(.6)", opacity: 0, offset: 0.45 },
        { transform: "translateY(0) scale(1.1)", opacity: 1, offset: 0.55 },
        { transform: "scale(1)", opacity: 1, offset: 0.9 },
        { transform: "translateY(-6px)", opacity: 0 },
      ],
      { duration: 3200, fill: "both" },
    );
  var units = Array.prototype.filter.call(tokG.querySelectorAll('[data-tok^="' + at + "|" + A.n + '|"]'), function (t) {
    return t !== ct;
  });
  setTimeout(function () {
    units.forEach(function (t, i) {
      var tx = +t.getAttribute("data-x"),
        ty = +t.getAttribute("data-y");
      if (!isFinite(tx)) return;
      t.style.transformBox = "fill-box";
      t.style.transformOrigin = "center";
      t.animate &&
        t.animate(
          [
            { transform: "translate(0,0) scale(1)", opacity: 1 },
            {
              transform:
                "translate(" +
                ((cx - tx) * 0.6).toFixed(1) +
                "px," +
                ((cy - ty) * 0.6 - 6).toFixed(1) +
                "px) scale(.9)",
              opacity: 1,
              offset: 0.5,
            },
            {
              transform: "translate(" + (cx - tx).toFixed(1) + "px," + (cy - ty).toFixed(1) + "px) scale(.25)",
              opacity: 0,
            },
          ],
          { duration: 700, delay: i * 140, easing: "ease-in", fill: "forwards" },
        );
    });
  }, 650);
  var tIn = 650 + units.length * 140 + 700;
  setTimeout(function () {
    if (ct && ct.animate) {
      ct.style.transformBox = "fill-box";
      ct.style.transformOrigin = "center";
      ct.animate([{ scale: "1" }, { scale: "1.45" }, { scale: ".9" }, { scale: "1.12" }, { scale: "1" }], {
        duration: 700,
        easing: "ease-out",
      });
    }
    if (cc && cc.animate) {
      cc.animate([{ stroke: oc }, { stroke: "#ffffff", offset: 0.3 }, { stroke: nc }], {
        duration: 700,
        fill: "forwards",
      });
      setTimeout(function () {
        cc.setAttribute("stroke", nc);
      }, 700);
    }
    var r1 = mfx(L, "circle", { cx: cx, cy: cy, r: 10, fill: "none", stroke: nc, "stroke-width": 4 });
    r1.animate &&
      r1.animate(
        [
          { r: 10, opacity: 1 },
          { r: 48, opacity: 0 },
        ],
        { duration: 900, fill: "both" },
      );
    var r2 = mfx(L, "circle", { cx: cx, cy: cy, r: 6, fill: nc, "fill-opacity": 0.35 });
    r2.animate &&
      r2.animate(
        [
          { r: 6, opacity: 0.9 },
          { r: 30, opacity: 0 },
        ],
        { duration: 700, fill: "both" },
      );
    for (var i = 0; i < 10; i++) {
      var a = (i / 10) * 6.283,
        sp = mfx(L, "text", { x: cx, y: cy + 3, "text-anchor": "middle", style: "font-size:8px;fill:" + nc }, "✦");
      sp.animate &&
        sp.animate(
          [
            { transform: "translate(0,0)", opacity: 1 },
            {
              transform: "translate(" + (Math.cos(a) * 30).toFixed(1) + "px," + (Math.sin(a) * 30).toFixed(1) + "px)",
              opacity: 0,
            },
          ],
          { duration: 800, fill: "both" },
        );
      (function (z) {
        setTimeout(function () {
          z.remove();
        }, 850);
      })(sp);
    }
    try {
      polRipple(at, nc, 0);
    } catch (e) {}
    /* the new owner's flag goes up over the castle */
    var fl = mfx(L, "g", {});
    el("line", { x1: cx + 9, y1: cy - 10, x2: cx + 9, y2: cy - 30, stroke: "#d9c8a0", "stroke-width": 1.6 }, fl);
    el(
      "path",
      { d: "M" + (cx + 9) + " " + (cy - 30) + " l14 4 l-14 5 Z", fill: nc, stroke: "#1a1206", "stroke-width": 0.8 },
      fl,
    );
    fl.style.transformBox = "fill-box";
    fl.style.transformOrigin = "0% 100%";
    fl.animate &&
      fl.animate(
        [
          { transform: "scaleY(0)", opacity: 0 },
          { transform: "scaleY(1.1)", opacity: 1, offset: 0.35 },
          { transform: "scaleY(1)", opacity: 1, offset: 0.8 },
          { transform: "scaleY(1)", opacity: 0 },
        ],
        { duration: 1500, fill: "both" },
      );
    setTimeout(function () {
      r1.remove();
      r2.remove();
    }, 1000);
    setTimeout(function () {
      fl.remove();
    }, 1550);
  }, tIn);
  setTimeout(function () {
    ban.remove();
    units.forEach(function (t) {
      if (t.isConnected && t.animate) t.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
    });
    cb();
  }, tIn + 1700);
}
/* a kingdom that concedes leaves its castles to the neutral side: nobody took them */
function capQuiet(o, n) {
  var x = ((G.fx && G.fx.outq) || []).filter(function (q) {
    return q.k === o;
  })[0];
  return n === 9 && !!x && x.kind !== "ko";
}
function watchCastles() {
  if (!G || !G.units) return;
  var cur = {};
  G.units.forEach(function (u) {
    if (!u.dead && isCastle(u)) cur[u.id] = { o: u.owner, at: u.at, d: u.def };
  });
  var prev = POL.cast || MOM.cast;
  MOM.cast = null;
  POL.cast = cur;
  if (!prev || SIMQUIET || !UI || UI.screen !== "game") return;
  var add = false,
    gone = {};
  Object.keys(cur).forEach(function (id) {
    var p = prev[id],
      q = cur[id];
    if (!p || q.o === p.o || !p.o || !q.o || q.at !== p.at || capQuiet(p.o, q.o)) return;
    if (cells[q.at].cap && q.d !== "fort") capFell(q.at, p.o, q.o);
    else if (!reduceMo() && !fogged(q.at)) {
      AQ.push({ at: q.at, anim: { cap: 1, o: p.o, n: q.o, d: q.d } });
      add = true;
    }
  });
  /* a capital's castle that was destroyed (nothing took its place) */
  Object.keys(prev).forEach(function (id) {
    var p = prev[id];
    if (cur[id] || p.d === "fort" || !cells[p.at] || !cells[p.at].cap || !isSeat(p.o)) return;
    gone[p.at] = p.o;
  });
  Object.keys(cur).forEach(function (id) {
    if (cur[id].d !== "fort") delete gone[cur[id].at];
  });
  Object.keys(gone).forEach(function (at) {
    if (!isOff(gone[at]) || G.fx.outs > MOM.look.outs) capFell(+at, gone[at], 0);
  });
  if (add) runAnims();
}
