/* ===== Figures in the battle window (Request KA, Enhanced visuals) =====
   The window (905) keeps its dice, menus, picks and numbers; only its tokens are figures now. Two sides face each other: normal units in
   front, elites, bosses and castles behind them. An attack is the scene of the review page (atkScene in docs/boss-art/attack-art.js)
   drawn on one canvas between the figures and the dice: the attacker comes to its place in front of the target, strikes, goes back.
   Scene units: attacker at ARA, target at ART, ground ARG; ARN.fz = window units per scene unit. A token T has T.fig, T.ft (foot), T.dir. */
var FBA = 72,
  FBT = 274,
  FBG = 152,
  FBIN = 0.26,
  FBFULL = 5,
  /* seconds from setting off to the hit, at normal speed: units and guardians, elites and castles, bosses (Mitch's choice) */
  FBHIT = [1, 1.2, 1.5],
  /* seconds after the hit until the next attack sets off; the flinch or fall goes on meanwhile */
  FBNEXT = 0.12,
  FB = { n: 0, miss: 0, err: null, dead: 0, pace: 1 };
function fbOn() {
  return !!(ARN && ARN.fz);
}
/* how far a capital has grown (as clTown in 998-castle-look) */
function fbCap(lv) {
  return lv >= 7 ? "cap3" : lv >= 4 ? "cap2" : "cap1";
}
/* the figure of a group in the window: a castle in the look it has on the map, everything else as on the map */
function fbFig(e) {
  var u = e.dis || e.u || { def: e.d, owner: e.o, id: e.uid || 0, at: ARN.at, dice: null },
    f,
    c = cells[ARN.at];
  if (e.d === "fort") return null;
  if (isCastle({ def: e.d })) {
    var k = c.cap,
      lv = k ? cityLv(k) : 0;
    f = { id: k ? fbCap(lv) : "castle", sh: "ram", st: clStyle(k || u.bld || e.o), col: clCol(e.o), z: 1, big: true, ring: clCol(e.o) };
    if (e.d === "citadel") f.id = "citadel";
    return f;
  }
  f = figOf(u, e.o, e.o === acting ? e.d : ilLook(u, acting) || e.d);
  if (!f) return null;
  if (f.id === "warship" || f.id === "airship") f.crew = figCrew(ARN.at, e.o, e.d);
  f.z0 = f.z;
  if (!f.ring) f.ring = "#9a9388";
  return f;
}
/* places: L = groups of one side; x from the middle of the window outwards, feet between 118 and 300 */
function fbPlace(sides, list, nS) {
  var most = 0,
    W2 = (ARW - 40) / nS,
    out = [];
  var S = sides.map(function (s) {
    var L = list.filter(function (e) {
        return s.indexOf(e.o) >= 0;
      }),
      big = L.filter(function (e) {
        return e.fig && e.fig.big;
      }),
      sm = L.filter(function (e) {
        return big.indexOf(e) < 0;
      });
    most = Math.max(most, sm.length + big.length * 1.6);
    return { big: big, sm: sm };
  });
  var B = (most > 14 ? 0.38 : most > 9 ? 0.47 : most > 5 ? 0.58 : 0.7) * (nS > 2 ? 0.82 : 1);
  S.forEach(function (q, si) {
    var x0 = 20 + si * W2,
      mid = x0 + W2 / 2,
      dir = mid > ARW / 2 + 1 ? -1 : 1,
      /* the edge towards the middle; a side in the middle stands around its own middle */
      cen = Math.abs(mid - ARW / 2) < 2,
      inn = cen ? mid + 40 : dir > 0 ? x0 + W2 - 46 : x0 + 46,
      rows = most > 14 ? 5 : most > 9 ? 4 : 3,
      cw = 104 * B,
      cols = Math.ceil(q.sm.length / rows);
    q.sm.forEach(function (e, i) {
      var c = Math.floor(i / rows),
        n = Math.min(rows, q.sm.length - c * rows),
        r = i % rows,
        gap = Math.min(74, 222 / Math.max(1, n));
      out.push({ e: e, x: inn - dir * (c * cw + (r % 2 ? 0 : 26 * B)), y: (n === 1 ? 218 : 208) + (r - (n - 1) / 2) * gap + 16, dir: dir });
    });
    var K = q.big.length ? figKit() : null,
      hw = q.big.reduce(function (m, e) {
        return Math.max(m, (K.UNITART[e.fig.id].rx || 42) * figZd(e.fig) * B);
      }, 0),
      bx = inn - dir * (cols ? (cols - 0.5) * cw + 14 * B + hw : hw),
      lim = dir > 0 ? x0 + hw + 4 : x0 + W2 - hw - 4,
      nb = q.big.length,
      br = nb > 3 ? 3 : nb;
    if (dir > 0 ? bx < lim : bx > lim) bx = lim;
    q.big.forEach(function (e, i) {
      var c = Math.floor(i / br),
        n = Math.min(br, nb - c * br),
        r = i % br,
        x = bx - dir * c * 1.7 * hw - dir * (r % 2 ? 18 : 0);
      if (dir > 0 ? x < lim : x > lim) x = lim;
      out.push({ e: e, x: x, y: (n === 1 ? 212 : 214) + (r - (n - 1) / 2) * Math.min(86, 172 / n) + 14, dir: dir });
    });
  });
  out.sort(function (a, b) {
    return a.y - b.y;
  });
  return { B: B, at: out };
}
function fbTok(e, x, ft, dir, B) {
  var f = e.fig,
    K = f && figKit(),
    zd = f ? figZd(f) : 1,
    z = zd * B,
    b = f && figEdge(f),
    top = f ? ft - (42 - (b ? b[1] : -78)) * z : ft - 32,
    y = f ? ft - 36 * z : ft - 16,
    r = f ? ((K.UNITART[f.id].rx || 42) * 0.8 + 6) * z : 16,
    g = arEl("g", { "data-ar": e.k, class: f ? "figtok" : "", style: tokPiv(x, y) + "cursor:pointer" }, ARN.tg),
    chm = !f && e.o === CRS ? crChAt(ARN.at, e.d) : 0;
  if (f) {
    arEl("circle", { class: "fghit", cx: x, cy: y, r: r.toFixed(1), fill: "#000", "fill-opacity": 0 }, g);
    f = e.fig = Object.assign({}, f, { z: z, zd: zd });
    figRing(g, f, x, ft - z, false);
    figStill(g, f, x, ft, dir);
  } else {
    if (chm) crChDisc(arEl("g", { transform: "translate(" + x + "," + y + ")" }, g), 17, chm);
    else arEl("circle", { cx: x, cy: y, r: 16, fill: CRDEFS[e.d] ? "#120a1c" : F[e.o].c, "fill-opacity": 0.95, stroke: CRDEFS[e.d] ? CRCOL : e.el ? "#ffc928" : "#000", "stroke-width": e.el ? 2.8 : 1.4 }, g);
    arEl("text", { x: x, y: y + 6.5, "text-anchor": "middle", style: "font-size:19px;font-family:'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif" }, g).textContent = e.ic;
  }
  var rx = f ? (K.UNITART[f.id].rx || 42) * z : 14,
    lbl = arEl("text", { x: x + rx * 0.9, y: ft + 5, class: "arlbl", style: "font-size:14px;font-weight:800" }, g),
    hpl = arEl("text", { x: x - (f && e.n > 1 ? rx * 0.35 : 0), y: ft + (f ? 13 * Math.max(0.8, z) : 9), "text-anchor": "middle", class: "arhp" }, g),
    T = { g: g, x: x, y: y, ft: ft, tp: top, dir: dir, fig: f, e: e, sc: 1, es: f ? r / 18 : 1, lbl: lbl, hpl: hpl, hv: { h: e.h, m: e.m, c: e.c, pm: e.pm, tod: e.tod, nm: e.nm } },
    at = ARN.at;
  arLabel(T);
  g.addEventListener("click", function (ev) {
    ev.stopPropagation();
    if (g.classList.contains("arpkopt")) return;
    if (arCardSpace()) {
      fxPickCell(at);
      return;
    }
    try {
      tokClick(at, e.o, e.d);
    } catch (er) {}
  });
  ARN.tok[e.k] = T;
  (ARN.was = ARN.was || {})[e.k] = { x: x, ft: ft, y: y, dir: dir };
  if (e.dying) laHold(T);
  return T;
}
/* arBuild for figures; false = the window keeps its round tokens */
function fbBuild(list, S, glide, prevTok) {
  if (!enhanced()) {
    ARN.fz = 0;
    return false;
  }
  var nS = Math.max(1, S.sides.length);
  list.forEach(function (e) {
    e.fig = fbFig(e);
  });
  var P = fbPlace(S.sides, list, nS),
    from = glide ? arMapPt(ARN.at) : null,
    old = Object.keys(prevTok || {}).length;
  /* in the same combat round everybody stays where they stood, even when somebody fell */
  if (ARN.same && ARN.fz && P.at.every(function (p) { return (ARN.was || {})[p.e.k] && ARN.was[p.e.k].ft; })) {
    P.B = ARN.fz;
    P.at.forEach(function (p) {
      var w = ARN.was[p.e.k];
      p.x = w.x;
      p.y = w.ft;
      p.dir = w.dir;
    });
  }
  ARN.fz = P.B;
  ARN.nS = nS;
  if (!ARN.fgl) ARN.fgl = ARN.svg.insertBefore(el("g", { "pointer-events": "none" }), ARN.dg);
  /* what was still playing belongs to tokens that are gone */
  if (ARN.fq) ARN.fq.length = 0;
  P.at.forEach(function (p, i) {
    var T = fbTok(p.e, p.x, p.y, p.dir, P.B),
      fr = from;
    /* reinforcements that arrive between rounds walk in from the edge of their side */
    if (old && !prevTok[p.e.k]) {
      if (T.fig && figCan()) {
        fbWalk(T, p.dir > 0 ? -60 : ARW + 60, p.y, p.x, p.y, 700, true);
        return;
      }
      fr = { x: p.dir > 0 ? -40 : ARW + 40, y: p.y };
    }
    if (fr && T.g.animate && !reduceMo())
      T.g.animate(
        [
          { transform: "translate(" + (fr.x - p.x) + "px," + (fr.y - T.y) + "px) scale(.5)", opacity: 0.2 },
          { transform: "translate(0,0) scale(1)", opacity: 1 },
        ],
        { duration: 620, delay: i * 25, easing: "ease-out", fill: "backwards" },
      );
  });
  return true;
}
function figCan() {
  return !reduceMo() && typeof Path2D !== "undefined";
}
/* ---- the canvas and its player ---- */
function fbCanvas() {
  if (ARN.fcv !== undefined) return ARN.fcv;
  ARN.fcv = null;
  try {
    var fo = arEl("foreignObject", { x: 0, y: 0, width: ARW, height: ARH, "pointer-events": "none" }, ARN.fgl),
      cv = document.createElement("canvas"),
      r = ARN.svg.getBoundingClientRect(),
      s = Math.max(1, Math.min(2, (r.width / ARW) * Math.min(window.devicePixelRatio || 1, mobOn() ? 1.5 : 2)));
    cv.width = ARW * s;
    cv.height = ARH * s;
    cv.style.cssText = "width:100%;height:100%;display:block;pointer-events:none";
    fo.appendChild(cv);
    ARN.fcv = { cv: cv, c: cv.getContext("2d"), s: s };
    ARN.ffx = fxLevel();
  } catch (e) {}
  return ARN.fcv;
}
function fbAdd(a) {
  if (!fbCanvas()) return null;
  a.t0 = performance.now();
  (ARN.fq = ARN.fq || []).push(a);
  FB.n++;
  if (!ARN.frun) {
    ARN.frun = true;
    requestAnimationFrame(fbFrame(ARN));
  }
  return a;
}
/* what the token still shows while the canvas draws it: "fgact" = everything but the figure, "fgmv" = nothing, "" = all */
function fbShow(T, h) {
  if (!T || !T.fig) return;
  T.g.classList.toggle("fgact", h === "fgact");
  T.g.classList.toggle("fgmv", h === "fgmv");
}
function fbFrame(A) {
  return function step() {
    if (ARN !== A || !A.root.isConnected) return;
    var V = A.fcv,
      c = V.c,
      now = performance.now();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, V.cv.width, V.cv.height);
    A.fq.slice().forEach(function (a) {
      c.setTransform(V.s, 0, 0, V.s, 0, 0);
      c.lineCap = c.lineJoin = "round";
      c.globalAlpha = 1;
      var on = false;
      try {
        on = a.draw(c, now - a.t0);
      } catch (e) {
        FB.err = e;
      }
      if (!on) {
        A.fq.splice(A.fq.indexOf(a), 1);
        a.fin = true;
        if (a.done) a.done();
      }
    });
    c.globalAlpha = 1;
    if (A.fq.length) requestAnimationFrame(step);
    else A.frun = false;
  };
}
/* the pose of a figure on its way */
function fbWalkPose(f, t, T, dist) {
  var K = figKit(),
    M = f.cut ? DISMOVE : K.MOVE[f.id];
  if (!M) return {};
  return M.at({
    t: t,
    T: T,
    z: 1,
    col: K.UNITART[f.id].gu && K.gcol(f.id, f.col),
    p: [0, 0],
    f: 1,
    d: dist / 10,
    g: Math.min(1, t / 0.08, (T - t) / 0.08),
    o: 0,
    b: 0,
    h: Math.min(1, t / 0.1, (T - t) / 0.1),
  });
}
/* a figure goes from one place in the window to another (reinforcements, retreat) */
function fbWalk(T, x0, y0, x1, y1, ms, back) {
  var f = T.fig,
    B = f.z,
    dir = x1 > x0 ? 1 : -1,
    n = Math.max(1, Math.round(ms / 450)),
    TT = 0.3 * n;
  fbShow(T, "fgmv");
  return fbAdd({
    draw: function (c, t) {
      var u = Math.min(1, t / ms),
        x = x0 + (x1 - x0) * u,
        y = y0 + (y1 - y0) * u,
        P = fbWalkPose(f, u * TT, TT, Math.abs(x - x0) / B);
      P.x = 0;
      if (u >= 1) return false;
      fmRing(c, f, x, y, f.z, 1);
      figDraw(c, f, P, [x, y, f.z, f.z], dir < 0);
      return true;
    },
    done: function () {
      if (back) fbShow(T, "");
    },
  });
}
/* ---- one attack ---- */
function fbVs(id, f) {
  var A = figKit().ATK[id],
    i = 0;
  if (!A || !A.vs) return A;
  if (id === "archmage") i = { evo: 0, abj: 1, enc: 2, div: 3 }[f.sch] || 0;
  else if (f.sh === "tre") i = 1;
  return A.vs[i] || A.vs[0];
}
/* Atk, T = tokens, res = "hit" | "kill" | "miss"; answers {lead, dur} like bfx.play */
function fbWant(id) {
  var U = figKit().UNITART[id] || {};
  return FBHIT[U.bs || id === "faceless" ? 2 : U.e || U.ct ? 1 : 0];
}
/* how much faster than on the review page an attack plays, so that it lands after that time */
function fbQuick(id, A) {
  return Math.max(1, ((figKit().UNITART[id].ct ? 0 : FBIN) + A.hit) / fbWant(id));
}
/* last = the last attack of its stage: the next thing waits until it can be seen how it ends.
   lst = the last attack of a dying group (998-last-attack): the scene of LAST[id], which uses it up; no way home, nothing falls afterwards */
