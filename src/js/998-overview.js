/* ===== Opening overview (Request KY) =====
   showIntro(again) = the page "The Conquest begins" when a game starts, and behind the Overview button (again = true: no entrance, with the turn, spaces,
   castles and who is out). #intro .ikc = one card per kingdom: real text on the card of its deck (lcSkin / lcFit of 998-lobby-cards.js; No deck, Chaos and the
   old card look = a plain card of the camp), and a picture of its capital on its homeland (ovPic: the homeland of the sample map, so nothing of the real map is
   given away). Entrance: the draw scene of its own deck (DEAL[deck].draw of 998-deck-deals.js) on a small canvas around the card, one card every OVSTEP ms.
   OV = the open page: {ov, L cards, scn running scenes, tm timers, raf}. Everything goes when it closes. Tests press .igo or .iskip. */
var OVSTEP = 700,
  OV = null,
  OVZ = { up: 200, side: 170, low: 120 };
/* what each deck does, in a few words; the long text shows on hover or tap */
var OVLINE = {
  beast: "Tames dungeon guardians",
  chord: "Plays songs that grow stronger",
  eclipse: "Shifts between Day and Night",
  arcana: "Casts spells with mana",
  oath: "Keeps vows for Faith",
  pact: "Bargains with a fae Patron",
  stars: "Builds constellations of stars",
  nature: "Hides traps and grows income",
  blood: "Trades its own units for power",
  greed: "Turns gold into everything",
  momentum: "Moves fast and strikes first",
  fate: "Bends dice and time",
  undead: "Spreads sickness and decay",
  stone: "Builds walls and holds ground",
  forge: "Equips units with fine gear",
  illusion: "Tricks with copies and masks",
  spark: "Sets the land on fire",
  sleet: "Rules the sea and its depths",
  smoke: "Strikes unseen from the smoke",
};
/* pictures for the ways to win, 48 x 48: few bold shapes */
var OVI = (function () {
  var o = 'stroke="#17121c" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"',
    s = function (x) {
      return '<svg viewBox="0 0 48 48" aria-hidden="true">' + x + "</svg>";
    },
    tower = function (c, f) {
      return '<path d="M9 42V21H5V12H11V16H16V12H22V16H26V12H32V16H37V12H43V21H39V42Z" fill="' + c + '" ' + o + '/><path d="M19 42V33a5 5 0 0 1 10 0V42Z" fill="#3a2414" ' + o + "/>" + (f || "");
    };
  return {
    w_cap: s(tower("#cfc4b0", '<path d="M15 10 13 1 20 5 24-1 28 5 35 1 33 10Z" transform="translate(0 2)" fill="#ffd45a" ' + o + "/>")),
    w_ko: s('<path d="M6 42V22H4V13H10V17H15V13H21L18 24 24 28 19 42Z" fill="#b9ad9a" ' + o + '/><path d="M26 42 31 29 27 25 30 15H33V19H38V13H44V22H41V42Z" fill="#cfc4b0" ' + o + '/><path d="M30 2 21 15 27 16 20 27" fill="none" stroke="#17121c" stroke-width="7" stroke-linejoin="round"/><path d="M30 2 21 15 27 16 20 27" fill="none" stroke="#ff7a3c" stroke-width="3.4" stroke-linejoin="round"/>'),
    w_dom: s('<path d="M14 5 24 11V22L14 28 4 22V11Z" fill="#d8574a" ' + o + '/><path d="M34 5 44 11V22L34 28 24 22V11Z" fill="#d8574a" ' + o + '/><path d="M24 23 34 28V39L24 45 14 39V28Z" fill="#d8574a" ' + o + '/><path d="M24 40V25L34 29 24 33" fill="#ffe3a0" ' + o + "/>"),
    w_koth: s('<path d="M3 43Q12 22 24 22T45 43Z" fill="#7fae52" ' + o + '/><path d="M24 24V3L41 9.5 24 16" fill="#ffd45a" ' + o + "/>"),
    w_boss: s('<path d="M10 20C2 17 2 8 5 3 8 10 13 12 16 12H32C35 12 40 10 43 3 46 8 46 17 38 20V29L33 34V42H15V34L10 29Z" fill="#e8ddc4" ' + o + '/><path d="M14 21 22 25 20 30 14 28ZM34 21 26 25 28 30 34 28Z" fill="#b3202a" ' + o + '/><path d="M21 42V37M27 42V37" ' + o + "/>"),
    w_race: s('<path d="M13 5H35V17C35 25 30 29 24 29S13 25 13 17Z" fill="#ffd45a" ' + o + '/><path d="M13 9H5C5 18 9 21 14 21M35 9H43C43 18 39 21 34 21" fill="none" ' + o + '/><path d="M24 29V37M14 43H34L31 37H17Z" fill="#c98a2b" ' + o + "/>"),
    w_turn: s('<path d="M11 4H37V9C37 17 28 20 28 24S37 31 37 39V44H11V39C11 31 20 28 20 24S11 17 11 9Z" fill="#cfe6ee" ' + o + '/><path d="M16 12H32C30 17 26 18 24 21 22 18 18 17 16 12ZM14 42C15 35 21 34 24 31 27 34 33 35 34 42Z" fill="#e8b04a"/><path d="M8 4H40M8 44H40" ' + o.replace('"3"', '"5"') + "/>"),
    god: s('<path d="M3 24Q24 2 45 24 24 46 3 24Z" fill="#e9dcf7" ' + o + '/><circle cx="24" cy="24" r="10.500" fill="#8d4bd6" ' + o + '/><path d="M24 15.500V32.500" stroke="#17121c" stroke-width="5" stroke-linecap="round"/>'),
    lose: s(tower("#6d5a80", '<path d="M8 8 40 40M40 8 8 40" stroke="#17121c" stroke-width="9" stroke-linecap="round"/><path d="M8 8 40 40M40 8 8 40" stroke="#d8364a" stroke-width="5" stroke-linecap="round"/>')),
  };
})();
var OVMOD = { elites: "★", fog: "🌫️", fogu: "👁️", expand: "🗺️", xcombat: "⏳", dtreas: "🎁", nodun: "🚫", bosses: "👹", depths: "🗝️", bigboss: "🐲", biomefx: "🌿", events: "🌋", evfast: "⚡", milestone: "🏁", autoskip: "⏭️", nocards: "🃏" };
function ovDeck(k) {
  var I = G.intro;
  return G.noCards ? null : deckById((I.dk && I.dk[k]) || "none") || deckById("none");
}
/* ---- the picture: homeland and capital ---- */
function ovPic(cv, k, w, h) {
  var z = Math.min(2, Math.max(1, window.devicePixelRatio || 1)),
    c = cv.getContext("2d"),
    col = clCol(k),
    st = clStyle(k),
    lv = cityLv(k),
    form = lv >= 7 ? "cap3" : lv >= 4 ? "cap2" : "cap1",
    S,
    B,
    p = [269.4, 102.7],
    Z;
  cv.width = Math.round(w * z);
  cv.height = Math.round(h * z);
  /* the capital stands in the middle, some of its homeland around it */
  Z = Math.max(w / 168, h / 112);
  var land = enhanced() && typeof Path2D !== "undefined" && mlKit();
  B = [p[0] - w / Z / 2 + (land ? 18 : 0), p[1] + (land ? 50 : 31) - h / Z, w / Z, h / Z];
  if (land) {
    S = csKit();
    mlKit().mapArt(cv, {
      box: B,
      cells: S.SMAP.map(function (q, n) {
        var x = Object.assign({}, S.SMAPC[n], { p: [q[0], q[1]], s: q[2], o: 0, cap: n ? 0 : 1, clean: n ? 0 : 1 });
        if (x.t === "h-frost") {
          x.t = "h-" + st;
          x.o = col;
        }
        return x;
      }),
      clear: [],
      builds: [],
    });
  } else {
    var g = c.createLinearGradient(0, 0, 0, cv.height);
    g.addColorStop(0, "#1b2733");
    g.addColorStop(1, col);
    c.fillStyle = g;
    c.fillRect(0, 0, cv.width, cv.height);
  }
  var P = clPic([form, st, col, 0].join("|"), CLBOX[form], function () {
      return clKit().castleArt(form, st, col);
    }),
    m = new Image(),
    q = CLZ[form] * 1.5,
    b = P.box;
  cv.__wait = 1;
  m.onload = function () {
    cv.__wait = 0;
    c.setTransform(cv.width / B[2], 0, 0, cv.height / B[3], (-B[0] * cv.width) / B[2], (-B[1] * cv.height) / B[3]);
    c.drawImage(m, p[0] + b[0] * q, p[1] + 20 - 42 * q + b[1] * q, b[2] * q, b[3] * q);
  };
  m.onerror = function () {
    cv.__wait = 0;
  };
  m.src = P.url;
}
/* ---- an explanation beside what is pointed at or tapped ---- */
function ovTip(e, t, d) {
  if (!d) return;
  e.tabIndex = 0;
  var on = function () {
      var b = OV && OV.tip;
      if (!b) return;
      b.textContent = "";
      b.appendChild(mk("b", t));
      b.appendChild(mk("span", d));
      b.hidden = false;
      var r = e.getBoundingClientRect(),
        w = b.offsetWidth,
        h = b.offsetHeight;
      b.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + "px";
      b.style.top = (r.top - h - 8 > 4 ? r.top - h - 8 : Math.min(innerHeight - h - 8, r.bottom + 8)) + "px";
      OV.at = e;
    },
    off = function () {
      if (OV && OV.at === e) ovTipOff();
    };
  e.addEventListener("pointerenter", function (v) {
    if (v.pointerType !== "touch") on();
  });
  e.addEventListener("pointerleave", function (v) {
    if (v.pointerType !== "touch") off();
  });
  e.addEventListener("focus", on);
  e.addEventListener("blur", off);
  e.addEventListener("click", on);
}
function ovTipOff() {
  if (!OV || !OV.tip) return;
  OV.tip.hidden = true;
  OV.at = null;
}
/* ---- one kingdom ---- */
function ovMine(k) {
  if (NET.spec) return false;
  if (NET.role === "guest") return NET.seat === k;
  if (G.intro.on) return k === 1;
  /* alone against bots; kingdoms that share this screen are all "you" */
  var P = actSeats().filter(function (q) {
    return !ovBot(q);
  });
  return P.length === 1 && P[0] === k;
}
function ovBot(k) {
  return (G.intro.bot && G.intro.bot[k]) || botLevel(k);
}
function ovCard(k, again) {
  var I = G.intro,
    c = mk("div", null, "ikc"),
    d = ovDeck(k),
    dk = lcOn() && d && !d.kind && dcKit().SKIN[d.id] ? d.id : "",
    o = { k: k, el: c, dk: dk, deck: d && !d.kind ? d.id : "", at: 0 },
    pic = (o.pic = document.createElement("canvas")),
    T = mk("div", null, "ikt"),
    bot = ovBot(k),
    cap = cells.filter(function (x) {
      return x.cap === k;
    })[0];
  c.setAttribute("data-k", k);
  c.setAttribute("data-dk", dk);
  c.style.setProperty("--kc", F[k].c);
  pic.className = "ikpic";
  pic.setAttribute("aria-hidden", "true");
  /* the big first letter of an Oath card is part of its drawing */
  var h = mk("b", "", "ikn");
  h.appendChild(mk("span", F[k].name.charAt(0), dk === "oath" ? "ik1" : ""));
  h.appendChild(document.createTextNode(F[k].name.slice(1)));
  c.appendChild(h);
  c.appendChild(pic);
  c.appendChild(T);
  T.appendChild(mk("span", bot ? "Bot · " + bot.charAt(0).toUpperCase() + bot.slice(1) : I.pl && I.pl[k] ? I.pl[k] : I.on ? "Open seat" : "Local player", "ikp"));
  if (cap) T.appendChild(mk("span", "👑 " + cap.name, "ikl"));
  var e = mk("div", null, "ikd"),
    t = G.noCards ? "Event cards are turned off" : d && !d.kind ? OVLINE[d.id] || "" : !d || d.kind === "none" ? "More Treasure cards instead" : "Cards from every deck";
  e.appendChild(mk("b", G.noCards ? "No cards" : d ? d.name : "No deck"));
  e.appendChild(mk("small", t));
  T.appendChild(e);
  ovTip(e, d ? d.name : "No deck", G.noCards ? "" : (d && d.tagline) || (!d || d.kind === "none" ? "Half of the hand space becomes Treasure hand space." : ""));
  if (again) {
    /* only what the Players card shows too; castles are left out where fog hides them */
    var n = cells.filter(function (x) {
        return ownC(x, k) && !x.sea;
      }).length,
      cs = G.units.filter(function (u) {
        return u.owner === k && !u.dead && (u.def === "castle" || u.def === "citadel") && !fogged(u.at);
      }).length,
      out = isOff(k);
    T.appendChild(mk("span", out ? "Out of the game" : n + " space" + (n === 1 ? "" : "s") + (fogOn() && !ovMine(k) ? "" : " · " + cs + " castle" + (cs === 1 ? "" : "s")), "iknow"));
    if (out) c.classList.add("ikout");
  }
  if (ovMine(k)) c.appendChild(mk("span", "You", "ikyou"));
  ovPrep(o);
  return o;
}
function ovPrep(o) {
  var p = (o.el.__lc = {}),
    Q = OV.wide ? 1.12 : 1.3;
  p.zq = Q;
  if (lcOn()) {
    o.el.classList.add("ovc");
    lcSkin(o.el, o.dk, 0);
    p.cn = F[o.k].name; /* its first letter is drawn big on an Oath card */
  } else o.el.classList.add("ovplain");
}
/* ---- entrance ---- */
function ovScene(o) {
  return !!(o.deck && dlsOk(o.deck));
}
/* the card as one picture, words and all, for the scene */
function ovShot(o, z) {
  var d = o.el,
    M = dcKit().SKM,
    p = d.__lc,
    q = p.zq,
    w = d.offsetWidth,
    h = d.offsetHeight,
    v = dcMk(Math.ceil((w / q + 2 * M) * z), Math.ceil((h / q + 2 * M) * z)),
    c = v.getContext("2d");
  if (p.b) c.drawImage(p.b, 0, 0, v.width, v.height);
  c.setTransform(z, 0, 0, z, M * z, M * z);
  if (!p.b) {
    c.beginPath();
    c.roundRect(0, 0, w / q, h / q, 6);
    c.fillStyle = "#15100a";
    c.fill();
    c.lineWidth = 2;
    c.strokeStyle = clCol(o.k);
    c.stroke();
  }
  c.drawImage(o.pic, o.pic.offsetLeft / q, o.pic.offsetTop / q, o.pic.offsetWidth / q, o.pic.offsetHeight / q);
  c.setTransform(z / q, 0, 0, z / q, M * z, M * z);
  d.__dc = { dk: "" };
  dcSay(d)(c, {});
  delete d.__dc;
  c.setTransform(1, 0, 0, 1, 0, 0);
  if (p.t) c.drawImage(p.t, 0, 0, v.width, v.height);
  return v;
}
function ovStart(o) {
  o.on = 1;
  if (!ovScene(o)) {
    o.el.classList.remove("ovwait");
    o.el.classList.add("ovpop");
    return;
  }
  var D = dcKit().DEAL[o.deck].draw,
    d = o.el,
    q = d.__lc.zq,
    z = OV.wide || mobOn() ? 1.25 : dlsZ(),
    w = d.offsetWidth,
    h = d.offsetHeight,
    K = Math.max(1, Math.min(3, z * q)),
    /* never wider than the page: what nobody sees is not painted */
    sd = OV.wide ? Math.min(OVZ.side, Math.round((innerWidth - w) / 2)) : OVZ.side,
    up = OV.wide ? 90 : OVZ.up,
    X = d.offsetLeft - sd,
    Y = d.offsetTop - up,
    B = [w + 2 * sd, h + up + (OV.wide ? 60 : OVZ.low)],
    cv = (o.cv = dcMk(Math.ceil(B[0] * z), Math.ceil(B[1] * z))),
    k = { x: (sd + w / 2) / q, y: (up + h / 2) / q, w: w / q, h: h / q, C: { n: "", p: "", t: "", b: [], col: (deckById(o.deck) || {}).color || "#888" }, key: K.toFixed(2), pic: ovShot(o, K) };
  cv.className = "ovcv";
  cv.style.cssText = "left:" + X + "px;top:" + Y + "px;width:" + B[0] + "px;height:" + B[1] + "px";
  d.parentNode.appendChild(cv);
  o.G = { k: [k], N: [0], d: 0, B: B[1] / q, E: (up - 12) / q, W: B[0] / q, own: k.C.col, v: 0, T: D.T || 1.5, K: z * q, bar: [B[0] / q - 60, B[1] / q - 12] };
  o.z = z * q;
  o.D = D;
  o.t0 = performance.now();
  if (sndOk("deck")) {
    var old = function () {
      ovOld(o.deck);
    };
    if (!hqPlay(o.deck, "draw", 0, { at: 0, vol: 0.55, late: 500, old: old })) old();
  }
  OV.scn.push(o);
  if (!OV.raf) OV.raf = requestAnimationFrame(ovTick);
}
/* the older sound of a deck, when the new one is not there */
function ovOld(dk) {
  try {
    sndDeckPlay(dk, "draw", 0, 1500);
  } catch (e) {}
}
function ovEnd(o) {
  if (o.cv) {
    o.cv.width = o.cv.height = 0;
    o.cv.remove();
  }
  o.cv = o.G = null;
  o.el.classList.remove("ovwait");
}
function ovTick(n) {
  if (!OV) return;
  OV.raf = 0;
  OV.scn = OV.scn.filter(function (o) {
    var t = (n - o.t0) / 1000,
      c = o.cv && o.cv.getContext("2d");
    if (!c) return false;
    if (t >= o.G.T) return void ovEnd(o);
    try {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, o.cv.width, o.cv.height);
      c.setTransform(o.z, 0, 0, o.z, 0, 0);
      c.globalAlpha = 1;
      c.lineCap = c.lineJoin = "round";
      o.D.fx(c, Math.max(0, t), o.G);
      return true;
    } catch (e) {
      console.error("overview " + o.deck, e);
      return void ovEnd(o);
    }
  });
  if (OV.scn.length) OV.raf = requestAnimationFrame(ovTick);
}
/* everything at once: a click, or nothing may move */
function ovAll() {
  if (!OV) return;
  OV.tm.forEach(clearTimeout);
  OV.tm = [];
  OV.scn.forEach(ovEnd);
  OV.scn = [];
  OV.L.forEach(function (o) {
    o.on = 1;
    o.el.classList.remove("ovwait");
  });
  OV.ov.classList.remove("ovrun");
}
/* pictures and cards are painted one per frame; then the entrance begins */
function ovPaint(i) {
  if (!OV) return;
  var o = OV.L[i];
  if (!o) {
    if (!OV.again && !OV.fast) ovRun();
    return;
  }
  try {
    if (lcOn()) lcFit(o.el);
    ovPic(o.pic, o.k, o.pic.offsetWidth || 180, o.pic.offsetHeight || 110);
  } catch (e) {
    OV.err = e;
    if (!window.__LOBFAST) console.error(e);
  }
  if (OV.again || reduceMo()) return ovPaint(i + 1);
  requestAnimationFrame(function () {
    ovPaint(i + 1);
  });
}
function ovRun() {
  var t = 120;
  OV.L.forEach(function (o) {
    OV.tm.push(
      setTimeout(function () {
        if (OV && !o.on) ovStart(o);
      }, t),
    );
    t += OVSTEP;
  });
  OV.tm.push(
    setTimeout(function () {
      if (OV) OV.ov.classList.remove("ovrun");
    }, t - OVSTEP + 900),
  );
}
/* ---- the rules below ---- */
function ovRules(P, again) {
  var I = G.intro,
    st = I.set || {},
    R = mk("section", null, "irules"),
    row,
    W = mk("div", null, "iwin");
  P.appendChild(R);
  R.appendChild(mk("h2", "How to win"));
  R.appendChild(W);
  var win = function (ic, t, d) {
    var e = mk("div", null, "iw"),
      p = mk("span", null, "iwp"),
      b = mk("div");
    p.innerHTML = OVI[ic] || OVI.w_cap;
    e.appendChild(p);
    b.appendChild(mk("b", t));
    b.appendChild(mk("span", d));
    e.appendChild(b);
    W.appendChild(e);
  };
  /* crOn() is not true yet while the game is being set up */
  if (crOn() || I.mode.t === "Corruption") {
    win("god", "Destroy the Waking God", "You win together when the god is destroyed.");
    win("lose", "Keep your capitals", "You lose when more than half of your capitals have fallen.");
  } else
    WSET.forEach(function (o) {
      if (!(st[o.k] !== undefined ? !!st[o.k] : !!o.def)) return;
      var n = o.n ? (st[o.n] !== undefined ? st[o.n] : o.v) : null;
      win(o.k, o.t + (n !== null ? (o.k === "w_dom" ? " " + n + "%" : " · " + n + " turns") : ""), o.d);
    });
  function blk(t) {
    row = mk("div", null, "irb");
    row.appendChild(mk("h3", t));
    row.u = mk("div", null, "irc");
    row.appendChild(row.u);
    more.appendChild(row);
  }
  function chip(ic, t, d, off) {
    var e = mk("span", null, "irch" + (off ? " off" : ""));
    if (ic) e.appendChild(typeof ic === "string" ? mk("i", ic) : ic);
    e.appendChild(mk("span", t));
    row.u.appendChild(e);
    ovTip(e, t, d);
  }
  var more = mk("div", null, "irg");
  R.appendChild(more);
  blk("Modifiers");
  LSET.forEach(function (o) {
    var v = st[o.k] !== undefined ? !!st[o.k] : o.def;
    if (v) chip(OVMOD[o.k] || "⚙️", o.t, o.d);
    else if (o.def) chip(OVMOD[o.k] || "⚙️", o.t + " off", o.d, 1);
  });
  if (!row.u.firstChild) chip("", "None");
  blk("Starting army");
  var A = st.army || {},
    me = seatKs().filter(ovMine)[0] || actSeats()[0];
  Object.keys(A).forEach(function (id) {
    var n = +A[id] || 0,
      d = def(id),
      f;
    if (!n || !d) return;
    f = enhanced() ? figOf({ id: 0, def: id, owner: me, at: -1, hp: d.hp }, me, id) : null;
    chip(f ? shPic({ d: d, kind: "u" }, f) : d.icon || "", n + "× " + d.name, (UROLE[id] && UROLE[id][0] + ".") || "Level " + d.lvl + ", " + d.hp + " HP, rolls " + d.dmg + ", moves " + d.move + ".");
  });
  if (!row.u.firstChild) chip("", "None");
  blk("Starting gold");
  chip("💰", (st.gold != null ? +st.gold : RULES.startGold) + " gold", "Every kingdom starts with this much gold.");
  if (st.elites !== false && +st.art > 0) chip("✨", st.art + " artifact" + (+st.art === 1 ? "" : "s"), "An elite costs 50g and 1 artifact.");
  if (I.mode.d && I.mode.t !== "Classic") R.appendChild(mk("p", I.mode.d, "imode"));
}
/* ---- the page ---- */
function ovShow(again) {
  if (!G || !G.intro) return;
  if (OV) ovGone();
  var I = G.intro,
    old = document.getElementById("intro"),
    ov = document.createElement("div"),
    P = mk("div", null, "ip"),
    still = again || reduceMo(),
    MT = { random: "Random", continent: "Continent", ring: "Inland sea", arch: "Archipelago", isle: "Island", twin: "Twin continents", spine: "Spine", cring: "Ring of isles", fjord: "Fjords", mirror: "Mirror" },
    MS = { s: "Small", m: "Medium", l: "Large" };
  if (old) old.remove();
  ov.id = "intro";
  ov.className = "ov" + (still ? "" : " ovrun");
  ov.setAttribute("role", "dialog");
  ov.setAttribute("aria-labelledby", "in-title");
  /* upright phones: wide, low cards below each other */
  OV = { ov: ov, L: [], scn: [], tm: [], raf: 0, again: !!again, tip: null, at: null, fast: !!still, wide: window.innerWidth < 560 };
  if (OV.wide) ov.classList.add("ovlow");
  if (deckScreen()) ovTable(ov);
  else introEmbers(ov);
  ov.appendChild(P);
  var h = mk("h1", again ? "The Shattered Realm" : "The Conquest begins");
  h.id = "in-title";
  P.appendChild(h);
  P.appendChild(mk("p", I.mode.t + " · " + (MS[I.ms] || "Medium") + " " + (MT[I.mt] || I.mt).toLowerCase() + " map" + (again ? " · Turn " + G.turn : ""), "sub"));
  var grid = mk("div", null, "ikg");
  P.appendChild(grid);
  actSeats()
    .concat(
      again
        ? seatKs().filter(function (k) {
            return isOff(k) && actSeats().indexOf(k) < 0 && ovPlayed(k);
          })
        : [],
    )
    .sort(function (a, b) {
      return a - b;
    })
    .forEach(function (k) {
      var o = ovCard(k, again);
      if (!still) o.el.classList.add("ovwait");
      OV.L.push(o);
      grid.appendChild(o.el);
    });
  grid.setAttribute("data-n", OV.L.length);
  ovRules(P, again);
  var go = mk("button", again ? "Back to the game" : "⚔️  Enter the realm", "big igo");
  go.type = "button";
  P.appendChild(go);
  var sk = mk("button", again ? "Close" : "Skip ›", "iskip");
  sk.type = "button";
  ov.appendChild(sk);
  OV.tip = mk("div", null, "ovtip");
  OV.tip.setAttribute("role", "status");
  OV.tip.hidden = true;
  ov.appendChild(OV.tip);
  var done = false;
  function close() {
    if (done) return;
    done = true;
    try {
      if (!again && typeof SNDUIM !== "undefined" && SNDUIM.enter && sndOk("ui")) SNDUIM.enter();
    } catch (e) {}
    document.removeEventListener("keydown", kd);
    ovGone();
    if (reduceMo()) return void ov.remove();
    ov.classList.add("out");
    setTimeout(function () {
      ov.remove();
    }, 450);
    if (!again)
      setTimeout(function () {
        try {
          if (!newMapOn()) polReveal();
          mkFlash(newMapOn() ? 250 : 1300);
        } catch (e) {}
      }, 120);
  }
  function kd(e) {
    if (e.key === "Escape" || (e.key === "Enter" && document.activeElement === go)) close();
  }
  document.addEventListener("keydown", kd);
  go.addEventListener("click", close);
  sk.addEventListener("click", close);
  ov.addEventListener("click", function (e) {
    if (done) return;
    if (OV && OV.at && !OV.at.contains(e.target)) ovTipOff();
    if (OV && !OV.fast && e.target !== go && e.target !== sk) {
      OV.fast = true;
      ovAll();
    }
  });
  document.body.appendChild(ov);
  document.body.classList.add("ovon");
  OV.close = close;
  if (still) ovPaint(0);
  else
    requestAnimationFrame(function () {
      ovPaint(0);
    });
  if (!still && OV.L.some(function (o) { return o.deck === "fate" && ovScene(o); }) && dcKit().warm) dcKit().warm();
  setTimeout(function () {
    try {
      go.focus({ preventScroll: true });
    } catch (e) {}
  }, 50);
}
/* the war table: planks, painted once, half size */
function ovTable(ov) {
  var c = dcMk(Math.ceil(innerWidth / 1.5), Math.ceil(innerHeight / 1.5)),
    x = c.getContext("2d"),
    w = innerWidth,
    h = innerHeight,
    g = x.createRadialGradient(w / 2, h * 0.4, h * 0.2, w / 2, h * 0.5, Math.max(w, h) * 0.75);
  c.className = "ovbg";
  x.scale(1 / 1.5, 1 / 1.5);
  x.lineCap = x.lineJoin = "round";
  dcKit().UI.neutral.mat(x, w, h);
  g.addColorStop(0, "rgba(26,16,8,.42)");
  g.addColorStop(1, "rgba(12,7,3,.86)");
  x.fillStyle = g;
  x.fillRect(0, 0, w, h);
  ov.appendChild(c);
  ov.classList.add("ovtable");
}
/* a kingdom that is out still belongs to this game */
function ovPlayed(k) {
  return !!(G.intro.pl && (G.intro.pl[k] || (G.intro.dk && G.intro.dk[k]))) && cells.some(function (c) { return c.cap === k; });
}
function ovGone() {
  if (!OV) return;
  OV.tm.forEach(clearTimeout);
  if (OV.raf) cancelAnimationFrame(OV.raf);
  OV.scn.forEach(ovEnd);
  OV = null;
  document.body.classList.remove("ovon");
}
window.addEventListener("resize", function () {
  if (!OV) return;
  if (!OV.fast) {
    OV.fast = true;
    ovAll();
  }
  ovTipOff();
  var w = window.innerWidth < 560;
  if (w !== OV.wide) {
    OV.wide = w;
    OV.ov.classList.toggle("ovlow", w);
    OV.L.forEach(function (o) {
      o.el.__lc.zq = w ? 1.12 : 1.3;
    });
  }
  clearTimeout(OV.rs);
  OV.rs = setTimeout(function () {
    if (OV)
      OV.L.forEach(function (o) {
        try {
          if (lcOn()) lcFit(o.el);
          ovPic(o.pic, o.k, o.pic.offsetWidth, o.pic.offsetHeight);
        } catch (e) {}
      });
  }, 150);
});
window.RealmOverview = { st: function () { return OV; }, line: OVLINE, all: ovAll, mod: OVMOD, icon: OVI };
