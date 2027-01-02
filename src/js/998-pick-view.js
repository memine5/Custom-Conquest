/* ===== Playing a card: the new view (Request KY) =====
   While a card is played it hangs large over the side panel (#pkview; phones: in the dock under or beside the map) with what to do, its steps, its
   choices and Play / Cancel. The hand slides away, the map keeps its size and the camera shows the whole world. The steps, checks and refusals are the
   ones of 280 (renderFx0, its box #cd-fx is still built, but hidden): this module only moves the choices over and presses the same Confirm button.
   First click on a space marks it with a small Play / Next button (#pkgo), the second click on it does the same. Pointing at a space lights up everything
   the card would reach (pkArea, **a card that reaches more than its space needs a line there**) and says who is there.
   PK.hold = a space step that is answered but not left yet (Next), PK.last = the last space step answered. In the battle window everything is as before.
   Tests run without it (window.__NOPICK), lib.html(f, {pick: true}) turns it on. */
var PK = { on: false, el: null, card: null, cid: "", hold: "", last: "", vb: null, hov: -1, area: [], n: 0 };
/* spaces next to the picked one are reached too */
var PKNEAR = {
  "stone-demolish": 1,
  "stone-muster": 1,
  "spark-fireball": 1,
  "spark-wildfire": 1,
  "spark-blaze-of-glory": 1,
  "arcana-meteor-shower": 1,
  "arcana-shield": 1,
  "arcana-gravity-well": 1,
  "forge-war-standard": 0,
  "eclipse-solar-flare": function () {
    return ecV(acting) < 0;
  },
};
function pkOn() {
  return !!(fxSt && G && !window.__NOPICK && !ARN && !document.body.classList.contains("inarena"));
}
function pkSpaceKinds() {
  var S = specOf(fxSt.id);
  return S.filter(function (q) {
    return SPACEK.indexOf(q) >= 0 && !(q === "usp" && S.some(isUK));
  });
}
function pkSet(q) {
  var v = fxSt.p[q];
  return v !== undefined && v !== "" && !(typeof v === "object" && !Object.keys(v).length);
}
function pkOpts(kind) {
  try {
    return fxOpts(acting, kind, fxSt.id, fxSt.p).map(function (x) {
      return fxCell(x[0]);
    });
  } catch (e) {
    return [];
  }
}
/* everything the card would reach from space n in this step */
function pkArea(kind, n) {
  var id = fxSt.id,
    c = cells[n],
    L = [n],
    near = PKNEAR[id],
    r,
    P;
  if (!c) return [];
  if (kind === "sp_reg" || kind === "sl_reg" || kind === "sm_rg") {
    r = rgnOf(n);
    return r >= 0 ? regs[r].cells.slice() : L;
  }
  if (kind === "nb_cn") {
    nbGroups(acting).forEach(function (q) {
      if (q.cover.indexOf(n) >= 0) L = q.cover.slice();
    });
    return L;
  }
  if (kind === "bt_td" && pkSet("bt_us")) {
    P = scPath(fxCell(fxSt.p.bt_us), n);
    return P || L;
  }
  if (typeof near === "function") near = near();
  if (near && kind !== "st_to")
    c.nb.forEach(function (m) {
      if (!cells[m].dungeon) L.push(m);
    });
  return L;
}
/* who stands there, as far as this screen can see: [[colour, "5 Foot Soldiers, 1 Dragon"], ...], one line per kingdom */
function pkWho(L) {
  var on = {},
    O = {},
    ks = [];
  L.forEach(function (n) {
    on[n] = 1;
  });
  G.units.forEach(function (u) {
    if (!on[u.at] || u.dead || u.cd || fogged(u.at) || (!allied(u.owner, acting) && hidU(u))) return;
    var d = unitLook(u, acting),
      o = u.owner;
    if (!d) return;
    if (!O[o]) {
      O[o] = {};
      ks.push(o);
    }
    O[o][d.name] = (O[o][d.name] || 0) + 1;
  });
  return ks.map(function (o) {
    return [
      (F[o] && F[o].c) || "#b9ad9a",
      Object.keys(O[o])
        .map(function (m) {
          var n = O[o][m];
          return n + " " + m + (n > 1 ? (/(s|ch)$/.test(m) ? "es" : "s") : "");
        })
        .join(", "),
    ];
  });
}
/* ---- is there anything left to answer ---- */
function pkReady() {
  if (!fxSt || fxSt.pick || fxSt.chs || (fxSt.tl !== undefined && fxSt.tl !== null)) return false;
  var S = specOf(fxSt.id),
    P = fxSt.p;
  if (nextPick(S, P)) return false;
  if ((fxSt.ukinds || []).some(function (q) { return !pkSet(q); })) return false;
  return !S.some(function (q) {
    if (SPACEK.indexOf(q) >= 0 || MOBBOXK.indexOf(q) >= 0 || pkSet(q)) return false;
    var n = 0;
    try {
      n = fxOpts(acting, q, fxSt.id, P).length;
    } catch (e) {}
    return n > 1;
  });
}
function pkConfirmBtn() {
  var out = null;
  ["cd-fx", "fxmenu"].forEach(function (id) {
    var X = document.getElementById(id);
    if (X && !out)
      out = Array.prototype.filter.call(X.querySelectorAll("button"), function (b) {
        return b.textContent === "Confirm";
      })[0];
  });
  return out;
}
/* Play, or Next while another space has to be picked */
function pkGo() {
  if (!fxSt) return;
  if (PK.hold) {
    PK.hold = "";
    return renderFx();
  }
  var b = pkConfirmBtn();
  if (!b) return;
  /* the card flies out of the hand: it must be back in its place before the scene measures it */
  document.body.classList.add("pknow");
  b.click();
  setTimeout(function () {
    document.body.classList.remove("pknow");
  }, 60);
}
/* ---- clicks on the map ---- */
(function () {
  var p0 = fxPickCell;
  fxPickCell = function (n) {
    if (!pkOn()) return p0.apply(this, arguments);
    var q = PK.hold || (!fxSt.pick && PK.last) || "",
      was,
      r;
    if (q && pkSet(q)) {
      if (fxCell(fxSt.p[q]) === n) {
        if (PK.hold || pkReady()) pkGo();
        return true;
      }
      was = fxSt.pick;
      /* another space of the same step; a space that only fits the next step answers that one at once */
      if (pkOpts(q).indexOf(n) >= 0 || !was || pkOpts(was).indexOf(n) < 0) fxSt.pick = q;
      PK.hold = "";
    }
    q = fxSt.pick;
    if (!q) {
      if (!p0.apply(this, arguments) && fxSt) return true;
      return true;
    }
    r = p0.apply(this, arguments);
    if (!fxSt) return r;
    if (fxSt.err) {
      /* not possible: the answer from before stays */
      if (was !== undefined && pkSet(q)) {
        fxSt.pick = nextPick(specOf(fxSt.id), fxSt.p);
        if (fxSt.pick) PK.hold = q;
        renderFx();
      }
      return r;
    }
    if (pkSet(q)) {
      PK.last = q;
      if (fxSt.pick && fxSt.pick !== q && !fxSt.chs) PK.hold = q;
      renderFx();
    }
    return r;
  };
  /* the chosen unit clicked again = Play */
  var u0 = unitPickFromToken;
  unitPickFromToken = function (at, o, d) {
    if (pkOn() && fxSt.ukind && pkSet(fxSt.ukind) && pkReady()) {
      var u = unitById(fxSt.p[fxSt.ukind]);
      if (u && u.at === at && u.owner === o && unitLook(u, acting).id === d) {
        pkGo();
        return true;
      }
    }
    return u0.apply(this, arguments);
  };
})();
/* ---- the panel ---- */
function pkBtn(t, f, cl) {
  var b = mk("button", t, cl);
  b.type = "button";
  b.addEventListener("click", f);
  return b;
}
function pkMake() {
  var E = (PK.el = mk("section", null, ""));
  E.id = "pkview";
  E.setAttribute("aria-label", "Play a card");
  ["pkc", "pkt"].forEach(function (c) {
    E.appendChild((E[c] = mk("div", null, c)));
  });
  ["pks", "pkm", "pkb", "pke", "pkf"].forEach(function (c) {
    E.pkt.appendChild((E[c] = mk("div", null, c)));
  });
  E.pke.setAttribute("role", "alert");
  E.pkf.appendChild((E.go = pkBtn("Play", pkGo, "pri pkplay")));
  E.pkf.appendChild(pkBtn("Cancel", fxCancel, "pkno"));
  document.body.appendChild(E);
  var g = (PK.go = pkBtn("Play", pkGo, "pri"));
  g.id = "pkgo";
  g.hidden = true;
  document.querySelector(".mapwrap").appendChild(g);
}
/* the card itself, made once */
function pkCard() {
  var c = cardById(fxSt.id),
    dd = deckById(c.deck),
    d = mk("div", null, "hcard pkbig" + (fxSt.src === "ar" ? " arcs" : ""));
  d.dataset.deck = c.deck || "";
  d.appendChild(mk("b", c.name));
  d.appendChild(mk("span", (c.phase || "Any") + " phase" + (dd ? " · " + dd.name : ""), "hph"));
  d.appendChild(mk("span", cardBlurb(c.id, c.text), "ht"));
  PK.el.pkc.textContent = "";
  PK.el.pkc.appendChild(d);
  PK.cid = fxSt.id + "|" + fxSt.i;
  dcDressAll(PK.el.pkc);
}
function pkLabel(q) {
  return (FXLB[q] || q).replace(/ ?\(.*?\)/g, "");
}
/* a step whose choices are tiles */
function pkTile(q) {
  return !!q && SPACEK.indexOf(q) < 0 && !isUK(q) && !UNITK[q] && MOBBOXK.indexOf(q) < 0 && q !== "oa_fs" && q !== "usp";
}
/* the name of the choice that was made there */
function pkName(q) {
  var o = [];
  try {
    o = fxOpts(acting, q, fxSt.id, fxSt.p).filter(function (x) {
      return String(x[0]) === String(fxSt.p[q]);
    });
  } catch (e) {}
  return o.length ? String(o[0][1]) : "";
}
function pkSteps() {
  var S = specOf(fxSt.id).filter(function (q) {
      return !(q === "usp" && specOf(fxSt.id).some(isUK));
    }),
    cur = pkNow();
  PK.el.pks.textContent = "";
  PK.el.pks.hidden = S.length < 2 && !(pkTile(S[0]) && pkSet(S[0]));
  if (PK.el.pks.hidden) return;
  S.forEach(function (q, i) {
    var done = (pkSet(q) && q !== cur && MOBBOXK.indexOf(q) < 0) || (fxSt.p[q] === "" && OPTPK[q]),
      b = pkBtn((done ? "✓ " : i + 1 + " ") + ((done && pkTile(q) && pkName(q)) || pkLabel(q)), function () {
        PK.hold = "";
        if (SPACEK.indexOf(q) >= 0) {
          if (fxSt.p[q] === "") delete fxSt.p[q];
          fxSt.pick = q;
          PK.last = pkSet(q) ? q : PK.last;
        } else if (!isUK(q) && !UNITK[q] && MOBBOXK.indexOf(q) < 0) {
          fxSt.pick = null;
          fxSt.tl = q;
        }
        renderFx();
      }, "pkst" + (done ? " ok" : "") + (q === cur ? " on" : ""));
    b.disabled = !done && q !== cur;
    if (q === cur) b.setAttribute("aria-current", "step");
    PK.el.pks.appendChild(b);
  });
}
/* the step that is being answered */
function pkNow() {
  if (PK.hold) return PK.hold;
  if (fxSt.tl) return fxSt.tl;
  var S = specOf(fxSt.id),
    q;
  /* a choice that comes before the space, like the kind of star */
  if (fxSt.pick) {
    if (!PK.hold)
      q = S.slice(0, S.indexOf(fxSt.pick)).filter(function (x) {
        return pkTile(x) && !pkSet(x) && !OPTPK[x] && pkOpts(x).length > 1;
      })[0];
    return q || fxSt.pick;
  }
  q = S.filter(function (q) {
      return q !== "usp" && !pkSet(q) && !(fxSt.p[q] === "" && OPTPK[q]);
    })[0];
  return q || S.filter(function (q) { return MOBBOXK.indexOf(q) >= 0; })[0] || PK.last || "";
}
function pkSay(q) {
  var clk = mobOn() ? "Tap" : "Click";
  if (PK.hold) return cells[fxCell(fxSt.p[PK.hold])].name + ". " + clk + " it again or press Next.";
  if (fxSt.chs) return "Two groups are here. Which one?";
  if (q && q !== fxSt.pick && fxSt.pick && !PK.hold) return "Pick one here: " + pkLabel(q) + ".";
  if (fxSt.pick && !pkOpts(fxSt.pick).length) return "No space fits here. Go back a step or cancel.";
  if (fxSt.pick) return /^(space|region)$/i.test(pkLabel(fxSt.pick)) ? clk + " a " + pkLabel(fxSt.pick).toLowerCase() + "." : clk + " a space: " + pkLabel(fxSt.pick) + ".";
  if (pkReady()) {
    var n = pkAt();
    if (MOBBOXK.indexOf(q) >= 0) return "Choose how many, then press Play.";
    return (n >= 0 ? cells[n].name + ". " + clk + " it again or press Play." : "Ready to play.");
  }
  if (UNITK[q] || isUK(q)) return clk + " the unit on the map or in the list.";
  if (["pl", "bpl", "il_pl", "pa_pl"].indexOf(q) >= 0) return "Pick a player here or " + clk.toLowerCase() + " their land.";
  return "Pick one: " + pkLabel(q) + ".";
}
/* the space the small button stands at */
function pkAt() {
  var q = PK.hold || (fxSt.ukind && pkSet(fxSt.ukind) ? fxSt.ukind : "") || PK.last;
  if (!q || !pkSet(q)) return -1;
  if (UNITK[q] || isUK(q)) {
    var u = unitById(fxSt.p[q]);
    return u ? u.at : -1;
  }
  return fxCell(fxSt.p[q]);
}
/* the choices of 280, 740, 906 and 998-fx-tiles come over as they are; numbers get plus and minus */
function pkBody() {
  var B = PK.el.pkb,
    X = document.getElementById("cd-fx"),
    M = document.getElementById("fxmenu"),
    T = document.getElementById("fxtiles"),
    L = [];
  B.textContent = "";
  if (T) {
    T.classList.add("pkin");
    B.appendChild(T);
  }
  [M, X && X.querySelector(".crd")].forEach(function (P) {
    if (P) L = L.concat(Array.prototype.slice.call(P.children));
  });
  if (!PK.hold)
    L.forEach(function (e) {
      if (e.tagName === "LABEL" ? e.querySelector("input,.upwrap,.faithstep,select") : e.classList.contains("row") && fxSt.chs && !/Confirm/.test(e.textContent)) B.appendChild(e);
    });
  /* a step that may be left out */
  if (fxSt.pick && OPTPK[fxSt.pick] && !PK.hold)
    L.some(function (e) {
      var s = e.tagName === "LABEL" && /Picking/.test(e.textContent) && Array.prototype.filter.call(e.querySelectorAll("button"), function (b) { return b.textContent === "Skip"; })[0];
      if (s) B.appendChild(s);
      return s;
    });
  Array.prototype.forEach.call(B.querySelectorAll("input[type=number]"), function (i) {
    var w = mk("span", null, "pkn");
    i.parentNode.insertBefore(w, i);
    [-1, 1].forEach(function (s) {
      var b = pkBtn(s < 0 ? "−" : "+", function () {
        var v = (+i.value || 0) + s;
        if (i.min !== "") v = Math.max(+i.min, v);
        if (i.max !== "") v = Math.min(+i.max, v);
        i.value = v;
        i.dispatchEvent(new Event("input", { bubbles: true }));
      });
      b.setAttribute("aria-label", s < 0 ? "One less" : "One more");
      if (s < 0) w.appendChild(b);
      else {
        w.appendChild(i);
        w.appendChild(b);
      }
    });
  });
  if (M) M.hidden = true;
  B.hidden = !B.children.length;
}
/* over the side panel; without one at the left edge of the map. Phones: CSS puts it in the dock */
function pkPlace() {
  if (!PK.on || !PK.el || mobOn()) return;
  var s = document.querySelector(".side"),
    r = s && s.getBoundingClientRect(),
    m = document.querySelector(".mapwrap").getBoundingClientRect(),
    beside = r && r.width > 180 && r.height > 260 && r.left >= m.right - 4,
    st = PK.el.style;
  PK.el.classList.toggle("pkleft", !beside);
  st.left = (beside ? r.left : m.left) + "px";
  st.top = (beside ? r.top : m.top) + "px";
  st.width = (beside ? r.width : Math.min(300, m.width * 0.42)) + "px";
  st.height = (beside ? r.height : m.height) + "px";
}
function pkGoPlace() {
  var g = PK.go,
    n = PK.on && fxSt ? pkAt() : -1;
  if (!g) return;
  g.hidden = n < 0 || !cells[n] || !(PK.hold || pkReady());
  if (g.hidden) return;
  var m = g.parentNode.getBoundingClientRect(),
    r = cells[n].g.getBoundingClientRect(),
    w = g.offsetWidth || 70,
    h = g.offsetHeight || 32,
    y = r.bottom - m.top + 3;
  if (y + h > m.height - 4) y = r.top - m.top - h - 3;
  g.style.left = Math.max(4, Math.min(m.width - w - 4, r.left + r.width / 2 - m.left - w / 2)) + "px";
  g.style.top = Math.max(4, y) + "px";
}
/* ---- the map: what can be picked, what would be reached ---- */
function pkLand() {
  var q = PK.hold || fxSt.pick || (pkReady() || !fxSt.cands ? PK.last : "");
  if (q && SPACEK.indexOf(q) >= 0) fxHl(pkOpts(q));
  else if (fxSt.cands && fxSt.cands.length) fxHl(fxSt.cands.map(function (u) { return u.at; }));
  else fxHl(null);
  document.body.classList.toggle("fxpick", !!document.querySelector("#map .fxok"));
}
function pkPath(id, L, cl) {
  var g = document.getElementById(id),
    svg = document.getElementById("map"),
    on = {},
    ed = "";
  if (!L || !L.length || !svg) {
    if (g) g.remove();
    return;
  }
  if (!g || g.parentNode !== svg) {
    if (g) g.remove();
    g = el("g", { id: id, class: cl, "pointer-events": "none" });
    svg.insertBefore(g, document.getElementById("fxmarks"));
  }
  while (g.firstChild) g.removeChild(g.firstChild);
  L.forEach(function (n) {
    on[n] = 1;
  });
  /* one outline around touching spaces */
  (ML.on && ML.E ? ML.E : []).forEach(function (e) {
    if (!!on[e.c[0]] !== !!on[e.c[1]]) ed += "M" + e.a[0] + " " + e.a[1] + "L" + e.b[0] + " " + e.b[1];
  });
  var d = L.map(function (n) {
    return cells[n].d;
  }).join("");
  el("path", { d: d, class: "pkfill" }, g);
  el("path", { d: ed || d, class: "pkedge0" }, g);
  el("path", { d: ed || d, class: "pkedge" }, g);
}
function pkHover(n, ev) {
  var q = fxSt && (PK.hold || fxSt.pick || PK.last),
    T = document.getElementById("fxtip");
  if (!PK.on || n < 0 || !q || SPACEK.indexOf(q) < 0) {
    PK.hov = -1;
    pkPath("pkhov", null);
    if (T && PK.on) T.hidden = true;
    return;
  }
  var key = n + "|" + q + "|" + fxSt.id + "|" + JSON.stringify(fxSt.p);
  if (key !== PK.key || PK.hov < 0) {
    PK.key = key;
    PK.hov = n;
    PK.n++;
    var ok = pkOpts(q).indexOf(n) >= 0;
    PK.area = ok ? pkArea(q, n) : [];
    pkPath("pkhov", PK.area, "pkhov");
    if (!T) return;
    T.textContent = "";
    T.appendChild(mk("b", fogged(n) && !ok ? "Hidden space" : cells[n].name));
    if (!ok) T.appendChild(mk("div", fxWhyNot(q, fxSt.id, n)));
    else
      pkWho(PK.area).forEach(function (x) {
        var e = mk("div", x[1], "pkw");
        e.style.setProperty("--o", x[0]);
        T.appendChild(e);
      });
    T.classList.toggle("bad", !ok);
  }
  if (!T || !ev) return;
  var m = document.querySelector(".mapwrap").getBoundingClientRect();
  T.hidden = false;
  T.style.left = Math.max(4, Math.min(m.width - (T.offsetWidth || 160) - 4, ev.clientX - m.left + 14)) + "px";
  T.style.top = Math.max(4, Math.min(m.height - (T.offsetHeight || 40) - 4, ev.clientY - m.top + 16)) + "px";
}
/* ---- opening, closing ---- */
function pkStart() {
  PK.on = true;
  PK.hold = PK.last = PK.cid = "";
  if (!PK.el) pkMake();
  document.body.classList.add("pkon");
  PK.el.hidden = false;
  if (!mobOn() && CAM && CAM.vb && CAM.vb[2] < W * 0.98 && mobSpaceCard()) {
    PK.vb = CAM.vb.slice();
    zStop();
    camTo([0, 0, W, H], 350);
  }
}
function pkEnd() {
  PK.on = false;
  PK.hold = PK.last = PK.cid = "";
  document.body.classList.remove("pkon", "fxpick");
  if (PK.el) {
    PK.el.hidden = true;
    PK.el.pkc.textContent = PK.el.pkb.textContent = "";
  }
  if (PK.go) PK.go.hidden = true;
  pkPath("pkhov", null);
  pkPath("pkold", null);
  PK.hov = -1;
  var T = document.getElementById("fxtip");
  if (T) T.hidden = true;
  if (!fxSt) fxHl(null);
  if (PK.vb && G && UI && UI.screen === "game" && !document.body.classList.contains("inarena")) {
    zStop();
    camTo(zClamp(PK.vb), 350);
  }
  PK.vb = null;
}
function pkSync() {
  if (!pkOn()) {
    if (PK.on) pkEnd();
    return;
  }
  if (!PK.on) pkStart();
  if (PK.cid !== fxSt.id + "|" + fxSt.i) {
    PK.hold = PK.last = "";
    pkCard();
  }
  if (PK.hold && (!pkSet(PK.hold) || !fxSt.pick)) PK.hold = "";
  if (PK.last && !pkSet(PK.last)) PK.last = "";
  /* filled in by 998-auto-pick */
  if (!PK.last && !fxSt.pick)
    PK.last = pkSpaceKinds().filter(pkSet).pop() || "";
  var q = pkNow(),
    E = PK.el;
  /* the tiles of the step that is due open by themselves */
  if (!fxSt.tl && !PK.hold && pkTile(q) && !pkSet(q) && pkOpts(q).length > 1) {
    fxSt.tl = q;
    fxTileDraw();
  }
  pkSteps();
  pkBody();
  E.pkm.textContent = pkSay(q);
  E.pke.textContent = fxSt.err || "";
  E.pke.hidden = !fxSt.err;
  E.go.textContent = PK.go.textContent = PK.hold ? "Next" : "Play";
  E.go.disabled = !(PK.hold || pkReady());
  pkLand();
  pkPlace();
  pkGoPlace();
  if (!ML.on) pkPath("pkold", cells.map(function (c, n) { return c.g.classList.contains("fxok") ? n : -1; }).filter(function (n) { return n >= 0; }), "pkold");
}
(function () {
  var r0 = renderFx,
    deep = 0;
  renderFx = function () {
    var r;
    deep++;
    try {
      r = r0.apply(this, arguments);
    } finally {
      deep--;
    }
    /* renderFx calls itself while it fills things in: only the last one is shown */
    if (!deep)
      try {
        pkSync();
      } catch (e) {
        PK.err = e;
        console.error(e);
      }
    return r;
  };
  var d0 = render;
  render = function () {
    var r = d0.apply(this, arguments);
    if (PK.on || fxSt)
      try {
        /* a battle window opened or closed while a card is picked */
        if (pkOn() !== PK.on) fxSt ? renderFx() : pkEnd();
        else if (PK.on) {
          pkLand();
          pkGoPlace();
        }
      } catch (e) {
        PK.err = e;
      }
    return r;
  };
  var c0 = camSet;
  camSet = function () {
    var r = c0.apply(this, arguments);
    if (PK.on && PK.go && !PK.go.hidden) pkGoPlace();
    return r;
  };
  document.addEventListener("pointermove", function (ev) {
    if (!PK.on || ev.pointerType === "touch") return;
    var t = ev.target && ev.target.closest && ev.target.closest("#map [data-cell],#map [data-tok]"),
      n = -1;
    if (t) {
      n = t.hasAttribute("data-cell") ? +t.getAttribute("data-cell") : parseInt(t.getAttribute("data-tok"), 10);
      if (!(n >= 0)) n = -1;
    }
    pkHover(n, ev);
  });
  window.addEventListener("resize", function () {
    if (PK.on) {
      pkPlace();
      pkGoPlace();
    }
  });
})();
window.RealmPick = { st: PK, go: pkGo, area: pkArea, who: pkWho, ready: pkReady, near: PKNEAR, hover: pkHover, cell: function (n) { return fxPickCell(n); }, fx: function () { return fxSt; }, open: function (i, id, src) { return openFx(i, id, src); }, opts: pkOpts };
