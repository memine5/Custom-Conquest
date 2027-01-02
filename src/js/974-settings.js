/* ===== Settings (request CB): Sound on/off, volume and kinds, and the sounds that now play in the game =====
   Saved in localStorage `realm-settings`. Sound is purely local (nothing is sent online). Browsers only allow audio after the first
   click or key press, so nothing plays before that. Card effect sounds come from the mapFx wrapper in 942 (fxSound), draw and discard
   sounds from the draw hook in 290 and the dcPlay wrapper below. */
var SNDKINDS = [
  ["card", "Card effects"],
  ["deck", "Drawing and discarding cards"],
  ["chime", "Chimes and fanfares (ready, artifact found, chat)"],
  ["turn", "Turn, phase and gold sounds"],
  ["event", "Map event sounds"],
  ["corr", "Corruption sounds"],
  ["battle", "Battle and dice sounds"],
  ["move", "Move and unit sounds"],
  ["ui", "Menu and interface sounds"],
];
var SETST = { on: true, vol: 0.2, kinds: {}, gest: false, deckAt: -9999, mob: "auto", mobsz: "normal", anim: "normal", skipfx: false, confirm: false, cb: false, mine: true, mobfast: true, reduce: false, mus: "auto", musv: 0.5, musdk: true, tips: true, tipd: {}, fxl: "auto", fxn: "auto", umnext: false, keys: {}, enh: null, dcard: null, ddeal: null, dscr: null, cscn: null };
var MOBSIZEOK = ["small", "normal", "large", "xlarge"];
(function () {
  try {
    var s = JSON.parse(localStorage.getItem("realm-settings"));
    if (s) {
      if (typeof s.on === "boolean") SETST.on = s.on;
      /* the volume starts at 20%; whoever still has the old start of 60% gets it once, own values stay */
      if (typeof s.vol === "number" && (s.v20 || s.vol !== 0.6)) SETST.vol = Math.max(0, Math.min(1, s.vol));
      if (s.kinds && typeof s.kinds === "object") SETST.kinds = s.kinds;
      if (s.mob === "on" || s.mob === "off") SETST.mob = s.mob;
      if (MOBSIZEOK.indexOf(s.mobsz) >= 0) SETST.mobsz = s.mobsz;
      if (s.anim === "slow" || s.anim === "fast") SETST.anim = s.anim;
      if (["full", "light", "min"].indexOf(s.fxl) >= 0) SETST.fxl = s.fxl;
      if (["none", "12", "6", "3"].indexOf(s.fxn) >= 0) SETST.fxn = s.fxn;
      SETST.skipfx = !!s.skipfx;
      SETST.confirm = !!s.confirm;
      SETST.cb = !!s.cb;
      if (typeof s.mine === "boolean") SETST.mine = s.mine;
      SETST.umnext = !!s.umnext;
      if (typeof s.enh === "boolean") SETST.enh = s.enh;
      if (typeof s.dcard === "boolean") SETST.dcard = s.dcard;
      if (typeof s.ddeal === "boolean") SETST.ddeal = s.ddeal;
      if (typeof s.cscn === "boolean") SETST.cscn = s.cscn;
      if (typeof s.dscr === "boolean") SETST.dscr = s.dscr;
      if (s.keys && typeof s.keys === "object") SETST.keys = s.keys;
      SETST.reduce = !!s.reduce;
      if (s.mus === "on" || s.mus === "off") SETST.mus = s.mus;
      if (typeof s.musv === "number") SETST.musv = Math.max(0, Math.min(1, s.musv));
      if (typeof s.musdk === "boolean") SETST.musdk = s.musdk;
      if (typeof s.tips === "boolean") SETST.tips = s.tips;
      if (s.tipd && typeof s.tipd === "object") SETST.tipd = s.tipd;
      if (typeof s.mobfast === "boolean") SETST.mobfast = s.mobfast;
    }
  } catch (e) {}
  /* set the state directly: the audio context is only made on the first click or key press */
  SNDST.on = SETST.on;
  SNDST.vol = SETST.vol;
})();
function setSave() {
  try {
    localStorage.setItem("realm-settings", JSON.stringify({ v20: 1, on: SETST.on, vol: SETST.vol, kinds: SETST.kinds, mob: SETST.mob, mobsz: SETST.mobsz, anim: SETST.anim, skipfx: SETST.skipfx, confirm: SETST.confirm, cb: SETST.cb, mine: SETST.mine, mobfast: SETST.mobfast, reduce: SETST.reduce, mus: SETST.mus, musv: SETST.musv, musdk: SETST.musdk, tips: SETST.tips, tipd: SETST.tipd, fxl: SETST.fxl, fxn: SETST.fxn, umnext: SETST.umnext, keys: SETST.keys, enh: SETST.enh, dcard: SETST.dcard, ddeal: SETST.ddeal, dscr: SETST.dscr, cscn: SETST.cscn }));
  } catch (e) {}
}
/* true when a sound of this kind may play now */
function sndOk(kind) {
  return !!(SNDST.on && SETST.gest && SETST.kinds[kind] !== false);
}
function setGesture() {
  if (SETST.gest) return;
  SETST.gest = true;
  try {
    if (SNDST.on) {
      var c = sndCtx();
      if (c && c.state === "suspended" && c.resume) c.resume();
    }
  } catch (e) {}
}
if (typeof document !== "undefined") {
  ["pointerdown", "keydown", "touchstart"].forEach(function (ev) {
    document.addEventListener(ev, setGesture, { capture: true, passive: true });
  });
}
function setApplyOn(b) {
  SETST.on = !!b;
  sndSetOn(SETST.on);
  setSave();
}
function setApplyVol(v) {
  SETST.vol = Math.max(0, Math.min(1, v));
  sndSetVol(SETST.vol);
  setSave();
}
function setKind(k, b) {
  SETST.kinds[k] = !!b;
  setSave();
}
/* ---------- the sounds ---------- */
/* a card's own picture just played: same card id, size and mode the picture uses (Encore plays the copied card) */
function fxSound(fx) {
  if (!fx || !sndOk("card")) return;
  var f2 = fx;
  if (fx.cid === "illusion-encore" && fx.x && fx.x.as) f2 = Object.assign({}, fx, { cid: fx.x.as });
  var cid = f2.cid;
  if (!cid || !SNDREG[cid]) return;
  var tr = typeof TRAPT !== "undefined" && TRAPT[cid];
  if (tr && tr.hid && !f2.trig) {
    /* a hidden trap being placed: only its owner hears a tiny tick */
    if (typeof ctl === "function" && ctl(f2.k)) sndTrapSet();
    return;
  }
  var mode = f2.trig ? "trig" : f2.spawn || f2.tick ? "tick" : "play",
    t = fxTier(cid, f2, mode);
  if (t >= 3) musDip(1.8);
  /* a card with a Night sound plays it when it was played at Night (x.n) */
  var sid = f2.x && f2.x.n && SNDREG[cid + "#n"] ? cid + "#n" : f2.x && f2.x.m && SNDREG[cid + "#" + f2.x.m] ? cid + "#" + f2.x.m : cid;
  sndCardPlay(sid, t, { n: (f2.at && f2.at.length) || 1, mine: typeof ctl === "function" ? !!ctl(f2.k) : true });
}
function sndTrapSet() {
  sndPlay("trapset", 0, function () {
    sndTone({ at: 0, dur: 90, type: "triangle", f0: 520, f1: 420, gain: 0.05, atk: 0.003 });
    sndNoise({ at: 0, dur: 50, type: "bandpass", f0: 2400, f1: 1500, q: 2, gain: 0.03, atk: 0.002 });
  });
}
/* the one-off chimes that used their own audio context: ready, artifact found, chat */
function uiChime(kind) {
  if (!sndOk("chime")) return;
  sndPlay("chime-" + kind, 0, function () {
    if (kind === "ready")
      [660, 880].forEach(function (f, i) {
        sndTone({ at: i * 140, dur: 300, type: "triangle", f0: f, f1: f, gain: 0.09, atk: 0.02 });
      });
    else if (kind === "chat") {
      sndTone({ at: 0, dur: 90, type: "sine", f0: 880, f1: 880, gain: 0.08, atk: 0.02 });
      sndTone({ at: 90, dur: 190, type: "sine", f0: 1320, f1: 1320, gain: 0.08, atk: 0.02 });
    } else
      [523, 659, 784, 1047].forEach(function (f, i) {
        sndTone({ at: i * 130, dur: i === 3 ? 700 : 220, type: i === 3 ? "triangle" : "square", f0: f, f1: f, gain: 0.07, atk: 0.02 });
      });
  });
}
/* the draw sound: one per batch (cards drawn together start 280 ms apart, five full sounds on top of each other would be mud) */
function sndDraw(dk, at) {
  if (!sndOk("deck")) return;
  var now = Date.now();
  if (now - SETST.deckAt < 900) return;
  SETST.deckAt = now;
  /* the new drawing brings its own sound when its scene begins */
  if (hqDraws(dk)) return;
  sndDeckPlay(dk, "draw", at || 0, deckDeals() ? 1500 : 0);
}
(function () {
  var d0 = dcPlay;
  dcPlay = function (sn) {
    try {
      if (sn && sn.dk && sndOk("deck")) sndDeckPlay(sn.dk, "disc", 0);
    } catch (e) {}
    return d0.apply(this, arguments);
  };
})();
/* the Blaze of Glory build-up and BOOM, and the Salt evolutions / the Faceless One: played from their own queues */
(function () {
  var b0 = bzPlay;
  bzPlay = function (n) {
    try {
      if (sndOk("card")) sndCardPlay("spark-blaze-of-glory#boom", 3, {});
    } catch (e) {}
    return b0.apply(this, arguments);
  };
  var s0 = sfxPlay;
  sfxPlay = function (e) {
    try {
      if (sndOk("card") && SNDREG["sleet-abyssal-ascension#" + e.s]) sndCardPlay("sleet-abyssal-ascension#" + e.s, e.s >= 4 ? 3 : e.s, {});
    } catch (x) {}
    return s0.apply(this, arguments);
  };
})();
/* ---------- Settings: a window of its own (button next to Codex, main menu, Menu on phones) ---------- */
function setDraw(B) {
  var kinds = SNDKINDS.map(function (k) {
    return '<label class="setrow"><input type="checkbox" data-sk="' + k[0] + '"> ' + k[1] + "</label>";
  }).join("");
  var ov = document.createElement("div");
  ov.id = "set-body";
  ov.innerHTML =
    '<h3>🔊 Sound</h3><label class="setrow"><input type="checkbox" id="set-on"> Sound effects</label>' +
    '<label class="setrow">Sound effects volume <input type="range" id="set-vol" min="0" max="100" step="1" aria-label="Sound effects volume"> <span id="set-volv"></span></label>' +
    '<label class="setrow"><input type="checkbox" id="set-mus"> Music</label>' +
    '<label class="setrow">Music volume <input type="range" id="set-musv" min="0" max="100" step="1" aria-label="Music volume"> <span id="set-musvv"></span></label>' +
    '<label class="setrow"><input type="checkbox" id="set-musdk"> Your deck\u2019s own part in the music</label>' +
    '<p class="hint2">The music follows your game: calm, victorious or desperate, and fuller in battles. It pauses while you are in another tab or app. It uses some battery, so it starts switched off on phones.</p>' +
    '<p class="hint2">Play these sound effects:</p>' +
    kinds +
    '<div><button type="button" id="set-test">▶ Test sound</button></div>' +
    '<p class="hint2">Your browser only starts sound after your first click. Sound settings are saved on this device only.</p>' +
    '<h3>🎮 Gameplay</h3><label class="setrow">Mobile mode <select id="set-mob" aria-label="Mobile mode"><option value="auto">Auto</option><option value="on">On</option><option value="off">Off</option></select></label><label class="setrow">Text size in Mobile mode <select id="set-mobsz" aria-label="Text size in Mobile mode"><option value="small">Small</option><option value="normal">Normal</option><option value="large">Large</option><option value="xlarge">Extra large</option></select></label>' +
    '<label class="setrow"><input type="checkbox" id="set-mobfast"> Faster map in Mobile mode (rougher map edges)</label>' +
    '<p class="hint2">Mobile mode gives phones a bigger map, a side drawer, a big Next phase button and touch zoom. Auto turns it on for small touch screens.</p>' +
    '<label class="setrow"><input type="checkbox" id="set-enh"> Enhanced visuals</label>' +
    '<p class="hint2">New graphics for units and castles, with animations for their moves, attacks and abilities, and full sounds for units, battles and the map. Off keeps the classic look with emoji tokens and the simple sounds. This only changes your own screen.</p>' +
    '<label class="setrow"><input type="checkbox" id="set-dcard"> New cards</label>' +
    '<label class="setrow"><input type="checkbox" id="set-cscn"> New card effects</label>' +
    '<label class="setrow"><input type="checkbox" id="set-ddeal"> New drawing and discarding</label>' +
    '<label class="setrow"><input type="checkbox" id="set-dscr"> Deck screen</label>' +
    '<p class="hint2">New cards gives the cards of every deck their own look. New drawing and discarding gives every deck its own scene when cards come into or leave your hand. Deck screen makes the hand area, the bars, the side panel, the pop-ups and your half of the battle window of the material of your deck, and gives the menus, the lobby and the Codex a new look. Each of them, like New card effects, also brings its own full sounds. They only change your own screen.</p>' +
    '<label class="setrow">Animation speed <select id="set-anim" aria-label="Animation speed"><option value="slow">Slow</option><option value="normal">Normal</option><option value="fast">Fast</option></select></label>' +
    '<label class="setrow">Effects <select id="set-fxl" aria-label="Effects"><option value="auto">Auto</option><option value="full">Full</option><option value="light">Light</option><option value="min">Minimal</option></select></label>' +
    '<p class="hint2">Light keeps card pictures but leaves out sparks, screen dimming, speed trails and recruit scenes. Minimal shows only small pops and rings. Auto is Light in Mobile mode and Full otherwise.</p>' +
    '<label class="setrow">Effects at once <select id="set-fxn" aria-label="Effects at once"><option value="auto">Auto</option><option value="none">No limit</option><option value="12">12</option><option value="6">6</option><option value="3">3</option></select></label>' +
    '<p class="hint2">When this many effects are already playing on the map, new ones show as a small ring. Auto is 6 in Mobile mode and 12 otherwise.</p>' +
    '<label class="setrow"><input type="checkbox" id="set-reduce"> Reduce motion (moving effects and camera moves are skipped or shown still)</label>' +
    '<label class="setrow"><input type="checkbox" id="set-skipfx"> Skip card pictures on the map (the sound and the log stay)</label>' +
    '<label class="setrow"><input type="checkbox" id="set-confirm"> Ask before ending a phase when you still have something to do</label>' +
    '<label class="setrow"><input type="checkbox" id="set-umnext"> Go to the next unmoved stack after a move</label>' +
    '<label class="setrow"><input type="checkbox" id="set-tips"> First game tips (a short tip the first time you reach each phase, until a game ends)</label>' +
    '<label class="setrow"><input type="checkbox" id="set-mine"> Highlight my kingdom (your land a little brighter, your units with a brighter ring)</label>' +
    '<label class="setrow"><input type="checkbox" id="set-cb"> Show each player\u2019s number on their stacks</label>' +
    '<p class="hint2">These options are saved on this device only. Animation speed changes the map effects and glides, not the sounds.</p>';
  B.appendChild(ov);
  document.getElementById("set-on").addEventListener("change", function () {
    setApplyOn(this.checked);
  });
  var v = document.getElementById("set-vol");
  v.addEventListener("input", function () {
    setApplyVol(v.value / 100);
    document.getElementById("set-volv").textContent = Math.round(v.value) + "%";
  });
  musSettings();
  Array.prototype.forEach.call(ov.querySelectorAll("[data-sk]"), function (b) {
    b.addEventListener("change", function () {
      setKind(b.getAttribute("data-sk"), b.checked);
    });
  });
  document.getElementById("set-test").addEventListener("click", function () {
    setGesture();
    if (!SNDST.on) setApplyOn(true);
    document.getElementById("set-on").checked = true;
    sndPlay("settest", 0, function () {
      [523, 659, 784].forEach(function (f, i) {
        sndTone({ at: i * 120, dur: 320, type: "triangle", f0: f, f1: f, gain: 0.1, atk: 0.02, wet: 0.2 });
      });
    });
  });
  [["set-mob", "mob"], ["set-mobsz", "mobsz"], ["set-anim", "anim"], ["set-skipfx", "skipfx"], ["set-confirm", "confirm"], ["set-cb", "cb"], ["set-umnext", "umnext"], ["set-tips", "tips"], ["set-mobfast", "mobfast"], ["set-reduce", "reduce"], ["set-fxl", "fxl"], ["set-fxn", "fxn"]].forEach(function (p) {
    var el = document.getElementById(p[0]);
    if (el.tagName === "SELECT") el.value = SETST[p[1]];
    else el.checked = !!SETST[p[1]];
    el.addEventListener("change", function () {
      SETST[p[1]] = el.tagName === "SELECT" ? el.value : el.checked;
      if (p[1] === "tips") {
        SETST.tipd = {};
        if (G) render();
      }
      setSave();
      if (p[1] === "reduce" && typeof rmApply === "function") rmApply();
      if (p[1] === "cb" && G) render();
      if ((p[1] === "mob" || p[1] === "mobsz" || p[1] === "mobfast") && typeof mobApply === "function") mobApply();
    });
  });
  enhSettings();
  dcSettings();
  csSettings();
  mkSettings();
  document.getElementById("set-on").checked = SETST.on;
  document.getElementById("set-vol").value = Math.round(SETST.vol * 100);
  document.getElementById("set-volv").textContent = Math.round(SETST.vol * 100) + "%";
  Array.prototype.forEach.call(ov.querySelectorAll("[data-sk]"), function (b) {
    b.checked = SETST.kinds[b.getAttribute("data-sk")] !== false;
  });
}
function setOpen() {
  helpClose();
  var ov = document.getElementById("setov");
  if (!ov) {
    ov = document.createElement("div");
    ov.id = "setov";
    ov.className = "ov";
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-modal", "true");
    ov.setAttribute("aria-labelledby", "set-h");
    ov.innerHTML = '<div class="hpnl setp"><div class="hphd"><h2 id="set-h" class="cxtitle">⚙ Settings</h2><button type="button" id="set-x" aria-label="Close">✕</button></div><div id="set-scr"></div></div>';
    document.body.appendChild(ov);
    document.getElementById("set-x").addEventListener("click", setClose);
    ov.addEventListener("click", function (e) {
      if (e.target === ov) setClose();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !ov.hidden) setClose();
    });
  }
  var B = document.getElementById("set-scr");
  B.innerHTML = "";
  setDraw(B);
  ov.hidden = false;
  B.scrollTop = 0;
  document.getElementById("set-x").focus();
}
function setClose() {
  var ov = document.getElementById("setov");
  if (ov) ov.hidden = true;
}
(function () {
  function wire() {
    ["m-settings", "setbtn"].forEach(function (i) {
      var b = document.getElementById(i);
      if (b) b.addEventListener("click", setOpen);
    });
    var ml = document.getElementById("menulist");
    if (ml && !document.getElementById("menu-settings")) {
      var nb = document.createElement("button");
      nb.type = "button";
      nb.id = "menu-settings";
      nb.setAttribute("role", "menuitem");
      nb.textContent = "⚙ Settings";
      nb.addEventListener("click", setOpen);
      ml.appendChild(nb);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire);
  else wire();
})();
window.RealmSettings = { st: SETST, ok: sndOk, open: setOpen, close: setClose, kinds: SNDKINDS, chime: uiChime, fxSound: fxSound, disc: function (sn) { return dcPlay(sn); }, gesture: setGesture };
