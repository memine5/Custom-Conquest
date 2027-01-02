/* ===== Deck screen: the hand area, bars, top bar and side panel in the material of the player's deck =====
   Settings, Gameplay: SETST.dscr = null (not chosen: on, PC and phone), true or false, for this screen only. The drawings are docs/ui-art/*.js, one copy for
   the review page and the game (dcKit().UI, uipaint). Everything stays a real element with its text and id; only a canvas (dskcv) lies behind it.
   DSKQ = which elements get which piece; a new button in the top bar or the side panel is found by itself (DSKNO = left as it is).
   A MutationObserver notices new or changed elements, a ResizeObserver tells their size (so nothing measures the page), a picture is painted once per
   look, piece, size and state and used again (dskTake). It only moves while it is pointed at, and a bar once when its value changes.
   body.dlook + colours as variables (--ka titles, --kt text, --kb buttons, --kf letters ...); CSS at the end of 020. */
var DSK = { D: "", v: 0, on: false, pool: [], px: 0, ro: null, mo: null, wake: [], raf: 0, last: 0, val: {}, sz: {}, szn: 0, n: 0, hand: null };
var DSKM = 26;
var DSKQ = [
  ["head", ".top"],
  ["ground", ".side"],
  ["step", "#phases>.ph"],
  ["gold", "#hud>.chip2"],
  ["next", "#nextph,#mobl-next"],
  ["tab", "#handbar .pvtab,.side>.tabs>button"],
  ["bar", "#manabar,#oathbar,#songbar,#eclbar,.patronbar>.pad,#dskoff"],
  ["orn", "#dskorn"],
  ["panel", ".side .card"],
  ["btn", ".top button,.actas,.side button,#mobmenu,#mobcards,#mobrec,#mobundo,#mobl-undo,#mobhx,#mobdrw"],
];
var DSKNO = "#tipline button,.tipoff,.tipx,.bstep button,#nextph button,.hcard button,.oldlook,.lnk,#mobtip button,.sht,.shm";
/* where to look: never through the whole page, the map alone has thousands of shapes */
var DSKIN = [
  [".top", ".top,#phases>.ph,#nextph,button,.actas,#hud>.chip2"],
  [".side", ".side,#hud>.chip2,button,.card"],
  ["#handbar", ".pvtab,#manabar,#oathbar,#songbar,#eclbar,.patronbar>.pad,#dskoff,#dskorn"],
];
var DSKID = ["nextph", "mobl-next", "mobmenu", "mobcards", "mobrec", "mobundo", "mobl-undo", "mobhx", "mobdrw"];
function dskAll(f) {
  DSKIN.forEach(function (q) {
    var r = document.querySelector(q[0]);
    if (!r) return;
    if (q[0] !== "#handbar") f(r);
    Array.prototype.forEach.call(r.querySelectorAll(q[1]), f);
  });
  DSKID.forEach(function (i) {
    var e = document.getElementById(i);
    if (e && !e.closest(".top")) f(e);
  });
}
function deckScreen() {
  return SETST.dscr === null ? !window.__NODECK : SETST.dscr;
}
/* whose look: the own deck; spectators, No deck and Chaos = war camp; the god and champions = corrupted */
function dskLook() {
  var U = dcKit().UI;
  if (document.body.classList.contains("spec")) return "neutral";
  if (acting === CRS) return "corrupt";
  var d = isSeat(acting) ? momDeck(acting) : "";
  return U[d] ? d : "neutral";
}
function dskKind(el) {
  if (el.matches(DSKNO)) return "";
  for (var i = 0; i < DSKQ.length; i++) if (el.matches(DSKQ[i][1])) return DSKQ[i][0];
  return "";
}
/* ---------- what a piece shows now ---------- */
function dskChipCol(el) {
  var d = el.querySelector(".dot"),
    m = d && /var\((--[\w-]+)\)/.exec(d.getAttribute("style") || "");
  return m ? dskCol(m[1]) : (d && d.style.borderColor) || "#c9a050";
}
/* a kingdom's real colour; asking the page is slow right after a redraw, so the answer is kept until the colours change */
function dskCol(v) {
  if (DSK.cs !== applyFac.sig) {
    DSK.cs = applyFac.sig;
    DSK.col = {};
  }
  var n = /^(?:var\()?(--[\w-]+)/.exec(v);
  if (!n) return v;
  return DSK.col[n[1]] || (DSK.col[n[1]] = getComputedStyle(document.documentElement).getPropertyValue(n[1]).trim() || "#c9a050");
}
function dskBar(el) {
  var k = acting,
    f = (G && G.fx) || {},
    D = DSK.D,
    s;
  if (el.id === "dskoff") return D === "pact" ? { met: 0, v: 0, off: 1 } : { v: 0, max: 100, notes: [], off: 1 };
  if (D === "arcana" && (s = f.ar && f.ar[k])) return { v: s.mana, max: arMax(k) };
  if (D === "oath" && (s = f.oa && f.oa[k])) return { v: s.faith };
  if (D === "eclipse" && (s = f.ec && f.ec[k])) return { v: s.v };
  if (D === "chord" && (s = f.ch && f.ch[k]))
    return {
      v: s.list.length,
      full: !!s.go,
      notes: s.list.map(function (c) {
        return { March: "b", Strike: "r", Mend: "g" }[c] || "b";
      }),
    };
  if (D === "pact" && (s = f.pa && f.pa[k])) {
    var m = el.classList.contains("ok") ? 1 : el.classList.contains("idle") && s.pop && s.pop.ok === false ? -1 : 0;
    return { met: m, v: m };
  }
  return { v: 0, max: 100, notes: [] };
}
function dskX(el, kind) {
  if (kind === "step") {
    var P = el.parentNode.children,
      i = Array.prototype.indexOf.call(P, el),
      on = 99;
    Array.prototype.forEach.call(P, function (p, j) {
      if (p.classList.contains("on")) on = j;
    });
    return { st: on === 99 ? 2 : i < on ? 0 : i === on ? 1 : 2, first: !i, last: i === P.length - 1 };
  }
  if (kind === "gold") return { me: el.classList.contains("on") ? 1 : 0, col: dskChipCol(el) };
  if (kind === "next") return el.disabled || /^(Waiting|Locked)/.test(el.textContent) ? { off: 1 } : { lit: 1 };
  if (kind === "tab") return { on: el.classList.contains("on") || el.getAttribute("aria-selected") === "true" ? 1 : 0 };
  if (kind === "bar") return dskBar(el);
  if (kind === "orn") return { own: F[acting] ? dskCol(F[acting].c) : "#c9a050" };
  if (kind === "btn")
    return {
      i: el.parentNode ? Array.prototype.indexOf.call(el.parentNode.children, el) % 4 : 0,
      off: el.disabled || el.getAttribute("aria-disabled") === "true" ? 1 : 0,
      sel: el.getAttribute("aria-pressed") === "true" || (el.classList.contains("on") && el.id !== "planrun") ? 1 : 0,
    };
  return {};
}
/* ---------- pictures ---------- */
function dskDpr(w, h) {
  var d = Math.min(2, window.devicePixelRatio || 1);
  /* wide calm grounds need no more than this on a phone */
  if (w * h > 26000 && document.body.classList.contains("mob")) d = Math.min(d, 1.5);
  /* a very tall box (a long log) is painted a little coarser */
  return Math.min(d, Math.max(0.6, Math.sqrt(1.7e6 / (w * h))));
}
function dskDraw(cv, D, kind, w, h, a, t, X) {
  var A = dcKit(),
    d = cv.__d,
    c = dskCtx(cv),
    z = kind === "bar" || kind === "orn" ? h / 52 : 1,
    v0 = A.UI.eclipse.v;
  if (!c) return;
  A.UI.eclipse.v = D === "eclipse" ? DSK.v : 0;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, cv.width, cv.height);
  c.setTransform(d * z, 0, 0, d * z, DSKM * d, DSKM * d);
  A.uipaint(c, D, kind, w / z, h / z, X.sel && a < 0.7 ? 0.7 : a, t, X);
  if (X.off) A.uigrey(cv);
  A.UI.eclipse.v = v0;
  DSK.n++;
}
/* a still picture is kept in plain memory, else every one of them gets a layer of its own on the graphics card */
function dskCtx(cv) {
  return cv.getContext("2d", { willReadFrequently: !cv.__live });
}
function dskMk(w, h, d, live) {
  var cv = document.createElement("canvas");
  cv.className = "dskcv";
  cv.setAttribute("aria-hidden", "true");
  cv.__d = d;
  cv.__live = live;
  cv.width = Math.ceil((w + 2 * DSKM) * d);
  cv.height = Math.ceil((h + 2 * DSKM) * d);
  cv.style.width = w + 2 * DSKM + "px";
  cv.style.height = h + 2 * DSKM + "px";
  return cv;
}
/* cuts the empty margin off a finished picture: small buttons were mostly margin, and the browser lays that together too */
function dskTrim(cv) {
  var c = dskCtx(cv);
  if (!c || !c.getImageData) return cv;
  var W = cv.width,
    H = cv.height,
    D = c.getImageData(0, 0, W, H).data,
    l = W,
    r = -1,
    t = -1,
    b = -1,
    x,
    y,
    o;
  if (!D || D.length < W * H * 4) return cv;
  for (y = 0; y < H; y++) {
    o = y * W * 4 + 3;
    for (x = 0; x < l && !D[o + x * 4]; x++);
    if (x === W) continue;
    if (x < l) l = x;
    for (x = W - 1; x > r && !D[o + x * 4]; x--);
    if (x > r) r = x;
    if (t < 0) t = y;
    b = y;
  }
  if (r < 0) return cv;
  /* whole screen points, so the picture stays sharp */
  var d = cv.__d,
    g = Math.floor(l / d),
    k = Math.floor(t / d),
    w = Math.min(W, Math.ceil((r + 1) / d) * d) / d - g,
    h = Math.min(H, Math.ceil((b + 1) / d) * d) / d - k,
    n = cv.cloneNode(false);
  n.__d = d;
  n.width = Math.round(w * d);
  n.height = Math.round(h * d);
  n.style.width = n.width / d + "px";
  n.style.height = n.height / d + "px";
  n.style.left = g - DSKM + "px";
  n.style.top = k - DSKM + "px";
  dskCtx(n).drawImage(cv, -Math.round(g * d), -Math.round(k * d));
  return n;
}
/* A finished picture becomes a plain image: a dozen canvases that move with every redraw cost a slow phone a third of its
   frames, images cost next to nothing. The canvas is shown until the image is ready, then the two change places. */
