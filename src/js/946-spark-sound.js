/* ===== Spark sounds (request BQ): one recipe per card, read the size t (1 Small, 2 Medium, 3 Big) and n (spaces) =====
   one(t, n, B): B = ms offset of the effect. lin = the lingering bed that stays while the marks stay on the map. */
(function () {
  var R = SNDREG;
  function flame(B, at, dur, g) {
    sndPlay("flame", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "lowpass", f0: 700, f1: 1100, q: 0.8, gain: g, atk: 0.12 });
      sndNoise({ at: B + at, dur: dur * 0.8, type: "bandpass", f0: 1500, f1: 700, q: 0.6, gain: g * 0.5, atk: 0.1 });
    });
  }
  function crack(B, at, dur, n, g) {
    sndPlay("crackle", B + at, function () {
      sndCrackle({ at: B + at, dur: dur, n: Math.min(n, 22), gain: g });
    });
  }
  function boom(B, at, dur, g, f0) {
    sndPlay("boom", B + at, function () {
      sndBoom({ at: B + at, dur: dur, f0: f0 || 120, f1: 30, gain: g });
    });
  }
  function whoosh(B, at, dur, f0, f1, g) {
    sndPlay("whoosh", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "bandpass", f0: f0, f1: f1, q: 0.9, gain: g, atk: dur / 1000 / 3 });
    });
  }
  function scale(n) {
    return Math.min(1.3, 0.9 + n * 0.03);
  }
  R["spark-ignite"] = {
    one: function (t, n, B) {
      sndPlay("hiss", B, function () {
        sndNoise({ at: B, dur: 140, type: "highpass", f0: 3500, f1: 7000, q: 0.5, gain: 0.1, atk: 0.004 });
      });
      boom(B, 60, sndSz(t, 260, 380, 520), sndSz(t, 0.22, 0.3, 0.4), 95);
      flame(B, 120, sndSz(t, 900, 1300, 1800), sndSz(t, 0.1, 0.13, 0.17));
      crack(B, 300, sndSz(t, 700, 1000, 1500), sndSz(t, 5, 9, 16), 0.12);
    },
    lin: { at: 900, kind: "crackle" }
  };
  R["spark-hurl-torch"] = {
    one: function (t, n, B) {
      whoosh(B, 0, 820, 350, 1500, 0.12);
      boom(B, 850, sndSz(t, 240, 360, 500), sndSz(t, 0.22, 0.3, 0.4), 105);
      flame(B, 880, sndSz(t, 900, 1300, 1700), sndSz(t, 0.1, 0.13, 0.16));
      crack(B, 1000, 1200, sndSz(t, 5, 9, 14), 0.12);
    },
    lin: { at: 1300, kind: "crackle" }
  };
  R["spark-wildfire"] = {
    one: function (t, n, B) {
      boom(B, 0, 400, 0.3 * scale(n), 90);
      whoosh(B, 50, sndSz(t, 1500, 1900, 2400), 400, 1800, 0.13);
      flame(B, 150, sndSz(t, 1500, 2000, 2600), 0.14);
      crack(B, 300, sndSz(t, 1200, 1600, 2200), sndSz(t, 8, 14, 22), 0.12);
    },
    lin: { at: 1000, kind: "crackle" }
  };
  R["spark-scorched-earth"] = {
    one: function (t, n, B) {
      var d = sndSz(t, 1800, 2400, 3200);
      sndPlay("rumble", B, function () {
        sndTone({ at: B, dur: d, type: "sine", f0: 58, f1: 36, gain: 0.3, atk: 0.3 });
        sndNoise({ at: B, dur: d, type: "lowpass", f0: 260, f1: 110, q: 1, gain: 0.16, atk: 0.4 });
      });
      for (var i = 0; i < sndSz(t, 3, 5, 8); i++)
        (function (at) {
          sndPlay("snap" + (i % 2), B + at, function () {
            sndNoise({ at: B + at, dur: 70, type: "highpass", f0: 1800, f1: 900, q: 0.7, gain: 0.16, atk: 0.003 });
          });
        })(300 + i * (d / 9));
      crack(B, 800, d - 600, sndSz(t, 6, 10, 16), 0.1);
    },
    lin: { at: 2600, kind: "embers" }
  };
  R["spark-wall-of-fire"] = {
    one: function (t, n, B) {
      boom(B, 0, 300, 0.22, 90);
      whoosh(B, 0, sndSz(t, 1200, 1600, 2200), 300, 2000, 0.15);
      flame(B, 200, sndSz(t, 1200, 1800, 2400), 0.15);
      crack(B, 500, 1200, sndSz(t, 6, 10, 14), 0.1);
    },
    lin: { at: 1100, kind: "torch" }
  };
  R["spark-fireball"] = {
    one: function (t, n, B) {
      sndPlay("whistle", B, function () {
        sndTone({ at: B, dur: 1000, type: "triangle", f0: 280, f1: 1300, gain: 0.07, atk: 0.2 });
      });
      whoosh(B, 0, 1050, 500, 2200, 0.13);
      var d = sndSz(t, 700, 1100, 1700) + Math.min(n, 12) * 25;
      boom(B, 1100, d, sndSz(t, 0.4, 0.55, 0.7), 140);
      sndPlay("debris", B + 1150, function () {
        sndNoise({ at: B + 1150, dur: d, type: "lowpass", f0: 3000, f1: 300, q: 0.7, gain: 0.2, atk: 0.01 });
      });
      crack(B, 1400, 1500, sndSz(t, 6, 12, 20), 0.12);
    },
    lin: { at: 1700, kind: "crackle" }
  };
  R["spark-firestorm"] = {
    one: function (t, n, B) {
      var d = sndSz(t, 2200, 2800, 3600);
      whoosh(B, 0, d, 300, 1500, 0.15);
      flame(B, 100, d, 0.12);
      crack(B, 200, d, sndSz(t, 14, 20, 24), 0.12);
    },
    lin: { at: 1700, kind: "crackle" }
  };
  R["spark-ember-trap"] = {
    one: function (t, n, B) {
      sndPlay("snap", B, function () {
        sndNoise({ at: B, dur: 60, type: "highpass", f0: 2500, f1: 1200, q: 0.7, gain: 0.25, atk: 0.002 });
      });
      boom(B, 40, sndSz(t, 260, 360, 480), sndSz(t, 0.22, 0.3, 0.4), 100);
      flame(B, 100, sndSz(t, 900, 1300, 1700), 0.11);
      crack(B, 250, 900, sndSz(t, 5, 8, 12), 0.12);
    },
    lin: { at: 700, kind: "crackle" }
  };
  R["spark-rising-heat"] = {
    one: function (t, n, B) {
      var d = sndSz(t, 1500, 2000, 2600);
      sndPlay("shimmer", B, function () {
        sndTone({ at: B, dur: d, type: "sine", f0: 380, f1: 520, gain: 0.05, atk: 0.5 });
        sndTone({ at: B, dur: d, type: "sine", f0: 384, f1: 526, gain: 0.05, atk: 0.5 });
        sndNoise({ at: B, dur: d, type: "bandpass", f0: 2200, f1: 3600, q: 3, gain: 0.04, atk: 0.5 });
      });
      flame(B, 200, d - 300, 0.06);
    }
  };
  R["spark-kindle"] = {
    one: function (t, n, B) {
      flame(B, 0, 900, 0.07);
      sndPlay("chime", B + 300, function () {
        [880, 1175, 1568, 1760].forEach(function (f, i) {
          sndTone({ at: B + 300 + i * 120, dur: 500, type: "triangle", f0: f, f1: f * 0.99, gain: 0.07, atk: 0.005 });
        });
      });
      sndPlay("flick", B + 800, function () {
        sndNoise({ at: B + 800, dur: 120, type: "bandpass", f0: 3000, f1: 1500, q: 1.5, gain: 0.08, atk: 0.004 });
      });
    }
  };
  R["spark-volcanic-fumes"] = {
    one: function (t, n, B) {
      sndPlay("vent", B, function () {
        sndNoise({ at: B, dur: sndSz(t, 700, 900, 1100), type: "bandpass", f0: 2400, f1: 1500, q: 1.2, gain: 0.15, atk: 0.05 });
        sndTone({ at: B, dur: 700, type: "sine", f0: 70, f1: 55, gain: 0.2, atk: 0.1 });
      });
      boom(B, 900, sndSz(t, 260, 360, 480), sndSz(t, 0.22, 0.3, 0.4), 100);
      flame(B, 950, 1200, 0.1);
    },
    lin: { at: 900, kind: "crackle" }
  };
  R["spark-smouldering-ruins"] = {
    one: function (t, n, B) {
      var d = sndSz(t, 1800, 2300, 2900);
      sndPlay("rumble", B, function () {
        sndTone({ at: B, dur: d, type: "sine", f0: 52, f1: 40, gain: 0.16, atk: 0.4 });
      });
      sndPlay("hiss", B + 100, function () {
        sndNoise({ at: B + 100, dur: d, type: "bandpass", f0: 1800, f1: 1100, q: 0.8, gain: 0.05, atk: 0.4 });
      });
      crack(B, 600, d - 500, sndSz(t, 5, 8, 12), 0.09);
    },
    lin: { at: 1200, kind: "embers" }
  };
  R["spark-backflash"] = {
    one: function (t, n, B) {
      sndPlay("zap", B, function () {
        sndTone({ at: B, dur: 450, type: "sawtooth", f0: 180, f1: 700, gain: 0.07, atk: 0.02 });
        sndTone({ at: B + 250, dur: 450, type: "sawtooth", f0: 200, f1: 800, gain: 0.07, atk: 0.02 });
      });
      boom(B, 600, sndSz(t, 300, 420, 560), sndSz(t, 0.25, 0.33, 0.42), 120);
      crack(B, 700, 900, sndSz(t, 5, 9, 14), 0.1);
    }
  };
  R["spark-napalm"] = {
    one: function (t, n, B) {
      sndPlay("splash", B, function () {
        sndNoise({ at: B, dur: 500, type: "bandpass", f0: 900, f1: 500, q: 0.7, gain: 0.16, atk: 0.02 });
      });
      whoosh(B, 700, 900, 300, 1600, 0.14);
      boom(B, 800, 450, 0.4, 100);
      boom(B, 1500, 400, 0.33, 120);
      flame(B, 1000, 2400, 0.13);
      crack(B, 1400, 1800, 14, 0.12);
    },
    lin: { at: 2000, kind: "crackle" }
  };
  /* Blaze of Glory: ignition when played, red-hot hum while it waits, then (at Combat start) the star build-up and the BOOM */
  R["spark-blaze-of-glory"] = {
    one: function (t, n, B) {
      sndPlay("hiss", B, function () {
        sndNoise({ at: B, dur: 160, type: "highpass", f0: 3000, f1: 7000, q: 0.5, gain: 0.12, atk: 0.004 });
      });
      boom(B, 60, 450, 0.36, 100);
      whoosh(B, 80, 900, 400, 1800, 0.12);
      flame(B, 200, 1500, 0.12);
      crack(B, 400, 1500, 10, 0.12);
    },
    lin: { at: 600, kind: "redhot" }
  };
  R["spark-blaze-of-glory#boom"] = {
    one: function (t, n, B) {
      sndPlay("buildup", B, function () {
        sndTone({ at: B, dur: 2000, type: "sine", f0: 110, f1: 1100, gain: 0.16, atk: 1.2 });
        sndTone({ at: B, dur: 2000, type: "sawtooth", f0: 55, f1: 550, gain: 0.05, atk: 1.2 });
        sndNoise({ at: B, dur: 2000, type: "highpass", f0: 400, f1: 6000, q: 0.6, gain: 0.1, atk: 1.4 });
      });
      var X = B + 2100;
      sndPlay("boom", X, function () {
        /* body: a gritty sub thump, a mid punch and a hard crack, all feeding the echo */
        sndTone({ at: X, dur: 3400, type: "sine", f0: 80, f1: 24, gain: 1, atk: 0.008, grit: 2.5, wet: 0.5 });
        sndTone({ at: X, dur: 900, type: "triangle", f0: 190, f1: 45, gain: 0.8, atk: 0.005, grit: 4, wet: 0.4 });
        sndNoise({ at: X, dur: 700, type: "lowpass", f0: 1100, f1: 110, q: 0.8, gain: 0.9, atk: 0.004, wet: 0.5 });
        sndNoise({ at: X, dur: 140, type: "highpass", f0: 900, f1: 400, q: 0.5, gain: 0.8, atk: 0.002, wet: 0.7 });
        sndNoise({ at: X, dur: 4200, type: "lowpass", f0: 4000, f1: 180, q: 0.7, gain: 0.5, atk: 0.01, wet: 0.6 });
      });
      sndPlay("thunder", X + 300, function () {
        sndNoise({ at: X + 300, dur: 4600, type: "lowpass", f0: 320, f1: 90, q: 1, gain: 0.35, atk: 0.4, wet: 0.5 });
        sndTone({ at: X + 200, dur: 4400, type: "sine", f0: 48, f1: 30, gain: 0.35, atk: 0.3 });
      });
      sndPlay("debris", X + 400, function () {
        sndNoise({ at: X + 400, dur: 2400, type: "bandpass", f0: 1600, f1: 600, q: 0.6, gain: 0.14, atk: 0.05 });
      });
      crack(B, 2800, 2600, 20, 0.12);
    }
  };
})();
