/* ===== 1x / 10x / 100x batch selection ===== */
var BATCH = 1;
try {
  BATCH = +localStorage.getItem("cc-batch") || 1;
  if ([1, 10, 100].indexOf(BATCH) < 0) BATCH = 1;
} catch (e) {}
/* what buying up to n of d would really cost (bulk discounts / inflation only last for a few units) and how many you can afford */
function batchQuote(d, k, n) {
  var c0 = d.cost,
    f = (G && G.fx) || {};
  if (G && tHas(k, "cost10")) c0 = Math.max(1, Math.floor(c0 * 0.9));
  var bulk = (f.bulk || [])
      .filter(function (x) {
        return x.t === G.turn && x.k === k;
      })
      .map(function (x) {
        return x.left;
      }),
    infl = (f.infl || [])
      .filter(function (x) {
        return x.t === G.turn && x.by !== k;
      })
      .map(function (x) {
        return x.left;
      }),
    have = G.sandbox ? Infinity : G.gold[k],
    tot = 0,
    got = 0;
  for (var i = 0; i < n; i++) {
    var c = c0;
    bulk.forEach(function (l) {
      if (l > 0) c--;
    });
    infl.forEach(function (l) {
      if (l > 0) c++;
    });
    c = Math.max(0, c);
    if (tot + c > have) break;
    tot += c;
    got++;
    bulk = bulk.map(function (l) {
      return l > 0 ? l - 1 : l;
    });
    infl = infl.map(function (l) {
      return l > 0 ? l - 1 : l;
    });
  }
  return { n: got, gold: tot };
}
function batchCtl() {
  var w = mk("span", null, "batch");
  w.setAttribute("role", "group");
  w.setAttribute("aria-label", "How many at a time");
  [1, 10, 100].forEach(function (v) {
    var b = mk("button", v + "×");
    b.type = "button";
    b.setAttribute("aria-pressed", String(BATCH === v));
    b.title = v === 1 ? "Buy or select one at a time" : "Buy or select " + v + " at a time";
    b.addEventListener("click", function () {
      BATCH = v;
      try {
        localStorage.setItem("cc-batch", String(v));
      } catch (e) {}
      render();
    });
    w.appendChild(b);
  });
  return w;
}
(function () {
  var rb = renderBuy;
  renderBuy = function () {
    var r = rb.apply(this, arguments);
    try {
      var h = document.getElementById("buybatch");
      var ph = PH[G.ph],
        key = BATCH + (ph === "Recruit" || ph === "Setup" ? "on" : "");
      if (h && (h.__k !== key || !h.firstChild)) {
        h.__k = key;
        h.innerHTML = "";
        if (ph === "Recruit" || ph === "Setup") {
          var row = mk("div", null, "batchrow");
          row.appendChild(mk("span", "Buy", "hint2"));
          row.appendChild(batchCtl());
          h.appendChild(row);
        }
      }
    } catch (e) {}
    return r;
  };
})();
(function () {
  var a0 = applyIntent;
  applyIntent = function (seat, it) {
    if (it && it.a === "buyN") {
      var n = it.def === "castle" ? 1 : Math.max(1, Math.min(100, +it.n || 1)),
        got = 0,
        err = "";
      for (var i = 0; i < n; i++) {
        err = a0.call(this, seat, { a: "buy", def: it.def, at: it.at });
        if (err) break;
        got++;
      }
      if (!got) return err;
      if (err && got < n) {
        try {
          var d = def(it.def);
          log("Bought " + got + " of " + n + " " + (d ? d.name : "units") + " (" + err.replace(/\.$/, "") + ").");
        } catch (e) {}
      }
      return "";
    }
    return a0.apply(this, arguments);
  };
})();
