/* ===== Turn flow and gold sounds (request CC): recipes only, the hooks are in 976 =====
   SNDUI[key](arg) plays one sound through the kit (one voice per kind, quiet band, nothing lingers).
   phase(name) a soft bell tone per phase rising through the turn, turn() the fuller call for a new turn,
   goldUp(amount) 1-6 coin pings, goldDown() a dull drop, lock() / unlock() / otherLock(), ally(), vote(), win(), lose(). */
var SNDPHT = { Draw: 262, Move: 294, Combat: 349, Conquest: 392, Recruit: 440, Income: 523 };
function sndCoins(amt) {
  return amt >= 51 ? 6 : amt >= 21 ? 5 : amt >= 11 ? 4 : amt >= 6 ? 3 : amt >= 3 ? 2 : 1;
}
/* a soft bell: a sine and a triangle an octave up, a faint room */
function sndBell(at, f, dur, gain, wet) {
  sndTone({ at: at, dur: dur, type: "triangle", f0: f, f1: f, gain: gain, atk: 0.012, wet: wet });
  sndTone({ at: at, dur: dur * 0.7, type: "sine", f0: f * 2, f1: f * 2, gain: gain * 0.35, atk: 0.008, wet: wet });
}
var SNDUI = {
  phase: function (name) {
    var f = SNDPHT[name];
    if (!f) return;
    sndPlay("ui-phase", 0, function () {
      sndBell(0, f, 380, 0.07, 0.25);
      sndNoise({ at: 0, dur: 40, type: "bandpass", f0: 2600, f1: 1800, q: 2, gain: 0.02, atk: 0.002 });
    });
  },
  turn: function () {
    sndPlay("ui-turn", 0, function () {
      sndBell(0, 392, 520, 0.09, 0.3);
      sndBell(240, 587, 760, 0.1, 0.35);
    });
  },
  goldUp: function (amt) {
    var n = sndCoins(amt || 1);
    sndPlay("ui-coin", 0, function () {
      for (var i = 0; i < n; i++) {
        var f = 2200 + ((i * 337) % 1000);
        sndTone({ at: i * 55, dur: 110, type: "sine", f0: f, f1: f * 0.97, gain: 0.05, atk: 0.001 });
        sndTone({ at: i * 55, dur: 70, type: "sine", f0: f * 1.5, f1: f * 1.45, gain: 0.02, atk: 0.001 });
      }
      sndNoise({ at: 0, dur: 40, type: "highpass", f0: 5000, f1: 4000, q: 0.6, gain: 0.015, atk: 0.002 });
    });
  },
  goldDown: function () {
    sndPlay("ui-spend", 0, function () {
      sndTone({ at: 0, dur: 140, type: "sine", f0: 190, f1: 110, gain: 0.09, atk: 0.003 });
      sndNoise({ at: 0, dur: 60, type: "lowpass", f0: 1400, f1: 400, q: 0.8, gain: 0.05, atk: 0.002 });
    });
  },
  lock: function () {
    sndPlay("ui-lock", 0, function () {
      sndNoise({ at: 0, dur: 30, type: "bandpass", f0: 3000, f1: 2000, q: 2, gain: 0.04, atk: 0.001 });
      [392, 494, 587].forEach(function (f, i) {
        sndTone({ at: 20 + i * 45, dur: 260, type: "triangle", f0: f, f1: f, gain: 0.05, atk: 0.01, wet: 0.15 });
      });
    });
  },
  unlock: function () {
    sndPlay("ui-lock", 0, function () {
      sndNoise({ at: 0, dur: 30, type: "bandpass", f0: 1800, f1: 1200, q: 2, gain: 0.035, atk: 0.001 });
      sndTone({ at: 10, dur: 140, type: "triangle", f0: 294, f1: 262, gain: 0.04, atk: 0.005 });
    });
  },
  otherLock: function () {
    sndPlay("ui-otherlock", 0, function () {
      sndTone({ at: 0, dur: 70, type: "sine", f0: 880, f1: 860, gain: 0.018, atk: 0.003 });
    });
  },
  ally: function () {
    sndPlay("ui-ally", 0, function () {
      sndTone({ at: 0, dur: 220, type: "sine", f0: 880, f1: 880, gain: 0.07, atk: 0.01, wet: 0.2 });
      sndTone({ at: 140, dur: 320, type: "sine", f0: 1175, f1: 1175, gain: 0.07, atk: 0.01, wet: 0.2 });
    });
  },
  vote: function () {
    sndPlay("ui-vote", 0, function () {
      sndBell(0, 660, 300, 0.05, 0.2);
    });
  },
  win: function () {
    sndPlay("ui-end", 0, function () {
      [523, 659, 784, 1047].forEach(function (f, i) {
        sndTone({ at: i * 150, dur: i === 3 ? 900 : 260, type: i === 3 ? "triangle" : "square", f0: f, f1: f, gain: 0.07, atk: 0.015, wet: 0.2 });
      });
      [523, 659, 784].forEach(function (f) {
        sndTone({ at: 600, dur: 1500, type: "triangle", f0: f, f1: f, gain: 0.045, atk: 0.08, wet: 0.35 });
      });
      sndTone({ at: 600, dur: 1500, type: "sine", f0: 131, f1: 131, gain: 0.08, atk: 0.1, wet: 0.2 });
    });
  },
  lose: function () {
    sndPlay("ui-end", 0, function () {
      sndTone({ at: 0, dur: 900, type: "sawtooth", f0: 233, f1: 156, gain: 0.04, atk: 0.06, wet: 0.35 });
      sndTone({ at: 0, dur: 900, type: "sine", f0: 117, f1: 78, gain: 0.08, atk: 0.06, wet: 0.2 });
      sndNoise({ at: 0, dur: 500, type: "lowpass", f0: 700, f1: 250, q: 0.7, gain: 0.03, atk: 0.08 });
    });
  },
};
function uiSound(key, arg) {
  if (SNDUI[key]) SNDUI[key](arg);
}
if (window.RealmSound) window.RealmSound.ui = uiSound;
