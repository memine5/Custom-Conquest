/* ===== Elite stage 3 (Request DA): the Juggernaut and the Citadel. =====
   Juggernaut: u.jm = 'ram' (default) | 'art'. Switch once per turn in the Draw phase (intent `jmode`).
     Ram: enemy Walls, Shields, Fortifications and castles in the space it attacks are destroyed at the start of combat; can only be hit on 7+.
     Artillery: move 0; joins battles up to 2 spaces away (the remote join in 150) and cannot be hit while it is away.
   Citadel: bought on a castle space it replaces that castle. When bought it raises Walls (10 HP) in a ring around the spaces next to it (sea too) and a
   Shield (15 HP) over its own space (they never regenerate), its Fortress reaches adjacent spaces, and it gives +10g income. */
function jugMode(u) {
  return u && u.def === "juggernaut" ? (u.jm === "art" ? "art" : "ram") : "";
}
function juggernauts(k) {
  return G
    ? G.units.filter(function (u) {
        return !u.dead && !u.cd && u.def === "juggernaut" && (k === undefined || u.owner === k);
      })
    : [];
}
function citadels(k) {
  return G
    ? G.units.filter(function (u) {
        return !u.dead && !u.cd && u.def === "citadel" && (k === undefined || u.owner === k);
      })
    : [];
}
function sgSilence(b) {
  if (!b || !b.at || !b.att) return;
  var sieges = G.units.filter(function (u) {
    return !u.dead && !u.cd && u.at === b.at && b.att[u.owner] && kw(u, "siege warfare");
  });
  if (!sieges.length) return;
  G.units.forEach(function (x) {
    if (x.dead || x.cd || !(isCastle(x) || x.def === "citadel")) return;
    if (x.at !== b.at && !(x.def === "citadel" && adj(x.at, b.at))) return;
    if (
      !sieges.some(function (u) {
        return foe(u.owner, x.owner);
      }) ||
      hasSt(x, "Silenced") ||
      silImmune(x)
    )
      return;
    setSt(x, "Silenced", G.turn);
    log("🪜 Siege warfare silences the " + def(x.def).name + " at " + cells[x.at].name + " this turn.");
  });
}
function jugCanSwitch() {
  return PH[G.ph] === "Draw";
}
function jugKey() {
  return G.turn + ":" + G.ph + ":" + (G.ms || "");
}
var JAUTO = -1;
function doJMode(k, it) {
  var u = juggernauts(k).filter(function (x) {
    return x.id === +it.uid;
  })[0];
  if (!u) return "You have no Juggernaut.";
  if (!jugCanSwitch()) return "Switch the Juggernaut’s mode in the Draw phase.";
  if (u.jsw === G.turn) return "The Juggernaut already switched mode this turn.";
  u.jm = jugMode(u) === "ram" ? "art" : "ram";
  u.jsw = G.turn;
  u.left = mvOf(u);
  log(F[k].name + "’s Juggernaut switches to " + (u.jm === "art" ? "Artillery" : "Ram") + " mode.");
  abNote("jswitch", { at: u.at, o: u.owner, d: u.def, v: u.jm === "art" ? 0 : 1 });
  return "";
}
/* Ram: destroy enemy constructions and castles in the space at the start of combat */
function jugRam(b) {
  G.units
    .filter(function (j) {
      return !j.dead && !j.cd && j.at === b.at && jugMode(j) === "ram" && b.att && b.att[j.owner];
    })
    .forEach(function (j) {
      var out = [],
        f = G.fx;
      G.units.forEach(function (x) {
        if (x.dead || x.cd || x.at !== b.at || !foe(x.owner, j.owner)) return;
        if (isCastle(x) || x.def === "fort") {
          x.dead = true;
          out.push(def(x.def).name);
        }
      });
      if (f) {
        var nw = (f.iwall || []).length,
          nd = (f.dome || []).length;
        f.iwall = (f.iwall || []).filter(function (w) {
          return !(foe(w.o, j.owner) && (w.a === b.at || (w.ns || []).indexOf(b.at) >= 0));
        });
        f.dome = (f.dome || []).filter(function (d) {
          return !(foe(d.o, j.owner) && (d.cells || []).indexOf(b.at) >= 0);
        });
        if (f.iwall.length < nw) out.push("Walls");
        if (f.dome.length < nd) out.push("Shields");
      }
      if (out.length) log("🔨 " + F[j.owner].name + "’s Juggernaut smashes " + out.join(", ") + " at " + cells[b.at].name + ".");
    });
  purge();
}
(function () {
  var a0 = applyIntent;
  applyIntent = function (from, it) {
    if (G && it && it.a === "jmode") return doJMode(from || +it.as || acting, it);
    return a0.apply(this, arguments);
  };
  var mv0 = mvOf;
  mvOf = function (u) {
    if (jugMode(u) === "art") return 0;
    return mv0.apply(this, arguments);
  };
  var kw0 = kw;
  kw = function (u, k) {
    if (k === "grit" && jugMode(u) === "ram" && !hasSt(u, "Silenced")) return true;
    return kw0.apply(this, arguments);
  };
  var sb0 = startBattles;
  startBattles = function () {
    var r = sb0.apply(this, arguments);
    try {
      (G.battles || []).forEach(jugRam);
      (G.battles || []).forEach(sgSilence);
    } catch (e) {}
    return r;
  };
  /* Request IE: attacking Siege warfare units silence the defending castles (and Citadels next door) before the battle,
     so their Fortress First strike and +1 and their Battlement are off; also when a siege engine joins later */
  var sf0 = fightRound0;
  fightRound0 = function (b) {
    try {
      sgSilence(b);
    } catch (e) {}
    return sf0.apply(this, arguments);
  };
  var sf1 = fightRound;
  fightRound = function (b) {
    try {
      sgSilence(b);
    } catch (e) {}
    return sf1.apply(this, arguments);
  };
  /* the Citadel: Walls and Shield are raised once when it is bought and never regenerate; they go when it is gone */
  var es0 = expireSummons;
  expireSummons = function () {
    var r = es0.apply(this, arguments);
    try {
      var f = ensureFx(),
        ids = {};
      citadels().forEach(function (c) {
        ids[c.id] = 1;
      });
      f.iwall = (f.iwall || []).filter(function (w) {
        return !w.cit || ids[w.cit];
      });
      f.dome = (f.dome || []).filter(function (d) {
        return !d.cit || ids[d.cit];
      });
    } catch (e) {}
    return r;
  };
  function citBuild(c) {
    var f = ensureFx(),
      k = c.owner;
    f.iwall = f.iwall || [];
    f.dome = f.dome || [];
    /* the ring: the Citadel's space and the spaces next to it (land and sea); each ring space gets a Wall along its borders with the outside */
    var ring = [c.at].concat(
      cells[c.at].nb.filter(function (n) {
        return !cells[n].dungeon;
      }),
    );
    ring.forEach(function (n) {
      if (n === c.at) return;
      var ns = cells[n].nb.filter(function (w) {
        return !cells[w].dungeon && ring.indexOf(w) < 0;
      });
      if (!ns.length) return;
      if (
        f.iwall.some(function (x) {
          return x.o === k && x.a === n;
        })
      )
        return;
      f.iwall.push({ id: G.nid++, a: n, ns: ns, hp: 10, o: k, cit: c.id });
    });
    if (
      !f.dome.some(function (x) {
        return x.o === k && x.c === c.at;
      })
    )
      f.dome.push({
        id: G.nid++,
        c: c.at,
        cells: [c.at].concat(
          cells[c.at].nb.filter(function (w) {
            return !cells[w].dungeon;
          }),
        ),
        hp: 15,
        o: k,
        cit: c.id,
      });
  }
  var inc0 = income;
  income = function (k) {
    var v = inc0.apply(this, arguments);
    return isOff(k) ? v : v + 10 * citadels(k).length;
  };
  /* buying a Citadel on a castle replaces that castle */
  var db0 = doBuy;
  doBuy = function (id, k, z) {
    var r = db0.apply(this, arguments);
    if (!r && id === "citadel") {
      var nu = citadels(k)
        .filter(function (x) {
          return x.at === z;
        })
        .pop();
      if (nu) citBuild(nu);
      G.units = G.units.filter(function (x) {
        return !(x !== nu && x.def === "castle" && x.owner === k && x.at === z);
      });
    }
    return r;
  };
})();
/* Artillery strike: in the Combat plan step the Artillery Juggernaut can strike a space up to 2 spaces away (u.ag = {at, turn}) */
function jugRange(u) {
  var out = {},
    c = cells[u.at];
  if (!c) return [];
  c.nb.forEach(function (n) {
    out[n] = 1;
    cells[n].nb.forEach(function (m) {
      if (m !== u.at) out[m] = out[m] || 1;
    });
  });
  return Object.keys(out).map(Number);
}
function jugTargets(u, vis) {
  if (!u || u.dead || u.cd || jugMode(u) !== "art") return [];
  return jugRange(u).filter(function (n) {
    var c = cells[n];
    if (!c || c.dungeon || (vis && fogged(n))) return false;
    return G.units.some(function (x) {
      return x.at === n && foe(x.owner, u.owner) && !x.dead && !x.cd && !truced(u.owner, x.owner) && !(vis && hidU(x));
    });
  });
}
function jugCanStrike(u) {
  return !!u && jugMode(u) === "art" && !(u.ag && u.ag.turn === G.turn) && PH[G.ph] === "Combat" && G.cs === "prep" && !u.dead && !u.cd;
}
function doJStrike(k, it) {
  var u = juggernauts(k).filter(function (x) {
    return x.id === +it.uid;
  })[0];
  if (!u) return "You have no Juggernaut.";
  if (jugMode(u) !== "art") return "Only the Juggernaut in Artillery mode can strike from range.";
  if (PH[G.ph] !== "Combat" || G.cs !== "prep") return "Artillery strikes are declared in the Combat phase, before the fighting starts.";
  if (u.ag && u.ag.turn === G.turn) return "The Juggernaut already struck this turn.";
  var n = +it.at;
  if (jugTargets(u).indexOf(n) < 0) return "Pick a space up to 2 spaces away that holds enemy units.";
  var b = (G.battles || []).filter(function (x) {
    return x.at === n && !x.done;
  })[0];
  if (b && b.round) return "That battle has already started.";
  if (!b) {
    b = { at: n, sides: [], att: {}, round: 0, done: false, retreating: 0, reinf: 0, log: [], remote: {}, assist: {} };
    G.battles = G.battles || [];
    G.battles.push(b);
  }
  b.att[k] = 1;
  b.remote[u.id] = 0;
  b.sides = sidesOf(b);
  u.ag = { at: n, turn: G.turn };
  log(F[k].name + "’s Juggernaut shells " + cells[n].name + " from range.");
  return "";
}
var JSEL = 0,
  JSELK = "";
