/* ===== Battle summary card and retreat popup ===== */
var SUMSEEN = {};
function sumUnits(m) {
  var ks = Object.keys(m || {}).filter(function (d) {
    return m[d] > 0;
  });
  return ks
    .map(function (d) {
      var dd = def(d),
        ic = d === "guardian" ? "👹" : (dd && dd.icon) || "⚔️";
      return m[d] + "× " + ic + " " + (dd ? dd.name : d);
    })
    .join(", ");
}
function showSum(b, sm, cb) {
  var w = document.querySelector(".mapwrap");
  if (!w) {
    cb();
    return;
  }
  var o0 = document.getElementById("bsum");
  if (o0) o0.remove();
  var ov = document.createElement("div");
  ov.id = "bsum";
  ov.setAttribute("role", "status");
  ov.setAttribute("aria-live", "polite");
  var wc = sm.win && F[sm.win] ? F[sm.win].c : "#b9ad8c";
  ov.style.setProperty("--wc", wc);
  ov.appendChild(mk("div", "⚔️ Battle of " + (cells[b.at] ? cells[b.at].name : "?"), "bst"));
  var res = mk("div", null, "bsr"),
    ws = (sm.wins || [sm.win]).filter(function (o) {
      return o && F[o];
    });
  if (ws.length) {
    res.appendChild(document.createTextNode("\ud83c\udfc6 "));
    ws.forEach(function (o, i) {
      if (i) res.appendChild(document.createTextNode(" and "));
      var nm = mk("b", F[o].name);
      nm.style.color = F[o].c;
      res.appendChild(nm);
    });
    res.appendChild(document.createTextNode(ws.length > 1 ? " win" : " wins"));
  } else res.textContent = "Both sides are wiped out";
  ov.appendChild(res);
  if (sm.rt && F[sm.rt.o] && cells[sm.rt.to])
    ov.appendChild(
      mk(
        "div",
        "↩️ " +
          F[sm.rt.o].name +
          " retreats to " +
          cells[sm.rt.to].name +
          " with " +
          sm.rt.n +
          (sm.rt.n === 1 ? " unit" : " units") +
          ".",
        "bsn",
      ),
    );
  var L = mk("div", null, "bsl");
  (sm.all || []).forEach(function (o) {
    if (!F[o]) return;
    var isW = (sm.wins || [sm.win]).indexOf(o) >= 0,
      row = mk("div", null, "bsrow" + (isW ? " win" : ""));
    row.style.setProperty("--sc", F[o].c);
    var hd = mk("div", null, "bsh");
    var sw = mk("span", null, "bssw");
    sw.style.background = F[o].c;
    hd.appendChild(sw);
    hd.appendChild(mk("b", F[o].name + (isW ? " 👑" : "")));
    row.appendChild(hd);
    var lt = sumUnits(sm.lost && sm.lost[o]),
      tot = 0;
    Object.keys((sm.lost && sm.lost[o]) || {}).forEach(function (d) {
      tot += sm.lost[o][d];
    });
    row.appendChild(mk("div", tot ? "Lost " + tot + ": " + lt : "No losses", "bsx" + (tot ? "" : " none")));
    /* what the lost units carried (copies, attachments...); secrets only for your own units */
    try {
      var SEC = { copy: 1, hid: 1, disg: 1 },
        cnt = {},
        ord = [];
      ((sm.lostB && sm.lostB[o]) || []).forEach(function (e) {
        var bl = e.b.filter(function (x) {
          return o === acting || !SEC[x.c];
        });
        if (!bl.length) return;
        var dd = def(e.d),
          key = (dd ? dd.name : e.d) + ": " + bl.map(function (x) { return (x.s ? x.s + " " : "") + x.t; }).join(", ");
        if (!cnt[key]) {
          cnt[key] = 0;
          ord.push(key);
        }
        cnt[key]++;
      });
      if (ord.length)
        row.appendChild(
          mk(
            "div",
            ord
              .map(function (k) {
                return k + (cnt[k] > 1 ? " \u00d7" + cnt[k] : "");
              })
              .join(" \u00b7 "),
            "bsx bsb",
          ),
        );
    } catch (e) {}
    L.appendChild(row);
  });
  ov.appendChild(L);
  var bar = mk("div", null, "bsbar"),
    fill = mk("i");
  bar.appendChild(fill);
  ov.appendChild(bar);
  w.appendChild(ov);
  try {
    ov.style.bottom = bottomBarOff() + "px";
  } catch (e) {}
  var ms = 3000,
    done = false;
  fill.style.animationDuration = ms + "ms";
  function close() {
    if (done) return;
    done = true;
    clearTimeout(tm);
    ov.classList.add("out");
    setTimeout(
      function () {
        ov.remove();
        cb();
      },
      reduceMo() ? 0 : 320,
    );
  }
  /* the same 2 seconds for everyone (fade included), no skipping, so online clients stay in step */
  var tm = setTimeout(close, reduceMo() ? ms : ms - 320);
}
function rtPop(a) {
  var w = document.querySelector(".mapwrap");
  if (!w || !F[a.o]) return;
  var o0 = document.getElementById("rtpop");
  if (o0) o0.remove();
  var ov = document.createElement("div");
  ov.id = "rtpop";
  ov.setAttribute("role", "status");
  ov.style.setProperty("--wc", F[a.o].c);
  ov.appendChild(mk("div", "↩️ Retreat successful", "bst"));
  var p = mk("div", null, "bsr");
  var nm = mk("b", F[a.o].name);
  nm.style.color = F[a.o].c;
  p.appendChild(nm);
  p.appendChild(
    document.createTextNode(
      " escapes from " +
        (cells[a.from] ? cells[a.from].name : "?") +
        " to " +
        (cells[a.to] ? cells[a.to].name : "?") +
        " with " +
        a.n +
        (a.n === 1 ? " unit." : " units."),
    ),
  );
  ov.appendChild(p);
  if (a.rr) ov.appendChild(mk("div", "Rapid Retreat made it automatic.", "bsn"));
  else if (a.r) ov.appendChild(mk("div", "Retreat roll " + a.r[0] + " beat " + a.r[1] + ".", "bsn"));
  w.appendChild(ov);
  ov.addEventListener("click", function () {
    ov.classList.add("out");
    setTimeout(function () {
      ov.remove();
    }, 300);
  });
  setTimeout(function () {
    if (ov.parentNode) {
      ov.classList.add("out");
      setTimeout(function () {
        ov.remove();
      }, 300);
    }
  }, 3400);
}
var RTSEEN = null;
function watchRetreat() {
  if (!G) return;
  var a = G.rtann || null,
    t = a ? a.t : "";
  if (RTSEEN === null) {
    RTSEEN = t;
    return;
  }
  if (t !== RTSEEN) {
    RTSEEN = t;
    if (a && UI && UI.screen === "game") rtPop(a);
  }
}
