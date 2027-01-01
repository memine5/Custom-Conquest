/* ===== Run move plans when Go starts (request CH) =====
   Plans run by default; a player can switch off "Run my plans when Go starts" in the Plan step (G.planOff[seat], reset after Go). When Plan ends and Go starts, the plans
   of those players run together one space at a time: round 1 is every plan's first step, round 2 the second step, seats in order.
   Each step is a real doMove, so every move rule applies as for a hand move. A plan stops when its group steps into a space with
   enemy units (the battle is fought in Combat), when an enemy arrives where it stands, or when a step is refused. */
function planStepsOf(p) {
  return (p.mid || []).concat([p.to]);
}
function enemyAtSpace(n, seat) {
  return G.units.some(function (x) {
    return x.at === n && !x.dead && x.owner !== seat && foe(x.owner, seat);
  });
}
/* only = just the creatures (and the god's champions that the game plays), see 998-creature-walk */
function planRunAll(only) {
  var w = cwStart(),
    runs = (G.plans || [])
    .filter(function (p) {
      /* Bullet time: that player's plans first, the others' when it ends */
      return p.auto || (!only && !(G.planOff || {})[p.o] && (!btCur() || btCur().k === p.o));
    })
    .sort(function (a, b) {
      return a.o - b.o || a.id - b.id;
    })
    .map(function (p) {
      return { p: p, steps: planStepsOf(p), i: 0, ids: p.ids.slice(), route: [p.from], at: p.from, done: false, why: "" };
    });
  if (!runs.length && !w) return;
  var guard = 0,
    live = function () {
      return runs.some(function (r) {
        return !r.done;
      });
    };
  while ((live() || (w && (!w.n || w.moved))) && guard++ < 60) {
    runs.forEach(function (r) {
      if (r.done) return;
      var idm = {},
        mine = r.ids.filter(function (id) {
          var u = unitById(id);
          if (u && !u.dead && u.at === r.at) {
            idm[id] = true;
            return true;
          }
          return false;
        });
      r.ids = mine;
      if (!mine.length || r.i >= r.steps.length) {
        r.done = true;
        return;
      }
      if (enemyAtSpace(r.at, r.p.o)) {
        r.done = true;
        r.why = "battle";
        return;
      }
      /* marches and auto-conquer never walk into a fight they can see */
      if ((r.p.mr || r.p.aq) && mrWorld(r.p.o, function () { return mrFoes(r.steps[r.i], r.p.o); })) {
        r.done = true;
        return;
      }
      var n = r.steps[r.i],
        err = doMove(idm, n, r.p.o, null);
      if (err) {
        r.done = true;
        r.why = err;
        return;
      }
      r.i++;
      r.at = n;
      r.route.push(n);
      if (enemyAtSpace(n, r.p.o)) {
        r.done = true;
        r.why = "battle";
      }
    });
    if (w) cwRound(w);
  }
  if (w) cwEnd(w);
  runs.forEach(function (r) {
    var who = F[r.p.o].name,
      cnt = r.ids.length + " " + (r.ids.length === 1 ? "unit" : "units");
    if (r.route.length > 1) {
      G.mvseq = (G.mvseq || 0) + 1;
      var mvr = { s: G.mvseq, r: r.route.slice(), tp: 0 };
      r.ids.forEach(function (id) {
        var u = unitById(id);
        if (u && !u.dead) u.mv = mvr;
      });
    }
    if (r.why === "battle") log("Planned move: " + who + "’s " + cnt + " stop" + (r.ids.length === 1 ? "s" : "") + " at " + cells[r.at].name + ". A battle is fought there.");
    else if (r.why) log("Planned move: " + who + "’s " + cnt + " stop" + (r.ids.length === 1 ? "s" : "") + " at " + cells[r.at].name + ". " + r.why);
    else if (r.route.length > 1) log("Planned move: " + who + "’s " + cnt + " reach " + cells[r.at].name + ".");
  });
}
(function () {
  var a0 = applyIntent;
  applyIntent = function (from, it) {
    if (it && it.a === "planrun") {
      var k = from || +it.as || acting;
      G.planOff = G.planOff || {};
      if (it.on) delete G.planOff[k];
      else G.planOff[k] = true;
      return "";
    }
    return a0.apply(this, arguments);
  };
  var n0 = nextPhase;
  nextPhase = function () {
    var wasPlan = msOn(),
      r = n0.apply(this, arguments);
    try {
      if (wasPlan && G && G.ms === "move") {
        planRunAll();
        if (!btCur()) G.planOff = {};
      }
    } catch (e) {
      log("Planned moves could not run: " + e.message);
    }
    return r;
  };
  var r0 = render;
  render = function () {
    r0.apply(this, arguments);
    try {
      planRunToggle();
    } catch (e) {}
  };
})();
function planRunToggle() {
  var v = planSeat(),
    show = !!(G && !sbFree() && PH[G.ph] === "Move" && G.ms === "prep" && UI && UI.screen === "game" && ctl(v) && !isOff(v)),
    b = document.getElementById("planrun");
  if (!show) {
    if (b) b.hidden = true;
    return;
  }
  if (!b) {
    b = document.createElement("button");
    b.id = "planrun";
    b.type = "button";
    b.addEventListener("click", function () {
      perform({ a: "planrun", on: !!(G.planOff || {})[planSeat()] });
    });
    /* in the top row, right after the Codex button (and before the Next phase button) */
    var ov = document.getElementById("ovbtn"),
      cx = document.getElementById("cxbtn"),
      col = document.getElementById("ovcol");
    if (!col && cx && cx.parentNode) {
      col = document.createElement("div");
      col.id = "ovcol";
      cx.parentNode.insertBefore(col, ov || cx);
      if (ov) col.appendChild(ov);
      col.appendChild(cx);
      if (document.getElementById("setbtn")) col.appendChild(document.getElementById("setbtn"));
    }
    if (col) col.appendChild(b);
    else document.body.appendChild(b);
  }
  var on = !(G.planOff || {})[v];
  b.textContent = on ? "▶ Run plans at Go: on" : "▶ Run plans at Go: off";
  b.title = "When on, your planned moves run by themselves when Go starts, one space at a time. A group stops where it meets enemy units, and a battle is fought there.";
  b.classList.toggle("on", on);
  b.hidden = false;
}
window.RealmPlanRun = { run: planRunAll, steps: planStepsOf };
