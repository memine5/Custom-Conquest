/* ===== Abilities with figures: Storm surge, the evolutions, and what stays on the map (Request KB) =====
   abSurge = the scene of one Storm surge (called by qkDraw in 998-quick-hits): it answers after how many ms it hits.
   abWind = the range of Storm surge and of the Maelstrom as a wind line; it blows in once, then it is a still picture.
   abMarks = what the bosses leave on the map. Still pictures come from the same drawing code as the scenes: AbRec writes down what is drawn as
   shapes, so they stay sharp at every zoom and cost nothing while they stand. */
/* ---- a canvas that writes SVG ---- */
function AbRec() {
  this.out = [];
  this.d = "";
  this.m = [1, 0, 0, 1, 0, 0];
  this.q = [];
  this.globalAlpha = 1;
  this.fillStyle = this.strokeStyle = "#000";
  this.lineWidth = 1;
  this.lineCap = this.lineJoin = "round";
}
AbRec.prototype = {
  save: function () {
    this.q.push([this.m, this.globalAlpha, this.fillStyle, this.strokeStyle, this.lineWidth]);
  },
  restore: function () {
    var s = this.q.pop();
    if (s) {
      this.m = s[0];
      this.globalAlpha = s[1];
      this.fillStyle = s[2];
      this.strokeStyle = s[3];
      this.lineWidth = s[4];
    }
  },
  mul: function (a, b, c, d, e, f) {
    var m = this.m;
    this.m = [m[0] * a + m[2] * b, m[1] * a + m[3] * b, m[0] * c + m[2] * d, m[1] * c + m[3] * d, m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]];
  },
  translate: function (x, y) {
    this.mul(1, 0, 0, 1, x, y);
  },
  scale: function (x, y) {
    this.mul(x, 0, 0, y, 0, 0);
  },
  rotate: function (a) {
    this.mul(Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0);
  },
  p: function (x, y) {
    var m = this.m;
    return (m[0] * x + m[2] * y + m[4]).toFixed(1) + " " + (m[1] * x + m[3] * y + m[5]).toFixed(1);
  },
  beginPath: function () {
    this.d = "";
  },
  closePath: function () {
    this.d += "Z";
  },
  moveTo: function (x, y) {
    this.d += "M" + this.p(x, y);
  },
  lineTo: function (x, y) {
    this.d += (this.d ? "L" : "M") + this.p(x, y);
  },
  quadraticCurveTo: function (a, b, x, y) {
    this.d += "Q" + this.p(a, b) + " " + this.p(x, y);
  },
  bezierCurveTo: function (a, b, c, d, x, y) {
    this.d += "C" + this.p(a, b) + " " + this.p(c, d) + " " + this.p(x, y);
  },
  rect: function (x, y, w, h) {
    this.d += "M" + this.p(x, y) + "L" + this.p(x + w, y) + "L" + this.p(x + w, y + h) + "L" + this.p(x, y + h) + "Z";
  },
  arc: function (x, y, r, a, b, ccw) {
    this.ellipse(x, y, r, r, 0, a, b, ccw);
  },
  ellipse: function (x, y, rx, ry, t, a, b, ccw) {
    var w = ccw && b > a ? b - a - 6.2832 : b - a,
      n = Math.max(4, Math.ceil(Math.abs(w) * 4)),
      i,
      u,
      X,
      Y;
    for (i = 0; i <= n; i++) {
      u = a + (w * i) / n;
      X = Math.cos(u) * rx;
      Y = Math.sin(u) * ry;
      X = [x + X * Math.cos(t) - Y * Math.sin(t), y + X * Math.sin(t) + Y * Math.cos(t)];
      if (i || this.d) this.lineTo(X[0], X[1]);
      else this.moveTo(X[0], X[1]);
    }
  },
  put: function (s) {
    if (this.d && this.globalAlpha > 0.01) this.out.push('<path d="' + this.d + '"' + s + (this.globalAlpha < 0.995 ? ' opacity="' + this.globalAlpha.toFixed(2) + '"' : "") + "/>");
  },
  fill: function () {
    this.put(' fill="' + this.fillStyle + '"');
  },
  stroke: function () {
    var m = this.m,
      k = Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2]));
    this.put(' fill="none" stroke="' + this.strokeStyle + '" stroke-width="' + (this.lineWidth * k).toFixed(2) + '" stroke-linecap="round" stroke-linejoin="round"');
  },
};
function abSvg(fn) {
  var c = new AbRec();
  fn(c);
  return c.out.join("");
}
/* ---- shapes of the map ---- */
function abPoly(n) {
  var c = cells[n];
  if (!c.__py) {
    Object.defineProperty(c, "__py", {
      enumerable: false,
      value: String(c.d)
        .split("M")[1]
        .replace("Z", "")
        .split("L")
        .map(function (q) {
          return q.trim().split(/[ ,]+/).map(Number);
        }),
    });
  }
  return c.__py;
}
/* the outlines around touching spaces: [[x, y] ...] per group, the outer line of each */
function abOutline(ns) {
  var E = {},
    out = [],
    k;
  ns.forEach(function (n) {
    var P = abPoly(n);
    P.forEach(function (a, i) {
      var b = P[(i + 1) % P.length],
        A = Math.round(a[0]) + "," + Math.round(a[1]),
        B = Math.round(b[0]) + "," + Math.round(b[1]);
      if (A === B) return;
      if (E[B + ">" + A]) delete E[B + ">" + A];
      else E[A + ">" + B] = [a, A, B];
    });
  });
  var next = {};
  for (k in E) (next[E[k][1]] = next[E[k][1]] || []).push(k);
  while ((k = Object.keys(E)[0])) {
    var L = [];
    while (k && E[k]) {
      var e = E[k];
      L.push(e[0]);
      delete E[k];
      k = (next[e[2]] || []).filter(function (q) {
        return E[q];
      })[0];
    }
    /* the way round: a hole in the middle turns the other way and gets no line */
    var s = 0;
    L.forEach(function (a, i) {
      var b = L[(i + 1) % L.length];
      s += a[0] * b[1] - b[0] * a[1];
    });
    if (L.length > 2) out.push({ s: s, L: L });
  }
  var big = out.reduce(function (a, b) {
    return Math.abs(b.s) > Math.abs(a) ? b.s : a;
  }, 0);
  return out
    .filter(function (o) {
      return o.s > 0 === big > 0;
    })
    .map(function (o) {
      return o.L;
    });
}
/* ---- Storm surge ---- */
var ABSG = { from: 0.62, to: 3.72, short: 1300, hit: 520, log: [] };
function abSurge(n, b, hit) {
  if (!fmCan() || !fxLevel()) return 0;
  var K = figKit(),
    more = QKDUE.some(function (x) {
      return x.e.q === "surge" && x.t < Date.now() + 1500;
    }),
    src = [],
    run = false,
    c = cells[n],
    to;
  FMV.acts.forEach(function (a) {
    if (a.sg && !a.off) {
      more = true;
      /* the one that plays already hurries up too */
      a.fast = true;
    }
  });
  b.sf.forEach(function (s) {
    var t =
      !fogged(s) &&
      (abTokAt(s, function (o, d) {
        return d === "storm" || d === "maelstrom";
      }) ||
        abTokAt(s, function (o) {
          return !Object.keys(b.h).some(function (k) {
            return !foe(+k.split("|")[0], o);
          });
        }));
    if (t && src.length < 3) src.push(t);
  });
  if (abBusy() >= abCap()) {
    abFlash(c.p[0], c.p[1] + 10, "#bfe9ff");
    return QKHIT;
  }
  to = Object.keys(b.h)
    .map(function (k) {
      return abTok(n + "|" + k);
    })
    .filter(function (t) {
      return t && t.f;
    });
  /* somebody who only passes through is hit on the way */
  to = to.filter(function (t) {
    var q = !abArrive(t.key);
    run = run || !q;
    return q;
  });
  var short = more || (hit && !to.length),
    me = src[0],
    z = me ? me.f.z / 0.62 : 0.5,
    f0 = me ? [me.x, me.y] : [c.p[0], c.p[1] - 40],
    x0 = c.p[0],
    y0 = to[0] ? to[0].y : c.p[1] + 14,
    loc = function (p) {
      return [p[0] / z, p[1] / z];
    },
    at0 = b.sf[0] !== undefined ? b.sf[0] : n,
    rng = cells[at0].nb
      .filter(function (w) {
        return !!cells[w].sea === !!c.sea && !cells[w].dungeon && !fogged(w);
      })
      .concat([n])
      .filter(function (w, i, L) {
        return L.indexOf(w) === i;
      }),
    hx = to.length
      ? to.reduce(function (s, t) {
          return s + t.x;
        }, 0) / to.length
      : x0,
    Q = { from: loc(f0), at: loc([hx, y0]), to: rng.indexOf(n), sea: !!c.sea, miss: !hit, box: [0, -1e6, 0, 0], sp: rng.map(function (w) {
      return abPoly(w).map(loc);
    }) },
    A0 = ABSG.from,
    H = K.SURGE_HIT,
    E = hit ? ABSG.to : 3.3,
    ms = short ? ABSG.short : (E - A0) * 1000,
    hms = short ? ABSG.hit : (H - A0) * 1000,
    tm = function (v) {
      return short ? (v < hms ? 1.05 + ((H - 1.05) * v) / hms : H + ((3.35 - H) * (v - hms)) / (ms - hms)) : A0 + v / 1000;
    },
    now = performance.now();
  src.forEach(function (m) {
    var k = K.ATK[m.f.id],
      r = k && k.hit ? k.hit / K.ATK.storm.hit : 1,
      dr = hx < m.x ? -1 : 1;
    /* it is walking, or it already whirls for another space */
    if (!k || k.vs || !k.at || (m.f.id !== "storm" && m.f.id !== "maelstrom") || abArrive(m.key) || abHeld(m.key)) return;
    fmStart({
      key: m.key,
      hide: "fgact",
      hold: 1,
      y: m.y,
      t0: now,
      dur: ms,
      ab: 1,
      draw: function (c, v) {
        var P = k.at(r * K.akf(tm(v), [0.7, 0, 1.0, 0.68, 1.75, 0.94, 2.05, 1.12, 2.5, 1.5, 3.2, 2.3])) || {};
        P.x = (P.x || 0) * dr;
        P.sx = (P.sx || 1) * dr;
        P.r = (P.r || 0) * 1;
        figDraw(c, m.f, P, [m.x, m.y, m.f.z, m.f.z]);
      },
    });
  });
  /* the wind shakes them; from the hit on it is the job of the normal hit scene (fmHit) */
  to.forEach(function (t) {
    if (abHeld(t.key)) return;
    var df = K.UNITART[t.f.id].bs || K.UNITART[t.f.id].ct ? 0.3 : 1;
    fmStart({
      key: t.key,
      hide: "fgact",
      hold: 1,
      y: t.y,
      t0: now,
      dur: hms + 60,
      ab: 1,
      draw: function (c, v) {
        var s = K.abump(tm(v), 1.6, 2, 2.6, 3.3) * Math.sin(tm(v) * 13) * df;
        figDraw(c, t.f, { r: s * (Q.sea ? 9 : 5), y: Q.sea ? s * 4 : 0, sx: t.dir }, [t.x, t.y, t.f.z, t.f.z]);
      },
    });
  });
  var w = function (back) {
    return {
      y: Math.max(f0[1], y0) + (back ? -900 : 1),
      t0: now,
      dur: ms,
      sg: 1,
      hold: back ? 1 : 0,
      ab: "surge",
      draw: function (c, v) {
        c.save();
        c.scale(z, z);
        K.surgeWeather(c, tm(v), Q, back);
        c.restore();
      },
    };
  };
  if (FMV.fx !== 1) fmStart(w(true));
  fmStart(w(false));
  ABP.n++;
  if (short) ABP.short++;
  ABP.log.push("surge" + (short ? "*" : "") + (hit ? "" : "-"));
  return hms * gqK();
}
/* ---- the range as a wind line ---- */
var ABWL = { k: null, c: null, L: {}, seen: {} };
function abWindPic(q) {
  return abImage(
    "wind" + q.k,
    q.out,
    abSvg(function (c) {
      abWindDraw(c, q, 1);
    }),
  );
}
function abWind(ov0, quiet) {
  var ov = (ABWL.g = el("g", {}, ov0));
  /* touching ranges of one kingdom are one range */
  var by = {},
    keep = {},
    fresh = [];
  srSrc().forEach(function (a) {
    if (!abToks(a.src.at).length && fogged(a.src.at)) return;
    a.cells.concat(a.mid).forEach(function (n) {
      if (!fogged(n)) (by[a.o] = by[a.o] || {})[n] = 1;
    });
  });
  if (ABWL.c !== cells) {
    ABWL.c = cells;
    ABWL.L = {};
    ABWL.k = null;
  }
  Object.keys(by).forEach(function (o) {
    var ns = Object.keys(by[o]).map(Number),
      left = {};
    ns.forEach(function (n) {
      left[n] = 1;
    });
    while (ns.length) {
      /* one group of touching spaces of the same kind */
      var grp = [ns[0]],
        i;
      delete left[ns[0]];
      for (i = 0; i < grp.length; i++)
        cells[grp[i]].nb.forEach(function (w) {
          if (left[w] && !!cells[w].sea === !!cells[grp[i]].sea) {
            delete left[w];
            grp.push(w);
          }
        });
      ns = ns.filter(function (n) {
        return left[n];
      });
      grp.sort(function (a, b) {
        return a - b;
      });
      var k = o + ":" + grp.join(),
        q = ABWL.L[k];
      if (!q) {
        q = { k: k, col: clCol(+o), out: abOutline(grp), y: cells[grp[0]].p[1], big: grp.length > 9 };
        fresh.push(q);
      }
      keep[k] = q;
    }
  });
  ABWL.L = keep;
  Object.keys(keep).forEach(function (k) {
    var q = keep[k];
    if (!q.g)
      q.g = abWindPic(q);
    ov.appendChild(q.g);
  });
  /* a few new ones blow in; at the start of a game and with a map full of them they are just there */
  if (ABWL.k && !quiet && fmCan() && fxLevel() > 0 && fresh.length <= fmCap())
    fresh.forEach(function (q) {
      q.g.style.opacity = 0;
      fmStart({
        y: -1e4,
        hold: 1,
        dur: 1300,
        draw: function (c, v) {
          abWindDraw(c, q, v / 1300);
        },
        done: function () {
          q.g.style.opacity = "";
        },
      });
    });
  ABWL.k = 1;
}
/* q = {out: outlines, col, raw: they are round already, nf: the line alone, big: more than one range together} */
function abWindDraw(c, q, u, al) {
  q.out.forEach(function (O) {
    var P = O.map(function (p) {
        return [p[0] * 2, p[1] * 2];
      }),
      /* one range always has the same number of gusts, whatever its size, so that a ring on its way never jumps */
      gn = q.big ? Math.max(8, 2 * Math.round(figKit().sgEven(P, 0, 1).L / 236)) : ABGUST;
    c.save();
    c.scale(0.5, 0.5);
    figKit().sgRange(c, { game: 1, a: al, out: P, raw: q.raw, nf: q.nf, gn: gn, n: gn * 20 }, q.col, u);
    c.restore();
  });
}
var ABGUST = 8;
/* a still picture on the map around these outlines */
function abImage(key, outs, svg, pad) {
  var x0 = 1e9,
    y0 = 1e9,
    x1 = -1e9,
    y1 = -1e9;
  outs.forEach(function (O) {
    O.forEach(function (p) {
      x0 = Math.min(x0, p[0]);
      y0 = Math.min(y0, p[1]);
      x1 = Math.max(x1, p[0]);
      y1 = Math.max(y1, p[1]);
    });
  });
  pad = pad || 14;
  var b = [Math.floor(x0 - pad), Math.floor(y0 - pad), Math.ceil(x1 - x0 + 2 * pad), Math.ceil(y1 - y0 + 2 * pad)];
  return el("image", {
    href:
      "data:image/svg+xml," +
      encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + b.join(" ") + '" width="' + b[2] * 2 + '" height="' + b[3] * 2 + '">' + svg + "</svg>"),
    x: b[0],
    y: b[1],
    width: b[2],
    height: b[3],
    class: "abpic",
    "pointer-events": "none",
    preserveAspectRatio: "none",
    "data-ab": key.split(":")[0],
  });
}
/* ---- the evolutions of the Faceless One ---- */
(function () {
  var s0 = sfxPlay;
  sfxPlay = function (e) {
    if (!fmCan() || !fxLevel()) return s0.apply(this, arguments);
    var hit = figKit().ABIL["evo" + e.s].hit * 1000 * gqK();
    /* the tokens of the new form are drawn after this */
    setTimeout(function () {
      try {
        var me = !fogged(e.at) && abTokAt(e.at, function (o, d) {
            return d === ["", "abherald", "abvessel", "abmanif", "faceless"][e.s];
          }),
          wait = me ? abArrive(me.key) : 0;
        if (me)
          abMap(
            e.s === 1
              ? { id: "evo1", me: me, mates: [me], clones: true, dl: wait, must: true }
              : { id: "evo" + e.s, me: me, self: [["", "", "abherald", "abvessel", "abmanif"][e.s], me.f.id], dl: wait, must: true, win: e.s >= 4 ? [0, 3.3] : undefined, fade: e.s >= 4 ? 2.9 : undefined },
          );
        setTimeout(function () {
          try {
            if (!swEvo(e.s) && sndOk("card") && SNDREG["sleet-abyssal-ascension#" + e.s]) sndCardPlay("sleet-abyssal-ascension#" + e.s, e.s >= 4 ? 3 : e.s, {});
          } catch (x) {}
          if (e.s < 4 || !UI || UI.screen !== "game") return;
          var L = polLayer(),
            g = L && mfx(pfxTop() || L, "g", { "pointer-events": "none" });
          if (!g) return;
          fxAwaken(g, sfxAn, true);
          setTimeout(function () {
            g.remove();
          }, 4300 * gqK());
        }, wait + (me || e.s >= 4 ? hit : 0));
      } catch (x) {
        ABP.err = x;
      }
    }, 30);
  };
  var a0 = drawAoe;
  drawAoe = function (ov) {
    if (!enhanced() || typeof Path2D === "undefined" || !G || (UI && UI.screen !== "game")) return a0.apply(this, arguments);
    try {
      return abWind(ov);
    } catch (e) {
      ABP.err = e;
      return a0.apply(this, arguments);
    }
  };
})();
/* ---- what the bosses leave on the map ----
   Bulwark = a ring of rock plates around the spaces it covers, Immovable = rock walls along the borders of its lair, the stars of the Void
   Weaver, the burning spaces of Inferno and the Vow over the kingdom it fights. One still picture per thing, in the layer #abmarks under the
   units; it is only made again when it changes (ABMK.sig). The old signs are left out where they are drawn (abMarksOn). */
