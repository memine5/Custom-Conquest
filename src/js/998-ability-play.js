/* ===== Abilities played with figures: the player (Request KB, Enhanced visuals) =====
   The scenes are the tables ABIL of docs/boss-art/abil-*.js, one copy for the review page and the game. They are drawn for a small sample
   map. Here every scene goes to its real place without being changed:
   - each figure of the scene stands for a real stack (abScene: who is who), and an anchor says where that stack really is;
   - the canvas a scene draws on is a stand-in (AbCtx) that moves every point it is given: a point near an anchor moves with that anchor,
     points between two anchors in between (abWarp). So a flame that burns on the third soldier burns on the real unit, whatever its place;
   - a real stack is shown in its own look. It falls only when it was really destroyed (kill), else it flinches (hu, ko in the poses).
   A scene that starts with the enemy on the right is mirrored when he is on the left. */
var ABP = { n: 0, short: 0, flash: 0, skip: 0, err: null, log: [] };
/* ---- the stand-in for a canvas ---- */
function AbCtx(c, w, s) {
  this.c = c;
  this.w = w;
  this.s = s;
  this.q = [];
  /* in = inside a place of its own: from there on everything is drawn as it is; m = everything fainter */
  this.in = false;
  this.m = 1;
  this.game = true;
}
(function () {
  var P = AbCtx.prototype;
  Object.defineProperty(P, "globalAlpha", {
    get: function () {
      return this.c.globalAlpha / this.m;
    },
    set: function (v) {
      this.c.globalAlpha = Math.max(0, Math.min(1, v)) * this.m;
    },
  });
  "fillStyle strokeStyle lineWidth lineCap lineJoin miterLimit font textAlign textBaseline globalCompositeOperation filter shadowBlur shadowColor lineDashOffset imageSmoothingEnabled"
    .split(" ")
    .forEach(function (k) {
      Object.defineProperty(P, k, {
        get: function () {
          return this.c[k];
        },
        set: function (v) {
          this.c[k] = v;
        },
      });
    });
  "beginPath closePath fill stroke clip setLineDash getLineDash getTransform measureText scale rotate".split(" ").forEach(function (k) {
    P[k] = function () {
      return this.c[k].apply(this.c, arguments);
    };
  });
  /* methods that get points first (n of them), then other numbers */
  var pts = { moveTo: 1, lineTo: 1, quadraticCurveTo: 2, bezierCurveTo: 3, arcTo: 2 };
  Object.keys(pts).forEach(function (k) {
    P[k] = function () {
      if (this.in) return this.c[k].apply(this.c, arguments);
      for (var a = Array.prototype.slice.call(arguments), i = 0, p; i < pts[k]; i++) {
        p = this.w(a[2 * i], a[2 * i + 1]);
        a[2 * i] = p[0];
        a[2 * i + 1] = p[1];
      }
      this.c[k].apply(this.c, a);
    };
  });
  /* round shapes keep their form, only the middle moves */
  ["arc", "ellipse"].forEach(function (k) {
    P[k] = function () {
      if (this.in) return this.c[k].apply(this.c, arguments);
      var a = Array.prototype.slice.call(arguments),
        p = this.w(a[0], a[1]);
      a[0] = p[0];
      a[1] = p[1];
      this.c[k].apply(this.c, a);
    };
  });
  P.shift = function (x, y) {
    if (this.in) return [0, 0];
    var p = this.w(x, y);
    return [p[0] - x, p[1] - y];
  };
  ["rect", "strokeRect"].forEach(function (k) {
    P[k] = function (x, y, w, h) {
      /* the edge of the sample map means nothing here */
      if (!this.in && w >= 400) return this.c[k](x - 3000, y - 3000, w + 6000, h + 6000);
      /* a cover over half the picture belongs to its lower edge (something comes out of the ground there) */
      var d = this.shift(x + w / 2, h > 150 ? y + h : y + h / 2);
      this.c[k](x + d[0], y + d[1], w, h);
    };
  });
  /* what covers the whole sample map (it gets dark) has a soft edge on the real one */
  P.fillRect = function (x, y, w, h) {
    if (this.in || (w < 400 && !(this.box && w >= this.box[2] - 1 && h >= this.box[3] - 1))) {
      var d = this.shift(x + w / 2, y + h / 2);
      return this.c.fillRect(x + d[0], y + d[1], w, h);
    }
    var c = this.c,
      f = c.fillStyle,
      m = /rgba?\((\d+), ?(\d+), ?(\d+)/.exec(this.last || "") || (/^#(..)(..)(..)$/.exec(f) || []).map(function (v, i) {
        return i ? parseInt(v, 16) : v;
      }),
      mx = x + w / 2,
      my = y + h * 0.6,
      p = this.w(mx, my),
      g;
    if (!m || m.length < 4) return;
    c.save();
    c.translate(p[0], p[1]);
    c.scale(1, 0.72);
    g = c.createRadialGradient(0, 0, 30, 0, 0, w * 0.56);
    [
      [0, 1],
      [0.5, 0.86],
      [0.8, 0.4],
      [1, 0],
    ].forEach(function (q) {
      g.addColorStop(q[0], "rgba(" + m[1] + "," + m[2] + "," + m[3] + "," + q[1] + ")");
    });
    c.fillStyle = g;
    c.beginPath();
    c.arc(0, 0, w * 0.56, 0, 6.2832);
    c.fill();
    c.restore();
    this.last = "";
  };
  P.createRadialGradient = function (x0, y0, r0, x1, y1, r1) {
    var d = this.shift(x1, y1),
      me = this,
      g = this.c.createRadialGradient(x0 + d[0], y0 + d[1], r0, x1 + d[0], y1 + d[1], r1),
      a = g.addColorStop;
    g.addColorStop = function (u, col) {
      me.last = col;
      return a.call(g, u, col);
    };
    return g;
  };
  P.createLinearGradient = function (x0, y0, x1, y1) {
    var d = this.shift((x0 + x1) / 2, (y0 + y1) / 2);
    return this.c.createLinearGradient(x0 + d[0], y0 + d[1], x1 + d[0], y1 + d[1]);
  };
  /* words and numbers stay readable in a mirrored scene */
  ["fillText", "strokeText"].forEach(function (k) {
    P[k] = function (t, x, y) {
      var d = this.shift(x, y),
        c = this.c;
      if (this.s > 0) return c[k](t, x + d[0], y + d[1]);
      c.save();
      c.translate(x + d[0], y + d[1]);
      c.scale(-1, 1);
      c[k](t, 0, 0);
      c.restore();
    };
  });
  P.drawImage = function (im, x, y, w, h) {
    if (arguments.length > 5) return this.c.drawImage.apply(this.c, arguments);
    if (w === undefined) {
      w = im.width;
      h = im.height;
    }
    var d = this.shift(x + w / 2, y + h / 2);
    this.c.drawImage(im, x + d[0], y + d[1], w, h);
  };
  P.save = function () {
    this.q.push(this.in);
    this.c.save();
  };
  P.restore = function () {
    this.in = this.q.pop() || false;
    this.c.restore();
  };
  P.translate = function (x, y) {
    if (this.in || (Math.abs(x) < 60 && Math.abs(y) < 60)) return this.c.translate(x, y);
    var p = this.w(x, y);
    this.in = true;
    this.c.translate(p[0], p[1]);
  };
  P.transform = function (a, b, c, d, e, f) {
    this.in = true;
    this.c.transform(a, b, c, d, e, f);
  };
})();
/* where a point of the scene is: A = [[x, y, how far it moves in x, in y] ...] */
function abWarp(A) {
  if (A.length < 2) {
    var a = A[0] || [0, 0, 0, 0];
    return function (x, y) {
      return [x + a[2], y + a[3]];
    };
  }
  return function (x, y) {
    var X = 0,
      Y = 0,
      W = 0,
      i,
      d,
      e,
      w;
    for (i = 0; i < A.length; i++) {
      d = x - A[i][0];
      e = y - A[i][1];
      w = d * d + e * e;
      if (w < 0.25) return [x + A[i][2], y + A[i][3]];
      w = 1 / (w * w);
      X += w * A[i][2];
      Y += w * A[i][3];
      W += w;
    }
    return [x + X / W, y + Y / W];
  };
}
/* the two shapes of the Juggernaut while it changes: the same places as post() of the scene, for the canvas */
function abJug(t, v) {
  var KT = figKit().KIT,
    q = function (a, b) {
      return KT.seg(t, a, b);
    },
    bk = function (u) {
      return u <= 0 ? 0 : u >= 1 ? 1 : 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2);
    },
    f,
    r,
    s,
    p,
    a,
    fold = function (u) {
      return [0, 0, 0, 0, 8 * (1 - u), 1, 1, u > 0.04 ? 1 : 0, 0.02 + 0.98 * u];
    };
  if (!v) {
    r = 1 - KT.ez(q(0.08, 0.42));
    p = 1 - KT.ez(q(0.34, 0.74));
    s = Math.pow(q(0.84, 1), 2);
    f = bk(q(0.98, 1.4));
    a = bk(q(1.3, 1.82));
  } else {
    a = 1 - KT.ez(q(0.08, 0.5));
    f = 1 - KT.ez(q(0.44, 0.8));
    s = 1 - KT.ez(q(0.74, 0.96));
    p = bk(q(0.94, 1.34));
    r = bk(q(1.3, 1.64));
  }
  return {
    "j-fr": fold(f),
    "j-top": fold(p),
    "j-arm": [41 * (1 - a), 4, -44, 0, 52 - 52 * a, 0.5 + 0.5 * a, 1, a > 0.04 ? 1 : 0],
    "j-st": [0, 0, 0, 0, -20 * (1 - s), 1, 1, s > 0.05 ? 1 : 0],
    "j-ram": [0, 0, 0, -40 * (1 - r), 2 * (1 - r), 0.7 + 0.3 * r, 1, r > 0.05 ? 1 : 0],
  };
}
/* ---- a scene at its real place ----
   o = {id, v: version, me: stack, to: [stacks it is about], mates: [other stacks of its own], win: [from, to] = only this part of the scene,
        clones: the mates are extra figures that walk into the stack, col / ecol = colours of the effects,
        ends: {x, y} = where it stands at the end (a scene that crosses the map), pins: [[x, y in the sample, stack] ...] = places without a
        figure, only: which of the enemies in the scene are used, grp: so many of them stand for one stack, fade: from this moment on the
        effects fade out}
   a stack = {f: figure (null = a round token, only a place), x, y (its foot), dir, kill}
   Answers {T, hit, use: [stacks that are drawn here], draw(c, t)} */
