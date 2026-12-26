/* ===== Bots in the lobby (Request CU): each seat the host controls can be a person or a bot ===== */
(function () {
  var sc0 = setCfg,
    of0 = offSeat,
    bd0 = buildLobbyDom,
    rl0 = renderLobby;
  setCfg = function (seat, p) {
    var L = NET.lobby,
      c = L && L.cfg[seat];
    if (c && p && p.bot !== undefined) {
      if (NET.role === "guest" || seat < 2 || seatTaken(seat)) return "Only the host can set a bot on an open seat.";
      var lv = String(p.bot || "");
      if (lv && !BOTLV[lv]) return "Unknown bot level.";
      if (lv && c.off) {
        var e0 = sc0(seat, { off: false });
        if (e0) return e0;
      }
      if (lv) {
        if (!c.bot && !c.knm) c.kn = "Bot " + BOTNAMES[seat - 1];
        c.bot = lv;
        c.dk = "none";
        c.rd = true;
      } else if (c.bot) {
        delete c.bot;
        c.rd = false;
        c.dk = typeof defDeck === "function" ? defDeck(seat) : "";
        ddLook(L, seat);
      }
      p = {};
    } else if (c && c.bot && p) {
      p = Object.assign({}, p);
      delete p.rd;
      delete p.dk;
    }
    return sc0(seat, p || {});
  };
  offSeat = function (k) {
    if (NET.lobby && NET.lobby.cfg[k] && NET.lobby.cfg[k].bot && !NET.lobby.cfg[k].off) return true;
    return of0.apply(this, arguments);
  };
  buildLobbyDom = function () {
    bd0.apply(this, arguments);
    for (var k = 1; k <= MAXP; k++)
      (function (k) {
        var w = LOBW[k],
          lab = document.createElement("div"),
          bs = [];
        lab.className = "botrow";
        lab.appendChild(Object.assign(document.createElement("div"), { textContent: "Person or bot", className: "hint2" }));
        var row = document.createElement("div");
        row.className = "botbtns";
        [
          ["", "Person"],
          ["easy", "Easy"],
          ["normal", "Normal"],
          ["hard", "Hard"],
        ].forEach(function (o) {
          var b = document.createElement("button");
          b.type = "button";
          b.textContent = o[1];
          b.dataset.bot = o[0];
          if (o[0]) b.title = "A " + o[1] + " bot plays this kingdom.";
          b.addEventListener("click", function () {
            lobbyEdit(k, { bot: o[0] });
          });
          row.appendChild(b);
          bs.push(b);
        });
        lab.appendChild(row);
        w.d.insertBefore(lab, w.d.children[1] || null);
        w.bs = bs;
        w.bl = lab;
      })(k);
  };
  renderLobby = function () {
    rl0.apply(this, arguments);
    var L = NET.lobby;
    if (!L || UI.screen !== "lobby" || !LOBW) return;
    for (var k = 1; k <= MAXP; k++) {
      var w = LOBW[k],
        c = L.cfg[k];
      if (!w || !w.bs) continue;
      var guestSeat = !!NET.seats[k] && !NET.seats[k].host;
      w.bl.hidden = !(NET.role !== "guest" && k >= 2 && !guestSeat);
      w.bs.forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.dataset.bot === (c.bot || "")));
        b.disabled = NET.role === "guest";
      });
      if (c.bot && !c.off) {
        w.kn.disabled = NET.role === "guest";
        w.dk.disabled = true;
        w.dk.value = "none";
        w.rd.disabled = true;
        w.vb.disabled = true;
        w.dd.textContent = "Bots get a random deck when the game starts, with its name and colour.";
        w.rd.textContent = "\u{1F916} Bot · " + BOTLV[c.bot];
        var t = w.who.lastChild;
        if (t) t.textContent = "Bot (" + BOTLV[c.bot] + ")";
      }
    }
  };
})();
