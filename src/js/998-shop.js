/* ===== The picture shop (Request KQ) =====
   One list of pictures (shList) for two places: the Recruit card of the side panel (#buy units, #eliterow elites, #buildrow Castle and
   constructions) and the strip beside a castle (.shop in #ulistz, 998-unit-strip). In the strip a space with other units has two tabs, SH.tab.
   An entry: {k, kind: "u" unit, "e" elite, "c" Castle, "b" construction, d: def or construction, at: where it would go, price, off, why: short reason
   on the picture, long: the whole sentence, n: bought this phase, back: newest receipts first (998-buy-undo)}.
   shFill changes only pictures whose signature differs. A click buys (or starts picking a space), right-click or the minus takes back as many as
   1x 10x 100x says. Pictures: the figure of the map, the castle of the kingdom's style, or the round token. */
var SH = { tab: "r", at: -1, msg: "", mat: -2 };
function shCan() {
  return PH[G.ph] === "Recruit" || PH[G.ph] === "Setup";
}
/* can units be bought on this space right now? */
function shHere(n) {
  return !!(G && n >= 0 && cells[n] && isSeat(acting) && !isOff(acting) && UI && UI.screen === "game" && shCan() && !G.sandbox && !document.body.classList.contains("spec") && (ppAt(acting, n).length || (!cells[n].sea && !placeCheck(def("foot"), acting, n).err)));
}
/* where a unit would go: the chosen space, a sea space beside the chosen castle for ships, else the only castle */
function shSpot(d, n) {
  var k = acting,
    sp;
  if (n >= 0 && !placeCheck(d, k, n).err) return n;
  if (n >= 0 && hasKw(d, "seaborne") && ppAt(k, n).length) {
    sp = cells[n].nb.filter(function (w) { return cells[w].sea && !placeCheck(d, k, w).err; });
    if (sp.length) return sp[0];
  }
  sp = autoSpot(d.id, k);
  return sp >= 0 && !placeCheck(d, k, sp).err ? sp : n;
}
function shShort(d, n, err) {
  if (/corrupted/i.test(err)) return "Corrupted land";
  if (hasKw(d, "seaborne")) return cells[n].sea || ppAt(acting, n).length ? "No sea space here" : "";
  return ppAt(acting, n).length ? "Full this turn" : "";
}
/* n: the space the shop is about; here: only count what was bought there */
function shList(n, here) {
  var k = acting,
    can = shCan(),
    L = [],
    rc = buList(k),
    gold = G.gold[k],
    by = function (d, t) {
      return rc
        .filter(function (r) {
          return r.d === d && r.t === t && (!here || t === "b" || r.at === n || (cells[r.at].sea && cells[n].nb.indexOf(r.at) >= 0));
        })
        .reverse();
    };
  function add(kind, d, price, why, long, at, back, q) {
    L.push({ k: kind + d.id, kind: kind, d: d, price: price, off: !can || !!why, why: can ? why : "", long: long, at: at, n: back.length, back: back, q: q || 1 });
  }
  function money(p) {
    return gold < p ? p - gold + "g short" : "";
  }
  roster()
    .filter(function (d) { return d.cost > 0 && !d.elite && d.id !== "castle"; })
    .concat(
      /* only with an artifact; the one just bought stays, so that it can go back */
      roster()
        .filter(function (d) { return d.elite && ELBUY[d.id] && ((G.elites && G.art && G.art[k] > 0) || rc.some(function (r) { return r.d === d.id && r.t === "u"; })); })
        .sort(function (a, b) { return ELORD.indexOf(a.id) - ELORD.indexOf(b.id); }),
    )
    .forEach(function (d) {
      var p = priceFor(d, k),
        bq = can && BATCH > 1 && !d.elite ? batchQuote(d, k, BATCH) : null,
        ee = d.elite && can ? eliteBuyErr(d, k) : "",
        at = shSpot(d, n),
        pe = at >= 0 && can && !ee ? placeCheck(d, k, at).err : "",
        ws = ee ? (hasElite(k) ? "One elite at a time" : "Needs an artifact") : money(p) || (pe ? shShort(d, at, pe) : ""),
        wl = !can ? "Units can be bought in the Setup and Recruit phases." : ee || (gold < p ? F[k].name + " can\u2019t afford a " + d.name + "." : pe);
      if (bq && bq.n > 1) add("u", d, bq.gold, ws, wl, at, by(d.id, "u"), bq.n);
      else add(d.elite ? "e" : "u", d, p, ws, wl, at, by(d.id, "u"));
    });
  var cd = def("castle");
  if (cd) {
    var cp = priceFor(cd, k),
      cw = caWhy(k, cd, can, cp);
    add("c", cd, cp, !cw ? "" : money(cp) || (G.castleBought[k] >= 1 ? "None left to buy" : ""), cw, -1, by("castle", "u"));
  }
  if (bldStone(k)) {
    var has = !!(G.fx && G.fx.build && G.fx.build[k]),
      rec = PH[G.ph] === "Recruit";
    BLDKEYS.forEach(function (t) {
      var T = BLDT[t],
        c = bldCost(k, t),
        w = !has ? "Needs Master Builder" : !rec ? "Recruit phase only" : money(c);
      add("b", { id: t, name: T.n, icon: T.i }, c, w, !has ? "Play Master Builder to build." : !rec ? "You can build only in the Recruit phase." : w ? F[k].name + " can\u2019t afford a " + T.n + "." : "", -1, by(t, "b"));
    });
  }
  return L;
}
/* ---------- the picture ---------- */
function shFig(q) {
  var k = acting;
  if (!enhanced()) return null;
  if (q.kind === "c" || q.d.id === "citadel") return { id: q.d.id, sh: "ram", st: clStyle(k), col: clCol(k), z: 1, big: true };
  return q.kind === "b" ? null : figOf({ id: 0, def: q.d.id, owner: k, at: -1, hp: q.d.hp }, k, q.d.id);
}
function shPic(q, f) {
  var s;
  if (f) {
    s = mk("img", null, "uspic");
    s.alt = "";
    s.draggable = false;
    s.src = clPic(figKey(f), figBox(f), function () { return figArt(f); }).url;
    return s;
  }
  s = mk("span", q.kind === "b" ? q.d.icon : icon({ def: q.d.id }), "uspic " + (q.kind === "b" ? "shbd" : "ustk"));
  if (q.kind !== "b") {
    s.style.background = F[acting].c;
    if (q.kind === "e") s.style.borderColor = "#ffc928";
  }
  return s;
}
function shTile(q, f, box) {
  var w = mk("div", null, "shw"),
    b = mk("button", null, "sht"),
    m;
  b.type = "button";
  b.appendChild(shPic(q, f));
  m = mk("span", null, "shl");
  if (q.d.hp > 1) m.appendChild(mk("span", "\u2665" + q.d.hp, "shh"));
  m.appendChild(mk("span", "", "shc"));
  b.appendChild(m);
  var nm = q.d.name.replace(/^The /, ""),
    lw = Math.max.apply(null, nm.split(" ").map(function (x) { return x.length; }));
  b.appendChild(mk("span", nm, "shn" + (lw > 11 ? " shn2" : lw > 9 ? " shn1" : "")));
  b.appendChild(mk("span", "", "shp"));
  b.appendChild(mk("span", "", "shy"));
  w.appendChild(b);
  w.__b = b;
  tipOn(b, function () {
    hideTip();
    var q = w.__q,
      o = q.kind === "b" ? bldTipDef(q.d.id, bldCost(acting, q.d.id)) : uTipBuy(q.d);
    return q.long && q.off ? Object.assign({}, o, { now: q.long }) : o;
  });
  b.addEventListener("click", function () {
    hideTip();
    shBuy(w.__q, box.__at);
  });
  b.addEventListener("contextmenu", function (e) {
    e.preventDefault();
    if (e.pointerType === "touch" || mobOn()) return;
    hideTip();
    shBack(w.__q, box.__at);
  });
  m = mk("button", "\u2212", "shm");
  m.type = "button";
  m.addEventListener("click", function () {
    shBack(w.__q, box.__at);
  });
  w.__m = m;
  return w;
}
/* n: the space this box is about (-2 = the side panel) */
function shFill(box, L, n) {
  var T = (box.__T = box.__T || {}),
    keep = {},
    prev = null;
  box.__at = n;
  L.forEach(function (q) {
    var w = T[q.k],
      f = shFig(q),
      on = q.kind === "c" ? CASPK : q.kind === "b" && BLD.t === q.d.id,
      look = (f ? figKey(f) : "t" + F[acting].c) + q.d.name + q.d.hp,
      sig = [look, q.price, q.off, q.why, q.n, q.q, on, q.back.length && q.back[0].w].join("|");
    if (!w || w.__look !== look) {
      if (w) w.remove();
      w = T[q.k] = shTile(q, f, box);
      w.__look = look;
    }
    keep[q.k] = 1;
    w.__q = q;
    if (w.__sig !== sig) {
      w.__sig = sig;
      var b = w.__b,
        el = q.kind === "e",
        fr = (q.q > 1 ? "\u00d7" + q.q + " " : "") + (q.price ? q.price + "g" : "free") + (el ? " + \u2728" : "");
      b.className = "sht sh" + q.kind + (q.off ? " dis" : on ? " on" : "");
      b.setAttribute("aria-disabled", String(q.off));
      usText(b.querySelector(".shp"), fr);
      usText(b.querySelector(".shy"), q.why);
      usText(b.querySelector(".shc"), q.n ? "\u00d7" + q.n : "");
      b.setAttribute("aria-label", q.d.name + ", " + fr + (q.n ? ", " + q.n + " bought" : "") + (q.why ? ", " + q.why : ""));
      if (q.n) {
        if (!w.__m.parentNode) w.appendChild(w.__m);
        var can = q.back.some(function (r) { return !r.w; });
        w.__m.className = "shm" + (can ? "" : " dis");
        w.__m.setAttribute("aria-disabled", String(!can));
        w.__m.title = can ? "Take back " + (BATCH > 1 && q.n > 1 ? "up to " + BATCH : "one") : q.back[0].w;
        w.__m.setAttribute("aria-label", "Take back " + q.d.name);
      } else w.__m.remove();
    }
    if (w.parentNode !== box || w.previousSibling !== prev) box.insertBefore(w, prev ? prev.nextSibling : box.firstChild);
    prev = w;
  });
  Object.keys(T).forEach(function (k) {
    if (keep[k]) return;
    T[k].remove();
    delete T[k];
  });
  while (prev ? prev.nextSibling : box.firstChild) (prev ? prev.nextSibling : box.firstChild).remove();
}
function shSay(t, n) {
  SH.msg = t || "";
  SH.mat = n;
  bmsg = SH.msg;
}
function shBuy(q, n) {
  if (q.off || (q.kind === "u" && q.long)) {
    if (q.kind === "c") {
      CASPK = false;
      caSay(q.long);
    }
    if (q.kind === "c") shSay("", n), (SH.msg = q.long);
    else shSay(q.long, n);
    render();
    return;
  }
  shSay("", n);
  if (q.kind === "b" || q.kind === "c") {
    if (q.kind === "b") {
      bldPick(q.d.id);
      SH.msg = bmsg;
    } else {
      caSay("");
      /* the chosen space, unless a castle stands there already */
      if (n === -2 && sel >= 0 && !placeCheck(q.d, acting, sel).err && !castlesOf(acting).some(function (u) { return u.at === sel; })) return buy("castle");
      CASPK = !CASPK;
      render();
    }
    if ((CASPK || BLD.t) && document.body.classList.contains("mobrec")) mobRecruit(false);
    return;
  }
  var at = q.at,
    err;
  if (at < 0) {
    shSay("Select a space to place the unit on.", n);
    render();
    return;
  }
  err = perform(BATCH > 1 && q.kind === "u" ? { a: "buyN", def: q.d.id, at: at, n: BATCH } : { a: "buy", def: q.d.id, at: at });
  if (err) {
    shSay(err, n);
    render();
  }
}
function shBack(q, n) {
  var ok = q.back.filter(function (r) { return !r.w; }).slice(0, BATCH),
    err;
  if (!q.n) return;
  err = ok.length ? perform({ a: "unbuy", r: ok.map(function (r) { return r.id; }) }) : q.back[0].w + ", so it can\u2019t be taken back.";
  shSay(err, n);
  if (err) render();
}
/* ---------- the side panel ---------- */
function shRow(id, on, after) {
  var e = document.getElementById(id);
  if (!on) {
    if (e) e.remove();
    return after;
  }
  if (!e) {
    e = mk("div", null, "pick shg shline");
    e.id = id;
  }
  if (after.nextSibling !== e) after.parentNode.insertBefore(e, after.nextSibling);
  return e;
}
function shPanel() {
  var B = document.getElementById("buy"),
    bx = document.getElementById("buybox");
  if (!B || !G) return;
  /* closed and out of sight: nothing to keep in step (it is filled when it opens) */
  if (!bx.__sh) {
    bx.__sh = 1;
    bx.addEventListener("toggle", function () {
      if (bx.open && G && acting !== CRS) shPanel();
    });
  }
  var L = shList(sel, false),
    of = function (s) { return L.filter(function (q) { return s.indexOf(q.kind) >= 0; }); },
    a = of("e"),
    e;
  B.classList.add("shg");
  shFill(B, of("u"), -2);
  e = shRow("eliterow", a.length, B);
  if (a.length) shFill(e, a, -2);
  e = shRow("buildrow", true, e);
  shFill(e, of("cb"), -2);
  var t = CASPK || CAMSG ? CAMSG || "Click a land space you own to place the Castle. Esc cancels." : BLD.t ? shPickTxt() + " Esc cancels." : "",
    h = document.getElementById("buildrow-h");
  if (!t) {
    if (h) h.remove();
  } else {
    if (!h) {
      h = mk("p", "", "hint");
      h.id = "buildrow-h";
    }
    usText(h, t);
    if (e.nextSibling !== h) e.parentNode.insertBefore(h, e.nextSibling);
  }
}
function shPickTxt() {
  if (CASPK) return "Click a land space you own to place the Castle.";
  var c = bldCost(acting, BLD.t);
  return "Click a glowing space to build a " + BLDT[BLD.t].n + (c ? " for " + c + "g" : " for free") + ".";
}
/* ---------- the strip ---------- */
function shOpen() {
  return SH.tab === "r" && shHere(sel);
}
function shMake(B) {
  var S = (B.shop = mk("div", null, "shop")),
    h = mk("div", null, "shhd");
  B.tabs = mk("div", null, "shtabs");
  B.tabs.setAttribute("role", "tablist");
  ["Recruit", "Units"].forEach(function (t, i) {
    var b = mk("button", t);
    b.type = "button";
    b.setAttribute("role", "tab");
    b.addEventListener("click", function () {
      SH.tab = i ? "u" : "r";
      US.sz = "";
      US.side = "";
      renderUnits();
    });
    B.tabs.appendChild(b);
  });
  B.gold = mk("span", "", "shgold");
  B.bat = mk("span");
  h.appendChild(B.tabs);
  h.appendChild(B.gold);
  h.appendChild(B.bat);
  S.appendChild(h);
  B.g = ["u", "e", "cb"].map(function (k, i) {
    var g = mk("div", null, "shg" + (i ? " shline" : ""));
    S.appendChild(g);
    return g;
  });
  B.say = mk("p", "", "shsay");
  B.say.setAttribute("aria-live", "polite");
  S.appendChild(B.say);
  B.L.insertBefore(S, B.L.firstChild);
}
(function () {
  var u0 = _renderUnits,
    b0 = renderBuy,
    p0 = positionPop,
    s0 = select,
    r0 = render;
  _renderUnits = function () {
    var n = sel;
    if (n !== SH.at) {
      SH.at = n;
      SH.tab = "r";
    }
    var on = upOpen && shHere(n),
      r = u0.apply(this, arguments),
      B = US.el;
    if (!B) return r;
    if (!on) {
      if (B.shop) usShow(B.shop, false);
      return r;
    }
    if (!B.shop || !B.shop.isConnected) shMake(B);
    var other = G.units.some(function (u) { return u.at === n && !u.dead && !hidU(u) && !isCastle(u); }) || spaceFx(n).length > 0,
      rec = SH.tab === "r" || !other;
    usShow(B.shop, true);
    usShow(B.tabs, other);
    B.tabs.firstChild.classList.toggle("on", rec);
    B.tabs.lastChild.classList.toggle("on", !rec);
    B.tabs.firstChild.setAttribute("aria-selected", String(rec));
    B.tabs.lastChild.setAttribute("aria-selected", String(!rec));
    usShow(B.gold, rec);
    usShow(B.bat, rec);
    usShow(B.x, rec || B.low.hidden);
    B.g.forEach(function (g) { usShow(g, rec); });
    if (!rec) {
      usShow(B.say, false);
      return r;
    }
    [B.tl, B.low, B.oth, B.spr].forEach(function (e) { usShow(e, false); });
    usText(B.gold, "\ud83e\ude99 " + G.gold[acting] + "g" + (G.art && G.art[acting] ? " \u00b7 \u2728 " + G.art[acting] : ""));
    if (B.bat.__k !== BATCH) {
      B.bat.__k = BATCH;
      B.bat.innerHTML = "";
      B.bat.appendChild(batchCtl());
    }
    var L = shList(n, true);
    ["u", "e", "cb"].forEach(function (s, i) {
      var Q = L.filter(function (q) { return s.indexOf(q.kind) >= 0; });
      shFill(B.g[i], Q, n);
      usShow(B.g[i], Q.length > 0);
    });
    usText(B.say, SH.mat === n ? SH.msg : "");
    usShow(B.say, !!B.say.textContent);
    return r;
  };
  renderBuy = function () {
    if (acting === CRS) return;
    var r = b0.apply(this, arguments);
    shPanel();
    return r;
  };
  /* while a space for a Castle or a construction is picked, the map is free */
  positionPop = function () {
    var o = upOpen;
    if (CASPK || BLD.t) upOpen = false;
    try {
      return p0.apply(this, arguments);
    } finally {
      upOpen = o;
    }
  };
  select = function (n) {
    if (n !== sel) SH.msg = "";
    return s0.apply(this, arguments);
  };
  render = function () {
    var r = r0.apply(this, arguments),
      b = document.getElementById("shpick"),
      on = G && (CASPK || BLD.t) && !fxSt;
    if (!on) {
      if (b) b.remove();
      return r;
    }
    if (!b) {
      b = mk("div");
      b.id = "shpick";
      b.appendChild(mk("span"));
      var x = mk("button", "Cancel");
      x.type = "button";
      x.addEventListener("click", function () {
        CASPK = false;
        caSay("");
        bldOff();
        render();
      });
      b.appendChild(x);
      document.querySelector(".mapwrap").appendChild(b);
    }
    usText(b.firstChild, (CASPK && CAMSG) || shPickTxt());
    return r;
  };
})();
window.RealmShop = { st: SH, list: shList, here: shHere };
