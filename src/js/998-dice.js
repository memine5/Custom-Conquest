/* ===== Dice: real solids that tumble and land on their number (Request KN) =====
   dzDie(parent, sides, x, y, r) puts one die into an SVG group: {g, x, r, roll(ms, from), show(v, hit)}. Used by the battle window and the retreat roll (905)
   and by rolls on the map (150). Every type of die is painted once, turning, as a strip of DZN pictures (dzStrip); a rolling die only moves the strip behind a
   small window and turns the number on its front with it, so many dice cost little and an enlarged copy (<use>, the card pop-up) turns as well.
   DZ[sides] = {c colour, e edges, t number, k line around the number, o outline} (his choice: the colours the dice always had). Without a canvas (tests) a die is its plain outline. dzIcon(sides) = small still die for texts about units. */
var DZ = {
  4: { c: "#f066b8", e: "#4f1239", t: "#ffffff" },
  6: { c: "#35b548", e: "#0d3516", t: "#ffffff" },
  8: { c: "#3b97f2", e: "#0c2c52", t: "#ffffff" },
  10: { c: "#e83a3a", e: "#430c0c", t: "#ffffff" },
  12: { c: "#26242b", e: "#f2f0ea", t: "#ffffff", k: "#0c0b0e", o: "#f2f0ea" },
  20: { c: "#f8f4ea", e: "#b07f1c", t: "#33240c" },
};
var DZN = 30, /* pictures of one full turn */
  DZS = {}, /* solids */
  DZP = {}, /* painted strips */
  DZL = { raf: 0, L: [] }; /* what rolls now */
