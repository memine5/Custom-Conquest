/* ===== Battle arena: battles play in a themed box in the middle of the screen instead of zooming the map =====
   Units glide from their space into lanes (one lane per side), dice and hits play inside the box, the round menu and the
   retreat roll show in it. Retreat / reinforce / hit picks close it and use the map as before. Playback only: the rules
   and the battle data are untouched (it reads b.anim through runAnims). */
var ARN = null;
var ARK = 2.4,
  ARW = 760,
  ARH = 420;
function arenaWant() {
  return !!(typeof UI !== "undefined" && UI && UI.screen === "game" && document.querySelector(".mapwrap"));
}
function arEl(tag, at, parent) {
  return el(tag, at, parent);
}
function arMapPt(at) {
  /* where a map space is, in the arena's own coordinates (null when the page can't tell, e.g. in tests) */
  try {
    var m = document.getElementById("map"),
      c = cells[at],
      a = ARN.svg.getScreenCTM(),
      mc = m && m.getScreenCTM();
    if (!a || !mc || !c) return null;
    var p = m.createSVGPoint();
    p.x = c.p[0];
    p.y = c.p[1];
    var s = p.matrixTransform(mc),
      q = ARN.svg.createSVGPoint();
    q.x = s.x;
    q.y = s.y;
    var r = q.matrixTransform(a.inverse());
    return { x: r.x, y: r.y };
  } catch (e) {
    return null;
  }
}
/* the groups in the battle space (what a player can see), with the health a round starts with */
function arGroups(at, RT, A) {
  var by = {},
    mk2 = function (o, d, u, gid) {
      /* every dungeon guardian is its own group in the arena (the map keeps one stack) */
      var k = o + "|" + d + (d === "guardian" && gid ? "#" + gid : ""),
        e = by[k];
      if (!e) {
        var df = def(d),
          uu = u || { owner: o, def: d };
        e = by[k] = { k: k, o: o, d: d, uid: d === "guardian" ? gid : 0, ic: icon(uu), el: !!(df && df.elite), u: u && u.id ? u : null, lv: lvlOf(uu), n: 0, h: 0, m: 0, c: 0, pm: 0 };
      }
      return e;
    };
  var pcap = null;
  (AQ || []).forEach(function (q) {
    if (q && q.at === at && q.anim && q.anim.cap && !pcap) pcap = q.anim;
  });
  pcap = pcap || momCap(at);
  G.units.forEach(function (u) {
    if (u.dead || u.cd || hidU(u) || cargoBoxed(u)) return;
    /* a manned ship fires from the sea but fights as itself in the arena; its crew (aboard it) never count as being there */
    var mgb = u.mg && !u.on ? bAt(at) : null,
      mgHere = !!(mgb && !mgb.done && mgb.remote && mgb.remote[u.id] !== undefined),
      here = (u.at === at || mgHere) && !rtHeld(u),
      leaving = RT !== null && RT !== undefined && u.at === RT && rtHeld(u);
    if (!here && !leaving) return;
    /* a castle that changes hands at the end of this battle is still its old owner's until the capture plays */
    var uo = u;
    if (pcap && isCastle(u) && u.owner === pcap.n && pcap.o !== undefined) uo = Object.assign({}, u, { owner: pcap.o });
    var e = mk2(uo.owner, uo.def, uo, u.id),
      d0 = def(u.def),
      pm1 = u.dice ? (u.full || u.dice).length : maxHp(u);
    e.n++;
    e.h += Math.max(0, u.hp || 0);
    e.m += pm1;
    if (u.dice) {
      e.dd = true;
      e.dm = (e.dm || 0) + (u.full || u.dice).length;
    }
    e.c++;
    e.pm = Math.max(e.pm, pm1);
    if (hasSt(u,"Frail") && !u.dice && d0) {
      e.tod = true;
      e.nm = Math.max(e.nm || 0, d0.hp);
    }
  });
  var gh = (GHOST[at] || []).concat(RT !== null && RT !== undefined ? GHOST[RT] || [] : []);
  A = A || {};
  /* what is still to be shown of this battle: who falls in it is still there, with the HP it loses in it */
  var later = [],
    gid = {};
  gh.forEach(function (g) {
    gid[g.u] = 1;
  });
  (A.ooc ? [] : [A])
    .concat(
      (AQ || [])
        .filter(function (q) {
          return q.at === at && q.anim && !q.anim.ooc && (q.anim.h || q.anim.st) && q.anim !== A;
        })
        .map(function (q) {
          later.push(q.anim);
          return q.anim;
        }),
    )
    .forEach(function (q) {
      (q.g || []).forEach(function (g) {
        if (gid[g.u]) return;
        gid[g.u] = 1;
        gh.push(g);
      });
    });
  gh.forEach(function (g) {
    if (g.o !== acting && G.hideUnits) return;
    /* the castle that is about to change hands is already counted */
    if (pcap && isCastle({ def: g.d }) && by[g.o + "|" + g.d]) {
      by[g.o + "|" + g.d].h = g.h || 0;
      return;
    }
    var e = mk2(g.o, g.d, null, g.u),
      d = def(g.d);
    e.n++;
    if (g.d === "guardian") e.dd = true;
    e.m += d ? d.hp : 1;
    e.h += g.h || 0;
    e.c++;
    e.pm = Math.max(e.pm, d ? d.hp : 1);
  });
  var hs = [];
  [A].concat(later).forEach(function (q) {
    (q.st && q.st.length ? q.st : [{ h: q.h || [] }]).forEach(function (s) {
      hs = hs.concat(s.h || []);
    });
  });
  hs.forEach(function (h) {
    var e = by[h.to + "|" + h.td + (h.tu ? "#" + h.tu : "")];
    if (e) e.h = Math.min(e.m, e.h + (h.a || 1));
  });
  disGroups(at, by, mk2);
  /* badly hurt groups that still owe an attack (998-last-attack) */
  if (ARN && ARN.at === at && ARN.dy)
    Object.keys(ARN.dy).forEach(function (k) {
      if (by[k]) delete ARN.dy[k];
      else by[k] = Object.assign({}, ARN.dy[k], { n: 0, h: 0, c: 0, dying: 1 });
    });
  return Object.keys(by).map(function (k) {
    return by[k];
  });
}
function arSides(at, list) {
  var bb = bAt(at),
    att = (bb && bb.att) || {},
    own = [];
  list.forEach(function (e) {
    if (own.indexOf(e.o) < 0) own.push(e.o);
  });
  own.sort(function (a, b) {
    return (att[b] ? 1 : 0) - (att[a] ? 1 : 0) || a - b;
  });
  var sides = [];
  own.forEach(function (o) {
    var s = sides.filter(function (x) {
      return x.some(function (q) {
        return q === o || allied(q, o);
      });
    })[0];
    if (s) s.push(o);
    else sides.push([o]);
  });
  return { sides: sides, att: att };
}
function arTheme(g, at) {
  var c = cells[at] || {},
    t = TER[c.t] || TER.barren || { c: "#3b3a2a", l: "" },
    col = c.sea ? "#12425e" : c.dungeon ? "#2a2420" : t.c || "#3b3a2a",
    seed = (at * 9301 + 49297) % 233280,
    rnd = function () {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
  arEl("rect", { x: 0, y: 0, width: ARW, height: ARH, fill: col }, g);
  arEl("rect", { x: 0, y: 0, width: ARW, height: ARH, fill: "#000", opacity: 0.5 }, g);
  arEl("rect", { x: 0, y: 0, width: ARW, height: ARH, fill: "url(#argrad)" }, g);
  var i,
    lab = String(t.l || "").toLowerCase();
  if (c.sea) {
    for (i = 0; i < 9; i++) {
      var y = 40 + i * 42,
        d = "M0," + y;
      for (var x = 0; x < ARW; x += 76) d += " q19,-12 38,0 t38,0";
      arEl("path", { d: d, fill: "none", stroke: "rgba(190,230,255,.22)", "stroke-width": 2 }, g);
    }
  } else if (c.dungeon) {
    for (i = 1; i < 15; i++) {
      arEl("line", { x1: 0, y1: i * 30, x2: ARW, y2: i * 30, stroke: "rgba(0,0,0,.4)", "stroke-width": 2 }, g);
      for (var bx = i % 2 ? 0 : 40; bx < ARW; bx += 80) arEl("line", { x1: bx, y1: (i - 1) * 30, x2: bx, y2: i * 30, stroke: "rgba(0,0,0,.4)", "stroke-width": 2 }, g);
    }
    [[24, 30], [ARW - 24, 30], [24, ARH - 90], [ARW - 24, ARH - 90]].forEach(function (p) {
      var f = arEl("text", { x: p[0], y: p[1], "text-anchor": "middle", style: "font-size:26px" }, g);
      f.textContent = "🔥";
    });
  } else {
    var gl = /snow|ice|tundra|frost/.test(lab)
      ? "❄️"
      : /forest|wood|jungle|pine|taiga/.test(lab)
        ? "🌲"
        : /mount|peak|crag|hill|highland/.test(lab)
          ? "⛰️"
          : /desert|dune|waste|sand|badland/.test(lab)
            ? "🌵"
            : /swamp|marsh|bog|fen/.test(lab)
              ? "🌿"
              : /volcan|lava|ash|ember/.test(lab)
                ? "🌋"
                : "🌾";
    for (i = 0; i < 16; i++) {
      var tx = arEl(
        "text",
        { x: 20 + rnd() * (ARW - 40), y: 50 + rnd() * (ARH - 70), "text-anchor": "middle", opacity: 0.22, style: "font-size:" + (16 + rnd() * 14).toFixed(0) + "px" },
        g,
      );
      tx.textContent = gl;
    }
  }
  var hasCastle =
    c.cap ||
    G.units.some(function (u) {
      return u.at === at && !u.dead && def(u.def) && def(u.def).lvl === 4;
    });
  if (hasCastle)
    [0, ARH - 18].forEach(function (yy) {
      arEl("rect", { x: 0, y: yy + (yy ? 8 : 0), width: ARW, height: 10, fill: "rgba(210,198,170,.32)" }, g);
      for (var q = 6; q < ARW; q += 26) arEl("rect", { x: q, y: yy ? yy : 8, width: 14, height: 10, fill: "rgba(210,198,170,.32)" }, g);
    });
}
function arTok(e, x, y, sc) {
  var es = e.el ? 1.25 : 1,
    g = arEl("g", { "data-ar": e.k, style: tokPiv(x, y) + "cursor:pointer" }, ARN.tg);
  var chm = e.o === CRS ? crChAt(ARN.at, e.d) : 0;
  if (chm) {
    crChDisc(arEl("g", { transform: "translate(" + x + "," + y + ")" }, g), 17 * sc * es, chm);
  } else
  arEl(
    "circle",
    { cx: x, cy: y, r: 16 * sc * es, fill: CRDEFS[e.d] ? "#120a1c" : F[e.o].c, "fill-opacity": 0.95, stroke: CRDEFS[e.d] ? CRCOL : e.el ? "#ffc928" : "#000", "stroke-width": e.el ? 2.8 : 1.4 },
    g,
  );
  var ic = arEl("text", { x: x, y: y + 6.5 * sc * es, "text-anchor": "middle", style: "font-size:" + 19 * sc * es + "px;font-family:'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif" }, g);
  ic.textContent = e.ic;
  var lbl = arEl("text", { x: x + 13 * sc * es, y: y - 10 * sc * es, class: "arlbl", style: "font-size:" + 12 * sc + "px;font-weight:800" }, g),
    hpl = arEl("text", { x: x, y: y - (16 * es * sc + 5), "text-anchor": "middle", class: "arhp" }, g);
  var T = { g: g, x: x, y: y, e: e, sc: sc, es: es, lbl: lbl, hpl: hpl, hv: { h: e.h, m: e.m, c: e.c, pm: e.pm, tod: e.tod, nm: e.nm } };
  arLabel(T);
  var at = ARN.at;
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
  (ARN.was = ARN.was || {})[e.k] = { x: x, y: y, sc: sc };
  if (e.dying) laHold(T);
  return T;
}
function arLabel(T) {
  T.lbl.textContent = T.e.n > 1 ? T.e.n + "×" : "";
  T.hv.c = T.e.n;
  if (T.dying) {
    T.lbl.textContent = T.hpl.textContent = "";
    return;
  }
  T.hpl.textContent = T.e.dd ? "\ud83c\udfb2" + T.hv.h + (T.e.dm ? "/" + T.e.dm : "") : hpLabel(T.hv);
  /* a figure has one number; the plain count is already beside it */
  if (T.fig && !T.e.dd) T.hpl.textContent = T.hpl.textContent.replace(/ ?👥\d+/, "");
}
function arBuild(glide) {
  var at = ARN.at,
    list = ARN.list.slice().sort(function (a, b) {
      return a.o - b.o || b.lv - a.lv;
    }),
    S = arSides(at, list),
    sides = S.sides,
    nS = Math.max(1, sides.length),
    bw = (ARW - 40) / nS;
  var prevTok = glide ? null : ARN.tok || {};
  ARN.tg.innerHTML = "";
  ARN.bg2.innerHTML = "";
  ARN.tok = {};
  ARN.side = {};
  var figs = fbBuild(list, S, glide, prevTok);
  sides.forEach(function (s, si) {
    var x0 = 20 + si * bw;
    s.forEach(function (o) {
      ARN.side[o] = si;
    });
    if (si) arEl("line", { x1: x0, y1: 40, x2: x0, y2: 300, stroke: "rgba(255,255,255,.18)", "stroke-dasharray": "6 6", "stroke-width": 2 }, ARN.bg2);
    var tt = arEl("text", { x: x0 + bw / 2, y: 30, "text-anchor": "middle", style: "font-size:13px;font-weight:700;fill:#f3e6c0;paint-order:stroke;stroke:#000;stroke-width:3px" }, ARN.bg2);
    tt.textContent =
      s
        .map(function (o) {
          return F[o].name;
        })
        .join(" + ") + (S.att[s[0]] ? " ⚔️" : " 🛡️");
    if (figs) return;
    var ents = list.filter(function (e) {
        return s.indexOf(e.o) >= 0;
      }),
      sc = ents.length > 12 ? 0.7 : ents.length > 6 ? 0.85 : 1,
      sp = 52 * sc,
      cols = Math.max(1, Math.min(Math.floor(bw / sp), Math.ceil(Math.sqrt(ents.length * 1.4)))),
      rows = Math.ceil(ents.length / cols),
      sy = Math.min(60 * sc, 250 / Math.max(1, rows));
    ents.forEach(function (e, i) {
      var r = Math.floor(i / cols),
        cc = i % cols,
        inRow = Math.min(cols, ents.length - r * cols),
        x = x0 + bw / 2 + (cc - (inRow - 1) / 2) * sp,
        y = 60 + 120 + (r - (rows - 1) / 2) * sy + 10,
        T = arTok(e, x, y, sc);
      var from = glide ? arMapPt(at) : null;
      /* reinforcements that arrive between rounds walk in from the edge of their side */
      if (prevTok && !prevTok[e.k] && Object.keys(prevTok).length) from = { x: si < nS / 2 ? -40 : ARW + 40, y: y };
      if (from && T.g.animate && !reduceMo())
        try {
          T.g.animate(
            [
              { transform: "translate(" + (from.x - x) + "px," + (from.y - y) + "px) scale(.5)", opacity: 0.2 },
              { transform: "translate(0,0) scale(1)", opacity: 1 },
            ],
            { duration: 620, delay: i * 25, easing: "ease-out", fill: "backwards" },
          );
        } catch (er) {}
    });
  });
  arIcons();
  arRelocate();
}
/* effects look up a unit's spot on the map token: while the arena is up, that spot is where the arena token stands
   (through the inverse of the effect mirror), so every effect lands on the right arena unit */
function arRelocate() {
  if (!ARN || typeof tokG === "undefined" || !tokG || !cells[ARN.at]) return;
  var c = cells[ARN.at];
  Object.keys(ARN.tok).forEach(function (k) {
    var T = ARN.tok[k],
      m = tokG.querySelector('[data-tok="' + ARN.at + "|" + T.e.o + "|" + T.e.d + '"]');
    if (!m) return;
    if (!m.getAttribute("data-ox")) {
      m.setAttribute("data-ox", m.getAttribute("data-x"));
      m.setAttribute("data-oy", m.getAttribute("data-y"));
    }
    var nx = (c.p[0] + (T.x - ARW / 2) / ARK).toFixed(2),
      ny = (c.p[1] + (T.y - (ARH / 2 - 30)) / ARK).toFixed(2);
    if (m.getAttribute("data-x") !== nx) m.setAttribute("data-x", nx);
    if (m.getAttribute("data-y") !== ny) m.setAttribute("data-y", ny);
  });
}
/* keyword, equipment, disguise, hidden and flag icons: copied from the map token onto the arena token */
function arIcons() {
  if (!ARN || typeof tokG === "undefined" || !tokG) return;
  Object.keys(ARN.tok).forEach(function (k) {
    var T = ARN.tok[k],
      old = T.g.querySelector(".aricons"),
      m = tokG.querySelector('[data-tok="' + ARN.at + "|" + T.e.o + "|" + T.e.d + '"]');
    /* a token that is still the same element on the map has the same icons */
    if (m && T.icm === m && T.icn === m.childElementCount) return;
    T.icm = m;
    T.icn = m ? m.childElementCount : 0;
    if (old) old.remove();
    if (!m) return;
    var mx = +(m.getAttribute("data-ox") || m.getAttribute("data-x")),
      my = +(m.getAttribute("data-oy") || m.getAttribute("data-y"));
    if (!isFinite(mx) || !isFinite(my)) return;
    var kids = Array.prototype.filter.call(m.children, function (c, i) {
      var cl = c.getAttribute("class") || "";
      return i > 1 && !/\blbl\b|\bhpl\b|\bfg\w+/.test(cl) && !(T.fig && /\bil(hat|dis)\b/.test(cl));
    });
    if (!kids.length) return;
    var kk = T.fig ? 1.5 : (16 / 9.5) * T.sc * T.es,
      mtp = m.getAttribute("data-tp");
    /* icons stand above the head of a figure */
    if (T.fig && mtp) my = +mtp;
    var g = arEl("g", { class: "aricons", "pointer-events": "none", transform: "translate(" + T.x + "," + (T.fig && mtp ? T.tp : T.y) + ") scale(" + kk + ") translate(" + -mx + "," + -my + ")" }, T.g);
    kids.forEach(function (c) {
      g.appendChild(c.cloneNode(true));
    });
  });
}
/* centre the box on the map area (the wrapper's content box, not the map picture: the map can be zoomed or sliding by a transform while the arena opens) */
var AROBS = null;
try {
  AROBS = new ResizeObserver(function () {
    if (ARN) arPlace();
  });
  AROBS.observe(document.querySelector(".mapwrap"));
} catch (e) {
  AROBS = null;
}
function arPlace() {
  if (!ARN) return;
  try {
    var mw = document.querySelector(".mapwrap"),
      cs = getComputedStyle(mw),
      pt = parseFloat(cs.paddingTop) || 0,
      pb = parseFloat(cs.paddingBottom) || 0,
      h = mw.clientHeight - pt - pb;
    if (h < 20) return;
    ARN.root.style.top = (pt + h / 2).toFixed(0) + "px";
    ARN.root.style.maxHeight = Math.max(120, h - 8).toFixed(0) + "px";
  } catch (e) {}
}
function arShell(at, title, list) {
  var mw = document.querySelector(".mapwrap");
  var root = document.createElement("div");
  root.id = "arena";
  root.className = "arena";
  root.innerHTML = '<div class="arhd"><b></b><span class="art"></span><span class="arr"></span></div>';
  var svg = el("svg", { viewBox: "0 0 " + ARW + " " + ARH, role: "img", "aria-label": "Battle arena" }, root);
  var df = el("defs", {}, svg),
    rg = el("radialGradient", { id: "argrad", cx: "50%", cy: "50%", r: "70%" }, df);
  el("stop", { offset: "55%", "stop-color": "#000", "stop-opacity": 0 }, rg);
  el("stop", { offset: "100%", "stop-color": "#000", "stop-opacity": 0.55 }, rg);
  var bgt = el("g", {}, svg),
    bg2 = el("g", {}, svg),
    tg = el("g", {}, svg),
    dg = el("g", { "pointer-events": "none" }, svg),
    fx = el("g", { "pointer-events": "none" }, svg);
  mw.appendChild(root);
  var c = cells[at] || {},
    t = TER[c.t] || {};
  root.querySelector("b").textContent = title + (c.name || "the space");
  root.querySelector(".art").textContent = c.sea ? "Sea" : c.dungeon ? "Dungeon" : t.l || "";
  ARN = { at: at, root: root, svg: svg, tg: tg, dg: dg, fx: fx, bg2: bg2, tok: {}, side: {}, list: list, play: true, ct: 0, rr: root.querySelector(".arr") };
  svg.addEventListener("click", function () {
    if (ARN && ARN.svg === svg && arCardSpace()) fxPickCell(at);
  });
  /* effects are drawn straight into this layer (in map units, scaled and centred on the battle space) while the arena is up */
  var cc = cells[at] || { p: [0, 0] };
  ARN.fxl = el("g", { "pointer-events": "none", transform: "translate(" + ARW / 2 + "," + (ARH / 2 - 30) + ") scale(" + ARK + ") translate(" + -cc.p[0] + "," + -cc.p[1] + ")" }, svg);
  arTheme(bgt, at);
  arPlace();
  document.body.classList.add("inarena");
  if (!reduceMo()) {
    try {
      root.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: "ease-out" });
    } catch (e) {}
  }
}
function arenaOpen(b, A, RT) {
  var at = b.at,
    mw = document.querySelector(".mapwrap");
  if (!mw) return false;
  var list = arGroups(at, RT, A),
    cont = !!(ARN && ARN.at === at),
    rnd = ((A && A.st && A.st[0]) || {}).rnd || 0;
  if (ARN && !cont) arenaKill();
  if (!cont) {
    arShell(at, "⚔️ Battle of ", list);
    ARN.rnd = rnd;
    arBuild(true);
    return false;
  }
  ARN.same = !!rnd && ARN.rnd === rnd;
  ARN.rnd = rnd;
  if (ARN.ct) clearTimeout(ARN.ct);
  ARN.ct = 0;
  ARN.play = true;
  ARN.list = list;
  try {
    var hb = ARN.root.querySelector("b"),
      cn = (cells[at] || {}).name || "the space";
    hb.textContent = A && A.ooc && A.lab ? A.lab : "⚔️ Battle of " + cn;
  } catch (e) {}
  arClearDice(true);
  arBuild(false);
  return true;
}
function arClearDice(now) {
  if (!ARN) return;
  var L = ARN.dg;
  if (now) {
    L.innerHTML = "";
    return;
  }
  var old = Array.prototype.slice.call(L.childNodes);
  old.forEach(function (n) {
    n.style.transition = "opacity .3s";
    n.style.opacity = "0";
    setTimeout(function () {
      if (n.parentNode) n.parentNode.removeChild(n);
    }, 340);
  });
}
function arRolls(at, rs, nf) {
  if (!ARN || !rs || !rs.length) return 0;
  var grp = {},
    order = [];
  rs.forEach(function (x) {
    var k = x.ao + "|" + x.ad;
    if (!grp[k]) {
      grp[k] = [];
      order.push(k);
    }
    grp[k].push(x);
  });
  /* each side's dice stay in that side's lane; dice and rows shrink to fit */
  var nS = 1;
  Object.keys(ARN.side || {}).forEach(function (o) {
    nS = Math.max(nS, ARN.side[o] + 1);
  });
  var bw = (ARW - 40) / nS,
    lanes = {},
    boxes = [],
    layer = arEl("g", {}, ARN.dg),
    flip = reduceMo() || nf ? 0 : 750;
  order.forEach(function (k) {
    var si = ARN.side[+k.split("|")[0]] || 0;
    (lanes[si] = lanes[si] || []).push(k);
  });
  Object.keys(lanes).forEach(function (si) {
    var ks = lanes[si],
      x00 = 20 + si * bw,
      maxDice = Math.min(6, Math.max.apply(null, ks.map(function (k) { return grp[k].length; }))),
      many = ks.some(function (k) { return grp[k].length > 6; }) ? 16 : 0,
      dr = 11.5,
      gw,
      perRow,
      nRows,
      rowH;
    /* as big as they fit: many groups share the rows with smaller dice */
    for (; ; dr -= 0.5) {
      gw = 26 + maxDice * (dr * 2 + 3) + many;
      perRow = ks.length < 6 ? 1 : Math.max(1, Math.floor((bw - 8) / gw)); /* every kind of unit has a row of its own while there is room */
      nRows = Math.ceil(ks.length / perRow);
      rowH = Math.max(15, Math.min(32, (ARH - 318 - 6) / nRows));
      if (dr <= 4 || (gw <= bw - 8 && dr * 2 + 3 <= rowH && nRows * rowH <= ARH - 318)) break;
    }
    var dir = x00 + bw / 2 < ARW / 2 - 1 ? -1 : 1;
    ks.forEach(function (k, gi) {
      var kp = k.split("|"),
        r = Math.floor(gi / perRow),
        cc = gi % perRow,
        inRow = Math.min(perRow, ks.length - r * perRow),
        /* face-off: the token sits on the lane's inner edge (toward the middle) with its dice trailing behind it */
        bl = x00 + bw / 2 + (cc - (inRow - 1) / 2) * gw - gw / 2,
        x0 = dir > 0 ? bl + 12 : bl + gw - 12,
        y0 = 318 + r * rowH,
        /* the highest roll lies towards the middle, the others follow outwards */
        list = dzSort(grp[k]).slice(0, 6);
      if (y0 > ARH - 6) return;
      arEl("circle", { cx: x0, cy: y0, r: Math.min(10, rowH / 2 - 1), fill: F[kp[0]].c, stroke: "#000", "stroke-width": 1 }, layer);
      var ic = arEl("text", { x: x0, y: y0 + 4, "text-anchor": "middle", style: "font-size:" + (rowH < 24 ? 10 : 12) + "px" }, layer);
      ic.textContent = icon({ owner: +kp[0], def: kp[1] });
      list.forEach(function (rr, i) {
        var d = dzDie(layer, rr.s, x0 + dir * (16 + dr + i * (dr * 2 + 3)), y0, dr);
        d.roll(flip, dir, rr.v);
        boxes.push({ d: d, r: rr });
      });
      if (grp[k].length > 6) {
        var more = arEl("text", { x: x0 + dir * (16 + 6 * (dr * 2 + 3)), y: y0 + 3, "text-anchor": dir > 0 ? "start" : "end", style: "font-size:9px;fill:#e8d6a0" }, layer);
        more.textContent = "+" + (grp[k].length - 6);
      }
    });
  });
  if (!boxes.length) return 0;
  function land() {
    boxes.forEach(function (b) {
      b.d.show(b.r.v, b.r.hit);
    });
  }
  if (flip) setTimeout(land, flip);
  else land();
  return nf ? 0 : flip + 150;
}
/* an attacker that fights from another space (remote strike, assist) gets a small token at the edge of its side */
function arVisitor(o, d) {
  var k = o + "|" + d;
  if (ARN.tok[k]) return ARN.tok[k];
  var w = (ARN.was || {})[k];
  if (w) {
    /* it belongs to this battle and has already fallen: back where it stood, for its last attack */
    var f0 = { k: k, o: o, d: d, ic: icon({ owner: o, def: d }), el: !!(def(d) || {}).elite, lv: 0, n: 0, h: 0, m: 0, c: 0, pm: 0, dying: 1 };
    LA.back++;
    if (w.ft && fbOn() && (f0.fig = fbFig(f0))) return fbTok(f0, w.x, w.ft, w.dir, ARN.fz);
    return arTok(f0, w.x, w.y, w.sc || 1);
  }
  LA.edge++;
  var si = ARN.side[o] === undefined ? 0 : ARN.side[o],
    nS = Math.max(1, Object.keys(ARN.side).reduce(function (m, q) {
      return Math.max(m, ARN.side[q] + 1);
    }, 1)),
    bw = (ARW - 40) / nS,
    e = { k: k, o: o, d: d, ic: icon({ owner: o, def: d }), el: false, lv: 0, n: 1, h: 0, m: 0, c: 0, pm: 0 },
    fv = fbOn() ? (e.fig = fbFig(e)) : null,
    vd = 20 + si * bw + bw / 2 > ARW / 2 ? -1 : 1,
    T = fv ? fbTok(e, vd > 0 ? 24 + si * bw : si * bw + bw - 4, 296, vd, ARN.fz * 0.9) : arTok(e, 20 + si * bw + bw / 2, 270, 0.8);
  T.hpl.textContent = "";
  T.lbl.textContent = "";
  T.visitor = true;
  return T;
}
function arFloat(x, y, txt, cls, sp) {
  var t = arEl("text", { x: x, y: y, "text-anchor": "middle", class: cls }, ARN.fx);
  t.textContent = txt;
  if (t.animate)
    try {
      t.animate([{ transform: "translateY(0)", opacity: 1 }, { transform: "translateY(-30px)", opacity: 0 }], { duration: 900 / (sp || 1), easing: "ease-out" });
    } catch (e) {}
  setTimeout(function () {
    if (t.parentNode) t.parentNode.removeChild(t);
  }, 950 / (sp || 1));
}
/* a unit that dies this round still plays its own attacks first: its token stays until its last attack has landed
   (the same OUTLEFT / KILLWAIT counting the map uses) */
