/* ===== Drag a hand card onto the map to play it ===== */
var CDRAG = null;
function cardDown(ev, d, fn, ok, tip) {
  if (ev.button > 0 || ev.pointerType === "touch" || (ev.target.closest && ev.target.closest("button"))) return;
  var r = d.getBoundingClientRect();
  CDRAG = {
    sx: ev.clientX,
    sy: ev.clientY,
    ox: ev.clientX - r.left,
    oy: ev.clientY - r.top,
    r: r,
    d: d,
    fn: fn,
    ok: ok,
    tip: tip,
    on: false,
    lx: ev.clientX,
    tilt: 0,
    cell: -1,
  };
  window.addEventListener("pointermove", cardMove);
  window.addEventListener("pointerup", cardUp);
  window.addEventListener("pointercancel", cardUp);
}
function cdHov(n) {
  var L = typeof polLayer === "function" ? polLayer() : null,
    o = document.getElementById("cdhov");
  if (o) o.remove();
  if (!L || n < 0 || !cells[n]) return;
  var g = el("g", { id: "cdhov" }, L);
  el("path", { d: cells[n].d, fill: "rgba(255,231,168,.2)" }, g);
  el(
    "path",
    { d: cells[n].bd || cells[n].d, fill: "none", stroke: "#ffe7a8", "stroke-width": 3, "stroke-linejoin": "round" },
    g,
  );
}
/* the card leaves its place: a copy follows the pointer */
function cardLift(D) {
  D.on = true;
  var c = D.d.cloneNode(true);
  /* a copied canvas is empty: bring the picture of the card along */
  var a = D.d.querySelectorAll("canvas");
  Array.prototype.forEach.call(c.querySelectorAll("canvas"), function (e, i) {
    try {
      if (a[i].width) e.getContext("2d").drawImage(a[i], 0, 0);
    } catch (x) {}
  });
  c.classList.remove("polcard");
  c.classList.add("hdrag");
  c.removeAttribute("title");
  c.style.width = D.r.width + "px";
  c.style.height = D.r.height + "px";
  document.body.appendChild(c);
  D.c = c;
  D.d.classList.add("hsrc");
  document.body.classList.add("carddrag");
  try {
    window.getSelection().removeAllRanges();
  } catch (x) {}
}
function cardMove(ev) {
  var D = CDRAG;
  if (!D) return;
  if (!D.on) {
    if (Math.abs(ev.clientX - D.sx) + Math.abs(ev.clientY - D.sy) < 7) return;
    cardLift(D);
  }
  ev.preventDefault();
  var vx = ev.clientX - D.lx;
  D.lx = ev.clientX;
  D.tilt = D.tilt * 0.8 + Math.max(-14, Math.min(14, vx * 0.9)) * 0.2;
  var x = ev.clientX - D.ox,
    y = ev.clientY - D.oy;
  D.c.style.transform = "translate(" + x + "px," + y + "px) rotate(" + D.tilt.toFixed(1) + "deg) scale(1.05)";
  var e = document.elementFromPoint(ev.clientX, ev.clientY),
    om = !D.hand && !!(e && e.closest && e.closest("#map")),
    mp = document.getElementById("map");
  D.over = om;
  if (mp) mp.classList.toggle("dropok", om);
  D.c.classList.toggle("over", om && D.ok);
  D.c.classList.toggle("bad", om && !D.ok);
  hoOver(D, om ? null : e, ev); /* over the hand: a place in it (998-hand-order.js) */
  var n = om ? cellUnder(ev) : -1;
  if (n !== D.cell) {
    D.cell = n;
    cdHov(D.ok ? n : -1);
  }
}
function cardUp(ev) {
  var D = CDRAG;
  CDRAG = null;
  window.removeEventListener("pointermove", cardMove);
  window.removeEventListener("pointerup", cardUp);
  window.removeEventListener("pointercancel", cardUp);
  if (!D || !D.on) return;
  NOCLICK = Date.now();
  cdHov(-1);
  document.body.classList.remove("carddrag");
  var mp = document.getElementById("map");
  if (mp) mp.classList.remove("dropok");
  var c = D.c,
    src = D.d;
  var back = function () {
    var r = src && src.isConnected ? src.getBoundingClientRect() : D.r;
    if (c.animate && !reduceMo()) {
      var a = c.animate(
        [
          { transform: c.style.transform },
          { transform: "translate(" + r.left + "px," + r.top + "px) rotate(0deg) scale(1)" },
        ],
        { duration: 260, easing: "cubic-bezier(.3,.7,.3,1)" },
      );
      a.onfinish = function () {
        c.remove();
        if (src) src.classList.remove("hsrc");
      };
    } else {
      c.remove();
      if (src) src.classList.remove("hsrc");
    }
  };
  if (ev.type !== "pointerup" || !D.over) {
    if (ev.type === "pointerup" && hoDrop(D)) return;
    hoMark(null);
    back();
    return;
  }
  if (!D.ok) {
    back();
    bmsg = D.tip || "You can't play that Event card now.";
    logs.unshift("⚠ " + bmsg);
    render();
    return;
  }
  var n = D.cell;
  if (c.animate && !reduceMo()) {
    var a = c.animate(
      [
        { transform: c.style.transform, opacity: 1 },
        { transform: c.style.transform + " scale(.35)", opacity: 0 },
      ],
      { duration: 240, easing: "ease-in", fill: "forwards" },
    );
    a.onfinish = function () {
      c.remove();
    };
  } else c.remove();
  if (src) src.classList.remove("hsrc");
  try {
    D.fn();
  } catch (x) {}
  if (n >= 0 && fxSt && fxSt.pick) {
    try {
      if (
        fxOpts(acting, fxSt.pick, fxSt.id, fxSt.p).some(function (o) {
          return fxCell(o[0]) === n;
        })
      )
        fxPickCell(n);
    } catch (x) {}
  }
}
