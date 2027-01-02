/* ===== Figures on the map (Request KA, Enhanced visuals) =====
   Every stack is a drawn figure instead of a round token. The drawings are the files in docs/boss-art/, one copy for the review pages
   and the game: assemble.js writes them into the page and figKit() starts them up the first time a figure is needed.
   A figure that rests is a still SVG picture (clPic of 998-castle-look), so nothing runs while nothing happens. A figure that acts is
   drawn on a canvas (figDraw): its drawing is read once into Path2D shapes, a pose moves its parts exactly as on the review page.
   Units of the art: middle of the figure 0,0, foot at y = 42; z = map units per art unit. A token keeps data-tok, data-x and data-y
   (the middle of the body), its first circle (see-through, takes the clicks) and its emoji (not shown), so effects, picks and marks
   work as with round tokens. A crowded space draws its figures a little smaller and closer together, never as round tokens. */
var FIG = { kit: null, node: {}, n: 0, dir: {}, look: {}, sel: {} },
  /* elites and bosses are this much bigger on the map, so that they tower over the rows */
  FIGTOWER = 1.15,
  FIGMED = { storm: 1, dragon: 1, monster: 1, warship: 1, siege: 1, abherald: 1, abvessel: 1, abmanif: 1 },
  /* the boxes the drawings need: left, top, right (measured; the foot is at 42, some reach 50) */
  FIGBOX = {
    foot: [-36, -66, 35], fighter: [-54, -68, 58], wizard: [-24, -68, 38], rogue: [-51, -54, 51], priest: [-38, -54, 46], warship: [-56, -64, 67], monster: [-37, -58, 66],
    siege: [-47, -51, 64], storm: [-50, -49, 52], dragon: [-64, -71, 64], general: [-70, -74, 58], raider: [-70, -72, 58], infiltrator: [-62, -62, 72], lich: [-52, -69, 52],
    archmage: [-56, -67, 58], airship: [-72, -72, 62], maelstrom: [-68, -77, 69], hydra: [-76, -87, 70], chimera: [-73, -64, 52], juggernaut: [-64, -74, 72], abomination: [-47, -61, 51],
    gskel: [-41, -62, 39], ggolem: [-56, -61, 60], gspider: [-60, -33, 60], gslime: [-51, -65, 52], gghost: [-56, -49, 49], gmimic: [-37, -37, 37], ggoblin: [-43, -51, 48], goblin: [-102, -72, 48],
    swolf: [-70, -41, 72], sbear: [-59, -42, 75], sjaguar: [-77, -35, 63], seagle: [-57, -63, 56],
    gwolf: [-70, -68, 72], gsentry: [-53, -76, 54], firstguardian: [-66, -76, 62], abherald: [-24, -51, 53], abvessel: [-50, -67, 52], abmanif: [-61, -81, 56], faceless: [-58, -82, 58],
  },
  FIGLOOKS = ["gskel", "ggolem", "gspider", "gslime", "gghost", "gmimic", "ggoblin", "gwolf", "gsentry"];
function figKit() {
  if (!FIG.kit) {
    FIG.kit = clKit().units(window.RealmBashFx.kit);
    Object.keys(BOSSDEFS).forEach(function (id) {
      if (FIG.kit.UNITART[id.slice(5)]) FIG.kit.UNITART[id.slice(5)].game = id;
    });
  }
  return FIG.kit;
}
/* the look of a guardian: worked out from its number, so it is the same on every screen and stays. What the Beast boss calls is a Dire Wolf,
   what the Beast deck brings (u.spir, set by bsSpawn) is one of the four animal spirits */
function figGuard(u) {
  if (u.pk) return "gwolf";
  var h = Math.imul((u.id || 0) + 7 * (G.seed || 1), 2654435761) >>> 0,
    L = u.spir ? figKit().SPIRITS : FIGLOOKS;
  return L[((h >>> 7) ^ (h >>> 19)) % L.length];
}
/* which figure this unit has: {id, col, sh: shape, z: size on the map, big: stands behind, ring: colour or ""}, or null for a token.
   o = whose it looks like, d = what it looks like */
