/* ===== Dice: flat cartoon shapes that whirl like a wheel and land on their number (Requests KN, KY) =====
   dzDie(parent, sides, x, y, r) puts one die into an SVG group: {g, x, r, roll(ms, from), show(v, hit)}. Used by the battle window and the retreat roll (905)
   and by rolls on the map (150). Every kind of die is painted once as a small picture (dzPic); a rolling die is only turned and moved and changes its number
   DZTICK times a second, so many dice cost little and an enlarged copy (<use>, the card pop-up) turns as well.
   DZ[sides] = {c colour, e edge of the number, t number, k line around the number, o outline} (his choice: the colours the dice always had).
   Without a canvas (tests) a die is its plain outline. dzIcons = small still dice for texts about units. */
var DZ = {
  4: { c: "#f066b8", e: "#4f1239", t: "#ffffff" },
  6: { c: "#35b548", e: "#0d3516", t: "#ffffff" },
  8: { c: "#3b97f2", e: "#0c2c52", t: "#ffffff" },
  10: { c: "#e83a3a", e: "#430c0c", t: "#ffffff" },
  12: { c: "#26242b", e: "#f2f0ea", t: "#ffffff", k: "#0c0b0e", o: "#f2f0ea" },
  20: { c: "#f8f4ea", e: "#b07f1c", t: "#33240c" },
};
var DZP = {}, /* painted pictures */
  DZL = { raf: 0, L: [] }, /* what rolls now */
  DZTICK = 15,
  /* how big the number is, as a share of the radius, and how far it sits below the middle */
  DZF = { 4: [0.84, 0.16], 6: [1.16, 0], 8: [0.92, 0], 10: [0.9, -0.04], 12: [0.98, 0.05], 20: [0.92, 0] };
