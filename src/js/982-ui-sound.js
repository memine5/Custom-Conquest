/* ===== Menus and UI sounds (request CF): recipes only, the hooks are in 983 =====
   SNDUIM[key]() plays one quiet sound through the kit (one voice per kind, nothing lingers).
   click (a button), open / close (a popup, the Codex, Settings, the Menu list), tab, join / leave (lobby seats), error (a refused action), pick (a card asks for a space). */
var SNDUIM = {
  /* Fight on locks: a bolt slides and snaps shut; unlatch is the same bolt, softer, going back */
  latch: function () {
    sndPlay("uim-latch", 0, function () {
      sndNoise({ at: 0, dur: 60, type: "bandpass", f0: 1400, f1: 2600, q: 1.6, gain: 0.035, atk: 0.01 });
      sndNoise({ at: 70, dur: 30, type: "bandpass", f0: 2600, f1: 1500, q: 2, gain: 0.08, atk: 0.001 });
      sndTone({ at: 70, dur: 90, type: "triangle", f0: 520, f1: 300, gain: 0.06, atk: 0.001 });
    });
  },
  unlatch: function () {
    sndPlay("uim-latch", 0, function () {
      sndNoise({ at: 0, dur: 24, type: "bandpass", f0: 1800, f1: 1300, q: 1.8, gain: 0.035, atk: 0.002 });
      sndTone({ at: 0, dur: 80, type: "triangle", f0: 300, f1: 420, gain: 0.03, atk: 0.002 });
    });
  },
  click: function () {
    sndPlay("uim-click", 0, function () {
      /* soft and dull */
      sndNoise({ at: 0, dur: 50, type: "lowpass", f0: 800, f1: 400, q: 0.7, gain: 0.035, atk: 0.01 });
      sndTone({ at: 0, dur: 60, type: "sine", f0: 330, f1: 240, gain: 0.03, atk: 0.01 });
    });
  },
  open: function () {
    sndPlay("uim-open", 0, function () {
      sndNoise({ at: 0, dur: 170, type: "bandpass", f0: 500, f1: 1700, q: 0.9, gain: 0.03, atk: 0.04 });
      sndTone({ at: 20, dur: 120, type: "sine", f0: 440, f1: 660, gain: 0.02, atk: 0.02 });
    });
  },
  close: function () {
    sndPlay("uim-close", 0, function () {
      sndNoise({ at: 0, dur: 140, type: "bandpass", f0: 1500, f1: 450, q: 0.9, gain: 0.026, atk: 0.02 });
      sndTone({ at: 0, dur: 100, type: "sine", f0: 600, f1: 400, gain: 0.016, atk: 0.01 });
    });
  },
  tab: function () {
    sndPlay("uim-tab", 0, function () {
      sndTone({ at: 0, dur: 36, type: "sine", f0: 1500, f1: 1450, gain: 0.03, atk: 0.002 });
    });
  },
  join: function () {
    sndPlay("uim-join", 0, function () {
      sndNoise({ at: 0, dur: 40, type: "lowpass", f0: 900, f1: 400, q: 0.7, gain: 0.04, atk: 0.003 });
      sndTone({ at: 0, dur: 90, type: "triangle", f0: 330, f1: 330, gain: 0.04, atk: 0.005 });
      sndTone({ at: 90, dur: 160, type: "triangle", f0: 495, f1: 495, gain: 0.04, atk: 0.005, wet: 0.12 });
    });
  },
  leave: function () {
    sndPlay("uim-leave", 0, function () {
      sndTone({ at: 0, dur: 90, type: "triangle", f0: 495, f1: 495, gain: 0.035, atk: 0.005 });
      sndTone({ at: 90, dur: 170, type: "triangle", f0: 330, f1: 300, gain: 0.035, atk: 0.005 });
      sndNoise({ at: 160, dur: 50, type: "lowpass", f0: 600, f1: 250, q: 0.7, gain: 0.03, atk: 0.003 });
    });
  },
  error: function () {
    sndPlay("uim-err", 0, function () {
      sndTone({ at: 0, dur: 150, type: "sawtooth", f0: 150, f1: 105, gain: 0.04, atk: 0.005, grit: 0 });
      sndNoise({ at: 0, dur: 100, type: "lowpass", f0: 500, f1: 220, q: 0.7, gain: 0.02, atk: 0.005 });
    });
  },
  pick: function () {
    sndPlay("uim-pick", 0, function () {
      sndTone({ at: 0, dur: 100, type: "sine", f0: 700, f1: 1000, gain: 0.035, atk: 0.01 });
      sndTone({ at: 0, dur: 70, type: "sine", f0: 1400, f1: 2000, gain: 0.012, atk: 0.01 });
    });
  },
};
function uiMSound(key) {
  if (SNDUIM[key]) SNDUIM[key]();
}
if (window.RealmSound) window.RealmSound.uim = uiMSound;