function figOf(u, o, d) {
  var K = figKit(),
    U = K.UNITART,
    A = (d = String(d || u.def).split("~")[0]),
    nt = neut({ owner: o }),
    col = clCol(o),
    f = null;
  if (d === "guardian") {
    var gl = u.id ? (FIG.look[u.at + "|" + o] = figGuard(u)) : FIG.look[u.at + "|" + o] || "gskel",
      top = 8,
      c = isSeat(o) ? clCol(o) : o === CRS ? K.GCOR : K.GNEU;
    (u.full || u.dice || []).forEach(function (x) {
      top = Math.max(top, x);
    });
    return { my: o === mySide(), id: gl, col: c, sh: "ram", z: 0.27 * (K.GSIZE[top] || 1), big: false, ring: isSeat(o) ? c : o === CRS ? K.GCOR : "#9a9388" };
  }
  if (d === "goblin") return { id: d, col: nt ? K.GNEU : col, sh: "ram", z: 0.31, big: false, ring: nt ? "" : col };
  if (isCastle({ def: d }) || CRDEFS[d]) return null;
  if (BOSSDEFS[d]) {
    A = d.slice(5);
    if (!U[A]) return null;
    var wb = !!u.id && wbBig(u);
    f = { id: A, col: col, sh: wb ? "tre" : "ram", z: wb ? 0.62 : 0.5, big: true, ring: nt ? "" : col };
  } else if (d === DDFG) f = { id: A, col: nt ? K.GNEU : col, sh: "ram", z: 0.5, big: true, ring: nt ? "#9a9388" : col };
  else if (U[A]) f = { id: A, col: col, sh: d === "juggernaut" && u.jm === "art" ? "tre" : "ram", z: A === "faceless" ? 0.62 : U[A].e ? 0.387 : FIGMED[A] ? 0.31 : 0.25, big: !!U[A].e || A === "faceless", ring: col };
  if (f && f.id === "archmage") f.sch = u.el;
  if (f && o === mySide()) f.my = true;
  if (f && o === acting) disFlags(f, u, d);
  return f;
}
/* how far the drawing reaches: a mask and the edge of cardboard stick out */
function figEdge(f) {
  var b = FIGBOX[f.id],
    h;
  if (!b || !(f.cut || f.mask)) return b;
  b = b.slice();
  if (f.mask) {
    h = figKit().VBHEAD[f.id] || [0, -28, 0.9];
    b = [Math.min(b[0], h[0] - 46 * h[2]), Math.min(b[1], h[1] - 56 * h[2]), Math.max(b[2], h[0] + 46 * h[2])];
  }
  return f.cut ? [Math.min(b[0] - 8, -33), b[1] - 8, Math.max(b[2] + 8, 33)] : b;
}
/* cardboard and mask over a drawing */
function figDress(f, s) {
  var K = figKit();
  if (f.only) return K.vbon(f.id, f.mask, f.col);
  if (f.mask) s = K.vbwear(s, f.id, f.mask, f.col);
  return f.cut ? K.vbcut(s) : s;
}
function figTag(f) {
  return (f.cut ? "|cut" : "") + (f.mask ? "|m" + f.mask + (f.only ? "!" : "") : "");
}
/* a boss that is its owner's friend (chasing for a player) has that player's ring */
function figBox(f) {
  var b = figEdge(f);
  if (b) return [b[0] - 4, b[1] - 4, b[2] - b[0] + 8, 56 - b[1]];
  if (figKit().UNITART[f.id].ct) return [-112, -100, 224, 152];
  return f.sh === "tre" ? [-92, -92, 184, 146] : [-78, -100, 156, 154];
}
/* ---- the units aboard, on the deck: the first five of the whole stack, as small figures behind the rail (only a picture) ---- */
function figCrew(at, o, d) {
  var ids = {},
    n = 0,
    out = [];
  G.units.forEach(function (u) {
    if (u.at === at && u.owner === o && u.def === d && !u.dead && !u.on && kw(u, "transportation")) {
      ids[u.id] = 1;
      n++;
    }
  });
  if (n)
    G.units.forEach(function (u) {
      if (out.length > 4 || !u.on || !ids[u.on] || u.dead || u.cd || hidU(u)) return;
      var f = figOf(u, o, ilLook(u, acting) || u.def);
      if (f) out.push(f);
    });
  return out;
}
function figCrewArt(f) {
  var L = f.crew,
    fly = f.id === "airship",
    s = fly ? 0.36 : 0.44,
    x0 = fly ? -20 : -17,
    x1 = fly ? 32 : 44,
    y = fly ? 20 : 17;
  return L.map(function (q, i) {
    var b = FIGBOX[q.id],
      z = Math.min(s, 46 / (b[2] - b[0])),
      x = L.length > 1 ? x0 + ((x1 - x0) * i) / (L.length - 1) : (x0 + x1) / 2;
    return '<g transform="translate(' + x.toFixed(1) + "," + (y - 42 * z).toFixed(1) + ") scale(" + z.toFixed(3) + ')">' + figDress(q, figKit().unitArt(q.id, q.col, q.sh)).replace(/ class="[^"]*"/g, "") + "</g>";
  }).join("");
}
function figKey(f) {
  return (
    "f|" + f.id + "|" + f.sh + "|" + f.col + figTag(f) + (f.st ? "|" + f.st : "") + (f.bare ? "|b" : "") +
    (f.crew && f.crew.length
      ? "|" +
        f.crew
          .map(function (q) {
            return q.id + q.sh[0] + figTag(q);
          })
          .join(",")
      : "")
  );
}
var FIGJUG = {
  ram: { "j-fr": [[0, 8], 0, 1, 0.02], "j-arm": 1, "j-st": [[0, -20], 0, 1, 1] },
  tre: { "j-top": [[0, 8], 0, 1, 0.02], "j-ram": [[-40, 2], 0, 0.7, 0.7] },
};
/* the drawing as SVG text */
function figArt(f) {
  var K = figKit(),
    U = K.UNITART[f.id],
    s;
  if (U.ct) return clKit().castleArt(f.id, f.st || "field", f.col, f.bare);
  s = K.unitArt(f.id, f.col, f.sh);
  if (f.crew && f.crew.length) s = s.replace('<g class="k-crew"></g>', '<g class="k-crew">' + figCrewArt(f) + "</g>");
  /* the shape the Juggernaut is not in stays folded away (on the review page a style sheet does it) */
  if (f.id === "juggernaut")
    Object.keys(FIGJUG[f.sh]).forEach(function (k) {
      s = s.replace('<g class="' + k + '"', '<g opacity="0" class="' + k + '"');
    });
  return f.cut || f.mask ? figDress(f, s) : s;
}
/* ---- a still figure in the map or the battle window: foot at x, y ---- */
function figStill(par, f, x, y, dir) {
  var bx = figBox(f),
    p = clPic((f.hurt ? "h" : "") + figKey(f), f.hurt ? [bx[0] - 16, bx[1] - 6, bx[2] + 32, bx[3] + 12] : bx, function () {
      return f.hurt ? laArt(f, figArt(f)) : figArt(f);
    }),
    b = p.box,
    z = f.z,
    im = el(
      "image",
      { class: "fgimg", href: p.url, x: b[0] * z, y: (b[1] - 42) * z, width: b[2] * z, height: b[3] * z, "data-pic": p.key, transform: "translate(" + x.toFixed(1) + "," + y.toFixed(1) + ")" + (dir < 0 ? " scale(-1,1)" : ""), "pointer-events": "none" },
      par,
    );
  return im;
}
/* the ring on the ground */
function figRing(par, f, x, y, on) {
  var z = f.z,
    rx = (figKit().UNITART[f.id].rx || 42) * z,
    g = el("g", { class: "fgring" }, par);
  /* selected: a thick ring in the colour of the kingdom with a white edge (its arrow: figArrow) */
  if (on) {
    el("ellipse", { cx: x, cy: y, rx: rx + 3.4, ry: 9 * z + 3.6, fill: "#fff" }, g);
    el("ellipse", { class: "fgon", cx: x, cy: y, rx: rx + 1.8, ry: 9 * z + 2, fill: f.ring || "#fff" }, g);
    el("ellipse", { cx: x, cy: y, rx: Math.max(2, rx - 2.4), ry: Math.max(1, 9 * z - 1), fill: "#000", "fill-opacity": 0.32 }, g);
    return g;
  }
  var q = myRing(f);
  if (!f.ring) {
    el("ellipse", { cx: x, cy: y, rx: rx, ry: 8 * z, fill: "#000", "fill-opacity": 0.3 }, g);
    return g;
  }
  el("ellipse", { class: "fgr", cx: x, cy: y, rx: rx, ry: 8.4 * z, fill: f.ring, "fill-opacity": 0.35, stroke: "#17121c", "stroke-width": Math.max(2, 6.4 * z) + (q[1] > 1 ? 3.6 * z * (q[1] - 1) + 0.5 : 0) }, g);
  el("ellipse", { cx: x, cy: y, rx: rx, ry: 8.4 * z, fill: "none", stroke: q[0], "stroke-width": Math.max(1.1, 3.6 * z) * q[1] }, g);
  return g;
}
/* the arrow over a selected stack, above its status icons (770 lifts it when there are some) */
function figArrow(gi, col, x, top, fresh) {
  var g = el("g", { class: "fgar", transform: "translate(" + x + " " + (top - 5).toFixed(1) + ")" }, gi),
    i = el("g", fresh ? { class: "fgarin" } : {}, g),
    d = "M-7.5 -13.5H7.5L0 -1.5Z";
  el("path", { d: d, fill: "none", stroke: "#17121c", "stroke-width": 7.4, "stroke-linejoin": "round", "stroke-opacity": 0.5 }, i);
  el("path", { d: d, fill: "#fff", stroke: "#fff", "stroke-width": 5, "stroke-linejoin": "round" }, i);
  el("path", { d: d, fill: col, stroke: col, "stroke-width": 1.2, "stroke-linejoin": "round" }, i);
  return g;
}
/* does this unit move as a figure? (its slide then takes longer) */
function figWalks(u) {
  if (!enhanced() || reduceMo() || typeof Path2D === "undefined") return false;
  var f = figOf(u, u.owner, u.def);
  return !!(f && figKit().MOVE[f.id]);
}
/* ---- places in a space ----
   Everybody stands in the middle of the space: level 1 in front, level 2 a row behind, level 3 and higher behind that, elites and bosses in
   the background, towering over them. Hostile stacks share the space: each side has its half, with rows of its own, and looks at the other.
   Changes the order of the list to back to front. */
