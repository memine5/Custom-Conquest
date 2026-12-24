/* ===== Map events: one Big sound per event (Request IK) =====
   MEVSND[id](B): B = ms offset. "id#s" is a strike that happens again during an event. Made with the sound kit (945). */
var MEVSND = {};
(function () {
  function v(key, B, at, fn) {
    sndPlay("mev-" + key, B + at, fn);
  }
  function tone(B, at, dur, type, f0, f1, g, atk, wet) {
    sndTone({ at: B + at, dur: dur, type: type, f0: f0, f1: f1, gain: g, atk: atk || 0.02, wet: wet });
  }
  function noise(B, at, dur, type, f0, f1, g, atk, q, wet) {
    sndNoise({ at: B + at, dur: dur, type: type, f0: f0, f1: f1, q: q || 0.8, gain: g, atk: atk || 0.05, wet: wet });
  }
  function boom(B, at, dur, g, f0) {
    sndBoom({ at: B + at, dur: dur, f0: f0 || 100, f1: 28, gain: g, wet: 0.4 });
  }
  function bells(B, key, at, notes, step, dur, g, type) {
    v(key, B, at, function () {
      notes.forEach(function (f, i) {
        tone(B, at + i * step, dur, type || "sine", f, f, g, 0.01, 0.6);
        tone(B, at + i * step, dur * 0.6, "sine", f * 2.76, f * 2.76, g * 0.3, 0.005, 0.6);
      });
    });
  }
  /* a gentle morning: slow pastoral chord and two bird chirps */
  MEVSND.calm = function (B) {
    bells(B, "calm", 0, [262, 330, 392, 523], 260, 2400, 0.09, "triangle");
    v("bird", B, 1200, function () {
      [0, 130, 520, 640].forEach(function (d) {
        tone(B, 1200 + d, 90, "sine", 2300, 3400, 0.06, 0.005, 0.4);
      });
    });
  };
  MEVSND.frost = function (B) {
    v("wind", B, 0, function () {
      noise(B, 0, 3000, "bandpass", 900, 2600, 0.13, 0.9, 3, 0.5);
    });
    bells(B, "ice", 500, [2093, 1760, 2637, 1976, 3136], 170, 900, 0.06);
    v("crack", B, 1300, function () {
      sndCrackle({ at: B + 1300, dur: 1100, n: 18, gain: 0.14 });
      boom(B, 1300, 900, 0.3, 80);
    });
  };
  MEVSND.tide = function (B) {
    v("swell", B, 0, function () {
      noise(B, 0, 2600, "lowpass", 200, 1900, 0.3, 1.3, 0.7, 0.4);
      tone(B, 0, 2600, "sine", 44, 70, 0.25, 1);
    });
    v("crash", B, 1700, function () {
      boom(B, 1700, 1300, 0.45, 85);
      noise(B, 1700, 1800, "highpass", 2400, 900, 0.16, 0.02, 0.5, 0.5);
    });
  };
  MEVSND.cinder = function (B) {
    v("erupt", B, 0, function () {
      boom(B, 0, 1500, 0.5, 120);
      tone(B, 0, 2800, "sawtooth", 52, 34, 0.12, 0.2);
    });
    v("roar", B, 200, function () {
      noise(B, 200, 2600, "lowpass", 900, 300, 0.24, 0.5, 1, 0.3);
      sndCrackle({ at: B + 400, dur: 2200, n: 22, gain: 0.13 });
    });
    v("spit", B, 1100, function () {
      boom(B, 1100, 700, 0.3, 150);
      boom(B, 1750, 700, 0.25, 130);
    });
  };
  MEVSND.growth = function (B) {
    v("creak", B, 0, function () {
      tone(B, 0, 900, "sawtooth", 90, 150, 0.07, 0.3, 0.3);
      tone(B, 700, 900, "sawtooth", 110, 75, 0.06, 0.2, 0.3);
    });
    v("rustle", B, 200, function () {
      for (var i = 0; i < 9; i++) noise(B, 200 + i * 230, 260, "bandpass", 3200 - i * 150, 1600, 0.09, 0.08, 1.4);
    });
    bells(B, "bloom", 1400, [392, 494, 587, 740, 880], 150, 1100, 0.07, "triangle");
  };
  MEVSND.vaults = function (B) {
    v("bolt", B, 0, function () {
      boom(B, 0, 500, 0.35, 140);
      boom(B, 420, 500, 0.35, 120);
    });
    v("grind", B, 600, function () {
      noise(B, 600, 1600, "lowpass", 420, 180, 0.24, 0.2, 2, 0.6);
      tone(B, 600, 1600, "square", 62, 48, 0.07, 0.2, 0.6);
    });
    bells(B, "hall", 1700, [147, 220, 294], 240, 2000, 0.11);
  };
  MEVSND.sunder = function (B) {
    v("quake", B, 0, function () {
      tone(B, 0, 3200, "sine", 48, 26, 0.45, 0.3);
      noise(B, 0, 3000, "lowpass", 260, 90, 0.3, 0.5, 1);
    });
    v("split", B, 500, function () {
      [500, 850, 1250, 1500, 1950].forEach(function (t, i) {
        boom(B, t, 600, 0.3 + (i % 2) * 0.1, 90 + i * 14);
        noise(B, t, 120, "highpass", 2600, 1200, 0.12, 0.002);
      });
    });
  };
  MEVSND.storm = function (B) {
    v("howl", B, 0, function () {
      noise(B, 0, 3200, "bandpass", 300, 1100, 0.24, 1.1, 4, 0.3);
      noise(B, 900, 2300, "bandpass", 1300, 450, 0.15, 0.7, 5, 0.3);
    });
    v("thunder", B, 700, function () {
      [700, 1500, 2100].forEach(function (t) {
        noise(B, t, 90, "highpass", 4200, 1800, 0.18, 0.002);
        boom(B, t + 60, 1100, 0.34, 70);
      });
    });
  };
  MEVSND["storm#s"] = function (B) {
    v("howl", B, 0, function () {
      noise(B, 0, 1600, "bandpass", 400, 1400, 0.18, 0.4, 4);
      noise(B, 350, 90, "highpass", 4200, 1800, 0.14, 0.002);
      boom(B, 420, 800, 0.26, 75);
    });
  };
  MEVSND.star = function (B) {
    v("fall", B, 0, function () {
      tone(B, 0, 1050, "sine", 2400, 180, 0.13, 0.5, 0.4);
      noise(B, 0, 1050, "bandpass", 3000, 500, 0.14, 0.8, 1);
    });
    v("impact", B, 1050, function () {
      boom(B, 1050, 2300, 0.6, 130);
      noise(B, 1050, 1800, "lowpass", 3000, 200, 0.3, 0.005, 0.6, 0.6);
    });
    bells(B, "shine", 1700, [523, 784, 1047, 1568], 190, 1600, 0.07);
  };
  MEVSND.winds = function (B) {
    v("gust", B, 0, function () {
      [0, 800, 1600].forEach(function (t, i) {
        noise(B, t, 1200, "bandpass", 500 + i * 200, 2400, 0.16, 0.5, 2, 0.3);
      });
    });
    bells(B, "chime", 500, [880, 1175, 1319, 1760, 1319, 1568], 220, 900, 0.05);
  };
  MEVSND.blood = function (B) {
    v("bell", B, 0, function () {
      [0, 1100, 2200].forEach(function (t) {
        tone(B, t, 1500, "sine", 98, 96, 0.3, 0.005, 0.7);
        tone(B, t, 900, "sine", 233, 231, 0.1, 0.005, 0.7);
      });
    });
    v("choir", B, 300, function () {
      [146.8, 155.6, 220].forEach(function (f) {
        tone(B, 300, 2900, "sawtooth", f, f * 0.97, 0.04, 1.1, 0.7);
      });
    });
  };
  MEVSND.fog = function (B) {
    v("hush", B, 0, function () {
      noise(B, 0, 3400, "lowpass", 500, 320, 0.2, 1.4, 0.5, 0.6);
    });
    v("horn", B, 600, function () {
      tone(B, 600, 1200, "triangle", 123, 117, 0.16, 0.35, 0.8);
      tone(B, 2000, 1300, "triangle", 104, 98, 0.14, 0.35, 0.8);
    });
  };
  MEVSND.gates = function (B) {
    v("warp", B, 0, function () {
      tone(B, 0, 1500, "sine", 120, 960, 0.14, 0.6, 0.7);
      tone(B, 200, 1500, "sine", 960, 140, 0.11, 0.6, 0.7);
      tone(B, 500, 1800, "triangle", 233, 466, 0.09, 0.7, 0.7);
    });
    v("open", B, 1400, function () {
      boom(B, 1400, 800, 0.28, 160);
      noise(B, 1400, 1200, "bandpass", 1200, 5200, 0.1, 0.4, 6, 0.6);
    });
  };
  function coinsFall(B, at, n) {
    v("coins", B, at, function () {
      for (var i = 0; i < n; i++) {
        var t = at + i * 55 + Math.random() * 40,
          f = 2400 + Math.random() * 1600;
        tone(B, t, 160, "sine", f, f * 0.99, 0.055, 0.002, 0.3);
        tone(B, t, 90, "sine", f * 1.51, f * 1.5, 0.03, 0.002);
      }
    });
  }
  /* a cackle, then coins everywhere */
  MEVSND.goblin = function (B) {
    v("cackle", B, 200, function () {
      [0, 130, 260, 390, 520, 700].forEach(function (d, i) {
        tone(B, 200 + d, 110, "sawtooth", 640 - i * 45, 480 - i * 40, 0.09, 0.01, 0.3);
      });
    });
    coinsFall(B, 900, 26);
  };
  MEVSND["goblin#s"] = function (B) {
    v("yelp", B, 0, function () {
      tone(B, 0, 350, "sawtooth", 900, 260, 0.1, 0.01, 0.3);
    });
    coinsFall(B, 200, 34);
    bells(B, "won", 900, [523, 659, 784, 1047], 110, 900, 0.08, "triangle");
  };
  MEVSND.boss = function (B) {
    v("deep", B, 0, function () {
      tone(B, 0, 3400, "sawtooth", 41, 36, 0.2, 0.8, 0.5);
      tone(B, 0, 3400, "sawtooth", 43.6, 38, 0.16, 0.8, 0.5);
    });
    v("growl", B, 800, function () {
      for (var i = 0; i < 16; i++) tone(B, 800 + i * 90, 110, "sawtooth", 95 - i * 2, 60, 0.12, 0.02, 0.4);
    });
    v("slam", B, 1300, function () {
      boom(B, 1300, 1800, 0.55, 110);
      noise(B, 1300, 1400, "lowpass", 1400, 120, 0.22, 0.01, 0.8, 0.7);
    });
  };
  function strikes(B, key, list) {
    v(key, B, list[0], function () {
      list.forEach(function (t) {
        tone(B, t, 700, "sine", 1700, 260, 0.07, 0.3);
        boom(B, t + 700, 700, 0.3, 120);
        noise(B, t + 700, 500, "lowpass", 2200, 200, 0.14, 0.003);
      });
    });
  }
  MEVSND.sky = function (B) {
    strikes(B, "rain", [200, 500, 850, 1100, 1500, 1900, 2300]);
    v("sky", B, 0, function () {
      tone(B, 0, 3400, "sawtooth", 66, 58, 0.09, 1, 0.5);
    });
  };
  MEVSND["sky#s"] = function (B) {
    strikes(B, "rain", [0, 180, 420, 650]);
  };
  MEVSND.hoard = function (B) {
    v("deepsea", B, 0, function () {
      noise(B, 0, 3000, "lowpass", 380, 200, 0.22, 0.8, 0.8, 0.7);
      for (var i = 0; i < 14; i++) tone(B, 100 + i * 150 + Math.random() * 80, 110, "sine", 320 + Math.random() * 300, 900 + Math.random() * 500, 0.05, 0.01, 0.5);
    });
    bells(B, "treasure", 1100, [392, 523, 659, 784, 1047, 1319], 160, 1500, 0.08);
    coinsFall(B, 1900, 14);
  };
})();
