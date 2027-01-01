/* ===== discard animations (per deck) ===== */
function dcSnap(card) {
  try {
    if (!card || !card.getBoundingClientRect) return null;
    var r = card.getBoundingClientRect();
    if (!r.width) return null;
    /* resting position: a hovered or playable card sits a few pixels up, a disabled one does not */
    var lift = 0;
    try {
      var tr0 = card.style.transition,
        tf0 = card.style.transform;
      card.style.transition = "none";
      card.style.transform = "none";
      lift = r.top - card.getBoundingClientRect().top;
      card.style.transform = tf0;
      card.style.transition = tr0;
    } catch (x) {}
    var dk = card.classList.contains("tre") ? "treasure" : card.dataset.deck || "";
    var c = card.cloneNode(true);
    c.classList.remove("polcard", "hdragable", "cpsel", "cslive", "playing", "hsrc", "hdrag");
    c.removeAttribute("data-key");
    c.removeAttribute("data-card");
    c.removeAttribute("title");
    var dc = getComputedStyle(card).getPropertyValue("--dc");
    if (dc) c.style.setProperty("--dc", dc);
    var H = card.parentNode;
    return {
      c: c,
      r: r,
      lift: lift,
      dk: dk,
      idx: H ? Array.prototype.indexOf.call(H.children, card) : -1,
      hh: H ? H.offsetHeight : 0,
    };
  } catch (e) {
    return null;
  }
}
function dcPlay(sn) {
  if (!sn || reduceMo()) return;
  var R0 = sn.r,
    W = R0.width,
    H = R0.height,
    root = fxRoot(),
    L = document.createElement("div");
  L.className = "dfx";
  L.style.left = R0.left + "px";
  var NEWDK = sn.dk === "spark" || sn.dk === "smoke" || sn.dk === "sleet" || sn.dk === "beast" || sn.dk === "chord" || sn.dk === "eclipse" || sn.dk === "arcana" || sn.dk === "oath" || sn.dk === "pact";
  L.style.top = R0.top - (NEWDK ? sn.lift || 0 : 0) + "px";
  L.style.width = W + "px";
  L.style.height = H + "px";
  root.appendChild(L);
  /* a discard that starts on a card popup follows the popup when it slides along the popup row */
  if (sn.fol && sn.fol.isConnected) {
    var fb = sn.fol.getBoundingClientRect(),
      fl0 = R0.left,
      ft0 = R0.top - (NEWDK ? sn.lift || 0 : 0);
    var ds = performance.now();
    (function dstep() {
      if (!L.isConnected || !sn.fol.isConnected) return;
      var dn = performance.now();
      if (dn - ds > 700 && dn > CPMOVE) return void requestAnimationFrame(dstep);
      var q = sn.fol.getBoundingClientRect();
      L.style.left = (fl0 + q.left - fb.left).toFixed(1) + "px";
      L.style.top = (ft0 + q.top - fb.top).toFixed(1) + "px";
      requestAnimationFrame(dstep);
    })();
  }
  var c = sn.c;
  c.style.cssText +=
    ";position:absolute;left:0;top:0;margin:0;width:" +
    W +
    "px;height:" +
    H +
    "px;box-sizing:border-box;pointer-events:none;animation:none;transition:none;display:flex;flex-direction:column;gap:5px";
  c.classList.add("dcard");
  L.appendChild(c);
  var dk = sn.dk,
    T = 1400;
  /* the Spark, Smoke and Sleet discards start from the card's resting spot and lift it like a hovered card, so a disabled card lines up with the rest */
  if (NEWDK)
    L.animate([{ transform: "translateY(" + (sn.lift || 0) + "px)" }, { transform: "translateY(-4px)" }], { duration: 140, easing: "ease-out", fill: "both" });
  function A(e, kf, o) {
    o.fill = "both";
    return e.animate(kf, o);
  }
  function E(cls, css, txt) {
    return dfxEl(L, cls, css, txt);
  }
  if (dk === "fate") {
    T = 2200;
    var kids = [].slice.call(c.children),
      stg = Math.min(200, 900 / Math.max(1, kids.length));
    kids.forEach(function (ch, i) {
      var t0 = i * stg,
        tn = [];
      (function walk(n) {
        if (n.nodeType === 3) {
          if (n.nodeValue.trim()) tn.push(n);
        } else Array.prototype.forEach.call(n.childNodes, walk);
      })(ch);
      setTimeout(function () {
        ch.style.color = "#ffffff";
        ch.style.textShadow = "1.5px 0 0 rgba(255,0,200,.9),-1.5px 0 0 rgba(0,255,255,.9)";
        Array.prototype.forEach.call(ch.querySelectorAll("*"), function (x) {
          x.style.color = "#ffffff";
        });
        var iv = setInterval(function () {
          tn.forEach(function (n) {
            n.nodeValue = n.nodeValue.replace(/\S/g, function () {
              return String(Math.floor(Math.random() * 10));
            });
          });
        }, 60);
        setTimeout(function () {
          clearInterval(iv);
        }, 800);
      }, t0);
      A(
        ch,
        [
          { opacity: 1, filter: "none" },
          { opacity: 0, filter: "blur(3px)" },
        ],
        { duration: 400, delay: t0 + 380, easing: "ease-in" },
      );
    });
    var fd = kids.length * stg + 500;
    T = fd + 1100;
    var gk = [
        { transform: "none", opacity: 1, filter: "none", clipPath: "inset(0 0 0 0)", offset: 0 },
        { transform: "none", opacity: 1, filter: "none", clipPath: "inset(0 0 0 0)", offset: fd / T },
      ],
      gn = 12;
    for (var gi = 1; gi <= gn; gi++) {
      var o = (fd + gi * 55) / T,
        a = rnd(8, 70),
        b = Math.min(98, a + rnd(6, 30));
      gk.push({
        transform:
          "translate(" +
          rnd(-9, 9).toFixed(0) +
          "px," +
          rnd(-2, 2).toFixed(0) +
          "px) skewX(" +
          rnd(-14, 14).toFixed(0) +
          "deg)",
        opacity: 1,
        filter:
          "hue-rotate(" +
          rnd(-180, 180).toFixed(0) +
          "deg) saturate(2.5) drop-shadow(3px 0 0 rgba(255,0,200,.85)) drop-shadow(-3px 0 0 rgba(0,255,255,.85))",
        clipPath: gi % 3 ? "inset(0 0 0 0)" : "inset(" + a.toFixed(0) + "% 0 " + (100 - b).toFixed(0) + "% 0)",
        offset: o,
      });
    }
    var e1 = (fd + gn * 55 + 60) / T;
    gk.push({
      transform: "scale(1.08,.03)",
      opacity: 1,
      filter: "brightness(3)",
      clipPath: "inset(0 0 0 0)",
      offset: Math.min(0.97, e1),
    });
    gk.push({
      transform: "scale(0,.02)",
      opacity: 0,
      filter: "brightness(4)",
      clipPath: "inset(0 0 0 0)",
      offset: Math.min(0.99, e1 + 0.06),
    });
    gk.push({ transform: "scale(0,.02)", opacity: 0, filter: "none", clipPath: "inset(0 0 0 0)", offset: 1 });
    A(c, gk, { duration: T, easing: "linear" });
    for (var gb = 0; gb < 14; gb++) {
      var gy = rnd(0, H - 6),
        gh = rnd(2, 9),
        bar = E(
          "dleaf2",
          "left:" +
            rnd(-W * 0.1, W * 0.3).toFixed(0) +
            "px;top:" +
            gy.toFixed(0) +
            "px;width:" +
            rnd(W * 0.4, W * 1.1).toFixed(0) +
            "px;height:" +
            gh.toFixed(0) +
            "px;background:" +
            (gb % 3 === 0 ? "rgba(255,255,255,.85)" : gb % 2 ? "rgba(0,255,255,.75)" : "rgba(255,0,200,.75)") +
            ";mix-blend-mode:screen",
        );
      var bt = fd + rnd(0, gn * 55);
      A(
        bar,
        [
          { opacity: 0, transform: "translateX(0)" },
          { opacity: 1, transform: "translateX(" + rnd(-20, 20).toFixed(0) + "px)", offset: 0.1 },
          { opacity: 1, transform: "translateX(" + rnd(-30, 30).toFixed(0) + "px)", offset: 0.5 },
          { opacity: 0, transform: "translateX(" + rnd(-40, 40).toFixed(0) + "px)" },
        ],
        { duration: rnd(90, 200), delay: bt, easing: "steps(3)" },
      );
    }
    var ln = E(
      "dleaf2",
      "left:" +
        (-W * 0.05).toFixed(0) +
        "px;top:" +
        (H / 2 - 1).toFixed(0) +
        "px;width:" +
        (W * 1.1).toFixed(0) +
        "px;height:2px;background:#fff;box-shadow:0 0 8px #7ff,0 0 14px #ff5ad9",
    );
    A(
      ln,
      [
        { opacity: 0, transform: "scaleX(1)" },
        { opacity: 1, transform: "scaleX(1)", offset: 0.25 },
        { opacity: 0, transform: "scaleX(0)" },
      ],
      { duration: 420, delay: fd + gn * 55 + 40, easing: "ease-in" },
    );
    T += 300;
  } else if (dk === "blood") {
    T = 1500;
    var kn = E(
        "dknife",
        "left:" + W * 0.95 + "px;top:" + -H * 0.35 + "px;font-size:" + Math.max(26, W * 0.32) + "px",
        "🗡️",
      ),
      stb = "translate(" + -W * 0.42 + "px," + H * 0.62 + "px) rotate(-20deg)";
    A(
      kn,
      [
        { transform: "translate(0,0) rotate(-20deg)", opacity: 0 },
        { transform: "translate(0,0) rotate(-20deg)", opacity: 1, offset: 0.04, easing: "cubic-bezier(.6,0,.9,.5)" },
        { transform: stb, opacity: 1, offset: 0.13 },
        { transform: stb, opacity: 1, offset: 0.24 },
        { transform: stb, opacity: 0, offset: 0.32 },
        { opacity: 0 },
      ],
      { duration: T, easing: "linear" },
    );
    c.style.transformOrigin = "50% 60%";
    A(
      c,
      [
        { transform: "none", filter: "none", opacity: 1 },
        { transform: "none", filter: "none", opacity: 1, offset: 0.13 },
        { transform: "translateX(-4px) rotate(-1.5deg)", filter: "none", opacity: 1, offset: 0.16 },
        { transform: "translateX(3px)", filter: "brightness(1.1)", opacity: 1, offset: 0.19 },
        {
          transform: "scale(1.02)",
          filter: "sepia(1) saturate(5) hue-rotate(-35deg) brightness(.75)",
          opacity: 1,
          offset: 0.29,
        },
        {
          transform: "scale(1.05)",
          filter: "sepia(1) saturate(6) hue-rotate(-40deg) brightness(.6) blur(1.5px)",
          opacity: 0,
          offset: 0.38,
        },
        { transform: "scale(1.05)", opacity: 0 },
      ],
      { duration: T, easing: "linear" },
    );
    for (var bb = 0; bb < 40; bb++) {
      var bx = rnd(W * 0.02, W * 0.98),
        by = rnd(H * 0.03, H * 0.95),
        bs = rnd(Math.max(10, W * 0.1), Math.max(18, W * 0.24)),
        fe = rnd(0.6, 0.8),
        fy = (H - by + rnd(-5, 1)).toFixed(0),
        bl = E(
          "dbl",
          "left:" +
            bx.toFixed(0) +
            "px;top:" +
            by.toFixed(0) +
            "px;width:" +
            bs.toFixed(0) +
            "px;height:" +
            (bs * rnd(0.8, 1.15)).toFixed(0) +
            "px;border-radius:" +
            ["50%", "48% 52% 45% 55%", "55% 45% 50% 50%"][bb % 3],
        ),
        ap = rnd(0.22, 0.28);
      A(
        bl,
        [
          { transform: "translate(-50%,-50%) scale(0)", opacity: 0 },
          { transform: "translate(-50%,-50%) scale(0)", opacity: 0, offset: ap },
          { transform: "translate(-50%,-50%) scale(1.15)", opacity: 1, offset: ap + 0.06 },
          { transform: "translate(-50%,-50%) scale(1)", opacity: 1, offset: 0.4, easing: "cubic-bezier(.55,0,1,.8)" },
          { transform: "translate(-50%,calc(-50% + " + fy + "px)) scale(.55,1.7)", opacity: 1, offset: fe },
          {
            transform: "translate(-50%,calc(-50% + " + fy + "px)) scale(1.3,.3)",
            opacity: 0,
            offset: Math.min(0.97, fe + 0.07),
          },
          { transform: "translate(-50%,calc(-50% + " + fy + "px)) scale(1.3,.3)", opacity: 0 },
        ],
        { duration: T, easing: "linear" },
      );
    }
    for (var sp2 = 0; sp2 < 12; sp2++) {
      var sa = rnd(0, 6.283),
        sdd = rnd(W * 0.35, W * 0.75),
        sx = W / 2 + rnd(-W * 0.2, W * 0.2),
        sy = H * rnd(0.3, 0.6),
        spl = E(
          "dbl",
          "left:" +
            sx.toFixed(0) +
            "px;top:" +
            sy.toFixed(0) +
            "px;width:" +
            rnd(4, 8).toFixed(0) +
            "px;height:" +
            rnd(4, 8).toFixed(0) +
            "px",
        );
      A(
        spl,
        [
          { transform: "translate(-50%,-50%)", opacity: 0 },
          { transform: "translate(-50%,-50%)", opacity: 0, offset: 0.27 },
          { transform: "translate(-50%,-50%)", opacity: 1, offset: 0.29 },
          {
            transform:
              "translate(calc(-50% + " +
              (Math.cos(sa) * sdd).toFixed(0) +
              "px),calc(-50% + " +
              (Math.sin(sa) * sdd * 0.7).toFixed(0) +
              "px))",
            opacity: 1,
            offset: 0.42,
            easing: "ease-in",
          },
          {
            transform:
              "translate(calc(-50% + " +
              (Math.cos(sa) * sdd * 1.1).toFixed(0) +
              "px),calc(-50% + " +
              (Math.sin(sa) * sdd * 0.7 + 40).toFixed(0) +
              "px))",
            opacity: 0,
            offset: 0.62,
          },
          { opacity: 0 },
        ],
        { duration: T, easing: "linear" },
      );
    }
    var pd = E("dpud", "left:" + W / 2 + "px;top:" + (H - 4) + "px;width:" + W * 1.3 + "px;height:" + H * 0.16 + "px");
    A(
      pd,
      [
        { transform: "translate(-50%,-50%) scale(0,.2)", opacity: 0 },
        { transform: "translate(-50%,-50%) scale(0,.2)", opacity: 0, offset: 0.4 },
        { transform: "translate(-50%,-50%) scale(.5,.6)", opacity: 1, offset: 0.55 },
        { transform: "translate(-50%,-50%) scale(1,1)", opacity: 1, offset: 0.72 },
        { transform: "translate(-50%,-50%) scale(1.08,1)", opacity: 1, offset: 0.85 },
        { transform: "translate(-50%,-50%) scale(1.1,1)", opacity: 0 },
      ],
      { duration: T + 400, easing: "linear" },
    );
    T += 400;
  } else if (dk === "nature") {
    /* petal fall: the card blushes pink and comes apart into petals that sway down to the ground */
    T = 2500;
    A(
      c,
      [
        { opacity: 1, filter: "none" },
        { opacity: 1, filter: "brightness(1.3) saturate(1.3) hue-rotate(-40deg)", offset: 0.35 },
        { opacity: 0, filter: "brightness(1.6) blur(2px) hue-rotate(-60deg)" },
      ],
      { duration: 900, easing: "ease-in" },
    );
    var psc = W / 122,
      pcol = ["#f8bbd0", "#f48fb1", "#fce4ec", "#f06292"];
    for (var pi2 = 0; pi2 < 36; pi2++) {
      var px0 = rnd(0, W),
        py0 = rnd(0, H),
        sw = rnd(15, 35) * psc,
        fall = H * 1.35 - py0,
        pe = E(
          "dpetal",
          "left:" +
            px0.toFixed(0) +
            "px;top:" +
            py0.toFixed(0) +
            "px;width:" +
            (rnd(7, 12) * psc).toFixed(1) +
            "px;height:" +
            (rnd(5, 8) * psc).toFixed(1) +
            "px;background:" +
            pcol[pi2 % 4],
        );
      A(
        pe,
        [
          { transform: "translate(0,0) rotate(0)", opacity: 0 },
          { transform: "translate(0,0) rotate(0)", opacity: 0, offset: 0.15 },
          { transform: "translate(0,0) rotate(20deg)", opacity: 1, offset: 0.25 },
          { transform: "translate(" + sw.toFixed(0) + "px," + (fall * 0.4).toFixed(0) + "px) rotate(160deg)", opacity: 1, offset: 0.5 },
          { transform: "translate(" + (-sw).toFixed(0) + "px," + (fall * 0.75).toFixed(0) + "px) rotate(300deg)", opacity: 1, offset: 0.75 },
          { transform: "translate(" + (sw * 0.5).toFixed(0) + "px," + fall.toFixed(0) + "px) rotate(420deg)", opacity: 0 },
        ],
        { duration: 2200, delay: rnd(0, 250), easing: "linear" },
      );
    }
  } else if (dk === "momentum") {
    var MD = 390,
      dl2 = 340;
    T = MD;
    var cols = ["#2e86c1", "#85c1e9", "#d6eaf8"];
    A(
      c,
      [
        { transform: "none", opacity: 1 },
        { transform: "translateX(" + dl2 * 0.85 + "px) skewX(21deg)", opacity: 1, offset: 0.85 },
        { transform: "translateX(" + dl2 + "px) skewX(25deg)", opacity: 0 },
      ],
      { duration: MD, easing: "cubic-bezier(.8,0,.9,.15)" },
    );
    for (var tk = 0; tk < 16; tk++) {
      var u = tk / 16,
        px = u * dl2,
        at = Math.pow(u, 1 / 4) * MD,
        lw2 = rnd(W * 0.25, W * 0.55),
        t2 = E(
          "dsln",
          "left:" +
            (px - lw2 * 0.3) +
            "px;top:" +
            rnd(H * 0.06, H * 0.94) +
            "px;width:" +
            lw2 +
            "px;background:linear-gradient(90deg," +
            cols[tk % 3] +
            ",transparent)",
        );
      A(
        t2,
        [
          { opacity: 0, transform: "scaleX(.3)" },
          { opacity: 0.95, transform: "scaleX(1)", offset: 0.12 },
          { opacity: 0, transform: "scaleX(.6) translateX(12px)" },
        ],
        { duration: 520, delay: at, easing: "ease-out" },
      );
    }
    for (var tc = 0; tc < 4; tc++) {
      var cx2 = (dl2 * (tc + 0.5)) / 4 + rnd(-25, 25),
        cv = E(
          "dschev",
          "left:" +
            cx2 +
            "px;top:" +
            rnd(H * 0.15, H * 0.85).toFixed(0) +
            "px;font-size:" +
            (Math.max(18, W * 0.2) * rnd(0.75, 1.15)).toFixed(0) +
            "px",
          "❯❯",
        );
      A(
        cv,
        [
          { transform: "translateY(-50%) scale(.6)", opacity: 0 },
          { transform: "translateY(-50%) scale(1)", opacity: 0.9, offset: 0.15 },
          { transform: "translateY(-50%) scale(1)", opacity: 0 },
        ],
        { duration: 600, delay: Math.pow(Math.max(0, cx2) / dl2, 1 / 4) * MD, easing: "ease-out" },
      );
    }
    T += 600;
  } else if (dk === "treasure") {
    T = 2050;
    A(
      c,
      [
        { transform: "none", filter: "none", opacity: 1, easing: "ease-in" },
        {
          transform: "perspective(600px) rotateY(90deg)",
          filter: "sepia(1) saturate(4) brightness(1.3)",
          opacity: 1,
          offset: 0.23,
        },
        { transform: "perspective(600px) rotateY(90deg)", opacity: 0, offset: 0.24 },
        { transform: "perspective(600px) rotateY(90deg)", opacity: 0 },
      ],
      { duration: T, easing: "linear" },
    );
    for (var ci = 0; ci < 18; ci++) {
      var cx3 = W / 2 + rnd(-W * 0.33, W * 0.33),
        cy3 = H / 2 + rnd(-H * 0.36, H * 0.36),
        cdur = rnd(800, 1100),
        coin = E(
          "dleaf2",
          "left:" +
            cx3.toFixed(0) +
            "px;top:" +
            cy3.toFixed(0) +
            "px;font-size:" +
            rnd(W * 0.16, W * 0.26).toFixed(0) +
            "px;z-index:5",
          "🪙",
        );
      A(
        coin,
        [
          { transform: "translate(-50%,-50%) scale(0)", opacity: 0 },
          { transform: "translate(-50%,-50%) scale(1)", opacity: 1, offset: 0.15 },
          {
            transform:
              "translate(calc(-50% + " +
              rnd(-W * 0.7, W * 0.7).toFixed(0) +
              "px),calc(-50% - " +
              (R0.top + cy3 + rnd(40, 140)).toFixed(0) +
              "px)) rotate(" +
              rnd(-360, 360).toFixed(0) +
              "deg)",
            opacity: 1,
          },
        ],
        { duration: cdur, delay: 330 + ci * 35, easing: "cubic-bezier(.4,0,.8,.6)" },
      );
    }
  } else if (dk === "undead") {
    T = 2300;
    var k2 = W / 122;
    A(
      c,
      [
        { transform: "scale(1)", opacity: 1, filter: "none" },
        { transform: "scale(1.25)", opacity: 0, filter: "sepia(.8) hue-rotate(230deg) brightness(1.6) blur(3px)" },
      ],
      { duration: 240, easing: "ease-out" },
    );
    var fl2 = E(
      "dmia",
      "left:" +
        W / 2 +
        "px;top:" +
        H / 2 +
        "px;width:" +
        100 * k2 +
        "px;height:" +
        100 * k2 +
        "px;background:radial-gradient(rgba(110,70,130,.8),rgba(20,14,24,.6) 50%,transparent 70%)",
    );
    A(
      fl2,
      [
        { transform: "translate(-50%,-50%) scale(.3)", opacity: 1 },
        { transform: "translate(-50%,-50%) scale(2.6)", opacity: 0 },
      ],
      { duration: 550, easing: "ease-out" },
    );
    for (var mi = 0; mi < 14; mi++) {
      var ma = rnd(0, 6.283),
        md = rnd(10, 60) * k2,
        mr = rnd(70, 120) * k2,
        mc = E(
          "dmia",
          "left:" +
            (W / 2 + Math.cos(ma) * md * 0.6).toFixed(0) +
            "px;top:" +
            (H / 2 + Math.sin(ma) * md).toFixed(0) +
            "px;width:" +
            mr.toFixed(0) +
            "px;height:" +
            mr.toFixed(0) +
            "px;background:" +
            (mi % 2
              ? "radial-gradient(circle,rgba(74,31,94,.92),rgba(74,31,94,.55) 40%,rgba(59,31,74,0) 72%)"
              : "radial-gradient(circle,rgba(14,10,16,.92),rgba(18,12,22,.7) 42%,rgba(12,10,14,0) 70%)"),
        );
      A(
        mc,
        [
          { transform: "translate(-50%,-50%) scale(.1)", opacity: 0 },
          {
            transform:
              "translate(calc(-50% + " +
              (Math.cos(ma) * md * 0.5).toFixed(0) +
              "px),calc(-50% + " +
              (Math.sin(ma) * md * 0.5).toFixed(0) +
              "px)) scale(1)",
            opacity: 0.85,
            offset: 0.2,
          },
          {
            transform:
              "translate(calc(-50% + " +
              (Math.cos(ma) * md * 0.7).toFixed(0) +
              "px),calc(-50% + " +
              (Math.sin(ma) * md * 0.7 - 10 * k2).toFixed(0) +
              "px)) scale(1.15)",
            opacity: 0.85,
            offset: 0.55,
          },
          {
            transform:
              "translate(calc(-50% + " +
              (Math.cos(ma) * md + rnd(-30, 30) * k2).toFixed(0) +
              "px),calc(-50% + " +
              (Math.sin(ma) * md - rnd(40, 70) * k2).toFixed(0) +
              "px)) scale(1.6)",
            opacity: 0,
          },
        ],
        { duration: 2400, delay: mi * 30, easing: "ease-out" },
      );
    }
    for (var fi = 0; fi < 30; fi++) {
      var fa = rnd(0, 6.283),
        fd2 = rnd(45, 100) * k2,
        fx = Math.cos(fa) * fd2,
        fy = Math.sin(fa) * fd2,
        ff = E(
          "dleaf2",
          "left:" +
            W / 2 +
            "px;top:" +
            H / 2 +
            "px;font-size:" +
            (rnd(11, 17) * Math.max(0.8, k2)).toFixed(0) +
            "px;z-index:6",
          "\ud83e\udeb0",
        ),
        fk = [
          { transform: "translate(-50%,-50%) scale(.3)", opacity: 0 },
          {
            transform: "translate(calc(-50% + " + fx.toFixed(0) + "px),calc(-50% + " + fy.toFixed(0) + "px)) scale(1)",
            opacity: 1,
            offset: 0.18,
          },
        ];
      for (var fq = 0; fq < 3; fq++) {
        fx += rnd(-30, 30) * k2;
        fy += rnd(-30, 20) * k2;
        fk.push({
          transform: "translate(calc(-50% + " + fx.toFixed(0) + "px),calc(-50% + " + fy.toFixed(0) + "px)) scale(1)",
          opacity: 1,
          offset: 0.35 + fq * 0.17,
        });
      }
      fk.push({
        transform:
          "translate(calc(-50% + " +
          (fx + Math.cos(fa) * 200 * k2).toFixed(0) +
          "px),calc(-50% + " +
          (fy + Math.sin(fa) * 200 * k2 - 80 * k2).toFixed(0) +
          "px)) scale(.8)",
        opacity: 0,
      });
      A(ff, fk, { duration: rnd(1800, 2300), delay: rnd(0, 80), easing: "ease-out" });
    }
    for (var bi = 0; bi < 40; bi++) {
      var ba = rnd(0, 6.283),
        bd = rnd(40, 105) * k2,
        bx = Math.cos(ba) * bd,
        by = Math.sin(ba) * bd,
        bf = dfxEl(
          L,
          "dfly2",
          "left:" +
            W / 2 +
            "px;top:" +
            H / 2 +
            "px;z-index:6;width:" +
            rnd(3, 6).toFixed(1) +
            "px;height:" +
            rnd(3, 6).toFixed(1) +
            "px",
        ),
        bk = [
          { transform: "translate(-50%,-50%) scale(.3)", opacity: 0 },
          {
            transform: "translate(calc(-50% + " + bx.toFixed(0) + "px),calc(-50% + " + by.toFixed(0) + "px))",
            opacity: 1,
            offset: 0.18,
          },
        ];
      for (var bq = 0; bq < 3; bq++) {
        bx += rnd(-28, 28) * k2;
        by += rnd(-28, 20) * k2;
        bk.push({
          transform: "translate(calc(-50% + " + bx.toFixed(0) + "px),calc(-50% + " + by.toFixed(0) + "px))",
          opacity: 1,
          offset: 0.35 + bq * 0.17,
        });
      }
      bk.push({
        transform:
          "translate(calc(-50% + " +
          (bx + Math.cos(ba) * 200 * k2).toFixed(0) +
          "px),calc(-50% + " +
          (by + Math.sin(ba) * 200 * k2 - 80 * k2).toFixed(0) +
          "px)) scale(.6)",
        opacity: 0,
      });
      A(bf, bk, { duration: rnd(1700, 2300), delay: rnd(0, 80), easing: "ease-out" });
    }
  } else if (dk === "greed") {
    T = 1800;
    var GW = Math.max(70, W * 0.85),
      sv = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    sv.setAttribute("viewBox", "0 0 130 60");
    sv.setAttribute("class", "dgavel");
    sv.style.cssText =
      "position:absolute;left:" +
      (W * 0.5 - GW * 0.15) +
      "px;top:" +
      H * 0.2 +
      "px;width:" +
      GW +
      "px;height:" +
      (GW * 60) / 130 +
      "px;overflow:visible;transform-origin:98% 50%";
    sv.innerHTML =
      '<rect x="40" y="26" width="88" height="8" rx="4" fill="#8b5a2b"/><rect x="40" y="27" width="88" height="3" rx="1.5" fill="#b07a42"/><rect x="18" y="6" width="30" height="48" rx="6" fill="#6b3f1a"/><rect x="18" y="6" width="30" height="10" rx="4" fill="#c9a227"/><rect x="18" y="44" width="30" height="10" rx="4" fill="#c9a227"/>';
    L.appendChild(sv);
    A(
      sv,
      [
        { transform: "rotate(55deg)", opacity: 0 },
        { transform: "rotate(55deg)", opacity: 1, offset: 0.1 },
        { transform: "rotate(-5deg)", opacity: 1, offset: 0.22, easing: "cubic-bezier(.6,0,.9,.5)" },
        { transform: "rotate(18deg)", opacity: 1, offset: 0.32 },
        { transform: "rotate(18deg)", opacity: 1, offset: 0.6 },
        { transform: "rotate(40deg)", opacity: 0 },
      ],
      { duration: T, easing: "linear" },
    );
    A(
      c,
      [
        { transform: "none", opacity: 1, filter: "none" },
        { transform: "none", opacity: 1, offset: 0.2 },
        { transform: "scale(.96,.9) translateY(4px)", filter: "brightness(1.2)", offset: 0.23 },
        { transform: "none", opacity: 1, offset: 0.3 },
        { transform: "none", opacity: 1, filter: "grayscale(.6) brightness(.7)", offset: 0.55 },
        { transform: "scale(.85) translateY(10px)", opacity: 0, filter: "grayscale(1) brightness(.5)", offset: 0.8 },
        { opacity: 0 },
      ],
      { duration: T, easing: "ease-in" },
    );
    var sd = E(
      "dsold",
      "left:" + W / 2 + "px;top:" + H * 0.38 + "px;font-size:" + Math.max(20, W * 0.22) + "px",
      "SOLD!",
    );
    A(
      sd,
      [
        { opacity: 0, transform: "translate(-50%,-50%) scale(2) rotate(-12deg)" },
        { opacity: 0, offset: 0.21 },
        { opacity: 1, transform: "translate(-50%,-50%) scale(1) rotate(-12deg)", offset: 0.3 },
        { opacity: 1, offset: 0.75 },
        { opacity: 0, transform: "translate(-50%,-70%) scale(1) rotate(-12deg)" },
      ],
      { duration: T, easing: "ease-out" },
    );
  } else if (dk === "stars") {
    T = starDisc(c, L, W, H, A, E);
  } else if (dk === "stone") {
    T = stoneSplitDisc(c, L, W, H, A, E);
  } else if (dk === "forge") {
    T = forgeDisc(c, L, W, H, A, E);
  } else if (dk === "illusion") {
    T = illusionDisc(c, L, W, H, A, E);
  } else if (dk === "spark") {
    T = sparkDisc(c, L, W, H, A, E);
  } else if (dk === "smoke") {
    T = smokeDisc(c, L, W, H, A, E);
  } else if (dk === "sleet") {
    T = sleetDisc(c, L, W, H, A, E);
  } else if (dk === "beast") {
    T = beastDisc(c, L, W, H, A, E);
  } else if (dk === "chord") {
    T = chordDisc(c, L, W, H, A, E);
  } else if (dk === "eclipse") {
    T = eclipseDisc(c, L, W, H, A, E);
  } else if (dk === "arcana") {
    T = arcanaDisc(c, L, W, H, A, E);
  } else if (dk === "oath") {
    T = oathDisc(c, L, W, H, A, E);
  } else if (dk === "pact") {
    T = pactDisc(c, L, W, H, A, E);
  } else {
    T = 500;
    A(
      c,
      [
        { transform: "none", opacity: 1 },
        { transform: "translateY(30px) scale(.85)", opacity: 0 },
      ],
      { duration: T, easing: "ease-in" },
    );
  }
  setTimeout(function () {
    L.remove();
  }, T + 300);
  return T + 300;
}
var DCH = [],
  HBANIM = null;
