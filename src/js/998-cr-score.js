/* ===== Corruption, step 4: difficulty and score =====
   G.cr.d = "easy" | "normal" | "hard" | "night" (lobby: L.set.crd). It changes the HP of Hearts and the god, the mana limit and the free
   Shades, never how well the god plays.
   G.cr.pts[seat] = {m minions, c spaces cleaned, h hits on Hearts and the god, w champions, l last hits on Hearts, g gold given} as counts;
   crPts(k) = the points. Corrupted players keep what they earned on the team. */
var CRDIFF = {
  easy: { n: "Easy", ic: "🌿", hp: 0.75, mana: -2, sh: 4 },
  normal: { n: "Normal", ic: "⚔️", hp: 1, mana: 0, sh: 3 },
  hard: { n: "Hard", ic: "🔥", hp: 1.25, mana: 2, sh: 3 },
  night: { n: "Nightmare", ic: "💀", hp: 1.5, mana: 4, sh: 2 },
};
function crDif() {
  return CRDIFF[(G && G.cr && G.cr.d) || "normal"] || CRDIFF.normal;
}
function crDifHp(n) {
  return Math.ceil(n * crDif().hp);
}
function crDifSay(id) {
  var d = CRDIFF[id] || CRDIFF.normal;
  if (d === CRDIFF.normal) return "Hearts have " + CRHHP[1] + " to " + CRHHP[8] + " HP and the god " + CRGHP[1] + " to " + CRGHP[8] + ", by team size. 1 free Shade for every " + d.sh + " corrupted spaces.";
  return (
    "Hearts and the god have " + Math.round(Math.abs(d.hp - 1) * 100) + "% " + (d.hp > 1 ? "more" : "less") + " HP. The god’s mana limit is " + Math.abs(d.mana) + (d.mana > 0 ? " higher" : " lower") +
    ". 1 free Shade for every " + d.sh + " corrupted spaces" + (d.sh === 3 ? ", as on Normal." : ".")
  );
}
/* ---- the lobby ---- */
(function () {
  var r0 = renderLobby;
  renderLobby = function () {
    var r = r0.apply(this, arguments),
      on = crLobbyOn(),
      b = document.getElementById("l-dif");
    if (!on) {
      if (b) b.remove();
      return r;
    }
    if (!b) {
      b = mk("div");
      b.id = "l-dif";
      b.setAttribute("role", "group");
      b.setAttribute("aria-label", "Difficulty");
      var row = mk("div", null, "crdr");
      Object.keys(CRDIFF).forEach(function (id) {
        var q = mk("button", null, "crdb " + id);
        q.type = "button";
        q.dataset.d = id;
        q.appendChild(mk("span", CRDIFF[id].ic, "cri"));
        q.appendChild(mk("b", CRDIFF[id].n));
        q.addEventListener("click", function () {
          if (NET.role === "guest" || !NET.lobby) return;
          NET.lobby.set.crd = id;
          renderLobby();
          broadcast();
        });
        row.appendChild(q);
      });
      b.appendChild(row);
      b.appendChild(mk("p", "", "hint2 crds"));
      var bd = document.querySelector("#lobby .lbody");
      bd.parentNode.insertBefore(b, bd);
    }
    var cur = CRDIFF[NET.lobby.set.crd] ? NET.lobby.set.crd : "normal";
    b.querySelectorAll(".crdb").forEach(function (q) {
      q.setAttribute("aria-pressed", String(q.dataset.d === cur));
      q.disabled = NET.role === "guest";
    });
    b.querySelector(".crds").textContent = crDifSay(cur);
    return r;
  };
})();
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
  if (t.owner !== 9 || !isSeat(k)) return;
  if (t.def === "cr-heart" || t.def === "cr-god") {
    crPt(k, "h", Math.max(0, hp - Math.max(0, t.hp)));
    if (died && t.def === "cr-heart") crPt(k, "l", 1);
  } else if (died) crPtKill(k, t);
}
function crPtKill(k, t) {
  if (t.ptd || t.ph) return;
  t.ptd = 1;
  if (t.chm) crPt(k, "w", 1);
  else if (crIs(t) || t.crg) crPt(k, "m", 1);
}
/* cards that destroy without a hit: whatever died while the card was played */
(function () {
  var d0 = doPlayFx;
  doPlayFx = function (k) {
    if (!crOn()) return d0.apply(this, arguments);
    var l = G.units.filter(function (u) {
        return u.owner === 9 && !u.dead && (crIs(u) || u.crg || u.chm);
      }),
      r = d0.apply(this, arguments);
    if (!r && G.cr)
      l.forEach(function (u) {
        if (u.dead && u.owner === 9 && u.def !== "cr-heart" && u.def !== "cr-god") crPtKill(k, u);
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
    tr.appendChild(mk("td", String(r.p), "crtot"));
    tb.appendChild(tr);
  });
  wr.appendChild(tb);
  box.appendChild(wr);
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
}