var ABMK = { sig: {}, g: null, made: 0 };
function abMarksOn() {
  return !!(G && G.fx && enhanced() && typeof Path2D !== "undefined");
}
/* rock plates along border lines, big and few: [[a, b] ...] = pieces of border */
function abRocks(c, segs, h, hot) {
  var A = figKit().ART,
    L = [];
  segs.forEach(function (s, k) {
    var d = Math.hypot(s[1][0] - s[0][0], s[1][1] - s[0][1]),
      n = Math.max(1, Math.round(d / 15));
    if (d < 6) return;
    for (var i = 0; i < n; i++) {
      var u = (i + 0.5) / n;
      L.push([s[0][0] + (s[1][0] - s[0][0]) * u, s[0][1] + (s[1][1] - s[0][1]) * u + 3, Math.min(9.5, (d / n) * 0.62), k * 3 + i]);
    }
  });
  L.sort(function (p, q) {
    return p[1] - q[1];
  }).forEach(function (p) {
    A.slab(c, p[0], p[1], p[2], h * (0.85 + 0.3 * ((p[3] * 7) % 5) / 5), (p[3] % 3) - 1, hot && p[3] % 5 === 2);
  });
}
function abSegs(ns) {
  var out = [];
  abOutline(ns).forEach(function (O) {
    O.forEach(function (a, i) {
      out.push([a, O[(i + 1) % O.length]]);
    });
  });
  return out;
}
function abMarks() {
  var layer = document.getElementById("abmarks"),
    want = {},
    A;
  if (!abMarksOn() || !tokG || !tokG.parentNode || (UI && UI.screen !== "game")) {
    if (layer) layer.remove();
    ABMK.sig = {};
    return;
  }
  var put = function (key, sig, outs, fn, pad) {
      want[key] = [sig, outs, fn, pad];
    },
    sq = function (ns) {
      return ns.map(function (n) {
        return abPoly(n);
      });
    };
  (G.bs || G.dd ? G.units : []).forEach(function (u) {
    if (u.dead || !isBoss(u) || hidU(u) || fogged(u.at)) return;
    if (u.sh > 0) {
      var ns = [u.at].concat(cells[u.at].nb).filter(function (n) {
        return cells[n] && cells[n].p && !fogged(n);
      });
      put("bw" + u.id, ns.join(), sq(ns), function (c) {
        abRocks(c, abSegs(ns), 11);
      }, 22);
    }
    if (u.vw && G.bs && G.bs.lairs[u.lair]) {
      var at = {};
      G.units.forEach(function (x) {
        if (x.owner === u.vw && !x.dead && !x.cd && x.at !== u.at && G.bs.lairs[u.lair].cells.indexOf(x.at) >= 0 && !hidU(x) && !fogged(x.at)) at[x.at] = 1;
      });
      Object.keys(at).forEach(function (n) {
        var p = cells[n].p;
        put("vw" + u.id + "_" + n, "" + n, sq([+n]), function (c) {
          figKit().ART.oval(c, p[0], p[1] + 13, 24, 9.5, "#ffc93c", 3);
          figKit().ART.seal(c, p[0], p[1] - 25, 8, 1, 1);
        }, 26);
      });
    }
  });
  /* walls of an Immovable boss */
  var W = {};
  (G.fx.iwall || []).forEach(function (w) {
    if (w.bw === undefined) return;
    (w.ns || []).forEach(function (x) {
      if (fogged(w.a) && fogged(x)) return;
      (W[w.bw] = W[w.bw] || { s: [], n: [], k: [] }).k.push(w.a + "-" + x);
      W[w.bw].s = W[w.bw].s.concat(slEdge(w.a, x));
      W[w.bw].n.push(w.a);
    });
  });
  Object.keys(W).forEach(function (k) {
    put("iw" + k, W[k].k.join(), sq(W[k].n), function (c) {
      abRocks(c, W[k].s, 15, true);
    }, 26);
  });
  /* burning spaces of a boss */
  spIgnAll().forEach(function (n) {
    if (fogged(n) || !abBurns(n)) return;
    put("ig" + n, "1", sq([n]), function (c) {
      var p = cells[n].p;
      c.save();
      c.translate(p[0], p[1] + 4);
      c.scale(0.62, 0.62);
      figKit().ART.burn(c, 0, 0, 1, 1.3 + n, 5, 38);
      c.restore();
    });
  });
  /* the stars of the Void Weaver and the light between them */
  (G.fx.nb || []).forEach(function (s, k) {
    if (!s || !s.st || !noSeat(k)) return;
    var ns = Object.keys(s.st)
      .map(Number)
      .filter(function (n) {
        return !fogged(n);
      });
    if (!ns.length) return;
    put("nb" + k, JSON.stringify(s.st) + ns.join(), sq(ns), function (c) {
      A = figKit().ART;
      var T = figKit().KIT,
        P = function (n) {
          return [cells[n].p[0], cells[n].p[1] - 12];
        };
      nbGroups(k).forEach(function (grp) {
        var done = [grp.stars[0]],
          rest = grp.stars.slice(1);
        abOutline(grp.cover).forEach(function (O) {
          c.globalAlpha = 0.2;
          c.fillStyle = "#8a6cff";
          c.beginPath();
          O.forEach(function (p, i) {
            c[i ? "lineTo" : "moveTo"](p[0], p[1]);
          });
          c.closePath();
          c.fill();
          c.globalAlpha = 1;
          T.trail(c, O.concat([O[0]]), "#0c0818", 5);
          T.trail(c, O.concat([O[0]]), "#a58cff", 2.8);
        });
        while (rest.length) {
          var best = null;
          rest.forEach(function (a) {
            done.forEach(function (b) {
              var d = Math.hypot(P(a)[0] - P(b)[0], P(a)[1] - P(b)[1]);
              if (!best || d < best[0]) best = [d, a, b];
            });
          });
          T.trail(c, [P(best[1]), P(best[2])], "#3a2a78", 5);
          T.trail(c, [P(best[1]), P(best[2])], "#efe9ff", 2.2);
          done.push(best[1]);
          rest.splice(rest.indexOf(best[1]), 1);
        }
      });
      ns.forEach(function (n) {
        var p = P(n);
        A.oval(c, p[0], p[1], 9.5, 9.5, "#0c0818");
        A.oval(c, p[0], p[1], 8, 8, "#3a2a78");
        A.star(c, p[0], p[1], 14, "#0c0818");
        A.star(c, p[0], p[1], 12.5, NBCOL[s.st[n]] === "#1a0f2e" ? "#8a6bff" : NBCOL[s.st[n]]);
      });
    }, 20);
  });
  if (!Object.keys(want).length) {
    if (layer) layer.remove();
    ABMK.sig = {};
    return;
  }
  if (!layer || !layer.isConnected || ABMK.c !== cells) {
    if (layer) layer.remove();
    layer = el("g", { id: "abmarks", "pointer-events": "none" });
    tokG.parentNode.insertBefore(layer, tokG);
    ABMK.sig = {};
    ABMK.c = cells;
  }
  Object.keys(ABMK.sig).forEach(function (k) {
    if (!want[k]) {
      ABMK.sig[k].g.remove();
      delete ABMK.sig[k];
    }
  });
  Object.keys(want).forEach(function (k) {
    var w = want[k],
      o = ABMK.sig[k];
    if (o && o.s === w[0]) return;
    if (o) o.g.remove();
    ABMK.made++;
    o = ABMK.sig[k] = { s: w[0], g: abImage(k, w[1], abSvg(w[2]), w[3]) };
    layer.appendChild(o.g);
  });
}
/* a space that burns because of a boss */
function abBurns(n) {
  return (
    !!G.bs &&
    !!cells[n].lair &&
    spIgnAt(n).some(function (e) {
      return neut({ owner: e.o });
    })
  );
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      abMarks();
    } catch (e) {
      ABP.err = e;
    }
    return r;
  };
})();
window.RealmAbil.marks = ABMK;
