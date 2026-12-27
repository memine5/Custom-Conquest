/* ===== Smaller online updates (performance pass) =====
   After every action the host sends each player their whole view of the game. Finished battles (with every hit, for the animations)
   and old log lines were most of what never changes. Now each connection remembers what was last sent: a battle or log line the
   other side already has is replaced by "the same as yours", and their page puts the full state together again before anything
   reads it, so the rest of the game sees exactly what the host sent. Joining, rejoining and new maps start with everything; if
   a page is ever missing a piece it asks for the whole state again ("resync"). */
var ZNET = { off: false, sent: 0, full: 0, packed: 0, resync: 0, bad: 0, asked: 0 };
function zMem(st, n) {
  return {
    n: n,
    b: ((st.G && st.G.battles) || []).map(function (b) {
      return JSON.stringify(b);
    }),
    l: (st.logs || []).slice(),
    h: JSON.stringify((st.G && st.G.chist) || 0),
    c: JSON.stringify((st.G && st.G.cr) || 0),
  };
}
/* host: the message for one connection */
function zPack(c, st) {
  /* where units stood before this Move phase: only the host's undo and Rewind rules read it */
  if (st.G && st.G !== G && st.G.mvsnap) delete st.G.mvsnap;
  ZNET.sent++;
  var old = c.__z,
    mem = zMem(st, ((old && old.n) || 0) + 1),
    out = { t: "state", st: st, z: { n: mem.n, base: 0 } };
  c.__z = mem;
  if (!old || ZNET.off || !st.G || st.G === G) {
    ZNET.full++;
    return out;
  }
  ZNET.packed++;
  out.z.base = old.n;
  if (mem.b.length) {
    out.z.b = mem.b.map(function (s, i) {
      return old.b[i] === s ? i : old.b.indexOf(s);
    });
    st.G.battles = st.G.battles.filter(function (b, i) {
      return out.z.b[i] < 0;
    });
  }
  /* the played cards (998-card-history) */
  if (st.G.chist && mem.h === old.h) {
    out.z.h = 1;
    delete st.G.chist;
  }
  /* the corruption (998-cr-core) */
  if (st.G.cr && mem.c === old.c) {
    out.z.c = 1;
    delete st.G.cr;
  }
  /* new log lines are added at the front */
  for (var k = 0; k <= Math.min(60, mem.l.length); k++) {
    var rest = mem.l.length - k,
      same = rest <= old.l.length && rest > 0;
    for (var i = 0; same && i < rest; i++) same = mem.l[k + i] === old.l[i];
    if (same) {
      out.z.l = [k, rest];
      st.logs = mem.l.slice(0, k);
      break;
    }
  }
  return out;
}
/* guest: the full state again, or null when a piece is missing */
var ZMEM = null;
function zUnpack(m) {
  var z = m.z,
    st = m.st;
  if (!z) return st;
  if (z.base) {
    if (!ZMEM || ZMEM.n !== z.base) return null;
    if (z.b) {
      var j = 0,
        full = [];
      for (var i = 0; i < z.b.length; i++) {
        if (z.b[i] < 0) full.push(st.G.battles[j++]);
        else if (ZMEM.b[z.b[i]] === undefined) return null;
        else full.push(JSON.parse(ZMEM.b[z.b[i]]));
      }
      if (full.indexOf(undefined) >= 0) return null;
      st.G.battles = full;
    }
    if (z.h) st.G.chist = JSON.parse(ZMEM.h);
    if (z.c) st.G.cr = JSON.parse(ZMEM.c);
    if (z.l) {
      if (ZMEM.l.length < z.l[1]) return null;
      st.logs = (st.logs || []).concat(ZMEM.l.slice(0, z.l[1]));
    }
  }
  ZMEM = zMem(st, z.n);
  return st;
}
(function () {
  var g0 = guestMsg;
  guestMsg = function (m) {
    if (m && (m.t === "welcome" || m.t === "map" || m.t === "spec")) ZMEM = null;
    if (m && m.t === "state" && m.z) {
      var st = null;
      try {
        st = zUnpack(m);
      } catch (e) {
        ZNET.bad++;
      }
      if (!st) {
        ZMEM = null;
        /* one request at a time: more updates may be on their way before the answer */
        if (Date.now() - ZNET.asked < 3000) return;
        ZNET.asked = Date.now();
        ZNET.resync++;
        if (NET.conn && NET.conn.open) NET.conn.send({ t: "resync" });
        return;
      }
      ZNET.asked = 0;
      m = { t: "state", st: st };
    }
    return g0.apply(this, arguments.length > 1 ? [m].concat(Array.prototype.slice.call(arguments, 1)) : [m]);
  };
})();
/* host: a page asked for everything again */
function zResync(c) {
  c.__z = null;
  var k = c.__seat || SPECSEAT;
  if (c.open && G) c.send(zPack(c, snapshot(k)));
}
window.RealmPerfNet = { st: ZNET, pack: zPack, unpack: zUnpack, lose: function () { ZMEM = null; }, mem: function () { return ZMEM; }, unpackWith: function (m, mem) {
  var keep = ZMEM;
  ZMEM = mem;
  try {
    return zUnpack(m);
  } finally {
    ZMEM = keep;
  }
} };
