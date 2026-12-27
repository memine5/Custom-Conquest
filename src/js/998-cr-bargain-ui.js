/* ===== Corruption, step 6: the contract on the screen =====
   #crbarg = the open contract (G.cr.barg) on every screen: only the player whose name is on it has Accept and Refuse, everyone else can
   fold it (CRBUI.fold). "Clean 3 spaces" is picked on the map first (CRBUI.pk = the picked spaces, lit in #crbpick), then sent with the yes.
   #crbargfx = the same sheet once more for a moment: a burning signature (fx "bsign") or ash (fx "bash"). Built only when something changed.
   crDebtShow(k) = the bargains of a player (the seal in the Players card). */
var CRBUI = { fold: 0, n: 0, sig: "", pk: null, err: "", busy: 0 };
function crBargSvg() {
  var v = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  v.setAttribute("viewBox", "-24 -24 48 48");
  v.setAttribute("aria-hidden", "true");
  el("circle", { r: 21, fill: "#1a0c2b", stroke: "#a45cff", "stroke-width": 2 }, v);
  el("path", { d: "M0-19V19M-16-10L16 10M-16 10L16-10", stroke: "#5b2f96", "stroke-width": 1.4, fill: "none" }, v);
  el("path", { d: "M-15 0Q0-13 15 0Q0 13-15 0Z", fill: "#e2c2ff" }, v);
  el("ellipse", { rx: 2.6, ry: 7, fill: "#120718" }, v);
  return v;
}
/* the sheet: title, gift, price, refusal */
function crBargSheet(b, id, hp) {
  var D = CRBARG[id],
    h = mk("div", null, "crbt1"),
    d = mk("dl"),
    H = id === "might" && G.cr.hearts[hp] ? " It is the " + CRKIND[G.cr.hearts[hp].kd].n + "." : "";
  h.appendChild(crBargSvg());
  h.appendChild(mk("b", D.n));
  b.appendChild(h);
  [["Gift", D.g, "good"], ["Price", D.p + H, "bad"], ["If everyone refuses", D.l + H, ""]].forEach(function (x) {
    d.appendChild(mk("dt", x[0]));
    d.appendChild(mk("dd", x[1], x[2]));
  });
  b.appendChild(d);
  return h;
}
/* cards only come into a hand with room for them */
function crBargRoom(id, k) {
  var left = id === "cards" ? Math.max(0, hmax(k) - ensureCards().hand[k].length) : 3;
  return left > 2 ? "" : left ? "Your hand has room for " + left + (left === 1 ? " card." : " cards.") : "Your hand is full: you would draw nothing.";
}
/* can this screen answer now? */
function crBargMine() {
  var k = crBargWho();
  return !!k && (multi() ? ctl(k) && acting === k : true);
}
function crBargSend(y, at) {
  var e = perform({ a: "crbarg", y: y ? 1 : 0, at: at || [], as: crBargWho() });
  CRBUI.err = typeof e === "string" ? e : "";
  CRBUI.pk = null;
  render();
}
function crBargPick(n) {
  var P = CRBUI.pk,
    i = P.indexOf(n);
  if (i >= 0) P.splice(i, 1);
  else if (crBargSpots().indexOf(n) < 0) CRBUI.err = "Pick one of the lit spaces.";
  else {
    CRBUI.err = "";
    if (P.length < crBargNeed()) P.push(n);
  }
  render();
}
function crBargDraw() {
  var B = crOn() && UI.screen === "game" && !(G.win && G.win.over) ? G.cr.barg : null,
    b = document.getElementById("crbarg"),
    wrap = document.body.classList.contains("mob") ? document.body : document.querySelector(".mapwrap");
  if (!B || !wrap) {
    if (b) b.remove();
    CRBUI.sig = "";
    CRBUI.pk = null;
    CRBUI.err = "";
    return crBargLit();
  }
  var me = crBargMine(),
    k = crBargWho();
  if (CRBUI.n !== B.n) {
    CRBUI.n = B.n;
    CRBUI.fold = 0;
    crSound("scroll");
  }
  if (!me) CRBUI.pk = null;
  if (CRBUI.pk) {
    var ok = crBargSpots();
    CRBUI.pk = CRBUI.pk.filter(function (n) {
      return ok.indexOf(n) >= 0;
    });
  }
  crBargLit();
  var sig = JSON.stringify([B, me, CRBUI.fold, CRBUI.pk, CRBUI.err, CRBUI.pk && crBargNeed(), me && crBargRoom(B.id, k), wrap === document.body]);
  if (b && b.isConnected && CRBUI.sig === sig) return;
  var fresh = !b;
  if (!b) {
    b = mk("section");
    b.id = "crbarg";
    b.setAttribute("aria-label", "Dark bargain");
    b.addEventListener("click", function () {
      if (!CRBUI.fold) return;
      CRBUI.fold = 0;
      render();
    });
  }
  if (b.parentNode !== wrap) wrap.appendChild(b);
  var was = CRBUI.i;
  CRBUI.i = B.i;
  CRBUI.sig = sig;
  b.innerHTML = "";
  var pick = !!CRBUI.pk,
    fold = !me && CRBUI.fold;
  b.className = fold ? "fold" : me ? "me" : "";
  if (fold) {
    b.textContent = "📜 " + CRBARG[B.id].n + ": waiting for " + F[k].name;
    return;
  }
  if (pick) {
    b.appendChild(mk("b", "Pick " + crBargNeed() + " spaces to clean (" + CRBUI.pk.length + "/" + crBargNeed() + ")."));
  } else {
    var h = crBargSheet(b, B.id, B.hp);
    if (!me) {
      var f = mk("button", "Fold");
      f.type = "button";
      f.addEventListener("click", function (e) {
        e.stopPropagation();
        CRBUI.fold = 1;
        render();
      });
      h.appendChild(f);
    }
    var w = mk("p", null, "crbw"),
      nm = mk("span", F[k].name);
    nm.style.color = F[k].c;
    w.appendChild(nm);
    w.appendChild(document.createTextNode(me ? (B.i ? ", the contract comes to you." : ", the contract is for you.") : " holds the contract."));
    b.appendChild(w);
  }
  if (CRBUI.err) b.appendChild(mk("p", CRBUI.err, "crakerr"));
  if (me && crBargRoom(B.id, k)) b.appendChild(mk("p", crBargRoom(B.id, k), "crakerr"));
  if (me) {
    var r = mk("div", null, "crbb"),
      bt = function (t, cls, fn, off) {
        var x = mk("button", t, cls);
        x.type = "button";
        x.disabled = !!off;
        x.addEventListener("click", function (e) {
          e.stopPropagation();
          fn();
        });
        r.appendChild(x);
      };
    if (pick) {
      bt("Sign", "yes", function () { crBargSend(1, CRBUI.pk); }, CRBUI.pk.length !== crBargNeed());
      bt("Back", "", function () {
        CRBUI.pk = null;
        CRBUI.err = "";
        render();
      });
    } else {
      bt("Accept", "yes", function () {
        if (B.id !== "clean") return crBargSend(1);
        CRBUI.pk = [];
        render();
      });
      bt("Refuse", "no", function () { crBargSend(0); });
    }
    b.appendChild(r);
  }
  if (!b.animate || reduceMo()) return;
  if (fresh) b.animate([{ clipPath: "inset(0 0 96% 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: 650, easing: "ease-out" });
  else if (was !== undefined && was < B.i) b.animate([{ opacity: 0, marginLeft: "90px" }, { opacity: 1, marginLeft: "0" }], { duration: 380, easing: "ease-out" });
}
/* the spaces to pick from */
function crBargLit() {
  var old = document.getElementById("crbpick"),
    P = CRBUI.pk,
    l = P ? crBargSpots() : [],
    sig = l.join(",") + "|" + (P || []).join(",");
  if (old && old.dataset.sig === sig && old.isConnected) return;
  if (old) old.remove();
  var ref = document.getElementById("crlayer");
  if (!l.length || !ref || !ref.parentNode) return;
  var g = el("g", { id: "crbpick", "pointer-events": "none" }),
    d = function (a) {
      return a
        .map(function (n) {
          return cells[n].d;
        })
        .join("");
    };
  ref.parentNode.insertBefore(g, ref.nextSibling);
  g.dataset.sig = sig;
  el("path", { d: d(l), fill: "#ffd76a", "fill-opacity": 0.2, stroke: "#ffd76a", "stroke-width": 1.8 }, g);
  if (P.length) el("path", { d: d(P), fill: "#fff", "fill-opacity": 0.45, stroke: "#fff", "stroke-width": 2.8 }, g);
}
/* ---- the end of a contract ---- */
function crBargSeal(e) {
  crSound(e.k);
  var wrap = document.body.classList.contains("mob") ? document.body : document.querySelector(".mapwrap");
  if (!wrap || !document.body.animate || document.hidden) return;
  var old = document.getElementById("crbargfx");
  if (old) old.remove();
  var b = mk("section"),
    q = gqK(),
    still = reduceMo(),
    ms = (e.k === "bsign" ? 2300 : 1700) * q;
  b.id = "crbargfx";
  b.setAttribute("aria-hidden", "true");
  crBargSheet(b, e.id, -1);
  if (e.k === "bsign") {
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 260 46");
    s.setAttribute("class", "crbsig");
    b.appendChild(s);
    var d = "M8 30C22 4 34 4 30 26C28 40 18 38 26 26C36 12 44 16 44 30C52 18 62 14 60 30C72 14 82 14 78 30C92 8 108 4 100 32C116 12 128 18 122 30C140 12 152 18 146 30C170 20 200 18 250 24";
    [["#ff7a3c", 6, 0.35], ["#ffd9a0", 2, 1]].forEach(function (w) {
      var p = el("path", { d: d, fill: "none", stroke: w[0], "stroke-width": w[1], "stroke-opacity": w[2], "stroke-linecap": "round", pathLength: 1, "stroke-dasharray": 1 }, s);
      if (!still) p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 850 * q, easing: "ease-in-out", fill: "both" });
    });
    if (e.by && F[e.by]) b.appendChild(mk("p", "Signed by " + F[e.by].name + ".", "crbw"));
  } else b.appendChild(mk("p", "Everyone refused.", "crbw"));
  wrap.appendChild(b);
  setTimeout(function () {
    b.remove();
  }, ms);
  if (still) return;
  if (e.k === "bsign") b.animate([{ opacity: 1 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: ms, fill: "forwards" });
  else {
    /* it burns from the bottom up, a glowing edge runs ahead of the ash */
    b.animate([{ clipPath: "inset(0 0 0 0)", filter: "brightness(1)" }, { clipPath: "inset(0 0 0 0)", offset: 0.25 }, { clipPath: "inset(0 0 100% 0)", filter: "brightness(.5)" }], { duration: ms, easing: "ease-in", fill: "forwards" });
    if (fxLevel() > 0) {
      var r = b.getBoundingClientRect(),
        f = mk("div");
      f.style.cssText = "position:fixed;z-index:32;pointer-events:none;height:5px;border-radius:3px;background:linear-gradient(90deg,#ff7a3c,#ffd9a0,#ff7a3c,#ffd9a0,#ff7a3c);left:" + r.left + "px;width:" + r.width + "px;top:" + (r.bottom - 5) + "px";
      document.body.appendChild(f);
      f.animate([{ transform: "none", opacity: 0 }, { transform: "none", opacity: 1, offset: 0.25 }, { transform: "translateY(" + -r.height + "px)", opacity: 1 }], { duration: ms, easing: "ease-in", fill: "forwards" });
      setTimeout(function () {
        f.remove();
      }, ms);
    }
  }
}
/* ---- who has signed ---- */
function crBargAny() {
  return Object.keys((G.cr && G.cr.debt) || {}).length > 0;
}
function crDebtShow(k) {
  var o = document.getElementById("crdebts");
  if (o) o.remove();
  o = mk("div");
  o.id = "crdebts";
  var b = mk("div");
  b.setAttribute("role", "dialog");
  b.setAttribute("aria-label", "Dark bargains");
  b.appendChild(mk("b", "📜 " + F[k].name + "’s dark bargains"));
  crDebts(k).forEach(function (id) {
    b.appendChild(mk("p", CRBARG[id].ic + " " + CRBARG[id].n + ": " + CRBARG[id].g));
  });
  b.appendChild(mk("p", "The god can cast Call the Debt in Income. Then " + (k === crMe() ? "you get" : "this player gets") + " a random Bane for each bargain.", "hint"));
  var x = mk("button", "Close"),
    off = function () {
      o.remove();
    };
  x.type = "button";
  x.addEventListener("click", off);
  b.appendChild(x);
  o.appendChild(b);
  o.addEventListener("click", function (e) {
    if (e.target === o) off();
  });
  document.body.appendChild(o);
  x.focus();
}
/* ---- pictures and sounds of the two spells ---- */
CRSPIC.bargain = CRSPIC.debt = function () {};
Object.assign(CRSND, {
  scroll: function () {
    sndNoise({ at: 0, dur: 520, type: "bandpass", f0: 1500, f1: 3200, q: 0.8, gain: 0.045, atk: 0.08 });
    crGroan(120, 62, 49, 900, 0.09);
  },
  /* a pen of fire, then a deep bell */
  bsign: function () {
    sndNoise({ at: 0, dur: 820, type: "highpass", f0: 3800, f1: 2400, q: 0.7, gain: 0.035, atk: 0.1 });
    [98, 147, 233].forEach(function (f, i) {
      sndTone({ at: 860, dur: 2200 - i * 500, type: "sine", f0: f, f1: f * 0.995, gain: 0.15 / (i + 1), atk: 0.004, wet: 0.35 });
    });
    crThud(860, 44, 0.2, 700);
  },
  bash: function () {
    sndNoise({ at: 250, dur: 1300, type: "highpass", f0: 5200, f1: 1800, q: 0.6, gain: 0.06, atk: 0.15 });
    sndNoise({ at: 0, dur: 420, type: "lowpass", f0: 700, f1: 200, q: 0.8, gain: 0.07, atk: 0.04 });
  },
  "s-bargain": function () {},
  "s-debt": function () {
    [0, 150, 290, 420, 540].forEach(function (t, i) {
      sndTone({ at: t, dur: 160, type: "triangle", f0: 1500 - i * 130, f1: 1300 - i * 120, gain: 0.035, atk: 0.002, wet: 0.2 });
      sndNoise({ at: t, dur: 90, type: "bandpass", f0: 3200 - i * 250, f1: 1600, q: 3, gain: 0.05, atk: 0.001 });
    });
    crThud(700, 38, 0.24, 900);
    crGroan(700, 73, 49, 1300, 0.12);
  },
});
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      crBargDraw();
    } catch (e) {
      console.error("The contract", e);
    }
    return r;
  };
  var sl0 = select;
  select = function (n) {
    if (CRBUI.pk && crOn() && G.cr.barg && Date.now() - NOCLICK >= 400) return crBargPick(n);
    return sl0.apply(this, arguments);
  };
  var tc0 = tokClick;
  tokClick = function (n) {
    if (CRBUI.pk && crOn() && G.cr.barg) return Date.now() - NOCLICK < 400 ? undefined : crBargPick(n);
    return tc0.apply(this, arguments);
  };
})();
