/* ===== Corruption, step 2: what the game's own god casts =====
   Asked once for every spell slot (crPickSpell), only at the moments of a turn that have spells. It looks at the map once (crLook), takes
   the best target of every spell it could cast now or later this turn, and casts when that is worth more than the minions the mana would
   buy. Limits that only this god has: 1 spell a turn from turn 2, 2 from turn 5, 3 once it walks; each spell once a turn; a group is hurt by
   one spell a turn; not the same player twice in a row unless clearly the best target. __NOSPELL (tests) = it never casts. */
function crSlots() {
  return G.turn < 2 ? 0 : G.cr.god.st === "walk" ? 3 : G.turn >= 5 ? 2 : 1;
}
/* the units a damaging spell already went for this turn, and those under an Omen that lands this turn */
function crHurt() {
  var C = G.cr,
    m = {};
  if (C.cast && C.cast.t === G.turn)
    C.cast.hit.forEach(function (i) {
      m[i] = 1;
    });
  if (C.sp && C.sp.t === G.turn && C.sp.id !== "tide")
    crOn1(crOmenArea()).forEach(function (u) {
      m[u.id] = 1;
    });
  return m;
}
/* the best target of a spell: {id, t, s} */
function crBest(id, L, hurt) {
  var S = CRSPELL[id],
    last = G.cr.last || [],
    b = null;
  S.list(L).forEach(function (t) {
    var s = t.s;
    if (!(s > 0)) return;
    if (
      S.dmg &&
      t.us.some(function (u) {
        return hurt[u.id];
      })
    )
      return;
    if (
      t.ks.length &&
      actSeats().length > 1 &&
      t.ks.every(function (k) {
        return last.indexOf(k) >= 0;
      })
    )
      s *= 0.6;
    if (!b || s > b.s) b = { id: id, t: t, s: s };
  });
  return b;
}
function crPickSpell(m) {
  var C = G.cr,
    done = C.cast && C.cast.t === G.turn ? C.cast : { n: 0, ids: {} },
    left = crSlots() - done.n;
  if (window.__NOSPELL || crGpOn() || (left <= 0 && m !== "income") || C.mana < 1) return null;
  CRLOOK = null;
  var L = crLook(),
    hurt = crHurt(),
    now = null,
    later = [],
    i = CRSTEP.indexOf(m),
    /* a Wyrm that is announced gets its mana, unless a spell is worth much more */
    keep = C.omen ? crPrice("cr-wyrm") : 0;
  Object.keys(CRSPELL).forEach(function (id) {
    /* orders and speed are wasted while the minions can't leave corruption */
    if (done.ids[id] || (crPenned() && (id === "command" || id === "gift"))) return;
    var S = CRSPELL[id],
      at = S.m.indexOf(m) >= 0 ? m : S.m.filter(function (x) { return CRSTEP.indexOf(x) > i; })[0];
    if (!at || !crMayCast(id, at)) return;
    var b = crBest(id, L, hurt);
    if (!b) return;
    b.c = crCost(id);
    b.g = b.s * (0.85 + Math.random() * 0.3) - b.c;
    if (at !== m) later.push(b);
    else if (!now || b.g > now.g) now = b;
  });
  CRLOOK = null;
  if (!now || now.g <= 0 || (C.mana - now.c < keep && now.g < keep * 0.6)) return null;
  /* something better comes later this turn: keep the slot or the mana for it */
  var better = later.filter(function (b) {
    return b.g * 0.65 > now.g;
  });
  if (better.length >= left) return null;
  if (
    better.some(function (b) {
      return C.mana - now.c < b.c;
    })
  )
    return null;
  return now;
}
