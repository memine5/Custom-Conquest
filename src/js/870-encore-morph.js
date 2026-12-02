/* ===== Encore in your hand turns into a copy of the last card you played =====
   Mirror sheen + a puff of smoke each time the copied card changes. Playing it still plays Encore, which repeats it. */
var ENCSEEN = {};
function encoreMorph() {
  var H = document.getElementById("handbar");
  if (!H || H.hidden || !G) return;
  var k = logViewer(),
    last = (G.ilLast && G.ilLast[k]) || "",
    changed = ENCSEEN[k] !== undefined && ENCSEEN[k] !== last;
  ENCSEEN[k] = last;
  var lc = last && cardById(last);
  if (!lc) return;
  Array.prototype.forEach.call(H.querySelectorAll('.hcard[data-card="illusion-encore"]'), function (d) {
    if (d.dataset.enc === last) return;
    d.dataset.enc = last;
    var dd = deckById(lc.deck);
    d.classList.add("encmorph");
    if (dd && dd.color) d.style.setProperty("--dc", dd.color);
    var b = d.querySelector("b"),
      ph = d.querySelector(".hph"),
      tx = d.querySelector(".ht");
    if (b) b.textContent = lc.name;
    if (ph) ph.textContent = (lc.phase || "Any") + " phase" + (dd ? " · " + dd.name : "");
    if (tx) tx.textContent = cardBlurb(last, lc.text || "");
    var sr = d.querySelector(".seals");
    if (sr) sr.remove();
    var row = sealRow(last, "h");
    if (row && tx) d.insertBefore(row, tx);
    var tag = document.createElement("span");
    tag.className = "enctag";
    tag.textContent = "🪞 Encore";
    d.appendChild(tag);
    d.title = "Encore: plays " + lc.name + " again";
    var mir = document.createElement("i");
    mir.className = "encmirror";
    d.appendChild(mir);
    if (changed && !reduceMo()) {
      var sh = document.createElement("i");
      sh.className = "encsheen";
      d.appendChild(sh);
      for (var i = 0; i < 6; i++) {
        var pf = document.createElement("i");
        pf.className = "encpuff";
        pf.style.left = 10 + Math.random() * 80 + "%";
        pf.style.top = 15 + Math.random() * 70 + "%";
        pf.style.animationDelay = i * 60 + "ms";
        d.appendChild(pf);
      }
      setTimeout(function () {
        Array.prototype.forEach.call(d.querySelectorAll(".encsheen,.encpuff"), function (e) {
          e.remove();
        });
      }, 1500);
    }
  });
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      encoreMorph();
    } catch (e) {}
    return r;
  };
})();