function figRow(f) {
  var d = def(f.id),
    l = d && !figGu(f) ? d.lvl || 1 : 1;
  return f.big ? 9 : Math.min(3, l);
}
/* guardians and the Treasure Goblin always stand in front */
function figGu(f) {
  return !!(figKit().UNITART[f.id] || {}).gu;
}
function figPlace(at, list, byRow) {
  if (!enhanced()) return false;
  var c = cells[at],
    K = mobOn() ? 1.25 : 1,
    own = [],
    fl = list.filter(function (e) {
      e.fig = e.fo || e.d === "fort" ? null : figOf(e.u, e.o, e.d);
      if (e.fig && (e.fig.id === "warship" || e.fig.id === "airship")) e.fig.crew = figCrew(at, e.o, e.d.split("~")[0]);
      if (e.fig) {
        e.fig.z0 = e.fig.z;
        e.fig.z *= K * (e.fig.big ? FIGTOWER : 1);
      }
      return e.fig;
    });
  if (!fl.length) return false;
  fl.forEach(function (e, i) {
    e.i = i;
    if (own.indexOf(e.o) < 0) own.push(e.o);
  });
  var war = own.some(function (a) {
    return own.some(function (b) {
      return a !== b && foe(a, b);
    });
  });
  if (byRow && war) {
    fl.forEach(function (e) {
      e.fdir = 1;
    });
    return true;
  }
  /* the sides: allies stand together, the first one stands left */
  var sides = [];
  own.forEach(function (o) {
    var q = sides.filter(function (t) {
      return !foe(o, t[0]);
    })[0];
    if (q) q.push(o);
    else sides.push([o]);
  });
  var W = 52 * K,
    HW = war ? (W * 1.3) / sides.length : W,
    wid = function (e) {
      var b = FIGBOX[e.fig.id];
      return (b ? Math.min(b[2] - b[0], 96) : 110) * e.fig.z;
    },
    tall = function (e) {
      var b = FIGBOX[e.fig.id];
      return (42 - (b ? b[1] : -72)) * e.fig.z;
    },
    all = [];
  sides.forEach(function (S, si) {
    var mid = c.p[0] + (si - (sides.length - 1) / 2) * HW,
      R = {},
      L = fl.filter(function (e) {
        return S.indexOf(e.o) >= 0;
      });
    L.forEach(function (e) {
      var r = figRow(e.fig);
      (R[r] = R[r] || []).push(e);
    });
    var ks = Object.keys(R).sort(),
      y = 0,
      top = 0;
    ks.forEach(function (k, ri) {
      var q = R[k],
        x = 0,
        sum = 0,
        xs = [];
      q.forEach(function (e, i) {
        if (i) x += ((wid(q[i - 1]) + wid(e)) / 2) * 0.66;
        xs.push(x);
        sum = Math.max(sum, wid(e));
      });
      /* too many for one row: closer together, and a little smaller */
      var room = Math.max(6, HW * (k === "9" ? 1.1 : 1) - sum * 0.55),
        s = x > room ? room / x : 1,
        zs = Math.max(0.78, Math.min(1, 0.45 + s * 0.6));
      if (ri) y -= (L.length > 5 ? 11 : k === "9" ? 9 : 8.5) * K;
      /* rows behind stand in the gaps of the row in front */
      var off = ri && k !== "9" && q.length === R[ks[ri - 1]].length ? Math.min(7 * K, room * 0.2) * (ri % 2 ? 1 : -1) : 0;
      q.forEach(function (e, i) {
        e.fig.z *= zs;
        e.bx = mid + (xs[i] - x / 2) * s + off;
        /* neighbours in a full row stand a step apart, so that numbers and faces stay free */
        e.ft = y - (s < 0.8 && i % 2 ? 4 * K : 0);
        e.back = ri;
        top = Math.min(top, e.ft - tall(e) * (e.fig.big ? 0.8 : 1));
      });
    });
    L.forEach(function (e) {
      e.ft += c.p[1] - top / 2;
      e.by = e.ft - 42 * e.fig.z;
      e.fdir = war ? (si < (sides.length - 1) / 2 || (sides.length > 2 && si === 1) ? 1 : -1) : FIG.dir[at + "|" + e.o + "|" + e.d] || 1;
    });
    all = all.concat(L);
  });
  all.sort(function (a, b) {
    return (b.fig.big ? 1 : 0) - (a.fig.big ? 1 : 0) || a.ft - b.ft || a.i - b.i;
  });
  /* in a crowd the numbers of those behind are written once more by the one in front, or other figures would cover them */
  if (all.length > 4) all[all.length - 1].nums = all.slice(0, -1);
  /* tokens that stay round (castles) are drawn first, under the figures */
  var rest = list.filter(function (e) {
    return !e.fig;
  });
  rest.forEach(function (e, i) {
    if (e.bx !== undefined || e.ct) return;
    e.bx = c.p[0] + (i - (rest.length - 1) / 2) * 24;
    e.by = c.p[1] - 14;
  });
  all = rest.concat(all);
  for (var i = 0; i < all.length; i++) list[i] = all[i];
  return true;
}
/* new units that a card scene still has to bring: not counted yet (998-card-scenes) */
var CSLATE = {};
/* ---- the figure inside its token (called from drawTokens) ---- */
function figTok(gi, e, x, y, at) {
  var f = e.fig,
    z = f.z,
    ft = y + 42 * z,
    b = figEdge(f),
    top = ft - (42 - (b ? b[1] : -72)) * z,
    r = 42 * z,
    k = at + "|" + e.o + "|" + e.d,
    up = e.sl ? 2.5 : 0;
  gi.classList.add("figtok");
  gi.setAttribute("data-ft", ft.toFixed(1));
  gi.setAttribute("data-tp", top.toFixed(1));
  gi.setAttribute("data-fk", figKey(f) + (gi.classList.contains("hidtok") ? "h" : ""));
  /* a hidden unit is see-through (class hidtok), on the canvas too: figDraw and fmRing read it from the figure */
  if (gi.classList.contains("hidtok")) f.hd = 0.5;
  FMV.hd[k] = f.hd || 1;
  gi.__fig = f;
  gi.__fdir = e.fdir;
  gi.__fgn = e.n;
  FMV.posN[k] = [x, ft];
  if (fmClass(k)) gi.classList.add(fmClass(k));
  el("circle", { class: "fghit", cx: x, cy: y, r: r.toFixed(1), fill: F[e.o].c, "fill-opacity": 0 }, gi);
  el("text", { class: "fgemo", x: x, y: y + 4, "text-anchor": "middle" }, gi).textContent = e.ic;
  figRing(gi, f, x, ft - z, e.sl);
  var im = figStill(gi, f, x, ft - up, e.fdir);
  if (up && !FIG.sel[k]) im.classList.add("fgup");
  FIG.selN[k] = up ? 1 : 0;
  if (up) figArrow(gi, f.ring || F[e.o].c, x, top - up, !FIG.sel[k]);
  var en = e.n - (CSLATE[k] || 0);
  if (en < 1) en = e.n;
  if (en > 1) el("text", { class: "lbl fgn", x: x + r * 0.98, y: ft + 2.5, style: "font-size:10.5px;font-weight:700" }, gi).textContent = en + "\u00d7";
  (e.nums || []).forEach(function (q) {
    var m = q.n - (CSLATE[at + "|" + q.o + "|" + q.d] || 0) || q.n;
    if (m > 1) el("text", { class: "lbl fgn fgn2", x: q.bx + 42 * q.fig.z * 0.98, y: q.ft + 2.5, style: "font-size:10.5px;font-weight:700;pointer-events:none" }, gi).textContent = m + "\u00d7";
  });
  /* elites and bosses show their HP only when they are hurt */
  if (f.big && e.u.id) {
    var hp = 0,
      mx = 0;
    G.units.forEach(function (u) {
      if (u.at !== at || u.owner !== e.o || u.def !== e.u.def || u.dead || u.cd || hidU(u)) return;
      hp += u.hp;
      mx += maxHp(u);
    });
    if (hp < mx && hp > 0) el("text", { class: "lbl fghp", x: x - r * 0.8, y: ft + 2.5, style: "font-size:9px;font-weight:700" }, gi).textContent = "\u2665" + hp;
  }
}
/* ---- the canvas drawer: SVG text -> shapes, poses as in apose() of attack-art.js ---- */
function figTf(s) {
  var m = [1, 0, 0, 1, 0, 0];
  (s || "").replace(/(translate|rotate|scale)\(([^)]*)\)/g, function (a, t, v) {
    v = v.trim().split(/[\s,]+/).map(Number);
    if (t === "rotate" && v.length > 2) {
      m = figMul(m, [1, 0, 0, 1, v[1], v[2]]);
      m = figMul(m, figRot(v[0]));
      m = figMul(m, [1, 0, 0, 1, -v[1], -v[2]]);
    } else m = figMul(m, t === "rotate" ? figRot(v[0]) : t === "scale" ? [v[0], 0, 0, v.length > 1 ? v[1] : v[0], 0, 0] : [1, 0, 0, 1, v[0], v[1] || 0]);
  });
  return m;
}
function figRot(d) {
  var a = (d * Math.PI) / 180,
    c = Math.cos(a),
    s = Math.sin(a);
  return [c, s, -s, c, 0, 0];
}
function figMul(a, b) {
  return [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
}
function figParse(s) {
  var root = { k: [] },
    st = [root],
    cnt = {};
  s.replace(/<(\/?)([a-z]+)([^>]*?)(\/?)>/g, function (m, end, t, a, self) {
    if (end) return st.pop();
    var A = {},
      top = st[st.length - 1],
      n;
    a.replace(/([a-zA-Z-]+)="([^"]*)"/g, function (q, k, v) {
      A[k] = v;
    });
    if (t === "g") {
      n = { k: [], tf: A.transform ? figTf(A.transform) : null, o: A.opacity === undefined ? 1 : +A.opacity };
      if (/^[kj]-/.test(A.class || "")) {
        cnt[A.class] = (cnt[A.class] || 0) + 1;
        n.c = A.class;
        n.c1 = cnt[A.class] > 1 ? A.class + ":" + (cnt[A.class] - 1) : A.class;
      }
      top.k.push(n);
      if (!self) st.push(n);
      return;
    }
    var p;
    if (t === "path") p = new Path2D(A.d);
    else if (t === "ellipse" || t === "circle") {
      p = new Path2D();
      p.ellipse(+A.cx || 0, +A.cy || 0, +(A.rx || A.r), +(A.ry || A.r), 0, 0, 6.2832);
    } else return;
    n = { p: p, tf: A.transform ? figTf(A.transform) : null, f: A.fill === "none" ? "" : A.fill || "#000", fo: A["fill-opacity"] === undefined ? 1 : +A["fill-opacity"], s: A.stroke && A.stroke !== "none" ? A.stroke : "", w: +(A["stroke-width"] || 1), j: A["stroke-linejoin"] || "miter", l: A["stroke-linecap"] || "butt" };
    if (A["stroke-dasharray"] && !A.pathLength) n.d = A["stroke-dasharray"].split(/[\s,]+/).map(Number);
    /* a dash given in parts of a hundred of the way (three short lines on the Hydra) is left out while it moves */
    else if (A.pathLength) n.s = "";
    if (n.f || n.s) top.k.push(n);
  });
  return root;
}
function figNode(f) {
  var k = figKey(f),
    n = FIG.node[k];
  if (!n) {
    if (++FIG.n > 80) {
      FIG.node = {};
      FIG.n = 1;
    }
    n = FIG.node[k] = figParse(figArt(f));
    /* a see-through figure (animal spirits) is drawn whole first (figDraw), or its layers would show through each other */
    if (figKit().UNITART[f.id].sp)
      for (var q = n; q && q.k; q = q.k.length === 1 ? q.k[0] : null)
        if (q.o < 1) {
          n.al = q.o;
          q.o = 1;
        }
  }
  return n;
}
function figWalk(c, n, P, a) {
  var i, q, k;
  for (i = 0; i < n.k.length; i++) {
    q = n.k[i];
    if (q.p) {
      if (q.tf) {
        c.save();
        c.transform(q.tf[0], q.tf[1], q.tf[2], q.tf[3], q.tf[4], q.tf[5]);
      }
      if (q.f) {
        c.globalAlpha = a * q.fo;
        c.fillStyle = q.f;
        c.fill(q.p);
      }
      if (q.s) {
        c.globalAlpha = a;
        c.strokeStyle = q.s;
        c.lineWidth = q.w;
        c.lineJoin = q.j;
        c.lineCap = q.l;
        if (q.d) c.setLineDash(q.d);
        c.stroke(q.p);
        if (q.d) c.setLineDash([]);
      }
      if (q.tf) c.restore();
      continue;
    }
    k = q.c && P && (P[q.c1] || P[q.c]);
    var o = k ? (k[7] === undefined ? q.o : k[7]) : q.o;
    if (o <= 0.004) continue;
    if (!k && !q.tf) {
      figWalk(c, q, P, a * o);
      continue;
    }
    c.save();
    figPart(c, q, k);
    figWalk(c, q, P, a * o);
    c.restore();
  }
}
/* ---- parts as pictures: drawing some hundred shapes per figure and frame is slow, so every run of shapes that never moves by itself
   is painted once at the size it is needed (a few sizes, FIGSTEP apart) and then only placed. One figure is prepared per frame. ---- */
