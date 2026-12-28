/* ===== Use my last setup (Request IZ) =====
   When a game starts from the lobby its setup is kept on this device (localStorage `realm-lastsetup`): map type and size, rules, which
   seats play, bots, and the name, colour and deck of the seats this browser set up. The lobby still opens with the defaults; the button
   under Game mode brings it back on a new map. Seats of people who already joined are left alone. Saved modes (180) also keep `lob`
   = map type, size, seats and bots. */
var LSKEY = "realm-lastsetup";
function lsGet() {
  try {
    var x = JSON.parse(localStorage.getItem(LSKEY));
    return x && x.set && Array.isArray(x.seats) ? x : null;
  } catch (e) {
    return null;
  }
}
/* the lobby as plain data; own = also the names, colours and decks of my seats */
function lsRead(own) {
  var L = NET.lobby,
    out = { mt: L.mt, ms: L.ms, seats: [null] };
  for (var k = 1; k <= MAXP; k++) {
    var c = L.cfg[k],
      s = { off: !!c.off && !seatTaken(k), bot: c.bot || "" };
    if (own && !c.off && !c.bot && canEdit(k)) {
      s.kn = c.kn;
      s.dk = c.dk;
      s.knm = !!c.knm;
    }
    if (own && canEdit(k)) {
      s.col = c.col;
      s.colm = !!c.colm;
    }
    out.seats.push(s);
  }
  if (own) out.set = JSON.parse(JSON.stringify(L.set || {}));
  return out;
}
function lsApply(x) {
  var L = NET.lobby;
  if (!L || NET.role === "guest" || !x || !x.seats) return "No lobby.";
  if (["random", "continent", "ring", "arch"].indexOf(x.mt) >= 0 || MSTYLES[x.mt]) L.mt = x.mt;
  /* people who already joined stay in: the map is never made too small for them */
  var on = 0;
  for (var k = 1; k <= MAXP; k++) if (k === 1 || seatTaken(k) || (x.seats[k] && !x.seats[k].off)) on++;
  if (lobCap(x.ms) >= on) L.ms = x.ms;
  else L.ms = "l";
  if (x.set) L.set = JSON.parse(JSON.stringify(x.set));
  L.pz = false;
  var free = [];
  for (var q = 2; q <= MAXP; q++) if (!seatTaken(q)) free.push(q);
  free.forEach(function (k) {
    var s = x.seats[k];
    if (!s) return;
    if (L.cfg[k].bot) setCfg(k, { bot: "" });
    L.cfg[k].off = !!s.off;
    if (!s.off && s.bot && BOTLV[s.bot]) setCfg(k, { bot: s.bot });
  });
  /* colours in one go, so two seats can swap; a colour someone else has is not taken */
  var used = {},
    mine = [1].concat(free);
  for (var j = 1; j <= MAXP; j++) if (mine.indexOf(j) < 0 && !L.cfg[j].off) used[L.cfg[j].col] = 1;
  mine.sort(function (a, b) {
    return (L.cfg[a].off ? 1 : 0) - (L.cfg[b].off ? 1 : 0) || a - b;
  });
  mine.forEach(function (k) {
    var s = x.seats[k] || {},
      c = L.cfg[k],
      ci = s.col !== undefined && PAL[s.col] && !PAL[s.col].x && !used[s.col] ? s.col : used[c.col] ? -1 : c.col;
    if (ci < 0)
      for (var i = 0; i < PAL.length && ci < 0; i++) if (!PAL[i].x && !used[i]) ci = i;
    if (ci >= 0) {
      c.col = ci;
      c.colm = !!s.colm && ci === s.col;
      used[ci] = 1;
    }
    if (c.off || c.bot) return;
    if (s.kn) {
      c.kn = String(s.kn).replace(/[<>]/g, "").trim().slice(0, 24) || c.kn;
      c.knm = s.knm !== false;
    }
    if (s.dk !== undefined && (!s.dk || deckById(s.dk))) c.dk = s.dk;
    c.rd = false;
  });
  L.pz = psOwnSize(L);
  return perform({ a: "newmap" }) || "";
}
function lsButton() {
  var sec = document.getElementById("l-mode"),
    b = document.getElementById("lm-last");
  if (!sec || !NET.lobby) return;
  if (!b) {
    b = mk("button", "↺ Use my last setup", "rr");
    b.type = "button";
    b.id = "lm-last";
    b.title = "Brings back the map type and size, rules, seats and bots of the last game you started, with your name, colour and deck. The map itself is new.";
    b.addEventListener("click", function () {
      var x = lsGet();
      if (!x) return;
      var e = lsApply(x);
      $g("lm-msg").textContent = e || "Your last setup is back on a new map.";
    });
    sec.insertBefore(b, $g("lm-sel"));
  }
  b.hidden = NET.role === "guest" || !lsGet();
}
(function () {
  var s0 = startLobby;
  startLobby = function () {
    var x = null;
    try {
      if (NET.lobby && NET.role !== "guest") x = lsRead(true);
    } catch (e) {}
    var r = s0.apply(this, arguments);
    /* kept only when the game really started */
    if (x && !NET.lobby)
      try {
        localStorage.setItem(LSKEY, JSON.stringify(x));
      } catch (e) {}
    return r;
  };
  var r0 = renderLobby;
  renderLobby = function () {
    var r = r0.apply(this, arguments);
    try {
      lsButton();
    } catch (e) {}
    return r;
  };
})();
window.RealmLastSetup = { get: lsGet, read: lsRead, apply: lsApply };
