/* ===== Deck screen, part 2: pop-ups, battle window, Codex, lobby and menus (same switch as 998-deck-screen.js: SETST.dscr) =====
   Whose look: everything that belongs to your game has your deck's (DSP "own"); menus, lobby, Settings and the Codex are the war camp ("neutral");
   a lobby seat, a deck in the Codex and each half of the battle window have the look of that deck.
   DSPQ = [which box, whose look, which frame]: pop and panel = a painted frame, tip = only colours (it comes and goes with the pointer),
   tab = a small tile, "" = no frame, just its buttons and letters. **A new pop-up needs a row here**, its buttons are found by themselves (DSPNO = left alone).
   The frame is one picture per look and size, given to the box as a border image: it doesn't scroll with the text, nothing in the box is touched when
   it is filled again, and nothing runs. Buttons are the pieces of 998-deck-screen.js (dskOne). CSS: class dlp at the end of 020. */
var DSP = { on: false, R: [], pic: {}, px: 0, mo: null, top: null, ro: null, own: "", raf: 0, q: [], n: 0 };
var DSPQ = [
  ["#arena", "own", "arena"],
  [".lp .sc", "seat", "seat"],
  ["#helpov details.cxdeck", "deck", "seat"],
  [".dkpo.cxdeck", "deck", "tile"],
  [".dkp:not(.dkpm)", "deck", "pop"],
  ["#menu .mp,.hpnl,.dkpm,.crpbox,#seatpick .spbox,#keysov .hpnl,#chrov>div", "neutral", "pop"],
  ["#rulesov .lp", "neutral", ""],
  [".lp .mprev,.lp .gset:not(.lmsub .gset,.rppane)", "neutral", "panel"],
  ["#lobby .lp,#intro,#menu .sandbtn", "neutral", ""],
  ["#spellbook .arbox", "arcana", "panel"],
  ["#polwin .pwbox,#achoice .acbox,#evpop,.trophypop,#chrend", "own", "pop"],
  ["#upop,#cd-fx,#fxmenu,.fxconf,.incbox,.betbox,#ddbar,#chbar,#pickbar,#fxtiles,#jbar,#bkbar,#pabook,.papop,#cargopick,#artpop,#hidpop,#bsum:not(.betbar),#rtpop,#ilp,#mobsplit,#awaypop>div,#amokbar,#rtbar,#rfbar,#pkbar", "own", "panel"],
  ["#rwbar,#mobsheet,#mkbox", "own", ""],
  ["#utip,#fxtip,.fxtip,#mvtip,#fxbanner,#mpick,#chattoast,.menulist,#keymsg,#mkhint,#rndbar,.arwait,#dmgcam", "own", "tip"],
];
var DSPTOP = ".ov,.dkv,.arena,.cpstack,#achoice,#seatpick,#crpop,#polwin,#awaypop,#chrov,#crbook,#intro";
var DSPNO =
  ".hcard button,.swr button,.botrow button,.dkbtn,.clbtn,.dkpo,.dktiles button,.glchips button,.hpchips button,.artile,.ftlk,.lnk,.crpcard,button.card,.chc,[role=switch],.stp,.lsw *,.mkw button,.sandbtn,#l-pvw *,.rdy,.tpl,.cxjump,.pkx";
