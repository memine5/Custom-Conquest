/* ===== Battle and dice sounds (request CD): recipes only, the hooks are in 978 =====
   Gritty medieval: leather and steel, wooden thuds, rattling dice, a war drum for the start, a horn for the round menu.
   SNDBT[key](...) plays one sound through the kit (one voice per kind, quiet band, nothing lingers).
   Units fall into about 8 families (sndFamily): blade, magic, siege, beast, dragon, storm, ship, air; elites add a heavier thud. */
var SNDBTFAM = {
  foot: "blade", fighter: "blade", raider: "blade", general: "blade", rogue: "blade", infiltrator: "blade",
  wizard: "magic", archmage: "magic", priest: "magic", lich: "magic", abherald: "magic", abvessel: "magic", abmanif: "magic", faceless: "magic",
  siege: "siege", juggernaut: "siege", castle: "siege", fort: "siege", citadel: "siege",
  monster: "beast", chimera: "beast", abomination: "beast", hydra: "beast",
  dragon: "dragon",
  "cr-shade": "beast", "cr-lurker": "blade", "cr-watcher": "magic", "cr-hulk": "beast", "cr-wyrm": "dragon", "cr-god": "vault",
  firstguardian: "vault",
  storm: "storm", maelstrom: "storm",
  warship: "ship",
  airship: "air",
  "boss-blood": "beast",
  "boss-momentum": "beast",
  "boss-beast": "beast",
  "boss-undead": "beast",
  "boss-stone": "siege",
  "boss-forge": "siege",
  "boss-spark": "dragon",
  "boss-smoke": "blade",
  "boss-illusion": "blade",
  "boss-nature": "blade",
  "boss-greed": "blade",
  "boss-fate": "magic",
  "boss-stars": "magic",
  "boss-eclipse": "magic",
  "boss-oath": "magic",
  "boss-pact": "magic",
  "boss-chord": "magic",
  "boss-arcana": "magic",
  "boss-sleet": "magic",
};
var SNDBTELITE = { lich: 1, infiltrator: 1, firstguardian: 1, juggernaut: 1, chimera: 1, raider: 1, general: 1, archmage: 1, airship: 1, maelstrom: 1, hydra: 1, citadel: 1, faceless: 1, "boss-blood": 1, "boss-momentum": 1, "boss-beast": 1, "boss-undead": 1, "boss-oath": 1, "boss-pact": 1, "boss-stone": 1, "boss-forge": 1, "boss-spark": 1, "boss-smoke": 1, "boss-illusion": 1, "boss-nature": 1, "boss-fate": 1, "boss-stars": 1, "boss-eclipse": 1, "boss-chord": 1, "boss-arcana": 1, "boss-sleet": 1 };
/* the family of a unit id; anything else is a plain thud */
function sndFamily(id) {
  return SNDBTFAM[id] || "plain";
}
function sndBtRnd(a, b) {
  return a + Math.random() * (b - a);
}
/* dice rattling in a cup for ms, then a landing clatter and one clink per hit (at most 4) */
function sndBtDice(n, side, ms, hits) {
  var dull = side >= 20,
    cl = Math.min(16, 4 + Math.round(n * 1.6)),
    dur = Math.max(0, ms);
  for (var i = 0; i < cl && dur > 0; i++) {
    var at = (dur * i) / cl + sndBtRnd(0, 25);
    sndNoise({ at: at, dur: 28, type: "bandpass", f0: dull ? sndBtRnd(1100, 2000) : sndBtRnd(2400, 4200), f1: dull ? 900 : 1800, q: 2.5, gain: 0.03 + (i % 3) * 0.006, atk: 0.001 });
  }
  var L = dur + 10;
  sndNoise({ at: L, dur: 90, type: "bandpass", f0: dull ? 1500 : 2800, f1: 900, q: 1.2, gain: 0.05, atk: 0.002 });
  sndTone({ at: L, dur: 90, type: "sine", f0: 190, f1: 120, gain: 0.04, atk: 0.002 });
  for (var j = 0; j < Math.min(4, hits || 0); j++) {
    var f = 2300 + j * 280;
    sndTone({ at: L + 60 + j * 70, dur: 150, type: "sine", f0: f, f1: f * 0.98, gain: 0.04, atk: 0.001 });
  }
}
/* the swing (a little before the hit) and the impact at lead ms; weight 2 = more than 1 damage or a kill */
function sndBtAttack(fam, weight, lead, elite) {
  var w = weight > 1 ? 1.35 : 1,
    L = Math.max(0, lead || 0),
    sw = Math.max(0, L - 170);
  if (fam === "blade") {
    sndNoise({ at: sw, dur: 150, type: "highpass", f0: 2800, f1: 6500, q: 0.8, gain: 0.04, atk: 0.01 });
    sndTone({ at: L, dur: 240, type: "sine", f0: 880, f1: 860, gain: 0.04 * w, atk: 0.001 });
    sndTone({ at: L, dur: 200, type: "sine", f0: 1330, f1: 1300, gain: 0.025 * w, atk: 0.001 });
    sndNoise({ at: L, dur: 50, type: "bandpass", f0: 2400, f1: 1200, q: 2, gain: 0.06 * w, atk: 0.001 });
  } else if (fam === "magic") {
    sndTone({ at: Math.max(0, L - 260), dur: 260, type: "sine", f0: 500, f1: 1500, gain: 0.03, atk: 0.04, wet: 0.2 });
    sndNoise({ at: L, dur: 120, type: "bandpass", f0: 3200, f1: 800, q: 1.5, gain: 0.06 * w, atk: 0.001 });
    sndTone({ at: L, dur: 200, type: "sine", f0: 240, f1: 90, gain: 0.07 * w, atk: 0.002, wet: 0.2 });
  } else if (fam === "siege") {
    sndTone({ at: Math.max(0, L - 300), dur: 300, type: "sawtooth", f0: 80, f1: 150, gain: 0.025, atk: 0.1 });
    sndBoom({ at: L, dur: 520, f0: 85, f1: 30, gain: 0.16 * w, wet: 0.2 });
  } else if (fam === "beast") {
    sndTone({ at: Math.max(0, L - 300), dur: 300, type: "sawtooth", f0: 120, f1: 80, gain: 0.04, atk: 0.05, grit: 4 });
    sndNoise({ at: L, dur: 90, type: "bandpass", f0: 900, f1: 500, q: 1.5, gain: 0.07 * w, atk: 0.001 });
    sndTone({ at: L, dur: 150, type: "sine", f0: 150, f1: 65, gain: 0.07 * w, atk: 0.002 });
  } else if (fam === "dragon") {
    sndNoise({ at: Math.max(0, L - 400), dur: 420, type: "lowpass", f0: 900, f1: 300, q: 0.8, gain: 0.06, atk: 0.1, wet: 0.2 });
    sndTone({ at: Math.max(0, L - 400), dur: 420, type: "sawtooth", f0: 92, f1: 58, gain: 0.04, atk: 0.1, grit: 4 });
    sndNoise({ at: L, dur: 380, type: "bandpass", f0: 400, f1: 1800, q: 0.9, gain: 0.06 * w, atk: 0.02, wet: 0.2 });
  } else if (fam === "vault") {
    /* stone doors grind, then crash shut */
    sndNoise({ at: Math.max(0, L - 700), dur: 620, type: "lowpass", f0: 420, f1: 700, q: 2, gain: 0.07, atk: 0.12, wet: 0.2 });
    sndTone({ at: Math.max(0, L - 700), dur: 620, type: "sawtooth", f0: 48, f1: 66, gain: 0.035, atk: 0.15, grit: 4 });
    sndBoom({ at: L, dur: 900, f0: 70, f1: 24, gain: 0.22 * w, wet: 0.4 });
    sndNoise({ at: L, dur: 140, type: "bandpass", f0: 1400, f1: 300, q: 0.9, gain: 0.11 * w, atk: 0.001, wet: 0.3 });
    sndTone({ at: L + 20, dur: 700, type: "sine", f0: 392, f1: 388, gain: 0.025, atk: 0.004, wet: 0.45 });
  } else if (fam === "storm") {
    sndNoise({ at: L, dur: 45, type: "highpass", f0: 2200, f1: 1500, q: 0.7, gain: 0.08 * w, atk: 0.001 });
    sndNoise({ at: L + 30, dur: 520, type: "lowpass", f0: 800, f1: 100, q: 0.7, gain: 0.07 * w, atk: 0.03, wet: 0.35 });
  } else if (fam === "ship") {
    sndBoom({ at: Math.max(0, L - 30), dur: 420, f0: 72, f1: 34, gain: 0.17 * w });
    sndNoise({ at: L + 80, dur: 320, type: "bandpass", f0: 1500, f1: 600, q: 0.8, gain: 0.05, atk: 0.02, wet: 0.15 });
  } else if (fam === "air") {
    sndNoise({ at: Math.max(0, L - 350), dur: 350, type: "bandpass", f0: 300, f1: 900, q: 1, gain: 0.04, atk: 0.1 });
    sndTone({ at: Math.max(0, L - 350), dur: 350, type: "sawtooth", f0: 70, f1: 110, gain: 0.025, atk: 0.1 });
    sndBoom({ at: L, dur: 380, f0: 92, f1: 40, gain: 0.13 * w });
  }
  /* the hit on the target: a short dull thud of leather and wood */
  sndTone({ at: L, dur: 130, type: "sine", f0: 140, f1: 70, gain: 0.06 * w, atk: 0.002 });
  sndNoise({ at: L, dur: 70, type: "lowpass", f0: 1200, f1: 300, q: 0.8, gain: 0.04 * w, atk: 0.002 });
  if (elite) sndBoom({ at: L, dur: 450, f0: 60, f1: 30, gain: 0.16, wet: 0.15 });
}
var SNDBT = {
  open: function () {
    sndPlay("bt-open", 0, function () {
      sndBoom({ at: 0, dur: 440, f0: 95, f1: 45, gain: 0.2, wet: 0.15 });
      sndBoom({ at: 270, dur: 380, f0: 85, f1: 42, gain: 0.12, wet: 0.15 });
      sndNoise({ at: 110, dur: 320, type: "bandpass", f0: 420, f1: 240, q: 3, gain: 0.025, atk: 0.04 });
    });
  },
  dice: function (n, side, ms, hits) {
    sndPlay("bt-dice", 0, function () {
      sndBtDice(n || 1, side || 6, ms === undefined ? 750 : ms, hits || 0);
    });
  },
  attack: function (fam, weight, lead, elite) {
    sndPlay("bt-atk", 0, function () {
      sndBtAttack(fam, weight || 1, lead || 0, !!elite);
    });
  },
  die: function (big) {
    sndPlay("bt-die", 0, function () {
      sndTone({ at: 0, dur: 260, type: "sine", f0: 330, f1: 110, gain: 0.04, atk: 0.003 });
      sndNoise({ at: 0, dur: 80, type: "lowpass", f0: 1500, f1: 400, q: 0.8, gain: 0.04, atk: 0.002 });
      if (big) sndBoom({ at: 40, dur: 600, f0: 55, f1: 28, gain: 0.12 });
    });
  },
  retreatRoll: function (ms) {
    sndPlay("bt-retreat", 0, function () {
      sndBtDice(2, 20, ms === undefined ? 800 : ms, 0);
    });
  },
  retreatWin: function () {
    sndPlay("bt-retreat", 0, function () {
      for (var i = 0; i < 6; i++) sndNoise({ at: i * 120, dur: 50, type: "lowpass", f0: 900, f1: 300, q: 0.8, gain: 0.04, atk: 0.003 });
      sndTone({ at: 300, dur: 520, type: "sawtooth", f0: 196, f1: 294, gain: 0.035, atk: 0.05, wet: 0.25 });
    });
  },
  retreatFail: function () {
    sndPlay("bt-retreat", 0, function () {
      sndTone({ at: 0, dur: 520, type: "sawtooth", f0: 147, f1: 110, gain: 0.04, atk: 0.04, wet: 0.2 });
      sndTone({ at: 0, dur: 520, type: "sine", f0: 98, f1: 80, gain: 0.07, atk: 0.04 });
    });
  },
  menu: function () {
    sndPlay("bt-menu", 0, function () {
      sndTone({ at: 0, dur: 260, type: "sawtooth", f0: 196, f1: 196, gain: 0.03, atk: 0.04, wet: 0.25 });
      sndTone({ at: 230, dur: 420, type: "sawtooth", f0: 262, f1: 262, gain: 0.035, atk: 0.04, wet: 0.25 });
    });
  },
  /* role: "new" the new owner, "old" the old owner, anything else a bystander; tIn = when the capture lands (ms) */
  castle: function (role, tIn) {
    var T = tIn || 1400;
    sndPlay("bt-castle", 0, function () {
      sndBoom({ at: 0, dur: 520, f0: 80, f1: 30, gain: 0.2 });
      sndNoise({ at: 0, dur: 160, type: "bandpass", f0: 1200, f1: 500, q: 1, gain: 0.05, atk: 0.002 });
      for (var i = 0; i < 4; i++) sndTone({ at: 500 + i * 260, dur: 160, type: "sine", f0: 100, f1: 60, gain: 0.06, atk: 0.003 });
      if (role === "new")
        [392, 523, 659, 784].forEach(function (f, i) {
          sndTone({ at: T + i * 120, dur: i === 3 ? 700 : 260, type: "triangle", f0: f, f1: f, gain: 0.05, atk: 0.015, wet: 0.25 });
        });
      else if (role === "old") sndTone({ at: T, dur: 700, type: "sawtooth", f0: 233, f1: 156, gain: 0.04, atk: 0.04, wet: 0.3 });
      else sndTone({ at: T, dur: 120, type: "sine", f0: 880, f1: 860, gain: 0.025, atk: 0.003 });
    });
  },
  dungeon: function () {
    sndPlay("bt-dungeon", 0, function () {
      sndTone({ at: 0, dur: 380, type: "sawtooth", f0: 150, f1: 230, gain: 0.025, atk: 0.06 });
      sndNoise({ at: 0, dur: 380, type: "bandpass", f0: 500, f1: 900, q: 4, gain: 0.02, atk: 0.06 });
      for (var i = 0; i < 8; i++) {
        var f = 2400 + ((i * 331) % 1200);
        sndTone({ at: 450 + i * 70, dur: 120, type: "sine", f0: f, f1: f * 0.97, gain: 0.035, atk: 0.001 });
      }
    });
  },
  /* win: true / false / null (nobody) */
  summary: function (win) {
    sndPlay("bt-sum", 0, function () {
      sndNoise({ at: 0, dur: 170, type: "bandpass", f0: 2000, f1: 4000, q: 0.8, gain: 0.03, atk: 0.02 });
      if (win === true)
        [523, 659].forEach(function (f, i) {
          sndTone({ at: 120 + i * 130, dur: 360, type: "triangle", f0: f, f1: f, gain: 0.045, atk: 0.01, wet: 0.2 });
        });
      else if (win === false) sndTone({ at: 120, dur: 420, type: "sine", f0: 147, f1: 120, gain: 0.07, atk: 0.02 });
    });
  },
};
function btSound(key) {
  if (SNDBT[key]) SNDBT[key].apply(null, Array.prototype.slice.call(arguments, 1));
}
if (window.RealmSound) {
  window.RealmSound.bt = btSound;
  window.RealmSound.family = sndFamily;
}