/* the hand's height is only measured when something that can change it did (measuring makes the page lay out in mid-redraw) */
var HBC = { sig: null, h: 0, inner: null };
/* the window's size, read on resize only: asking the browser for innerWidth makes it lay out the page first */
var VPS = { w: 0, h: 0 };
function vpRead() {
  VPS.w = innerWidth;
  VPS.h = innerHeight;
}
vpRead();
addEventListener("resize", vpRead);
addEventListener("orientationchange", vpRead);
function hbSig() {
  var H = document.getElementById("handbar");
  if (!H || H.hidden || H.matches(":hover,:focus-within")) return null;
  /* on wide screens the hand's height is fixed (590): nothing to compare */
  if (HLMAX && VPS.w >= 821) return "fixed|" + VPS.w + "|" + VPS.h;
  var k = [VPS.w, VPS.h, document.body.className, H.className, H.style.cssText],
    c = H.firstElementChild;
  /* what can change a card's height: its classes, its own style, its text and how many pieces it has */
  for (; c; c = c.nextElementSibling) k.push(c.className, c.style.cssText.replace(/--d\d+:[^;]*/g, ""), c.textContent, c.getElementsByTagName("*").length);
  return k.join("|");
}
function hbH() {
  var H = document.getElementById("handbar");
  return H && !H.hidden ? H.getBoundingClientRect().height : 0;
}
function hbSmooth(h0) {
  try {
    var H = document.getElementById("handbar");
    if (!H || H.hidden || !h0 || reduceMo()) return;
    if (HBANIM) {
      HBANIM.cancel();
      HBANIM = null;
    }
    var h1 = H.getBoundingClientRect().height;
    if (Math.abs(h1 - h0) < 2) return;
    var cs = getComputedStyle(H),
      ex =
        cs.boxSizing === "border-box"
          ? 0
          : (parseFloat(cs.paddingTop) || 0) +
            (parseFloat(cs.paddingBottom) || 0) +
            (parseFloat(cs.borderTopWidth) || 0) +
            (parseFloat(cs.borderBottomWidth) || 0);
    var a = H.animate(
      [
        { height: Math.max(0, h0 - ex) + "px", minHeight: "0px", overflow: "hidden" },
        { height: Math.max(0, h1 - ex) + "px", minHeight: "0px", overflow: "hidden" },
      ],
      { duration: 260, easing: "cubic-bezier(.25,.8,.3,1)" },
    );
    HBANIM = a;
    a.onfinish = a.oncancel = function () {
      if (HBANIM === a) HBANIM = null;
      try {
        if (typeof updSideVar === "function") updSideVar();
      } catch (x) {}
    };
  } catch (e) {}
}
try {
  var _rhb0 = renderHandBar;
  renderHandBar = function () {
    var h0 = 0,
      s0 = null,
      same = false;
    try {
      s0 = HBANIM ? null : hbSig();
      same = s0 !== null && s0 === HBC.sig;
      h0 = same ? HBC.h : hbH();
      HBC.sig = s0;
      HBC.h = h0;
      if (HBANIM) {
        HBANIM.cancel();
        HBANIM = null;
      }
    } catch (x) {}
    var r = _rhb0.apply(this, arguments);
    try {
      dcHoles();
    } catch (x) {}
    var s1 = hbSig();
    if (!same || s1 === null || s1 !== HBC.inner) hbSmooth(h0);
    HBC.inner = s1;
    return r;
  };
} catch (e) {}
function dcHoles() {
  var H = document.getElementById("handbar");
  if (!H) return;
  Array.prototype.forEach.call(H.querySelectorAll(".dchole"), function (e) {
    e.remove();
  });
  var now = Date.now();
  DCH = DCH.filter(function (h) {
    return h.until > now;
  });
  if (!DCH.length || H.hidden) {
    H.style.minHeight = "";
    return;
  }
  var hs = DCH.slice().sort(function (a, b) {
      return a.idx - b.idx;
    }),
    mh = 0;
  hs.forEach(function (h) {
    var p = document.createElement("div");
    p.className = "hcard dchole";
    p.setAttribute("aria-hidden", "true");
    p.style.cssText =
      "visibility:hidden;pointer-events:none;flex:none;box-sizing:border-box;width:" +
      h.w +
      "px;min-width:" +
      h.w +
      "px;height:" +
      h.h +
      "px;padding:0";
    var ref = h.idx >= 0 ? H.children[h.idx] : null;
    if (ref) H.insertBefore(p, ref);
    else H.appendChild(p);
    mh = Math.max(mh, h.hh);
  });
  var cs = getComputedStyle(H),
    ex =
      cs.boxSizing === "border-box"
        ? 0
        : (parseFloat(cs.paddingTop) || 0) +
          (parseFloat(cs.paddingBottom) || 0) +
          (parseFloat(cs.borderTopWidth) || 0) +
          (parseFloat(cs.borderBottomWidth) || 0);
  H.style.minHeight = mh ? Math.max(0, mh - ex) + "px" : "";
}
function dcUse(card, act) {
  var sn = null;
  try {
    sn = dcSnap(card);
  } catch (x) {}
  var e = act();
  if (!e && sn) {
    var t = 0;
    try {
      t = dcPlay(sn) || 0;
    } catch (x) {}
    if (t && sn.idx >= 0) {
      DCH.push({ idx: sn.idx, w: sn.r.width, h: sn.r.height, hh: sn.hh, until: Date.now() + t });
      try {
        dcHoles();
      } catch (x) {}
      setTimeout(function () {
        try {
          var h0 = hbH();
          dcHoles();
          hbSmooth(h0);
          if (typeof updSideVar === "function") updSideVar();
        } catch (x) {}
      }, t + 20);
    }
  }
  return e;
}
function dcCardEl(i, src) {
  return document.querySelector('#handbar .hcard[data-key="' + (src === "th" ? "th:" : "h:") + i + '"]');
}
try {
  window.dcSnap = dcSnap;
  window.dcPlay = dcPlay;
  window.dcUse = dcUse;
} catch (e) {}

