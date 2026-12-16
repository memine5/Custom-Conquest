/* ===== Beast sounds (request FA): tribal, jungle, stalking predator. Hand drums, rattles, wood clacks, low growls, wind in leaves, a few
   flute notes. one(t, n, B): t = size (1 Small, 2 Medium, 3 Big), n = spaces, B = ms offset. Sizes change length and fullness, not loudness.
   Everyone hears every effect. Nothing lingers. ===== */
(function () {
  var R = SNDREG;
  function drum(B, at, g, f) {
    sndPlay("drum", B + at, function () {
      sndTone({ at: B + at, dur: 260, type: "sine", f0: f || 150, f1: (f || 150) * 0.42, gain: g, atk: 0.004, wet: 0.2 });
      sndNoise({ at: B + at, dur: 40, type: "bandpass", f0: 900, f1: 500, q: 1.2, gain: g * 0.5, atk: 0.001 });
    });
  }
  function rattle(B, at, n, g) {
    sndPlay("rattle", B + at, function () {
      for (var i = 0; i < Math.min(n, 12); i++) sndNoise({ at: B + at + i * 38, dur: 30, type: "bandpass", f0: 5200 + (i % 3) * 700, f1: 4200, q: 5, gain: g * (0.6 + Math.random() * 0.5), atk: 0.001 });
    });
  }
  function clack(B, at, g) {
    sndPlay("clack", B + at, function () {
      sndTone({ at: B + at, dur: 70, type: "triangle", f0: 1100, f1: 700, gain: g, atk: 0.001 });
      sndNoise({ at: B + at, dur: 30, type: "bandpass", f0: 2600, f1: 1800, q: 3, gain: g * 0.6, atk: 0.001 });
    });
  }
  function growl(B, at, dur, g) {
    sndPlay("growl", B + at, function () {
      sndTone({ at: B + at, dur: dur, type: "sawtooth", f0: 78, f1: 52, gain: g, atk: dur / 1000 / 3, wet: 0.25, grit: 2 });
      sndNoise({ at: B + at, dur: dur, type: "lowpass", f0: 500, f1: 180, q: 0.8, gain: g * 0.6, atk: dur / 1000 / 3 });
    });
  }
  function leaves(B, at, dur, g) {
    sndPlay("leaves", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "bandpass", f0: 2600, f1: 1500, q: 1.1, gain: g, atk: dur / 1000 / 3, wet: 0.15 });
    });
  }
  function flute(B, at, f, dur, g) {
    sndPlay("flute", B + at, function () {
      sndTone({ at: B + at, dur: dur, type: "sine", f0: f, f1: f * 1.02, gain: g, atk: 0.05, wet: 0.4 });
      sndNoise({ at: B + at, dur: dur, type: "bandpass", f0: f * 2, f1: f * 2, q: 8, gain: g * 0.25, atk: 0.05, wet: 0.3 });
    });
  }
  function rake(B, at, g) {
    sndPlay("rake", B + at, function () {
      for (var i = 0; i < 3; i++) sndNoise({ at: B + at + i * 35, dur: 160, type: "bandpass", f0: 2400 + i * 300, f1: 6500, q: 3, gain: g, atk: 0.003, wet: 0.1 });
    });
  }
  function splat(B, at, g) {
    sndPlay("splat", B + at, function () {
      sndNoise({ at: B + at, dur: 140, type: "lowpass", f0: 1400, f1: 250, q: 0.8, gain: g, atk: 0.002 });
      sndTone({ at: B + at, dur: 120, type: "sine", f0: 200, f1: 70, gain: g * 0.6, atk: 0.002 });
    });
  }
  function howl(B, at, g) {
    sndPlay("howl", B + at, function () {
      sndTone({ at: B + at, dur: 1100, type: "sine", f0: 330, f1: 520, gain: g, atk: 0.25, wet: 0.5 });
      sndTone({ at: B + at + 500, dur: 700, type: "sine", f0: 520, f1: 380, gain: g * 0.8, atk: 0.05, wet: 0.5 });
    });
  }
  function glint(B, at, g) {
    sndPlay("glint", B + at, function () {
      sndTone({ at: B + at, dur: 90, type: "sine", f0: 2600, f1: 3200, gain: g, atk: 0.002, wet: 0.2 });
    });
  }
  function cap(n) {
    return Math.min(n, 12);
  }
  function def(id, fn) {
    R[id] = { one: fn };
  }
  def("beast-pack-instinct", function (t, n, B) {
    glint(B, 0, 0.05);
    growl(B, 150, sndSz(t, 600, 800, 1100), 0.12);
    if (t >= 2) growl(B, 450, 700, 0.08);
  });
  def("beast-call-of-the-wild", function (t, n, B) {
    leaves(B, 0, 700, 0.07);
    drum(B, 250, 0.16, 140);
    drum(B, 520, 0.14, 120);
    howl(B, 800, 0.07);
  });
  def("beast-prowl", function (t, n, B) {
    leaves(B, 0, 800, 0.08);
    glint(B, 500, 0.05);
    growl(B, 700, sndSz(t, 500, 700, 900), 0.12);
    rake(B, 1000, 0.06);
  });
  def("beast-trapper-s-cache", function (t, n, B) {
    clack(B, 350, 0.18);
    clack(B, 420, 0.1);
    leaves(B, 0, 500, 0.05);
    sndPlay("tink", B + 750, function () {
      sndTone({ at: B + 750, dur: 200, type: "sine", f0: 2400, f1: 2300, gain: 0.05, atk: 0.003, wet: 0.2 });
    });
  });
  def("beast-tame-the-brood", function (t, n, B) {
    drum(B, 0, 0.16, 150);
    drum(B, 300, 0.14, 130);
    rattle(B, 500, 5, 0.05);
  });
  def("beast-monster-hunter-s-creed", function (t, n, B) {
    drum(B, 0, 0.14, 120);
    rattle(B, 200, 6, 0.06);
    flute(B, 500, 440, sndSz(t, 700, 900, 1100), 0.05);
  });
  def("beast-lair-sense", function (t, n, B) {
    leaves(B, 0, 900, 0.06);
    glint(B, 400, 0.05);
    flute(B, 500, 330, 700, 0.04);
  });
  def("beast-unleash-the-pack", function (t, n, B) {
    drum(B, 0, 0.2, 100);
    sndPlay("stone", B + 300, function () {
      sndNoise({ at: B + 300, dur: 900, type: "lowpass", f0: 600, f1: 120, q: 0.8, gain: 0.16, atk: 0.1 });
    });
    howl(B, 800, 0.1);
    for (var i = 0; i < cap(n) && i < 3; i++) growl(B, 1100 + i * 150, 700, 0.09);
    drum(B, 1500, 0.16, 110);
  });
  def("beast-beastbreaker", function (t, n, B) {
    rake(B, 0, 0.14);
    splat(B, 150, 0.14);
    growl(B, 300, sndSz(t, 500, 700, 900), 0.1);
  });
  def("beast-scent-trail", function (t, n, B) {
    for (var i = 0; i < 5; i++) sndNoise({ at: B + i * 160, dur: 90, type: "lowpass", f0: 500, f1: 200, q: 0.8, gain: 0.07, atk: 0.005 });
    leaves(B, 100, 800, 0.04);
  });
  def("beast-hidden-nest", function (t, n, B) {
    rattle(B, 0, 6, 0.05);
    leaves(B, 100, 700, 0.06);
    clack(B, 600, 0.08);
  });
  def("beast-trophy-pelts", function (t, n, B) {
    leaves(B, 0, 400, 0.07);
    for (var i = 0; i < 5; i++) sndTone({ at: B + 350 + i * 100, dur: 200, type: "sine", f0: 2400 + i * 140, f1: 2300 + i * 140, gain: 0.05, atk: 0.003, wet: 0.2 });
  });
  def("beast-tribal-drums", function (t, n, B) {
    drum(B, 0, 0.2, 160);
    drum(B, 250, 0.16, 130);
    drum(B, 500, 0.2, 160);
    drum(B, 620, 0.14, 120);
  });
  def("beast-bloodscent", function (t, n, B) {
    leaves(B, 0, 900, 0.05);
    sndPlay("sniff", B + 200, function () {
      for (var i = 0; i < 3; i++) sndNoise({ at: B + 200 + i * 130, dur: 90, type: "bandpass", f0: 2200, f1: 1400, q: 2, gain: 0.06, atk: 0.01 });
    });
    growl(B, 800, sndSz(t, 500, 700, 900), 0.12);
    splat(B, 1100, 0.07);
  });
  /* the lock-in sound when Beast is picked in the lobby: two tribal drum hits, then a roar */
  SNDLOCK.beast = function () {
    sndLk(function () {
      sndTone({ at: 0, dur: 230, type: "sine", f0: 150, f1: 60, gain: 0.11, atk: 0.003, wet: 0.15 });
      sndNoise({ at: 0, dur: 40, type: "bandpass", f0: 900, f1: 500, q: 1.2, gain: 0.05, atk: 0.001 });
      sndTone({ at: 230, dur: 300, type: "sine", f0: 130, f1: 48, gain: 0.15, atk: 0.003, wet: 0.2 });
      sndNoise({ at: 230, dur: 50, type: "bandpass", f0: 800, f1: 450, q: 1.2, gain: 0.07, atk: 0.001 });
      sndTone({ at: 560, dur: 900, type: "sawtooth", f0: 88, f1: 150, gain: 0.1, atk: 0.12, wet: 0.3, grit: 3 });
      sndTone({ at: 620, dur: 800, type: "sawtooth", f0: 132, f1: 96, gain: 0.05, atk: 0.1, wet: 0.3, grit: 3 });
      sndNoise({ at: 560, dur: 900, type: "lowpass", f0: 1200, f1: 260, q: 0.8, gain: 0.08, atk: 0.14, wet: 0.2 });
    });
  };
  /* draw: dry grass, two eye glints, a soft growl, then the pounce as the card leaps out of the grass */
  SNDDECK.beast = {
    draw: function (B, D) {
      sndNoise({ at: B, dur: D * 0.55, type: "bandpass", f0: 2400, f1: 1500, q: 1, gain: 0.05, atk: 0.3, wet: 0.15 });
      sndTone({ at: B + D * 0.16, dur: 90, type: "sine", f0: 2600, f1: 3100, gain: 0.04, atk: 0.002, wet: 0.2 });
      sndTone({ at: B + D * 0.24, dur: 90, type: "sine", f0: 2600, f1: 3100, gain: 0.04, atk: 0.002, wet: 0.2 });
      sndTone({ at: B + D * 0.3, dur: 700, type: "sawtooth", f0: 76, f1: 54, gain: 0.05, atk: 0.2, wet: 0.25, grit: 2 });
      sndNoise({ at: B + D * 0.5, dur: 420, type: "bandpass", f0: 500, f1: 3000, q: 0.8, gain: 0.07, atk: 0.12 });
      sndTone({ at: B + D * 0.8, dur: 120, type: "sine", f0: 140, f1: 70, gain: 0.06, atk: 0.003 });
    },
    /* discard: three rakes together, a wet splat, a few drips */
    disc: function (B, D) {
      for (var i = 0; i < 3; i++) sndNoise({ at: B + i * 30, dur: 200, type: "bandpass", f0: 2600 + i * 300, f1: 6800, q: 3, gain: 0.07, atk: 0.003, wet: 0.1 });
      sndNoise({ at: B + 90, dur: 220, type: "lowpass", f0: 1500, f1: 250, q: 0.8, gain: 0.1, atk: 0.002 });
      sndTone({ at: B + 90, dur: 150, type: "sine", f0: 210, f1: 70, gain: 0.07, atk: 0.002 });
      for (var j = 0; j < 4; j++) sndTone({ at: B + 500 + j * 160, dur: 90, type: "sine", f0: 600 - j * 60, f1: 380 - j * 40, gain: 0.03, atk: 0.002, wet: 0.2 });
    },
  };
  /* the short howl when allied guardians appear (called from bsAnnounce) */
  window.bsHowl = function () {
    try {
      if (typeof sndOk === "function" && !sndOk("card")) return;
      howl(0, 0, 0.07);
    } catch (e) {}
  };
})();
