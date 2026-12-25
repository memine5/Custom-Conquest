/* ===== Reduce motion (Request IL) =====
   The Settings tick box. Scripted effects already ask reduceMo() (150); the stylesheet's own prefers-reduced-motion
   rules are switched here: "reduce" blocks apply always and "no-preference" blocks never while the box is ticked. */
var RMRULES = null;
function rmFind() {
  var out = [];
  function walk(list) {
    Array.prototype.forEach.call(list || [], function (r) {
      var q = r.media && r.media.mediaText;
      if (q && q.indexOf("prefers-reduced-motion") >= 0) out.push({ r: r, q: q, off: q.indexOf("no-preference") >= 0 });
      else if (r.cssRules) walk(r.cssRules);
    });
  }
  Array.prototype.forEach.call(document.styleSheets, function (s) {
    try {
      walk(s.cssRules);
    } catch (e) {}
  });
  return out;
}
function rmApply() {
  var on = !!SETST.reduce;
  RMRULES = RMRULES || rmFind();
  RMRULES.forEach(function (x) {
    try {
      x.r.media.mediaText = on ? (x.off ? "not all" : "all") : x.q;
    } catch (e) {}
  });
  if (document.body) document.body.classList.toggle("reducemo", on);
}
try {
  if (SETST.reduce) rmApply();
} catch (e) {}
window.RealmReduce = {
  apply: rmApply,
  rules: function () {
    return (RMRULES = RMRULES || rmFind());
  },
  reduceMo: function () {
    return reduceMo();
  },
};
