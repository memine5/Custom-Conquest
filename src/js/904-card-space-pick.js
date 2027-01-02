/* ===== Picking spaces for cards: map picks for groups, banner, dim/pulse, reasons, confirm popup at the space ===== */
/* Banish and Misdirection now pick their group by clicking its space, like every other card */
SPACEK.push("il_bg", "il_eg");
var FXTIPAT = -1;
(function () {
  var w0 = fxWhyNot;
  fxWhyNot = function (kind, id, n) {
    var c = cells[n],
      me = acting;
    if (!c) return w0(kind, id, n);
    var foot = def("foot").name + " units";
    if (kind === "sat") return c.sea ? "You can’t pick this space for this card." : "Choice: a sea space.";
    if (c.dungeon && ["anyat", "at", "mya", "tha", "own", "eat", "zat", "uat", "tat"].indexOf(kind) < 0)
      return "A dungeon can’t be chosen for this card.";
    if (c.dungeon) return "A dungeon can’t be chosen for this card.";
    if (kind === "at") return "You have no " + foot + " on this space.";
    if (kind === "bat" || kind === "bbat") return "There is no battle here that you are in.";
    if (kind === "to") return "Choice: one of your castles.";
    if (kind === "mya" || kind === "rv1") return "Choice: an empty space you control.";
    if (kind === "tha" || kind === "rv2") return "Choice: an empty space controlled by another player.";
    if (kind === "own" || kind === "st_own") return "You don’t control this space.";
    if (kind === "st_cas") return "Choice: one of your castles or Fortifications.";
    if (kind === "tat") return "A trap can’t be placed here.";
    if (kind === "il_bg") return "There is no group here that you can see.";
    if (kind === "il_eg") return "There is no enemy group in a battle here.";
    if (kind === "il_grp" || kind === "st_grp" || kind === "fo_grp" || kind === "gat" || kind === "rat" || kind === "sto" || kind === "s_grp")
      return "You have no group here that this card can use.";
    if (kind === "eat" || kind === "eat2" || kind === "uat") return "There is no enemy group here that this card can target.";
    if (kind === "fo_dun" || kind === "dun") return "Choice: a dungeon.";
    if (kind === "usp") return "No unit that this card can use is here.";
    return w0(kind, id, n);
  };
  function mapwrap() {
    return document.querySelector(".mapwrap");
  }
  function ensure(id, cls) {
    var e = document.getElementById(id);
    if (!e) {
      var mw = mapwrap();
      if (!mw) return null;
      e = document.createElement("div");
      e.id = id;
      if (cls) e.className = cls;
      e.hidden = true;
      mw.appendChild(e);
    }
    return e;
  }
  function pickedKinds() {
    if (!fxSt) return [];
    return specOf(fxSt.id).filter(function (q) {
      return SPACEK.indexOf(q) >= 0 && fxSt.p[q] !== undefined && fxSt.p[q] !== "";
    });
  }
  function spaceKinds() {
    return specOf(fxSt.id).filter(function (q) {
      return SPACEK.indexOf(q) >= 0 && !(q === "usp" && specOf(fxSt.id).some(isUK));
    });
  }
  function btn(txt, fn, cls) {
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = txt;
    if (cls) b.className = cls;
    b.addEventListener("click", fn);
    return b;
  }
  function boxConfirm() {
    var X = document.getElementById("cd-fx"),
      rows = X ? X.querySelectorAll(".crd .row") : [];
    return rows.length ? rows[rows.length - 1].querySelector("button") : null;
  }
  function markers() {
    var m = document.getElementById("fxmarks"),
      svg = document.getElementById("map");
    if (m) m.remove();
    if (!svg || !fxSt) return;
    var ks = pickedKinds();
    if (!ks.length) return;
    m = el("g", { id: "fxmarks", "pointer-events": "none" }, svg);
    ks.forEach(function (q, i) {
      var n = fxCell(fxSt.p[q]),
        c = cells[n];
      if (!c) return;
      el("circle", { cx: c.p[0], cy: c.p[1], r: 11, fill: "#ffd877", stroke: "#2a1d08", "stroke-width": 2 }, m);
      var t = el("text", { x: c.p[0], y: c.p[1] + 4, "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: "#2a1d08" }, m);
      t.textContent = String(i + 1);
    });
  }
  function banner() {
    var B = ensure("fxbanner");
    if (!B) return;
    if (!fxSt || !fxSt.pick || pkOn()) {
      B.hidden = true;
      return;
    }
    var ks = spaceKinds(),
      i = Math.max(0, ks.indexOf(fxSt.pick)),
      cd = cardById(fxSt.id);
    B.innerHTML = "";
    var t = document.createElement("span");
    t.textContent =
      "Pick a space for " + (cd ? cd.name : "this card") + (ks.length > 1 ? " (step " + (i + 1) + " of " + ks.length + ")" : "") + ". Esc cancels.";
    B.appendChild(t);
    B.appendChild(btn("Cancel", fxCancel));
    B.hidden = false;
  }
  function confirmPop() {
    var P = ensure("fxconf", "fxconf");
    if (!P) return;
    var ks = pickedKinds(),
      anchor = ks.length ? fxCell(fxSt.p[ks[ks.length - 1]]) : -1;
    if (!fxSt || pkOn() || fxSt.pick || anchor < 0 || !cells[anchor] || !cells[anchor].g || fxSt.chs) {
      P.hidden = true;
      return;
    }
    var cd = cardById(fxSt.id);
    P.innerHTML = "";
    var h = document.createElement("div");
    h.className = "fxch";
    h.textContent = "Play " + (cd ? cd.name : "this card") + " on " + cells[anchor].name + "?";
    P.appendChild(h);
    if (fxSt.err) {
      var er = document.createElement("div");
      er.className = "hint";
      er.textContent = fxSt.err;
      P.appendChild(er);
    }
    var r = document.createElement("div");
    r.className = "fxcr";
    r.appendChild(
      btn(
        "Confirm",
        function () {
          var b = boxConfirm();
          if (b) b.click();
        },
        "pri",
      ),
    );
    r.appendChild(btn("Cancel", fxCancel));
    P.appendChild(r);
    P.hidden = false;
    var mw = mapwrap(),
      mr = mw.getBoundingClientRect(),
      cr = cells[anchor].g.getBoundingClientRect(),
      w = P.offsetWidth || 200,
      x = cr.left + cr.width / 2 - mr.left - w / 2,
      y = cr.bottom - mr.top + 6;
    x = Math.max(6, Math.min(mr.width - w - 6, x));
    if (y + (P.offsetHeight || 80) > mr.height - 6) y = Math.max(6, cr.top - mr.top - (P.offsetHeight || 80) - 6);
    P.style.left = x + "px";
    P.style.top = y + "px";
  }
  function tip(n, ev) {
    var T = ensure("fxtip", "fxtip");
    if (!T) return;
    if (!fxSt || !fxSt.pick || n < 0 || !cells[n]) {
      T.hidden = true;
      FXTIPAT = -1;
      return;
    }
    if (n !== FXTIPAT) {
      FXTIPAT = n;
      var ok = fxOpts(acting, fxSt.pick, fxSt.id, fxSt.p).some(function (x) {
        return fxCell(x[0]) === n;
      });
      T.textContent = cells[n].name + (ok ? " — click to pick." : " — " + fxWhyNot(fxSt.pick, fxSt.id, n));
      T.classList.toggle("bad", !ok);
    }
    var mr = mapwrap().getBoundingClientRect();
    T.hidden = false;
    T.style.left = Math.max(4, Math.min(mr.width - (T.offsetWidth || 160) - 4, ev.clientX - mr.left + 12)) + "px";
    T.style.top = Math.max(4, ev.clientY - mr.top + 14) + "px";
  }
  var rf0 = renderFx;
  renderFx = function () {
    rf0.apply(this, arguments);
    var X = document.getElementById("cd-fx"),
      picking = !!(fxSt && fxSt.pick);
    document.body.classList.toggle("fxpick", picking);
    if (X) X.classList.toggle("fxcompact", !!fxSt && (picking || pickedKinds().length > 0));
    try {
      markers();
      banner();
      confirmPop();
      if (!picking && !pkOn()) tip(-1);
    } catch (e) {}
  };
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" || !fxSt) return;
    var a = document.activeElement;
    if (a && (a.tagName === "SELECT" || a.tagName === "INPUT" || a.tagName === "TEXTAREA")) return;
    fxCancel();
  });
  document.addEventListener("pointermove", function (ev) {
    if (!fxSt || !fxSt.pick || pkOn()) return;
    var t = ev.target && ev.target.closest && ev.target.closest("[data-cell]");
    tip(t ? +t.getAttribute("data-cell") : -1, ev);
  });
  window.RealmCardPick = {
    why: function (k, i, n) {
      return fxWhyNot(k, i, n);
    },
    cancel: function () {
      return fxCancel();
    },
  };
})();
