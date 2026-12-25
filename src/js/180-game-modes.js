/* ===== Game modes =====
   Add a mode by pushing an entry to MODES:
   k: id, t: name, d: description,
   set: lobby settings applied when the mode is picked (any Game modifier or Win condition key, e.g. {expand:true,w_dom:true,w_dom_n:50}),
   init: function(G) run once when the game starts (for rules that need their own code). */
var MODES = [
  { k: "classic", t: "Classic", d: "The standard game. Use Customise rules to tune it." },
];
var CMODES = (function () {
  try {
    var x = JSON.parse(localStorage.getItem("realm-modes"));
    return Array.isArray(x) ? x : [];
  } catch (e) {
    return [];
  }
})();
function saveCModes() {
  try {
    localStorage.setItem("realm-modes", JSON.stringify(CMODES));
  } catch (e) {}
}
function allModes() {
  return MODES.concat(CMODES);
}
function modeById(k) {
  var L = NET && NET.lobby;
  return (
    allModes().filter(function (m) {
      return m.k === k;
    })[0] ||
    (L && L.set && L.set.mode === k && L.set.modeInfo
      ? { k: k, t: L.set.modeInfo.t, d: L.set.modeInfo.d, custom: 1 }
      : null) ||
    MODES[0]
  );
}
function describeSet(st) {
  var p = [];
  LSET.forEach(function (o) {
    var v = st[o.k] !== undefined ? !!st[o.k] : o.def;
    if (v !== o.def) p.push(o.t + (v ? " on" : " off"));
  });
  WSET.forEach(function (o) {
    var v = st[o.k] !== undefined ? !!st[o.k] : !!o.def;
    if (v) p.push(o.t + (o.n ? " " + (st[o.n] !== undefined ? st[o.n] : o.v) + (o.k === "w_dom" ? "%" : "") : ""));
  });
  var a = st.army || {},
    n = 0;
  Object.keys(a).forEach(function (x) {
    n += +a[x] || 0;
  });
  if (n) p.push("starting army of " + n);
  return p.length ? p.join(", ") + "." : "Default settings.";
}
function renderMode() {
  var L = NET.lobby,
    sl = $g("lm-sel");
  if (!L || !sl) return;
  L.set = L.set || {};
  var cur = modeById(L.set.mode),
    list = allModes();
  if (
    !list.some(function (m) {
      return m.k === cur.k;
    })
  )
    list = list.concat([cur]);
  var sig = list
    .map(function (m) {
      return m.k + ":" + m.t;
    })
    .join(",");
  if (sl.getAttribute("data-sig") !== sig) {
    sl.innerHTML = "";
    list.forEach(function (m) {
      var o = document.createElement("option");
      o.value = m.k;
      o.textContent = m.t + (m.custom ? " (saved)" : "");
      sl.appendChild(o);
    });
    sl.setAttribute("data-sig", sig);
  }
  if (!sl.getAttribute("data-on")) {
    sl.setAttribute("data-on", "1");
    sl.addEventListener("change", function () {
      if (NET.role === "guest" || !NET.lobby) return;
      var m = modeById(sl.value);
      if (m.custom) {
        var st = JSON.parse(JSON.stringify(m.set || {}));
        st.mode = m.k;
        st.modeInfo = { t: m.t, d: m.d };
        NET.lobby.set = st;
        if (m.lob) {
          var eb = lsApply(m.lob);
          $g("lm-msg").textContent = eb || "Map type, size and seats are set too.";
          return;
        }
      } else {
        NET.lobby.set.mode = m.k;
        delete NET.lobby.set.modeInfo;
        if (m.set)
          Object.keys(m.set).forEach(function (x) {
            NET.lobby.set[x] = m.set[x];
          });
      }
      $g("lm-msg").textContent = "";
      render();
      broadcast();
    });
    $g("lm-save").addEventListener("click", function () {
      if (NET.role === "guest" || !NET.lobby) return;
      var nm = $g("lm-name").value.replace(/[<>]/g, "").trim().slice(0, 30);
      if (!nm) {
        $g("lm-msg").textContent = "Give the mode a name first.";
        return;
      }
      var st = JSON.parse(JSON.stringify(NET.lobby.set || {}));
      delete st.mode;
      delete st.modeInfo;
      var ex = CMODES.filter(function (m) {
          return m.t.toLowerCase() === nm.toLowerCase();
        })[0],
        m = ex || { k: "c_" + Date.now().toString(36), t: nm, custom: 1 };
      m.set = st;
      m.lob = lsRead(false);
      m.d = describeSet(st);
      if (!ex) CMODES.push(m);
      saveCModes();
      NET.lobby.set.mode = m.k;
      NET.lobby.set.modeInfo = { t: m.t, d: m.d };
      $g("lm-name").value = "";
      $g("lm-msg").textContent =
        (ex ? "Updated" : "Saved") + " “" + nm + "”. It stays on this device for future games.";
      render();
      broadcast();
    });
    $g("lm-del").addEventListener("click", function () {
      if (NET.role === "guest" || !NET.lobby) return;
      var k = NET.lobby.set.mode,
        m = CMODES.filter(function (x) {
          return x.k === k;
        })[0];
      if (!m) return;
      CMODES = CMODES.filter(function (x) {
        return x.k !== k;
      });
      saveCModes();
      NET.lobby.set.mode = "classic";
      delete NET.lobby.set.modeInfo;
      $g("lm-msg").textContent = "Deleted “" + m.t + "”.";
      render();
      broadcast();
    });
  }
  sl.value = cur.k;
  var host = NET.role !== "guest";
  sl.disabled = !host;
  $g("lm-desc").textContent = cur.d;
  $g("lm-savebox").hidden = !host;
  $g("lm-del").hidden = !(
    host &&
    CMODES.some(function (x) {
      return x.k === cur.k;
    })
  );
}
