/* ===== High quality sounds =====
   The sounds of docs/card-sound/ (one copy for the review pages and the game: assemble.js writes them into the page as RealmSoundKit(), nothing of it runs
   before the first sound is wanted). Each sound belongs to a visual switch in Settings: New card effects = card scenes, New drawing and discarding = draw and
   discard, Deck screen = the sound of a deck that is picked. With the switch off, or when a sound is not ready in time, today's sound plays instead.
   A sound is mixed once into one piece (outside the main thread) and kept: HQ.b["deck/id+version|part"] = {buf, g loudness, h its hit in seconds, n how often
   it played, t last use}. part "" = everything, "hit" = only the hit, which is all others hear of your cards.
   hqWant = what should be ready: the cards in the hand first. It is mixed one by one in quiet moments, never while a scene plays; what is needed now goes first.
   Phones: one channel, a lower rate, less kept. hqPlay(deck, id, v, {at ms from now when its second 0 is, part, vol, late}) is for every caller. */
var HQ = { kit: null, b: {}, q: [], job: null, on: [], ms: 260, mem: 0, tm: 0, log: [], err: null, miss: 0, made: 0, want: "", last: {} };
/* how loud against the sounds of before (measured: those have a loudness of 0.05, the new ones 0.2) */
var HQVOL = 0.3,
  HQHIT = 0.6,
  /* ms of work in one go */
  HQSTEP = 4;
function hqPhone() {
  return mobOn() || musPhone();
}
function hqCap() {
  return hqPhone() ? 16e6 : 44e6;
}
function hqCan() {
  return !!(SNDST.on && SETST.gest && window.OfflineAudioContext && window.RealmSoundKit && !window.__NOHQ);
}
function hqKit() {
  if (HQ.kit) return HQ.kit;
  var K = (HQ.kit = window.RealmSoundKit());
  if (hqPhone()) K.SD.SR = 32000;
  return K;
}
function hqKey(deck, id, v, part) {
  return deck + "/" + id + (v || "") + "|" + (part || "");
}
function hqEntry(deck, id, v) {
  var E = hqKit().sdEntry(deck, id, v);
  return E && { E: E, deck: deck, id: id, v: E.id === id + v ? v : 0 };
}
/* the recordings a sound needs are unpacked when they are needed and thrown away when nothing is left to mix */
function hqClips(L) {
  var K = hqKit(),
    SD = K.SD;
  return Promise.all(
    L.filter(function (n) {
      return !SD.clips[n] && K.CLIPS[n];
    }).map(function (n) {
      var s = atob(K.CLIPS[n]),
        a = new Uint8Array(s.length),
        i;
      for (i = 0; i < a.length; i++) a[i] = s.charCodeAt(i);
      return new OfflineAudioContext(1, 1, SD.SR).decodeAudioData(a.buffer).then(function (b) {
        var d = b.getChannelData(0),
          m = 0,
          j = 0;
        for (i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i]));
        while (Math.abs(d[j]) < m * 0.5) j++;
        SD.clips[n] = b;
        SD.on[n] = Math.max(0, j / b.sampleRate - 0.003);
      });
    })
  );
}
/* mixes one sound in small steps with a pause between them, so that no picture waits for it; the mixing itself runs outside the page's own thread.
   A recording that hides inside a made sound is named by the error and unpacked then */
