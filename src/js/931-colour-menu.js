/* ===== Lobby: the colour of a seat is picked from its own menu; each colour shows its capital castle, town and space decorations ===== */
(function () {
  function clMenu() {
    var v = $g("clpick");
    if (!v) {
      v = document.createElement("div");
      v.id = "clpick";
      v.className = "dkv";
      v.setAttribute("role", "dialog");
      v.setAttribute("aria-modal", "true");
      v.hidden = true;
      document.body.appendChild(v);
      v.addEventListener("click", function (e) {
        if (e.target === v) v.hidden = true;
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && !v.hidden) v.hidden = true;
      });
    }
    return v;
  }
  function mkEl(t, a, p) {
    var e = document.createElementNS(NS, t);
    for (var k in a || {}) e.setAttribute(k, a[k]);
    if (p) p.appendChild(e);
    return e;
  }
  /* a small picture of a colour: a patch of that colour's land with its decorations, a few houses and the castle */
  function clPreview(pc, i) {
    var svg = mkEl("svg", { viewBox: "-46 -32 92 46", class: "clpv", "aria-hidden": "true" }),
      fc = pc.c,
      ty = (typeof MADT !== "undefined" && MADT[pc.dk]) || "field",
      r = mb(i * 11 + 5);
    mkEl("rect", { x: -46, y: -32, width: 92, height: 46, rx: 6, fill: fc }, svg);
    mkEl("rect", { x: -46, y: -32, width: 92, height: 46, rx: 6, fill: "rgba(0,0,0,.18)" }, svg);
    var D = { dk: "", lt: "", st: "", sl: "", ex: "", fl: "", tk: "", bn: "", x: [] };
    [[-38, -4], [-31, 6], [-22, -16], [-40, -20], [38, -2], [31, 8], [24, -18], [41, -22], [-12, 9], [14, 10]].forEach(function (q) {
      maGlyph(D, ty, q[0], q[1], 1.15, r);
    });
    var g = mkEl("g", {}, svg);
    if (D.fl) mkEl("path", { d: D.fl, fill: maMix(fc, 1.28), opacity: 0.35 }, g);
    if (D.dk) mkEl("path", { d: D.dk, fill: maMix(fc, 0.5), opacity: 0.9 }, g);
    if (D.lt) mkEl("path", { d: D.lt, fill: maMix(fc, 1.28), opacity: 0.8 }, g);
    if (D.tk)
      mkEl("path", { d: D.tk, fill: "none", stroke: ty === "frost" ? "#1d5a4a" : ty === "haze" ? "#2a2040" : ty === "ember" ? "#17110d" : "#2b2118", "stroke-width": 1.1, "stroke-linecap": "round", opacity: 0.95 }, g);
    if (D.ex) mkEl("path", { d: D.ex, fill: MAEX[ty] || "#f4f1ea", opacity: 0.95 }, g);
    if (D.bn) mkEl("path", { d: D.bn, fill: "#e9e2cf", stroke: "#3a2f22", "stroke-width": 0.4 }, g);
    if (D.st) mkEl("path", { d: D.st, fill: "none", stroke: maMix(fc, 0.4), "stroke-width": 0.8, "stroke-linecap": "round" }, g);
    maDrawX(mkEl, g, D);
    var o = { th: ty, col: fc, lv: 4 };
    try {
      cityHouse(mkEl, g, -19, 9, 1, o, r);
      cityHouse(mkEl, g, 19, 9, 1, o, r);
      cityHouse(mkEl, g, -9, 11, 0.9, o, r);
      cityCastle(mkEl, g, { x: 0, y: 8, lv: 4, th: ty, col: fc });
    } catch (e) {}
    return svg;
  }
  function openColourMenu(k) {
    var L = NET.lobby,
      w = LOBW[k],
      cur = L && L.cfg[k] ? L.cfg[k].col : 0,
      v = clMenu();
    v.innerHTML = "";
    var p = document.createElement("div");
    p.className = "dkp dkpm";
    var h = document.createElement("div");
    h.className = "dkh";
    var t = document.createElement("div");
    var h2 = document.createElement("h2");
    h2.textContent = "Choose a colour";
    t.appendChild(h2);
    var sub = document.createElement("div");
    sub.className = "hint2";
    sub.textContent = "Each colour has its own castle, town and space decorations. Click one to pick it for " + ((L && L.cfg[k] && L.cfg[k].kn) || "Kingdom " + k) + ".";
    t.appendChild(sub);
    h.appendChild(t);
    var x = document.createElement("button");
    x.type = "button";
    x.textContent = "Close";
    x.addEventListener("click", function () {
      v.hidden = true;
    });
    h.appendChild(x);
    p.appendChild(h);
    var list = document.createElement("div");
    list.className = "clpl";
    PAL.forEach(function (pc, i) {
      if (pc.x) return;
      var taken = !!(w && w.btns[i] && w.btns[i].disabled && i !== cur),
        b = document.createElement("button");
      b.type = "button";
      b.className = "clpo" + (i === cur ? " on" : "");
      b.disabled = taken;
      b.style.borderColor = pc.c;
      b.appendChild(clPreview(pc, i));
      var nm = document.createElement("b");
      nm.textContent = pc.n;
      b.appendChild(nm);
      var st = document.createElement("span");
      st.className = "cxrole";
      st.textContent = taken ? "taken" : i === cur ? "✓ Selected" : "";
      b.appendChild(st);
      b.addEventListener("click", function () {
        v.hidden = true;
        lobbyEdit(k, { col: i });
      });
      list.appendChild(b);
    });
    p.appendChild(list);
    v.appendChild(p);
    v.hidden = false;
  }
  var bl = buildLobbyDom;
  buildLobbyDom = function () {
    bl.apply(this, arguments);
    LOBW.forEach(function (w, k) {
      if (!w || w.cb || !w.btns || !w.btns.length) return;
      var sw = w.btns[0].parentNode,
        b = document.createElement("button");
      b.type = "button";
      b.className = "clbtn";
      b.setAttribute("aria-haspopup", "dialog");
      b.addEventListener("click", function () {
        openColourMenu(k);
      });
      sw.hidden = true;
      sw.parentNode.appendChild(b);
      w.cb = b;
    });
  };
  var rl = renderLobby;
  renderLobby = function () {
    var r = rl.apply(this, arguments);
    try {
      var L = NET.lobby;
      if (!L || UI.screen !== "lobby") return r;
      LOBW.forEach(function (w, k) {
        if (!w || !w.cb) return;
        var pc = PAL[L.cfg[k].col] || PAL[0];
        w.cb.innerHTML = "";
        var dot = document.createElement("span");
        dot.className = "cpsw";
        dot.style.background = pc.c;
        w.cb.appendChild(dot);
        var s = document.createElement("span");
        s.textContent = pc.n;
        w.cb.appendChild(s);
        var ar = document.createElement("span");
        ar.className = "dkar";
        ar.textContent = "▾";
        w.cb.appendChild(ar);
        w.cb.disabled = w.btns.every(function (b) {
          return b.disabled || b.style.display === "none";
        });
        w.cb.title = w.cb.disabled ? "" : "Choose this kingdom’s colour";
      });
    } catch (e) {}
    return r;
  };
  window.RealmColourMenu = { open: openColourMenu };
  /* test hooks */
  window.RealmAJ = { maGlyph: maGlyph, cityCastle: cityCastle, cityHouse: cityHouse, sleetRuneText: sleetRuneText, MADT: MADT, CARDWORDS: CARDWORDS, GTERMS: GTERMS, PAL: PAL, preview: clPreview };
})();
