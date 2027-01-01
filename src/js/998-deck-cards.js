/* ===== New cards: every card is made of its deck's material =====
   Settings, Gameplay: SETST.dcard = null (not chosen: on, PC and phone), true or false, for this screen only. The drawings are docs/card-art/skin-*.js,
   one copy for the review page and the game: assemble.js writes them into the page, dcKit() starts them up the first time a card is shown.
   The words, badges and buttons of a card stay real text and real buttons (class dlc, colours and letters per deck in dcCss, rules at the end of 020).
   Behind them lies one canvas (dcb: the material and the buttons) and in front of them one more for what grows over the words (dct). Both are painted
   once and used again for the same card at the same size, also after the hand was drawn anew. A card only moves while it is pointed at or was tapped.
   dcDress(el) = gives a card its look. A new list of cards calls dcDressAll(box); a new deck needs a skin there (t326 checks).
   window.__NODECK (tests) = the old cards without a choice of its own. */
var DKC = { kit: null, css: {}, free: {}, order: [], px: 0, wake: [], raf: 0, last: 0, ro: null, on: [], names: null, font: {}, by: "" },
  DKCPX = 24e6;
function deckCards() {
  return SETST.dcard === null ? !window.__NODECK : SETST.dcard;
}
function dcKit() {
  if (!DKC.kit) {
    var own = { treasure: "#c98a2b" };
    (LIB.decks || []).forEach(function (d) {
      if (!d.kind) own[d.id] = d.color;
    });
    DKC.kit = figKit().cards(mlKit().forCards, own);
  }
  return DKC.kit;
}
/* Night for the player at this screen (Eclipse cards turn silver) */
function dcNight() {
  try {
    return typeof acting === "number" && ecV(acting) < 0 ? 1 : 0;
  } catch (e) {
    return 0;
  }
}
/* the deck of a card that only shows its name (choice bars, piles) */
function dcByName(n) {
  if (!DKC.names || DKC.names.n !== LIB.cards.length) {
    var m = { n: LIB.cards.length, m: {} };
    LIB.cards.forEach(function (c) {
      var d = deckById(c.deck);
      if (d && !d.kind) m.m[c.name] = d.id;
    });
    TROWS.forEach(function (t) {
      m.m[t.n] = "treasure";
    });
    TDEF.forEach(function (t) {
      if (t.n) m.m[t.n] = "treasure";
    });
    DKC.names = m;
  }
  return DKC.names.m[n.replace(/^[ABC]: /, "")] || "";
}
/* which look: {dk, gold = Trophy card} or null = stays as it is */
function dcLook(d) {
  if (d.classList.contains("dchole") || d.classList.contains("bosscx")) return null;
  var b = d.querySelector("b"),
    n = b ? b.textContent : "",
    dk = "";
  if (d.classList.contains("tre")) dk = "treasure";
  else if (d.classList.contains("arcs")) dk = "arcana";
  else dk = d.dataset.deck || d.dataset.look || "";
  var ph = d.querySelector(".hph");
  if (!dk && ph) dk = dcByName(n);
  if (dk === "treasure" && !/Treasure/.test(ph ? ph.textContent : "")) dk = "";
  if (!dk || !dcKit().SKIN[dk]) return null;
  return { dk: dk, gold: d.classList.contains("tro") ? 1 : 0, n: n };
}
/* letters and colours of a deck, written once as a style sheet; the letters are only loaded for decks that are shown */
var DCFONT = "https://fonts.googleapis.com/css2?display=swap&family=";
function dcFont(dk) {
  dcFontOf(dcKit().SKIN[dk]);
}
function dcFontOf(K) {
  var f = K.f.replace(/['"]/g, "");
  if (DKC.font[f] || (window.__LOBFAST && !window.__FONTS)) return;
  DKC.font[f] = 1;
  [f + (K.fw && K.fw !== "400" ? ":wght@" + K.fw : ""), DKC.font["Alegreya Sans"] ? "" : "Alegreya Sans:wght@500;700"].forEach(function (q) {
    if (!q) return;
    var l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = DCFONT + q.replace(/ /g, "+");
    document.head.appendChild(l);
  });
  DKC.font["Alegreya Sans"] = 1;
}
function dcShadow(K) {
  var o = [],
    i;
  if (K.ln)
    for (i = 0; i < 8; i++) o.push((1.5 * Math.cos(i * 0.7854)).toFixed(2) + "px " + (1.5 * Math.sin(i * 0.7854)).toFixed(2) + "px 0 " + K.ln);
  if (K.press) o.push(".5px 1.1px 0 " + K.press[0], "-.2px -.35px 0 " + K.press[1]);
  if (K.sh) o.push((K.shx || 0) + "px " + (K.shy === undefined ? 1.3 : K.shy) + "px 0 " + K.sh);
  return o.join(",") || "none";
}
function dcCss(dk) {
  if (DKC.css[dk]) return;
  DKC.css[dk] = 1;
  var K0 = dcKit().SKIN[dk],
    out = "";
  (dk === "eclipse" ? [0, 1] : [0]).forEach(function (v) {
    var K = K0.of ? K0.of({ v: v, nm: "" }) : K0,
      p = K.pad;
    out +=
      ".hcard.dlc.dlk-" + dk + (v ? ".dln" : "") + "{--dn:" + K.n + ";--dp:" + K.p + ";--dt:" + K.t + ";--db:" + K.bt + ";--df:" + K.f + ",Alegreya,Georgia,serif;--dw:" + (K.fw || 400) + ";--ds:" + (K.fs || 17) + "px;--dsh:" + dcShadow(K) +
      ";--dpad:" + (p[1] - 2) + "px " + p[2] + "px " + p[3] + "px " + p[0] + "px;--dpt:" + p[1] + "px;--dbr:" + (K.br || 0) + "px;--dft:" + (K.foot || 0) + "px;--din:" + (K.ind || 0) + "px;--dou:" + (K.outd || 0) + "px;--dby:" + (K.by || 0) + "px}";
  });
  if (K0.press) out += ".hcard.dlc.dlk-" + dk + " :is(.hph,.ht,.hb button){text-shadow:var(--dsh)}";
  var st = document.createElement("style");
  st.textContent = out;
  document.head.appendChild(st);
  dcFont(dk);
}
/* the name gets smaller until its longest word fits */
function dcName(d, L) {
  var K = dcKit().SKIN[L.dk],
    b = d.querySelector("b"),
    s = K.fs || 17,
    c = DKC.mc || (DKC.mc = document.createElement("canvas").getContext("2d"));
  if (!b || !c) return;
  var w = 138 - K.pad[0] - K.pad[2] - (K.ind || 0) - (K.outd || 0);
  c.font = (K.fw || 400) + " " + s + "px " + K.f + ", Alegreya, Georgia, serif";
  var m = 0;
  L.n.split(" ").forEach(function (q) {
    m = Math.max(m, c.measureText(q).width);
  });
  /* two words that nearly fit on one line stay on one line */
  var all = c.measureText(L.n).width;
  s = Math.min(s, Math.max(11.5, (s * w) / (all > w && all < w * 1.32 ? all : m)));
  b.style.fontSize = (Math.floor(s * 2) / 2).toFixed(1) + "px";
}
function dcDress(d) {
  if (!deckCards() || d.__dc) return false;
  var L = dcLook(d);
  if (!L) return false;
  L.v = L.dk === "eclipse" ? dcNight() : 0;
  dcCss(L.dk);
  d.__dc = L;
  d.classList.add("dlc", "dlk-" + L.dk);
  /* a pick button that stands alone on its card */
  Array.prototype.forEach.call(d.children, function (e) {
    if (e.tagName === "BUTTON") e.classList.add("cd1");
  });
  if (L.v) d.classList.add("dln");
  if (L.gold) d.classList.add("dlg");
  if (dcKit().SKIN[L.dk].of && L.dk !== "eclipse") d.style.setProperty("--dn", dcKit().SKIN[L.dk].of({ nm: L.n }).n);
  try {
    dcName(d, L);
  } catch (e) {}
  if (!DKC.ro && window.ResizeObserver)
    DKC.ro = new ResizeObserver(function (E) {
      E.forEach(function (e) {
        try {
          dcPaint(e.target);
        } catch (x) {
          console.error(x);
        }
      });
    });
  if (DKC.ro) {
    DKC.ro.observe(d);
    DKC.on.push(d);
  }
  return true;
}
function dcDressAll(box) {
  if (!box || !deckCards()) return false;
  var ch = false;
  Array.prototype.forEach.call(box.querySelectorAll(".hcard:not(.dlc)"), function (d) {
    try {
      ch = dcDress(d) || ch;
    } catch (e) {
      console.error(e);
    }
  });
  return ch;
}
/* cards that left the page give their pictures back */
function dcSweep() {
  DKC.on = DKC.on.filter(function (d) {
    if (d.isConnected) return true;
    DKC.ro.unobserve(d);
    dcGive(d);
    return false;
  });
}
function dcGive(d) {
  var p = d.__dcp;
  if (!p) return;
  d.__dcp = null;
  if (p.dirty) return;
  (DKC.free[p.key] = DKC.free[p.key] || []).push(p);
  DKC.order.push(p);
  DKC.px += p.px;
  while (DKC.px > DKCPX && DKC.order.length) {
    var q = DKC.order.shift(),
      L = DKC.free[q.key];
    if (!L || L.indexOf(q) < 0) continue;
    L.splice(L.indexOf(q), 1);
    DKC.px -= q.px;
  }
}
function dcTake(key) {
  var L = DKC.free[key],
    p = L && L.pop();
  if (!p) return null;
  DKC.px -= p.px;
  DKC.order.splice(DKC.order.indexOf(p), 1);
  return p;
}
function dcZ() {
  return Math.max(1, Math.min(2, window.devicePixelRatio || 1));
}
/* what the art kit wants to know about a real card */
function dcK(d) {
  var L = d.__dc,
    w = d.offsetWidth,
    h = d.offsetHeight,
    q = d.querySelector(".ht"),
    B = [];
  Array.prototype.forEach.call(d.querySelectorAll(".hb button:not(.hwhy),button.cd1"), function (b) {
    var x = b.offsetLeft,
      y = b.offsetTop,
      p = b.offsetParent;
    while (p && p !== d && d.contains(p)) {
      x += p.offsetLeft;
      y += p.offsetTop;
      p = p.offsetParent;
    }
    if (b.offsetWidth) B.push({ x: x, y: y, w: b.offsetWidth, h: b.offsetHeight });
  });
  return { w: w, h: h, dk: L.dk, v: L.v, gold: L.gold, C: { n: L.n, p: "", t: q ? q.textContent : "", b: [], col: "#888" }, btn: B };
}
function dcMk(w, h) {
  var c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  c.setAttribute("aria-hidden", "true");
  return c;
}
function dcX(k, o) {
  return Object.assign({ v: k.v }, o);
}
/* paints both canvases of a card: a = how awake it is, t = seconds since it woke up */
function dcDraw(p, k, a, t, l) {
  var A = dcKit(),
    M = A.SKM,
    z = p.z,
    c = p.b.getContext("2d");
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, p.b.width, p.b.height);
  if (k.gold) {
    /* the golden rim follows the whole outline; for a woken card at half size, the card itself lies sharp on top */
    var g = a > 0 ? z * 0.5 : z,
      v = (p.g = p.g || dcMk(1, 1)),
      e;
    v.width = Math.ceil((k.w + 2 * M) * g);
    v.height = Math.ceil((k.h + 2 * M) * g);
    e = v.getContext("2d");
    e.setTransform(g, 0, 0, g, M * g, M * g);
    A.solid(1);
    A.skcard(e, k.dk, k, a, t, dcX(k, { l: l }));
    A.solid(0);
    c.drawImage(A.skgold(v, g, 0, 1), 0, 0, p.b.width, p.b.height);
  }
  c.setTransform(z, 0, 0, z, M * z, M * z);
  A.skcard(c, k.dk, k, a, t, dcX(k, { l: l, part: 1 }));
  if (p.t) {
    c = p.t.getContext("2d");
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, p.t.width, p.t.height);
    c.setTransform(z, 0, 0, z, M * z, M * z);
    A.skcard(c, k.dk, k, a, t, dcX(k, { l: l, part: 2 }));
  }
}
function dcPaint(d, now) {
  /* a card that waits for its scene is painted by the scene, one card per frame */
  if (!d.isConnected || !d.__dc || (!now && d.classList.contains("dlhid"))) return;
  var k = dcK(d),
    A = dcKit(),
    M = A.SKM,
    z = dcZ();
  if (k.w < 20 || k.h < 20) return;
  var key = [k.dk, k.v, k.gold, k.C.n, k.w, k.h, z]
      .concat(
        k.btn.map(function (b) {
          return b.x + "," + b.y + "," + b.w + "," + b.h;
        })
      )
      .join("|"),
    p = d.__dcp;
  d.__dck = k;
  if (p && p.key === key) return;
  if (p) {
    p.b.remove();
    if (p.t) p.t.remove();
    dcGive(d);
  }
  p = dcTake(key);
  if (!p) {
    var W = Math.ceil((k.w + 2 * M) * z),
      H = Math.ceil((k.h + 2 * M) * z),
      top = A.SKIN[k.dk].top;
    p = { key: key, z: z, b: dcMk(W, H), t: top ? dcMk(W, H) : null, px: W * H * (top ? 2 : 1) };
    p.b.className = "dcb";
    if (p.t) p.t.className = "dct";
    [p.b, p.t].forEach(function (c) {
      if (c) c.style.cssText = "width:" + (k.w + 2 * M) + "px;height:" + (k.h + 2 * M) + "px;left:-" + M + "px;top:-" + M + "px";
    });
    dcDraw(p, k, 0, 0, [0, 0]);
  }
  d.__dcp = p;
  d.insertBefore(p.b, d.firstChild);
  if (p.t) d.appendChild(p.t);
}
/* ---------- a card wakes up while it is pointed at; a tap wakes it for some seconds ---------- */
function dcStill(d) {
  return !d.__dcp || d.classList.contains("dlhid") || d.matches(".nop,.hsil,.hdrag") || reduceMo() || fxLevel() === 0;
}
function dcWake(d, tap) {
  var W = DKC.wake.filter(function (q) {
    return q.d === d || (q.key && q.key === d.dataset.key && !q.d.isConnected);
  })[0];
  if (dcStill(d)) return;
  var doze = dcKit().SKIN[d.__dc.dk].doze || 0;
  if (!W) DKC.wake.push((W = { d: d, key: d.dataset.key, a: 0, t: 0, l: [0, 0], doze: doze, run: doze ? 1 : 0 }));
  else if (doze && tap && W.t > 0.8 && !W.run) {
    W.run = 1;
    W.t = 0;
  }
  W.d = d;
  W.on = 1;
  W.til = tap ? performance.now() + 3500 : 0;
  if (!DKC.raf) {
    DKC.last = 0;
    DKC.raf = requestAnimationFrame(dcTick);
  }
}
function dcTick(n) {
  var dt = Math.min(0.05, (n - (DKC.last || n)) / 1000);
  DKC.last = n;
  DKC.wake = DKC.wake.filter(function (W) {
    var d = W.d;
    if (!d.isConnected) {
      /* the hand was drawn anew: go on with the new card in the same place */
      var e = W.key && document.querySelector('#handbar .hcard.dlc[data-key="' + W.key + '"]');
      if (!e || !e.__dc || e.__dc.n !== d.__dc.n) return false;
      W.d = d = e;
    }
    var p = d.__dcp;
    if (!p) return true;
    if (W.til && n > W.til) W.on = W.til = 0;
    if (dcStill(d)) W.on = 0;
    var stay = true;
    if (W.doze) {
      W.t += dt;
      W.a = W.run && W.t < W.doze ? 1 : 0;
      if (!W.a) W.run = 0;
      if (!W.a && !p.dirty) return !!W.on || false;
    } else {
      W.a = Math.max(0, Math.min(1, W.a + (W.on ? dt : -dt) * 4));
      W.t += dt;
      stay = W.a > 0 || W.on;
    }
    var a = W.a * W.a * (3 - 2 * W.a);
    p.dirty = a > 0;
    dcDraw(p, d.__dck, a, W.t, W.l);
    return stay;
  });
  DKC.raf = DKC.wake.some(function (W) {
    return !W.doze || W.run || (W.d.__dcp && W.d.__dcp.dirty);
  })
    ? requestAnimationFrame(dcTick)
    : 0;
}
(function () {
  if (typeof document === "undefined") return;
  var now = null,
    /* only a card that is really there to be read: not the copies of the draw and discard pictures */
    card = function (e) {
      var d = e.target && e.target.closest && e.target.closest(".hcard.dlc");
      return d && d.__dcp ? d : null;
    },
    off = function (d) {
      DKC.wake = DKC.wake.filter(function (W) {
        if (W.d !== d) return true;
        W.on = 0;
        /* one that dozes off again by itself is forgotten once it is still */
        return !W.doze || W.run;
      });
    };
  document.addEventListener("pointerover", function (e) {
    if (e.pointerType === "touch") return;
    var d = card(e);
    if (d === now) return;
    if (now) off(now);
    now = d;
    if (d) dcWake(d);
  });
  document.addEventListener(
    "pointermove",
    function (e) {
      if (!now || !DKC.raf) return;
      DKC.wake.forEach(function (W) {
        if (W.d !== now) return;
        var k = now.__dck;
        /* where on the card: worked out from the event, nothing is measured */
        if (e.target === now) W.l = [(e.offsetX / k.w) * 2 - 1, (e.offsetY / k.h) * 2 - 1];
      });
    },
    { passive: true }
  );
  document.addEventListener("pointerdown", function (e) {
    var d = card(e);
    if (d && (e.pointerType === "touch" || dcKit().SKIN[d.__dc.dk].doze)) dcWake(d, 1);
  });
})();
/* ---------- the words of a card painted, for the pictures that move a whole card ---------- */
function dcSay(d) {
  var R0 = d.getBoundingClientRect(),
    z = R0.width / d.offsetWidth || 1,
    L = [],
    rg = document.createRange(),
    oath = d.__dc.dk === "oath";
  Array.prototype.forEach.call(d.querySelectorAll("*"), function (e) {
    if (e.tagName === "CANVAS" || !e.getClientRects().length) return;
    var s = getComputedStyle(e),
      r;
    if (e.tagName !== "BUTTON" && !/rgba\(0, 0, 0, 0\)|transparent/.test(s.backgroundColor)) {
      r = e.getBoundingClientRect();
      L.push({ bg: s.backgroundColor, bd: parseFloat(s.borderTopWidth) ? s.borderTopColor : "", x: (r.left - R0.left) / z, y: (r.top - R0.top) / z, w: r.width / z, h: r.height / z, r: Math.min(parseFloat(s.borderTopLeftRadius) || 0, r.height / 2) });
    }
    Array.prototype.forEach.call(e.childNodes, function (n) {
      if (n.nodeType !== 3 || !n.data.trim()) return;
      var re = /\S+/g,
        m,
        up = s.textTransform === "uppercase",
        ft = s.fontStyle + " " + s.fontWeight + " " + s.fontSize + " " + s.fontFamily,
        nm = e.tagName === "B" && e.parentNode === d;
      while ((m = re.exec(n.data))) {
        var a = m.index + (oath && nm && !m.index ? 1 : 0);
        if (a >= m.index + m[0].length) continue;
        rg.setStart(n, a);
        rg.setEnd(n, m.index + m[0].length);
        r = rg.getClientRects()[0];
        if (r) L.push({ s: up ? n.data.slice(a, rg.endOffset).toUpperCase() : n.data.slice(a, rg.endOffset), x: (r.left - R0.left) / z, y: (r.top - R0.top) / z, h: r.height / z, w: r.width / z, f: ft, c: s.color, nm: nm, o: +s.opacity });
      }
    });
  });
  return function (c, K) {
    c.textBaseline = "alphabetic";
    c.textAlign = "left";
    L.forEach(function (q) {
      if (q.bg) {
        c.beginPath();
        c.roundRect ? c.roundRect(q.x, q.y, q.w, q.h, q.r) : c.rect(q.x, q.y, q.w, q.h);
        c.fillStyle = q.bg;
        c.fill();
        if (q.bd) {
          c.lineWidth = 1;
          c.strokeStyle = q.bd;
          c.stroke();
        }
        return;
      }
      c.font = q.f;
      var m = c.measureText(q.s),
        as = m.fontBoundingBoxAscent,
        y = q.y + (as ? as + (q.h - as - m.fontBoundingBoxDescent) / 2 : q.h * 0.78);
      if (K && q.nm && K.ln) {
        c.lineWidth = 3;
        c.strokeStyle = K.ln;
        c.strokeText(q.s, q.x, y, q.w + 1);
      }
      if (K && q.nm && K.sh) {
        c.fillStyle = K.sh;
        c.fillText(q.s, q.x + (K.shx || 0), y + (K.shy === undefined ? 1.3 : K.shy), q.w + 1);
      }
      if (K && K.press) {
        c.fillStyle = K.press[0];
        c.fillText(q.s, q.x + 0.5, y + 1.1, q.w + 1);
        c.fillStyle = K.press[1];
        c.fillText(q.s, q.x - 0.2, y - 0.35, q.w + 1);
      }
      c.fillStyle = q.c;
      c.fillText(q.s, q.x, y, q.w + 1);
    });
  };
}
/* ---------- where cards show ---------- */
(function () {
  var rh = renderHandBar,
    pb = pbPlace,
    hf = handFit;
  handFit = function () {
    dcDressAll(document.getElementById("handbar"));
    return hf.apply(this, arguments);
  };
  renderHandBar = function () {
    var r = rh.apply(this, arguments);
    try {
      var H = document.getElementById("handbar");
      /* what later layers added (Trophy cards) */
      if (dcDressAll(H)) handFit();
      dcSweep();
    } catch (e) {
      console.error(e);
    }
    return r;
  };
  pbPlace = function (bar) {
    dcDressAll(bar);
    return pb.apply(this, arguments);
  };
})();
/* ---------- Settings ---------- */
function dcSettings() {
  [
    ["set-dcard", "dcard", deckCards],
    ["set-ddeal", "ddeal", deckDeals],
    ["set-dscr", "dscr", deckScreen],
  ].forEach(function (q) {
    var s = document.getElementById(q[0]);
    s.checked = q[2]();
    s.addEventListener("change", function () {
      SETST[q[1]] = s.checked;
      setSave();
      if (G) render();
    });
  });
}
window.RealmDeckCards = { on: deckCards, dress: dcDress, all: dcDressAll, kit: dcKit, look: dcLook, st: DKC, say: dcSay, k: dcK };
