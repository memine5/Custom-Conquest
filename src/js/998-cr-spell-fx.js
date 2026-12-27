/* ===== Corruption, step 2: how a spell looks and sounds =====
   Every cast is one entry in G.cr.fxq (k "cast": id, at, c the middle, from, ks who it hits, w one line, o 1 = an Omen is announced, 2 = it
   lands). Each screen shows them one after another (CRSQ): the black card, 0.45 s later the picture and its sound. The view never moves; an
   arrow at the edge points to what is off screen. Pictures (CRSPIC) start from the ground under the target; size by mana: up to 2 small, up
   to 6 medium, Omens big. Marks on the map stand still and belong to crDraw's layer, so they are only drawn when something changed. */
var CRSQ = { q: [], cur: null, t: 0, log: [] };
function crCastShow(e, rem) {
  CRPLAY.log.push("cast");
  CRSQ.log.push(e.id + (e.o ? ":" + e.o : ""));
  if (CRSQ.log.length > 60) CRSQ.log.shift();
  e = Object.assign({ w0: Date.now() }, e);
  if (e.cn) crCtrSeen(e, rem);
  CRSQ.q.push(e);
  crCastPump();
}
function crCastPump() {
  if (CRSQ.cur && CRSQ.q.length && Date.now() - CRSQ.cur.t0 > 1200 * gqK()) crCastEnd();
  if (CRSQ.cur || !CRSQ.q.length) return;
  var e = CRSQ.q[0];
  /* a battle or a big moment on this screen goes first, for a while; not when the spell can still be stopped, because time runs */
  if (!e.cn && (arBusy() || MOM.cur) && Date.now() - e.w0 < 8000) {
    clearTimeout(CRSQ.t);
    CRSQ.t = setTimeout(crCastPump, 300);
    return;
  }
  CRSQ.q.shift();
  if (UI.screen !== "game" || !G || !G.cr) return crCastPump();
  var S = CRSPELL[e.id],
    wrap = document.querySelector(".mapwrap");
  if (!S || !wrap) return;
  e.t0 = Date.now();
  CRSQ.cur = e;
  e.el = crCard(e, S);
  crCardAside(e);
  wrap.appendChild(e.el);
  crSound("whisper");
  /* a spell that can be stopped shows its picture when the time is up */
  var cw = e.cn && crCtrWin(),
    ho = cw && cw.id === e.id ? cw.rem + 300 : 0;
  e.pt = setTimeout(function () {
    if (ho) crCtrOver(e.el);
    crSpellPic(e, S);
  }, ho || 450 * gqK());
  e.et = setTimeout(
    function () {
      crCastEnd();
      crCastPump();
    },
    ho + (e.o ? 3600 : ho ? 1500 : 2600) * gqK(),
  );
  if (CRSQ.q.length) {
    clearTimeout(CRSQ.t);
    CRSQ.t = setTimeout(crCastPump, 1500 * gqK());
  }
}
/* the card gives way when it would cover its own target: to the side, on a narrow map to the bottom */
function crCardAside(e) {
  var v = CAM.vb,
    at = crCells(e.at),
    c = cells[e.c !== undefined ? e.c : at[0]];
  if (!c || !v || !at.length) return;
  var x = (c.p[0] - v[0]) / v[2],
    y = (c.p[1] - v[1]) / v[3];
  if (y > 0.55 || x < 0.1 || x > 0.9) return;
  if (VPS.w < 1100 || document.body.classList.contains("mob")) e.el.classList.add("lo");
  else if (x > 0.2 && x < 0.8) e.el.classList.add(x > 0.5 ? "le" : "ri");
}
function crCastEnd() {
  var e = CRSQ.cur;
  if (!e) return;
  CRSQ.cur = null;
  clearTimeout(e.et);
  var d = e.el;
  if (!d) return;
  if (d.animate && !reduceMo()) {
    d.style.pointerEvents = "none";
    d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: "forwards" });
    setTimeout(function () {
      d.remove();
    }, 200);
  } else d.remove();
}
function crCard(e, S) {
  var d = mk(e.cn ? "div" : "button", null, "crcard" + (e.o ? " om" : "")),
    h = mk("span", null, "crch"),
    b = mk("span", null, "crcb");
  d.type = "button";
  d.title = "Click to go on";
  h.appendChild(mk("i", S.ic));
  h.appendChild(mk("b", (e.o === 1 ? "Omen: " : "") + S.n));
  d.appendChild(h);
  b.textContent = S.d;
  d.appendChild(b);
  if (crGpOn() && !e.o) d.appendChild(mk("span", "Cast by " + crGpName(), "crcw crcby"));
  if (e.w) d.appendChild(mk("span", e.w, "crcw"));
  /* the cracks are one still drawing behind the text */
  var v = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  v.setAttribute("viewBox", "0 0 300 100");
  v.setAttribute("preserveAspectRatio", "none");
  v.setAttribute("aria-hidden", "true");
  el("path", { d: "M0 18L22 26L30 44L52 50M22 26L46 14L60 0M300 70L276 62L262 74L240 100M276 62L268 40L300 24M120 100L132 86L160 90L172 100M210 0L204 12L222 20", fill: "none", stroke: "#4b1f86", "stroke-width": 4 }, v);
  el("path", { d: "M0 18L22 26L30 44L52 50M22 26L46 14L60 0M300 70L276 62L262 74L240 100M276 62L268 40L300 24M120 100L132 86L160 90L172 100M210 0L204 12L222 20", fill: "none", stroke: "#b478ff", "stroke-width": 1.4 }, v);
  d.insertBefore(v, d.firstChild);
  if (e.cn) crCtrCard(e, d);
  d.addEventListener("click", function () {
    /* online the card stays while somebody may still stop the spell */
    if (e.cn && crCtrWin()) {
      if (NET.role !== "solo") return;
      clearTimeout(e.pt);
      crCtrGone();
      crSpellPic(e, S);
    }
    crCastEnd();
    crSkip();
    crCastPump();
  });
  if (d.animate && !reduceMo())
    d.animate(
      [
        { opacity: 0, scale: ".86 .2" },
        { opacity: 1, scale: "1.03 1.06", offset: 0.7 },
        { opacity: 1, scale: "1" },
      ],
      { duration: 280, easing: "ease-out" },
    );
  return d;
}
/* ---- the arrow at the edge ---- */
function crEdgeArrow(n, ic) {
  var wrap = document.querySelector(".mapwrap"),
    v = CAM.vb,
    c = cells[n];
  if (!wrap || !c || !v) return;
  var fx = (c.p[0] - v[0]) / v[2],
    fy = (c.p[1] - v[1]) / v[3];
  if (fx > 0.02 && fx < 0.98 && fy > 0.02 && fy < 0.98) return;
  var a = (Math.atan2(fy - 0.5, fx - 0.5) * 180) / Math.PI,
    b = mk("button", null, "crarrow");
  b.type = "button";
  b.title = "Show it on the map";
  b.style.left = Math.max(5, Math.min(95, fx * 100)) + "%";
  b.style.top = Math.max(16, Math.min(82, fy * 100)) + "%";
  b.appendChild(mk("span", ic));
  var ar = mk("i", "➤");
  ar.style.transform = "rotate(" + a.toFixed(0) + "deg)";
  b.appendChild(ar);
  b.addEventListener("click", function () {
    umGlide(n);
    b.remove();
  });
  wrap.appendChild(b);
  setTimeout(function () {
    b.remove();
  }, 3200 * gqK());
}
/* ---- pictures ---- */
function crSpellPic(e, S) {
  var at = crCells(e.at);
  if (!G || !G.cr) return;
  crSound(e.o === 1 ? "omen" : "s-" + e.id, at.length);
  if (!at.length) return;
  var mid = e.c !== undefined && at.indexOf(e.c) >= 0 ? e.c : at[0];
  crEdgeArrow(mid, S.ic);
  if (reduceMo() || !document.body.animate) return;
  var lv = Math.min(fxLevel(), fxSlot(1300) ? 2 : 0),
    s = S.omen ? 2 : S.c > 2 ? 1.25 : 0.85;
  try {
    if (lv < 1) {
      crFlash(at, "#6a2fc0", 700, 0.6);
      crPopUp(mid, S.ic, 24, 900);
    } else if (e.o === 1) crOmenPic(at, mid, S, lv);
    else CRSPIC[e.id](at, e, lv, s, mid);
  } catch (er) {
    console.error("Spell picture failed: " + e.id, er);
  }
}
/* a drawing on a space: its own group, s times as big, gone after ms */
function crPad(n, s, ms, dy) {
  var c = cells[n],
    g = el("g", { transform: "translate(" + c.p[0].toFixed(1) + "," + (c.p[1] + (dy || 0)).toFixed(1) + ") scale(" + s + ")", "pointer-events": "none" }, pfxTop());
  polKill(g, ms * gqK() + 80);
  return g;
}
function crBit(g, tag, at, fr, ms, dl, ease) {
  var x = el(tag, at, g);
  x.style.transformBox = "view-box";
  x.style.transformOrigin = "0 0";
  x.animate(fr, { duration: ms, delay: dl || 0, easing: ease || "ease-out", fill: "both" });
  return x;
}
/* the ground opens: a black gap with a violet rim that closes again */
function crMaw(g, w, ms, dl) {
  crBit(
    g,
    "path",
    { d: "M" + -w + " 0L" + -w * 0.6 + " -6L" + -w * 0.3 + " -3.5L0 -8L" + w * 0.35 + " -4L" + w * 0.65 + " -6.5L" + w + " 0L" + w * 0.6 + " 6L" + w * 0.25 + " 3.5L" + -w * 0.1 + " 8L" + -w * 0.5 + " 4.5Z", fill: "#08040d", stroke: "#a45cff", "stroke-width": 1.8, "stroke-linejoin": "round" },
    [
      { opacity: 1, transform: "scale(.15,0)" },
      { opacity: 1, transform: "scale(1,1)", offset: 0.2 },
      { opacity: 1, transform: "scale(1,1)", offset: 0.75 },
      { opacity: 0, transform: "scale(1,0)" },
    ],
    ms,
    dl,
  );
}
/* a line that draws itself, then fades */
function crStroke(g, d, col, w, ms, dl) {
  var x = el("path", { d: d, fill: "none", stroke: col, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round", pathLength: 1, "stroke-dasharray": 1 }, g);
  x.animate([{ strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, offset: 0.4 }, { strokeDashoffset: 0, opacity: 1, offset: 0.7 }, { strokeDashoffset: 0, opacity: 0 }], { duration: ms, delay: dl || 0, fill: "both", easing: "ease-out" });
  return x;
}
/* something comes up out of the gap and sinks back */
function crUp(g, tag, at, ms, dl, h) {
  return crBit(
    g,
    tag,
    at,
    [
      { opacity: 0, transform: "translate(0," + (h || 14) + "px) scale(.7,.1)" },
      { opacity: 1, transform: "translate(0,0) scale(1,1.08)", offset: 0.28 },
      { opacity: 1, transform: "translate(0,0) scale(1)", offset: 0.7 },
      { opacity: 0, transform: "translate(0," + (h || 14) + "px) scale(.8,.1)" },
    ],
    ms,
    dl,
  );
}
function crSome(at, lv, a, b) {
  return at.slice(0, lv > 1 ? a : b);
}
var CRHAND = "M-6 4C-7-4-8-8-11-13C-12-16-9-17-8-14L-5-7L-6-18C-6-21-3-21-3-18L-1-8L1-20C1-23 4-23 4-20L3-8L7-17C8-20 11-18 10-15L6-4C5 0 5 2 6 4Z",
  CRSHADE = "M-8 7C-11 0-8-9 0-10C8-9 11 0 8 7L5 4L2.5 9L0 5L-2.5 9L-5 4Z";
function crOmenPic(at, mid, S, lv) {
  crFlash(at, "#8f45e6", 1500, 0.55);
  var g = crPad(mid, 1.6, 2000);
  crMaw(g, 26, 1900, 0);
  [0, 1, 2].slice(0, lv + 1).forEach(function (i) {
    crBit(g, "circle", { r: 44, fill: "none", stroke: i % 2 ? "#ff9be0" : "#c79aff", "stroke-width": 2.6 }, [{ opacity: 0, transform: "scale(1.9)" }, { opacity: 1, transform: "scale(.75)", offset: 0.6 }, { opacity: 0, transform: "scale(.6)" }], 1000, i * 260, "ease-in");
  });
  crPopUp(mid, S.ic, 46, 1900, 150);
}
var CRSPIC = {
  /* roots break out and run to the new spaces */
  creep: function (at, e, lv, s) {
    CRPIC.crack(at, e, lv);
    crSome(at, lv, 3, 2).forEach(function (n, i) {
      var g = crPad(n, s, 1700);
      [-1, 1, -0.4, 0.5].forEach(function (d, j) {
        crStroke(g, "M0 4C" + d * 12 + " -4 " + d * 18 + " 12 " + d * 28 + " " + (j > 1 ? -16 : 3) + "s" + d * 10 + " -9 " + d * 15 + " -4", j % 2 ? "#43285f" : "#6d38b8", 5 - j, 1400, i * 160 + j * 60);
      });
    });
  },
  /* black fog rolls out of the ground over the region */
  fog: function (at, e, lv, s) {
    crFlash(at, "#120a1c", 1700, 0.85);
    crSome(at, lv, 9, 4).forEach(function (n, i) {
      var g = crPad(n, s, 2100);
      [-15, 2, 16].forEach(function (x, j) {
        crBit(g, "ellipse", { cx: x, cy: j * 3 - 4, rx: 17, ry: 9, fill: j === 1 ? "#3b2456" : "#160d22", "fill-opacity": 0.85 }, [{ opacity: 0, transform: "translate(0,14px) scale(.3)" }, { opacity: 0.95, transform: "scale(1)", offset: 0.4 }, { opacity: 0, transform: "translate(" + (x < 0 ? -16 : 16) + "px,-6px) scale(1.5)" }], 1700, i * 70 + j * 90);
      });
    });
  },
  /* one huge root closes around the space */
  root: function (at, e, lv, s, mid) {
    crFlash(at, "#2f1a12", 1300, 0.7);
    var g = crPad(mid, s, 2000);
    crMaw(g, 28, 1800, 0);
    crStroke(g, "M-24 6C-34-24 4-34 14-14S-4 16-16 4S-6-20 10-6", "#1d1129", 11, 1800, 100);
    crStroke(g, "M-24 6C-34-24 4-34 14-14S-4 16-16 4S-6-20 10-6", "#7a4bb0", 4, 1800, 100);
    if (lv > 1)
      at.slice(1, 7).forEach(function (n, i) {
        var h = crPad(n, 0.9, 1800);
        crStroke(h, "M-16 6C-10-14 10-14 16 6M-8 0l-4-7M8 0l4-7", "#5a3a80", 4, 1500, 300 + i * 60);
      });
  },
  /* a whirl opens under the group and spits it out elsewhere */
  road: function (at, e, lv, s, mid) {
    [e.from, mid].forEach(function (n, i) {
      if (n === undefined || !cells[n] || !crShownAt(n)) return;
      var g = crPad(n, s, 2000);
      crBit(g, "ellipse", { rx: 25, ry: 13, fill: "#08040d", stroke: "#a45cff", "stroke-width": 2 }, [{ opacity: 0, transform: "scale(.1)" }, { opacity: 1, transform: "scale(1)", offset: 0.3 }, { opacity: 1, transform: "scale(1)", offset: 0.7 }, { opacity: 0, transform: "scale(.1)" }], 1100, i * 550);
      crBit(g, "path", { d: "M-19 0C-17-9 14-10 14-1S-10 7-10 0S5-4 5 0", fill: "none", stroke: "#e3a8ff", "stroke-width": 2.2, "stroke-linecap": "round" }, [{ opacity: 0, transform: "rotate(0deg) scale(.4)" }, { opacity: 1, transform: "rotate(" + (i ? -200 : 200) + "deg) scale(1)", offset: 0.5 }, { opacity: 0, transform: "rotate(" + (i ? -420 : 420) + "deg) scale(.2)" }], 1100, i * 550, "linear");
      if (i) crUp(g, "path", { d: CRSHADE, fill: "#150b20", stroke: "#c79aff", "stroke-width": 1.4 }, 1000, 700, 16);
    });
  },
  /* the black sea climbs over every edge at once */
  tide: function (at, e, lv, s) {
    crFlash(at, "#07030c", 2300, 0.95);
    crFlash(at, "#a45cff", 900, 0.5);
    crSome(at, lv, 14, 6).forEach(function (n, i) {
      var g = crPad(n, 1.1, 2400);
      crBit(g, "path", { d: "M-28 10C-24-16 -4-24 6-14C12-8 6-2 0-4C6 4 18 6 28 10Z", fill: "#120822", stroke: "#b478ff", "stroke-width": 2 }, [{ opacity: 0, transform: "translate(-14px,16px) scale(.4,.1)" }, { opacity: 1, transform: "translate(0,0) scale(1.1)", offset: 0.4 }, { opacity: 0, transform: "translate(16px,8px) scale(1.2,.3)" }], 1300, i * 65);
    });
    setTimeout(function () {
      crQuake(5, 700);
    }, 300 * gqK());
  },
  /* shades are pulled together and sewn shut */
  knit: function (at, e, lv, s, mid) {
    var g = crPad(mid, s, 1900);
    crMaw(g, 20, 1700, 0);
    [-26, -13, 13, 26].forEach(function (x, i) {
      crBit(g, "path", { d: CRSHADE, fill: "#150b20", stroke: "#8f45e6", "stroke-width": 1.4 }, [{ opacity: 0, transform: "translate(" + x + "px,10px) scale(.6)" }, { opacity: 1, transform: "translate(" + x + "px,-8px) scale(.7)", offset: 0.35 }, { opacity: 0, transform: "translate(0,-6px) scale(.5)" }], 750, i * 60, "ease-in");
    });
    crUp(g, "path", { d: "M-15 9L-16-4L-10-13L0-16L10-13L16-4L15 9L6 12H-6Z", fill: "#0f0818", stroke: "#c79aff", "stroke-width": 1.8 }, 1300, 520, 10);
    crStroke(g, "M-11-8l5 4-5 4 5 4M-2-12l4 5-4 5 4 5-4 5M11-8l-5 4 5 4-5 4", "#ff9be0", 1.7, 1050, 700);
  },
  /* it swells, tears and small ones fly out */
  burst: function (at, e, lv, s, mid) {
    var g = crPad(mid, s, 1500);
    crBit(g, "path", { d: CRSHADE, fill: "#1c0f2b", stroke: "#ff9be0", "stroke-width": 1.4 }, [{ opacity: 1, transform: "scale(1)" }, { opacity: 1, transform: "scale(2.4,2)", offset: 0.75 }, { opacity: 0, transform: "scale(3)" }], 480, 0, "ease-in");
    crBit(g, "circle", { r: 34, fill: "none", stroke: "#e3a8ff", "stroke-width": 4 }, [{ opacity: 0, transform: "scale(.2)" }, { opacity: 1, transform: "scale(.4)", offset: 0.1 }, { opacity: 0, transform: "scale(1.1)" }], 600, 440);
    for (var i = 0; i < (lv > 1 ? 8 : 5); i++) {
      var a = i * 0.785 + 0.3;
      crBit(g, "path", { d: CRSHADE, fill: "#150b20", stroke: "#a45cff", "stroke-width": 1.4 }, [{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, transform: "translate(" + (Math.cos(a) * 24).toFixed(0) + "px," + (Math.sin(a) * 15 - 8).toFixed(0) + "px) scale(.6)", offset: 0.5 }, { opacity: 0, transform: "translate(" + (Math.cos(a) * 34).toFixed(0) + "px," + (Math.sin(a) * 20 + 6).toFixed(0) + "px) scale(.5)" }], 760, 440);
    }
  },
  /* shades sink into the ground, a red vein runs to the god */
  feed: function (at, e, lv, s, mid) {
    var g = crPad(mid, s, 1800),
      gd = G.cr.god.st === "walk" ? G.cr.god.at : crHearts().length ? crHearts()[0].at : -1;
    crMaw(g, 24, 1500, 0);
    [-14, 0, 14].forEach(function (x, i) {
      crBit(g, "path", { d: CRSHADE, fill: "#150b20", stroke: "#ff5a6e", "stroke-width": 1.3 }, [{ opacity: 1, transform: "translate(" + x + "px,-9px) scale(.8)" }, { opacity: 0, transform: "translate(" + x * 0.4 + "px,8px) scale(.6,.1)" }], 700, 160 + i * 110, "ease-in");
    });
    if (gd >= 0 && gd !== mid) {
      var a = cells[mid].p,
        b = cells[gd].p,
        L = el("g", { "pointer-events": "none" }, pfxTop());
      crStroke(L, "M" + a[0] + " " + a[1] + "Q" + (a[0] + b[0]) / 2 + " " + ((a[1] + b[1]) / 2 + 30) + " " + b[0] + " " + b[1], "#ff4d6a", 3.4, 1100, 500);
      polKill(L, 1700 * gqK());
      crRing(gd, 52, "#ff4d6a", 700, 4, 950);
    }
  },
  /* stones tilt and hands reach out of the graves */
  grave: function (at, e, lv, s) {
    crSome(at, lv, 7, 3).forEach(function (n, i) {
      var g = crPad(n, s, 2000);
      crMaw(g, 18, 1700, i * 70);
      crUp(g, "path", { d: "M-20 6V-8C-20-17-8-17-8-8V6Z", fill: "#4d4659", stroke: "#1a1424", "stroke-width": 1.4 }, 1500, i * 70, 10);
      crUp(el("g", { transform: "translate(8,3)" }, g), "path", { d: CRHAND, fill: "#241337", stroke: "#b478ff", "stroke-width": 1.3 }, 1300, 250 + i * 70, 20);
    });
  },
  /* an eye gives the order, a line of light runs to the goal */
  command: function (at, e, lv, s, mid) {
    if (e.from !== undefined && cells[e.from]) {
      var a = cells[e.from].p,
        b = cells[mid].p,
        h = crPad(e.from, s, 1500, -6),
        L = el("g", { "pointer-events": "none" }, pfxTop());
      crUp(h, "path", { d: "M-15-8C-8-18 8-18 15-8C8 1-8 1-15-8Z", fill: "#120718", stroke: "#c79aff", "stroke-width": 1.8 }, 1300, 0, 10);
      crUp(h, "ellipse", { cx: 0, cy: -8, rx: 2.6, ry: 6.5, fill: "#ffe27a" }, 1200, 120, 10);
      crStroke(L, "M" + a[0] + " " + a[1] + "Q" + (a[0] + b[0]) / 2 + " " + ((a[1] + b[1]) / 2 - 24) + " " + b[0] + " " + b[1], "#c79aff", 2.6, 1100, 250);
      polKill(L, 1450 * gqK());
    }
    crSome(at, lv, 3, 1).forEach(function (n) {
      crRing(n, 34, "#ff5a8a", 700, 3, 650);
    });
  },
  /* violet flames lick up around the group */
  gift: function (at, e, lv, s, mid) {
    var g = crPad(mid, s, 1700);
    crMaw(g, 24, 1500, 0);
    [-18, -9, 0, 9, 18].slice(lv > 1 ? 0 : 1, lv > 1 ? 5 : 4).forEach(function (x, i) {
      crUp(g, "path", { d: "M" + (x - 5) + " 2C" + (x - 7) + "-8 " + (x - 1) + "-12 " + x + "-24C" + (x + 3) + "-13 " + (x + 7) + "-8 " + (x + 5) + " 2Z", fill: i % 2 ? "#e3a8ff" : "#8f45e6", "fill-opacity": 0.9 }, 1100, i * 80, 6);
    });
    crBit(g, "path", { d: "M-7-26L0-34L7-26M-7-19L0-27L7-19", fill: "none", stroke: "#fff", "stroke-width": 2.6, "stroke-linecap": "round" }, [{ opacity: 0, transform: "translate(0,14px)" }, { opacity: 1, transform: "translate(0,0)", offset: 0.5 }, { opacity: 0, transform: "translate(0,-10px)" }], 1000, 350);
  },
  /* black hands rise and hold the boots of whoever stands there */
  grasp: function (at, e, lv, s) {
    crFlash(at, "#1a0c2a", 1500, 0.75);
    crSome(at, lv, 8, 4).forEach(function (n, i) {
      var g = crPad(n, s, 1900);
      crMaw(g, 22, 1700, i * 50);
      [-13, 1, 14].slice(0, lv > 1 ? 3 : 2).forEach(function (x, j) {
        var h = el("g", { transform: "translate(" + x + ",4) rotate(" + (x * 0.8).toFixed(0) + ")" }, g);
        crUp(h, "path", { d: CRHAND, fill: "#0c0712", stroke: "#a45cff", "stroke-width": 1.4 }, 1400, 120 + i * 50 + j * 110, 20);
      });
    });
  },
  /* rings run inwards: the earth swallows itself */
  sink: function (at, e, lv, s) {
    crSome(at, lv, 8, 4).forEach(function (n, i) {
      var g = crPad(n, s, 1900);
      crBit(g, "ellipse", { rx: 26, ry: 14, fill: "#1b120b", stroke: "#6b4a2a", "stroke-width": 1.6 }, [{ opacity: 0, transform: "scale(.4)" }, { opacity: 0.95, transform: "scale(1)", offset: 0.25 }, { opacity: 0.95, transform: "scale(1)", offset: 0.7 }, { opacity: 0, transform: "scale(.9)" }], 1600, i * 60);
      [0, 1, 2].slice(0, lv + 1).forEach(function (j) {
        crBit(g, "ellipse", { rx: 25, ry: 13, fill: "none", stroke: j % 2 ? "#a45cff" : "#a07a4a", "stroke-width": 2 }, [{ opacity: 0, transform: "scale(1)" }, { opacity: 1, transform: "scale(.8) translate(0,1px)", offset: 0.2 }, { opacity: 0, transform: "scale(.05) translate(0,8px)" }], 900, 150 + i * 60 + j * 240, "ease-in");
      });
    });
  },
  /* bubbles of rot rise and burst */
  rotb: function (at, e, lv, s) {
    crFlash(at, "#3c5a12", 1100, 0.55);
    crSome(at, lv, 8, 4).forEach(function (n, i) {
      var g = crPad(n, s, 1900);
      crMaw(g, 22, 1600, i * 60);
      [-14, -4, 6, 15].forEach(function (x, j) {
        crBit(g, "circle", { cx: x, cy: 0, r: 4 + (j % 3) * 2, fill: j % 2 ? "#4d6e17" : "#26380c", stroke: "#a8cf4a", "stroke-width": 1.2 }, [{ opacity: 0, transform: "translate(0,6px) scale(.8)" }, { opacity: 1, transform: "translate(0,-10px)", offset: 0.4 }, { opacity: 0, transform: "translate(0,-28px)" }], 900, 150 + i * 60 + j * 130);
      });
    });
  },
  /* jaws come out of the ground and shut over the group */
  swallow: function (at, e, lv, s, mid) {
    var g = crPad(mid, s, 1900),
      up = "M-30 0C-28-26 28-26 30 0L24-3L19 6L13-5L7 6L0-6L-7 6L-13-5L-19 6L-24-3Z";
    crMaw(g, 32, 1700, 0);
    crBit(g, "path", { d: up, fill: "#170a1c", stroke: "#ff5a8a", "stroke-width": 1.8, "stroke-linejoin": "round" }, [{ opacity: 0, transform: "translate(0,10px) scale(1,.1)" }, { opacity: 1, transform: "translate(0,-16px)", offset: 0.35 }, { opacity: 1, transform: "translate(0,-15px)", offset: 0.55 }, { opacity: 1, transform: "translate(0,2px)", offset: 0.68 }, { opacity: 0, transform: "translate(0,12px) scale(1,.1)" }], 1500, 80);
    crBit(g, "path", { d: up, fill: "#170a1c", stroke: "#ff5a8a", "stroke-width": 1.8, "stroke-linejoin": "round" }, [{ opacity: 0, transform: "translate(0,10px) scale(1,-.1)" }, { opacity: 1, transform: "translate(0,12px) scale(1,-1)", offset: 0.35 }, { opacity: 1, transform: "translate(0,11px) scale(1,-1)", offset: 0.55 }, { opacity: 1, transform: "translate(0,3px) scale(1,-1)", offset: 0.68 }, { opacity: 0, transform: "translate(0,14px) scale(1,-.1)" }], 1500, 80);
    setTimeout(function () {
      crQuake(3, 260);
    }, 1050 * gqK());
  },
  /* tendrils creep up, an eye opens over the group and pulls the strings */
  possess: function (at, e, lv, s, mid) {
    var g = crPad(mid, s, 2000);
    crMaw(g, 26, 1800, 0);
    [-18, -6, 6, 18].forEach(function (x, i) {
      crStroke(g, "M" + x + " 6C" + x * 1.5 + " -8 " + x * 0.4 + " -18 " + x * 0.5 + " -30", i % 2 ? "#8f45e6" : "#e3a8ff", 2.4, 1600, 100 + i * 70);
    });
    crUp(g, "path", { d: "M-19-34C-10-47 10-47 19-34C10-23-10-23-19-34Z", fill: "#120718", stroke: "#e3a8ff", "stroke-width": 2 }, 1450, 350, 8);
    crUp(g, "circle", { cx: 0, cy: -35, r: 6.5, fill: "#ff5a8a" }, 1350, 450, 8);
    crUp(g, "ellipse", { cx: 0, cy: -35, rx: 1.8, ry: 5.6, fill: "#120718" }, 1350, 450, 8);
  },
  /* the star comes down, the ground tears open where it hits */
  star: function (at, e, lv, s, mid) {
    var g = crPad(mid, s, 2600);
    crBit(g, "path", { d: "M-9 0C-9-12 6-44 34-86C22-46 14-14 9 2C6 10-8 10-9 0Z", fill: "#7a1fd0", stroke: "#ffd0a0", "stroke-width": 1.5 }, [{ opacity: 0, transform: "translate(120px,-190px)" }, { opacity: 1, transform: "translate(90px,-140px)", offset: 0.15 }, { opacity: 1, transform: "translate(0,0)", offset: 0.97 }, { opacity: 0, transform: "translate(0,0) scale(.3)" }], 620, 0, "ease-in");
    crBit(g, "circle", { r: 9, fill: "#fff3c4" }, [{ opacity: 0, transform: "translate(120px,-190px)" }, { opacity: 1, transform: "translate(90px,-140px)", offset: 0.15 }, { opacity: 1, transform: "translate(0,0)" }], 600, 0, "ease-in").animate([{ opacity: 0 }, { opacity: 0 }], { duration: 2000, delay: 610 });
    setTimeout(function () {
      crFlash(at, "#ffb066", 900, 0.8);
      crFlash([mid], "#fff", 500, 0.95);
      crQuake(9, 700);
      crRing(mid, 130, "#ffd0a0", 900, 8);
      if (lv > 1) crRing(mid, 90, "#c79aff", 900, 5, 160);
    }, 610 * gqK());
    crMaw(g, 32, 1700, 620);
    for (var i = 0; i < (lv > 1 ? 11 : 6); i++) {
      var a = Math.PI + (i + 0.5) * (Math.PI / 11),
        r = 40 + (i % 3) * 16;
      crBit(g, "path", { d: "M-3-3L3-2L2 3L-3 2Z", fill: i % 2 ? "#ffb066" : "#3a2352" }, [{ opacity: 0, transform: "scale(1)" }, { opacity: 1, transform: "translate(" + (Math.cos(a) * r).toFixed(0) + "px," + (Math.sin(a) * r).toFixed(0) + "px) rotate(200deg)", offset: 0.5 }, { opacity: 0, transform: "translate(" + (Math.cos(a) * r * 1.5).toFixed(0) + "px,12px) rotate(420deg)" }], 1000, 620);
    }
  },
  /* a gate of runes, then a column of black light straight up out of the earth */
  judge: function (at, e, lv, s, mid) {
    var g = crPad(mid, s, 2800);
    crBit(g, "circle", { r: 34, fill: "none", stroke: "#ffe27a", "stroke-width": 2, "stroke-dasharray": "3 6" }, [{ opacity: 0, transform: "scale(1.8) rotate(0deg)" }, { opacity: 1, transform: "scale(1) rotate(120deg)", offset: 0.4 }, { opacity: 0, transform: "scale(.8) rotate(200deg)" }], 1500, 0);
    crMaw(g, 34, 2300, 200);
    [["#08040d", 21, 0.96], ["#a45cff", 12, 0.85], ["#fff3c4", 4, 1]].slice(0, lv + 1).forEach(function (q, i) {
      crBit(g, "path", { d: "M" + -q[1] + " 4L" + -q[1] * 0.75 + " -170H" + q[1] * 0.75 + "L" + q[1] + " 4Z", fill: q[0], "fill-opacity": q[2] }, [{ opacity: 0, transform: "scale(.2,0)" }, { opacity: 1, transform: "scale(1.15,1)", offset: 0.15 }, { opacity: 1, transform: "scale(1,1)", offset: 0.65 }, { opacity: 0, transform: "scale(0,1)" }], 1300, 700 + i * 40);
    });
    setTimeout(function () {
      crFlash(at, "#fff", 700, 0.95);
      crRing(mid, 110, "#ffe27a", 1000, 7);
      crQuake(10, 900);
    }, 760 * gqK());
    crPopUp(mid, "⚖️", 46, 1300, 0);
  },
};
/* ---- marks that stay on the map: the Omen and its spaces, spells that last this turn ---- */
function crSpellSig() {
  var C = G.cr,
    S = C.sp;
  return [S ? [S.id, S.t, S.at, S.id === "tide" ? 0 : crOmenArea()] : 0, C.gd && C.gd.t === G.turn ? C.gd.at : 0, C.root ? crRootNow() : 0, S || C.gd || C.root ? G.turn : 0];
}
function crRootNow() {
  return Object.keys(G.cr.root || {}).filter(function (n) {
    return crRooted(n) && crCor(n);
  });
}
function crSpellMarks(L, sign) {
  var C = G.cr,
    S = C.sp;
  crRootNow().forEach(function (n) {
    if (crShownAt(+n)) sign(+n, "🌳", -13, 18, "Deep Root: can’t be cleaned until turn " + (C.root[n] + 1));
  });
  if (C.gd && C.gd.t === G.turn)
    C.gd.at.forEach(function (n) {
      if (crCor(n) && crShownAt(n) && crHeld(n)) sign(n, "🖐️-1", 13, 18, "Grasping Dark: -1 to attack rolls this turn");
    });
  if (!S) return;
  var a = crOmenArea().filter(function (n) {
      return S.id !== "tide" || crShownAt(n);
    }),
    d = a
      .map(function (n) {
        return cells[n].d;
      })
      .join("");
  if (!d) return;
  el("path", { class: "crspell", d: d, fill: "#d28bff", "fill-opacity": 0.17, stroke: "#0b0612", "stroke-width": 4.6 }, L);
  el("path", { d: d, fill: "none", stroke: "#f0b8ff", "stroke-width": 2, "stroke-dasharray": "14 5" }, L);
}
/* the violet mark floats above the stack, over the units */
function crOmenMark() {
  var old = document.getElementById("cromark"),
    S = crOn() && G.cr.sp,
    at = S && S.id !== "tide" ? crOmenAt() : -1;
  if (at < 0 || !tokG || !tokG.parentNode) {
    if (old) old.remove();
    return;
  }
  var sig = [S.id, at, S.t === G.turn, cells[at].p].join("|");
  if (old && old.isConnected && old.dataset.sig === sig) return;
  if (old) old.remove();
  var c = cells[at].p,
    g = el("g", { id: "cromark", transform: "translate(" + c[0].toFixed(1) + "," + (c[1] - 34).toFixed(1) + ")", "pointer-events": "none" });
  g.dataset.sig = sig;
  el("path", { d: "M0 17L-6 8C-16 5-16-13 0-14C16-13 16 5 6 8Z", fill: "#2a1040", stroke: "#e3a8ff", "stroke-width": 1.8 }, g);
  el("text", { x: 0, y: 2.5, "text-anchor": "middle", class: "cromi" }, g).textContent = CRSPELL[S.id].ic;
  el("text", { x: 0, y: -18, "text-anchor": "middle", class: "crsign cromen" }, g).textContent = S.t === G.turn ? "this turn" : "next turn";
  tokG.parentNode.insertBefore(g, tokG.nextSibling);
}
function crOmenSay(own) {
  var S = G.cr.sp,
    n = CRSPELL[S.id].n,
    when = (S.t === G.turn ? "this turn" : "next turn") + (CRSPELL[S.id].land === "conq" ? " in Conquest" : " before Combat");
  if (S.id === "tide") return "It lands " + when + " on every outlined space.";
  return (own ? n + " follows your group in " : "It follows " + F[S.k].name + "’s group in ") + cells[S.at].name + (own ? " and lands " : ". It lands ") + when + ".";
}
/* the line that stays for the player whose group is marked */
function crWarn() {
  var bar = document.getElementById("crbar"),
    b = document.getElementById("crwarn"),
    S = crOn() && G.cr.sp,
    show = bar && S && S.k === acting && S.at >= 0;
  if (!show) {
    if (b) b.remove();
    return;
  }
  var t = CRSPELL[S.id].ic + " " + (document.body.classList.contains("mob") ? CRSPELL[S.id].n + " follows your group in " + cells[S.at].name : crOmenSay(1));
  if (b && b.parentNode === bar && b.textContent === t && bar.children[1] === b) return;
  if (b) b.remove();
  b = mk("button", t);
  b.id = "crwarn";
  b.type = "button";
  b.title = "Show it on the map";
  b.addEventListener("click", function () {
    if (G.cr.sp) umGlide(G.cr.sp.at);
  });
  bar.insertBefore(b, bar.children[1] || null);
}
/* hovering a space: what spells do there */
function crSpellTxt(n, a) {
  var C = G.cr;
  if (crRooted(n) && crCor(n)) a.push("🌳 Deep Root: this space can’t be cleaned until turn " + (C.root[n] + 1) + ".");
  if (C.gd && C.gd.t === G.turn && C.gd.at.indexOf(n) >= 0) a.push("🖐️ Grasping Dark: your team’s units here get -1 to attack rolls this turn (d6 rolls excepted).");
  var bf = crFogNow();
  if (bf && bf.indexOf(n) >= 0 && crVeiled(n)) a.push("🌫️ Black Fog: minions here are hidden this turn.");
  if (C.sp && crOmenArea().indexOf(n) >= 0) a.push(CRSPELL[C.sp.id].ic + " Omen, " + CRSPELL[C.sp.id].n + ": " + crOmenSay(0) + " " + CRSPELL[C.sp.id].d);
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      crOmenMark();
      crWarn();
    } catch (e) {}
    return r;
  };
  function N(at, dur, type, f0, f1, q, gain, atk) {
    sndNoise({ at: at, dur: dur, type: type, f0: f0, f1: f1, q: q, gain: gain, atk: atk });
  }
  function T(at, dur, type, f0, f1, gain, atk, wet) {
    sndTone({ at: at, dur: dur, type: type, f0: f0, f1: f1, gain: gain, atk: atk, wet: wet || 0.2 });
  }
  Object.assign(CRSND, {
    /* the same short dark whisper before every spell */
    whisper: function () {
      N(0, 170, "bandpass", 2600, 1500, 3, 0.05, 0.05);
      N(130, 120, "bandpass", 3400, 2100, 3.5, 0.045, 0.03);
      N(240, 220, "bandpass", 1900, 900, 2.6, 0.06, 0.06);
      T(0, 460, "sine", 92, 70, 0.07, 0.12);
    },
    omen: function () {
      crThud(0, 44, 0.24, 700);
      T(60, 1500, "sawtooth", 104, 98, 0.03, 0.3, 0.4);
      T(60, 1500, "sine", 147, 139, 0.06, 0.3, 0.4);
      [500, 1000].forEach(function (t) {
        T(t, 700, "triangle", 311, 294, 0.045, 0.01, 0.5);
      });
    },
    "s-creep": function (n) {
      CRSND.crack(n);
      T(100, 500, "sawtooth", 70, 120, 0.03, 0.2);
    },
    "s-fog": function () {
      N(0, 1100, "lowpass", 300, 900, 0.7, 0.1, 0.5);
      N(300, 900, "highpass", 4200, 2500, 0.6, 0.02, 0.4);
    },
    "s-root": function () {
      crGroan(0, 58, 44, 1000, 0.12);
      for (var i = 0; i < 5; i++) N(i * 130, 110, "bandpass", 520 - i * 60, 180, 3, 0.08, 0.004);
      crThud(720, 48, 0.2, 400);
    },
    "s-road": function () {
      T(0, 620, "sine", 420, 90, 0.08, 0.05, 0.4);
      N(0, 620, "bandpass", 1800, 300, 1.6, 0.06, 0.1);
      T(600, 520, "sine", 90, 420, 0.08, 0.1, 0.4);
      N(600, 520, "bandpass", 300, 1800, 1.6, 0.06, 0.2);
    },
    "s-tide": function () {
      N(0, 2100, "lowpass", 120, 1100, 0.7, 0.18, 1);
      crGroan(0, 44, 66, 2000, 0.15);
      crThud(1000, 34, 0.26, 900);
      N(1000, 1000, "highpass", 1200, 400, 0.6, 0.05, 0.02);
    },
    "s-knit": function () {
      [0, 140, 280, 420].forEach(function (t, i) {
        N(t, 70, "bandpass", 2400 + i * 200, 1500, 4, 0.05, 0.002);
        T(t, 90, "triangle", 620 + i * 60, 420, 0.03, 0.002);
      });
      crGroan(480, 90, 66, 520, 0.09);
    },
    "s-burst": function () {
      T(0, 430, "sine", 110, 260, 0.07, 0.2);
      N(430, 180, "lowpass", 2200, 300, 0.8, 0.16, 0.002);
      crThud(430, 62, 0.18, 260);
      [520, 590, 660, 740].forEach(function (t) {
        N(t, 60, "bandpass", 1300, 600, 2.4, 0.05, 0.002);
      });
    },
    "s-feed": function () {
      [150, 290, 430].forEach(function (t) {
        N(t, 130, "lowpass", 900, 160, 1.4, 0.1, 0.02);
      });
      crThud(900, 46, 0.2, 250);
      crThud(1090, 40, 0.15, 320);
    },
    "s-grave": function () {
      N(0, 420, "bandpass", 340, 160, 2, 0.12, 0.05);
      N(260, 380, "bandpass", 420, 180, 2, 0.1, 0.05);
      crGroan(320, 82, 124, 900, 0.09);
      T(400, 800, "sawtooth", 196, 185, 0.015, 0.3, 0.4);
    },
    "s-command": function () {
      T(0, 380, "sawtooth", 147, 147, 0.05, 0.01, 0.3);
      T(300, 460, "sawtooth", 98, 98, 0.055, 0.01, 0.3);
      crThud(300, 52, 0.12, 260);
    },
    "s-gift": function () {
      N(0, 800, "bandpass", 500, 2200, 1.2, 0.07, 0.3);
      T(0, 800, "sawtooth", 110, 220, 0.035, 0.3, 0.3);
      T(520, 420, "triangle", 330, 440, 0.05, 0.02, 0.3);
    },
    "s-grasp": function () {
      [0, 120, 250].forEach(function (t) {
        N(t, 150, "bandpass", 600, 260, 2.2, 0.08, 0.01);
        crThud(t + 60, 66, 0.08, 120);
      });
      crGroan(200, 74, 60, 800, 0.1);
    },
    "s-sink": function () {
      N(0, 1100, "lowpass", 700, 110, 1.1, 0.13, 0.15);
      T(0, 1100, "sine", 130, 42, 0.12, 0.1);
    },
    "s-rotb": function () {
      for (var i = 0; i < 7; i++) T(100 + i * 110 + (i % 3) * 25, 90, "sine", 180 + ((i * 97) % 160), 380 + ((i * 61) % 220), 0.05, 0.004);
      N(0, 1000, "lowpass", 500, 240, 1.6, 0.08, 0.2);
    },
    "s-swallow": function () {
      crGroan(0, 60, 110, 620, 0.13);
      N(980, 90, "bandpass", 2600, 900, 1.6, 0.14, 0.001);
      crThud(985, 56, 0.24, 260);
      N(1090, 320, "lowpass", 500, 120, 1.8, 0.13, 0.05);
    },
    "s-possess": function () {
      [0, 45].forEach(function (t, i) {
        T(t, 1000, "sine", 300 + i * 14, 610 + i * 22, 0.05, 0.3, 0.5);
      });
      N(200, 800, "bandpass", 1500, 3200, 3, 0.03, 0.3);
      T(820, 420, "sawtooth", 233, 220, 0.03, 0.01, 0.4);
    },
    "s-star": function () {
      N(0, 620, "bandpass", 3800, 700, 1.3, 0.1, 0.45);
      T(0, 620, "sine", 1400, 240, 0.05, 0.2, 0.2);
      crThud(610, 30, 0.34, 1100);
      N(610, 1000, "lowpass", 3400, 90, 0.7, 0.24, 0.002);
      N(900, 700, "bandpass", 900, 300, 1.4, 0.05, 0.05);
    },
    "s-judge": function () {
      T(0, 1100, "triangle", 220, 220, 0.06, 0.01, 0.5);
      T(0, 1100, "triangle", 233, 233, 0.04, 0.01, 0.5);
      crThud(720, 28, 0.36, 1300);
      crGroan(720, 49, 37, 1500, 0.2);
      N(720, 1300, "lowpass", 1800, 120, 0.7, 0.2, 0.01);
      T(760, 1200, "sawtooth", 139, 131, 0.03, 0.02, 0.4);
    },
  });
})();
