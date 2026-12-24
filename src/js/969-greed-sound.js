/* ===== Greed sounds (request BZ): coins and cash. Coin clinks and cascades, a cash register ding, paper rustle, bag thuds and a smug
   little jingle for the big deals. one(t, n, B): t = size (1 Small, 2 Medium, 3 Big), n = spaces, B = ms offset. Sizes change
   length and fullness, not loudness. Everyone hears every effect. Nothing lingers. The size layer follows 968: a ring and coin burst
   at 150-250, Big adds rays at 100, a second ring at 450 and a coin rain from 400. */
(function () {
  var R = SNDREG;
  function clink(B, at, g, f) {
    sndPlay("clink", B + at, function () {
      sndTone({ at: B + at, dur: 260, type: "sine", f0: f || 2400, f1: (f || 2400) * 0.99, gain: g, atk: 0.002, wet: 0.2 });
      sndTone({ at: B + at, dur: 140, type: "sine", f0: (f || 2400) * 2.76, f1: (f || 2400) * 2.7, gain: g * 0.4, atk: 0.002 });
    });
  }
  function cascade(B, at, n, g) {
    sndPlay("cascade", B + at, function () {
      for (var i = 0; i < Math.min(n, 14); i++) {
        var f = 1800 + Math.random() * 1500;
        sndTone({ at: B + at + i * 55 + Math.random() * 30, dur: 200, type: "sine", f0: f, f1: f * 0.99, gain: g, atk: 0.002, wet: 0.2 });
      }
    });
  }
  function ding(B, at, g) {
    sndPlay("ding", B + at, function () {
      sndTone({ at: B + at, dur: 700, type: "sine", f0: 2093, f1: 2090, gain: g, atk: 0.002, wet: 0.3 });
      sndTone({ at: B + at + 90, dur: 800, type: "sine", f0: 2637, f1: 2630, gain: g * 0.8, atk: 0.002, wet: 0.3 });
    });
  }
  function paper(B, at, dur, g) {
    sndPlay("paper", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "bandpass", f0: 3800, f1: 2400, q: 0.9, gain: g, atk: 0.02 });
    });
  }
  function bag(B, at, g) {
    sndPlay("bag", B + at, function () {
      sndTone({ at: B + at, dur: 220, type: "sine", f0: 100, f1: 50, gain: g, atk: 0.005 });
      sndNoise({ at: B + at, dur: 140, type: "lowpass", f0: 1400, f1: 300, q: 0.8, gain: g * 0.5, atk: 0.004 });
    });
  }
  function stamp(B, at, g) {
    sndPlay("stamp", B + at, function () {
      sndTone({ at: B + at, dur: 160, type: "triangle", f0: 220, f1: 90, gain: g, atk: 0.003 });
      sndNoise({ at: B + at, dur: 80, type: "lowpass", f0: 2000, f1: 500, q: 0.8, gain: g * 0.6, atk: 0.002 });
    });
  }
  function jingle(B, at, g) {
    sndPlay("jingle", B + at, function () {
      [1047, 1319, 1568, 2093].forEach(function (f, i) {
        sndTone({ at: B + at + i * 90, dur: 360, type: "sine", f0: f, f1: f * 0.995, gain: g, atk: 0.003, wet: 0.3 });
      });
    });
  }
  function slide(B, at, dur, g, up) {
    sndPlay("slide", B + at, function () {
      sndTone({ at: B + at, dur: dur, type: "triangle", f0: up ? 500 : 1500, f1: up ? 1500 : 400, gain: g, atk: dur / 1000 / 4, wet: 0.2 });
    });
  }
  function base(t, B, at) {
    if (t < 2) return;
    clink(B, at + 150, 0.05);
    cascade(B, at + 200, 5 + t * 2, 0.04);
    ding(B, at + 260, 0.04);
    if (t === 3) {
      bag(B, at + 100, 0.09);
      jingle(B, at + 450, 0.05);
      cascade(B, at + 400, 14, 0.03);
    }
  }
  function def(id, fn) {
    R[id] = { one: fn };
  }
  def("greed-black-market", function (t, n, B) {
    paper(B, 0, 400, 0.04);
    clink(B, 300, 0.05, 2100);
    clink(B, 480, 0.04, 2600);
    base(t, B, 400);
  });
  def("greed-bribe", function (t, n, B) {
    paper(B, 0, 300, 0.05);
    clink(B, 250, 0.06);
    bag(B, 400, 0.07);
    base(t, B, 400);
  });
  def("greed-bulk-order", function (t, n, B) {
    bag(B, 0, 0.1);
    paper(B, 200, 250, 0.04);
    clink(B, 500, 0.05);
    base(t, B, 500);
  });
  def("greed-embezzlement", function (t, n, B) {
    clink(B, 0, 0.04, 2000);
    clink(B, 200, 0.04, 2300);
    clink(B, 420, 0.04, 2700);
    base(t, B, 400);
  });
  def("greed-hostile-takeover", function (t, n, B) {
    stamp(B, 0, 0.1);
    paper(B, 150, 300, 0.04);
    ding(B, 500, 0.06);
    base(t, B, 400);
  });
  def("greed-inflation", function (t, n, B) {
    slide(B, 0, 900, 0.06, true);
    ding(B, 900, 0.05);
    base(t, B, 400);
  });
  def("greed-interest", function (t, n, B) {
    ding(B, 0, 0.06);
    cascade(B, 200, 6, 0.04);
    slide(B, 300, 700, 0.04, true);
    base(t, B, 400);
  });
  def("greed-open-the-books", function (t, n, B) {
    paper(B, 0, 300, 0.05);
    stamp(B, 320, 0.08);
    cascade(B, 450, 5, 0.04);
    base(t, B, 400);
  });
  def("greed-land-swap", function (t, n, B) {
    paper(B, 0, 300, 0.05);
    stamp(B, 350, 0.08);
    stamp(B, 600, 0.08);
    base(t, B, 500);
  });
  def("greed-market-crash", function (t, n, B) {
    slide(B, 0, 900, 0.07, false);
    cascade(B, 700, 8, 0.05);
    bag(B, 1000, 0.08);
    base(t, B, 500);
  });
  def("greed-mercenary", function (t, n, B) {
    clink(B, 0, 0.06);
    clink(B, 150, 0.05, 2000);
    sndPlay("horn", B + 300, function () {
      sndTone({ at: B + 300, dur: 500, type: "sawtooth", f0: 196, f1: 196, gain: 0.04, atk: 0.05, wet: 0.3, grit: 1.1 });
    });
    base(t, B, 400);
  });
  def("greed-plunder", function (t, n, B) {
    cascade(B, 0, 12, 0.05);
    bag(B, 400, 0.08);
    base(t, B, 300);
  });
  def("greed-shared-wealth", function (t, n, B) {
    for (var i = 0; i < 4; i++) clink(B, i * 160, 0.04, 2000 + i * 200);
    ding(B, 700, 0.05);
    base(t, B, 500);
  });
  def("greed-trade-embargo", function (t, n, B) {
    stamp(B, 0, 0.1);
    paper(B, 150, 250, 0.04);
    base(t, B, 300);
  });
  def("greed-treasure-broker", function (t, n, B) {
    clink(B, 0, 0.05);
    ding(B, 200, 0.06);
    cascade(B, 400, 5, 0.04);
    base(t, B, 400);
  });
  def("greed-tribute", function (t, n, B) {
    bag(B, 0, 0.08);
    cascade(B, 150, 8, 0.05);
    ding(B, 700, 0.05);
    base(t, B, 400);
  });
  def("greed-truce", function (t, n, B) {
    jingle(B, 0, 0.06);
    bag(B, 500, 0.08);
    ding(B, 700, 0.05);
    base(t, B, 600);
  });
})();
