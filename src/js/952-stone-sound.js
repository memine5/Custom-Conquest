/* ===== Stone sounds (request BT): heavy and gritty. Deep thuds, grinding blocks, chips of stone, dust hiss, hammer clanks.
   one(t, n, B): t = size (1 Small, 2 Medium, 3 Big), n = spaces, B = ms offset. Sizes change length and weight, not loudness.
   Everyone hears every effect. Nothing lingers. */
(function () {
  var R = SNDREG;
  function thud(B, at, dur, g, f0) {
    sndPlay("thud", B + at, function () {
      sndTone({ at: B + at, dur: dur, type: "sine", f0: f0 || 95, f1: 38, gain: g, atk: 0.006, wet: 0.2, grit: 1.6 });
      sndNoise({ at: B + at, dur: dur * 0.5, type: "lowpass", f0: 900, f1: 120, q: 0.8, gain: g * 0.6, atk: 0.004 });
    });
  }
  function grind(B, at, dur, g) {
    sndPlay("grind", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "bandpass", f0: 260, f1: 520, q: 2.5, gain: g, atk: dur / 1000 / 4, wet: 0.15 });
      sndNoise({ at: B + at + 30, dur: dur * 0.9, type: "bandpass", f0: 700, f1: 380, q: 3, gain: g * 0.6, atk: dur / 1000 / 4 });
    });
  }
  function chips(B, at, n, g) {
    sndPlay("chips", B + at, function () {
      for (var i = 0; i < Math.min(n, 10); i++) sndNoise({ at: B + at + i * (35 + Math.random() * 45), dur: 30, type: "bandpass", f0: 2200 + Math.random() * 2500, f1: 1200, q: 3, gain: g * (0.5 + Math.random() * 0.7), atk: 0.002 });
    });
  }
  function clank(B, at, g, f) {
    sndPlay("clank", B + at, function () {
      sndTone({ at: B + at, dur: 360, type: "triangle", f0: f || 1100, f1: (f || 1100) * 0.97, gain: g, atk: 0.002 });
      sndNoise({ at: B + at, dur: 60, type: "highpass", f0: 2500, f1: 1500, q: 0.7, gain: g * 0.6, atk: 0.002 });
    });
  }
  function dust(B, at, dur, g) {
    sndPlay("dust", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "bandpass", f0: 1300, f1: 500, q: 0.7, gain: g, atk: 0.03 });
    });
  }
  function rumble(B, at, dur, g) {
    sndPlay("rumble", B + at, function () {
      sndTone({ at: B + at, dur: dur, type: "sine", f0: 52, f1: 70, gain: g, atk: dur / 1000 / 2.5, wet: 0.3 });
      sndNoise({ at: B + at, dur: dur, type: "lowpass", f0: 200, f1: 110, q: 1, gain: g * 0.5, atk: dur / 1000 / 2.5 });
    });
  }
  function horn(B, at, dur, g) {
    sndPlay("horn", B + at, function () {
      sndTone({ at: B + at, dur: dur, type: "sawtooth", f0: 110, f1: 123, gain: g * 0.5, atk: dur / 1000 / 3, wet: 0.5, grit: 1.4 });
      sndTone({ at: B + at, dur: dur, type: "sine", f0: 220, f1: 246, gain: g * 0.5, atk: dur / 1000 / 3, wet: 0.5 });
    });
  }
  function cap(n) {
    return Math.min(n, 10);
  }
  function def(id, fn) {
    R[id] = { one: fn };
  }
  def("stone-master-builder", function (t, n, B) {
    grind(B, 0, sndSz(t, 700, 1000, 1400), 0.14);
    thud(B, 500, sndSz(t, 240, 340, 480), 0.26);
    clank(B, 900, 0.1);
    if (t >= 2) chips(B, 600, 6, 0.08);
  });
  def("stone-build-road", function (t, n, B) {
    horn(B, 0, sndSz(t, 1200, 1600, 2200), 0.12);
    for (var i = 0; i < 4; i++) clank(B, 150 + i * 230, 0.08, 900 + i * 90);
    grind(B, 300, sndSz(t, 900, 1300, 1900), 0.12);
    thud(B, 1100, sndSz(t, 260, 380, 520), 0.26);
    if (t >= 2) rumble(B, 0, 1500, 0.2);
    dust(B, 600, 900, 0.07);
  });
  def("stone-stonemasons", function (t, n, B) {
    dust(B, 0, 500, 0.07);
    grind(B, 80, 420, 0.11);
    for (var i = 0; i < 5; i++) thud(B, 1250 + i * 120, 120, 0.13, 110 + i * 8);
    clank(B, 1800, 0.1, 950);
    clank(B, 2150, 0.09, 1050);
    dust(B, 1600, 500, 0.05);
  });
  def("stone-trench-line", function (t, n, B) {
    thud(B, 0, 220, 0.2, 80);
    grind(B, 100, 800, 0.1);
    chips(B, 200, 5, 0.07);
    dust(B, 300, 600, 0.06);
  });
  def("stone-garrison", function (t, n, B) {
    thud(B, 0, 260, 0.22);
    clank(B, 350, 0.08, 800);
    horn(B, 100, 900, 0.07);
    dust(B, 200, 600, 0.05);
  });
  def("stone-annexation", function (t, n, B) {
    rumble(B, 0, sndSz(t, 900, 1300, 1800) + cap(n) * 40, 0.2);
    thud(B, 400, sndSz(t, 260, 360, 500), 0.26);
    horn(B, 300, sndSz(t, 900, 1300, 1800), 0.1);
    dust(B, 500, 800, 0.06);
  });
  def("stone-reinforced-walls", function (t, n, B) {
    thud(B, 0, 240, 0.22);
    grind(B, 100, 700, 0.1);
    clank(B, 400, 0.09, 1000);
    chips(B, 450, 4, 0.06);
  });
  def("stone-muster", function (t, n, B) {
    horn(B, 0, 800, 0.1);
    thud(B, 300, 240, 0.22);
    clank(B, 450, 0.08, 1200);
    dust(B, 350, 500, 0.05);
  });
  def("stone-unyielding", function (t, n, B) {
    thud(B, 0, sndSz(t, 300, 420, 600), 0.3, 70);
    clank(B, 40, 0.14, 700);
    rumble(B, 200, 1100, 0.14);
    chips(B, 100, 6, 0.07);
  });
  def("stone-dig-in", function (t, n, B) {
    thud(B, 0, 180, 0.18, 85);
    grind(B, 80, 500, 0.1);
    chips(B, 250, 4, 0.06);
    dust(B, 300, 500, 0.05);
  });
  def("stone-watchtowers", function (t, n, B) {
    grind(B, 0, 800, 0.12);
    thud(B, 600, sndSz(t, 240, 340, 460), 0.24);
    clank(B, 850, 0.08, 1300);
    dust(B, 700, 600, 0.05);
  });
  def("stone-toll-gates", function (t, n, B) {
    thud(B, 0, 220, 0.2);
    clank(B, 300, 0.08, 1500);
    sndPlay("coinz", B + 500, function () {
      for (var i = 0; i < 4; i++) sndTone({ at: B + 500 + i * 90, dur: 200, type: "sine", f0: 2300 + i * 140, f1: 2200 + i * 140, gain: 0.05, atk: 0.003, wet: 0.2 });
    });
  });
  def("stone-boiling-oil", function (t, n, B) {
    sndPlay("oil", B, function () {
      sndNoise({ at: B, dur: sndSz(t, 900, 1200, 1700), type: "highpass", f0: 1800, f1: 3500, q: 0.8, gain: 0.1, atk: 0.1 });
      sndNoise({ at: B + 100, dur: sndSz(t, 800, 1100, 1600), type: "lowpass", f0: 700, f1: 300, q: 1, gain: 0.13, atk: 0.2 });
    });
    thud(B, 200, 200, 0.16, 120);
  });
  def("stone-high-ground", function (t, n, B) {
    grind(B, 0, 700, 0.11);
    thud(B, 550, 280, 0.22);
    horn(B, 600, 900, 0.07);
  });
  def("stone-quarry", function (t, n, B) {
    clank(B, 0, 0.12, 900);
    clank(B, 220, 0.11, 850);
    chips(B, 100, 6, 0.08);
    thud(B, 400, 200, 0.16);
    dust(B, 450, 500, 0.05);
  });
  def("stone-razorwire", function (t, n, B) {
    sndPlay("wire", B, function () {
      sndNoise({ at: B, dur: 260, type: "bandpass", f0: 3000, f1: 6500, q: 4, gain: 0.08, atk: 0.003 });
      sndNoise({ at: B + 160, dur: 240, type: "bandpass", f0: 3500, f1: 5500, q: 4, gain: 0.07, atk: 0.003 });
    });
    clank(B, 300, 0.07, 1800);
  });
  def("stone-entrench", function (t, n, B) {
    thud(B, 0, 220, 0.22, 80);
    grind(B, 100, 700, 0.1);
    chips(B, 300, 4, 0.06);
  });
  def("stone-build-fort", function (t, n, B) {
    grind(B, 0, 700, 0.12);
    thud(B, 500, 280, 0.24);
    clank(B, 900, 0.1, 1000);
    clank(B, 1100, 0.09, 1000);
    chips(B, 950, 5, 0.06);
  });
  def("stone-build-wall", function (t, n, B) {
    for (var i = 0; i < 5; i++) thud(B, i * 220, 160, 0.16, 90);
    grind(B, 0, 1200, 0.1);
    dust(B, 400, 800, 0.06);
  });
  def("stone-build-shield", function (t, n, B) {
    grind(B, 0, 900, 0.12);
    thud(B, 700, 320, 0.26);
    sndPlay("dome", B + 800, function () {
      sndTone({ at: B + 800, dur: 1200, type: "sine", f0: 160, f1: 130, gain: 0.1, atk: 0.2, wet: 0.5 });
    });
    dust(B, 800, 700, 0.06);
  });
  def("stone-build-pontoon", function (t, n, B) {
    sndPlay("splash", B, function () {
      sndNoise({ at: B, dur: 500, type: "lowpass", f0: 1800, f1: 300, q: 0.8, gain: 0.14, atk: 0.01, wet: 0.2 });
    });
    clank(B, 500, 0.1, 700);
    clank(B, 700, 0.09, 700);
    thud(B, 900, 220, 0.18);
  });
  def("stone-demolish", function (t, n, B) {
    thud(B, 0, sndSz(t, 320, 440, 600), 0.3, 100);
    chips(B, 120, 10, 0.1);
    grind(B, 150, 700, 0.1);
    dust(B, 300, 1000, 0.09);
    rumble(B, 100, 900, 0.14);
  });
})();
