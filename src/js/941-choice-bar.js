/* ===== Choice bar: a played card can ask its player to pick one of a few tiles (Trawl, Scavenge) ===== */
/* C.chc[seat] = { kind, title, hint, opts: [{ v, name, tag, text }] } is private to its owner; the pick runs on the host */
var CHCRUN = {};
function chcOpen(k, kind, title, hint, opts) {
  var C = ensureCards();
  C.chc = C.chc || seatArr(null);
  C.chc[k] = { kind: kind, title: title, hint: hint, opts: opts };
}
/* every answer is a space: picked on the map instead (998-map-choice) */
function chcMap(m) {
  return !!(
    m &&
    m.opts.length &&
    m.opts.every(function (o) {
      return o.sp;
    })
  );
}
function doChcPick(k, j) {
  var C = ensureCards(),
    m = C.chc && C.chc[k];
  if (!m) return "Nothing to pick from.";
  var o = m.opts[j];
  if (!o) return "Pick one of the choices.";
  C.chc[k] = null;
  return CHCRUN[m.kind] ? CHCRUN[m.kind](k, o) || "" : "";
}
(function () {
  var a0 = applyIntent;
  applyIntent = function (from, it) {
    if (G && it && it.a === "chcpick") return doChcPick(from || +it.as || acting, +it.j);
    return a0.apply(this, arguments);
  };
  var s0 = snapshot;
  snapshot = function (k) {
    var r = s0.apply(this, arguments);
    try {
      var g = r && r.G ? r.G : r;
      if (k && g && g !== G && g.cards && g.cards.chc)
        g.cards.chc = g.cards.chc.map(function (x, q) {
          return q === k ? x : null;
        });
    } catch (e) {}
    return r;
  };
})();
/* ---------- Trawl: Event cards or a Treasure card ---------- */
FX["sleet-trawl"] = function (k) {
  chcOpen(k, "trawl", "🐙 Trawl", "Choose what the net hauls up", [
    { v: "ev", name: "2 Event cards", tag: "Event cards", text: "Draw 2 Event cards." },
    { v: "tr", name: "1 Treasure card", tag: "Treasure card", text: "Draw 1 Treasure card." },
  ]);
  return "";
};
FXSPEC["sleet-trawl"] = [];
CHCRUN.trawl = function (k, o) {
  if (o.v === "ev") {
    var d = drawFor(k, 2);
    log(F[k].name + " trawls up " + d + " Event card" + (d === 1 ? "" : "s") + ".");
  } else if (!tDraw(k)) log(F[k].name + " trawls up no Treasure card.");
  return "";
};
/* ---------- Scavenge: 3 random Trap cards, keep one ---------- */
FX["nature-scavenge"] = function (k) {
  var got = [],
    tries = 0;
  while (got.length < 3 && tries++ < 60) {
    var t = randTrap();
    if (t && got.indexOf(t) < 0) got.push(t);
  }
  if (!got.length) return "No Trap cards exist in the library.";
  chcOpen(
    k,
    "scavenge",
    "🌿 Scavenge",
    "Choose 1 of " + got.length + " Trap cards to add to your hand",
    got.map(function (id) {
      var c = cardById(id) || {};
      return { v: id, name: c.name || id, tag: "Trap card", text: c.text || "" };
    }),
  );
  return "";
};
FXSPEC["nature-scavenge"] = [];
CHCRUN.scavenge = function (k, o) {
  var C = ensureCards();
  C.th = C.th || seatArr(newList);
  C.th[k].push(o.v);
  log(F[k].name + " scavenges " + o.name + ".");
  return "";
};
/* ---------- the bar ---------- */
(function () {
  var pb0 = pickBar;
  pickBar = function (k) {
    var r = pb0.apply(this, arguments);
    try {
      var C = G && G.cards,
        m = C && C.chc && C.chc[k],
        on = UI && UI.screen === "game",
        bar = document.getElementById("pickbar");
      if (!m || !on || chcMap(m)) {
        if (bar && bar.__chc) bar.remove();
        return r;
      }
      if (bar && !bar.__chc) return r;
      var sig = "chc|" + JSON.stringify(m);
      if (!bar) {
        bar = document.createElement("div");
        bar.id = "pickbar";
        document.body.appendChild(bar);
      }
      bar.__chc = 1;
      if (bar.__sig !== sig) {
        bar.__sig = sig;
        bar.innerHTML = "";
        var hd = mk("div", null, "pkhd");
        hd.appendChild(mk("b", m.title));
        var pi = m.kind === "pact" && /^Demand:/.test(m.hint || "") ? m.hint.indexOf(" Meet it to gain") : -1;
        if (pi > 0) {
          hd.appendChild(mk("span", m.hint.slice(pi + 1)));
          bar.appendChild(hd);
          bar.appendChild(mk("div", m.hint.slice(0, pi), "pkdem"));
        } else {
          hd.appendChild(mk("span", m.hint));
          bar.appendChild(hd);
        }
        var row = mk("div", null, "pkrow");
        bar.appendChild(row);
        m.opts.forEach(function (o, j) {
          var d = mk("div", null, "hcard pkcard");
          d.title = crTx(o.text);
          d.appendChild(mk("b", o.name));
          d.appendChild(mk("span", o.tag, "hph"));
          d.appendChild(mk("span", o.text, "ht"));
          var hb = mk("div", null, "hb"),
            b = mk("button", "Choose");
          b.type = "button";
          b.addEventListener("click", function () {
            var er = perform({ a: "chcpick", as: k, j: j });
            if (er) {
              bmsg = er;
              logs.unshift("⚠ " + er);
              render();
            }
          });
          hb.appendChild(b);
          d.appendChild(hb);
          d.style.animationDelay = j * 70 + "ms";
          row.appendChild(d);
        });
      }
      var hbx = document.getElementById("handbar");
      if (hbx && !hbx.hidden) {
        var rr = hbx.getBoundingClientRect();
        if (rr.height) {
          pbPlace(bar, rr);
        }
      }
    } catch (e) {}
    return r;
  };
})();
/* pick pop-ups rise from the bottom of the screen over the hand; a scroll bar only appears when the tiles do not fit */
/* with the collapsing hand (request FN) pop-ups sit above the collapsed strip, whatever size the hand has right now */
/* true where the hand collapses to a strip (mouse devices, wide windows, not in the arena) */
var HCM = { k: "", v: false };
function hcOn() {
  try {
    if (!matchMedia("(hover: hover) and (min-width: 821px)").matches) return false;
    /* the stylesheet only changes this with the window, the media or the page's classes */
    var k = innerWidth + "|" + innerHeight + "|" + document.documentElement.className + "|" + document.body.className;
    if (k !== HCM.k || !HCM.v) HCM = { k: k, v: !!parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hbc")) };
    return HCM.v;
  } catch (e) {
    return false;
  }
}
function pbStrip(rr) {
  if (!hcOn()) return rr;
  var h = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hbc")) || 0;
  return { left: rr.left, width: rr.width, top: Math.max(rr.top, rr.bottom - h), bottom: rr.bottom };
}
function pbPlace(bar, rr) {
  if (!bar || bar.classList.contains("archmini")) return;
  rr = pbStrip(rr);
  bar.style.bottom = "0px";
  bar.style.left = rr.left + "px";
  bar.style.width = rr.width + "px";
  bar.style.minHeight = Math.max(0, innerHeight - rr.top) + "px";
  bar.style.maxHeight = "70vh";
  bar.style.overflowY = "auto";
  bar.classList.add("pbover");
}
window.RealmChoice = { chcOpen: chcOpen, doChcPick: doChcPick, pbPlace: pbPlace };
