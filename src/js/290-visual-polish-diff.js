/* ===== Visual polish: diff-driven flourishes (all skipped under reduced motion) ===== */
var POL = {
  cells: null,
  own: null,
  reg: null,
  gold: null,
  ph: null,
  turn: null,
  over: null,
  ids: null,
  cards: {},
  log: null,
  sel: -1,
};
function polOn() {
  return !reduceMo() && !SIMQUIET && typeof document !== "undefined" && !!document.body && !!document.body.animate;
}
function polLayer() {
  var svg = document.getElementById("map");
  if (!svg) return null;
  var g = document.getElementById("pfx");
  if (!g || g.parentNode !== svg) {
    g = el("g", { id: "pfx", "pointer-events": "none" }, svg);
  }
  if (tokG && tokG.parentNode === svg && g.nextSibling !== tokG) svg.insertBefore(g, tokG);
  return g;
}
function polKill(n, ms) {
  setTimeout(function () {
    if (n && n.parentNode) n.parentNode.removeChild(n);
  }, ms);
}
function polRipple(n, col, dl) {
  var L = polLayer(),
    c = cells[n];
  if (!L || !c) return;
  var f = el("path", { d: c.d, fill: col, opacity: 0 }, L),
    r = el("circle", { cx: c.p[0], cy: c.p[1], r: 6, fill: "none", stroke: col, "stroke-width": 4, opacity: 0 }, L);
  f.animate([{ opacity: 0 }, { opacity: 0.6, offset: 0.25 }, { opacity: 0 }], {
    duration: 1000,
    delay: dl,
    easing: "ease-out",
    fill: "both",
  });
  r.animate(
    [
      { opacity: 0, r: 6 },
      { opacity: 0.95, offset: 0.15 },
      { opacity: 0, r: 70 },
    ],
    { duration: 950, delay: dl, easing: "cubic-bezier(.2,.7,.3,1)", fill: "both" },
  );
  r.animate([{ strokeWidth: 5 }, { strokeWidth: 1 }], { duration: 950, delay: dl, fill: "both" });
  polKill(f, 1100 + dl);
  polKill(r, 1100 + dl);
}
function polPing(n) {
  var L = polLayer(),
    c = cells[n];
  if (!L || !c) return;
  var p = el(
    "path",
    { d: c.bd || c.d, fill: "none", stroke: "#ffe7a8", "stroke-width": 3, opacity: 0, "stroke-linejoin": "round" },
    L,
  );
  p.animate(
    [
      { opacity: 0.95, strokeWidth: 3 },
      { opacity: 0, strokeWidth: 14 },
    ],
    { duration: 520, easing: "ease-out", fill: "both" },
  );
  polKill(p, 600);
}
function polBanner(title, sub) {
  var w = document.querySelector(".mapwrap");
  if (!w) return;
  var o = document.getElementById("phban");
  if (o) o.remove();
  var b = document.createElement("div");
  b.id = "phban";
  b.setAttribute("aria-hidden", "true");
  var t = document.createElement("b");
  t.textContent = title;
  b.appendChild(t);
  if (sub) {
    /* "Turn 3 · Plan": the turn stays small, the step becomes a big gold chip */
    var pr = String(sub).split(" \u00b7 "),
      s = document.createElement("small");
    s.textContent = pr[0];
    b.appendChild(s);
    if (pr[1]) {
      var ch = document.createElement("span");
      ch.className = "phchip";
      ch.textContent = pr[1];
      b.appendChild(ch);
    }
  }
  w.appendChild(b);
  polKill(b, 1900);
}
function polFloat(elm, txt, good) {
  if (!elm) return;
  var r = elm.getBoundingClientRect();
  if (!r.width) return;
  var f = document.createElement("span");
  f.className = "polfloat " + (good ? "up" : "dn");
  f.textContent = txt;
  f.style.left = r.left + r.width / 2 + "px";
  f.style.top = r.top + "px";
  document.body.appendChild(f);
  polKill(f, 1300);
}
function polTween(k, a, b) {
  if (
    G &&
    G.cfx &&
    G.cfx.cid === "fate-expedite-profit" &&
    G.cfx.k === k &&
    G.cfx.t !== POL.cfx &&
    !reduceMo() &&
    b > a
  )
    return goldGlitch(k, a, b);
  var t0 = performance.now(),
    seats = actSeats(),
    i = seats.indexOf(k);
  (function st(now) {
    var p = Math.min(1, (now - t0) / 600),
      e = 1 - Math.pow(1 - p, 3),
      v = Math.round(a + (b - a) * e);
    var ch = document.querySelectorAll("#hud .chip2")[i];
    if (ch) {
      var tn = ch.childNodes[1];
      if (tn && tn.nodeType === 3 && /g$/.test(tn.data)) tn.data = v + "g";
    }
    if (p < 1) requestAnimationFrame(st);
  })(t0);
}
function goldGlitch(k, a, b) {
  var i = actSeats().indexOf(k),
    ch = document.querySelectorAll("#hud .chip2")[i];
  if (!ch) return;
  var tn = ch.childNodes[1];
  if (!(tn && tn.nodeType === 3)) return;
  var len = String(a).length,
    n = 0;
  tn.data = a + "g";
  ch.classList.add("gglt");
  try {
    ch.animate(stepK(CFGLK), { duration: 1100, easing: "linear" });
  } catch (e) {}
  var iv = setInterval(function () {
    var t = ch.childNodes[1];
    if (++n > 16) {
      clearInterval(iv);
      if (t && t.nodeType === 3) t.data = b + "g";
      ch.classList.remove("gglt");
      try {
        ch.animate(
          [
            { transform: "scale(1.25)", filter: "brightness(1.8)" },
            { transform: "none", filter: "none" },
          ],
          { duration: 500, easing: "ease-out" },
        );
      } catch (e) {}
      return;
    }
    var s = "";
    for (var j = 0; j < len + (n > 8 ? 1 : 0); j++) s += Math.floor(Math.random() * 10);
    if (t && t.nodeType === 3) t.data = (n % 5 === 0 ? a : s) + "g";
  }, 65);
}
function polReveal() {
  var svg = document.getElementById("map");
  if (!svg) return;
  var cx = W / 2,
    cy = H / 2,
    md = Math.sqrt(cx * cx + cy * cy);
  cells.forEach(function (c) {
    if (!c.g || !c.g.animate) return;
    var dx = c.p[0] - cx,
      dy = c.p[1] - cy,
      d = Math.sqrt(dx * dx + dy * dy) / md,
      dl = d * 650 + Math.random() * 120;
    c.g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: dl, easing: "ease-out", fill: "backwards" });
  });
  if (tokG && tokG.animate)
    tokG.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 750, fill: "backwards" });
  var ov = document.getElementById("over");
  if (ov && ov.animate) ov.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 700, fill: "backwards" });
}
function polWin(w, why) {
  var o = document.getElementById("polwin");
  if (o) o.remove();
  o = document.createElement("div");
  o.id = "polwin";
  o.setAttribute("role", "status");
  var col = w && F[w] ? F[w].c : "#ffd877",
    box = document.createElement("div");
  box.className = "pwbox";
  box.style.borderColor = col;
  var cr = document.createElement("div");
  cr.className = "pwcr";
  cr.textContent = "👑";
  box.appendChild(cr);
  var h = document.createElement("h2");
  var ov9 = (G && G.win && G.win.over) || {},
    mut = ov9.kind === "ally";
  var gx9 = ov9.kind === "cr" && crGodEnd(!!ov9.cr);
  h.textContent = gx9 ? gx9.t : ov9.kind === "cr" ? (ov9.cr ? "The god is dead!" : "The corruption wins") : mut ? "Mutual victory!" : w && F[w] ? F[w].name + " wins!" : "The war is over";
  h.style.color = col;
  box.appendChild(h);
  var p = document.createElement("p");
  p.textContent = why || "";
  box.appendChild(p);
  if (G && !G.sandbox) {
    var fin = document.createElement("div");
    fin.className = "pwtime";
    fin.textContent = "Finished on turn " + G.turn + (G.pt ? " \u00b7 " + clockText(G.pt) : "");
    box.appendChild(fin);
  }
  /* the final standings */
  if (crOn()) crTable(box);
  else try {
    var rk = winRank(),
      tb = document.createElement("table");
    tb.className = "pwrank";
    var hr = document.createElement("tr");
    [crOn() ? "" : "#", "Kingdom"].concat(
      rk.cols.length ? rk.cols.map(function (q) {
        return { cap: "Capitals", dom: "Land", koth: "Hill turns", race: "Boss points", turn: "Spaces \u00b7 gold" }[q];
      }) : ["Spaces", "Gold"],
    ).forEach(function (t) {
      var th = document.createElement("th");
      th.textContent = t;
      hr.appendChild(th);
    });
    tb.appendChild(hr);
    rk.rows.forEach(function (r) {
      var tr = document.createElement("tr"),
        cells2 = [String(r.rank), (r.k === w ? "\ud83d\udc51 " : "") + F[r.k].name];
      if (rk.cols.length)
        rk.cols.forEach(function (q) {
          cells2.push(
            q === "cap"
              ? r.s.cap + "/" + rk.caps
              : q === "dom"
                ? r.s.dom + "/" + r.s.domT + " (" + Math.floor((r.s.dom * 100) / Math.max(1, r.s.domT)) + "%)"
                : q === "koth"
                  ? r.s.koth + "/" + rk.m.koth
                  : q === "race"
                  ? String(r.s.race)
                  : pts(r.s.sp) + " \u00b7 " + r.s.gold + "g",
          );
        });
      else cells2.push(pts(r.s.sp), r.s.gold + "g");
      cells2.forEach(function (t, i) {
        var td = document.createElement("td");
        td.textContent = t;
        if (i === 1) td.style.color = F[r.k].c;
        tr.appendChild(td);
      });
      if (r.k === w) tr.className = "pwwin";
      tb.appendChild(tr);
    });
    box.appendChild(tb);
  } catch (e) {}
  var br = document.createElement("div");
  br.className = "pwbtns";
  var bm = document.createElement("button");
  bm.type = "button";
  bm.className = "pri";
  bm.textContent = "Return to menu";
  bm.addEventListener("click", function () {
    try {
      save();
    } catch (e) {}
    var wr = document.getElementById("winres");
    if (wr) wr.remove();
    o.remove();
    if (NET.role === "host" || NET.role === "guest") {
      try {
        leaveNet();
      } catch (e) {}
    }
    showScreen("menu");
  });
  var bv = document.createElement("button");
  bv.type = "button";
  bv.textContent = "View the map";
  bv.addEventListener("click", function () {
    o.hidden = true;
    var wr = document.getElementById("winres");
    if (!wr) {
      wr = document.createElement("button");
      wr.id = "winres";
      wr.type = "button";
      wr.textContent = "\ud83c\udfc6 Results";
      wr.addEventListener("click", function () {
        o.hidden = false;
        wr.hidden = true;
      });
      document.body.appendChild(wr);
    }
    wr.hidden = false;
  });
  br.appendChild(bm);
  br.appendChild(bv);
  box.appendChild(br);
  o.appendChild(box);
  var cols = [col, "#ffd877", "#fff3c4", "#e8c06a", col];
  for (var i = 0; i < (reduceMo() || ov9.cr === 0 ? 0 : 90); i++) {
    var c = document.createElement("i");
    c.className = "pwc";
    c.style.left = Math.random() * 100 + "%";
    c.style.background = cols[i % cols.length];
    c.style.setProperty("--dx", (Math.random() - 0.5) * 160 + "px");
    c.style.setProperty("--rot", Math.random() * 900 - 450 + "deg");
    c.style.animationDuration = 2.4 + Math.random() * 2.2 + "s";
    c.style.animationDelay = Math.random() * 1.2 + "s";
    if (i % 3 === 0) {
      c.style.width = "6px";
      c.style.height = "6px";
      c.style.borderRadius = "50%";
    }
    o.appendChild(c);
  }
  document.body.appendChild(o);
}
function polRender() {
  if (!G || SIMQUIET) return;
  try {
    var mc = F[acting] && F[acting].c;
    if (mc && document.documentElement.style.getPropertyValue("--me") !== mc) {
      var R0 = document.documentElement.style;
      R0.setProperty("--me", mc);
      var hx = mc.replace("#", ""),
        lum =
          hx.length === 6
            ? (0.2126 * parseInt(hx.slice(0, 2), 16) +
                0.7152 * parseInt(hx.slice(2, 4), 16) +
                0.0722 * parseInt(hx.slice(4, 6), 16)) /
              255
            : 0.6;
      R0.setProperty("--me-ink", lum > 0.55 ? "#14100a" : "#fff8ea");
      R0.setProperty(
        "--me-txt",
        lum < 0.3 ? "color-mix(in srgb," + mc + " 45%,#f3e6c0)" : "color-mix(in srgb," + mc + " 70%,#fff4dc)",
      );
    }
    document.body.classList.toggle("kc", UI && UI.screen === "game");
  } catch (e) {}
  var on = polOn();
  var fresh = POL.cells !== cells;
  if (fresh) {
    POL.cells = cells;
    POL.cast = null;
    POL.own = null;
    POL.reg = null;
    POL.gold = null;
    POL.ph = null;
    POL.over = null;
    POL.ids = null;
    POL.cards = {};
    POL.log = null;
    POL.sel = -1;
    if (
      on &&
      G.ph === 0 &&
      (G.turn || 1) <= 1 &&
      !G.sandbox &&
      UI &&
      UI.screen === "game" &&
      !(G.intro && !INTRO.seen[G.intro.id])
    )
      setTimeout(polReveal, 0);
  }
  if (
    G.intro &&
    G.ph === 0 &&
    !G.sandbox &&
    UI &&
    UI.screen === "game" &&
    INTRO.live &&
    !INTRO.seen[G.intro.id] &&
    (function () {
      var m = document.getElementById("menu"),
        l = document.getElementById("lobby");
      return (!m || m.hidden) && (!l || l.hidden);
    })()
  ) {
    INTRO.seen[G.intro.id] = 1;
    if (!document.getElementById("intro")) showIntro(false);
  }
  var own = cells.map(function (c) {
    return c.owner + "/" + (c.own2 || 0);
  });
  if (POL.own) {
    var ch = [],
      cdl = {};
    own.forEach(function (v, n) {
      if (v !== POL.own[n]) ch.push(n);
    });
    /* a kingdom that goes out gives up all its spaces at once: its own scene shows that (998-knocked-out) */
    if (ch.length && ch.length <= 40 && !(G.fx && G.fx.outs > MOM.look.outs)) {
      ch.forEach(function (n, i) {
        cdl[n] = on ? Math.min(i, 12) * 70 : 0;
        if (fogged(n) || !on) return;
        var o = cells[n].owner;
        polRipple(n, o && F[o] ? F[o].c : "#cbb98a", cdl[n]);
      });
      /* a captured space that completes a region: the glow goes on around its border (998-region-done) */
      if (UI && UI.screen === "game" && !SIMQUIET) rgnCaptured(ch, POL.own, cdl, on);
    }
  }
  POL.own = own;
  var rg = regs.map(function (g, r) {
    return g.tx ? holder(r) : 0;
  });
  if (POL.reg && on)
    rg.forEach(function (h, r) {
      if (h && h !== POL.reg[r]) {
        var tx = regs[r].tx;
        if (tx && tx.animate) {
          tx.style.transformBox = "fill-box";
          tx.style.transformOrigin = "center";
          tx.animate([{ transform: "scale(1)" }, { transform: "scale(1.9)", offset: 0.3 }, { transform: "scale(1)" }], {
            duration: 900,
            easing: "cubic-bezier(.3,1.6,.5,1)",
          });
        }
      }
    });
  POL.reg = rg;
  var gd = (G.gold || []).slice(),
    paid = coinIncome();
  if (POL.gold && on && !G.sandbox) {
    actSeats().forEach(function (k, i) {
      var a = POL.gold[k],
        b = gd[k];
      if (a === undefined || b === undefined || a === b) return;
      var chip = document.querySelectorAll("#hud .chip2")[i];
      if (chip) {
        /* income: coins fly to the counter (998-coins) */
        if (paid && k === acting && ctl(k) && coinFly(k, a, b)) return;
        chip.classList.remove("polbump");
        void chip.offsetWidth;
        chip.classList.add("polbump");
        polFloat(chip, (b > a ? "+" : "−") + Math.abs(b - a) + "g", b > a);
        polTween(k, a, b);
      }
    });
  }
  POL.gold = gd;
  var pk = G.ph + "|" + G.turn;
  if (POL.ph !== null && POL.ph !== pk && on && !sbFree() && !(G.win && G.win.over)) {
    var nm = PH[G.ph] || "",
      ico = { Draw: "🂠", Move: "🐎", Combat: "⚔️", Conquest: "🚩", Recruit: "🏰", Income: "💰" }[nm] || "";
    /* the step inside the phase (Move: Plan or Go, Combat: Plan or Strike) is set a moment after the phase changes, so look it up then */
    setTimeout(function () {
      try {
        if (!G || PH[G.ph] !== nm) return;
        var sub =
          nm === "Move" && G.ms ? (G.ms === "prep" ? "Plan" : "Go") : nm === "Combat" && G.cs ? (G.cs === "prep" ? "Plan" : "Strike") : "";
        polBanner((ico ? ico + "  " : "") + nm + " phase", "Turn " + G.turn + (sub ? " \u00b7 " + sub : ""));
      } catch (e) {}
    }, 0);
    var po = document.querySelector("#phases .ph.on");
    if (po) {
      po.classList.add("polpop");
    }
  }
  POL.ph = pk;
  var ov = !!(G.win && G.win.over);
  /* the end scene plays first and then calls polWin (998-end-scene) */
  if (POL.over === false && ov && document.body.animate) endStart();
  POL.over = ov;
  try {
    watchCastles();
  } catch (e) {}
  try {
    watchTraps();
  } catch (e) {}
  var cft = G.cfx ? G.cfx.t : "";
  if (POL.cfx !== undefined && cft && cft !== POL.cfx && on) {
    try {
      mapFx(G.cfx);
    } catch (e) {}
    try {
      cardSpecial(G.cfx);
    } catch (e) {}
    try {
      if (!reduceMo()) greedSpecial(G.cfx);
    } catch (e) {}
    try {
      greedSpecial2(G.cfx);
    } catch (e) {}
    try {
      natureSpecial(G.cfx);
    } catch (e) {}
    try {
      mfsSpecial(G.cfx);
    } catch (e) {}
    try {
      cutIn(G.cfx);
    } catch (e) {}
  }
  POL.cfx = cft;
  var lg = logs[0] || "";
  if (POL.log !== null && lg && lg !== POL.log && on) {
    var li = document.querySelector("#log li");
    if (li) li.classList.add("polnew");
  }
  POL.log = lg;
  if (on && sel >= 0 && sel !== POL.sel) polPing(sel);
  POL.sel = sel;
  /* looking through the discards or the deck draws nothing */
  if (PILEV !== "hand") return;
  var seen = POL.cards[acting],
    now = {},
    cnt = {},
    nNew = 0,
    tnow = performance.now();
  POL.fly = POL.fly || {};
  Array.prototype.forEach.call(document.querySelectorAll("#handbar .hcard"), function (d, i) {
    var b = d.querySelector("b"),
      nm = (d.classList.contains("tre") ? "T:" : d.classList.contains("trp") ? "P:" : "C:") + (b ? b.textContent : "?");
    cnt[nm] = (cnt[nm] || 0) + 1;
    var k = acting + "|" + nm + "#" + cnt[nm];
    now[k] = 1;
    if (seen && !seen[k] && on) {
      POL.fly[k] = { t0: tnow, dl: (hcOn() ? 500 : 0) + nNew * 280 };
      nNew++;
    }
    var fl = POL.fly[k];
    if (fl && on && d.animate) {
      var el2 = tnow - fl.t0;
      if (el2 > fl.dl + 1900) {
        delete POL.fly[k];
        return;
      }
      var dk = d.classList.contains("tre") ? "treasure" : d.dataset.deck || "";
      var first = !fl.shown;
      fl.shown = 1;
      POL.el = POL.el || {};
      POL.el[k] = d;
      DCK = k;
      drawCardAnim(d, dk, fl.dl, el2, first);
      DCK = null;
      if (first && typeof sndDraw === "function") {
        try {
          sndDraw(dk, Math.max(0, fl.dl - el2));
        } catch (e) {}
      }
    }
  });
  POL.cards[acting] = now;
}
function polTok() {
  if (!G || !tokG) return;
  var ids = {},
    nu = [];
  G.units.forEach(function (u) {
    if (u.dead || hidU(u)) return;
    ids[u.id] = 1;
    if (POL.ids && !POL.ids[u.id]) nu.push(u);
  });
  var first = !POL.ids;
  POL.ids = ids;
  if (first || !nu.length || !polOn()) return;
  var ks = {},
    pcf = G.cfx && (POOLC[G.cfx.cid] || G.cfx.spawn) && G.cfx.t !== POL.cfx ? G.cfx : null;
  nu.forEach(function (u) {
    if (pcf && pcf.at.indexOf(u.at) >= 0 && (!pcf.k || u.owner === pcf.k)) return;
    ks[u.at + "|" + u.owner + "|" + u.def] = 1;
  });
  Object.keys(ks).forEach(function (k, i) {
    var t = tokG.querySelector('[data-tok="' + k + '"]');
    if (!t || !t.animate) return;
    t.animate([{ scale: "0.2", opacity: 0 }, { scale: "1.25", opacity: 1, offset: 0.6 }, { scale: "1" }], {
      duration: 480,
      delay: i * 40,
      easing: "ease-out",
      fill: "backwards",
    });
    var L = polLayer(),
      x = +t.getAttribute("data-x"),
      y = +t.getAttribute("data-y");
    if (L && isFinite(x)) {
      var r = el("circle", { cx: x, cy: y, r: 10, fill: "none", stroke: "#ffe7a8", "stroke-width": 2 }, L);
      r.animate(
        [
          { opacity: 0.9, r: 10 },
          { opacity: 0, r: 34 },
        ],
        { duration: 600, delay: i * 40, easing: "ease-out", fill: "both" },
      );
      polKill(r, 700 + i * 40);
    }
  });
}
var _polR = render;
render = function () {
  _polR.apply(this, arguments);
  try {
    polRender();
  } catch (e) {}
};
var _polT = drawTokens;
drawTokens = function () {
  _polT.apply(this, arguments);
  try {
    unrMark();
  } catch (e) {}
  try {
    tglMark();
  } catch (e) {}
  try {
    polTok();
  } catch (e) {}
};
function unrMark() {
  if (!G || !tokG) return;
  G.units.forEach(function (u) {
    if (!hasSt(u,"Unravelled") || u.dead || hidU(u)) return;
    var t = tokG.querySelector('[data-tok="' + u.at + "|" + u.owner + "|" + u.def + '"]');
    if (t) t.classList.add("unrv");
  });
}
function glitchBurst(L, x, y, dl) {
  var g = mfx(L, "g", {});
  var cols = ["rgba(255,0,200,.9)", "rgba(0,255,255,.9)", "rgba(255,255,255,.9)"];
  for (var i = 0; i < 14; i++) {
    var w = rnd(24, 60),
      h = rnd(3, 8),
      r = mfx(g, "rect", { x: x - w / 2 + rnd(-16, 16), y: y + rnd(-22, 16), width: w, height: h, fill: cols[i % 3] });
    if (r.animate)
      r.animate(
        stepK([
          { opacity: 0, transform: "translateX(0)" },
          { opacity: 1, transform: "translateX(" + rnd(-8, 8) + "px)", offset: 0.2 },
          { opacity: 0, offset: 0.35 },
          { opacity: 1, transform: "translateX(" + rnd(-10, 10) + "px)", offset: 0.55 },
          { opacity: 0.2, offset: 0.75 },
          { opacity: 0, transform: "translateX(0)" },
        ]),
        { duration: 900, delay: (dl || 0) + i * 25, easing: "linear", fill: "both" },
      );
  }
  setTimeout(
    function () {
      g.remove();
    },
    1300 + (dl || 0),
  );
}

(function () {
  try {
    var m = document.getElementById("menu");
    if (!m || m.querySelector(".embers")) return;
    var e = document.createElement("div");
    e.className = "embers";
    e.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 26; i++) {
      var s = document.createElement("i");
      s.style.left = Math.random() * 100 + "%";
      s.style.animationDelay = -Math.random() * 14 + "s";
      s.style.animationDuration = 9 + Math.random() * 9 + "s";
      s.style.setProperty("--dx", (Math.random() - 0.5) * 120 + "px");
      var z = 1.5 + Math.random() * 2.5;
      s.style.width = z + "px";
      s.style.height = z + "px";
      e.appendChild(s);
    }
    m.insertBefore(e, m.firstChild);
  } catch (x) {}
})();
