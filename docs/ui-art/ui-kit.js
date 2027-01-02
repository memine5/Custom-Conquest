/* ===== The look of the game screen per deck (one copy for the page docs/ui-art.html and, later, the game). Needs docs/card-art/skin-kit.js and the kits before it =====
   UI[look] = {n name, w what it is, d = deck of its cards, f / fw / up letters of the titles, c = colours of the words {a titles, tx text, btn, tab, on tab that is open, st words on the strip, nx words on Next phase}, b / bd = rim and its shadow, g = calm ground of panels [top, bottom], dk = shade over the material for the top bar, lt: 1 = white grounds with dark words (dc = its light words, for places that stay dark, like the title of the battle window; now = tint of the phase that runs),
     mat(c, w, h) = the material fills a rectangle (the kit cuts it to shape), strip(c, w, h, a, t, X) = the hand area, tab(c, w, h, X, a, t) (ts = shadow of its words, bl = it blinks when clicked, X.bl = how far shut), btn(c, w, h, X, a, t, i),
     gd(c, w, h) = faint pattern on the calm grounds, back(c, w, h, e, a, t) = what looks out from behind a frame (both only if the look has them),
     orn(c, w, h, a, t, X) = ornament of 92 x 52, or bar(c, w, h, a, t, X) = the deck's own bar with X.v = its value, bw = its width, and em = its main piece alone, like an ornament}.
   uipaint(c, look, kind, w, h, a, t, X) draws one piece, its corner at 0, 0; a = how awake it is (0 still, 1 pointed at), t = seconds. It may stick out by UIM.
   kinds: strip, tab, btn, orn, bar, next (the same plate for every look), step (phase track, X.st 0 done, 1 now, 2 next), gold (X.col = kingdom), head (top bar), panel, pop, seat, half (battle window, X.s -1 left, 1 right), ground.
   uiskin(element, look, kind, X) puts the picture behind a real element and wakes it up when it is pointed at; nothing runs while nothing is touched. */
var UI = {}, UIM = 26, UIH = {};
function uiat(P, x, y) { return P.map(function (p) { return [p[0] + x, p[1] + y]; }); }
function uirim(x, y, w, h, s, m, k, o) { return uiat(skrim(w, h, s, m, k, o), x, y); }
function uiclip(c, P, soft, f) { c.save(); skpath(c, P, soft); c.clip(); f(); c.restore(); }
function uicut(w, h, q, d) { d = d || 0; return [[q, d], [w - q, d], [w - d, q], [w - d, h - q], [w - q, h - d], [q, h - d], [d, h - q], [d, q]]; }
function uirep(w, s, f) { var n = Math.max(1, Math.round(w / s)), k = w / n, i; for (i = 0; i < n; i++) f(i * k, k, i, n); }
/* the upper edge of the hand area: points from left to right, y = f(x, i) */
function uiedge(w, s, f) { var n = Math.max(2, Math.round((w + 40) / s)), P = [], i; for (i = 0; i <= n; i++) { var x = -20 + ((w + 40) * i) / n; P.push([x, f(x, i)]); } return P; }
/* the ground of the hand area below such an edge; soft = round bumps */
function uiland(c, w, h, P, fill, soft, inside) {
  c.save(); c.beginPath(); c.rect(0, -UIM, w, h + UIM); c.clip(); var i, Q = new Path2D(); Q.moveTo(-30, h + 30); Q.lineTo(P[0][0], P[0][1]); for (i = 1; i < P.length; i++) if (soft && i < P.length - 1) Q.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); else Q.lineTo(P[i][0], P[i][1]); Q.lineTo(w + 30, h + 30); Q.closePath(); c.fillStyle = fill; c.fill(Q); c.save(); c.clip(Q); if (inside) inside(); c.restore(); c.lineWidth = 3.4; c.strokeStyle = BA.o; c.stroke(Q); c.restore();
}
function uiglow(c, w, h, rgb, a) { if (a <= 0) return; var r = h / 2 + UIM - 3, x0 = Math.min(w / 2, h / 2 - 2), n = Math.max(1, Math.round((w - 2 * x0) / 30)), i; for (i = 0; i <= n; i++) sksoft(c, x0 + ((w - 2 * x0) * i) / n, h / 2, r, rgb, 0.55 * a); }
/* planks lying on each other, w x h, n rows */
function uiplanks(c, w, h, n, L, line, k) { var H = h / n, i; for (i = 0; i < n; i++) { c.fillStyle = L[i % L.length]; c.fillRect(0, i * H, w, H + 1); uirep(w, 170, function (x, q, j) { var X = x + q * (0.25 + 0.5 * KIT.rnd(j * 3 + i + k)), y = i * H + H * (0.3 + 0.4 * KIT.rnd(i + j + k)); skline(c, dline([[X - 46, y + 1], [X - 10, y - 1.5], [X + 30, y + 1.5], [X + 58, y]], 4), line, 2); }); if (i) skline(c, [[0, i * H], [w, i * H]], line, 2.6); uirep(w, 260, function (x, q, j) { var X = x + q * (0.2 + 0.6 * KIT.rnd(i * 7 + j + k)); skline(c, [[X, i * H], [X, i * H + H]], line, 2.6); }); } }
/* cut stones in rows */
function uiblocks(c, w, h, H, L, line, k) { var r = 0, y; for (y = 0; y < h; y += H, r++) { var x = -30 * (r % 2) - 8, i = 0; while (x < w) { var q = 44 + 34 * KIT.rnd(i * 5 + r * 3 + k); drr(c, x + 1.4, y + 1.4, q - 2.8, H - 2.8, 5); c.fillStyle = L[Math.floor(KIT.rnd(i + r * 11 + k) * L.length)]; c.fill(); c.lineWidth = 2.4; c.strokeStyle = line; c.stroke(); skline(c, [[x + 8, y + 5], [x + q * 0.6, y + 5]], "rgba(255,255,255,.28)", 2); x += q; i++; } } }
function uirivet(c, x, y, r, col) { eoval(c, x, y, r + 1.8, r + 1.8, BA.o); eoval(c, x, y, r, r, col); eoval(c, x - r * 0.3, y - r * 0.3, r * 0.36, r * 0.34, "#fff"); }

