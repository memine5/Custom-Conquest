/* ===== Sound kit (request BQ): effect sounds made in code with WebAudio, no files =====
   Nothing here plays during a normal game yet: the clips page uses it to review the sounds deck by deck.
   Rules: sounds follow the pictures (Small short and quiet, Medium fuller, Big long and deep), sounds never stack
   (one voice per kind at a time) and everything goes through one master gain and a soft limiter. */
var SNDST = { ctx: null, master: null, on: false, vol: 0.6, buses: {}, voice: {}, cur: null, made: 0, buf: null };
var SNDREG = {};
function sndCtx() {
  if (SNDST.ctx) return SNDST.ctx;
  var AC = typeof window !== "undefined" && (window.AudioContext || window.webkitAudioContext);
  if (!AC) return null;
  try {
    var c = new AC(),
      m = c.createGain(),
      k = c.createDynamicsCompressor();
    m.gain.value = SNDST.vol;
    k.threshold.value = -18;
    k.knee.value = 12;
    k.ratio.value = 6;
    k.attack.value = 0.004;
    k.release.value = 0.25;
    m.connect(k);
    k.connect(c.destination);
    SNDST.ctx = c;
    SNDST.master = m;
  } catch (e) {
    return null;
  }
  if (SNDST.ctx.state === "suspended" && SNDST.ctx.resume) SNDST.ctx.resume();
  return SNDST.ctx;
}
/* the context, but only while sound is switched on (so nothing is scheduled when it is off) */
function sndAudio() {
  return SNDST.on ? sndCtx() : null;
}
function sndSetOn(b) {
  SNDST.on = !!b;
  if (b) sndCtx();
}
function sndSetVol(v) {
  SNDST.vol = Math.max(0, Math.min(1, v));
  if (SNDST.master) SNDST.master.gain.value = SNDST.vol;
}
function sndBus(key) {
  var c = SNDST.ctx;
  if (!SNDST.buses[key]) {
    var b = c.createGain();
    b.gain.value = 1;
    b.connect(SNDST.master);
    SNDST.buses[key] = b;
  }
  return SNDST.buses[key];
}
function sndNoiseBuf(c) {
  if (SNDST.buf) return SNDST.buf;
  var n = c.sampleRate * 2,
    b = c.createBuffer(1, n, c.sampleRate),
    d = b.getChannelData(0);
  for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  SNDST.buf = b;
  return b;
}
/* echo + room tail: a few fading repeats and a long reverb, fed by voices that ask for o.wet (0-1) */
function sndSend(c) {
  if (SNDST.send) return SNDST.send;
  var inp = c.createGain();
  try {
    var n = c.sampleRate * 3,
      ir = c.createBuffer(1, n, c.sampleRate),
      d = ir.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    var cv = c.createConvolver(),
      wg = c.createGain();
    cv.buffer = ir;
    wg.gain.value = 0.5;
    inp.connect(cv);
    cv.connect(wg);
    wg.connect(SNDST.master);
  } catch (e) {}
  try {
    var dl = c.createDelay(2),
      fb = c.createGain(),
      lp = c.createBiquadFilter(),
      eg = c.createGain();
    dl.delayTime.value = 0.4;
    fb.gain.value = 0.45;
    lp.type = "lowpass";
    lp.frequency.value = 1300;
    eg.gain.value = 0.55;
    inp.connect(dl);
    dl.connect(lp);
    lp.connect(fb);
    fb.connect(dl);
    lp.connect(eg);
    eg.connect(SNDST.master);
  } catch (e) {}
  SNDST.send = inp;
  return inp;
}
function sndWet(c, g, w) {
  if (!w) return;
  var x = c.createGain();
  x.gain.value = w;
  g.connect(x);
  x.connect(sndSend(c));
}
/* soft clipping: makes a boom thicker */
function sndGrit(c, amt) {
  try {
    var ws = c.createWaveShaper(),
      k = new Float32Array(256);
    for (var i = 0; i < 256; i++) {
      var x = (i / 128) - 1;
      k[i] = Math.tanh(x * amt);
    }
    ws.curve = k;
    return ws;
  } catch (e) {
    return null;
  }
}
function sndEnv(p, t, d, g, atk) {
  p.setValueAtTime(0.0001, t);
  p.exponentialRampToValueAtTime(Math.max(0.0002, g), t + Math.min(atk || 0.01, d * 0.5));
  p.exponentialRampToValueAtTime(0.0001, t + d);
}
/* one voice of the same kind at a time: a second one starting within 160 ms is not made, it only lifts the first a little (at most about 1.5 dB) */
function sndPlay(key, at, fn) {
  var c = sndAudio();
  if (!c) return false;
  var now = c.currentTime * 1000 + (at || 0),
    v = SNDST.voice[key],
    b = sndBus(key);
  if (v !== undefined && Math.abs(v - now) < 160) {
    b.gain.value = Math.min(1.19, b.gain.value * 1.06);
    return false;
  }
  SNDST.voice[key] = now;
  b.gain.value = 1;
  SNDST.cur = key;
  try {
    fn();
  } finally {
    SNDST.cur = null;
  }
  return true;
}
function sndOut(c) {
  return sndBus(SNDST.cur || "misc");
}
/* filtered noise: o = {at, dur (ms), type, f0, f1, q, gain, atk} */
function sndNoise(o) {
  var c = sndAudio();
  if (!c) return;
  var t = c.currentTime + (o.at || 0) / 1000,
    d = o.dur / 1000,
    s = c.createBufferSource(),
    f = c.createBiquadFilter(),
    g = c.createGain();
  s.buffer = sndNoiseBuf(c);
  s.loop = true;
  f.type = o.type || "lowpass";
  f.Q.value = o.q || 1;
  f.frequency.setValueAtTime(o.f0, t);
  f.frequency.exponentialRampToValueAtTime(Math.max(30, o.f1 || o.f0), t + d);
  if (o.cut) {
    /* hold the level and stop dead, like a TV switching off (no fade) */
    g.gain.setValueAtTime(o.gain || 0.2, t);
    g.gain.setValueAtTime(o.gain || 0.2, t + d - 0.002);
    g.gain.linearRampToValueAtTime(0, t + d);
  } else sndEnv(g.gain, t, d, o.gain || 0.2, o.atk);
  s.connect(f);
  f.connect(g);
  g.connect(sndOut(c));
  sndWet(c, g, o.wet);
  s.start(t, Math.random() * 1.5);
  s.stop(t + d + 0.05);
  SNDST.made++;
}
/* a pitched tone that slides: o = {at, dur, type, f0, f1, gain, atk} */
function sndTone(o) {
  var c = sndAudio();
  if (!c) return;
  var t = c.currentTime + (o.at || 0) / 1000,
    d = o.dur / 1000,
    s = c.createOscillator(),
    g = c.createGain();
  s.type = o.type || "sine";
  s.frequency.setValueAtTime(o.f0, t);
  s.frequency.exponentialRampToValueAtTime(Math.max(20, o.f1 || o.f0), t + d);
  sndEnv(g.gain, t, d, o.gain || 0.2, o.atk);
  var gr = o.grit ? sndGrit(c, o.grit) : null;
  if (gr) {
    s.connect(gr);
    gr.connect(g);
  } else s.connect(g);
  g.connect(sndOut(c));
  sndWet(c, g, o.wet);
  s.start(t);
  s.stop(t + d + 0.05);
  SNDST.made++;
}
/* a low thump that falls in pitch with a noise crack on top: o = {at, dur, f0, f1, gain} */
function sndBoom(o) {
  sndTone({ at: o.at, dur: o.dur, type: "sine", f0: o.f0 || 110, f1: o.f1 || 32, gain: o.gain || 0.5, atk: 0.006, wet: o.wet, grit: o.grit });
  sndNoise({ at: o.at, dur: o.dur * 0.7, type: "lowpass", f0: 2600, f1: 160, q: 0.7, gain: (o.gain || 0.5) * 0.7, atk: 0.004, wet: o.wet });
}
/* n short pops spread over dur: fire crackle */
function sndCrackle(o) {
  var n = o.n || 6;
  for (var i = 0; i < n; i++) {
    var at = (o.at || 0) + (o.dur * (i + Math.random() * 0.8)) / n;
    sndNoise({ at: at, dur: 25 + Math.random() * 35, type: "bandpass", f0: 1800 + Math.random() * 3000, f1: 900 + Math.random() * 800, q: 2, gain: (o.gain || 0.1) * (0.5 + Math.random() * 0.8), atk: 0.002 });
  }
}
/* everyone hears every effect sound, wherever their units are (the old near/far rule was for lingering sounds, which no longer exist) */
function sndHears() {
  return true;
}
/* a card played in secret, or a hidden trap being placed: only its owner hears it */
function sndPrivate(cid, o) {
  if (o && o.place) return true;
  var c = typeof cardById === "function" ? cardById(cid) : null;
  return (typeof SEALIDS !== "undefined" && SEALIDS.secret.indexOf(cid) >= 0) || !!(c && /^Secret\./.test(c.text || ""));
}
/* plays a card's sound. o = {n: spaces, at: ms offset, mine: false when another player made it (default true), place: a hidden trap is being placed}.
   Secret cards and hidden trap placements are silent for everyone but their owner. returns nothing: effects make their one-off sound only, nothing lingers. */