var TFXSEEN = null,
  VGSEEN = null;
function watchTraps() {
  if (!G) return;
  var tf = G.tfx,
    t = tf ? tf.t : "";
  if (TFXSEEN === null) {
    TFXSEEN = t;
  } else if (t !== TFXSEEN) {
    TFXSEEN = t;
    if (tf && !reduceMo()) {
      try {
        startGlides();
      } catch (x) {}
      var L = pfxTop();
      (tf.ev || []).forEach(function (e, i) {
        var _w = 0;
        try {
          _w = glideArrive(e.at);
        } catch (x) {}
        if (_w > 40) {
          setTimeout(function () {
            TFONE(e, i);
          }, _w);
          return;
        }
        TFONE(e, i);
      });
      function TFONE(e, i) {
        /* on the painted map the trap comes up and snaps shut first (998-map-things-move) */
        var sn = i === undefined ? 0 : mtSnap(e);
        if (sn) return void setTimeout(function () {
          TFGO(e, i);
        }, sn);
        TFGO(e, i);
      }
      function TFGO(e, i) {
        L = L && L.isConnected ? L : pfxTop();
        try {
          mfsTrap(e);
        } catch (x) {}
        var c = cells[e.at];
        if (!c || fogged(e.at) || !L) return;
        if (e.k === "sinkhole") sinkholeFx(L, c.p[0], c.p[1], i * 200);
        if (e.k === "brambles") thornsFx(L, e.at, i * 200);
        if (e.k === "ambush") {
          var toks = tokG
            ? Array.prototype.filter.call(
                tokG.querySelectorAll('[data-tok^="' + e.at + "|" + e.o + '|"]'),
                function () {
                  return true;
                },
              )
            : [];
          bushBurst(L, c.p[0], c.p[1], toks);
        }
      }
    }
  }
  var vg = G.vgfx,
    vt = vg ? vg.t : "";
  if (VGSEEN === null) {
    VGSEEN = vt;
  } else if (vt !== VGSEEN) {
    VGSEEN = vt;
    if (vg && !reduceMo() && csSeat() === vg.k) {
      var L2 = pfxTop();
      if (L2)
        vgSpread(
          L2,
          (vg.at || []).filter(function (n) {
            return cells[n] && !fogged(n);
          }),
          0,
        );
    }
  }
}