var FIGSTEP = 1.4,
  FIGBMP = { n: 0, px: 0, t: 0, max: 24e6 };
/* does this group hold a part that a pose can move? */
function figMoves(n) {
  if (n.mv === undefined)
    n.mv =
      !!n.c ||
      (n.k || []).some(function (q) {
        return figMoves(q);
      });
  return n.mv;
}
/* the children of a group in order: runs of still shapes ({run: [..]}) and parts */
function figRuns(n) {
  if (!n.rs) {
    n.rs = [];
    n.k.forEach(function (q) {
      var l = n.rs[n.rs.length - 1];
      if (figMoves(q)) n.rs.push({ part: q });
      else if (l && l.run) l.run.k.push(q);
      else n.rs.push({ run: { k: [q] } });
    });
  }
  return n.rs;
}
function figBmp(r, sc) {
  /* where the shapes are: looked up once on a small picture (130 units to each side) */
  var L = 150,
    cv,
    c,
    i,
    x,
    y;
  if (!r.box) {
    cv = FIGBMP.sc || (FIGBMP.sc = document.createElement("canvas"));
    cv.width = cv.height = L;
    c = cv.getContext("2d", { willReadFrequently: true });
    c.setTransform(0.5, 0, 0, 0.5, L / 2, L / 2);
    figWalk(c, r, null, 1);
    var D = c.getImageData(0, 0, L, L).data,
      b = [L, L, -1, -1];
    for (y = 0; y < L; y++)
      for (x = 0; x < L; x++)
        if (D[(y * L + x) * 4 + 3]) {
          if (x < b[0]) b[0] = x;
          if (x > b[2]) b[2] = x;
          if (y < b[1]) b[1] = y;
          if (y > b[3]) b[3] = y;
        }
    r.box = b[2] < 0 ? [0, 0, 0, 0] : [(b[0] - 1 - L / 2) * 2, (b[1] - 1 - L / 2) * 2, (b[2] - b[0] + 3) * 2, (b[3] - b[1] + 3) * 2];
  }
  var B = r.box,
    w = Math.ceil(B[2] * sc),
    h = Math.ceil(B[3] * sc);
  if (!w || !h) return null;
  cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  c = cv.getContext("2d");
  c.setTransform(sc, 0, 0, sc, -B[0] * sc, -B[1] * sc);
  figWalk(c, r, null, 1);
  FIGBMP.px += w * h;
  FIGBMP.n++;
  return cv;
}
/* the figure as pictures of its parts for this size, or null when that has to wait for the next frame */
function figPics(n, px) {
  var i = Math.ceil(Math.log(Math.max(0.2, px)) / Math.log(FIGSTEP)),
    k = "s" + i,
    now = performance.now();
  if (n[k] && n[k].g === FIGBMP.g) return k;
  if (now - FIGBMP.t < 12) return null;
  if (FIGBMP.px > FIGBMP.max) {
    /* too much kept: start again */
    FIGBMP.g = (FIGBMP.g || 0) + 1;
    FIGBMP.px = 0;
  }
  var sc = Math.pow(FIGSTEP, i);
  (function each(q) {
    figRuns(q).forEach(function (r) {
      if (r.part) each(r.part);
      else {
        r[k] = figBmp(r.run, sc);
      }
    });
  })(n);
  n[k] = { g: FIGBMP.g };
  FIGBMP.t = performance.now();
  return k;
}
function figWalkPic(c, n, P, a, K) {
  var L = n.rs,
    i,
    q,
    k,
    z,
    o;
  for (i = 0; i < L.length; i++) {
    q = L[i];
    if (q.run) {
      if (!q[K]) continue;
      z = q.run.box;
      c.globalAlpha = a;
      c.drawImage(q[K], z[0], z[1], z[2], z[3]);
      continue;
    }
    q = q.part;
    k = q.c && P && (P[q.c1] || P[q.c]);
    o = a * (k ? (k[7] === undefined ? q.o : k[7]) : q.o);
    if (o <= 0.004) continue;
    if (!k && !q.tf) {
      figWalkPic(c, q, P, o, K);
      continue;
    }
    c.save();
    figPart(c, q, k);
    figWalkPic(c, q, P, o, K);
    c.restore();
  }
}
/* the place of a part: as the pose says, else as it was drawn */
function figPart(c, q, k) {
  if (!k) return c.transform(q.tf[0], q.tf[1], q.tf[2], q.tf[3], q.tf[4], q.tf[5]);
  var z = k[5] === undefined ? 1 : k[5],
    x = k[1] || 0,
    y = k[2] || 0;
  c.translate((k[3] || 0) + x, (k[4] || 0) + y);
  if (k[0]) c.rotate((k[0] * Math.PI) / 180);
  c.scale(z * (k[6] || 1), k[8] === undefined ? z : z * k[8]);
  c.translate(-x, -y);
}
function figPaint(c, n, P, px) {
  var k = figPics(n, px);
  if (k) figWalkPic(c, n, P, 1, k);
  else figWalk(c, n, P, 1);
}
/* one figure on a canvas: P = pose, b = [x, y of the foot, size, scale of the pose's own way], flip = looks left.
   w = how white it flashes (0 to 1), al = how solid the whole figure is */
