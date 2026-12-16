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
  t.textContent = (LB[pk] || "Choose") + "";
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
    if (x[2]) {
      var e = document.createElement("div");
      e.className = "hx";
      e.textContent = x[2];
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
    if (rr.height) pbPlace(bar, rr);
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