var DSPSEL = "";
function dspLook(el, w) {
  if (w === "own") return DSP.own;
  var U = dcKit().UI,
    d = w;
  if (w === "deck") d = el.dataset.dk || "";
  if (w === "seat") d = el.dataset.dk || "";
  return U[d] ? d : "neutral";
}
function dspRow(el) {
  for (var i = 0; i < DSPQ.length; i++) if (el.matches(DSPQ[i][0])) return DSPQ[i];
  return null;
}
/* ---------- the frame ---------- */
var DSPE = 18; /* how much of the frame at each side stays unstretched */
function dspArena(cv, L, w, h) {
  var A = dcKit(),
    c = dskCtx(cv),
    d = cv.__d,
    m = Math.round(w / 2);
  L.forEach(function (q, i) {
    A.UI.eclipse.v = q === "eclipse" ? L.v[i] : 0;
    c.setTransform(d, 0, 0, d, (DSKM + i * m) * d, DSKM * d);
    A.uipaint(c, q, "half", i ? w - m : m, h, 0, 0, { s: i ? 1 : -1 });
  });
  A.UI.eclipse.v = 0;
}
function dspPic(key, D, k, w, h, L, f) {
  var p = DSP.pic[key];
  if (p) {
    p.t = ++DSP.n;
    if (p.url) return f(p.url, p.d);
    p.f.push(f);
    return;
  }
  p = DSP.pic[key] = { f: [f], t: ++DSP.n };
  var cv = dskMk(w, h, dskDpr(w, h));
  if (!dskCtx(cv)) return;
  if (L) dspArena(cv, L, w, h);
  else dskDraw(cv, D, k === "tile" ? "panel" : k, w, h, 0, 0, k === "tile" ? { e: 5 } : {});
  p.d = cv.__d;
  p.px = cv.width * cv.height;
  DSP.px += p.px;
  if (!cv.toBlob || !window.URL || !URL.createObjectURL) return;
  cv.toBlob(function (b) {
    cv.width = cv.height = 0;
    if (!b || DSP.pic[key] !== p) return;
    p.url = URL.createObjectURL(b);
    p.f.forEach(function (g) {
      g(p.url, p.d);
    });
    p.f = [];
    dspSweep();
  });
}
/* pictures no box shows any more are thrown away, the oldest first */
function dspSweep() {
  var max = document.body.classList.contains("mob") ? 5e6 : 12e6;
  if (DSP.px <= max) return;
  var use = {};
  DSP.R.forEach(function (el) {
    if (el.isConnected && el.__dsp) use[el.__dsp.key] = 1;
  });
  Object.keys(DSP.pic)
    .filter(function (k) {
      return !use[k] && DSP.pic[k].url;
    })
    .sort(function (a, b) {
      return DSP.pic[a].t - DSP.pic[b].t;
    })
    .forEach(function (k) {
      if (DSP.px <= max) return;
      DSP.px -= DSP.pic[k].px;
      URL.revokeObjectURL(DSP.pic[k].url);
      delete DSP.pic[k];
    });
}
function dspFrame(el) {
  var q = el.__dsp;
  if (!q || !q.w || !q.h || !q.k || q.k === "tip" || !DSP.on) return;
  /* a box that grows line by line keeps its picture, which is stretched a little in the middle */
  var tall = q.h > 1300,
    h = tall ? 600 : q.k === "arena" ? q.h : Math.ceil(q.h / 24) * 24,
    L = q.k === "arena" ? dspSides() : null,
    v = L ? L.join("+") + L.v : q.D === "eclipse" ? DSK.v : 0,
    key = [q.D, v, q.k, q.w, h].join("|");
  /* a very tall one: a small picture whose sides repeat, the ground in the middle is a plain colour */
  if (q.key === key && q.tall === tall) return;
  q.tall = tall;
  q.key = key;
  try {
    dspPic(key, q.D, q.k, q.w, h, L, function (url, d) {
      if (el.__dsp !== q || q.key !== key || !DSP.on) return;
      /* important: the shrunk copy of the game (scripts/build.js) joins the border rules of .dlpi to one "border: ... !important", and that one takes any weaker border image away */
      el.style.setProperty(
        "border-image",
        "url(" + url + ") " + Math.round((DSKM + DSPE) * d) + (tall ? " / " : " fill / ") + (DSKM + DSPE) + "px / " + DSKM + "px" + (tall ? " stretch round" : ""),
        "important",
      );
      el.classList.add("dlpi");
      el.classList.toggle("dlpt", tall);
    });
  } catch (e) {
    console.error(e);
  }
}
/* the looks of both sides of the battle: [left, right] */
function dspSides() {
  var o = [["neutral", 0], ["neutral", 0]],
    s = (typeof ARN !== "undefined" && ARN && ARN.side) || {},
    U = dcKit().UI,
    got = {};
  Object.keys(s).forEach(function (k) {
    var i = Math.min(1, s[k]);
    k = +k;
    if (got[i] && k !== acting) return;
    got[i] = 1;
    var d = k === CRS ? "corrupt" : isSeat(k) ? momDeck(k) : "";
    if (U[d]) o[i] = [d, d === "eclipse" && ecV(k) < 0 ? 1 : 0];
  });
  var L = [o[0][0], o[1][0]];
  L.v = [o[0][1], o[1][1]];
  return L;
}
/* ---------- finding boxes and their buttons ---------- */
function dspRoot(el) {
  var r = dspRow(el);
  if (!r) return;
  var q = el.__dsp,
    D = dspLook(el, r[1]);
  if (!q) {
    q = el.__dsp = { k: r[2], w: 0, h: 0, own: r[1] === "own" };
    el.classList.add("dlp", "dlp-" + (r[2] || "no"));
    DSP.R.push(el);
    if (r[2] && r[2] !== "tip" && window.ResizeObserver) {
      if (!DSP.ro) DSP.ro = new ResizeObserver(dspSize);
      DSP.ro.observe(el);
    }
  }
  if (q.D !== D || q.v !== (D === "eclipse" ? DSK.v : 0)) {
    q.D = D;
    q.v = D === "eclipse" ? DSK.v : 0;
    dskVarsOn(el, D, r[2] === "tile" || (el.tagName === "DETAILS" && !el.open));
    el.classList.toggle("dlup", !!dcKit().UI[D].up);
    el.dataset.dlk = D;
    dspFrame(el);
  } else if (el.tagName === "DETAILS" && el.open) dcFontOf(dcKit().UI[D]);
  if (q.k === "arena") dspFrame(el);
}
function dspBtns(top) {
  Array.prototype.forEach.call(top.querySelectorAll("button"), dspBtn);
}
function dspBtn(b) {
  if (b.matches(DSPNO)) return;
  var r = b.closest("[data-dlk]");
  if (r) dskOne(b, b.getAttribute("role") === "tab" ? "tab" : b.id === "l-start" ? "next" : "btn", r.dataset.dlk);
}
/* one box on the page or one overlay with boxes in it */
function dspTop(t) {
  if (!DSP.on || !t.matches) return;
  if (t.matches(DSPSEL)) dspRoot(t);
  Array.prototype.forEach.call(t.querySelectorAll(DSPSEL), dspRoot);
  if (t.firstElementChild && (t.closest("[data-dlk]") || t.querySelector("[data-dlk]"))) dspBtns(t);
}
function dspSeen(t) {
  if (t.nodeType !== 1 || !t.matches(DSPSEL + "," + DSPTOP)) return;
  if (!t.__dspo) {
    t.__dspo = 1;
    DSP.mo.observe(t, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "aria-selected", "aria-disabled", "aria-pressed", "disabled", "open", "data-dk"] });
  }
  dspTop(t);
}
function dspSize(E) {
  E.forEach(function (e) {
    var q = e.target.__dsp,
      b = e.borderBoxSize && (e.borderBoxSize[0] || e.borderBoxSize);
    if (!q) return;
    q.w = Math.round(b ? b.inlineSize : e.target.offsetWidth);
    q.h = Math.round(b ? b.blockSize : e.target.offsetHeight);
    dspFrame(e.target);
  });
}
function dspBox() {
  return [document.body, document.querySelector(".mapwrap"), document.querySelector(".side"), document.querySelector(".menu")];
}
function dspStart() {
  DSP.on = true;
  DSPSEL = DSPQ.map(function (q) {
    return q[0];
  }).join(",");
  document.body.classList.add("dlpop");
  if (!window.MutationObserver) return;
  DSP.mo = new MutationObserver(function (R) {
    /* only what changed is looked at again: the Codex has thousands of parts */
    var S = [],
      add = function (t) {
        if (t && t.nodeType === 1 && !t.ownerSVGElement && t.tagName !== "svg" && S.indexOf(t) < 0) S.push(t);
      };
    R.forEach(function (r) {
      var t = r.target;
      if (t.ownerSVGElement) return;
      if (r.type === "attributes") {
        /* a class on something that is neither a box nor a button changes nothing here */
        if (t.tagName === "BUTTON" || t.dataset.dlk) add(t);
        return;
      }
      Array.prototype.forEach.call(r.addedNodes, add);
      if (t.closest) add(t.closest("button"));
    });
    try {
      S.forEach(function (t) {
        if (!t.isConnected) return;
        if (t.tagName === "BUTTON") dspBtn(t);
        else if (t.dataset.dlk && t.__dsp && t.__dsp.D === dspLook(t, (dspRow(t) || [])[1])) dspRoot(t);
        else dspTop(t);
      });
    } catch (e) {
      console.error(e);
    }
    DSP.mo.takeRecords();
  });
  DSP.top = new MutationObserver(function (R) {
    try {
      R.forEach(function (r) {
        Array.prototype.forEach.call(r.addedNodes, dspSeen);
      });
      DSP.R = DSP.R.filter(function (e) {
        if (e.isConnected) return true;
        if (DSP.ro) DSP.ro.unobserve(e);
        return false;
      });
    } catch (e) {
      console.error(e);
    }
    DSP.mo.takeRecords();
  });
  dspBox().forEach(function (b) {
    if (!b) return;
    DSP.top.observe(b, { childList: true });
    Array.prototype.forEach.call(b.children, dspSeen);
  });
  DSP.mo.takeRecords();
}
function dspStop() {
  DSP.on = false;
  document.body.classList.remove("dlpop");
  [DSP.mo, DSP.top, DSP.ro].forEach(function (o) {
    if (o) o.disconnect();
  });
  DSP.ro = null;
  Array.prototype.forEach.call(document.querySelectorAll("[data-dlk]"), function (el) {
    var q = el.__dsp;
    delete el.__dsp;
    delete el.dataset.dlk;
    el.style.removeProperty("border-image");
    el.classList.remove("dlp", "dlpi", "dlpt", "dlup", "dlp-" + ((q && q.k) || "no"));
  });
  dspBox().forEach(function (b) {
    if (b)
      Array.prototype.forEach.call(b.children, function (t) {
        delete t.__dspo;
      });
  });
  Object.keys(DSP.pic).forEach(function (k) {
    if (DSP.pic[k].url) URL.revokeObjectURL(DSP.pic[k].url);
  });
  DSP.pic = {};
  DSP.px = 0;
  DSP.R = [];
  DSP.own = "";
}
function dspSync() {
  var on = !!(UI && deckScreen() && LIB && (LIB.decks || []).length);
  if (!on) {
    if (DSP.on) dspStop();
    return;
  }
  var own = UI.screen === "game" && G ? dskLook() : "neutral",
    v = DSK.v;
  var ch = own !== DSP.own || v !== DSP.v;
  DSP.own = own;
  DSP.v = v;
  if (!DSP.on) dspStart();
  else if (ch)
    DSP.R.forEach(function (el) {
      if (el.isConnected && el.__dsp && (el.__dsp.own || el.__dsp.D === "eclipse")) {
        dspRoot(el);
        dspBtns(el);
      }
    });
}
(function () {
  var r0 = render,
    s0 = showScreen,
    p0 = dskStop;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      dspSync();
    } catch (e) {
      console.error(e);
    }
    return r;
  };
  showScreen = function () {
    var r = s0.apply(this, arguments);
    /* the first menu is on the screen before the pictures are painted */
    setTimeout(function () {
      try {
        dspSync();
      } catch (e) {
        console.error(e);
      }
    }, 0);
    return r;
  };
  /* the pieces of the pop-ups go with those of the screen */
  dskStop = function () {
    var was = DSP.on;
    if (was) dspStop();
    p0.apply(this, arguments);
    if (was) dspSync();
  };
})();
window.RealmDeckPopups = { st: DSP, sync: dspSync, sides: dspSides };
/* ---------- lobby seats: which deck, and one small card of it ---------- */
function dspMini(k, dk) {
  var w = LOBW[k],
    b = w.mini;
  if (!b) {
    var r = mk("div", null, "scrow"),
      t = mk("div", null, "sctx");
    b = w.mini = mk("div", null, "scmini");
    b.setAttribute("aria-hidden", "true");
    w.dd.parentNode.insertBefore(r, w.dd);
    r.appendChild(b);
    r.appendChild(t);
    t.appendChild(w.dd);
    t.appendChild(w.vb);
  }
  var c =
    DSP.on && deckCards() && dk
      ? LIB.cards.filter(function (q) {
          return q.deck === dk;
        })[0]
      : null;
  if (b.dataset.c === (c ? c.id : "")) return;
  b.dataset.c = c ? c.id : "";
  b.innerHTML = "";
  if (!c) return;
  var d = mk("div", null, "hcard");
  d.dataset.look = dk;
  d.appendChild(mk("b", c.name));
  d.appendChild(mk("span", (c.phase || "Any") + " phase", "hph"));
  d.appendChild(mk("span", cardBlurb(c.id, c.text), "ht"));
  b.appendChild(d);
  dcDress(d);
}
(function () {
  var r0 = renderLobby;
  renderLobby = function () {
    var r = r0.apply(this, arguments),
      L = NET.lobby;
    if (!L || UI.screen !== "lobby" || !LOBW) return r;
    try {
      for (var k = 1; k <= MAXP; k++) {
        var c = L.cfg[k],
          d = deckById(c.dk || ""),
          dk = c.off || (L.set && L.set.nocards) || !d || d.kind ? "" : c.dk;
        if (LOBW[k].d.dataset.dk !== dk) LOBW[k].d.dataset.dk = dk;
        dspMini(k, dk);
      }
      if (DSP.on) dspTop(document.getElementById("lobby"));
      dcSweep();
    } catch (e) {
      console.error(e);
    }
    return r;
  };
})();
/* ---------- the Codex shows the real card beside its text ----------
   A card is made when its row comes into view and taken away when it leaves, so a deck of 280 cards costs no more than one of 20. */
