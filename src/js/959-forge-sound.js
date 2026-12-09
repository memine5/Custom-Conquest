/* ===== Forge sounds (request BW): heavy and industrial. Deep clangs, grinding gears, chain rattle, furnace roar.
   one(t, n, B): t = size (1 Small, 2 Medium, 3 Big), n = spaces, B = ms offset. Sizes change length and weight, not loudness.
   Hammer and clank sounds have no reverb. Everyone hears every effect. Nothing lingers. */
(function () {
  var R = SNDREG;
  function clang(B, at, g, f, dur) {
    sndPlay("clang", B + at, function () {
      sndTone({ at: B + at, dur: dur || 520, type: "triangle", f0: f || 520, f1: (f || 520) * 0.985, gain: g, atk: 0.002 });
      sndTone({ at: B + at, dur: (dur || 520) * 0.7, type: "square", f0: (f || 520) * 2.76, f1: (f || 520) * 2.7, gain: g * 0.25, atk: 0.001 });
      sndNoise({ at: B + at, dur: 60, type: "highpass", f0: 2500, f1: 1500, q: 0.7, gain: g * 0.6, atk: 0.001 });
    });
  }
  function grind(B, at, dur, g) {
    sndPlay("grind", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "bandpass", f0: 320, f1: 640, q: 3, gain: g, atk: dur / 1000 / 4 });
      sndTone({ at: B + at, dur: dur, type: "sawtooth", f0: 70, f1: 95, gain: g * 0.5, atk: dur / 1000 / 4, grit: 1.4 });
    });
  }
  function chain(B, at, n, g) {
    sndPlay("chain", B + at, function () {
      for (var i = 0; i < Math.min(n, 12); i++) sndNoise({ at: B + at + i * 55, dur: 40, type: "bandpass", f0: 1800 + (i % 3) * 400, f1: 1400, q: 4, gain: g, atk: 0.001 });
    });
  }
  function roar(B, at, dur, g) {
    sndPlay("roar", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "lowpass", f0: 260, f1: 520, q: 0.9, gain: g, atk: dur / 1000 / 2.5, wet: 0.1 });
    });
  }
  function hiss(B, at, dur, g) {
    sndPlay("hiss", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "highpass", f0: 3500, f1: 2200, q: 0.7, gain: g, atk: 0.02 });
    });
  }
  function thud(B, at, g) {
    sndPlay("thud", B + at, function () {
      sndTone({ at: B + at, dur: 260, type: "sine", f0: 90, f1: 40, gain: g, atk: 0.004, grit: 1.4 });
    });
  }
  function def(id, fn) {
    R[id] = { one: fn };
  }
  function att(f) {
    return function (t, n, B) {
      /* foForge: three hammer strikes at 530, 860 and 1190 ms (foSwing starts 200 ms in, 330 ms apart), the last with the biggest spark shower */
      clang(B, 530, 0.13, f, 420);
      clang(B, 860, 0.13, f * 1.05, 420);
      clang(B, 1190, 0.17, f * 1.1, sndSz(t, 500, 700, 900));
      hiss(B, 1250, 600, 0.05);
      if (t >= 2) chain(B, 1450, 5, 0.04);
    };
  }
  def("forge-masterwork-plate", att(480));
  def("forge-berserker-greaves", att(560));
  def("forge-war-standard", att(520));
  def("forge-champion-s-crown", att(620));
  def("forge-tempering", function (t, n, B) {
    clang(B, 0, 0.15, 500);
    roar(B, 300, 1200, 0.1);
    hiss(B, 1000, 900, 0.07);
    clang(B, 1800, 0.1, 700, 700);
  });
  def("forge-salvage", function (t, n, B) {
    clang(B, 470, 0.15, 460);
    clang(B, 790, 0.15, 460);
    grind(B, 900, 500, 0.07);
  });
  def("forge-commission", function (t, n, B) {
    clang(B, 450, 0.14, 480);
    clang(B, 750, 0.14, 480);
    clang(B, 1050, 0.17, 520);
    hiss(B, 1250, 600, 0.05);
  });
  def("forge-refit", function (t, n, B) {
    grind(B, 0, 700, 0.1);
    chain(B, 200, 6, 0.05);
    clang(B, 1300, 0.14, 560);
  });
  def("forge-master-s-order", function (t, n, B) {
    clang(B, 0, 0.14, 480);
    chain(B, 300, 5, 0.05);
    clang(B, 1100, 0.13, 640);
    hiss(B, 1200, 500, 0.04);
  });
  def("forge-replica", function (t, n, B) {
    clang(B, 830, 0.12, 500);
    clang(B, 1160, 0.12, 520);
    clang(B, 1490, 0.15, 540);
    hiss(B, 1550, 600, 0.05);
  });
  def("forge-blunted-blades", function (t, n, B) {
    clang(B, 300, 0.12, 780, 300);
    clang(B, 600, 0.12, 700, 300);
    thud(B, 620, 0.1);
  });
  def("forge-corrode", function (t, n, B) {
    hiss(B, 0, 1100, 0.07);
    grind(B, 200, 900, 0.07);
  });
  def("forge-delver-s-anvil", function (t, n, B) {
    thud(B, 780, 0.22);
    clang(B, 780, 0.2, 380, 900);
    chain(B, 900, 6, 0.04);
  });
  def("forge-reclaim", function (t, n, B) {
    chain(B, 0, 6, 0.05);
    clang(B, 600, 0.11, 560);
  });
  def("forge-prospector-s-claim", function (t, n, B) {
    for (var i = 0; i < 3; i++) clang(B, 300 + i * 360, 0.1, 700 + i * 40, 260);
    chain(B, 1200, 4, 0.04);
  });
})();