function dzCross(a, b) {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}
function dzDot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}
function dzUnit(a) {
  var l = Math.sqrt(dzDot(a, a)) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
}
/* turn v by w around the axis a */
function dzTurn(v, a, w) {
  var c = Math.cos(w),
    s = Math.sin(w),
    x = dzCross(a, v),
    d = dzDot(a, v) * (1 - c);
  return [0, 1, 2].map(function (i) {
    return v[i] * c + x[i] * s + a[i] * d;
  });
}
/* a solid as it lies at the end: faces {p corners, n outward, m middle, X, Y directions of the writing}, the first one looks at the player */
function dzSolid(s) {
  if (DZS[s]) return DZS[s];
  var V = [],
    N = [],
    h = (1 + Math.sqrt(5)) / 2,
    F = [],
    i,
    j;
  function signs(a) {
    /* all signs of a, in the three turns of its places */
    for (var q = 0; q < 8; q++)
      for (var k = 0; k < 3; k++) {
        var v = [0, 1, 2].map(function (z) {
          return a[(z + k) % 3] * ((q >> z) & 1 ? -1 : 1);
        });
        if (
          !this.some(function (o) {
            return Math.abs(o[0] - v[0]) + Math.abs(o[1] - v[1]) + Math.abs(o[2] - v[2]) < 1e-6;
          })
        )
          this.push(v);
      }
  }
  if (s === 4) {
    V = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];
    N = V.map(function (v) {
      return [-v[0], -v[1], -v[2]];
    });
  } else if (s === 8) {
    signs.call(V, [1, 0, 0]);
    signs.call(N, [1, 1, 1]);
  } else if (s === 12 || s === 20) {
    var ico = [],
      dod = [];
    signs.call(ico, [0, 1, h]);
    signs.call(dod, [1, 1, 1]);
    signs.call(dod, [0, h, 1 / h]);
    V = s === 20 ? ico : dod;
    N = s === 20 ? dod : ico;
  } else if (s === 10) {
    var c = 0.105,
      R = [];
    for (i = 0; i < 10; i++) R.push([Math.cos((i * Math.PI) / 5), Math.sin((i * Math.PI) / 5), i % 2 ? c : -c]);
    for (i = 0; i < 10; i++) F.push({ p: [[0, 0, i % 2 ? -0.995 : 0.995], R[(i + 9) % 10], R[i], R[(i + 1) % 10]] });
  } else {
    signs.call(V, [1, 1, 1]);
    signs.call(N, [1, 0, 0]);
  }
  N.forEach(function (n) {
    var top = Math.max.apply(
      null,
      V.map(function (v) {
        return dzDot(v, n);
      }),
    );
    F.push({
      p: V.filter(function (v) {
        return dzDot(v, n) > top - 1e-4;
      }),
    });
  });
  var rad = 0;
  F.forEach(function (f) {
    var m = [0, 1, 2].map(function (i) {
      return f.p.reduce(function (a, v) { return a + v[i]; }, 0) / f.p.length;
    });
    f.m = m;
    f.n = dzUnit(s === 10 ? dzCross([f.p[1][0] - f.p[0][0], f.p[1][1] - f.p[0][1], f.p[1][2] - f.p[0][2]], [f.p[3][0] - f.p[0][0], f.p[3][1] - f.p[0][1], f.p[3][2] - f.p[0][2]]) : m);
    if (dzDot(f.n, m) < 0) f.n = [-f.n[0], -f.n[1], -f.n[2]];
    /* the writing stands upright below the first corner, on a cube below an edge */
    var up = s === 6 ? [f.p[0][0] + f.p[1][0] - 2 * m[0], f.p[0][1] + f.p[1][1] - 2 * m[1], f.p[0][2] + f.p[1][2] - 2 * m[2]] : [f.p[0][0] - m[0], f.p[0][1] - m[1], f.p[0][2] - m[2]];
    if (s === 6 && Math.abs(dzDot(up, up)) < 1e-6) up = [f.p[0][0] + f.p[2][0] - 2 * m[0], f.p[0][1] + f.p[2][1] - 2 * m[1], f.p[0][2] + f.p[2][2] - 2 * m[2]];
    f.Y = dzUnit([-up[0], -up[1], -up[2]]);
    f.X = dzCross(f.Y, f.n);
    f.p.sort(function (a, b) {
      function w(v) {
        var d = [v[0] - m[0], v[1] - m[1], v[2] - m[2]];
        return Math.atan2(dzDot(d, f.Y), dzDot(d, f.X));
      }
      return w(a) - w(b);
    });
    f.p.forEach(function (v) {
      rad = Math.max(rad, Math.sqrt(dzDot(v, v)));
    });
  });
  /* the first face to the front, then tilted a little so that its neighbours show */
  var A = F[0],
    B = [A.X, A.Y, A.n],
    tilt = { 4: [0.34, -0.3], 6: [0.5, -0.5], 8: [0.3, -0.28], 10: [0.1, -0.2], 12: [0.2, -0.22], 20: [0.12, -0.14] }[s] || [0.3, -0.3];
  function rest(v, k) {
    var q = B.map(function (b) {
      return dzDot(v, b) / (k || 1);
    });
    q = dzTurn(q, [0, 1, 0], tilt[1]);
    return dzTurn(q, [1, 0, 0], -tilt[0]);
  }
  F.forEach(function (f) {
    f.p = f.p.map(function (v) {
      return rest(v, rad);
    });
    f.m = rest(f.m, rad);
    f.n = rest(f.n);
    f.X = rest(f.X);
    f.Y = rest(f.Y);
  });
  return (DZS[s] = F);
}
/* how big the number is on a face, as a share of the die's radius */
var DZF = { 4: 0.78, 6: 1.04, 8: 0.82, 10: 0.7, 12: 0.82, 20: 0.66 },
  DZAX = dzUnit([0.86, 0.42, 0.28]);
