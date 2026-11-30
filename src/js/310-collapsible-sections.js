/* ===== Collapsible sections unroll like a scroll ===== */
document.addEventListener(
  "click",
  function (e) {
    var sm = e.target && e.target.closest ? e.target.closest("summary") : null;
    if (!sm) return;
    var d = sm.parentNode;
    if (!d || d.tagName !== "DETAILS" || !d.animate || reduceMo()) return;
    var ctl = e.target.closest("button,a,input,select,label");
    if (ctl && ctl !== sm && sm.contains(ctl)) return;
    e.preventDefault();
    if (d.__an) {
      d.__an.cancel();
      d.__an = null;
    }
    var h0 = d.getBoundingClientRect().height,
      opening = !d.open;
    d.open = opening;
    var h1 = d.getBoundingClientRect().height;
    if (!opening) d.open = true;
    var dur = Math.min(520, 220 + Math.abs(h1 - h0) * 0.7);
    d.style.overflow = "hidden";
    d.classList.add(opening ? "unroll" : "reroll");
    var a = d.animate([{ height: h0 + "px" }, { height: h1 + "px" }], {
      duration: dur,
      easing: opening ? "cubic-bezier(.25,.8,.25,1)" : "cubic-bezier(.5,0,.75,.4)",
    });
    d.__an = a;
    if (opening) {
      Array.prototype.forEach.call(d.children, function (ch) {
        if (ch === sm || !ch.animate) return;
        ch.animate(
          [
            { opacity: 0, transform: "translateY(-8px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: dur * 0.9, delay: dur * 0.15, easing: "ease-out", fill: "backwards" },
        );
      });
    }
    a.onfinish = function () {
      d.__an = null;
      d.style.overflow = "";
      d.classList.remove("unroll", "reroll");
      if (!opening) d.open = false;
    };
    a.oncancel = function () {
      d.style.overflow = "";
      d.classList.remove("unroll", "reroll");
    };
  },
  true,
);
