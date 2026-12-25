/* ===== Only changed tokens (performance pass) =====
   drawTokens used to empty the token layer and draw every token again after each action, and the browser then had to lay all of
   them out again. The same code (with every module that adds to it) now draws into a layer that is not on the page, and only the
   pieces that differ from what is on the map are swapped in. A piece stays when its markup is identical and it was never animated;
   anything with its own click handler that is not a token is always new, and so is everything while hits are being picked,
   because those handlers hold state the markup does not show. If drawing fails the layer is drawn the old way. */
var PTOK = { off: false, busy: false, kept: 0, made: 0, fail: 0 };
/* the direct child of a token layer that holds this element */
function ptTop(e) {
  for (var i = 0; e && i < 8; i++) {
    var p = e.parentNode;
    if (p && (p === tokG || p === PTOK.live)) return e;
    e = p;
  }
  return null;
}
function ptPlain() {
  if (PTOK.off || !G || RSEL || !tokG || !tokG.isConnected) return true;
  return (G.battles || []).some(function (b) {
    return b.pk;
  });
}
/* neighbouring stacks with the same slide (same route, same moment) go into one group that slides as one piece */
function ptGroup(fresh) {
  var run = [],
    K = Array.prototype.slice.call(fresh.childNodes);
  function same(a, b) {
    var x = a.__gl,
      y = b.__gl;
    return x.g.t0 === y.g.t0 && x.g.dur === y.g.dur && x.g.ug === y.g.ug && x.g.r.join() === y.g.r.join();
  }
  function flush() {
    if (run.length > 1) {
      var w = document.createElementNS("http://www.w3.org/2000/svg", "g");
      w.setAttribute("class", "glgrp");
      w.__gl = run[0].__gl;
      fresh.insertBefore(w, run[0]);
      run.forEach(function (e) {
        w.appendChild(e);
        if (e.__ls && !e.hasAttribute("data-tok")) w.__ls = 1;
      });
    }
    run = [];
  }
  K.forEach(function (e) {
    if (!e.__gl || !e.__gl.same || e.__an) return flush();
    if (run.length && !same(run[0], e)) flush();
    run.push(e);
  });
  flush();
}
function ptSwap(live, fresh) {
  var A = Array.prototype.slice.call(live.childNodes),
    B = Array.prototype.slice.call(fresh.childNodes),
    at = {},
    i = 0;
  function key(n) {
    return n.nodeName + "|" + (n.getAttribute ? n.getAttribute("data-tok") || n.getAttribute("class") || "" : "");
  }
  A.forEach(function (a, j) {
    var k = key(a);
    (at[k] = at[k] || []).push(j);
  });
  B.forEach(function (b) {
    var L = at[key(b)],
      hit = -1;
    /* a sliding piece keeps sliding: the same slide on the same markup is not started again */
    if (L && !b.__an && b.__gl)
      for (var z = 0; z < L.length; z++) {
        var s = A[L[z]];
        if (L[z] >= i && s.__gl && !s.__an && s.__gl.g.t0 === b.__gl.g.t0 && s.__gl.g.r.join() === b.__gl.g.r.join() && s.parentNode === live && s.isEqualNode(b)) {
          hit = L[z];
          break;
        }
      }
    else if (L && !b.__an && (!b.__ls || b.hasAttribute("data-tok")))
      for (var q = 0; q < L.length; q++) {
        var a = A[L[q]];
        if (L[q] >= i && !a.__an && a.parentNode === live && a.isEqualNode(b)) {
          hit = L[q];
          break;
        }
      }
    if (hit < 0) {
      live.insertBefore(b, A[i] || null);
      PTOK.made++;
      if (b.__gl) {
        var an = b.__an;
        glideRun(b, b.__gl.g, b.__gl.fr);
        b.__an = an;
      }
      return;
    }
    while (i < hit) {
      if (A[i].parentNode === live) live.removeChild(A[i]);
      i++;
    }
    i++;
    PTOK.kept++;
  });
  for (; i < A.length; i++) if (A[i].parentNode === live) live.removeChild(A[i]);
}
(function () {
  if (typeof Element === "undefined") return;
  var an0 = Element.prototype.animate;
  if (an0)
    Element.prototype.animate = function () {
      var t = ptTop(this);
      if (t) t.__an = 1;
      return an0.apply(this, arguments);
    };
  var d0 = drawTokens;
  drawTokens = function () {
    if (PTOK.busy) return d0.apply(this, arguments);
    if (ptPlain()) return d0.apply(this, arguments);
    /* slides and their trails are started first, while the layer is on the page: trails are put just under it */
    try {
      if (!reduceMo()) startGlides();
    } catch (e) {}
    var live = tokG,
      fresh = live.cloneNode(false),
      add0 = Element.prototype.addEventListener,
      own = Object.prototype.hasOwnProperty.call(Element.prototype, "addEventListener"),
      r,
      ok = false;
    PTOK.busy = true;
    PTOK.live = live;
    tokG = fresh;
    Element.prototype.addEventListener = function () {
      var t = ptTop(this);
      if (t) t.__ls = 1;
      return add0.apply(this, arguments);
    };
    try {
      r = d0.apply(this, arguments);
      ok = true;
    } catch (e) {
      PTOK.fail++;
    } finally {
      if (own) Element.prototype.addEventListener = add0;
      else delete Element.prototype.addEventListener;
      tokG = live;
      PTOK.busy = false;
      PTOK.live = null;
    }
    if (!ok) return d0.apply(this, arguments);
    ptGroup(fresh);
    ptSwap(live, fresh);
    /* the effect layer under the units, if a module made it during this draw */
    var fxl = document.getElementById("pfx");
    if (fxl && fxl.parentNode === live.parentNode && fxl.nextSibling !== live) live.parentNode.insertBefore(fxl, live);
    return r;
  };
})();
window.RealmPerfTokens = PTOK;
