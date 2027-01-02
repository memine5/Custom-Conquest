/* ===== Castles and towns on the map (Request JY) =====
   Capitals, the town around them and castles that were built, each in the style of a deck (MADT). The drawings are docs/boss-art/castle-art.js,
   castle-styles.js and town-art.js, one copy for the review pages and the game: assemble.js writes them into the page as RealmCastleKit().
   A capital has the style of its own kingdom, a built castle that of its builder (u.bld). Roofs and flags have the owner's colour.
   A castle is hundreds of shapes, so everything on the map is a still SVG picture (<image>): clPic makes it once per look and keeps it.
   (Turning them into pixels was measured: no faster, and soft when zoomed in.)
   A group on the map is only made again when its own signature changes (CL.sig). Growing, building and a new owner play a short scene once.
   With Enhanced visuals the painted castle IS the castle (clSeats, clTok): its token draws nothing but the ring at its foot, stands where the
   castle stands, and carries the figure of the castle as __ctf for clicks (134) and hits (fmHit). Without them its round token is invisible
   until it is needed (capTokHide). The battle window keeps its own castle. */
var CL = { kit: null, pic: {}, sig: {}, seen: null, g: null, run: {}, made: 0 },
  CLZ = { castle: 0.4, citadel: 0.4, cap1: 0.42, cap2: 0.38, cap3: 0.36 },
  /* top of the flag over the foot, in units of the figure */
  CLTOP = { castle: 106, citadel: 116, cap1: 108, cap2: 118, cap3: 138 },
  /* the castle's figure: x, y, width, height around 0,0 with the foot at y = 42 */
  CLBOX = { castle: [-70, -84, 140, 132], citadel: [-112, -100, 224, 152], cap1: [-90, -84, 180, 132], cap2: [-92, -94, 184, 142], cap3: [-94, -116, 188, 164] };