/* the outline of a die around 0,0 with radius 1 */
function dzShape(s) {
  var n = { 4: 3, 12: 5, 20: 6 }[s],
    out = [],
    i;
  if (s === 8) return [[0, -1.04], [0.86, 0], [0, 1.04], [-0.86, 0]];
  if (s === 10) return [[0, -1.04], [0.92, 0.02], [0, 0.94], [-0.92, 0.02]].reduce(function (a, p, i, L) {
    a.push(p);
    /* a kite with cut sides, so that it is not taken for a d8 */
    if (i === 0) a.push([0.96, -0.2]);
    if (i === 3) a.push([-0.96, -0.2]);
    return a;
  }, []);
  if (!n) return [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]];
  for (i = 0; i < n; i++) {
    var w = (i * 2 * Math.PI) / n - Math.PI / 2;
    out.push([Math.cos(w) * (s === 4 ? 1.1 : 1), Math.sin(w) * (s === 4 ? 1.1 : 1) + (s === 4 ? 0.16 : s === 12 ? 0.05 : 0)]);
  }
  return out;
}
/* one flat die: shadow, bold outline, colour, a light edge above and a darker one below */
function dzPaint(c, s, x, y, r, grey) {
  var K = DZ[s] || DZ[6],
    L = dzShape(DZ[s] ? s : 6),
    path = function (k, dx, dy) {
      c.beginPath();
      L.forEach(function (p, i) {
        c[i ? "lineTo" : "moveTo"](x + p[0] * r * k + dx * r, y + p[1] * r * k + dy * r);
      });
      c.closePath();
    },
    col = grey ? "#77726f" : K.c;
  c.lineJoin = "round";
  path(0.84, 0, 0.1);
  c.lineWidth = r * 0.5;
  c.strokeStyle = c.fillStyle = "rgba(0,0,0,.35)";
  c.stroke();
  path(0.84, 0, 0);
  c.lineWidth = r * 0.5;
  c.strokeStyle = "#17121c";
  c.stroke();
  if (K.o && !grey) {
    c.lineWidth = r * 0.34;
    c.strokeStyle = K.o;
    c.stroke();
  }
  c.lineWidth = r * 0.22;
  c.strokeStyle = c.fillStyle = col;
  c.stroke();
  c.fill();
  /* light and dark edge inside */
  c.save();
  path(0.95, 0, 0);
  c.clip();
  path(0.86, 0, 0.1);
  c.lineWidth = r * 0.14;
  c.strokeStyle = "rgba(255,255,255," + (s === 12 ? 0.3 : 0.5) + ")";
  c.save();
  c.beginPath();
  c.rect(x - 2 * r, y - 2 * r, 4 * r, 2 * r);
  c.clip();
  path(0.86, 0, 0.02);
  c.stroke();
  c.restore();
  c.beginPath();
  c.rect(x - 2 * r, y + r * 0.1, 4 * r, 2 * r);
  c.clip();
  path(0.9, 0, 0);
  c.lineWidth = r * 0.2;
  c.strokeStyle = "rgba(20,6,26,.22)";
  c.stroke();
  c.restore();
}
var DZC = 1.28; /* half the side of the picture, in radii */
/* {u picture, g the grey one of a miss} or null */
function dzPic(s, big) {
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
    o = {};
    ["u", "g"].forEach(function (q) {
      cv.width = cv.height = z;
      dzPaint(c, s, z / 2, z / 2, z / 2 / DZC, q === "g");
      o[q] = cv.toDataURL();
    });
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
    P = dzPic(s, r > 14),
    K = DZ[s] || DZ[6],
    f = DZF[s] || DZF[6],
    b = el("g", {}, g),
    fs = f[0] * r * 1.1,
    shp = null,
    im,
    t;
  if (P) im = el("image", { x: -DZC * r, y: -DZC * r, width: 2 * DZC * r, height: 2 * DZC * r, href: P.u }, b);
  else shp = dieShape(b, s, 0, 0, r);
  t = el("text", { "text-anchor": "middle", y: f[1] * r + fs * 0.34, style: "font:800 " + fs.toFixed(2) + "px Alegreya Sans,system-ui,sans-serif;fill:" + K.t + (s === 20 ? "" : ";paint-order:stroke;stroke:" + (K.k || K.e) + ";stroke-width:" + (fs * 0.16).toFixed(2) + "px;stroke-linejoin:round") }, b);
  g.setAttribute("transform", "translate(" + x + " " + y + ")");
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
        /* it stands at 82 to 97 percent of the time; the last part is the bounce */
        len = ms * (0.82 + 0.15 * Math.random()),
        turn = 360 * (2 + Math.floor(Math.random() * 2)) * (from < 0 ? 1 : -1),
        fixed = false,
        last = -1;
      DZL.L.push(function (now) {
        if (!g.isConnected) return false;
        var u = Math.min(1, (now - t0) / len),
          w = Math.min(1, u / 0.8),
          e = (1 - w) * (1 - w),
          /* after the last turn it tips over a little and comes back */
          q = u > 0.8 ? Math.sin(((u - 0.8) / 0.2) * Math.PI) : 0,
          h = w < 0.6 ? Math.sin((w / 0.6) * Math.PI) * 0.75 : Math.sin(((w - 0.6) / 0.4) * Math.PI) * 0.22,
          i = Math.floor(((now - t0) / 1000) * DZTICK);
        g.setAttribute("transform", "translate(" + (x + from * r * 3.2 * e).toFixed(2) + " " + (y - h * r).toFixed(2) + ")");
        b.setAttribute("transform", "rotate(" + (-turn * e + (turn > 0 ? 9 : -9) * q).toFixed(1) + ") scale(" + (1 + 0.1 * q).toFixed(3) + ")");
        if (!fixed && i !== last) {
          last = i;
          if (w > 0.72) fixed = true;
          t.textContent = String(fixed ? v : 1 + ((i * 7 + s * 3 + (D.n0 | 0)) % s));
        }
        return u < 1;
      });
      D.n0 = Math.floor(Math.random() * s);
      if (!DZL.raf) DZL.raf = requestAnimationFrame(dzFrame);
    },
    /* lies still: a hit lights up, a miss is grey and sinks back */
    show: function (v, hit) {
      t.textContent = String(v);
      g.setAttribute("transform", "translate(" + x + " " + y + ")");
      b.removeAttribute("transform");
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
        if (P) im.setAttribute("href", P.g);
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
        P = m && dzPic(+m[2]);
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
window.RealmDice = { die: dzDie, pic: dzPic, shape: dzShape, tick: dzFrame, sort: dzSort, st: DZL };
