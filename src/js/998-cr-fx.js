/* ===== Corruption, step 1: pictures, sounds and scenes =====
   The host lists what happened in G.cr.fxq ({k: kind, at: [spaces], s: number}); every screen plays each entry once, in the order of
   the turn. Effects at Light draws fewer pieces, at Minimal only the short flash; Reduce motion draws nothing but keeps the sounds.
   The god waking and a Heart breaking are big moments (998-moments). Every sound plays once for one event (kind "corr" in Settings). */
var CRPLAY = { g: null, last: -1, log: [] };
/* when each kind starts after its batch arrives: what comes first in the turn plays first */
var CRDL = { beat: 0, crack: 350, rise: 700, taint: 700, possess: 1000, unmask: 0, clean: 0, spawn: 0, wyrm: 500, breath: 0, step: 1500, atk: 2400 };
function crFxGo(n, ms) {
  setTimeout(n, ms * gqK());
}
function crCells(at) {
  return at.filter(function (n) {
    return cells[n] && crShownAt(n);
  });
}
function crFlash(at, col, ms, o) {
  var L = pfxTop(),
    d = "";
  if (!L || !at.length) return;
  at.forEach(function (n) {
    d += cells[n].d || "";
  });
  var p = el("path", { d: d, fill: col, opacity: 0, "pointer-events": "none" }, L);
  p.animate([{ opacity: 0 }, { opacity: o || 0.65, offset: 0.2 }, { opacity: 0 }], { duration: ms, easing: "ease-out" });
  polKill(p, ms * gqK() + 60);
}
function crRing(n, r, col, ms, w, dl) {
  var L = pfxTop(),
    c = cells[n];
  if (!L || !c) return;
  var g = el("g", { transform: "translate(" + c.p[0] + "," + c.p[1] + ")", "pointer-events": "none" }, L),
    e = el("circle", { r: r, fill: "none", stroke: col, "stroke-width": w || 3, opacity: 0 }, g);
  e.style.transformOrigin = "0 0";
  e.style.transformBox = "view-box";
  e.animate([{ opacity: 0.95, transform: "scale(.1)" }, { opacity: 0, transform: "scale(1)" }], { duration: ms, delay: dl || 0, easing: "ease-out" });
  polKill(g, (ms + (dl || 0)) * gqK() + 80);
}
/* a picture that pops up over a space and sinks back */
function crPopUp(n, ic, size, ms, dl) {
  var L = pfxTop(),
    c = cells[n];
  if (!L || !c) return;
  var g = el("g", { transform: "translate(" + c.p[0] + "," + (c.p[1] - 12) + ")", "pointer-events": "none" }, L),
    t = el("text", { class: "crpopup", x: 0, y: size * 0.35, "text-anchor": "middle", style: "font-size:" + size + "px", opacity: 0 }, g);
  t.textContent = ic;
  t.style.transformOrigin = "0 0";
  t.style.transformBox = "view-box";
  t.animate(
    [
      { opacity: 0, transform: "translate(0,14px) scale(.3)" },
      { opacity: 1, transform: "translate(0,-6px) scale(1.15)", offset: 0.25 },
      { opacity: 1, transform: "translate(0,-6px) scale(1)", offset: 0.7 },
      { opacity: 0, transform: "translate(0,-16px) scale(.9)" },
    ],
    { duration: ms, delay: dl || 0, easing: "ease-out" },
  );
  polKill(g, (ms + (dl || 0)) * gqK() + 80);
}
/* black smoke with violet light that comes out of the ground */
function crRise(at, dl) {
  var L = pfxTop();
  if (!L) return;
  at.forEach(function (n, i) {
    var c = cells[n],
      g = el("g", { transform: "translate(" + c.p[0] + "," + (c.p[1] + 10) + ")", "pointer-events": "none" }, L);
    [-9, 0, 9].forEach(function (x, j) {
      var p = el("path", { d: "M" + (x - 5) + " 0C" + (x - 7) + " -9 " + (x - 2) + " -13 " + x + " -22C" + (x + 3) + " -13 " + (x + 7) + " -8 " + (x + 5) + " 0Z", fill: j === 1 ? "#6a2fc0" : "#150b20", opacity: 0 }, g);
      p.style.transformOrigin = "0 0";
      p.style.transformBox = "view-box";
      p.animate([{ opacity: 0, transform: "scale(1,.1)" }, { opacity: 0.95, transform: "scale(1,1.1)", offset: 0.45 }, { opacity: 0, transform: "translate(0,-10px) scale(.7,1.3)" }], { duration: 800, delay: (dl || 0) + i * 40 + j * 70, easing: "ease-out" });
    });
    polKill(g, (1100 + (dl || 0) + i * 40) * gqK());
  });
}
function crQuake(px, ms) {
  var m = document.getElementById("map");
  if (!m || !m.animate || fxLevel() < 1 || MOM.cur) return;
  var f = [];
  for (var i = 0; i <= 8; i++) {
    var q = px * (1 - i / 8);
    f.push({ translate: ((i % 2 ? 1 : -1) * q).toFixed(1) + "px " + ((i % 3) - 1) * q * 0.5 + "px" });
  }
  m.animate(f, { duration: ms });
}
var CRPIC = {
  crack: function (at, e, lv) {
    crFlash(at, "#2a0f4a", 1100, 0.9);
    if (lv < 1) return;
    var L = pfxTop();
    at.slice(0, lv > 1 ? 8 : 4).forEach(function (n, i) {
      var a = crCrackOf(n),
        c = cells[n],
        p = el("path", { d: a.crack, fill: "none", stroke: "#e2c2ff", "stroke-width": 3, "stroke-linejoin": "round", opacity: 0, "pointer-events": "none" }, L);
      p.style.transformBox = "view-box";
      p.style.transformOrigin = tokPiv(c.p[0], c.p[1]).replace(/.*transform-origin:\s*([^;]+);.*/, "$1");
      p.animate([{ opacity: 0, transform: "scale(.1)" }, { opacity: 1, transform: "scale(1)", offset: 0.45 }, { opacity: 0, transform: "scale(1.02)" }], { duration: 900, delay: i * 60, easing: "cubic-bezier(.3,0,.2,1)" });
      polKill(p, (980 + i * 60) * gqK());
    });
  },
  beat: function (at, e, lv) {
    if (lv < 1) return;
    at.forEach(function (n) {
      var t = document.querySelector('[data-tok="' + n + '|' + CRS + '|cr-heart"]');
      if (t && t.animate) t.animate([{ transform: "scale(1)" }, { transform: "scale(1.22)", offset: 0.18 }, { transform: "scale(1)", offset: 0.4 }, { transform: "scale(1.12)", offset: 0.56 }, { transform: "scale(1)" }], { duration: 900, easing: "ease-in-out" });
      if (lv > 1) crRing(n, 46, "#a45cff", 800, 2.4, 140);
    });
  },
  clean: function (at, e, lv) {
    crFlash(at, "#fff3cf", 1200, 0.8);
    if (lv > 0)
      at.slice(0, 6).forEach(function (n, i) {
        crRing(n, 30, "#ffe9a8", 800, 3, i * 80);
        if (lv > 1) crPopUp(n, "✨", 18, 1000, 100 + i * 80);
      });
  },
  rise: function (at, e, lv) {
    if (lv < 1) return crFlash(at, "#3a1b66", 700);
    crRise(at.slice(0, lv > 1 ? 10 : 5));
  },
  spawn: function (at, e, lv) {
    var seen = {};
    at = at.filter(function (n) {
      return seen[n] ? 0 : (seen[n] = 1);
    });
    CRPIC.rise(at, e, lv);
  },
  taint: function (at, e, lv) {
    CRPIC.crack(at, e, lv);
  },
  possess: function (at, e, lv) {
    crPopUp(at[0], "🧙", 20, 900);
    if (lv < 1 || e.from === undefined) return;
    var L = pfxTop(),
      a = cells[at[0]].p,
      b = cells[e.from].p,
      p = el("path", { d: "M" + a[0] + " " + a[1] + "Q" + (a[0] + b[0]) / 2 + " " + ((a[1] + b[1]) / 2 - 26) + " " + b[0] + " " + b[1], fill: "none", stroke: "#8f45e6", "stroke-width": 4, "stroke-linecap": "round", pathLength: 1, "stroke-dasharray": 1, opacity: 0, "pointer-events": "none" }, L);
    p.animate([{ opacity: 1, strokeDashoffset: 1 }, { opacity: 1, strokeDashoffset: 0, offset: 0.4 }, { opacity: 0, strokeDashoffset: 0 }], { duration: 900 });
    polKill(p, 950 * gqK());
  },
  unmask: function (at, e, lv) {
    crPopUp(at[0], "🥷", 30, 1300);
    if (lv > 0) crRing(at[0], 40, "#ff5a8a", 700, 3);
  },
  breath: function (at, e, lv) {
    crFlash(at.concat(cells[at[0]].nb), "#7a1fd0", 900, 0.6);
    if (lv > 0) crRing(at[0], 95, "#c79aff", 900, 5);
  },
  wyrm: function (at, e, lv) {
    crRise(at);
    crPopUp(at[0], "🐉", 34, 1500, 250);
    if (lv > 0) crRing(at[0], 60, "#a45cff", 900, 4, 350);
  },
  step: function (at, e, lv) {
    if (e.a === "crush") {
      crFlash(at, "#ff3d55", 900, 0.75);
      crPopUp(at[0], "🦶", 40, 900);
    }
    if (lv > 0) {
      crRing(at[0], e.a ? 80 : 55, e.a ? "#ff8a9a" : "#c79aff", 700, 4, 300);
      setTimeout(function () {
        crQuake(e.a ? 6 : 3, 420);
      }, 300 * gqK());
    }
  },
  atk: function (at, e, lv) {
    if (e.a === "gaze") {
      crFlash(at, "#ffe27a", 1200, 0.7);
      if (lv < 1) return;
      var L = pfxTop(),
        a = cells[e.from].p,
        b = cells[at[at.length - 1]].p,
        p = el("path", { d: "M" + a[0] + " " + (a[1] - 14) + "L" + b[0] + " " + b[1], stroke: "#fff3c4", "stroke-width": 9, "stroke-linecap": "round", opacity: 0, "pointer-events": "none" }, L);
      p.animate([{ opacity: 0 }, { opacity: 0.95, offset: 0.2 }, { opacity: 0.8, offset: 0.6 }, { opacity: 0 }], { duration: 900 });
      polKill(p, 950 * gqK());
    } else if (e.a === "devour") {
      crFlash(at, "#8a1030", 900, 0.6);
      at.slice(0, lv > 1 ? 8 : 3).forEach(function (n, i) {
        crPopUp(n, "🦷", 24, 800, i * 50);
      });
    } else if (e.a === "deep") {
      if (lv > 0) crRing(e.from, 170, "#7a5cff", 1200, 5);
      crFlash(at, "#2b2b8f", 1000, 0.5);
    }
  },
};
function crPlay(e) {
  if (UI.screen !== "game" || (document.hidden && !e.cn && e.k !== "cut")) return;
  if (e.k === "heart" || e.k === "wake") return crMoment(e);
  if (e.ch) return (e.k !== "chback" || e.id !== "infiltrator" || acting === CRS) && crCells(e.at).length ? crChMoment(e) : 0;
  if (e.k === "goddies") return;
  if (e.k === "cast") return crCastShow(e);
  if (e.k === "cut") return crCutShow(e);
  if (e.k === "part") return crPartMoment(e);
  if (e.k === "bsign" || e.k === "bash") return crBargSeal(e);
  var at = crCells(e.at);
  CRPLAY.log.push(e.k);
  if (CRPLAY.log.length > 60) CRPLAY.log.shift();
  if (!at.length) return;
  crSound(e.k === "atk" ? e.a : e.k === "step" && e.a ? "crush" : e.k, at.length);
  if (reduceMo() || !document.body.animate) return;
  try {
    CRPIC[e.k](at, e, Math.min(fxLevel(), fxSlot(900) ? 2 : 0));
  } catch (er) {}
}
function crCheckFx() {
  if (!crOn()) {
    CRPLAY.last = -1;
    return;
  }
  if (G !== CRPLAY.g) {
    CRPLAY.g = G;
    if (fxNewGame()) CRPLAY.last = -1;
  }
  var q = G.cr.fxq || [];
  if (CRPLAY.last < 0 || G.cr.fxn < CRPLAY.last) {
    CRPLAY.last = G.cr.fxn || 0;
    crCtrBack(q);
    return;
  }
  if (G.cr.fxn === CRPLAY.last || SIMQUIET) return crCtrBack(q);
  q.forEach(function (e) {
    if (e.s <= CRPLAY.last) return;
    if (e.cn) CRPLAY.cs = e.s;
    crFxGo(function () {
      if (G && G.cr) crPlay(e);
    }, CRDL[e.k] || 0);
  });
  CRPLAY.last = G.cr.fxn;
}
/* ---- the big moments ---- */
function crMoment(e) {
  var n = e.at[0];
  if (momHas("cr" + e.k + e.s)) return;
  momAdd({
    key: "cr" + e.k + e.s,
    pri: 1,
    catch: "map",
    box: function () {
      return camBoxAt(n);
    },
    run: function (M) {
      return e.k === "wake" ? crWakeScene(M, n) : crHeartScene(M, n, e.kd);
    },
  });
}
function crSceneAt(S, P, s) {
  return el("g", { transform: "translate(" + P.x.toFixed(1) + "," + P.y.toFixed(1) + ") scale(" + s.toFixed(3) + ")" }, S);
}
/* roots that shoot out from the middle, as one path */
function crRoots(n, r0, r1, seed) {
  var r = crRnd(seed || 5),
    d = "";
  for (var i = 0; i < n; i++) {
    var a = (i / n) * 6.283 + (r() - 0.5) * 0.4,
      q = r1 * (0.65 + r() * 0.35),
      m = a + (r() - 0.5) * 0.7;
    d += "M" + (Math.cos(a) * r0).toFixed(1) + " " + (Math.sin(a) * r0 * 0.7).toFixed(1) + "Q" + (Math.cos(m) * q * 0.55).toFixed(1) + " " + (Math.sin(m) * q * 0.4).toFixed(1) + " " + (Math.cos(a) * q).toFixed(1) + " " + (Math.sin(a) * q * 0.7).toFixed(1);
  }
  return d;
}
function crHeartScene(M, n, kd) {
  var K = CRKIND[kd],
    end = M.still ? 2200 : 3200,
    P = momPt(n),
    S = momSvg(),
    lv = fxLevel(),
    s = Math.min(P.w, P.h) * 0.0062;
  momSay("The " + K.n + " breaks!", K.off, "#ffe9a8", end, "cap");
  crSound("heart");
  var R = crSceneAt(S, P, s),
    dk = el("circle", { r: 60, fill: "#0b0612", opacity: 0.75 }, R),
    H = el("g", {}, R);
  crHeartArt(H, 1);
  if (M.still) return end;
  momAnim(dk, [{ opacity: 0 }, { opacity: 0.75, offset: 0.15 }, { opacity: 0.75, offset: 0.55 }, { opacity: 0 }], { duration: 2000 });
  momAnim(H, [{ transform: "scale(1)" }, { transform: "scale(1.2)", offset: 0.2 }, { transform: "scale(1)", offset: 0.4 }, { transform: "scale(1.3)", offset: 0.75 }, { transform: "scale(1.42)" }], { duration: 1150, easing: "ease-in-out" });
  var cr = el("path", { d: "M0-8L-5 0 3 5-4 12 1 17M-5 0L-14-3M3 5L13 3M-4 12L-9 13", fill: "none", stroke: "#fffbe8", "stroke-width": 2, "stroke-linejoin": "round" }, H);
  momAnim(cr, [{ opacity: 0 }, { opacity: 1, offset: 0.6 }, { opacity: 1 }], { duration: 1100 });
  momAt(1150, function () {
    H.setAttribute("opacity", 0);
    momShake(7, 500);
  });
  for (var i = 0, N = lv > 1 ? 12 : lv ? 6 : 0; i < N; i++) {
    var a = (i / N) * 6.283,
      sh = el("path", { d: "M-4 3L0-6L5 2L1 5Z", fill: i % 2 ? "#170c22" : "#6d38b8", opacity: 0 }, R);
    momAnim(sh, [{ opacity: 1, transform: "translate(0,0) rotate(0)" }, { opacity: 0, transform: "translate(" + (Math.cos(a) * 70).toFixed(0) + "px," + (Math.sin(a) * 55 + 18).toFixed(0) + "px) rotate(" + (i % 2 ? 260 : -220) + "deg)" }], { duration: 950, delay: 1150, easing: "ease-out", fill: "none" });
  }
  ["#fff6d8", "#ffdf8a"].forEach(function (c, i) {
    var r = el("circle", { r: 90, fill: i ? "none" : c, stroke: c, "stroke-width": 5, opacity: 0 }, R);
    momAnim(r, [{ opacity: 0.9, transform: "scale(.05)" }, { opacity: 0, transform: "scale(" + (i ? 1.25 : 0.8) + ")" }], { duration: 1100 + i * 250, delay: 1150, easing: "ease-out", fill: "none" });
  });
  return end;
}
function crWakeScene(M, n) {
  var g = G.cr.god,
    end = M.still ? 2600 : 5600,
    P = momPt(n),
    S = momSvg(),
    lv = fxLevel(),
    s = Math.min(P.w, P.h) * 0.0062,
    say = function () {
      momSay("The god wakes", g.mhp + " HP. It walks to the nearest capital", "#c79aff", M.still ? end : 3600, "cap");
    };
  crSound("wake");
  crHideTok(M, '[data-tok$="|cr-god"]');
  var night = el("rect", { x: 0, y: 0, width: P.w, height: P.h, fill: "#07040c", opacity: 0.72 }, S),
    R = crSceneAt(S, P, s),
    rt = crRoots(lv > 1 ? 16 : 9, 14, 120, n + 7),
    r1 = el("path", { d: rt, fill: "none", stroke: "#1a0f26", "stroke-width": 8, "stroke-linecap": "round" }, R),
    r2 = el("path", { d: rt, fill: "none", stroke: "#8f45e6", "stroke-width": 1.8, "stroke-linecap": "round" }, R),
    df = el("defs", {}, S),
    cp = el("clipPath", { id: "crwake" }, df);
  el("rect", { x: -120, y: -140, width: 240, height: 172 }, cp);
  var hole = el("ellipse", { cx: 0, cy: 30, rx: 44, ry: 11, fill: "#050208", stroke: "#8f45e6", "stroke-width": 1.5 }, R),
    C = el("g", { "clip-path": "url(#crwake)" }, R),
    B = el("g", {}, C);
  crGodArt(B);
  if (M.still) {
    say();
    return end;
  }
  momAnim(night, [{ opacity: 0 }, { opacity: 0.72, offset: 0.12 }, { opacity: 0.72, offset: 0.88 }, { opacity: 0 }], { duration: end });
  [r1, r2].forEach(function (r, i) {
    momAnim(r, [{ opacity: 0, transform: "scale(.05)" }, { opacity: 1, transform: "scale(.6)", offset: 0.5 }, { opacity: 1, transform: "scale(1)" }], { duration: 1600, delay: 250 + i * 120, easing: "cubic-bezier(.2,.6,.3,1)" });
  });
  momAnim(hole, [{ opacity: 0, transform: "scale(.1,1)" }, { opacity: 1, transform: "scale(1,1)" }], { duration: 700, delay: 900 });
  momAnim(B, [{ transform: "translate(0,90px)" }, { transform: "translate(0,40px)", offset: 0.45 }, { transform: "translate(0,46px)", offset: 0.55 }, { transform: "translate(0,0)" }], { duration: 1900, delay: 1300, easing: "ease-in-out" });
  /* one eye after the other, the big one last */
  Array.prototype.slice.call(B.querySelectorAll(".creye")).forEach(function (e, i) {
    var pu = e.nextSibling,
      dl = i ? 3000 + i * 130 : 4050;
    [e, pu].forEach(function (q) {
      q.style.transformBox = "fill-box";
      q.style.transformOrigin = "center";
      momAnim(q, [{ transform: "scale(1,0)", opacity: 0 }, { transform: "scale(1,1.2)", opacity: 1, offset: 0.7 }, { transform: "scale(1,1)", opacity: 1 }], { duration: 260, delay: dl });
    });
  });
  [1500, 2350].forEach(function (t) {
    momAt(t, function () {
      momShake(4, 420);
    });
  });
  momAt(1900, say);
  momAt(4150, function () {
    momShake(9, 700);
    var r = el("circle", { r: 100, fill: "none", stroke: "#e3c6ff", "stroke-width": 6 }, R);
    momAnim(r, [{ opacity: 0.95, transform: "scale(.2)" }, { opacity: 0, transform: "scale(1.5)" }], { duration: 1000, easing: "ease-out" });
  });
  return end;
}
/* while a scene shows the Heart or the god large, its token on the map is not drawn */
function crHideTok(M, sel) {
  M.ov.insertAdjacentHTML("afterbegin", "<style>" + sel + "{opacity:0!important}</style>");
}
/* the mood of the music: the whole team shares it. Only from what everyone sees anyway. */
function crJudge(k, r) {
  var C = G.cr,
    g = C.god,
    up = function (w, v, why) {
      if (v > r[w]) r[w] = v;
      r.why.push(why);
    };
  if (G.ph === 0) return r;
  if (C.fallen.length) up("danger", C.fallen.length * 2 >= C.n ? 1 : 0.6, "capital fallen");
  if (CAPST.on && !isOff(k)) up("danger", 0.8, "capital threatened");
  if (g.st === "walk") {
    var near = C.all.some(function (q) {
      return C.fallen.indexOf(q) < 0 && crNear(g.at, 2).indexOf(crCap(q)) >= 0;
    });
    up("danger", near ? 1 : 0.4, near ? "the god is at a capital" : "the god walks");
    if (g.hp <= g.mhp * 0.35) up("win", near ? 0.5 : 0.9, "the god is nearly dead");
  }
  var dead = C.hearts.filter(function (h) {
    return h.dead;
  }).length;
  if (dead && g.st === "sleep") up("win", (0.8 * dead) / C.hearts.length, "Hearts broken");
  return r;
}
/* the end: the god falls apart in light, or the realm goes dark */
function crEndScene(M, ats, won) {
  var end = M.still ? 2600 : won ? 6800 : 5200,
    S = momSvg(),
    at = cells[G.cr.god.at] ? G.cr.god.at : ats.length ? ats[0].at : 0,
    P = momPt(at),
    z = Math.min(P.w, P.h),
    s = z * 0.0052,
    lv = fxLevel(),
    n = 0;
  M.ov.classList.add("night");
  if (won) crHideTok(M, '[data-tok$="|cr-god"],#crlayer .crstep,#crlayer .cratk');
  /* the god's player gets their own words and sound */
  var gx = crGodEnd(won);
  if (gx) momSay(gx.t, gx.d, gx.c, end + 200, "end");
  else momSay(won ? "The god is dead!" : "The corruption wins", won ? "The realm is saved on turn " + G.turn : G.win.over.why, won ? "#ffe9a8" : "#a45cff", end + 200, "end");
  crSound(gx ? gx.s : won ? "dead" : "lost");
  if (won && !gx && sndOk("turn"))
    momAt(1900, function () {
      uiSound("win");
    });
  if (won) {
    var R = crSceneAt(S, P, s),
      B = el("g", {}, R);
    crGodArt(B);
    if (!M.still) {
      momAnim(B, [{ transform: "scale(1)" }, { transform: "translate(-3px,0) scale(1.05)", offset: 0.2 }, { transform: "translate(3px,2px) scale(1.05)", offset: 0.4 }, { transform: "translate(-3px,5px) scale(1.02)", offset: 0.6 }, { transform: "translate(0,30px) scale(.9,.3)", opacity: 0 }], { duration: 1900, easing: "ease-in" });
      var li = el("path", { d: crRoots(12, 6, 120, 3), fill: "none", stroke: "#fff3c4", "stroke-width": 3, opacity: 0 }, R);
      momAnim(li, [{ opacity: 0, transform: "scale(.2)" }, { opacity: 1, transform: "scale(1)", offset: 0.7 }, { opacity: 0, transform: "scale(1.2)" }], { duration: 1900, fill: "none" });
      [0, 220].forEach(function (dl, i) {
        var r = el("circle", { r: 130, fill: i ? "none" : "#fff6d8", stroke: "#ffe08a", "stroke-width": 6, opacity: 0 }, R);
        momAnim(r, [{ opacity: 0.85, transform: "scale(.05)" }, { opacity: 0, transform: "scale(" + (i ? 2.6 : 1.7) + ")" }], { duration: 1500, delay: 1750 + dl, easing: "ease-out", fill: "none" });
      });
      momAt(1750, function () {
        momShake(9, 800);
      });
    } else B.setAttribute("opacity", 0.4);
    ats.forEach(function (q) {
      if (G.cr.fallen.indexOf(q.k) >= 0) return;
      var p = momPt(q.at),
        g = el("g", { transform: "translate(" + p.x.toFixed(1) + "," + p.y.toFixed(1) + ")" }, S);
      momAnim(momFlag(g, F[q.k].c, z * 0.13), [{ opacity: 0, transform: "scale(1,0)" }, { opacity: 1, transform: "scale(1,1.15)", offset: 0.7 }, { opacity: 1, transform: "scale(1,1)" }], { duration: 480, delay: 2300 + 130 * n++, easing: "ease-out" });
    });
    if (!M.still && lv > 0) {
      var ds = [],
        N = lv > 1 ? 9 : 4;
      for (var i = 0; i < N; i++) {
        var q = ats[i % ats.length],
          p = momPt(q.at),
          dl = 2700 + i * 330;
        endBurst(S, Math.max(z * 0.12, Math.min(p.w - z * 0.12, p.x + ((i * 53) % 90) - 45)), Math.max(z * 0.16, p.y - z * 0.16), z * 0.12, i % 2 ? "#ffd877" : F[q.k].c, dl, 0);
        ds.push(dl);
      }
      momSound("fire", ds);
    }
    return end;
  }
  /* every fallen capital drives its roots over the map */
  ats.forEach(function (q, i) {
    var p = momPt(q.at),
      g = crSceneAt(S, p, z * 0.0058),
      d = crRoots(lv > 1 ? 14 : 8, 5, 130, q.k * 11);
    [["#120a1c", 9], ["#7b3fd0", 2]].forEach(function (w) {
      var r = el("path", { d: d, fill: "none", stroke: w[0], "stroke-width": w[1], "stroke-linecap": "round" }, g);
      momAnim(r, [{ opacity: 0, transform: "scale(.05)" }, { opacity: 1, transform: "scale(1)" }], { duration: 2600, delay: 300 + i * 250, easing: "ease-out" });
    });
  });
  var bk = el("rect", { x: 0, y: 0, width: P.w, height: P.h, fill: "#05020a", opacity: 0.6 }, S);
  momAnim(bk, [{ opacity: 0 }, { opacity: 0.25, offset: 0.5 }, { opacity: 0.78 }], { duration: end });
  return end;
}
/* ---- arena attacks ---- */
(function () {
  var B = window.RealmBashFx;
  if (B && B.kit) {
    var K = B.kit,
      AX = K.AX,
      TX = K.TX,
      Y = K.Y,
      seg = K.seg,
      rnd = K.rnd,
      ez = K.ez,
      V = "#b478ff";
    /* a tendril from one point to another */
    var tend = function (c, x0, y0, x1, y1, u, w, bend) {
      var p = [];
      for (var i = 0; i <= 12; i++) {
        var q = (i / 12) * u;
        p.push([x0 + (x1 - x0) * q, y0 + (y1 - y0) * q + Math.sin(q * 3.14) * bend + Math.sin(q * 11) * 3]);
      }
      K.trail(c, p, "#0f0818", w);
      K.trail(c, p, V, Math.max(1, w * 0.25));
    };
    /* Shades: a flock of black wisps */
    K.reg("cr-shade", 1.0, function (c, t) {
      for (var i = 0; i < 7; i++) {
        var u = seg(t, 0.35 + i * 0.05, 1.0 + i * 0.05);
        if (u <= 0 || u >= 1) continue;
        var x = AX + 16 + (TX - AX - 20) * ez(u),
          y = Y - 26 + i * 9 + Math.sin(u * 9 + i) * 7;
        c.globalAlpha = 0.95;
        c.fillStyle = i % 2 ? "#150b20" : "#3b1d66";
        c.beginPath();
        c.ellipse(x, y, 10, 5, 0, 0, 6.283);
        c.fill();
        c.fillStyle = V;
        c.fillRect(x + 3, y - 2, 2.5, 2.5);
        c.globalAlpha = 1;
      }
      K.burst(c, t, 1.02, TX, Y, [V, "#1a0f26"], 10, 34, 0.45, 3);
    });
    /* Lurker: gone, then two cuts from behind */
    K.reg("cr-lurker", 1.05, function (c, t) {
      K.burst(c, t, 0.35, AX, Y, "#1a0f26", 12, 28, 0.5, 6);
      K.slash(c, t, 1.0, TX, Y - 4, "#e3c6ff", -0.8, 74, 0.35);
      K.slash(c, t, 1.12, TX, Y + 4, V, 0.8, 74, 0.35);
    });
    /* Watcher: an eye opens and stares a beam */
    K.reg("cr-watcher", 1.1, function (c, t) {
      var o = seg(t, 0.35, 0.7) * (1 - seg(t, 1.35, 1.6)),
        b = seg(t, 0.8, 1.05) * (1 - seg(t, 1.2, 1.45));
      if (o > 0) {
        c.fillStyle = "#e3c6ff";
        c.beginPath();
        c.ellipse(AX + 16, Y - 6, 15, 9 * o + 0.5, 0, 0, 6.283);
        c.fill();
        c.fillStyle = "#1a0826";
        c.beginPath();
        c.ellipse(AX + 18, Y - 6, 3.5, 8 * o, 0, 0, 6.283);
        c.fill();
      }
      if (b > 0) {
        c.globalAlpha = b;
        K.trail(c, [[AX + 26, Y - 6], [TX, Y]], V, 9);
        K.trail(c, [[AX + 26, Y - 6], [TX, Y]], "#fff", 3);
        c.globalAlpha = 1;
      }
      K.ring(c, t, 1.08, TX, Y, 40, V, 0.45, 3);
    });
    /* Dread Hulk: runs in and slams */
    K.reg("cr-hulk", 1.15, function (c, t) {
      for (var i = 0; i < 5; i++) K.burst(c, t, 0.5 + i * 0.11, AX + 30 + i * 30, Y + 24, "#3a2352", 5, 16, 0.4, 4);
      K.flash(c, t, 1.13, TX, Y, 54, "#e3c6ff", 0.3);
      K.ring(c, t, 1.15, TX, Y + 14, 70, V, 0.5, 5);
      K.burst(c, t, 1.15, TX, Y + 8, ["#1a0f26", "#5b3a86", V], 16, 56, 0.6, 5);
      var u = seg(t, 1.15, 1.35) * (1 - seg(t, 1.7, 2.1));
      if (u > 0) {
        c.globalAlpha = u;
        for (var k = 0; k < 5; k++) {
          var a = 0.3 + k * 0.62;
          K.trail(c, [[TX, Y + 18], [TX + Math.cos(a) * 24, Y + 18 + Math.sin(a) * 6], [TX + Math.cos(a) * 46 + rnd(k) * 6, Y + 18 + Math.sin(a) * 13]], V, 2);
        }
        c.globalAlpha = 1;
      }
    });
    K.MELEE["cr-hulk"] = 1;
    /* Wyrm: nightmare breath */
    K.reg("cr-wyrm", 1.2, function (c, t) {
      for (var i = 0; i < 22; i++) {
        var t0 = 0.6 + i * 0.03,
          u = seg(t, t0, t0 + 0.5);
        if (u <= 0 || u >= 1) continue;
        c.globalAlpha = 1 - u * 0.6;
        c.fillStyle = i % 3 ? "#5a22a8" : "#e3a8ff";
        c.beginPath();
        c.arc(AX + 26 + (TX - AX - 20) * u, Y - 8 + (rnd(i) - 0.5) * 46 * u, 4 + u * 11, 0, 6.283);
        c.fill();
      }
      c.globalAlpha = 1;
      K.flash(c, t, 1.18, TX, Y, 60, V, 0.4);
    });
    /* the god: every eye opens, roots burst out under the target */
    K.reg("cr-god", 1.35, function (c, t) {
      for (var i = 0; i < 9; i++) {
        var o = seg(t, 0.25 + i * 0.05, 0.45 + i * 0.05) * (1 - seg(t, 1.7, 2.1));
        if (o <= 0) continue;
        var a = i * 0.7,
          x = AX + Math.cos(a) * (i ? 34 : 0),
          y = Y - 6 + Math.sin(a) * (i ? 26 : 0),
          r = i ? 6 : 12;
        c.fillStyle = i ? "#d7a6ff" : "#ffe27a";
        c.beginPath();
        c.ellipse(x, y, r, r * 0.6 * o + 0.3, 0, 0, 6.283);
        c.fill();
        c.fillStyle = "#120718";
        c.beginPath();
        c.ellipse(x, y, r * 0.22, r * 0.55 * o, 0, 0, 6.283);
        c.fill();
      }
      var u = ez(seg(t, 1.05, 1.35)),
        f = 1 - seg(t, 1.9, 2.4);
      if (u > 0 && f > 0) {
        c.globalAlpha = f;
        for (var k = 0; k < 5; k++) tend(c, TX - 44 + k * 22, Y + 46, TX - 18 + k * 9, Y - 30 + Math.abs(k - 2) * 8, u, 10, k % 2 ? 12 : -12);
        c.globalAlpha = 1;
      }
    });
    K.ELITE["cr-god"] = { col: "#a45cff", ty: 0 };
    K.ELITE["cr-wyrm"] = { col: "#8f45e6", ty: 0 };
  }
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      crCheckFx();
    } catch (e) {}
    return r;
  };
})();
/* ---- sounds: deep and alive, nothing keeps ringing ---- */
function crThud(at, f, g, d) {
  momDrum(at, f, g, d);
}
function crGroan(at, f0, f1, d, g) {
  sndTone({ at: at, dur: d, type: "sawtooth", f0: f0, f1: f1, gain: g * 0.35, atk: d / 2600, wet: 0.2, grit: 0.3 });
  sndTone({ at: at, dur: d, type: "sine", f0: f0 / 2, f1: f1 / 2, gain: g, atk: d / 3000 });
}
var CRSND = {
  beat: function () {
    crThud(0, 46, 0.17, 260);
    crThud(210, 40, 0.13, 380);
  },
  /* roots push through earth */
  crack: function (n) {
    for (var i = 0; i < 4; i++) sndNoise({ at: i * 95, dur: 90, type: "bandpass", f0: 700 + ((i * 370) % 500), f1: 240, q: 2.2, gain: 0.05 + Math.min(0.03, n * 0.006), atk: 0.002 });
    sndNoise({ at: 0, dur: 620, type: "lowpass", f0: 260, f1: 90, q: 0.8, gain: 0.08, atk: 0.12 });
  },
  taint: function () {
    CRSND.crack(1);
  },
  clean: function () {
    [392, 523, 659].forEach(function (f, i) {
      sndTone({ at: i * 80, dur: 420, type: "triangle", f0: f, f1: f, gain: 0.05, atk: 0.01, wet: 0.25 });
    });
    sndNoise({ at: 0, dur: 420, type: "highpass", f0: 3000, f1: 6000, q: 0.6, gain: 0.018, atk: 0.1 });
  },
  rise: function () {
    crGroan(0, 90, 140, 620, 0.08);
    sndNoise({ at: 0, dur: 560, type: "bandpass", f0: 300, f1: 900, q: 1.4, gain: 0.05, atk: 0.2 });
  },
  spawn: function () {
    crGroan(0, 105, 75, 420, 0.07);
    sndNoise({ at: 40, dur: 380, type: "bandpass", f0: 500, f1: 220, q: 1.6, gain: 0.045, atk: 0.08 });
  },
  wyrm: function () {
    crGroan(0, 70, 190, 900, 0.12);
    sndNoise({ at: 200, dur: 800, type: "bandpass", f0: 500, f1: 1500, q: 1.2, gain: 0.07, atk: 0.3 });
    crThud(700, 42, 0.16, 500);
  },
  possess: function () {
    sndTone({ at: 0, dur: 520, type: "sine", f0: 520, f1: 190, gain: 0.06, atk: 0.05, wet: 0.35 });
    sndTone({ at: 60, dur: 520, type: "sine", f0: 551, f1: 180, gain: 0.05, atk: 0.05, wet: 0.35 });
  },
  unmask: function () {
    sndNoise({ at: 0, dur: 160, type: "highpass", f0: 1500, f1: 4200, q: 0.8, gain: 0.07, atk: 0.06 });
    crThud(140, 60, 0.16, 300);
    sndTone({ at: 140, dur: 380, type: "sawtooth", f0: 233, f1: 220, gain: 0.03, atk: 0.005, wet: 0.2 });
  },
  breath: function () {
    sndNoise({ at: 0, dur: 760, type: "lowpass", f0: 2200, f1: 140, q: 0.7, gain: 0.13, atk: 0.02 });
    crThud(0, 44, 0.18, 600);
  },
  step: function () {
    crThud(300, 34, 0.26, 620);
    sndNoise({ at: 330, dur: 460, type: "lowpass", f0: 420, f1: 80, q: 0.8, gain: 0.1, atk: 0.005 });
  },
  crush: function () {
    CRSND.step();
    [330, 390, 470].forEach(function (t) {
      sndNoise({ at: t, dur: 120, type: "bandpass", f0: 1700, f1: 500, q: 1.4, gain: 0.06, atk: 0.001 });
    });
  },
  gaze: function () {
    sndTone({ at: 0, dur: 1000, type: "sawtooth", f0: 180, f1: 740, gain: 0.03, atk: 0.3, wet: 0.3 });
    sndTone({ at: 0, dur: 1000, type: "sine", f0: 360, f1: 1480, gain: 0.03, atk: 0.3, wet: 0.3 });
    crThud(800, 50, 0.12, 300);
  },
  devour: function () {
    [0, 230, 460].forEach(function (t) {
      crThud(t, 70, 0.13, 140);
      sndNoise({ at: t, dur: 110, type: "bandpass", f0: 900, f1: 260, q: 1.5, gain: 0.08, atk: 0.002 });
    });
    crGroan(100, 80, 60, 700, 0.09);
  },
  deep: function () {
    crGroan(0, 55, 82, 1300, 0.13);
    crGroan(260, 82, 110, 1100, 0.07);
    sndNoise({ at: 0, dur: 1300, type: "lowpass", f0: 200, f1: 700, q: 0.8, gain: 0.07, atk: 0.4 });
  },
  heart: function () {
    [0, 480].forEach(function (t) {
      crThud(t, 46, 0.2, 240);
      crThud(t + 190, 40, 0.15, 260);
    });
    [950, 1010, 1080, 1160].forEach(function (t, i) {
      sndNoise({ at: t, dur: 140, type: "bandpass", f0: 3400 - i * 500, f1: 900, q: 1.5, gain: 0.08, atk: 0.001 });
    });
    crThud(1150, 38, 0.26, 700);
    [330, 440, 554, 660].forEach(function (f, i) {
      sndTone({ at: 1250 + i * 70, dur: 900, type: "triangle", f0: f, f1: f, gain: 0.04, atk: 0.04, wet: 0.3 });
    });
  },
  wake: function () {
    sndNoise({ at: 0, dur: 2600, type: "lowpass", f0: 70, f1: 300, q: 0.9, gain: 0.16, atk: 1.2 });
    crGroan(900, 41, 62, 2300, 0.15);
    [1500, 2350].forEach(function (t) {
      crThud(t, 36, 0.24, 600);
    });
    for (var i = 1; i < 8; i++) sndNoise({ at: 3000 + i * 130, dur: 60, type: "bandpass", f0: 1100 + i * 90, f1: 500, q: 2.5, gain: 0.045, atk: 0.002 });
    crThud(4050, 30, 0.32, 1100);
    crGroan(4050, 98, 49, 1300, 0.19);
    sndTone({ at: 4050, dur: 1300, type: "sawtooth", f0: 139, f1: 131, gain: 0.03, atk: 0.02, wet: 0.35 });
  },
  dead: function () {
    crGroan(0, 98, 37, 1800, 0.18);
    [300, 700, 1050, 1350, 1600].forEach(function (t, i) {
      sndNoise({ at: t, dur: 160, type: "bandpass", f0: 2800 - i * 300, f1: 600, q: 1.4, gain: 0.07, atk: 0.001 });
    });
    crThud(1750, 32, 0.3, 1000);
    sndNoise({ at: 1750, dur: 1100, type: "highpass", f0: 1200, f1: 5000, q: 0.5, gain: 0.05, atk: 0.05 });
  },
  lost: function () {
    crGroan(0, 62, 41, 3000, 0.17);
    [0, 900, 1800, 2700].forEach(function (t, i) {
      crThud(t, 44 - i * 3, 0.22, 700);
    });
    sndTone({ at: 400, dur: 2600, type: "sawtooth", f0: 131, f1: 98, gain: 0.028, atk: 0.4, wet: 0.35 });
  },
};
function crSound(k, a) {
  CRPLAY.snd = k;
  try {
    if (!CRSND[k] || !sndOk("corr")) return;
    if (/^(wake|heart|dead|lost|banish|world)$/.test(k)) musDip(k === "wake" ? 5 : 3);
    sndPlay("cr-" + k, 0, function () {
      CRSND[k](a || 1);
    });
  } catch (e) {}
}
