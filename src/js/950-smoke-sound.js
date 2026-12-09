/* ===== Smoke sounds (request BS): soft and sneaky. Airy hisses and puffs, muffled thumps, cloth rustles and a soft blade shing.
   one(t, n, B): t = size (1 Small, 2 Medium, 3 Big), n = spaces, B = ms offset. Sizes change length and fullness, not loudness.
   Everyone hears every effect. Nothing lingers. */
(function () {
  var R = SNDREG;
  function puff(B, at, dur, g) {
    sndPlay("puff", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "bandpass", f0: 1500, f1: 600, q: 0.8, gain: g, atk: dur / 1000 / 3, wet: 0.2 });
      sndNoise({ at: B + at + 40, dur: dur * 0.8, type: "lowpass", f0: 500, f1: 200, q: 0.7, gain: g * 0.6, atk: dur / 1000 / 3 });
    });
  }
  function thump(B, at, dur, g) {
    sndPlay("thump", B + at, function () {
      sndTone({ at: B + at, dur: dur, type: "sine", f0: 120, f1: 45, gain: g, atk: 0.008, wet: 0.15 });
      sndNoise({ at: B + at, dur: dur * 0.5, type: "lowpass", f0: 700, f1: 150, q: 0.7, gain: g * 0.5, atk: 0.004 });
    });
  }
  function rustle(B, at, n, g) {
    sndPlay("rustle", B + at, function () {
      for (var i = 0; i < Math.min(n, 6); i++) sndNoise({ at: B + at + i * 70, dur: 90, type: "bandpass", f0: 2400 + i * 200, f1: 1400, q: 1.2, gain: g * (0.6 + Math.random() * 0.5), atk: 0.01 });
    });
  }
  function shing(B, at, g) {
    sndPlay("shing", B + at, function () {
      sndNoise({ at: B + at, dur: 260, type: "bandpass", f0: 2500, f1: 7500, q: 5, gain: g, atk: 0.004, wet: 0.2 });
      sndTone({ at: B + at, dur: 300, type: "sine", f0: 3200, f1: 5200, gain: g * 0.25, atk: 0.004 });
    });
  }
  function whoosh(B, at, dur, g) {
    sndPlay("whoosh", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "bandpass", f0: 400, f1: 2200, q: 0.9, gain: g, atk: dur / 1000 / 2, wet: 0.2 });
    });
  }
  function ghost(B, at, dur, g) {
    sndPlay("ghost", B + at, function () {
      sndTone({ at: B + at, dur: dur, type: "sine", f0: 520, f1: 780, gain: g, atk: dur / 1000 / 3, wet: 0.6 });
      sndTone({ at: B + at, dur: dur, type: "sine", f0: 525, f1: 790, gain: g * 0.7, atk: dur / 1000 / 3, wet: 0.6 });
    });
  }
  function sting(B, at, g) {
    sndPlay("sting", B + at, function () {
      sndTone({ at: B + at, dur: 380, type: "sawtooth", f0: 500, f1: 1700, gain: g, atk: 0.01, wet: 0.3, grit: 2 });
      sndNoise({ at: B + at + 340, dur: 220, type: "lowpass", f0: 2200, f1: 200, q: 0.7, gain: g * 0.9, atk: 0.003 });
    });
  }
  function whisper(B, at, dur, g) {
    sndPlay("whisper", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "bandpass", f0: 2200, f1: 1100, q: 6, gain: g, atk: dur / 1000 / 3, wet: 0.4 });
    });
  }
  function coins(B, at, n) {
    sndPlay("coins", B + at, function () {
      for (var i = 0; i < Math.min(n, 6); i++) sndTone({ at: B + at + i * 90, dur: 220, type: "sine", f0: 2400 + i * 150, f1: 2300 + i * 150, gain: 0.05, atk: 0.003, wet: 0.2 });
    });
  }
  function cap(n) {
    return Math.min(n, 12);
  }
  function def(id, fn) {
    R[id] = { one: fn };
  }
  def("smoke-shroud-of-night", function (t, n, B) {
    whoosh(B, 0, sndSz(t, 900, 1300, 1800) + cap(n) * 40, 0.14);
    puff(B, 200, sndSz(t, 700, 1000, 1500), 0.12);
    thump(B, 500, sndSz(t, 200, 300, 450), 0.18);
    if (t >= 2) puff(B, 800, 900, 0.1);
  });
  def("smoke-smoke-bomb", function (t, n, B) {
    thump(B, 500, 220, 0.2);
    puff(B, 520, sndSz(t, 700, 900, 1200), 0.16);
    rustle(B, 0, 2, 0.05);
  });
  def("smoke-creeping-shadow", function (t, n, B) {
    puff(B, 0, 1200, 0.1);
    rustle(B, 200, 4, 0.05);
  });
  def("smoke-smoke-trail", function (t, n, B) {
    whoosh(B, 0, sndSz(t, 800, 1100, 1500) + cap(n) * 30, 0.1);
    puff(B, 400, 900, 0.1);
  });
  def("smoke-choking-smoke", function (t, n, B) {
    puff(B, 0, sndSz(t, 900, 1200, 1800), 0.14);
    sndPlay("cough", B + 500, function () {
      sndNoise({ at: B + 500, dur: 120, type: "bandpass", f0: 900, f1: 500, q: 2, gain: 0.1, atk: 0.005 });
      sndNoise({ at: B + 700, dur: 120, type: "bandpass", f0: 800, f1: 450, q: 2, gain: 0.09, atk: 0.005 });
    });
  });
  def("smoke-shadow-walk", function (t, n, B) {
    whoosh(B, 0, 1000, 0.1);
    rustle(B, 150, 5, 0.06);
  });
  def("smoke-night-wind", function (t, n, B) {
    whoosh(B, 0, 1300, 0.16);
    whoosh(B, 300, 900, 0.1);
  });
  def("smoke-vanish", function (t, n, B) {
    puff(B, 0, 900, 0.14);
    ghost(B, 100, 900, 0.05);
  });
  def("smoke-shadow-step", function (t, n, B) {
    puff(B, 0, 600, 0.12);
    thump(B, 150, 160, 0.14);
    ghost(B, 200, 700, 0.04);
  });
  def("smoke-shadow-leap", function (t, n, B) {
    puff(B, 0, 500, 0.12);
    whoosh(B, 200, 800, 0.14);
    thump(B, 900, 200, 0.16);
  });
  /* Backstab / Assassinate: cast = a soft glint, strike = the blade (own keys for the strike) */
  def("smoke-backstab", function (t, n, B) {
    puff(B, 0, 700, 0.08);
    if (t === 1) shing(B, 300, 0.05);
    else {
      shing(B, 250, 0.14);
      thump(B, 400, 160, 0.14);
    }
  });
  def("smoke-assassinate", function (t, n, B) {
    puff(B, 0, 700, 0.08);
    ghost(B, 100, 900, 0.04);
    if (t >= 2) for (var i = 0; i < 4; i++) shing(B, 200 + i * 170, 0.1);
  });
  def("smoke-cloak-of-shadows", function (t, n, B) {
    rustle(B, 0, 4, 0.07);
    puff(B, 100, 900, 0.1);
    ghost(B, 300, 900, 0.04);
  });
  def("smoke-watching-eyes", function (t, n, B) {
    puff(B, 0, 800, 0.08);
    whisper(B, 150, sndSz(t, 800, 1100, 1500), 0.05);
    sting(B, 650, 0.09);
  });
  def("smoke-jumpscare", function (t, n, B) {
    puff(B, 0, 500, 0.08);
    sting(B, 420, 0.12);
    ghost(B, 600, 900, 0.05);
  });
  def("smoke-thieves-cut", function (t, n, B) {
    puff(B, 0, 700, 0.08);
    coins(B, 150, 5);
  });
  def("smoke-twin-shadows", function (t, n, B) {
    puff(B, 0, 700, 0.09);
    rustle(B, 150, 3, 0.05);
    ghost(B, 500, 900, 0.04);
  });
})();
