/* ===== Card descriptions are shown in full; the longer the text, the smaller the font ===== */
function fitCardText(root) {
  var list = (root || document).querySelectorAll(".hcard .ht");
  for (var i = 0; i < list.length; i++) {
    var e = list[i],
      n = (e.textContent || "").length,
      c = n > 230 ? "tf3" : n > 165 ? "tf2" : n > 105 ? "tf1" : "";
    if (e.dataset.tf === c + n) continue;
    e.dataset.tf = c + n;
    e.classList.remove("tf1", "tf2", "tf3");
    if (c) e.classList.add(c);
  }
}
(function () {
  var pend = 0;
  function later() {
    if (pend) return;
    pend = 1;
    setTimeout(function () {
      pend = 0;
      try {
        fitCardText();
      } catch (e) {}
    }, 0);
  }
  try {
    new MutationObserver(later).observe(document.body, { childList: true, subtree: true });
  } catch (e) {}
  later();
})();
