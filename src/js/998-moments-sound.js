/* ===== Sounds of the big moments (Request JB) =====
   Recipes for the scenes in 998-moments and 998-battle-drama, on the shared kit (one voice per kind, nothing lingers). Battle moments
   belong to the "battle" kind in Settings, a kingdom going out and the end scene to "turn". */
function momDrum(at, f, g, d) {
  sndTone({ at: at, dur: d || 420, type: "sine", f0: f * 1.9, f1: f, gain: g, atk: 0.003, wet: 0.12 });
  sndNoise({ at: at, dur: 110, type: "lowpass", f0: 900, f1: 160, q: 0.7, gain: g * 0.55, atk: 0.002 });
}
var MOMSND = {
  /* cracks, stone coming down, a beat of nothing, the new banner */
  capital: function (who) {
    [250, 380, 510].forEach(function (t, i) {
      sndNoise({ at: t, dur: 70, type: "bandpass", f0: 2600 - i * 500, f1: 900, q: 1.6, gain: 0.07, atk: 0.001 });
    });
    [700, 830, 960, 1090, 1230].forEach(function (t, i) {
      sndNoise({ at: t, dur: 420, type: "lowpass", f0: 700 - i * 60, f1: 90, q: 0.8, gain: 0.13 - i * 0.012, atk: 0.01 });
      momDrum(t + 40, 48 + (i % 2) * 9, 0.13, 380);
    });
    momDrum(1900, 55, 0.2, 700);
    var N = who === "old" ? [220, 208, 175] : who === "new" ? [294, 392, 494] : [262, 330, 392];
    N.forEach(function (f, i) {
      sndTone({ at: 1900 + i * 90, dur: 900, type: "sawtooth", f0: f, f1: f * (who === "old" ? 0.97 : 1), gain: 0.028, atk: 0.05, wet: 0.3 });
      sndTone({ at: 1900 + i * 90, dur: 900, type: "triangle", f0: f / 2, f1: f / 2, gain: 0.05, atk: 0.04, wet: 0.2 });
    });
  },
  /* a low horn that sinks */
  out: function () {
    [
      [0, 1500, 147, 145],
      [900, 1500, 110, 98],
    ].forEach(function (q) {
      sndTone({ at: q[0], dur: q[1], type: "sawtooth", f0: q[2], f1: q[3], gain: 0.035, atk: 0.16, wet: 0.35 });
      sndTone({ at: q[0], dur: q[1], type: "sine", f0: q[2] / 2, f1: q[3] / 2, gain: 0.1, atk: 0.12, wet: 0.15 });
      sndNoise({ at: q[0], dur: q[1], type: "bandpass", f0: q[2] * 3, f1: q[3] * 2, q: 1.5, gain: 0.012, atk: 0.2 });
    });
  },
  /* cloth, then the two banners meet */
  banner: function (at) {
    sndNoise({ at: Math.max(0, at - 210), dur: 220, type: "bandpass", f0: 500, f1: 1900, q: 0.9, gain: 0.07, atk: 0.15 });
    momDrum(at, 44, 0.24, 760);
    momDrum(at + 20, 82, 0.12, 300);
    sndTone({ at: at, dur: 420, type: "square", f0: 990, f1: 940, gain: 0.018, atk: 0.001, wet: 0.35 });
    sndTone({ at: at, dur: 420, type: "square", f0: 1490, f1: 1420, gain: 0.012, atk: 0.001, wet: 0.35 });
  },
  /* the killing blow: a deep hit and the air going out */
  blow: function (el) {
    momDrum(0, el ? 38 : 46, 0.26, 800);
    sndNoise({ at: 20, dur: 520, type: "lowpass", f0: 1400, f1: 110, q: 0.8, gain: 0.09, atk: 0.004 });
    sndTone({ at: 30, dur: 640, type: "triangle", f0: 196, f1: 49, gain: 0.07, atk: 0.01, wet: 0.2 });
  },
  /* fireworks: a whistle and a soft crackle for each */
  fire: function (ds) {
    ds.forEach(function (t, i) {
      t *= gqK();
      if (i % 2 === 0) sndTone({ at: Math.max(0, t - 420), dur: 400, type: "sine", f0: 500, f1: 1500, gain: 0.012, atk: 0.1 });
      momDrum(t, 58 + (i % 3) * 8, 0.09, 380);
      sndNoise({ at: t + 60, dur: 420, type: "highpass", f0: 3800, f1: 5200, q: 0.6, gain: 0.014, atk: 0.02 });
    });
  },
};
function momSound(key, a) {
  try {
    if (!sndOk(key === "out" || key === "fire" ? "turn" : "battle")) return;
    MOM.snd = key;
    sndPlay("mom-" + key, 0, function () {
      MOMSND[key](a);
    });
  } catch (e) {}
}
