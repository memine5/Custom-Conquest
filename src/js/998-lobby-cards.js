/* ===== Lobby: every seat is one big card of its deck (Request KN) =====
   With the new cards and the deck screen on (Settings) a seat .sc gets the class lcard: no frame, the card of 998-deck-cards.js lies behind its fields, enlarged
   LCQ times, its words have the letters and colours of the deck and its own buttons are the card's buttons. No deck and Chaos = a plain card of the war camp
   (lcCamp), a removed kingdom = a card that lies face down (lcBack). Still; one card at a time wakes up while it is pointed at, or for some seconds after a tap.
   A locked seat has a golden edge and a wax seal. Off = the painted frame of 998-deck-popups.js. */
var LC = { on: false, ro: null, raf: 0, w: null, last: 0, later: 0 };
function lcOn() {
  return !!(deckCards() && deckScreen() && LIB && (LIB.decks || []).length);
}
/* light or dark letters decide what the fields look like */
function lcDark(q) {
  return parseInt(q.slice(1, 3), 16) * 0.3 + parseInt(q.slice(3, 5), 16) * 0.59 + parseInt(q.slice(5, 7), 16) * 0.11 < 128;
}
function lcZoom(w) {
  return Math.max(1.35, Math.min(2.1, w / 172));
}
/* a plain card of the camp: parchment on a wooden board */
function lcCamp(c, w, h) {
  c.lineJoin = "round";
  c.beginPath();
  c.roundRect(0, 0, w, h, 7);
  c.fillStyle = "#6b4a2c";
  c.fill();
  c.lineWidth = 3;
  c.strokeStyle = "#140c10";
  c.stroke();
  c.lineWidth = 1.4;
  c.strokeStyle = "#8d6540";
  c.beginPath();
  c.roundRect(3, 3, w - 6, h - 6, 5);
  c.stroke();
  var g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#eadfbf");
  g.addColorStop(1, "#cbb78c");
  c.beginPath();
  c.roundRect(7, 7, w - 14, h - 14, 3);
  c.fillStyle = g;
  c.fill();
  c.lineWidth = 1.8;
  c.strokeStyle = "#2c1b10";
  c.stroke();
  lcNails(c, w, h, "#b9b3a6");
}
function lcNails(c, w, h, col) {
  [[4.5, 4.5], [w - 4.5, 4.5], [4.5, h - 4.5], [w - 4.5, h - 4.5]].forEach(function (p) {
    c.beginPath();
    c.arc(p[0], p[1], 2.9, 0, 6.2832);
    c.fillStyle = col;
    c.fill();
    c.lineWidth = 1.4;
    c.strokeStyle = "#140c10";
    c.stroke();
  });
}
/* the back of a card: leather with crossed swords on a shield */
function lcBack(c, w, h) {
  c.lineJoin = c.lineCap = "round";
  c.beginPath();
  c.roundRect(0, 0, w, h, 7);
  c.fillStyle = "#3a2a24";
  c.fill();
  c.lineWidth = 3;
  c.strokeStyle = "#140c10";
  c.stroke();
  c.lineWidth = 2.4;
  c.strokeStyle = "#8a6d3c";
  c.beginPath();
  c.roundRect(7, 7, w - 14, h - 14, 4);
  c.stroke();
  /* a few big diamonds */
  c.save();
  c.beginPath();
  c.roundRect(10, 10, w - 20, h - 20, 3);
  c.clip();
  c.lineWidth = 1.6;
  c.strokeStyle = "#4d3930";
  for (var i = -h; i < w + h; i += 30) {
    c.beginPath();
    c.moveTo(i, 0);
    c.lineTo(i + h, h);
    c.moveTo(i, 0);
    c.lineTo(i - h, h);
    c.stroke();
  }
  c.restore();
  var x = w / 2,
    y = h * 0.4,
    z = Math.min(1.25, h / 190);
  c.save();
  c.translate(x, y);
  c.scale(z, z);
  [-1, 1].forEach(function (s) {
    c.save();
    c.scale(s, 1);
    c.rotate(0.75);
    [["#140c10", 8], ["#a79a86", 4]].forEach(function (q) {
      c.strokeStyle = q[0];
      c.lineWidth = q[1];
      c.beginPath();
      c.moveTo(0, -38);
      c.lineTo(0, 24);
      c.stroke();
    });
    [["#140c10", 7.5], ["#8a6d3c", 4]].forEach(function (q) {
      c.strokeStyle = q[0];
      c.lineWidth = q[1];
      c.beginPath();
      c.moveTo(-9, 24);
      c.lineTo(9, 24);
      c.moveTo(0, 24);
      c.lineTo(0, 35);
      c.stroke();
    });
    c.restore();
  });
  c.beginPath();
  c.moveTo(-17, -18);
  c.lineTo(17, -18);
  c.lineTo(17, 3);
  c.quadraticCurveTo(15, 17, 0, 24);
  c.quadraticCurveTo(-15, 17, -17, 3);
  c.closePath();
  c.fillStyle = "#6a4f38";
  c.fill();
  c.lineWidth = 3;
  c.strokeStyle = "#140c10";
  c.stroke();
  c.beginPath();
  c.moveTo(0, -11);
  c.lineTo(8, 1);
  c.lineTo(0, 13);
  c.lineTo(-8, 1);
  c.closePath();
  c.fillStyle = "#a8874c";
  c.fill();
  c.restore();
  lcNails(c, w, h, "#8a6d3c");
}
function lcPaint(d, a, t) {
  var p = d.__lc;
  if (!p || !p.b) return;
  var A = dcKit(),
    M = A.SKM,
    Z = p.z * p.q;
  [p.b, p.t].forEach(function (v, i) {
    if (!v) return;
    var c = v.getContext("2d");
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, v.width, v.height);
    c.setTransform(Z, 0, 0, Z, M * Z, M * Z);
    c.save();
    if (p.dk) A.skcard(c, p.dk, p.k, a, t, { v: 0, l: p.l || [0, 0], part: i + 1 });
    else if (p.back) lcBack(c, p.k.w, p.k.h);
    else {
      lcCamp(c, p.k.w, p.k.h);
      p.k.btn.forEach(function (b) {
        c.beginPath();
        c.roundRect(b.x, b.y, b.w, b.h, 3);
        c.fillStyle = "#6b4a2c";
        c.fill();
        c.lineWidth = 1.6;
        c.strokeStyle = "#2c1b10";
        c.stroke();
      });
    }
    c.restore();
  });
  p.dirty = a > 0;
}
/* measures a seat and paints its card when something about it is new */
function lcFit(d) {
  var p = d.__lc,
    w = d.offsetWidth,
    h = d.offsetHeight;
  if (!p || w < 40 || h < 40) return;
  var q = p.zq || lcZoom(w),
    z = Math.min(dcZ(), 1.5),
    M = dcKit().SKM,
    B = [];
  Array.prototype.forEach.call(d.querySelectorAll(".vbtn,.crvol,.lcup"), function (b) {
    if (b.offsetWidth) B.push({ x: b.offsetLeft / q, y: b.offsetTop / q, w: b.offsetWidth / q, h: b.offsetHeight / q });
  });
  var key = [p.dk, p.back, p.cid, w, h, z, JSON.stringify(B)].join("|");
  if (p.key === key) return;
  p.key = key;
  p.q = q;
  p.z = z;
  p.k = { w: w / q, h: h / q, dk: p.dk, v: 0, gold: 0, btn: B, C: { n: p.cn || "", p: "", t: p.ct || "", b: [] } };
  var top = p.dk && dcKit().SKIN[p.dk].top,
    W = Math.ceil((w + 2 * M * q) * z),
    H = Math.ceil((h + 2 * M * q) * z);
  ["b", "t"].forEach(function (n) {
    if (n === "t" && !top) {
      if (p.t) p.t.remove();
      p.t = null;
      return;
    }
    if (!p[n]) {
      p[n] = dcMk(1, 1);
      p[n].className = n === "b" ? "lcb" : "lct";
      d.insertBefore(p[n], n === "b" ? d.firstChild : null);
    }
    p[n].width = W;
    p[n].height = H;
    p[n].style.cssText = "width:" + (w + 2 * M * q) + "px;height:" + (h + 2 * M * q) + "px;left:" + -M * q + "px;top:" + -M * q + "px";
  });
  lcPaint(d, 0, 0);
}
/* what a seat shows now */
function lcDress(k, c, L) {
  var w = LOBW[k],
    d = w.d,
    o = deckById(c.dk || ""),
    dk = c.off || (L.set && L.set.nocards) || !o || o.kind || !dcKit().SKIN[c.dk] ? "" : c.dk,
    p = d.__lc || (d.__lc = {}),
    st = d.style,
    back = c.off ? 1 : 0;
  if (!w.up) {
    w.up = mk("button", "Bring this kingdom back", "lcup");
    w.up.type = "button";
    w.up.addEventListener("click", function () {
      w.oc.click();
    });
    w.kd = mk("div", "", "lckd");
    w.seal = mk("div", null, "lcseal");
    w.seal.setAttribute("aria-hidden", "true");
    w.seal.innerHTML =
      '<svg viewBox="-30 -30 60 60"><path d="M-3-25C5-28 9-22 15-21C23-19 20-11 24-5C29 3 22 7 21 14C19 22 11 20 5 24C-3 29-8 22-15 21C-23 19-20 11-24 5C-28-3-22-8-21-15C-19-22-10-20-3-25Z" fill="#b3202a" stroke="#1a0a0c" stroke-width="3"/><circle r="15.5" fill="#8f1620" stroke="#d9525a" stroke-width="2"/><path d="M-8 1L-2.500 7L9-6" fill="none" stroke="#ffe3a8" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    w.who.parentNode.insertBefore(w.kd, w.who.nextSibling);
    d.appendChild(w.up);
    d.appendChild(w.seal);
    /* the words above the buttons push them about */
    if (LC.ro)
      [d, w.who, w.dd, w.kd].forEach(function (e) {
        LC.ro.observe(e);
      });
  }
  st.opacity = "";
  d.classList.toggle("lcoff", !!back);
  w.kd.textContent = back ? c.kn || DEFN[k] : "";
  w.up.hidden = !back || w.ol.hidden;
  w.up.disabled = w.oc.disabled;
  w.up.title = w.oc.title;
  w.seal.hidden = back || !c.rd;
  lcSkin(d, dk, back);
}
/* the card behind a box: its deck, and its letters and colours as variables (also used by the opening overview); p.zq = a zoom of its own */
function lcSkin(d, dk, back) {
  var p = d.__lc || (d.__lc = {}),
    st = d.style;
  if (p.dk === dk && p.back === back) return;
  p.dk = dk;
  p.back = back;
  var C = dk
      ? LIB.cards.filter(function (q) {
          return q.deck === dk;
        })[0]
      : null,
    K = dk ? dcKit().SKIN[dk] : null;
  p.cid = C ? C.id : "";
  p.cn = C ? C.name : "";
  p.ct = C ? C.text : "";
  if (K && K.of) K = K.of({ v: 0, nm: p.cn, x: p.ct });
  if (!K) {
    /* the letters of the war camp */
    K = back ? { n: "#d9c08a", t: "#d9cbb0", bt: "#f2e2bd", pad: [15, 15, 15, 15] } : { n: "#3a2412", t: "#33261c", bt: "#fff0cf", pad: [15, 14, 15, 14] };
    K.f = dcKit().UI.neutral.f;
    K.fw = dcKit().UI.neutral.fw;
    dcFontOf(K);
  }
  var q = p.zq || lcZoom(d.offsetWidth || 268),
    dark = lcDark(K.t);
  st.setProperty("--lf", K.f + ",Alegreya,Georgia,serif");
  st.setProperty("--lw", K.fw || 400);
  st.setProperty("--ln", K.n);
  st.setProperty("--lsh", dk ? dcShadow(K) : "none");
  st.setProperty("--lt", K.t);
  st.setProperty("--lb", K.bt);
  st.setProperty("--lg", dark ? "rgba(255,255,255,.5)" : "rgba(8,5,12,.42)");
  st.setProperty("--lr", dark ? "rgba(30,16,10,.5)" : "rgba(255,255,255,.38)");
  st.setProperty("--lpad", [K.pad[1], K.pad[2], K.pad[3] + (K.foot || 0), K.pad[0]].map(function (v) { return Math.round(v * q + 2) + "px"; }).join(" "));
  st.setProperty("--lind", Math.round((K.ind || 0) * q) + "px");
  st.setProperty("--lout", Math.round((K.outd || 0) * q) + "px");
  d.classList.toggle("lcdark", dark);
  if (dk) dcFont(dk);
}
function lcLater() {
  if (LC.later) return;
  LC.later = requestAnimationFrame(function () {
    LC.later = 0;
    if (!LC.on || !LOBW || UI.screen !== "lobby") return;
    try {
      LOBW.forEach(function (w) {
        if (w && w.d.__lc) lcFit(w.d);
      });
    } catch (e) {
      console.error(e);
    }
  });
}
/* ---------- one card at a time wakes up ---------- */
function lcWake(d, tap) {
  var p = d && d.__lc;
  if (!p || !p.b || !p.dk || reduceMo() || fxLevel() === 0) return;
  var doze = dcKit().SKIN[p.dk].doze || 0;
  if (!LC.w || LC.w.d !== d) {
    if (LC.w) lcPaint(LC.w.d, 0, 0);
    LC.w = { d: d, a: 0, t: 0, doze: doze };
  } else if (doze && tap && LC.w.t > doze) LC.w.t = 0;
  LC.w.on = 1;
  LC.w.til = tap ? performance.now() + 3500 : 0;
  if (!LC.raf) {
    LC.last = 0;
    LC.raf = requestAnimationFrame(lcTick);
  }
}
function lcTick(n) {
  var W = LC.w,
    dt = Math.min(0.05, (n - (LC.last || n)) / 1000);
  LC.raf = 0;
  LC.last = n;
  if (!W || !W.d.isConnected || !LC.on || UI.screen !== "lobby") return void (LC.w = null);
  if (W.til && n > W.til) W.on = W.til = 0;
  W.t += dt;
  if (W.doze) W.a = W.t < W.doze ? 1 : 0;
  else W.a = Math.max(0, Math.min(1, W.a + (W.on ? dt : -dt) * 4));
  lcPaint(W.d, W.a * W.a * (3 - 2 * W.a), W.t);
  if (W.a > 0 || (W.on && !W.doze)) LC.raf = requestAnimationFrame(lcTick);
  else if (!W.on) LC.w = null;
}
(function () {
  var r0 = renderLobby,
    b0 = buildLobbyDom;
  buildLobbyDom = function () {
    LC.w = null;
    if (LC.ro) LC.ro.disconnect();
    LC.ro = null;
    LC.on = lcOn();
    if (LC.on && window.ResizeObserver) LC.ro = new ResizeObserver(lcLater);
    var r = b0.apply(this, arguments);
    /* at once: a seat with this class gets no frame (998-deck-popups.js) */
    if (LC.on)
      LOBW.forEach(function (w) {
        if (w) w.d.classList.add("lcard");
      });
    return r;
  };
  renderLobby = function () {
    /* another look was chosen in Settings: the seats are made again */
    if (LOBW && NET.lobby && UI.screen === "lobby" && LC.on !== lcOn()) LOBW = null;
    var r = r0.apply(this, arguments),
      L = NET.lobby;
    if (!LC.on || !L || UI.screen !== "lobby" || !LOBW) return r;
    try {
      for (var k = 1; k <= MAXP; k++) lcDress(k, L.cfg[k], L);
      lcLater();
    } catch (e) {
      console.error(e);
    }
    return r;
  };
  if (typeof document === "undefined") return;
  var at = function (e) {
      return LC.on && e.target && e.target.closest ? e.target.closest(".lcard") : null;
    },
    now = null;
  document.addEventListener("pointerover", function (e) {
    if (!LC.on || e.pointerType === "touch") return;
    var d = at(e);
    if (d === now) return;
    now = d;
    if (LC.w && LC.w.d !== d) LC.w.on = 0;
    if (d) lcWake(d);
  });
  document.addEventListener("pointerdown", function (e) {
    var d = at(e);
    if (d && (e.pointerType === "touch" || dcKit().SKIN[d.__lc.dk || "stone"].doze)) lcWake(d, 1);
  });
})();
window.RealmLobbyCards = { st: LC };
