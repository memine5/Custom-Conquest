/* ===== Signs of new card effects that stay (Request KJ) =====
   While a card keeps working on a group or a construction, the sign its scene ended with stays there as a still picture: ice on the feet, stakes, a red
   eye, a flame. CSSIGN[cid] = {s: the space of the sample map it is drawn in, L(put)} calls put(space, owner of the card, owner of the units, version) for every
   place this screen may know. The pictures lie in the layer #cssigns over the tokens; each is painted once (three per frame) and only again when the
   stacks in its space change. big = a bigger picture (a number: half its width), per = each stack gets the sign of one figure of the scene, low = it lies under the figures (layer #cssigns0). What lies on the ground itself (fire, smoke, walls, vines, traps) is drawn by 998-map-things. */
var CSSG = { sig: {}, want: {}, q: [], made: 0, on: 0, c: null },
  CSSMAX = 40,
  CSSIGN = {},
  CSSL = null;
(function () {
  function units(ok, put, of) {
    G.units.forEach(function (u) {
      if (u.dead || u.cd || isCastle(u) || fogged(u.at) || hidU(u) || (cells[u.at] && cells[u.at].dungeon)) return;
      var k = ok(u);
      if (k) put(u.at, of ? of(u) : k, u.owner);
    });
  }
  function seats(key, fn) {
    seatKs().forEach(function (k) {
      if (stOn(key, k)) fn(k);
    });
  }
  /* on the units of the player who has this effect */
  function mine(key, ok) {
    return function (put) {
      units(function (u) {
        return !noSeat(u.owner) && stOn(key, u.owner) && (!ok || ok(u)) ? u.owner : 0;
      }, put);
    };
  }
  function castles(key) {
    return function (put) {
      seats(key, function (k) {
        G.units.forEach(function (u) {
          if (!u.dead && !u.cd && u.owner === k && isCastle(u) && !fogged(u.at)) put(u.at, k, k);
        });
      });
    };
  }
  /* an enemy of these units, for the colours */
  function other(u) {
    return (
      seatKs().filter(function (k) {
        return foe(k, u.owner);
      })[0] || u.owner
    );
  }
  function status(n, ch) {
    return function (put) {
      units(
        function (u) {
          var e = getSt(u, n);
          return e && !e.ec && !!e.ch === !!ch;
        },
        put,
        other,
      );
    };
  }
  function smoky(u) {
    return smkMine(u.owner, u.at);
  }
  /* for the signs in 998-card-scene-rows.js */
  CSSL = { units: units, seats: seats, mine: mine, castles: castles, other: other, status: status };
  CSSIGN["sleet-frozen-gaze"] = { low: 1, per: 1, s: 25, L: status("Frozen") };
  /* the same status, but held by burning chains */
  CSSIGN["spark-ember-trap"] = { s: 26, L: status("Frozen", 1) };
  CSSIGN["sleet-delirium"] = { per: 1, s: 28, L: status("Delirious") };
  CSSIGN["sleet-spreading-madness"] = { per: 1, s: 25,
    L: function (put) {
      (G.battles || []).forEach(function (b) {
        if (b.mad && !b.done)
          units(function (u) {
            return (
              u.at === b.at &&
              +Object.keys(b.mad).filter(function (k) {
                return b.mad[k] && foe(+k, u.owner);
              })[0]
            );
          }, put);
      });
    },
  };
  CSSIGN["stone-trench-line"] = { low: 1, s: 14, L: castles("trench") };
  CSSIGN["stone-reinforced-walls"] = { low: 1, s: 13, L: castles("walls") };
  CSSIGN["stone-razorwire"] = { low: 1, s: 14, L: castles("razor") };
  CSSIGN["stone-unyielding"] = { per: 1, s: 26,
    L: mine("immov", function (u) {
      return ctl(u.owner);
    }),
  };
  CSSIGN["stone-dig-in"] = { per: 1, s: 6, L: mine("dig") };
  CSSIGN["stone-boiling-oil"] = { per: 1, ok: function (n, t) { return /^(siege|juggernaut)$/.test(t.d); }, s: 39,
    L: function (put) {
      seats("oil", function (k) {
        units(function (u) {
          return baseId(u) === "siege" && foe(k, u.owner) ? k : 0;
        }, put);
      });
    },
  };
  CSSIGN["stone-entrench"] = { low: 1, s: 26,
    L: function (put) {
      units(function (u) {
        return u.entr !== undefined && !(u.mv && u.mv.s > u.entr) ? u.owner : 0;
      }, put);
    },
  };
  CSSIGN["smoke-shadow-walk"] = { per: 1, s: 14, L: mine("swk", smoky) };
  CSSIGN["smoke-cloak-of-shadows"] = { per: 1, al: 0.55, s: 14, L: mine("cls", smoky) };
  CSSIGN["smoke-vanish"] = { per: 1, s: 14,
    L: function (put) {
      units(function (u) {
        return u.hid && u.vnT === G.turn ? u.owner : 0;
      }, put);
    },
  };
  CSSIGN["smoke-smoke-bomb"] = {
    s: 26,
    L: function (put) {
      var s = (G.fx && G.fx.smoke) || {};
      Object.keys(s).forEach(function (n) {
        if (s[n].bomb !== undefined && !s[n].spd && !fogged(+n)) put(+n, s[n].o, s[n].o);
      });
    },
  };
  CSSIGN["spark-rising-heat"] = { per: 1, ok: function (n, t) { return t.d === "storm" || t.d === "maelstrom"; }, s: 14,
    L: mine("rheat", function (u) {
      return kw(u, "storm surge");
    }),
  };
  CSSIGN["spark-blaze-of-glory"] = { per: 1, ok: function (n, t) { return t.d === "wizard"; }, s: 14,
    L: function (put) {
      units(function (u) {
        return hasSt(u, "Primed") ? u.owner : 0;
      }, put);
    },
  };
})();
/* a scene that shows this sign itself right now */
function csSignBusy(cid, n) {
  return CS.run.some(function (W) {
    if (CSSIGN[cid].wait && W.fx.cid === cid) return true;
    return (
      (W.fx.cid === cid || (CSSIGN[cid].by || []).indexOf(W.fx.cid) >= 0) &&
      !W.X.ar &&
      W.L.some(function (p) {
        return Object.keys(p.m).some(function (s) {
          return p.m[s] === n;
        });
      })
    );
  });
}
function csSignLayer(low) {
  var id = low ? "cssigns0" : "cssigns",
    g = document.getElementById(id),
    next = low ? tokG : tokG.nextSibling;
  if (!g) g = el("g", { id: id, "pointer-events": "none" });
  if (g.parentNode !== tokG.parentNode || (low ? g.nextSibling !== tokG : tokG.nextSibling !== g)) tokG.parentNode.insertBefore(g, next === g ? null : next);
  return g;
}
function csSignsOff() {
  ["cssigns", "cssigns0"].forEach(function (id) {
    var g = document.getElementById(id);
    if (g) g.remove();
  });
  CSSG.sig = {};
}
function csSigns() {
  var on = csCan() && tokG && tokG.parentNode && !(UI && UI.screen !== "game"),
    want = {},
    N = 0;
  if (on)
    Object.keys(CSSIGN).forEach(function (cid) {
      var D = CSSIGN[cid];
      D.L(function (n, k, o, v) {
        var key = cid + ":" + n + ":" + o + (v ? ":" + v : "");
        if (want[key] || N >= CSSMAX || csSignBusy(cid, n)) return;
        want[key] = { cid: cid, n: n, k: k, o: o, s: D.s, v: v || 0 };
        N++;
      });
    });
  CSSG.want = want;
  if (!N) return csSignsOff();
  if (CSSG.c !== cells) csSignsOff();
  CSSG.c = cells;
  csSignLayer(0);
  csSignLayer(1);
  var T = {};
  Object.keys(CSSG.sig).forEach(function (k) {
    if (want[k]) return;
    if (CSSG.sig[k].g) CSSG.sig[k].g.remove();
    delete CSSG.sig[k];
  });
  Object.keys(want).forEach(function (k) {
    var w = want[k],
      t = (T[w.n] =
        T[w.n] ||
        csToks(w.n)
          .map(function (t) {
            return [t.key, Math.round(t.x), Math.round(t.y), t.f && t.f.id].join();
          })
          .join(";")),
      o = CSSG.sig[k];
    if (o && o.t === t) return;
    CSSG.sig[k] = { t: t, g: o && o.g, todo: 1 };
  });
  csSignSoon();
}
function csSignSoon() {
  if (CSSG.on) return;
  CSSG.on = 1;
  requestAnimationFrame(function () {
    CSSG.on = 0;
    var L = Object.keys(CSSG.sig).filter(function (k) {
      return CSSG.sig[k].todo && CSSG.want[k];
    });
    try {
      L.slice(0, 3).forEach(csSignMake);
    } catch (e) {
      CS.err = e;
      L.forEach(function (k) {
        if (CSSG.sig[k]) CSSG.sig[k].todo = 0;
      });
      return;
    }
    if (L.length > 3) csSignSoon();
  });
}
/* a kind of unit and its size on the map, for what is worn */
function csSize(d) {
  var e = def(d);
  return [d, d === "castle" ? "c" : e && e.elite ? "e" : FIGMED[d] ? "m" : "s"];
}
function csSignMake(key) {
  var w = CSSG.want[key],
    o = CSSG.sig[key],
    D = CSSIGN[w.cid],
    layer = document.getElementById(D.low ? "cssigns0" : "cssigns"),
    C = csCard(w.cid),
    row = CSROW[w.cid],
    m = {},
    p = cells[w.n].p,
    R = D.big > 1 ? D.big : D.big ? 62 : 46,
    Z = Math.min(3, Math.max(1.5, fmPx())),
    cv,
    c,
    S,
    g,
    wait = 0,
    X;
  o.todo = 0;
  if (!layer || !C) return;
  cv = document.createElement("canvas");
  cv.width = cv.height = Math.round(2 * R * Z);
  c = cv.getContext("2d");
  /* only this space: a scene may lay the same sign on others too */
  if (D.big) c.rect(0, 0, 2 * R * Z, 2 * R * Z);
  else c.arc(R * Z, (R + 12) * Z, 37 * Z, 0, 7);
  c.clip();
  m[w.s] = w.n;
  (D.per
    ? csToks(w.n).filter(function (t) {
        return t.o === w.o && t.f && !t.f.ct && (!D.ok || D.ok(w.n, t));
      })
    : [null]
  ).forEach(function (t, i) {
    X = csX({ t: "s", cid: w.cid, k: w.k, at: [w.n], q: {}, x: {} });
    X.px = Z;
    X.v = w.v;
    X.only = t && { key: t.key, i: i };
    S = csScene(X.fx, C, row.m ? { mir: row.mir } : {}, X, m, {});
    if (t) S.C.usz = csSize(t.d);
    c.setTransform(Z, 0, 0, Z, (R - p[0]) * Z, (R + 12 - p[1]) * Z);
    csWith(S, function () {
      c.scale(S.s / csKit().CK, 1 / csKit().CK);
      if (S.s < 0) {
        c.fillText = csText(c, c.fillText);
        c.strokeText = csText(c, c.strokeText);
      }
      (S.C.sg || S.C.st).call(S.C, c, S.C.T, w.v);
      delete c.fillText;
      delete c.strokeText;
    });
  });
  /* the numbers of the stacks stay readable */
  if (!D.low) {
    c.setTransform(Z, 0, 0, Z, (R - p[0]) * Z, (R + 12 - p[1]) * Z);
    c.globalCompositeOperation = "destination-out";
    csToks(w.n).forEach(function (t) {
      Array.prototype.forEach.call(t.el.querySelectorAll("text"), function (e) {
        var x = +e.getAttribute("x"),
          y = +e.getAttribute("y");
        if (!/\d/.test(e.textContent) || !(Math.abs(x - p[0]) < 60)) return;
        var h = (parseFloat(e.getAttribute("font-size")) || 9) * 0.5,
          l = h * (e.textContent.length * 0.62 + 0.3);
        c.beginPath();
        c.ellipse(x, y - h * 0.6, l, h * 1.25, 0, 0, 7);
        c.fill();
      });
    });
  }
  g = el("image", { href: cv.toDataURL(), x: p[0] - R, y: p[1] - R - 12, width: 2 * R, height: 2 * R, class: "cssign", "data-cs": w.cid, opacity: D.al || 1 });
  var had = !!o.g;
  if (had) o.g.remove();
  o.g = g;
  layer.appendChild(g);
  CSSG.made++;
  /* it comes with the group, not before it (one that was there already stays) */
  csToks(w.n).forEach(function (t) {
    if (t.o === w.o) wait = Math.max(wait, abArrive(t.key));
  });
  if (wait && !had && g.animate && !reduceMo()) g.animate([{ opacity: 0 }, { opacity: 0, offset: 0.9 }, { opacity: D.al || 1 }], { duration: wait / 0.9 });
}
(function () {
  var r0 = render,
    o0 = csOver,
    p0 = stonePers;
  /* the older marks of the same effects */
  stonePers = function (L, W, f) {
    if (!csCan()) return p0.apply(this, arguments);
    return p0.call(
      this,
      L,
      function (key, fn) {
        var q = key.split("|"),
          n = +q[2];
        if (/^(sdg|soil|sen)$/.test(q[0])) return;
        if (
          /^(str|swi|swl)$/.test(q[0]) &&
          G.units.some(function (u) {
            return u.at === n && !u.dead && isCastle(u);
          })
        )
          return;
        return W(key, fn);
      },
      f,
    );
  };
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      csSigns();
    } catch (e) {
      CS.err = e;
    }
    return r;
  };
  csOver = function () {
    var r = o0.apply(this, arguments);
    try {
      csSigns();
    } catch (e) {
      CS.err = e;
    }
    return r;
  };
})();