function clKit() {
  return CL.kit || (CL.kit = window.RealmCastleKit());
}
function clCol(o) {
  var c = (isSeat(o) && document.documentElement.style.getPropertyValue("--c" + o).trim()) || (F[o] && F[o].c) || "#888888";
  if (c.slice(0, 4) === "var(") c = getComputedStyle(document.documentElement).getPropertyValue(c.slice(4, -1)).trim() || "#888888";
  return c;
}
function clStyle(k) {
  /* on the painted map a kingdom with No deck or Chaos lives on simple farmland */
  if (isSeat(k) && mlWant() && G.intro && G.intro.dk && /^(|none|chaos)$/.test(G.intro.dk[k] || "")) return "field";
  return (isSeat(k) && MADT[maKDeck(k)]) || "field";
}
/* ---- one still picture per look ---- */
function clPic(key, box, svg) {
  var p = CL.pic[key];
  if (p) return p;
  CL.made++;
  var s = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="' + box.join(" ") + '" width="' + box[2] + '" height="' + box[3] + '">' + svg() + "</svg>";
  p = CL.pic[key] = { url: "data:image/svg+xml," + encodeURIComponent(s), box: box, key: key };
  return p;
}
function clImages() {
  return document.querySelectorAll("#map image[data-pic]");
}
function clImage(par, p, x, y, z) {
  var b = p.box;
  return el("image", { href: p.url, x: x + b[0] * z, y: y + b[1] * z, width: b[2] * z, height: b[3] * z, "data-pic": p.key, preserveAspectRatio: "none" }, par);
}
/* pictures nobody shows any more are dropped */
function clTidy() {
  var use = {};
  Array.prototype.forEach.call(clImages(), function (e) {
    use[e.getAttribute("data-pic")] = 1;
  });
  Object.keys(CL.pic).forEach(function (k) {
    if (!use[k]) delete CL.pic[k];
  });
}
/* one castle with its foot at x, y */
function clCastle(par, C) {
  var z = CLZ[C.form],
    g = el("g", { class: "clcastle", "data-look": C.form + "|" + C.st + "|" + C.col }, par),
    p = clPic([C.form, C.st, C.col, C.bare ? 1 : 0].join("|"), CLBOX[C.form], function () {
      return clKit().castleArt(C.form, C.st, C.col, C.bare);
    });
  clImage(g, p, C.x, C.y - 42 * z, z);
  C.g = g;
  return g;
}
/* ---- who has the roof: the old owner until the scene of a capture has played ---- */
function clOwner(n) {
  if (CL.run[n]) return CL.run[n];
  var x = cells[n].cap ? momCap(n) : null;
  if (!x)
    AQ.some(function (q) {
      return q.at === n && q.anim && q.anim.cap && (x = q.anim);
    });
  if (x) return x.o;
  var u = G.units.filter(function (u) {
    return u.at === n && !u.dead && isCastle(u) && u.def !== "fort";
  })[0];
  return u ? u.owner : cells[n].cap || 0;
}
function clHp(par, n, x, y, d) {
  var hp = 0,
    mx = 0,
    o = 0;
  G.units.forEach(function (u) {
    if (u.at !== n || u.dead || !isCastle(u) || u.def === "fort") return;
    hp += u.hp;
    mx += maxHp(u);
    o = u.owner;
  });
  if (hp < mx) el("text", { class: "lbl", x: x + d, y: y - 3, style: "font-size:9px;font-weight:700" }, par).textContent = "♥" + hp;
  if (SETST && SETST.cb && o) el("text", { class: "cbnum", x: x - d, y: y - 3 }, par).textContent = String(o);
}
/* ---- everything there is to draw, one entry per castle ---- */
function clPlan() {
  var out = [],
    cb = SETST && SETST.cb ? 1 : 0,
    hp = {};
  G.units.forEach(function (u) {
    if (u.dead || !isCastle(u) || u.def === "fort" || !cells[u.at]) return;
    var h = hp[u.at] || (hp[u.at] = { hp: 0, mx: 0, u: u });
    h.hp += u.hp;
    h.mx += maxHp(u);
  });
  cells.forEach(function (c, n) {
    var h = hp[n],
      dm = h && h.hp < h.mx ? h.hp : "";
    if (c.cap) {
      var k = c.cap,
        lv = cityLv(k),
        hid = cityFogHid(n),
        near = function (w) {
          return !cityFogHid(w);
        };
      out.push({
        n: n,
        k: k,
        lv: lv,
        hid: hid,
        st: clStyle(k),
        col: clCol(clOwner(n)),
        own: clCol(k),
        home: c.owner === k || !!CL.run[n] || !!momCap(n) ? 1 : 0,
        sp: hid || lv < 2 ? [] : cityHome(k).slice(0, citySpread(k)).filter(function (w) {
          return cells[w].owner === k && near(w);
        }),
        sea: hid ? [] : c.nb.filter(function (w) {
          return cells[w] && cells[w].sea && near(w);
        }).sort(function (a, b) {
          return a - b;
        }),
        hp: dm,
        cb: cb && h ? h.u.owner : 0,
      });
    } else if (h && (h.u.def === "castle" || (h.u.def === "citadel" && enhanced())) && !fogged(n) && !hidU(h.u))
      out.push({ n: n, k: 0, cit: h.u.def === "citadel" ? 1 : 0, st: clStyle(h.u.bld || h.u.owner), col: clCol(clOwner(n)), hp: dm, cb: cb ? h.u.owner : 0 });
  });
  return out;
}
function cityDraw() {
  if (!G || !MACITYG || !MACITYG.isConnected || !tokG) return;
  var fresh = MACITYSIG === "" || CL.g !== MACITYG,
    first = CL.seen === null || CL.cells !== cells,
    old = CL.seen || {},
    now = {},
    plan = (CL.plan = clPlan());
  if (fresh) {
    CL.sig = {};
    while (MACITYG.firstChild) MACITYG.removeChild(MACITYG.firstChild);
    var l0 = document.getElementById("castlelayer");
    if (l0) l0.remove();
    CL.g = MACITYG;
    MACITYSIG = "1";
  }
  CL.cells = cells;
  var have = {},
    turned = false;
  plan.forEach(function (q) {
    have[q.n] = 1;
    if (!q.hid) now[q.n] = { lv: q.lv | 0, col: q.col };
    var sig = JSON.stringify(q);
    if (CL.sig[q.n] === sig) return;
    CL.sig[q.n] = sig;
    turned = true;
    var was = document.querySelector('#map [data-castle="' + q.n + '"]'),
      layer = MACITYG;
    if (!q.k) {
      layer = document.getElementById("castlelayer");
      if (!layer) {
        /* over the land and its signs, under forts and units */
        layer = el("g", { id: "castlelayer", "pointer-events": "none" });
        tokG.parentNode.insertBefore(layer, document.getElementById("fortlayer") || tokG);
      }
    }
    var g = el("g", { "data-castle": q.n }, layer),
      C = q.k ? clTown(g, q) : clBuilt(g, q),
      b = old[q.n];
    if (was) {
      layer.insertBefore(g, was);
      was.remove();
    }
    if (q.hid || first) return;
    if (!b ? !q.k : q.lv > b.lv) clGrow(g, C, q, b ? b.lv : -1, was);
    else if (b && b.col !== q.col) clFlag(C);
  });
  Object.keys(CL.sig).forEach(function (n) {
    if (have[n]) return;
    delete CL.sig[n];
    turned = true;
    var g = document.querySelector('#map [data-castle="' + n + '"]');
    if (g) g.remove();
  });
  /* a castle hidden in fog keeps what this screen last saw of it: coming back into sight is no scene */
  CL.seen = now;
  plan.forEach(function (q) {
    if (q.hid && old[q.n]) CL.seen[q.n] = { lv: q.lv, col: q.col };
  });
  if (!turned) return;
  clScenery(plan);
  clTidy();
}
/* scenery makes room for the houses of a town */
function clScenery(plan) {
  var off = {};
  plan.forEach(function (q) {
    (q.sp || []).forEach(function (w) {
      off[w] = 1;
    });
  });
  cells.forEach(function (c, n) {
    var d = CEL[n] && CEL[n].dt;
    if (!d) return;
    for (var i = 1; i < d.childNodes.length; i++) if ((d.childNodes[i].style.display === "none") !== !!off[n]) d.childNodes[i].style.display = off[n] ? "none" : "";
  });
}
function clBuilt(g, q) {
  var p = cells[q.n].p,
    C = { form: q.cit ? "citadel" : "castle", st: q.st, col: q.col, bare: true, x: p[0], y: p[1] + 4 };
  clCastle(g, C);
  clHp(g, q.n, C.x, C.y, 21);
  return C;
}
function clTown(g, q) {
  var c = cells[q.n],
    ce = CEL[q.n];
  if (q.hid) {
    if (ce && ce.cr) ce.cr.style.display = "none";
    return null;
  }
  g.setAttribute("data-city", q.k);
  g.setAttribute("data-lv", q.lv);
  cityVX();
  cityDocks(el, el("g", {}, g), { x: c.p[0], y: c.p[1] - 9, lv: q.lv, th: q.st, col: q.col, sea: q.sea.map(function (w) { return cells[w].p; }) }, mb(S * 29 + q.n));
  var T = null,
    key = ["town", S, q.n, q.st, q.lv, q.own, q.home, q.sp.join(".")].join("|"),
    form = q.lv >= 7 ? "cap3" : q.lv >= 4 ? "cap2" : "cap1",
    C = { form: form, st: q.st, col: q.col, bare: q.lv >= 1, x: c.p[0], y: c.p[1] - 1 };
  if (q.lv >= 1) {
    if (!CL.pic[key])
      T = clKit().townArt({
        st: q.st,
        lv: q.lv,
        col: q.own,
        x: c.p[0],
        y: c.p[1],
        cap: c._poly,
        lost: !q.home,
        sp: q.sp.map(function (w) {
          return { poly: cells[w]._poly, c: cells[w].p };
        }),
      });
    C.town = clImage(
      g,
      clPic(key, T && T.box, function () {
        return "<defs>" + T.defs + "</defs>" + T.back + T.front;
      }),
      0,
      0,
      1,
    );
  }
  clCastle(g, C);
  clHp(g, q.n, C.x, C.y, 25);
  if (ce && ce.cr) {
    ce.cr.setAttribute("y", Math.max(16, C.y - CLTOP[form] * CLZ[form] - 1).toFixed(1));
    ce.cr.style.display = "";
  }
  return C;
}
/* ---- short scenes: the castle is there as shapes for about a second, then the still picture is back ---- */
function clLive(C, ms) {
  var z = CLZ[C.form],
    g = el("g", { class: "cllive", transform: "translate(" + C.x + "," + (C.y - 42 * z) + ") scale(" + z + ")" }, C.g.parentNode),
    im = C.g.firstChild;
  C.g.parentNode.insertBefore(g, C.g.nextSibling);
  g.innerHTML = clKit().castleArt(C.form, C.st, C.col, C.bare);
  im.style.visibility = "hidden";
  setTimeout(function () {
    im.style.visibility = "";
    g.remove();
  }, ms);
  return g;
}
function clAnim(e, kf, o) {
  if (e && e.animate) e.animate(kf, Object.assign({ fill: "backwards" }, o));
}
function clFlag(C, g) {
  if (!C || reduceMo() || fxLevel() < 1) return;
  g = g || clLive(C, 1300);
  var f = g.querySelector(".k-fl .a-sx");
  if (!f) return;
  f.style.transformBox = "fill-box";
  f.style.transformOrigin = "0% 50%";
  clAnim(
    f,
    [0, 16, -12, 12, -8, 5, 0].map(function (a) {
      return { transform: "skewY(" + a + "deg) scaleX(" + (1 - Math.abs(a) / 90) + ")" };
    }),
    { duration: 1200, easing: "linear" },
  );
}
/* new parts drop into place with dust. b = the step before, -1 = a castle that was just built */
function clGrow(g, C, q, b, was) {
  if (!C) return;
  if (q.k) clSound();
  if (reduceMo() || fxLevel() < 1) return;
  var full = fxLevel() > 1 && fxSlot(1100),
    form = b < 0 ? "" : b >= 7 ? "cap3" : b >= 4 ? "cap2" : "cap1",
    fall = [{ transform: "translateY(-34px)", opacity: 0 }, { transform: "translateY(0)", opacity: 1, offset: 0.7 }, { transform: "translateY(-3px)", offset: 0.85 }, { transform: "translateY(0)" }];
  if (C.town) clAnim(C.town, [{ transform: "translateY(-9px)", opacity: 0 }, { transform: "translateY(0)", opacity: 1, offset: 0.7 }, { transform: "translateY(-1.2px)", offset: 0.85 }, { transform: "translateY(0)" }], { duration: 480, easing: "ease-in" });
  /* the old town stays under the new one until that has landed */
  var o = C.town && was && was.querySelector('image[data-pic^="town"]');
  if (o) {
    o = g.insertBefore(o.cloneNode(false), C.town);
    setTimeout(function () {
      o.remove();
    }, 420);
  }
  if (form !== C.form) {
    var v = clLive(C, 1300),
      parts = b < 0 ? [".k-wall", ".k-tl", ".k-tr", ".k-tm"] : [".k-ul", ".k-ur", ".k-vl", ".k-vr", ".k-tm"];
    parts.forEach(function (p, i) {
      clAnim(v.querySelector(p), fall, { duration: 420, delay: 90 * i, easing: "ease-in" });
    });
    clFlag(C, v);
  }
  if (!full) return;
  var d = el("g", {}, g),
    w = C.form === "castle" ? 15 : 24;
  for (var i = 0; i < 6; i++) {
    var s = i % 2 ? 1 : -1,
      e = el("circle", { cx: C.x + s * (5 + (i >> 1) * w * 0.42), cy: C.y - 1, r: 5 + (i % 3), fill: "#d8cbb0", stroke: "#17121c", "stroke-width": 0.8, opacity: 0 }, d);
    clAnim(e, [{ transform: "translate(0,0)", opacity: 0 }, { transform: "translate(" + s * 3 + "px,-2px)", opacity: 0.9, offset: 0.25 }, { transform: "translate(" + s * 10 + "px,-7px)", opacity: 0 }], { duration: 560, delay: 260 + 60 * i, easing: "ease-out" });
  }
  setTimeout(function () {
    d.remove();
  }, 1250);
}
function clSound() {
  try {
    if (sndOk("move")) mvSound("build");
  } catch (e) {}
}
SNDMV.build = function () {
  sndPlay("mv-build", 0, function () {
    [0, 170, 330].forEach(function (t, i) {
      sndTone({ at: t, dur: 150, type: "sine", f0: 150 - i * 18, f1: 62, gain: 0.07, atk: 0.002 });
      sndNoise({ at: t, dur: 90, type: "lowpass", f0: 1500, f1: 350, q: 0.8, gain: 0.04, atk: 0.002 });
    });
    sndTone({ at: 520, dur: 90, type: "triangle", f0: 760, f1: 720, gain: 0.025, atk: 0.002, wet: 0.2 });
    sndTone({ at: 650, dur: 110, type: "triangle", f0: 780, f1: 740, gain: 0.025, atk: 0.002, wet: 0.2 });
  });
};
/* ---- the painted castle as the unit (Enhanced visuals) ----
   clSeats: castles in the list of a space stand where they are painted (called from drawTokens before the places are given) */
