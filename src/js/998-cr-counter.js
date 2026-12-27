/* ===== Corruption, step 3: stopping the god's surprise spells =====
   A surprise spell is shown first (G.cr.run.p) and happens a moment later, so nothing has to be undone. When a player can really stop it, the
   host waits CRCT ms instead (G.cr.run.cu = when that ends) and marks the shown card (entry in G.cr.fxq gets cn). Every screen then shows a
   line that runs out; who holds a counter card stays a secret. The first intent {a:"counter"} wins. Omens can't be stopped. */
var CRCT = 6000,
  CRCW = null;
/* the cards of this kingdom that can stop a spell right now */
function crCtrCards(k) {
  var C = ensureCards(),
    out = [];
  if (!crOn() || !k || sSilenced(k) || isBot(k)) return out;
  ["fate-counterspell", paId("Unweave")].forEach(function (id) {
    if ((C.hand[k] || []).indexOf(id) < 0) return;
    if (C.lock && C.lock[k] && C.lock[k].cid === id && C.lock[k].t === G.turn) return;
    if (id !== "fate-counterspell" && !paOn(k)) return;
    out.push(id);
  });
  if (arCanCounter(k) && !arLock(k, arId("Counterspell"))) out.push(arId("Counterspell"));
  return out;
}
function crCtrAny() {
  return seatKs().some(function (k) {
    return crCtrCards(k).length > 0;
  });
}
/* host, right after a spell was shown: how long it waits, or 0 */
function crCtrOpen(R) {
  if (!R || !R.p || CRSPELL[R.p.id].nc || !crCtrAny()) return 0;
  R.cu = Date.now() + CRCT + 300;
  var e = G.cr.fxq[G.cr.fxq.length - 1];
  if (e && e.k === "cast") e.cn = 1;
  return CRCT + 300;
}
function crCtrOn() {
  var R = crOn() && G.cr.run;
  return !!(R && R.p && !R.p.land && R.cu && Date.now() < R.cu);
}
/* on every screen: the spell that can still be stopped, as {id, rem} */
function crCtrWin() {
  if (!CRCW || !crOn()) return null;
  var rem = CRCT - (Date.now() - CRCW.t0);
  if (rem <= 0 || CRCW.g !== G.turn) {
    CRCW = null;
    return null;
  }
  return { id: CRCW.id, rem: rem };
}
function crCtrHand() {
  try {
    renderHandBar();
    renderPend();
  } catch (e) {}
}
/* the kingdoms this screen may answer for, the one being looked at first */
function crCtrMine() {
  var me = csSeat();
  return [me]
    .concat(
      seatKs().filter(function (k) {
        return k !== me && ctl(k);
      }),
    )
    .map(function (k) {
      return { k: k, c: ctl(k) ? crCtrCards(k) : [] };
    })
    .filter(function (x) {
      return x.c.length;
    })[0];
}
function crCtrSeen(e, rem) {
  CRCW = { id: e.id, t0: Date.now() - (rem ? CRCT - rem : 0), g: G.turn };
  crCtrHand();
}
/* somebody comes back into the game while a spell can still be stopped (cw = time left, only in what guests are sent) */
function crCtrBack(q) {
  if (!G.cr.cw || UI.screen !== "game") return;
  var e = q
    .filter(function (x) {
      return x.cn;
    })
    .pop();
  if (!e || e.s === CRPLAY.cs || G.cr.cw < 500) return;
  CRPLAY.cs = e.s;
  crCastShow(e, G.cr.cw);
}
function crCtrGone() {
  if (!CRCW) return;
  CRCW = null;
  crCtrHand();
}
function crDoCounter(k, cid) {
  var R = G.cr.run,
    id = cid || "fate-counterspell";
  if (crCtrCards(k).indexOf(id) < 0) return sSilenced(k) ? SILMSG : id === arId("Counterspell") ? "You need 10 mana for Counterspell." : "You can’t play that card now.";
  var p = R.p,
    S = CRSPELL[p.id],
    C = ensureCards(),
    nm = cardById(id).name;
  R.p = null;
  delete R.cu;
  /* the mana is gone, but the god may cast something else in its place */
  var ca = G.cr.cast;
  if (ca && ca.t === G.turn) {
    ca.n = Math.max(0, ca.n - 1);
    if (p.ids0)
      ca.hit = ca.hit.filter(function (x) {
        return p.ids0.indexOf(x) < 0;
      });
  }
  if (id === arId("Counterspell")) arSt(k).mana -= 10;
  else {
    C.hand[k].splice(C.hand[k].indexOf(id), 1);
    C.disc[k].push(id);
  }
  crFx({ k: "cut", id: p.id, by: k, cid: id, at: [] });
  G.cfxNext = { cid: id, at: [], sac: [], q: {} };
  annCard(k, id);
  log("⚡ " + F[k].name + "’s " + nm + " stops " + S.n + ".");
  chPush({ k: k, c: id, at: -1, y: "p", l: "Stops " + S.n + ", a spell of the Waking God." });
  if (id === paId("Unweave")) {
    var d = paSt(k).dems.filter(function (x) {
      return !x.met && !paDef(x.id).chk(x);
    })[0];
    if (d) {
      paResolve(k, d, false);
      log("🌹 The Patron is displeased. " + F[k].name + " fails the open Demand.");
    }
  }
  crArm(1900 * gqK());
  return "";
}
(function () {
  var d0 = doCounter;
  doCounter = function (k, cid) {
    if (crOn() && !G.pend) return crCtrOn() ? crDoCounter(k, cid) : G.cr.run && G.cr.run.p ? "This spell can’t be stopped any more." : "There is nothing to counter.";
    return d0.apply(this, arguments);
  };
  /* teammates never counter each other */
  var c0 = counterNeeded;
  counterNeeded = function () {
    return crOn() ? false : c0.apply(this, arguments);
  };
  /* no running away while a spell waits for an answer */
  var a0 = applyIntent0;
  applyIntent0 = function (from, it) {
    if (it && (it.a === "move" || it.a === "slip") && G && G.cr && crCtrOn()) return "Wait a moment: the god is casting a spell.";
    return a0.apply(this, arguments);
  };
})();
/* ---- on the black card: a Counter button for those who can, and a line that runs out ---- */
function crCtrCard(e, d) {
  var w = crCtrWin();
  if (!w || w.id !== e.id) return;
  var m = crCtrMine(),
    ln = mk("i", null, "crline");
  if (m) {
    var b = mk("button", null, "crctr");
    b.type = "button";
    b.appendChild(mk("b", "⚡ Counter"));
    b.appendChild(mk("small", cardById(m.c[0]).name + (m.k === csSeat() ? "" : ", " + F[m.k].name)));
    b.addEventListener("click", function (ev) {
      ev.stopPropagation();
      var er = perform({ a: "counter", as: m.k, cid: m.c[0] });
      if (er) {
        bmsg = er;
        logs.unshift("⚠ " + er);
        render();
      } else b.disabled = true;
    });
    d.appendChild(b);
  } else d.appendChild(mk("span", "It can be countered…", "crcwt"));
  d.appendChild(ln);
  d.classList.add("ctr");
  if (ln.animate) ln.animate([{ transform: "scaleX(" + w.rem / CRCT + ")" }, { transform: "scaleX(0)" }], { duration: w.rem, fill: "forwards" });
}
/* the time is up: button and line leave the card */
function crCtrOver(d) {
  d.classList.remove("ctr");
  Array.prototype.forEach.call(d.querySelectorAll(".crctr,.crline,.crcwt"), function (x) {
    x.remove();
  });
}
/* the card breaks: its cracks burst in the colour of the deck */
function crCutShow(e) {
  CRPLAY.log.push("cut");
  crCtrGone();
  var S = CRSPELL[e.id],
    c = cardById(e.cid),
    dk = c && deckById(c.deck),
    col = (dk && dk.color) || "#c79aff",
    wrap = document.querySelector(".mapwrap"),
    cur = CRSQ.cur;
  CRSQ.log.push("cut:" + e.id);
  CRSQ.q = CRSQ.q.filter(function (x) {
    return x.id !== e.id;
  });
  if (!S || !c || !wrap) return;
  if (!cur || cur.id !== e.id) {
    crCastEnd();
    cur = { id: e.id, t0: Date.now(), at: [], w: "", o: 0 };
    cur.el = crCard(cur, S);
    wrap.appendChild(cur.el);
    CRSQ.cur = cur;
  }
  clearTimeout(cur.pt);
  clearTimeout(cur.et);
  cur.t0 = Date.now();
  var d = cur.el;
  crCtrOver(d);
  d.classList.add("cut");
  /* the card that stopped it shows in the middle: this one stands beside it */
  if (!d.classList.contains("ri")) {
    d.classList.remove("lo");
    d.classList.add(VPS.w < 1100 || document.body.classList.contains("mob") ? "lo" : "le");
  }
  d.style.setProperty("--ck", col);
  Array.prototype.forEach.call(d.querySelectorAll(".crcw"), function (x) {
    x.remove();
  });
  d.appendChild(mk("span", F[e.by].name + "’s " + c.name + " stops " + S.n + ".", "crcw"));
  crSound("cut");
  cur.et = setTimeout(function () {
    if (CRSQ.cur !== cur) return;
    if (!d.animate || reduceMo()) {
      crCastEnd();
      return crCastPump();
    }
    CRSQ.cur = null;
    /* four pieces, each a copy of the card cut to its shape */
    [
      ["0 0,46% 0,40% 48%,0 60%", -46, 34, -9],
      ["46% 0,100% 0,100% 38%,40% 48%", 52, 20, 11],
      ["0 60%,40% 48%,56% 100%,0 100%", -28, 86, -15],
      ["40% 48%,100% 38%,100% 100%,56% 100%", 40, 96, 13],
    ].forEach(function (p) {
      var x = d.cloneNode(true),
        lo = getComputedStyle(d).transform;
      x.style.clipPath = "polygon(" + p[0] + ")";
      x.style.pointerEvents = "none";
      wrap.appendChild(x);
      var base = lo && lo !== "none" ? lo + " " : "";
      x.animate([{ transform: base + "translate(0,0)", opacity: 1 }, { transform: base + "translate(" + p[1] + "px," + p[2] + "px) rotate(" + p[3] + "deg)", opacity: 0 }], { duration: 620, easing: "cubic-bezier(.4,0,.9,.6)", fill: "forwards" });
      setTimeout(function () {
        x.remove();
      }, 640);
    });
    d.remove();
    crCastPump();
  }, 1700 * gqK());
}
CRSND.cut = function () {
  crThud(0, 70, 0.12, 220);
  [2093, 2637, 3136, 3951, 2349].forEach(function (f, i) {
    sndTone({ at: 20 + i * 45, dur: 420 - i * 40, type: "sine", f0: f, f1: f * 0.98, gain: 0.05, atk: 0.002, wet: 0.35 });
  });
  sndNoise({ at: 0, dur: 260, type: "highpass", f0: 5200, f1: 7600, q: 0.7, gain: 0.07, atk: 0.002, wet: 0.2 });
};
Object.assign(window.RealmCr, {
  ctr: { cards: crCtrCards, any: crCtrAny, open: crCtrOpen, on: crCtrOn, win: crCtrWin, seen: crCtrSeen },
  cards: { out: crWhyOut, left: crLeft, strong: crStrong, half: crHalf, safe: crSafe, seen: crSeen, truce: crTruce, wither: crWither },
});
