/* ===== Choices made on the map (Request JZ): a choice bar question whose answers are spaces (every option has sp: 1) =====
   The spaces glow, a banner (#mpick) at the top of the map says what to pick, and a click or tap on one sends the same chcpick intent
   as a tile. A click anywhere else works as usual. An option with skip: 1 is a button in the banner. Waits while a card, a
   construction or a retreat is being picked, and for the pause between two questions (998-pick-queue). */
var MPK = { on: false, key: "", sent: "", t: 0 };
function mpkNow() {
  var m = G && UI && UI.screen === "game" && !NET.spec && G.cards && G.cards.chc && G.cards.chc[acting];
  if (!chcMap(m) || fxSt || RTSEL || BLD.t || CASPK || PQ.hold > performance.now()) return null;
  return m;
}
function mpkSend(m, j) {
  var key = JSON.stringify(m);
  /* online the answer takes a moment: a second click must not answer the next question */
  if (MPK.sent === key && Date.now() - MPK.t < 1500) return;
  MPK.sent = key;
  MPK.t = Date.now();
  var er = perform({ a: "chcpick", as: acting, j: j });
  if (er) {
    bmsg = er;
    logs.unshift("⚠ " + er);
    MPK.sent = "";
  }
  render();
}
/* true when the click on space n answered the question */
function mpkClick(n) {
  var m = mpkNow(),
    j = -1;
  if (!m || Date.now() - NOCLICK < 400) return false;
  m.opts.forEach(function (o, i) {
    if (!o.skip && +o.v === +n) j = i;
  });
  if (j < 0) return false;
  mpkSend(m, j);
  return true;
}
function mpkDraw() {
  var m = mpkNow(),
    B = document.getElementById("mpick");
  if (!m) {
    if (!MPK.on) return;
    MPK.on = false;
    MPK.key = "";
    if (B) B.remove();
    if (!(fxSt && fxSt.pick)) document.body.classList.remove("fxpick");
    if (!fxSt && !BLD.t && !CASPK) fxHl(null);
    return;
  }
  MPK.on = true;
  fxHl(
    m.opts
      .filter(function (o) {
        return !o.skip;
      })
      .map(function (o) {
        return +o.v;
      }),
  );
  document.body.classList.add("fxpick");
  var key = JSON.stringify(m);
  if (B && MPK.key === key) return;
  if (MPK.key !== key && document.body.classList.contains("mob")) mobCam([0, 0, W, H]);
  MPK.key = key;
  if (B) B.remove();
  var w = document.querySelector(".mapwrap");
  if (!w) return;
  B = mk("div");
  B.id = "mpick";
  B.setAttribute("role", "status");
  var t = mk("span");
  t.appendChild(mk("b", m.title));
  t.appendChild(mk("i", m.hint));
  B.appendChild(t);
  m.opts.forEach(function (o, j) {
    if (!o.skip) return;
    var b = mk("button", o.name);
    b.type = "button";
    b.addEventListener("click", function () {
      mpkSend(m, j);
    });
    B.appendChild(b);
  });
  w.appendChild(B);
}
(function () {
  var s0 = select,
    t0 = tokClick,
    r0 = render;
  select = function (n) {
    if (mpkClick(n)) return;
    return s0.apply(this, arguments);
  };
  tokClick = function (at) {
    if (mpkClick(at)) return;
    return t0.apply(this, arguments);
  };
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      mpkDraw();
    } catch (e) {}
    return r;
  };
})();
