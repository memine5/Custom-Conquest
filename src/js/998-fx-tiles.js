/* Request EY: a card that asks you to choose between named options (Trapper's Cache, Tame the Brood, card lists...) shows the same
   tile pop-up over the hand as the Archmage and Treasure picks, instead of a drop-down in the card panel. */
function fxTileBtn(pk, op) {
  var cur = fxSt.p[pk],
    hit = op.filter(function (x) {
      return String(x[0]) === String(cur);
    })[0],
    b = document.createElement("button");
  b.type = "button";
  b.textContent = hit ? hit[1] + " — change" : "Choose…";
  b.addEventListener("click", function () {
    if (fxSt) {
      fxSt.tl = pk;
      renderFx();
    }
  });
  if (!hit && fxSt.tl === undefined && !fxSt.tlx) fxSt.tl = pk;
  return b;
}
/* a short description for an option that came without one: a card id gives the card text, a unit type gives its stats and keywords */
function fxTileText(v, name) {
  if (typeof v !== "string" || !v) return "";
  try {
    var c = cardById(v);
    if (c && c.text) return cardBlurb(c.id, c.text);
    var d = def(v);
    if (d && d.name) {
      var k = (d.kw || [])
        .filter(function (q) {
          return !/^durable$/i.test(q.n);
        })
        .map(function (q) {
          return q.n;
        });
      return "Level " + d.lvl + ", " + d.hp + " HP, move " + d.move + "." + (k.length ? " " + k.join(", ") + "." : "");
    }
  } catch (e) {}
  return "";
}
function fxTileClose() {
  var o = document.getElementById("fxtiles");
  if (o) o.remove();
}
function fxTileDraw() {
  fxTileClose();
  if (!fxSt || fxSt.tl === undefined || fxSt.tl === null) return;
  var k = acting,
    pk = fxSt.tl,
    op;
  try {
    op = fxOpts(k, pk, fxSt.id, fxSt.p);
  } catch (e) {
    return;
  }
  if (!op || op.length < 2) return;
  var bar = document.createElement("div");
  bar.id = "fxtiles";
  bar.className = "fxtl";
  var hd = document.createElement("div"),
    t = document.createElement("b"),
    sp = document.createElement("span"),
    cn = document.createElement("button");
  hd.className = "pkhd";
  t.textContent = (FXLB[pk] || "Choose").replace(/ ?\(.*?\)/g, "");
  sp.textContent = "Pick one option.";
  cn.type = "button";
  cn.textContent = "Cancel";
  cn.addEventListener("click", function () {
    fxTileClose();
    fxCancel();
  });
  hd.appendChild(t);
  hd.appendChild(sp);
  hd.appendChild(cn);
  bar.appendChild(hd);
  var row = document.createElement("div");
  row.className = "pkrow";
  op.forEach(function (x) {
    var d = document.createElement("div");
    d.className = "hcard pkcard";
    var h = document.createElement("div");
    h.className = "ht";
    h.textContent = x[1];
    d.appendChild(h);
    var tx = x[2] || fxTileText(x[0], x[1]);
    if (tx) {
      var e = document.createElement("div");
      e.className = "hx";
      e.textContent = tx;
      d.appendChild(e);
    }
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = "Pick";
    b.addEventListener("click", function () {
      fxSt.p[pk] = x[0];
      fxSt.tl = undefined;
      fxSt.tlx = 1;
      fxTileClose();
      renderFx();
    });
    d.appendChild(b);
    row.appendChild(d);
  });
  bar.appendChild(row);
  document.body.appendChild(bar);
  var hbx = document.getElementById("handbar");
  if (hbx && !hbx.hidden) {
    var rr = hbx.getBoundingClientRect();
    if (rr.height && !pkOn()) pbPlace(bar, rr);
  }
}
(function () {
  var r0 = renderFx;
  renderFx = function () {
    var r = r0.apply(this, arguments);
    try {
      fxTileDraw();
    } catch (e) {}
    return r;
  };
})();