var FIGSCR = null;
function figDraw(c, f, P, b, flip, w, al) {
  P = P || {};
  if (f.mask && !f.cut && !f.only && P.k) {
    /* the mask stays on its face */
    var tie = P.k[figKit().VBTIE[f.id]];
    if (tie) P.k["k-mask"] = tie;
  }
  var o = (P.o === undefined ? 1 : P.o) * (al === undefined ? 1 : al),
    s = flip ? -1 : 1,
    n = figNode(f),
    z = b[2],
    m = b[3] || 1;
  if (n.al) o *= n.al;
  if (f.hd) o *= f.hd;
  if (o <= 0.01) return;
  var put = function (t) {
    t.translate(b[0] + s * (P.x || 0) * m, b[1] + (P.y || 0) * m);
    t.scale(s * z * (P.sx || 1), z * (P.sy || 1));
    if (P.r) t.rotate((P.r * Math.PI) / 180);
    t.translate(0, -42);
    if (P.cl) {
      /* only what lies in this outline is left of it (last attacks) */
      t.beginPath();
      P.cl.forEach(function (q, i) {
        t[i ? "lineTo" : "moveTo"](q[0], q[1]);
      });
      t.clip();
    }
  };
  if (o > 0.985 && !(w > 0.02)) {
    c.save();
    var t0 = c.getTransform();
    put(c);
    figPaint(c, n, P.k, Math.hypot(t0.a, t0.b) * z);
    c.restore();
    c.globalAlpha = 1;
    return;
  }
  /* fading or flashing: drawn whole on a spare canvas first, or its layers would show through each other */
  var T = c.getTransform(),
    px = Math.hypot(T.a, T.b) * z,
    R = Math.ceil(150 * px * Math.max(1, Math.abs(P.sx || 1), Math.abs(P.sy || 1))),
    S = FIGSCR || (FIGSCR = document.createElement("canvas")),
    x0 = T.a * b[0] + T.c * b[1] + T.e + T.a * s * (P.x || 0) * m,
    y0 = T.b * b[0] + T.d * b[1] + T.f + T.d * ((P.y || 0) * m - 42 * z);
  R = Math.min(R, 900);
  if (S.width < 2 * R || S.height < 2 * R) S.width = S.height = 2 * R;
  var t = S.getContext("2d");
  t.setTransform(1, 0, 0, 1, 0, 0);
  t.globalCompositeOperation = "source-over";
  t.globalAlpha = 1;
  t.clearRect(0, 0, 2 * R, 2 * R);
  if (P.cl) t.save();
  t.setTransform(T.a, T.b, T.c, T.d, T.e - x0 + R, T.f - y0 + R);
  put(t);
  figPaint(t, n, P.k, px);
  if (w > 0.02) {
    t.setTransform(1, 0, 0, 1, 0, 0);
    t.globalCompositeOperation = "source-atop";
    t.globalAlpha = Math.min(1, w);
    t.fillStyle = "#fff";
    t.fillRect(0, 0, 2 * R, 2 * R);
  }
  if (P.cl) t.restore();
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = o;
  c.drawImage(S, 0, 0, 2 * R, 2 * R, x0 - R, y0 - R, 2 * R, 2 * R);
  c.restore();
  c.globalAlpha = 1;
}
/* what was selected at the last drawing (the small step up plays once), and stacks that are gone */
(function () {
  var d0 = drawTokens;
  drawTokens = function () {
    FIG.selN = {};
    try {
      return d0.apply(this, arguments);
    } finally {
      FIG.sel = FIG.selN;
    }
  };
})();
window.RealmFigures = { st: FIG, kit: figKit, of: figOf, guard: figGuard, crew: figCrew, place: figPlace, node: figNode, draw: figDraw, art: figArt, box: FIGBOX, key: figKey, bmp: FIGBMP, paint: figPaint };
