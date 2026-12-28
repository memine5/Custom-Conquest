/* ===== Background music =====
   The songs come from docs/music/music-engine.js (shared with the listening page, put into the page by assemble.js as
   window.RealmMusicKit; nothing of it runs until music starts). This module tells the player what is going on: stage (menu, lobby,
   countdown, game, win, lose), phase, battle size and round, the mood (998-music-mood), your deck. Only local, nothing is sent.
   Loudness: MUSTRIM (dB) brings loud moments down towards the calm ones (measured: the dice and blows of a battle must stand out), MUSVOL is the volume at 100% on the slider (which is
   squared, so the default 50% is a quarter of it), musDip lowers the music for a moment under a big sound. */
var MUSVOL = 0.84;
var MUSTRIM = { calm: 0, plan: -2.8, go: -5.5, combat: -8, battle: -9, big: -13 };
var MUS = { mu: null, kit: null, out: null, on: false, hid: false, tm: 0, big: 0, bat: null, end: 0, overs: null, dip: 0, lv: -1, log: [] };
function musPhone() {
  try {
    return !!(window.matchMedia && window.matchMedia("(pointer:coarse)").matches && Math.max(window.innerWidth, window.innerHeight) <= 950);
  } catch (e) {
    return false;
  }
}
function musWant() {
  /* most tests play a whole game in seconds and do not want music: they set __LOBFAST, a music test also sets __MUS */
  if (window.__LOBFAST && !window.__MUS) return false;
  return SETST.mus === "on" || (SETST.mus !== "off" && !musPhone());
}
/* true while music plays: the sound engine must stay awake (998-perf-start) */
function musOn() {
  return MUS.on;
}
function musBattle() {
  var t = Date.now();
  if (typeof ARN !== "undefined" && ARN && ARN.list) {
    var b = bAt(ARN.at),
      big = !!(ARN.big || bigFight(ARN.list) || (crOn() && G.cr.god.st === "walk")),
      o = MUS.bat;
    if (!o || o.at !== ARN.at || o.turn !== G.turn) MUS.bat = o = { at: ARN.at, turn: G.turn, big: false, r: 1 };
    o.big = o.big || big;
    o.r = Math.max(o.r, (b && b.round) || 1);
    o.t = t;
    return o;
  }
  /* the window closes for a moment between two fights: the drums do not stop for that */
  if (MUS.bat && t - MUS.bat.t < 1600) return MUS.bat;
  MUS.bat = null;
  return null;
}
function musDeck() {
  if (!SETST.musdk) return "";
  var dk = "";
  if (UI.screen === "game" && G) dk = document.body.classList.contains("spec") ? "" : momDeck(acting);
  else if (UI.screen === "lobby" && NET.lobby) {
    var k = lobMine()[0];
    dk = k ? NET.lobby.cfg[k].dk || "" : "";
  }
  return MUS.kit && MUS.kit.DECKS[dk] ? dk : "";
}
/* the share of the players that are locked in (bots always are) */
function musReady() {
  var L = NET.lobby,
    n = 0,
    r = 0;
  if (!L) return 0;
  for (var k = 1; k <= MAXP; k++) {
    var c = L.cfg[k];
    if (c.off || c.bot) continue;
    n++;
    if (c.rd) r++;
  }
  return n ? r / n : 1;
}
/* what the game is doing now -> the player. Called after redraws and four times a second while music plays. */
function musSync() {
  var mu = MUS.mu,
    s = mu && mu.sit;
  if (!mu || !MUS.on) return;
  s.deck = musDeck();
  if (UI.screen === "lobby") {
    s.ready = musReady();
    if (mu.stage !== "countdown") musStage("lobby");
  } else if (UI.screen !== "game" || !G) {
    musStage("menu");
    MUS.played = MUS.beat = false;
  } else if (G.win && G.win.over) {
    /* the end scene starts the ending; a finished game that is only looked at has menu music */
    MUS.seen = MUS.seen || Date.now();
    if (MUS.overs !== G.win.over.why && Date.now() - MUS.seen > 9000 && !momHas("end") && !MOM.cur && !arBusy()) musStage("menu");
  } else {
    MUS.overs = null;
    MUS.seen = 0;
    if (mu.stage === "countdown") {
      mu.begin();
      MUS.log.push("begin");
    } else if (mu.stage === "lose" && MUS.end) {
      /* the short defeat ending of a kingdom that went out: the player goes to the menu song by itself when it is over */
    } else musStage("game");
    if (mu.stage === "game") {
      musLook();
      var ph = PH[G.ph] || "Setup",
        b = musBattle();
      s.phase = ph === "Move" ? (G.ms === "prep" ? "plan" : "go") : ph.toLowerCase();
      s.battle = b ? (b.big ? 2 : 1) : 0;
      s.round = b ? b.r : 1;
      s.win = MJ.win;
      s.danger = MJ.danger;
    }
    if (!document.body.classList.contains("spec") && actSeats().some(ctl)) {
      MUS.played = true;
      MUS.beat = false;
    }
  }
  if (mu.stage !== "lose") MUS.end = 0;
  musLevel();
}
function musStage(x) {
  var mu = MUS.mu;
  if (!mu || mu.stage === x) return;
  if (mu.stage === "countdown") mu.unroll();
  mu.stage = x;
  mu.sit.battle = 0;
  MUS.log.push(x);
}
function musTrim() {
  var mu = MUS.mu;
  if (mu.stage === "countdown") return MUSTRIM.combat;
  if (mu.stage !== "game") return 0;
  if (mu.sit.battle > 1) return MUSTRIM.big;
  if (mu.sit.battle) return MUSTRIM.battle;
  return [MUSTRIM.calm, MUSTRIM.plan, MUSTRIM.go, MUSTRIM.combat][mu.turn() | 0];
}
/* the volume: slider, moment and dip together. Only touched when it changes. */
function musLevel(tau) {
  if (!MUS.out) return;
  var dip = Date.now() < MUS.dip,
    v = MUSVOL * SETST.musv * SETST.musv * Math.pow(10, (musTrim() - (dip ? 8 : 0)) / 20);
  if (Math.abs(v - MUS.lv) < 1e-4) return;
  MUS.lv = v;
  MUS.out.gain.setTargetAtTime(v, SNDST.ctx.currentTime, tau || (dip ? 0.12 : 0.5));
}
/* a big sound plays: the music steps back for this many seconds. Only when that sound can be heard. */
function musDip(secs) {
  if (!MUS.on || !SNDST.on) return;
  MUS.dip = Math.max(MUS.dip, Date.now() + secs * 1000);
  MUS.log.push("dip");
  musLevel();
}
function musStart() {
  if (MUS.on || !SETST.gest || document.hidden || !musWant() || !window.RealmMusicKit) return;
  var c = sndCtx();
  if (!c || !c.createConvolver) return;
  try {
    if (c.state !== "running" && c.resume) {
      var p = c.resume();
      if (p && p.catch) p.catch(function () {});
    }
    if (!MUS.mu) {
      MUS.kit = window.RealmMusicKit();
      MUS.kit.keepNotes(musPhone() ? 12e6 : 24e6);
      MUS.out = c.createGain();
      MUS.out.gain.value = 0;
      MUS.out.connect(c.destination);
      MUS.mu = new MUS.kit.MusicPlayer(c, MUS.out);
      MUS.mu.stage = "menu";
    }
    MUS.on = true;
    MUS.lv = -1;
    if (MUS.mu.stage === "countdown") MUS.mu.stage = "lobby";
    musSync();
    MUS.mu.resume();
    MUS.tm = setInterval(musSync, 250);
    MUS.log.push("start");
  } catch (e) {
    MUS.err = String(e);
    musStop();
  }
}
/* stops within a moment. keep = the song goes on later (hidden page), otherwise its notes are thrown away too */
function musStop(keep) {
  if (!MUS.on) return;
  MUS.on = false;
  clearInterval(MUS.tm);
  MUS.mu.pause();
  PSND.last = Date.now();
  MUS.log.push("stop");
  if (keep) return;
  MUS.mu.held = null;
  /* notes that were being made right now arrive a moment later */
  MUS.kit.NOTES.clear();
  setTimeout(function () {
    if (!MUS.on) MUS.kit.NOTES.clear();
  }, 3000);
}
function musApply() {
  if (musWant()) musStart();
  else musStop();
}
/* the rows in Settings */
function musSettings() {
  var on = document.getElementById("set-mus"),
    v = document.getElementById("set-musv"),
    t = document.getElementById("set-musvv"),
    d = document.getElementById("set-musdk"),
    show = function () {
      t.textContent = Math.round(SETST.musv * 100) + "%";
    };
  on.checked = SETST.mus === "on" || (SETST.mus !== "off" && !musPhone());
  v.value = Math.round(SETST.musv * 100);
  d.checked = SETST.musdk;
  show();
  on.addEventListener("change", function () {
    SETST.mus = on.checked ? "on" : "off";
    setSave();
    setGesture();
    musApply();
  });
  v.addEventListener("input", function () {
    SETST.musv = v.value / 100;
    show();
    setSave();
    musLevel(0.05);
  });
  d.addEventListener("change", function () {
    SETST.musdk = d.checked;
    setSave();
    musSync();
  });
}
(function () {
  /* the first click or key press may start it */
  ["pointerdown", "pointerup", "keydown", "touchend"].forEach(function (ev) {
    document.addEventListener(
      ev,
      function () {
        if (!MUS.on && musWant()) {
          setGesture();
          musStart();
        }
      },
      { capture: true, passive: true },
    );
  });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) musStop(true);
    else musStart();
  });
  addEventListener("pagehide", function () {
    musStop(true);
  });
  var ss0 = showScreen;
  showScreen = function () {
    var r = ss0.apply(this, arguments);
    musSync();
    return r;
  };
  /* the lobby countdown (996): every screen gets the seconds that are left */
  var ls0 = lobSound,
    cd = 0;
  lobSound = function (L) {
    var n = (L && L.cdl) || 0,
      was = cd;
    cd = n;
    if (MUS.on && n !== was) {
      if (n && !was) {
        musSync();
        MUS.mu.countdown(n);
        MUS.log.push("countdown");
      } else if (!n)
        /* at the very end the count also goes to 0, just before the game opens */
        setTimeout(
          function () {
            if (cd || !MUS.on || MUS.mu.stage !== "countdown" || UI.screen !== "lobby") return;
            MUS.mu.cancel();
            MUS.log.push("cancel");
          },
          was > 1 ? 0 : 900,
        );
    }
    return ls0.apply(this, arguments);
  };
  /* the end of the game */
  var ending = function (won) {
    if (!MUS.on || !G.win || !G.win.over || MUS.overs === G.win.over.why) return;
    MUS.overs = G.win.over.why;
    musStage(won ? "win" : "lose");
  };
  var mine = function (all, w) {
    /* the god's player wins when the team does not */
    if (G.win.over.kind === "cr" && crGpMe()) return !all;
    /* someone who only watches, or already heard their own defeat, hears the victory of the winner */
    return all || ctl(w) || (document.body.classList.contains("spec") && (!MUS.played || MUS.beat)) || (isSeat(acting) && !isOff(acting) && allied(acting, w));
  };
  var es0 = endScene;
  endScene = function (M, ats, all, w) {
    ending(mine(all, w));
    return es0.apply(this, arguments);
  };
  var pw0 = polWin;
  polWin = function (w) {
    ending(mine(G.win.over && (G.win.over.kind === "ally" || G.win.over.cr === 1), w));
    return pw0.apply(this, arguments);
  };
  /* a kingdom of this screen went out, and nobody here is left */
  var ko0 = koScene;
  koScene = function (x) {
    if (MUS.on && !(G.win && G.win.over) && x.k === acting && !actSeats().some(ctl)) {
      MUS.end = 1;
      MUS.beat = true;
      musStage("lose");
    }
    return ko0.apply(this, arguments);
  };
  var ui0 = uiSound;
  uiSound = function (key) {
    if (key === "turn") musDip(1.2);
    return ui0.apply(this, arguments);
  };
  if (window.RealmSound) window.RealmSound.ui = uiSound;
  var ms0 = momSound;
  momSound = function (key) {
    if (key === "capital") musDip(3);
    else if (key === "out") musDip(2.4);
    return ms0.apply(this, arguments);
  };
})();
window.RealmMusic = { st: MUS, trim: MUSTRIM, start: musStart, stop: musStop, sync: musSync, want: musWant, apply: musApply, phone: musPhone, dip: musDip, level: musLevel };
