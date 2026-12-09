/* ===== Moves and units sounds (request CE): recipes only, the hooks are in 981 =====
   SNDMV[key](...) plays one sound through the kit (one voice per kind, quiet band, nothing lingers).
   recruit(family, elite) a pop and coin clink plus a family sound; glide(kind) footsteps / hooves / ship creak / airy sweep; teleport(); board();
   bad(); select(); drop(attack); flag(). */
function sndMvRecruitFam(fam) {
  if (fam === "blade") {
    sndTone({ at: 120, dur: 380, type: "sine", f0: 1000, f1: 980, gain: 0.03, atk: 0.001 });
    sndNoise({ at: 110, dur: 90, type: "highpass", f0: 3500, f1: 6000, q: 0.8, gain: 0.03, atk: 0.005 });
  } else if (fam === "magic") {
    sndTone({ at: 40, dur: 380, type: "sine", f0: 600, f1: 1700, gain: 0.03, atk: 0.05, wet: 0.25 });
    sndNoise({ at: 380, dur: 120, type: "bandpass", f0: 3000, f1: 900, q: 1.5, gain: 0.04, atk: 0.002 });
  } else if (fam === "siege") {
    sndTone({ at: 0, dur: 300, type: "sawtooth", f0: 90, f1: 130, gain: 0.02, atk: 0.08 });
    for (var i = 0; i < 3; i++) sndTone({ at: 150 + i * 150, dur: 90, type: "sine", f0: 760 - i * 60, f1: 700 - i * 60, gain: 0.04, atk: 0.001 });
  } else if (fam === "beast") {
    sndTone({ at: 100, dur: 380, type: "sawtooth", f0: 115, f1: 75, gain: 0.04, atk: 0.05, grit: 4 });
    sndNoise({ at: 100, dur: 300, type: "lowpass", f0: 500, f1: 200, q: 0.8, gain: 0.03, atk: 0.05 });
  } else if (fam === "dragon") {
    for (var j = 0; j < 2; j++) sndNoise({ at: j * 230, dur: 220, type: "lowpass", f0: 600, f1: 200, q: 0.8, gain: 0.06, atk: 0.04 });
    sndNoise({ at: 560, dur: 350, type: "bandpass", f0: 400, f1: 1600, q: 0.9, gain: 0.04, atk: 0.03, wet: 0.2 });
  } else if (fam === "storm") {
    sndNoise({ at: 120, dur: 40, type: "highpass", f0: 2200, f1: 1500, q: 0.7, gain: 0.06, atk: 0.001 });
    sndNoise({ at: 150, dur: 450, type: "lowpass", f0: 800, f1: 100, q: 0.7, gain: 0.05, atk: 0.03, wet: 0.3 });
  } else if (fam === "ship") {
    sndNoise({ at: 0, dur: 400, type: "bandpass", f0: 1400, f1: 500, q: 0.8, gain: 0.04, atk: 0.04, wet: 0.15 });
    sndTone({ at: 100, dur: 400, type: "sawtooth", f0: 100, f1: 150, gain: 0.02, atk: 0.08 });
  } else if (fam === "air") {
    sndTone({ at: 0, dur: 600, type: "sawtooth", f0: 70, f1: 110, gain: 0.025, atk: 0.12 });
    sndNoise({ at: 0, dur: 600, type: "bandpass", f0: 300, f1: 800, q: 1, gain: 0.03, atk: 0.12 });
  } else sndTone({ at: 100, dur: 140, type: "sine", f0: 140, f1: 70, gain: 0.06, atk: 0.002 });
}
var SNDMV = {
  recruit: function (fam, elite) {
    sndPlay("mv-recruit", 0, function () {
      sndTone({ at: 0, dur: 130, type: "sine", f0: 500, f1: 900, gain: 0.05, atk: 0.003 });
      sndTone({ at: 90, dur: 120, type: "sine", f0: 2600, f1: 2550, gain: 0.03, atk: 0.001 });
      sndTone({ at: 150, dur: 130, type: "sine", f0: 3300, f1: 3250, gain: 0.025, atk: 0.001 });
      sndMvRecruitFam(fam);
      if (elite) sndBoom({ at: 300, dur: 450, f0: 60, f1: 30, gain: 0.14, wet: 0.15 });
    });
  },
  glide: function (kind) {
    sndPlay("mv-glide", 0, function () {
      var i;
      if (kind === "horse")
        for (i = 0; i < 7; i++) {
          sndNoise({ at: i * 85, dur: 40, type: "bandpass", f0: 900 + (i % 2) * 300, f1: 400, q: 2, gain: 0.04, atk: 0.002 });
          sndTone({ at: i * 85, dur: 50, type: "sine", f0: 170, f1: 90, gain: 0.03, atk: 0.002 });
        }
      else if (kind === "ship") {
        sndTone({ at: 0, dur: 450, type: "sawtooth", f0: 120, f1: 90, gain: 0.02, atk: 0.1 });
        sndNoise({ at: 0, dur: 500, type: "bandpass", f0: 700, f1: 1400, q: 0.8, gain: 0.03, atk: 0.1 });
      } else if (kind === "fly") sndNoise({ at: 0, dur: 450, type: "bandpass", f0: 500, f1: 1600, q: 0.9, gain: 0.04, atk: 0.1 });
      else
        for (i = 0; i < 5; i++) sndNoise({ at: i * 110, dur: 45, type: "lowpass", f0: 900, f1: 300, q: 0.8, gain: 0.035, atk: 0.003 });
    });
  },
  teleport: function () {
    sndPlay("mv-tele", 0, function () {
      sndTone({ at: 0, dur: 360, type: "sine", f0: 300, f1: 1800, gain: 0.04, atk: 0.04, wet: 0.3 });
      sndTone({ at: 360, dur: 160, type: "sine", f0: 900, f1: 300, gain: 0.05, atk: 0.002, wet: 0.2 });
    });
  },
  board: function () {
    sndPlay("mv-board", 0, function () {
      sndTone({ at: 0, dur: 130, type: "sine", f0: 150, f1: 80, gain: 0.07, atk: 0.002 });
      sndNoise({ at: 60, dur: 260, type: "bandpass", f0: 700, f1: 1100, q: 0.8, gain: 0.03, atk: 0.04 });
    });
  },
  bad: function () {
    sndPlay("mv-bad", 0, function () {
      sndTone({ at: 0, dur: 170, type: "sawtooth", f0: 120, f1: 90, gain: 0.05, atk: 0.005 });
    });
  },
  select: function () {
    sndPlay("mv-sel", 0, function () {
      sndTone({ at: 0, dur: 40, type: "sine", f0: 1400, f1: 1350, gain: 0.012, atk: 0.001 });
    });
  },
  drop: function (attack) {
    sndPlay("mv-drop", 0, function () {
      sndTone({ at: 0, dur: 130, type: "sine", f0: attack ? 100 : 130, f1: attack ? 50 : 70, gain: attack ? 0.08 : 0.05, atk: 0.002 });
      sndNoise({ at: 0, dur: 60, type: "lowpass", f0: 1000, f1: 300, q: 0.8, gain: 0.03, atk: 0.002 });
    });
  },
  flag: function () {
    sndPlay("mv-flag", 0, function () {
      sndNoise({ at: 0, dur: 170, type: "bandpass", f0: 1200, f1: 600, q: 1.5, gain: 0.03, atk: 0.01 });
      sndNoise({ at: 140, dur: 170, type: "bandpass", f0: 1100, f1: 550, q: 1.5, gain: 0.025, atk: 0.01 });
      sndTone({ at: 0, dur: 90, type: "sine", f0: 440, f1: 430, gain: 0.015, atk: 0.003 });
    });
  },
};
function mvSound(key) {
  if (SNDMV[key]) SNDMV[key].apply(null, Array.prototype.slice.call(arguments, 1));
}
/* the sound of a bought unit (called from the recruit render hook in 979) */
function rcSound(def) {
  try {
    if (sndOk("move")) mvSound("recruit", sndFamily(def), !!RCELITE[def]);
  } catch (e) {}
}
if (window.RealmSound) window.RealmSound.mv = mvSound;
