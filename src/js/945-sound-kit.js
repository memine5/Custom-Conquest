/* ===== Sound kit (request BQ): effect sounds made in code with WebAudio, no files =====
   Nothing here plays during a normal game yet: the clips page uses it to review the sounds deck by deck.
   Rules: sounds follow the pictures (Small short and quiet, Medium fuller, Big long and deep), sounds never stack
   (one voice per kind at a time, one shared lingering bed per kind) and everything goes through one master gain and a soft limiter. */
var SNDST = { ctx: null, master: null, on: false, vol: 0.6, buses: {}, voice: {}, beds: {}, cur: null, made: 0, buf: null };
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
  else Object.keys(SNDST.beds).forEach(function (k) { sndBedStop(k, true); });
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
  sndEnv(g.gain, t, d, o.gain || 0.2, o.atk);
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
/* a lingering bed (fire crackle, wall roar...): one shared loop per kind, counted so two marks never make two beds */
var SNDBED = {
  crackle: { type: "bandpass", f: 2400, q: 0.8, gain: 0.05, base: 0.004, pop: 1 },
  roar: { type: "lowpass", f: 420, q: 0.7, gain: 0.07 },
  torch: { type: "bandpass", f: 2700, q: 2.2, gain: 0.06, lfo: [9, 450], low: 0.05 },
  embers: { type: "bandpass", f: 3200, q: 1.2, gain: 0.03, base: 0.002, pop: 1 },
  redhot: { type: "lowpass", f: 300, q: 1.5, gain: 0.06, hum: 82 }
};
function sndBedOn(kind) {
  var b = SNDST.beds[kind];
  if (b) {
    b.n++;
    return;
  }
  var c = sndAudio(),
    d = SNDBED[kind];
  if (!c || !d) return;
  var s = c.createBufferSource(),
    f = c.createBiquadFilter(),
    g = c.createGain(),
    t = c.currentTime;
  s.buffer = sndNoiseBuf(c);
  s.loop = true;
  f.type = d.type;
  f.frequency.value = d.f;
  f.Q.value = d.q;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(d.base || d.gain, t + 0.5);
  s.connect(f);
  f.connect(g);
  g.connect(sndBus("bed-" + kind));
  s.start(t);
  var rec = { n: 1, s: s, g: g, o: null, ti: null };
  if (d.lfo) {
    var l = c.createOscillator(),
      lg = c.createGain();
    l.frequency.value = d.lfo[0];
    lg.gain.value = d.lfo[1];
    l.connect(lg);
    lg.connect(f.frequency);
    l.start(t);
    rec.l = l;
  }
  if (d.low) {
    var s2 = c.createBufferSource(),
      f2 = c.createBiquadFilter(),
      g2 = c.createGain();
    s2.buffer = sndNoiseBuf(c);
    s2.loop = true;
    f2.type = "lowpass";
    f2.frequency.value = 260;
    g2.gain.value = d.low;
    s2.connect(f2);
    f2.connect(g2);
    g2.connect(sndBus("bed-" + kind));
    s2.start(t, 0.7);
    rec.s2 = s2;
  }
  if (d.hum) {
    var o = c.createOscillator(),
      og = c.createGain();
    o.frequency.value = d.hum;
    og.gain.value = d.gain * 0.6;
    o.connect(og);
    og.connect(sndBus("bed-" + kind));
    o.start(t);
    rec.o = o;
  }
  if (d.pop)
    rec.ti = setInterval(function () {
      if (SNDST.on) sndNoise({ at: 0, dur: 30, type: "bandpass", f0: 2000 + Math.random() * 3000, f1: 1200, q: 2, gain: d.gain * 1.6, atk: 0.002 });
    }, 260 + Math.random() * 200);
  SNDST.beds[kind] = rec;
  SNDST.made++;
}
function sndBedStop(kind, now) {
  var b = SNDST.beds[kind],
    c = SNDST.ctx;
  if (!b) return;
  delete SNDST.beds[kind];
  if (b.ti) clearInterval(b.ti);
  try {
    var t = c.currentTime + (now ? 0.02 : 0.8);
    b.g.gain.cancelScheduledValues(c.currentTime);
    b.g.gain.setValueAtTime(Math.max(0.0001, b.g.gain.value), c.currentTime);
    b.g.gain.exponentialRampToValueAtTime(0.0001, t);
    b.s.stop(t + 0.05);
    if (b.o) b.o.stop(t + 0.05);
    if (b.l) b.l.stop(t + 0.05);
    if (b.s2) b.s2.stop(t + 0.05);
  } catch (e) {}
}
function sndBedOff(kind) {
  var b = SNDST.beds[kind];
  if (!b) return;
  if (--b.n <= 0) sndBedStop(kind, false);
}
/* who hears an effect: "mine" (you or an ally made it), "near" (an enemy effect on or next to your units or spaces) or "far" (an enemy effect elsewhere: silent, one-off and lingering alike) */
function sndHears(who) {
  return who === "mine" || who === "near";
}
/* plays a card's sound. o = {n: spaces, at: ms offset, who}. returns the lingering bed to start ({at, kind}) or null. */
function sndCardPlay(cid, t, o) {
  o = o || {};
  var r = SNDREG[cid];
  if (!r || !sndHears(o.who || "mine")) return null;
  r.one(t || 2, o.n || 1, o.at || 0);
  return r.lin ? { at: (o.at || 0) + r.lin.at, kind: r.lin.kind } : null;
}
function sndSz(t, a, b, c) {
  return [a, b, c][(t || 2) - 1];
}
window.RealmSound = { st: SNDST, reg: SNDREG, play: sndCardPlay, ctx: sndCtx, setOn: sndSetOn, setVol: sndSetVol, bedOn: sndBedOn, bedOff: sndBedOff, hears: sndHears, voice: sndPlay };
