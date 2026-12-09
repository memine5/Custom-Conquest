/* ===== Settings (request CB): Sound on/off, volume and kinds, and the sounds that now play in the game =====
   Saved in localStorage `realm-settings`. Sound is purely local (nothing is sent online). Browsers only allow audio after the first
   click or key press, so nothing plays before that. Card effect sounds come from the mapFx wrapper in 942 (fxSound), draw and discard
   sounds from the draw hook in 290 and the dcPlay wrapper below. */
var SNDKINDS = [
  ["card", "Card effects"],
  ["deck", "Drawing and discarding cards"],
  ["chime", "Chimes and fanfares (ready, artifact found, chat)"],
  ["turn", "Turn, phase and gold sounds"],
  ["battle", "Battle and dice sounds"],
  ["move", "Move and unit sounds"],
  ["ui", "Menu and interface sounds"],
];
var SETST = { on: true, vol: 0.6, kinds: {}, gest: false, deckAt: -9999 };
(function () {
  try {
    var s = JSON.parse(localStorage.getItem("realm-settings"));
    if (s) {
      if (typeof s.on === "boolean") SETST.on = s.on;
      if (typeof s.vol === "number") SETST.vol = Math.max(0, Math.min(1, s.vol));
      if (s.kinds && typeof s.kinds === "object") SETST.kinds = s.kinds;
    }
  } catch (e) {}
  /* set the state directly: the audio context is only made on the first click or key press */
  SNDST.on = SETST.on;
  SNDST.vol = SETST.vol;
})();
function setSave() {
  try {
    localStorage.setItem("realm-settings", JSON.stringify({ on: SETST.on, vol: SETST.vol, kinds: SETST.kinds }));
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
  sndCardPlay(cid, t, { n: (f2.at && f2.at.length) || 1, mine: typeof ctl === "function" ? !!ctl(f2.k) : true });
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
  sndDeckPlay(dk, "draw", at || 0);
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
/* ---------- the Settings overlay ---------- */
function setOpen() {
  var ov = document.getElementById("setov");
  if (!ov) {
    ov = document.createElement("div");
    ov.id = "setov";
    ov.className = "ov";
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-modal", "true");
    ov.setAttribute("aria-labelledby", "set-h");
    var kinds = SNDKINDS.map(function (k) {
      return '<label class="setrow"><input type="checkbox" data-sk="' + k[0] + '"> ' + k[1] + "</label>";
    }).join("");
    ov.innerHTML =
      '<div class="hpnl"><div class="hphd"><h2 id="set-h" class="cxtitle">⚙ Settings</h2><button type="button" id="set-x" aria-label="Close">✕</button></div>' +
      '<div id="set-body"><h3>🔊 Sound</h3>' +
      '<label class="setrow"><input type="checkbox" id="set-on"> Sound on</label>' +
      '<label class="setrow">Volume <input type="range" id="set-vol" min="0" max="100" step="1" aria-label="Volume"> <span id="set-volv"></span></label>' +
      '<p class="hint2">Play these sounds:</p>' +
      kinds +
      '<div><button type="button" id="set-test">▶ Test sound</button></div>' +
      '<p class="hint2">Your browser only starts sound after your first click. Sound settings are saved on this device only.</p></div></div>';
    document.body.appendChild(ov);
    document.getElementById("set-x").addEventListener("click", setClose);
    ov.addEventListener("click", function (e) {
      if (e.target === ov) setClose();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !ov.hidden) setClose();
    });
    document.getElementById("set-on").addEventListener("change", function () {
      setApplyOn(this.checked);
    });
    var v = document.getElementById("set-vol");
    v.addEventListener("input", function () {
      setApplyVol(v.value / 100);
      document.getElementById("set-volv").textContent = Math.round(v.value) + "%";
    });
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
  }
  document.getElementById("set-on").checked = SETST.on;
  document.getElementById("set-vol").value = Math.round(SETST.vol * 100);
  document.getElementById("set-volv").textContent = Math.round(SETST.vol * 100) + "%";
  Array.prototype.forEach.call(ov.querySelectorAll("[data-sk]"), function (b) {
    b.checked = SETST.kinds[b.getAttribute("data-sk")] !== false;
  });
  ov.hidden = false;
  document.getElementById("set-x").focus();
}
function setClose() {
  var ov = document.getElementById("setov");
  if (ov) ov.hidden = true;
}
(function () {
  function wire() {
    var b = document.getElementById("m-settings");
    if (b) b.addEventListener("click", setOpen);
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
