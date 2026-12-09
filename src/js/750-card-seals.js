/* ===== card seals: small stamps on cards that work differently from normal. The seals come from the game's own rules
   (the lists below and where the card sits), never from reading the card text, so editing a card's text can't change them. ===== */
var SEALS = {
  secret: {
    ic: "🤫",
    t: "Secret",
    tip: "Hidden from other players: played face down, or waiting unseen until its effect goes off, then revealed.",
  },
  reaction: { ic: "⚡", t: "Reaction", tip: "Played in answer to another player’s card." },
  trap: { ic: "🪤", t: "Trap", tip: "Placed face down on a space; it springs when an enemy comes in." },
  attach: { ic: "🔗", t: "Equip", tip: "Equipped to one of your units and stays on it." },
  bonus: { ic: "⭐", t: "Bonus", tip: "Bonus card: it doesn’t count towards your hand size." },
  burn: { ic: "🔥", t: "Destroyed", tip: "Destroyed when played: removed from the game once used." },
  lasting: { ic: "♾️", t: "Lasting", tip: "Its effect lasts for the rest of the game." },
};
var SEALORDER = ["secret", "reaction", "trap", "attach", "bonus", "burn", "lasting"];
var SEALIDS = {
  secret: [
    "stone-unyielding",
    "fate-counterspell",
    "stars-counterspell",
    "illusion-stunt-double",
    "illusion-sleight-of-hand",
    "momentum-bullet-time",
  ],
  reaction: ["fate-counterspell", "stars-counterspell"],
  burn: [],
  lasting: ["blood-fresh-meat", "stars-stargazing", "stars-celestial-alignment", "forge-tempering", "forge-delver-s-anvil", "fate-future-sight"],
};
/* the seals for a card. where: "h" = in your hand, "th" = in your bonus slot, "lib" = just the card itself.
   A card sitting in the bonus slot gets Bonus + Destroyed even if it is normally an ordinary card. */
function cardSeals(cid, where) {
  var out = {};
  if (!cid) return [];
  if (SEALIDS.secret.indexOf(cid) >= 0 || (typeof TRAPT !== "undefined" && TRAPT[cid] && TRAPT[cid].hid)) out.secret = 1;
  if (SEALIDS.reaction.indexOf(cid) >= 0) out.reaction = 1;
  if (typeof TRAPT !== "undefined" && TRAPT[cid]) out.trap = 1;
  if (typeof foIsAtt === "function" && foIsAtt(cid)) out.attach = 1;
  if (SEALIDS.burn.indexOf(cid) >= 0) out.burn = 1;
  /* a card whose effect lasts for the rest of the game is destroyed when played (it would only clog your deck) */
  if (SEALIDS.lasting.indexOf(cid) >= 0) {
    out.lasting = 1;
    out.burn = 1;
  }
  if (where === "th") {
    out.bonus = 1;
    out.burn = 1;
  }
  return SEALORDER.filter(function (k) {
    return out[k];
  });
}
function sealEl(key) {
  var s = SEALS[key],
    e = mk("span", null, "seal seal-" + key);
  e.title = s.tip + " (Right-click: open in the Glossary)";
  e.appendChild(mk("i", s.ic));
  e.appendChild(document.createTextNode(s.t));
  return e;
}
function sealRow(cid, where) {
  var ks = cardSeals(cid, where);
  if (!ks.length) return null;
  var r = mk("span", null, "seals");
  ks.forEach(function (k) {
    r.appendChild(sealEl(k));
  });
  return r;
}
/* cards in your hand and bonus slot */
function sealHand() {
  var H = document.getElementById("handbar");
  if (!H || H.hidden || !G) return;
  var C = ensureCards(),
    k = acting;
  Array.prototype.forEach.call(H.querySelectorAll(".hcard[data-key]"), function (d) {
    if (d.querySelector(".seals")) return;
    var m = /^(h|th):(\d+)$/.exec(d.dataset.key || "");
    if (!m) return;
    var cid = ((m[1] === "th" ? C.th && C.th[k] : C.hand[k]) || [])[+m[2]];
    if (typeof cid !== "string") return;
    var row = sealRow(cid, m[1]);
    if (row) d.insertBefore(row, d.querySelector(".ht"));
  });
}
(function () {
  var r0 = renderHandBar;
  renderHandBar = function () {
    var r = r0.apply(this, arguments);
    try {
      sealHand();
    } catch (e) {}
    return r;
  };
})();
/* ---- the seal words are gone from the built-in card descriptions (the seal says it) ---- */
var SEALCLEAN = [
  [/^Played in secret: ?/, ""],
  [/\.? ?This card is destroyed when played\.?$/, ""],
  [/\.? It doesn[’']t count towards your hand size and is destroyed after use/, ""],
  [/ \(it doesn[’']t count towards your hand size and is destroyed after use\)/, ""],
  [/ as a bonus card that doesn[’']t count towards your hand size/, ""],
  [/ that doesn[’']t count towards your hand size/, ""],
  [/ as a bonus card/, ""],
  [/\.? It[’']s only revealed when it stops a card\.?$/, ""],
  [/Place a hidden trap/, "Place a trap"],
];
function sealClean(t) {
  var s = String(t || "");
  SEALCLEAN.forEach(function (r) {
    s = s.replace(r[0], r[1]);
  });
  return s.charAt(0).toUpperCase() + s.slice(1);
}
var SEALORIG = {};
(function () {
  function note(id, t) {
    (SEALORIG[id] = SEALORIG[id] || []).push(t);
  }
  try {
    BUILTIN_LIB.cards.forEach(function (c) {
      var n = sealClean(c.text);
      if (n !== c.text) {
        note(c.id, c.text);
        c.text = n;
      }
    });
    /* the wording-fix table (older text -> newer text) must hand out the clean wording too */
    Object.keys(TEXTFIX).forEach(function (id) {
      var n = sealClean(TEXTFIX[id][1]);
      if (n !== TEXTFIX[id][1]) {
        note(id, TEXTFIX[id][1]);
        TEXTFIX[id][1] = n;
      }
    });
  } catch (e) {}
  /* saved libraries that still hold the unedited old wording get the new wording; texts you edited are left alone */
  var ll = loadLib;
  loadLib = function () {
    ll();
    try {
      if (LIB && LIB.cards)
        LIB.cards.forEach(function (c) {
          if (SEALORIG[c.id] && SEALORIG[c.id].indexOf(c.text) >= 0) c.text = sealClean(c.text);
        });
    } catch (e) {}
  };
})();

/* Lasting cards are removed from the game when played: they never reach the discard pile or the reshuffle */
(function () {
  var dpf = doPlayFx;
  doPlayFx = function (k, i, p, src) {
    var C = ensureCards(),
      L = src === "th" ? (C.th && C.th[k]) || [] : C.hand[k],
      id = L[i];
    var r = dpf.apply(this, arguments);
    if (!r && id && src !== "th" && SEALIDS.lasting.indexOf(id) >= 0) {
      var j = C.disc[k].lastIndexOf(id);
      if (j >= 0) C.disc[k].splice(j, 1);
    }
    return r;
  };
})();