function sndCardPlay(cid, t, o) {
  o = o || {};
  var r = SNDREG[cid];
  if (!r || (o.mine === false && sndPrivate(cid, o))) return null;
  r.one(t || 2, o.n || 1, o.at || 0);
  return null;
}
function sndSz(t, a, b, c) {
  return [a, b, c][(t || 2) - 1];
}
window.RealmSound = { st: SNDST, reg: SNDREG, play: sndCardPlay, ctx: sndCtx, setOn: sndSetOn, setVol: sndSetVol, hears: sndHears, priv: sndPrivate, voice: sndPlay };
/* ===== Turn flow and gold sounds (request CC): recipes only, the hooks are in 976 =====
   SNDUI[key](arg) plays one sound through the kit (one voice per kind, quiet band, nothing lingers).
   phase(name) a soft bell tone per phase rising through the turn, turn() the fuller call for a new turn,
   goldUp(amount) 1-6 coin pings, goldDown() a dull drop, lock() / unlock() / otherLock(), ally(), vote(), win(), lose(). */
var SNDPHT = { Draw: 262, Move: 294, Combat: 349, Conquest: 392, Recruit: 440, Income: 523 };
function sndCoins(amt) {
  return amt >= 51 ? 6 : amt >= 21 ? 5 : amt >= 11 ? 4 : amt >= 6 ? 3 : amt >= 3 ? 2 : 1;
}
/* a soft bell: a sine and a triangle an octave up, a faint room */
function sndBell(at, f, dur, gain, wet) {
  sndTone({ at: at, dur: dur, type: "triangle", f0: f, f1: f, gain: gain, atk: 0.012, wet: wet });
  sndTone({ at: at, dur: dur * 0.7, type: "sine", f0: f * 2, f1: f * 2, gain: gain * 0.35, atk: 0.008, wet: wet });
}
var SNDUI = {
  phase: function (name) {
    var f = SNDPHT[name];
    if (!f) return;
    sndPlay("ui-phase", 0, function () {
      sndBell(0, f, 380, 0.07, 0.25);
      sndNoise({ at: 0, dur: 40, type: "bandpass", f0: 2600, f1: 1800, q: 2, gain: 0.02, atk: 0.002 });
    });
  },
  turn: function () {
    sndPlay("ui-turn", 0, function () {
      sndBell(0, 392, 520, 0.09, 0.3);
      sndBell(240, 587, 760, 0.1, 0.35);
    });
  },
  goldUp: function (amt) {
    var n = sndCoins(amt || 1);
    sndPlay("ui-coin", 0, function () {
      for (var i = 0; i < n; i++) {
        var f = 2200 + ((i * 337) % 1000);
        sndTone({ at: i * 55, dur: 110, type: "sine", f0: f, f1: f * 0.97, gain: 0.05, atk: 0.001 });
        sndTone({ at: i * 55, dur: 70, type: "sine", f0: f * 1.5, f1: f * 1.45, gain: 0.02, atk: 0.001 });
      }
      sndNoise({ at: 0, dur: 40, type: "highpass", f0: 5000, f1: 4000, q: 0.6, gain: 0.015, atk: 0.002 });
    });
  },
  goldDown: function () {
    sndPlay("ui-spend", 0, function () {
      sndTone({ at: 0, dur: 140, type: "sine", f0: 190, f1: 110, gain: 0.09, atk: 0.003 });
      sndNoise({ at: 0, dur: 60, type: "lowpass", f0: 1400, f1: 400, q: 0.8, gain: 0.05, atk: 0.002 });
    });
  },
  lock: function () {
    sndPlay("ui-lock", 0, function () {
      sndNoise({ at: 0, dur: 30, type: "bandpass", f0: 3000, f1: 2000, q: 2, gain: 0.04, atk: 0.001 });
      [392, 494, 587].forEach(function (f, i) {
        sndTone({ at: 20 + i * 45, dur: 260, type: "triangle", f0: f, f1: f, gain: 0.05, atk: 0.01, wet: 0.15 });
      });
    });
  },
  unlock: function () {
    sndPlay("ui-lock", 0, function () {
      sndNoise({ at: 0, dur: 30, type: "bandpass", f0: 1800, f1: 1200, q: 2, gain: 0.035, atk: 0.001 });
      sndTone({ at: 10, dur: 140, type: "triangle", f0: 294, f1: 262, gain: 0.04, atk: 0.005 });
    });
  },
  otherLock: function () {
    sndPlay("ui-otherlock", 0, function () {
      sndTone({ at: 0, dur: 70, type: "sine", f0: 880, f1: 860, gain: 0.018, atk: 0.003 });
    });
  },
  ally: function () {
    sndPlay("ui-ally", 0, function () {
      sndTone({ at: 0, dur: 220, type: "sine", f0: 880, f1: 880, gain: 0.07, atk: 0.01, wet: 0.2 });
      sndTone({ at: 140, dur: 320, type: "sine", f0: 1175, f1: 1175, gain: 0.07, atk: 0.01, wet: 0.2 });
    });
  },
  vote: function () {
    sndPlay("ui-vote", 0, function () {
      sndBell(0, 660, 300, 0.05, 0.2);
    });
  },
  win: function () {
    sndPlay("ui-end", 0, function () {
      [523, 659, 784, 1047].forEach(function (f, i) {
        sndTone({ at: i * 150, dur: i === 3 ? 900 : 260, type: i === 3 ? "triangle" : "square", f0: f, f1: f, gain: 0.07, atk: 0.015, wet: 0.2 });
      });
      [523, 659, 784].forEach(function (f) {
        sndTone({ at: 600, dur: 1500, type: "triangle", f0: f, f1: f, gain: 0.045, atk: 0.08, wet: 0.35 });
      });
      sndTone({ at: 600, dur: 1500, type: "sine", f0: 131, f1: 131, gain: 0.08, atk: 0.1, wet: 0.2 });
    });
  },
  lose: function () {
    sndPlay("ui-end", 0, function () {
      sndTone({ at: 0, dur: 900, type: "sawtooth", f0: 233, f1: 156, gain: 0.04, atk: 0.06, wet: 0.35 });
      sndTone({ at: 0, dur: 900, type: "sine", f0: 117, f1: 78, gain: 0.08, atk: 0.06, wet: 0.2 });
      sndNoise({ at: 0, dur: 500, type: "lowpass", f0: 700, f1: 250, q: 0.7, gain: 0.03, atk: 0.08 });
    });
  },
};
function uiSound(key, arg) {
  if (SNDUI[key]) SNDUI[key](arg);
}
if (window.RealmSound) window.RealmSound.ui = uiSound;
/* ===== Battle and dice sounds (request CD): recipes only, the hooks are in 978 =====
   Gritty medieval: leather and steel, wooden thuds, rattling dice, a war drum for the start, a horn for the round menu.
   SNDBT[key](...) plays one sound through the kit (one voice per kind, quiet band, nothing lingers).
   Units fall into about 8 families (sndFamily): blade, magic, siege, beast, dragon, storm, ship, air; elites add a heavier thud. */
