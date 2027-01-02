/* ===== Big battles (Request JB) =====
   Entrance: the first time the arena opens for a big battle (bigFight, 998-moments: 50 units, a castle, a boss or an elite; only what
   this player sees) each side's banner slams in; runAnims (150) asks drEnter how long to hold the first dice. */
var DR = { go: -1, seen: {}, ent: 0 };
/* with Reduce motion the fallen are already off the board when the arena opens: count them in from the round's record */
function drList(list, at, A) {
  if (!reduceMo() || fogged(at) || !A || !A.g) return list;
  list = list.slice();
  A.g.forEach(function (g) {
    var e = list.filter(function (x) {
        return x.o === g.o && x.d === g.d;
      })[0],
      q = def(g.d) || {};
    if (e && !e.gone) return;
    if (e) e.n++;
    else list.push({ o: g.o, d: g.d, n: 1, el: !!q.elite, lv: q.lvl || 0, ic: q.icon || "⚔️", gone: 1 });
  });
  return list;
}
function drEnter(b, A) {
  if (!G || (ARN && ARN.at === b.at)) return 0;
  var key = b.at + "|" + G.turn;
  if (DR.seen[key]) return 0;
  var list = drList(arGroups(b.at, null, A), b.at, A);
  DR.seen[key] = 1;
  if (!bigFight(list) || arSides(b.at, list).sides.length < 2) return 0;
  DR.go = b.at;
  DR.list = list;
  return reduceMo() ? 1100 : 1500 * gqK();
}
function drBanners(at) {
  var L = DR.list,
    S = arSides(at, L),
    N = S.sides.length,
    R = ARN.root,
    still = reduceMo(),
    ems = [],
    w = mk("div", "", "drwrap");
  w.setAttribute("aria-hidden", "true");
  S.sides.forEach(function (s, i) {
    var o = s[0],
      top = L
        .filter(function (e) {
          return s.indexOf(e.o) >= 0;
        })
        .sort(function (a, b) {
          return (b.el ? 1 : 0) - (a.el ? 1 : 0) || b.lv - a.lv;
        })[0],
      bn = mk("div", "", "drban"),
      dk = noSeat(o) ? "" : momDeck(o),
      nm =
        o === 9
          ? top && top.el
            ? (def(top.d) || {}).name
            : top && top.d === "guardian"
              ? "Guardians"
              : "Neutral guards"
          : s
              .map(function (k) {
                return F[k].name;
              })
              .join(" + ");
    bn.style.setProperty("--dr1", F[o].c);
    bn.style.setProperty("--dr2", F[s[s.length - 1]].c);
    bn.style.left = (i * 100) / N + "%";
    bn.style.width = 100 / N + "%";
    var sy,
      em = emBanner(o, top, still);
    if (em) {
      bn.appendChild(em.cv);
      ems.push(em);
    } else if (dk && MADT[dk]) {
      sy = el("svg", { viewBox: "-20 -20 40 40" }, bn);
      momGlyph(sy, dk, 0, 2, 3, 11 * o + 3);
    } else bn.appendChild(mk("i", noSeat(o) && top ? top.ic : "🏰", ""));
    bn.appendChild(mk("b", nm, ""));
    w.appendChild(bn);
    if (still || !bn.animate) return;
    var x = i === 0 ? "-105%,0" : i === N - 1 ? "105%,0" : "0,-105%",
      x2 = i === 0 ? "3%,0" : i === N - 1 ? "-3%,0" : "0,3%";
    bn.animate(
      [
        { transform: "translate(" + x + ")", easing: "cubic-bezier(.6,0,1,.7)" },
        { transform: "translate(" + x2 + ")", offset: 0.17, easing: "ease-out" },
        { transform: "translate(0,0)", offset: 0.24 },
        { transform: "translate(0,0)", offset: 0.76, easing: "ease-in" },
        { transform: "translate(" + x + ")" },
      ],
      { duration: 1500, fill: "both" },
    );
  });
  R.appendChild(w);
  if (!still && w.animate && fxLevel() > 0) {
    var fl = mk("div", "", "drflash");
    w.appendChild(fl);
    fl.animate([{ opacity: 0, transform: "scale(.3)" }, { opacity: 0.95, transform: "scale(1)", offset: 0.15 }, { opacity: 0, transform: "scale(1.5)" }], { duration: 420, delay: 240, fill: "both" });
    R.animate([{ translate: "0 0" }, { translate: "7px 3px" }, { translate: "-6px -2px" }, { translate: "4px 2px" }, { translate: "-2px 0" }, { translate: "0 0" }], { duration: 380, delay: 250 });
  }
  if (!still) emWake(ems, w, 250 * gqK());
  momSound("banner", still ? 0 : 250 * gqK());
  DR.ent++;
  setTimeout(
    function () {
      w.remove();
    },
    still ? 1100 : 1520 * gqK(),
  );
}
(function () {
  var ao0 = arenaOpen;
  arenaOpen = function (b) {
    var r = ao0.apply(this, arguments);
    try {
      if (ARN && ARN.at === b.at) {
        ARN.big = ARN.big || bigFight(ARN.list);
        if (DR.go === b.at) drBanners(b.at);
      }
    } catch (e) {}
    DR.go = -1;
    return r;
  };
})();
window.RealmDrama = { st: DR, enter: drEnter };
