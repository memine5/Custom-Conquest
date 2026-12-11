/* ===== A lock-in sound for every deck (request CL) =====
   SNDLOCK[deckId]() plays the lock-in sound of that deck (about half a second, one voice under the key "ui-lock", quiet band,
   built from the kit). A player without a deck (or an unknown deck) gets the plain three-note chord from 975; Chaos plays one of the others at random.
   uiSound("lock", deckId) picks the recipe; unlock and the other-player tick stay the same for every deck. */
function sndLk(fn) {
  sndPlay("ui-lock", 0, fn);
}
var SNDLOCK = {
  stone: function () {
    sndLk(function () {
      sndTone({ at: 0, dur: 170, type: "sine", f0: 120, f1: 58, gain: 0.13, atk: 0.002 });
      sndNoise({ at: 0, dur: 110, type: "lowpass", f0: 1100, f1: 300, q: 0.8, gain: 0.08, atk: 0.002 });
      sndNoise({ at: 150, dur: 260, type: "bandpass", f0: 900, f1: 500, q: 1.4, gain: 0.04, atk: 0.02 });
      for (var i = 0; i < 3; i++) sndNoise({ at: 200 + i * 60, dur: 20, type: "bandpass", f0: 3200 + i * 500, f1: 2500, q: 3, gain: 0.025, atk: 0.001 });
    });
  },
  spark: function () {
    sndLk(function () {
      sndNoise({ at: 0, dur: 90, type: "highpass", f0: 5000, f1: 3000, q: 0.7, gain: 0.05, atk: 0.001 });
      sndNoise({ at: 70, dur: 330, type: "bandpass", f0: 500, f1: 1500, q: 0.9, gain: 0.07, atk: 0.04 });
      sndTone({ at: 80, dur: 260, type: "sine", f0: 90, f1: 60, gain: 0.08, atk: 0.02 });
      for (var i = 0; i < 4; i++) sndNoise({ at: 200 + i * 55, dur: 18, type: "bandpass", f0: 3500 + (i % 2) * 1500, f1: 4500, q: 3, gain: 0.02, atk: 0.001 });
    });
  },
  forge: function () {
    sndLk(function () {
      sndTone({ at: 0, dur: 360, type: "triangle", f0: 640, f1: 620, gain: 0.07, atk: 0.001 });
      sndTone({ at: 0, dur: 300, type: "sine", f0: 1710, f1: 1700, gain: 0.035, atk: 0.001 });
      sndTone({ at: 0, dur: 120, type: "sine", f0: 110, f1: 70, gain: 0.09, atk: 0.001 });
      for (var i = 0; i < 4; i++) sndNoise({ at: 120 + i * 45, dur: 16, type: "bandpass", f0: 4500, f1: 3000, q: 3, gain: 0.02, atk: 0.001 });
    });
  },
  nature: function () {
    sndLk(function () {
      sndNoise({ at: 0, dur: 240, type: "bandpass", f0: 2200, f1: 3600, q: 0.9, gain: 0.05, atk: 0.05 });
      sndTone({ at: 120, dur: 90, type: "sine", f0: 210, f1: 150, gain: 0.1, atk: 0.002 });
      sndTone({ at: 240, dur: 110, type: "sine", f0: 260, f1: 190, gain: 0.08, atk: 0.002 });
      sndNoise({ at: 250, dur: 50, type: "bandpass", f0: 1600, f1: 900, q: 2, gain: 0.03, atk: 0.002 });
    });
  },
  stars: function () {
    sndLk(function () {
      [784, 988, 1319, 1760].forEach(function (f, i) {
        sndTone({ at: i * 70, dur: 420, type: "sine", f0: f, f1: f, gain: 0.045, atk: 0.005, wet: 0.45 });
      });
      sndNoise({ at: 0, dur: 300, type: "highpass", f0: 7000, f1: 5000, q: 0.5, gain: 0.012, atk: 0.05 });
    });
  },
  momentum: function () {
    sndLk(function () {
      sndNoise({ at: 0, dur: 190, type: "bandpass", f0: 800, f1: 4200, q: 1.2, gain: 0.07, atk: 0.01 });
      sndTone({ at: 150, dur: 60, type: "triangle", f0: 1400, f1: 1000, gain: 0.06, atk: 0.001 });
      sndTone({ at: 215, dur: 60, type: "triangle", f0: 1800, f1: 1300, gain: 0.05, atk: 0.001 });
    });
  },
  blood: function () {
    sndLk(function () {
      sndTone({ at: 0, dur: 130, type: "sine", f0: 90, f1: 48, gain: 0.14, atk: 0.004 });
      sndTone({ at: 190, dur: 160, type: "sine", f0: 80, f1: 42, gain: 0.12, atk: 0.004 });
      sndNoise({ at: 0, dur: 120, type: "lowpass", f0: 700, f1: 200, q: 0.7, gain: 0.05, atk: 0.003 });
      sndTone({ at: 100, dur: 420, type: "sawtooth", f0: 62, f1: 48, gain: 0.025, atk: 0.12, wet: 0.35 });
    });
  },
  greed: function () {
    sndLk(function () {
      sndTone({ at: 0, dur: 300, type: "sine", f0: 2400, f1: 2380, gain: 0.05, atk: 0.001, wet: 0.2 });
      sndTone({ at: 0, dur: 220, type: "sine", f0: 3600, f1: 3580, gain: 0.03, atk: 0.001 });
      sndTone({ at: 110, dur: 380, type: "sine", f0: 3100, f1: 3080, gain: 0.05, atk: 0.001, wet: 0.2 });
      sndNoise({ at: 0, dur: 25, type: "highpass", f0: 5000, f1: 4000, q: 0.6, gain: 0.04, atk: 0.001 });
    });
  },
  fate: function () {
    sndLk(function () {
      sndTone({ at: 0, dur: 40, type: "square", f0: 1800, f1: 1500, gain: 0.04, atk: 0.001 });
      sndTone({ at: 130, dur: 50, type: "square", f0: 1200, f1: 1000, gain: 0.04, atk: 0.001 });
      for (var i = 0; i < 4; i++) sndNoise({ at: 250 + i * 30, dur: 22, type: i % 2 ? "highpass" : "bandpass", f0: 1500 + i * 1700, f1: 3000, q: 2.5, gain: 0.035, atk: 0.001 });
      sndTone({ at: 360, dur: 250, type: "sine", f0: 330, f1: 330, gain: 0.04, atk: 0.01, wet: 0.5 });
    });
  },
  illusion: function () {
    sndLk(function () {
      sndNoise({ at: 0, dur: 45, type: "highpass", f0: 4000, f1: 6000, q: 0.6, gain: 0.05, atk: 0.001 });
      sndNoise({ at: 40, dur: 40, type: "bandpass", f0: 2600, f1: 1800, q: 2, gain: 0.04, atk: 0.001 });
      [1568, 1976, 2349].forEach(function (f, i) {
        sndTone({ at: 140 + i * 55, dur: 260, type: "sine", f0: f, f1: f, gain: 0.035, atk: 0.003, wet: 0.35 });
      });
      sndTone({ at: 330, dur: 90, type: "sine", f0: 300, f1: 140, gain: 0.07, atk: 0.002 });
    });
  },
  sleet: function () {
    sndLk(function () {
      sndTone({ at: 0, dur: 200, type: "sine", f0: 150, f1: 420, gain: 0.07, atk: 0.01, wet: 0.35 });
      sndTone({ at: 120, dur: 160, type: "sine", f0: 190, f1: 520, gain: 0.05, atk: 0.01, wet: 0.35 });
      sndNoise({ at: 200, dur: 200, type: "bandpass", f0: 1400, f1: 300, q: 4, gain: 0.06, atk: 0.004 });
      sndTone({ at: 100, dur: 480, type: "triangle", f0: 70, f1: 58, gain: 0.04, atk: 0.1, wet: 0.5 });
    });
  },
  smoke: function () {
    sndLk(function () {
      sndNoise({ at: 0, dur: 260, type: "bandpass", f0: 1800, f1: 700, q: 0.7, gain: 0.05, atk: 0.06 });
      sndTone({ at: 40, dur: 140, type: "sine", f0: 130, f1: 90, gain: 0.06, atk: 0.03 });
      sndNoise({ at: 230, dur: 140, type: "bandpass", f0: 5200, f1: 7800, q: 6, gain: 0.04, atk: 0.002 });
    });
  },
  undead: function () {
    sndLk(function () {
      sndNoise({ at: 0, dur: 160, type: "bandpass", f0: 900, f1: 220, q: 3, gain: 0.07, atk: 0.004 });
      for (var i = 0; i < 4; i++) sndNoise({ at: 140 + i * 50, dur: 14, type: "bandpass", f0: 2600 + (i % 2) * 900, f1: 2000, q: 4, gain: 0.04, atk: 0.001 });
      sndTone({ at: 100, dur: 480, type: "sawtooth", f0: 118, f1: 82, gain: 0.03, atk: 0.14, wet: 0.45 });
    });
  },
};
var SNDLOCKIDS = Object.keys(SNDLOCK);
/* the deck of a seat in this game ("none" when it has none) */
function sndLockDeck(k) {
  try {
    return (G && G.intro && G.intro.dk && G.intro.dk[k]) || "none";
  } catch (e) {
    return "none";
  }
}
(function () {
  var l0 = SNDUI.lock;
  SNDUI.lock = function (dk) {
    if (dk === "chaos") dk = SNDLOCKIDS[Math.floor(Math.random() * SNDLOCKIDS.length)];
    if (dk && SNDLOCK[dk]) return SNDLOCK[dk]();
    return l0();
  };
})();
/* test hooks for request CL (glossary, popup row, mutual victory, decorations) */
window.RealmCL = {
  allAllied: function () {
    return allAllied();
  },
  allyWinCheck: function () {
    return allyWinCheck();
  },
  show: function () {
    return CPSHOW;
  },
  queue: function () {
    return CPQ;
  },
  max: function () {
    return CPMAX;
  },
  showCardPop: function () {
    return showCardPop();
  },
  dismiss: function (c) {
    return cpDismiss(c);
  },
  glyph: function (D, ty, x, y, s, rnd) {
    return maGlyph(D, ty, x, y, s, rnd);
  },
  follow: function (L, base, ms, tgt) {
    return dfxFollow(L, null, null, base, ms, tgt);
  },
  dcPlay: function (sn) {
    return dcPlay(sn);
  },
  SNDLOCK: SNDLOCK,
};
