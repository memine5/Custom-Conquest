/* ===== Per-deck draw animations ===== */
function fxRoot() {
  var e = document.getElementById("fxroot");
  if (!e) {
    e = document.createElement("div");
    e.id = "fxroot";
    document.body.appendChild(e);
  }
  var sd = document.querySelector(".side"),
    w = innerWidth;
  if (sd && sd.offsetParent) {
    var sr = sd.getBoundingClientRect();
    if (sr.left > innerWidth * 0.3 && sr.top < innerHeight * 0.5) w = sr.left;
  }
  e.style.width = w + "px";
  return e;
}
function dfxLayer(r) {
  var c = document.createElement("div");
  c.className = "dfx";
  c.style.left = r.left + "px";
  c.style.top = r.top + "px";
  c.style.width = r.width + "px";
  c.style.height = r.height + "px";
  fxRoot().appendChild(c);
  return c;
}
function dfxEl(c, cls, css, txt) {
  var e = document.createElement("i");
  e.className = cls;
  if (css) e.style.cssText = css;
  if (txt) e.textContent = txt;
  c.appendChild(e);
  return e;
}
var DRAWDUR = { blood: 2000, treasure: 1800, nature: 2000, momentum: 650, fate: 1100, undead: 2000, greed: 1700, spark: 2300, smoke: 1900, sleet: 2300, beast: 2300, chord: 2000, eclipse: 2100, arcana: 2200, oath: 2100, pact: 2400 };
var D0 = null;
function drawFx3(dk, L, W, H, dur) {
  var cx = W / 2,
    cy = H / 2;
  function A(e, kf, o) {
    o.fill = "both";
    return e.animate(kf, o);
  }
  if (dk === "blood") {
    var S = Math.max(W, H) * 1.15,
      sv = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    sv.setAttribute("viewBox", "0 0 260 260");
    sv.style.cssText =
      "position:absolute;left:" +
      (cx - S / 2) +
      "px;top:" +
      (cy - S / 2) +
      "px;width:" +
      S +
      "px;height:" +
      S +
      "px;overflow:visible";
    sv.innerHTML =
      '<circle cx="130" cy="130" r="112" fill="none" stroke="#c0392b" stroke-width="3"/><circle cx="130" cy="130" r="94" fill="none" stroke="#c0392b" stroke-width="1.5"/><path d="M130 40 L183 202 L44 102 L216 102 L77 202 Z" fill="none" stroke="#e74c3c" stroke-width="2.6"/>';
    L.appendChild(sv);
    Array.prototype.forEach.call(sv.children, function (p, i) {
      var len = p.getTotalLength ? p.getTotalLength() : 700;
      p.style.strokeDasharray = len;
      A(p, [{ strokeDashoffset: len }, { strokeDashoffset: 0 }], {
        duration: 650,
        delay: i * 180,
        easing: "ease-in-out",
      });
    });
    A(
      sv,
      [
        { filter: "none", opacity: 1 },
        { filter: "none", opacity: 1, offset: 0.38 },
        { filter: "drop-shadow(0 0 10px #ff2a1a)", opacity: 1, offset: 0.46 },
        { filter: "drop-shadow(0 0 6px #ff2a1a)", opacity: 0.25, offset: 0.56 },
        { opacity: 0, offset: 0.7 },
        { opacity: 0 },
      ],
      { duration: dur + 500 },
    );
    var t0 = dur * 0.5;
    for (var i = 0; i < 11; i++) {
      var a = rnd(0, 6.28),
        d = rnd(W * 0.55, W * 0.85),
        r = rnd(7, 20),
        b = dfxEl(
          L,
          "dblob",
          "left:" +
            (cx + Math.cos(a) * d - r) +
            "px;top:" +
            (cy + Math.sin(a) * d * 1.15 - r) +
            "px;width:" +
            2 * r +
            "px;height:" +
            2 * r +
            "px",
        );
      A(
        b,
        [
          { transform: "scale(0)", opacity: 1 },
          { transform: "scale(1.2)", opacity: 1, offset: 0.12 },
          { transform: "scale(1)", opacity: 1, offset: 0.25 },
          { transform: "scale(1)", opacity: 1, offset: 0.7 },
          { transform: "scale(1)", opacity: 0 },
        ],
        { duration: dur * 0.5 + 700, delay: t0 + i * 15, easing: "cubic-bezier(.2,.9,.3,1.3)" },
      );
    }
    for (var k = 0; k < 14; k++) {
      var a2 = rnd(0, 6.28),
        d2 = rnd(W * 0.5, W * 1.1),
        q = dfxEl(L, "ddrop2", "left:" + cx + "px;top:" + cy + "px");
      A(
        q,
        [
          { transform: "translate(-50%,-50%) scale(.4)", opacity: 1 },
          {
            transform:
              "translate(calc(-50% + " +
              (Math.cos(a2) * d2).toFixed(0) +
              "px),calc(-50% + " +
              (Math.sin(a2) * d2).toFixed(0) +
              "px)) scale(1)",
            opacity: 0,
          },
        ],
        { duration: 600, delay: t0 + rnd(0, 80), easing: "cubic-bezier(.2,.7,.4,1)" },
      );
    }
  } else if (dk === "treasure") {
    var bw = W * 0.95,
      bh = H * 0.27,
      by = H - bh * 0.6,
      base = dfxEl(L, "dchb", "left:" + (cx - bw / 2) + "px;top:" + by + "px;width:" + bw + "px;height:" + bh + "px"),
      lh = H * 0.17,
      lid = dfxEl(
        L,
        "dchl",
        "left:" + (cx - bw / 2) + "px;top:" + (by - lh + 2) + "px;width:" + bw + "px;height:" + lh + "px",
      ),
      rays = dfxEl(
        L,
        "dchr",
        "left:" +
          (cx - W * 0.85) +
          "px;top:" +
          (by - H * 1.05) +
          "px;width:" +
          W * 1.7 +
          "px;height:" +
          H * 1.05 +
          "px",
      );
    A(
      base,
      [
        { opacity: 0, transform: "translateY(10px)" },
        { opacity: 1, transform: "none", offset: 0.1 },
        { opacity: 1, offset: 0.72 },
        { opacity: 0 },
      ],
      { duration: dur + 200 },
    );
    A(
      lid,
      [
        { opacity: 0, transform: "perspective(300px) rotateX(0)" },
        { opacity: 1, transform: "perspective(300px) rotateX(0)", offset: 0.12 },
        { opacity: 1, transform: "perspective(300px) rotateX(0)", offset: 0.18 },
        { opacity: 1, transform: "perspective(300px) rotateX(112deg)", offset: 0.32 },
        { opacity: 1, transform: "perspective(300px) rotateX(104deg)", offset: 0.72 },
        { opacity: 0, transform: "perspective(300px) rotateX(104deg)" },
      ],
      { duration: dur + 200, easing: "linear" },
    );
    A(
      rays,
      [
        { opacity: 0 },
        { opacity: 0, offset: 0.25 },
        { opacity: 1, offset: 0.4 },
        { opacity: 0.8, offset: 0.7 },
        { opacity: 0 },
      ],
      { duration: dur + 300 },
    );
    for (var sp = 0; sp < 8; sp++) {
      var e = dfxEl(L, "dspark", "left:" + (cx + rnd(-W * 0.5, W * 0.5)) + "px;top:" + (by - rnd(0, H * 0.6)) + "px");
      A(
        e,
        [
          { opacity: 0, transform: "scale(.3)" },
          { opacity: 0, offset: 0.35 },
          { opacity: 1, transform: "scale(1.3)", offset: 0.55 },
          { opacity: 0, transform: "scale(.3)" },
        ],
        { duration: dur + 300, delay: rnd(0, 250) },
      );
    }
  } else if (dk === "momentum") {
    var cols = ["#2e86c1", "#85c1e9", "#d6eaf8"];
    for (var li = 0; li < 9; li++) {
      var lw = rnd(W * 0.5, W * 1.2),
        ln = dfxEl(
          L,
          "dsln",
          "left:" +
            -W * 0.6 +
            "px;top:" +
            rnd(H * 0.05, H * 0.95) +
            "px;width:" +
            lw +
            "px;background:linear-gradient(90deg,transparent," +
            cols[li % 3] +
            ")",
        );
      ln.animate(
        [
          { transform: "translateX(" + (-W * 0.6).toFixed(0) + "px)", opacity: 1 },
          { transform: "translateX(" + (W * 1.1).toFixed(0) + "px)", opacity: 0 },
        ],
        { duration: 500, delay: rnd(0, 250), easing: "ease-out", fill: "both" },
      );
    }
    for (var cj = 0; cj < 2; cj++) {
      var ch = dfxEl(
        L,
        "dschev",
        "left:" +
          (W * rnd(0.3, 0.7)).toFixed(0) +
          "px;top:" +
          (H * rnd(0.15, 0.85)).toFixed(0) +
          "px;font-size:" +
          (Math.max(18, W * 0.2) * rnd(0.75, 1.15)).toFixed(0) +
          "px",
        "\u276f\u276f",
      );
      ch.animate(
        [
          { transform: "translate(-50%,-50%) translateX(" + (-W * 1.1).toFixed(0) + "px)", opacity: 0 },
          { opacity: 0.85, offset: 0.3 },
          { transform: "translate(-50%,-50%) translateX(" + (W * 1.2).toFixed(0) + "px)", opacity: 0 },
        ],
        { duration: 520, delay: cj * 170, easing: "ease-in", fill: "both" },
      );
    }
    var T6 = dur * 0.6,
      cs = Math.max(18, W * 0.2);
    for (var tk = 0; tk < 16; tk++) {
      var px = -340 + tk * (340 / 16),
        u = 1 - Math.cbrt(Math.max(0, -px / 340)),
        at = u * T6,
        lw2 = rnd(W * 0.25, W * 0.55),
        t2 = dfxEl(
          L,
          "dsln",
          "left:" +
            (px - lw2 * 0.3) +
            "px;top:" +
            rnd(H * 0.06, H * 0.94) +
            "px;width:" +
            lw2 +
            "px;background:linear-gradient(90deg,transparent," +
            cols[tk % 3] +
            ")",
        );
      t2.animate(
        [
          { opacity: 0, transform: "scaleX(.3)" },
          { opacity: 0.95, transform: "scaleX(1)", offset: 0.12 },
          { opacity: 0, transform: "scaleX(.6) translateX(-12px)" },
        ],
        { duration: 520, delay: at, easing: "ease-out", fill: "both" },
      );
    }
    for (var tc = 0; tc < 4; tc++) {
      var cx2 = Math.max(-330, Math.min(-20, -300 + tc * 80 + rnd(-30, 30))),
        u2 = 1 - Math.cbrt(Math.max(0, -cx2 / 340)),
        cv = dfxEl(
          L,
          "dschev",
          "left:" +
            cx2 +
            "px;top:" +
            rnd(H * 0.15, H * 0.85).toFixed(0) +
            "px;font-size:" +
            (cs * rnd(0.75, 1.15)).toFixed(0) +
            "px",
          "\u276f\u276f",
        );
      cv.animate(
        [
          { transform: "translateY(-50%) scale(.6)", opacity: 0 },
          { transform: "translateY(-50%) scale(1)", opacity: 0.9, offset: 0.15 },
          { transform: "translateY(-50%) scale(1)", opacity: 0 },
        ],
        { duration: 600, delay: u2 * T6, easing: "ease-out", fill: "both" },
      );
    }
  } else if (dk === "nature") {
    var MW = dfxEl(
      L,
      "dmw",
      "left:" +
        -W +
        "px;top:" +
        -H +
        "px;width:" +
        3 * W +
        "px;height:" +
        3 * H +
        "px;--cw:" +
        W +
        "px;--ch:" +
        H +
        "px",
    );
    setTimeout(function () {
      MW.classList.add("dmwon");
    }, dur * 0.66);
    for (var rn = 0; rn < 26; rn++) {
      var dr = dfxEl(MW, "drain", "left:" + (W + rnd(-W * 0.4, W * 1.4)) + "px;top:" + (H - H * 0.6) + "px");
      dr.animate(
        [
          { transform: "translateY(0)", opacity: 0 },
          { opacity: 1, offset: 0.1 },
          { transform: "translateY(" + (H * 1.45).toFixed(0) + "px)", opacity: 1, offset: 0.95 },
          { opacity: 0 },
        ],
        { duration: rnd(450, 700), delay: rnd(0, dur * 0.62), easing: "linear", fill: "both" },
      );
    }
    var M = 9,
      ry = H * 0.93;
    for (var mi = 0; mi < M; mi++) {
      var fr,
        a5 = (mi / M) * 6.283,
        mx = W / 2 + Math.cos(a5) * W * 0.62,
        my = ry + Math.sin(a5) * H * 0.1,
        fr = Math.sin(a5) > 0,
        mu = dfxEl(
          fr ? L : MW,
          "dmush",
          "left:" +
            (fr ? mx : W + mx) +
            "px;top:" +
            (fr ? my : H + my) +
            "px;font-size:" +
            Math.max(14, W * 0.16) +
            "px;z-index:" +
            (Math.sin(a5) > 0 ? 3 : 1),
          "🍄",
        );
      mu.animate(
        [
          { transform: "translate(-50%,-30%) scale(0)", opacity: 1, filter: "none" },
          { transform: "translate(-50%,-30%) scale(0)", opacity: 1, offset: 0.2 + mi * 0.035 },
          { transform: "translate(-50%,-50%) scale(1.2)", opacity: 1, offset: 0.27 + mi * 0.035 },
          { transform: "translate(-50%,-50%) scale(1)", opacity: 1, filter: "none", offset: 0.58 },
          {
            transform: "translate(-50%,-50%) scale(1)",
            opacity: 1,
            filter: "drop-shadow(0 0 8px #b6ff8a)",
            offset: 0.66,
          },
          { transform: "translate(-50%,-50%) scale(1)", opacity: 1, filter: "none", offset: 0.8 },
          { transform: "translate(-50%,-50%) scale(.9)", opacity: 0 },
        ],
        { duration: dur + 500, easing: "ease-out", fill: "both" },
      );
    }
  } else if (dk === "undead") {
    for (var f = 0; f < 26; f++) {
      var a3 = rnd(0, 6.28),
        d3 = rnd(W * 0.9, W * 1.4),
        fe =
          f % 4
            ? dfxEl(L, "dfly2", "left:" + cx + "px;top:" + cy + "px")
            : dfxEl(L, "dfly3", "left:" + cx + "px;top:" + cy + "px", "🪰"),
        ox = rnd(-W * 0.35, W * 0.35),
        oy = rnd(-H * 0.4, H * 0.4),
        a4 = rnd(0, 6.28);
      A(
        fe,
        [
          {
            transform:
              "translate(calc(-50% + " +
              (Math.cos(a3) * d3).toFixed(0) +
              "px),calc(-50% + " +
              (Math.sin(a3) * d3).toFixed(0) +
              "px))",
            opacity: 0,
          },
          { opacity: 1, offset: 0.15 },
          {
            transform: "translate(calc(-50% + " + ox.toFixed(0) + "px),calc(-50% + " + oy.toFixed(0) + "px))",
            opacity: 1,
            offset: 0.5,
          },
          {
            transform:
              "translate(calc(-50% + " + (ox * 0.6).toFixed(0) + "px),calc(-50% + " + (oy * 0.6).toFixed(0) + "px))",
            opacity: 1,
            offset: 0.72,
          },
          {
            transform:
              "translate(calc(-50% + " +
              (Math.cos(a4) * W * 1.3).toFixed(0) +
              "px),calc(-50% + " +
              (Math.sin(a4) * W * 1.3).toFixed(0) +
              "px))",
            opacity: 0,
          },
        ],
        { duration: dur + 500, delay: rnd(0, 200), easing: "ease-in-out" },
      );
    }
    for (var bl = 0; bl < 6; bl++) {
      var rr = W * 0.55,
        blb = dfxEl(
          L,
          "drot",
          "left:" +
            (cx + rnd(-W * 0.4, W * 0.4) - rr) +
            "px;top:" +
            (cy + rnd(-H * 0.4, H * 0.4) - rr) +
            "px;width:" +
            2 * rr +
            "px;height:" +
            2 * rr +
            "px",
        );
      A(
        blb,
        [
          { transform: "scale(0)", opacity: 1 },
          { transform: "scale(0)", opacity: 1, offset: 0.12 },
          { transform: "scale(1.4)", opacity: 1, offset: 0.6 },
          { transform: "scale(1.6)", opacity: 0 },
        ],
        { duration: dur + 200, delay: bl * 100 },
      );
    }
  }
}
var DCK = null;
function lpos(d) {
  var op = d && d.offsetParent;
  if (!op) return null;
  var q = op.getBoundingClientRect();
  return [q.left + op.clientLeft - op.scrollLeft + d.offsetLeft, q.top + op.clientTop - op.scrollTop + d.offsetTop];
}
function dfxFind(fk) {
  var m = /^\d+\|([CTP]):(.*)#(\d+)$/.exec(fk || "");
  if (!m) return null;
  var n = 0,
    hit = null;
  Array.prototype.forEach.call(document.querySelectorAll("#handbar .hcard"), function (d) {
    if (hit) return;
    var t = d.classList.contains("tre") ? "T" : d.classList.contains("trp") ? "P" : "C",
      b = d.querySelector("b");
    if (t === m[1] && b && b.textContent === m[2] && ++n === +m[3]) hit = d;
  });
  return hit;
}
/* a card popup that slides along the popup row: the effect layer moves with the popup (tgt) */
var DFXTGT = null;
function dfxFollow(L, fk, d0, base, ms, tgt) {
  if (tgt && tgt.isConnected) {
    var tb = tgt.getBoundingClientRect(),
      tt = performance.now();
    (function tstep() {
      var tn = performance.now();
      if (!L.isConnected || !tgt.isConnected || tn - tt > ms) return;
      /* measured only while the popup comes in or the row slides */
      if (tn - tt > 700 && tn > CPMOVE) return void requestAnimationFrame(tstep);
      var q = tgt.getBoundingClientRect();
      L.style.transform = "translate(" + (q.left - tb.left).toFixed(1) + "px," + (q.top - tb.top).toFixed(1) + "px)";
      requestAnimationFrame(tstep);
    })();
    return;
  }
  if (!fk || !base) return;
  var t0 = performance.now();
  (function step() {
    if (!L.isConnected || performance.now() - t0 > ms) return;
    var e = (POL.el && POL.el[fk]) || d0;
    if (!e || !e.isConnected) {
      e = dfxFind(fk);
      if (e && POL.el) POL.el[fk] = e;
    }
    if (e && e.isConnected) {
      var p = lpos(e);
      if (p)
        L.style.transform = "translate(" + (p[0] - base[0]).toFixed(1) + "px," + (p[1] - base[1]).toFixed(1) + "px)";
    }
    requestAnimationFrame(step);
  })();
}
function drawCardAnim(d, dk, dl, el2, first) {
  var tgt = DFXTGT;
  DFXTGT = null;
  var dur = DRAWDUR[dk] || 900,
    r = d.getBoundingClientRect(),
    kf,
    ease = "ease-out",
    fk = DCK,
    lp0 = lpos(d);
  if (dk === "blood") {
    kf = [
      { transform: "scale(.1) rotate(-12deg)", opacity: 0 },
      { transform: "scale(.1) rotate(-12deg)", opacity: 0, offset: 0.5 },
      { transform: "scale(1.08) rotate(3deg)", opacity: 1, offset: 0.68 },
      { transform: "none", opacity: 1 },
    ];
    ease = "linear";
  } else if (dk === "treasure") {
    kf = [
      { transform: "translateY(42%) scale(.3)", opacity: 0 },
      { transform: "translateY(42%) scale(.3)", opacity: 0, offset: 0.28 },
      { transform: "translateY(-8%) scale(1.05)", opacity: 1, offset: 0.7 },
      { transform: "none", opacity: 1 },
    ];
    ease = "linear";
  } else if (dk === "nature") {
    kf = [
      { transform: "translateY(25%) scale(.4)", opacity: 0 },
      { transform: "translateY(25%) scale(.4)", opacity: 0, offset: 0.6 },
      { transform: "translateY(-3%) scale(1.02)", opacity: 1, offset: 0.85 },
      { transform: "none", opacity: 1 },
    ];
    ease = "linear";
  } else if (dk === "momentum") {
    kf = [
      { transform: "translateX(-340px) skewX(-25deg)", opacity: 1 },
      { transform: "translateX(14px) skewX(8deg)", offset: 0.6 },
      { transform: "none" },
    ];
    ease = "cubic-bezier(.1,.85,.2,1)";
  } else if (dk === "fate") {
    ease = "steps(1,end)";
    kf = [
      { opacity: 0, transform: "translate(0,0)", filter: "none" },
      {
        opacity: 1,
        transform: "translate(-6px,1px) skewX(8deg)",
        filter: "drop-shadow(4px 0 0 rgba(255,0,200,.8)) drop-shadow(-4px 0 0 rgba(0,255,255,.8))",
        offset: 0.1,
      },
      { opacity: 0.2, offset: 0.18 },
      { opacity: 1, transform: "translate(5px,-2px)", clipPath: "inset(20% 0 40% 0)", offset: 0.26 },
      {
        opacity: 1,
        transform: "translate(-3px,0) skewX(-6deg)",
        clipPath: "inset(0 0 0 0)",
        filter: "saturate(1.5) contrast(1.15) drop-shadow(-3px 0 0 rgba(255,0,200,.8))",
        offset: 0.36,
      },
      { opacity: 0, offset: 0.44 },
      { opacity: 1, transform: "translate(2px,1px)", clipPath: "inset(55% 0 10% 0)", offset: 0.52 },
      {
        opacity: 1,
        transform: "none",
        clipPath: "inset(0 0 0 0)",
        filter: "drop-shadow(2px 0 0 rgba(0,255,255,.7))",
        offset: 0.62,
      },
      { opacity: 1, transform: "translate(-1px,0)", offset: 0.75 },
      { opacity: 1, transform: "none", filter: "none", offset: 0.85 },
      { opacity: 1, transform: "none", filter: "none" },
    ];
  } else if (dk === "undead") {
    kf = [
      { opacity: 0, filter: "blur(8px) sepia(1) hue-rotate(220deg) brightness(.5)" },
      { opacity: 0, filter: "blur(8px) sepia(1) hue-rotate(220deg) brightness(.5)", offset: 0.42 },
      { opacity: 1, filter: "blur(2px) sepia(.6) hue-rotate(200deg) brightness(.8)", offset: 0.72 },
      { opacity: 1, filter: "none" },
    ];
    ease = "linear";
  } else if (dk === "greed") {
    kf = [
      { transform: "perspective(600px) rotateY(90deg) scale(.5)", filter: "brightness(2.2)", opacity: 0 },
      { transform: "perspective(600px) rotateY(90deg) scale(.5)", filter: "brightness(2.2)", opacity: 0, offset: 0.66 },
      {
        transform: "perspective(600px) rotateY(-12deg) scale(1.04)",
        filter: "brightness(1.3)",
        opacity: 1,
        offset: 0.86,
      },
      { transform: "none", filter: "none", opacity: 1 },
    ];
    ease = "linear";
  } else if (dk === "stars") {
    kf = STARKF;
    ease = "linear";
  } else if (dk === "stone") {
    kf = STONEKF;
    ease = "linear";
  } else if (dk === "forge") {
    kf = FORGEKF;
    ease = "linear";
  } else if (dk === "illusion") {
    kf = ILLKF;
    ease = "linear";
  } else if (dk === "spark") {
    kf = SPARKKF;
    ease = "ease-out";
  } else if (dk === "smoke") {
    kf = SMOKEKF;
    ease = "ease-out";
  } else if (dk === "sleet") {
    kf = SLEETKF;
    ease = "ease-out";
  } else if (dk === "beast") {
    kf = BEASTKF;
    ease = "linear";
  } else if (dk === "chord") {
    kf = CHORDKF;
    ease = "linear";
  } else if (dk === "eclipse") {
    kf = ECLIPSEKF;
    ease = "linear";
  } else if (dk === "arcana") {
    kf = ARCANAKF;
    ease = "linear";
  } else if (dk === "oath") {
    kf = OATHKF;
    ease = "ease-in-out";
  } else if (dk === "pact") {
    kf = PACTKF;
    ease = "ease-in-out";
  } else {
    var dist = Math.max(200, r.right + 60);
    kf = [
      { transform: "translateX(" + -dist + "px) rotate(-14deg)", opacity: 1 },
      { transform: "translateX(14px) rotate(3deg)", opacity: 1, offset: 0.78 },
      { transform: "translateX(-4px) rotate(-1deg)", offset: 0.9 },
      { transform: "none", opacity: 1 },
    ];
    dur = 700;
  }
  var a = d.animate(ease === "steps(1,end)" ? stepK(kf) : kf, {
    duration: dur,
    delay: dl,
    easing: ease === "steps(1,end)" ? "linear" : ease,
    fill: "backwards",
  });
  try {
    a.currentTime = el2;
  } catch (e) {}
  if (!first) return;
  setTimeout(function () {
    var rr =
      dk === "illusion" ||
      dk === "spark" ||
      dk === "smoke" ||
      dk === "sleet" ||
      dk === "beast" ||
      dk === "chord" ||
      dk === "eclipse" ||
      dk === "arcana" ||
      dk === "oath" ||
      dk === "pact" ||
      dk === "forge" ||
      dk === "stone" ||
      dk === "stars" ||
      dk === "greed" ||
      dk === "blood" ||
      dk === "treasure" ||
      dk === "undead" ||
      dk === "nature" ||
      dk === "momentum" ||
      !d.isConnected
        ? r
        : d.getBoundingClientRect();
    var L = dfxLayer(rr),
      W = rr.width,
      H = rr.height;
    setTimeout(function () {
      L.remove();
    }, dur + 900);
    try {
      dfxFollow(L, fk, d, rr === r ? lp0 : lpos(d), dur + 900, tgt);
    } catch (e) {}
    if (dk === "blood" || dk === "treasure" || dk === "undead" || dk === "nature" || dk === "momentum") {
      D0 = d;
      try {
        drawFx3(dk, L, W, H, dur);
      } catch (e) {}
      return;
    }
    if (dk === "blood") {
      var pool = dfxEl(L, "dpool", "left:50%;top:" + (H - 6) + "px");
      pool.animate(
        [
          { transform: "translate(-50%,-50%) scale(0,0)", opacity: 0 },
          { transform: "translate(-50%,-50%) scale(1,1)", opacity: 1, offset: 0.25 },
          { transform: "translate(-50%,-50%) scale(1.05,1)", opacity: 1, offset: 0.8 },
          { transform: "translate(-50%,-50%) scale(.9,.8)", opacity: 0 },
        ],
        { duration: dur + 500, fill: "both" },
      );
      for (var i = 0; i < 6; i++) {
        var dr = dfxEl(L, "ddrop", "left:" + rnd(10, W - 10) + "px;top:" + (H * 0.2 + rnd(0, H * 0.5)) + "px");
        dr.animate(
          [
            { transform: "translateY(0) scaleY(.3)", opacity: 0 },
            { transform: "translateY(0) scaleY(.3)", opacity: 0, offset: 0.55 },
            { transform: "translateY(0) scaleY(1)", opacity: 1, offset: 0.7 },
            { transform: "translateY(" + H * 0.6 + "px) scaleY(1.4)", opacity: 0 },
          ],
          { duration: dur + 400, delay: i * 60, fill: "both" },
        );
      }
    } else if (dk === "treasure") {
      var ch = dfxEl(L, "dchest", "left:50%;top:" + (H - 30) + "px"),
        lid = document.createElement("b");
      lid.className = "dlid";
      ch.appendChild(lid);
      ch.animate(
        [
          { transform: "translateX(-50%) scale(0)", opacity: 0 },
          { transform: "translateX(-50%) scale(1.1)", opacity: 1, offset: 0.15 },
          { transform: "translateX(-50%) scale(1)", opacity: 1, offset: 0.25 },
          { transform: "translateX(-50%) scale(1)", opacity: 1, offset: 0.8 },
          { transform: "translateX(-50%) scale(.8)", opacity: 0 },
        ],
        { duration: dur + 400, fill: "both" },
      );
      lid.animate(
        [
          { transform: "rotateX(0)" },
          { transform: "rotateX(0)", offset: 0.25 },
          { transform: "rotateX(-115deg)", offset: 0.4 },
          { transform: "rotateX(-115deg)" },
        ],
        { duration: dur + 400, fill: "both" },
      );
      var ray = dfxEl(L, "drays", "left:50%;top:" + (H - 30) + "px");
      ray.animate(
        [
          { opacity: 0, transform: "translate(-50%,-100%) scaleY(0)" },
          { opacity: 0, offset: 0.3 },
          { opacity: 1, transform: "translate(-50%,-100%) scaleY(1)", offset: 0.5 },
          { opacity: 0, transform: "translate(-50%,-100%) scaleY(1.2)" },
        ],
        { duration: dur + 400, fill: "both" },
      );
      for (var k = 0; k < 8; k++) {
        var sp = dfxEl(L, "dspark", "left:" + (W / 2 + rnd(-30, 30)) + "px;top:" + (H - 40) + "px", "✦");
        sp.animate(
          [
            { opacity: 0, transform: "translate(0,0)" },
            { opacity: 0, offset: 0.35 },
            { opacity: 1, transform: "translate(" + rnd(-40, 40) + "px," + -rnd(30, 90) + "px)", offset: 0.6 },
            { opacity: 0, transform: "translate(" + rnd(-50, 50) + "px," + -rnd(60, 120) + "px)" },
          ],
          { duration: dur + 300, fill: "both" },
        );
      }
    } else if (dk === "nature") {
      for (var n = 0; n < 8; n++) {
        var lf = dfxEl(L, "dleaf", "left:" + rnd(0, W) + "px;top:" + (H - 6) + "px", pk(["🌱", "🌿", "🍃"]));
        lf.animate(
          [
            { transform: "translate(-50%,0) scale(0)", opacity: 0 },
            { transform: "translate(-50%,-6px) scale(1.2)", opacity: 1, offset: 0.4 },
            { transform: "translate(-50%,-10px) scale(1)", opacity: 1, offset: 0.8 },
            { opacity: 0 },
          ],
          { duration: dur + 500, delay: n * 60, fill: "both" },
        );
      }
      for (var q = 0; q < 10; q++) {
        var dt = dfxEl(L, "ddirt", "left:" + rnd(0, W) + "px;top:" + (H - 2) + "px");
        dt.animate(
          [
            { transform: "translate(0,0)", opacity: 1 },
            { transform: "translate(" + rnd(-20, 20) + "px," + -rnd(10, 30) + "px)", opacity: 1, offset: 0.5 },
            { transform: "translate(" + rnd(-30, 30) + "px,6px)", opacity: 0 },
          ],
          { duration: 800, delay: rnd(0, 300), fill: "both" },
        );
      }
    } else if (dk === "momentum") {
      for (var s2 = 0; s2 < 12; s2++) {
        var ln = dfxEl(L, "dline", "top:" + rnd(0, H) + "px;width:" + rnd(60, 200) + "px");
        ln.animate(
          [
            { transform: "translateX(-100vw)", opacity: 0 },
            { opacity: 0.9, offset: 0.3 },
            { transform: "translateX(" + (W - 40) + "px)", opacity: 0 },
          ],
          { duration: dur * 0.8, delay: s2 * 30, easing: "cubic-bezier(.2,.8,.4,1)", fill: "both" },
        );
      }
    } else if (dk === "fate") {
      var sc = dfxEl(L, "dscan");
      sc.animate(
        [
          { opacity: 1, backgroundPosition: "0 0" },
          { opacity: 0, backgroundPosition: "0 30px" },
        ],
        { duration: dur * 0.7, easing: "steps(6,end)", fill: "both" },
      );
      for (var f2 = 0; f2 < 7; f2++) {
        var nm = dfxEl(
          L,
          "dnum",
          "left:" + rnd(-10, W + 10) + "px;top:" + rnd(0, H) + "px;font-size:" + rnd(14, 24).toFixed(0) + "px",
          String(1 + Math.floor(Math.random() * 20)),
        );
        nm.animate(
          [
            { transform: "translate(-50%,0) scale(.5)", opacity: 0 },
            { transform: "translate(-50%,-10px) scale(1)", opacity: 1, offset: 0.2 },
            { transform: "translate(-50%,-28px) scale(1)", opacity: 0.9, offset: 0.75 },
            { transform: "translate(-50%,-40px) scale(.8)", opacity: 0 },
          ],
          { duration: dur + 500, delay: f2 * 90, easing: "ease-out", fill: "both" },
        );
        (function (e) {
          var iv = setInterval(function () {
            e.textContent = String(1 + Math.floor(Math.random() * 20));
          }, 70);
          setTimeout(function () {
            clearInterval(iv);
          }, dur + 1300);
        })(nm);
      }
    } else if (dk === "undead") {
      for (var fl = 0; fl < 26; fl++) {
        var a2 = rnd(0, 6.28),
          R = rnd(90, 180),
          tx = rnd(8, W - 8),
          ty = rnd(8, H - 8),
          f3 = dfxEl(L, "dfly", "left:" + tx + "px;top:" + ty + "px");
        var kf2 = [
          {
            transform: "translate(" + (Math.cos(a2) * R).toFixed(0) + "px," + (Math.sin(a2) * R).toFixed(0) + "px)",
            opacity: 0,
          },
        ];
        for (var z = 1; z < 4; z++) {
          var t3 = z / 4;
          kf2.push({
            transform:
              "translate(" +
              (Math.cos(a2) * R * (1 - t3) + rnd(-20, 20)).toFixed(0) +
              "px," +
              (Math.sin(a2) * R * (1 - t3) + rnd(-20, 20)).toFixed(0) +
              "px)",
            opacity: 1,
          });
        }
        kf2.push({ transform: "translate(0,0)", opacity: 1, offset: 0.8 });
        kf2.push({ transform: "translate(0,0) scale(.3)", opacity: 0 });
        f3.animate(kf2, { duration: dur, delay: rnd(0, 150), easing: "ease-in-out", fill: "both" });
      }
    } else if (dk === "stars") {
      starDrawFx(L, W, H, dur);
    } else if (dk === "stone") {
      stoneDrawFx(L, W, H, dur);
    } else if (dk === "forge") {
      forgeDrawFx(L, W, H, dur);
    } else if (dk === "illusion") {
      illusionDrawFx(L, W, H, dur);
    } else if (dk === "spark") {
      sparkDrawFx(L, W, H, dur);
    } else if (dk === "smoke") {
      smokeDrawFx(L, W, H, dur);
    } else if (dk === "beast") {
      D0 = d;
      beastDrawFx(L, W, H, dur);
    } else if (dk === "chord") {
      chordDrawFx(L, W, H, dur);
    } else if (dk === "eclipse") {
      eclipseDrawFx(L, W, H, dur);
    } else if (dk === "arcana") {
      arcanaDrawFx(L, W, H, dur);
    } else if (dk === "oath") {
      oathDrawFx(L, W, H, dur);
    } else if (dk === "pact") {
      pactDrawFx(L, W, H, dur);
    } else if (dk === "sleet") {
      sleetDrawFx(L, W, H, dur);
      if (!reduceMo()) sleetRuneText(d, dur * 0.65, dur * 0.6, true);
    } else if (dk === "greed") {
      var CS = Math.min(W, H) * 0.48,
        coin = dfxEl(
          L,
          "dtoss",
          "left:" +
            (W / 2 - CS / 2) +
            "px;top:" +
            (H / 2 - CS / 2) +
            "px;width:" +
            CS +
            "px;height:" +
            CS +
            "px;font-size:" +
            CS * 0.45 +
            "px",
          "g",
        ),
        shd = dfxEl(
          L,
          "dtshd",
          "left:" +
            (W / 2 - CS * 0.6) +
            "px;top:" +
            (H * 0.5 + CS * 0.55) +
            "px;width:" +
            CS * 1.2 +
            "px;height:" +
            CS * 0.22 +
            "px",
        );
      var T = dur,
        N = 32,
        kf2 = [],
        sk = [];
      for (var q = 0; q <= N; q++) {
        var t = q / N,
          h = -H * 0.75 * 4 * t * (1 - t),
          ang = t * Math.PI * 12,
          sy = Math.abs(Math.cos(ang));
        kf2.push({
          transform:
            "translateY(" +
            h.toFixed(1) +
            "px) scaleY(" +
            Math.max(0.08, sy).toFixed(2) +
            ") scale(" +
            (1 + -h / (H * 2)).toFixed(2) +
            ")",
          filter: Math.cos(ang) >= 0 ? "brightness(1)" : "brightness(.75)",
          offset: t * 0.64,
        });
        sk.push({
          transform: "scale(" + (1 - -h / (H * 1.2)).toFixed(2) + ")",
          opacity: Math.max(0.15, 1 - -h / (H * 1.1)).toFixed(2),
          offset: t * 0.64,
        });
      }
      kf2.push({ transform: "translateY(0) scale(1)", filter: "brightness(1.8)", offset: 0.66 });
      kf2.push({
        transform: "translateY(-4%) scale(1.4) rotateY(90deg)",
        filter: "brightness(2.4)",
        opacity: 0,
        offset: 0.72,
      });
      kf2.push({ opacity: 0 });
      kf2[0].opacity = 0;
      kf2[1].opacity = 1;
      sk.push({ opacity: 0, offset: 0.7 });
      sk.push({ opacity: 0 });
      coin.animate(kf2, { duration: T, easing: "linear", fill: "both" });
      shd.animate(sk, { duration: T, easing: "linear", fill: "both" });
      for (var sp = 0; sp < 10; sp++) {
        var e = dfxEl(
          L,
          "dspark",
          "left:" + (W / 2 + rnd(-W * 0.45, W * 0.45)) + "px;top:" + (H / 2 + rnd(-H * 0.4, H * 0.4)) + "px",
        );
        e.animate(
          [
            { opacity: 0, transform: "scale(.3)" },
            { opacity: 0, offset: 0.66 },
            { opacity: 1, transform: "scale(1.4)", offset: 0.8 },
            { opacity: 0, transform: "scale(.3)" },
          ],
          { duration: T + 300, delay: rnd(0, 200), fill: "both" },
        );
      }
    }
  }, dl);
}

function fresh(s0, t0, z0) {
  syncAct();
  var s = s0 || 1 + Math.floor(Math.random() * 2e9);
  G = null;
  logs = [];
  build(s, null, t0 || pickType(), (!crMapOn() && z0) || pickSize());
  newGame();
  G.off = seatArr(0).map(function (x, k) {
    return k > 0 && ACT.indexOf(k) < 0;
  });
  log("A new continent rises from the sea.");
  render();
  save();
  netMapAll();
}
document.getElementById("newmap").addEventListener("click", function () {
  perform({ a: "newmap" });
});

document.addEventListener("keydown", function (e) {
  if (sbFree() && sel >= 0 && !e.ctrlKey && !e.metaKey && !e.altKey && e.key >= "0" && e.key <= "4" && !/^(BUTTON|INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))
    perform({ a: "give", zone: sel, owner: +e.key });
});
