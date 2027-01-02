/* ===== The order of the hand (Request KQ) =====
   A button behind the tabs of the hand switches between As drawn (default), Playable first and By phase; dragging a card sideways in the hand (phone:
   press and hold, then slide) makes your own order, which stays until the button is pressed. Only the finished cards change places (hoSort, called in
   renderHandBar before the Treasure cards): `data-key` and every index stay, so playing, discarding, drawing and the number keys need nothing.
   HO.st[seat] = {ids: order as shown, at: turn and phase it was sorted in}. Cards are only sorted anew when the phase changes or the button is pressed, new ones wait
   at the end; while the mouse is over the hand the sorting waits too. The mode is kept in localStorage (realm-handsort), others never see it. */
var HO = { m: "draw", st: {}, go: false, wait: false, flip: null, mark: null, t: null };
var HOMODE = {
  draw: ["As drawn", "Drawn", "Your cards are shown in the order you drew them."],
  play: ["Playable first", "Playable", "Cards you can play now come first, then the ones you can play soonest."],
  phase: ["By phase", "Phase", "Your cards are in the order of the phases."],
  own: ["Your order", "Yours", "You put the cards in this order yourself."],
};
(function () {
  try {
    var m = localStorage.getItem("realm-handsort");
    if (HOMODE[m] && m !== "own") HO.m = m;
  } catch (e) {}
})();
function hoCards(H) {
  return Array.prototype.filter.call(H.querySelectorAll(".hcard[data-key]"), function (d) { return /^t?h:/.test(d.dataset.key); });
}
function hoId(d, k) {
  var q = d.dataset.key.split(":"),
    C = ensureCards();
  return q[0] + ":" + (q[0] === "th" ? (C.th && C.th[k]) || [] : C.hand[k] || [])[+q[1]];
}
/* steps from this phase to the phase of a card, cards for any phase count as playable in `any` */
function hoPhase(id, from, any) {
  var c = cardById(id.replace(/^t?h:/, "")),
    p = c ? PH.indexOf(c.phase) : -1;
  return p < 0 ? any : (p - from + PH.length) % PH.length;
}
function hoSort(H, k) {
  HO.wait = false;
  var L = hoCards(H),
    at = G.turn + "|" + G.ph,
    S = HO.st[k],
    fresh = !S || S.at !== at || HO.go,
    a;
  HO.go = false;
  if (HO.m === "draw") {
    delete HO.st[k];
    return;
  }
  if (L.length < 2) {
    HO.st[k] = { at: at, ids: L.map(function (d) { return hoId(d, k); }) };
    return;
  }
  a = L.map(function (d, i) { return { d: d, i: i, id: hoId(d, k) }; });
  /* the order so far; the same card twice: the one drawn first comes first */
  var old = S ? S.ids.slice() : [],
    left = a.slice(),
    out = [];
  old.forEach(function (id) {
    for (var i = 0; i < left.length; i++)
      if (left[i].id === id) {
        out.push(left.splice(i, 1)[0]);
        return;
      }
  });
  out = out.concat(left);
  if (fresh && S && HO.m !== "own" && S.at !== at && hoHover(H)) {
    /* never under the pointer: it is sorted when the mouse leaves the hand */
    HO.wait = true;
    at = S.at;
  } else if (fresh && HO.m !== "own") {
    out = a;
    out.forEach(function (x) {
      x.p = HO.m === "play" ? (x.d.classList.contains("nop") ? 1 + hoPhase(x.id, G.ph, 0) : 0) : hoPhase(x.id, 0, -1);
      x.n = (x.d.querySelector("b") || x.d).textContent;
    });
    out.sort(function (x, y) { return x.p - y.p || (x.n < y.n ? -1 : x.n > y.n ? 1 : x.i - y.i); });
    if (S && S.at !== at) HO.slide = 1;
  }
  HO.st[k] = { at: at, ids: out.map(function (x) { return x.id; }) };
  if (out.some(function (x, i) { return x.d !== L[i]; })) out.forEach(function (x) { H.appendChild(x.d); });
}
function hoHover(H) {
  try {
    return !mobOn() && H.matches(":hover");
  } catch (e) {
    return false;
  }
}
function hoRects(H) {
  var m = {};
  hoCards(H).forEach(function (d) { m[d.dataset.key] = d.getBoundingClientRect(); });
  return m;
}
/* cards slide from where they were to where they are; only after the button, a drag or a new phase */
function hoSlide(H, was) {
  if (!was || reduceMo()) return;
  var L = hoCards(H),
    now = L.map(function (d) { return d.getBoundingClientRect(); });
  if (Object.keys(was).length !== L.length) return;
  L.forEach(function (d, i) {
    var w = was[d.dataset.key],
      x = w && w.left - now[i].left,
      y = w && w.top - now[i].top;
    if (!w || !d.animate || Math.abs(x) + Math.abs(y) < 2) return;
    d.animate([{ transform: "translate(" + x + "px," + y + "px)" }, { transform: "none" }], { duration: 260, easing: "cubic-bezier(.3,.7,.3,1)" });
  });
}
function hoShow(was) {
  HO.flip = was || hoRects(document.getElementById("handbar"));
  render();
}
function hoNext() {
  var o = ["play", "phase", "draw"];
  HO.m = o[(o.indexOf(HO.m) + 1) % 3];
  HO.go = true;
  try {
    localStorage.setItem("realm-handsort", HO.m);
  } catch (e) {}
  hoShow();
}
/* ---------- dragging inside the hand ---------- */
function hoMark(r) {
  var e = HO.mark;
  if (!r) {
    if (e) e.remove();
    HO.mark = null;
    return;
  }
  if (!e) {
    e = HO.mark = mk("div", null, "homark");
    document.body.appendChild(e);
  }
  e.style.cssText = "left:" + r[0] + "px;top:" + r[1] + "px;width:" + r[2] + "px;height:" + r[3] + "px";
}
/* a finger at the edge of a hand that is longer than the screen moves it along */
function hoRoll(D) {
  var H = document.getElementById("handbar"),
    v = D.vx;
  if (CDRAG !== D || !v || !H) {
    D.roll = 0;
    return;
  }
  H.scrollLeft += v[0];
  H.scrollTop += v[1];
  hoOver(D, H, D.ev, true);
  D.roll = requestAnimationFrame(function () { hoRoll(D); });
}
function hoEdge(D, H, ev) {
  var r = H.getBoundingClientRect(),
    f = function (p, a, b, on) { return !on ? 0 : p < a + 44 ? -7 : p > b - 44 ? 7 : 0; },
    L = hoCards(H),
    x = f(ev.clientX, Math.max(0, r.left), Math.min(innerWidth, r.right), H.scrollWidth > H.clientWidth + 4 && L[0].offsetLeft !== L[1].offsetLeft),
    y = f(ev.clientY, Math.max(0, r.top), Math.min(innerHeight, r.bottom), H.scrollHeight > H.clientHeight + 4);
  D.vx = x || y ? [x, y] : null;
  D.ev = { clientX: ev.clientX, clientY: ev.clientY };
  if (D.vx && !D.roll) D.roll = requestAnimationFrame(function () { hoRoll(D); });
}
/* D = the card that is dragged, e = what is under the pointer (null over the map) */
function hoOver(D, e, ev, rolling) {
  var H = document.getElementById("handbar");
  D.ins = null;
  if (!H || !e || PILEV !== "hand" || !D.d.isConnected || !D.d.dataset.key || !/^t?h:/.test(D.d.dataset.key) || !(D.hand || H.contains(e))) return hoMark(null);
  var L = hoCards(H),
    best = null;
  if (L.length < 2) return hoMark(null);
  if (D.hand && !rolling) hoEdge(D, H, ev);
  var col = L.every(function (d) { return d.offsetLeft === L[0].offsetLeft; });
  L.forEach(function (d, i) {
    var r = d.getBoundingClientRect(),
      dx = ev.clientX - r.left - r.width / 2,
      dy = ev.clientY - r.top - r.height / 2,
      /* another row is further away than any card of this row */
      q = Math.abs(dx) + (Math.abs(dy) > r.height / 2 ? 2000 + Math.abs(dy) : 0);
    if (col) q = Math.abs(dy);
    if (!best || q < best.q) best = { q: q, i: i, r: r, a: col ? dy > 0 : dx > 0 };
  });
  var at = best.i + (best.a ? 1 : 0),
    me = L.indexOf(D.d),
    r = best.r;
  if (at === me || at === me + 1) return hoMark(null);
  D.ins = at;
  hoMark(col ? [r.left, (best.a ? r.bottom : r.top) - 2, r.width, 4] : [(best.a ? r.right + 2 : r.left - 6), r.top, 4, r.height]);
}
function hoDrop(D) {
  hoMark(null);
  var H = document.getElementById("handbar");
  if (D.ins === null || D.ins === undefined || !H || !D.d.isConnected) return false;
  var L = hoCards(H),
    me = L.indexOf(D.d),
    was = hoRects(H),
    k = acting;
  if (me < 0) return false;
  was[D.d.dataset.key] = D.c.getBoundingClientRect();
  L.splice(me, 1);
  L.splice(D.ins > me ? D.ins - 1 : D.ins, 0, D.d);
  HO.m = "own";
  HO.st[k] = { at: G.turn + "|" + G.ph, ids: L.map(function (d) { return hoId(d, k); }) };
  D.c.remove();
  hoShow(was);
  return true;
}
/* a finger: hold a card, then slide it. Before that the finger scrolls the hand as always */
function hoTouch(H) {
  if (H.__ho) return;
  H.__ho = 1;
  function off() {
    if (HO.t) clearTimeout(HO.t.tm);
    HO.t = null;
  }
  H.addEventListener("pointerdown", function (ev) {
    off();
    var d = ev.pointerType === "touch" && PILEV === "hand" && !CDRAG && ev.target.closest && !ev.target.closest("button") && ev.target.closest(".hcard[data-key]");
    if (!d || !/^t?h:/.test(d.dataset.key) || hoCards(H).length < 2) return;
    HO.t = { x: ev.clientX, y: ev.clientY };
    HO.t.tm = setTimeout(function () {
      if (!HO.t || !d.isConnected) return;
      var r = d.getBoundingClientRect(),
        q = HO.t;
      q.on = 1;
      CDRAG = { sx: q.x, sy: q.y, ox: q.x - r.left, oy: q.y - r.top, r: r, d: d, fn: null, ok: false, on: false, lx: q.x, tilt: 0, cell: -1, hand: 1 };
      cardLift(CDRAG);
      CDRAG.c.style.transform = "translate(" + r.left + "px," + (r.top - 8) + "px) scale(1.05)";
      window.addEventListener("pointermove", cardMove);
      window.addEventListener("pointerup", cardUp);
      window.addEventListener("pointercancel", cardUp);
    }, 420);
  });
  H.addEventListener("pointermove", function (ev) {
    if (HO.t && !HO.t.on && Math.abs(ev.clientX - HO.t.x) + Math.abs(ev.clientY - HO.t.y) > 10) off();
  });
  ["pointerup", "pointercancel"].forEach(function (n) { window.addEventListener(n, off); });
  H.addEventListener("touchmove", function (ev) { if (CDRAG && CDRAG.hand && ev.cancelable) ev.preventDefault(); }, { passive: false });
  H.addEventListener("contextmenu", function (ev) { if (HO.t || (CDRAG && CDRAG.hand)) ev.preventDefault(); });
  H.addEventListener("mouseleave", function () {
    if (!HO.wait || CDRAG) return;
    HO.go = true;
    hoShow();
  });
}
/* ---------- the button ---------- */
(function () {
  var r0 = renderHandBar;
  renderHandBar = function () {
    var H = document.getElementById("handbar"),
      was = HO.flip,
      S = HO.st[acting];
    HO.flip = null;
    HO.slide = 0;
    if (!was && H && G && S && HO.m !== "draw" && HO.m !== "own" && S.at !== G.turn + "|" + G.ph && !H.hidden) was = hoRects(H);
    else if (was) HO.slide = 1;
    var r = r0.apply(this, arguments);
    if (!H || H.hidden || PILEV !== "hand") return r;
    hoTouch(H);
    var T = H.querySelector(".pvtabs"),
      n = hoCards(H).length;
    if (T && n > 1) {
      var b = mk("button", "\u21c5 ", "pvtab hosort");
      b.appendChild(mk("span", HOMODE[HO.m][mobOn() ? 1 : 0]));
      b.type = "button";
      b.title = HOMODE[HO.m][2] + " Click to sort differently, or drag a card sideways.";
      b.setAttribute("aria-label", "Sort the hand: " + HOMODE[HO.m][0]);
      b.addEventListener("click", hoNext);
      T.appendChild(b);
    }
    if (HO.slide) hoSlide(H, was);
    return r;
  };
})();
window.RealmHandOrder = { st: HO, next: hoNext, sort: hoSort, ids: function () { return hoCards(document.getElementById("handbar")).map(function (d) { return hoId(d, acting); }); } };
