/* ===== Battle camera + hit animations ===== */
var BX = {},
  OASEEN = -1,
  BEL = {},
  BLAY = {},
  GHOST = {},
  CAM = { vb: [0, 0, 1000, 640], raf: 0 },
  ANIMSEEN = {},
  AQ = [],
  ABUSY = false,
  CAMHOME_T = 0;
function camSet(v) {
  CAM.vb = v;
  var m = document.getElementById("map");
  if (m)
    m.setAttribute(
      "viewBox",
      v
        .map(function (n) {
          return n.toFixed(1);
        })
        .join(" "),
    );
}
/* the answer to a question about the screen; asking the browser makes it work out the whole page again, so it is kept until the browser says it changed */
var MQA = { f: null, a: {} };
function mqIs(q) {
  var f = window.matchMedia;
  if (!f) return false;
  if (MQA.f !== f) MQA = { f: f, a: {} };
  if (q in MQA.a) return MQA.a[q];
  var l = f.call(window, q),
    A = MQA.a;
  if (l.addEventListener) {
    A[q] = l.matches;
    l.addEventListener("change", function () {
      delete A[q];
    });
  }
  return l.matches;
}
function reduceMo() {
  if (typeof SETST !== "undefined" && SETST.reduce) return true;
  return !!mqIs("(prefers-reduced-motion: reduce)");
}
function camTo(t, ms) {
  cancelAnimationFrame(CAM.raf);
  CAM.tgt = t.slice();
  var f = CAM.vb.slice();
  if (reduceMo() || !window.requestAnimationFrame) {
    camSet(t);
    return;
  }
  var t0 = performance.now();
  function step(now) {
    var k = Math.max(0, Math.min(1, (now - t0) / ms)),
      e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    camSet(
      f.map(function (v, i) {
        return v + (t[i] - v) * e;
      }),
    );
    if (k < 1) CAM.raf = requestAnimationFrame(step);
  }
  CAM.raf = requestAnimationFrame(step);
}
function atHome() {
  var h = homeVB();
  return CAM.vb.every(function (v, i) {
    return Math.abs(v - h[i]) < 1;
  });
}
function camHome() {
  clearTimeout(CAMHOME_T);
  CAMHOME_T = 0;
  if (!atHome()) camTo(homeVB(), 650);
}
function camBattle(at) {
  var bx = camBoxAt(at);
  if (!bx) return;
  clearTimeout(CAMHOME_T);
  CAMHOME_T = 0;
  camTo(bx, 650);
}
/* the map box that frames a space and its neighbours (the battle camera, and the damage inset) */
function camBoxAt(at) {
  var c = cells[at];
  if (!c) return null;
  var xs = [c.p[0]],
    ys = [c.p[1]];
  c.nb.forEach(function (n) {
    xs.push(cells[n].p[0]);
    ys.push(cells[n].p[1]);
  });
  var x0 = Math.min.apply(null, xs) - 40,
    x1 = Math.max.apply(null, xs) + 40,
    y0 = Math.min.apply(null, ys) - 40,
    y1 = Math.max.apply(null, ys) + 40,
    w = Math.max(x1 - x0, 340),
    h = Math.max(y1 - y0, 340 * 0.64);
  if (w / h > W / H) h = (w * H) / W;
  else w = (h * W) / H;
  var cx = (x0 + x1) / 2,
    cy = (y0 + y1) / 2,
    x = Math.max(0, Math.min(W - w, cx - w / 2)),
    y = Math.max(0, Math.min(H - h, cy - h / 2));
  return [x, y, Math.min(w, W), Math.min(h, H)];
}
function tokAt(at, o, d) {
  return tokG ? tokG.querySelector('[data-tok="' + at + "|" + o + "|" + d + '"]') : null;
}
/* A unit that dies this round must still get its own attacks out: its token stays until its last attack has
   landed ("bash and die on impact"). OUTLEFT counts the attacks each group still has to play in the current stage;
   KILLWAIT holds removals that are waiting for that. */
var OUTLEFT = {},
  KILLWAIT = {};
function bashKill(at, hit, tg) {
  var vk = hit.to + "|" + hit.td;
  if (OUTLEFT[vk] > 0) (KILLWAIT[vk] = KILLWAIT[vk] || []).push({ at: at, o: hit.to, d: hit.td, tg: tg });
  else killGhost(at, hit.to, hit.td, tg);
}
function bashFlush(k) {
  var L = KILLWAIT[k];
  if (!L) return;
  delete KILLWAIT[k];
  L.forEach(function (w) {
    try {
      killGhost(w.at, w.o, w.d, tokAt(w.at, w.o, w.d) || w.tg);
    } catch (e) {}
  });
}
function bashFlushAll() {
  Object.keys(KILLWAIT).forEach(bashFlush);
}
function outDone(ak) {
  if (OUTLEFT[ak] > 0) OUTLEFT[ak]--;
  if (!OUTLEFT[ak]) bashFlush(ak);
}
/* every map token turns and grows around its own middle: one fixed turning point, set here for all animations on tokens
   (never give a token another transformBox: animations that name a point in map pixels would swing in from the map's corner) */
function tokPiv(x, y) {
  return "transform-box:view-box;transform-origin:" + x + "px " + y + "px;";
}
function bash(at, hit, sp) {
  sp = sp || 1;
  var ak = hit.ao + "|" + hit.ad;
  var a = hit.ph ? null : tokAt(hit.fa !== undefined && hit.fa !== null ? hit.fa : at, hit.ao, hit.ad);
  if (!a && (hit.ph || hit.ic)) {
    var t0 = tokAt(at, hit.to, hit.td),
      px = t0 ? +t0.getAttribute("data-x") : cells[at].p[0],
      py = (t0 ? +t0.getAttribute("data-y") : cells[at].p[1]) - 50;
    a = el("g", { "data-x": px, "data-y": py, class: "phant" }, tokG);
    el("circle", { cx: px, cy: py, r: 13, fill: "#2a1f10", stroke: "#ffd84a", "stroke-width": 2 }, a);
    var pt = el(
      "text",
      {
        x: px,
        y: py + 5,
        "text-anchor": "middle",
        style: "font-size:14px;font-family:'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif",
      },
      a,
    );
    pt.textContent = hit.ph || hit.ic;
    a.animate &&
      a.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], {
        duration: 520 / sp + 500,
      });
    (function (g) {
      setTimeout(
        function () {
          if (g.parentNode) g.parentNode.removeChild(g);
        },
        520 / sp + 500,
      );
    })(a);
  }
  if (!a) {
    outDone(ak);
    return;
  }
  var ax = +a.getAttribute("data-x"),
    ay = +a.getAttribute("data-y"),
    tg = tokAt(at, hit.to, hit.td),
    tx,
    ty;
  if (tg) {
    tx = +tg.getAttribute("data-x");
    ty = +tg.getAttribute("data-y");
  } else {
    var es = tokG.querySelectorAll('[data-tok^="' + at + '|"]'),
      sx = 0,
      sy = 0,
      n = 0;
    Array.prototype.forEach.call(es, function (e) {
      if (e.getAttribute("data-tok").split("|")[1] === String(hit.ao)) return;
      sx += +e.getAttribute("data-x");
      sy += +e.getAttribute("data-y");
      n++;
    });
    if (n) {
      tx = sx / n;
      ty = sy / n;
    } else {
      tx = cells[at].p[0];
      ty = cells[at].p[1] + 14;
    }
  }
  var ddx = tx - ax,
    ddy = ty - ay,
    dd = Math.sqrt(ddx * ddx + ddy * ddy),
    fr = dd > 30 ? (dd - 28) / dd : 0.78,
    dx = ddx * fr,
    dy = ddy * fr,
    side = ax > tx ? -1 : 1;
  if (Math.abs(dx) + Math.abs(dy) < 2) {
    dy = -6;
  }
  a.parentNode.appendChild(a);
  var BD = 520 / sp,
    TT = function (f) {
      return "translate(" + (dx * f).toFixed(1) + "px," + (dy * f).toFixed(1) + "px)";
    };
  if (a.animate) {
    a.style.transition = "";
    a.style.transform = "";
    a.animate(
      [
        { transform: TT(0), offset: 0, easing: "cubic-bezier(.3,0,.5,1)" },
        { transform: TT(-0.14), offset: 0.28, easing: "cubic-bezier(.5,0,.9,.5)" },
        { transform: TT(1), offset: 0.5, easing: "cubic-bezier(.15,.6,.35,1)" },
        { transform: TT(0), offset: 1 },
      ],
      { duration: BD },
    );
  } else {
    a.style.transition = "transform " + ((BD * 0.5) | 0) + "ms ease-in";
    a.style.transform = TT(1);
  }
  setTimeout(function () {
    try {
      if (!a.animate) {
        a.style.transition = "transform " + ((BD * 0.5) | 0) + "ms ease-out";
        a.style.transform = "translate(0px,0px)";
      }
      if (tg) {
        tg.classList.add("hitflash");
        setTimeout(
          function () {
            tg.classList.remove("hitflash");
          },
          Math.max(200, 520 / sp),
        );
      }
      var bz = el(
        "text",
        {
          x: tx + side * 19,
          y: ty + 8,
          "text-anchor": side < 0 ? "end" : "start",
          class: "boom",
          style:
            "font-size:13px;font-weight:800;fill:#ff5a4a;stroke:#1a0a05;stroke-width:3px;paint-order:stroke;pointer-events:none;font-family:system-ui,sans-serif",
        },
        tokG,
      );
      bz.textContent = "-" + (hit.a || 1);
      bz.animate &&
        bz.animate(
          [
            { transform: "translate(0px,0px)", opacity: 1 },
            { transform: "translate(" + side * 4 + "px,-5px)", opacity: 1, offset: 0.6 },
            { transform: "translate(" + side * 6 + "px,-8px)", opacity: 0 },
          ],
          { duration: Math.max(450, 1100 / sp), easing: "ease-out" },
        );
      setTimeout(
        function () {
          if (bz.parentNode) bz.parentNode.removeChild(bz);
        },
        Math.max(450, 1100 / sp),
      );
      try {
        var hk = hit.to + "|" + hit.td;
        if (HPV[at] && HPV[at][hk]) {
          HPV[at][hk].h = Math.max(0, HPV[at][hk].h - (hit.a || 1));
          var hl = tg && tg.querySelector("text.hpl");
          if (hl) hl.textContent = "\u2764" + HPV[at][hk].h + "/" + HPV[at][hk].m;
        }
      } catch (e) {}
      if (hit.k) bashKill(at, hit, tg);
      if (tg && !tg.classList.contains("fgdie")) fmHit(tg, false);
    } catch (e) {}
    outDone(ak);
  }, BD * 0.5);
}
/* out-of-combat hits (event cards etc.): no lunge, no attacker token, no camera - the target just takes the damage */
function hitOnly(at, hit, sp) {
  sp = sp || 1;
  if (hit && hit.sp !== undefined && cells[hit.sp]) at = hit.sp;
  var tg = tokAt(at, hit.to, hit.td),
    tx,
    ty;
  if (tg) {
    tx = +tg.getAttribute("data-x");
    ty = +tg.getAttribute("data-y");
  } else {
    tx = cells[at].p[0];
    ty = cells[at].p[1] + 14;
  }
  var side = 1;
  try {
    /* a figure shows its hit on the canvas, and the number goes there too: moving a text on the map paints the whole map again */
    var fg = !!(tg && (tg.__fig || tg.__ctf) && fmNum(tx + side * 19, ty + 8, "-" + (hit.a || 1), Math.max(450, 1100 / sp)));
    if (tg && !fg) {
      tg.classList.add("hitflash");
      setTimeout(
        function () {
          tg.classList.remove("hitflash");
        },
        Math.max(200, 520 / sp),
      );
    }
    if (!fg) {
    var bz = el(
      "text",
      {
        x: tx + side * 19,
        y: ty + 8,
        "text-anchor": "start",
        class: "boom",
        style:
          "font-size:13px;font-weight:800;fill:#ff5a4a;stroke:#1a0a05;stroke-width:3px;paint-order:stroke;pointer-events:none;font-family:system-ui,sans-serif",
      },
      tokG,
    );
    bz.textContent = "-" + (hit.a || 1);
    bz.animate &&
      bz.animate(
        [
          { transform: "translate(0px,0px)", opacity: 1 },
          { transform: "translate(4px,-5px)", opacity: 1, offset: 0.6 },
          { transform: "translate(6px,-8px)", opacity: 0 },
        ],
        { duration: Math.max(450, 1100 / sp), easing: "ease-out" },
      );
    setTimeout(
      function () {
        if (bz.parentNode) bz.parentNode.removeChild(bz);
      },
      Math.max(450, 1100 / sp),
    );
    }
    try {
      var hk = hit.to + "|" + hit.td;
      if (HPV[at] && HPV[at][hk]) {
        HPV[at][hk].h = Math.max(0, HPV[at][hk].h - (hit.a || 1));
        var hl = tg && tg.querySelector("text.hpl");
        if (hl) hl.textContent = "\u2764" + HPV[at][hk].h + "/" + HPV[at][hk].m;
      }
    } catch (e) {}
    if (hit.k) killGhost(at, hit.to, hit.td, tg);
    if (tg && !tg.classList.contains("fgdie")) fmHit(tg, false);
  } catch (e) {}
}
function killGhost(at, o, d, tg) {
  var L = GHOST[at];
  if (!L) return;
  var i = L.findIndex(function (g) {
    return g.o === o && g.d === d && !g.h;
  });
  if (i < 0)
    i = L.findIndex(function (g) {
      return g.o === o && g.d === d;
    });
  if (i < 0) return;
  L.splice(i, 1);
  if (!tg) return;
  var left =
    G.units.filter(function (u) {
      return u.at === at && u.owner === o && u.def === d && !u.dead && !hidU(u);
    }).length +
    L.filter(function (g) {
      return g.o === o && g.d === d;
    }).length;
  if (left <= 0) {
    if (fmHit(tg, true)) {
      tg.classList.add("fgmv", "fgdie");
      setTimeout(function () {
        tg.remove();
      }, 1400);
      return;
    }
    tg.style.transition = "opacity .25s, transform .25s";
    tg.style.transformBox = "view-box";
    tg.style.transformOrigin = tg.getAttribute("data-x") + "px " + tg.getAttribute("data-y") + "px";
    tg.style.opacity = "0";
    tg.style.transform = "scale(.3)";
    setTimeout(function () {
      if (tg.parentNode) tg.parentNode.removeChild(tg);
    }, 260);
  } else {
    var lb = tg.querySelector("text.lbl");
    if (lb) {
      if (left > 1) lb.textContent = left + "\u00d7";
      else lb.parentNode.removeChild(lb);
    }
  }
}

/* while the camera is still zooming in on a new battle, tokens stay where they were; once it has arrived they glide
   into their combat lines (LHOLD = space being held back, LGL = this redraw should glide) */
var LHOLD = -1,
  LGL = false,
  LPOS = {};
