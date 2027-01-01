/* ===== Unmoved stacks (Request JD) =====
   umList() = the viewer's own stacks that have not moved this turn and still can (one entry per map token: {at, def, ids}). G.mv0 is the
   move number when the Move phase began, so a unit with a later u.mv has moved. In Go the Next phase button shows the count (.umn, click =
   next stack) and each stack has a still dot in #umlayer. Stay (UM.stay) lives on this page only: nothing is saved or sent. */
var UM = { stay: {}, seen: {}, step: "", sig: "", list: [], ver: 0, dsig: "", wait: null, ms: 0 };
function umOn() {
  return !!(G && UI && UI.screen === "game" && PH[G.ph] === "Move" && !sbFree() && !NET.spec && ctl(acting) && !isOff(acting) && !(G.win && G.win.over));
}
function umGo() {
  return umOn() && !msOn();
}
function umMoved(u) {
  return !!(u.mv && G.mv0 !== undefined && u.mv.s > G.mv0);
}
function umStayed(u) {
  var s = UM.stay[u.owner];
  return !!(s && s.t === G.turn && s.ids[u.id]);
}
function umList() {
  if (!umOn()) return [];
  var step = acting + "|" + G.turn + "|" + G.ms;
  if (step !== UM.step) {
    UM.step = step;
    UM.seen = {};
    UM.wait = null;
  }
  var sig =
    step + "|" + UM.ver + "|" + (G.mv0 || 0) + "|" + (G.plans || []).length +
    G.units.map(function (u) { return u.dead ? "" : [u.id, u.at, u.left, u.owner, u.on || "", u.mv ? u.mv.s : "", u.hid ? 1 : 0, u.st ? Object.keys(u.st).join() : ""].join(","); }).join(";");
  if (sig === UM.sig) return UM.list;
  var t0 = performance.now(),
    plan = {},
    by = {},
    out = [];
  if (msOn())
    (G.plans || []).forEach(function (p) {
      if (p.o === acting) p.ids.forEach(function (id) { plan[id] = 1; });
    });
  G.units.forEach(function (u) {
    if (u.dead || u.cd || u.on || !crOwn(u) || u.def === "castle" || u.def === "guardian" || plan[u.id] || !(u.left > 0) || umMoved(u) || umStayed(u)) return;
    var k = u.at + "|" + u.def,
      e = by[k];
    if (!e) {
      e = by[k] = { at: u.at, def: u.def, ids: [], top: u };
      out.push(e);
    }
    e.ids.push(u.id);
    if (u.left > e.top.left) e.top = u;
  });
  out = out.filter(function (e) {
    var m = {};
    m[e.top.id] = true;
    delete e.top;
    var r = computeReach(m, acting);
    if (!r) return false;
    for (var z in r.dist) if (r.dist[z] > 0) return true;
    return false;
  });
  UM.sig = sig;
  UM.list = out;
  UM.ms = performance.now() - t0;
  return out;
}
/* slide to a space at the zoom in use, only when it is not already well in view */
function umGlide(n) {
  var c = cells[n],
    v = CAM.vb;
  if (!c) return;
  var fx = (c.p[0] - v[0]) / v[2],
    fy = (c.p[1] - v[1]) / v[3],
    nv = zClamp([c.p[0] - v[2] / 2, c.p[1] - v[3] / 2, v[2]]);
  if ((fx > 0.15 && fx < 0.85 && fy > 0.15 && fy < 0.85) || (Math.abs(nv[0] - v[0]) < 1 && Math.abs(nv[1] - v[1]) < 1)) return;
  zStop();
  camTo(nv, 380);
}
function umNext() {
  if (!umOn() || fxSt || RTSEL) return false;
  var l = umList();
  if (!l.length) return false;
  var key = function (e) { return e.at + "|" + e.def; },
    here = sel >= 0 && cells[sel] ? cells[sel].p : [CAM.vb[0] + CAM.vb[2] / 2, CAM.vb[1] + CAM.vb[3] / 2],
    cur = l.filter(function (e) { return e.at === sel && e.ids.some(function (i) { return moveSel[i]; }); })[0];
  if (cur) UM.seen[key(cur)] = 1;
  var left = l.filter(function (e) { return !UM.seen[key(e)]; });
  /* all seen: round again, but not straight back to the one that is selected */
  if (!left.length) {
    UM.seen = {};
    if (cur) UM.seen[key(cur)] = 1;
    left = l.length > 1 ? l.filter(function (e) { return e !== cur; }) : l;
  }
  var d = function (e) { return Math.hypot(cells[e.at].p[0] - here[0], cells[e.at].p[1] - here[1]); },
    to = left.reduce(function (a, b) { return d(b) < d(a) ? b : a; });
  UM.seen[key(to)] = 1;
  moveSel = {};
  to.ids.forEach(function (i) { moveSel[i] = true; });
  sel = to.at;
  upOpen = true;
  if (typeof ERS !== "undefined") ERS.pick = "";
  umGlide(to.at);
  render();
  return true;
}
/* the units Stay is about: the selected ones, else every own unit in the chosen space */
function umPick() {
  if (!umOn()) return [];
  var own = G.units.filter(function (u) { return !u.dead && crOwn(u) && !u.on && u.left > 0 && u.def !== "castle"; }),
    s = own.filter(function (u) { return moveSel[u.id]; });
  return s.length ? s : own.filter(function (u) { return u.at === sel; });
}
function umStay() {
  var us = umPick();
  if (!us.length) return false;
  var s = UM.stay[acting];
  if (!s || s.t !== G.turn) s = UM.stay[acting] = { t: G.turn, ids: {} };
  var undo = us.every(function (u) { return s.ids[u.id]; });
  us.forEach(function (u) {
    if (undo) delete s.ids[u.id];
    else s.ids[u.id] = 1;
  });
  UM.ver++;
  if (undo || !umNext()) {
    if (!undo) moveSel = {};
    render();
  }
  return true;
}
function umPanel() {
  var row = document.querySelector("#ulistz .cqrow"),
    b = row && row.querySelector(".umstay"),
    us = umOn() && row ? umPick() : [];
  if (!row) return;
  if (!us.length) {
    if (b) b.remove();
    return;
  }
  if (!b) {
    b = mk("button", "Stay", "cqbar umstay");
    b.type = "button";
    b.title = "These units stay here this turn. The next stack that hasn’t moved is selected.";
    b.addEventListener("click", umStay);
    row.appendChild(b);
  }
  var on = us.every(umStayed);
  b.classList.toggle("on", on);
  b.setAttribute("aria-pressed", String(on));
}
function umLabel() {
  var b = document.getElementById("nextph");
  if (!b || !umGo() || !/^(Go\b|Next: )/.test(b.textContent)) return;
  var n = umList().length;
  if (!n) return;
  var s = mk("span", n + (document.body.classList.contains("mob") ? " left" : " unmoved"), "umn");
  s.title = "Go to the next stack that hasn’t moved.";
  if (!document.body.classList.contains("mob")) return void b.appendChild(s);
  /* phones: side by side, and a long label wraps beside the number */
  var w = mk("span", null, "umw"),
    t = mk("span");
  while (b.firstChild) t.appendChild(b.firstChild);
  w.appendChild(t);
  w.appendChild(s);
  b.appendChild(w);
}
function umDots() {
  var old = document.getElementById("umlayer"),
    l = umGo() && tokG && tokG.parentNode && !(multi() && G.ready && G.ready[acting]) ? umList() : [],
    ps = [];
  l.forEach(function (e) {
    var t = tokG.querySelector('[data-tok="' + e.at + "|" + acting + "|" + e.def + '"]');
    /* over a round token's edge, or above the head of a figure */
    if (t) ps.push([+t.getAttribute("data-x"), t.getAttribute("data-tp") ? +t.getAttribute("data-tp") - 4 : +t.getAttribute("data-y") - 13 * (document.body.classList.contains("mob") ? 1.3 : 1)]);
  });
  var mob = document.body.classList.contains("mob"),
    sig = (mob ? "m" : "") + ps.join(";");
  if (!ps.length) {
    if (old) old.remove();
    UM.dsig = "";
    return;
  }
  if (old && old.isConnected && sig === UM.dsig) return;
  if (old) old.remove();
  UM.dsig = sig;
  var g = el("g", { id: "umlayer", "pointer-events": "none" }),
    s = mob ? 1.3 : 1;
  tokG.parentNode.insertBefore(g, tokG.nextSibling);
  ps.forEach(function (p) {
    el("circle", { cx: p[0], cy: p[1], r: 3.4 * s, fill: "#ffd84a", stroke: "#1a1205", "stroke-width": 1.4 }, g);
  });
}
/* Setting "Go to the next unmoved stack after a move": once the moved units have no moves left */
function umAfter() {
  var w = UM.wait;
  if (!w || !umGo()) return;
  var us = w.map(unitById).filter(function (u) { return u && !u.dead; });
  if (us.some(function (u) { return !umMoved(u); })) return;
  UM.wait = null;
  if (us.some(function (u) { return u.left > 0 && !inFight(u); })) return;
  setTimeout(umNext, 0);
}
(function () {
  var np = nextPhase;
  nextPhase = function () {
    var was = G && PH[G.ph] === "Move",
      s0 = (G && G.mvseq) || 0,
      r = np.apply(this, arguments);
    if (G && PH[G.ph] === "Move" && !was) G.mv0 = s0;
    return r;
  };
  var bump = function (f) {
    return function () {
      UM.ver++;
      return f.apply(this, arguments);
    };
  };
  commit = bump(commit);
  applyState = bump(applyState);
  var p0 = perform;
  perform = function (it) {
    var go = it && it.a === "move" && SETST.umnext && umGo();
    if (go) UM.wait = Object.keys(it.ids || {}).filter(function (i) { return it.ids[i]; }).map(Number);
    var r = p0.apply(this, arguments);
    if (go && r) UM.wait = null;
    return r;
  };
  var nl = nextLabel;
  nextLabel = function () {
    var r = nl.apply(this, arguments);
    try {
      umLabel();
    } catch (e) {}
    return r;
  };
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      umPanel();
      umDots();
      /* the small button of a sideways phone shows the same count */
      var x = document.getElementById("nextph"),
        n = document.getElementById("mobl-next");
      if (x && n && x.querySelector(".umn") && n.innerHTML !== x.innerHTML) n.innerHTML = x.innerHTML;
      umAfter();
    } catch (e) {}
    return r;
  };
  /* the count is a button inside the button: it never ends the phase */
  window.addEventListener(
    "click",
    function (e) {
      if (!e.target.closest || !e.target.closest(".umn")) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      umNext();
    },
    true,
  );
})();
window.RealmUnmoved = { st: UM, list: umList, next: umNext, stay: umStay, glide: umGlide, go: umGo, picked: function () { return Object.keys(moveSel).filter(function (i) { return moveSel[i]; }).map(Number); }, at: function () { return sel; } };
