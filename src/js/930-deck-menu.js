/* ===== Lobby: the Event deck of a seat is picked from its own menu (looks like the Codex Decks tab, click one to select it) ===== */
(function () {
  function dkMenu() {
    var v = $g("dkpick");
    if (!v) {
      v = document.createElement("div");
      v.id = "dkpick";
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
  function dotOf(d) {
    var dot = document.createElement("span");
    dot.className = "cpsw";
    dot.style.background = deckBg(d);
    return dot;
  }
  function openDeckMenu(k) {
    var L = NET.lobby,
      cur = (L && L.cfg[k] && L.cfg[k].dk) || "none",
      v = dkMenu();
    v.innerHTML = "";
    var p = document.createElement("div");
    p.className = "dkp dkpm";
    var h = document.createElement("div");
    h.className = "dkh";
    var t = document.createElement("div");
    var h2 = document.createElement("h2");
    h2.textContent = "Choose an Event deck";
    t.appendChild(h2);
    var sub = document.createElement("div");
    sub.className = "hint2";
    sub.textContent = "Click a deck to pick it for " + ((L && L.cfg[k] && L.cfg[k].kn) || "Kingdom " + k) + ".";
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
    list.className = "dkpl";
    (LIB.decks || []).forEach(function (d) {
      var n = (LIB.cards || [])
        .filter(function (c) {
          return c.deck === d.id;
        })
        .reduce(function (a, c) {
          return a + (crOutOf(c.id) ? 0 : c.amount || 1);
        }, 0);
      var b = document.createElement("button");
      b.type = "button";
      b.className = "dkpo cxdeck" + (d.id === cur ? " on" : "");
      b.dataset.dk = d.kind ? "" : d.id;
      b.style.borderColor = d.color || "";
      if (d.color) b.style.setProperty("--dc", d.color);
      if (deckGrad(d)) {
        b.style.borderImage = deckGrad(d) + " 1";
      }
      b.appendChild(dotOf(d));
      var nm = document.createElement("b");
      nm.textContent = d.name;
      b.appendChild(nm);
      var rl = document.createElement("span");
      rl.className = "cxrole";
      rl.textContent = d.kind === "chaos" ? "one of every card" : d.kind === "none" ? "no Event cards" : n + " cards";
      b.appendChild(rl);
      var cpx = deckCplxChip(d);
      if (cpx) b.appendChild(cpx);
      if (d.id === cur) {
        var ck = document.createElement("span");
        ck.className = "dkpck";
        ck.textContent = "✓ Selected";
        b.appendChild(ck);
      }
      if (d.tagline) {
        var tg = document.createElement("p");
        tg.className = "cxtag";
        tg.textContent = d.tagline;
        b.appendChild(tg);
      }
      b.addEventListener("click", function () {
        v.hidden = true;
        lobbyEdit(k, { dk: d.id });
        /* the deck's own sound, when a different deck is chosen */
        try {
          if (d.id !== cur && sndOk("turn") && !hqPick(d.id)) uiSound("lock", d.id);
        } catch (e) {}
      });
      list.appendChild(b);
    });
    p.appendChild(list);
    v.appendChild(p);
    v.hidden = false;
  }
  /* the always-open tile grid is replaced by the menu */
  lobbyTiles = function () {};
  var bl = buildLobbyDom;
  buildLobbyDom = function () {
    bl.apply(this, arguments);
    LOBW.forEach(function (w, k) {
      if (!w || w.db) return;
      var b = document.createElement("button");
      b.type = "button";
      b.className = "dkbtn";
      b.setAttribute("aria-haspopup", "dialog");
      b.addEventListener("click", function () {
        openDeckMenu(k);
      });
      w.dk.hidden = true;
      w.dk.parentNode.appendChild(b);
      w.db = b;
    });
  };
  var rl = renderLobby;
  renderLobby = function () {
    var r = rl.apply(this, arguments);
    try {
      var L = NET.lobby;
      if (!L || UI.screen !== "lobby") return r;
      LOBW.forEach(function (w, k) {
        if (!w || !w.db) return;
        var d = deckById(L.cfg[k].dk || "none") || deckById("none");
        w.db.innerHTML = "";
        if (d) {
          w.db.appendChild(dotOf(d));
          var s = document.createElement("span");
          s.textContent = d.name;
          w.db.appendChild(s);
        }
        var ar = document.createElement("span");
        ar.className = "dkar";
        ar.textContent = "▾";
        w.db.appendChild(ar);
        w.db.disabled = w.dk.disabled;
        w.db.title = w.db.disabled ? "" : "Choose this kingdom’s Event deck";
      });
    } catch (e) {}
    return r;
  };
  window.RealmDeckMenu = { open: openDeckMenu };
})();