var FBLAST = 0.5,
  FBLMAX = 1.4;
function fbAttack(Atk, T, res, sp, last, lst) {
  var K = figKit(),
    KT = K.KIT,
    fa = Atk.fig,
    fd = T.fig,
    A = lst ? K.lastOf(fa.id, fa.sh === "tre" ? 1 : 0) : fbVs(fa.id, fa);
  if (!A) return null;
  var A0 = K.UNITART[fa.id],
    D0 = fd ? K.UNITART[fd.id] : {},
    za = fa.zd,
    zd = fd ? fd.zd : 1,
    B = ARN.fz,
    DB = D0.bs || D0.ct,
    kill = res === "kill",
    miss = res === "miss",
    D = fd && K.DEFN[fd.id],
    X = kill && fd ? (A.slain && !DB ? A.slain : K.DIE[fd.id]) : null,
    /* a castle that falls loses its gate and flag here; the new colours go up when it is captured */
    end = X ? (D0.ct ? 1.1 : X.t || 1.2) : 0.6,
    va = fa.sh === "tre" ? 1 : 0,
    X0 = A0.bs && va ? 298 : FBT,
    s = Math.abs(T.x - Atk.x) < 4 ? Atk.dir : T.x > Atk.x ? 1 : -1,
    st = !!A0.ct,
    dcol = D0.gu ? K.gcol(fd.id, fd.col) : D0.ct ? fd.col : 0,
    wt = st ? 0 : FBIN,
    rate = (sp * (lst ? Math.max(1, (wt + A.hit) / (fbWant(fa.id) + FBLAST)) : fbQuick(fa.id, A))) / gqK(),
    /* a dying one leans and trembles in the attacks before its last one */
    dy = Atk.dying && !lst,
    H = A.hit,
    gon = A.end || H + 0.9,
    len = Math.max(H + (miss ? 0.8 : end), lst ? Math.max(gon, H + 1.3) + 0.3 : gon),
    /* a castle that made its last attack: until its gate is broken, the rest is shown when it is taken */
    brk = lst && st ? A.L.fall + 1.1 : 0,
    /* where the attacker is now: at home, or still at the enemy after its last attack */
    from = Atk.cur ? Atk.cur.slice() : Atk.actD && Atk.fl ? [Atk.x + Atk.fl, Atk.ft] : [Atk.x, Atk.ft],
    /* what the target still does (it flinches, or walks home): that goes on until this attack reaches it */
    old = [T.actD, T.actA].filter(function (a) {
      return a && !a.fin;
    }),
    S = { ca: fa.col, cd: fd ? fd.col : "#d8574d", x: miss ? X0 - 38 : X0, y: FBG - 40 * zd + (fa.id === "priest" && miss ? -58 : 0), miss: miss, z: za, zd: zd, col: A0.gu && K.gcol(fa.id, fa.col), big: va, xs: [X0], ht: [H], tb: DB, kill: kill, night: fa.id === "eclipse" && gfNight() ? 1 : 0 };
  S.tx = function (x, x0, t0) {
    return x <= X0 ? t0 + ((H - t0) * (x - x0)) / (X0 - x0) : H;
  };
  if (miss && (fa.id === "priest" || fa.id === "gsentry")) {
    var away = /^(fighter|rogue|warship|siege|storm)$/.test(fd.id) || D.away;
    S.x = X0 - (away ? 26 : 0);
    if (away) S.y = FBG;
  }
  Atk.face = s;
  Atk.rate = rate;
  if (Atk.actA) Atk.actA.noA = true;
  if (Atk.actD) {
    Atk.actD.noD = true;
    Atk.actD = null;
  }
  T.actA = null;
  T.cur = null;
  fbShow(Atk, st ? "fgact" : "fgmv");
  if (fd) fbShow(T, "fgact");
  var toA = function (x, y) {
      /* scene to window */
      return [T.x + s * B * (x - X0), T.ft + B * (y - FBG)];
    },
    spot = st ? from : toA(FBA, FBG),
    /* a castle stays where it is: what it shoots is stretched over the way */
    kx = st ? Math.max(0.5, Math.abs(T.x - Atk.x) / B / (X0 - FBA)) : 1,
    act = {
      draw: function (c, ms) {
        var t0 = (ms / 1000) * rate,
          t = t0 - wt,
          P,
          u,
          p,
          w = 0;
        if (t > (brk || len)) return false;
        if (old.length) {
          old = old.filter(function (a) {
            if (a.fin) return false;
            if (t < H - 0.32) return true;
            a.noD = a.noA = true;
            return false;
          });
          if (!old.length) T.cur = null;
        }
        if (fa.st) K.CASTLE.s = fa.st;
        if (t < 0) {
          /* to its place in front of the target */
          u = wt ? t0 / wt : 0;
          p = [from[0] + (spot[0] - from[0]) * u, from[1] + (spot[1] - from[1]) * u];
          if (fd && !act.noD && !old.length) figDraw(c, fd, {}, [T.x, T.ft, B * zd, B], T.dir < 0);
          if (act.noA) return true;
          fmRing(c, fa, p[0], p[1], B * za, 1);
          P = fbWalkPose(fa, t0, wt, Math.hypot(p[0] - from[0], p[1] - from[1]) / B);
          if (lst) P = K.lmix(laPose(fa, P, ms / 1000), A.at(0, S), KT.ez(KT.seg(u, 0.35, 1)));
          P.x = 0;
          if (dy) P = laPose(fa, P, ms / 1000);
          figDraw(c, fa, P, [p[0], p[1], B * za, B], (st ? Atk.dir : s) < 0, P.w || 0);
          Atk.cur = p;
          return true;
        }
        P = A.at(t, S);
        if (dy) P = laPose(fa, P, ms / 1000);
        K.z(za);
        if (A.over) {
          if (A.over < 2 && miss && P.x > 118 && !D.away) P.x = 118;
        } else if (P.x > 0) P.x -= (za + zd - 2) * 34 * Math.min(1, P.x / 60);
        if (P.x > 0 && (A0.wd || D0.wd)) P.x -= ((A0.wd || 0) + (D0.wd || 0)) * zd * Math.min(1, P.x / 60);
        if (A.over === 1 && miss && !D.away) P.x = Math.min(P.x, X0 - 72 - 84);
        if (miss && P.x > 60 && !A.over) P.x -= 16 * K.abump(t, H - 0.4, H, H + 0.3, H + 0.7);
        S.px = P.x;
        /* on the way home: from the place in front of the target back to its own */
        var g = st || lst ? 0 : KT.ez(KT.seg(t, Math.max(H + 0.42, len - 0.5), len)),
          base = [spot[0] + (Atk.x - spot[0]) * g, spot[1] + (Atk.ft - spot[1]) * g],
          v = t - H,
          TP = {};
        if (fd && !act.noD && !old.length) {
          u = miss ? K.abump(t, H - 0.3, H - 0.04, H + 0.3, H + 0.75) : 0;
          TP = miss ? D.at(u, t) || {} : K.ahurt(fd.id, t, H, kill, A, X0) || {};
          if (miss && A.grab && t < H) {
            p = A.grab(t, 1);
            TP.x = (TP.x || 0) + (p.x || 0);
            TP.r = (TP.r || 0) + (p.r || 0);
          }
          T.fl = s * B * (TP.x || 0);
          w = Math.max(TP.w || 0, !miss && v > 0 && v < 0.14 ? 0.85 * (1 - v / 0.14) : 0);
        }
        var fig = fd && !act.noD && !old.length && !(kill && v > end),
          cut = A.cut && !miss && !DB && v > 0 && (kill || v < A.cut.t),
          fade = kill ? 1 - KT.seg(v, end - 0.45, end) : 1;
        if (kill && T.gone && fig) fmRing(c, fd, T.x, T.ft, B * zd, fade);
        if (lst && st && t > A.L.fall) P.o = (P.o === undefined ? 1 : P.o) * (1 - KT.seg(A.dv(t), 0.8, 1.1));
        u = lst ? (P.o === undefined ? 1 : P.o) * (A.L.rg ? K.afade(t, A.L.rg, A.L.rg + 0.3) : K.afade(t, A.L.fall + 0.5, A.L.fall + 1)) : 1;
        if (!act.noA && !st && u > 0) fmRing(c, fa, base[0] + s * B * (P.x || 0), base[1], B * za, u);
        c.save();
        c.translate(T.x, T.ft);
        c.scale(s * B, B);
        c.translate(-X0, -FBG);
        /* the copies of a boss that fights with its double */
        if (A.twin && !act.noA) {
          p = A.twin(t, miss, false, za);
          figDraw(c, fa, p, [miss ? X0 - (za + zd) * 32 : X0 + 26 + za * 25, FBG, za * 0.92, 1], !miss);
        }
        if (fig && cut) fbCut(c, fd, A.cut, v, X0, zd, kill);
        else if (fig) {
          if (D0.ct && fd.st) K.CASTLE.s = fd.st;
          var tp = D0.ct && kill && v > 0.75 ? Object.assign({}, TP, { o: 1 - KT.seg(v, 0.8, end) }) : TP;
          figBody(c, fd, tp, X0, zd, X, w);
          if (fa.st) K.CASTLE.s = fa.st;
        }
        c.restore();
        if (!act.noA) {
          figDraw(c, fa, P, [base[0], base[1], B * za, B], (st ? Atk.dir : s) < 0, P.w || 0);
          Atk.cur = st ? null : [base[0] + s * B * (P.x || 0), base[1]];
        }
        if (ARN.ffx) {
          c.save();
          if (st) c.transform(s * B * kx, ((T.ft - Atk.ft) / (X0 - FBA)) * 1, 0, B, Atk.x, Atk.ft);
          else {
            c.translate(T.x, T.ft);
            c.scale(s * B, B);
          }
          c.translate(st ? -FBA : -X0, -FBG);
          if (miss && D && D.fx && !act.noD) {
            c.save();
            c.translate(X0 - FBT, 0);
            D.fx(c, u, t, H, zd, dcol);
            c.restore();
            c.globalAlpha = 1;
          }
          A.fx(c, t, S);
          c.globalAlpha = 1;
          if (kill && v > 0 && X && !act.noD && !(D0.ct && v > 0.9)) {
            c.save();
            c.translate(X0 - FBT, 0);
            X.fx(c, v, zd, dcol, S);
            c.restore();
          }
          c.restore();
        }
        return true;
      },
      done: function () {
        if (Atk.actA === act) {
          Atk.actA = null;
          Atk.cur = null;
          if (lst) Atk.g.remove();
          else if (!Atk.actD) fbShow(Atk, "");
        }
        if (T.actD === act) {
          T.actD = null;
          if (T.gone) T.g.remove();
          else if (!T.actA) fbShow(T, "");
        }
      },
    };
  Atk.actA = act;
  if (fd) T.actD = act;
  if (kill) T.dies = act;
  if (!fbAdd(act)) return null;
  if (lst) {
    Atk.dies = act;
    Atk.spent = true;
    FB.last = (FB.last || 0) + 1;
  }
  var lead = ((wt + H) * 1000) / rate,
    tail = ((kill ? end : 0.6) * 1000) / rate;
  /* until nothing of it is left, or until it has fallen */
  if (lst) tail = Math.max(tail, (((brk || gon) - H) * 1000) / rate);
  else if (dy) tail = Math.max(tail, 380 / rate + ((K.DIE[fa.id].t || 1.2) * 1000 * gqK()) / 1.5);
  return { lead: lead, dur: lead + Math.max((FBNEXT * 1000 * gqK()) / sp, last ? tail - 450 : 0), melee: true, fig: 1 };
}
/* a boss that slices: five slanted strips over a blue and a pink shadow */
function fbCut(c, f, cut, v, x, zd, kill) {
  for (var i = 0; i < 7; i++) {
    var q = cut.at(v, i - 2, kill),
      y = -96 + (i - 2) * 30;
    if (q[2] <= 0.01) continue;
    c.save();
    c.translate(x, FBG);
    c.scale(-zd, zd);
    c.translate(q[0], q[1] - 42);
    if (i > 1) {
      c.beginPath();
      c.moveTo(-110, y + 12);
      c.lineTo(110, y - 12);
      c.lineTo(110, y + 18);
      c.lineTo(-110, y + 42);
      c.clip();
    }
    c.translate(0, 42);
    figDraw(c, f, {}, [0, 0, 1, 1], false, 0, i > 1 ? q[2] : q[2] * 0.35);
    c.restore();
  }
}
/* hit or falling without an attacker that is drawn (traps, cards, a round token that strikes, a death that waited) */
function fbHurt(T, kill, sp) {
  var K = figKit(),
    f = T.fig,
    D0 = K.UNITART[f.id],
    X = kill ? K.DIE[f.id] : null,
    rate = (1.5 * (sp || 1)) / gqK(),
    end = X ? (D0.ct ? 1.1 : X.t || 1.2) : 0.6,
    B = ARN.fz,
    dcol = D0.gu ? K.gcol(f.id, f.col) : D0.ct ? f.col : 0,
    /* after its last attack it falls where it stands then */
    px = T.dying && T.cur && !D0.ct ? T.cur[0] : T.x,
    py = T.dying && T.cur && !D0.ct ? T.cur[1] : T.ft,
    S = { ca: "#fff", z: 1, zd: f.zd, x: FBT, y: FBG - 40, xs: [FBT], ht: [0], kill: kill },
    s = -(T.dying && T.face && !D0.ct ? T.face : T.dir),
    act;
  if (T.actD || T.actA) {
    if (!kill) return;
    if (T.actD) T.actD.noD = true;
    if (T.actA) T.actA.noA = true;
    T.actA = null;
    T.cur = null;
  }
  fbShow(T, "fgact");
  act = {
    draw: function (c, ms) {
      var v = (ms / 1000) * rate;
      if (v > end || act.noD) return false;
      if (kill && T.gone) fmRing(c, f, px, py, f.z, 1 - K.KIT.seg(v, end - 0.45, end));
      c.translate(px, py);
      c.scale(s * B, B);
      c.translate(-FBT, -FBG);
      K.z(f.zd);
      if (f.st) K.CASTLE.s = f.st;
      var P = K.ahurt(f.id, v, 0, kill, null, FBT);
      T.fl = s * B * (P.x || 0);
      if (D0.ct && kill && v > 0.75) P = Object.assign({}, P, { o: 1 - K.KIT.seg(v, 0.8, end) });
      figBody(c, f, P, FBT, f.zd, X, Math.max(P.w || 0, v < 0.14 ? 0.85 * (1 - v / 0.14) : 0));
      if (kill && X.fx && ARN.ffx && !(D0.ct && v > 0.9)) X.fx(c, v, f.zd, dcol, S);
      return true;
    },
    done: function () {
      if (T.actD !== act) return;
      T.actD = null;
      if (T.gone) T.g.remove();
      else if (!T.actA) fbShow(T, "");
    },
  };
  T.actD = act;
  if (kill) T.dies = act;
  fbAdd(act);
}
/* ---- how fast: the seconds one attack takes ---- */
function fbNat(h) {
  var T = ARN && ARN.tok[h.ao + "|" + h.ad + (h.au ? "#" + h.au : "")],
    f = T && T.fig,
    A = f && fbVs(f.id, f);
  return A ? fbWant(f.id) + FBNEXT : 1;
}
function fbBig(h) {
  var T = ARN.tok[h.ao + "|" + h.ad + (h.au ? "#" + h.au : "")];
  return !!(T && T.fig && T.fig.big);
}
/* called by runAnims for every stage: adds the attackers that rolled and hit nothing, and sets the pace */
function fbStage(S, hs, at, rnd) {
  if (!fbOn() || !figCan()) return hs;
  var by = {},
    hit = {},
    out = hs.slice(),
    n = 0;
  hs.forEach(function (h) {
    hit[h.ao + "|" + h.ad] = 1;
  });
  /* the rolls of a stage that goes on after a pick were shown before the pick, and so were its misses */
  (S.nf ? [] : S.r || []).forEach(function (r) {
    var k = r.ao + "|" + r.ad;
    if (r.hit) hit[k] = 1;
    else by[k] = r;
  });
  Object.keys(by).forEach(function (k, i) {
    var T = ARN.tok[k];
    if (hit[k] || !T || !T.fig || n >= 6) return;
    var en = Object.keys(ARN.tok)
      .map(function (q) {
        return ARN.tok[q];
      })
      .filter(function (q) {
        return q.fig && !q.visitor && q.e.n > 0 && ARN.side[q.e.o] !== ARN.side[T.e.o] && figKit().DEFN[q.fig.id];
      });
    if (!en.length) return;
    var t = en[(i * 7 + hs.length + ARN.at) % en.length],
      h = { ao: T.e.o, ad: T.e.d, to: t.e.o, td: t.e.d, a: 0, miss: 1 };
    if (T.e.uid) h.au = T.e.uid;
    if (t.e.uid) h.tu = t.e.uid;
    out.splice(Math.min(out.length, n * 2), 0, h);
    n++;
  });
  FB.miss += n;
  var nat = 0;
  out.forEach(function (h) {
    nat += fbNat(h);
  });
  /* hits that are picked one by one come as stages of their own, so the attacks of the whole round count: the first FBFULL at full
     speed, from then on faster and faster until one takes as long as with round tokens */
  if (out.length) out[out.length - 1].lst = 1;
  var rk = at + "|" + rnd + "|" + G.turn;
  if (FB.rk !== rk) {
    FB.rk = rk;
    FB.rn = 0;
  }
  ARN.pace = FB.pace = Math.max(1, nat / Math.max(14, out.length * 1.4), Math.min(1.9, 1 + (FB.rn - FBFULL) * 0.12));
  FB.rn += out.length;
  return out;
}
(function () {
  var p0 = bfxPlay;
  bfxPlay = function (h, Atk, T, sp) {
    if (!fbOn() || !figCan()) return p0.apply(this, arguments);
    var pc = ARN.pace || 1;
    sp = (sp || 1) * (fbBig(h) ? Math.pow(pc, 0.6) : pc);
    var left = T.e.n - (h.kn || 1),
      /* it still has its own attacks: it falls after them (arHit waits the same way) */
      wait = T !== Atk && laOwes(T.e.k),
      kill = !!h.k && left <= 0 && !wait,
      r = null,
      lst = false;
    if (Atk.fig) {
      try {
        lst = laLast(Atk);
        /* big battles speed it up as well, but never so much that it can't be seen */
        if (lst) sp = Math.min(FBLMAX, sp);
      } catch (e) {
        FB.err = e;
      }
      try {
        r = fbAttack(Atk, T, h.miss ? "miss" : kill ? "kill" : "hit", sp, h.lst, lst);
      } catch (e) {
        FB.err = e;
      }
      LA.log.push([Atk.e.k, lst ? 1 : 0, T.e.k, Atk.dying ? 1 : 0, r ? r.lead : 0]);
      if (LA.log.length > 60) LA.log.shift();
      if (r) return r;
    }
    /* a round token strikes: its own animation, and the figure reacts */
    r = p0.apply(this, arguments);
    if (r && T.fig)
      setTimeout(function () {
        if (fbOn() && !T.gone) fbHurt(T, kill, sp);
      }, r.lead);
    return r;
  };
  var d0 = arDie;
  arDie = function (T, sp) {
    if (!T.fig || !fbOn() || !figCan()) return d0.apply(this, arguments);
    if (T.dying && T.actA && !T.spent && !T.late) {
      /* its blow goes through first */
      T.late = 1;
      setTimeout(function () {
        if (ARN && ARN.tok[T.e.k] === T) arDie(T, sp);
      }, 380 / (T.rate || 1));
      return;
    }
    T.gone = true;
    FB.dead++;
    if (!T.dies) fbHurt(T, true, (sp || 1) * Math.min(2, ARN.pace || 1));
    fbShow(T, "fgmv");
    setTimeout(function () {
      if (ARN && ARN.tok[T.e.k] === T) delete ARN.tok[T.e.k];
      if (!T.actD) T.g.remove();
    }, 430 / (sp || 1));
  };
  var r0 = arRunOff;
  arRunOff = function (R) {
    if (!fbOn() || !figCan()) return r0.apply(this, arguments);
    var A = ARN,
      ms = 900,
      any = false;
    Object.keys(A.tok).forEach(function (k) {
      var T = A.tok[k];
      if (T.e.o !== R.o || !T.fig || figKit().UNITART[T.fig.id].ct) return;
      any = true;
      fbWalk(T, T.x, T.ft, T.dir > 0 ? -90 : ARW + 90, T.ft, ms * (0.8 + 0.2 * Math.random()), false);
    });
    if (!any) return r0.apply(this, arguments);
    setTimeout(function () {
      if (ARN === A) arenaClose(true);
    }, ms + 60);
  };
  /* the castle changes hands: the winners stand in front of it, the gate breaks and the new colours go up */
  var c0 = arCastle;
  arCastle = function (at, A, cb) {
    var c = cells[at],
      k = c.cap;
    if (!enhanced() || !figCan()) return c0.apply(this, arguments);
    var us = G.units.filter(function (u) {
        return u.at === at && !u.dead && u.owner === A.n && !isCastle(u);
      }),
      tIn = 500 + Math.min(8, us.length) * 130 + 850,
      R = arScene(at, "🏰 Castle of "),
      K = figKit(),
      cu = G.units.filter(function (u) {
        return u.at === at && !u.dead && isCastle(u) && u.def !== "fort";
      })[0],
      id = k ? fbCap(cityLv(k)) : "castle",
      st = clStyle(k || (cu && cu.bld) || A.o),
      oc = clCol(A.o),
      nc = clCol(A.n),
      f0 = { id: id, sh: "ram", st: st, col: oc, ring: oc },
      f1 = { id: id, sh: "ram", st: st, col: nc, ring: nc },
      zc = 1.5,
      cx = 500,
      fy = 292,
      D = K.DIE[id],
      wait = Math.max(0, tIn - 1900),
      seen = {},
      n = 0;
    ARN.fz = zc;
    if (!ARN.fgl) ARN.fgl = ARN.svg.insertBefore(el("g", { "pointer-events": "none" }), ARN.dg);
    var ban = arText(R.fx, ARW / 2, 60, "🏰 Castle captured!", "font:800 24px Cinzel,Georgia,serif;fill:" + (F[A.n] ? F[A.n].c : "#fff") + ";stroke:#0b0906;stroke-width:4px;paint-order:stroke;letter-spacing:.06em");
    arAnim(ban, [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "translateY(0)", offset: 0.2 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: 3000, fill: "both" });
    us.forEach(function (u) {
      var d = ilLook(u, acting) || u.def;
      if (seen[d] || n >= 8) return;
      seen[d] = 1;
      var f = figOf(u, u.owner, d);
      if (!f) return;
      f.z0 = f.z;
      f.zd = figZd(f);
      f.z = f.zd * 0.62;
      var x = 270 - (n % 3) * 74 - (Math.floor(n / 3) % 2) * 30,
        y = 292 - Math.floor(n / 3) * 46 + (n % 3) * 6,
        g = R.tg.insertBefore(el("g", { class: "figtok" }), R.tg.firstChild);
      figRing(g, f, x, y - f.z, false);
      figStill(g, f, x, y, 1);
      arAnim(g, [{ transform: "translate(-260px,0)", opacity: 0 }, { transform: "translate(0,0)", opacity: 1 }], { duration: 600, delay: n * 60, easing: "ease-out", fill: "backwards" });
      n++;
    });
    if (!fbCanvas()) return c0.apply(this, arguments);
    fbAdd({
      draw: function (c, ms) {
        if (ms > tIn + 1700) return false;
        var v = (ms - wait) / 1000,
          u = K.KIT.seg(v, 1, 1.3);
        K.CASTLE.s = st;
        K.z(zc);
        fmRing(c, f0, cx, fy, zc, 1 - u);
        fmRing(c, f1, cx, fy, zc, u);
        c.translate(cx, fy);
        c.scale(zc, zc);
        c.translate(-FBT, -FBG);
        if (v < 1.4) figDraw(c, f0, v < 0 ? {} : D.at(v), [FBT, FBG, 1, 1], true);
        if (v > 0.9) figDraw(c, f1, v > D.t ? {} : D.nw.at(v), [FBT, FBG, 1, 1], true);
        if (v > 0 && v < D.t && ARN.ffx) D.fx(c, v, 1, oc, { ca: nc, zd: 1, z: 1, xs: [FBT], ht: [0], x: FBT, y: FBG - 40 });
        return true;
      },
    });
    setTimeout(function () {
      if (ARN === R) arenaClose(true);
      cb();
    }, tIn + 1500);
  };
})();
window.RealmFigBattle = { want: fbWant, quick: fbQuick, vs: fbVs, in: FBIN, st: FB, place: fbPlace, stage: fbStage, attack: fbAttack, hurt: fbHurt, on: fbOn };
