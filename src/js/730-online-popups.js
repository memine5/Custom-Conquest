/* ===== online popups: "choose your kingdom" for players joining a running game, and the
   "a player lost connection, waiting for them" notice ===== */
function seatPickClose() {
  var o = document.getElementById("seatpick");
  if (o && o.parentNode) o.parentNode.removeChild(o);
}
function seatPickOpen(list) {
  seatPickClose();
  var ov = document.createElement("div");
  ov.id = "seatpick";
  ov.setAttribute("role", "dialog");
  ov.setAttribute("aria-label", "Choose your kingdom");
  var bx = mk("div", null, "spbox");
  bx.appendChild(mk("h3", "Choose your kingdom"));
  bx.appendChild(mk("p", "This game is already running. Pick a kingdom that has no player right now.", "hint"));
  list.forEach(function (s) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "spopt";
    b.dataset.seat = s.seat;
    var sw = mk("span", null, "spsw");
    sw.style.background = s.col || "#888";
    b.appendChild(sw);
    b.appendChild(document.createTextNode(s.kn + (s.who ? " (last played by " + s.who + ")" : "")));
    b.addEventListener("click", function () {
      try {
        NET.conn.send({ t: "take", seat: s.seat });
      } catch (e) {}
      b.disabled = true;
    });
    bx.appendChild(b);
  });
  var wb = document.createElement("button");
  wb.type = "button";
  wb.className = "spopt";
  wb.id = "specjoin";
  wb.textContent = NET.spec ? "👁 Keep watching" : "👁 Watch as a spectator";
  wb.addEventListener("click", function () {
    if (NET.spec) {
      seatPickClose();
      return;
    }
    try {
      NET.conn.send({ t: "spec" });
    } catch (e) {}
    wb.disabled = true;
  });
  bx.appendChild(wb);
  ov.appendChild(bx);
  document.body.appendChild(ov);
}
var AWL = {},
  AWN = {},
  AWME = false;
function awayFmt(ms) {
  var s = Math.ceil(ms / 1000),
    m = Math.floor(s / 60);
  return m + ":" + (s % 60 < 10 ? "0" : "") + (s % 60);
}
/* seats that are waiting for a player to come back: {seat: milliseconds left} */
function awayNow() {
  var out = {},
    now = Date.now();
  if (NET.role === "host")
    Object.keys(NET.away || {}).forEach(function (k) {
      out[k] = Math.max(0, NET.away[k].until - now);
    });
  else if (NET.role === "guest")
    Object.keys(NET.awayMs || {}).forEach(function (k) {
      out[k] = Math.max(0, NET.awayMs[k] - (now - (NET.awayAt || now)));
    });
  return out;
}
function awayWho(k) {
  var s = NET.seats && NET.seats[k];
  return F[k].name + (s && s.n && !s.host ? " (" + s.n + ")" : "");
}
function awayTick() {
  var now = Date.now(),
    cur = G && UI && UI.screen === "game" ? awayNow() : {};
  Object.keys(AWL).forEach(function (k) {
    if (cur[k] === undefined) {
      var gone = AWL[k].ms < 2500;
      AWN[k] = {
        t: now + (gone ? 8000 : 3500),
        msg: gone
          ? "Not waiting for " + AWL[k].who + " any more. The host can play their kingdom, and they can rejoin any time."
          : AWL[k].who + " is back.",
      };
      delete AWL[k];
    }
  });
  Object.keys(cur).forEach(function (k) {
    AWL[k] = { ms: cur[k], who: awayWho(k) };
  });
  var lines = [];
  if (NET.role === "guest" && NET.tries > 0 && !(NET.conn && NET.conn.open)) {
    lines.push("Connection lost. Reconnecting… (attempt " + NET.tries + ")");
    AWME = true;
  } else if (AWME) {
    AWME = false;
    AWN.me = { t: now + 2500, msg: "Reconnected." };
  }
  Object.keys(AWL).forEach(function (k) {
    lines.push(AWL[k].who + " lost connection. Waiting for them… " + awayFmt(AWL[k].ms));
  });
  Object.keys(AWN).forEach(function (k) {
    if (AWN[k].t < now) delete AWN[k];
    else lines.push(AWN[k].msg);
  });
  var box = document.getElementById("awaypop");
  if (!box) {
    if (!lines.length) return;
    box = document.createElement("div");
    box.id = "awaypop";
    box.setAttribute("role", "status");
    box.setAttribute("aria-live", "polite");
    document.body.appendChild(box);
  }
  var sig = lines.join("\n");
  if (box.__sig !== sig) {
    box.__sig = sig;
    box.innerHTML = "";
    lines.forEach(function (l) {
      box.appendChild(mk("div", l));
    });
  }
  box.hidden = !lines.length;
}
setInterval(function () {
  try {
    awayTick();
  } catch (e) {}
}, 500);