function blay(at) {
  return !!BLAY[at] && +at !== LHOLD;
}
/* the plain outline of each kind of die, in the colours of the solid ones (998-dice.js), for the small count under rolls on the map */
var DIEBOX = {
  4: { c: "#ff7ac8", n: 3 },
  6: { c: "#4fd45e", n: 4 },
  8: { c: "#4aa8ff", n: 4 },
  10: { c: "#ff4a4a", n: 4 },
  12: { c: "#000000", n: 5, halo: "#ffffff" },
  20: { c: "#ffffff", n: 6 },
};
function diePts(sides, cx, cy, r) {
  var k = DIEBOX[sides] || DIEBOX[6],
    n = k.n,
    pts = [];
  if (sides === 4) return [[cx, cy - r], [cx + r * 1.05, cy + r * 0.8], [cx - r * 1.05, cy + r * 0.8]];
  if (sides === 6) return [[cx - r * 0.85, cy - r * 0.85], [cx + r * 0.85, cy - r * 0.85], [cx + r * 0.85, cy + r * 0.85], [cx - r * 0.85, cy + r * 0.85]];
  if (sides === 8) return [[cx, cy - r], [cx + r * 0.85, cy], [cx, cy + r], [cx - r * 0.85, cy]];
  if (sides === 10) return [[cx, cy - r * 1.05], [cx + r * 0.85, cy - r * 0.1], [cx, cy + r], [cx - r * 0.85, cy - r * 0.1]];
  for (var i = 0; i < n; i++) {
    var a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return pts;
}
function dieShape(parent, sides, cx, cy, r) {
  var k = DIEBOX[sides] || { c: "#e8d6a0", n: 4 },
    ps = diePts(DIEBOX[sides] ? sides : 6, cx, cy, r)
      .map(function (q) {
        return q[0].toFixed(1) + "," + q[1].toFixed(1);
      })
      .join(" ");
  if (k.halo) el("polygon", { points: ps, fill: "none", stroke: k.halo, "stroke-width": 2.6, "stroke-linejoin": "round" }, parent);
  return el("polygon", { points: ps, fill: "#1a1408", stroke: k.c, "stroke-width": 1.2, "stroke-linejoin": "round", class: "dieshape" }, parent);
}
var MAPEDGE = 12; /* playable-area inset: same value as MAI in the map art */
/* where the dice boxes for a token go: normally above (dir -1) or below (dir 1) it, but flipped or pulled back so they
   stay inside the playable map instead of being cut off at the edge */
function viewBox4() {
  var v = CAM.tgt || CAM.vb || [0, 0, W, H];
  return [
    Math.max(MAPEDGE, v[0]),
    Math.max(MAPEDGE, v[1]),
    Math.min(W - MAPEDGE, v[0] + v[2]),
    Math.min(H - MAPEDGE, v[1] + v[3]),
  ];
}
function rollBoxPos(tx, ty, dir, rows) {
  var vw = viewBox4(),
    lo = vw[1] + 8,
    hi = vw[3] - 8,
    span = (Math.max(1, rows) - 1) * 15 + 4;
  function fits(d) {
    var y = ty + d * (d < 0 ? 39 : 20),
      far = y + d * (rows > 1 ? (rows - 1) * 15 : 0);
    return Math.min(y, far) - 8 >= lo && Math.max(y, far) + 4 <= hi;
  }
  if (!fits(dir) && fits(-dir)) dir = -dir;
  var y = ty + dir * (dir < 0 ? 39 : 20);
  if (!fits(dir)) {
    /* neither side has room: clamp the whole stack into the map */
    var top = Math.min(y, y + dir * (rows - 1) * 15) - 8;
    if (top < lo) y += lo - top;
    var bot = Math.max(y, y + dir * (rows - 1) * 15) + 4;
    if (bot > hi) y -= bot - hi;
  }
  return { x: Math.max(vw[0] + 10, Math.min(vw[2] - 10, tx)), y: y, dir: dir, span: span };
}
function showRolls(at, rs, nf) {
  var svg = document.getElementById("map");
  if (!svg || !rs || !rs.length) return 0;
  var grp = {};
  rs.forEach(function (x) {
    var k = x.ao + "|" + x.ad + "|" + (x.fa !== undefined && x.fa !== null ? x.fa : at);
    (grp[k] = grp[k] || []).push(x);
  });
  var layer = el("g", { class: "rolls", "pointer-events": "none" }, svg);
  if (tokG && tokG.parentNode === svg) svg.insertBefore(layer, tokG);
  var boxes = [],
    flip = reduceMo() || nf ? 0 : 750,
    plan = [];
  /* pass 1: work out where each group's dice go (more than 3 dice use two columns to stay short) */
  Object.keys(grp).forEach(function (k) {
    var kp = k.split("|"),
      tk = tokAt(+kp[2], kp[0], kp[1]);
    if (!tk) return;
    var list = dzSort(grp[k]).slice(0, 6),
      cols = list.length > 3 ? 2 : 1,
      nrows = Math.ceil(list.length / cols),
      rp = rollBoxPos(+tk.getAttribute("data-x"), +tk.getAttribute("data-y"), +tk.getAttribute("data-dir") || -1, nrows + 1),
      cnt = {},
      ord = [];
    grp[k].forEach(function (r) {
      if (!cnt[r.s]) {
        cnt[r.s] = 0;
        ord.push(r.s);
      }
      cnt[r.s]++;
    });
    var wd = Math.max(cols * 15, ord.length * 24) + 4,
      ya = rp.y,
      yz = rp.y + rp.dir * nrows * 15 + (rp.dir > 0 ? 3 : 2);
    plan.push({
      list: list,
      cols: cols,
      cnt: cnt,
      ord: ord,
      dir: rp.dir,
      x: rp.x,
      yb: rp.y,
      wd: wd,
      top: Math.min(ya, yz) - 9,
      bot: Math.max(ya, yz) + 9,
    });
  });
  /* pass 2: slide groups sideways so no two boxes overlap, and keep every box inside the map */
  var vw4 = viewBox4(),
    lox = vw4[0] + 4,
    hix = vw4[2] - 4;
  function clampX(q) {
    return Math.max(lox + q.wd / 2, Math.min(hix - q.wd / 2, q.x));
  }
  function hits(q, placed) {
    return placed.some(function (o) {
      return Math.abs(q.x - o.x) < (q.wd + o.wd) / 2 && q.top < o.bot && o.top < q.bot;
    });
  }
  var done = [];
  plan.forEach(function (q) {
    q.x = clampX(q);
    var x0 = q.x;
    for (var i = 1; i < 40 && hits(q, done); i++) {
      var d = Math.ceil(i / 2) * (q.wd / 2 + 8) * (i % 2 ? 1 : -1);
      q.x = x0 + d;
      if (q.x - q.wd / 2 < lox || q.x + q.wd / 2 > hix) q.x = clampX(q);
    }
    done.push(q);
  });
  /* pass 3: draw */
  plan.forEach(function (q) {
    var list = q.list,
      dir = q.dir,
      x0 = q.x,
      yb = q.yb,
      w = 15,
      cols = q.cols;
    list.forEach(function (r, i) {
      var cc = i % cols,
        rr = Math.floor(i / cols),
        gx = x0 + (cc - (cols - 1) / 2) * w,
        y0 = yb + dir * rr * 15,
        d = dzDie(layer, r.s, gx, y0 - 2, 7.4);
      d.roll(flip, i % 2 ? 1 : -1, r.v);
      boxes.push({ g: d.g, t: d.t, d: d, r: r });
    });
    /* a count label for the group's dice: "2" + a d10 icon with its 10 inside */
    var ord = q.ord,
      cnt = q.cnt,
      ly = yb + dir * Math.ceil(list.length / cols) * 15 + (dir > 0 ? 3 : 2),
      lx = x0 - (ord.length * 24) / 2 + 2;
    ord.forEach(function (sd, i) {
      var qx = lx + i * 24,
        tn = el("text", { x: qx, y: ly + 2, "text-anchor": "end", style: "font-size:7px;font-weight:700;fill:#e8d6a0" }, layer);
      tn.textContent = cnt[sd];
      dieShape(layer, sd, qx + 7, ly, 5.4);
      var ts = el(
        "text",
        { x: qx + 7, y: ly + 2.2, "text-anchor": "middle", style: "font-size:5.2px;font-weight:700;fill:#e8d6a0" },
        layer,
      );
      ts.textContent = sd;
    });
  });
  if (!boxes.length) {
    layer.parentNode.removeChild(layer);
    return 0;
  }
  function land() {
    boxes.forEach(function (b) {
      if (b.r.rwf && !b.gl && !reduceMo()) {
        b.gl = 1;
        b.g.classList.add("rwgl");
        try {
          b.g.style.transformBox = "fill-box";
          b.g.style.transformOrigin = "center";
          b.g.animate(
            stepK([
              { transform: "none" },
              { transform: "translate(-2px,0) skewX(12deg)", offset: 0.15 },
              { transform: "translate(2px,-1px)", offset: 0.3 },
              { transform: "scale(1.4)", offset: 0.5 },
              { transform: "translate(-1px,1px) scale(1.2)", offset: 0.7 },
              { transform: "none" },
            ]),
            { duration: 700, easing: "linear" },
          );
        } catch (e) {}
        var fl = 0,
          iv2 = setInterval(function () {
            if (++fl > 9) {
              clearInterval(iv2);
              b.t.textContent = String(b.r.v);
              setTimeout(function () {
                b.g.classList.remove("rwgl");
              }, 900);
              return;
            }
            b.t.textContent = String(1 + Math.floor(Math.random() * b.r.s));
          }, 65);
      }
      b.d.show(b.r.v, b.r.hit);
    });
  }
  if (flip) setTimeout(land, flip);
  else land();
  ROLLLAYER = layer;
  attachPopRolls();
  return nf ? 0 : flip + 150;
}
var ROLLLAYER = null;
/* a card pop-up that is open shows the same dice as the map: a live, enlarged copy of the roll layer */
function attachPopRolls() {
  try {
    var pop = Array.prototype.filter
        .call(document.querySelectorAll(".cpopc"), function (x) {
          return x.querySelector(".cphc");
        })
        .pop(),
      layer = ROLLLAYER;
    if (!pop || !layer || !layer.parentNode || !pop.querySelector(".cphc")) return;
    layer.id = "rollslive";
    var old = pop.querySelector(".cprolls");
    if (old) old.remove();
    var bb = layer.getBBox();
    if (!bb.width) return;
    var NSV = "http://www.w3.org/2000/svg",
      sv = document.createElementNS(NSV, "svg"),
      u = document.createElementNS(NSV, "use"),
      pw = Math.max(70, Math.min(260, (bb.width + 8) * 4));
    sv.setAttribute("class", "cprolls");
    sv.setAttribute("viewBox", [bb.x - 4, bb.y - 4, bb.width + 8, bb.height + 8].join(" "));
    sv.style.width = pw + "px";
    sv.style.aspectRatio = (bb.width + 8) / (bb.height + 8);
    u.setAttribute("href", "#rollslive");
    sv.appendChild(u);
    pop.appendChild(sv);
  } catch (e) {}
}
function clearRolls() {
  Array.prototype.forEach.call(document.querySelectorAll(".cpopc .cprolls"), function (o) {
    o.remove();
  });
  var L = ROLLLAYER;
  ROLLLAYER = null;
  if (L) {
    L.removeAttribute("id");
    L.style.transition = "opacity .35s";
    L.style.opacity = "0";
    setTimeout(function () {
      if (L.parentNode) L.parentNode.removeChild(L);
    }, 380);
  }
}
function stLab(S, A) {
  if (A.ooc) return A.lab || "";
  var l = S.lab === "First strike" ? "First strike" : S.lab === "Combat" ? "Main attack" : S.lab;
  return "Round " + (S.rnd || 1) + (l ? " · " + l : "");
}
function rndBar(t) {
  var bar = document.getElementById("rndbar");
  if (!bar) {
    bar = document.createElement("div");
    bar.id = "rndbar";
    bar.setAttribute("role", "status");
    document.body.appendChild(bar);
  }
  if (!t) {
    bar.hidden = true;
    return;
  }
  if (bar.textContent !== t) {
    bar.textContent = t;
    bar.classList.remove("pop");
    void bar.offsetWidth;
    bar.classList.add("pop");
  }
  bar.classList.toggle("fs", /First strike/.test(t));
  bar.hidden = false;
}
function runAnims() {
  if (ABUSY || !AQ.length) return;
  ABUSY = true;
  var b = AQ.shift(),
    A = b.anim || {};
  if (A.cap) {
    document.body.classList.add("inbattle");
    BLAY[b.at] = 1;
    drawTokens();
    camBattle(b.at);
    try {
      castleCapAnim(b.at, A, function () {
        delete BLAY[b.at];
        drawTokens();
        if (!Object.keys(BLAY).length) document.body.classList.remove("inbattle");
        ABUSY = false;
        if (AQ.length) runAnims();
        else afterAnims(b.at);
      });
    } catch (e) {
      ABUSY = false;
      if (AQ.length) runAnims();
      else afterAnims(b.at);
    }
    return;
  }
  if (A.dfx) {
    document.body.classList.add("inbattle");
    BLAY[b.at] = 1;
    drawTokens();
    camBattle(b.at);
    var dfxEnd = function () {
      delete BLAY[b.at];
      drawTokens();
      if (!Object.keys(BLAY).length) document.body.classList.remove("inbattle");
      ABUSY = false;
      if (AQ.length) runAnims();
      else afterAnims(b.at);
    };
    try {
      dfxShow(A.dfx, dfxEnd);
    } catch (e) {
      dfxEnd();
    }
    return;
  }
  if (A.rtroll) {
    var rtEnd = function () {
      ABUSY = false;
      if (AQ.length) runAnims();
      else afterAnims(b.at);
    };
    try {
      arenaRetreat(b, A.rtroll, rtEnd);
    } catch (e) {
      rtEnd();
    }
    return;
  }
  if (A.ab && A.g) GHOST[b.at] = A.g.slice();
  var cont = !!A.nf || !!BLAY[b.at],
    RT = A.rt !== undefined && A.rt !== null && cells[A.rt] ? A.rt : null,
    BA = RT !== null ? RT : b.at,
    CH = 0;
  var arOn = (!A.ooc || (ARN && ARN.at === b.at)) && arenaWant(),
    arCont = false,
    lhold = !cont && !A.ooc && RT === null && !reduceMo() && !arOn;
  BLAY[b.at] = 1;
  if (lhold) LHOLD = b.at;
  if (RT !== null) {
    var gl = (GHOST[b.at] || []).filter(function (g) {
      return !g.h;
    });
    delete GHOST[b.at];
    if (gl.length) GHOST[RT] = (GHOST[RT] || []).concat(gl);
    BLAY[RT] = 1;
    rtRelease(b.at);
    CH = reduceMo() ? 0 : 1100;
  }
  try {
    hpStart(BA, A);
  } catch (e) {}
  /* the map zooms into the fight first, then the arena opens (rounds in an arena that is already open skip this) */
  /* a big battle opens with its banners (998-battle-drama): the first dice wait for them */
  var ent = arOn && !A.ooc && RT === null ? drEnter(b, A) : 0;
  var zwait = arOn && !A.ooc && !reduceMo() && !(ARN && ARN.at === b.at) ? 750 : 0;
  if (zwait) {
    try {
      camBattle(b.at);
    } catch (e) {}
    setTimeout(function () {
      try {
        arenaOpen(b, A, RT);
      } catch (e) {}
    }, zwait);
  } else if (arOn)
    try {
      arCont = arenaOpen(b, A, RT);
    } catch (e) {
      arOn = false;
    }
  BX = {};
  if (RT !== null) BX[RT] = 1;
  (A.h || []).concat(A.r || []).forEach(function (x) {
    if (x.fa !== undefined && x.fa !== null) BX[x.fa] = 1;
  });
  clearRolls();
  if (!A.ooc) {
    document.body.classList.add("inbattle");
    if (upOpen) {
      upOpen = false;
      var up = document.getElementById("upop");
      if (up) up.hidden = true;
    }
  }
  drawTokens();
  if (A.ooc && !arOn) {
    if (!A.nocam) insetOpen(b.at, A);
  }
  else if (!arOn) camBattle(b.at);
  /* illusory copies in the window tip over before the first dice: those wait a second for them */
  var hold = arOn && disPend(b.at).length ? (cont || arCont ? 1250 : 1000) : 0;
  try {
    ilStartPop(b.at, hold ? zwait + ent + CH + 480 - (cont || arCont ? 280 : 0) : 0);
  } catch (er) {}
  if (lhold)
    setTimeout(function () {
      LHOLD = -1;
      LGL = true;
      try {
        drawTokens();
      } catch (er) {}
      LGL = false;
    }, 660);
  var T0 = Date.now() - (BEL[b.at] || 0),
    gap = reduceMo() ? 0 : 540,
    stg = A.st && A.st.length ? A.st : [{ lab: A.lab || "", r: A.r || [], h: A.h || [], nf: A.nf }],
    spd = function () {
      var t = (Date.now() - T0) / 1000;
      return t > 20 ? Math.min(2, 1 + 0.05 * (t - 20)) : 1;
    };
  setTimeout(
    function () {
      var si = 0;
      (function stage() {
        if (si >= stg.length) {
          setTimeout(fin, reduceMo() ? 200 : Math.max(300, 700 / spd()));
          return;
        }
        var S = stg[si++],
          hs = S.h || [];
        if (arOn && !A.ooc && typeof bfxMerge === "function") hs = fbStage(S, bfxMerge(hs), b.at, S.rnd || A.rnd);
        bashFlushAll();
        OUTLEFT = {};
        LASTN = stg.slice(si);
        /* abilities that play in this stage (998-ability-battle) */
        OUTADD = [];
        var AX = arOn ? abStage(A.ooc ? A.ab && [A.ab] : S.ab, hs, A.ooc) : null;
        if (AX) hs = AX.hs;
        if (!A.ooc)
          hs.concat.apply([], hs.map(function (h) {
            return h.abl ? h.hs : h;
          })).forEach(function (h) {
            if (h.miss) return;
            var k = h.ao + "|" + h.ad;
            OUTLEFT[k] = (OUTLEFT[k] || 0) + 1;
            if (h.au) OUTLEFT[k + "#" + h.au] = (OUTLEFT[k + "#" + h.au] || 0) + 1;
          });
        OUTADD.forEach(function (k) {
          OUTLEFT[k] = (OUTLEFT[k] || 0) + 1;
        });
        rndBar(stLab(S, A));
        if (si > 1 || !S.nf) clearRolls();
        if (AX && AX.pre.length) abSeq(AX.pre, spd(), rolls);
        else rolls();
        function rolls() {
        var rd = 0;
        try {
          rd = showRolls(b.at, S.r, S.nf);
        } catch (e) {}
        setTimeout(
          function () {
            var bi = 0;
            (function nx() {
              if (bi >= hs.length && AX && AX.post.length) {
                var ps = AX.post;
                AX.post = [];
                return abSeq(ps, spd(), nx);
              }
              if (bi >= hs.length) {
                bashFlushAll();
                var fell = arOn && !reduceMo() ? laSweep(spd()) : 0;
                setTimeout(stage, (fell ? 700 / spd() : 0) + (si < stg.length && !reduceMo() ? Math.max(150, 500 / spd()) : 0));
                return;
              }
              var sp = spd();
              /* attacks outside a battle (traps, cards): show the first few hits one by one,
                 then land the rest together, so a big one doesn't hold the game up for minutes */
              if (A.ooc && bi >= 6) {
                while (bi < hs.length) {
                  try {
                    hitOnly(BA, hs[bi], 3);
                  } catch (e) {}
                  bi++;
                }
                setTimeout(nx, gap / 3);
                return;
              }
              var took;
              try {
                var hh = hs[bi];
                if (hh.abl && laSkip(hh.abl)) {
                  hs.splice.apply(hs, [bi, 1].concat(hh.hs));
                  return nx();
                }
                if (hh.abl) {
                  bi++;
                  return setTimeout(nx, abFight(hh, sp));
                }
                if (RT !== null && (hh.fa === undefined || hh.fa === null)) {
                  hh = JSON.parse(JSON.stringify(hh));
                  hh.fa = b.at;
                }
                took = (A.ooc ? hitOnly : bash)(BA, hh, sp);
              } catch (e) {}
              bi++;
              /* in the arena each attack waits for the previous one to finish (arHit says how long it takes) */
              setTimeout(nx, arOn && !A.ooc && typeof took === "number" ? took : gap / sp);
            })();
          },
          rd + (reduceMo() || S.nf || !(S.r && S.r.length) ? 0 : 300),
        );
        }
      })();
    },
    (reduceMo() ? 0 : cont || arCont ? 150 : lhold ? 1150 + ilWait(b.at) : 680) + hold + zwait + ent + CH + (A.dl && !reduceMo() ? A.dl : 0),
  );
  function fin() {
    insetClose();
    bashFlushAll();
    OUTLEFT = {};
    LASTN = [];
    laSweep(1);
    rtRelease(b.at);
    delete GHOST[b.at];
    delete HPV[b.at];
    if (RT !== null) {
      delete GHOST[RT];
      delete HPV[RT];
      delete BLAY[RT];
    }
    BX = {};
    var lb = bAt(b.at);
    if (
      lb &&
      !lb.done &&
      lb.pk &&
      !AQ.some(function (q) {
        return q.at === b.at;
      })
    ) {
      BEL[b.at] = Date.now() - T0;
      ABUSY = false;
      if (ARN && ARN.at === b.at) ARN.play = false;
      else {
        arenaClose();
        camBattle(b.at);
      }
      drawTokens();
      pkBar();
      if (AQ.length) runAnims();
      return;
    }
    clearRolls();
    rndBar("");
    delete BEL[b.at];
    delete BLAY[b.at];
    drawTokens();
    pkBar();
    if (!Object.keys(BLAY).length) document.body.classList.remove("inbattle");
    var go2 = function () {
        arenaStay(b.at);
        ABUSY = false;
        if (AQ.length) runAnims();
        else afterAnims(b.at);
      },
      /* more of this battle is still waiting to be shown: the result comes after the last of it */
      more = AQ.some(function (q) {
        return q.at === b.at && q.anim && !q.anim.ooc && !q.anim.cap && !q.anim.dfx && !q.anim.rtroll;
      }),
      sm = A.ooc || more
        ? null
        : b.sum ||
          (bAt(b.at) && !bAt(b.at).done
            ? {}
            : (
                (G.battles || [])
                  .filter(function (x) {
                    return x.at === b.at && x.done && x.sum;
                  })
                  .slice(-1)[0] || {}
              )
          ).sum;
    var after = function () {
      if (sm && !SUMSEEN[sm.t] && UI && UI.screen === "game") {
        SUMSEEN[sm.t] = 1;
        /* the result bar runs by itself: the next battle doesn't wait for it */
        try {
          showSum(b, sm);
        } catch (e) {}
      }
      go2();
    };
    /* a dungeon reward earned in this fight is paid out straight away, before the battle summary */
    var di = -1;
    if (!A.ooc)
      AQ.forEach(function (q, i) {
        if (di < 0 && q.at === b.at && q.anim && q.anim.dfx) di = i;
      });
    if (di >= 0) {
      var dq = AQ.splice(di, 1)[0];
      try {
        dfxShow(dq.anim.dfx, after);
      } catch (e) {
        after();
      }
    } else after();
  }
}
function pkShow(at) {
  if (!G || ABUSY) return null;
  var b = bAt(at);
  if (!b || b.done || !b.pk) return null;
  if (
    AQ.some(function (q) {
      return q.at === at;
    })
  )
    return null;
  return b;
}
function pkBar() {
  var bar = document.getElementById("pkbar");
  if (!bar) {
    bar = document.createElement("div");
    bar.id = "pkbar";
    bar.setAttribute("role", "status");
    document.body.appendChild(bar);
  }
  var b =
    G && UI && UI.screen === "game"
      ? (G.battles || []).filter(function (x) {
          return pkShow(x.at);
        })[0]
      : null;
  if (!b) {
    bar.hidden = true;
    return;
  }
  var d = def(b.pk.ad),
    atk = "";
  try {
    /* what the attacking unit carries (only what you are allowed to see of it) */
    var seen = {};
    G.units.forEach(function (u) {
      if (u.at === b.at && u.owner === b.pk.o && u.def === b.pk.ad && !u.dead && !u.cd)
        unitBadges(u, acting).forEach(function (bd) {
          seen[bd.t] = 1;
        });
    });
    var bl = Object.keys(seen).slice(0, 3);
    if (bl.length) atk = " (" + bl.join(", ") + ")";
  } catch (e) {}
  bar.textContent = ctl(b.pk.o)
    ? F[b.pk.o].name + ": click the enemy your " + (d ? d.name : b.pk.ad) + atk + " hits"
    : "Waiting for " + F[b.pk.o].name + " to pick a target for their " + (d ? d.name : b.pk.ad) + atk;
  bar.style.borderColor = (PAL[FC[b.pk.o]] || PAL[0]).c;
  bar.hidden = false;
  document.body.classList.add("inbattle");
}
var ALLYOPEN = {},
  CPSEEN = null,
  CSSEEN = null,
  CPQ = [],
  CPBUSY = false,
  CPCUR = null,
  CPSHOW = [],
  CPMAX = 4,
  ANSEEN = null,
  ARSEEN = null;
function allyWatch() {
  if (!G || G.sandbox) return;
  var rq = G.allyReq || [];
  if (ARSEEN === null) {
    ARSEEN = {};
    rq.forEach(function (r) {
      ARSEEN[r.t] = 1;
    });
    return;
  }
  rq.forEach(function (r) {
    if (ARSEEN[r.t]) return;
    ARSEEN[r.t] = 1;
    var onl = NET.role === "guest" || NET.role === "host";
    if (onl ? r.to === chatMe() : true)
      notifyToast(
        r.f,
        F[r.f].name + " proposes an alliance",
        (onl ? "" : "To " + F[r.to].name + ". ") + "Open Other players in the Game tab to accept or decline.",
        function () {
          showTab("cards");
          var kx = document.getElementById("kbox");
          if (kx) kx.open = true;
          render();
        },
      );
  });
}
function cpOnline() {
  return NET.role === "host" || NET.role === "guest";
}
function cpMySeat() {
  return NET.role === "guest" ? NET.seat : 1;
}
function watchCards() {
  if (!G) return;
  var cp = G.cp,
    cs = G.csel || null,
    an = G.annc || null;
  if (CPSEEN === null) {
    CPSEEN = cp ? cp.t : "";
    CSSEEN = cs ? cs.t : "";
    ANSEEN = an ? an.t : "";
    return;
  }
  if (an && an.t !== ANSEEN) {
    ANSEEN = an.t;
    CPQ.push({ ann: an, t: an.t, k: an.a });
  }
  if (cs && cs.t !== CSSEEN) {
    CSSEEN = cs.t;
    if (cpOnline() && !G.sandbox && cs.k !== cpMySeat())
      CPQ.push({ k: cs.k, cid: cs.cid, t: cs.t, hold: 1, ht: Date.now() });
  }
  if (cp && cp.t !== CPSEEN) {
    CPSEEN = cp.t;
    var m =
      CPSHOW.filter(function (q) {
        return q.t === cp.t;
      })[0] ||
      CPQ.filter(function (q) {
        return q.t === cp.t;
      })[0];
    if (m) {
      m.hold = 0;
      m.done = 1;
      m.cid = cp.cid;
      if (CPSHOW.indexOf(m) >= 0) cpRelease(m);
    } else if (!(cpOnline() && !G.sandbox && cp.k === cpMySeat())) CPQ.push({ k: cp.k, cid: cp.cid, t: cp.t });
  }
  var live = cs ? cs.t : null;
  CPQ = CPQ.filter(function (q) {
    return !(q.hold && q.t !== live);
  });
  CPSHOW.slice().forEach(function (q) {
    if (q.hold && q.t !== live) {
      q.hold = 0;
      q.cancel = 1;
      cpRelease(q);
    }
  });
  showCardPop();
}
function cpRelease(c) {
  if (!c) return;
  if (c.sub) {
    if (c.cancel) {
      c.sub.textContent = "Cancelled";
    } else c.sub.parentNode && c.sub.parentNode.removeChild(c.sub);
  }
  if (c.cancel) {
    setTimeout(function () {
      cpDismiss(c);
    }, 700);
    return;
  }
  if (c.min)
    setTimeout(function () {
      cpDismiss(c);
    }, 600);
}
/* the card popups share one row at the top middle of the map (#cpstack): a new popup joins the row and the older
   ones slide aside; each leaves on its own and the others slide back together */
function cpStackEl() {
  var st = document.getElementById("cpstack");
  if (!st) {
    st = document.createElement("div");
    st.id = "cpstack";
    document.body.appendChild(st);
  }
  return st;
}
/* until when the popup row is sliding (effects that follow a popup only measure it until then) */
var CPMOVE = 0;
function cpFlip(change) {
  CPMOVE = performance.now() + 700;
  var st = cpStackEl(),
    els = Array.prototype.slice.call(st.children),
    old = els.map(function (e) {
      return e.getBoundingClientRect().left;
    });
  change(st);
  st.style.setProperty("--cpn", Math.max(1, CPSHOW.length));
  CPCUR = CPSHOW.length ? CPSHOW[CPSHOW.length - 1] : null;
  CPBUSY = CPSHOW.length >= CPMAX;
  if (reduceMo()) return;
  els.forEach(function (e, i) {
    if (!e.isConnected || e.classList.contains("out") || !e.animate) return;
    var dx = old[i] - e.getBoundingClientRect().left;
    if (Math.abs(dx) > 1)
      e.animate([{ transform: "translateX(" + dx.toFixed(1) + "px)" }, { transform: "none" }], {
        duration: 320,
        easing: "cubic-bezier(.2,.8,.3,1)",
      });
  });
}
function cpAdd(ov, c) {
  ov.classList.add("cpopc");
  c.el = ov;
  cpFlip(function (st) {
    CPSHOW.push(c);
    st.appendChild(ov);
  });
}
function cpGone(c) {
  var i = CPSHOW.indexOf(c);
  if (i < 0) return;
  cpFlip(function () {
    CPSHOW.splice(i, 1);
    if (c.el && c.el.parentNode) c.el.parentNode.removeChild(c.el);
  });
  showCardPop();
}
function cpDismiss(c) {
  if (CPSHOW.indexOf(c) < 0) return;
  var ov = c.el;
  if (c.cdel && c.cdel.isConnected && !reduceMo() && !c.cancel) {
    var cd = c.cdel;
    c.cdel = null;
    Array.prototype.forEach.call(cd.querySelectorAll(".cfgl,.cpfx"), function (e) {
      e.remove();
    });
    if (cd.getAnimations)
      cd.getAnimations().forEach(function (a) {
        a.cancel();
      });
    var t = 0;
    try {
      var sn = dcSnap(cd);
      if (sn) sn.fol = ov;
      t = dcPlay(sn) || 0;
    } catch (e) {}
    cd.style.visibility = "hidden";
    Array.prototype.forEach.call(ov.querySelectorAll(".cpfx"), function (e) {
      e.remove();
    });
    ov.classList.add("out");
    setTimeout(
      function () {
        cpGone(c);
      },
      Math.max(450, Math.min(t, 1600)),
    );
    return;
  }
  ov.classList.add("out");
  setTimeout(function () {
    cpGone(c);
  }, 400);
}
function showCardPop() {
  if (CPSHOW.length >= CPMAX || !CPQ.length) return;
  var cp = CPQ[0];
  if (cp.ann) {
    CPQ.shift();
    var an = cp.ann,
      fm = an.kind === "form",
      ov = document.createElement("div");
    ov.setAttribute("role", "status");
    ov.setAttribute("aria-live", "polite");
    var tl = mk("div", null, "cpt");
    tl.appendChild(
      document.createTextNode(
        fm ? "🤝 Alliance formed" : an.kind === "betray" ? "⚔️ Alliance betrayed" : "⚔️ Alliance broken",
      ),
    );
    if (an.kind === "elite") {
      tl.textContent = "\u2605 Elite recruited";
      ov.appendChild(tl);
      var ed = def(an.el) || {},
        ec = mk("div", null, "cpc allyc"),
        ep = mk("div", null, "allyp"),
        ek = mk("div", null, "allyk"),
        esw = mk("span", null, "cpsw");
      esw.style.background = (PAL[FC[an.a]] || PAL[0]).c;
      ek.appendChild(esw);
      ek.appendChild(mk("b", F[an.a].name));
      ep.appendChild(ek);
      ep.appendChild(mk("span", ed.icon || "\u2605", "allyx"));
      ec.appendChild(ep);
      ec.appendChild(
        mk("p", F[an.a].name + " recruits " + (ed.name || "an elite") + " (\u2764" + (ed.hp || "?") + ")" + (cells[an.at] ? " at " + cells[an.at].name : "") + "."),
      );
      ov.appendChild(ec);
      var me3 = { el: ov };
      cpAdd(ov, me3);
      setTimeout(function () {
        cpDismiss(me3);
      }, 4000);
      showCardPop();
      return;
    }
    ov.appendChild(tl);
    var cd = mk("div", null, "cpc allyc" + (fm ? "" : " brk")),
      pr = mk("div", null, "allyp");
    [an.a, an.b].forEach(function (o, i) {
      var e = mk("div", null, "allyk"),
        sw = mk("span", null, "cpsw");
      sw.style.background = (PAL[FC[o]] || PAL[0]).c;
      e.appendChild(sw);
      e.appendChild(mk("b", F[o].name));
      pr.appendChild(e);
      if (!i) pr.appendChild(mk("span", fm ? "🤝" : "⚔️", "allyx"));
    });
    cd.appendChild(pr);
    cd.appendChild(
      mk(
        "p",
        fm
          ? F[an.a].name + " and " + F[an.b].name + " are now allies. They can share spaces and fight battles together."
          : an.kind === "betray"
            ? F[an.a].name + " has attacked " + F[an.b].name + ", ending their alliance."
            : F[an.a].name + " has ended its alliance with " + F[an.b].name + ".",
      ),
    );
    ov.appendChild(cd);
    var me2 = { el: ov };
    cpAdd(ov, me2);
    setTimeout(function () {
      cpDismiss(me2);
    }, 4000);
    showCardPop();
    return;
  }
  cp = CPQ.shift();
  var c = cardById(cp.cid);
  if (!c) {
    showCardPop();
    return;
  }
  var ov = document.createElement("div");
  ov.setAttribute("role", "status");
  ov.setAttribute("aria-live", "polite");
  var col = (PAL[FC[cp.k]] || PAL[0]).c,
    dd = deckById(c.deck),
    ttl = mk("div", null, "cpt");
  var sw = mk("span", null, "cpsw");
  sw.style.background = col;
  ttl.appendChild(sw);
  ttl.appendChild(document.createTextNode(F[cp.k].name + " plays " + c.name));
  ov.appendChild(ttl);
  var cd = mk("div", null, "hcard cphc"),
    pdk = dd ? (dd.kind ? "" : dd.id) : "";
  cd.dataset.deck = pdk;
  if (dd && dd.color) cd.style.setProperty("--dc", dd.color);
  cd.style.setProperty("--me", col);
  cd.appendChild(mk("b", c.name));
  cd.appendChild(mk("span", (c.phase || "Any") + " phase" + (dd ? " \u00b7 " + dd.name : ""), "hph"));
  cd.title = c.text || "";
  cd.appendChild(mk("span", cardBlurb(c.id, c.text || ""), "ht"));
  if (cardFlav(c)) cd.appendChild(mk("span", "\u201c" + cardFlav(c) + "\u201d", "hq"));
  ov.appendChild(cd);
  cp.el = ov;
  if (cp.hold) {
    cp.sub = mk("div", F[cp.k].name + " is choosing targets…", "cpsub");
    ov.appendChild(cp.sub);
  }
  cpAdd(ov, cp);
  attachPopRolls();
  ov.style.animation = "none";
  cp.cdel = cd;
  try {
    var pbx = mk("div", null, "cpfx front");
    ov.appendChild(pbx);
    popSpecial(pbx, cd, c, cp.k);
  } catch (e) {}
  var pdur = DRAWDUR[pdk] || 900;
  try {
    DFXTGT = ov;
    if (!reduceMo()) drawCardAnim(cd, pdk, 0, 0, true);
  } catch (e) {}
  DFXTGT = null;
  ttl.animate &&
    ttl.animate(
      [
        { opacity: 0, transform: "translateY(-8px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 400, fill: "backwards" },
    );
  setTimeout(function () {
    cp.min = 1;
    if (!cp.hold && !cp.cancel) cpDismiss(cp);
  }, pdur + 5000);
  setTimeout(function () {
    if (CPSHOW.indexOf(cp) >= 0 && cp.hold) {
      cp.hold = 0;
      cpDismiss(cp);
    }
  }, 90000);
  showCardPop();
}
function afterAnims(at) {
  if (!G) return;
  var lb = at !== undefined ? bAt(at) : null;
  if (
    (PH[G.ph] !== "Combat" && !sbFree()) ||
    !(G.battles || []).some(function (b) {
      return !b.done;
    }) ||
    (lb && lb.done && !RTSEL && !RSEL)
  )
    CAMHOME_T = setTimeout(function () {
      CAMHOME_T = 0;
      camHome();
    }, 450);
}
function watchBattles() {
  if (!G || !UI || UI.screen !== "game") {
    return;
  }
  var oa = G.oa || { n: 0, ev: [] },
    /* a blow that belongs to a battle and has its own scene comes after the round that caused it */
    late = [],
    fig = enhanced() && figCan();
  if (OASEEN < 0 || OASEEN > oa.n) OASEEN = oa.n;
  else if (oa.n > OASEEN) {
    var addo = false;
    oa.ev.forEach(function (e) {
      /* quick hits play by themselves (998-quick-hits) */
      if (e.n <= OASEEN || e.q || abTook(e, "oa")) return;
      (e.abb && fig ? late : AQ).push({ at: e.at, anim: { ooc: 1, ab: e.abb, lab: e.lab, h: e.h, r: e.r, g: e.g, n: e.n, dl: (e.dl || 0) + mtTrapWait(e.at), nocam: e.nocam } });
      if (e.g && e.g.length && !reduceMo() && !(e.abb && fig)) {
        e.g.forEach(function (g) {
          var gs = g.sp !== undefined ? g.sp : e.at;
          GHOST[gs] = (GHOST[gs] || []).concat([{ o: g.o, d: g.d, u: g.u }]);
        });
        addo = true;
      }
    });
    OASEEN = oa.n;
    if (addo) drawTokens();
    runAnims();
  }
  var first = !WBI;
  WBI = 1;
  var add = false;
  (G.battles || []).forEach(function (b) {
    if (!b.anim) return;
    var key = (b.ct != null ? b.ct : G.turn) + ":" + b.at + (b.bid != null ? "#" + b.bid : "") + ":" + b.anim.n;
    if (ANIMSEEN[key]) return;
    ANIMSEEN[key] = 1;
    var A = b.anim,
      hasFx = function (x) {
        return (x.h && x.h.length) || (x.r && x.r.length) || (x.st && x.st.length) || (x.g && x.g.length);
      };
    if (first || !hasFx(A)) return;
    (A.pre || []).forEach(function (pa) {
      if (hasFx(pa)) AQ.push({ at: b.at, anim: pa });
    });
    AQ.push({ at: b.at, anim: b.anim });
    if (b.anim.g && b.anim.g.length && !reduceMo()) {
      GHOST[b.at] = (GHOST[b.at] || []).concat(
        b.anim.g.map(function (g) {
          return { o: g.o, d: g.d, u: g.u, h: g.h || 0 };
        }),
      );
      add = true;
    }
  });
  late.forEach(function (q) {
    /* those it kills are still there in the round before */
    (q.anim.g || []).forEach(function (g) {
      var L = (GHOST[q.at] = GHOST[q.at] || []);
      if (!L.some(function (x) { return x.u === g.u; })) L.push({ o: g.o, d: g.d, u: g.u, h: 0 });
      add = true;
    });
    AQ.push(q);
  });
  if (add) drawTokens();
  runAnims();
  if (PH[G.ph] !== "Combat" && !sbFree() && !ABUSY && !AQ.length && !atHome() && !CAMHOME_T)
    CAMHOME_T = setTimeout(function () {
      CAMHOME_T = 0;
      camHome();
    }, 300);
}
var WBI = 0;
var HPV = {};
function hpNow(at) {
  var m = {};
  G.units.forEach(function (u) {
    if (u.dead || u.cd || u.at !== at || hidU(u)) return;
    var k = u.owner + "|" + u.def,
      e = (m[k] = m[k] || { h: 0, m: 0 });
    var d0 = def(u.def),
      pm1 = u.dice ? (u.full || u.dice).length : maxHp(u);
    e.h += Math.max(0, u.hp || 0);
    e.m += pm1;
    /* how many units share this health display, and the most HP one of them has (the count is only shown for more than 1 HP) */
    e.c = (e.c || 0) + 1;
    e.pm = Math.max(e.pm || 0, pm1);
    /* Touch of Death: max HP cut to 1; the label shows current / normal HP with a broken heart */
    if (hasSt(u,"Frail") && !u.dice && d0) {
      e.tod = true;
      e.nm = Math.max(e.nm || 0, d0.hp);
    }
  });
  (GHOST[at] || []).forEach(function (g) {
    var k = g.o + "|" + g.d,
      e = (m[k] = m[k] || { h: 0, m: 0 }),
      d = def(g.d);
    e.m += d ? d.hp : 1;
    e.h += g.h || 0;
    e.c = (e.c || 0) + 1;
    e.pm = Math.max(e.pm || 0, d ? d.hp : 1);
  });
  return m;
}
/* the text above a group in combat: the health of ONE unit with a heart (a broken heart for Touch of Death units, current/normal)
   and, for a group of several, how many there are. Units with 1 HP show only the count: their health is the count. */
function hpLabel(hv) {
  var c = hv.c || 1,
    per = hv.h > 0 ? Math.max(1, Math.ceil(hv.h / c)) : 0,
    out = "";
  if (hv.tod) out = "\ud83d\udc94" + Math.min(per, hv.pm || per) + "/" + hv.nm;
  else if (hv.pm > 1) out = "\u2764" + Math.min(per, hv.pm) + "/" + hv.pm;
  if (c > 1) out += (out ? " " : "") + "\ud83d\udc65" + c;
  return out;
}
function hpOf(at, o, d) {
  var k = o + "|" + d;
  if (HPV[at] && HPV[at][k]) return HPV[at][k];
  return hpNow(at)[k] || null;
}
function hpStart(at, A) {
  var m = hpNow(at),
    hs = [];
  (A.st && A.st.length ? A.st : [{ h: A.h || [] }]).forEach(function (s) {
    hs = hs.concat(s.h || []);
  });
  hs.forEach(function (h) {
    var k = h.to + "|" + h.td;
    if (!m[k]) return;
    m[k].h = Math.min(m[k].m, m[k].h + (h.a || 1));
  });
  HPV[at] = m;
}
function liveBat(at) {
  if (!G || PH[G.ph] !== "Combat") return false;
  return (G.battles || []).some(function (b) {
    return b.at === at && !b.done;
  });
}
function lineGlide(gi, at, e, x, y) {
  var k = at + "|" + e.o + "|" + e.d,
    pv = LPOS[k];
  LPOS[k] = { x: x, y: y };
  if (!LGL || !pv || !gi.animate || (Math.abs(pv.x - x) < 1 && Math.abs(pv.y - y) < 1)) return;
  try {
    gi.animate(
      [
        { transform: "translate(" + (pv.x - x) + "px," + (pv.y - y) + "px)" },
        { transform: "translate(0,0)" },
      ],
      { duration: 450, easing: "ease-in-out" },
    );
  } catch (er) {}
}
function drawTokens() {
  if (!tokG) return;
  tokG.innerHTML = "";
  try {
    if (!reduceMo()) startGlides();
    else MVSEEN = G.mvseq || 0;
  } catch (e) {}
  var by = {};
  var gU = [];
  Object.keys(GHOST).forEach(function (at) {
    (GHOST[at] || []).forEach(function (g) {
      gU.push({ at: +at, owner: g.o, def: g.d, ghost: 1 });
    });
  });
  try {
    Object.keys(RTDEF).forEach(function (k) {
      if (Date.now() - RTDEF[k].t > 20000) rtRelease(RTDEF[k].src, true);
    });
  } catch (e) {}
  G.units.concat(gU).forEach(function (u) {
    if (u.dead || (!u.ghost && hidU(u))) return;
    if (!u.ghost && cargoBoxed(u)) return;
    if (!u.ghost && rtHeld(u)) return;
    var bz = !u.ghost && hasSt(u,"Primed") ? 1 : 0,
      a = (by[u.at] = by[u.at] || {}),
      hz = !u.ghost && autoHid(u) ? 1 : 0,
      /* guardians of different looks or sizes stand apart (998-figures) */
      gk = u.def === "guardian" && enhanced() ? figOf(u, u.owner, "guardian") : null,
      k = u.owner + "|" + u.def + (bz ? "|bz" : "") + (hz ? "|hd" : "") + (gk ? "|" + gk.id + gk.z : ""),
      e = a[k];
    if (!e) {
      var d = def(u.def);
      e = a[k] = { o: u.owner, d: u.def, ic: icon(u), el: !!(d && d.elite), lv: lvlOf(u), n: 0, sl: 0, hd: 0, bz: bz, hz: hz, u: u };
    }
    e.n++;
    if (!u.ghost && autoHid(u)) e.hd++;
    if (moveSel[u.id]) e.sl++;
  });
  crHeartsLow(Object.keys(by)).forEach(function (at) {
    var c = cells[at],
      list = Object.keys(by[at])
        .map(function (k) {
          return by[at][k];
        })
        .sort(function (a, b) {
          return (a.d === "fort" ? 1 : 0) - (b.d === "fort" ? 1 : 0) || a.o - b.o || b.lv - a.lv;
        }),
      /* rows by owner: only while a battle is shown on the map itself, or a hit is being placed */
      byRow = ((blay(at) || liveBat(+at)) && !arenaWant()) || !!pkShow(+at),
      /* Fortifications are drawn on the map (998-fort-art.js), so their token is not shown and takes no place in the grid */
      nTok = byRow
        ? list.length
        : list.filter(function (e) {
            return e.d !== "fort";
          }).length,
      cols = Math.min(Math.max(1, nTok), nTok > 6 ? 4 : 3),
      rows = Math.ceil(nTok / cols),
      sc = nTok > 9 ? 0.8 : 1,
      ek = list.some(function (q) {
        return q.el;
      })
        ? 1.3
        : 1,
      gx = 23 * sc * ek,
      gy = 21 * sc * ek;
    /* with the arena in use, tokens stay in their normal grid when combat starts; only placing a hit on the map shows the rows */
    list.slice(nTok).forEach(function (e, i) {
      var fp = fortPos(+at, i);
      e.bx = fp[0];
      e.by = fp[1];
      e.fo = 1;
    });
    if (byRow) {
      var bb = bAt(+at),
        att = (bb && bb.att) || {},
        own = [];
      list.forEach(function (e) {
        if (own.indexOf(e.o) < 0) own.push(e.o);
      });
      own.sort(function (a, b) {
        return (att[b] ? 1 : 0) - (att[a] ? 1 : 0) || a - b;
      });
      if (own.length > 1 || (blay(at) && list.length > 1)) {
        sc = 1;
        var nr = own.length,
          bsp = ek > 1 ? 54 : 46;
        var rsp = blay(at) ? 62 : nr > 2 ? 26 : 30,
          hsp = blay(at) ? bsp : Math.min(bsp, 30);
        own.forEach(function (o, ri) {
          var row = list.filter(function (e) {
              return e.o === o;
            }),
            ry = c.p[1] + 6 + (ri - (nr - 1) / 2) * rsp;
          row.forEach(function (e, j) {
            e.bx = c.p[0] + (j - (row.length - 1) / 2) * hsp;
            e.by = ry;
            e.dir = ri < nr / 2 ? -1 : 1;
          });
        });
        try {
          var gx0 = 1e9,
            gx1 = -1e9,
            gy0 = 1e9,
            gy1 = -1e9;
          list.forEach(function (e) {
            if (e.bx === undefined) return;
            gx0 = Math.min(gx0, e.bx);
            gx1 = Math.max(gx1, e.bx);
            gy0 = Math.min(gy0, e.by);
            gy1 = Math.max(gy1, e.by);
          });
          var mw = W,
            mh = H;
          if (mw > 0 && gx0 < 1e9) {
            var top = blay(at) ? 58 : 26,
              dx = 0,
              dy = 0;
            if (gx0 + dx < 18) dx = 18 - gx0;
            if (gx1 + dx > mw - 18) dx = mw - 18 - gx1;
            if (gy0 < top) dy = top - gy0;
            if (gy1 + dy > mh - 16) dy = mh - 16 - gy1;
            if (dx || dy)
              list.forEach(function (e) {
                if (e.bx === undefined) return;
                e.bx += dx;
                e.by += dy;
              });
          }
        } catch (_e) {}
      }
    }
    clSeats(+at, list);
    figPlace(+at, list, byRow);
    list.forEach(function (e, i) {
      var es = e.el ? 1.5 : 1,
        r = Math.floor(i / cols),
        cc = i % cols,
        inRow = Math.min(cols, nTok - r * cols),
        x = c.p[0] + (cc - (inRow - 1) / 2) * gx,
        y = c.p[1] + 14 + (r - (rows - 1) / 2) * gy;
      if (e.bx !== undefined) {
        x = e.bx;
        y = e.by;
      }
      var gi = el(
        "g",
        {
          style: tokPiv(x, y) + (e.fo ? "opacity:0;pointer-events:none" : "cursor:pointer"),
          "data-tok": at + "|" + e.o + "|" + e.d,
          "data-x": x,
          "data-y": y,
          "data-dir": e.dir || -1,
        },
        tokG,
      );
      if (blay(at) || BX[at] || pkShow(+at)) gi.classList.add("btok");
      if (e.bz) gi.classList.add("bztok");
      /* the handlers below keep e.hz: show it in the markup so 998-perf-tokens can tell two such stacks apart */
      if (e.hz) gi.setAttribute("data-hz", 1);
      if (e.hd && e.hd >= e.n) gi.classList.add("hidtok");
      if (RSEL) {
        var rids = rfGroupIds(+at, e.o, e.d);
        if (rids.length) {
          var rsel = rids.every(function (id) {
            return RSEL.pick[id];
          });
          gi.classList.add(rsel ? "rfsel" : "rfopt");
          gi.style.pointerEvents = "auto";
          gi.style.cursor = "pointer";
          gi.addEventListener("pointerdown", function (ev) {
            ev.stopImmediatePropagation();
            ev.stopPropagation();
          });
          gi.addEventListener("click", function (ev) {
            ev.stopImmediatePropagation();
            ev.stopPropagation();
            ev.preventDefault();
            NOCLICK = Date.now();
            rfToggle(rids);
          });
        } else if (+at !== RSEL.at) gi.classList.add("rfno");
      }
      (function () {
        var pb = pkShow(+at);
        if (!pb) return;
        if (e.o === pb.pk.o && e.d === pb.pk.ad) gi.classList.add("pkatk");
        else if (
          pb.pk.opts.some(function (q) {
            return q.o === e.o && q.d === e.d;
          })
        ) {
          gi.classList.add("pkopt");
          if (ctl(pb.pk.o)) {
            gi.classList.add("pkme");
            gi.style.pointerEvents = "auto";
            gi.style.cursor = "crosshair";
            gi.addEventListener("pointerdown", function (ev) {
              ev.stopImmediatePropagation();
              ev.stopPropagation();
            });
            gi.addEventListener("click", function (ev) {
              ev.stopImmediatePropagation();
              ev.stopPropagation();
              ev.preventDefault();
              NOCLICK = Date.now();
              perform({ a: "hitpick", as: pb.pk.o, at: pb.at, o: e.o, d: e.d });
            });
          }
        } else if (e.o !== pb.pk.o) gi.classList.add("pkno");
      })();
      if (e.fig) figTok(gi, e, x, y, +at);
      if (e.ct) clTok(gi, e, +at);
      applyGlide(gi, +at, e.o, e.d, x, y);
      lineGlide(gi, at, e, x, y);
      if (e.o === acting && (moveOn() || (e.d === "juggernaut" && PH[G.ph] === "Combat"))) {
        gi.style.touchAction = "none";
        gi.style.pointerEvents = "auto";
        gi.style.cursor = "grab";
        gi.addEventListener("pointerdown", function (ev) {
          TOKBZ = e.bz ? 1 : 2;
          TOKHD = e.hz ? 1 : 2;
          tokDown(ev, +at, e.o, e.d);
          TOKBZ = 0;
          TOKHD = 0;
        });
      }
      gi.addEventListener("click", function (ev) {
        ev.stopPropagation();
        TOKMOD = { shift: ev.shiftKey, right: false, ctrl: ev.ctrlKey || ev.metaKey };
        TOKBZ = e.bz ? 1 : 2;
        TOKHD = e.hz ? 1 : 2;
        tokClick(+at, e.o, e.d);
        TOKBZ = 0;
        TOKHD = 0;
        TOKMOD = null;
      });
      /* right click on a unit stack picks units instead of opening the browser menu */
      gi.addEventListener("contextmenu", function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        TOKMOD = { shift: ev.shiftKey, right: true };
        TOKBZ = e.bz ? 1 : 2;
        TOKHD = e.hz ? 1 : 2;
        tokClick(+at, e.o, e.d);
        TOKBZ = 0;
        TOKHD = 0;
        TOKMOD = null;
      });
      if (!e.fig && !e.ct && !e.sl && e.o === mySide()) myTok(gi, x, y, 9.5 * sc * (CRDEFS[e.d] && e.el ? 1 : es));
      if (e.fig || e.ct);
      else if (CRDEFS[e.d] || (e.o === CRS && e.d === "guardian")) crTok(gi, e, x, y, 9.5 * sc * (e.el ? 1 : es), +at);
      else if (e.o === CRS && crChAt(+at, e.d)) crChTok(gi, e, x, y, 9.5 * sc * es, crChAt(+at, e.d));
      else {
      el(
        "circle",
        {
          cx: x,
          cy: y,
          r: 9.5 * sc * es,
          fill: F[e.o].c,
          "fill-opacity": 0.92,
          stroke: e.sl ? "#7fd1ff" : e.el ? "#ffc928" : "#000",
          "stroke-width": e.sl ? 3 : e.el ? 2.6 : 1.2,
        },
        gi,
      );
      var t = el(
        "text",
        {
          x: x,
          y: y + 4.3 * sc * es,
          "text-anchor": "middle",
          style:
            "font-size:" +
            12 * sc * es +
            "px;font-family:'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif",
        },
        gi,
      );
      t.textContent = e.ic;
      }
      if (e.n > 1 && !e.fig && !e.ct) {
        var n = el(
          "text",
          {
            class: "lbl",
            x: x + 8 * sc * es,
            y: y - 6 * sc * es,
            style: "font-size:" + 10.5 * sc + "px;font-weight:700",
          },
          gi,
        );
        n.textContent = e.n + "\u00d7";
      }
      if (blay(at) || pkShow(+at)) {
        var hv = hpOf(+at, e.o, e.d);
        if (hv) {
          var ht = el(
            "text",
            {
              class: "hpl",
              x: x - 2,
              y: y - (9.5 * es + 13),
              "text-anchor": "middle",
              style:
                "font-size:9px;font-weight:800;fill:#ffb3b3;stroke:#1a0505;stroke-width:2.5px;paint-order:stroke;pointer-events:none;font-family:system-ui,sans-serif",
            },
            gi,
          );
          ht.textContent = hpLabel(hv);
        }
      }
    });
  });
  drawTrapIcons();
  if (reach)
    Object.keys(reach).forEach(function (z) {
      var p = cells[z].p,
        t = el(
          "text",
          { class: "lbl", x: p[0], y: p[1] - 17, style: "font-size:13px;fill:#bfe6ff;font-weight:700" },
          tokG,
        );
      t.textContent = reach[z];
    });
}
var CTX = null,
  EXEMPT = {};
[
  "sure footed",
  "hero",
  "durable",
  "transportation",
  "flying",
  "capturable",
  "place pieces",
  "seaborne",
  "grit",
  "the gladiator",
  "tactics",
  "the general",
  "eldritch blast",
  "attune",
  "the airship",
  "blind rage",
  "stampede",
  "the abomination",
  "unstoppable force",
  "immovable object",
  "the warwolf",
  "slashing winds",
  "the maelstrom",
  "draconic wrath",
  "the hydra",
  "bastion",
  "the citadel",
].forEach(function (k) {
  EXEMPT[k] = 1;
});
var SILKEEP = { flying: 1, seaborne: 1, transportation: 1 };
function kw(u, k) {
  var h = (hasKw(def(u.def), k) || u.gk === k || tGrant(u, k) || (k === "blink" && hasSt(u, "Granted: Blink"))) && !(hasSt(u,"Silenced") && !SILKEEP[k]);
  if (h && tLose(u, k)) h = false;
  if (!h || !CTX || EXEMPT[k]) return h;
  return !G.units.some(function (x) {
    return x.owner !== u.owner && !x.dead && !x.cd && x.at === CTX.at && hasKw(def(x.def), "the gladiator");
  });
}
function lvlOf(u) {
  var d = def(u.def);
  return d ? d.lvl : 1;
}
function isCastle(u) {
  return lvlOf(u) === 4;
}
function baseId(u) {
  var d = def(u.def);
  return d && d.base ? d.base : u.def;
}
function adj(a, b) {
  return cells[a].nb.indexOf(b) >= 0;
}
function carriedBy(id) {
  return G.units.filter(function (u) {
    return u.on === id && !u.dead;
  });
}
function capOf(d) {
  var k =
    d &&
    d.kw.filter(function (x) {
      return x.n.toLowerCase() === "transportation";
    })[0];
  if (!k) return 0;
  if (/any/i.test(k.d)) return 99;
  var m = /(\d+)/.exec(k.d);
  return m ? +m[1] : 5;
}
function freeCap(t) {
  var m = capOf(def(t.def));
  if (m > 0 && t.def === "warship" && tU(t, "wcap")) m = 10;
  return m - carriedBy(t.id).length;
}
function mannedOK(w) {
  return (
    kw(w, "manned guns") &&
    carriedBy(w.id).filter(function (c) {
      return baseId(c) === "foot";
    }).length >= 5
  );
}
function pres(b) {
  return G.units.filter(function (u) {
    if (u.dead || u.cd) return false;
    if (b.remote && b.remote[u.id] !== undefined) return true;
    if (u.at !== b.at) return false;
    if (hasSt(u,"Bribed")) return false;
    if (u.on && !kw(u, "sure footed")) return false;
    return true;
  });
}
function waits(u, b) {
  var w = b.remote && b.remote[u.id] !== undefined ? b.remote[u.id] : u.wait;
  return !!w && b.round < w;
}
function inB(b) {
  return pres(b).filter(function (u) {
    return !waits(u, b);
  });
}
function sidesOf(b) {
  var s = [];
  pres(b).forEach(function (u) {
    if (s.indexOf(u.owner) < 0) s.push(u.owner);
  });
  return s;
}
function strandFix() {
  if (!G || !G.units) return;
  var lost = 0;
  G.units.forEach(function (u) {
    if (u.dead || u.on || noSeat(u.owner) || u.dice) return;
    var c = cells[u.at];
    if (!c || !c.sea || kw(u, "flying") || kw(u, "amphibious") || isSeaU(u) || walkSea(u.at, u.owner)) return;
    var t = G.units.filter(function (x) {
      return !x.dead && x !== u && x.owner === u.owner && x.at === u.at && capOf(def(x.def)) > 0 && freeCap(x) > 0;
    })[0];
    if (t) {
      u.on = t.id;
      log(F[u.owner].name + "\u2019s " + def(u.def).name + " can no longer fly and boards a ship.");
    } else {
      u.dead = true;
      lost++;
      log(F[u.owner].name + "\u2019s " + def(u.def).name + " can no longer fly and is lost at sea.");
    }
  });
  if (lost)
    G.units = G.units.filter(function (u) {
      return !u.dead;
    });
}
function purge() {
  G.units = G.units.filter(function (u) {
    return !u.dead;
  });
  var ids = {},
    lost = 0;
  G.units.forEach(function (u) {
    ids[u.id] = u;
  });
  G.units.forEach(function (u) {
    if (!u.on) return;
    var t = ids[u.on];
    if (t && t.at === u.at) return;
    if (cells[u.at] && cells[u.at].sea && !kw(u, "flying")) {
      u.dead = true;
      lost++;
    } else u.on = 0;
  });
  if (lost) {
    G.units = G.units.filter(function (u) {
      return !u.dead;
    });
    log(lost + (lost === 1 ? " unit was" : " units were") + " lost at sea with their ship.");
  }
}
function nullAtk(u, b) {
  return (kw(u, "siege warfare") && !!b.att[u.owner]) || (kw(u, "unstoppable force") && !!b.att[u.owner]);
}
function karc(u, b) {
  if (footNeg(u, b)) return false;
  return !!(b.flk && b.flk[u.id]) || hasSt(u,"Granted: Arcane sight") || kw(u, "arcane sight") || nullAtk(u, b) || (kw(u, "battlement") && !b.att[u.owner]);
}
function lvlB(u, b) {
  return (kw(u, "battlement") && !b.att[u.owner]) || (kw(u, "immovable object") && !b.att[u.owner]) ? 3 : lvlOf(u);
}
function startBattles() {
  var bs = [];
  function nb0(n) {
    return {
      at: n,
      sides: [],
      att: {},
      round: 0,
      done: false,
      retreating: 0,
      reinf: 0,
      log: [],
      remote: {},
      assist: {},
    };
  }
  contested().forEach(function (n) {
    var b = nb0(n);
    G.units.forEach(function (u) {
      if (u.at === n && u.moved && !u.dead) b.att[u.owner] = 1;
    });
    bs.push(b);
  });
  G.units
    .filter(function (w) {
      return mgOn(w);
    })
    .forEach(function (w) {
      /* only the land space the ship declared (module 928) */
      [w.mg.at].forEach(function (n) {
        var c = cells[n];
        if (c.sea || c.dungeon) return;
        if (
          !G.units.some(function (u) {
            return u.at === n && foe(u.owner, w.owner) && !u.dead && !truced(w.owner, u.owner);
          })
        )
          return;
        var b = bs.filter(function (x) {
          return x.at === n;
        })[0];
        if (!b) {
          b = nb0(n);
          bs.push(b);
        }
        b.att[w.owner] = 1;
        b.remote[w.id] = 0;
      });
    });
  if (xc())
    bs.forEach(function (b) {
      var o = (G.battles || []).filter(function (x) {
        return x.at === b.at && !x.done;
      })[0];
      if (o) {
        b.round = o.round;
        b.log = (o.log || []).slice(-12);
        b.log.push("\u2014 The battle continues (turn " + G.turn + ").");
        Object.keys(o.att || {}).forEach(function (k) {
          b.att[k] = 1;
        });
        if (o.bid != null) b.bid = o.bid;
        if (o.anim) b.anim = { n: o.anim.n, h: [], r: [], g: [] };
      }
    });
  bs.forEach(function (b) {
    b.sides = sidesOf(b);
  });
  G.units.forEach(function (u) {
    if (
      u.def === "guardian" &&
      bs.some(function (b) {
        return b.at === u.at;
      })
    )
      u.rev = true;
  });
  G.battles = bs;
}
function fortress(b, o) {
  return (
    (pres(b).some(function (u) {
      return u.owner === o && kw(u, "fortress");
    }) ||
      citadels(o).some(function (c) {
        return kw(c, "fortress") && adj(c.at, b.at);
      })) &&
    !pres(b).some(function (u) {
      return foe(u.owner, o) && nullAtk(u, b);
    })
  );
}
function bastion(b, o) {
  return pres(b).some(function (u) {
    return u.owner === o && kw(u, "bastion");
  });
}
/* The General: +1 for every 5 Foot Soldiers of its side in the battle, at most +3. `n` keeps the count per side for one roll */
function tactics(b, u, n) {
  var o = u.owner,
    ps = pres(b),
    has = function (k) {
      return ps.some(function (x) {
        return x.owner === o && x !== u && kw(x, k);
      });
    };
  if (n[o] === undefined)
    n[o] = Math.min(
      3,
      Math.floor(
        inB(b).filter(function (x) {
          return x.owner === o && x.def === "foot";
        }).length / 5,
      ),
    );
  return Math.max(n[o] && has("the general") ? n[o] : 0, has("tactics") ? 1 : 0);
}

function maelPen(b, o) {
  return G.units.some(function (m) {
    return (
      false && foe(m.owner, o) && !m.dead && !m.cd && hasKw(def(m.def), "the maelstrom") && (m.at === b.at || adj(m.at, b.at))
    );
  });
}
function fstrike(u, b) {
  return (
    kw(u, "first strike") ||
    kw(u, "eldritch blast") ||
    (kw(u, "rampage") && b.att[u.owner] && b.round === 0) ||
    (kw(u, "stampede") && b.round === 0) ||
    (tType(u) === "siege" && tU(u, "sgdef") && !b.att[u.owner]) ||
    fortress(b, u.owner) ||
    bastion(b, u.owner) ||
    hasSt(u,"Granted: First strike") ||
    !!(b.pre && b.pre[u.id])
  );
}
function rollSet(b, us) {
  var oc = CTX;
  CTX = b;
  var out = [],
    sn = {},
    pen = {},
    gen = {};
  us.forEach(function (u) {
    if (u.dice) {
      u.dice.forEach(function (f) {
        f = madTier(b, u, f);
        var r = rw(u, f),
          v = r + (kw(u, "training") ? 1 : 0);
        out.push({ u: u, r: r, v: v, hit: v >= RULES.hit, o: u.owner, fc: f });
      });
      return;
    }
    var d = def(u.def),
      op = (d ? d.dmg : "").split(/\s+or\s+/i),
      m = /(\d+)\s*d\s*(\d+)/i.exec(op[Math.min(u.dm || 0, op.length - 1)] || ""),
      n = m ? +m[1] : 1,
      f = m ? +m[2] : 6,
      i;
    if (u.el === "evo" && u.def === "archmage") n = 4;
    if (u.def === "chimera" && u.cb) n = u.cb.dice;
    if (u.bd) {
      n = u.bd.n + (u.sv || 0);
      u.sv = 0;
      f = u.bd.d;
    }
    if (b.ss) {
      /* every Storm surge rolls one d8 per surging unit, unless a card says otherwise */
      n = 1;
      f = (u.def === "archmage" && u.el === "enc") || (u.def !== "chimera" && tU(u, "sn10")) ? 10 : 8;
    }
    f = madTier(b, u, f);
    if (kw(u, "rampage") && b.att[u.owner] && b.round === 0) n++;
    if (kw(u, "stampede") && b.round === 0) n += 2;
    if (pen[u.owner] === undefined) pen[u.owner] = maelPen(b, u.owner) ? 1 : 0;
    var bn =
        (kw(u, "training") || fortress(b, u.owner) || bastion(b, u.owner) ? 1 : 0) +
        tactics(b, u, gen) -
        pen[u.owner] +
        (cardMod(b, u.owner) < 0 && priClean(u) ? 0 : cardMod(b, u.owner)),
      mi = hasSt(u, "Blinded") && !priClean(u) ? 1 : 0;
    function push(faces) {
      var bb = bn - mi;
      if (mi) {
        mi = 0;
        clrSt(u, "Blinded");
      }
      var wr = !!rwGet(u) && !(priClean(u) && rwGet(u) === "min"),
        r = rw(u, faces),
        v = r + bb;
      if (b.fav && b.fav[u.owner] && d6v(faces, r, v) < RULES.hit) {
        r = rw(u, faces);
        v = r + bb;
      }
      if (b.unl && b.unl[u.owner] && d6v(faces, r, v) >= RULES.hit && !priClean(u)) {
        r = rw(u, faces);
        v = r + bb;
      }
      out.push({ u: u, r: r, v: v, hit: v >= RULES.hit, o: u.owner, rwf: wr ? 1 : 0, fc: faces });
    }
    if (u.def === "abomination" && u.ab && !b.ss)
      u.ab.dice.forEach(function (x) {
        push(madTier(b, u, x));
      });
    else for (i = 0; i < n; i++) push(f);
    if (kw(u, "grit")) {
      var ne = inB(b).filter(function (x) {
        return x.owner !== u.owner;
      }).length;
      for (i = 0; i < ne; i++) push(6);
    }
    if (u.bd && (isBoss(u) || u.def === "cr-god")) {
      /* every boss rolls one extra d6 for each enemy unit in the fight (counted every combat round) */
      var bne = inB(b).filter(function (x) {
        return !x.dead && x.owner !== u.owner && foe(x.owner, u.owner) && !x.stow;
      }).length;
      for (i = 0; i < bne; i++) push(6);
    }
    if (kw(u, "strength in numbers") && !sn[u.owner]) {
      sn[u.owner] = 1;
      var c = inB(b).filter(function (x) {
        return x.owner === u.owner && baseId(x) === "foot";
      }).length;
      /* capped at 10 extra dice per kingdom in one battle */
      var d8 = inB(b).some(function (x) {
        return x.owner === u.owner && baseId(x) === "foot" && tU(x, "sn8");
      });
      for (i = 0; i < Math.min(10, Math.floor(c / 5)); i++) push(d8 ? 8 : 6);
    }
    if (tType(u) === "siege" && b.att[u.owner] && tU(u, "sgatk")) push(8);
  });
  us.forEach(function (u) {
    if (rwGet(u)) {
      clrSt(u, "Favoured");
      clrSt(u, "Jinxed");
    }
  });
  CTX = oc;
  return out;
}
function assistRolls(b) {
  var out = [];
  Object.keys(b.assist || {}).forEach(function (id) {
    var a = G.units.filter(function (u) {
      return u.id === +id;
    })[0];
    if (!a || a.dead || b.round < b.assist[id]) return;
    var n = carriedBy(a.id).length;
    for (var i = 0; i < n; i++) {
      var r = 1 + Math.floor(Math.random() * 6);
      out.push({ u: a, r: r, v: r, hit: r >= RULES.hit, o: a.owner });
    }
  });
  return out;
}
function okT(b, src, only, l1, v) {
  var en = inB(b).filter(function (u) {
    return (
      (foe(u.owner, src.owner) || src.all) &&
      (!src.ids || src.ids.indexOf(u.id) >= 0) &&
      u.hp > 0 &&
      !u.dead &&
      (!only || u.owner === only) &&
      !(jugMode(u) === "art" && u.at !== b.at) &&
      !(v !== undefined && (kw(u, "grit") || foPlate(u) || wardedSpace(u)) && v < 7)
    );
  });
  /* Absorb: in a real battle, hits against a side's units in this space go to its Fortification first */
  if (en.length && (G.battles || []).indexOf(b) >= 0) {
    var ab = {};
    en.forEach(function (u) {
      if (u.def === "fort" && kw(u, "absorb")) ab[u.owner] = 1;
    });
    if (Object.keys(ab).length)
      en = en.filter(function (u) {
        return !ab[u.owner] || (u.def === "fort" && kw(u, "absorb"));
      });
  }
  /* Bodyguards: in a real battle, a living Bodyguard Fighter is hit before the other level 2 units of its side */
  if (en.length && (G.battles || []).indexOf(b) >= 0) {
    var bg = {};
    inB(b).forEach(function (u) {
      if (tType(u) === "fighter" && u.hp > 0 && !u.dead && tU(u, "fguard")) bg[u.owner] = 1;
    });
    en = en.filter(function (u) {
      return !bg[u.owner] || tType(u) === "fighter" || lvlB(u, b) !== 2;
    });
  }
  if (!en.length) return [];
  /* Dread Hulk (Corruption): castles are hit first, whatever their level */
  if (!l1 && src.def === "cr-hulk") {
    var cst = en.filter(function (u) {
      return u.def === "castle" || u.def === "citadel";
    });
    if (cst.length) return cst;
  }
  /* Cutthroat: in the first combat round the hits go to the highest level units */
  if (!l1 && (b.round === 0 || kw(src, "the infiltrator")) && kw(src, "cutthroat")) {
    /* castles are skipped; with nothing else there, the normal priority applies */
    var oth = en.filter(function (u) {
      return u.def !== "castle" && u.def !== "citadel";
    });
    if (oth.length) {
      var top = Math.max.apply(
        null,
        oth.map(function (u) {
          return lvlB(u, b);
        }),
      );
      return oth.filter(function (u) {
        return lvlB(u, b) === top;
      });
    }
  }
  var mn = Math.min.apply(
      null,
      en.map(function (u) {
        return lvlB(u, b);
      }),
    ),
    mx = kw(src, "eldritch blast") || (typeof bkw === "function" && bkw(src, "vanishing")) || (typeof trophyHas === "function" && G.bs && trophyHas(src.owner, "smoke")) ? 99 : mn + (karc(src, b) ? 1 : 0),
    cap = !l1 && kw(src, "capsize"),
    ok = en.filter(function (u) {
      /* Capsize can always target Transporters, whatever their level */
      return lvlB(u, b) <= mx || (cap && !u.dice && kw(u, "transportation"));
    });
  if (l1) {
    ok = ok.filter(function (u) {
      return lvlB(u, b) === 1;
    });
  }
  return ok;
}
function pick1(b, src, only, l1, v) {
  var ok = okT(b, src, only, l1, v);
  if (!ok || !ok.length) return null;
  /* Capsize goes for a Transporter first when nobody picks */
  if (!l1 && kw(src, "capsize")) {
    var trn = ok.filter(function (u) {
      return !u.dice && kw(u, "transportation");
    });
    if (trn.length) return trn[Math.floor(Math.random() * trn.length)];
  }
  /* Arcane sight can hit the lowest level or one above it: when nobody picks (auto-resolve, cards), any eligible unit can be hit */
  if (!l1 && karc(src, b) && ok.length > 1 && !ok[0].dice) return ok[Math.floor(Math.random() * ok.length)];
  var rv = src && src.rev ? -1 : 1;
  ok.sort(function (a, c) {
    return rv * (lvlB(c, b) - lvlB(a, b) || def(c.def).cost - def(a.def).cost);
  });
  var top = ok.filter(function (u) {
    return lvlB(u, b) === lvlB(ok[0], b) && def(u.def).cost === def(ok[0].def).cost;
  });
  if (top[0].dice) {
    top.sort(function (a, c) {
      return Math.min.apply(null, a.dice) - Math.min.apply(null, c.dice);
    });
    return top[0];
  }
  return top[Math.floor(Math.random() * top.length)];
}
function pickTarget(b, src, only, l1, v) {
  var oc = CTX;
  CTX = b;
  var r = pick1(b, src, only, l1, v);
  CTX = oc;
  return r;
}
function dealHit(x, t, res, amt) {
  var hr = null;
  if (CTX && CTX.hx && x && x.u && CTX.hx.length < 40) {
    hr = { ao: x.u.owner, ad: x.u.def, to: t.owner, td: t.def, a: t.dice ? 1 : amt };
    /* guardians are told apart by unit, so the arena can show each one on its own */
    if (x.u.def === "guardian") hr.au = x.u.id;
    if (t.def === "guardian") hr.tu = t.id;
    CTX.hx.push(hr);
  }
  var wasO = t.owner,
    wasD = !!(t.dead || t.cd),
    /* what made this unit special, noted before it dies (attachments leave with it) for the battle summary */
    bpre = !wasD && !t.dice && !noSeat(t.owner) ? unitBadges(t, t.owner) : [],
    rv = dealHit0(x, t, res, amt);
  if (hr && (t.dead || t.cd)) hr.k = 1;
  if (!wasD && (t.dead || t.cd) && CTX && (G.battles || []).indexOf(CTX) >= 0) {
    var lo = (CTX.lost = CTX.lost || {}),
      lw = (lo[wasO] = lo[wasO] || {});
    lw[t.def] = (lw[t.def] || 0) + 1;
    if (bpre.length) {
      var lb = (CTX.lostB = CTX.lostB || {});
      (lb[wasO] = lb[wasO] || []).push({
        d: t.def,
        b: bpre.map(function (x) {
          return { c: x.c, t: x.t, s: x.s || "" };
        }),
      });
    }
  }
  return rv;
}
/* Poisoners' guild: a first round hit destroys a non-elite unit outright (never a castle) */
function rgPoison(x, t) {
  if (!CTX || CTX.round !== 0 || !x.u || tType(x.u) !== "rogue" || !tU(x.u, "rpois")) return false;
  var d = def(t.def);
  return t.def !== "castle" && t.def !== "citadel" && !(d && d.elite);
}
/* Thieves' guild: 1g for each enemy unit a Rogue destroys, taken from its owner when there is one */
function rgSteal(x, t) {
  if (!x.u || tType(x.u) !== "rogue" || !tU(x.u, "rthief")) return;
  var me = x.u.owner;
  G.gold[me]++;
  if (!noSeat(t.owner) && G.gold[t.owner] > 0) G.gold[t.owner]--;
  log(F[me].name + "’s Rogue steals 1g.");
}
function dealHit0(x, t, res, amt) {
  if (rgPoison(x, t)) {
    if (t.dice) t.dice.splice(1);
    else amt = Math.max(amt, t.hp);
  }
  if (t.dice) {
    var lo = Math.min.apply(null, t.dice);
    t.dice.splice(t.dice.indexOf(lo), 1);
    t.hp = t.dice.length;
    (res.dice = res.dice || []).push("d" + lo);
    if (!t.dice.length) {
      t.dead = true;
      res.kill.push("a " + guardName(t.owner));
      rgSteal(x, t);
    }
    return;
  }
  t.hp -= amt;
  if (t.hp > 0) return;
  var d = def(t.def);
  if (!kw(t, "capturable") && priMend(t)) {
    t.hp = 1;
    return;
  }
  if (kw(t, "capturable")) {
    if (t.ofo === undefined) t.ofo = t.owner;
    res.cap.push(F[x.o].name + " defeats " + F[t.owner].name + "\u2019s " + d.name + ", which will join the victor");
    t.cd = x.o;
    t.hp = d.hp;
    return;
  }
  t.dead = true;
  res.kill.push(F[t.owner].name + " " + d.name);
  trackKill(x.o, t.owner);
  trackDead(t);
  rgSteal(x, t);
  if (x.u && kw(x.u, "the abomination")) x.u.amok = true;
  if (kw(t, "transportation"))
    G.units.forEach(function (c) {
      if (c.on === t.id && !c.dead) {
        c.on = 0;
        if (!kw(c, "flying")) {
          c.dead = true;
          res.kill.push(F[c.owner].name + " " + def(c.def).name + " (lost with the transport)");
        }
      }
    });
}
function applyHits(b, rolls, only) {
  if (b.rx && rolls)
    rolls.forEach(function (x) {
      if (x && x.u && b.rx.length < 40)
        b.rx.push({ ao: x.u.owner, ad: x.u.def, v: x.v, hit: !!x.hit, s: dieSize(x), rwf: x.rwf ? 1 : 0 });
    });
  var oc = CTX;
  CTX = b;
  var res = { kill: [], cap: [] };
  rolls.forEach(function (x) {
    if (!x.hit) return;
    var n = 1;
    if (kw(x.u, "powerful attack")) n *= 2;
    if (kw(x.u, "blind rage") && x.v >= 15) n *= 2;
    if (kw(x.u, "immovable object") && !b.att[x.u.owner]) n *= 2;
    if (kw(x.u, "draconic wrath") && b.round % 2 === 1) n *= 2;
    if (tType(x.u) === "fighter" && x.v >= 10 && tU(x.u, "fcrit")) n *= 2;
    if (tType(x.u) === "dragon" && x.v >= 11 && tU(x.u, "dcrit")) n *= 2;
    var base = x.dm || (kw(x.u, "slashing winds") ? 2 : 1);
    for (var i = 0; i < n; i++) {
      var t = pick1(b, x.u, only, false, x.v);
      if (!t) return;
      if (x.v < RULES.hit + 1 && ((b.evade && b.evade[t.owner]) || kw(t, "tough"))) continue;
      dealHit(x, t, res, base);
      if (kw(x.u, "draconic breath") && !t.dice && lvlB(t, b) === 1) {
        var t2 = pick1(b, x.u, only, true, x.v);
        if (t2 && t2 !== t) dealHit(x, t2, res, 1);
      }
      if (kw(x.u, "the warwolf") && !t.dice) {
        var L = lvlB(t, b),
          seen = {};
        seen[t.def] = 1;
        inB(b)
          .filter(function (u) {
            return foe(u.owner, x.u.owner) && (!only || u.owner === only) && u.hp > 0 && !u.dice && lvlB(u, b) === L;
          })
          .forEach(function (u) {
            if (!seen[u.def]) {
              seen[u.def] = 1;
              dealHit(x, u, res, base);
            }
          });
      }
    }
  });
  CTX = oc;
  return res;
}
function rep(b, label, rolls, res) {
  var by = {};
  rolls.forEach(function (x) {
    (by[x.o] = by[x.o] || []).push(x);
  });
  Object.keys(by).forEach(function (o) {
    var h = by[o].filter(function (x) {
      return x.hit;
    }).length;
    b.log.push(
      label +
        ": " +
        F[o].name +
        " rolls " +
        by[o]
          .map(function (x) {
            return x.r + (x.hit ? "*" : "");
          })
          .join(", ") +
        " \u2192 " +
        h +
        (h === 1 ? " hit" : " hits"),
    );
  });
  if (res) {
    if (res.dice) b.log.push("Guardian dice destroyed, lowest first: " + res.dice.join(", ") + ".");
    res.cap.forEach(function (t) {
      b.log.push(t + ".");
    });
    if (res.kill.length) b.log.push("Destroyed: " + res.kill.join(", ") + ".");
  }
}
function settle(b) {
  if (!b.all) b.all = (b.sides || []).slice();
  b.sides = sidesOf(b);
  var fs = b.sides.some(function (a) {
    return b.sides.some(function (c) {
      return foe(a, c);
    });
  });
  if (!fs) {
    b.done = true;
    var win = b.sides.length ? b.sides[0] : 0;
    b.sides.forEach(function (w) {
      recWin(b, w);
    });
    try {
      b.sum = {
        t: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        win: win,
        wins: b.sides.slice(),
        all: (b.all || []).filter(function (o) {
          return o;
        }),
        lost: JSON.parse(JSON.stringify(b.lost || {})),
        lostB: JSON.parse(JSON.stringify(b.lostB || {})),
        rt: b.rtd || null,
      };
    } catch (e) {}
    b.log.push(
      win
        ? b.sides
            .map(function (w) {
              return F[w].name;
            })
            .join(" and ") +
            (b.sides.length > 1 ? " hold " : " holds ") +
            cells[b.at].name +
            "."
        : "Both sides are wiped out.",
    );
    G.units.forEach(function (u) {
      if (u.cd && u.at === b.at) {
        u.owner = win || u.cd;
        u.cd = 0;
        var dd = def(u.def);
        if (dd && dd.elite && dd.base && hasKw(dd, "capturable")) {
          u.def = dd.base;
          var bd = def(dd.base);
          u.hp = bd ? bd.hp : 1;
        }
      }
      if (u.at === b.at) delete u.wait;
      if (u.summoned && u.at === b.at) {
        u.lrz = 1;
        u.dead = true;
      }
      if (win && b.att[win] && u.owner === win && u.at === b.at && !u.dead && (kw(u, "run amok") || hasSt(u,"Granted: Run amok")))
        u.amok = true;
    });
    purge();
  }
}
function fightRound(b, auto) {
  if (b.done) return;
  if (xc() && b.xr === G.turn && !b.rs) return;
  if (b.rs) {
    if (!auto) return;
    b.rs.auto = true;
    delete b.pk;
    bSeg(b, function () {
      roundGo(b);
    });
    return;
  }
  bSeg(b, function () {
    fightRound0(b, auto);
  });
}
function bSeg(b, fn) {
  b.rx = [];
  b.stg = [];
  var st0 =
    b.rs && b.rs.q
      ? { lab: b.rs.q.label, rnd: b.round + 1, r: (b.rs.q.rx || []).slice(), nf: 1, h: [] }
      : { lab: "", rnd: b.round + 1, r: [], h: [] };
  b.stg.push(st0);
  b.hx = st0.h;
  var pre = G.units
    .filter(function (u) {
      return u.at === b.at && !u.dead;
    })
    .map(function (u) {
      return { id: u.id, o: u.owner, d: u.def };
    });
  fn();
  var nf = 0,
    stg,
    allh = [];
  abFlush(b, b.stg[b.stg.length - 1]);
  stg = abKeep(b.stg);
  stg.forEach(function (x) {
    allh = allh.concat(x.h);
  });
  b.hx = allh;
  var gone = pre
    .filter(function (p) {
      var u = G.units.filter(function (x) {
        return x.id === p.id;
      })[0];
      return !u || u.dead || u.cd || u.owner !== p.o || u.at !== b.at;
    })
    .map(function (p) {
      var u = G.units.filter(function (x) {
          return x.id === p.id;
        })[0],
        g = { o: p.o, d: p.d, u: p.id };
      if (u && !u.dead && !u.cd && u.owner === p.o && u.at !== b.at)
        g.h = u.dice ? u.dice.length : Math.max(0, u.hp || 0);
      return g;
    });
  var prevAnim = b.anim;
  b.anim = {
    n: ((b.anim && b.anim.n) || 0) + 1,
    h: (b.hx || []).slice(0, 40),
    r: (b.rx || []).slice(0, 40),
    g: gone.slice(0, 60),
    nf: nf,
    st: stg,
    q: G.cseq || 0,
  };
  /* rounds resolved in the same commit all get played: earlier ones ride along as `pre` */
  if (prevAnim && prevAnim.q === b.anim.q && prevAnim.n) {
    var pv = Object.assign({}, prevAnim);
    delete pv.pre;
    b.anim.pre = (prevAnim.pre || []).concat([pv]).slice(-5);
  }
  delete b.hx;
  delete b.rx;
  delete b.stg;
}
function dieSize(x) {
  var u = x.u,
    r = x.r || 1,
    sz = [];
  if (u.dice && u.dice.length) sz = u.dice.slice();
  else {
    var d = def(u.def),
      m = ((d && d.dmg) || "").match(/d(\d+)/g) || [];
    sz = m.map(function (t) {
      return +t.slice(1);
    });
  }
  var top = sz.length ? Math.max.apply(null, sz) : 6;
  if (r <= top) return top;
  var st = [6, 8, 10, 12, 20];
  for (var i = 0; i < st.length; i++) if (st[i] >= r) return st[i];
  return r;
}
function fightRound0(b, auto) {
  b.snap = snapBattle(b);
  var oc = CTX;
  CTX = b;
  b.log.push("\u2014 Round " + (b.round + 1) + " (hit on " + RULES.hit + "+) \u2014");
  var part = inB(b).slice(),
    fs = inB(b).filter(function (u) {
      return fstrike(u, b);
    }),
    ids = {};
  fs.forEach(function (u) {
    ids[u.id] = 1;
  });
  var rwz = remoteWiz(b);
  rwz.forEach(function (w) {
    w.wzT = G.turn;
    b.log.push(F[w.owner].name + "’s Wizard strikes from " + cells[w.at].name + ".");
  });
  b.rs = {
    st: 1,
    auto: !!auto,
    part: part.map(function (u) {
      return u.id;
    }),
    fs: ids,
    q: null,
  };
  if (fs.length || rwz.length) b.rs.q = mkQ(b, "First strike", rollSet(b, fs.concat(rwz)));
  CTX = oc;
  roundGo(b);
}
function mkQ(b, label, rolls, only) {
  var qrx = [];
  rolls.forEach(function (x) {
    if (x && x.u && qrx.length < 40)
      qrx.push({ ao: x.u.owner, ad: x.u.def, v: x.v, hit: !!x.hit, s: dieSize(x), rwf: x.rwf ? 1 : 0 });
  });
  if (b.rx) b.rx = b.rx.concat(qrx);
  if (b.stg) {
    var st = { lab: label, rnd: b.round + 1, r: qrx, h: [] };
    abFlush(b, st);
    b.stg.push(st);
    b.hx = st.h;
  }
  return {
    label: label,
    only: only || 0,
    i: 0,
    j: 0,
    n: null,
    pick: null,
    res: { kill: [], cap: [] },
    rx: qrx,
    rolls: rolls.map(function (x) {
      return { id: x.u.id, uc: JSON.parse(JSON.stringify(x.u)), r: x.r, v: x.v, hit: !!x.hit, o: x.o };
    }),
  };
}
function qX(e) {
  var u = null;
  for (var i = 0; i < G.units.length; i++)
    if (G.units[i].id === e.id) {
      u = G.units[i];
      break;
    }
  return { u: u || e.uc, r: e.r, v: e.v, hit: e.hit, o: e.o };
}
function hitMult(b, x) {
  var n = 1;
  if (kw(x.u, "powerful attack")) n *= 2;
  if (kw(x.u, "blind rage") && x.v >= 15) n *= 2;
  if (kw(x.u, "immovable object") && !b.att[x.u.owner]) n *= 2;
  if (kw(x.u, "draconic wrath") && b.round % 2 === 1) n *= 2;
  if (tType(x.u) === "fighter" && x.v >= 10 && tU(x.u, "fcrit")) n *= 2;
  if (tType(x.u) === "dragon" && x.v >= 11 && tU(x.u, "dcrit")) n *= 2;
  return n;
}
function okGroups(ok) {
  var g = [],
    seen = {};
  ok.forEach(function (u) {
    var k = u.owner + "|" + u.def;
    if (!seen[k]) {
      seen[k] = 1;
      g.push({ o: u.owner, d: u.def });
    }
  });
  return g;
}
function qRun(b) {
  var S = b.rs,
    Q = S.q;
  while (Q.i < Q.rolls.length) {
    var x = qX(Q.rolls[Q.i]);
    if (!x.hit) {
      Q.i++;
      Q.j = 0;
      Q.n = null;
      continue;
    }
    if (Q.n === null) Q.n = hitMult(b, x);
    if (Q.j >= Q.n) {
      Q.i++;
      Q.j = 0;
      Q.n = null;
      continue;
    }
    var t = null,
      akey = x.u.owner + "|" + x.u.def;
    Q.lock = Q.lock || {};
    if (Q.pick !== null) {
      var pid = Q.pick;
      Q.pick = null;
      Q.pk1 = true;
      t =
        G.units.filter(function (u) {
          return u.id === pid && !u.dead && u.hp > 0;
        })[0] || null;
      /* one pick covers every hit of this stack: they all go to the chosen enemy stack, one unit after another, until it is gone
         (a single guardian is told apart by unit, so that lock stays on the unit) */
      if (t) {
        if (t.def === "guardian" || t.dice) Q.lock[akey] = t.id;
        else {
          Q.lockG = Q.lockG || {};
          Q.lockG[akey] = { o: t.owner, d: t.def };
        }
      }
    } else if (Q.lockG && Q.lockG[akey]) {
      var lg = Q.lockG[akey],
        cand = okT(b, x.u, Q.only, false, x.v).filter(function (u) {
          return u.owner === lg.o && u.def === lg.d;
        });
      if (cand.length) {
        cand.sort(function (a, c) {
          return a.hp - c.hp;
        });
        t = cand[0];
        Q.pk1 = true;
      } else delete Q.lockG[akey];
    } else if (Q.lock[akey] !== undefined) {
      var lid = Q.lock[akey],
        lt = G.units.filter(function (u) {
          return u.id === lid && !u.dead && u.hp > 0;
        })[0];
      if (lt && okT(b, x.u, Q.only, false, x.v).indexOf(lt) >= 0) {
        t = lt;
        Q.pk1 = true;
      } else delete Q.lock[akey];
    }
    if (!t) {
      var ok = okT(b, x.u, Q.only, false, x.v);
      if (!ok.length) {
        Q.i++;
        Q.j = 0;
        Q.n = null;
        continue;
      }
      var gr = okGroups(ok);
      if (!S.auto && !noSeat(x.u.owner) && gr.length > 1 && !isOff(x.u.owner) && !isBot(x.u.owner)) {
        b.pk = { o: x.u.owner, ad: x.u.def, opts: gr };
        return false;
      }
      t = pick1(b, x.u, Q.only, false, x.v);
    }
    Q.j++;
    if (x.v < RULES.hit + 1 && ((b.evade && b.evade[t.owner]) || kw(t, "tough"))) continue;
    var base = kw(x.u, "slashing winds") ? 2 : 1,
      res = Q.res,
      only = Q.only;
    var nh0 = CTX && CTX.hx ? CTX.hx.length : 0;
    dealHit(x, t, res, base);
    /* a hit whose target a player chose is marked, so the arena never merges it with the automatic ones */
    if (Q.pk1 && CTX && CTX.hx && CTX.hx.length > nh0) CTX.hx[nh0].pk = 1;
    Q.pk1 = false;
    if (kw(x.u, "draconic breath") && !t.dice && lvlB(t, b) === 1) {
      var t2 = pick1(b, x.u, only, true, x.v);
      if (t2 && t2 !== t) dealHit(x, t2, res, 1);
    }
    if (kw(x.u, "the warwolf") && !t.dice) {
      var L = lvlB(t, b),
        seen = {};
      seen[t.def] = 1;
      inB(b)
        .filter(function (u) {
          return foe(u.owner, x.u.owner) && (!only || u.owner === only) && u.hp > 0 && !u.dice && lvlB(u, b) === L;
        })
        .forEach(function (u) {
          if (!seen[u.def]) {
            seen[u.def] = 1;
            dealHit(x, u, res, base);
          }
        });
    }
  }
  return true;
}
function roundGo(b) {
  var S = b.rs;
  if (!S) return true;
  var oc = CTX;
  CTX = b;
  try {
    for (;;) {
      if (S.q) {
        if (!qRun(b)) return false;
        rep(b, S.q.label, S.q.rolls.map(qX), S.q.res);
        var lw = G.units.filter(function (u) {
          return (
            u.dead && !u.lsp && !u.ph && !u.dice && u.at === b.at && baseId(u) === "wizard" && tU(u, "wizadj")
          );
        });
        lw.forEach(function (u) {
          u.lsp = 1;
          b.log.push(F[u.owner].name + "’s dying Wizard hurls a Deathcurse.");
        });
        purge();
        S.q = null;
        if (
          lw.length &&
          inB(b).some(function (x) {
            return lw.some(function (w) {
              return foe(x.owner, w.owner);
            });
          })
        )
          S.q = mkQ(b, "Deathcurse", rollSet(b, lw));
        continue;
      }
      if (S.st === 1) {
        S.st = 2;
        var cs = inB(b).filter(function (u) {
            return !S.fs[u.id];
          }),
          as = assistRolls(b);
        if (cs.length || as.length) S.q = mkQ(b, "Combat", rollSet(b, cs).concat(as));
        continue;
      }
      var part = G.units.filter(function (u) {
        return S.part.indexOf(u.id) >= 0;
      });
      delete b.rs;
      delete b.pk;
      b.mods = [];
      b.pre = {};
      b.flk = {};
      b.pow = {};
      b.evade = {};
      b.fav = Object.assign({}, b.efav || {});
      b.unl = {};
      tickTransforms(part);
      b.round++;
      b.xr = G.turn;
      settle(b);
      return true;
    }
  } finally {
    CTX = oc;
  }
}
function pickHit(b, o, d, pu) {
  var S = b.rs,
    Q = S && S.q;
  if (!Q || !b.pk) return "There\u2019s no hit waiting for a target.";
  var oc = CTX;
  CTX = b;
  try {
    var x = qX(Q.rolls[Q.i]),
      ok = okT(b, x.u, Q.only, false, x.v).filter(function (u) {
        return u.owner === o && u.def === d;
      });
    if (!ok.length) return "That unit can\u2019t be hit by this attack.";
    ok.sort(function (a, c) {
      if (a.dice && c.dice) return Math.min.apply(null, a.dice) - Math.min.apply(null, c.dice);
      return a.hp - c.hp;
    });
    var want = ok.filter(function (u) {
      return u.id === pu;
    })[0];
    Q.pick = (want || ok[0]).id;
  } finally {
    CTX = oc;
  }
  delete b.pk;
  bSeg(b, function () {
    roundGo(b);
  });
  return "";
}
function runAmok() {
  G.units.forEach(function (u) {
    if (!u.amok || u.dead) return;
    u.amok = false;
    var fly = kw(u, "flying"),
      sea = isSeaU(u);
    var opts = cells[u.at].nb.filter(function (w) {
      var z = cells[w];
      if (z.dungeon) return false;
      if (!fly && sea !== z.sea) return false;
      return G.units.some(function (x) {
        return x.at === w && foe(x.owner, u.owner) && !x.dead;
      });
    });
    if (!opts.length) return;
    var w = opts[0],
      so = cells[w].owner;
    G.mvseq = (G.mvseq || 0) + 1;
    u.mv = { s: G.mvseq, r: [u.at, w], tp: 0 };
    carriedBy(u.id).forEach(function (c) {
      c.mv = u.mv;
      c.at = w;
      c.moved = true;
    });
    u.on = 0;
    u.at = w;
    u.moved = true;
    log(F[u.owner].name + "\u2019s " + def(u.def).name + " runs amok into " + cells[w].name + ".");
  });
}
function movers(b, o) {
  return inB(b).filter(function (u) {
    return u.owner === o && chMove(u) > 0;
  });
}
function retreatOptions(b, o) {
  var mv = movers(b, o);
  if (!mv.length) return [];
  return cells[b.at].nb.filter(function (w) {
    var c = cells[w];
    if (
      c.dungeon ||
      G.units.some(function (u) {
        return u.at === w && foe(u.owner, o);
      })
    )
      return false;
    if (!(ownC(c, o) || c.owner === 0 || allied(c.owner, o))) return false;
    return mv.every(function (u) {
      return kw(u, "flying") || isSeaU(u) === c.sea;
    });
  });
}
function doRetreat(b, o, dest) {
  var mv = movers(b, o),
    en = inB(b).filter(function (u) {
      return foe(u.owner, o);
    });
  var f1 = Math.max.apply(
      null,
      mv.map(function (u) {
        return chMove(u);
      }),
    ),
    f2 = Math.max.apply(
      null,
      en.map(function (u) {
        return chMove(u);
      }),
    );
  var gu = en.filter(function (u) {
    return u.dice;
  });
  if (gu.length) {
    f2 =
      1 +
      Math.floor(
        Math.random() *
          Math.min.apply(
            null,
            gu.map(function (u) {
              return Math.min.apply(null, u.dice);
            }),
          ),
      );
    b.log.push("Guardians add their lowest die (" + f2 + ") to the retreat roll.");
  }
  if (
    mv.some(function (u) {
      return kw(u, "the raider");
    })
  ) {
    f1 += 5;
    b.log.push("The Raider adds +5 to the retreat roll.");
  }
  var r1 = 1 + Math.floor(Math.random() * 20),
    r2 = 1 + Math.floor(Math.random() * 20);
  b.log.push(F[o].name + " tries to retreat: d20 " + r1 + "+" + f1 + " against " + r2 + "+" + f2 + ".");
  var rrx = (G.fx && G.fx.rr && G.fx.rr[o]) || (G.bs && typeof trophyHas === "function" && trophyHas(o, "illusion")) || (typeof bfxGrass === "function" && bfxGrass(b));
  var rtDice = { r1: r1, f1: f1, r2: r2, f2: f2 },
    rtEn = [];
  en.forEach(function (u) {
    if (rtEn.indexOf(u.owner) < 0) rtEn.push(u.owner);
  });
  if (rrx) {
    if (G.fx && G.fx.rr && G.fx.rr[o]) {
      G.fx.rr[o] = false;
      b.log.push(F[o].name + " uses Rapid Retreat: the retreat automatically succeeds.");
    } else if (G.bs && typeof trophyHas === "function" && trophyHas(o, "illusion"))
      b.log.push(F[o].name + "’s Cracked Mirror: the retreat automatically succeeds.");
    else b.log.push("The Grassland lets " + F[o].name + " retreat without a roll.");
  }
  var CAUGHT = 0,
    go = function () {
      G.rtroll = {
        t: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        o: o,
        from: b.at,
        to: dest,
        n: mv.length,
        r1: rtDice.r1,
        f1: rtDice.f1,
        r2: rtDice.r2,
        f2: rtDice.f2,
        gd: gu.length ? 1 : 0,
        rr: rrx ? 1 : 0,
        caught: CAUGHT ? 1 : 0,
        eo: rtEn,
      };
      b.rtd = { o: o, to: dest, n: mv.length };
      if (!CAUGHT)
        G.rtann = {
          t: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
          o: o,
          from: b.at,
          to: dest,
          n: mv.length,
          rr: rrx ? 1 : 0,
          r: rrx ? null : [r1 + f1, r2 + f2],
        };
      G.mvseq = (G.mvseq || 0) + 1;
      var rmv = { s: G.mvseq, r: [b.at, dest], tp: 0 };
      if (rrx) rmv.spd = 1;
      if (CAUGHT) rmv.rt = 1;
      mv.forEach(function (u) {
        u.mv = rmv;
        u.at = dest;
        carriedBy(u.id).forEach(function (c) {
          c.mv = rmv;
          c.at = dest;
        });
      });
      if (mv.length)
        b.log.push(
          F[o].name +
            " retreats " +
            mv.length +
            (mv.length === 1 ? " unit" : " units") +
            " to " +
            cells[dest].name +
            ".",
        );
    };
  if (!rrx && r1 + f1 < r2 + f2) {
    b.log.push("The retreat is caught. The enemy gets a free attack.");
    b.snap = snapBattle(b);
    bSeg(b, function () {
      CAUGHT = 1;
      var oc = CTX;
      CTX = b;
      try {
        var st = { lab: "Retreat caught — free attack", rnd: b.round + 1, r: [], h: [] };
        b.stg.push(st);
        b.hx = st.h;
        var fr = rollSet(b, en),
          kr = applyHits(b, fr, o);
        st.r = b.rx.slice();
        rep(b, "Free attack", fr, kr);
        purge();
        mv = mv.filter(function (u) {
          return !u.dead;
        });
        go();
      } finally {
        CTX = oc;
      }
    });
    if (b.anim) b.anim.rt = dest;
  } else go();
  settle(b);
}
function autoAll() {
  (G.battles || []).forEach(function (b) {
    var n = 0,
      acc = [],
      gg = [];
    while (!xDone(b) && n++ < 40) {
      fightRound(b, true);
      if (b.anim) {
        (b.anim.st || []).forEach(function (x) {
          acc.push(x);
        });
        gg = gg.concat(b.anim.g || []);
      }
    }
    if (n > 1 && b.anim) {
      var all = [];
      acc.forEach(function (x) {
        all = all.concat(x.h);
      });
      b.anim = { n: b.anim.n, h: all.slice(0, 60), r: [], g: gg.slice(0, 80), nf: 0, st: acc.slice(-24) };
    }
  });
  render();
  save();
}
function mk(t, tx, cls) {
  var e = document.createElement(t);
  if (tx != null) e.textContent = tx;
  if (cls) e.className = cls;
  return e;
}
function legalDist(u, target, maxd) {
  var d = def(u.def);
  if (!d || (cells[target].dungeon && (!kw(u, "hero") || dClosed(target)))) return null;
  var fly = kw(u, "flying"),
    sea = isSeaU(u),
    dist = {},
    q = [u.at];
  dist[u.at] = 0;
  for (var i = 0; i < q.length; i++) {
    var c = q[i];
    if (dist[c] >= maxd) continue;
    if (
      c !== u.at &&
      !fly &&
      G.units.some(function (x) {
        return x.at === c && x.owner !== u.owner && !x.dead;
      })
    )
      continue;
    sMvNb(c, u.owner).forEach(function (w) {
      if (dist[w] !== undefined) return;
      if (!fly && sea !== cells[w].sea) return;
      if (cells[w].dungeon && w !== target) return;
      dist[w] = dist[c] + 1;
      q.push(w);
    });
  }
  return dist[target] === undefined ? null : dist[target];
}
function genAt(u) {
  /* the old General (Alert and reinforcing from 4 spaces) no longer exists; kept so older callers still work */
  return false;
}
function reinfOptions(b, o) {
  var out = {},
    busy = {};
  (G.battles || []).forEach(function (x) {
    if (!x.done) busy[x.at] = 1;
  });
  function put(u, e) {
    (out[u.at] = out[u.at] || []).push(e);
  }
  G.units.forEach(function (u) {
    if (u.owner !== o || u.at === b.at || u.on || u.dead || u.cd || busy[u.at] || hasSt(u,"Bribed")) return;
    if (b.pend && b.pend[u.id]) return;
    if ((b.remote && b.remote[u.id] !== undefined) || (b.assist && b.assist[u.id] !== undefined)) return;
    var d = def(u.def);
    if (!d) return;
    if (adj(u.at, b.at)) {
      if (kw(u, "bastion")) {
        put(u, { u: u, remote: true });
        return;
      }
      if (mgOn(u) && u.mg.at === b.at && !cells[b.at].sea) {
        put(u, { u: u, remote: true });
        return;
      }
    }
    if (kw(u, "the juggernaut") && jugMode(u) === "art" && (adj(u.at, b.at) || cells[u.at].nb.some(function (n) { return adj(n, b.at); }))) {
      put(u, { u: u, remote: true });
      return;
    }
    if (d.move < 1 || isCastle(u)) return;
    if (!isSeaU(u) && !cells[b.at].sea && conLinked(u.at, b.at, o)) {
      put(u, { u: u, alert: false });
      return;
    }
    var g = genAt(u),
      al = kw(u, "alert") || g || u.alertT === G.turn,
      dd = legalDist(u, b.at, al ? (g ? 4 : d.move) : 1);
    if (dd === null) return;
    put(u, { u: u, alert: al });
  });
  return out;
}
var RTSEL = null;
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && RTSEL) rtCancel();
});
var RTCAM = null;
function rtCancel() {
  RTSEL = null;
  render();
  if (!ABUSY && !AQ.length) {
    if (RTCAM) camTo(RTCAM, 650);
    else camHome();
  }
  RTCAM = null;
}
function rtOpts() {
  if (!RTSEL || !G) return null;
  var b = bAt(RTSEL.at);
  if (!b || b.done || !b.round) {
    RTSEL = null;
    return null;
  }
  var o = retreatOptions(b, RTSEL.o);
  if (!o.length) {
    RTSEL = null;
    return null;
  }
  return o;
}
function rtStart(b, o) {
  RSEL = null;
  RTCAM = CAM.vb.slice();
  RTSEL = { at: b.at, o: o };
  upOpen = false;
  var up = document.getElementById("upop");
  if (up) up.hidden = true;
  camBattle(b.at);
  render();
}
function rtPick(n) {
  var op = rtOpts();
  if (!op || op.indexOf(n) < 0) return false;
  var r = RTSEL;
  RTSEL = null;
  RTCAM = null;
  var e = perform({ a: "retreat", as: r.o, at: r.at, dest: n });
  if (e) {
    bmsg = e;
    logs.unshift("⚠ " + e);
  }
  render();
  setTimeout(function () {
    if (!ABUSY && !AQ.length && !RTSEL && !RSEL) afterAnims(r.at);
  }, 250);
  return true;
}
function rtBar() {
  var bar = document.getElementById("rtbar");
  if (!bar) {
    bar = document.createElement("div");
    bar.id = "rtbar";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Choose where to retreat");
    document.body.appendChild(bar);
  }
  var op = rtOpts();
  if (!op) {
    bar.hidden = true;
    return;
  }
  bar.innerHTML = "";
  bar.appendChild(
    mk(
      "span",
      "Click a highlighted space to retreat " + F[RTSEL.o].name + " from " + cells[RTSEL.at].name + ".",
      "rft",
    ),
  );
  try {
    var rg = G.units.filter(function (u) {
      return u.at === RTSEL.at && u.owner === RTSEL.o && !u.dead && !u.cd && !u.on && !hidU(u);
    });
    if (rg.length) bar.appendChild(mk("span", "Retreating: " + unitGroupLine(rg, acting), "rfl"));
  } catch (e) {}
  var cn = mk("button", "Cancel");
  cn.type = "button";
  cn.addEventListener("click", function () {
    rtCancel();
  });
  bar.appendChild(cn);
  bar.hidden = false;
}
function rtDraw(ov) {
  var svgE = document.getElementById("map"),
    old = document.getElementById("rtlbl");
  if (old) old.remove();
  var op = rtOpts();
  if (!op || !svgE) return;
  var col = F[RTSEL.o].c,
    g = el("g", { id: "rtlbl", style: "pointer-events:none" }, svgE);
  op.forEach(function (n) {
    var c = cells[n];
    el(
      "path",
      {
        d: c.d,
        class: "rtopt",
        style:
          "fill:" + col + ";fill-opacity:.25;stroke:#fff6c8;stroke-width:3;stroke-dasharray:8 6;stroke-linejoin:round",
      },
      g,
    );
  });
  op.forEach(function (n) {
    var c = cells[n],
      t = el(
        "text",
        {
          x: c.p[0],
          y: c.p[1] - 20,
          "text-anchor": "middle",
          style: "font:700 11px system-ui,sans-serif;fill:#fff6c8;stroke:#1a1206;stroke-width:3px;paint-order:stroke",
        },
        g,
      );
    t.textContent = "↩ " + c.name;
  });
}
var RSEL = null;
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && RSEL) rfCancel();
});
function rfOpts() {
  if (!RSEL || !G) return null;
  var b = bAt(RSEL.at);
  if (!b || b.done || (PH[G.ph] !== "Combat" && !sbFree())) {
    RSEL = null;
    return null;
  }
  return reinfOptions(b, RSEL.o);
}
function rfStart(b, o) {
  var op = reinfOptions(b, o),
    ks = Object.keys(op);
  if (!ks.length) return;
  RTSEL = null;
  RSEL = { at: b.at, o: o, pick: {} };
  upOpen = false;
  var up = document.getElementById("upop");
  if (up) up.hidden = true;
  var xs = [cells[b.at].p[0]],
    ys = [cells[b.at].p[1]];
  ks.forEach(function (k) {
    xs.push(cells[k].p[0]);
    ys.push(cells[k].p[1]);
  });
  var x0 = Math.min.apply(null, xs) - 80,
    x1 = Math.max.apply(null, xs) + 80,
    y0 = Math.min.apply(null, ys) - 80,
    y1 = Math.max.apply(null, ys) + 80,
    w = Math.max(x1 - x0, 360),
    h = Math.max(y1 - y0, (360 * H) / W);
  if (w / h > W / H) h = (w * H) / W;
  else w = (h * W) / H;
  w = Math.min(w, W);
  h = Math.min(h, H);
  var cx = (x0 + x1) / 2,
    cy = (y0 + y1) / 2;
  camTo([Math.max(0, Math.min(W - w, cx - w / 2)), Math.max(0, Math.min(H - h, cy - h / 2)), w, h], 650);
  render();
}
function rfGroupIds(at, o, d) {
  var op = rfOpts();
  if (!op || !op[at] || o !== RSEL.o) return [];
  return op[at]
    .filter(function (e) {
      return e.u.def === d;
    })
    .map(function (e) {
      return e.u.id;
    });
}
function rfToggle(ids) {
  var all = ids.every(function (id) {
    return RSEL.pick[id];
  });
  ids.forEach(function (id) {
    if (all) delete RSEL.pick[id];
    else RSEL.pick[id] = 1;
  });
  render();
}
function rfCancel() {
  var at = RSEL && RSEL.at;
  RSEL = null;
  if (at !== undefined && at !== null) camBattle(at);
  render();
}
function rfSend() {
  if (!RSEL) return;
  var ids = Object.keys(RSEL.pick).map(Number);
  if (!ids.length) return;
  var at = RSEL.at,
    o = RSEL.o;
  RSEL = null;
  camBattle(at);
  var e = perform({ a: "join", as: o, at: at, uids: ids });
  if (e) {
    bmsg = e;
    logs.unshift("⚠ " + e);
  }
  render();
}
function rfBar() {
  var bar = document.getElementById("rfbar");
  if (!bar) {
    bar = document.createElement("div");
    bar.id = "rfbar";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Choose reinforcements");
    document.body.appendChild(bar);
  }
  var op = rfOpts();
  if (!op) {
    bar.hidden = true;
    return;
  }
  var n = Object.keys(RSEL.pick).length,
    tot = 0;
  Object.keys(op).forEach(function (k) {
    tot += op[k].length;
  });
  bar.innerHTML = "";
  bar.appendChild(
    mk("span", "Click " + F[RSEL.o].name + "’s glowing units to send them into " + cells[RSEL.at].name + ".", "rft"),
  );
  var all = mk("button", n === tot ? "Clear" : "Select all");
  all.type = "button";
  all.addEventListener("click", function () {
    if (n === tot) RSEL.pick = {};
    else
      Object.keys(op).forEach(function (k) {
        op[k].forEach(function (e) {
          RSEL.pick[e.u.id] = 1;
        });
      });
    render();
  });
  var go = mk("button", n ? "Send " + n + (n === 1 ? " unit" : " units") : "Pick units", "pri");
  go.type = "button";
  go.disabled = !n;
  go.addEventListener("click", rfSend);
  var cn = mk("button", "Cancel");
  cn.type = "button";
  cn.addEventListener("click", rfCancel);
  var r = mk("div", null, "row");
  r.appendChild(all);
  r.appendChild(go);
  r.appendChild(cn);
  bar.appendChild(r);
  bar.hidden = false;
}

