/* ===== Your kingdom stands out (Request KY) =====
   mySide() = the side this screen plays (a seat, or CRS for champions and the god; on a shared screen the kingdom that is acting), 0 = nobody: spectators,
   or the setting "Highlight my kingdom" is off (SETST.mine). Used by:
   - the land: q.me in mlCells (998-map-look) = own ground is painted slightly brighter (map-art.js); old map: one faint still path in #mklayer
   - the units: myRing(f) for figures (figRing, fmRing), myTok for round tokens (150)
   Everything is still. mkFlash() = the one light-up of your land when you enter the realm (998-overview.js). */
function mySide() {
  if (!G || !SETST.mine || NET.spec || !(isSeat(acting) || acting === CRS) || !F[acting]) return 0;
  return acting;
}
/* a figure's ring: [colour, how much thicker] */
function myRing(f) {
  return f.my && f.ring ? [myBright(f.ring), 1.8] : [f.ring, 1];
}
var MKB = {};
function myBright(c) {
  return (
    MKB[c] ||
    (MKB[c] =
      "#" +
      [1, 3, 5]
        .map(function (i) {
          var v = parseInt(c.slice(i, i + 2), 16);
          return Math.round(v + (255 - v) * 0.4).toString(16).padStart(2, "0");
        })
        .join(""))
  );
}
function myTok(gi, x, y, r) {
  el("circle", { class: "myring", cx: x, cy: y, r: (r + 1.9).toFixed(1), fill: "none", stroke: "#17121c", "stroke-width": 4.6 }, gi);
  el("circle", { class: "myring", cx: x, cy: y, r: (r + 1.9).toFixed(1), fill: "none", stroke: myBright(clCol(mySide())), "stroke-width": 2.8 }, gi);
}
/* is this space land of this side, as far as this screen knows */
function myLand(c, n) {
  var k = mySide();
  return k && isSeat(k) && !c.sea && !c.dungeon && (c.owner === k || c.own2 === k) ? 1 : 0;
}
var MKS = { sig: "" };
function mkOld() {
  var g = document.getElementById("mklayer"),
    d = "";
  if (!newMapOn())
    cells.forEach(function (c, n) {
      if (myLand(c, n) && !fogged(n)) d += c.d;
    });
  if (g && g.isConnected && MKS.sig === d + mySide()) return;
  MKS.sig = d + mySide();
  if (g) g.remove();
  var ref = document.getElementById("roadlayer") || (typeof tokG !== "undefined" && tokG);
  if (!d || !ref || !ref.parentNode) return;
  g = el("g", { id: "mklayer", "pointer-events": "none" });
  ref.parentNode.insertBefore(g, ref);
  el("path", { d: d, fill: myBright(clCol(mySide())), "fill-opacity": 0.2 }, g);
}
/* your land lights up once; only the opacity of one small picture changes */
function mkFlash(delay) {
  var k = mySide(),
    d = [],
    X = [],
    Y = [];
  if (!k || reduceMo() || document.hidden) return 0;
  cells.forEach(function (c, n) {
    if (!myLand(c, n) || fogged(n)) return;
    d.push(c.d);
    (c.d.match(/-?[\d.]+/g) || []).forEach(function (v, i) {
      (i % 2 ? Y : X).push(+v);
    });
  });
  if (!d.length) return 0;
  var K = [{ opacity: 0 }, { opacity: 1, offset: 0.3, easing: "ease-in-out" }, { opacity: 0.8, offset: 0.5 }, { opacity: 0 }],
    T = { duration: 1700, delay: delay || 0, fill: "both", easing: "ease-out" },
    col = myBright(clCol(k)),
    h = document.getElementById("nmin"),
    o;
  if (newMapOn() && h) {
    var x = Math.min.apply(null, X) - 16,
      y = Math.min.apply(null, Y) - 16,
      w = Math.max.apply(null, X) + 16 - x,
      q = Math.max.apply(null, Y) + 16 - y,
      c = (o = document.createElement("canvas")).getContext("2d");
    o.width = w * 1.5;
    o.height = q * 1.5;
    o.className = "nmrun";
    o.style.cssText = "left:" + x + "px;top:" + y + "px;width:" + w + "px;height:" + q + "px";
    c.setTransform(1.5, 0, 0, 1.5, -x * 1.5, -y * 1.5);
    c.lineJoin = "round";
    var p = new Path2D(d.join(""));
    [[col, 16, 0.25], [col, 9, 0.5], ["#fff8e0", 4, 0.9]].forEach(function (s) {
      c.globalAlpha = s[2];
      c.strokeStyle = s[0];
      c.lineWidth = s[1];
      c.stroke(p);
    });
    c.globalCompositeOperation = "destination-out";
    c.globalAlpha = 1;
    c.fill(p);
    c.globalCompositeOperation = "source-over";
    c.globalAlpha = 0.5;
    c.fillStyle = "#fff1c4";
    c.fill(p);
    h.appendChild(o);
  } else {
    o = el("path", { d: d.join(""), fill: "#fff1c4", "fill-opacity": 0.45, stroke: "#fff8e0", "stroke-width": 3, "pointer-events": "none" });
    polLayer().appendChild(o);
  }
  o.animate(K, T).onfinish = function () {
    if (o.width && o.getContext) mlFree(o);
    else o.remove();
  };
  return 1;
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      mkOld();
    } catch (e) {}
    return r;
  };
})();
function mkSettings() {
  var s = document.getElementById("set-mine");
  s.checked = SETST.mine;
  s.addEventListener("change", function () {
    SETST.mine = s.checked;
    setSave();
    if (G) render();
  });
}
window.RealmMine = { side: mySide, land: myLand, flash: mkFlash, bright: myBright };
