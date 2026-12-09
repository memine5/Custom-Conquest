/* ===== Plague / Undead sounds (request BZ): wet and rotting. Bubbling sludge, buzzing flies, wet coughs, slow decay squelches and a
   low death-bell toll. one(t, n, B): t = size (1 Small, 2 Medium, 3 Big), n = spaces, B = ms offset. Sizes change length and
   fullness, not loudness. Everyone hears every effect. Nothing lingers. The size layer follows 970: a ring and bubbles at 150-200,
   flies from 300, Big adds a mist from 150, a second ring at 450 and a rising skull at 500. */
(function () {
  var R = SNDREG;
  function bubble(B, at, n, g) {
    sndPlay("bubble", B + at, function () {
      for (var i = 0; i < Math.min(n, 9); i++) {
        var f = 200 + Math.random() * 260;
        sndTone({ at: B + at + i * 100 + Math.random() * 40, dur: 130, type: "sine", f0: f, f1: f * 1.8, gain: g, atk: 0.004, wet: 0.2 });
      }
    });
  }
  function squelch(B, at, g, dur) {
    sndPlay("squelch", B + at, function () {
      sndNoise({ at: B + at, dur: dur || 320, type: "bandpass", f0: 800, f1: 220, q: 4, gain: g, atk: 0.01, wet: 0.1 });
      sndTone({ at: B + at, dur: dur || 320, type: "sine", f0: 200, f1: 70, gain: g * 0.6, atk: 0.006 });
    });
  }
  function flies(B, at, dur, g) {
    sndPlay("flies", B + at, function () {
      sndTone({ at: B + at, dur: dur, type: "sawtooth", f0: 150, f1: 190, gain: g, atk: dur / 1000 / 3, grit: 1.4 });
      sndNoise({ at: B + at, dur: dur, type: "bandpass", f0: 2200, f1: 1600, q: 3, gain: g * 0.6, atk: dur / 1000 / 3 });
    });
  }
  function cough(B, at, g) {
    sndPlay("cough", B + at, function () {
      sndNoise({ at: B + at, dur: 180, type: "bandpass", f0: 700, f1: 300, q: 1.5, gain: g, atk: 0.01 });
      sndTone({ at: B + at, dur: 180, type: "sawtooth", f0: 130, f1: 80, gain: g * 0.5, atk: 0.01, grit: 1.3 });
    });
  }
  function toll(B, at, f, g, dur) {
    sndPlay("toll", B + at, function () {
      sndTone({ at: B + at, dur: dur || 1700, type: "sine", f0: f, f1: f * 0.996, gain: g, atk: 0.004, wet: 0.5 });
      sndTone({ at: B + at, dur: (dur || 1700) * 0.5, type: "sine", f0: f * 2.6, f1: f * 2.6, gain: g * 0.25, atk: 0.003, wet: 0.5 });
    });
  }
  function groan(B, at, dur, g) {
    sndPlay("groan", B + at, function () {
      sndTone({ at: B + at, dur: dur, type: "sawtooth", f0: 120, f1: 60, gain: g, atk: dur / 1000 / 3, grit: 1.5, wet: 0.2 });
      sndNoise({ at: B + at, dur: dur, type: "lowpass", f0: 600, f1: 200, q: 1, gain: g * 0.5, atk: dur / 1000 / 3 });
    });
  }
  function gas(B, at, dur, g) {
    sndPlay("gas", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "highpass", f0: 3500, f1: 1800, q: 0.7, gain: g, atk: dur / 1000 / 3 });
    });
  }
  function base(t, B, at) {
    if (t < 2) return;
    bubble(B, at + 150, 4 + t * 2, 0.04);
    flies(B, at + 300, 900 + t * 200, 0.025);
    squelch(B, at + 150, 0.05);
    if (t === 3) {
      gas(B, at + 150, 1400, 0.03);
      toll(B, at + 500, 82, 0.09, 2200);
      groan(B, at + 450, 1200, 0.05);
    }
  }
  function def(id, fn) {
    R[id] = { one: fn };
  }
  def("undead-blight", function (t, n, B) {
    squelch(B, 0, 0.08, 500);
    gas(B, 100, 500, 0.04);
    base(t, B, 400);
  });
  def("undead-cannibalise", function (t, n, B) {
    squelch(B, 0, 0.08);
    squelch(B, 250, 0.07);
    cough(B, 600, 0.05);
    base(t, B, 500);
  });
  def("undead-decay", function (t, n, B) {
    groan(B, 0, 800, 0.06);
    bubble(B, 300, 5, 0.04);
    base(t, B, 400);
  });
  def("undead-enfeeble", function (t, n, B) {
    cough(B, 0, 0.06);
    groan(B, 200, 700, 0.04);
    base(t, B, 400);
  });
  def("undead-famine", function (t, n, B) {
    groan(B, 0, 1200, 0.07);
    toll(B, 600, 82, 0.08, 2000);
    base(t, B, 600);
  });
  def("undead-mounting-dread", function (t, n, B) {
    sndPlay("dread", B, function () {
      sndTone({ at: B, dur: 1400, type: "sine", f0: 55, f1: 80, gain: 0.07, atk: 0.6, wet: 0.4 });
    });
    toll(B, 900, 98, 0.06, 1600);
    base(t, B, 600);
  });
  def("undead-noxious-gas", function (t, n, B) {
    gas(B, 0, 1100, 0.05);
    bubble(B, 200, 5, 0.04);
    cough(B, 800, 0.05);
    base(t, B, 400);
  });
  def("undead-pandemic", function (t, n, B) {
    cough(B, 0, 0.06);
    cough(B, 250, 0.05);
    flies(B, 300, 900, 0.03);
    base(t, B, 400);
  });
  def("undead-poisoned-wells", function (t, n, B) {
    bubble(B, 0, 7, 0.05);
    squelch(B, 600, 0.06);
    base(t, B, 400);
  });
  def("undead-reanimate", function (t, n, B) {
    squelch(B, 0, 0.08);
    groan(B, 300, 900, 0.06);
    toll(B, 700, 110, 0.05, 1400);
    base(t, B, 500);
  });
  def("undead-restoring-decay", function (t, n, B) {
    bubble(B, 0, 6, 0.04);
    sndPlay("heal", B + 500, function () {
      sndTone({ at: B + 500, dur: 600, type: "sine", f0: 330, f1: 660, gain: 0.04, atk: 0.1, wet: 0.3 });
    });
    base(t, B, 400);
  });
  def("undead-rot", function (t, n, B) {
    groan(B, 0, 1000, 0.07);
    squelch(B, 400, 0.07, 500);
    base(t, B, 400);
  });
  def("undead-silence", function (t, n, B) {
    gas(B, 0, 500, 0.03);
    toll(B, 250, 98, 0.07, 1300);
    base(t, B, 400);
  });
  def("undead-touch-of-death", function (t, n, B) {
    cough(B, 0, 0.05);
    toll(B, 150, 82, 0.1, 1800);
    groan(B, 200, 700, 0.04);
    base(t, B, 400);
  });
  def("undead-wither", function (t, n, B) {
    groan(B, 0, 1000, 0.06);
    gas(B, 100, 700, 0.03);
    base(t, B, 400);
  });
  def("undead-zombie-horde", function (t, n, B) {
    groan(B, 0, 900, 0.07);
    groan(B, 300, 900, 0.06);
    squelch(B, 600, 0.07);
    flies(B, 300, 900, 0.03);
    base(t, B, 500);
  });
})();