function joinFrom(b, o, list) {
  var srcs = [];
  list.forEach(function (e) {
    var nm = cells[e.u.at].name;
    if (srcs.indexOf(nm) < 0) srcs.push(nm);
  });
  var from = srcs.length > 2 ? srcs.slice(0, -1).join(", ") + " and " + srcs[srcs.length - 1] : srcs.join(" and ");
  var mvs = {};
  list.forEach(function (e) {
    var u = e.u;
    if (e.remote) {
      b.remote[u.id] = b.round + 1;
      return;
    }
    if (e.assist) {
      b.assist[u.id] = b.round + 1;
      return;
    }
    var src = u.at;
    if (!e.alert) {
      /* a unit that has to wait does not enter the battle yet: it stops on a space next to it (see joinPending) */
      var stage = stagingFor(u, b);
      (b.pend = b.pend || {})[u.id] = { round: b.round + 1, from: src };
      u.wait = b.round + 1;
      u.moved = true;
      if (stage !== src) {
        var sk = src + ">" + stage;
        if (!mvs[sk]) {
          G.mvseq = (G.mvseq || 0) + 1;
          mvs[sk] = { s: G.mvseq, r: [src, stage], tp: 0, rf: 1 };
        }
        u.mv = mvs[sk];
        u.at = stage;
        carriedBy(u.id).forEach(function (c) {
          c.at = stage;
          c.mv = mvs[sk];
        });
      }
      return;
    }
    if (!mvs[src]) {
      G.mvseq = (G.mvseq || 0) + 1;
      mvs[src] = { s: G.mvseq, r: [src, b.at], tp: 0, rf: 1 };
    }
    u.mv = mvs[src];
    u.at = b.at;
    u.moved = true;
    u.wait = 0;
    carriedBy(u.id).forEach(function (c) {
      c.at = b.at;
      c.mv = mvs[src];
    });
  });
  b.log.push(
    F[o].name +
      " calls in " +
      list.length +
      (list.length === 1 ? " unit" : " units") +
      " from " +
      from +
      (list.every(function (e) {
        return e.alert;
      })
        ? " (Alert: they fight at once)."
        : " (they stop next to the battle and join after one combat round)."),
  );
  b.sides = sidesOf(b);
}
function ctl(o) {
  return NET.role === "guest" ? o === NET.seat : localOK(o);
}
/* the Battles card is gone: battle buttons live in the small round-over popup (rwUI) and the swords icons.
   This just keeps the Game-tab badge showing how many battles are open. */