/* the mode switch: a small popup that opens when you click the Juggernaut's map token */
(function () {
  var a0 = applyIntent;
  applyIntent = function (from, it) {
    if (G && it && it.a === "jstrike") return doJStrike(from || +it.as || acting, it);
    return a0.apply(this, arguments);
  };
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && JSEL) {
      JSEL = 0;
      render();
    }
  });
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      if (!JSEL && G && UI && UI.screen === "game" && JAUTO !== G.turn && PH[G.ph] === "Draw") {
        var au = juggernauts().filter(function (x) {
          return ctl(x.owner) && x.owner === acting && x.jsw !== G.turn;
        })[0];
        if (au) {
          JAUTO = G.turn;
          JSEL = au.id;
          JSELK = jugKey();
        }
      }
      var bar = document.getElementById("jbar"),
        u = JSEL && UI && UI.screen === "game" && G && jugKey() === JSELK ? juggernauts().filter(function (x) { return x.id === JSEL && ctl(x.owner); })[0] : null;
      if (!u) {
        JSEL = 0;
        if (bar) bar.remove();
        return r;
      }
      if (!bar) {
        bar = document.createElement("div");
        bar.id = "jbar";
        document.body.appendChild(bar);
      }
      var m = jugMode(u),
        why = !jugCanSwitch() ? "Switch the Juggernaut’s mode in the Draw phase." : u.jsw === G.turn ? "The Juggernaut already switched mode this turn." : "",
        sig = [u.id, m, why, u.ag && u.ag.turn === G.turn ? 1 : 0, G.cs, jugKey()].join("|");
      if (bar.__sig !== sig) {
        bar.__sig = sig;
        bar.innerHTML = "";
        var hd = mk("div", null, "pkhd");
        hd.appendChild(mk("b", "💣 The Juggernaut"));
        hd.appendChild(
          mk(
            "span",
            why ||
              (m === "art" && PH[G.ph] === "Combat"
                ? u.ag && u.ag.turn === G.turn
                  ? "It struck " + cells[u.ag.at].name + " this turn."
                  : "Drag from its token to a space up to 2 away to strike it."
                : "Pick a mode. You can switch once per turn, in the Draw phase."),
          ),
        );
        var x = mk("button", "✕");
        x.type = "button";
        x.setAttribute("aria-label", "Close");
        x.addEventListener("click", function () {
          JSEL = 0;
          render();
        });
        hd.appendChild(x);
        bar.appendChild(hd);
        var row = mk("div", null, "pkrow");
        bar.appendChild(row);
        [
          ["ram", "🔨 Ram", "Destroys enemy Walls, Shields, Fortifications and castles in the space it attacks, and can only be hit on 7+."],
          ["art", "💣 Artillery", "Move 0. Joins battles up to 2 spaces away and cannot be hit while away. In the Combat phase, drag from its token onto an enemy space up to 2 away to strike it."],
        ].forEach(function (c, n) {
          var cur = m === c[0],
            d = mk("div", null, "hcard pkcard" + (cur ? " archon" : ""));
          d.appendChild(mk("b", c[1]));
          d.appendChild(mk("span", cur ? "Current mode" : "Mode", "hph"));
          d.appendChild(mk("span", c[2], "ht"));
          var hb = mk("div", null, "hb"),
            b = mk("button", cur ? "Keep" : "Switch");
          b.type = "button";
          if (!cur && why) {
            b.setAttribute("aria-disabled", "true");
            b.className = "dis";
            b.title = why;
          }
          b.addEventListener("click", function () {
            if (cur) {
              JSEL = 0;
              render();
              return;
            }
            if (why) {
              bmsg = why;
              render();
              return;
            }
            var er = perform({ a: "jmode", as: u.owner, uid: u.id });
            if (er) {
              bmsg = er;
              logs.unshift("⚠ " + er);
            }
            JSEL = 0;
            render();
          });
          hb.appendChild(b);
          d.appendChild(hb);
          d.style.animationDelay = n * 70 + "ms";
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
  /* drag from the Artillery token in the Combat plan step: a targeting line follows the pointer */
  var td0 = tokDown;
  tokDown = function (ev, at, o, d) {
    try {
      if (d === "juggernaut" && G && ctl(o) && o === acting && (ev.button === undefined || ev.button === 0)) {
        var u = juggernauts(o).filter(function (x) {
          return x.at === at;
        })[0];
        if (u && jugCanStrike(u) && jugTargets(u, true).length) {
          JDRAG = { u: u, sx: ev.clientX, sy: ev.clientY, on: false, g: null, ts: jugTargets(u, true) };
          window.addEventListener("pointermove", jdMove);
          window.addEventListener("pointerup", jdUp);
          window.addEventListener("pointercancel", jdEnd);
          return;
        }
      }
    } catch (e) {}
    return td0.apply(this, arguments);
  };
  /* the mark of a declared strike: a red dashed line to the target and a crosshair */
  var d0 = drawTrapIcons;
  drawTrapIcons = function () {
    d0.apply(this, arguments);
    try {
      if (!tokG || !G) return;
      juggernauts().forEach(function (u) {
        if (!u.ag || u.ag.turn !== G.turn || jugMode(u) !== "art" || hidU(u) || fogged(u.at) || !cells[u.ag.at]) return;
        var a = cells[u.at].p,
          b = cells[u.ag.at].p,
          g = el("g", { class: "mg-ind" }, tokG);
        el("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: "#e23a2e", "stroke-width": 2.5, "stroke-dasharray": "6 5", opacity: 0.9, "stroke-linecap": "round" }, g);
        el("circle", { cx: b[0], cy: b[1], r: 13, fill: "none", stroke: "#e23a2e", "stroke-width": 2.5, opacity: 0.9 }, g);
        var t = el("text", { x: a[0] + 16, y: a[1] - 12, "text-anchor": "middle", style: "font-size:15px;paint-order:stroke;stroke:#000;stroke-width:3px" }, g);
        t.textContent = "🎯";
        el("title", {}, g).textContent = F[u.owner].name + "’s Juggernaut shells " + cells[u.ag.at].name + " from range.";
      });
    } catch (e) {}
  };
})();
var JDRAG = null;
function jdMove(ev) {
  var D = JDRAG;
  if (!D) return;
  var dx = ev.clientX - D.sx,
    dy = ev.clientY - D.sy;
  if (!D.on) {
    if (dx * dx + dy * dy < 64) return;
    D.on = true;
    var mp = document.getElementById("map");
    D.g = el("g", { id: "jdrag", "pointer-events": "none" }, mp);
    D.ts.forEach(function (n) {
      el("circle", { cx: cells[n].p[0], cy: cells[n].p[1], r: 15, fill: "#e23a2e", "fill-opacity": 0.18, stroke: "#e23a2e", "stroke-width": 2, "stroke-dasharray": "4 3" }, D.g);
    });
    D.ln = el("line", { x1: 0, y1: 0, x2: 0, y2: 0, stroke: "#e23a2e", "stroke-width": 2.5, "stroke-dasharray": "6 5", "stroke-linecap": "round", opacity: 0.95 }, D.g);
    D.cr = el("circle", { cx: 0, cy: 0, r: 13, fill: "none", stroke: "#e23a2e", "stroke-width": 2.5 }, D.g);
    document.body.classList.add("dragging");
  }
  var a = cells[D.u.at].p,
    p = svgPt(ev),
    n = cellUnder(ev),
    hit = n >= 0 && D.ts.indexOf(n) >= 0,
    e = hit ? cells[n].p : [p.x, p.y];
  D.ln.setAttribute("x1", a[0]);
  D.ln.setAttribute("y1", a[1]);
  D.ln.setAttribute("x2", e[0]);
  D.ln.setAttribute("y2", e[1]);
  D.cr.setAttribute("cx", e[0]);
  D.cr.setAttribute("cy", e[1]);
  D.cr.setAttribute("opacity", hit ? 1 : 0.35);
  ev.preventDefault();
}
function jdEnd() {
  window.removeEventListener("pointermove", jdMove);
  window.removeEventListener("pointerup", jdUp);
  window.removeEventListener("pointercancel", jdEnd);
  var D = JDRAG;
  JDRAG = null;
  if (D && D.g && D.g.parentNode) D.g.parentNode.removeChild(D.g);
  document.body.classList.remove("dragging");
  return D;
}
function jdUp(ev) {
  var D = jdEnd();
  if (!D || !D.on) return;
  NOCLICK = Date.now();
  var n = cellUnder(ev);
  if (n >= 0 && D.ts.indexOf(n) >= 0) {
    var er = perform({ a: "jstrike", as: D.u.owner, uid: D.u.id, at: n });
    if (er) {
      bmsg = er;
      logs.unshift("⚠ " + er);
    }
    render();
  }
}
/* the Draw phase is not skipped while a Juggernaut can still switch mode */
(function () {
  var pi = phaseIdle;
  phaseIdle = function () {
    var r = pi.apply(this, arguments);
    try {
      if (
        r &&
        G &&
        PH[G.ph] === "Draw" &&
        actSeats().some(function (k) {
          return juggernauts(k).some(function (u) {
            return u.jsw !== G.turn;
          });
        })
      )
        return false;
    } catch (e) {}
    return r;
  };
})();
window.RealmJug = { silence: sgSilence, targets: jugTargets, strike: doJStrike, mode: jugMode, doJMode: doJMode, ram: jugRam };
