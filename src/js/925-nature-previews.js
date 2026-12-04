/* ===== Codex previews for the new Nature cards: Hunted and Strangling Vines ===== */
(function () {
  var B = PV_BLUE,
    R = PV_RED,
    A = PV_C.A,
    Bc = PV_C.B,
    C = PV_C.C;
  function hit(g, p, dl) {
    var h = el("text", { x: p[0], y: p[1] - 8, "text-anchor": "middle", style: "font-size:11px" }, g);
    h.textContent = "💥";
    h.style.transformBox = "fill-box";
    h.style.transformOrigin = "center";
    h.animate([{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, transform: "scale(1.2)", offset: 0.4 }, { opacity: 0, transform: "scale(1)" }], { duration: 800, delay: dl, fill: "both" });
  }
  function vine(g, x, y, dl, flip) {
    var s = flip ? -1 : 1,
      v = el("path", { d: "M" + x + " " + (y + 16) + " q" + 8 * s + " -8 0 -14 q" + -8 * s + " -7 3 -14 q" + 6 * s + " -5 0 -10", fill: "none", stroke: "#2f8a4a", "stroke-width": 3, "stroke-linecap": "round", opacity: 0 }, g);
    v.animate([{ opacity: 0, transform: "scaleY(.1)" }, { opacity: 1, transform: "scaleY(1)", offset: 0.5 }, { opacity: 1, transform: "scaleY(1)" }], { duration: 1200, delay: dl, fill: "both" });
    v.style.transformBox = "fill-box";
    v.style.transformOrigin = "50% 100%";
    var l = el("ellipse", { cx: x + 4 * s, cy: y - 2, rx: 3.4, ry: 1.8, fill: "#4fc06c", opacity: 0 }, g);
    l.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: dl + 700, fill: "both" });
    return v;
  }
  PREVS["nature-hunted"] = {
    cells: { A: B, B: B, C: B },
    cap: "A",
    toks: { A: [["⚔️", "3×"]] },
    run: function (S) {
      var g = pvG(S),
        t = S.tok.A[0];
      pvMove(S, t, [A[0], A[1] + 4], [Bc[0] - 8, Bc[1] + 4], 800, 300);
      var m = el("text", { x: Bc[0] - 8, y: Bc[1] - 14, "text-anchor": "middle", style: "font-size:13px" }, g);
      m.textContent = "🎯";
      m.style.transformBox = "fill-box";
      m.style.transformOrigin = "center";
      m.animate([{ opacity: 0, transform: "scale(.2)" }, { opacity: 0, transform: "scale(.2)", offset: 0.35 }, { opacity: 1, transform: "scale(1.2)", offset: 0.5 }, { opacity: 1, transform: "scale(1)" }], { duration: 1800, fill: "both" });
      var gd = pvTok(S, C[0] + 14, C[1] + 6, "🐉", "", "#2f8a4a");
      S.tmp.push(gd);
      gd.animate([{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1, offset: 0.6 }, { opacity: 1, transform: "translateX(" + (Bc[0] + 8 - C[0] - 14) + "px)" }], { duration: 2800, fill: "both", easing: "ease-in-out" });
      hit(g, [Bc[0] - 8, Bc[1] + 4], 2400);
      return 3600;
    },
    cap2: "The trapped group is marked, and a dungeon guardian hunts it down at the start of the next Move phase.",
  };
  PREVS["nature-strangling-vines"] = {
    cells: { A: B, B: R, C: R },
    cap: "A",
    toks: { B: [["👹", "2×"]] },
    run: function (S) {
      var g = pvG(S);
      vine(g, Bc[0] - 16, Bc[1] + 18, 100, 0);
      vine(g, Bc[0] + 14, Bc[1] + 18, 300, 1);
      vine(g, Bc[0], Bc[1] + 20, 500, 0);
      hit(g, [Bc[0], Bc[1] + 4], 1500);
      return 3200;
    },
    cap2: "Vines burst out of the ground and strangle a space you control: 1 hit.",
  };
})();
window.RealmNatureFx2 = { PREVS: PREVS, pvTok: pvTok };
