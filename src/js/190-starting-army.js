/* ===== Starting army ===== */
function armyTypes() {
  return roster().filter(function (d) {
    return !d.elite && d.id !== "fort" && d.id !== "castle" && d.cost > 0;
  });
}
function renderArmy() {
  var L = NET.lobby,
    box = $g("la-list");
  if (!L || !box) return;
  L.set = L.set || {};
  var A = L.set.army || {},
    sig = armyTypes()
      .map(function (d) {
        return d.id;
      })
      .join(",");
  if (box.getAttribute("data-sig") !== sig) {
    box.innerHTML = "";
    box.setAttribute("data-sig", sig);
    armyTypes().forEach(function (d) {
      var r = document.createElement("label");
      r.style.cssText =
        "display:flex;flex-direction:row;align-items:center;gap:8px;margin:4px 0;border:0;min-height:0;padding:0";
      var nm = document.createElement("span");
      nm.style.flex = "1";
      nm.textContent = (d.icon || "") + " " + d.name;
      var ni = document.createElement("input");
      ni.type = "number";
      ni.min = 0;
      ni.max = 20;
      ni.id = "la-" + d.id;
      ni.style.cssText = "width:64px;flex:none";
      ni.setAttribute("aria-label", "Starting " + d.name);
      ni.addEventListener("change", function () {
        if (NET.role === "guest" || !NET.lobby) return;
        var v = Math.max(0, Math.min(20, Math.floor(+ni.value || 0)));
        var a = (NET.lobby.set.army = NET.lobby.set.army || {});
        if (v) a[d.id] = v;
        else delete a[d.id];
        render();
        broadcast();
      });
      r.appendChild(nm);
      r.appendChild(ni);
      box.appendChild(r);
    });
  }
  var spc = $g("la-spread");
  if (spc) {
    if (!spc.getAttribute("data-b")) {
      spc.setAttribute("data-b", "1");
      spc.addEventListener("change", function () {
        if (NET.role === "guest" || !NET.lobby) return;
        NET.lobby.set.spread = !!spc.checked;
        render();
        broadcast();
      });
    }
    spc.checked = !!L.set.spread;
    spc.disabled = NET.role === "guest";
    var lh = $g("la-hint");
    if (lh)
      lh.textContent = L.set.spread
        ? "Every kingdom’s army is spread across its homeland: the cheapest units guard the edges and the most expensive stay near the capital (warships on the sea beside it). This is on top of its starting gold."
        : "Every kingdom starts with these units at its capital (warships on the sea beside it), on top of its starting gold.";
  }
  var tot = 0;
  armyTypes().forEach(function (d) {
    var ni = $g("la-" + d.id);
    if (!ni) return;
    if (document.activeElement !== ni) ni.value = A[d.id] || 0;
    ni.disabled = NET.role === "guest";
    tot += A[d.id] || 0;
  });
  var n = $g("la-n");
  if (n) n.textContent = tot ? tot + " unit" + (tot === 1 ? "" : "s") + " each" : "None";
}
function renderTreasury() {
  var L = NET.lobby;
  if (!L || !$g("lt-gold")) return;
  L.set = L.set || {};
  var g = $g("lt-gold"),
    a = $g("lt-art"),
    host = NET.role !== "guest",
    el = L.set.elites !== false,
    gv = L.set.gold != null ? L.set.gold : RULES.startGold,
    av = L.set.art || 0;
  if (!g.getAttribute("data-b")) {
    g.setAttribute("data-b", "1");
    g.addEventListener("change", function () {
      if (NET.role === "guest" || !NET.lobby) return;
      NET.lobby.set.gold = Math.max(0, Math.min(999, Math.floor(+g.value || 0)));
      render();
      broadcast();
    });
    a.addEventListener("change", function () {
      if (NET.role === "guest" || !NET.lobby) return;
      NET.lobby.set.art = Math.max(0, Math.min(20, Math.floor(+a.value || 0)));
      render();
      broadcast();
    });
  }
  var CD = { eh: [5, 1, 12], th: [3, 1, 12], ed: [1, 0, 5], td: [1, 0, 5], so: [2, 0, 10] };
  Object.keys(CD).forEach(function (key) {
    var inp = $g("lt-" + key);
    if (!inp) return;
    if (!inp.getAttribute("data-b")) {
      inp.setAttribute("data-b", "1");
      inp.addEventListener("change", function () {
        if (NET.role === "guest" || !NET.lobby) return;
        NET.lobby.set[key] = Math.max(CD[key][1], Math.min(CD[key][2], Math.floor(+inp.value) || 0));
        render();
        broadcast();
      });
    }
    if (document.activeElement !== inp) inp.value = L.set[key] != null ? L.set[key] : CD[key][0];
    inp.disabled = !host;
  });
  var bf = $g("lt-bf");
  if (bf) {
    if (!bf.getAttribute("data-b")) {
      bf.setAttribute("data-b", "1");
      bf.addEventListener("change", function () {
        if (NET.role === "guest" || !NET.lobby) return;
        NET.lobby.set.bf = !!bf.checked;
        render();
        broadcast();
      });
    }
    bf.checked = L.set.bf !== false;
    bf.disabled = !host;
  }
  var tro = $g("lt-tro");
  if (tro) {
    if (!tro.getAttribute("data-b")) {
      tro.setAttribute("data-b", "1");
      tro.addEventListener("change", function () {
        if (NET.role === "guest" || !NET.lobby) return;
        NET.lobby.set.tro = !!tro.checked;
        render();
        broadcast();
      });
    }
    tro.checked = !!L.set.tro;
    tro.disabled = !host;
  }
  if (document.activeElement !== g) g.value = gv;
  if (document.activeElement !== a) a.value = av;
  g.disabled = !host;
  a.disabled = !host || !el;
  $g("lt-artrow").style.opacity = el ? "" : ".5";
  $g("lt-hint").textContent = el
    ? "Every kingdom starts with this gold and these artifacts. Artifacts (with " +
      RULES.promoGold +
      "g) recruit an elite unit."
    : "Every kingdom starts with this gold. Artifacts need the Elites modifier.";
  var n = $g("lt-n");
  if (n) n.textContent = gv + "g" + (el && av ? " · " + av + " artifact" + (av === 1 ? "" : "s") : "");
}
function spreadSpaces(k, cap) {
  var dist = {},
    q = [cap],
    out = [];
  dist[cap] = 0;
  while (q.length) {
    var c = q.shift();
    out.push(c);
    cells[c].nb.forEach(function (w) {
      var cw = cells[w];
      if (dist[w] === undefined && cw && !cw.sea && !cw.dungeon && cw.owner === k) {
        dist[w] = dist[c] + 1;
        q.push(w);
      }
    });
  }
  out.sort(function (a, b) {
    return dist[a] - dist[b] || a - b;
  });
  return out;
}
function giveArmy(A, spread) {
  if (!A) return;
  actSeats().forEach(function (k) {
    var cap = cells.findIndex(function (c) {
      return c.cap === k;
    });
    if (cap < 0) return;
    var sea = cells[cap].nb.filter(function (w) {
      return cells[w].sea;
    })[0];
    if (spread) {
      var land = [];
      Object.keys(A).forEach(function (id) {
        var d = def(id),
          n = Math.max(0, Math.min(20, +A[id] || 0));
        if (!d || !n) return;
        for (var i = 0; i < n; i++) {
          if (hasKw(d, "seaborne")) {
            if (sea !== undefined) addUnit(id, k, sea);
          } else land.push(d);
        }
      });
      land.sort(function (a, b) {
        return (b.cost || 0) - (a.cost || 0) || (a.id < b.id ? -1 : 1);
      });
      var sp = spreadSpaces(k, cap),
        m = sp.length,
        U = land.length;
      land.forEach(function (d, i) {
        var j = U > 1 ? Math.round((i * (m - 1)) / (U - 1)) : 0;
        addUnit(d.id, k, sp[j]);
      });
      return;
    }
    Object.keys(A).forEach(function (id) {
      var d = def(id),
        n = Math.max(0, Math.min(20, +A[id] || 0));
      if (!d || !n) return;
      var at = hasKw(d, "seaborne") ? sea : cap;
      if (at === undefined) return;
      for (var i = 0; i < n; i++) addUnit(id, k, at);
    });
  });
  var tot = 0;
  Object.keys(A).forEach(function (id) {
    tot += +A[id] || 0;
  });
  if (tot)
    log(
      "Every kingdom starts with its starting army (" +
        tot +
        " unit" +
        (tot === 1 ? "" : "s") +
        (spread ? ", spread across its homeland" : "") +
        ").",
    );
}
