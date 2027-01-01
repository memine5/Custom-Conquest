/* ===== Draw and discard sounds per deck (request BV) =====
   Draw = a short rising sound as the card arrives, discard = a short falling sound as it leaves, in each deck's sound style.
   SNDDECK[deck] = { draw(B, dur), disc(B, dur) }: B = ms offset, dur = length of the picture. Nothing lingers, one voice per kind. */
var SNDDECK = {};
(function () {
  var R = SNDDECK;
  function bub(B, n, dur, up, g) {
    for (var i = 0; i < n; i++) {
      var f = 300 + Math.random() * 300 + (up ? i * 70 : (n - i) * 70);
      sndTone({ at: B + (dur * i) / n, dur: 110, type: "sine", f0: f, f1: f * (up ? 1.5 : 0.6), gain: g, atk: 0.004, wet: 0.2 });
    }
  }
  R.spark = {
    draw: function (B, D) {
      sndNoise({ at: B, dur: D * 0.55, type: "bandpass", f0: 1500, f1: 5200, q: 0.8, gain: 0.06, atk: D / 2500 });
      sndCrackle({ at: B + D * 0.1, dur: D * 0.7, n: 14, gain: 0.08 });
      sndNoise({ at: B + D * 0.45, dur: 520, type: "bandpass", f0: 300, f1: 1500, q: 0.7, gain: 0.09, atk: 0.12, wet: 0.15 });
      sndTone({ at: B + D * 0.85, dur: 220, type: "sine", f0: 130, f1: 55, gain: 0.1, atk: 0.01 });
    },
    disc: function (B, D) {
      sndCrackle({ at: B, dur: 1100, n: 18, gain: 0.09 });
      sndNoise({ at: B, dur: 1200, type: "lowpass", f0: 1400, f1: 180, q: 0.8, gain: 0.08, atk: 0.06, wet: 0.15 });
      sndTone({ at: B + 100, dur: 900, type: "sine", f0: 210, f1: 60, gain: 0.07, atk: 0.05 });
    },
  };
  R.sleet = {
    draw: function (B, D) {
      sndTone({ at: B, dur: D * 0.85, type: "sine", f0: 55, f1: 100, gain: 0.12, atk: D / 2200, wet: 0.35 });
      bub(B + D * 0.1, 8, D * 0.6, true, 0.05);
      sndNoise({ at: B + D * 0.55, dur: 500, type: "lowpass", f0: 400, f1: 1400, q: 0.8, gain: 0.05, atk: 0.2, wet: 0.3 });
      sndTone({ at: B + D * 0.9, dur: 160, type: "sine", f0: 950, f1: 420, gain: 0.07, atk: 0.003, wet: 0.3 });
    },
    disc: function (B, D) {
      sndNoise({ at: B + 80, dur: 320, type: "bandpass", f0: 1300, f1: 260, q: 3, gain: 0.1, atk: 0.02, wet: 0.2 });
      sndTone({ at: B + 150, dur: 1300, type: "sine", f0: 140, f1: 42, gain: 0.12, atk: 0.1, wet: 0.35 });
      bub(B + 500, 7, 800, false, 0.05);
    },
  };
  R.smoke = {
    draw: function (B, D) {
      sndNoise({ at: B + D * 0.1, dur: 600, type: "bandpass", f0: 400, f1: 1500, q: 0.7, gain: 0.06, atk: 0.25, wet: 0.2 });
      sndNoise({ at: B + D * 0.5, dur: 420, type: "bandpass", f0: 2200, f1: 900, q: 0.8, gain: 0.05, atk: 0.05 });
      sndTone({ at: B + D * 0.8, dur: 240, type: "sine", f0: 100, f1: 55, gain: 0.07, atk: 0.01 });
    },
    disc: function (B, D) {
      for (var i = 0; i < 7; i++) sndNoise({ at: B + i * 70, dur: 150, type: "bandpass", f0: 2500 + i * 200, f1: 4200, q: 1.4, gain: 0.05, atk: 0.01 });
      sndNoise({ at: B, dur: 1200, type: "lowpass", f0: 1800, f1: 350, q: 0.7, gain: 0.07, atk: 0.1, wet: 0.2 });
    },
  };
  R.stone = {
    draw: function (B, D) {
      sndNoise({ at: B, dur: D * 0.7, type: "bandpass", f0: 220, f1: 460, q: 2, gain: 0.1, atk: D / 2500 });
      sndCrackle({ at: B + D * 0.3, dur: D * 0.4, n: 8, gain: 0.06 });
      sndTone({ at: B + D * 0.78, dur: 320, type: "sine", f0: 95, f1: 38, gain: 0.17, atk: 0.006 });
      sndNoise({ at: B + D * 0.78, dur: 200, type: "lowpass", f0: 900, f1: 140, q: 0.7, gain: 0.08, atk: 0.004 });
      sndNoise({ at: B + D * 0.82, dur: 520, type: "highpass", f0: 4000, f1: 5500, q: 0.5, gain: 0.03, atk: 0.1 });
    },
    /* a hammer taps the nail twice (the picture's taps land at 0.35 s and 0.66 s, no reverb), the second tap splits the card with a thunk */
    disc: function (B, D) {
      function tap(at, g) {
        sndTone({ at: B + at, dur: 90, type: "triangle", f0: 1250, f1: 800, gain: g, atk: 0.002 });
        sndNoise({ at: B + at, dur: 45, type: "bandpass", f0: 3200, f1: 1800, q: 2, gain: g * 0.7, atk: 0.001 });
      }
      tap(350, 0.07);
      tap(655, 0.1);
      sndNoise({ at: B + 665, dur: 170, type: "bandpass", f0: 4200, f1: 700, q: 1.1, gain: 0.12, atk: 0.002 });
      sndTone({ at: B + 665, dur: 380, type: "sine", f0: 105, f1: 36, gain: 0.18, atk: 0.005 });
      sndNoise({ at: B + 665, dur: 240, type: "lowpass", f0: 900, f1: 130, q: 0.7, gain: 0.08, atk: 0.004 });
      sndCrackle({ at: B + 760, dur: 700, n: 9, gain: 0.07 });
      sndNoise({ at: B + 900, dur: 600, type: "highpass", f0: 4000, f1: 5500, q: 0.5, gain: 0.03, atk: 0.08 });
    },
  };
  R.nature = {
    draw: function (B, D) {
      for (var i = 0; i < 7; i++) sndNoise({ at: B + i * (D * 0.09), dur: 110, type: "bandpass", f0: 1800 + i * 200, f1: 3200, q: 1.1, gain: 0.04 + i * 0.004, atk: 0.012 });
      sndTone({ at: B + D * 0.4, dur: 500, type: "sawtooth", f0: 120, f1: 190, gain: 0.04, atk: 0.15, grit: 1, wet: 0.15 });
      sndTone({ at: B + D * 0.85, dur: 240, type: "sine", f0: 110, f1: 50, gain: 0.09, atk: 0.01 });
    },
    disc: function (B, D) {
      sndNoise({ at: B, dur: 1100, type: "bandpass", f0: 2500, f1: 700, q: 0.8, gain: 0.07, atk: 0.12, wet: 0.2 });
      for (var i = 0; i < 8; i++) sndNoise({ at: B + i * 90, dur: 100, type: "bandpass", f0: 3200 - i * 220, f1: 1800, q: 1.1, gain: 0.04, atk: 0.01 });
    },
  };
  /* Stars: a star falls and lands at 45 % of the draw, the card bursts out of it; the discard is stardust drifting off */
  R.stars = {
    draw: function (B, D) {
      sndNoise({ at: B, dur: D * 0.45, type: "bandpass", f0: 3200, f1: 900, q: 1.2, gain: 0.07, atk: D / 2000, wet: 0.2 });
      [1319, 1568, 2093].forEach(function (f, i) {
        sndTone({ at: B + D * 0.45 + i * 70, dur: 800, type: "sine", f0: f, f1: f * 0.995, gain: 0.07, atk: 0.004, wet: 0.5 });
      });
      sndNoise({ at: B + D * 0.45, dur: 700, type: "highpass", f0: 5200, f1: 7600, q: 0.7, gain: 0.04, atk: 0.1, wet: 0.4 });
    },
    disc: function (B, D) {
      [2093, 1760, 1397, 1175, 988].forEach(function (f, i) {
        sndTone({ at: B + i * 160, dur: 700, type: "sine", f0: f, f1: f * 0.99, gain: 0.05, atk: 0.004, wet: 0.5 });
      });
      sndNoise({ at: B, dur: 1300, type: "highpass", f0: 7600, f1: 4200, q: 0.7, gain: 0.04, atk: 0.1, wet: 0.4 });
    },
  };
  /* Forge: the press slams down at 42 % (heavy clang, no reverb) and steam hisses; the discard is a grind and a dull thud */
  R.forge = {
    draw: function (B, D) {
      sndNoise({ at: B, dur: D * 0.4, type: "bandpass", f0: 300, f1: 600, q: 3, gain: 0.06, atk: D / 2500 });
      sndTone({ at: B + D * 0.42, dur: 560, type: "triangle", f0: 480, f1: 470, gain: 0.15, atk: 0.002 });
      sndTone({ at: B + D * 0.42, dur: 350, type: "square", f0: 1320, f1: 1290, gain: 0.04, atk: 0.001 });
      sndTone({ at: B + D * 0.42, dur: 240, type: "sine", f0: 90, f1: 40, gain: 0.14, atk: 0.004 });
      sndNoise({ at: B + D * 0.5, dur: 700, type: "highpass", f0: 3500, f1: 2200, q: 0.7, gain: 0.05, atk: 0.03 });
    },
    disc: function (B, D) {
      sndNoise({ at: B, dur: 900, type: "bandpass", f0: 320, f1: 640, q: 3, gain: 0.07, atk: 0.2 });
      sndTone({ at: B, dur: 900, type: "sawtooth", f0: 80, f1: 50, gain: 0.04, atk: 0.2, grit: 1.4 });
      sndTone({ at: B + 950, dur: 260, type: "sine", f0: 85, f1: 38, gain: 0.13, atk: 0.004, grit: 1.4 });
    },
  };
  /* Momentum: the draw is speed lines and chevrons for 500 ms while the card slides in and settles at 60 % of 650 ms; the discard slashes the card away in 390 ms with line trails */
  R.momentum = {
    draw: function (B, D) {
      sndNoise({ at: B, dur: D * 0.65, type: "bandpass", f0: 600, f1: 3400, q: 0.9, gain: 0.08, atk: D / 2500, wet: 0.1 });
      for (var i = 0; i < 4; i++) sndNoise({ at: B + i * 70, dur: 80, type: "bandpass", f0: 2600 + i * 500, f1: 5200, q: 2, gain: 0.035, atk: 0.004 });
      sndTone({ at: B + D * 0.6, dur: 140, type: "sine", f0: 130, f1: 60, gain: 0.08, atk: 0.004 });
      sndNoise({ at: B + D * 0.6, dur: 100, type: "lowpass", f0: 2000, f1: 400, q: 0.7, gain: 0.05, atk: 0.004 });
    },
    disc: function (B, D) {
      sndNoise({ at: B, dur: 380, type: "bandpass", f0: 3400, f1: 700, q: 1, gain: 0.09, atk: 0.1 });
      for (var i = 0; i < 4; i++) sndNoise({ at: B + i * 90, dur: 70, type: "bandpass", f0: 5200 - i * 500, f1: 3000, q: 2, gain: 0.035, atk: 0.004 });
    },
  };
  /* Blood: the draw traces a pentagram for 1000 ms, then the card pops in at 50-68 % of 2000 ms; the discard drops a knife (60-195 ms), stabs the card at 195 ms and splashes blood */
  R.blood = {
    draw: function (B, D) {
      sndTone({ at: B, dur: 1100, type: "sine", f0: 98, f1: 104, gain: 0.05, atk: 0.4, wet: 0.4 });
      sndNoise({ at: B, dur: 1000, type: "bandpass", f0: 2400, f1: 4800, q: 3, gain: 0.025, atk: 0.1 });
      sndTone({ at: B + D * 0.5, dur: 160, type: "sine", f0: 85, f1: 45, gain: 0.1, atk: 0.006 });
      sndTone({ at: B + D * 0.5 + 200, dur: 130, type: "sine", f0: 75, f1: 40, gain: 0.08, atk: 0.006 });
      sndNoise({ at: B + D * 0.6, dur: 260, type: "bandpass", f0: 900, f1: 260, q: 4, gain: 0.05, atk: 0.01, wet: 0.1 });
      sndTone({ at: B + D * 0.68, dur: 1200, type: "sine", f0: 98, f1: 97, gain: 0.06, atk: 0.004, wet: 0.5 });
    },
    disc: function (B, D) {
      sndNoise({ at: B + 60, dur: 140, type: "bandpass", f0: 5000, f1: 2400, q: 2, gain: 0.05, atk: 0.01 });
      sndTone({ at: B + 195, dur: 220, type: "sine", f0: 120, f1: 45, gain: 0.12, atk: 0.004 });
      sndNoise({ at: B + 195, dur: 380, type: "bandpass", f0: 900, f1: 260, q: 4, gain: 0.08, atk: 0.01, wet: 0.1 });
      for (var i = 0; i < 6; i++) sndTone({ at: B + 400 + i * 110, dur: 110, type: "sine", f0: 620 - i * 50, f1: 300, gain: 0.04, atk: 0.003, wet: 0.25 });
      sndTone({ at: B + 500, dur: 900, type: "sine", f0: 98, f1: 90, gain: 0.05, atk: 0.2, wet: 0.5 });
    },
  };
  /* Greed: the draw tosses a coin that spins up and lands at 64-66 % of 1700 ms, then the card flips in (66-86 %) with glints; the discard raises a gavel (0-220 ms), strikes at 22 % of 1800 ms with a SOLD stamp, then the card dims away (30-80 %) */
  R.greed = {
    draw: function (B, D) {
      sndNoise({ at: B, dur: D * 0.64, type: "bandpass", f0: 500, f1: 3200, q: 1, gain: 0.05, atk: D / 2500, wet: 0.1 });
      for (var i = 0; i < 9; i++) sndTone({ at: B + D * 0.12 + i * D * 0.055, dur: 80, type: "sine", f0: 2200 + i * 120, f1: 2100, gain: 0.025, atk: 0.002 });
      sndTone({ at: B + D * 0.65, dur: 300, type: "sine", f0: 2400, f1: 2380, gain: 0.07, atk: 0.002, wet: 0.2 });
      sndNoise({ at: B + D * 0.66, dur: 260, type: "bandpass", f0: 800, f1: 2800, q: 1, gain: 0.05, atk: 0.04 });
      [1568, 2093, 2637].forEach(function (f, j) {
        sndTone({ at: B + D * 0.7 + j * 90, dur: 380, type: "sine", f0: f, f1: f * 0.99, gain: 0.04, atk: 0.003, wet: 0.3 });
      });
    },
    disc: function (B, D) {
      sndNoise({ at: B, dur: 200, type: "bandpass", f0: 600, f1: 1400, q: 1.5, gain: 0.04, atk: 0.08 });
      sndTone({ at: B + D * 0.22, dur: 200, type: "triangle", f0: 220, f1: 90, gain: 0.12, atk: 0.003 });
      sndNoise({ at: B + D * 0.22, dur: 90, type: "lowpass", f0: 2200, f1: 500, q: 0.8, gain: 0.07, atk: 0.002 });
      sndTone({ at: B + D * 0.26, dur: 700, type: "sine", f0: 2093, f1: 2090, gain: 0.05, atk: 0.002, wet: 0.3 });
      sndTone({ at: B + D * 0.3, dur: 800, type: "sine", f0: 2637, f1: 2630, gain: 0.04, atk: 0.002, wet: 0.3 });
      sndTone({ at: B + D * 0.4, dur: 700, type: "triangle", f0: 1200, f1: 300, gain: 0.03, atk: 0.1, wet: 0.2 });
    },
  };
  /* Undead: a swarm of flies buzzes round for 1.5 s while the card rots into view (42-72 % of 2000 ms); the discard rots away (20-55 % of 2300 ms) and fades out */
  R.undead = {
    draw: function (B, D) {
      sndTone({ at: B, dur: D * 0.75, type: "sawtooth", f0: 150, f1: 200, gain: 0.03, atk: D / 1000 / 3, grit: 1.4 });
      sndNoise({ at: B, dur: D * 0.75, type: "bandpass", f0: 2200, f1: 1600, q: 3, gain: 0.03, atk: D / 1000 / 3 });
      sndTone({ at: B + D * 0.42, dur: 700, type: "sawtooth", f0: 110, f1: 70, gain: 0.05, atk: 0.2, grit: 1.5, wet: 0.2 });
      for (var i = 0; i < 5; i++) sndTone({ at: B + D * 0.45 + i * 90, dur: 120, type: "sine", f0: 220 + i * 40, f1: 480 + i * 40, gain: 0.035, atk: 0.004, wet: 0.2 });
      sndNoise({ at: B + D * 0.72, dur: 300, type: "bandpass", f0: 800, f1: 220, q: 4, gain: 0.05, atk: 0.01 });
    },
    disc: function (B, D) {
      sndNoise({ at: B, dur: 240, type: "bandpass", f0: 700, f1: 300, q: 1.5, gain: 0.05, atk: 0.01 });
      sndTone({ at: B + D * 0.2, dur: D * 0.35, type: "sawtooth", f0: 120, f1: 55, gain: 0.06, atk: 0.2, grit: 1.5, wet: 0.2 });
      for (var i = 0; i < 4; i++) sndNoise({ at: B + D * 0.25 + i * 190, dur: 260, type: "bandpass", f0: 800, f1: 220, q: 4, gain: 0.04, atk: 0.01 });
      sndTone({ at: B + D * 0.55, dur: 1500, type: "sine", f0: 82, f1: 81, gain: 0.08, atk: 0.004, wet: 0.5 });
    },
  };
  /* Illusion: a wand taps the hat twice and the card springs out at 45 % of the draw; the discard drops a cloth over the card (it is gone at 28 %) and the cloth pops away at 60 % */
  R.illusion = {
    draw: function (B, D) {
      /* the hat pops up (0-10 %), the wand taps its rim at 20 % and 34 %, the card springs out at 45 % with confetti, the hat poofs away at 52-60 % */
      sndNoise({ at: B, dur: D * 0.1, type: "bandpass", f0: 600, f1: 2200, q: 1, gain: 0.05, atk: 0.05, wet: 0.15 });
      sndTone({ at: B + D * 0.04, dur: 200, type: "sine", f0: 300, f1: 620, gain: 0.04, atk: 0.004, wet: 0.2 });
      [0.2, 0.34].forEach(function (f) {
        sndTone({ at: B + D * f, dur: 90, type: "triangle", f0: 1500, f1: 1200, gain: 0.07, atk: 0.001 });
      });
      sndNoise({ at: B + D * 0.43, dur: 300, type: "bandpass", f0: 600, f1: 2800, q: 1, gain: 0.07, atk: 0.1, wet: 0.15 });
      sndTone({ at: B + D * 0.45, dur: 170, type: "sine", f0: 220, f1: 90, gain: 0.11, atk: 0.003 });
      [1319, 1760, 2349].forEach(function (f, i) {
        sndTone({ at: B + D * 0.47 + i * 80, dur: 420, type: "sine", f0: f, f1: f * 0.99, gain: 0.05, atk: 0.003, wet: 0.3 });
      });
      sndNoise({ at: B + D * 0.54, dur: 340, type: "lowpass", f0: 3000, f1: 400, q: 0.7, gain: 0.08, atk: 0.01, wet: 0.2 });
      sndTone({ at: B + D * 0.54, dur: 170, type: "sine", f0: 190, f1: 55, gain: 0.08, atk: 0.004 });
    },
    disc: function (B, D) {
      /* the cloth drops over the card (0-28 %), settles at 32 %, shrinks 50-60 % and poofs away at 60 % */
      sndNoise({ at: B, dur: D * 0.28, type: "bandpass", f0: 2600, f1: 700, q: 1, gain: 0.08, atk: 0.1, wet: 0.15 });
      sndTone({ at: B + D * 0.28, dur: 140, type: "sine", f0: 160, f1: 70, gain: 0.07, atk: 0.003 });
      sndNoise({ at: B + D * 0.5, dur: D * 0.1, type: "bandpass", f0: 800, f1: 2400, q: 1, gain: 0.05, atk: 0.04, wet: 0.15 });
      sndNoise({ at: B + D * 0.6, dur: 520, type: "lowpass", f0: 2400, f1: 400, q: 0.7, gain: 0.09, atk: 0.01, wet: 0.2 });
      sndNoise({ at: B + D * 0.6, dur: 300, type: "bandpass", f0: 1400, f1: 700, q: 0.9, gain: 0.04, atk: 0.004 });
      sndTone({ at: B + D * 0.6, dur: 240, type: "sine", f0: 150, f1: 55, gain: 0.1, atk: 0.004 });
    },
  };
  /* Fate: glitch stutters as the card flickers in (slices at 10, 26 and 52 %), a tick as it settles; the discard scrambles its digits for about 0.9 s, then the text fades */
  R.fate = {
    draw: function (B, D) {
      [0.1, 0.26, 0.52].forEach(function (f) {
        for (var i = 0; i < 3; i++) sndNoise({ at: B + D * f + i * 45, dur: 40, type: "bandpass", f0: 700 + Math.random() * 4000, f1: 1500, q: 4, gain: 0.05, atk: 0.001 });
      });
      sndTone({ at: B + D * 0.62, dur: 90, type: "square", f0: 1100, f1: 1000, gain: 0.04, atk: 0.001 });
    },
    disc: function (B, D) {
      /* each text line scrambles its digits for 800 ms (lines start 200 ms apart, about 4 of them), then fades over 400 ms from 380 ms in */
      for (var l = 0; l < 4; l++) {
        var t0 = l * 200;
        for (var i = 0; i < 7; i++) sndTone({ at: B + t0 + i * 120, dur: 40, type: "square", f0: (i + l) % 2 ? 700 : 1100, f1: 900, gain: 0.02, atk: 0.001 });
        sndNoise({ at: B + t0 + 380, dur: 420, type: "highpass", f0: 5000, f1: 2500, q: 0.7, gain: 0.03, atk: 0.1, wet: 0.1 });
      }
      /* static under the scramble */
      sndNoise({ at: B, dur: 1400, type: "highpass", f0: 6000, f1: 3500, q: 0.5, gain: 0.015, cut: 1 });
      for (var c = 0; c < 6; c++) sndNoise({ at: B + 80 + c * 200, dur: 25, type: "bandpass", f0: 3000 + (c % 4) * 1200, f1: 5000, q: 3, gain: 0.02, atk: 0.001 });
      sndTone({ at: B + 700, dur: 1300, type: "sine", f0: 196, f1: 120, gain: 0.07, atk: 0.1, wet: 0.5 });
      sndTone({ at: B + 1400, dur: 160, type: "triangle", f0: 2600, f1: 1800, gain: 0.05, atk: 0.001, wet: 0.2 });
    },
  };
})();
/* plays a deck's draw or discard sound (kind "draw" or "disc"); durations match the pictures (DRAWDUR, about 1.4 s for discards) */
function sndDeckPlay(dk, kind, at, len) {
  var r = SNDDECK[dk];
  if (!r || !r[kind]) return;
  /* len = the length of the new scenes (998-deck-deals) */
  var D = len ? len : kind === "draw" ? (typeof DRAWDUR !== "undefined" && DRAWDUR[dk]) || 1800 : dk === "illusion" ? 1900 : dk === "fate" ? 2200 : dk === "momentum" ? 390 : dk === "blood" ? 1500 : dk === "greed" ? 1800 : dk === "undead" ? 2300 : 1400;
  sndPlay("deck-" + kind, at || 0, function () {
    r[kind](at || 0, D);
  });
}
window.RealmSound.deck = sndDeckPlay;
