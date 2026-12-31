/* ===== New card effects outside the view (Request KJ) =====
   A card played where this screen is not looking shows its scene in the small action cam window (902) in the corner of the map; the map itself does not
   move. One at a time: a card with more right to it (csPri) takes the window over, any other plays unseen. The window has three layers: the ground
   (with the old ground the scene still hides), the copy of the map, and a canvas that gets the same drawing as the big one. */
var CSCAM = 0;
/* how much of the scene this screen is looking at, 0 to 1 */
function csSeen(W) {
  var M = fmMat(),
    cv = FMV.cv,
    n = 0,
    a = 0,
    low = document.getElementById("handbar"),
    h = cv.__h;
  if (low && low.offsetHeight && getComputedStyle(low).position === "absolute") h -= Math.min(90, low.offsetHeight);
  csEach(W, function (r) {
    var x = M[1] + cells[r].p[0] * M[0],
      y = M[2] + cells[r].p[1] * M[0];
    a++;
    if (x > 12 && x < cv.__w - 12 && y > 12 && y < h - 8) n++;
  });
  return a ? n / a : 1;
}
function csCam(W) {
  if (document.body.classList.contains("inarena") || !document.querySelector(".mapwrap") || String(W.fx.t).slice(0, 2) === "tp") return;
  try {
    fmBox(performance.now());
    CS.seen = csSeen(W);
    if (CS.seen >= 0.5) return;
    if (INSET && (!INSET.card || (INSET.card.main && !INSET.card.main.off && INSET.card.pri >= W.pri))) return;
    var S = W.S[0],
      B = S.B,
      x = S.s > 0 ? B[0] : -B[0] - B[2],
      w = Math.max(210, Math.min(B[2], 420)),
      h = (w * 10) / 16,
      c = cardById(W.fx.cid),
      f = F[W.fx.k];
    x += (B[2] - w) / 2;
    insetOpen(W.fx.at[0] === undefined ? W.rs[0] : W.fx.at[0], {
      card: W,
      box: [x, B[1] + B[3] / 2 - h / 2 + 4, w, h],
      lab: c.name,
      txt: W.fx.trig ? "The Trap of " + f.name + " goes off." : "Played by " + f.name + ".",
    });
    if (!INSET) return;
    /* the row of card pop-ups stays beside the window */
    cpStackEl().style.justifyContent = "flex-start";
    var sv = INSET.sv,
      bx = mk("div", null, "dcbox"),
      g = document.createElement("canvas"),
      q = document.createElement("canvas"),
      d = Math.min(window.devicePixelRatio || 1, mobOn() ? 1.5 : 2);
    sv.parentNode.insertBefore(bx, sv);
    bx.style.height = Math.round((bx.clientWidth * 10) / 16) + "px";
    bx.appendChild(g);
    bx.appendChild(sv);
    bx.appendChild(q);
    g.width = q.width = Math.round(bx.clientWidth * d);
    g.height = q.height = Math.round((bx.clientWidth * 10 * d) / 16);
    INSET.gc = g;
    INSET.fc = q;
    INSET.k = q.width / w;
    csCamGround();
    INSET.gt = performance.now();
  } catch (e) {
    CS.err = e;
  }
}
function csCamGround() {
  var g = INSET.gc,
    c = g.getContext("2d"),
    b = INSET.vb,
    k = INSET.k,
    H = INSET.card.hold;
  c.setTransform(k, 0, 0, k, -b[0] * k, -b[1] * k);
  c.clearRect(b[0], b[1], b[2], b[3]);
  if (!ML.on || !ML.land) return;
  [ML.land, ML.cloud].forEach(function (p) {
    if (p) c.drawImage(p, ML.box[0], ML.box[1], ML.box[2], ML.box[3]);
  });
  if (H && !H.off) c.drawImage(H.cv, H.x, H.y, H.cv.width / H.k, H.cv.height / H.k);
}
/* every frame, after the big canvas */
function csCamDraw(now) {
  var q = INSET.fc,
    W = INSET.card,
    b = INSET.vb,
    k = INSET.k;
  if (!q) return;
  if (now - INSET.gt > 60) {
    INSET.gt = now;
    csCamGround();
  }
  var c = q.getContext("2d");
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, q.width, q.height);
  CSCAM = 1;
  try {
    FMV.acts.forEach(function (a) {
      var t = (now - a.t0) / gqK();
      if (t < 0 || (a.ab === "cs" && a !== W.main)) return;
      c.setTransform(k, 0, 0, k, -b[0] * k, -b[1] * k);
      c.lineCap = c.lineJoin = "round";
      c.globalAlpha = 1;
      a.draw(c, t);
    });
  } catch (e) {
    CS.err = e;
  }
  CSCAM = 0;
}
function csCamEnd(W) {
  if (!INSET || INSET.card !== W) return;
  var me = INSET;
  setTimeout(function () {
    if (INSET === me) insetClose(true);
  }, 700);
  /* the last picture shows the map as it is now */
  setTimeout(function () {
    if (INSET !== me) return;
    csCamGround();
    if (!FMV.acts.length) me.fc.width = me.fc.width;
  }, 60);
}
