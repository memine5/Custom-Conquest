/* ===== Master's Order: pick 1 of the top 5 Treasures ===== */
function doMsoPick(k, j) {
  var C = ensureCards(),
    m = C.mso && C.mso[k];
  if (!m) return "Nothing to pick from.";
  var e = m.es[j];
  if (!e) return "Pick one of the Treasure cards.";
  var T = ensureTr();
  if (T.hand[k].length >= tmax(k)) return "Your Treasure hand is full. Sell one first.";
  if (tDup(k, e)) return "You already hold that Treasure card.";
  var js = JSON.stringify(e),
    ix = -1;
  for (var i = T.pile.length - 1; i >= Math.max(0, T.pile.length - 8); i--) {
    if (JSON.stringify(T.pile[i]) === js) {
      ix = i;
      break;
    }
  }
  C.mso[k] = null;
  if (ix < 0) return "That Treasure is no longer in the deck.";
  T.pile.splice(ix, 1);
  T.hand[k].push(T.pile.length >= 0 ? e : e);
  try {
    tSync();
  } catch (x) {}
  log(F[k].name + " takes a Treasure chosen with Master’s Order; the rest stay in order.");
  return "";
}
(function () {
  var a0 = applyIntent;
  applyIntent = function (from, it) {
    if (G && it && it.a === "msopick") {
      var k = from || +it.as || acting;
      return doMsoPick(k, +it.j);
    }
    return a0.apply(this, arguments);
  };
})();
(function () {
  var s0 = snapshot;
  snapshot = function (k) {
    var r = s0.apply(this, arguments);
    try {
      var g = r && r.G ? r.G : r;
      if (k && g && g !== G && g.cards && g.cards.mso) {
        g.cards.mso = g.cards.mso.map(function (x, q) {
          return q === k ? x : null;
        });
      }
    } catch (e) {}
    return r;
  };
})();
(function () {
  var pb0 = pickBar;
  pickBar = function (k) {
    var r = pb0.apply(this, arguments);
    try {
      var C = G && G.cards,
        m = C && C.mso && C.mso[k],
        on = UI && UI.screen === "game";
      var bar = document.getElementById("pickbar");
      if (!m || !on) {
        if (bar && bar.__mso) {
          bar.remove();
        }
        return r;
      }
      if (bar && !bar.__mso) return r;
      var sig = "mso|" + JSON.stringify(m.es);
      if (!bar) {
        bar = document.createElement("div");
        bar.id = "pickbar";
        document.body.appendChild(bar);
      }
      bar.__mso = 1;
      if (bar.__sig !== sig) {
        bar.__sig = sig;
        bar.innerHTML = "";
        var hd = mk("div", null, "pkhd");
        hd.appendChild(mk("b", "⚒️ Master’s Order"));
        hd.appendChild(mk("span", "Take 1 of the top " + m.es.length + " Treasure cards"));
        bar.appendChild(hd);
        var row = mk("div", null, "pkrow");
        bar.appendChild(row);
        m.es.forEach(function (e, j) {
          var d = mk("div", null, "hcard pkcard tre");
          d.title = tText(e);
          d.appendChild(mk("b", tName(e)));
          d.appendChild(mk("span", "Treasure · passive", "hph"));
          d.appendChild(mk("span", tText(e), "ht"));
          var hb = mk("div", null, "hb"),
            b = mk("button", "Take");
          b.type = "button";
          b.addEventListener("click", function () {
            var er = perform({ a: "msopick", as: k, j: j });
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
          bar.style.bottom = Math.max(8, innerHeight - rr.top + 8) + "px";
          bar.style.left = rr.left + "px";
          bar.style.width = rr.width + "px";
        }
      }
    } catch (e) {}
    return r;
  };
})();
