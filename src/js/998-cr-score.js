/* ===== Corruption, step 4: score =====
   G.cr.pts[seat] = {m minions, c spaces cleaned, h hits on Hearts and the god, w champions, l last hits on Hearts, g gold given} as counts;
   crPts(k) = the points. Corrupted players keep what they earned on the team. */
/* ---- points ---- */
var CRPTK = [
  ["m", "Minions", 1, "Minions destroyed, 1 point each"],
  ["c", "Spaces", 2, "Spaces cleaned, 2 points each"],
  ["h", "Hits", 1, "Hits on Hearts and the god, 1 point each"],
  ["w", "Champions", 5, "Champions defeated, 5 points each"],
  ["l", "Last hits", 5, "Last hits on Hearts, 5 points each"],
  ["g", "Gold", 0.1, "Gold given to teammates, 1 point for every 10g"],
];
function crPt(k, key, n) {
  if (!crOn() || !isSeat(k) || isOff(k) || !(n > 0)) return;
  var P = (G.cr.pts = G.cr.pts || {}),
    p = (P[k] = P[k] || {});
  p[key] = (p[key] || 0) + n;
}
function crPts(k, key) {
  var p = (G.cr.pts && G.cr.pts[k]) || {};
  return CRPTK.reduce(function (s, q) {
    return s + (key && key !== q[0] ? 0 : Math.floor((p[q[0]] || 0) * q[2] + 1e-9));
  }, 0);
}
/* in-place hook of the dealHit wrapper in 998-cr-core: k = who dealt it, hp = what the target had */
function crPtHit(k, t, hp, died) {
  if (t.owner !== CRS || !isSeat(k)) return;
  if (t.def === "cr-heart" || t.def === "cr-god") {
    crPt(k, "h", Math.max(0, hp - Math.max(0, t.hp)));
    if (died && t.def === "cr-heart") crPt(k, "l", 1);
  } else if (died) crPtKill(k, t);
}
function crPtKill(k, t) {
  if (t.ptd || t.ph) return;
  t.ptd = 1;
  if (t.chm) crPt(k, "w", 1);
  else if (crIs(t) || t.def === "guardian") crPt(k, "m", 1);
}
/* cards that destroy without a hit: whatever died while the card was played */
(function () {
  var d0 = doPlayFx;
  doPlayFx = function (k) {
    if (!crOn()) return d0.apply(this, arguments);
    var l = G.units.filter(function (u) {
        return u.owner === CRS && !u.dead && (crIs(u) || u.def === "guardian" || u.chm);
      }),
      r = d0.apply(this, arguments);
    if (!r && G.cr)
      l.forEach(function (u) {
        if (u.dead && u.owner === CRS && u.def !== "cr-heart" && u.def !== "cr-god") crPtKill(k, u);
      });
    return r;
  };
  var g0 = crGift;
  crGift = function (k, to, n) {
    var r = g0.apply(this, arguments);
    if (!r) crPt(k, "g", n);
    return r;
  };
})();
function crRank() {
  return G.cr.all
    .map(function (k) {
      return { k: k, p: crPts(k) };
    })
    .sort(function (a, b) {
      return b.p - a.p || a.k - b.k;
    });
}
/* in-place hook of polWin: the table under the result */
function crTable(box) {
  var rk = crRank(),
    top = rk.length ? rk[0].p : 0,
    wr = mk("div", null, "crtw"),
    tb = mk("table", null, "pwrank crrank"),
    hr = mk("tr");
  hr.appendChild(mk("th", "Player"));
  CRPTK.forEach(function (q) {
    var th = mk("th", q[1]);
    th.title = q[3];
    hr.appendChild(th);
  });
  var ds = crBargAny();
  if (ds) hr.appendChild(mk("th", "Bargains"));
  hr.appendChild(mk("th", "Points"));
  tb.appendChild(hr);
  rk.forEach(function (r) {
    var tr = mk("tr", null, r.p && r.p === top ? "pwwin" : ""),
      nm = mk("td", (r.p && r.p === top ? "👑 " : "") + F[r.k].name),
      when = crFellOn(r.k);
    nm.style.color = F[r.k].c;
    if (when) nm.appendChild(mk("small", "Corrupted on turn " + when, "crwhen"));
    tr.appendChild(nm);
    CRPTK.forEach(function (q) {
      tr.appendChild(mk("td", String(crPts(r.k, q[0]))));
    });
    if (ds) tr.appendChild(mk("td", String(crDebts(r.k).length)));
    tr.appendChild(mk("td", String(r.p), "crtot"));
    tb.appendChild(tr);
  });
  wr.appendChild(tb);
  box.appendChild(wr);
  var gr = crGodRow();
  if (gr) box.appendChild(gr);
}
function crFellOn(k) {
  return (G.cr.fellT && G.cr.fellT[k]) || 0;
}
/* ---- the Players card ---- */
function crPtTag(k) {
  var p = crPts(k),
    t = mk("span", "★ " + p, "crpt");
  t.title = CRPTK.map(function (q) {
    return q[1] + " " + crPts(k, q[0]);
  }).join(" · ");
  if (crDebts(k).length) {
    var w = mk("span", null, "crseals"),
      sl = mk("button", "📜" + crDebts(k).length, "crseal");
    sl.type = "button";
    sl.title = "Dark bargains: " + crDebts(k).map(function (id) { return CRBARG[id].n; }).join(", ");
    sl.setAttribute("aria-label", sl.title);
    sl.addEventListener("click", function (e) {
      e.stopPropagation();
      e.preventDefault();
      crDebtShow(k);
    });
    w.appendChild(sl);
    w.appendChild(t);
    t.setAttribute("aria-label", p + (p === 1 ? " point" : " points"));
    return w;
  }
  t.setAttribute("aria-label", p + (p === 1 ? " point" : " points"));
  return t;
}
/* your own points, and everyone who was corrupted (they are no kingdom any more, so the card itself skips them) */
function crPtRows(A) {
  function row(k, sub) {
    var b = mk("div", null, "crd crptr"),
      h = mk("div", null, "row"),
      d = mk("span", null, "dot");
    d.style.borderColor = d.style.background = F[k].c;
    h.appendChild(d);
    h.appendChild(mk("b", F[k].name));
    h.appendChild(crPtTag(k));
    b.appendChild(h);
    if (sub) b.appendChild(mk("div", sub, "hint"));
    A.appendChild(b);
  }
  if (isSeat(acting) && G.cr.all.indexOf(acting) >= 0 && !isOff(acting)) row(acting, "You");
  G.cr.fallen.forEach(function (k) {
    row(k, crFallenSay(k));
  });
  if (crGp() && !G.cr.gp.out) {
    var b = mk("div", null, "crd crptr crgrow"),
      h = mk("div", null, "row");
    h.appendChild(crThorns());
    h.appendChild(mk("b", crGpName()));
    b.appendChild(h);
    b.appendChild(mk("div", (crGpMe() ? "You play" : crGpOn() ? "Plays" : "Away. The game plays") + " the Waking God", "hint"));
    A.appendChild(b);
  }
}
/* the mark of the god's player: a small crown of thorns, one still drawing */
function crThorns() {
  var s = mk("span", null, "crthorn"),
    v = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  v.setAttribute("viewBox", "0 0 24 16");
  v.setAttribute("aria-hidden", "true");
  el("path", { d: "M2 11Q7 5 12 11T22 11M2 9Q7 15 12 9T22 9M5 7L3 2M9 8L10 2M13 8L15 1M18 7L21 2M6 13L4 15M16 13L18 15", fill: "none", stroke: "#b478ff", "stroke-width": 1.7, "stroke-linecap": "round" }, v);
  s.appendChild(v);
  return s;
}
