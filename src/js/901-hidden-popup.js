/* ===== Hidden-reason popup: a short text popup (like the artifact one) when a secret reason stops something ===== */
var HIDTXT = {
  watched: ["👁️", "You feel something is watching you.", "Something unseen stops your move."],
  strange: ["🤨", "Your allies are giving you strange looks.", "Something is wrong. Your units can’t move yet."],
};
function hidPopup(kind) {
  var t = HIDTXT[kind],
    w = document.querySelector(".mapwrap");
  if (!t || !w) return;
  var old = document.getElementById("hidpop");
  if (old) old.remove();
  var p = document.createElement("div");
  p.id = "hidpop";
  p.setAttribute("role", "status");
  p.appendChild(mk("div", t[0], "apic"));
  p.appendChild(mk("b", t[1]));
  p.appendChild(mk("small", t[2]));
  p.addEventListener("click", function () {
    p.remove();
  });
  w.appendChild(p);
  setTimeout(
    function () {
      if (!p.parentNode) return;
      p.classList.add("out");
      setTimeout(function () {
        p.remove();
      }, 500);
    },
    reduceMo() ? 2600 : 3200,
  );
}