function dskFix(cv) {
  if (!cv.toBlob || !window.URL || !URL.createObjectURL || !window.Image || !Image.prototype.decode) return;
  cv.toBlob(function (b) {
    if (!b || DSK.pool.indexOf(cv) < 0) return;
    var im = new Image();
    im.className = "dskcv";
    im.alt = "";
    im.setAttribute("aria-hidden", "true");
    im.draggable = false;
    im.decoding = "sync";
    im.style.cssText = cv.style.cssText;
    im.src = URL.createObjectURL(b);
    im.decode().then(
      function () {
        var i = DSK.pool.indexOf(cv),
          el = cv.__el,
          q = el && el.__dsk;
        if (i < 0) return URL.revokeObjectURL(im.src);
        ["__d", "__px", "__key", "__el", "__w", "__h"].forEach(function (k) {
          im[k] = cv[k];
        });
        DSK.pool[i] = im;
        if (q && q.cv === cv) q.cv = im;
        if (cv.parentNode) cv.parentNode.replaceChild(im, cv);
        if (DSK.mo) DSK.mo.takeRecords();
        cv.width = cv.height = 0;
      },
      function () {
        URL.revokeObjectURL(im.src);
      }
    );
  });
}
/* a picture for this key: one that nobody uses any more, a copy of one in use, or a new one */
function dskTake(key, D, kind, w, h, X) {
  var P = DSK.pool,
    twin = null,
    i,
    cv;
  for (i = P.length - 1; i >= 0; i--)
    if (P[i].__key === key) {
      if (!P[i].parentNode || !P[i].isConnected) {
        cv = P.splice(i, 1)[0];
        P.push(cv);
        return cv;
      }
      twin = P[i];
    }
  if (twin) {
    cv = document.createElement("canvas");
    cv.className = "dskcv";
    cv.setAttribute("aria-hidden", "true");
    cv.__d = twin.__d;
    cv.width = twin.__w;
    cv.height = twin.__h;
    cv.style.cssText = twin.style.cssText;
    dskCtx(cv).drawImage(twin, 0, 0);
  } else {
    cv = dskMk(w, h, dskDpr(w, h));
    dskDraw(cv, D, kind, w, h, 0, 0, X);
    if (kind !== "strip" && window.CanvasRenderingContext2D) cv = dskTrim(cv);
  }
  cv.__key = key;
  cv.__w = cv.width;
  cv.__h = cv.height;
  cv.__px = cv.width * cv.height;
  DSK.px += cv.__px;
  /* before it joins the pool: a picture that is not in the page yet must not be thrown away */
  if (DSK.px > (document.body.classList.contains("mob") ? 9e6 : 14e6)) dskSweep();
  P.push(cv);
  dskFix(cv);
  return cv;
}
function dskDrop(c) {
  DSK.px -= c.__px;
  if (c.tagName === "IMG") URL.revokeObjectURL(c.src);
  else c.width = c.height = 0;
}
function dskSweep() {
  var max = (document.body.classList.contains("mob") ? 9e6 : 14e6) * 0.7;
  DSK.pool = DSK.pool.filter(function (c) {
    if (DSK.px <= max || c.isConnected) return true;
    dskDrop(c);
    return false;
  });
}
function dskPaint(el) {
  var q = el.__dsk;
  if (!q || !q.w || !q.h) return;
  var X = q.X,
    D = q.D || DSK.D,
    key = [D, DSK.v, q.k, q.w, q.h, q.sig].join("|");
  if (q.cv && q.cv.__key === key) {
    if (q.cv.parentNode !== dskHost(el)) dskPut(el, q.cv);
    return;
  }
  /* a woken piece goes on being drawn; it gets its still picture when it has calmed down */
  if (q.mv || q.wake || q.live || (DSKBL.n && dskBlink(el))) return dskAwake(el);
  /* a bar goes from the value it had to the new one */
  if (q.k === "bar" && !X.off && typeof X.v === "number" && DSK.D !== "pact" && DSK.D !== "chord") {
    var id = acting + DSK.D,
      o = DSK.val[id];
    DSK.val[id] = X.v;
    if (o !== undefined && o !== X.v && !dskStill()) {
      q.mv = { from: o, to: X.v, u: 0 };
      return dskAwake(el);
    }
  }
  var old = q.cv;
  q.cv = dskTake(key, D, q.k, q.w, q.h, X);
  if (old && old !== q.cv && old.parentNode === dskHost(el)) old.remove();
  dskPut(el, q.cv);
}
/* a closed box shows nothing but its title line, so its frame hangs on that */
function dskHost(el) {
  return (el.tagName === "DETAILS" && el.querySelector(":scope>summary")) || el;
}
function dskPut(el, cv) {
  cv.__el = el;
  dskHost(el).appendChild(cv);
  if (DSK.mo) DSK.mo.takeRecords();
}
/* ---------- awake ---------- */
/* Blood: a tab is an eye and blinks once when it is clicked. The click often makes the tab anew, so its name is kept, not the element */
var DSKBL = { n: "", t: 0 };
function dskBlink(el) {
  var u = (performance.now() - DSKBL.t) / 280;
  return u < 1 && el.__dsk.k === "tab" && DSKBL.n === el.textContent.slice(0, 4) ? Math.sin(u * 3.14) : 0;
}
function dskStill() {
  return reduceMo() || fxLevel() === 0;
}
function dskAwake(el) {
  var q = el.__dsk;
  if (!q || !q.w) return;
  if (!q.live) {
    if (q.cv) q.cv.remove();
    q.cv = dskMk(q.w, q.h, dskDpr(q.w, q.h), 1);
    q.live = 1;
    q.a = q.a || 0;
    q.t = 0;
    dskPut(el, q.cv);
    dskLive(el, 0);
  }
  if (DSK.wake.indexOf(el) < 0) DSK.wake.push(el);
  if (!DSK.raf) {
    DSK.last = 0;
    DSK.raf = requestAnimationFrame(dskTick);
  }
}
function dskLive(el, dt) {
  var q = el.__dsk,
    X = Object.assign({ l: q.l || [0, 0], dn: q.dn || 0 }, q.X),
    m = q.mv,
    bl = DSKBL.n && dskBlink(el);
  if (bl) X.bl = bl;
  q.a = Math.max(0, Math.min(1, q.a + (q.wake && !X.off ? dt : -dt) * 4.5));
  q.t = q.a > 0 || m ? q.t + dt : 0;
  if (m) {
    m.u = Math.min(1, m.u + dt / 0.6);
    var u = m.u * m.u * (3 - 2 * m.u);
    X.v = m.from + (m.to - m.from) * u;
    X.mv = Math.sin(m.u * 3.14);
    if (m.u >= 1) q.mv = null;
  }
  dskDraw(q.cv, q.D || DSK.D, q.k, q.w, q.h, q.a * q.a * (3 - 2 * q.a), q.t, X);
  return q.a > 0 || q.wake || q.mv || bl;
}
function dskTick(n) {
  var dt = Math.min(0.05, DSK.last ? (n - DSK.last) / 1000 : 0.016);
  DSK.last = n;
  DSK.wake = DSK.wake.filter(function (el) {
    var q = el.__dsk;
    if (!q || !q.live) return false;
    if (!el.isConnected || !(DSK.on || DSP.on)) {
      q.live = q.wake = 0;
      return false;
    }
    if (dskLive(el, dt)) return true;
    q.live = 0;
    q.cv.remove();
    q.cv = null;
    dskPaint(el);
    return false;
  });
  DSK.raf = DSK.wake.length ? requestAnimationFrame(dskTick) : 0;
}
function dskPoint(e, on) {
  if (!(DSK.on || DSP.on) || !e.target.closest) return;
  var el = e.target.closest(".dskb");
  while (el && el.__dsk && !/^(btn|tab|next|bar|orn)$/.test(el.__dsk.k)) el = el.parentNode && el.parentNode.closest(".dskb");
  if (!el || !el.__dsk) return;
  if (!on && e.relatedTarget && el.contains(e.relatedTarget)) return;
  var q = el.__dsk;
  if (q.X.off || (on && q.wake && e.type === "pointerover")) return;
  q.wake = on ? 1 : 0;
  q.dn = e.type === "pointerdown" ? 1 : 0;
  if (q.dn && q.k === "tab" && dcKit().UI[q.D || DSK.D].bl && !dskStill()) {
    DSKBL.n = el.textContent.slice(0, 4);
    DSKBL.t = performance.now();
  }
  if (on && e.clientX) {
    var r = el.getBoundingClientRect();
    q.l = [((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1];
  }
  /* a finger leaves no pointer behind */
  if (e.pointerType === "touch" && on) setTimeout(function () { q.wake = 0; }, 900);
  if (!dskStill()) return dskAwake(el);
  if (!q.w || !q.cv) return;
  if (on) {
    if (!q.live) {
      q.cv.remove();
      q.cv = dskMk(q.w, q.h, dskDpr(q.w, q.h), 1);
      q.live = 1;
      dskPut(el, q.cv);
    }
    dskDraw(q.cv, q.D || DSK.D, q.k, q.w, q.h, 1, 0.6, q.X);
  } else {
    q.live = 0;
    q.cv.remove();
    q.cv = null;
    dskPaint(el);
  }
}
/* ---------- finding the elements ---------- */
function dskSeat(el, k) {
  var P = el.parentNode;
  return [k, VPS.w, document.body.className, el.id || (P.id || P.className) + ":" + Array.prototype.indexOf.call(P.children, el), k === "panel" ? "" : el.textContent].join("|");
}
function dskScan() {
  if (!DSK.on) return;
  dskAll(function (el) {
    var k = el.__dsk ? el.__dsk.k : dskKind(el);
    if (k) dskOne(el, k, "");
  });
  if (DSK.mo) DSK.mo.takeRecords();
}
/* one element: k = which piece, D = its look ("" = the look of the screen) */
function dskOne(el, k, D) {
    var q = el.__dsk;
    if (!q) {
      q = el.__dsk = { k: k, D: D, a: 0, t: 0, w: 0, h: 0, sk: dskSeat(el, k) };
      /* a button that was made again is as big as the one before it: its picture is there at once, without a second layout */
      var z = DSK.sz[q.sk];
      if (z) {
        q.w = z[0];
        q.h = z[1];
      }
      el.classList.add("dskb", "dsk-" + k);
      dskRo().observe(el);
    } else if (q.D !== D) q.D = D;
    /* a copied label brings a copied (empty) picture along */
    if (el.id === "mobl-next")
      Array.prototype.forEach.call(el.querySelectorAll(".dskcv"), function (c) {
        if (c !== q.cv) c.remove();
      });
    q.X = dskX(el, k);
    q.sig = JSON.stringify(q.X);
    if (k === "btn") el.classList.toggle("dsksel", !!q.X.sel);
    if (q.X.off !== undefined) el.classList.toggle("dskof", !!q.X.off);
    if (q.w) {
      if (q.live && q.cv.parentNode !== dskHost(el)) dskPut(el, q.cv);
      dskPaint(el);
    }
}
/* tells how big a piece is, without measuring the page */
function dskRo() {
  if (!DSK.ro) DSK.ro = window.ResizeObserver ? new ResizeObserver(dskSize) : { observe: function () {}, disconnect: function () {} };
  return DSK.ro;
}
function dskSize(E) {
  if (!(DSK.on || DSP.on)) return;
  /* sizes come with the event: nothing makes the page lay itself out again */
  var hand = 0;
  E.forEach(function (e) {
    var el = e.target,
      q = el.__dsk,
      b = e.borderBoxSize && (e.borderBoxSize[0] || e.borderBoxSize);
    if (el.id === "handbar") hand = 1;
    if (!q) return;
    var w = Math.round(b ? b.inlineSize : el.offsetWidth),
      h = Math.round(b ? b.blockSize : el.offsetHeight);
    if (w === q.w && h === q.h && q.cv) return;
    q.w = w;
    q.h = h;
    if (w) {
      if (DSK.szn++ > 600) {
        DSK.sz = {};
        DSK.szn = 0;
      }
      DSK.sz[q.sk] = [w, h];
    }
    if (q.live) {
      q.live = 0;
      q.cv.remove();
      q.cv = null;
    }
    try {
      dskPaint(el);
    } catch (x) {
      console.error(x);
    }
  });
  if (hand) dskHand();
}
/* ---------- the hand area ---------- */
/* one picture as tall as the open hand; it lies right under the hand and only moves up and down with it */
function dskHand() {
  var H = document.getElementById("handbar"),
    s = DSK.hand;
  if (!DSK.on || !H) return;
  if (!s || !s.isConnected) {
    s = DSK.hand = document.createElement("div");
    s.id = "dskhand";
    s.setAttribute("aria-hidden", "true");
    H.parentNode.insertBefore(s, H);
  }
  var w = H.offsetWidth,
    h = H.offsetHeight;
  s.hidden = !w || !h;
  if (s.hidden) return;
  H.style.setProperty("--dskw", H.clientWidth + "px");
  var cs = getComputedStyle(H),
    fix = cs.position === "fixed",
    H1 = Math.max(h, fix ? 0 : parseFloat(document.documentElement.style.getPropertyValue("--hmax")) || 0),
    top = H.offsetTop,
    left = H.offsetLeft;
  s.style.position = fix ? "fixed" : "absolute";
  s.style.zIndex = (parseInt(cs.zIndex) || 6) - 1;
  s.style.left = left + "px";
  s.style.width = w + "px";
  /* on a PC the box stays and only the picture in it slides (cheap); its lower part is cut off */
  s.style.height = H1 + DSKM + "px";
  s.style.top = (fix ? top : top + h - H1) - DSKM + "px";
  var key = [DSK.D, DSK.v, w, H1].join("|"),
    cv = s.firstChild;
  if (!cv || cv.__key !== key) {
    if (cv) cv.remove();
    cv = dskMk(w, H1, dskDpr(w, H1));
    dskDraw(cv, DSK.D, "strip", w, H1, 0, 0, {});
    cv.__key = key;
    s.appendChild(cv);
    /* its middle colour, for the row that stays above the cards of a sideways phone */
    var m = document.createElement("canvas"),
      mc = m.getContext("2d");
    m.width = m.height = 1;
    if (mc) {
      mc.drawImage(cv, cv.width * 0.3, cv.height * 0.4, cv.width * 0.4, cv.height * 0.3, 0, 0, 1, 1);
      var px = mc.getImageData(0, 0, 1, 1);
      if (px) document.body.style.setProperty("--kmid", "rgb(" + Array.prototype.slice.call(px.data, 0, 3).join(",") + ")");
    }
  }
  cv.style.transform = "translateY(" + (fix ? 0 : H1 - h) + "px)";
}
/* bar, count and tabs in one row that stays when the cards are scrolled */
function dskRow() {
  var H = document.getElementById("handbar");
  if (!H) return;
  var r = H.querySelector(":scope>.dskrow");
  if (!DSK.on) return;
  if (!r) {
    r = mk("div", null, "dskrow");
    r.appendChild(mk("div", null, "dskin"));
  }
  if (H.firstChild !== r) H.insertBefore(r, H.firstChild);
  var I = r.firstChild,
    put = function (s) {
      Array.prototype.forEach.call(H.querySelectorAll(s), function (e) {
        if (e.parentNode === I) return;
        /* a newer one replaces the one that is in the row already */
        Array.prototype.forEach.call(I.querySelectorAll(s), function (o) { o.remove(); });
        I.appendChild(e);
      });
    },
    U = dcKit().UI[DSK.D];
  put("#manabar,#oathbar,#songbar,#eclbar,#patronbar");
  put("#oathpill");
  put(".hfull");
  put(".pvtabs");
  var bar = I.querySelector("#manabar,#oathbar,#songbar,#eclbar,#patronbar"),
    pill = I.querySelector("#oathpill"),
    e = I.querySelector("#dskorn,#dskoff"),
    want = bar ? "" : U.bar ? "dskoff" : "dskorn";
  if (pill && bar && pill.parentNode !== bar) bar.appendChild(pill);
  if (e && e.id !== want) {
    e.remove();
    e = null;
  }
  if (want && !e) {
    e = document.createElement("div");
    e.id = want;
    e.setAttribute("aria-hidden", "true");
    I.appendChild(e);
  }
  if (bar && bar.id === "songbar" && !bar.dataset.dt) {
    bar.dataset.dt = 1;
    var L = ((G.fx.ch || [])[acting] || { list: [] }).list;
    if (L.length) bar.title += " Chords in your Song: " + L.join(", ") + ".";
  }
}
/* ---------- on and off ---------- */
function dskVars() {
  var K = dcKit().UI[DSK.D];
  dskVarsOn(document.body, DSK.D);
  [".top", ".side", "#handbar"].forEach(function (q) {
    klOn(document.querySelector(q), K.lt);
  });
  document.body.classList.toggle("dlup", !!dcKit().UI[DSK.D].up);
}
/* the colours and letters of a look as variables on an element: the screen has its own, a pop-up in another look too */
function dskVarsOn(el, D, nofont) {
  var K = dcKit().UI[D],
    /* the title of the battle window and the menu over it stay dark, also for a white look */
    ar = K.lt && /^(arena|rwbar)$/.test(el.id),
    c = ar ? Object.assign({}, K.c, K.dc) : K.c,
    g = ar ? K.dc.g : K.g,
    s = el.style,
    dark = function (q) {
      return parseInt(q.slice(1, 3), 16) * 0.3 + parseInt(q.slice(3, 5), 16) * 0.59 + parseInt(q.slice(5, 7), 16) * 0.11 < 120;
    },
    V = { a: c.a, t: c.tx, b: c.btn, tab: c.tab, on: c.on, st: c.st, nx: c.nx, rim: K.b, rd: K.bd, g0: g[0], g1: g[1], f: K.f + ",Alegreya,Georgia,serif", w: K.fw || "400", bw: (K.bw || 92) + "px" };
  V.nxs = dark(c.nx) ? "0 1px 0 rgba(255,255,255,.45)" : "0 1.5px 0 rgba(0,0,0,.35)";
  V.ts = K.ts || "none";
  V.sts = dark(c.st) ? "none" : "0 0 4px #120a10,0 0 4px #120a10,0 1px 2px #120a10";
  Object.keys(V).forEach(function (k) {
    s.setProperty("--k" + k, V[k]);
  });
  if (!nofont) dcFontOf(K);
}
function dskSync() {
  /* not before the game screen was opened: the decks are not all there yet */
  var on = !!(G && UI && UI.screen === "game" && document.body.classList.contains("booted") && deckScreen());
  if (on) {
    var D = dskLook(),
      v = D === "eclipse" ? dcNight() : 0;
    if (!DSK.on || D !== DSK.D || v !== DSK.v) {
      DSK.D = D;
      DSK.v = v;
      if (!DSK.on) dskStart();
      dskVars();
      document.body.dataset.look = D;
      dskHand();
    }
    dskRow();
    dskScan();
  } else if (DSK.on && UI && (UI.screen === "game" || !deckScreen())) dskStop();
}
function dskStart() {
  DSK.on = true;
  document.body.classList.add("dlook");
  if (!DSK.mo && window.MutationObserver) DSK.mo = new MutationObserver(function () {
    try {
      dskRow();
      dskScan();
    } catch (x) {
      console.error(x);
    }
  });
  [".top", ".side", "#handbar"].forEach(function (q) {
    var e = document.querySelector(q);
    if (DSK.mo) DSK.mo.observe(e, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "aria-selected", "aria-disabled", "aria-pressed", "disabled"] });
  });
  dskRo().observe(document.getElementById("handbar"));
}
function dskStop() {
  DSK.on = false;
  if (DSK.mo) DSK.mo.disconnect();
  if (DSK.ro) DSK.ro.disconnect();
  DSK.ro = null;
  document.body.classList.remove("dlook", "dlup");
  [".top", ".side", "#handbar"].forEach(function (q) {
    document.querySelector(q).classList.remove("klight", "kdark");
  });
  delete document.body.dataset.look;
  if (DSK.hand) DSK.hand.remove();
  DSK.hand = null;
  Array.prototype.forEach.call(document.querySelectorAll(".dskb"), function (el) {
    var q = el.__dsk;
    if (q && q.cv) q.cv.remove();
    el.classList.remove("dskb", "dskof", "dsksel", "dsk-" + (q ? q.k : ""));
    delete el.__dsk;
  });
  DSK.pool.forEach(dskDrop);
  DSK.pool = [];
  DSK.px = 0;
  DSK.wake = [];
  var r = document.querySelector("#handbar>.dskrow");
  if (r) {
    r.remove();
    if (G) renderHandBar();
  }
}
(function () {
  var r0 = render,
    h0 = renderHandBar;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      dskSync();
    } catch (e) {
      console.error(e);
    }
    return r;
  };
  renderHandBar = function () {
    var r = h0.apply(this, arguments);
    try {
      if (DSK.on) dskRow();
    } catch (e) {
      console.error(e);
    }
    return r;
  };
  document.addEventListener("pointerover", function (e) { dskPoint(e, 1); }, { passive: true });
  /* an eye follows the pointer, only while something is awake */
  document.addEventListener("pointermove", function (e) {
    for (var i = 0; i < DSK.wake.length; i++) {
      var q = DSK.wake[i].__dsk;
      if (!q || !q.wake || !/^(tab|orn)$/.test(q.k) || !DSK.wake[i].contains(e.target)) continue;
      q.l = [(e.offsetX / q.w) * 2 - 1, (e.offsetY / q.h) * 2 - 1];
    }
  }, { passive: true });
  document.addEventListener("pointerout", function (e) { dskPoint(e, 0); }, { passive: true });
  document.addEventListener("pointerdown", function (e) { dskPoint(e, 1); }, { passive: true });
  document.addEventListener("pointerup", function (e) { if (e.pointerType !== "touch") dskPoint(e, 1); }, { passive: true });
})();
window.RealmDeckScreen = { on: deckScreen, st: DSK, look: dskLook, sync: dskSync };
