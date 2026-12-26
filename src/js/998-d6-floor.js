/* ===== -1 effects never make a d6 roll worse (Request JG) =====
   A hit needs a 6, so a d6 with -1 could never hit. Every wrapper of rollSet keeps adding its +1 and -1 to x.v; at the very
   end a d6 roll whose total is below the die goes back to what the die shows. So a -1 can cancel a +1, but nothing more.
   KEEP AFTER every other module that wraps rollSet. x.nil = this roll can't hit at all (a Pact Bane), it stays that way. */
function d6v(faces, r, v) {
  return faces === 6 && v < r ? r : v;
}
(function () {
  var r0 = rollSet;
  rollSet = function () {
    var out = r0.apply(this, arguments);
    for (var i = 0; i < out.length; i++) {
      var x = out[i];
      if (x.fc === 6 && x.v < x.r && !x.nil) {
        x.v = x.r;
        x.hit = x.v >= RULES.hit;
      }
    }
    return out;
  };
})();
window.RealmD6 = {
  roll: function (b, us) {
    return rollSet(b, us);
  },
};
