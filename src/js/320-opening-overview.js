/* ===== Opening overview: kingdoms, decks and rules ===== */
var INTRO = { seen: {} },
  SBSTART = 0;
function introData(L) {
  var pl = [null],
    dk = [null];
  for (var k = 1; k <= MAXP; k++) {
    pl.push(NET.seats && NET.seats[k] ? String(NET.seats[k].n || "") : "");
    dk.push(L.cfg[k].dk || "");
  }
  var m = modeById(L.set && L.set.mode) || {};
  return {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    mode: { t: crMapOn() ? "Corruption" : psName() || "Classic", d: crMapOn() ? "" : m.d || "" },
    set: JSON.parse(JSON.stringify(L.set || {})),
    mt: L.mt || "random",
    ms: crMapOn() ? (ACT.length > 2 ? "l" : "m") : L.ms || "m",
    pl: pl,
    dk: dk,
    on: NET.role === "host",
  };
}
function introEmbers(host) {
  var e = document.createElement("div");
  e.className = "embers";
  e.setAttribute("aria-hidden", "true");
  for (var i = 0; i < 26; i++) {
    var s = document.createElement("i");
    s.style.left = Math.random() * 100 + "%";
    s.style.animationDelay = -Math.random() * 14 + "s";
    s.style.animationDuration = 9 + Math.random() * 9 + "s";
    s.style.setProperty("--dx", (Math.random() - 0.5) * 120 + "px");
    var z = 1.5 + Math.random() * 2.5;
    s.style.width = z + "px";
    s.style.height = z + "px";
    e.appendChild(s);
  }
  host.appendChild(e);
}
function showIntro(again) {
  if (!G || !G.intro) return;
  var I = G.intro,
    st = I.set || {},
    old = document.getElementById("intro");
  if (old) old.remove();
  var ov = document.createElement("div");
  ov.id = "intro";
  ov.className = "ov";
  ov.setAttribute("role", "dialog");
  ov.setAttribute("aria-labelledby", "in-title");
  introEmbers(ov);
  var P = mk("div", null, "ip");
  ov.appendChild(P);
  var MT = { random: "Random", continent: "Continent", ring: "Inland sea", arch: "Archipelago", isle: "Island", twin: "Twin continents", spine: "Spine", cring: "Ring of isles", fjord: "Fjords", mirror: "Mirror" },
    MS = { s: "Small", m: "Medium", l: "Large" };
  var h = mk("h1", again ? "The Shattered Realm" : "The Conquest begins");
  h.id = "in-title";
  P.appendChild(h);
  P.appendChild(
    mk(
      "p",
      I.mode.t +
        " · " +
        (MS[I.ms] || "Medium") +
        " " +
        (MT[I.mt] || I.mt).toLowerCase() +
        " map" +
        (again ? " · Turn " + G.turn : ""),
      "sub",
    ),
  );
  var grid = mk("div", null, "ikg");
  P.appendChild(grid);
  var seats = actSeats(),
    step = reduceMo() ? 0 : 0.5,
    t0 = reduceMo() ? 0 : 0.45;
  seats.forEach(function (k, i) {
    var col = F[k].c,
      c = mk("div", null, "ikc");
    c.style.setProperty("--kc", col);
    c.style.animationDelay = t0 + i * step + "s";
    var top = mk("div", null, "ikh");
    var sw = mk("span", null, "iksw");
    sw.style.background = col;
    top.appendChild(sw);
    var nm = mk("b", F[k].name);
    nm.style.color = col;
    top.appendChild(nm);
    c.appendChild(top);
    var who = I.pl && I.pl[k] ? I.pl[k] : I.on ? "Open seat" : "Local player";
    var me = NET.role === "guest" ? NET.seat === k : I.on && k === 1;
    c.appendChild(mk("span", who + (me ? " (you)" : ""), "ikp"));
    var cap = cells.filter(function (x) {
      return x.cap === k;
    })[0];
    if (cap) c.appendChild(mk("span", "👑 Capital: " + cap.name, "ikl"));
    var dr = mk("div", null, "ikd");
    if (G.noCards) dr.appendChild(mk("span", "Event cards are turned off", "ikl"));
    else {
      var d = deckById((I.dk && I.dk[k]) || "none") || deckById("none");
      var dot = mk("span", null, "ikdot");
      dot.style.background = d ? deckBg(d) : "#6b6350";
      dr.appendChild(dot);
      var dt = mk("span", null, "ikdt");
      dt.appendChild(mk("b", d ? d.name : "No deck"));
      var tg =
        d && d.tagline ? d.tagline : !d || d.kind === "none" ? "Half of the hand space becomes Treasure hand space" : "";
      if (tg) dt.appendChild(mk("small", tg));
      dr.appendChild(dt);
    }
    c.appendChild(dr);
    grid.appendChild(c);
  });
  var rd = t0 + seats.length * step + (reduceMo() ? 0 : 0.25),
    R = mk("section", null, "irules");
  R.style.animationDelay = rd + "s";
  P.appendChild(R);
  R.appendChild(mk("h2", "Rules & setup"));
  var rg = mk("div", null, "irg");
  R.appendChild(rg);
  function blk(t, items) {
    var b = mk("div", null, "irb");
    b.appendChild(mk("h3", t));
    var u = mk("div", null, "irc");
    (items.length ? items : [["None", 1]]).forEach(function (x) {
      var ch = mk("span", x[0], "irch" + (x[1] ? "" : " off"));
      if (x[2]) ch.title = x[2];
      u.appendChild(ch);
    });
    b.appendChild(u);
    rg.appendChild(b);
  }
  var w = [];
  WSET.forEach(function (o) {
    var v = st[o.k] !== undefined ? !!st[o.k] : !!o.def;
    if (!v) return;
    var n = o.n ? (st[o.n] !== undefined ? st[o.n] : o.v) : null;
    w.push([o.t + (n !== null ? (o.k === "w_dom" ? " " + n + "%" : " · " + n + " turns") : ""), 1, o.d]);
  });
  if (crOn()) w = [["Kill the god", 1]];
  blk("🏆 Win conditions", w);
  var md = [];
  LSET.forEach(function (o) {
    var v = st[o.k] !== undefined ? !!st[o.k] : o.def;
    if (v) md.push([o.t, 1, o.d]);
    else if (o.def) md.push([o.t + " off", 0, o.d]);
  });
  blk("⚙️ Modifiers", md);
  var ar = [],
    A = st.army || {};
  Object.keys(A).forEach(function (id) {
    var n = +A[id] || 0,
      d = def(id);
    if (n && d) ar.push([(d.icon ? d.icon + " " : "") + n + "× " + d.name, 1]);
  });
  blk("⚔️ Starting army", ar);
  var gold = st.gold != null ? +st.gold : RULES.startGold,
    tr = [["💰 " + gold + " gold", 1]];
  if (st.elites !== false && +st.art > 0) tr.push(["✨ " + st.art + " artifact" + (+st.art === 1 ? "" : "s"), 1]);
  blk("🏦 Starting treasury", tr);
  if (I.mode.d && I.mode.t !== "Classic") R.appendChild(mk("p", I.mode.d, "hint2"));
  var go = mk("button", again ? "Back to the game" : "⚔️  Enter the realm", "big igo");
  go.type = "button";
  go.style.animationDelay = rd + (reduceMo() ? 0 : 0.45) + "s";
  P.appendChild(go);
  var sk = mk("button", again ? "Close" : "Skip ›", "iskip");
  sk.type = "button";
  ov.appendChild(sk);
  var done = false;
  function close() {
    if (done) return;
    done = true;
    try {
      if (!again && typeof SNDUIM !== "undefined" && SNDUIM.enter && sndOk("ui")) SNDUIM.enter();
    } catch (e) {}
    document.removeEventListener("keydown", kd);
    if (reduceMo()) {
      ov.remove();
      return;
    }
    ov.classList.add("out");
    setTimeout(function () {
      ov.remove();
    }, 450);
    if (!again)
      setTimeout(function () {
        try {
          polReveal();
        } catch (e) {}
      }, 120);
  }
  function kd(e) {
    if (e.key === "Escape" || (e.key === "Enter" && document.activeElement === go)) close();
  }
  document.addEventListener("keydown", kd);
  go.addEventListener("click", close);
  sk.addEventListener("click", close);
  ov.addEventListener("click", function (e) {
    if (e.target === go || e.target === sk) return;
    if (!ov.classList.contains("fast")) {
      ov.classList.add("fast");
    }
  });
  document.body.appendChild(ov);
  setTimeout(function () {
    try {
      go.focus({ preventScroll: true });
    } catch (e) {}
  }, 50);
}
