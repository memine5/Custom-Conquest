/* ===== Momentum sounds (request BY): fast and whooshy. Quick air whooshes, boot scuffs, speed-line zips, sharp ticks and a snappy
   flash ping. one(t, n, B): t = size (1 Small, 2 Medium, 3 Big), n = spaces, B = ms offset. Sizes change length and fullness,
   not loudness. Everyone hears every effect. Nothing lingers. Timings follow the pictures in 964. */
(function () {
  var R = SNDREG;
  function whoosh(B, at, dur, g, down, key) {
    sndPlay(key || "whoosh", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "bandpass", f0: down ? 3200 : 600, f1: down ? 500 : 3400, q: 0.9, gain: g, atk: dur / 1000 / 3, wet: 0.1 });
    });
  }
  function zip(B, at, n, g) {
    sndPlay("zip", B + at, function () {
      for (var i = 0; i < Math.min(n, 8); i++) sndNoise({ at: B + at + i * 70, dur: 90, type: "bandpass", f0: 2400 + (i % 3) * 600, f1: 5200, q: 2, gain: g, atk: 0.004 });
    });
  }
  function scuff(B, at, g) {
    sndPlay("scuff", B + at, function () {
      sndNoise({ at: B + at, dur: 150, type: "lowpass", f0: 2200, f1: 400, q: 0.7, gain: g, atk: 0.006 });
    });
  }
  function stomp(B, at, g) {
    sndPlay("stomp", B + at, function () {
      sndTone({ at: B + at, dur: 150, type: "sine", f0: 120, f1: 55, gain: g, atk: 0.004 });
      sndNoise({ at: B + at, dur: 90, type: "lowpass", f0: 900, f1: 250, q: 0.8, gain: g * 0.5, atk: 0.003 });
    });
  }
  function tick(B, at, g) {
    sndPlay("tick", B + at, function () {
      sndTone({ at: B + at, dur: 60, type: "square", f0: 1500, f1: 1300, gain: g, atk: 0.001 });
    });
  }
  function ping(B, at, f, g) {
    sndPlay("ping", B + at, function () {
      sndTone({ at: B + at, dur: 380, type: "sine", f0: f, f1: f * 0.99, gain: g, atk: 0.003, wet: 0.2 });
    });
  }
  function crack(B, at, g) {
    sndPlay("crack", B + at, function () {
      sndNoise({ at: B + at, dur: 110, type: "highpass", f0: 3000, f1: 1500, q: 0.7, gain: g, atk: 0.002 });
      sndTone({ at: B + at, dur: 130, type: "triangle", f0: 800, f1: 200, gain: g * 0.6, atk: 0.002 });
    });
  }
  function snapf(B, at, g) {
    sndPlay("flag", B + at, function () {
      sndNoise({ at: B + at, dur: 100, type: "bandpass", f0: 1800, f1: 900, q: 1.5, gain: g, atk: 0.003 });
    });
  }
  /* the size layer: Medium adds a chevron whoosh and a ring ping, Big a deep swell and a second ping */
  function lay(t, B, at) {
    if (t < 2) return;
    whoosh(B, at, 500, 0.04, false);
    ping(B, at + 120, 1568, 0.04);
    if (t === 3) {
      sndPlay("swell", B + at, function () {
        sndTone({ at: B + at, dur: 1100, type: "sine", f0: 70, f1: 140, gain: 0.08, atk: 0.4, wet: 0.2 });
      });
      ping(B, at + 360, 2093, 0.035);
    }
  }
  function def(id, fn) {
    R[id] = { one: fn };
  }
  def("momentum-sprint", function (t, n, B) {
    zip(B, 0, 4 + t * 2, 0.04);
    whoosh(B, 0, sndSz(t, 550, 700, 850), 0.08, false);
    scuff(B, 100, 0.06);
    lay(t, B, 350);
  });
  def("momentum-bullet-time", function (t, n, B) {
    /* three rings at 0, 280 and 560, twelve clock ticks from 200, the hand sweeps for 1600 ms */
    for (var i = 0; i < 3; i++) ping(B, i * 280, 330 + i * 110, 0.05);
    for (var k = 0; k < 12; k++) tick(B, 220 + k * 90, 0.03);
    whoosh(B, 200, 1600, 0.05, true);
    lay(t, B, 500);
  });
  def("momentum-blink", function (t, n, B) {
    whoosh(B, 0, 200, 0.06, false);
    crack(B, 40, 0.07);
    ping(B, 260, 2093, 0.06);
    zip(B, 280, 3, 0.04);
    lay(t, B, 300);
  });
  def("momentum-strafe", function (t, n, B) {
    zip(B, 0, 3 + t, 0.05);
    scuff(B, 200, 0.06);
    lay(t, B, 300);
  });
  def("momentum-clean-break", function (t, n, B) {
    sndPlay("shing", B, function () {
      sndNoise({ at: B, dur: 320, type: "bandpass", f0: 2500, f1: 7000, q: 3, gain: 0.07, atk: 0.01, wet: 0.1 });
    });
    zip(B, 150, 3 + t, 0.04);
    lay(t, B, 350);
  });
  def("momentum-rapid-retreat", function (t, n, B) {
    whoosh(B, 0, sndSz(t, 650, 800, 950), 0.08, true);
    zip(B, 100, 4 + t, 0.035);
    scuff(B, 200, 0.06);
    lay(t, B, 350);
  });
  def("momentum-preemptive-strike", function (t, n, B) {
    crack(B, 0, 0.1);
    whoosh(B, 60, 450, 0.06, false);
    lay(t, B, 300);
  });
  def("momentum-flanking-maneuvers", function (t, n, B) {
    whoosh(B, 0, 900, 0.07, false);
    sndPlay("whoosh2", B + 120, function () {
      sndNoise({ at: B + 120, dur: 900, type: "bandpass", f0: 700, f1: 3000, q: 0.9, gain: 0.06, atk: 0.3, wet: 0.1 });
    });
    stomp(B, 560, 0.09);
    lay(t, B, 450);
  });
  def("momentum-rapid-deployment", function (t, n, B) {
    for (var i = 0; i < 2 + t; i++) snapf(B, i * 130, 0.06);
    scuff(B, 100, 0.06);
    whoosh(B, 0, 500, 0.05, false);
    lay(t, B, 400);
  });
  def("momentum-taxes", function (t, n, B) {
    for (var i = 0; i < 2 + t; i++) ping(B, i * 120, 1900 + i * 160, 0.05);
    whoosh(B, 100, 400, 0.04, false);
    lay(t, B, 350);
  });
  def("momentum-momentum", function (t, n, B) {
    zip(B, 0, 5 + t, 0.045);
    whoosh(B, 0, sndSz(t, 600, 750, 900), 0.09, false);
    stomp(B, 450, 0.09);
    lay(t, B, 350);
  });
  def("momentum-forced-march", function (t, n, B) {
    for (var i = 0; i < 2 + t; i++) stomp(B, i * 140, 0.08);
    scuff(B, 100, 0.05);
    whoosh(B, 100, 500, 0.04, false);
    lay(t, B, 450);
  });
  def("momentum-evasive-maneuvers", function (t, n, B) {
    whoosh(B, 0, 350, 0.07, false);
    whoosh(B, 120, 350, 0.06, true, "whoosh3");
    ping(B, 200, 1760, 0.06);
    lay(t, B, 350);
  });
  def("momentum-change-of-plans", function (t, n, B) {
    whoosh(B, 0, 600, 0.06, false);
    whoosh(B, 600, 600, 0.06, true);
    ping(B, 500, 1319, 0.05);
    lay(t, B, 500);
  });
})();
