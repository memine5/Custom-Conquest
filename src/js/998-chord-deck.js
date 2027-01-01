/* ===== Chord deck (Request FC): a bard's combo deck built on the Song. =====
   Every Chord card has a chord (March, Strike or Mend). G.fx.ch[seat] = {on, list[], last, skip, go}:
     on    Take the Stage was played (nothing is tracked before)      list  the chords played, newest last (max 6)
     last  the chord played last                                       skip  Tuning Fork: the next card continues the Song whatever its chord
     go    the Song is going: the list once held March, Strike and Mend and has not been broken since
   A card's chord is added AFTER the card is played. A chord that is the same as either of the last two chords in the list clears it (and ends the Song);
   the card that broke it is the first chord of the new list. Other state in G.fx:
     chm [{t,k,at,v,foe}] attack roll changes this turn (Harmony, Dissonance)      chb [{t,k,at}] +1 dice tier this turn (Bardic Inspiration)
     coa [{t,k,left,free}] Call to Arms price cuts                                    */
var CHC = "#8be04e";
BDECKS.push(["chord", "Chord", "Song of chords: play March, Strike and Mend to start a Song, then keep it going to empower your cards.", CHC]);
BC.chord = [
  [1, "Draw", "Take the Stage", "Your Song starts tracking the chords you play. Play one March, one Strike and one Mend Event card to start it. Playing the same chord as either of your last two chords ends it."],
  [1, "Any", "Tuning Fork", "Draw 1 Event card. The next Event card you play continues your Song, whatever its chord."],
  [1, "Conquest", "War Drums", "Conquer 1 empty land space next to your units."],
  [1, "Income", "Busker’s Purse", "Gain 5g for each chord in your Song."],
  [1, "Any", "Crescendo", "Pick an enemy group. Deal hits to it equal to the chords in your Song."],
  [1, "Draw", "Scout’s Ballad", "Pick an enemy group. It is Stunned this turn."],
  [1, "Combat", "Bardic Inspiration", "Your units in one space roll 1 dice tier higher this turn."],
  [1, "Draw", "Verse", "Draw 1 Event card for each chord in your Song."],
  [2, "Move", "March", "A group gets +1 move this turn."],
  [2, "Combat", "Harmony", "Your units in one space get +1 to attack rolls this turn."],
  [2, "Recruit", "Call to Arms", "Your next 3 units this turn cost 50% less."],
  [2, "Any", "Key Change", "Teleport one of your groups to an adjacent space you control."],
  [2, "Combat", "Dissonance", "Enemy units in one space get -1 to attack rolls this turn (d6 rolls excepted)."],
  [2, "Any", "Tune", "Draw 2 Event cards."],
];
function chId(n) {
  return "chord-" + slug(n);
}
BC.chord.forEach(function (c) {
  CARDWORDS[chId(c[2])] = [c[3], c[3], c[3]];
});

