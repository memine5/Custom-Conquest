/* ===== Rules panel: a Codex-style popup for the lobby's rules & setup, with the Catch-up tab ===== */
/* Catch-up mechanics: switch (k) + number (n). All off by default. */
var CUSET = [
  {
    k: "cu1",
    t: "Underdog income",
    d: "A kingdom that is behind collects extra gold in the Income phase. The bonus grows with the gap, from 1g up to the number set here.",
    n: "cu1n",
    nl: "gold at the biggest gap",
    v: 5,
    min: 1,
    max: 50,
  },
  {
    k: "cu2",
    t: "Underdog draws",
    d: "A kingdom that is behind draws extra Event cards in the Draw phase, just like a normal draw (hand size still applies).",
    n: "cu2n",
    nl: "extra cards",
    v: 1,
    min: 1,
    max: 3,
  },
  {
    k: "cu3",
    t: "Home defence",
    d: "A kingdom that is behind gains 1g for each of its units destroyed by an enemy while fighting on its own homeland. The most it can gain in one turn grows with the gap, up to the number set here.",
    n: "cu3n",
    nl: "gold cap per turn at the biggest gap",
    v: 5,
    min: 1,
    max: 50,
  },
  {
    k: "cu4",
    t: "Bounty on the leader",
    d: "Win a space from the leader in combat (not by walking onto an empty space) and collect a bounty. It grows with the leader’s lead, from 1g up to the number set here.",
    n: "cu4n",
    nl: "gold at the biggest lead",
    v: 10,
    min: 1,
    max: 100,
  },
];
var RPTABS = [
  {
    id: "mod",
    t: "⚙️ Modifiers",
    intro: "Rule changes that apply to every kingdom for the whole game.",
  },
  {
    id: "win",
    t: "🏆 Win conditions",
    intro: "How the game is won. With none switched on you simply play until you stop.",
  },
  {
    id: "army",
    t: "🛡️ Starting army",
    intro: "The units every kingdom starts with, and where they stand.",
  },
  {
    id: "tre",
    t: "💰 Treasury",
    intro: "The gold and artifacts every kingdom starts with.",
  },
  {
    id: "crd",
    t: "🃏 Cards",
    intro:
      "How many Event and Treasure cards you can hold, how many you draw each Draw phase, and how many Event cards you start with. Your deck\u2019s permanent buff card, if it has one, is dealt first and counts as one of your starting cards.",
  },
  {
    id: "cu",
    t: "🪜 Catch-up",
    intro:
      "Optional help for kingdoms that fall behind (or a cost for the one running away with it). Standing is spaces + income + a little gold; you count as behind when you are at least 10% under the average of the players, and as the leader when you are at least 10% over. Every bonus is 1 at a 10% gap and reaches its full value at a 30% gap.",
  },
];
function rpCounts() {
  var L = NET.lobby,
    S = (L && L.set) || {},
    c = {};
  c.mod = LSET.filter(function (o) {
    return (S[o.k] !== undefined ? !!S[o.k] : o.def) !== o.def;
  }).length;
  c.win = WSET.filter(function (o) {
    return (S[o.k] !== undefined ? !!S[o.k] : !!o.def) !== !!o.def;
  }).length;
  var A = S.army || {},
    A0 = (defaultLobby().set || {}).army || {};
  c.army =
    Object.keys(Object.assign({}, A, A0)).filter(function (k) {
      return (A[k] || 0) !== (A0[k] || 0);
    }).length + (S.spread ? 1 : 0);
  var dflt = { eh: 5, th: 3, ed: 1, td: 1, so: 2 };
  c.tre = (S.gold != null && +S.gold !== RULES.startGold ? 1 : 0) + (S.elites !== false && S.art > 0 ? 1 : 0);
  c.crd =
    Object.keys(dflt).filter(function (k) {
      return S[k] != null && +S[k] !== dflt[k];
    }).length +
    (S.bf === false ? 1 : 0) +
    (S.tro ? 1 : 0);
  var CU0 = (defaultLobby().set || {});
  c.cu = CUSET.filter(function (o) {
    return !!S[o.k] !== !!CU0[o.k];
  }).length;
  return c;
}
function rpShow(id) {
  var ov = document.getElementById("rulesov");
  if (!ov) return;
  Array.prototype.forEach.call(ov.querySelectorAll("[data-rp]"), function (b) {
    b.setAttribute("aria-selected", String(b.getAttribute("data-rp") === id));
  });
  Array.prototype.forEach.call(ov.querySelectorAll("[data-pane]"), function (p) {
    p.hidden = p.getAttribute("data-pane") !== id;
  });
}
function rpOpen(id) {
  var ov = document.getElementById("rulesov");
  if (!ov) return;
  ov.hidden = false;
  rpShow(id || ov.getAttribute("data-cur") || "mod");
  var x = document.getElementById("rp-x");
  if (x) x.focus();
}
function rpClose() {
  var ov = document.getElementById("rulesov");
  if (ov) ov.hidden = true;
}
function rpInit() {
  if (document.getElementById("rulesov") || !$g("l-set") || !$g("lm-more")) return;
  var ov = document.createElement("div");
  ov.id = "rulesov";
  ov.className = "ov";
  ov.hidden = true;
  ov.setAttribute("role", "dialog");
  ov.setAttribute("aria-modal", "true");
  ov.setAttribute("aria-labelledby", "rp-h");
  var tabs = RPTABS.map(function (t) {
    return '<button type="button" role="tab" data-rp="' + t.id + '">' + t.t + "</button>";
  }).join("");
  ov.innerHTML =
    '<div class="lp"><div class="hpnl"><div class="hphd"><h2 id="rp-h" class="cxtitle">⚙️ Customise rules</h2><button type="button" id="rp-x" aria-label="Close">✕</button></div><div class="hptabs" role="tablist" aria-label="Rule sections">' +
    tabs +
    '</div><div id="rp-body"></div></div></div>';
  document.body.appendChild(ov);
  var body = ov.querySelector("#rp-body");
  RPTABS.forEach(function (t) {
    var p = document.createElement("div");
    p.className = "gset rppane";
    p.setAttribute("data-pane", t.id);
    p.hidden = true;
    var h = document.createElement("p");
    h.className = "hint2 rpintro";
    h.textContent = t.intro;
    p.appendChild(h);
    body.appendChild(p);
  });
  var pane = function (id) {
    return body.querySelector('[data-pane="' + id + '"]');
  };
  function mv(id, n) {
    var e = $g(n);
    if (e) pane(id).appendChild(e);
  }
  mv("mod", "gs-n");
  mv("mod", "l-set");
  mv("win", "ws-n");
  mv("win", "l-win");
  ["la-n", "la-sprow", "la-hint", "la-list"].forEach(function (n) {
    mv("army", n);
  });
  mv("tre", "lt-n");
  Array.prototype.slice.call($g("l-tre").children).forEach(function (ch) {
    if (ch.tagName === "SUMMARY") return;
    var cid = ch.id || (ch.querySelector("input") || {}).id || "";
    pane(/^lt-(eh|th|ed|td|so|bf)/.test(cid) ? "crd" : "tre").appendChild(ch);
  });
  ["gs-n", "ws-n", "la-n", "lt-n"].forEach(function (n) {
    var e = $g(n);
    if (e) e.classList.add("rpsum");
  });
  /* the Catch-up rows */
  CUSET.forEach(function (o) {
    var lb = document.createElement("label"),
      cb = document.createElement("input");
    cb.type = "checkbox";
    cb.id = "ls-" + o.k;
    var tx = document.createElement("span");
    tx.appendChild(document.createTextNode(o.t));
    var sm = document.createElement("small");
    sm.textContent = o.d;
    tx.appendChild(sm);
    var ni = document.createElement("input");
    ni.type = "number";
    ni.id = "ls-" + o.n;
    ni.min = o.min;
    ni.max = o.max;
    ni.style.cssText = "width:70px;margin-top:4px";
    var nl = document.createElement("small");
    nl.textContent = " " + o.nl;
    var wr = document.createElement("div");
    wr.appendChild(ni);
    wr.appendChild(nl);
    tx.appendChild(wr);
    lb.appendChild(cb);
    lb.appendChild(tx);
    pane("cu").appendChild(lb);
    cb.addEventListener("change", function () {
      if (NET.role === "guest" || !NET.lobby) return;
      NET.lobby.set[o.k] = cb.checked;
      render();
      broadcast();
    });
    ni.addEventListener("change", function () {
      if (NET.role === "guest" || !NET.lobby) return;
      NET.lobby.set[o.n] = Math.max(o.min, Math.min(o.max, Math.floor(+ni.value) || o.v));
      render();
      broadcast();
    });
  });
  /* the lobby button replaces the old dropdowns */
  var more = $g("lm-more"),
    btn = document.createElement("button");
  btn.type = "button";
  btn.id = "rp-open";
  btn.className = "rr";
  btn.style.marginTop = "8px";
  more.parentNode.insertBefore(btn, more);
  more.hidden = true;
  btn.addEventListener("click", function () {
    rpOpen();
  });
  ov.querySelector("#rp-x").addEventListener("click", rpClose);
  Array.prototype.forEach.call(ov.querySelectorAll("[data-rp]"), function (b) {
    b.addEventListener("click", function () {
      ov.setAttribute("data-cur", b.getAttribute("data-rp"));
      rpShow(b.getAttribute("data-rp"));
    });
  });
  ov.addEventListener("click", function (e) {
    if (e.target === ov) rpClose();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !ov.hidden) rpClose();
  });
  ov.setAttribute("data-cur", "mod");
}
function renderRules() {
  var L = NET.lobby;
  if (!L) return;
  rpInit();
  var ov = document.getElementById("rulesov");
  if (!ov) return;
  L.set = L.set || {};
  var host = NET.role !== "guest";
  CUSET.forEach(function (o) {
    var cb = $g("ls-" + o.k),
      ni = $g("ls-" + o.n);
    cb.checked = !!L.set[o.k];
    cb.disabled = !host;
    if (document.activeElement !== ni) ni.value = L.set[o.n] !== undefined ? L.set[o.n] : o.v;
    ni.disabled = !host;
  });
  var c = rpCounts(),
    tot = 0;
  Array.prototype.forEach.call(ov.querySelectorAll("[data-rp]"), function (b) {
    var n = c[b.getAttribute("data-rp")] || 0;
    tot += n;
    b.classList.toggle("rpdot", n > 0);
  });
  var btn = $g("rp-open");
  if (btn) btn.textContent = "⚙️ Customise rules · " + (tot ? tot + (tot === 1 ? " change" : " changes") : "default rules");
}
(function () {
  var rl = renderLobby;
  renderLobby = function () {
    var r = rl.apply(this, arguments);
    try {
      renderRules();
    } catch (e) {}
    return r;
  };
})();