function arDie(T, sp) {
  if (T.g.animate && !reduceMo())
    try {
      T.g.animate([{ opacity: T.dying ? 0.5 : 1 }, { opacity: 0, transform: "translateY(10px)" }], { duration: 420 / sp, fill: "forwards" });
    } catch (e) {}
  setTimeout(function () {
    if (T.g.parentNode) T.g.parentNode.removeChild(T.g);
    if (ARN && ARN.tok[T.e.k] === T) delete ARN.tok[T.e.k];
  }, 430 / sp);
}
function arOut(ak, au, sp) {
  if (OUTLEFT[ak] > 0) OUTLEFT[ak]--;
  if (au && OUTLEFT[ak + "#" + au] > 0) OUTLEFT[ak + "#" + au]--;
  /* badly hurt and nothing left to do: it falls (998-last-attack) */
  [ak, ak + "#" + au].forEach(function (k) {
    if (ARN && ARN.dy && ARN.dy[k] && !laOwes(k)) laFall(k, sp);
  });
}
function arHit(h, sp) {
  var ak = h.ao + "|" + h.ad;
  if (!ARN) return;
  sp = sp || 1;
  var T = ARN.tok[h.to + "|" + h.td + (h.tu ? "#" + h.tu : "")] || ARN.tok[h.to + "|" + h.td];
  if (!T) {
    if (!h.ic && !h.ph && !h.miss) arOut(ak, h.au, sp);
    return 0;
  }
  if (h.miss) {
    /* a group that is lost and hit nothing just falls */
    var Am = ARN.tok[ak + (h.au ? "#" + h.au : "")] || ARN.tok[ak];
    if (!Am || Am.dying || Am.gone) return 0;
  }
  var Atk = h.ic || h.ph ? null : ARN.tok[h.ao + "|" + h.ad + (h.au ? "#" + h.au : "")] || ARN.tok[h.ao + "|" + h.ad] || arVisitor(h.ao, h.ad);
  if (h.ic) arFloat(T.x, T.y - 34, h.ic, "arboom", sp);
  /* each unit type has its own attack animation (913-bash-fx.js); it moves the attacker and lands the hit after its lead time */
  var BF = Atk && Atk !== T && !h.ic && !h.ph && !reduceMo() && typeof bfxPlay === "function" ? bfxPlay(h, Atk, T, sp) : ABAR;
  if (!BF && Atk && Atk !== T && Atk.g.animate && !reduceMo())
    try {
      var dx = (T.x - Atk.x) * 0.45,
        dy = (T.y - Atk.y) * 0.45;
      Atk.g.animate(
        [{ transform: "translate(0,0)" }, { transform: "translate(" + dx + "px," + dy + "px) scale(1.12)", offset: 0.45 }, { transform: "translate(0,0)" }],
        { duration: 340 / sp, easing: "ease-in-out" },
      );
    } catch (e) {}
  setTimeout(
    function () {
      if (!ARN || ARN.tok[T.e.k] !== T) return;
      if (h.miss) return;
      if (T.fig && !BF && !reduceMo()) fbHurt(T, false, sp);
      if (!T.fig) var fl = arEl("circle", { cx: T.x, cy: T.y, r: 18 * T.sc * T.es, fill: "#ff3b3b", opacity: 0.7 }, ARN.fx);
      if (fl && fl.animate)
        try {
          fl.animate([{ opacity: 0.8 }, { opacity: 0 }], { duration: 420 / sp });
        } catch (e) {}
      setTimeout(function () {
        if (fl && fl.parentNode) fl.parentNode.removeChild(fl);
      }, 440 / sp);
      arFloat(T.x, T.y - 10, "-" + (h.a || 1), "arboom", sp);
      T.hv.h = Math.max(0, T.hv.h - (h.a || 1));
      if (h.k) {
        T.e.n = Math.max(0, T.e.n - (h.kn || 1));
        T.hv.c = T.e.n;
        T.hv.h = T.e.n ? Math.min(T.hv.h, T.hv.m) : 0;
        if (T.e.n === 0) {
          if (T !== Atk && laOwes(T.e.k)) laHold(T);
          else arDie(T, sp);
        }
      }
      arLabel(T);
      if (!h.ic && !h.ph) arOut(ak, h.au, sp);
    },
    reduceMo() ? 0 : BF ? BF.lead : 200 / sp,
  );
  /* how long this attack takes in all, so the next one can wait for it (nx in runAnims) */
  return reduceMo() ? 0 : BF ? BF.dur : 560 / sp;
}
function arHome(T) {
  /* survivors glide back toward their space on the map */
  var p = arMapPt(ARN.at);
  if (!p || !T.g.animate || reduceMo()) return;
  try {
    T.g.animate(
      [{ transform: "translate(0,0) scale(1)", opacity: 1 }, { transform: "translate(" + (p.x - T.x) + "px," + (p.y - T.y) + "px) scale(.5)", opacity: 0 }],
      { duration: 420, easing: "ease-in", fill: "forwards" },
    );
  } catch (e) {}
}
/* a successful retreat: the retreating units run off the edge of their side, then the arena fades */
function arRunOff(R) {
  if (!ARN) return;
  var nS = 1;
  Object.keys(ARN.side || {}).forEach(function (o) {
    nS = Math.max(nS, ARN.side[o] + 1);
  });
  var si = ARN.side[R.o] || 0,
    dir = si < nS / 2 || nS === 1 ? -1 : 1,
    ms = 650,
    any = false;
  if (!reduceMo())
    Object.keys(ARN.tok).forEach(function (k) {
      var T = ARN.tok[k];
      if (!T || T.e.o !== R.o || !T.g.animate) return;
      any = true;
      try {
        var dx = dir < 0 ? -(T.x + 60) : ARW - T.x + 60;
        T.g.animate(
          [
            { transform: "translate(0,0)", opacity: 1 },
            { transform: "translate(" + dx * 0.5 + "px,-6px)", opacity: 1, offset: 0.5 },
            { transform: "translate(" + dx + "px,0)", opacity: 0.4 },
          ],
          { duration: ms, easing: "ease-in", fill: "forwards", delay: Math.random() * 120 },
        );
      } catch (e) {}
    });
  var A = ARN;
  if (!any) return arenaClose(true);
  setTimeout(function () {
    if (ARN === A) arenaClose(true);
  }, ms + 160);
}
function arenaKill() {
  var A = ARN;
  ARN = null;
  document.body.classList.remove("inarena");
  if (A) {
    if (A.ct) clearTimeout(A.ct);
    if (A.root.parentNode) A.root.parentNode.removeChild(A.root);
  }
  arenaBarBack();
}
function arenaClose(quick) {
  if (!ARN) return;
  var A = ARN,
    r = A.root;
  if (!quick)
    Object.keys(A.tok).forEach(function (k) {
      arHome(A.tok[k]);
    });
  ARN = null;
  A.play = false;
  if (A.ct) clearTimeout(A.ct);
  document.body.classList.remove("inarena");
  r.removeAttribute("id");
  r.style.pointerEvents = "none";
  var done = function () {
    if (r.parentNode) r.parentNode.removeChild(r);
  };
  if (reduceMo() || !r.animate) done();
  else {
    try {
      r.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, delay: quick ? 0 : 260, easing: "ease-in", fill: "forwards" });
    } catch (e) {}
    setTimeout(done, (quick ? 380 : 640) + 40);
  }
  arenaBarBack();
}
function arPicking(at) {
  var b = G && bAt(at);
  return !!(b && !b.done && b.pk && !AQ.some(function (q) { return q.at === at; }));
}
function arStayCond(at) {
  var strike = !!(G && csOn() && G.cs === "strike");
  return !!(
    G &&
    (arPicking(at) ||
    (bAt(at) && !bAt(at).done && bAt(at).rs && csOn() && G.cs === "strike") ||
    (G.rwin && G.rwin.at === at && csOn() && bAt(at) && !bAt(at).done) ||
      (!strike && RWOPEN && RWOPEN.at === at && bAt(at) && !bAt(at).done))
  );
}
/* when a battle's animation ends: stay open if the round menu is waiting, otherwise close */
function arenaStay(at) {
  if (!ARN) return;
  ARN.play = false;
  /* the same battle has more to show (the next attack, a pick, the round menu): the arena stays up between them */
  var more = AQ.some(function (q) {
    return q.at === at;
  });
  if (ARN.at === at && (more || arStayCond(at))) {
    var L = ARN.dg;
    setTimeout(function () {
      if (ARN && !ARN.play) arClearDice(false);
    }, 900);
    return;
  }
  arenaClose();
}
function arenaBarBack() {
  var bar = document.getElementById("rwbar");
  if (bar) bar.classList.remove("inarena");
}
/* ---- the retreat roll ---- */
var ARROLL = 0;
function arenaRetreat(b, R, cb) {
  var at = b.at;
  ARROLL++;
  var cb0 = cb;
  cb = function () {
    ARROLL = Math.max(0, ARROLL - 1);
    cb0();
  };
  if (!ARN || ARN.at !== at) {
    arenaOpen(b, {}, R.to);
  } else {
    ARN.play = true;
    if (ARN.ct) clearTimeout(ARN.ct);
    arClearDice(true);
  }
  var L = arEl("g", {}, ARN.dg),
    cx = ARW / 2,
    fast = reduceMo(),
    me = F[R.o],
    en = (R.eo || [])
      .map(function (o) {
        return F[o] ? F[o].name : "";
      })
      .join(" + ") || "Enemy",
    word = function (x, y, t, st, anchor) {
      var e = arEl("text", { x: x, y: y, "text-anchor": anchor || "middle", style: st || "font-size:13px;fill:#e8d6a0;font-weight:700;paint-order:stroke;stroke:#000;stroke-width:3px" }, L);
      e.textContent = t;
      return e;
    };
  word(cx, 318, "🏃 " + me.name + " tries to retreat", "font-size:14px;fill:#f3e6c0;font-weight:800;paint-order:stroke;stroke:#000;stroke-width:3px");
  var nS = 1;
  Object.keys(ARN.side || {}).forEach(function (o) {
    nS = Math.max(nS, ARN.side[o] + 1);
  });
  var laneX = function (o, dflt) {
    var si = ARN.side && ARN.side[o];
    return si === undefined ? dflt : 20 + (si + 0.5) * ((ARW - 40) / nS);
  };
  var lx = laneX(R.o, ARW * 0.26),
    rx = laneX((R.eo || [])[0], ARW * 0.74),
    y0 = 358;
  if (Math.abs(lx - rx) < 80) {
    lx = ARW * 0.26;
    rx = ARW * 0.74;
  }
  var dl = dzDie(L, 20, lx, y0, 24),
    dr = dzDie(L, 20, rx, y0, 24);
  word(lx, y0 + 40, me.name, "font-size:11px;fill:#cfc3a0");
  word(rx, y0 + 40, en, "font-size:11px;fill:#cfc3a0");
  word(cx, y0 + 4, "vs", "font-size:14px;fill:#cfc3a0;font-weight:700");
  var flipMs = fast ? 0 : 800;
  dl.roll(flipMs, -1, R.rr ? "★" : R.r1);
  dr.roll(flipMs, 1, R.r2);
  setTimeout(function () {
    if (!ARN) return;
    var tot1 = R.r1 + R.f1,
      tot2 = R.r2 + R.f2;
    word(lx, y0 + 56, R.rr ? "Rapid Retreat: automatic" : "+ " + R.f1 + " Move = " + tot1);
    word(rx, y0 + 56, (R.gd ? "+ " + R.f2 + " guardian die = " : "+ " + R.f2 + " Move = ") + tot2);
    var win = R.rr || tot1 >= tot2;
    dl.show(R.rr ? "★" : R.r1, win);
    dr.show(R.r2, !win);
    word(cx, y0 + 30, win ? "Retreat succeeds!" : "Caught! The enemy gets a free attack.", "font-size:13px;font-weight:800;fill:" + (win ? "#9fe08a" : "#ff9a86") + ";paint-order:stroke;stroke:#000;stroke-width:3px");
    setTimeout(
      function () {
        if (ARN && ARN.at === at) {
          if (R.caught) {
            ARN.play = false;
            arClearDice(false);
          } else arRunOff(R);
        }
        cb();
      },
      fast ? 400 : 2200,
    );
  }, flipMs + 100);
}
/* ---- castle capture and dungeon rewards play in the arena too ---- */
function arText(parent, x, y, txt, st) {
  var t = arEl("text", { x: x, y: y, "text-anchor": "middle", style: st }, parent);
  t.textContent = txt;
  return t;
}
function arScene(at, title) {
  if (ARN) arenaKill();
  arShell(at, title, []);
  ARN.play = true;
  return ARN;
}
function arAnim(e, frames, o) {
  try {
    if (e.animate) return e.animate(frames, o);
  } catch (er) {}
  return null;
}
function arCastle(at, A, cb) {
  var c = cells[at],
    oc = F[A.o] ? F[A.o].c : "#888",
    nc = F[A.n] ? F[A.n].c : "#fff";
  var R = arScene(at, "🏰 Castle of "),
    cx = ARW / 2,
    cy = 190,
    L = R.tg;
  [0, ARH - 18].forEach(function (yy) {
    arEl("rect", { x: 0, y: yy + (yy ? 8 : 0), width: ARW, height: 10, fill: "rgba(210,198,170,.32)" }, R.bg2);
  });
  var cg = arEl("g", {}, L);
  arEl("circle", { cx: cx, cy: cy, r: 40, fill: oc, "fill-opacity": 0.95, stroke: oc, "stroke-width": 4 }, cg);
  var ring = cg.firstChild;
  arText(cg, cx, cy + 16, "🏰", "font-size:48px;font-family:'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif");
  var ban = arText(R.fx, cx, 60, "🏰 Castle captured!", "font:800 24px Cinzel,Georgia,serif;fill:" + nc + ";stroke:#0b0906;stroke-width:4px;paint-order:stroke;letter-spacing:.06em");
  arAnim(ban, [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "translateY(0)", offset: 0.2 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: 3000, fill: "both" });
  var us = G.units.filter(function (u) {
    return u.at === at && !u.dead && u.owner === A.n && !isCastle(u);
  }).slice(0, 8);
  us.forEach(function (u, i) {
    var x = 60 + (i % 4) * 36,
      y = 110 + Math.floor(i / 4) * 160 + (i % 2) * 18,
      g = arEl("g", {}, L);
    arEl("circle", { cx: x, cy: y, r: 16, fill: nc, "fill-opacity": 0.95, stroke: "#000", "stroke-width": 1.4 }, g);
    arText(g, x, y + 6.5, icon(u), "font-size:19px;font-family:'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif");
    /* scale around the unit's own centre: around the arena's top-left corner the shrink dragged every unit upward */
    g.style.transformBox = "fill-box";
    g.style.transformOrigin = "50% 50%";
    arAnim(g, [{ transform: "translate(0,0)", opacity: 1 },{ transform: "translate(" + (cx - x) * 0.55 + "px," + ((cy - y) * 0.55 - 8) + "px)", opacity: 1, offset: 0.55 }, { transform: "translate(" + (cx - x) + "px," + (cy - y) + "px) scale(.3)", opacity: 0 }], { duration: 800, delay: 500 + i * 130, easing: "ease-in", fill: "forwards" });
  });
  var tIn = 500 + us.length * 130 + 850;
  setTimeout(function () {
    if (ARN !== R) return;
    ring.setAttribute("stroke", nc);
    ring.setAttribute("fill", nc);
    /* pulse around the castle's own centre, not the arena's top-left corner */
    cg.style.transformBox = "fill-box";
    cg.style.transformOrigin = "50% 50%";
    arAnim(cg, [{ transform: "scale(1)" }, { transform: "scale(1.2)" }, { transform: "scale(1)" }], { duration: 600 });
    var fl = arEl("g", {}, R.fx);
    arEl("line", { x1: cx + 30, y1: cy - 30, x2: cx + 30, y2: cy - 90, stroke: "#d9c8a0", "stroke-width": 3 }, fl);
    arEl("path", { d: "M" + (cx + 30) + " " + (cy - 90) + " l40 12 l-40 14 Z", fill: nc, stroke: "#1a1206", "stroke-width": 1.5 }, fl);
    fl.style.transformBox = "fill-box";
    fl.style.transformOrigin = "0% 100%";
    arAnim(fl, [{ transform: "scaleY(0)", opacity: 0 }, { transform: "scaleY(1)", opacity: 1, offset: 0.4 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: 1300, fill: "both" });
  }, tIn);
  setTimeout(function () {
    if (ARN === R) arenaClose(true);
    cb();
  }, tIn + 1500);
}
function arDungeon(x, cb) {
  /* straight after the fight that cleared it: the reward shows on the arena that is already open */
  var reuse = !!(ARN && ARN.at === x.at && ARN.root.isConnected),
    R = reuse ? ARN : arScene(x.at, "🗝️ Dungeon of "),
    col = (PAL[FC[x.k]] || PAL[0]).c,
    dur = reduceMo() ? 2200 : 3600,
    g = arEl("g", {}, R.fx);
  arText(g, ARW / 2, 170, (F[x.k] ? F[x.k].name : "") + " clears the dungeon", "font:700 16px system-ui,sans-serif;fill:" + col + ";stroke:#000;stroke-width:4px;paint-order:stroke;letter-spacing:.06em");
  arText(g, ARW / 2, 215, x.tx, "font:800 28px Cinzel,Georgia,serif;fill:#ffe08a;stroke:#1a0f02;stroke-width:5px;paint-order:stroke");
  arAnim(g, [{ transform: "translateY(16px)", opacity: 0 }, { transform: "translateY(0)", opacity: 1, offset: 0.15 }, { transform: "translateY(-10px)", opacity: 1, offset: 0.8 }, { transform: "translateY(-24px)", opacity: 0 }], { duration: dur, easing: "ease-out", fill: "forwards" });
  setTimeout(cb, dur - 300);
  if (!reuse)
    setTimeout(function () {
      if (ARN === R) arenaClose(true);
    }, dur);
}
/* ---- hit target picks happen in the arena: eligible enemies glow, click one ---- */
/* a card is waiting for this battle space itself (not for a unit) */
function arCardSpace() {
  return !!(fxSt && fxSt.pick && !(fxSt.ukind && fxSt.cands && fxSt.cands.length));
}
/* "Waiting for X to ..." sits in a small strip just under the title, over the arena space */
function arWait(txt) {
  if (!ARN || !ARN.root) return;
  var w = ARN.root.querySelector(".arwait");
  if (!txt) {
    if (w) w.remove();
    return;
  }
  if (!w) {
    w = document.createElement("div");
    w.className = "arwait";
    w.setAttribute("role", "status");
    ARN.root.appendChild(w);
  }
  var hd = ARN.root.querySelector(".arhd");
  w.style.top = (hd ? hd.offsetHeight : 40) + 8 + "px";
  if (w.textContent !== txt) w.textContent = txt;
}
function arPickMark() {
  var bar = document.getElementById("pkbar");
  if (!ARN) {
    if (bar) bar.classList.remove("inarena");
    return;
  }
  var pb = arPicking(ARN.at) ? bAt(ARN.at) : null,
    cd = fxSt && fxSt.cands && fxSt.cands.length ? fxSt.cands : null;
  Object.keys(ARN.tok).forEach(function (k) {
    var T = ARN.tok[k],
      g = T.g;
    g.classList.remove("arpkatk", "arpkopt", "arpkno", "arfx", "arfxno");
    if (cd && !pb)
      g.classList.add(
        cd.some(function (u) {
          return u.at === ARN.at && u.owner === T.e.o && unitLook(u, acting).id === T.e.d;
        })
          ? "arfx"
          : "arfxno",
      );
    g.onclick = null;
    if (!pb) return;
    var e = T.e;
    if (e.o === pb.pk.o && e.d === pb.pk.ad) g.classList.add("arpkatk");
    else if (pb.pk.opts.some(function (q) { return q.o === e.o && q.d === e.d; })) {
      g.classList.add("arpkopt");
      if (ctl(pb.pk.o))
        g.onclick = function (ev) {
          ev.stopPropagation();
          perform({ a: "hitpick", as: pb.pk.o, at: pb.at, o: e.o, d: e.d, u: e.uid || undefined });
        };
    } else if (e.o !== pb.pk.o) g.classList.add("arpkno");
  });
  var waitTxt = "";
  if (bar && pb && !bar.hidden && /^Waiting for /.test(bar.textContent)) {
    waitTxt = bar.textContent;
    bar.hidden = true;
  }
  arWait(waitTxt);
  if (bar && pb && !bar.hidden) {
    try {
      /* measured once per wording, window and arena box; the box itself only moves with those */
      var pk = [VPS.w, VPS.h, ARN.root.style.top, ARN.root.style.maxHeight, document.body.className, bar.textContent].join("|");
      bar.classList.add("inarena");
      if (ARN.pkk === pk && ARN.pkp) {
        bar.style.left = ARN.pkp[0];
        bar.style.top = ARN.pkp[1];
        return;
      }
      var r = ARN.root.getBoundingClientRect();
      bar.style.left = (r.left + r.width / 2).toFixed(0) + "px";
      bar.style.top = (r.top + 4).toFixed(0) + "px";
      var q = bar.getBoundingClientRect();
      bar.style.left = (parseFloat(bar.style.left) + (r.left + r.width / 2 - (q.left + q.width / 2))).toFixed(0) + "px";
      bar.style.top = (parseFloat(bar.style.top) + (r.top + 4 - q.top)).toFixed(0) + "px";
      ARN.pkk = pk;
      ARN.pkp = [bar.style.left, bar.style.top];
    } catch (e) {}
  } else if (bar) bar.classList.remove("inarena");
}
/* ---- wiring ---- */
(function () {
  var sr0 = showRolls;
  showRolls = function (at, rs, nf) {
    if (ARN && ARN.play) return arRolls(at, rs, nf);
    return sr0.apply(this, arguments);
  };
  var b0 = bash;
  bash = function (at, h, sp) {
    if (ARN && ARN.play) return arHit(h, sp);
    return b0.apply(this, arguments);
  };
  var ho0 = hitOnly;
  hitOnly = function (at, h, sp) {
    if (ARN && ARN.play && +at === ARN.at) return arHit(h, sp);
    return ho0.apply(this, arguments);
  };
  var cr0 = clearRolls;
  clearRolls = function () {
    cr0.apply(this, arguments);
    if (ARN && ARN.play) arClearDice(false);
  };
  var rb0 = rndBar;
  rndBar = function (t) {
    rb0.apply(this, arguments);
    if (ARN && ARN.rr) ARN.rr.textContent = t || "";
  };
  var bl0 = blay;
  blay = function (at) {
    if (ARN && +at === ARN.at) return false;
    return bl0.apply(this, arguments);
  };
  var rs0 = rtStart,
    rf0 = rfStart;
  rtStart = function () {
    arenaClose();
    return rs0.apply(this, arguments);
  };
  rfStart = function () {
    arenaClose();
    return rf0.apply(this, arguments);
  };
  var cb0 = camBattle;
  camBattle = function (at) {
    if (ARN && ARN.play) return;
    return cb0.apply(this, arguments);
  };
  /* the "Retreat successful" popup waits until the roll in the arena has played */
  var rp0 = rtPop;
  rtPop = function (a) {
    var self = this,
      args = arguments,
      n = 0;
    (function tryPop() {
      if (ARROLL > 0 && n++ < 30) return setTimeout(tryPop, 250);
      rp0.apply(self, args);
    })();
  };
  var cc0 = castleCapAnim;
  castleCapAnim = function (at, A, cb) {
    if (!arenaWant() || reduceMo() || !cells[at]) return cc0.apply(this, arguments);
    arCastle(at, A, cb);
  };
  var df0 = dfxShow;
  dfxShow = function (x, cb) {
    if (!arenaWant() || reduceMo() || !cells[x.at]) return df0.apply(this, arguments);
    arDungeon(x, cb);
  };
  var af0 = animForget;
  animForget = function () {
    af0.apply(this, arguments);
    arenaKill();
  };
  var rw0 = rwUI;
  rwUI = function () {
    rw0.apply(this, arguments);
    var bar = document.getElementById("rwbar");
    if (!bar) return;
    if (ARN && !bar.hidden) {
      var wt = "";
      Array.prototype.slice.call(bar.querySelectorAll(".rww")).forEach(function (sp) {
        var t = sp.textContent.trim();
        if (/^Waiting for /.test(t)) {
          wt = t;
          sp.remove();
        }
      });
      if (wt) {
        arWait(wt);
        if (!bar.querySelector("button")) bar.hidden = true;
      } else if (!document.getElementById("pkbar") || document.getElementById("pkbar").hidden) arWait("");
    }
    if (ARN && !bar.hidden) {
      try {
        /* the bar slides down over the arena's title strip and covers it exactly */
        var r = ARN.root.getBoundingClientRect(),
          hd = ARN.root.querySelector(".arhd"),
          hh = hd ? hd.getBoundingClientRect().height : 32;
        /* with a painted frame the bar stays inside it */
        if (DSP.on && hd) r = hd.getBoundingClientRect();
        bar.classList.add("inarena");
        bar.style.left = r.left.toFixed(0) + "px";
        bar.style.width = r.width.toFixed(0) + "px";
        bar.style.maxWidth = "none";
        /* on a phone at least as tall as its buttons (44) and its line */
        bar.style.height = Math.max(hh, document.body.classList.contains("mob") ? 46 : 0).toFixed(0) + "px";
        bar.style.top = r.top.toFixed(0) + "px";
        /* the page can shift fixed boxes (a transformed ancestor): measure where it really landed and correct */
        var q = bar.getBoundingClientRect(),
          tm = (getComputedStyle(bar).transform || "").match(/matrix\(([^)]+)\)/),
          ty = tm ? parseFloat(tm[1].split(",")[5]) || 0 : 0,
          tx = tm ? parseFloat(tm[1].split(",")[4]) || 0 : 0;
        bar.style.left = (parseFloat(bar.style.left) + (r.left - (q.left - tx))).toFixed(0) + "px";
        bar.style.top = (parseFloat(bar.style.top) + (r.top - (q.top - ty))).toFixed(0) + "px";
      } catch (e) {}
    } else {
      bar.classList.remove("inarena");
      bar.style.height = bar.style.width = "";
    }
  };
  var pt0 = pfxTop,
    pl0 = polLayer;
  pfxTop = function () {
    if (ARN && ARN.fxl && ARN.root.isConnected) return ARN.fxl;
    return pt0.apply(this, arguments);
  };
  polLayer = function () {
    if (ARN && ARN.fxl && ARN.root.isConnected) return ARN.fxl;
    return pl0.apply(this, arguments);
  };
  var dt1 = drawTokens;
  drawTokens = function () {
    var r = dt1.apply(this, arguments);
    try {
      arRelocate();
    } catch (e) {}
    return r;
  };
  var pb0 = pkBar;
  pkBar = function () {
    pb0.apply(this, arguments);
    arPickMark();
  };
  var rd0 = render;
  render = function () {
    rd0.apply(this, arguments);
    if (!ARN) return;
    if (!AROBS) arPlace();
    arPickMark();
    arIcons();
    arRelocate();
    if (!G || !UI || UI.screen !== "game") return arenaKill();
    if (!ARN.play && !ABUSY && !AQ.length && !arStayCond(ARN.at) && !ARN.ct)
      ARN.ct = setTimeout(function () {
        if (ARN) {
          ARN.ct = 0;
          if (!ARN.play && !ABUSY && !AQ.length && !arStayCond(ARN.at)) arenaClose();
        }
      }, 900);
    if (ARN && ARN.ct && (ARN.play || ABUSY || AQ.length || arStayCond(ARN.at))) {
      clearTimeout(ARN.ct);
      ARN.ct = 0;
    }
  };
  var RTSEEN = {},
    RTINIT = false;
  var wb0 = watchBattles;
  watchBattles = function () {
    try {
      if (G && UI && UI.screen === "game") {
        var R = G.rtroll;
        if (!RTINIT) {
          RTINIT = true;
          if (R) RTSEEN[R.t] = 1;
        } else if (R && !RTSEEN[R.t]) {
          RTSEEN[R.t] = 1;
          AQ.push({ at: R.from, anim: { rtroll: R } });
        }
      }
    } catch (e) {}
    return wb0.apply(this, arguments);
  };
  window.RealmArena = {
    state: function () {
      return ARN;
    },
    close: arenaClose,
    kill: arenaKill,
    groups: arGroups,
    hit: arHit,
    out: function (k, n) {
      OUTLEFT[k] = n;
    },
  };
})();
