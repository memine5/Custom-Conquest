/* ===== Chord sounds (request FD): lute and bard. Plucked strings, hand drums, bells, a low horn, a soft choir "aah".
   one(t, n, B): t = size (1 Small, 2 Medium, 3 Big), n = spaces, B = ms offset. Sizes change length and fullness, not loudness.
   Everyone hears every effect. Nothing lingers. Also the note each chord adds to a Song and the Song's fanfare. ===== */
(function () {
  var R = SNDREG;
  function pluck(B, at, f, g, key) {
    sndPlay(key || "pluck", B + at, function () {
      sndTone({ at: B + at, dur: 520, type: "triangle", f0: f, f1: f * 0.992, gain: g, atk: 0.002, wet: 0.3 });
      sndTone({ at: B + at, dur: 260, type: "sine", f0: f * 2, f1: f * 2, gain: g * 0.35, atk: 0.002, wet: 0.3 });
      sndNoise({ at: B + at, dur: 25, type: "bandpass", f0: f * 3, f1: f * 2, q: 2, gain: g * 0.3, atk: 0.001 });
    });
  }
  function bell(B, at, f, g, key) {
    sndPlay(key || "bell", B + at, function () {
      sndTone({ at: B + at, dur: 900, type: "sine", f0: f, f1: f, gain: g, atk: 0.002, wet: 0.5 });
      sndTone({ at: B + at, dur: 500, type: "sine", f0: f * 2.76, f1: f * 2.7, gain: g * 0.4, atk: 0.002, wet: 0.5 });
    });
  }
  function drum(B, at, g, f, key) {
    sndPlay(key || "cdrum", B + at, function () {
      sndTone({ at: B + at, dur: 260, type: "sine", f0: f || 150, f1: (f || 150) * 0.42, gain: g, atk: 0.004, wet: 0.2 });
      sndNoise({ at: B + at, dur: 40, type: "bandpass", f0: 900, f1: 500, q: 1.2, gain: g * 0.5, atk: 0.001 });
    });
  }
  function horn(B, at, f, dur, g) {
    sndPlay("chorn", B + at, function () {
      sndTone({ at: B + at, dur: dur, type: "sawtooth", f0: f, f1: f * 1.01, gain: g, atk: 0.08, wet: 0.3, grit: 1 });
      sndTone({ at: B + at, dur: dur, type: "triangle", f0: f * 2, f1: f * 2, gain: g * 0.4, atk: 0.1, wet: 0.3 });
    });
  }
  function aah(B, at, f, dur, g) {
    sndPlay("caah", B + at, function () {
      sndTone({ at: B + at, dur: dur, type: "sine", f0: f, f1: f * 1.004, gain: g, atk: 0.22, wet: 0.5 });
      sndTone({ at: B + at, dur: dur, type: "sine", f0: f * 1.5, f1: f * 1.5, gain: g * 0.6, atk: 0.25, wet: 0.5 });
      sndTone({ at: B + at, dur: dur, type: "sine", f0: f * 1.26, f1: f * 1.26, gain: g * 0.5, atk: 0.25, wet: 0.5 });
    });
  }
  function strum(B, at, f, g, n) {
    for (var i = 0; i < (n || 5); i++) pluck(B, at + i * 32, f * [1, 1.26, 1.5, 2, 2.52][i % 5], g, "pluck" + i);
  }
  function zing(B, at, g) {
    sndPlay("czing", B + at, function () {
      sndNoise({ at: B + at, dur: 260, type: "bandpass", f0: 3200, f1: 6500, q: 4, gain: g, atk: 0.003 });
    });
  }
  function def(id, fn) {
    R[id] = { one: fn };
  }
  def("chord-take-the-stage", function (t, n, B) {
    drum(B, 0, 0.12, 110);
    drum(B, 220, 0.14, 100);
    aah(B, 450, 262, sndSz(t, 900, 1200, 1500), 0.07);
    strum(B, 700, 262, 0.07);
    bell(B, 1100, 784, 0.05);
  });
  def("chord-tuning-fork", function (t, n, B) {
    bell(B, 0, 880, 0.08);
    bell(B, 60, 886, 0.04, "bell2");
  });
  def("chord-war-drums", function (t, n, B) {
    drum(B, 0, 0.17, 130);
    drum(B, 250, 0.14, 110);
    drum(B, 500, 0.17, 130);
    drum(B, 750, 0.14, 110, "cdrum2");
  });
  def("chord-busker-s-purse", function (t, n, B) {
    sndPlay("ccoin", B, function () {
      for (var j = 0; j < 4; j++) sndTone({ at: B + j * 120, dur: 130, type: "sine", f0: 2200 + j * 160, f1: 2000 + j * 160, gain: 0.05, atk: 0.002, wet: 0.2 });
    });
    pluck(B, 520, 392, 0.07);
  });
  def("chord-crescendo", function (t, n, B) {
    pluck(B, 0, 262, 0.05);
    pluck(B, 160, 330, 0.07, "pluck1");
    pluck(B, 320, 392, 0.09, "pluck2");
    pluck(B, 480, 523, 0.11, "pluck3");
    drum(B, 640, 0.18, 120);
    zing(B, 640, 0.07);
  });
  def("chord-scout-s-ballad", function (t, n, B) {
    pluck(B, 0, 330, 0.07);
    pluck(B, 220, 392, 0.07, "pluck1");
    pluck(B, 440, 494, 0.07, "pluck2");
    bell(B, 760, 1319, 0.04);
  });
  def("chord-bardic-inspiration", function (t, n, B) {
    aah(B, 0, 330, sndSz(t, 800, 1000, 1300), 0.06);
    strum(B, 300, 330, 0.06);
    bell(B, 700, 988, 0.04);
  });
  def("chord-verse", function (t, n, B) {
    pluck(B, 0, 392, 0.06);
    pluck(B, 240, 494, 0.06, "pluck1");
    pluck(B, 480, 587, 0.06, "pluck2");
    pluck(B, 720, 784, 0.06, "pluck3");
  });
  def("chord-march", function (t, n, B) {
    drum(B, 0, 0.15, 140);
    horn(B, 100, 196, 380, 0.06);
    drum(B, 400, 0.14, 130, "cdrum2");
  });
  def("chord-harmony", function (t, n, B) {
    aah(B, 0, 262, sndSz(t, 900, 1100, 1400), 0.07);
    aah(B, 150, 330, 800, 0.04);
  });
  def("chord-call-to-arms", function (t, n, B) {
    horn(B, 0, 196, 320, 0.08);
    horn(B, 400, 262, 600, 0.09);
    drum(B, 420, 0.1, 130);
  });
  def("chord-key-change", function (t, n, B) {
    pluck(B, 0, 392, 0.06);
    pluck(B, 140, 415, 0.06, "pluck1");
    zing(B, 280, 0.06);
    pluck(B, 420, 523, 0.07, "pluck2");
  });
  def("chord-dissonance", function (t, n, B) {
    sndPlay("cdis", B, function () {
      sndTone({ at: B, dur: 700, type: "sawtooth", f0: 220, f1: 220, gain: 0.05, atk: 0.02, wet: 0.2, grit: 3 });
      sndTone({ at: B, dur: 700, type: "sawtooth", f0: 233, f1: 233, gain: 0.05, atk: 0.02, wet: 0.2, grit: 3 });
      sndTone({ at: B + 40, dur: 600, type: "sawtooth", f0: 311, f1: 300, gain: 0.04, atk: 0.02, wet: 0.2, grit: 3 });
    });
    zing(B, 100, 0.05);
  });
  def("chord-tune", function (t, n, B) {
    bell(B, 0, 659, 0.07);
    pluck(B, 200, 523, 0.06);
  });
  /* lock-in sound when Chord is picked in the lobby: a lute strum that ends on a bell */
  SNDLOCK.chord = function () {
    sndLk(function () {
      [196, 247, 294, 392, 494].forEach(function (f, i) {
        sndTone({ at: i * 55, dur: 700, type: "triangle", f0: f, f1: f * 0.992, gain: 0.07, atk: 0.002, wet: 0.3 });
      });
      sndTone({ at: 420, dur: 1000, type: "sine", f0: 784, f1: 784, gain: 0.05, atk: 0.002, wet: 0.5 });
      sndTone({ at: 420, dur: 600, type: "sine", f0: 2163, f1: 2100, gain: 0.02, atk: 0.002, wet: 0.5 });
    });
  };
  /* draw: a lute swings in, a strum, notes fly up; discard: plucked notes scatter and fade */
  SNDDECK.chord = {
    draw: function (B, D) {
      sndNoise({ at: B, dur: D * 0.25, type: "bandpass", f0: 800, f1: 1600, q: 1, gain: 0.03, atk: 0.1, wet: 0.2 });
      strum(B, D * 0.32, 196, 0.07);
      bell(B, D * 0.5, 988, 0.04);
      bell(B, D * 0.58, 1319, 0.03, "bell2");
      aah(B, D * 0.6, 262, 700, 0.04);
    },
    disc: function (B, D) {
      for (var i = 0; i < 6; i++) pluck(B, i * 110, [523, 440, 659, 587, 784, 698][i], 0.045 - i * 0.004, "pluck" + (i % 5));
      sndNoise({ at: B, dur: 500, type: "bandpass", f0: 3000, f1: 1500, q: 1, gain: 0.025, atk: 0.1, wet: 0.2 });
    },
  };
  /* the note a chord adds to a Song: March = drum and low horn, Strike = bright pluck, Mend = soft bell */
  window.chNoteSound = function (chord, dl) {
    var B = dl || 0;
    try {
      if (typeof sndOk === "function" && !sndOk("card")) return;
      if (chord === "March") {
        drum(B, 0, 0.13, 140, "cnote");
        horn(B, 60, 196, 320, 0.06);
      } else if (chord === "Strike") {
        pluck(B, 0, 659, 0.09, "cnote");
        zing(B, 0, 0.04);
      } else if (chord === "Mend") bell(B, 0, 523, 0.08, "cnote");
    } catch (e) {}
  };
  /* the Song starts: a rising three-note fanfare that ends on a full chord */
  window.chFanfare = function (dl) {
    var B = (dl || 0) + 380;
    try {
      if (typeof sndOk === "function" && !sndOk("card")) return;
      sndPlay("cfan", B, function () {
        [392, 494, 587].forEach(function (f, i) {
          sndTone({ at: B + i * 150, dur: 420, type: "triangle", f0: f, f1: f, gain: 0.08, atk: 0.005, wet: 0.35 });
        });
        [392, 494, 587, 784].forEach(function (f) {
          sndTone({ at: B + 450, dur: 1100, type: "triangle", f0: f, f1: f, gain: 0.06, atk: 0.01, wet: 0.5 });
        });
        sndTone({ at: B + 450, dur: 900, type: "sine", f0: 1568, f1: 1568, gain: 0.025, atk: 0.01, wet: 0.5 });
      });
    } catch (e) {}
  };
})();
