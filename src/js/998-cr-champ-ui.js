/* ===== Corruption, step 4: what a champion looks like and how it is played on the screen =====
   The window to pick a champion and the place of its return (#crchp), the line at the bottom of the map while it is away (#crchb),
   the tokens, the three scenes (rising, death, return) and their sounds. body.crplay = this screen plays a champion. */
var CRCHUI = { open: 0, seen: {}, t: 0, map: null };
/* ---- the token: the elite on a larger black disc with glowing cracks, a ring in the old colour of its player ---- */
function crChAt(n, d) {
  if (!crOn() || !G.cr.ch) return 0;
  return (
    G.cr.fallen.filter(function (k) {
      var u = crChUnit(k);
      return u && u.at === n && u.def === d;
    })[0] || 0
  );
}
function crChDisc(g, r, k) {
  el("circle", { r: r, fill: "#0c0714", stroke: F[k].c, "stroke-width": (r * 0.2).toFixed(1) }, g);
  el("circle", { r: (r * 1.13).toFixed(1), fill: "none", stroke: "#050208", "stroke-width": (r * 0.09).toFixed(1) }, g);
  var s = r / 12;
  el(
    "path",
    { d: "M-10-4l4 1.5 1.5 4M9-6l-3.5 2 .5 3.5M-5 9.5l2-3.5 3.5-.5M7 7.5l-2-3M-1-10.5l1.5 3", fill: "none", stroke: "#c47dff", "stroke-width": r > 20 ? 0.7 : 1.4, "stroke-linejoin": "round", "stroke-linecap": "round", transform: "scale(" + s.toFixed(2) + ")" },
    g,
  );
}
function crChTok(gi, e, x, y, r, k) {
  var R = r * 1.24,
    g = el("g", { transform: "translate(" + x + "," + y + ")", "pointer-events": "none" }, gi);
  el("circle", { cx: x, cy: y, r: R, fill: "#000", "fill-opacity": 0 }, gi);
  crChDisc(g, R, k);
  if (e.sl) el("circle", { r: R * 1.25, fill: "none", stroke: "#7fd1ff", "stroke-width": 2.4 }, g);
  var t = el("text", { x: 0, y: R * 0.38, "text-anchor": "middle", style: "font-size:" + (R * 1.08).toFixed(1) + "px;font-family:'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif" }, g);
  t.textContent = e.ic;
  var n = el("text", { x: 0, y: R + 8.5, "text-anchor": "middle", class: "crchn" }, g);
  n.textContent = F[k].name;
}
/* ---- picking and returning ---- */
function crChPopSeat() {
  if (!crOn() || UI.screen !== "game" || (G.win && G.win.over) || NET.spec) return 0;
  var me = crMe(),
    l = (NET.role === "guest" ? (me ? [me] : []) : crLocals()).filter(function (k) {
      return crCh(k) && (crCh(k).st === "pick" || crCh(k).st === "dead");
    });
  if (CRCHUI.open && l.indexOf(CRCHUI.open) >= 0) return CRCHUI.open;
  return (
    l.filter(function (k) {
      return CRCHUI.seen[k] !== crCh(k).back;
    })[0] || 0
  );
}
function crChPopClose(k) {
  if (k) CRCHUI.seen[k] = crCh(k) ? crCh(k).back : 0;
  CRCHUI.open = 0;
  var p = document.getElementById("crchp");
  if (p) p.remove();
}
function crChDo(k, it) {
  it.a = "crchamp";
  it.as = k;
  var e = perform(it);
  CRCHUI.err = typeof e === "string" ? e : "";
  render();
}
function crChPop() {
  var k = crChPopSeat(),
    p = document.getElementById("crchp");
  if (!k) {
    if (p) crChPopClose(0);
    return;
  }
  /* the scenes and battles that everyone is watching come first */
  if (!p && (MOM.cur || MOM.q.length || arBusy())) {
    clearTimeout(CRCHUI.t);
    CRCHUI.t = setTimeout(crChPop, 400);
    return;
  }
  var c = crCh(k),
    doors = c.st === "dead" ? crChDoors() : [],
    sig = JSON.stringify([k, c.st, c.id, c.at, c.back, G.turn, doors, CRCHUI.err, G.cr.fallen.map(function (q) { return crChSeat(q) ? crCh(q).id : ""; })]);
  if (p && p.dataset.sig === sig) return;
  CRCHUI.open = k;
  if (!p) {
    p = mk("div", null, "ov crpop2");
    p.id = "crchp";
    p.setAttribute("role", "dialog");
    p.setAttribute("aria-modal", "true");
    document.body.appendChild(p);
  }
  p.dataset.sig = sig;
  p.innerHTML = "";
  var rise = c.st === "pick",
    top = p.scrollTop,
    box = mk("div", null, "crpbox crchbox"),
    many = crLocals().length > 1 || actSeats().filter(localOK).length > 1,
    ttl = (many ? F[k].name + ": " : "") + (rise ? "Rise as a champion of the god" : "Your champion returns on turn " + c.back);
  p.setAttribute("aria-label", ttl);
  box.appendChild(mk("h2", ttl));
  box.appendChild(
    mk("p", rise ? "Your capital has fallen. Pick who you play from now on. It rises there at the start of turn " + c.back + ", and it corrupts each space it stands on in Conquest." : "Pick where it returns. You can also switch to another champion.", "hint2"),
  );
  var g = mk("div", null, "crchg");
  Object.keys(CRCHS).forEach(function (id) {
    var d = def(id),
      by = crChTaken(id, k);
    if (!d) return;
    var b = mk("button", null, "crchc" + (c.id === id ? " on" : ""));
    b.type = "button";
    b.disabled = !!by;
    b.dataset.id = id;
    b.setAttribute("aria-pressed", String(c.id === id));
    b.appendChild(mk("span", d.icon, "cri"));
    var x = mk("span");
    x.appendChild(mk("b", d.name));
    x.appendChild(mk("span", by ? "Taken by " + F[by].name + "." : CRCHS[id], "crpd"));
    x.appendChild(mk("small", crChStat(id)));
    b.appendChild(x);
    b.addEventListener("click", function () {
      crChDo(k, { id: id });
    });
    g.appendChild(b);
  });
  box.appendChild(g);
  if (doors.length) {
    var w = mk("div", null, "crchw");
    w.appendChild(mk("b", "Returns at"));
    [[-1, "🎯", "Closest to a capital"]]
      .concat(
        G.cr.hearts
          .filter(function (h) {
            return !h.dead;
          })
          .map(function (h) {
            return [h.at, crKd(h).ic, cells[h.at].name];
          }),
        crGod() ? [[crGod().at, "👁️", "The Waking God"]] : [],
      )
      .forEach(function (o) {
        var b = mk("button", o[1] + " " + o[2], c.at === o[0] ? "on" : "");
        b.type = "button";
        b.dataset.at = o[0];
        b.setAttribute("aria-pressed", String(c.at === o[0]));
        b.addEventListener("click", function () {
          crChDo(k, { at: o[0] });
        });
        w.appendChild(b);
      });
    box.appendChild(w);
  }
  if (CRCHUI.err) box.appendChild(mk("p", CRCHUI.err, "crcherr"));
  var ft = mk("div", null, "crchf"),
    ok = mk("button", c.id ? "Done" : "Decide later", c.id ? "big" : "");
  ok.type = "button";
  ok.className += " crchok";
  ok.addEventListener("click", function () {
    CRCHUI.err = "";
    crChPopClose(k);
    render();
  });
  ft.appendChild(ok);
  if (rise) {
    var wt = mk("button", "Just watch");
    wt.type = "button";
    wt.className = "crchwt";
    wt.addEventListener("click", function () {
      crChPopClose(k);
      crChDo(k, { watch: 1 });
    });
    ft.appendChild(wt);
  }
  box.appendChild(ft);
  if (!c.id) box.appendChild(mk("p", "If you don’t pick, the game picks one for you.", "hint2"));
  p.appendChild(box);
  p.scrollTop = top;
}
/* the line at the bottom of the map: what the champion waits for */
function crChLine() {
  var wrap = document.querySelector(".mapwrap"),
    b = document.getElementById("crchb"),
    k = acting === CRS ? crMe() : 0,
    c = k && crCh(k),
    t = "";
  if (c && UI.screen === "game" && !(G.win && G.win.over)) {
    var d = c.id && def(c.id);
    if (c.st === "pick" || c.st === "dead") t = (d ? d.icon + " " + d.name : "🖤 Your champion") + (c.st === "pick" ? " rises" : " returns") + " on turn " + c.back + (c.at >= 0 ? " at " + cells[c.at].name : "") + ". Change it";
    else if (multi() && !crChWaits(k)) t = "🖤 The team plays now. You move in the Move phase.";
  }
  if (!t || !wrap) {
    if (b) b.remove();
    return;
  }
  if (!b) {
    b = mk("button");
    b.id = "crchb";
    b.type = "button";
    b.addEventListener("click", function () {
      var q = crMe();
      if (!q || !crCh(q) || crCh(q).st === "on") return;
      CRCHUI.open = q;
      delete CRCHUI.seen[q];
      crChPop();
    });
    wrap.appendChild(b);
  }
  if (b.textContent !== t) b.textContent = t;
  b.disabled = c.st === "on";
}
/* a row under your points in the Players card: who has fallen, and what they play */
function crFallenSay(k) {
  var c = crCh(k);
  if (!c || c.st === "watch" || (c.st === "pick" && G.win && G.win.over)) return "Fallen on turn " + crFellOn(k);
  var d = c.id && def(c.id),
    n = d ? d.icon + " " + d.name : "a champion";
  if (c.st === "on") return "Plays " + n;
  return (c.st === "pick" ? "Rises as " : "Returns as ") + n + " on turn " + c.back;
}
(function () {
  var mv0 = movable;
  movable = function (u) {
    return mv0.apply(this, arguments) && crOwn(u);
  };
  var tc0 = tokClick;
  tokClick = function (at, o, did) {
    if (acting === CRS && o === CRS && crChAt(at, did) !== crMe() && !RTSEL) return select(at);
    return tc0.apply(this, arguments);
  };
  var td0 = tokDown;
  tokDown = function (ev, at, o, d) {
    if (acting === CRS && crChAt(at, d) !== crMe()) return;
    return td0.apply(this, arguments);
  };
  var pb0 = pickBar;
  pickBar = function (k) {
    /* the school of a corrupted Archmage */
    if (acting === CRS && crChSeat(crMe())) return pb0.call(this, crMe());
    return pb0.apply(this, arguments);
  };
  var am0 = archmages;
  archmages = function (k) {
    if (!k || !crChSeat(k)) return am0.apply(this, arguments);
    var u = crChUnit(k);
    return u && u.def === "archmage" && !u.cd ? [u] : [];
  };
  var nl0 = nextLabel;
  nextLabel = function () {
    var r = nl0.apply(this, arguments),
      b = document.getElementById("nextph"),
      k = acting === CRS && multi() ? crMe() : 0;
    if (!b) return r;
    if (k && !crChWaits(k) && !crGpWaits(k)) {
      b.textContent = "The team is playing";
      b.disabled = true;
      b.dataset.crw = 1;
    } else if (b.dataset.crw) {
      b.disabled = false;
      delete b.dataset.crw;
    }
    return r;
  };
  /* side 9 has no hand, no gold and nothing to buy */
  var rh0 = renderHand,
    hb0 = renderHandBar,
    rb0 = renderBuy;
  renderHand = function () {
    return acting === CRS ? undefined : rh0.apply(this, arguments);
  };
  renderHandBar = function () {
    return acting === CRS ? undefined : hb0.apply(this, arguments);
  };
  renderBuy = function () {
    return acting === CRS ? undefined : rb0.apply(this, arguments);
  };
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      document.body.classList.toggle("crplay", !!(crOn() && acting === CRS && crMe()));
      document.body.classList.toggle("crgodp", crGpMe());
      /* a hand that a teammate left open on this phone */
      if (acting === CRS && document.body.classList.contains("mobhandopen")) mobHandOpen(false);
      crChPop();
      crChLine();
    } catch (e) {}
    return r;
  };
})();
/* ---- the scenes ---- */
function crChMoment(e) {
  if (momHas("ch" + e.k + e.s)) return;
  momAdd({
    key: "ch" + e.k + e.s,
    pri: 1,
    catch: "map",
    box: function () {
      return camBoxAt(e.at[0]);
    },
    run: function (M) {
      return crChScene(M, e);
    },
  });
}
function crChScene(M, e) {
  var n = e.at[0],
    d = def(e.id),
    k = e.ch,
    kind = e.k,
    end = M.still ? 2200 : kind === "chrise" ? 4300 : kind === "chdie" ? 3000 : 2500,
    P = momPt(n),
    S = momSvg(),
    lv = fxLevel(),
    s = Math.min(P.w, P.h) * (kind === "chrise" ? 0.0056 : 0.0046),
    nm = crChName(k),
    say = function () {
      momSay(nm, kind === "chrise" ? "The god has a new champion" : kind === "chdie" ? "Defeated. Returns on turn " + e.back : "Has returned", kind === "chdie" ? "#ffe9a8" : "#c79aff", M.still ? end : end - 700, "cap");
    };
  crSound(kind);
  crHideTok(M, '[data-tok^="' + n + "|" + CRS + "|" + e.id + '"]');
  var nt = el("rect", { x: 0, y: 0, width: P.w, height: P.h, fill: "#07040c", opacity: kind === "chrise" ? 0.6 : 0.4 }, S),
    R = crSceneAt(S, P, s),
    rt = kind === "chdie" ? null : crRoots(lv > 1 ? (kind === "chrise" ? 13 : 8) : 6, 10, kind === "chrise" ? 92 : 60, n + k),
    rs = rt
      ? [
          el("path", { d: rt, fill: "none", stroke: "#120a1c", "stroke-width": 7, "stroke-linecap": "round" }, R),
          el("path", { d: rt, fill: "none", stroke: "#8f45e6", "stroke-width": 1.6, "stroke-linecap": "round" }, R),
        ]
      : [],
    B = el("g", {}, R);
  crChDisc(B, 25, k);
  var ic = el("text", { x: 0, y: 9.5, "text-anchor": "middle", style: "font-size:27px;font-family:'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif" }, B);
  ic.textContent = d ? d.icon : "🖤";
  if (M.still) {
    say();
    if (kind === "chdie") B.setAttribute("opacity", 0.45);
    return end;
  }
  momAnim(nt, [{ opacity: 0 }, { opacity: kind === "chrise" ? 0.6 : 0.4, offset: 0.12 }, { opacity: kind === "chrise" ? 0.6 : 0.4, offset: 0.85 }, { opacity: 0 }], { duration: end });
  if (kind === "chdie") {
    momAt(250, say);
    momAnim(B, [{ transform: "scale(1)" }, { transform: "translate(-2px,0) scale(1.06)", offset: 0.35 }, { transform: "translate(2px,1px) scale(1.04)", offset: 0.65 }, { transform: "scale(1.16)" }], { duration: 850, easing: "ease-in" });
    momAt(850, function () {
      B.setAttribute("opacity", 0);
      momShake(5, 380);
    });
    for (var i = 0, N = lv > 1 ? 14 : lv ? 7 : 0; i < N; i++) {
      var a = (i / N) * 6.283,
        q = 14 + (i % 3) * 5,
        sh = el("path", { d: "M-5 4L0-8L6 2L1 7Z", fill: i % 3 ? "#0c0714" : "#6d38b8", stroke: i % 3 ? "#8f45e6" : "none", "stroke-width": 0.8, opacity: 0 }, R);
      momAnim(sh, [{ opacity: 1, transform: "translate(" + (Math.cos(a) * q).toFixed(0) + "px," + (Math.sin(a) * q).toFixed(0) + "px)" }, { opacity: 0, transform: "translate(" + (Math.cos(a) * 82).toFixed(0) + "px," + (Math.sin(a) * 60 + 26).toFixed(0) + "px) rotate(" + (i % 2 ? 300 : -260) + "deg)" }], { duration: 1050, delay: 850, easing: "cubic-bezier(.1,.6,.4,1)", fill: "none" });
    }
    var rr = el("circle", { r: 60, fill: "none", stroke: "#c79aff", "stroke-width": 4, opacity: 0 }, R);
    momAnim(rr, [{ opacity: 0.9, transform: "scale(.2)" }, { opacity: 0, transform: "scale(1.3)" }], { duration: 800, delay: 850, easing: "ease-out", fill: "none" });
    return end;
  }
  var t0 = kind === "chrise" ? 900 : 350,
    dur = kind === "chrise" ? 1300 : 750;
  rs.forEach(function (r, i) {
    momAnim(r, [{ opacity: 0, transform: "scale(.05)" }, { opacity: 1, transform: "scale(1)", offset: 0.5 }, { opacity: 1, transform: "scale(1)", offset: 0.75 }, { opacity: 0, transform: "scale(.7)" }], { duration: end - 500, delay: 120 + i * 80, easing: "cubic-bezier(.2,.6,.3,1)" });
  });
  momAnim(B, [{ opacity: 0, transform: "translate(0,34px) scale(.35,.1)" }, { opacity: 1, transform: "translate(0,14px) scale(.8,.7)", offset: 0.5 }, { opacity: 1, transform: "translate(0,-5px) scale(1.12)", offset: 0.85 }, { opacity: 1, transform: "translate(0,0) scale(1)" }], { duration: dur, delay: t0, easing: "ease-out" });
  momAt(t0 + dur * 0.85, function () {
    momShake(kind === "chrise" ? 7 : 3, 450);
    var r = el("circle", { r: 62, fill: "none", stroke: "#c79aff", "stroke-width": 5 }, R);
    momAnim(r, [{ opacity: 0.95, transform: "scale(.35)" }, { opacity: 0, transform: "scale(1.5)" }], { duration: 900, easing: "ease-out" });
  });
  momAt(kind === "chrise" ? 1000 : 300, say);
  return end;
}
/* ---- the sounds ---- */
CRSND.chrise = function () {
  crGroan(0, 60, 150, 1500, 0.1);
  for (var i = 0; i < 6; i++) sndNoise({ at: 120 + i * 130, dur: 110, type: "bandpass", f0: 620 + ((i * 310) % 420), f1: 220, q: 2, gain: 0.05, atk: 0.003 });
  crThud(1950, 40, 0.24, 650);
  [147, 175, 220].forEach(function (f) {
    sndTone({ at: 1950, dur: 1300, type: "sawtooth", f0: f, f1: f, gain: 0.018, atk: 0.04, wet: 0.35 });
  });
};
CRSND.chback = function () {
  crGroan(0, 80, 150, 700, 0.08);
  crThud(950, 46, 0.18, 420);
};
CRSND.chdie = function () {
  crGroan(0, 170, 60, 850, 0.09);
  crThud(850, 52, 0.18, 380);
  for (var i = 0; i < 6; i++) sndNoise({ at: 850 + i * 55, dur: 90, type: "highpass", f0: 2600 - i * 220, f1: 1300, q: 1.2, gain: 0.04, atk: 0.001 });
};
window.RealmChamp = { ui: CRCHUI, list: CRCHS, me: crMe, seat: crCh, unit: crChUnit, keep: crChKeep, turn: crChTurn, play: crChPlay, here: crChHere, waits: crChWaits, pop: crChPop, need: function (b) { return rwNeed(b); }, ways: function (b, k) { return retreatOptions(b, k); }, get loc() { return CRLOC; } };