function hqMix(x, part) {
  var K = hqKit();
  return hqClips(K.sdNeeds(x.E)).then(function () {
    K.SD.v = HQ.made % 7;
    var B = K.sdBounce(x.E, x.deck, part, hqPhone() || x.deck === "units" ? 1 : 2),
      i = 0,
      tries = 0;
    return new Promise(function (res, rej) {
      function go() {
        var t0 = performance.now(),
          n;
        try {
          while (i < B.steps.length) {
            B.steps[i]();
            i++;
            if (performance.now() - t0 > HQSTEP) return setTimeout(go, hqBusy() ? 12 : 0);
          }
        } catch (e) {
          n = /^no clip (.+)$/.exec(e.message);
          if (!n || ++tries > 8) return rej(e);
          return hqClips([n[1]]).then(go, rej);
        }
        B.c.startRendering().then(res, rej);
      }
      go();
    });
  });
}
/* cuts off the silence at the end (more than a second of it on most sounds) */
function hqTrim(b) {
  var n = b.length,
    h = b.numberOfChannels,
    D = [],
    i,
    c,
    st = 480;
  for (c = 0; c < h; c++) D.push(b.getChannelData(c));
  function loud(a) {
    for (c = 0; c < h; c++) for (i = Math.max(0, a - st); i < a; i += 3) if (Math.abs(D[c][i]) > 0.0015) return true;
    return false;
  }
  while (n > st && !loud(n)) n -= st;
  if (n > b.length - 9600) return b;
  var o = new AudioBuffer({ length: n, numberOfChannels: h, sampleRate: b.sampleRate });
  for (c = 0; c < h; c++) o.copyToChannel(D[c].subarray(0, n), c);
  return o;
}
function hqDrop(k) {
  var b = HQ.b[k];
  if (!b) return;
  HQ.mem -= b.size;
  delete HQ.b[k];
}
function hqRoom() {
  var cap = hqCap(),
    L = Object.keys(HQ.b).sort(function (a, b) {
      return HQ.b[a].t - HQ.b[b].t;
    });
  while (HQ.mem > cap && L.length > 1) hqDrop(L.shift());
}
/* j = {k, deck, id, v, part, now = needed at once, cb} */
function hqRun() {
  HQ.tm = 0;
  if (HQ.job || !HQ.q.length || !hqCan()) return;
  var j = HQ.q[0];
  if (!j.now && (document.hidden || (hqBusy() && !swHurry(j)))) return hqSoon(500);
  HQ.q.shift();
  HQ.job = j;
  var t0 = performance.now(),
    x;
  function end(buf) {
    HQ.job = null;
    if (buf) {
      buf = hqTrim(buf);
      var o = HQ.b[j.k];
      if (o) hqDrop(j.k);
      var size = buf.length * buf.numberOfChannels * 4;
      HQ.b[j.k] = { buf: buf, size: size, g: hqKit().SDGAIN[j.k.split("|")[0]] || 1, h: x.E.h || 0, n: 0, t: performance.now() };
      HQ.mem += size;
      HQ.made++;
      HQ.ms = HQ.ms * 0.7 + (performance.now() - t0) * 0.3;
      hqRoom();
    }
    (j.cb || []).forEach(function (f) {
      f(!!buf);
    });
    if (HQ.q.length) hqSoon(HQ.q[0].now ? 0 : HQ.q[0].deck === "units" ? 40 : 120);
    else
      setTimeout(function () {
        if (HQ.q.length || HQ.job) return;
        hqKit().sdForget();
        hqKit().SD.clips = {};
      }, 4000);
  }
  try {
    x = hqEntry(j.deck, j.id, j.v);
    hqMix(x, j.part).then(end, function (e) {
      HQ.err = e;
      HQ.miss++;
      end(null);
    });
  } catch (e) {
    HQ.err = e;
    HQ.miss++;
    end(null);
  }
}
/* something is going on that must not stutter */
function hqBusy() {
  return CS.run.length > 0 || FMV.acts.length > 0 || DDL.q.length > 0 || (!!ARN && (ABUSY || AQ.length > 0));
}
function hqSoon(ms) {
  if (HQ.tm) {
    if (ms) return;
    clearTimeout(HQ.tm);
  }
  HQ.tm = setTimeout(function () {
    if (ms && window.requestIdleCallback) window.requestIdleCallback(hqRun, { timeout: 1500 });
    else hqRun();
  }, ms);
  return undefined;
}
/* asks for a sound; now = before all others */
function hqAsk(deck, id, v, part, now, cb) {
  var k = hqKey(deck, id, v, part),
    j = HQ.job && HQ.job.k === k ? HQ.job : null;
  if (!j) {
    j = HQ.q.filter(function (q) {
      return q.k === k;
    })[0];
    if (j && now) HQ.q.splice(HQ.q.indexOf(j), 1);
    if (!j || now) {
      j = j || { k: k, deck: deck, id: id, v: v, part: part || "", cb: [] };
      if (now) {
        j.now = 1;
        HQ.q.unshift(j);
      } else HQ.q.push(j);
    }
  }
  if (cb) j.cb.push(cb);
  hqSoon(now ? 0 : 300);
}
/* starts a finished sound; t = ms from now of its second 0 (may lie in the past: then it starts in the middle) */
function hqStart(k, t, vol) {
  var b = HQ.b[k],
    c = sndAudio();
  if (!b || !c) return null;
  var s = c.createBufferSource(),
    g = c.createGain(),
    r = 1 + 0.05 * (Math.random() - 0.5),
    /* a little faster or slower each time, the hit stays where it is */
    at = t / 1000 + b.h * (1 - 1 / r),
    cap = hqPhone() ? 5 : 10;
  s.buffer = b.buf;
  s.playbackRate.value = r;
  g.gain.value = b.g * HQVOL * vol;
  s.connect(g);
  g.connect(SNDST.master);
  if (at >= 0) s.start(c.currentTime + at);
  else s.start(c.currentTime, -at * r);
  b.n++;
  b.t = performance.now();
  var o = { s: s, g: g, k: k, end: performance.now() + at * 1000 + b.buf.duration * 1000 };
  HQ.on = HQ.on.filter(function (x) {
    return x.end > performance.now();
  });
  HQ.on.push(o);
  while (HQ.on.length > cap) hqStop(HQ.on[0]);
  HQ.log.push(k + "@" + Math.round(t) + (vol < 1 ? "x" + vol : ""));
  if (HQ.log.length > 90) HQ.log.shift();
  SNDST.made++;
  return o;
}
/* fades out within a moment */
function hqStop(o) {
  if (!o) return;
  o.off = 1;
  HQ.on = HQ.on.filter(function (x) {
    return x !== o;
  });
  if (!o.s) return;
  try {
    var c = SNDST.ctx,
      v = o.g.gain.value;
    o.g.gain.setValueAtTime(v, c.currentTime);
    o.g.gain.linearRampToValueAtTime(0, c.currentTime + 0.12);
    o.s.stop(c.currentTime + 0.14);
  } catch (e) {}
}
/* plays a sound. o = {at, part, vol, late = ms it may come too late, lead = ms before the hit at which today's sound has to start, old = today's sound,
   mid = ms after its start at which it may still join in the middle, till = ms from now at which it fades out}.
   Gives back a handle for hqStop, or null when there is no such sound (the caller plays the one of before) */
