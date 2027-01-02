/* ===== The end of the game (Request JB) =====
   290 calls endStart when the game is decided; the final standings (polWin) come when the scene is over or skipped. The view glides to
   the winner's capital (or their best castle, or the middle of their land), banners rise and fireworks go up, with a few shapes from the
   winner's deck. A mutual victory shows the whole map with fireworks over every winner's capital. */
function endAt(w) {
  var at = homeIdx(w);
  if (at >= 0 && ownC(cells[at], w)) return at;
  var cs = G.units.filter(function (u) {
    return !u.dead && u.owner === w && (u.def === "castle" || u.def === "citadel");
  });
  if (cs.length)
    return cs.sort(function (a, b) {
      return (b.def === "citadel") - (a.def === "citadel") || b.hp - a.hp;
    })[0].at;
  var own = koHeld(w);
  if (!own.length) return at;
  var x = 0,
    y = 0;
  own.forEach(function (n) {
    x += cells[n].p[0] / own.length;
    y += cells[n].p[1] / own.length;
  });
  return own.sort(function (a, b) {
    return Math.hypot(cells[a].p[0] - x, cells[a].p[1] - y) - Math.hypot(cells[b].p[0] - x, cells[b].p[1] - y);
  })[0];
}
function endStart() {
  var O = G.win.over,
    w = O.w,
    cr = O.kind === "cr",
    all = O.kind === "ally" || O.cr === 1,
    last = function () {
      polWin(O.w, O.why);
    },
    ats = (cr ? G.cr.all : all ? actSeats() : [w])
      .filter(function (k) {
        return k && F[k];
      })
      .map(function (k) {
        return { k: k, at: cr ? crCap(k) : endAt(k) };
      })
      .filter(function (q) {
        return q.at >= 0;
      });
  if (!ats.length) {
    setTimeout(last, 600);
    return;
  }
  momAdd({
    key: "end",
    pri: 3,
    catch: "all",
    box: function () {
      if (all || cr) return [0, 0, W, H];
      var b = camBoxAt(ats[0].at),
        f = Math.max(1, Math.min(1.7, (W * 0.62) / b[2]));
      return zClamp([b[0] - (b[2] * (f - 1)) / 2, b[1] - (b[3] * (f - 1)) / 2, b[2] * f, b[3] * f]);
    },
    run: function (M) {
      M.back = homeVB();
      return endScene(M, ats, all, w);
    },
    done: last,
  });
}
function endBurst(S, x, y, r, col, dl, k) {
  /* one firework: a rocket, a star of streaks (one shape) and a ring, each played once */
  var d = "",
    n = 14,
    i;
  for (i = 0; i < n; i++) {
    var a = (i / n) * 6.283,
      q = i % 2 ? 0.72 : 1;
    d += "M" + (Math.cos(a) * r * 0.34 * q).toFixed(1) + " " + (Math.sin(a) * r * 0.34 * q).toFixed(1) + "L" + (Math.cos(a) * r * q).toFixed(1) + " " + (Math.sin(a) * r * q).toFixed(1);
  }
  var g = el("g", { transform: "translate(" + x.toFixed(1) + "," + y.toFixed(1) + ")" }, S),
    up = el("path", { d: "M0 0V" + r * 0.5, stroke: "#ffe9b0", "stroke-width": 2.5, "stroke-linecap": "round", opacity: 0 }, g),
    st = el("path", { d: d, stroke: col, "stroke-width": Math.max(2.5, r * 0.055), "stroke-linecap": "round", opacity: 0 }, g),
    hi = el("path", { d: d, stroke: "#fffbe8", "stroke-width": Math.max(1, r * 0.018), "stroke-linecap": "round", opacity: 0 }, g);
  momAnim(up, [{ opacity: 1, transform: "translate(0," + r * 2 + "px)" }, { opacity: 0.8, transform: "translate(0,0)" }], { duration: 420, delay: dl - 420, easing: "ease-out", fill: "none" });
  [st, hi].forEach(function (e, i) {
    momAnim(
      e,
      [
        { opacity: 0, transform: "scale(.08)" },
        { opacity: 1, transform: "scale(.75)", offset: 0.2 },
        { opacity: 0.9, transform: "translate(0,4px) scale(1)", offset: 0.55 },
        { opacity: 0, transform: "translate(0," + r * 0.3 + "px) scale(1.08)" },
      ],
      { duration: i ? 1000 : 1350, delay: dl, easing: "ease-out", fill: "none" },
    );
  });
  /* a shape of the winner's deck floats down out of the star */
  if (k) {
    var gl = emStill(g, k, r * 0.7) || momGlyph(g, momDeck(k), 0, 0, Math.max(3, r * 0.075), Math.round(dl) + 7);
    gl.setAttribute("opacity", 0);
    momAnim(
      gl,
      [
        { opacity: 0, transform: "scale(.2)" },
        { opacity: 1, transform: "translate(0,-6px) scale(1.25)", offset: 0.25 },
        { opacity: 1, transform: "translate(" + (x % 2 ? 14 : -14) + "px," + r * 0.5 + "px) scale(1.1) rotate(9deg)", offset: 0.7 },
        { opacity: 0, transform: "translate(" + (x % 2 ? 6 : -6) + "px," + r * 0.95 + "px) scale(1)" },
      ],
      { duration: 2100, delay: dl + 60, easing: "ease-out", fill: "none" },
    );
  }
}
function endScene(M, ats, all, w) {
  if (G.win.over.kind === "cr") return crEndScene(M, ats, all);
  var end = M.still ? 2200 : 6100,
    lv = fxLevel(),
    S = momSvg(),
    col = all ? "#ffd877" : F[w].c,
    P0 = momPt(ats[0].at),
    z = Math.min(P0.w, P0.h);
  M.ov.classList.add("night");
  momSay(all ? "Mutual victory!" : F[w].name + " wins the war", all ? "Every remaining kingdom stands together" : "Turn " + G.turn, col, end + 200, "end");
  if (sndOk("turn")) uiSound(all || ctl(w) ? "win" : "lose");
  /* banners: the capital first, then the nearest land */
  var fl = [];
  ats.forEach(function (q) {
    var c = cells[q.at],
      N = Math.ceil((lv > 1 ? 15 : lv ? 8 : 1) / ats.length);
    fl.push({ n: q.at, k: q.k, h: z * (all || M.still ? 0.13 : 0.24), i: 0 });
    koHeld(q.k)
      .filter(function (n) {
        return n !== q.at && !cells[n].sea && !fogged(n);
      })
      .sort(function (a, b) {
        return Math.hypot(cells[a].p[0] - c.p[0], cells[a].p[1] - c.p[1]) - Math.hypot(cells[b].p[0] - c.p[0], cells[b].p[1] - c.p[1]);
      })
      .slice(0, N - 1)
      .forEach(function (n, i) {
        fl.push({ n: n, k: q.k, h: z * (all || M.still ? 0.075 : 0.12), i: i + 1 });
      });
  });
  fl.map(function (f) {
    f.p = momPt(f.n);
    return f;
  })
    .filter(function (f) {
      return f.p.x > 0 && f.p.y > 0 && f.p.x < f.p.w && f.p.y < f.p.h + f.h;
    })
    .sort(function (a, b) {
      return a.p.y - b.p.y;
    })
    .forEach(function (f) {
      var g = el("g", { transform: "translate(" + f.p.x.toFixed(1) + "," + (f.p.y + f.h * 0.15).toFixed(1) + ")" }, S),
        b = momFlag(g, F[f.k].c, f.h);
      momAnim(b, [{ opacity: 0, transform: "scale(1,0)" }, { opacity: 1, transform: "scale(1,1.15)", offset: 0.7 }, { opacity: 1, transform: "scale(1,1)" }], { duration: 480, delay: 80 + f.i * 110, easing: "ease-out" });
    });
  if (M.still || lv < 1) {
    momSound("fire", [300]);
    return end;
  }
  var n = lv > 1 ? 12 : 6,
    ds = [];
  for (var i = 0; i < n; i++) {
    var q = ats[i % ats.length],
      p = momPt(q.at),
      dl = 700 + (i * (end - 2700)) / (n - 1),
      a = i * 2.4 + 0.6,
      sp = all ? z * 0.13 : z * 0.36,
      x = Math.max(z * 0.12, Math.min(p.w - z * 0.12, p.x + Math.cos(a) * sp * (all ? 1 : Math.min(1.7, p.w / p.h)))),
      y = Math.max(z * 0.16, Math.min(p.h * 0.72, p.y - z * (all ? 0.12 : 0.2) + Math.sin(a) * sp * 0.6));
    endBurst(S, x, y, z * (all ? 0.11 : 0.17) * (0.8 + ((i * 7) % 5) * 0.1), i % 3 === 1 ? "#ffd877" : i % 3 === 2 && !all ? "#fff3cf" : F[q.k].c, dl, i % 2 ? 0 : q.k);
    ds.push(dl);
  }
  momSound("fire", ds);
  return end;
}
