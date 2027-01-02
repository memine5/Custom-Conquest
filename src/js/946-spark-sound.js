/* ===== Spark sounds (request BQ): one recipe per card, read the size t (1 Small, 2 Medium, 3 Big) and n (spaces) =====
   one(t, n, B): B = ms offset of the effect. */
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
  /* Every card but Blaze of Glory: a short strike (his wish). A short run-up, the hit at H, whose own voices end by H + 500, then a soft echo
     that fades until H + 900 and is much quieter than the strike (echo; t346). Where the hit falls in the old pictures is in SNDCUE (972); the new scenes put H on their own hit. */
  var H = 550;
  /* an explosion */
  function bang(B, at, t, g, f0) {
    boom(B, at, sndSz(t, 300, 380, 470), sndSz(t, 0.3, 0.4, 0.52) * (g || 1), f0 || 115);
  }
  /* a space catches fire: it roars, never a bang */
  function roar(B, at, dur, g) {
    sndPlay("flame", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "lowpass", f0: 1300, f1: 380, q: 0.8, gain: 0.3 * g, atk: 0.03 });
      sndNoise({ at: B + at, dur: dur * 0.7, type: "bandpass", f0: 1700, f1: 600, q: 0.6, gain: 0.13 * g, atk: 0.02 });
      sndTone({ at: B + at, dur: dur * 0.8, type: "sine", f0: 92, f1: 52, gain: 0.24 * g, atk: 0.02 });
    });
  }
  function snap(B, at, g) {
    sndPlay("snap", B + at, function () {
      sndNoise({ at: B + at, dur: 60, type: "highpass", f0: 2400, f1: 1100, q: 0.7, gain: g, atk: 0.002 });
    });
  }
  function echo(B, t) {
    sndPlay("echo", B + H + 120, function () {
      var g = sndSz(t, 0.09, 0.105, 0.12);
      sndNoise({ at: B + H + 120, dur: 780, type: "lowpass", f0: 900, f1: 260, q: 0.6, gain: g, atk: 0.1 });
      sndTone({ at: B + H + 120, dur: 650, type: "sine", f0: 74, f1: 48, gain: g * 0.8, atk: 0.1 });
    });
  }
  function card(id, one) {
    R["spark-" + id] = {
      one: function (t, n, B) {
        one(t, n, B);
        echo(B, t);
      },
    };
  }
  card("ignite", function (t, n, B) {
    sndPlay("hiss", B + H - 150, function () {
      sndNoise({ at: B + H - 150, dur: 150, type: "highpass", f0: 3500, f1: 6500, q: 0.5, gain: 0.08, atk: 0.01 });
    });
    roar(B, H, 480, sndSz(t, 0.9, 1.1, 1.3));
  });
  card("hurl-torch", function (t, n, B) {
    whoosh(B, H - 430, 430, 350, 1500, 0.12);
    roar(B, H, 480, sndSz(t, 0.9, 1.1, 1.3));
    snap(B, H + 10, 0.12);
  });
  card("wildfire", function (t, n, B) {
    whoosh(B, H - 380, 480, 300, 1700, 0.13);
    roar(B, H, 480, 1.1 * scale(n));
    roar(B, H + 130, 340, 0.7);
  });
  card("scorched-earth", function (t, n, B) {
    whoosh(B, H - 400, 420, 220, 900, 0.12);
    roar(B, H, 490, sndSz(t, 1.1, 1.3, 1.5));
    for (var i = 0; i < sndSz(t, 2, 3, 4); i++) snap(B, H + 60 + i * 95, 0.13);
  });
  card("wall-of-fire", function (t, n, B) {
    whoosh(B, H - 450, 480, 300, 2000, 0.15);
    roar(B, H, 480, sndSz(t, 1, 1.2, 1.4));
  });
  card("fireball", function (t, n, B) {
    sndPlay("whistle", B + 50, function () {
      sndTone({ at: B + 50, dur: H - 50, type: "triangle", f0: 1250, f1: 420, gain: 0.07, atk: 0.1 });
    });
    whoosh(B, 50, H - 50, 500, 2200, 0.13);
    bang(B, H, t, 1.3, 140);
    sndPlay("debris", B + H + 20, function () {
      sndNoise({ at: B + H + 20, dur: 440, type: "lowpass", f0: 3000, f1: 260, q: 0.7, gain: sndSz(t, 0.14, 0.18, 0.22), atk: 0.01 });
    });
  });
  card("firestorm", function (t, n, B) {
    whoosh(B, H - 500, 560, 250, 1700, 0.17);
    roar(B, H, 490, sndSz(t, 1.1, 1.3, 1.5));
    whoosh(B, H + 100, 380, 1400, 380, 0.12);
  });
  card("ember-trap", function (t, n, B) {
    snap(B, H - 60, 0.25);
    roar(B, H, 460, sndSz(t, 0.9, 1.1, 1.3));
  });
  card("rising-heat", function (t, n, B) {
    sndPlay("shimmer", B + H - 480, function () {
      sndTone({ at: B + H - 480, dur: 560, type: "sine", f0: 380, f1: 620, gain: 0.05, atk: 0.3 });
      sndTone({ at: B + H - 480, dur: 560, type: "sine", f0: 384, f1: 628, gain: 0.05, atk: 0.3 });
    });
    roar(B, H, 480, 0.9);
  });
  card("kindle", function (t, n, B) {
    roar(B, H - 300, 420, 0.4);
    sndPlay("chime", B + H, function () {
      [880, 1175, 1568, 1760].forEach(function (f, i) {
        sndTone({ at: B + H + i * 55, dur: 490 - i * 55, type: "triangle", f0: f, f1: f * 0.99, gain: 0.07, atk: 0.005 });
      });
    });
  });
  card("volcanic-fumes", function (t, n, B) {
    sndPlay("vent", B + H - 450, function () {
      sndNoise({ at: B + H - 450, dur: 460, type: "bandpass", f0: 2400, f1: 1500, q: 1.2, gain: 0.14, atk: 0.1 });
    });
    bang(B, H, t, 1, 100);
  });
  card("smouldering-ruins", function (t, n, B) {
    whoosh(B, H - 300, 320, 300, 1100, 0.12);
    roar(B, H, 480, sndSz(t, 1, 1.15, 1.3));
    snap(B, H + 20, 0.2);
    snap(B, H + 190, 0.14);
  });
  card("backflash", function (t, n, B) {
    sndPlay("zap", B + H - 350, function () {
      sndTone({ at: B + H - 350, dur: 360, type: "sawtooth", f0: 180, f1: 800, gain: 0.07, atk: 0.02 });
    });
    bang(B, H, t, 0.9, 120);
  });
  card("napalm", function (t, n, B) {
    whoosh(B, H - 350, 360, 300, 1500, 0.13);
    sndPlay("splash", B + H, function () {
      sndNoise({ at: B + H, dur: 260, type: "bandpass", f0: 1000, f1: 450, q: 0.7, gain: 0.16, atk: 0.006 });
    });
    bang(B, H, t, 1, 105);
    roar(B, H + 60, 420, 1);
  });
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
    }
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
