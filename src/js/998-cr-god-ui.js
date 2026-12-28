/* ===== Corruption, step 5: the god's screen =====
   #crgod = the panel at the bottom of the map (on a phone the dock: under the map upright, right of it sideways): what can be decided now,
   mana, Spellbook, Suggest, and the choices of this phase. #crbook = the spells, over the side panel on a wide screen. A choice that needs a
   space is made on the map: GPK = {k: cast|put|glow, id, d, v: [answers], q: the question, ok: {space: 1}, t: text}, its spaces are lit in
   #crpick, the question stands in #crask. Everything is still and only drawn again when it changed. body.crgodp = this screen plays the god. */
var GPK = null,
  CRGUI = { book: false, sig: "", tip: null, skip: {}, key: "", err: "", thr: {}, thrSig: "", thrT: 0, open: -1 };
function crGpDo(it) {
  it.a = "crgod";
  it.as = crMe();
  var e = perform(it);
  CRGUI.err = typeof e === "string" ? e : "";
  render();
  return !CRGUI.err;
}
/* ---- picking ---- */
function crPickStop() {
  if (!GPK) return;
  GPK = null;
  render();
}
/* asks the next question of a spell, or casts it. Questions with one possible answer that is not a space answer themselves */
function crPickNext() {
  var P = GPK;
  if (P.k !== "cast") return;
  var x = crAskNext(P.id, crAskLook(), P.v);
  if (x === "") {
    CRGUI.err = "There is nothing to pick for " + CRSPELL[P.id].n + ".";
    GPK = null;
    return render();
  }
  if (!x) return crPickSend();
  if (x.q.op && x.o.length === 1) {
    P.v.push(x.o[0].v);
    return crPickNext();
  }
  P.q = x.q;
  P.t = x.q.t;
  P.o = x.q.op ? x.o : null;
  P.ok = crOkMap(x.q.sp ? x.o : []);
  render();
}
function crOkMap(l) {
  var m = {};
  l.forEach(function (n) {
    m[n] = 1;
  });
  return m;
}
function crPickSend() {
  var P = GPK;
  GPK = null;
  crGpDo({ c: "cast", id: P.id, v: P.v });
}
function crPickCast(id) {
  CRGUI.err = "";
  CRGUI.tip = null;
  GPK = { k: "cast", id: id, v: [], ok: {}, t: "" };
  if (!crBookSide()) CRGUI.book = false;
  crPickNext();
}
function crPickPut(d) {
  CRGUI.err = "";
  if (GPK && GPK.k === "put" && GPK.d === d) return crPickStop();
  GPK = { k: "put", d: d, v: [], ok: {}, t: "" };
  crPickFresh();
  render();
}
/* spaces of a minion or the glow: they change with every choice */
function crPickFresh() {
  var P = GPK;
  if (!P) return;
  var m = crGpStep();
  if (P.k === "put") {
    var wy = P.d === "cr-wyrm";
    if (m !== "recruit" || (P.d === "cr-shade" ? crShLeft() < 1 : !wy && crManaLeft() < crPrice(P.d))) return (GPK = null);
    P.ok = crOkMap(wy ? crWyAt() : crSpotAll());
    P.t = wy ? "Pick the Heart where a Nightmare Wyrm appears next turn." : "Pick a living Heart" + (crGod() ? " or the god" : "") + " for " + (P.d === "cr-shade" ? "a Shade" : "a " + def(P.d).name) + (P.d === "cr-shade" ? ". " + crShLeft() + " left. Shift + click places 5." : ".");
  } else if (P.k === "glow") {
    if (m !== "draw" || G.cr.next.indexOf(P.from) < 0) return (GPK = null);
    P.ok = crOkMap(crGlowTo(P.from));
    P.t = "Pick where corruption spreads instead.";
  } else if (CRSPELL[P.id].m.indexOf(m) < 0 || G.cr.run) GPK = null;
}
/* a click on a space; true = it was used */
function crPickCell(n, ev) {
  var P = GPK;
  if (!P) {
    if (crGpStep() === "draw" && G.cr.next.indexOf(n) >= 0 && !crGpLocked()) {
      GPK = { k: "glow", from: n, v: [], ok: {} };
      crPickFresh();
      render();
    }
    return false;
  }
  if (!P.ok[n]) {
    if (P.k === "glow") {
      GPK = null;
      render();
      return true;
    }
    CRGUI.err = "Pick one of the lit spaces.";
    render();
    return true;
  }
  CRGUI.err = "";
  if (P.k === "cast") {
    P.v.push(n);
    crPickNext();
  } else if (P.k === "glow") {
    GPK = null;
    crGpDo({ c: "glow", from: P.from, to: n });
  } else {
    if (P.d === "cr-wyrm") GPK = null;
    crGpDo({ c: "put", d: P.d, at: n, n: ev && ev.shiftKey ? 5 : 1 });
  }
  return true;
}
function crGpLocked() {
  return !!(multi() && G.ready && G.ready[crMe()]);
}
/* the lit spaces: one still shape */
function crPickDraw() {
  var old = document.getElementById("crpick"),
    l = GPK ? Object.keys(GPK.ok) : [],
    from = GPK ? (GPK.k === "glow" ? [GPK.from] : GPK.v.filter(function (x) { return typeof x === "number" && cells[x] && GPK.k === "cast"; })) : [],
    sig = l.join(",") + "|" + from.join(",");
  if (old && old.dataset.sig === sig && old.isConnected) return;
  if (old) old.remove();
  if (!l.length && !from.length) return;
  var ref = document.getElementById("crlayer");
  if (!ref || !ref.parentNode) return;
  var g = el("g", { id: "crpick", "pointer-events": "none" });
  ref.parentNode.insertBefore(g, ref.nextSibling);
  g.dataset.sig = sig;
  var d = function (a) {
    return a
      .map(function (n) {
        return cells[n].d;
      })
      .join("");
  };
  if (l.length) el("path", { d: d(l), fill: "#ffd76a", "fill-opacity": 0.22, stroke: "#ffd76a", "stroke-width": 1.8, "stroke-opacity": 0.95 }, g);
  if (from.length) el("path", { d: d(from), fill: "#c79aff", "fill-opacity": 0.3, stroke: "#fff", "stroke-width": 2.6 }, g);
}
/* the question, with its answers when they are no spaces */
function crAskBar() {
  var P = GPK,
    /* answers that are no spaces: on a phone they take the dock */
    wrap = P && P.o && document.body.classList.contains("mob") ? document.body : document.querySelector(".mapwrap"),
    b = document.getElementById("crask"),
    sig = P ? JSON.stringify([P.k, P.id, P.d, P.t, P.o, P.v.length, CRGUI.err]) : "";
  if (!P || !P.t || !wrap) {
    if (b) b.remove();
    return;
  }
  if (b && b.parentNode !== wrap) {
    b.remove();
    b = null;
  }
  if (b && b.dataset.sig === sig) return;
  if (!b) {
    b = mk("div");
    b.id = "crask";
    b.setAttribute("role", "status");
    wrap.appendChild(b);
  }
  b.dataset.sig = sig;
  b.innerHTML = "";
  var S = P.k === "cast" ? CRSPELL[P.id] : null,
    h = mk("div", null, "crakh");
  h.appendChild(mk("span", (S ? S.ic + " " + S.n + ": " : "") + P.t));
  var x = mk("button", "Cancel");
  x.type = "button";
  x.title = "Esc";
  x.addEventListener("click", crPickStop);
  if (P.q && P.q.more && P.v.length) {
    var ok = mk("button", "Cast now", "pri");
    ok.type = "button";
    ok.addEventListener("click", crPickSend);
    h.appendChild(ok);
  }
  h.appendChild(x);
  b.appendChild(h);
  if (CRGUI.err) b.appendChild(mk("div", CRGUI.err, "crakerr"));
  if (P.o) {
    var g = mk("div", null, "crako");
    P.o.forEach(function (o) {
      var t = mk("button");
      t.type = "button";
      t.dataset.v = o.v;
      t.appendChild(mk("b", (o.ic ? o.ic + " " : "") + o.n));
      if (o.d) t.appendChild(mk("small", o.d));
      t.addEventListener("click", function () {
        P.v.push(o.v);
        crPickNext();
      });
      g.appendChild(t);
    });
    b.appendChild(g);
  }
}
/* ---- the spellbook ---- */
function crBookSide() {
  return VPS.w >= 1000 && !document.body.classList.contains("mob");
}
function crBookToggle(on) {
  CRGUI.book = on === undefined ? !CRGUI.book : on;
  render();
}
function crBookDraw() {
  var b = document.getElementById("crbook"),
    me = crGpMe();
  if (!me || !CRGUI.book) {
    if (b) b.remove();
    return;
  }
  var side = crBookSide(),
    host = side ? document.querySelector(".side") : document.body,
    L = crAskLook(),
    ids = Object.keys(CRSPELL).map(function (id) {
      return { id: id, no: crGpLocked() ? "You are locked in" : crGpOn() ? crGpNo(id, L) : "The game plays the god until the next phase", c: crCost(id) };
    }),
    sig = JSON.stringify([side, ids, crManaLeft(), G.cr.mana, GPK && GPK.id]);
  if (!host) return;
  if (b && b.dataset.sig === sig && b.parentNode === host) return;
  var top = 0,
    box = b && b.querySelector(".crbx");
  if (box) top = box.scrollTop;
  if (!b || b.parentNode !== host) {
    if (b) b.remove();
    b = mk("div");
    b.id = "crbook";
    b.addEventListener("click", function (e) {
      if (e.target === b) crBookToggle(false);
    });
    host.appendChild(b);
  }
  b.className = side ? "side1" : "ov";
  b.dataset.sig = sig;
  b.innerHTML = "";
  box = mk("div", null, "crbx");
  var h = mk("div", null, "crbh");
  h.appendChild(mk("b", "📖 Spellbook"));
  h.appendChild(mk("span", "🔮 " + crManaLeft() + " mana left"));
  var x = mk("button", "Close");
  x.type = "button";
  x.addEventListener("click", function () {
    crBookToggle(false);
  });
  h.appendChild(x);
  box.appendChild(h);
  var g = mk("div", null, "crbg");
  ids
    .sort(function (a, b1) {
      return (a.no ? 1 : 0) - (b1.no ? 1 : 0);
    })
    .forEach(function (o) {
      var S = CRSPELL[o.id],
        t = mk("button", null, "crbt" + (o.no ? " off" : "") + (GPK && GPK.id === o.id ? " on" : ""));
      t.type = "button";
      t.dataset.id = o.id;
      t.disabled = !!o.no;
      t.appendChild(mk("b", S.ic + " " + S.n));
      t.appendChild(mk("i", String(o.c)));
      t.appendChild(
        mk(
          "small",
          (S.omen ? "Omen · " : "") +
            S.m
              .map(function (m) {
                return CRSTEPN[m];
              })
              .join(" or "),
        ),
      );
      t.appendChild(mk("p", crGpWords(S.d)));
      if (o.no && S.m.indexOf(crGpStep()) >= 0) t.appendChild(mk("em", o.no + "."));
      t.addEventListener("click", function () {
        crPickCast(o.id);
      });
      g.appendChild(t);
    });
  box.appendChild(g);
  b.appendChild(box);
  box.scrollTop = top;
}
/* the spell texts speak to the team */
function crGpWords(s) {
  return s.replace(/Your team’s/g, "The team’s").replace(/your team’s/g, "the team’s").replace(/your team/g, "the team");
}
/* ---- Suggest: the scores of the game's god without its limits ---- */
var CRTOV = {
    creep: function (t) {
      return t.at.slice(0, 3);
    },
    root: function (t) {
      return [+t.key];
    },
    road: function (t) {
      return [t.from, t.at[0]];
    },
    knit: function (t) {
      return [t.from, t.d, t.at[0]];
    },
    burst: function (t) {
      return [t.at[0], t.d];
    },
    feed: function (t) {
      return [t.from];
    },
    gift: function (t) {
      return [t.from];
    },
    command: function (t) {
      return t.o === "scatter" ? [t.from, t.o] : t.o === "hunt" ? [t.from, t.o, t.to, t.ks[0]] : [t.from, t.o, t.to];
    },
    swallow: function (t) {
      return [t.at[0], t.ks[0]];
    },
    star: function (t) {
      return [t.c, t.k];
    },
  },
  CRWHY = {
    creep: "The corruption grows towards the capitals.",
    fog: "The team can’t see how many minions stand there.",
    root: "A group is about to clean it.",
    road: "The group comes out much closer to a capital.",
    tide: "There is a lot of room to grow.",
    knit: "These Shades are far from any fight.",
    burst: "More bodies help in the next fight.",
    feed: "These Shades are more useful to the god.",
    grave: "Many dead are waiting there.",
    command: "They would not do this by themselves.",
    gift: "They can reach a fight this turn.",
    grasp: "A battle is fought there.",
    sink: "Groups there can’t get far.",
    rotb: "Several groups stand on corruption.",
    swallow: "It destroys the most there.",
    possess: "Strong units there can turn on their own team.",
    star: "Many units stand close together.",
    judge: "It is the strongest group.",
    bargain: "Whatever they answer, the god gets something.",
    debt: "They have signed for it.",
  };