function renderBattles() {
  var inC =
    PH[G.ph] === "Combat" ||
    !!(
      sbFree() &&
      (G.battles || []).some(function (b) {
        return !b.done;
      })
    );
  if (!inC) {
    badge(0);
    return;
  }
  badge(
    (G.battles || []).filter(function (b) {
      return (
        !b.done && !(b.sides.indexOf(acting) < 0 && (fogged(b.at) || (G.hideUnits && losVisFor(acting)[b.at] === undefined)))
      );
    }).length,
  );
}

var UI = { screen: "game" },
  PAL = [
    { n: "Red", c: "#ff5a4a", h: "#b33f34" },
    { n: "Blue", c: "#4a7dff", h: "#3057b3" },
    { n: "Yellow", c: "#e8f53a", h: "#98a51c" },
    { n: "Green", c: "#4fd45e", h: "#3b9a47" },
    { n: "Orange", c: "#ff9a3c", h: "#b86a1f" },
    { n: "Purple", c: "#b06bff", h: "#7c4cb3" },
    { n: "Pink", c: "#ff8ec7", h: "#b3558a" },
    { n: "Light blue", c: "#7fd8ff", h: "#4a9cc0" },
    { n: "Black", c: "#2a2a30", h: "#17171b", x: 1 },
    { n: "Grey", c: "#7a7a80", h: "#4e4e53", x: 1 },
    { n: "White", c: "#f2f2f2", h: "#b5b5b5" },
  ],
  DEFC = [0, 1, 0, 3, 5, 4, 2, 7, 6],
  FC = [0, 1, 0, 3, 5, 4, 2, 7, 6],
  DEFN = ["", "Crown of Valen", "Iron Legion", "Wild Court", "Ashen Host", "Sunspire Dominion", "Tidewatch League", "Ember Throne", "Moonveil Order"],
  LOBW = null;