var DSPIO = null;
function dspCard(r) {
  var q = r.__card,
    d = mk("div", null, "hcard" + (q.tre ? " tre" : ""));
  d.setAttribute("aria-hidden", "true");
  if (!q.tre) d.dataset.look = q.deck;
  d.appendChild(mk("b", q.name));
  d.appendChild(mk("span", q.ph, "hph"));
  d.appendChild(mk("span", q.txt, "ht"));
  return d;
}
/* one card per frame, so that scrolling stays smooth */
function dspNext() {
  if (DSP.raf || !DSP.q.length) return;
  DSP.raf = requestAnimationFrame(function () {
    DSP.raf = 0;
    var r = DSP.q.shift();
    while (r && !(r.__in && r.isConnected && !r.querySelector(".cxshow").firstChild)) r = DSP.q.shift();
    if (r) {
      var d = dspCard(r);
      r.querySelector(".cxshow").appendChild(d);
      dcDress(d);
      dcSweep();
    }
    dspNext();
  });
}
function dspRows(B) {
  if (DSPIO) DSPIO.disconnect();
  DSPIO = null;
  if (!DSP.on || !deckCards() || !window.IntersectionObserver) return;
  DSPIO = new IntersectionObserver(
    function (E) {
      E.forEach(function (e) {
        var s = e.target.querySelector(".cxshow");
        e.target.__in = e.isIntersecting;
        if (e.isIntersecting && !s.firstChild) DSP.q.push(e.target);
        else if (!e.isIntersecting && s.firstChild) s.innerHTML = "";
      });
      dspNext();
    },
    { root: B, rootMargin: "120px 0px" }
  );
  Array.prototype.forEach.call(B.querySelectorAll(".cxcard"), function (r) {
    var b = r.querySelector(".hpth b"),
      n = b ? b.textContent.replace(/ ×\d+$/, "") : "",
      box = r.closest(".cxdeck"),
      c =
        box &&
        LIB.cards.filter(function (q) {
          return q.name === n && (box.dataset.dk === "chaos" || q.deck === box.dataset.dk);
        })[0],
      t = box
        ? null
        : TROWS.filter(function (q) {
            return q.n === n;
          })[0];
    if (!c && !t) return;
    r.__card = c ? { name: n, deck: c.deck, ph: (c.phase || "Any") + " phase", txt: cardBlurb(c.id, c.text) } : { name: n, tre: 1, ph: "Treasure", txt: "Pick one of three: " + t.a.n + ", " + t.b.n + " or " + t.c.n + "." };
    var w = mk("div", null, "cxbody");
    while (r.firstChild) w.appendChild(r.firstChild);
    r.appendChild(mk("div", null, "cxshow"));
    r.appendChild(w);
    r.classList.add("cxtwo");
    DSPIO.observe(r);
  });
}
(function () {
  var h0 = helpShow;
  helpShow = function (w) {
    var r = h0.apply(this, arguments),
      B = document.getElementById("hp-body");
    try {
      if (B) dspRows(B);
      if (B && DSP.on && CODEXSUB === "trophy") dcDressAll(B);
    } catch (e) {
      console.error(e);
    }
    return r;
  };
})();
/* ---------- spells in the Spellbook are real cards too ---------- */
(function () {
  var o0 = arBookOpen;
  arBookOpen = function () {
    var r = o0.apply(this, arguments),
      box = document.getElementById("spellbook");
    if (!box || !DSP.on || !deckCards()) return r;
    try {
      Array.prototype.forEach.call(box.querySelectorAll(".artile"), function (t) {
        t.classList.add("hcard");
        t.dataset.look = "arcana";
        t.querySelector("i").className = "hph";
        t.querySelector("p").className = "ht";
      });
      box.classList.add("arnew");
      dcDressAll(box);
    } catch (e) {
      console.error(e);
    }
    return r;
  };
})();