(function () {
  var B = PV_BLUE,
    R = PV_RED,
    SEA = "#16384a",
    two = { A: B, B: "#4a4a52", C: R };
  function pvThorns(g, x, y) {
    for (var i = 0; i < 6; i++) {
      var a = (i / 6) * 6.283,
        d = "M" + x + " " + y,
        px = x,
        py = y;
      for (var j = 1; j <= 3; j++) {
        var t = j / 3,
          nx = x + Math.cos(a) * 20 * t,
          ny = y + Math.sin(a) * 15 * t;
        d +=
          " Q" +
          ((px + nx) / 2 + rnd(-3, 3)).toFixed(1) +
          " " +
          ((py + ny) / 2 + rnd(-3, 3)).toFixed(1) +
          " " +
          nx.toFixed(1) +
          " " +
          ny.toFixed(1);
        var sp = el(
          "path",
          {
            d:
              "M" +
              nx.toFixed(1) +
              " " +
              ny.toFixed(1) +
              " l" +
              (Math.cos(a + 1.4) * 3).toFixed(1) +
              " " +
              (Math.sin(a + 1.4) * 3).toFixed(1),
            stroke: "#3d2a12",
            "stroke-width": 1,
          },
          g,
        );
        sp.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, delay: 500 + j * 160, fill: "both" });
        px = nx;
        py = ny;
      }
      var p = el(
          "path",
          { d: d, fill: "none", stroke: i % 2 ? "#2d5a1b" : "#3e7a26", "stroke-width": 2.2, "stroke-linecap": "round" },
          g,
        ),
        L = p.getTotalLength ? p.getTotalLength() : 40;
      p.setAttribute("stroke-dasharray", L);
      p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], {
        duration: 800,
        delay: 300 + i * 40,
        fill: "both",
      });
    }
  }
  function pvVine(g, shape, dl) {
    var p = el(
        "path",
        { d: shape, fill: "rgba(39,174,96,.15)", stroke: "#27ae60", "stroke-width": 2.6, "stroke-linejoin": "round" },
        g,
      ),
      L = p.getTotalLength ? p.getTotalLength() : 300;
    p.setAttribute("stroke-dasharray", L);
    p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 900, delay: dl, fill: "both" });
  }
  PREVS["greed-black-market"] = {
    cells: two,
    cap: "A",
    cap3: "C",
    toks: {},
    run: function (S) {
      var g = pvG(S),
        c = cardG(g, PV_C.C[0], PV_C.C[1], "#d4ac0d");
      flyArc(c, PV_C.C, PV_C.A, 1400, 300, undefined, 360);
      return 2600;
    },
    cap2: "A Treasure card is quietly bought from a rival.",
  };
  ["nature-forage", "nature-scavenge"].forEach(function (id) {
    var n = id === "nature-forage" ? 2 : 1;
    PREVS[id] = {
      cells: { A: B, B: B, C: B },
      cap: "A",
      toks: {},
      run: function (S) {
        var g = pvG(S);
        bushG(g, PV_C.B[0], PV_C.B[1], 0, 2600);
        for (var i = 0; i < n; i++) {
          var c = cardG(g, PV_C.B[0], PV_C.B[1], "#27ae60");
          flyArc(c, PV_C.B, [PV_C.B[0] + (i ? 30 : -30), 130], 1200, 500 + i * 260, 30, i ? 380 : -380);
        }
        return 3000;
      },
      cap2:
        n === 2
          ? "A bush rustles, and two Event cards burst out into your hand."
          : "A bush rustles, and an Event card bursts out into your hand.",
    };
  });
  PREVS["sleet-abyssal-aid"] = {
    cells: { A: B },
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S),
        x = 150,
        y = 62;
      riseShip(g, x, y, 0);
      var n = pvTok(S, x, y, "⛵", "", B);
      n.style.transformBox = "fill-box";
      n.style.transformOrigin = "50% 100%";
      n.animate(
        [
          { transform: "translateY(16px) scale(1,.1)", opacity: 0 },
          { transform: "translateY(16px) scale(1,.1)", opacity: 0, offset: 0.3 },
          { transform: "translateY(-3px) scale(.9,1.15)", opacity: 1, offset: 0.75 },
          { transform: "none", opacity: 1 },
        ],
        { duration: 1600, fill: "both" },
      );
      S.tmp.push(n);
      return 3000;
    },
    cap2: "A warship rises from the waves.",
  };
  PREVS["sleet-tsunami"] = {
    cells: { A: B, C: R },
    cap: "A",
    toks: { C: [["👹", ""]] },
    run: function (S) {
      var g = pvG(S);
      waveFx(g, [110, 60], PV_C.C, 200);
      return 2600;
    },
    cap2: "A wave surges from your sea onto enemy land.",
  };
  PREVS["nature-bountiful-harvest"] = {
    cells: { A: B, B: B, C: B },
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      coinFlight(g, PV_C.C, PV_C.A, 4, 0);
      coinFlight(g, PV_C.B, PV_C.A, 4, 300);
      var w = el("text", { x: PV_C.C[0], y: PV_C.C[1], "text-anchor": "middle", style: "font-size:12px" }, g);
      w.textContent = "🌾";
      return 2800;
    },
    cap2: "Gold flows in from every region you hold.",
  };
  PREVS["nature-locust-swarm"] = {
    cells: two,
    cap: "A",
    cap3: "C",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      swarmFx(g, PV_C.A, PV_C.C, 0);
      return 3400;
    },
    cap2: "A buzzing swarm descends on the enemy's regions.",
  };
  PREVS["nature-whirlpool"] = {
    cells: { A: B },
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S),
        t = pvTok(S, 150, 60, "⛵", "", B);
      S.tmp.push(t);
      swirlFx(g, 150, 60, 0);
      return 3000;
    },
    cap2: "Swirling water and mist surround your warships.",
  };
  PREVS["nature-sinkhole"] = {
    cells: { A: B, B: B, C: R },
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S),
        t = pvTok(S, PV_C.B[0], PV_C.B[1], "👹", "", R);
      S.tmp.push(t);
      sinkholeFx(g, PV_C.B[0], PV_C.B[1], 300);
      t.style.transformBox = "fill-box";
      t.style.transformOrigin = "50% 100%";
      t.animate(
        [
          { transform: "none", opacity: 1 },
          { transform: "none", opacity: 1, offset: 0.25 },
          { transform: "translateY(10px) scale(1,.4)", opacity: 0.2 },
        ],
        { duration: 1500, fill: "forwards" },
      );
      return 3200;
    },
    cap2: "When an enemy steps here, the ground gives way beneath them.",
  };
  PREVS["nature-brambles"] = {
    cells: { A: B, B: B, C: R },
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S),
        t = pvTok(S, PV_C.B[0], PV_C.B[1], "👹", "", R);
      S.tmp.push(t);
      pvThorns(g, PV_C.B[0], PV_C.B[1] + 4);
      return 3000;
    },
    cap2: "When an enemy steps here, thorns burst up and the units are Frozen.",
  };
  PREVS["nature-ambush"] = {
    cells: { A: B, B: B, C: R },
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      var e = pvTok(S, PV_C.B[0] + 16, PV_C.B[1] + 6, "👹", "", R);
      S.tmp.push(e);
      bushG(g, PV_C.B[0] - 6, PV_C.B[1], 0, 2600);
      [
        ["🐴", -18],
        ["🧙", -2],
      ].forEach(function (q, i) {
        var n = pvTok(S, PV_C.B[0] + q[1], PV_C.B[1] + 8, q[0], "", B);
        n.style.transformBox = "fill-box";
        n.style.transformOrigin = "center";
        n.animate(
          [
            { transform: "translate(" + (-6 - q[1]) + "px,-8px) scale(.2)", opacity: 0 },
            { transform: "translate(" + (-6 - q[1]) + "px,-8px) scale(.2)", opacity: 0, offset: 0.35 },
            { transform: "translate(0,-10px) scale(1.2)", opacity: 1, offset: 0.7 },
            { transform: "none", opacity: 1 },
          ],
          { duration: 1400, delay: 200 + i * 150, fill: "both" },
        );
        S.tmp.push(n);
      });
      return 3000;
    },
    cap2: "When an enemy arrives, your hidden units burst out of the bushes.",
  };
  PREVS["nature-verdant-growth"] = {
    cells: { A: B, B: B, C: B },
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S),
        s0 = el("text", { x: PV_C.A[0], y: PV_C.A[1] + 4, "text-anchor": "middle", style: "font-size:12px" }, g);
      s0.textContent = "\ud83c\udf31";
      tendril(g, PV_C.A, PV_C.B, 300, 900);
      setTimeout(function () {
        pvVine(g, PV_SH.B, 0);
      }, 1100);
      tendril(g, PV_C.B, PV_C.C, 1300, 900);
      setTimeout(function () {
        pvVine(g, PV_SH.C, 0);
      }, 2100);
      return 4200;
    },
    cap2: "Your next trap spreads, space by space, across the region (only you see it).",
  };
})();

