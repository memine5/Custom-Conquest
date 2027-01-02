/* ===== New drawing and discarding: one scene per deck over the real hand =====
   Settings, Gameplay: SETST.ddeal = null (not chosen: on), true or false. The scenes are DEAL[deck] in docs/card-art/deal-*.js (one copy for the review
   page and the game). One canvas lies over the hand while a scene plays, everything on it is worked out from the time; the real cards that take part are
   hidden (class dlhid) and stand exactly where the scene ends. Cards drawn together share one scene.
   DDL.q = scenes: {dk, kind draw / disc, t0 start, T length, keys = what drawCardAnim calls the drawn cards, H = the cards of the hand as the kit wants them}.
   The sounds come from 998-sound-mix; the older ones, shortened to the new length, play when those are not there. Nothing plays with Reduce motion. */
var DDL = { q: [], raf: 0, cv: null, box: null, n: 0 };
function deckDeals() {
  return SETST.ddeal === null ? !window.__NODECK : SETST.ddeal;
}
function dlsOk(dk) {
  return deckDeals() && !reduceMo() && !!window.Path2D && !!(dcKit().DEAL[dk] || 0);
}
function dlsZ() {
  return Math.min(dcZ(), 1.5);
}
/* one card for the kit: where it stands (inside the canvas) and its picture, painted from the real card */
function dlsCard(d, B) {
  var r = d.getBoundingClientRect(),
    A = dcKit(),
    z = dcZ(),
    k;
  if (d.__dc) {
    k = dcK(d);
    k.say = dcSay(d);
  } else {
    /* the old cards: painted plainly in their colours */
    var b = d.querySelector("b"),
      p = d.querySelector(".hph"),
      t = d.querySelector(".ht"),
      dk = deckById(d.dataset.deck),
      cs = getComputedStyle(d);
    k = { w: d.offsetWidth, h: d.offsetHeight, C: { n: b ? b.textContent : "", p: p ? p.textContent : "", t: t ? t.textContent : "", col: d.classList.contains("tre") ? "#c98a2b" : (dk && dk.color) || "#8a6a3a", edge: cs.borderTopColor } };
  }
  k.x = r.left + r.width / 2 - B.x;
  k.y = r.top + r.height / 2 - B.y;
  /* the size the scene asks for: the picture is taken as it is, never painted again */
  k.key = dlsZ().toFixed(2);
  if (d.__dc) {
    /* put together from what the card has already: its material, its words, what grows over them */
    dcPaint(d, 1);
    var p = d.__dcp,
      q = dcMk(p.b.width, p.b.height),
      e = q.getContext("2d");
    e.drawImage(p.b, 0, 0);
    e.setTransform(z, 0, 0, z, A.SKM * z, A.SKM * z);
    var K = A.SKIN[k.dk];
    k.say(e, K.of ? K.of({ v: k.v, nm: k.C.n, x: k.C.t }) : K);
    e.setTransform(1, 0, 0, 1, 0, 0);
    if (p.t) e.drawImage(p.t, 0, 0);
    k.pic = d.matches(".nop,.hsil") ? A.skgrey(q) : q;
  } else {
    var M = A.SKM,
      v = dcMk(Math.ceil((k.w + 2 * M) * z), Math.ceil((k.h + 2 * M) * z)),
      c = v.getContext("2d");
    c.scale(z, z);
    c.drawImage(A.dpic({ w: k.w, h: k.h, C: k.C }, z), M, M, k.w, k.h);
    k.pic = v;
  }
  return k;
}
/* the part of the screen a scene needs: the hand and some room above it, or the surroundings of a card in a pop-up */
function dlsBox(H, one) {
  var r = H.getBoundingClientRect(),
    up = one ? 150 : 270,
    s = one ? 190 : 0,
    x = Math.max(0, r.left - s),
    y = Math.max(0, r.top - up),
    x1 = Math.min(VPS.w, r.right + s),
    y1 = Math.min(VPS.h, r.bottom + (one ? 16 : 0));
  return { x: x, y: y, w: x1 - x, h: y1 - y, E: r.top - y };
}
function dlsCanvas(B, over) {
  var z = dlsZ(),
    c = dcMk(Math.ceil(B.w * z), Math.ceil(B.h * z));
  c.className = "dealcv" + (over ? " dealpop" : "");
  c.style.cssText = "left:" + B.x + "px;top:" + B.y + "px;width:" + B.w + "px;height:" + B.h + "px";
  c.__z = z;
  document.body.appendChild(c);
  return c;
}
function dlsMid(id, B) {
  var e = document.getElementById(id),
    r = e && e.getBoundingClientRect();
  return r && r.width ? [r.left + r.width / 2 - B.x, r.top + r.height / 2 - B.y] : null;
}
/* everything a scene is told; H = its cards, N = numbers of the drawn ones, i = the discarded one */
function dlsG(s, K) {
  var B = s.box,
    g = { k: K, N: [], d: 0, B: B.h, E: B.E, W: B.w, own: (deckById(s.dk) || { color: "#c98a2b" }).color || "#c98a2b", v: 0, T: s.T, K: s.cv.__z };
  g.bar = (s.dk === "arcana" && dlsMid("manabar", B)) || (s.dk === "oath" && dlsMid("oathbar", B)) || [B.w - 96, B.E - 12];
  if (s.dk === "eclipse") g.v = dcNight();
  return g;
}
/* the hand as it stands now */
function dlsHand() {
  return Array.prototype.slice.call(document.querySelectorAll("#handbar .hcard:not(.dchole)"));
}
function dlsHide(s, on) {
  (s.hid || []).forEach(function (d) {
    d.classList.toggle("dlhid", on);
    if (!on && d.__dc) dcPaint(d);
  });
}
/* false = nothing to show; the pictures of the cards are painted one per frame, the scene begins when they are ready */
function dlsStart(s) {
  if (!s.L) {
    var H = document.getElementById("handbar"),
      L = s.pop ? [s.pop] : dlsHand();
    if (!s.pop && (!H || H.hidden || !H.offsetWidth)) return false;
    s.box = dlsBox(s.pop || H, s.pop);
    s.cv = dlsCanvas(s.box, s.pop);
    s.L = L;
    var all = !s.pop && dcKit().DEAL[s.dk].draw.all;
    s.todo = [];
    s.G = dlsG(
      s,
      L.map(function (d, i) {
        var own = s.els.indexOf(d) >= 0,
          off = d.classList.contains("dlhid"),
          k = dlsPlace(d, s.box);
        /* a hand on a phone is longer than the screen: what is far outside is not painted at all */
        if (own) {
          s.G0 = (s.G0 || []).concat([i]);
          s.o = (s.o || []).concat([s.els.indexOf(d)]);
        }
        if (k.x < -k.w * 1.6 || k.x > s.box.w + k.w * 1.6) k.off = 1;
        else if (own || (all && !off)) s.todo.push(i);
        else if (off) k.off = 1;
        return k;
      })
    );
    s.G.N = s.G0 || [];
    if (!s.G.N.length) return false;
  }
  var j = s.todo.shift(),
    w = s.G.N.indexOf(j);
  /* drawn anew in the meantime */
  if (j !== undefined && !s.L[j].isConnected && w >= 0) s.L[j] = s.els[s.o[w]];
  if (j !== undefined && s.L[j].isConnected) {
    var o = s.G.k[j],
      n = dlsCard(s.L[j], s.box);
    /* the places were read together at the start */
    n.x = o.x;
    n.y = o.y;
    s.G.k[j] = n;
  }
  if (s.todo.length) return true;
  s.on = 1;
  s.t0 = performance.now();
  if (!s.pop) hqDeal(s.dk, "draw", s.G.v);
  return true;
}
/* cards that only stand in the hand don't take part: a place is enough */
function dlsPlace(d, B) {
  var r = d.getBoundingClientRect();
  return { x: r.left + r.width / 2 - B.x, y: r.top + r.height / 2 - B.y, w: d.offsetWidth, h: d.offsetHeight, C: { n: "", p: "", t: "", col: "#888" } };
}
function dlsEnd(s) {
  dlsHide(s, false);
  if (s.cv) s.cv.remove();
  s.cv = null;
  s.dead = 1;
}
/* the scene of a card in a pop-up goes along when the pop-up slides to the side */
function dlsFollow(s, n) {
  if (!s.pop.isConnected) return;
  if (n > CPMOVE && s.p0) return;
  var r = s.pop.getBoundingClientRect();
  if (!s.p0) return void (s.p0 = [r.left]);
  s.cv.style.transform = "translate(" + (r.left - s.p0[0]).toFixed(1) + "px,0)";
}
function dlsRun(n) {
  DDL.q = DDL.q.filter(function (s) {
    var t = (n - s.t0) / 1000;
    try {
      if (t < 0) return true;
      if (!s.on) {
        if (dlsStart(s)) return true;
        dlsEnd(s);
        return false;
      }
      if (t >= s.T) {
        dlsEnd(s);
        return false;
      }
      if (s.pop) dlsFollow(s, n);
      var c = s.cv.getContext("2d"),
        z = s.cv.__z,
        D = dcKit().DEAL[s.dk][s.kind];
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, s.cv.width, s.cv.height);
      c.setTransform(z, 0, 0, z, 0, 0);
      c.globalAlpha = 1;
      c.lineCap = c.lineJoin = "round";
      D.fx(c, t, s.G);
      return true;
    } catch (e) {
      console.error("deal " + s.dk + " " + s.kind, e);
      dlsEnd(s);
      return false;
    }
  });
  DDL.raf = DDL.q.length ? requestAnimationFrame(dlsRun) : 0;
}
function dlsGo(s) {
  DDL.n++;
  DDL.q.push(s);
  if (!DDL.raf) DDL.raf = requestAnimationFrame(dlsRun);
}
(function () {
  var da = drawCardAnim,
    ds = dcSnap,
    dp = dcPlay;
  drawCardAnim = function (d, dk, dl, el2, first) {
    var pop = DFXTGT;
    if (!d || !dlsOk(dk)) return da.apply(this, arguments);
    DFXTGT = null;
    var T = dcKit().DEAL[dk].draw.T || 1.5,
      now = performance.now(),
      s;
    if (pop) {
      dcDress(d);
      s = { dk: dk, kind: "draw", t0: now + 30, T: T, els: [d], hid: [d], pop: d };
      dlsHide(s, true);
      return dlsGo(s);
    }
    var key = DCK;
    if (first) {
      s = DDL.q.filter(function (q) {
        return q.dk === dk && q.kind === "draw" && !q.pop && !q.on && now - q.at < 60;
      })[0];
      if (!s) {
        s = { dk: dk, kind: "draw", at: now, t0: now + (hcOn() ? 500 : 40), T: T, els: [], keys: [], hid: [] };
        dlsGo(s);
        if (dcKit().DEAL[dk].draw.warm) dcKit().warm();
      }
      s.keys.push(key);
      s.els.push(d);
      s.hid.push(d);
      hdrawHold(d, s.t0 - now + T * 1000 + 500);
    } else {
      /* the hand was drawn anew in the middle of the scene: the new card takes the place of the old one */
      s = DDL.q.filter(function (q) {
        return q.keys && q.keys.indexOf(key) >= 0;
      })[0];
      if (!s) return;
      var i = s.keys.indexOf(key);
      s.els[i] = d;
      s.hid[i] = d;
    }
    d.classList.add("dlhid");
  };
  dcSnap = function (card) {
    var sn = ds.apply(this, arguments);
    if (!sn) return sn;
    try {
      /* the pictures of a copied card don't come along by themselves */
      var A = card.querySelectorAll(":scope>canvas"),
        B = sn.c.querySelectorAll(":scope>canvas");
      Array.prototype.forEach.call(A, function (a, i) {
        if (B[i] && a.width) B[i].getContext("2d").drawImage(a, 0, 0);
      });
      if (dlsOk(sn.dk)) {
        var H = document.getElementById("handbar"),
          inH = H && H.contains(card),
          D = dcKit().DEAL[sn.dk].disc,
          bx = dlsBox(inH ? H : card, !inH),
          L = inH ? dlsHand() : [card];
        sn.dd = {
          box: bx,
          i: L.indexOf(card),
          all: inH && D.all,
          list: L.map(function (d) {
            return d.dataset.key || "";
          }),
          k: L.map(function (d) {
            return d === card || D.all ? dlsCard(d, bx) : dlsPlace(d, bx);
          }),
        };
      }
    } catch (e) {
      console.error(e);
      sn.dd = null;
    }
    return sn;
  };
  dcPlay = function (sn) {
    if (!sn || !sn.dd || !dlsOk(sn.dk)) return dp.apply(this, arguments);
    var D = dcKit().DEAL[sn.dk].disc,
      s = { dk: sn.dk, kind: "disc", t0: performance.now(), T: D.T || 1.5, box: sn.dd.box, on: 1, hid: [], pop: sn.fol || null };
    s.cv = dlsCanvas(s.box, !!sn.fol);
    var K = sn.dd.k;
    /* a scene in which the neighbours take part: with a single card it has its own version */
    s.G = dlsG(s, K);
    s.G.d = sn.dd.i;
    if (D.solo && K.length === 1) s.G.v = D.solo;
    s.keep = sn.dd.all && K.length > 1;
    s.ids = sn.dd.list;
    dlsGo(s);
    if (s.keep) dlsKeep(s);
    if (!hqDeal(sn.dk, "disc", s.G.v) && sndOk("deck")) sndDeckPlay(sn.dk, "disc", 0, 1500);
    return s.T * 1000;
  };
  window.dcSnap = dcSnap;
  window.dcPlay = dcPlay;
  /* a scene that paints the whole hand hides the real cards, also after the hand was drawn anew */
  function dlsKeep(s) {
    dlsHide(s, false);
    s.hid = dlsHand();
    dlsHide(s, true);
  }
  var rh = renderHandBar;
  renderHandBar = function () {
    var r = rh.apply(this, arguments);
    DDL.q.forEach(function (s) {
      if (s.keep) dlsKeep(s);
    });
    return r;
  };
})();
window.RealmDeckDeals = { on: deckDeals, st: DDL };
