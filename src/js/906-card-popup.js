/* ===== Card choices as a popup next to the space: the unit / option rows of a card move out of the bottom box into a
   small popup at the space they belong to. Unit cards: click a space with an eligible unit first, then pick from that
   space's list. Cards without a space (a player, a number) keep the small bottom box. Phones get a bottom sheet. ===== */
(function () {
  var busy = false;
  function mapwrap() {
    return document.querySelector(".mapwrap");
  }
  function menu() {
    var e = document.getElementById("fxmenu");
    if (!e) {
      var mw = mapwrap();
      if (!mw) return null;
      e = document.createElement("div");
      e.id = "fxmenu";
      e.className = "fxmenu";
      e.hidden = true;
      mw.appendChild(e);
    }
    return e;
  }
  function pickedSpace() {
    var ks = specOf(fxSt.id).filter(function (q) {
      return SPACEK.indexOf(q) >= 0 && q !== "usp" && fxSt.p[q] !== undefined && fxSt.p[q] !== "";
    });
    return ks.length ? fxCell(fxSt.p[ks[ks.length - 1]]) : -1;
  }
  function anchorCell() {
    if (!fxSt) return -1;
    if (fxSt.narrowAt !== undefined) return fxSt.narrowAt;
    if (fxSt.p && fxSt.p.usp !== undefined && fxSt.p.usp !== "" && cells[fxCell(fxSt.p.usp)]) return fxCell(fxSt.p.usp);
    var ks = specOf(fxSt.id).filter(function (q) {
      return SPACEK.indexOf(q) >= 0 && fxSt.p[q] !== undefined && fxSt.p[q] !== "";
    });
    return ks.length ? fxCell(fxSt.p[ks[ks.length - 1]]) : -1;
  }
  function place(P, n) {
    if (window.matchMedia && window.matchMedia("(max-width:820px)").matches) {
      P.classList.add("sheet");
      P.style.left = P.style.top = "";
      return;
    }
    P.classList.remove("sheet");
    var mw = mapwrap(),
      c = cells[n];
    if (!mw || !c || !c.g) return;
    var mr = mw.getBoundingClientRect(),
      cr = c.g.getBoundingClientRect(),
      w = P.offsetWidth || 240,
      h = P.offsetHeight || 120,
      x = cr.left + cr.width / 2 - mr.left - w / 2,
      y = cr.bottom - mr.top + 8;
    x = Math.max(6, Math.min(mr.width - w - 6, x));
    if (y + h > mr.height - 6) y = Math.max(6, cr.top - mr.top - h - 8);
    P.style.left = x + "px";
    P.style.top = y + "px";
  }
  var rf0 = renderFx;
  renderFx = function () {
    rf0.apply(this, arguments);
    if (busy) return;
    var P = menu(),
      X = document.getElementById("cd-fx");
    if (!P || !X) return;
    /* the card box is as tall as the hand it covers */
    if (X && !X.hidden) X.style.minHeight = X.classList.contains("fxcompact") ? "0" : (document.getElementById("handbar") || { offsetHeight: 0 }).offsetHeight + "px";
    var crd = X.querySelector(".crd");
    var unitCard = !!(fxSt && fxSt.ukind && fxSt.cands && fxSt.cands.length);
    if (!fxSt || !crd || (fxSt.pick && !unitCard)) {
      P.hidden = true;
      P.innerHTML = "";
      document.body.classList.remove("fxmenuon");
      return;
    }
    var n = anchorCell();
    /* a space was picked for the card (not only for a unit): the list shows just that space's units */
    var sn = pickedSpace();
    if (unitCard && fxSt.narrowAt === undefined && sn >= 0 && fxSt.cands.some(function (u) { return u.at === sn; })) {
      fxSt.narrowAt = sn;
      busy = true;
      try {
        renderFx();
      } finally {
        busy = false;
      }
      return renderFx();
    }
    /* only one space has eligible units: open straight away */
    if (unitCard && fxSt.narrowAt === undefined && !(fxSt.p[fxSt.ukind] !== undefined && fxSt.p[fxSt.ukind] !== "")) {
      var ats = {};
      fxSt.cands.forEach(function (u) {
        ats[u.at] = 1;
      });
      if (Object.keys(ats).length === 1) {
        busy = true;
        try {
          if (fxSt.pick === "usp") fxPickCell(+Object.keys(ats)[0]);
          else fxSt.narrowAt = +Object.keys(ats)[0];
        } finally {
          busy = false;
        }
        renderFx();
        return;
      }
    }
    var cd = cardById(fxSt.id),
      kept = Array.prototype.filter.call(crd.children, function (c, i) {
        return i === 0 || c.classList.contains("seals") || (cd && c.tagName === "DIV" && !c.className && c.textContent === cd.text) || c.classList.contains("seals");
      }),
      kids = Array.prototype.filter.call(crd.children, function (c) {
        return kept.indexOf(c) < 0 && !c.classList.contains("fxst");
      }),
      extra = kids.some(function (c) {
        return c.matches("select,input,.upwrap,.chb") || c.querySelector("select,input,.upwrap,.uprow,.chb");
      });
    if (!unitCard && !extra) {
      P.hidden = true;
      P.innerHTML = "";
      return;
    }
    if (n < 0 && !unitCard) {
      P.hidden = true;
      P.innerHTML = "";
      return;
    }
    P.innerHTML = "";
    kids.forEach(function (c) {
      P.appendChild(c);
    });
    var st = document.createElement("div");
    st.className = "hint fxst";
    st.textContent = n < 0 ? "Click a space with a unit." : "Choose in the box next to " + (cells[n] ? cells[n].name : "the space") + ".";
    crd.appendChild(st);
    var cb = document.createElement("button");
    cb.type = "button";
    cb.textContent = "Cancel";
    cb.addEventListener("click", fxCancel);
    crd.appendChild(cb);
    X.classList.add("fxcompact");
    document.body.classList.add("fxmenuon");
    var cf = document.getElementById("fxconf");
    if (cf) cf.hidden = true;
    P.hidden = n < 0;
    if (n >= 0) {
      P.classList.remove("sheet");
      place(P, n);
    }
  };
  /* click a space that has eligible units: open the popup for it */
  document.addEventListener("click", function (ev) {
    if (!fxSt || !fxSt.ukind || !fxSt.cands || fxSt.pick) return;
    var t = ev.target && ev.target.closest && ev.target.closest("[data-cell]");
    if (!t || ev.target.closest("[data-tok]")) return;
    var n = +t.getAttribute("data-cell");
    if (fxSt.cands.some(function (u) {
      return u.at === n;
    }) && fxSt.narrowAt !== n) {
      fxSt.narrowAt = n;
      renderFx();
    }
  });
  window.addEventListener("resize", function () {
    var P = document.getElementById("fxmenu");
    if (P && !P.hidden && fxSt) {
      var n = anchorCell();
      if (n >= 0) place(P, n);
    }
  });
})();