/* Verdant growth: tendrils spreading from the original trap */
function tendril(L, a, b, dl, dur) {
  var dx = b[0] - a[0],
    dy = b[1] - a[1],
    len = Math.hypot(dx, dy) || 1,
    nx = -dy / len,
    ny = dx / len,
    seg = Math.max(4, Math.round(len / 10)),
    d = "M" + a[0].toFixed(1) + " " + a[1].toFixed(1),
    pts = [];
  for (var i = 1; i <= seg; i++) {
    var t = i / seg,
      w = Math.sin(t * Math.PI * 2.2 + len) * 5 * (1 - t * 0.5),
      x = a[0] + dx * t + nx * w,
      y = a[1] + dy * t + ny * w;
    pts.push([x, y]);
    d += " L" + x.toFixed(1) + " " + y.toFixed(1);
  }
  var g = el("g", {}, L),
    sh = el(
      "path",
      {
        d: d,
        fill: "none",
        stroke: "#14401f",
        "stroke-width": 4.2,
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        "stroke-opacity": 0.6,
      },
      g,
    ),
    p = el(
      "path",
      {
        d: d,
        fill: "none",
        stroke: "#2ecc71",
        "stroke-width": 2.4,
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
      },
      g,
    );
  [sh, p].forEach(function (q) {
    var L2 = q.getTotalLength ? q.getTotalLength() : len;
    q.setAttribute("stroke-dasharray", L2);
    q.animate &&
      q.animate([{ strokeDashoffset: L2 }, { strokeDashoffset: 0 }], {
        duration: dur,
        delay: dl,
        easing: "ease-in-out",
        fill: "both",
      });
  });
  pts.forEach(function (q, i) {
    if (i % 2) return;
    var side = (i / 2) % 2 ? 1 : -1,
      ang = (Math.atan2(dy, dx) * 180) / Math.PI + side * 60,
      lf = el(
        "g",
        { transform: "translate(" + q[0].toFixed(1) + " " + q[1].toFixed(1) + ") rotate(" + ang.toFixed(0) + ")" },
        g,
      ),
      li = el("g", {}, lf);
    el(
      "path",
      {
        d: "M0 0 Q3 -2.6 6.5 0 Q3 2.6 0 0 Z",
        fill: i % 4 ? "#58d68d" : "#2ecc71",
        stroke: "#1a7a43",
        "stroke-width": 0.4,
      },
      li,
    );
    li.style.transformBox = "fill-box";
    li.style.transformOrigin = "0% 50%";
    li.animate &&
      li.animate(
        [
          { transform: "scale(0)", opacity: 0 },
          { transform: "scale(1.3)", opacity: 1 },
          { transform: "scale(1)", opacity: 1 },
        ],
        { duration: 300, delay: dl + (dur * (i + 1)) / pts.length, fill: "both" },
      );
  });
  var tip = el("circle", { cx: b[0], cy: b[1], r: 3, fill: "#7dcea0" }, g);
  tip.animate &&
    tip.animate(
      [
        { opacity: 0, r: 0 },
        { opacity: 0, offset: 0.95 },
        { opacity: 1, r: 4 },
      ],
      { duration: dur, delay: dl, fill: "both" },
    );
  return g;
}
function vgSpread(L, at, dl0) {
  if (!at || !at.length) return;
  var done = [at[0]],
    rest = at.slice(1),
    t = dl0 || 0,
    gs = [];
  var root = cells[at[0]];
  if (!root) return;
  var seed = mfx(L, "text", { x: root.p[0], y: root.p[1] + 3, "text-anchor": "middle", style: "font-size:12px" }, "🌱");
  seed.animate &&
    seed.animate(
      [
        { transform: "scale(0)", opacity: 0 },
        { transform: "scale(1.4)", opacity: 1, offset: 0.08 },
        { transform: "scale(1)", opacity: 1, offset: 0.12 },
        { transform: "scale(1)", opacity: 1, offset: 0.9 },
        { opacity: 0 },
      ],
      { duration: 1600 + rest.length * 700 + 1500, delay: t, fill: "both" },
    );
  gs.push(seed);
  t += 300;
  while (rest.length) {
    var best = null,
      bd = 1e9,
      bf = null;
    rest.forEach(function (n) {
      done.forEach(function (m) {
        var d = Math.hypot(cells[n].p[0] - cells[m].p[0], cells[n].p[1] - cells[m].p[1]);
        if (d < bd) {
          bd = d;
          best = n;
          bf = m;
        }
      });
    });
    rest.splice(rest.indexOf(best), 1);
    done.push(best);
    var dur = Math.min(1100, 350 + bd * 7);
    gs.push(tendril(L, cells[bf].p, cells[best].p, t, dur));
    (function (n, d0) {
      setTimeout(function () {
        try {
          vineSpace(L, n, 0);
        } catch (e) {}
      }, d0);
    })(best, t + dur - 100);
    t += Math.max(380, dur * 0.6);
  }
  var tot = t + 2600;
  gs.forEach(function (g) {
    if (g.animate) g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, delay: tot - 600, fill: "forwards" });
  });
  setTimeout(function () {
    gs.forEach(function (g) {
      g.remove();
    });
  }, tot + 50);
}
