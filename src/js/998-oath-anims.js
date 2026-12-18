/* ===== Oath animations (request HN): draw = the card floats down a beam of light, discard = the card unravels into a ribbon of Faith ===== */
var OATHKF = [
  { opacity: 0, transform: "translateY(-120%) scale(.8)", filter: "brightness(1.6)" },
  { opacity: 0, transform: "translateY(-120%) scale(.8)", filter: "brightness(1.6)", offset: 0.12 },
  { opacity: 1, transform: "translateY(-70%) scale(.88)", filter: "brightness(1.5)", offset: 0.3 },
  { opacity: 1, transform: "translateY(-8%) scale(.98)", filter: "brightness(1.25)", offset: 0.8 },
  { opacity: 1, transform: "none", filter: "none" },
];
/* draw: a pale gold beam falls from above, motes sink down it, and the card floats down along it */
function oathDrawFx(L, W, H, dur) {
  var bw = W * 0.7,
    bx = (W - bw) / 2,
    beam = dfxEl(L, "dcoa", "left:" + bx.toFixed(0) + "px;top:" + (-H * 0.9).toFixed(0) + "px;width:" + bw.toFixed(0) + "px;height:" + (H * 1.9).toFixed(0) + "px;background:linear-gradient(180deg,rgba(243,220,138,0),rgba(243,220,138,.55) 45%,rgba(243,220,138,.18));filter:blur(3px)");
  beam.animate(
    [
      { opacity: 0 },
      { opacity: 1, offset: 0.18 },
      { opacity: 1, offset: 0.72 },
      { opacity: 0 },
    ],
    { duration: dur, easing: "ease-out", fill: "both" },
  );
  for (var i = 0; i < 9; i++) {
    var x = bx + bw * rnd(0.1, 0.9),
      d = dfxEl(L, "dcoa", "left:" + x.toFixed(0) + "px;top:" + (-H * 0.3).toFixed(0) + "px;width:4px;height:4px;border-radius:50%;background:#fff6cf;box-shadow:0 0 6px #f3dc8a");
    d.animate(
      [
        { opacity: 0, transform: "translateY(0)" },
        { opacity: 1, transform: "translateY(" + (H * 0.3).toFixed(0) + "px)", offset: 0.25 },
        { opacity: 0, transform: "translateY(" + (H * 1.3).toFixed(0) + "px)" },
      ],
      { duration: dur * 0.7, delay: dur * (0.05 + i * 0.07), easing: "ease-in", fill: "both" },
    );
  }
}
/* discard: the card brightens and unravels into a ribbon of gold dots that streams to the Faith bar (without a bar it rises and fades) */
function oathDisc(c, L, W, H, A, E) {
  var T = 1500,
    cx = W * 0.5,
    cy = H * 0.5,
    bar = document.querySelector("#oathbar"),
    tx = 0,
    ty = -110,
    lb = L.getBoundingClientRect(),
    hit = false;
  if (bar) {
    var br = bar.getBoundingClientRect();
    if (br.width > 0 && br.height > 0) {
      tx = br.left + br.width * 0.5 - lb.left - cx;
      ty = br.top + br.height * 0.5 - lb.top - cy;
      hit = true;
    }
  }
  A(
    c,
    [
      { opacity: 1, filter: "none", transform: "none" },
      { opacity: 1, filter: "brightness(1.5) saturate(1.3)", transform: "scale(1.02)", offset: 0.15 },
      { opacity: 0.6, filter: "brightness(2.2)", transform: "scale(.7,.9)", offset: 0.4 },
      { opacity: 0, filter: "brightness(3)", transform: "scale(.2,.8)" },
    ],
    { duration: T * 0.55, easing: "ease-in", fill: "both" },
  );
  var n = 9;
  for (var i = 0; i < n; i++) {
    var sx = (i / (n - 1) - 0.5) * W * 0.7,
      sy = rnd(-H * 0.2, H * 0.2),
      sw = (i % 2 ? 1 : -1) * rnd(20, 50),
      d = E("dcoa", "left:" + (cx - 4).toFixed(0) + "px;top:" + (cy - 4).toFixed(0) + "px;width:8px;height:8px;border-radius:50%;background:radial-gradient(circle,#fff6cf,#f3dc8a 60%,rgba(243,220,138,0));box-shadow:0 0 8px #f3dc8a;z-index:11");
    A(
      d,
      [
        { transform: "translate(" + sx.toFixed(0) + "px," + sy.toFixed(0) + "px) scale(.8)", opacity: 0 },
        { transform: "translate(" + sx.toFixed(0) + "px," + sy.toFixed(0) + "px) scale(1)", opacity: 1, offset: 0.2 },
        { transform: "translate(" + (tx * 0.5 + sw).toFixed(0) + "px," + (ty * 0.4 - 30).toFixed(0) + "px) scale(1.1)", opacity: 1, offset: 0.6 },
        { transform: "translate(" + tx.toFixed(0) + "px," + ty.toFixed(0) + "px) scale(.6)", opacity: hit ? 1 : 0, offset: 0.9 },
        { transform: "translate(" + tx.toFixed(0) + "px," + ty.toFixed(0) + "px) scale(.2)", opacity: 0 },
      ],
      { duration: T * 0.8, delay: T * 0.08 + i * 55, easing: "ease-in-out", fill: "both" },
    );
  }
  if (hit) {
    var ax = cx + tx,
      ay = cy + ty,
      ring = E("dcoa", "left:" + (ax - 14).toFixed(0) + "px;top:" + (ay - 14).toFixed(0) + "px;width:28px;height:28px;border-radius:50%;border:2px solid #f3dc8a;box-shadow:0 0 10px #f3dc8a;z-index:12");
    A(
      ring,
      [
        { opacity: 0, transform: "scale(.2)" },
        { opacity: 0, transform: "scale(.2)", offset: 0.8 },
        { opacity: 1, transform: "scale(.6)", offset: 0.85 },
        { opacity: 0, transform: "scale(1.8)" },
      ],
      { duration: T, easing: "ease-out" },
    );
    setTimeout(function () {
      var b = document.querySelector("#oathbar");
      if (b && b.animate)
        b.animate(
          [
            { boxShadow: "0 0 0 0 rgba(243,220,138,0)", filter: "none" },
            { boxShadow: "0 0 12px 4px rgba(243,220,138,.9)", filter: "brightness(1.5)", offset: 0.3 },
            { boxShadow: "0 0 0 0 rgba(243,220,138,0)", filter: "none" },
          ],
          { duration: 600, easing: "ease-out" },
        );
    }, T * 0.85);
  }
  return T;
}
window.RealmOathFx = { oathDrawFx: oathDrawFx, oathDisc: oathDisc, OATHKF: OATHKF };