function abScene(o) {
  var K = figKit(),
    A = K.ABIL[o.id],
    v = o.v || 0,
    me = o.me,
    f0 = A.at(0, v),
    f1 = A.at(A.T, v),
    Z = K.AZ,
    ids = o.self || [me.f.id],
    role = [],
    mi = -1,
    nE = 0,
    nM = 0;
  /* who is who */
  A.cast.forEach(function (a, i) {
    var r;
    if (a[1] === "o" && ids.indexOf(a[0]) >= 0 && (mi < 0 || o.self)) {
      if (mi < 0) mi = i;
      r = { me: 1 };
    } else if (a[1] === "o" || a[1] === K.GNEU) r = { m: nM++ };
    else if (o.only && o.only.indexOf(nE++) < 0) r = {};
    else r = { e: o.only ? nE - 1 : nE++ };
    r.a = a;
    r.i = i;
    /* figures that exist only in these scenes (a Worshipper) */
    if (K.ABART[a[0]] && !K.UNITART[a[0]]) K.UNITART[a[0]] = { mk: K.ABART[a[0]], rx: 26 };
    /* where it rests in the sample: at the start, or at the end when it only comes later */
    var q = f0[i],
      w = q.h || !q.P || q.P.o === 0 ? f1[i] : q;
    if (w.h || (w.P && w.P.o === 0 && w.P.ko === undefined)) w = q.h ? f1[i] : q;
    r.x = w.x;
    r.y = w.y;
    role.push(r);
  });
  if (mi < 0) {
    /* played by another unit than the one in the scene (the Lich mends like a Priest) */
    mi = role.length - 1;
    while (mi > 0 && role[mi].m === undefined) mi--;
    delete role[mi].m;
    role[mi].me = 1;
  }
  var R = role[mi],
    S = me.f.z / Z[R.a[2]],
    to = o.to || [],
    mates = o.mates || [],
    mid = function (L, k) {
      return L.length
        ? L.reduce(function (s, r) {
            return s + r[k];
          }, 0) / L.length
        : 0;
    },
    E = role.filter(function (r) {
      return r.e !== undefined && (to.length || r.a[1] !== "o");
    }),
    M = role.filter(function (r) {
      return r.m !== undefined;
    }),
    /* mirrored? as the real enemy (or mate) stands, seen from it */
    pins = (o.pins || []).map(function (q) {
      return { x: q[0], y: q[1], k: q[2] };
    }),
    G0 = to.length ? E : mates.length && !o.clones ? M : pins,
    G1 = to.length
      ? to
      : mates.length
        ? mates
        : pins.map(function (q) {
            return q.k;
          }),
    dx = G0.length ? mid(G0, "x") - R.x : 0,
    rx = G0.length ? mid(G1, "x") - me.x : 0,
    s = Math.abs(dx) > 25 && Math.abs(rx) > 4 ? (dx > 0 ? 1 : -1) * (rx > 0 ? 1 : -1) : me.dir < 0 ? -1 : 1,
    an = [[R.x, R.y, 0, 0]],
    tie = function (L, T, spread) {
      if (!T.length) return;
      var mx = mid(L, "x"),
        my = mid(L, "y"),
        /* several drawn units stand for one stack: they keep a part of their distance */
        lone = L.length <= T.length;
      L.forEach(function (r, i) {
        var g = o.grp && L === E ? o.grp : 1,
          k = T[Math.floor(i / g) % T.length];
        r.t = i % g === 0 && i / g < T.length ? k : null;
        var X = R.x + (s * (k.x - me.x)) / S,
          Y = R.y + (k.y - me.y) / S;
        if (!lone && !(spread === 0)) {
          X += (r.x - mx) * spread;
          Y += (r.y - my) * spread;
        }
        r.X = X;
        r.Y = Y;
        an.push([r.x, r.y, X - r.x, Y - r.y]);
      });
    };
  /* it crosses the map: the end of its way is a fixed place too */
  if (o.ends) {
    var Q = role
      .filter(function (r) {
        var q = f1[r.i];
        return r.me && !q.h && !(q.P && q.P.o === 0);
      })
      .pop();
    if (Q) {
      Q = f1[Q.i];
      s = Math.abs(o.ends.x - me.x) < 4 ? s : (Q.x > R.x ? 1 : -1) * (o.ends.x > me.x ? 1 : -1);
      an.push([Q.x, Q.y, R.x + (s * (o.ends.x - me.x)) / S - Q.x, R.y + (o.ends.y - me.y) / S - Q.y]);
    }
  }
  pins.forEach(function (q) {
    an.push([q.x, q.y, R.x + (s * (q.k.x - me.x)) / S - q.x, R.y + (q.k.y - me.y) / S - q.y]);
  });
  tie(E, to, 0.3);
  tie(M, mates, o.clones ? 0.62 : 0.3);
  /* the real stack stands exactly on its place, not beside it */
  E.concat(o.clones ? [] : M).forEach(function (r) {
    if (r.t) {
      r.X = R.x + (s * (r.t.x - me.x)) / S;
      r.Y = R.y + (r.t.y - me.y) / S;
    }
  });
  var W = abWarp(an),
    win = o.win || [0, A.T],
    oc = o.col || (me.f.ring && me.f.ring[0] === "#" ? me.f.ring : "#9a9388"),
    ec = o.ecol || (to[0] && to[0].f && to[0].f.ring) || "#d8574d",
    use = [],
    n = role.length;
  role.forEach(function (r) {
    r.f = r.me ? (o.self && r.a[0] !== me.f.id ? { id: r.a[0], col: me.f.col, sh: "ram", ring: me.f.ring } : me.f) : r.t && !o.clones ? r.t.f : null;
    r.z = r.me && r.f === me.f ? me.f.z / S : r.t && r.t.f && !o.clones ? r.t.f.z / S : Z[r.a[2]];
    if (o.clones && r.m !== undefined && mates.length) {
      r.f = { id: r.a[0], col: o.ccol || me.f.col, sh: "ram", ring: me.f.ring };
      r.cl = 1;
    }
    /* a figure of its own that is not one of the stacks here: one unit out of a stack */
    if (o.extra && o.extra[r.i]) {
      r.f = o.extra[r.i];
      r.cl = 1;
      r.z = r.f.z / S;
    }
    r.w = W(r.x, r.y);
    if (!r.cl && r.f) {
      var tk = r.me ? me : r.t;
      if (use.indexOf(tk) < 0) use.push(tk);
      r.tk = tk;
    }
  });
  /* does a stack leave its place in the scene? then its ring goes with it */
  use.forEach(function (k) {
    k.goes = false;
  });
  for (var i = 0; i <= 14; i++) {
    var fr = A.at(win[0] + ((win[1] - win[0]) * i) / 14, v);
    role.forEach(function (r) {
      var q = fr[r.i];
      if (q.P && (q.P.ko !== undefined || q.P.to !== undefined || (o.id === "mend" && r.m !== undefined && q.P.o < 0.5))) r.ko = true;
      if (r.tk && !q.h && Math.hypot(q.x - r.x, q.y - r.y) > 14) r.tk.goes = true;
    });
  }
  function fig(c, r, F, t) {
    /* it falls in the scene, but the real stack is still there */
    if (F.P && F.P.to > 0.8 && r.t && !r.t.kill) {
      /* thrown into the air: it gets up again and goes back to its place */
      var gu = 1 - K.KIT.ez(K.KIT.seg(F.P.to, 0.8, 1.15)),
        T0 = F.P.to < 1.15 ? A.at(t, v)[r.i].P : {};
      F = { x: F.x, y: F.y, f: F.f, r: 1 - gu, P: { x: (T0.x || 0) * gu, y: (T0.y || 0) * gu, r: ((T0.r || 0) % 360) * gu, k: gu > 0.5 ? T0.k : {} } };
    } else if (r.ko && r.t && !r.t.kill && (F.h || (F.P && F.P.o !== undefined && F.P.o < 1 && F.P.ko === undefined))) F = { x: r.x, y: r.y, f: F.f, P: {}, r: 1 };
    if (F.h || !r.f) return;
    var P = Object.assign({}, F.P),
      f = r.f,
      same = f.id === r.a[0],
      p = W(F.x, F.y),
      m = r.z,
      dead = false,
      ring = F.r === undefined ? 1 : F.r;
    /* its place at rest is exactly the place of its token */
    if (r.X !== undefined && !r.cl) {
      p[0] += r.X - r.w[0];
      p[1] += r.Y - r.w[1];
    }
    if (P.ko !== undefined || (P.hu !== undefined && !same)) {
      var kill = P.ko !== undefined && r.t && r.t.kill,
        q = P.ko !== undefined ? P.ko : P.hu;
      if (r.t && f) {
        if (kill && q > (K.DIE[f.id].t || 1.2)) return;
        P = K.ahurt(f.id, q, 0, !!kill, null, 274) || {};
        m = K.AZ.s;
        dead = kill;
        if (!kill) ring = 1;
      }
    } else if (!same && !r.me) P = { x: P.x, y: P.y, r: P.r, o: P.o, sx: P.sx, sy: P.sy };
    /* only the day side: it doesn't turn over to the night */
    if (o.id === "dusk" && win[1] < 1.5 && t > 1.2) P.sx = 1, (P.y = 0);
    if (o.id === "jswitch") P.k = Object.assign({}, P.k, abJug(t, v));
    var fl = F.f || 1,
      al = r.cl ? Math.min(1, (win[1] - t) / 0.22) : 1;
    if ((r.tk ? r.tk.goes : r.cl) && ring > 0.02 && P.o !== 0) fmRing(c, f, p[0], p[1], r.z, Math.max(0, Math.min(1, ring * al)));
    P.x = (P.x || 0) * fl;
    P.sx = (P.sx || 1) * fl;
    P.r = (P.r || 0) * (r.me || same ? 1 : 1);
    var cut = (r.a[3] || {}).clip && !dead;
    if (cut) {
      c.save();
      c.beginPath();
      c.rect(p[0] - 300, p[1] - 700, 600, 700 + 3 * r.z);
      c.clip();
    }
    figDraw(c, f, P, [p[0], p[1], r.z, m], false, P.w || 0, al);
    if (cut) c.restore();
  }
  var hid = o.hide || 0,
    last = A.at(win[1], v)[mi],
    lp = W(last.x, last.y);
  return {
    end: last.h ? null : [me.x + s * S * (lp[0] - R.x), me.y + S * (lp[1] - R.y)],
    A: A,
    T: win[1] - win[0],
    hit: Math.max(0, A.hit - win[0]),
    use: use,
    role: role,
    s: s,
    S: S,
    draw: function (c, u, still) {
      var t = win[0] + u,
        F = A.at(Math.min(A.T, Math.max(0, t)), v),
        x;
      K.abside(oc, ec);
      K.z(1);
      c.save();
      c.translate(me.x, me.y);
      c.scale(s * S, S);
      c.translate(-R.x, -R.y);
      if (A.bk && !still) {
        x = new AbCtx(c, W, s);
        x.box = A.box;
        if (o.fade !== undefined) x.m = Math.max(0, Math.min(1, (win[1] - t) / (win[1] - o.fade)));
        c.save();
        A.bk(x, t, v);
        while (x.q.length) x.restore();
        c.restore();
        c.globalAlpha = 1;
      }
      for (var i = 0; i < n; i++) if (!(hid && hid(role[i], t))) fig(c, role[i], F[i], t);
      if (A.fx && !still) {
        x = new AbCtx(c, W, s);
        x.box = A.box;
        if (o.fade !== undefined) x.m = Math.max(0, Math.min(1, (win[1] - t) / (win[1] - o.fade)));
        c.save();
        A.fx(x, t, v);
        while (x.q.length) x.restore();
        c.restore();
        c.globalAlpha = 1;
      }
      c.restore();
    },
  };
}
/* the short version: the start and the end run quickly, the moment it works is seen; ms = how long in all */
var ABSHORT = 560;
function abTime(S, short) {
  if (!short)
    return {
      ms: S.T * 1000,
      at: function (ms) {
        return ms / 1000;
      },
      hit: S.hit * 1000,
    };
  var a = Math.max(0, S.hit - 0.24),
    b = Math.min(S.T, S.hit + 0.16),
    p = a ? 0.2 : 0,
    q = 0.76;
  return {
    ms: ABSHORT,
    at: function (ms) {
      var u = ms / ABSHORT;
      return u < p ? (a * u) / p : u < q ? a + ((b - a) * (u - p)) / (q - p) : b + ((S.T - b) * (u - q)) / (1 - q);
    },
    hit: ABSHORT * (p + ((q - p) * (S.hit - a)) / (b - a || 1)),
  };
}
/* ---- on the map ---- */
function abTok(key) {
  if (!tokG || !tokG.querySelector) return null;
  var q = '[data-tok="' + key + '"]',
    /* while the tokens are drawn, tokG is the new copy that is not on the map yet (998-perf-tokens) */
    t = tokG.querySelector(q) || (PTOK.live && PTOK.live.querySelector(q));
  if (!t) return null;
  var f = t.__fig || null;
  return { key: key, el: t, f: f, x: +t.getAttribute("data-x"), y: f ? +t.getAttribute("data-ft") : +t.getAttribute("data-y") + 10, dir: t.__fdir < 0 ? -1 : 1 };
}
/* the stacks in a space that this screen shows as figures, the biggest first; own(owner, unit) = which ones */
function abToks(at, own) {
  var L = [];
  if (!tokG || !tokG.querySelectorAll) return L;
  Array.prototype.forEach.call(tokG.querySelectorAll('[data-tok^="' + at + '|"]'), function (t) {
    var k = t.getAttribute("data-tok"),
      p = k.split("|");
    if (t.__fig && !(own && !own(+p[1], p[2]))) L.push({ n: +t.__fgn || 1, k: k });
  });
  return L.sort(function (a, b) {
    return b.n - a.n;
  }).map(function (q) {
    return abTok(q.k);
  });
}
function abTokAt(at, own) {
  return abToks(at, own)[0] || null;
}
/* a place without a unit (an empty space of a lair) */
function abSpot(at) {
  var c = cells[at];
  return c ? { f: null, x: c.p[0], y: c.p[1] + 12, dir: 1, at: at } : null;
}
function abBusy() {
  var n = 0;
  FMV.acts.forEach(function (a) {
    if (!a.hold) n++;
  });
  return n;
}
/* how many scenes play at the same time: two on a phone */
function abCap() {
  return document.body.classList.contains("mob") && SETST.fxn === "auto" ? 2 : fmCap();
}
/* over the limit, or Effects on Minimal: a small flash */
function abFlash(x, y, col, dl) {
  ABP.flash++;
  fmStart({
    y: y + 1,
    dur: 480,
    hold: 1,
    t0: performance.now() + (dl || 0),
    draw: function (c, ms) {
      var KT = figKit().KIT,
        t = ms / 1000;
      KT.flash(c, t, 0, x, y - 12, 20, "#fff", 0.3);
      KT.ring(c, t, 0.03, x, y, 24, col || "#ffe9b0", 0.42, 2.6);
    },
  });
}
/* o as in abScene, plus dl = wait, done, over = a drawing of its own at the end; answers ms or 0 */
function abMap(o) {
  if (!fmCan() || !o.me || !o.me.f) return 0;
  var K = figKit();
  if (!K.ABIL[o.id]) return 0;
  var col = o.me.f.ring;
  if (!fxLevel() || (!o.must && abBusy() >= abCap())) {
    abFlash(o.me.x, o.me.y, col, o.dl);
    return 0;
  }
  var S = abScene(o),
    /* only a part of a scene, or faster (Storm surges) */
    T = abTime(S, o.short),
    k = o.sp || 1,
    now = performance.now() + (o.dl || 0),
    hold = [],
    first = true;
  S.use.forEach(function (u) {
    if (!u.key) return;
    var a = {
      key: u.key,
      hide: u.goes || u.kill ? "fgmv" : "fgact",
      hold: 1,
      t0: now,
      y: u.y,
      dur: T.ms / k,
      ab: 1,
      wlk: o.walk,
      draw: function () {},
    };
    hold.push(a);
  });
  var act = {
    y: Math.max.apply(
      null,
      S.use.map(function (u) {
        return u.y;
      }),
    ) + 0.5,
    t0: now,
    dur: T.ms / k,
    ab: o.id,
    sh: o.short ? 1 : 0,
    draw: function (c, ms) {
      if (first) {
        first = false;
        if (o.start) o.start();
      }
      S.draw(c, T.at(ms * k), !FMV.fx);
    },
    done: o.done,
  };
  if (o.dl)
    setTimeout(function () {
      hold.forEach(fmStart);
    }, o.dl);
  else hold.forEach(fmStart);
  fmStart(act);
  ABP.n++;
  if (o.short) ABP.short++;
  ABP.log.push(o.id + (o.v ? "#" + o.v : "") + (o.short ? "*" : ""));
  if (ABP.log.length > 60) ABP.log.shift();
  return T.ms / k;
}
/* how long until this stack has arrived where it stands */
function abArrive(key) {
  var a = FMV.key[key];
  return a && (a.move || a.come) ? Math.max(0, a.t0 + a.dur * gqK() - performance.now()) : 0;
}
/* ---- in the battle window ---- */
function abArTok(T) {
  return { key: "", T: T, f: T.fig, x: T.x, y: T.ft, dir: T.dir };
}
function abArena(o, sp) {
  if (!fbOn() || !figCan() || !o.me || !o.me.f) return 0;
  var K = figKit();
  if (!K.ABIL[o.id]) return 0;
  /* a stack that has fallen another way is not drawn by the scene any more */
  o.hide = function (r) {
    return !!(r.t && r.t.T && r.t.T.gone && r.t.T.dies !== act);
  };
  var S = abScene(o),
    T = abTime(S, o.short || !ARN.ffx),
/* in a fight a scene takes 1 to 1.3 seconds (Mitch's choice); on the map it keeps its time */
    k = (sp || 1) * Math.max(1, T.ms / Math.min(1300, 700 + T.ms * 0.3)),
    act;
  S.use.forEach(function (u) {
    if (u.T) {
      if (u.T.actA) u.T.actA.noA = true;
      if (u.T.actD) u.T.actD.noD = true;
      u.T.actA = u.T.actD = null;
      u.T.cur = null;
      fbShow(u.T, u.goes ? "fgmv" : "fgact");
    }
  });
  act = {
    ab: o.id,
    sh: o.short ? 1 : 0,
    end: S.end,
    hitMs: (T.hit * gqK()) / k,
    ko: S.role
      .filter(function (r) {
        return r.ko && r.t && r.t.T;
      })
      .map(function (r) {
        return r.t.T;
      }),
    draw: function (c, ms) {
      ms = (ms * k) / gqK();
      if (ms > T.ms || act.off) return false;
      S.draw(c, T.at(ms));
      return true;
    },
    done: function () {
      S.use.forEach(function (u) {
        if (u.T && !u.T.actA && !u.T.actD) fbShow(u.T, u.T.gone ? "fgmv" : "");
      });
    },
  };
  if (!fbAdd(act)) return 0;
  ABP.last = act;
  ABP.n++;
  if (o.short) ABP.short++;
  ABP.log.push("b:" + o.id + (o.v ? "#" + o.v : "") + (o.short ? "*" : ""));
  if (ABP.log.length > 60) ABP.log.shift();
  return (T.ms * gqK()) / k;
}
window.RealmAbil = { st: ABP, scene: abScene, map: abMap, arena: abArena, tok: abTok, tokAt: abTokAt, spot: abSpot, warp: abWarp, ctx: AbCtx, busy: abBusy, arTok: abArTok };