function $g(i) {
  return document.getElementById(i);
}
function facArr() {
  return [null].concat(seatKs()).map(function (k) {
    return k ? { n: F[k].name, ci: FC[k], dk: (PAL[FC[k]] && PAL[FC[k]].dk) || undefined } : null;
  });
}
/* which swatch a saved kingdom colour is now: by its deck (the order of the decks can differ), else by its number */
function facCi(f) {
  if (f && f.dk) for (var i = 0; i < PAL.length; i++) if (PAL[i].dk === f.dk) return i;
  return f ? f.ci : -1;
}
function applyFac(a) {
  if (!a) return;
  a = a.map(function (f) {
    return f ? { n: f.n, ci: facCi(f) } : null;
  });
  /* the real colours are part of it: the same numbers mean other colours once the deck colours have loaded */
  var sig = JSON.stringify(
    a.map(function (f) {
      return f && [f.n, f.ci, PAL[f.ci] && PAL[f.ci].c];
    }),
  );
  if (applyFac.sig === sig) return;
  applyFac.sig = sig;
  for (var k = 1; k <= MAXP; k++) {
    var f = a[k];
    if (!f || !PAL[f.ci]) continue;
    F[k].name = String(f.n || DEFN[k]).slice(0, 24);
    FC[k] = f.ci;
    document.documentElement.style.setProperty("--c" + k, PAL[f.ci].c);
    if (TER["home" + k]) {
      TER["home" + k].c = PAL[f.ci].h;
      TER["home" + k].l = F[k].name + " Heartland";
    }
  }
  Array.prototype.forEach.call(document.querySelectorAll("#pick button[data-f]"), function (b) {
    var q = +b.dataset.f;
    if (isSeat(q) && b.lastChild) b.lastChild.textContent = F[q].name;
  });
  if (cells.length)
    try {
      draw();
    } catch (e) {}
}
function showScreen(n) {
  UI.screen = n;
  if (n !== "game")
    ["pickbar", "cpprompt"].forEach(function (x) {
      var e = document.getElementById(x);
      if (e) e.remove();
    });
  try {
    INTRO.live = n === "game";
  } catch (e) {}
  $g("menu").hidden = n !== "menu";
  $g("lobby").hidden = n !== "lobby";
  if (n === "lobby") renderLobby();
  if (n === "menu") {
    var c = $g("m-name");
    if (c && !c.value) c.value = $g("net-name").value === "Player" ? "" : $g("net-name").value;
  }
}
function defaultLobby() {
  var c = [null];
  for (var k = 1; k <= MAXP; k++) c.push({ kn: DEFN[k], col: DEFC[k], dk: "", rd: false, off: k > 4 });
  return {
    cfg: c,
    mt: "random",
    ms: "m",
    set: { elites: true, milestone: true, bigboss: false, depths: true, cu1: true, cu4: true, fog: false, fogu: false, nocards: false, expand: false, w_cap: true, army: { fighter: 2 } },
  };
}
function myName() {
  var v = NET.role === "host" ? NET.name : ($g("m-name") && $g("m-name").value) || "";
  v = String(v || "")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, 24);
  return v && v !== "Player" ? v : "";
}
function enterLobby() {
  fresh();
  NET.lobby = defaultLobby();
  var nm = myName();
  if (nm) {
    NET.lobby.cfg[1].kn = nm;
    NET.lobby.cfg[1].knm = true;
  }
  showScreen("lobby");
}
function canEdit(k) {
  return NET.role === "solo" || (NET.role === "host" && !seatTaken(k)) || (NET.role === "guest" && k === NET.seat);
}
function setCfg(seat, p) {
  var L = NET.lobby;
  if (!L || !L.cfg[seat]) return "No lobby.";
  var c = L.cfg[seat];
  if (p.kn !== undefined) {
    var v = String(p.kn).replace(/[<>]/g, "").trim().slice(0, 24);
    /* a typed name stays; an empty one follows the deck again (998-deck-defaults.js) */
    c.knm = !!v;
    if (v) c.kn = v;
    else ddLook(L, seat);
  }
  if (p.col !== undefined) {
    var ci = +p.col;
    if (!PAL[ci] || PAL[ci].x) return "Bad colour.";
    for (var k = 1; k <= MAXP; k++) if (k !== seat && !L.cfg[k].off && L.cfg[k].col === ci) return "That colour is taken.";
    c.col = ci;
    c.colm = true;
  }
  if (p.dk !== undefined) {
    var d = String(p.dk);
    if (d && !deckById(d)) return "Unknown deck.";
    c.dk = d;
    ddLook(L, seat);
  }
  if (p.rd !== undefined) c.rd = !!p.rd;
  if (p.off !== undefined) {
    if (seat < 2 || seatTaken(seat) || NET.role === "guest") return "Only open seats can be removed.";
    var nv = !!p.off;
    if (!nv && crMapOn() && lobOn() >= lobCap()) return CRFULL;
    if (!nv && lobOn() >= lobCap()) return "This map size allows up to " + lobCap() + " players. Pick a bigger map to add more.";
    if (nv) {
      var left = 0;
      for (var q2 = 1; q2 <= MAXP; q2++) if (q2 !== seat && !L.cfg[q2].off) left++;
      if (left < 2 && !(L.set && L.set.cr)) return "At least two kingdoms must play.";
    }
    c.off = nv;
    if (!nv) {
      var clash = function (ci) {
        for (var q3 = 1; q3 <= MAXP; q3++) if (q3 !== seat && !L.cfg[q3].off && L.cfg[q3].col === ci) return true;
        return false;
      };
      if (clash(c.col)) {
        for (var ci2 = 0; ci2 < PAL.length; ci2++)
          if (!PAL[ci2].x && !clash(ci2)) {
            c.col = ci2;
            break;
          }
      }
    }
    if (NET.lobby && NET.role !== "guest") fresh(S, MT);
  }
  render();
  broadcast();
  return "";
}
function lobbyEdit(seat, p) {
  if (!canEdit(seat)) return;
  if (NET.role === "guest") {
    if (NET.conn && NET.conn.open) NET.conn.send({ t: "cfg", p: p });
  } else {
    var e = setCfg(seat, p);
    if (e) {
      renderLobby();
      $g("l-status").textContent = e;
    }
  }
}
function buildLobbyDom() {
  var box = $g("l-seats");
  box.innerHTML = "";
  LOBW = [null];
  for (var k = 1; k <= MAXP; k++)
    (function (k) {
      var d = document.createElement("section");
      d.className = "sc";
      d.setAttribute("aria-label", "Seat " + k);
      var who = document.createElement("div");
      who.className = "who";
      d.appendChild(who);
      var l1 = document.createElement("label");
      l1.appendChild(document.createTextNode("Kingdom name"));
      var kn = document.createElement("input");
      kn.type = "text";
      kn.maxLength = 24;
      kn.autocomplete = "off";
      l1.appendChild(kn);
      d.appendChild(l1);
      kn.addEventListener("change", function () {
        lobbyEdit(k, { kn: kn.value });
      });
      var l2 = document.createElement("div");
      l2.appendChild(Object.assign(document.createElement("div"), { textContent: "Colour", className: "hint2" }));
      var sw = document.createElement("div");
      sw.className = "swr";
      l2.appendChild(sw);
      d.appendChild(l2);
      var btns = PAL.map(function (pc, i) {
        var b = document.createElement("button");
        b.type = "button";
        b.style.background = pc.c;
        if (pc.x) b.style.display = "none";
        b.title = pc.n;
        b.setAttribute("aria-label", pc.n);
        b.addEventListener("click", function () {
          lobbyEdit(k, { col: i });
        });
        sw.appendChild(b);
        return b;
      });
      var l3 = document.createElement("label");
      l3.appendChild(document.createTextNode("Event deck"));
      var dk = document.createElement("select");
      l3.appendChild(dk);
      d.appendChild(l3);
      dk.addEventListener("change", function () {
        lobbyEdit(k, { dk: dk.value });
      });
      var dd = document.createElement("div");
      dd.className = "ddesc";
      d.appendChild(dd);
      var vb = document.createElement("button");
      vb.type = "button";
      vb.className = "vbtn";
      vb.textContent = "View deck in Codex";
      vb.addEventListener("click", function () {
        var cc = NET.lobby && NET.lobby.cfg[k];
        openDeckInCodex(cc && cc.dk);
      });
      d.appendChild(vb);

      var ol = document.createElement("label");
      ol.style.cssText =
        "display:flex;flex-direction:row;align-items:center;justify-content:flex-start;gap:8px;margin-top:6px;border:0;min-height:0;padding:0";
      var oc = document.createElement("input");
      oc.type = "checkbox";
      oc.style.cssText = "width:20px;height:20px;min-height:0;flex:none;margin:0;padding:0";
      ol.appendChild(oc);
      ol.appendChild(document.createTextNode("Remove this kingdom (play with fewer players)"));
      d.appendChild(ol);
      oc.addEventListener("change", function () {
        lobbyEdit(k, { off: oc.checked });
      });
      var rd = document.createElement("button");
      rd.type = "button";
      rd.className = "rdy";
      rd.addEventListener("click", function () {
        lobbyEdit(k, { rd: !(NET.lobby && NET.lobby.cfg[k].rd) });
      });
      d.appendChild(rd);
      box.appendChild(d);
      LOBW[k] = { d: d, who: who, kn: kn, btns: btns, dk: dk, dd: dd, vb: vb, rd: rd, ol: ol, oc: oc, sig: "" };
    })(k);
}
function showDeckCards(id) {
  var d = deckById(id);
  if (!d) return;
  var v = $g("dkview");
  if (!v) {
    v = document.createElement("div");
    v.id = "dkview";
    v.className = "dkv";
    v.setAttribute("role", "dialog");
    v.setAttribute("aria-modal", "true");
    v.hidden = true;
    document.body.appendChild(v);
    v.addEventListener("click", function (e) {
      if (e.target === v) v.hidden = true;
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !v.hidden) v.hidden = true;
    });
  }
  v.innerHTML = "";
  var p = document.createElement("div");
  p.className = "dkp";
  p.style.setProperty("--dc", d.color || "#888");
  if (deckGrad(d)) {
    p.style.borderImage = deckGrad(d) + " 1";
    p.style.borderStyle = "solid";
  }
  var h = document.createElement("div");
  h.className = "dkh";
  var t = document.createElement("div");
  var h2 = document.createElement("h2");
  h2.textContent = d.name;
  t.appendChild(h2);
  var tg = document.createElement("div");
  tg.className = "hint2";
  tg.textContent = d.tagline || "";
  t.appendChild(tg);
  h.appendChild(t);
  var cl = document.createElement("button");
  cl.type = "button";
  cl.textContent = "Close";
  cl.addEventListener("click", function () {
    v.hidden = true;
  });
  h.appendChild(cl);
  p.appendChild(h);
  function addCard(c) {
    var e = document.createElement("div");
    e.className = "dkc";
    var b = document.createElement("b");
    b.textContent = c.name;
    e.appendChild(b);
    var sm = document.createElement("small");
    sm.textContent = (c.phase || "") + (c.amount > 1 && d.kind !== "chaos" ? " · " + c.amount + " copies" : "");
    e.appendChild(sm);
    var pp = document.createElement("p");
    pp.textContent = c.text || "";
    e.appendChild(pp);
    if (cardFlav(c)) {
      var fv = document.createElement("p");
      fv.className = "dkflv";
      fv.textContent = cardFlav(c);
      e.appendChild(fv);
    }
    p.appendChild(e);
  }
  if (d.kind === "none") {
    var m = document.createElement("p");
    m.textContent = "This option has no cards.";
    p.appendChild(m);
  } else if (d.kind === "chaos") {
    LIB.decks.forEach(function (x) {
      if (x.kind) return;
      var cs = LIB.cards.filter(function (c) {
        return c.deck === x.id;
      });
      if (!cs.length) return;
      var hh = document.createElement("h3");
      hh.textContent = x.name;
      p.appendChild(hh);
      cs.forEach(addCard);
    });
  } else {
    var cs2 = LIB.cards.filter(function (c) {
      return c.deck === id;
    });
    if (!cs2.length) {
      var m2 = document.createElement("p");
      m2.textContent = "This deck has no cards yet.";
      p.appendChild(m2);
    }
    cs2.forEach(addCard);
  }
  v.appendChild(p);
  v.hidden = false;
  cl.focus();
}
function fillDesc(el, id, off) {
  if (off) {
    el.setAttribute("data-k", "off");
    el.textContent = "Cards are disabled for this game.";
    return;
  }
  var key = id + "|" + LIB.cards.length;
  if (el.getAttribute("data-k") === key) return;
  el.setAttribute("data-k", key);
  el.innerHTML = "";
  var d = deckById(id || "none");
  if (!d) {
    el.textContent = "No deck: no Event cards. Half of your Treasure and Event hand space becomes Treasure hand space, and you start with Treasure cards.";
    return;
  }
  var t = document.createElement("div");
  t.className = "dt";
  t.textContent = d.tagline || "";
  el.appendChild(t);
}
function renderLobby() {
  var L = NET.lobby;
  if (!L || UI.screen !== "lobby") return;
  if (!LOBW) buildLobbyDom();
  var host = NET.role !== "guest",
    solo = NET.role === "solo";
  $g("l-roomwrap").hidden = NET.role === "solo";
  $g("l-code").textContent = NET.code ? NET.code.toUpperCase() : "";
  $g("l-copy").hidden = NET.role !== "host";
  $g("l-note").textContent = solo
    ? "Everyone plays on this screen. Pick a name, colour and deck for each kingdom."
    : NET.role === "host"
      ? "Share the room code. Friends who join take the next open seat. Open seats stay under your control."
      : "You are seat " + NET.seat + ". Set up your kingdom, then press Lock in.";
  var pend = [];
  for (var k = 1; k <= MAXP; k++) {
    var w = LOBW[k],
      c = L.cfg[k],
      s = NET.seats[k],
      mine = NET.role === "guest" && k === NET.seat,
      ed0 = canEdit(k),
      ed = ed0 && !c.rd,
      guestSeat = !!s && !s.host,
      col = PAL[c.col] || PAL[0];
    w.d.style.setProperty("--sc", col.c);
    var nm = c.off
      ? "Removed"
      : solo
        ? "Local player"
        : s
          ? s.n + (s.host ? " (host)" : "")
          : NET.role === "host"
            ? "Open seat (you control it)"
            : "Open seat";
    w.who.textContent = "";
    var dot = document.createElement("span");
    dot.className = "dot";
    dot.style.borderColor = col.c;
    dot.style.background = col.c;
    w.who.appendChild(dot);
    var tx = document.createElement("span");
    tx.textContent = nm + (mine || (NET.role === "host" && s && s.host) ? " · you" : "");
    w.who.appendChild(tx);
    if (document.activeElement !== w.kn) w.kn.value = c.kn;
    w.kn.disabled = !ed;
    w.btns.forEach(function (b, i) {
      var taken = false;
      for (var q = 1; q <= MAXP; q++) if (q !== k && !L.cfg[q].off && L.cfg[q].col === i) taken = true;
      b.setAttribute("aria-pressed", String(c.col === i));
      b.disabled = !ed || taken;
    });
    var sg = LIB.decks
      .map(function (d) {
        return d.id + ":" + d.name;
      })
      .join("|");
    if (w.sig !== sg) {
      w.sig = sg;
      w.dk.innerHTML = "";
      LIB.decks.forEach(function (d) {
        var o = document.createElement("option");
        o.value = d.id;
        o.textContent = d.name;
        w.dk.appendChild(o);
      });
    }
    if (document.activeElement !== w.dk) w.dk.value = c.dk || "none";
    var nc = !!(L.set && L.set.nocards);
    w.dk.disabled = !ed || nc;
    w.dk.parentNode.style.opacity = nc ? ".45" : "";
    fillDesc(w.dd, nc ? "" : c.dk, nc);
    w.vb.disabled = nc || !c.dk || !deckById(c.dk);
    w.ol.hidden = !(NET.role !== "guest" && k >= 2 && !guestSeat);
    w.oc.checked = !!c.off;
    w.oc.disabled = !!c.off && lobOn() >= lobCap();
    w.oc.title = w.oc.disabled ? crMapOn() ? CRFULL : "This map size allows up to " + lobCap() + " players." : "";
    w.d.style.opacity = c.off ? ".5" : "";
    w.rd.hidden = !!c.off;
    if (!c.off) {
      w.rd.textContent = c.rd ? "🔒 Locked in ✓" : "🔓 Lock in";
      w.rd.title = c.rd
        ? "Click to unlock and change this kingdom"
        : "Lock in this kingdom’s setup. Everyone must lock in before the game can start.";
      w.rd.setAttribute("aria-pressed", String(!!c.rd));
      w.rd.classList.toggle("locked", !!c.rd);
      w.rd.disabled = !ed0;
      w.d.classList.toggle("lk", !!c.rd);
      if (!c.rd) pend.push(c.kn || DEFN[k]);
    }
  }
  renderSettings();
  renderMode();
  renderArmy();
  try {
    renderTreasury();
  } catch (e) {}
  fillPv();
  renderPrev();
  $g("l-mtype").value = L.mt || "random";
  $g("l-mtype").disabled = !host;
  $g("l-msize").value = L.ms || "m";
  $g("l-msize").disabled = !host;
  Array.prototype.forEach.call($g("l-msize").options, function (o) {
    o.disabled = lobOn() > lobCap(o.value);
    o.title = o.disabled ? "Too small for " + lobOn() + " players: remove kingdoms first." : "";
  });
  $g("l-mcap").textContent = " Suggested " + SEATSUG[L.ms || "m"] + " players, up to " + lobCap(L.ms || "m") + ".";
  $g("l-mcode").disabled = !host;
  $g("l-mload").disabled = !host;
  $g("l-map").hidden = !host;
  var st = $g("l-start");
  st.hidden = !host;
  if (host) {
    st.disabled = pend.length > 0;
    $g("l-status").textContent = pend.length
      ? "Waiting for " + pend.join(", ") + " to lock in."
      : "Everyone is locked in. Ready to start!";
  } else $g("l-status").textContent = "Waiting for the host to start the game…";
}
function prevSeat() {
  return NET.role === "guest" ? NET.seat : UI.pv || 1;
}
function fillPv() {
  var L = NET.lobby,
    on = !!(L && L.set && L.set.fog) && NET.role !== "guest",
    w = $g("l-pvw"),
    sel = $g("l-pv");
  if (!w) return;
  w.hidden = !on;
  if (!on) return;
  var sg = seatKs()
    .map(function (k) {
      return L.cfg[k].kn;
    })
    .join("|");
  if (sel.getAttribute("data-sg") !== sg) {
    sel.setAttribute("data-sg", sg);
    sel.innerHTML = "";
    seatKs().forEach(function (k) {
      var o = document.createElement("option");
      o.value = k;
      o.textContent = L.cfg[k].kn;
      sel.appendChild(o);
    });
  }
  sel.value = String(UI.pv || 1);
}
function renderPrev() {
  var sv = $g("l-prev");
  if (!sv || !cells.length) return;
  var L = NET.lobby,
    cs = [];
  for (var k = 1; k <= MAXP; k++) cs.push(L && L.cfg[k] ? L.cfg[k].col : FC[k]);
  var fg = !!(L && L.set && L.set.fog),
    ex = !!(L && L.set && L.set.expand),
    pv = prevSeat(),
    sig =
      S +
      "|" +
      cs.join(",") +
      "|" +
      fg +
      "|" +
      pv +
      "|" +
      ex +
      "|" +
      (L && L.cfg
        ? L.cfg
            .map(function (x) {
              return x && x.off ? 1 : 0;
            })
            .join("")
        : "");
  if (renderPrev.sig === sig) return;
  renderPrev.sig = sig;
  var offs = seatArr(0);
  if (L) for (var oq = 2; oq <= MAXP; oq++) offs[oq] = L.cfg[oq] && L.cfg[oq].off ? 1 : 0;
  var pl = ex ? expandPlan(offs) : null,
    ow = function (n) {
      var c = cells[n],
        o9 = pl && !c.sea && !c.dungeon ? pl[n] : c.owner;
      return offs[o9] ? 0 : o9;
    };
  var vs = {};
  if (fg)
    cells.forEach(function (c, n) {
      {
        if (ow(n) === pv && !c.sea && !c.dungeon && (pl || (c.reg >= 0 && regs[c.reg] && regs[c.reg].home === pv)))
          vs[n] = 1;
        if (c.cap === pv && !pl)
          c.nb.forEach(function (w) {
            vs[w] = 1;
          });
      }
    });
  var o = ['<rect width="1000" height="640" fill="#0a2230"/>'];
  cells.forEach(function (c, n) {
    var oo = ow(n),
      hm = isSeat(oo) && !c.sea,
      fc = hm ? (PAL[cs[oo - 1]] || PAL[0]).c : shade(TER[c.t].c, c.sh);
    if (fg && !vs[n]) {
      hm = false;
      fc = c.sea ? "#3a4c5e" : "#46464c";
    }
    o.push(
      '<path d="' +
        c.d +
        '" fill="' +
        fc +
        '"' +
        (hm ? ' fill-opacity=".85" stroke="#000" stroke-width="2.5"' : ' stroke="' + fc + '" stroke-width="1"') +
        ' stroke-linejoin="round"/>',
    );
  });
  cells.forEach(function (c, n) {
    if (c.dungeon && !(fg && !vs[n]))
      o.push(
        '<circle cx="' +
          c.p[0].toFixed(0) +
          '" cy="' +
          c.p[1].toFixed(0) +
          '" r="7" fill="#1b0f06" stroke="#e0b27a" stroke-width="2"/>',
      );
  });
  cells.forEach(function (c, n) {
    if (c.cap && !offs[c.cap] && !(fg && !vs[n])) {
      var q = PAL[cs[c.cap - 1]] || PAL[0];
      o.push(
        '<circle cx="' +
          c.p[0].toFixed(0) +
          '" cy="' +
          c.p[1].toFixed(0) +
          '" r="24" fill="' +
          q.c +
          '" stroke="#000" stroke-width="5"/><text x="' +
          c.p[0].toFixed(0) +
          '" y="' +
          (c.p[1] + 10).toFixed(0) +
          '" font-size="30" text-anchor="middle" fill="#000">\u265B</text>',
      );
    }
  });
  sv.setAttribute("viewBox", "0 0 " + W + " " + H);
  sv.innerHTML = o.join("");
  $g("l-seed").textContent =
    "Map code: " +
    mapCode() +
    (fg
      ? " \u00b7 Fog of war: " +
        (NET.role === "guest" ? "your" : "" + (L && L.cfg[pv] ? L.cfg[pv].kn : "that") + "\u2019s") +
        " starting view"
      : "");
}
function loadMap(code) {
  var raw = String(code || "")
      .trim()
      .toLowerCase(),
    zm = /-([sml])$/.exec(raw),
    zz = zm ? zm[1] : "m";
  if (zm) raw = raw.slice(0, -2);
  var c = raw.replace(/[^a-z0-9]/g, "");
  if (c.length < 2) return "Paste a map code first.";
  var t =
      c[0] === "r"
        ? "ring"
        : c[0] === "a"
          ? "arch"
          : c[0] === "i"
            ? "isle"
            : c[0] === "c"
              ? "continent"
              : Object.keys(MSTYLES).filter(function (k) {
                  return MSTYLES[k].c === c[0];
                })[0] || null,
    body = t ? c.slice(1) : c;
  if (!t) t = "continent";
  var sd = parseInt(body, 36);
  if (!(sd > 0) || sd > 4e9) return "That map code isn\u2019t valid.";
  if (NET.lobby && lobOn() > lobCap(zz))
    return "That map size allows up to " + lobCap(zz) + " players. Remove kingdoms first.";
  if (NET.lobby) {
    NET.lobby.mt = t;
    NET.lobby.ms = zz;
    NET.lobby.pz = false;
  }
  fresh(sd, t, zz);
  return "";
}
var LSET = [
  { k: "elites", t: "Elites", d: "Adds elite units that cost 50g and 1 artifact each. Turn off to play without them.", def: true },
  {
    k: "fog",
    t: "Fog of war",
    d: "Spaces start hidden and greyed out. A space is revealed for good (its type only) once one of your units is on or next to it, and your whole homeland is revealed from the start.",
    def: false,
  },
  {
    k: "fogu",
    t: "Line of sight",
    d: "You only see enemy units within two spaces of your own units. Works with or without fog of war.",
    def: false,
  },
  {
    k: "expand",
    t: "Expanded homeland",
    d: "Each homeland grows outward until it covers the whole map, so the homelands are the only regions. Region bonuses grow with their size.",
    def: false,
  },
  {
    k: "xcombat",
    t: "Extended combat",
    d: "Battles are fought one combat round per turn. Each Combat phase, every battle fights a single combat round (First strike, then the main attack), then the game moves on to Conquest. Unfinished battles carry over to the next turn, units caught in them can\u2019t move away (they can still retreat), and both sides can send reinforcements in the meantime.",
    def: false,
  },
  {
    k: "dtreas",
    t: "Dungeon treasure",
    d: "Treasure cards are no longer drawn each turn. Instead, a kingdom gains one Treasure card each time its heroes clear a whole dungeon, and clearing a dungeon no longer gives gold (artifacts still drop as normal). Works even when Event cards are disabled.",
    def: false,
  },
  {
    k: "nodun",
    t: "No dungeons",
    d: "The map has no dungeons and no guardians. Those spaces are normal land. Dungeon depths and Dungeon treasure have no effect.",
    def: false,
    chg: function () {
      fresh(S, MT, MSZ);
    },
  },
  {
    k: "bosses",
    t: "World bosses",
    d: "Dungeons become normal land. Each kingdom gets a lair of 10 spaces with a boss that roams it and attacks any units it can beat. Bosses grow stronger every 5 turns and heal 10% of their max HP after a turn without combat. Beating one pays 50g (scaled by the boss\u2019s strength), 1 artifact and its Trophy card, and it returns 5 turns later.",
    def: false,
  },
  {
    k: "depths",
    t: "Dungeon depths",
    d: "A cleared dungeon can be taken deeper: floor 2 (twice the guardians, stronger), floor 3 (a World boss) and floor 4 (the First Guardian). Rewards are banked and paid when your units walk out. Has no effect with World bosses on.",
    def: true,
  },
  {
    k: "bigboss",
    t: "Worldbound boss",
    d: "One extra boss sits in the middle of the map with double HP and 50% more dice. Beating it pays 100g (scaled by its strength), 1 artifact and the Trophy card of your own deck (taken from the player who held it), and the winner picks a player. The Worldbound boss then marches on that player\u2019s closest unit until someone beats it (a boss beaten while chasing pays only the gold and the artifact) or it destroys that player\u2019s capital, then walks back to the middle.",
    def: false,
  },
  {
    k: "biomefx",
    t: "Biome effects",
    d: "Every biome has its own rule. A short label shows under the region bonus on the map, and the hover text of a space and the Regions tab of the Codex list the full rule. For example Mountains give defenders +1, Swamp slows units, Caves shield units from card damage and some biomes spawn roaming creatures.",
    def: false,
  },
  {
    k: "events",
    t: "Map events",
    d: "Great events reshape the map for 5 turns at a time, for example frozen coasts, rising water, vines, walls of rock, portals or a falling star. The game opens with The Calm Before, which does nothing. From turn 5 a new event starts every 5 turns. Each is marked on the map 1 turn early, and the Events tab of the Codex lists them all.",
    def: false,
  },
  {
    k: "evfast",
    t: "Fast Map events",
    d: "Turns 1 and 2 are calm. From turn 3 a new event starts every 3 turns and lasts 3 turns. Each is still marked on the map 1 turn early.",
    def: false,
    sub: "events",
  },
  {
    k: "milestone",
    t: "Milestone effects",
    d: "Special rules at set turns. Turns 1-10: clearing a dungeon also draws the kingdom an Event card, or a Treasure card if its Event hand is full. From turn 15: wind tunnels link all capitals over land and slipstreams link them over sea, giving +1 move along them (slipstreams for ships and Flying units), and the buy limit per castle is removed.",
    def: true,
  },
  {
    k: "autoskip",
    t: "Skip idle phases",
    d: "A phase ends by itself when no kingdom has anything to do in it: no Event cards for that phase, no battles, no units that can move, or no gold to spend.",
    def: true,
  },
  {
    k: "nocards",
    t: "Disable cards and decks",
    d: "No Event cards or decks this game. Players do not draw or play Event cards, and the hand bar is hidden.",
    def: false,
  },
];
function renderSettings() {
  var L = NET.lobby,
    box = $g("l-set");
  if (!L || !box) return;
  L.set = L.set || { elites: true };
  if (!box.children.length)
    LSET.forEach(function (o) {
      var lb = document.createElement("label"),
        cb = document.createElement("input");
      cb.type = "checkbox";
      cb.id = "ls-" + o.k;
      var tx = document.createElement("span");
      tx.appendChild(document.createTextNode(o.t));
      var sm = document.createElement("small");
      sm.textContent = o.d;
      tx.appendChild(sm);
      lb.appendChild(cb);
      lb.appendChild(tx);
      box.appendChild(lb);
      cb.addEventListener("change", function () {
        if (NET.role === "guest" || !NET.lobby) return;
        NET.lobby.set[o.k] = cb.checked;
        if (o.chg) o.chg(cb.checked);
        render();
        broadcast();
      });
    });
  LSET.forEach(function (o) {
    var cb = $g("ls-" + o.k);
    if (o.sub) cb.parentNode.hidden = !$g("ls-" + o.sub).checked;
    cb.checked = L.set[o.k] !== undefined ? !!L.set[o.k] : o.def;
    cb.disabled = NET.role === "guest";
  });
  var ch = LSET.filter(function (o) {
      return $g("ls-" + o.k).checked !== o.def;
    }).length,
    gn = $g("gs-n");
  if (gn) gn.textContent = ch ? ch + (ch === 1 ? " change" : " changes") : "Default rules";
  renderWSet();
}