var SNDBTFAM = {
  foot: "blade", fighter: "blade", raider: "blade", general: "blade", rogue: "blade", infiltrator: "blade",
  wizard: "magic", archmage: "magic", priest: "magic", lich: "magic", abherald: "magic", abvessel: "magic", abmanif: "magic", faceless: "magic",
  siege: "siege", juggernaut: "siege", castle: "siege", fort: "siege", citadel: "siege",
  monster: "beast", chimera: "beast", abomination: "beast", hydra: "beast",
  dragon: "dragon",
  firstguardian: "vault",
  storm: "storm", maelstrom: "storm",
  warship: "ship",
  airship: "air",
  "boss-blood": "beast",
  "boss-momentum": "beast",
  "boss-beast": "beast",
  "boss-undead": "beast",
  "boss-stone": "siege",
  "boss-forge": "siege",
  "boss-spark": "dragon",
  "boss-smoke": "blade",
  "boss-illusion": "blade",
  "boss-nature": "blade",
  "boss-greed": "blade",
  "boss-fate": "magic",
  "boss-stars": "magic",
  "boss-eclipse": "magic",
  "boss-oath": "magic",
  "boss-pact": "magic",
  "boss-chord": "magic",
  "boss-arcana": "magic",
  "boss-sleet": "magic",
};
var SNDBTELITE = { lich: 1, infiltrator: 1, firstguardian: 1, juggernaut: 1, chimera: 1, raider: 1, general: 1, archmage: 1, airship: 1, maelstrom: 1, hydra: 1, citadel: 1, faceless: 1, "boss-blood": 1, "boss-momentum": 1, "boss-beast": 1, "boss-undead": 1, "boss-oath": 1, "boss-pact": 1, "boss-stone": 1, "boss-forge": 1, "boss-spark": 1, "boss-smoke": 1, "boss-illusion": 1, "boss-nature": 1, "boss-fate": 1, "boss-stars": 1, "boss-eclipse": 1, "boss-chord": 1, "boss-arcana": 1, "boss-sleet": 1 };
/* the family of a unit id; anything else is a plain thud */
function sndFamily(id) {
  return SNDBTFAM[id] || "plain";
}
function sndBtRnd(a, b) {
  return a + Math.random() * (b - a);
}
/* dice rattling in a cup for ms, then a landing clatter and one clink per hit (at most 4) */
function sndBtDice(n, side, ms, hits) {
  var dull = side >= 20,
    cl = Math.min(16, 4 + Math.round(n * 1.6)),
    dur = Math.max(0, ms);
  for (var i = 0; i < cl && dur > 0; i++) {
    var at = (dur * i) / cl + sndBtRnd(0, 25);
    sndNoise({ at: at, dur: 28, type: "bandpass", f0: dull ? sndBtRnd(1100, 2000) : sndBtRnd(2400, 4200), f1: dull ? 900 : 1800, q: 2.5, gain: 0.03 + (i % 3) * 0.006, atk: 0.001 });
  }
  var L = dur + 10;
  sndNoise({ at: L, dur: 90, type: "bandpass", f0: dull ? 1500 : 2800, f1: 900, q: 1.2, gain: 0.05, atk: 0.002 });
  sndTone({ at: L, dur: 90, type: "sine", f0: 190, f1: 120, gain: 0.04, atk: 0.002 });
  for (var j = 0; j < Math.min(4, hits || 0); j++) {
    var f = 2300 + j * 280;
    sndTone({ at: L + 60 + j * 70, dur: 150, type: "sine", f0: f, f1: f * 0.98, gain: 0.04, atk: 0.001 });
  }
}
/* the swing (a little before the hit) and the impact at lead ms; weight 2 = more than 1 damage or a kill */
function sndBtAttack(fam, weight, lead, elite) {
  var w = weight > 1 ? 1.35 : 1,
    L = Math.max(0, lead || 0),
    sw = Math.max(0, L - 170);
  if (fam === "blade") {
    sndNoise({ at: sw, dur: 150, type: "highpass", f0: 2800, f1: 6500, q: 0.8, gain: 0.04, atk: 0.01 });
    sndTone({ at: L, dur: 240, type: "sine", f0: 880, f1: 860, gain: 0.04 * w, atk: 0.001 });
    sndTone({ at: L, dur: 200, type: "sine", f0: 1330, f1: 1300, gain: 0.025 * w, atk: 0.001 });
    sndNoise({ at: L, dur: 50, type: "bandpass", f0: 2400, f1: 1200, q: 2, gain: 0.06 * w, atk: 0.001 });
  } else if (fam === "magic") {
    sndTone({ at: Math.max(0, L - 260), dur: 260, type: "sine", f0: 500, f1: 1500, gain: 0.03, atk: 0.04, wet: 0.2 });
    sndNoise({ at: L, dur: 120, type: "bandpass", f0: 3200, f1: 800, q: 1.5, gain: 0.06 * w, atk: 0.001 });
    sndTone({ at: L, dur: 200, type: "sine", f0: 240, f1: 90, gain: 0.07 * w, atk: 0.002, wet: 0.2 });
  } else if (fam === "siege") {
    sndTone({ at: Math.max(0, L - 300), dur: 300, type: "sawtooth", f0: 80, f1: 150, gain: 0.025, atk: 0.1 });
    sndBoom({ at: L, dur: 520, f0: 85, f1: 30, gain: 0.16 * w, wet: 0.2 });
  } else if (fam === "beast") {
    sndTone({ at: Math.max(0, L - 300), dur: 300, type: "sawtooth", f0: 120, f1: 80, gain: 0.04, atk: 0.05, grit: 4 });
    sndNoise({ at: L, dur: 90, type: "bandpass", f0: 900, f1: 500, q: 1.5, gain: 0.07 * w, atk: 0.001 });
    sndTone({ at: L, dur: 150, type: "sine", f0: 150, f1: 65, gain: 0.07 * w, atk: 0.002 });
  } else if (fam === "dragon") {
    sndNoise({ at: Math.max(0, L - 400), dur: 420, type: "lowpass", f0: 900, f1: 300, q: 0.8, gain: 0.06, atk: 0.1, wet: 0.2 });
    sndTone({ at: Math.max(0, L - 400), dur: 420, type: "sawtooth", f0: 92, f1: 58, gain: 0.04, atk: 0.1, grit: 4 });
    sndNoise({ at: L, dur: 380, type: "bandpass", f0: 400, f1: 1800, q: 0.9, gain: 0.06 * w, atk: 0.02, wet: 0.2 });
  } else if (fam === "vault") {
    /* stone doors grind, then crash shut */
    sndNoise({ at: Math.max(0, L - 700), dur: 620, type: "lowpass", f0: 420, f1: 700, q: 2, gain: 0.07, atk: 0.12, wet: 0.2 });
    sndTone({ at: Math.max(0, L - 700), dur: 620, type: "sawtooth", f0: 48, f1: 66, gain: 0.035, atk: 0.15, grit: 4 });
    sndBoom({ at: L, dur: 900, f0: 70, f1: 24, gain: 0.22 * w, wet: 0.4 });
    sndNoise({ at: L, dur: 140, type: "bandpass", f0: 1400, f1: 300, q: 0.9, gain: 0.11 * w, atk: 0.001, wet: 0.3 });
    sndTone({ at: L + 20, dur: 700, type: "sine", f0: 392, f1: 388, gain: 0.025, atk: 0.004, wet: 0.45 });
  } else if (fam === "storm") {
    sndNoise({ at: L, dur: 45, type: "highpass", f0: 2200, f1: 1500, q: 0.7, gain: 0.08 * w, atk: 0.001 });
    sndNoise({ at: L + 30, dur: 520, type: "lowpass", f0: 800, f1: 100, q: 0.7, gain: 0.07 * w, atk: 0.03, wet: 0.35 });
  } else if (fam === "ship") {
    sndBoom({ at: Math.max(0, L - 30), dur: 420, f0: 72, f1: 34, gain: 0.17 * w });
    sndNoise({ at: L + 80, dur: 320, type: "bandpass", f0: 1500, f1: 600, q: 0.8, gain: 0.05, atk: 0.02, wet: 0.15 });
  } else if (fam === "air") {
    sndNoise({ at: Math.max(0, L - 350), dur: 350, type: "bandpass", f0: 300, f1: 900, q: 1, gain: 0.04, atk: 0.1 });
    sndTone({ at: Math.max(0, L - 350), dur: 350, type: "sawtooth", f0: 70, f1: 110, gain: 0.025, atk: 0.1 });
    sndBoom({ at: L, dur: 380, f0: 92, f1: 40, gain: 0.13 * w });
  }
  /* the hit on the target: a short dull thud of leather and wood */
  sndTone({ at: L, dur: 130, type: "sine", f0: 140, f1: 70, gain: 0.06 * w, atk: 0.002 });
  sndNoise({ at: L, dur: 70, type: "lowpass", f0: 1200, f1: 300, q: 0.8, gain: 0.04 * w, atk: 0.002 });
  if (elite) sndBoom({ at: L, dur: 450, f0: 60, f1: 30, gain: 0.16, wet: 0.15 });
}
var SNDBT = {
  open: function () {
    sndPlay("bt-open", 0, function () {
      sndBoom({ at: 0, dur: 440, f0: 95, f1: 45, gain: 0.2, wet: 0.15 });
      sndBoom({ at: 270, dur: 380, f0: 85, f1: 42, gain: 0.12, wet: 0.15 });
      sndNoise({ at: 110, dur: 320, type: "bandpass", f0: 420, f1: 240, q: 3, gain: 0.025, atk: 0.04 });
    });
  },
  dice: function (n, side, ms, hits) {
    sndPlay("bt-dice", 0, function () {
      sndBtDice(n || 1, side || 6, ms === undefined ? 750 : ms, hits || 0);
    });
  },
  attack: function (fam, weight, lead, elite) {
    sndPlay("bt-atk", 0, function () {
      sndBtAttack(fam, weight || 1, lead || 0, !!elite);
    });
  },
  die: function (big) {
    sndPlay("bt-die", 0, function () {
      sndTone({ at: 0, dur: 260, type: "sine", f0: 330, f1: 110, gain: 0.04, atk: 0.003 });
      sndNoise({ at: 0, dur: 80, type: "lowpass", f0: 1500, f1: 400, q: 0.8, gain: 0.04, atk: 0.002 });
      if (big) sndBoom({ at: 40, dur: 600, f0: 55, f1: 28, gain: 0.12 });
    });
  },
  retreatRoll: function (ms) {
    sndPlay("bt-retreat", 0, function () {
      sndBtDice(2, 20, ms === undefined ? 800 : ms, 0);
    });
  },
  retreatWin: function () {
    sndPlay("bt-retreat", 0, function () {
      for (var i = 0; i < 6; i++) sndNoise({ at: i * 120, dur: 50, type: "lowpass", f0: 900, f1: 300, q: 0.8, gain: 0.04, atk: 0.003 });
      sndTone({ at: 300, dur: 520, type: "sawtooth", f0: 196, f1: 294, gain: 0.035, atk: 0.05, wet: 0.25 });
    });
  },
  retreatFail: function () {
    sndPlay("bt-retreat", 0, function () {
      sndTone({ at: 0, dur: 520, type: "sawtooth", f0: 147, f1: 110, gain: 0.04, atk: 0.04, wet: 0.2 });
      sndTone({ at: 0, dur: 520, type: "sine", f0: 98, f1: 80, gain: 0.07, atk: 0.04 });
    });
  },
  menu: function () {
    sndPlay("bt-menu", 0, function () {
      sndTone({ at: 0, dur: 260, type: "sawtooth", f0: 196, f1: 196, gain: 0.03, atk: 0.04, wet: 0.25 });
      sndTone({ at: 230, dur: 420, type: "sawtooth", f0: 262, f1: 262, gain: 0.035, atk: 0.04, wet: 0.25 });
    });
  },
  /* role: "new" the new owner, "old" the old owner, anything else a bystander; tIn = when the capture lands (ms) */
  castle: function (role, tIn) {
    var T = tIn || 1400;
    sndPlay("bt-castle", 0, function () {
      sndBoom({ at: 0, dur: 520, f0: 80, f1: 30, gain: 0.2 });
      sndNoise({ at: 0, dur: 160, type: "bandpass", f0: 1200, f1: 500, q: 1, gain: 0.05, atk: 0.002 });
      for (var i = 0; i < 4; i++) sndTone({ at: 500 + i * 260, dur: 160, type: "sine", f0: 100, f1: 60, gain: 0.06, atk: 0.003 });
      if (role === "new")
        [392, 523, 659, 784].forEach(function (f, i) {
          sndTone({ at: T + i * 120, dur: i === 3 ? 700 : 260, type: "triangle", f0: f, f1: f, gain: 0.05, atk: 0.015, wet: 0.25 });
        });
      else if (role === "old") sndTone({ at: T, dur: 700, type: "sawtooth", f0: 233, f1: 156, gain: 0.04, atk: 0.04, wet: 0.3 });
      else sndTone({ at: T, dur: 120, type: "sine", f0: 880, f1: 860, gain: 0.025, atk: 0.003 });
    });
  },
  dungeon: function () {
    sndPlay("bt-dungeon", 0, function () {
      sndTone({ at: 0, dur: 380, type: "sawtooth", f0: 150, f1: 230, gain: 0.025, atk: 0.06 });
      sndNoise({ at: 0, dur: 380, type: "bandpass", f0: 500, f1: 900, q: 4, gain: 0.02, atk: 0.06 });
      for (var i = 0; i < 8; i++) {
        var f = 2400 + ((i * 331) % 1200);
        sndTone({ at: 450 + i * 70, dur: 120, type: "sine", f0: f, f1: f * 0.97, gain: 0.035, atk: 0.001 });
      }
    });
  },
  /* win: true / false / null (nobody) */
  summary: function (win) {
    sndPlay("bt-sum", 0, function () {
      sndNoise({ at: 0, dur: 170, type: "bandpass", f0: 2000, f1: 4000, q: 0.8, gain: 0.03, atk: 0.02 });
      if (win === true)
        [523, 659].forEach(function (f, i) {
          sndTone({ at: 120 + i * 130, dur: 360, type: "triangle", f0: f, f1: f, gain: 0.045, atk: 0.01, wet: 0.2 });
        });
      else if (win === false) sndTone({ at: 120, dur: 420, type: "sine", f0: 147, f1: 120, gain: 0.07, atk: 0.02 });
    });
  },
};
function btSound(key) {
  if (SNDBT[key]) SNDBT[key].apply(null, Array.prototype.slice.call(arguments, 1));
}
if (window.RealmSound) {
  window.RealmSound.bt = btSound;
  window.RealmSound.family = sndFamily;
}
