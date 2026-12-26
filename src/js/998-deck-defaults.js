/* ===== Lobby defaults follow the deck order (Request HE) =====
   Seat k starts with the k-th deck of the deck list (Chaos, No deck and special kinds left out), that deck's colour swatch
   and a kingdom name themed to the deck (`DECKKN`). A missing deck keeps the old name and colour. */
var DECKKN = {
  blood: "Crimson Court",
  greed: "Gilded League",
  stone: "Granite Hold",
  sleet: "Tidewatch League",
  smoke: "Veiled Hand",
  spark: "Ember Throne",
  nature: "Wild Court",
  beast: "Fang Clans",
  chord: "Silver Chorus",
  eclipse: "Twilight Order",
  arcana: "Astral Conclave",
  oath: "Holy Covenant",
  pact: "Court of Thorns",
  momentum: "Windrider Host",
  fate: "Moonveil Order",
  undead: "Ashen Host",
  stars: "Starfall Dominion",
  forge: "Iron Legion",
  illusion: "Mirror Court",
};
function defDeck(k) {
  var ds = ((typeof LIB !== "undefined" && LIB && LIB.decks) || []).filter(function (d) {
    return d && d.id !== "chaos" && d.id !== "none" && !d.kind;
  });
  return ds[k - 1] ? ds[k - 1].id : "";
}
/* a kingdom's name and colour follow the deck of its seat, until the player types a name (cfg.knm) or picks a colour (cfg.colm).
   A colour that someone else has is not taken; a second kingdom of the same name gets "II". Runs on the host (Request JF). */
function ddLook(L, seat) {
  var c = L && L.cfg[seat];
  if (!c) return;
  var on = [];
  for (var k = 1; k <= MAXP; k++) if (k !== seat && !L.cfg[k].off) on.push(L.cfg[k]);
  if (!c.knm) {
    var base = DECKKN[c.dk] || DEFN[seat],
      nums = ["", " II", " III", " IV", " V", " VI", " VII", " VIII"],
      i = 0;
    while (
      i < nums.length - 1 &&
      on.some(function (q) {
        return q.kn === base + nums[i];
      })
    )
      i++;
    c.kn = base + nums[i];
  }
  if (!c.colm) {
    var ci = -1;
    if (c.dk && c.dk !== "none" && c.dk !== "chaos")
      for (var j = 0; j < PAL.length && ci < 0; j++) if (PAL[j].dk === c.dk && !PAL[j].x) ci = j;
    if (ci < 0) ci = DEFC[seat];
    if (
      PAL[ci] &&
      !PAL[ci].x &&
      !on.some(function (q) {
        return q.col === ci;
      })
    )
      c.col = ci;
  }
}
(function () {
  var rp0 = rebuildPal;
  rebuildPal = function () {
    rp0.apply(this, arguments);
    try {
      var used = [];
      for (var k = 1; k <= MAXP; k++) {
        var id = defDeck(k),
          ix = -1;
        for (var j = 0; j < PAL.length; j++)
          if (id && PAL[j].dk === id && used.indexOf(j) < 0) {
            ix = j;
            break;
          }
        if (ix >= 0) DEFC[k] = ix;
        used.push(DEFC[k]);
        if (id && DECKKN[id]) DEFN[k] = DECKKN[id];
      }
      if (!applyFac.sig)
        for (var q = 1; q <= MAXP; q++) {
          FC[q] = DEFC[q];
          document.documentElement.style.setProperty("--c" + q, PAL[FC[q]].c);
          if (typeof TER !== "undefined" && TER["home" + q]) TER["home" + q].c = PAL[FC[q]].h;
        }
    } catch (e) {}
  };
  var dl0 = defaultLobby;
  defaultLobby = function () {
    var L = dl0.apply(this, arguments);
    for (var k = 1; k <= MAXP; k++) if (L.cfg[k]) L.cfg[k].dk = defDeck(k);
    return L;
  };
  rebuildPal();
})();
window.RealmDeckDefaults = {
  names: DECKKN,
  deck: defDeck,
  set: function (k, p) {
    return setCfg(k, p);
  },
  look: ddLook,
  pal: function () {
    return PAL;
  },
};