/* the empowered text of each card, shown as a tab under the description (998-card-tabs.js) */
var CHTABS = {"War Drums": "Conquer up to 3 spaces.", "Crescendo": "Deal twice as many hits.", "Scout’s Ballad": "Also deal 1d6 hits to it.", "Bardic Inspiration": "All your units roll 1 dice tier higher.", "March": "All your units get +1 move.", "Harmony": "All your units get +1 to attack rolls.", "Call to Arms": "They are free.", "Key Change": "Teleport up to 2 spaces away.", "Dissonance": "All enemy units get -1 to attack rolls (d6 rolls excepted).", "Tune": "Gain 10g instead."};
Object.keys(CHTABS).forEach(function (n) {
  CTAB[chId(n)] = { t: "Empowered", x: CHTABS[n], on: function (k) { return chSong(k); } };
});
/* the chord of each card (Take the Stage and Tuning Fork have none) */
var CHORD = {};
[
  ["War Drums", "March"],
  ["Scout’s Ballad", "March"],
  ["March", "March"],
  ["Key Change", "March"],
  ["Crescendo", "Strike"],
  ["Bardic Inspiration", "Strike"],
  ["Harmony", "Strike"],
  ["Dissonance", "Strike"],
  ["Busker’s Purse", "Mend"],
  ["Verse", "Mend"],
  ["Call to Arms", "Mend"],
  ["Tune", "Mend"],
].forEach(function (x) {
  CHORD[chId(x[0])] = x[1];
});
/* the chord tag shown in the card's badge row */
SEALS.march = { ic: "🥁", t: "March", tip: "March chord. Play a chord different from your last two to keep your Song going." };
SEALS.strike = { ic: "⚔️", t: "Strike", tip: "Strike chord. Play a chord different from your last two to keep your Song going." };
SEALS.mend = { ic: "💚", t: "Mend", tip: "Mend chord. Play a chord different from your last two to keep your Song going." };
SEALORDER.unshift("march", "strike", "mend");
(function () {
  var c0 = cardSeals;
  cardSeals = function (cid, where) {
    var r = c0(cid, where);
    if (CHORD[cid]) r.unshift(CHORD[cid].toLowerCase());
    return r;
  };
})();
/* add Chord to the built-in library and to saved libraries (same pattern as the Beast deck) */
(function () {
  var bl = builtinLib(),
    sd = bl.decks.filter(function (d) {
      return d.id === "chord";
    })[0],
    ci = BUILTIN_LIB.decks.findIndex(function (d) {
      return d.kind;
    });
  if (sd && !BUILTIN_LIB.decks.some(function (d) { return d.id === "chord"; })) {
    if (ci < 0) BUILTIN_LIB.decks.push(sd);
    else BUILTIN_LIB.decks.splice(ci, 0, sd);
    bl.cards.forEach(function (c) {
      if (c.deck === "chord" && !BUILTIN_LIB.cards.some(function (x) { return x.id === c.id; })) BUILTIN_LIB.cards.push(c);
    });
  }
  var ll = loadLib;
  loadLib = function () {
    ll();
    try {
      if (LIB && LIB.decks && LIB.cards && !LIB.cleared && !LIB.fixChord) {
        if (!LIB.decks.some(function (d) { return d.id === "chord"; })) {
          var bd = BUILTIN_LIB.decks.filter(function (d) { return d.id === "chord"; })[0],
            c2 = LIB.decks.findIndex(function (d) { return d.kind; });
          if (bd) {
            if (c2 < 0) LIB.decks.push(Object.assign({}, bd));
            else LIB.decks.splice(c2, 0, Object.assign({}, bd));
          }
        }
        BUILTIN_LIB.cards.forEach(function (c) {
          if (c.deck === "chord" && !LIB.cards.some(function (x) { return x.id === c.id; })) LIB.cards.push(Object.assign({}, c));
        });
        LIB.fixChord = 1;
      }
    } catch (e) {}
  };
})();
Object.assign(FLAV, {
  "chord-take-the-stage": "The crowd goes quiet. That is the first note.",
  "chord-tuning-fork": "One clean note and the whole camp falls into line.",
  "chord-war-drums": "Every beat claims another field.",
  "chord-busker-s-purse": "A good tune pays for its own supper.",
  "chord-crescendo": "Louder. Then louder still.",
  "chord-scout-s-ballad": "The enemy forgot to march. They were listening.",
  "chord-bardic-inspiration": "Nobody remembers fear once the chorus starts.",
  "chord-verse": "Every verse opens a new door.",
  "chord-march": "Keep time, keep up.",
  "chord-harmony": "Many voices, one blow.",
  "chord-call-to-arms": "Sing it loud enough and they will come for free.",
  "chord-key-change": "You never saw them step. You just heard the key move.",
  "chord-dissonance": "A note so wrong it rattles the shields.",
  "chord-tune": "Even a quiet song pays off.",
});
SEALIDS.lasting.push(chId("Take the Stage"));
SPACEK.push("ch_c1", "ch_c2", "ch_c3", "ch_en", "ch_kc");
/* ---- the Song ---- */
var CHALL = ["March", "Strike", "Mend"];
function chFx() {
  var f = ensureFx();
  if (!f.ch) f.ch = [];
  if (!f.chm) f.chm = [];
  if (!f.chb) f.chb = [];
  if (!f.coa) f.coa = [];
  return f;
}
function chSt(k) {
  var f = chFx();
  if (!f.ch[k]) f.ch[k] = { on: 0, list: [], last: "", skip: 0, go: 0 };
  return f.ch[k];
}
/* the Song is going */
function chSong(k) {
  var s = G && G.fx && G.fx.ch && G.fx.ch[k];
  return !!(s && s.on && s.go);
}
/* chords in your Song (max 6) */
function chCount(k) {
  var s = G && G.fx && G.fx.ch && G.fx.ch[k];
  return s && s.on ? Math.min(6, s.list.length) : 0;
}
/* would a card with this chord continue your Song? (Tuning Fork waiting counts for any card with a chord) */
function chContinues(k, chord) {
  var s = G && G.fx && G.fx.ch && G.fx.ch[k];
  if (!s || !s.on || !chord) return false;
  return !!s.skip || s.list.slice(-2).indexOf(chord) < 0;
}
function chPlayed(k, chord) {
  var s = chSt(k);
  if (!s.on || !chord) return;
  var had = s.go;
  if (s.skip) s.skip = 0;
  else if (s.list.slice(-2).indexOf(chord) >= 0) {
    s.list = [];
    s.go = 0;
    if (had) log("🎵 " + F[k].name + " plays " + chord + " again too soon. The Song is lost.");
  }
  s.list.push(chord);
  s.last = chord;
  if (s.list.length > 6) s.list = s.list.slice(-6);
  if (!s.go && CHALL.every(function (c) { return s.list.indexOf(c) >= 0; })) {
    s.go = 1;
    log("🎵 " + F[k].name + "’s Song begins!");
  }
}
(function () {
  var dp = doPlayFx;
  doPlayFx = function (k, i, p, src) {
    var C = ensureCards(),
      L = src === "th" ? (C.th && C.th[k]) || [] : C.hand[k],
      id = L[i],
      r = dp.apply(this, arguments);
    try {
      if (r === "" && CHORD[id]) chPlayed(k, CHORD[id]);
    } catch (e) {}
    return r;
  };
})();
/* ---- helpers for the effects ---- */
function chLand(n) {
  return !cells[n].sea && !cells[n].dungeon;
}
function chFoes(k, n) {
  return G.units.filter(function (u) {
    return u.at === n && !u.dead && !u.cd && !neut(u) && u.owner !== k && foe(k, u.owner) && u.def !== "castle" && u.def !== "fort";
  });
}
function chGrp(k, n) {
  return G.units.filter(function (u) {
    return u.at === n && !u.dead && !u.cd && u.owner === k && u.def !== "castle" && u.def !== "fort";
  });
}
function chMine(k) {
  return G.units.filter(function (u) {
    return !u.dead && !u.cd && u.owner === k && u.def !== "castle" && u.def !== "fort";
  });
}
/* an empty land space next to your units that War Drums can take */
function chConq(k, n) {
  if (!cells[n] || !chLand(n) || !cqNeutral(n)) return false;
  return cells[n].nb.some(function (w) {
    return G.units.some(function (u) {
      return u.at === w && u.owner === k && !u.dead && !u.cd;
    });
  });
}
/* spaces Key Change can reach from `at`: your spaces without enemy units, 1 step away (2 with a Song) */
function chKeySpaces(k, at, far) {
  var seen = {},
    out = [],
    cur = [at];
  seen[at] = 1;
  for (var d = 0; d < (far ? 2 : 1); d++) {
    var nx = [];
    cur.forEach(function (n) {
      cells[n].nb.forEach(function (w) {
        if (seen[w]) return;
        seen[w] = 1;
        nx.push(w);
        if (!cells[w].dungeon && ownC(cells[w], k) && !chFoes(k, w).length && !G.units.some(function (u) { return u.at === w && !u.dead && !u.cd && noSeat(u.owner); }))
          out.push(w);
      });
    });
    cur = nx;
  }
  return out;
}
/* ---- pick lists ---- */
(function () {
  var o2 = fxOpts2;
  fxOpts2 = function (k, kind, id, P, o) {
    if (kind === "ch_c1" || kind === "ch_c2" || kind === "ch_c3") {
      var taken = ["ch_c1", "ch_c2", "ch_c3"].map(function (x) {
        return P && P[x] !== undefined && P[x] !== "" && x !== kind ? +P[x] : -1;
      });
      cells.forEach(function (c, n) {
        if (chConq(k, n) && taken.indexOf(n) < 0) o.push([n, c.name]);
      });
      return true;
    }
    if (kind === "ch_en") {
      var seen = {};
      G.units.forEach(function (u) {
        if (seen[u.at] || !chFoes(k, u.at).length || u.at < 0) return;
        seen[u.at] = 1;
        o.push([u.at, cells[u.at].name]);
      });
      return true;
    }
    if (kind === "ch_kc") {
      var at = P && P.gat !== undefined && P.gat !== "" ? +P.gat : -1;
      if (at >= 0)
        chKeySpaces(k, at, chSong(k)).forEach(function (n) {
          o.push([n, cells[n].name]);
        });
      return true;
    }
    return o2(k, kind, id, P, o);
  };
  var w0 = fxWhyNot;
  fxWhyNot = function (kind, id, n) {
    var m = {
      ch_c1: "Choice: an empty land space next to your units.",
      ch_c2: "Choice: an empty land space next to your units.",
      ch_c3: "Choice: an empty land space next to your units.",
      ch_en: "Choice: a space with enemy units.",
      ch_kc: "Choice: a space you control with no enemy units, next to the group (up to 2 away with a Song).",
    };
    return m[kind] || w0(kind, id, n);
  };
})();
/* ---- card effects ---- */
FX[chId("Take the Stage")] = function (k) {
  var s = chSt(k);
  if (s.on) return "Your Song is already tracking.";
  s.on = 1;
  log("🎵 " + F[k].name + " takes the stage. Their Song starts tracking.");
  return "";
};
FXSPEC[chId("Take the Stage")] = [];
FX[chId("Tuning Fork")] = function (k) {
  drawFor(k, 1);
  var s = chSt(k);
  if (s.on) s.skip = 1;
  log("🎵 " + F[k].name + " strikes a Tuning Fork. Their next card continues the Song.");
  return "";
};
FXSPEC[chId("Tuning Fork")] = [];
FX[chId("War Drums")] = function (k, p) {
  var n = chSong(k) ? 3 : 1,
    want = [];
  ["ch_c1", "ch_c2", "ch_c3"].slice(0, n).forEach(function (x) {
    if (p[x] !== undefined && p[x] !== "" && want.indexOf(+p[x]) < 0) want.push(+p[x]);
  });
  if (!want.length) return "Pick an empty land space next to your units.";
  var bad = want.some(function (x) {
    return !chConq(k, x);
  });
  if (bad) return "Pick empty land spaces next to your units.";
  want.forEach(function (x) {
    cells[x].owner = k;
    cells[x].own2 = 0;
  });
  log("🥁 " + F[k].name + "’s War Drums claim " + want.map(function (x) { return cells[x].name; }).join(", ") + ".");
  return "";
};
FXSPEC[chId("War Drums")] = ["ch_c1", "ch_c2", "ch_c3"];
FX[chId("Busker’s Purse")] = function (k) {
  var g = 5 * chCount(k);
  G.gold[k] += g;
  log("🎵 " + F[k].name + "’s Busker’s Purse gains " + g + "g.");
  return "";
};
FXSPEC[chId("Busker’s Purse")] = [];
/* hits at a space, split at random between the enemy units there; returns the number dealt */
function chHits(k, n, hits, card) {
  var us = chFoes(k, n),
    by = {};
  if (!us.length) return 0;
  for (var i = 0; i < hits; i++) {
    var o = us[Math.floor(Math.random() * us.length)].owner;
    by[o] = (by[o] || 0) + 1;
  }
  Object.keys(by).forEach(function (o) {
    spHit(k, n, +o, by[o], card);
  });
  return hits;
}
FX[chId("Crescendo")] = function (k, p) {
  var n = +p.ch_en;
  if (!cells[n] || !chFoes(k, n).length) return "Pick a space with enemy units.";
  var h = Math.max(1, chCount(k)) * (chSong(k) ? 2 : 1);
  chHits(k, n, h, "ch-crescendo");
  log("🎵 " + F[k].name + "’s Crescendo hits " + cells[n].name + " " + h + " time" + (h === 1 ? "" : "s") + ".");
  return "";
};
FXSPEC[chId("Crescendo")] = ["ch_en"];
FX[chId("Scout’s Ballad")] = function (k, p) {
  var n = +p.ch_en,
    us = cells[n] ? chFoes(k, n) : [];
  if (!us.length) return "Pick a space with enemy units.";
  us.forEach(function (u) {
    setSt(u, "Stunned", G.turn);
  });
  var h = 0;
  if (chSong(k)) {
    h = 1 + Math.floor(Math.random() * 6);
    chHits(k, n, h, "ch-ballad");
  }
  log("🎵 " + F[k].name + "’s Scout’s Ballad stuns the group at " + cells[n].name + (h ? " and hits it " + h + " time" + (h === 1 ? "" : "s") : "") + ".");
  return "";
};
FXSPEC[chId("Scout’s Ballad")] = ["ch_en"];
FX[chId("Bardic Inspiration")] = function (k, p) {
  var all = chSong(k),
    at = all ? -1 : +p.gat;
  if (!all && !chGrp(k, at).length) return "Pick a space with your units.";
  chFx().chb.push({ t: G.turn, k: k, at: at });
  log("🎵 " + F[k].name + "’s " + (all ? "units roll" : "group at " + cells[at].name + " rolls") + " 1 dice tier higher this turn.");
  return "";
};
FXSPEC[chId("Bardic Inspiration")] = ["gat"];
FX[chId("Verse")] = function (k) {
  var n = chCount(k),
    got = n ? drawFor(k, n) : 0;
  log("🎵 " + F[k].name + "’s Verse draws " + got + " Event card" + (got === 1 ? "" : "s") + ".");
  return "";
};
FXSPEC[chId("Verse")] = [];
FX[chId("March")] = function (k, p) {
  var all = chSong(k),
    us = all ? chMine(k) : chGrp(k, +p.gat);
  if (!all && !us.length) return "Pick a space with your units.";
  var n = 0;
  us.forEach(function (u) {
    var d = def(u.def);
    if (d && d.move > 0) {
      u.left += 1;
      n++;
    }
  });
  log("🎵 " + F[k].name + "’s March gives " + n + " unit" + (n === 1 ? "" : "s") + " +1 move.");
  return "";
};
FXSPEC[chId("March")] = ["gat"];
FX[chId("Harmony")] = function (k, p) {
  var all = chSong(k),
    at = all ? -1 : +p.gat;
  if (!all && !chGrp(k, at).length) return "Pick a space with your units.";
  chFx().chm.push({ t: G.turn, k: k, at: at, v: 1, foe: 0 });
  log("🎵 " + F[k].name + "’s Harmony gives " + (all ? "all their units" : "the group at " + cells[at].name) + " +1 to attack rolls this turn.");
  return "";
};
FXSPEC[chId("Harmony")] = ["gat"];
FX[chId("Dissonance")] = function (k, p) {
  var all = chSong(k),
    at = all ? -1 : +p.ch_en;
  if (!all && !(cells[at] && chFoes(k, at).length)) return "Pick a space with enemy units.";
  chFx().chm.push({ t: G.turn, k: k, at: at, v: -1, foe: 1 });
  log("🎵 " + F[k].name + "’s Dissonance gives " + (all ? "all enemy units" : "the enemy units at " + cells[at].name) + " -1 to attack rolls this turn.");
  return "";
};
FXSPEC[chId("Dissonance")] = ["ch_en"];
FX[chId("Call to Arms")] = function (k) {
  chFx().coa.push({ t: G.turn, k: k, left: 3, free: chSong(k) ? 1 : 0 });
  log("🎵 " + F[k].name + "’s next 3 units this turn " + (chSong(k) ? "are free." : "cost 50% less."));
  return "";
};
FXSPEC[chId("Call to Arms")] = [];
FX[chId("Key Change")] = function (k, p) {
  var at = +p.gat,
    to = +p.ch_kc,
    g = chGrp(k, at);
  if (!g.length) return "Pick a space with your units.";
  if (chKeySpaces(k, at, chSong(k)).indexOf(to) < 0) return "Pick a space you control with no enemy units, next to the group" + (chSong(k) ? " (up to 2 away)." : ".");
  G.mvseq = (G.mvseq || 0) + 1;
  var mv = { s: G.mvseq, r: [at, to], tp: 1 };
  g.forEach(function (u) {
    u.mv = mv;
    u.at = to;
    u.on = 0;
    u.moved = true;
    carriedBy(u.id).forEach(function (c) {
      c.mv = mv;
      c.at = to;
      c.moved = true;
    });
  });
  log("🎵 " + F[k].name + "’s Key Change moves " + g.length + " unit" + (g.length === 1 ? "" : "s") + " from " + cells[at].name + " to " + cells[to].name + ".");
  return "";
};
FXSPEC[chId("Key Change")] = ["gat", "ch_kc"];
FX[chId("Tune")] = function (k) {
  if (chSong(k)) {
    G.gold[k] += 10;
    log("🎵 " + F[k].name + "’s Tune gains 10g.");
  } else {
    var n = drawFor(k, 2);
    log("🎵 " + F[k].name + "’s Tune draws " + n + " Event card" + (n === 1 ? "" : "s") + ".");
  }
  return "";
};
FXSPEC[chId("Tune")] = [];
/* ---- battle effects: roll changes, dice tiers ---- */
(function () {
  var r0 = rollSet;
  rollSet = function (b, us) {
    var out = r0.apply(this, arguments),
      f = G && G.fx;
    try {
      if (f && f.chm && f.chm.length)
        f.chm.forEach(function (m) {
          if (m.t !== G.turn) return;
          out.forEach(function (x) {
            var mine = m.foe ? x.o !== m.k && foe(m.k, x.o) : x.o === m.k;
            if (!mine || !x.u || (m.at >= 0 && x.u.at !== m.at) || (m.v < 0 && priClean(x.u))) return;
            x.v += m.v;
            x.hit = x.v >= RULES.hit;
          });
        });
    } catch (e) {}
    return out;
  };
  var mt = madTier,
    UP = [6, 8, 10, 12, 20];
  madTier = function (b, u, f) {
    var r = mt.apply(this, arguments);
    try {
      var l = G && G.fx && G.fx.chb;
      if (l && u && l.some(function (m) { return m.t === G.turn && m.k === u.owner && (m.at < 0 || m.at === u.at); })) {
        var i = UP.indexOf(r);
        if (i >= 0) return UP[Math.min(UP.length - 1, i + 1)];
      }
    } catch (e) {}
    return r;
  };
  /* Call to Arms */
  var pf = priceFor,
    up = usePrice;
  function coa(k) {
    var f = G && G.fx;
    return ((f && f.coa) || []).filter(function (x) {
      return x.t === G.turn && x.k === k && x.left > 0;
    })[0];
  }
  priceFor = function (d, k) {
    var c = pf.apply(this, arguments),
      e = coa(k);
    return e ? (e.free ? 0 : Math.ceil(c / 2)) : c;
  };
  usePrice = function (d, k) {
    up.apply(this, arguments);
    var e = coa(k);
    if (e) e.left--;
  };
})();
/* ---- Song bar and glowing cards ---- */
(function () {
  var rh = renderHandBar;
  renderHandBar = function () {
    var r = rh.apply(this, arguments);
    try {
      var H = document.getElementById("handbar"),
        k = typeof acting === "number" ? acting : 0,
        s = G && G.fx && G.fx.ch && G.fx.ch[k],
        old = document.getElementById("songbar");
      if (old) old.remove();
      if (!H || !s || !s.on) return r;
      Array.prototype.forEach.call(H.querySelectorAll(".hcard[data-card^='chord-']"), function (d) {
        var ch = CHORD[d.getAttribute("data-card")];
        if (ch) {
          d.setAttribute("data-chord", ch);
          if (chContinues(k, ch)) {
            d.classList.add("chcont");
            d.style.setProperty("--d22", "-" + (((typeof performance !== "undefined" ? performance.now() : Date.now()) / 1000) % 2.2).toFixed(3) + "s");
          }
        }
      });
      var b = document.createElement("div");
      b.id = "songbar";
      b.className = "songbar" + (s.go ? " going" : "");
      b.title = s.go ? "Your Song is going. Play a chord different from your last two to keep it." : "Play a March, a Strike and a Mend card to start your Song.";
      b.innerHTML =
        "<b>🎵 Song</b>" +
        CHALL.map(function (c) {
          return '<span class="chpip' + (s.list.indexOf(c) >= 0 ? " on" : "") + (s.last === c ? " last" : "") + '">' + c + "</span>";
        }).join("") +
        '<span class="chn">' + chCount(k) + (s.skip ? " · Tuned" : "") + "</span>";
      H.appendChild(b);
    } catch (e) {}
    return r;
  };
})();
/* ---- empowered cards play one tier higher: a chord card played while your Song is going (its own chord is added after) ---- */
(function () {
  Object.keys(CHORD).forEach(function (id) {
    var f = FX[id];
    FX[id] = function (k) {
      var song = chSong(k),
        n = chCount(k),
        r = f.apply(this, arguments);
      try {
        if (r === "" && G.cfxNext && G.cfxNext.cid === id) {
          var t = fxTier(id, G.cfxNext, "play");
          G.cfxNext.x = Object.assign({ sg: song ? 1 : 0, c: n }, G.cfxNext.x); /* for the scene of the card */
          if (song) G.cfxNext.tier = t = Math.min(3, t + 1);
          CHMEM.dl = [0, 1200, 1900, 2700][t] || 1200; /* the chord note waits for the card's own effect sound */
        }
      } catch (e) {}
      return r;
    };
  });
})();
/* ---- sounds: each chord added to a Song plays its note, the Song starting plays a fanfare (the first look at a game is silent) ---- */
var CHMEM = { g: null, ok: false, s: {} };
function chCheck() {
  if (!G || !G.fx) return;
  if (G !== CHMEM.g) {
    CHMEM.g = G;
    if (fxNewGame()) CHMEM.ok = false;
  }
  var cur = {},
    played = null,
    started = false;
  (G.fx.ch || []).forEach(function (s, k) {
    if (!s) return;
    cur[k] = { n: s.list.length, last: s.last, go: s.go, on: s.on };
    var o = CHMEM.s[k];
    if (!CHMEM.ok || !o) return;
    var added = s.list.length > o.n || (s.list.length === o.n && s.last !== o.last && s.last) || (s.list.length < o.n && s.last && s.last !== o.last);
    if (s.on && !o.on) added = false;
    if (added && s.last) played = s.last;
    if (s.go && !o.go) started = true;
  });
  CHMEM.s = cur;
  CHMEM.ok = true;
  if (played && window.chNoteSound) window.chNoteSound(played, CHMEM.dl || 0);
  if (started && window.chFanfare) window.chFanfare(CHMEM.dl || 0);
  if (played || started) CHMEM.log = (CHMEM.log || []).concat([{ note: played, fan: started, dl: CHMEM.dl || 0 }]);
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      chCheck();
    } catch (e) {}
    return r;
  };
})();
window.RealmChord = { id: chId, song: chSong, count: chCount, st: chSt, played: chPlayed, chord: CHORD, continues: chContinues, hand: function () { renderHandBar(); }, check: chCheck, mem: CHMEM };