/* an eye with a slit, shut at o 0. C = lid, crease, white, iris */
UIH.slit = function (c, x, y, z, o, l, C) {
  c.save(); c.translate(x, y); c.scale(z, z); var u = Math.max(0.1, o), p = "M-34 0Q0 " + (-8 - 22 * u) + " 34 0Q0 " + (6 + 22 * u) + " -34 0Z"; sfil(c, "M-40 0Q0-42 40 0Q0 38-40 0Z", C[0], 3.2);
  if (o > 0.05) { sfil(c, p, C[2], 2.8); c.clip(new Path2D(p)); eoval(c, 11 * l[0], 4 * l[1], 12.6, 12.6, BA.o); eoval(c, 11 * l[0], 4 * l[1], 10.4, 10.4, C[3]); eoval(c, 11 * l[0], 4 * l[1], 3, 9.4, BA.o); eoval(c, 11 * l[0] - 4, 4 * l[1] - 5, 2.6, 2.4, "#fff"); } else { c.beginPath(); c.moveTo(-31, 1); c.quadraticCurveTo(0, 17, 31, 1); c.lineWidth = 4; c.strokeStyle = C[1]; c.stroke(); }
  c.restore();
};

/* ---------- the pieces that have the same shape in every look ---------- */
var UIP = {
  next: function (c, K, w, h, a, t, X) {
    if (X.lit) uiglow(c, w, h, X.rgb || K.rgb || "255,214,110", 0.75 + 0.25 * a); var P = uicut(w, h, 11); skfill(c, P, 0, K.bd, 4, BA.o); skfill(c, uicut(w, h - 3, 11), 0, K.b, 0);
    var Q = uicut(w - 11, h - 13, 8).map(function (p) { return [p[0] + 5.5, p[1] + 5]; }); uiclip(c, Q, 0, function () { c.translate(5, 5); K.mat(c, w - 10, h - 12); if (K.nx) { c.fillStyle = K.nx; c.fillRect(0, 0, w, h); } if (a > 0) { c.fillStyle = "rgba(255,255,255," + 0.13 * a + ")"; c.fillRect(0, 0, w, h); } }); skfill(c, Q, 0, null, 2.2, BA.o); skline(c, [[13, 2.6], [w - 13, 2.6]], "rgba(255,255,255,.65)", 1.6);
    [[9.5, h / 2 - 1], [w - 9.5, h / 2 - 1]].forEach(function (p) { c.save(); c.translate(p[0], p[1]); sfil(c, "M0-6.5L5 0L0 6.5L-5 0Z", K.b, 2.2); sfil(c, "M0-3.4L2.4 0L0 3.4L-2.4 0Z", X.lit || a > 0 ? "#fff" : K.bd, 0); c.restore(); });
  },
  step: function (c, K, w, h, a, t, X) {
    var q = h * 0.34, P = (X.first ? [[0, 4], [4, 0]] : [[-q * 0.35, 0]]).concat([[w - q * 0.35, 0], [w + q * 0.65, h / 2], [w - q * 0.35, h]], X.first ? [[4, h], [0, h - 4]] : [[-q * 0.35, h], [q * 0.65, h / 2]]); if (X.last) P = (X.first ? [[0, 4], [4, 0]] : [[-q * 0.35, 0]]).concat([[w - 4, 0], [w, 4], [w, h - 4], [w - 4, h]], X.first ? [[4, h], [0, h - 4]] : [[-q * 0.35, h], [q * 0.65, h / 2]]);
    if (X.st === 1) uiglow(c, w, h, K.rgb || "255,214,110", 0.5); skfill(c, P, 0, X.st === 1 ? K.b : X.st ? (K.lt ? "#f4effd" : "#171219") : K.bd, 3, BA.o);
    if (X.st === 1) { uiclip(c, P, 0, function () { c.translate(-8, 0); K.mat(c, w + 20, h); if (K.nx) { c.fillStyle = K.nx; c.fillRect(0, 0, w + 20, h); } if (K.now) { c.fillStyle = K.now; c.fillRect(0, 0, w + 20, h); } }); skfill(c, P, 0, null, 3.4, K.b); skfill(c, P.map(function (p) { return p; }), 0, null, 1.2, BA.o); } else if (!X.st) { uiclip(c, P, 0, function () { c.translate(-8, 0); K.mat(c, w + 20, h); c.fillStyle = K.lt ? "rgba(205,192,234,.6)" : "rgba(14,10,18,.66)"; c.fillRect(0, 0, w + 20, h); }); } else uiclip(c, P, 0, function () { skfill(c, P, 0, null, 2, K.bd); });
    skfill(c, P, 0, null, 1.6, X.st === 1 ? "#fff" : K.bd);
  },
  gold: function (c, K, w, h, a, t, X) {
    var r = h / 2 + (X.me ? 3 : 0); if (X.me) { var P = uicut(w, h, 9); skfill(c, P, 0, K.b, 3.4, BA.o); skfill(c, uiat(uicut(w - 7, h - 7, 7), 3.5, 3.5), 0, K.lt ? "#ffffff" : "#1c1310", 2, BA.o); } else { drr(c, 2, 1, w - 4, h - 2, h / 2 - 1); c.fillStyle = K.lt ? "#ffffff" : "#1c1310"; c.fill(); c.lineWidth = 1.8; c.strokeStyle = K.bd; c.stroke(); }
    var x = X.me ? r - 1 : h / 2, y = h / 2, R = X.me ? r - 3.4 : h / 2 - 4; eoval(c, x, y, R + 4.6, R + 4.6, BA.o); eoval(c, x, y, R + 2.8, R + 2.8, X.col); eoval(c, x, y, R - 0.6, R - 0.6, BA.o); eoval(c, x, y, R - 2, R - 2, "#f2bf3e"); eoval(c, x, y, R * 0.56, R * 0.56, "#c88a1e", X.me ? 2.4 : 1.8); eoval(c, x - R * 0.36, y - R * 0.38, R * 0.18, R * 0.15, "#fff3b8");
  },
  head: function (c, K, w, h) { c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip(); K.mat(c, w, h); c.fillStyle = K.dk; c.fillRect(0, 0, w, h); var g = c.createLinearGradient(0, 0, 0, h); var q = K.lt ? "rgba(120,98,180," : "rgba(0,0,0,"; g.addColorStop(0, q + (K.lt ? ".1)" : ".28)")); g.addColorStop(0.5, q + "0)"); g.addColorStop(1, q + (K.lt ? ".22)" : ".35)")); c.fillStyle = g; c.fillRect(0, 0, w, h); c.restore(); c.fillStyle = BA.o; c.fillRect(0, h - 5, w, 7); c.fillStyle = K.bd; c.fillRect(0, h - 3.6, w, 4.2); c.fillStyle = K.b; c.fillRect(0, h - 3.6, w, 2.2); },
  ground: function (c, K, w, h) { c.fillStyle = skgrad(c, h, [K.g[1], mapMix(K.g[1], "#000000", K.lt ? 0.05 : 0.35)]); c.fillRect(0, 0, w, h); if (K.gd) { c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip(); K.gd(c, w, h); c.restore(); } c.fillStyle = BA.o; c.fillRect(0, 0, 4, h); c.fillStyle = K.bd; c.fillRect(1.4, 0, 2.4, h); },
  /* a frame of the material round a calm ground, e = how thick */
  panel: function (c, K, w, h, a, t, X) {
    var e = X.e || 7, P = uicut(w, h, 8), Q = uiat(uicut(w - 2 * e, h - 2 * e, 5), e, e); if (K.back) K.back(c, w, h, e, a, t); skfill(c, P, 0, K.b, 3.4, BA.o); c.save(); c.beginPath(); [P, Q.slice().reverse()].forEach(function (L) { L.forEach(function (p, i) { c[i ? "lineTo" : "moveTo"](p[0], p[1]); }); c.closePath(); }); c.clip("evenodd"); K.mat(c, w, h, 1); c.restore();
    skfill(c, Q, 0, skgrad(c, h, K.g), 2.6, BA.o); if (K.gd) { uiclip(c, Q, 0, function () { K.gd(c, w, h); }); skfill(c, Q, 0, null, 2.6, BA.o); } skfill(c, uiat(uicut(w - 2 * e - 5, h - 2 * e - 5, 4), e + 2.5, e + 2.5), 0, null, 1.3, K.bd); skfill(c, uicut(w, h, 8, 1.8), 0, null, 1.2, "rgba(255,255,255,.28)");
    if (X.hot) uiclip(c, Q, 0, function () { c.fillStyle = "rgba(255,255,255," + 0.07 * a + ")"; c.fillRect(0, 0, w, h); });
    [[e / 2 + 1, e / 2 + 1], [w - e / 2 - 1, e / 2 + 1], [e / 2 + 1, h - e / 2 - 1], [w - e / 2 - 1, h - e / 2 - 1]].forEach(function (p, i) { if (K.cor) { c.save(); c.translate(p[0], p[1]); K.cor(c, i); c.restore(); } else uirivet(c, p[0], p[1], 3, K.b); });
  },
  pop: function (c, K, w, h, a, t, X) { c.fillStyle = "rgba(0,0,0,.3)"; c.fillRect(6, 8, w - 4, h - 2); UIP.panel(c, K, w, h, a, t, { e: 11 }); },
  seat: function (c, K, w, h, a, t, X) { UIP.panel(c, K, w, h, a, t, { e: 9 }); },
  /* one half of the battle window: open towards the middle */
  half: function (c, K, w, h, a, t, X) { c.save(); c.beginPath(); c.rect(X.s < 0 ? -UIM : 0, -UIM, w + UIM, h + 2 * UIM); c.clip(); c.translate(X.s < 0 ? 0 : -40, 0); UIP.panel(c, K, w + 40, h, 0, 0, { e: 13 }); c.restore(); /* both grounds meet in the same calm dark middle, a clasp holds the frame together */
    var x = X.s < 0 ? w : 0, g = c.createLinearGradient(x, 0, x + X.s * w * 0.62, 0); g.addColorStop(0, "#17121a"); g.addColorStop(1, "rgba(23,18,26,0)"); c.fillStyle = g; c.fillRect(X.s < 0 ? w * 0.38 : 0, 16.6, w * 0.62, h - 33.2);
    c.save(); c.beginPath(); c.rect(X.s < 0 ? -UIM : 0, -UIM, w + UIM, h + 2 * UIM); c.clip(); [7, h - 7].forEach(function (y) { c.save(); c.translate(x, y); sfil(c, "M0-17L17 0L0 17L-17 0Z", K.b, 3.4); sfil(c, "M0-10L10 0L0 10L-10 0Z", K.bd, 2.4); c.restore(); }); c.restore(); },
};
function uipaint(c, D, kind, w, h, a, t, X) {
  var K = UI[D], i; X = X || {}; c.save(); c.lineCap = c.lineJoin = "round"; c.textAlign = "left"; c.textBaseline = "alphabetic";
  if (X.dn) { c.translate(w * 0.01, 2 + h * 0.01); c.scale(0.98, 0.98); }
  if (UIP[kind]) UIP[kind](c, K, w, h, a, t, X); else if (kind === "btn") K.btn(c, w, h, X, a, t, X.i || 0); else if (K[kind]) K[kind](c, w, h, kind === "tab" ? X : a, kind === "tab" ? a : t, kind === "tab" ? t : X);
  c.restore();
}
/* grey and dark: not possible now, or waiting for others */
function uigrey(cv) { var q = document.createElement("canvas"), c; q.width = cv.width; q.height = cv.height; c = q.getContext("2d"); c.drawImage(cv, 0, 0); c.globalCompositeOperation = "saturation"; c.fillStyle = "#777"; c.fillRect(0, 0, q.width, q.height); c.globalCompositeOperation = "multiply"; c.fillStyle = "#8f8f8f"; c.fillRect(0, 0, q.width, q.height); c.globalCompositeOperation = "destination-in"; c.drawImage(cv, 0, 0); c = cv.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(q, 0, 0); }