function dzPose(v, i) {
  return i % DZN ? dzTurn(v, DZAX, (-i * 2 * Math.PI) / DZN) : v;
}
function dzPaint(c, s, i, x, y, r, grey) {
  var K = DZ[s] || DZ[6],
    F = dzSolid(DZ[s] ? s : 6),
    col = grey ? "#77726f" : K.c,
    edge = grey ? "#262321" : K.e;
  c.lineJoin = "round";
  F.map(function (f, j) {
    return { f: f, j: j, n: dzPose(f.n, i) };
  })
    .filter(function (q) {
      return q.n[2] > 0.01;
    })
    .forEach(function (q, _, L) {
      c.beginPath();
      q.f.p.forEach(function (v, k) {
        v = dzPose(v, i);
        c[k ? "lineTo" : "moveTo"](x + v[0] * r, y + v[1] * r);
      });
      c.closePath();
      c.lineWidth = r * 0.3;
      c.strokeStyle = (!grey && K.o) || "#140c10";
      if (K.o && !grey) c.lineWidth = r * 0.24;
      q.done = 1;
      c.stroke();
      if (q !== L[L.length - 1]) return;
      L.forEach(function (q) {
        c.beginPath();
        q.f.p.forEach(function (v, k) {
          v = dzPose(v, i);
          c[k ? "lineTo" : "moveTo"](x + v[0] * r, y + v[1] * r);
        });
        c.closePath();
        c.fillStyle = col;
        c.fill();
        var l = 0.62 + 0.5 * dzDot(q.n, [-0.42, -0.72, 0.55]);
        c.fillStyle = l > 0.86 ? "rgba(255,255,255," + Math.min(0.5, (l - 0.86) * 1.5).toFixed(3) + ")" : "rgba(20,6,26," + Math.min(0.6, (0.86 - l) * 0.95).toFixed(3) + ")";
        c.fill();
        c.lineWidth = r * (s === 20 ? 0.09 : 0.075);
        c.strokeStyle = edge;
        c.stroke();
        var a = Math.max(0, Math.min(1, (q.n[2] - 0.45) / 0.3));
        if (!q.j || !a || !i) return;
        /* the numbers of the other faces, only while it turns: at rest there is one number to read */
        var m = dzPose(q.f.m, i),
          X = dzPose(q.f.X, i),
          Y = dzPose(q.f.Y, i);
        c.save();
        c.globalAlpha = a;
        c.transform(X[0] * r, X[1] * r, Y[0] * r, Y[1] * r, x + m[0] * r, y + m[1] * r);
        c.scale(0.05, 0.05);
        c.font = "800 " + DZF[s] * 20 + "px Alegreya Sans,system-ui,sans-serif";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillStyle = K.t;
        c.fillText(1 + ((q.j * 7 + 2) % s), 0, 1);
        c.restore();
      });
    });
}
var DZC = 1.28; /* half the side of one picture, in radii */
/* {u strip of a full turn, g the grey one at rest, z side of one picture in points} or null */
function dzStrip(s, big) {
  var k = s + (big ? "b" : "");
  if (DZP[k] !== undefined) return DZP[k];
  var z = big ? 132 : 66,
    cv = document.createElement("canvas"),
    c = null,
    o = null;
  try {
    c = window.__NODICE ? null : cv.getContext("2d");
  } catch (e) {}
  if (c && c.transform && cv.toDataURL) {
    cv.width = z * DZN;
    cv.height = z;
    for (var i = 0; i < DZN; i++) dzPaint(c, s, i, z * (i + 0.5), z / 2, z / 2 / DZC, false);
    o = { u: cv.toDataURL() };
    cv.width = z;
    dzPaint(c, s, 0, z / 2, z / 2, z / 2 / DZC, true);
    o.g = cv.toDataURL();
  }
  return (DZP[k] = o);
}
function dzFrame() {
  var now = performance.now();
  DZL.raf = 0;
  DZL.L = DZL.L.filter(function (f) {
    return f(now);
  });
  if (DZL.L.length) DZL.raf = requestAnimationFrame(dzFrame);
}
function dzDie(parent, s, x, y, r) {
  var g = el("g", { class: "dzd" }, parent),
    P = dzStrip(s, r > 14),
    K = DZ[s] || DZ[6],
    F0 = dzSolid(DZ[s] ? s : 6)[0],
    b = el("g", {}, g),
    fs = (DZF[s] || 0.9) * r * 1.16,
    shp = null,
    win,
    im,
    t;
  if (P) {
    var z = 2 * DZC * r;
    win = el("svg", { x: -z / 2, y: -z / 2, width: z, height: z, viewBox: "0 0 1 1" }, b);
    im = el("image", { width: DZN, height: 1, href: P.u, preserveAspectRatio: "none" }, win);
  } else shp = dieShape(b, s, 0, 0, r);
  t = el("text", { "text-anchor": "middle", y: fs * 0.34, style: "font:800 " + fs.toFixed(2) + "px Alegreya Sans,system-ui,sans-serif;fill:" + K.t + (s === 20 ? "" : ";paint-order:stroke;stroke:" + (K.k || K.e) + ";stroke-width:" + (fs * 0.14).toFixed(2) + "px;stroke-linejoin:round") }, b);
  g.setAttribute("transform", "translate(" + x + " " + y + ")");
  /* picture i of the turn; the number rides on the front face */
  function pose(i) {
    if (!P) return;
    win.setAttribute("viewBox", i + " 0 1 1");
    var n = dzPose(F0.n, i),
      m = dzPose(F0.m, i),
      X = dzPose(F0.X, i),
      Y = dzPose(F0.Y, i),
      on = n[2] > 0.12;
    t.style.display = on ? "" : "none";
    if (on)
      t.setAttribute(
        "transform",
        "matrix(" +
          [X[0], X[1], Y[0], Y[1], m[0] * r, m[1] * r]
            .map(function (v) {
              return v.toFixed(3);
            })
            .join(" ") +
          ")",
      );
  }
  pose(0);
  var D = {
    g: g,
    t: t,
    x: x,
    y: y,
    s: s,
    /* from = -1 comes in from the left, 1 from the right; lands after ms */
    roll: function (ms, from, v) {
      t.textContent = v === undefined ? "" : String(v);
      if (!P || !ms) return;
      var t0 = performance.now(),
        n = 2 + Math.floor(Math.random() * 2),
        len = ms * (0.82 + 0.18 * Math.random()),
        last = -1;
      DZL.L.push(function (now) {
        if (!g.isConnected) return false;
        var u = Math.min(1, (now - t0) / len),
          e = (1 - u) * (1 - u),
          i = Math.round(n * DZN * e) % DZN,
          /* two hops, the second one small */
          h = u < 0.62 ? Math.sin((u / 0.62) * Math.PI) * 0.8 : Math.sin(((u - 0.62) / 0.38) * Math.PI) * 0.26;
        g.setAttribute("transform", "translate(" + (x + from * r * 3.2 * e).toFixed(2) + " " + (y - h * r).toFixed(2) + ")");
        if (i !== last) pose((last = i));
        return u < 1;
      });
      if (!DZL.raf) DZL.raf = requestAnimationFrame(dzFrame);
    },
    /* lies still: a hit lights up, a miss is grey and sinks back */
    show: function (v, hit) {
      t.textContent = String(v);
      g.setAttribute("transform", "translate(" + x + " " + y + ")");
      pose(0);
      g.classList.add(hit ? "dzhit" : "dzmiss");
      if (shp) shp.setAttribute("fill", hit ? "#8a6a10" : "#2a2a2a");
      if (hit) {
        if (P) {
          var o = el("circle", { r: r * 1.5, fill: "url(#dzglow)" }, null);
          dzGlow(g);
          g.insertBefore(o, b);
          if (o.animate && !reduceMo()) o.animate([{ opacity: 0, transform: "scale(.5)" }, { opacity: 1, transform: "scale(1.35)", offset: 0.35 }, { opacity: 1, transform: "none" }], { duration: 420, easing: "ease-out" });
        }
      } else {
        if (P) im.setAttribute("href", P.g), im.setAttribute("width", 1);
        t.style.fill = "#d8d2cc";
        t.style.stroke = "#262321";
        t.style.strokeWidth = (fs * 0.14).toFixed(2) + "px";
        t.style.paintOrder = "stroke";
        b.setAttribute("transform", "scale(.88)");
        b.style.opacity = ".85";
      }
    },
  };
  return D;
}
/* the light behind a hit: one gradient per drawing */
function dzGlow(g) {
  var sv = g.ownerSVGElement;
  while (sv && sv.ownerSVGElement) sv = sv.ownerSVGElement;
  if (!sv || sv.querySelector("#dzglow") || document.getElementById("dzglow")) return;
  var q = el("radialGradient", { id: "dzglow" }, el("defs", {}, sv));
  [[0.45, 1], [0.66, 0.75], [1, 0]].forEach(function (a) {
    el("stop", { offset: a[0], "stop-color": "#ffcf3a", "stop-opacity": a[1] }, q);
  });
}
/* highest first: the order in which the dice of a group lie from the middle outwards */
function dzSort(L) {
  return L.slice().sort(function (a, b) {
    return b.v - a.v;
  });
}
/* small still dice for texts about units: "2d6" or "d8 or 2d6" shows each kind of die once, in front of its amount */
function dzIcons(box, txt) {
  box.textContent = "";
  String(txt)
    .split(/(\d*d(?:4|6|8|10|12|20)(?!\d))/)
    .forEach(function (w) {
      var m = /^(\d*)d(\d+)$/.exec(w),
        P = m && dzStrip(+m[2]);
      if (P) {
        var i = mk("i", null, "dzi");
        i.setAttribute("aria-hidden", "true");
        i.style.backgroundImage = "url(" + P.u + ")";
        box.appendChild(i);
      }
      if (w) box.appendChild(document.createTextNode(w));
    });
  return box;
}
window.RealmDice = { die: dzDie, strip: dzStrip, solid: dzSolid, sort: dzSort, st: DZL };
