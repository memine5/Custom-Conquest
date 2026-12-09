/* ===== Salt sounds (request BR): deep and wet. Sub-bass swells, bubbling, sloshing water, distant whale drones, tentacle squelches and whispers.
   one(t, n, B): t = size (1 Small, 2 Medium, 3 Big), n = spaces, B = ms offset. Sizes change length and depth, not loudness. */
(function () {
  var R = SNDREG;
  function swell(B, at, dur, f0, f1, g) {
    sndPlay("swell", B + at, function () {
      sndTone({ at: B + at, dur: dur, type: "sine", f0: f0, f1: f1, gain: g, atk: dur / 1000 / 2, wet: 0.35 });
      sndNoise({ at: B + at, dur: dur, type: "lowpass", f0: 140, f1: 90, q: 1, gain: g * 0.5, atk: dur / 1000 / 2 });
    });
  }
  function slosh(B, at, dur, g, up) {
    sndPlay("slosh", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "lowpass", f0: up ? 220 : 900, f1: up ? 1000 : 240, q: 0.9, gain: g, atk: dur / 1000 / 3, wet: 0.3 });
      sndNoise({ at: B + at + dur * 0.3, dur: dur * 0.7, type: "bandpass", f0: 600, f1: 300, q: 0.7, gain: g * 0.5, atk: 0.1 });
    });
  }
  function bubbles(B, at, n, g) {
    sndPlay("bubbles", B + at, function () {
      for (var i = 0; i < Math.min(n, 14); i++) {
        var a = B + at + i * (60 + Math.random() * 90),
          f = 260 + Math.random() * 380;
        sndTone({ at: a, dur: 90 + Math.random() * 60, type: "sine", f0: f, f1: f * 2.1, gain: g * (0.6 + Math.random() * 0.6), atk: 0.004 });
      }
    });
  }
  function squelch(B, at, g) {
    sndPlay("squelch", B + at, function () {
      sndNoise({ at: B + at, dur: 200, type: "bandpass", f0: 1000, f1: 180, q: 3, gain: g, atk: 0.005, wet: 0.2 });
      sndTone({ at: B + at, dur: 160, type: "sine", f0: 420, f1: 110, gain: g * 0.8, atk: 0.005 });
    });
  }
  function whale(B, at, dur, f0, f1, g) {
    sndPlay("whale", B + at, function () {
      sndTone({ at: B + at, dur: dur, type: "triangle", f0: f0, f1: f1, gain: g, atk: dur / 1000 / 3, wet: 0.6 });
      sndTone({ at: B + at, dur: dur, type: "sine", f0: f0 * 1.008, f1: f1 * 1.012, gain: g * 0.8, atk: dur / 1000 / 3, wet: 0.6 });
    });
  }
  function whisper(B, at, dur, g) {
    sndPlay("whisper", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "bandpass", f0: 1900, f1: 900, q: 6, gain: g, atk: dur / 1000 / 3, wet: 0.5 });
      sndNoise({ at: B + at + 120, dur: dur, type: "bandpass", f0: 2700, f1: 1500, q: 7, gain: g * 0.8, atk: dur / 1000 / 3, wet: 0.5 });
    });
  }
  function thump(B, at, dur, g, f0) {
    sndPlay("boom", B + at, function () {
      sndBoom({ at: B + at, dur: dur, f0: f0 || 90, f1: 28, gain: g, wet: 0.3 });
    });
  }
  function snap(B, at, g) {
    sndPlay("snap", B + at, function () {
      sndNoise({ at: B + at, dur: 70, type: "highpass", f0: 1500, f1: 800, q: 0.7, gain: g, atk: 0.003 });
    });
  }
  function chime(B, at, f, g) {
    sndPlay("chime" + (f | 0), B + at, function () {
      sndTone({ at: B + at, dur: 1100, type: "sine", f0: f, f1: f * 0.995, gain: g, atk: 0.01, wet: 0.7 });
    });
  }
  function dust(B, at, dur, g) {
    sndPlay("dust", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "bandpass", f0: 1400, f1: 500, q: 0.7, gain: g, atk: 0.02 });
    });
  }
  function cap(n) {
    return Math.min(n, 12);
  }
  R["sleet-abyssal-aid"] = {
    one: function (t, n, B) {
      bubbles(B, 0, 8, 0.06);
      swell(B, 100, 1300, 80, 130, 0.3);
      slosh(B, 300, 1100, 0.14, true);
      squelch(B, 450, 0.2);
      thump(B, 950, 320, 0.28, 80);
    }
  };
  R["sleet-deep-ones-landing"] = {
    one: function (t, n, B) {
      swell(B, 0, sndSz(t, 1000, 1400, 1900), 70, 110, 0.28);
      bubbles(B, 100, sndSz(t, 6, 9, 13), 0.06);
      slosh(B, 200, sndSz(t, 900, 1300, 1800) + cap(n) * 40, 0.14, true);
      squelch(B, 400, 0.2);
      thump(B, 650, sndSz(t, 260, 360, 480), 0.3, 85);
      squelch(B, 900, 0.17);
      dust(B, 700, 500, 0.06);
    }
  };
  R["sleet-tsunami"] = {
    one: function (t, n, B) {
      var d = sndSz(t, 1400, 1900, 2600) + cap(n) * 50;
      slosh(B, 0, d, 0.2, true);
      swell(B, 0, d, 55, 90, 0.34);
      thump(B, 450, sndSz(t, 500, 800, 1200), sndSz(t, 0.4, 0.5, 0.6), 75);
      sndPlay("crash", B + 500, function () {
        sndNoise({ at: B + 500, dur: sndSz(t, 900, 1300, 1900), type: "lowpass", f0: 3200, f1: 250, q: 0.7, gain: 0.3, atk: 0.01, wet: 0.5 });
      });
      if (t >= 2) whale(B, 600, sndSz(t, 0, 1800, 2600), 120, 80, 0.12);
    }
  };
  R["sleet-tentacle-snare"] = {
    one: function (t, n, B) {
      squelch(B, 0, 0.22);
      squelch(B, 200, 0.2);
      squelch(B, 420, 0.18);
      snap(B, 600, 0.16);
      slosh(B, 300, 1100, 0.12, false);
      bubbles(B, 500, 6, 0.06);
      swell(B, 100, 1100, 70, 100, 0.22);
    }
  };
  R["sleet-frozen-gaze"] = {
    one: function (t, n, B) {
      whale(B, 0, 1700, 130, 190, 0.16);
      whisper(B, 200, 1500, 0.07);
      swell(B, 0, 1500, 60, 85, 0.26);
      snap(B, 350, 0.1);
      squelch(B, 700, 0.18);
      squelch(B, 920, 0.15);
    }
  };
  R["sleet-whispering-blizzard"] = {
    one: function (t, n, B) {
      var d = sndSz(t, 1800, 2400, 3200);
      slosh(B, 0, d, 0.15, true);
      whisper(B, 150, d, 0.08);
      swell(B, 0, d, 60, 95, 0.24);
      bubbles(B, 300, sndSz(t, 6, 9, 13), 0.05);
      if (t >= 2) whale(B, 400, d - 600, 150, 100, 0.1);
    }
  };
  R["sleet-iceberg"] = {
    one: function (t, n, B) {
      swell(B, 0, 1100, 45, 75, 0.36);
      thump(B, 700, 600, 0.4, 70);
      snap(B, 760, 0.18);
      slosh(B, 600, 1500, 0.17, false);
      bubbles(B, 400, 10, 0.07);
      squelch(B, 1100, 0.14);
    }
  };
  R["sleet-gift-of-the-deep"] = {
    one: function (t, n, B) {
      swell(B, 0, 1100, 70, 100, 0.2);
      bubbles(B, 100, 8, 0.06);
      [740, 988, 1319].forEach(function (f, i) {
        chime(B, 450 + i * 160, f, 0.07);
      });
      slosh(B, 200, 900, 0.1, true);
    }
  };
  R["sleet-trawl"] = {
    one: function (t, n, B) {
      slosh(B, 0, 1000, 0.13, false);
      squelch(B, 200, 0.2);
      squelch(B, 380, 0.17);
      swell(B, 100, 1100, 70, 105, 0.2);
      bubbles(B, 500, 7, 0.06);
      chime(B, 950, 880, 0.08);
    }
  };
  R["sleet-spreading-madness"] = {
    one: function (t, n, B) {
      whisper(B, 0, 1800, 0.1);
      sndPlay("madness", B, function () {
        sndTone({ at: B, dur: 1800, type: "sine", f0: 233, f1: 262, gain: 0.1, atk: 0.8, wet: 0.5 });
        sndTone({ at: B, dur: 1800, type: "sine", f0: 247, f1: 277, gain: 0.1, atk: 0.8, wet: 0.5 });
      });
      swell(B, 100, 1700, 55, 80, 0.26);
      squelch(B, 400, 0.16);
      squelch(B, 650, 0.14);
      thump(B, 900, 380, 0.26, 75);
    }
  };
  R["sleet-siren-song"] = {
    one: function (t, n, B) {
      whale(B, 0, 1900, 330, 440, 0.1);
      [523, 659, 587, 784].forEach(function (f, i) {
        chime(B, 200 + i * 300, f, 0.08);
      });
      bubbles(B, 100, 6, 0.05);
      slosh(B, 900, 1200, 0.1, false);
    }
  };
  R["sleet-delirium"] = {
    one: function (t, n, B) {
      sndPlay("madness", B, function () {
        sndTone({ at: B, dur: 2200, type: "sine", f0: 190, f1: 320, gain: 0.1, atk: 1, wet: 0.5 });
        sndTone({ at: B, dur: 2200, type: "sine", f0: 202, f1: 340, gain: 0.1, atk: 1, wet: 0.5 });
      });
      whisper(B, 100, 2000, 0.1);
      swell(B, 0, 2000, 60, 90, 0.24);
      sndPlay("spiral", B + 200, function () {
        sndNoise({ at: B + 200, dur: 1800, type: "bandpass", f0: 400, f1: 3000, q: 4, gain: 0.07, atk: 0.5, wet: 0.4 });
      });
      thump(B, 800, 340, 0.22, 80);
    }
  };
  R["sleet-drowned-dominion"] = {
    one: function (t, n, B) {
      var d = sndSz(t, 1500, 2100, 2900) + cap(n) * 40;
      slosh(B, 0, d, 0.18, true);
      swell(B, 0, d, 60, 95, 0.3);
      sndPlay("foam", B + 300, function () {
        sndNoise({ at: B + 300, dur: d - 500, type: "highpass", f0: 2500, f1: 4500, q: 0.6, gain: 0.05, atk: 0.4 });
      });
      thump(B, d - 600, 420, 0.28, 80);
      chime(B, d - 400, 659, 0.07);
    }
  };
  R["sleet-sea-monster"] = {
    one: function (t, n, B) {
      sndPlay("crash", B, function () {
        sndNoise({ at: B, dur: 800, type: "lowpass", f0: 3000, f1: 250, q: 0.7, gain: 0.3, atk: 0.01, wet: 0.4 });
      });
      thump(B, 50, 500, 0.36, 90);
      squelch(B, 300, 0.2);
      squelch(B, 520, 0.18);
      sndPlay("roar", B + 650, function () {
        sndTone({ at: B + 650, dur: 900, type: "sawtooth", f0: 110, f1: 55, gain: 0.14, atk: 0.05, wet: 0.5, grit: 3 });
      });
      thump(B, 1500, 420, 0.32, 80);
      dust(B, 1520, 600, 0.06);
    }
  };
  R["sleet-abyssal-ascension"] = {
    one: function (t, n, B) {
      whale(B, 0, 2200, 110, 170, 0.14);
      swell(B, 0, 2200, 50, 85, 0.34);
      sndPlay("runes", B + 100, function () {
        [660, 880, 990].forEach(function (f, i) {
          sndTone({ at: B + 100 + i * 120, dur: 900, type: "sine", f0: f, f1: f * 1.01, gain: 0.05, atk: 0.02, wet: 0.7 });
        });
      });
      sndPlay("pillar", B + 300, function () {
        sndNoise({ at: B + 300, dur: 1500, type: "bandpass", f0: 300, f1: 2500, q: 2, gain: 0.1, atk: 0.8, wet: 0.4 });
      });
      squelch(B, 500, 0.18);
      squelch(B, 750, 0.16);
      thump(B, 1000, 500, 0.3, 80);
    }
  };
  /* the evolutions (the page plays them by id#stage; the game will play them from the evolution queue) */
  [2, 3].forEach(function (st) {
    R["sleet-abyssal-ascension#" + st] = {
      one: function (t, n, B) {
        var d = st === 2 ? 1900 : 2600;
        whale(B, 0, d, 100 + st * 15, 160 + st * 20, 0.14);
        swell(B, 0, d, 55, 80, 0.3);
        squelch(B, 300, 0.2);
        squelch(B, 520, 0.18);
        if (st === 3) squelch(B, 760, 0.16);
        whisper(B, 200, d - 400, 0.07);
        thump(B, 700, sndSz(st === 2 ? 2 : 3, 0, 400, 650), st === 2 ? 0.3 : 0.4, 75);
        bubbles(B, 400, st === 2 ? 8 : 12, 0.06);
      }
    };
  });
  /* the Faceless One awakens (the picture: 1 s of dark with eldritch whispers, the eye snaps open at about 1.35 s, "THE FACELESS ONE HAS AWOKEN"
     pops with it, the eye closes at about 5 s): a low drone, a hard crack on the open, a drowned roar, haunting whispers, a slow close */
  R["sleet-abyssal-ascension#4"] = {
    one: function (t, n, B) {
      var X = B + 1330;
      sndPlay("drone", B, function () {
        sndTone({ at: B, dur: 5600, type: "sine", f0: 36, f1: 30, gain: 0.45, atk: 0.3, wet: 0.4 });
        sndTone({ at: B, dur: 5600, type: "sine", f0: 72, f1: 60, gain: 0.18, atk: 0.3, wet: 0.4 });
      });
      /* before the eye opens: eldritch whispers creep in from nothing, with a rising shimmer and a low uneasy swell */
      sndPlay("prewhisper", B + 80, function () {
        [[1800, 900, 0], [2800, 1400, 180], [1300, 650, 360], [3400, 1700, 520], [2300, 1100, 700]].forEach(function (w) {
          sndNoise({ at: B + 80 + w[2], dur: 1150, type: "bandpass", f0: w[0], f1: w[1], q: 8, gain: 0.07 + w[2] / 9000, atk: 0.6, wet: 0.75 });
        });
        sndTone({ at: B + 100, dur: 1200, type: "sine", f0: 300, f1: 620, gain: 0.05, atk: 0.9, wet: 0.85 });
        sndTone({ at: B + 300, dur: 1000, type: "sine", f0: 233, f1: 466, gain: 0.05, atk: 0.8, wet: 0.85 });
      });
      /* the open: crack, thump and a flash of high shimmer */
      sndPlay("boom", X, function () {
        sndTone({ at: X, dur: 2600, type: "sine", f0: 85, f1: 26, gain: 0.95, atk: 0.006, grit: 2.5, wet: 0.5 });
        sndNoise({ at: X, dur: 130, type: "highpass", f0: 900, f1: 400, q: 0.5, gain: 0.8, atk: 0.002, wet: 0.7 });
        sndNoise({ at: X, dur: 2400, type: "lowpass", f0: 2800, f1: 170, q: 0.7, gain: 0.4, atk: 0.01, wet: 0.6 });
      });
      /* the drowned roar: a gurgling growl under water, with bubbles bursting through it */
      sndPlay("roar", X + 40, function () {
        sndTone({ at: X + 40, dur: 2700, type: "sawtooth", f0: 96, f1: 46, gain: 0.3, atk: 0.12, grit: 3, wet: 0.55 });
        sndTone({ at: X + 40, dur: 2700, type: "sawtooth", f0: 102, f1: 50, gain: 0.22, atk: 0.12, grit: 3, wet: 0.55 });
        sndNoise({ at: X + 40, dur: 2700, type: "lowpass", f0: 520, f1: 140, q: 1.4, gain: 0.3, atk: 0.15, wet: 0.4 });
      });
      sndPlay("gurgle", X + 100, function () {
        for (var i = 0; i < 14; i++) {
          var a = X + 100 + i * (120 + Math.random() * 90),
            f = 110 + Math.random() * 170;
          sndTone({ at: a, dur: 110 + Math.random() * 80, type: "sine", f0: f, f1: f * 2.4, gain: 0.12, atk: 0.006, wet: 0.3 });
        }
      });
      /* haunting whispers: several voices of breathy, drifting noise and a wavering ghost tone, rising out of the roar */
      sndPlay("whisper", X + 150, function () {
        [[2100, 1000, 0], [3000, 1500, 260], [1500, 700, 520], [2600, 1200, 800]].forEach(function (w) {
          sndNoise({ at: X + 150 + w[2], dur: 2600, type: "bandpass", f0: w[0], f1: w[1], q: 7, gain: 0.11, atk: 0.5, wet: 0.7 });
        });
      });
      sndPlay("ghost", X + 200, function () {
        sndTone({ at: X + 200, dur: 3200, type: "sine", f0: 560, f1: 330, gain: 0.07, atk: 0.8, wet: 0.85 });
        sndTone({ at: X + 500, dur: 2900, type: "sine", f0: 415, f1: 247, gain: 0.06, atk: 0.8, wet: 0.85 });
      });
      /* the eye closes: a slow downward sigh and one last soft thump */
      sndPlay("close", B + 4800, function () {
        sndNoise({ at: B + 4800, dur: 900, type: "lowpass", f0: 900, f1: 80, q: 1, gain: 0.16, atk: 0.05, wet: 0.5 });
        sndBoom({ at: B + 5000, dur: 600, f0: 60, f1: 24, gain: 0.3, wet: 0.5 });
      });
    }
  };
})();