CRTOV.bargain = function (t) {
  return (t.b === "might" ? [t.b, G.cr.hearts[t.hp].at] : [t.b]).concat(crBargSeats().length > 1 ? [t.k0] : []);
};
CRTOV.debt = function () {
  return [];
};
CRTOV.possess = CRTOV.swallow;
CRTOV.judge = CRTOV.star;
["fog", "grave", "grasp", "sink"].forEach(function (q) {
  CRTOV[q] = function (t) {
    return [t.c];
  };
});
CRTOV.tide = CRTOV.rotb = function () {
  return [];
};
var CRPWHY = {
  wings: "The Hearts are far from the capitals.",
  hide: "More HP always helps.",
  eyes: "It finds what hides in smoke.",
  maw: "The team keeps big groups together.",
  tend: "The team stands in many places.",
  blood: "Every wound makes new Shades.",
  crown: "There are many minions to lead.",
  mad: "There are many units to turn.",
  core: "It survives the blow that would end the game.",
};
/* the best thing to do now: {key, it: the intent, t: what, w: why, at: spaces}; skip = keys the player did not want */
function crSuggest(skip) {
  skip = skip || {};
  var m = crGpStep(),
    out = [],
    C = G.cr;
  if (!m || m === "setup") return null;
  if (m === "draw" && crPartOwed()) {
    var bp = crPartScore(crPartOpen().r)
      .filter(function (x) {
        return !skip["p" + x.id];
      })
      .sort(function (a, b) {
        return b.s - a.s;
      })[0];
    if (bp) return { key: "p" + bp.id, s: 99, at: [], it: { c: "part", id: bp.id }, t: "Grow " + CRPART[bp.id].n + ".", w: CRPWHY[bp.id] };
  }
  var L = crAskLook();
  Object.keys(CRSPELL).forEach(function (id) {
    if (crGpNo(id, L)) return;
    var ts = CRSPELL[id].list(L).filter(function (t) {
      return t.s > 0;
    });
    ts.forEach(function (t) {
      var v = CRTOV[id](t),
        key = id + ":" + v.join(",");
      if (skip[key] || !crAskOk(id, L, v)) return;
      var g = t.s - crCost(id);
      if (g > 0)
        out.push({
          key: key,
          s: g,
          at: t.at.slice(0, 6),
          c: t.c !== undefined ? t.c : t.from !== undefined ? t.from : t.at[0],
          it: { c: "cast", id: id, v: v },
          t: "Cast " + CRSPELL[id].n + crSugAt(id, t),
          w: CRWHY[id],
        });
    });
  });
  if (m === "recruit") crSugRec(skip, out);
  CRLOOK = null;
  return (
    out.sort(function (a, b) {
      return b.s - a.s;
    })[0] || null
  );
}
function crSugAt(id, t) {
  if (id === "tide" || id === "rotb" || id === "debt") return ".";
  if (id === "bargain") return ": “" + CRBARG[t.b].n + "”" + (crBargSeats().length > 1 ? ", and ask " + F[t.k0].name + " first" : "") + ".";
  if (id === "road" || id === "knit") return ": from " + cells[t.from].name + " to " + cells[t.at[0]].name + ".";
  if (id === "command")
    return (
      ": the group at " +
      cells[t.from].name +
      (t.o === "hunt"
        ? " hunts " + F[t.ks[0]].name + "’s group at " + cells[t.to].name
        : t.o === "dun"
          ? " takes the dungeon at " + cells[t.to].name
          : t.o === "def"
            ? " guards " + cells[t.to].name
            : " scatters and hunts") +
      "."
    );
  var n = t.c !== undefined ? t.c : t.from !== undefined ? t.from : t.at[0];
  return " at " + cells[n].name + (t.ks.length && t.ks.length < 3 ? ", against " + t.ks.map(function (k) { return F[k].name; }).join(" and ") : "") + ".";
}
/* minions, the Wyrm and the attack */
function crSugRec(skip, out) {
  var sp = crSpotAll(),
    C = G.cr,
    q = crGq(),
    seen = crSeen(),
    men = crMenDist(seen),
    caps = crDist(crCaps()),
    best = function (d) {
      return sp.slice().sort(function (a, b) {
        return (d[a] === undefined ? 99 : d[a]) - (d[b] === undefined ? 99 : d[b]) || a - b;
      })[0];
    },
    add = function (key, s, it, t, w, at) {
      if (!skip[key]) out.push({ key: key, s: s, it: it, t: t, w: w, at: [at], c: at });
    };
  if (sp.length) {
    var sl = crShLeft();
    if (sl > 0) {
      var a = best(men),
        n = Math.min(sl, Math.ceil(crFreeSh() / Math.max(1, crSpots(true).length)));
      /* the next pile goes to another door */
      var used = q.sh.map(function (x) {
          return x.at;
        }),
        o = crSpots(true)
          .map(function (s) {
            return s.c
              .slice()
              .sort(function (x, y) {
                return (men[x] === undefined ? 99 : men[x]) - (men[y] === undefined ? 99 : men[y]) || x - y;
              })[0];
          })
          .filter(function (x) {
            return used.indexOf(x) < 0;
          })[0];
      if (o !== undefined) a = o;
      add("sh" + a, 4, { c: "put", d: "cr-shade", at: a, n: n }, "Place " + n + (n === 1 ? " Shade" : " Shades") + " at " + cells[a].name + ".", "It is close to the team.", a);
    }
    var weak = 0,
      onc = 0,
      top = 0,
      left = crManaLeft(),
      keep = C.sp || C.hearts.some(function (h) { return h.dead; }) ? 0 : 0;
    crCaps().forEach(function (n) {
      if (botPow(crMen(seen[n])) < 2.5) weak++;
    });
    Object.keys(seen).forEach(function (n) {
      var us = crMen(seen[n]);
      if (!us.length) return;
      if (crCor(+n)) onc++;
      top = Math.max(top, botPow(us));
    });
    [
      ["cr-hulk", 0.8 + Math.min(4, top / 5), men, "The team has strong armies."],
      ["cr-lurker", 1 + weak * 1.4, caps, weak ? "A capital is hardly guarded." : "It can jump on a capital."],
      ["cr-watcher", 0.6 + onc, men, "It holds groups on corruption."],
    ].forEach(function (d) {
      var have = q.buy.filter(function (b) {
        return b.d === d[0];
      }).length;
      if (left - keep >= crPrice(d[0])) add(d[0] + have, d[1] / (1 + have * 0.6), { c: "put", d: d[0], at: best(d[2]) }, "Place a " + def(d[0]).name + " at " + cells[best(d[2])].name + ".", d[3], best(d[2]));
    });
  }
  if (q.wy < 0 && !crWyNo() && crManaMax() >= crPrice("cr-wyrm")) {
    var h = crHearts().sort(function (a, b) {
      return a.hp / a.mhp - b.hp / b.mhp || a.i - b.i;
    })[0];
    add("wy", 6, { c: "put", d: "cr-wyrm", at: h.at }, "Announce a Nightmare Wyrm at " + crKd(h).n + ".", h.hp < h.mhp ? "This Heart is hurt." : "A Wyrm takes the hits for its Heart.", h.at);
  }
  if (crGod() && !skip.atk && C.atT !== G.turn) {
    var o2 = crAtkOpts().sort(function (a, b) {
        return b.w - a.w;
      })[0],
      cur = C.god.atk;
    if (o2 && o2.w >= 1 && !(cur && cur.k === o2.k && String(cur.at) === String(o2.at)))
      add("atk", 5, { c: "atk", k: o2.k, at: o2.at[0] }, "Next attack: " + CRATK[o2.k].n + ".", o2.k === "deep" ? "There is a lot of corruption around it." : "Units stand where it hits.", o2.at[0]);
  }
}
function crTipKey() {
  return G.turn + ":" + crGpStep();
}
function crTipAsk() {
  if (CRGUI.key !== crTipKey()) {
    CRGUI.key = crTipKey();
    CRGUI.skip = {};
  }
  CRGUI.tip = crSuggest(CRGUI.skip) || { none: 1 };
  if (CRGUI.tip.c !== undefined) umGlide(CRGUI.tip.c);
  render();
}
/* ---- what the team could attack within one turn: Hearts and the god ---- */
function crThreat() {
  var out = {},
    goals = crHearts().map(function (h) {
      return h.at;
    }),
    g = crGod(),
    by = {};
  if (g) goals.push(g.at);
  if (!goals.length) return out;
  var d = crDist(goals);
  G.units.forEach(function (u) {
    if (!crTeam(u) || crBld(u) || u.on || crUnseen(u) || hidU(u) || !(mvOf(u) > 0)) return;
    if (d[u.at] === undefined || d[u.at] > mvOf(u) + 2) return;
    var q = u.at + "|" + u.owner;
    (by[q] = by[q] || []).push(u);
  });
  Object.keys(by).forEach(function (q) {
    var us = by[q],
      ids = {},
      lf = us.map(function (u) {
        ids[u.id] = true;
        return u.left;
      }),
      r = null;
    us.forEach(function (u) {
      u.left = mvOf(u);
    });
    try {
      r = computeReach(ids, us[0].owner);
    } catch (e) {}
    us.forEach(function (u, i) {
      u.left = lf[i];
    });
    if (r && r.dist)
      goals.forEach(function (n) {
        if (r.dist[n] !== undefined) out[n] = (out[n] || 0) + us.length;
      });
  });
  return out;
}
/* in idle time, only when units have moved */
function crThreatSoon() {
  if (!crGpMe()) {
    CRGUI.thr = {};
    CRGUI.thrSig = "";
    return;
  }
  var s = G.turn + "|" + G.ph + "|" + (G.mvseq || 0) + "|" + G.units.length + "|" + crHearts().length;
  if (s === CRGUI.thrSig || CRGUI.thrT) return;
  CRGUI.thrT = setTimeout(function () {
    CRGUI.thrT = 0;
    if (!G || !crGpMe() || arBusy()) return;
    CRGUI.thrSig = s;
    var t = crThreat();
    if (JSON.stringify(t) === JSON.stringify(CRGUI.thr)) return;
    CRGUI.thr = t;
    crThreatDraw();
  }, 250);
}
function crThreatDraw() {
  var old = document.getElementById("crthr"),
    sig = JSON.stringify(CRGUI.thr);
  if (old && old.dataset.sig === sig && old.isConnected) return;
  if (old) old.remove();
  if (sig === "{}") return;
  var svg = document.getElementById("map");
  if (!svg) return;
  var g = el("g", { id: "crthr" }, svg);
  g.dataset.sig = sig;
  Object.keys(CRGUI.thr).forEach(function (n) {
    var t = el("text", { class: "crsign crthr", x: cells[n].p[0] - 20, y: cells[n].p[1] - 22, "text-anchor": "middle" }, g);
    t.textContent = "⚠️";
    el("title", {}, t).textContent = CRGUI.thr[n] + (CRGUI.thr[n] === 1 ? " unit of the team can" : " units of the team can") + " attack this space within one turn.";
  });
}
/* ---- the panel ---- */
function crGpSay() {
  var m = crGpStep(),
    C = G.cr;
  if (!crGpOn()) return "The game plays the god. You take over again in the next phase.";
  if (crGpLocked()) return "You are locked in.";
  if (C.run && !C.barg) return "A spell is being cast.";
  var L = m && m !== "setup" ? crAskLook() : null,
    can = L
      ? Object.keys(CRSPELL).filter(function (id) {
          return !crGpNo(id, L);
        }).length
      : 0,
    sp = can ? can + (can === 1 ? " spell" : " spells") + " can be cast" : "";
  if (m === "setup") return "Choose a kind for each Heart. The team sees them when Setup ends.";
  if (C.barg) return "The contract waits for " + F[crBargWho()].name + ".";
  if (crPartOwed()) return "Pick the part that grows. The team sees it when Draw ends.";
  if (m === "draw") return (C.next.length ? "Click a glowing space to move it" : "") + (C.next.length && sp ? ", " : "") + sp + ".";
  if (m === "recruit") {
    var a = [],
      s = crShLeft();
    if (s > 0 && crSpotAll().length) a.push("place " + s + (s === 1 ? " Shade" : " Shades"));
    if (crWyDue()) a.push("the Wyrm takes " + crPrice("cr-wyrm") + " mana");
    a.push(crManaLeft() + " mana left");
    if (sp) a.push(sp);
    a = a.join(", ");
    return a.charAt(0).toUpperCase() + a.slice(1) + ".";
  }
  if (sp) return sp.replace(" can", " can") + ".";
  return PH[G.ph] === "Move" && G.ms !== "prep" ? "Everyone moves now." : m ? "No spell can be cast now." : "The team plays now.";
}
function crChip(par, txt, off, title) {
  var c = mk("span", null, "crchip");
  c.appendChild(mk("span", txt));
  if (title) c.title = title;
  if (off) {
    var x = mk("button", "✕");
    x.type = "button";
    x.setAttribute("aria-label", "Remove " + txt);
    x.addEventListener("click", off);
    c.appendChild(x);
  }
  par.appendChild(c);
}
function crBtn(par, txt, fn, o) {
  o = o || {};
  var b = mk("button", txt, o.cls || "");
  b.type = "button";
  if (o.sub) b.appendChild(mk("small", o.sub));
  if (o.tip) b.title = o.tip;
  if (o.on !== undefined) {
    b.classList.toggle("on", !!o.on);
    b.setAttribute("aria-pressed", String(!!o.on));
  }
  b.disabled = !!o.off;
  if (o.id) b.dataset.id = o.id;
  b.addEventListener("click", fn);
  par.appendChild(b);
  return b;
}
function crGpPanel() {
  /* a phone keeps it in the dock under or beside the map */
  var wrap = document.body.classList.contains("mob") ? document.body : document.querySelector(".mapwrap"),
    b = document.getElementById("crgod"),
    show = crGpMe() && UI.screen === "game" && !(G.win && G.win.over);
  if (!show || !wrap) {
    if (b) b.remove();
    CRGUI.open = -1;
    return;
  }
  var C = G.cr,
    m = crGpStep(),
    lk = crGpLocked() || !crGpOn(),
    q = C.gq && C.gq.t === G.turn ? C.gq : null,
    tip = CRGUI.tip && CRGUI.key === crTipKey() ? CRGUI.tip : null,
    say = crGpSay(),
    body1 = document.body.classList,
    sig = JSON.stringify([m, lk, say, crParts(), crPartOpen(), CRGUI.say, body1.contains("moblan"), C.mana, q, tip, C.hearts, C.god, CRGUI.err, CRGUI.open, GPK && [GPK.k, GPK.d], CRGUI.book, C.omen, crOnSpots(m), wrap === document.body && VPS.w]);
  if (b && b.dataset.sig === sig && b.parentNode === wrap) return;
  if (!b) {
    b = mk("section");
    b.id = "crgod";
    b.setAttribute("aria-label", "The Waking God");
  }
  if (b.parentNode !== wrap) wrap.appendChild(b);
  b.dataset.sig = sig;
  b.className = m === "draw" && crPartOpen() ? "big" : "";
  b.innerHTML = "";
  var h = mk("div", null, "crgh");
  h.appendChild(mk("b", "👁️ The Waking God"));
  var mn = mk("span", "🔮 " + (m === "recruit" ? crManaLeft() : C.mana), "crgm");
  mn.title = "Mana left this turn. At Draw you get 1 for each corrupted space, at most " + crManaMax() + ".";
  h.appendChild(mn);
  crBtn(h, "📖 Spellbook", function () {
    crBookToggle();
  }, { on: CRGUI.book, cls: "crgbk" });
  if (m && m !== "setup") crBtn(h, "💡 Suggest", crTipAsk, { off: lk || !!C.run, tip: "One tip for what to do now." });
  b.appendChild(h);
  /* the parts it has, like Lasting cards */
  if (crParts().length) {
    var lp = mk("div", null, "crlp");
    crParts().forEach(function (id) {
      var c = mk("span", CRPART[id].ic + " " + CRPART[id].n, "crlc");
      c.tabIndex = 0;
      c.title = CRPART[id].d;
      c.addEventListener("click", function () {
        CRGUI.err = "";
        CRGUI.say = CRGUI.say === id ? "" : id;
        render();
      });
      lp.appendChild(c);
    });
    b.appendChild(lp);
    if (CRGUI.say && crHasPart(CRGUI.say)) b.appendChild(mk("p", CRPART[CRGUI.say].n + ": " + CRPART[CRGUI.say].d, "crgs"));
  }
  b.appendChild(mk("p", CRGUI.err || say, "crgs" + (CRGUI.err ? " bad" : "")));
  if (tip) {
    var t = mk("div", null, "crgt");
    if (tip.none) t.appendChild(mk("span", "No more tips for now."));
    else {
      var x = mk("span");
      x.appendChild(mk("b", tip.t + " "));
      x.appendChild(document.createTextNode(tip.w));
      t.appendChild(x);
      crBtn(t, "Accept", function () {
        CRGUI.tip = null;
        CRGUI.skip[tip.key] = tip.it.c === "atk" ? 1 : 0;
        crGpDo(Object.assign({}, tip.it));
      }, { cls: "pri" });
      crBtn(t, "Skip", function () {
        CRGUI.skip[tip.key] = 1;
        CRGUI.tip = null;
        render();
      });
    }
    b.appendChild(t);
  }
  var r = mk("div", null, "crgr");
  if (m === "setup")
    C.hearts.forEach(function (e, i) {
      crBtn(r, CRKIND[e.kd].ic + " " + CRKIND[e.kd].n.replace("Heart of ", ""), function () {
        CRGUI.open = CRGUI.open === i ? -1 : i;
        if (CRGUI.open >= 0) umGlide(e.at);
        render();
      }, { on: CRGUI.open === i, off: lk, sub: cells[e.at].name, id: "h" + i });
    });
  if (m === "draw" && crPartOpen()) {
    var po = crPartOpen(),
      pw = mk("div", null, "crpcs");
    crRowParts(po.r).forEach(function (id) {
      var pb = crBtn(pw, "", function () {
        crGpDo({ c: "part", id: id });
      }, { on: po.id === id, off: lk, id: id, cls: "crpc" });
      pb.appendChild(crPartPic(id));
      pb.appendChild(mk("b", CRPART[id].n));
      pb.appendChild(mk("small", CRPART[id].d));
    });
    b.appendChild(pw);
  }
  if (m === "recruit" && body1.contains("moblan")) crRecRows(b);
  if (r.firstChild) b.appendChild(r);
  if (m === "setup" && CRGUI.open >= 0 && C.hearts[CRGUI.open]) {
    var hk = mk("div", null, "crgk");
    Object.keys(CRKIND).forEach(function (kd) {
      var by = C.hearts.filter(function (z) {
        return z.kd === kd;
      })[0];
      var bt = crBtn(hk, CRKIND[kd].ic + " " + CRKIND[kd].n, function () {
        crGpDo({ c: "heart", i: CRGUI.open, kd: kd });
      }, { on: by === C.hearts[CRGUI.open], off: lk, id: kd });
      bt.appendChild(mk("small", crGpWords(CRKIND[kd].on.replace("Your", "The team’s"))));
      bt.appendChild(mk("small", "Broken: " + CRKIND[kd].off.replace(/Your units/g, "The team’s units"), "br"));
    });
    b.appendChild(hk);
  }
  if (m === "recruit" && crGod()) {
    b.appendChild(mk("p", "Next attack", "crgs"));
    var ar = mk("div", null, "crpcs atk");
    var ops = crAtkOpts(),
      ln = ops.filter(function (o) { return o.k === "gaze"; }),
      cur = C.god.atk;
    Object.keys(CRATK).forEach(function (k) {
      var o = ops.filter(function (z) { return z.k === k; }),
        cb = crBtn(ar, "", function () {
          /* Gaze again: the next line */
          var i = 0;
          if (k === "gaze" && cur && cur.k === k)
            ln.forEach(function (z, j) {
              if (z.at[0] === cur.at[0]) i = (j + 1) % ln.length;
            });
          crGpDo({ c: "atk", k: k, at: o[i] && o[i].at[0] });
        }, { on: cur && cur.k === k && cur.t > G.turn, off: lk || !o.length, id: k, cls: "crpc" });
      cb.appendChild(mk("b", CRATK[k].ic + " " + CRATK[k].n));
      cb.appendChild(mk("small", crAtkD(k) + (k === "gaze" ? " Click again for another line." : "")));
    });
    b.appendChild(ar);
  }
  /* upright, the side panel starts below it */
  if (wrap === document.body) wrap.style.setProperty("--crgh", b.offsetHeight + "px");
}
/* ---- minions, in the Recruit section like the units of a kingdom (sideways on a phone in the panel) ---- */
function crRecRows(box) {
  var m = crGpStep(),
    rec = m === "recruit",
    lk = !rec || crGpLocked() || !crGpOn(),
    nos = !crSpotAll().length,
    q = G.cr.gq && G.cr.gq.t === G.turn ? G.cr.gq : null,
    ls = mk("div", null, "pick crrec"),
    wn = crWyNo(),
    row = function (id, end, off) {
      var d = def(id),
        b = mk("button", d.icon + " " + d.name + " · ❤" + d.hp + " · " + end);
      b.type = "button";
      b.dataset.id = id;
      b.setAttribute("aria-disabled", String(!!off));
      if (off) b.className = "dis";
      if (GPK && GPK.d === id) b.classList.add("on");
      b.addEventListener("click", function () {
        hideTip();
        if (off) {
          CRGUI.err = rec ? (typeof off === "string" ? off : "You are locked in.") : "Minions are chosen in Recruit.";
          return render();
        }
        crPickPut(id);
      });
      tipOn(b, function () {
        return d;
      });
      ls.appendChild(b);
    };
  row("cr-shade", rec ? crShLeft() + " free" : crFreeSh() + " free", lk || (nos ? "Units of the team stand on every Heart." : crShLeft() < 1 ? "All free Shades are placed." : ""));
  ["cr-lurker", "cr-watcher", "cr-hulk"].forEach(function (id) {
    row(id, "🔮" + crPrice(id), lk || (nos ? "Units of the team stand on every Heart." : crManaLeft() < crPrice(id) ? "Not enough mana." : ""));
  });
  row("cr-wyrm", "🔮" + crPrice("cr-wyrm") + " next turn", lk || (wn ? wn + "." : ""));
  box.appendChild(ls);
  if (!q || !rec || !(q.buy.length || q.sh.length || q.wy >= 0)) return;
  var cl = mk("div", null, "crgc");
  q.sh.forEach(function (z, i) {
    crChip(cl, z.n + (z.n === 1 ? " Shade, " : " Shades, ") + cells[z.at].name, lk ? null : function () { crGpDo({ c: "drop", w: "sh", i: i }); });
  });
  q.buy.forEach(function (z, i) {
    crChip(cl, def(z.d).name + ", " + cells[z.at].name, lk ? null : function () { crGpDo({ c: "drop", i: i }); });
  });
  if (q.wy >= 0) crChip(cl, "🐉 Wyrm next turn, " + cells[q.wy].name, lk ? null : function () { crGpDo({ c: "put", d: "cr-wyrm", at: -1 }); });
  box.appendChild(cl);
}
function crRecBox() {
  var B = document.getElementById("buy"),
    bx = document.getElementById("buybox"),
    me = crGpMe();
  if (!B || !bx) return;
  if (!me || document.body.classList.contains("moblan")) {
    if (CRGUI.rec) {
      CRGUI.rec = "";
      B.innerHTML = "";
      if (G && !me && acting !== CRS) renderBuy();
    }
    return;
  }
  var m = crGpStep(),
    rec = m === "recruit",
    k = G.turn + ":" + m,
    sig = JSON.stringify([k, crGpLocked(), crGpOn(), G.cr.mana, G.cr.gq, GPK && GPK.d, crOnSpots("recruit"), crHearts().length, G.cr.omen, crPrice("cr-lurker")]);
  if (CRGUI.rec === sig && B.firstChild) return;
  if (CRGUI.recK !== k) {
    CRGUI.recK = k;
    bx.open = rec;
  }
  CRGUI.rec = sig;
  B.innerHTML = "";
  crRecRows(B);
  document.getElementById("bsumh").textContent = rec ? "🔮 " + crManaLeft() + " mana left" : "View minions";
  document.getElementById("bhint").textContent = rec ? "Pick a minion, then click a lit space. They appear when Recruit ends." : "Minions are chosen in Recruit.";
}
/* the panel only depends on the map in Recruit */
function crOnSpots(m) {
  return m === "recruit" ? [crSpotAll().length, crFreeSh(), G.cr.god.to] : 0;
}
/* chosen minions on the map, for the god and the champions */
function crGqDraw() {
  var old = document.getElementById("crgq"),
    q = crOn() && acting === CRS && G.cr.gq && G.cr.gq.t === G.turn ? G.cr.gq : null,
    by = {};
  if (q) {
    q.sh.forEach(function (x) {
      by[x.at] = (by[x.at] || "") + "+" + x.n + "👻";
    });
    q.buy.forEach(function (x) {
      by[x.at] = (by[x.at] || "") + "+" + def(x.d).icon;
    });
    if (q.wy >= 0) by[q.wy] = (by[q.wy] || "") + "+🐉";
  }
  var sig = JSON.stringify(by);
  if (old && old.dataset.sig === sig && old.isConnected) return;
  if (old) old.remove();
  if (sig === "{}") return;
  var svg = document.getElementById("map");
  if (!svg) return;
  var g = el("g", { id: "crgq", "pointer-events": "none" }, svg);
  g.dataset.sig = sig;
  Object.keys(by).forEach(function (n) {
    var t = el("text", { class: "crsign crgqs", x: cells[n].p[0], y: cells[n].p[1] + 26, "text-anchor": "middle" }, g);
    t.textContent = by[n];
  });
}
(function () {
  var sl0 = select;
  select = function (n) {
    if (crGpMe() && !RTSEL && Date.now() - NOCLICK >= 400 && crPickCell(n, window.event)) return;
    return sl0.apply(this, arguments);
  };
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      if (CRDRAWN.key && UI.screen === "game") {
        crDrawEnd();
        CRDRAWN.key = "";
      }
      if (GPK && (!crGpMe() || crGpLocked() || !crGpOn())) GPK = null;
      if (GPK) crPickFresh();
      crGpPanel();
      crRecBox();
      crBookDraw();
      crAskBar();
      crPickDraw();
      crGqDraw();
      crThreatSoon();
      crThreatDraw();
      crGpQuitBtn();
    } catch (e) {
      console.error("The god’s screen", e);
    }
    return r;
  };
  document.addEventListener(
    "keydown",
    function (e) {
      if (e.key !== "Escape" || !crGpMe()) return;
      if (GPK) crPickStop();
      else if (CRGUI.book) crBookToggle(false);
      else return;
      e.stopPropagation();
    },
    true,
  );
})();
/* Give up, where a kingdom has Concede */
function crGpQuitBtn() {
  var box = document.getElementById("kbox"),
    b = document.getElementById("crquit");
  if (!crGpMe() || (G.win && G.win.over)) {
    if (b) b.remove();
    return;
  }
  if (!box || (b && b.parentNode === box)) return;
  b = b || mk("button", "🏳️ Give up the god");
  b.id = "crquit";
  b.type = "button";
  b.title = "The game plays the god from now on, and you watch.";
  b.onclick = function () {
    if (window.confirm("Give up the god? The game plays it for the rest of the game" + (multi() ? ", and you watch." : "."))) crGpDo({ c: "quit" });
  };
  box.appendChild(b);
}
window.RealmGodUi = {
  ui: CRGUI,
  get pick() {
    return GPK;
  },
  cast: crPickCast,
  put: crPickPut,
  cell: crPickCell,
  tip: crSuggest,
  threat: crThreat,
  book: crBookToggle,
  toV: CRTOV,
};