/* ---------- behind real elements ---------- */
var UIL = [], UIR = 0, UIN = 0; /* awake elements, the running frame, pictures painted so far */
function uidraw(el) {
  var U = el.__ui, cv = U.cv, z = U.z || 1, d = Math.min(2, (window.devicePixelRatio || 1) * z), w = el.offsetWidth, h = el.offsetHeight, W = Math.ceil((w + 2 * UIM) * d), H = Math.ceil((h + 2 * UIM) * d), c; if (!w || !h) return; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; cv.style.width = w + 2 * UIM + "px"; cv.style.height = h + 2 * UIM + "px"; } UIN++;
  c = cv.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.setTransform(d, 0, 0, d, UIM * d, UIM * d); uipaint(c, U.D, U.k, w, h, U.a * U.a * (3 - 2 * U.a), U.t, U.X); if (U.X.off) uigrey(cv);
}
function uiloop(n) {
  var dt = Math.min(0.05, (n - (uiloop.l || n)) / 1000); uiloop.l = n; UIL = UIL.filter(function (el) { var U = el.__ui, on = U.on && !U.X.off, mv = U.to !== undefined && U.X.v !== U.to; U.a = Math.max(0, Math.min(1, U.a + (on ? dt : -dt) * 4.5)); U.t = U.a > 0 ? U.t + dt : 0; if (U.bl > 0) { U.bl = Math.max(0, U.bl - dt); U.X.bl = Math.sin((U.bl / 0.28) * 3.14); } if (mv) { U.u = Math.min(1, U.u + dt / 0.6); U.X.v = U.u >= 1 ? U.to : U.from + (U.to - U.from) * KIT.ez(U.u); U.X.mv = U.u < 1 ? Math.sin(U.u * 3.14) : 0; } uidraw(el); return el.isConnected && (on || U.a > 0 || mv || U.bl > 0); }); UIR = UIL.length ? requestAnimationFrame(uiloop) : 0; if (!UIR) uiloop.l = 0;
}
function uiwake(el) { if (UIL.indexOf(el) < 0) UIL.push(el); if (!UIR) UIR = requestAnimationFrame(uiloop); }
function uistill() { return window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches; }
function uiskin(el, D, kind, X, z) {
  var U = el.__ui; if (!U) {
    U = el.__ui = { a: 0, t: 0, cv: document.createElement("canvas") }; U.cv.className = "uicv"; U.cv.setAttribute("aria-hidden", "true"); el.insertBefore(U.cv, el.firstChild); el.classList.add("uisk");
    if (/^(btn|tab|next|orn|bar|strip)$/.test(kind)) { var go = function (o) { return function (e) { U.on = o; if (e.type === "pointermove" || e.type === "pointerenter") { var r = el.getBoundingClientRect(); U.X.l = [((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1]; } if (e.type === "pointerdown" || e.type === "pointerup") { U.X.dn = e.type === "pointerdown" ? 1 : 0; if (U.X.dn && U.k === "tab" && UI[U.D].bl) U.bl = 0.28; } if (uistill()) { U.a = o ? 1 : 0; U.t = 0.6; uidraw(el); } else uiwake(el); }; }; if (kind !== "strip") { el.addEventListener("pointerenter", go(1)); el.addEventListener("pointermove", function (e) { var r = el.getBoundingClientRect(); U.X.l = [((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1]; }); el.addEventListener("pointerleave", go(0)); el.addEventListener("pointerdown", go(1)); el.addEventListener("pointerup", go(1)); } }
  }
  U.D = D; U.k = kind; U.X = X || {}; U.z = z || 1; U.to = undefined; uidraw(el);
}
/* the bar goes to a new value once, in 0.6 s */
function uival(el, v) { var U = el.__ui; U.from = U.X.v; U.to = v; U.u = uistill() ? 1 : 0; if (uistill()) { U.X.v = v; uidraw(el); } else uiwake(el); }