function hqPlay(deck, id, v, o) {
  if (!hqCan()) return null;
  var x = null;
  try {
    x = hqEntry(deck, id, v);
  } catch (e) {
    HQ.err = e;
  }
  if (!x) return null;
  var part = o.part || "";
  if (part === "pre" && !x.E.in && !x.E.act && !x.E.end) return { off: 1 };
  if (part && part !== "pre" && !x.E[part]) part = "";
  var k = hqKey(deck, id, x.v, part),
    vol = o.vol || 1,
    t0 = performance.now() + (o.at || 0),
    h = { k: k },
    hit = t0 + (x.E.h || 0) * 1000,
    done = 0;
  function go() {
    if (h.off || done) return;
    done = 1;
    /* nothing to see that it belongs to: it simply starts when it is there */
    var a = hqStart(k, Math.max(o.late ? 0 : -1e9, t0 - performance.now()), vol);
    if (a) {
      h.s = a.s;
      h.g = a.g;
      HQ.on[HQ.on.indexOf(a)] = h;
      h.end = a.end;
      if (o.till)
        setTimeout(function () {
          hqStop(h);
        }, Math.max(0, t0 - (o.at || 0) + o.till - performance.now()));
    }
  }
  function old() {
    if (h.off || done) return;
    done = 1;
    h.old = 1;
    HQ.log.push("old " + k);
    if (o.old) o.old();
  }
  /* the same sound twice at the same moment is one sound */
  if (HQ.last[k] !== undefined && Math.abs(HQ.last[k] - t0) < 160) return { off: 1 };
  HQ.last[k] = t0;
  if (HQ.b[k]) {
    go();
    return h;
  }
  /* not ready: it is made now. At the last moment for today's sound it is decided which of the two plays */
  var by = part || (x.E.h || 0) > 0.3 ? hit - 30 : t0 + 120;
  if (o.mid) by = Math.max(by, t0 + o.mid);
  if (o.late) by = t0 + o.late;
  hqAsk(deck, id, x.v, part, 1, function (ok) {
    if (ok && performance.now() <= by) go();
    else old();
  });
  var t1 = performance.now(),
    dl = hit - (o.lead || 0) - t1;
  if (!o.late)
    setTimeout(
      function () {
        if (!done && performance.now() + Math.max(0, HQ.ms - (performance.now() - t1)) > by) old();
      },
      Math.max(0, dl)
    );
  return h;
}
/* ---------- cards ---------- */
/* the sound of a scene: in full for your own cards, of others only the hit, softer. hit = ms from now. false = today's sound plays */
function hqCard(W, hit, only) {
  var fx = W.fx,
    c = cardById(fx.cid),
    C = W.C,
    v = W.S && W.S[0] ? W.S[0].v : (W.X && W.X.v) || 0,
    mine = !!ctl(fx.k) || !fx.k,
    tr = TRAPT[fx.cid];
  if (!c || !C || !hqCan() || (tr && tr.hid && !fx.trig)) return false;
  if (!sndOk("card") || (!mine && sndPrivate(fx.cid, {}) && !fx.trig)) return true;
  var t = fxTier(fx.cid, fx, fx.trig ? "trig" : "play"),
    q = SNDCUE[fx.cid + "|" + (t || 2)],
    /* his word: of the cards of others only the hit */
    part = only || !mine ? "hit" : "";
  W.snd = hqPlay(c.deck, fx.cid, v, {
    at: hit - (C.hit || 0) * 1000,
    part: part,
    vol: mine ? 1 : HQHIT,
    lead: q && q.length ? q[0][1] : 550,
    old: function () {
      fxSound(fx);
    },
  });
  if (W.snd && t >= 3) musDip(1.8);
  return !!W.snd;
}
/* does the new drawing of this deck bring its own sound */
function hqDraws(dk) {
  return hqCan() && dlsOk(dk) && !!((hqKit().SDECK[dk] || {}).draw);
}
/* draw and discard: dk = deck or treasure, v = version of the scene */
function hqDeal(dk, kind, v) {
  if (!sndOk("deck") || !hqCan()) return false;
  return !!hqPlay(dk, kind, v, { at: 0, lead: 900, old: function () { sndDeckPlay(dk, kind, 0, 1500); } });
}
/* a deck is picked in the lobby */
function hqPick(dk) {
  return deckScreen() && !!hqPlay(dk, "pick", 0, { at: 0, late: 700, old: function () { uiSound("lock", dk); } });
}
/* ---------- what should be ready ---------- */
function hqHands() {
  var L = [],
    C = G.cards,
    first = [];
  function add(id, v) {
    var c = id && cardById(id);
    if (!c) return;
    for (var i = 0; i < 4; i++) if (!i || hqHas(c.deck, id, i)) (i ? L : first).push([c.deck, id, i, ""]);
  }
  /* the opening overview brings the draw sounds of all decks, one after the other */
  if (OV && !OV.fast && sndOk("deck")) OV.L.forEach(function (o) { if (ovScene(o) && !o.on && hqKit().SDECK[o.deck]) first.push([o.deck, "draw", 0, ""]); });
  if (cardScenes() && sndOk("card") && fxSt && fxSt.id) add(fxSt.id);
  actSeats().forEach(function (k) {
    if (!ctl(k) || (NET.role === "solo" && k !== acting)) return;
    var dk = (G.intro && G.intro.dk && G.intro.dk[k]) || "";
    if (cardScenes() && sndOk("card")) {
      (C.hand[k] || []).concat((C.th && C.th[k]) || []).forEach(function (id) {
        add(id);
      });
      (G.traps || []).forEach(function (t) {
        if (t.o === k)
          Object.keys(TRAPT).forEach(function (id) {
            if (TRAPT[id].t === t.t) add(id);
          });
      });
    }
    if (deckDeals() && !reduceMo() && sndOk("deck"))
      [dk, "treasure"].forEach(function (d) {
        if (hqKit().SDECK[d]) ["draw", "disc"].forEach(function (x) { first.push([d, x, 0, ""]); });
      });
  });
  /* last: the hits of the cards the others may play (their decks are known, their hands are not) */
  if (cardScenes() && sndOk("card"))
    actSeats().forEach(function (k) {
      var D = !ctl(k) && hqKit().SDECK[(G.intro && G.intro.dk && G.intro.dk[k]) || ""];
      if (D)
        Object.keys(D.cards).forEach(function (id) {
          if (D.cards[id].hit) L.push([G.intro.dk[k], id, 0, "hit"]);
        });
    });
  return hqUniq(swSmall().concat(G.ph !== undefined && PH[G.ph] === "Combat" ? swPhase() : [], first, swPhase(), L));
}
function hqUniq(L) {
  var s = {};
  return L.filter(function (x) {
    var k = x.join();
    return !s[k] && (s[k] = 1);
  });
}
function hqHas(deck, id, v) {
  var D = hqKit().SDECK[deck],
    E = D && (D.cards[id] || D[id]);
  return !!(E && E["v" + v]);
}
function hqWant() {
  if (!hqCan()) return;
  var game = perfGame() && G && G.cards && G.cards.hand && G.ph !== undefined;
  if (!game && document.hidden) return;
  var L = game ? hqHands() : swMenu(),
    sig = L.join();
  if (sig === HQ.want && !HQ.q.length) {
    /* played on a PC: another mix for the next time */
    if (!hqPhone() && !HQ.job)
      L.some(function (x) {
        var b = HQ.b[hqKey(x[0], x[1], x[2], x[3])];
        if (!b || !b.n || x[0] === "units" || performance.now() - b.t < 8000) return false;
        b.n = 0;
        hqAsk(x[0], x[1], x[2], x[3]);
        return true;
      });
    return;
  }
  HQ.want = sig;
  /* what is no longer needed is not made any more */
  HQ.q = HQ.q.filter(function (q) {
    return q.now;
  });
  var mem = 0,
    each = hqPhone() ? 3.5e5 : 1.1e6;
  L.forEach(function (x) {
    var b = HQ.b[hqKey(x[0], x[1], x[2], x[3])];
    mem += b ? b.size : x[0] === "units" ? swSize(x) : x[3] ? each * 0.5 : each;
    if (b) b.t = performance.now();
    else if (mem < hqCap()) hqAsk(x[0], x[1], x[2], x[3]);
  });
}
setInterval(function () {
  try {
    hqWant();
  } catch (e) {
    HQ.err = e;
  }
}, 1200);
window.RealmHQ = { st: HQ, kit: hqKit, play: hqPlay, stop: hqStop, ask: hqAsk, want: hqWant, hands: hqHands, card: hqCard, deal: hqDeal, pick: hqPick, can: hqCan, cap: hqCap, vol: HQVOL };