function clForm(n, d) {
  if (!cells[n].cap) return d === "citadel" ? "citadel" : "castle";
  var lv = cityLv(cells[n].cap);
  return lv >= 7 ? "cap3" : lv >= 4 ? "cap2" : "cap1";
}
function clSeats(at, list) {
  if (!enhanced()) return;
  var p = cells[at].p;
  list.forEach(function (e) {
    if (e.d !== "castle" && e.d !== "citadel") return;
    var id = clForm(at, e.d);
    e.ct = { id: id, sh: "ram", st: clStyle(cells[at].cap || e.u.bld || e.o), col: clCol(e.o), bare: 1, z: CLZ[id], big: true, ring: clCol(e.o) };
    e.bx = p[0];
    e.ft = p[1] + (cells[at].cap ? -1 : 4);
    e.by = e.ft - 14;
  });
}
/* the front half of the ring at its foot (the castle stands in front of the back half). CSS shows it: chosen, a target, selected */
function clTok(gi, e, at) {
  var f = (gi.__ctf = e.ct),
    rx = (f.id === "castle" ? 58 : 74) * f.z,
    ry = 10 * f.z + 2,
    y = (e.ft - 6).toFixed(1),
    d = "M" + (e.bx - rx).toFixed(1) + " " + y + "A" + rx.toFixed(1) + " " + ry.toFixed(1) + " 0 0 0 " + (e.bx + rx).toFixed(1) + " " + y;
  gi.classList.add("casttok");
  /* not while units of the same space are selected */
  if (sel === at && !Object.keys(moveSel).some(function (k) { return moveSel[k]; })) gi.classList.add("on");
  gi.setAttribute("data-ft", e.ft.toFixed(1));
  gi.setAttribute("data-tp", (e.ft - CLTOP[f.id] * f.z).toFixed(1));
  el("circle", { cx: e.bx, cy: e.ft - 14, r: 15, fill: "#000", "fill-opacity": 0, "pointer-events": "all" }, gi);
  el("path", { class: "ctr0", d: d }, gi);
  el("path", { class: "ctr", d: d, stroke: f.ring }, gi);
}
/* the painted castle of a token: hidden while it shakes on the canvas */
function clPainted(tk) {
  return document.querySelector('#map [data-castle="' + tk.getAttribute("data-tok").split("|")[0] + '"] .clcastle');
}
/* ---- tokens of castles with a drawing on the map show only when they are needed ---- */
function capTokHide() {
  if (!tokG || !G || enhanced()) return;
  var bat = function (n) {
    try {
      return !!battleAt(n);
    } catch (e) {
      return false;
    }
  };
  Array.prototype.forEach.call(tokG.querySelectorAll('[data-tok*="|castle"],[data-tok*="|citadel"]'), function (t) {
    var q = t.getAttribute("data-tok").split("|"),
      n = +q[0];
    if (!cells[n] || (q[2] !== "castle" && !(q[2] === "citadel" && cells[n].cap))) return;
    var show = sel === n || bat(n) || !!(fxSt && fxSt.pick) || !!RTSEL || (reach && reach[n] > 0);
    t.style.transition = "opacity .25s";
    t.style.opacity = show ? "" : "0";
  });
}
/* ---- small castle and house for the colour menu of the lobby ---- */
function cityCastle(mk, g, o) {
  var form = o.lv >= 7 ? "cap3" : o.lv >= 4 ? "cap2" : "cap1",
    z = (o.z || 0.26) * 1;
  clSmall(mk, g, CLBOX[form], o.x, o.y - 42 * z, z, clKit().castleArt(form, clKit().CSTY[o.th] ? o.th : "field", o.col, true));
  return { half: 48 * z, top: o.y - CLTOP[form] * z };
}
function cityHouse(mk, g, x, y, s, o) {
  var T = clKit().CSTY[o.th] || clKit().CSTY.field;
  clSmall(mk, g, [-24, -44, 48, 50], x, y, 0.36 * s, T.hut(x < 0 ? -1 : 1).replace(/"@"/g, '"' + o.col + '"'));
}
function clSmall(mk, g, b, x, y, z, svg) {
  mk("image", { x: x + b[0] * z, y: y + b[1] * z, width: b[2] * z, height: b[3] * z, href: "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + b.join(" ") + '" width="' + b[2] + '" height="' + b[3] + '">' + svg + "</svg>") }, g);
}
/* ---- the game around it ---- */
(function () {
  /* a castle remembers who built it */
  var a0 = addUnit;
  addUnit = function (id, owner) {
    var u = a0.apply(this, arguments);
    if (u && id === "castle" && isSeat(owner)) u.bld = owner;
    return u;
  };
  /* its entrance is the scene on the map, not its hidden token */
  var e0 = rcEnter,
    p0 = rcPop;
  rcEnter = function (id) {
    return id === "castle" ? false : e0.apply(this, arguments);
  };
  rcPop = function (id) {
    return id === "castle" ? undefined : p0.apply(this, arguments);
  };
  /* a capture: roofs and flag turn when the scene of the capture gets there */
  function turn(at, o, ms) {
    CL.run[at] = o;
    setTimeout(function () {
      delete CL.run[at];
      try {
        cityDraw();
      } catch (e) {}
    }, ms);
  }
  var c0 = castleCapAnim;
  castleCapAnim = function (at, A) {
    var n = tokG ? tokG.querySelectorAll('[data-tok^="' + at + "|" + A.n + '|"]').length : 1;
    turn(at, A.o, 1350 + 140 * Math.max(0, n - 1));
    return c0.apply(this, arguments);
  };
  var s0 = capScene;
  capScene = function (M, at, o) {
    turn(at, o, 1900);
    return s0.apply(this, arguments);
  };
})();
window.RealmCastle = { CL: CL, draw: cityDraw, plan: clPlan, kit: clKit };
