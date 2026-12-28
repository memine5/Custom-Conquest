/* ===== Dungeon and boss rewards show up with their popup (Requests DO, EJ) =====
   The game pays a dungeon reward the moment its last guardian falls, but players see it arrive when the reward text plays
   after the fight: until then the gold and artifact numbers on screen stay at their old values, and the "Artifact found!"
   popup waits for the text too. G.dfx entries carry the paid gold (g) and artifacts (a). Request EJ: the cards a reward gave (c: Event
   ids e, Treasure ids t, e.g. the Milestone card), the Trophy cards that changed hands (tp.pw = boss name -> previous holder, tp.tf = the
   steal pop-up id before it) and the choice bars it opened (bb) wait the same way: the render wrapper shows the hand, the Trophy
   holders and the bars as they were until the reward text plays. */
var DFXREL = {},
  DFXNOW = 0;
function dfxInQ(s) {
  return (
    DFXNOW === s ||
    AQ.some(function (q) {
      return q.anim && q.anim.dfx && q.anim.dfx.s === s;
    })
  );
}
/* what a reward gave: hand sizes before (mark) and the new cards after (get); Trophy holders before and what changed hands */
function dfxCardMark(k) {
  var m = { k: k, e: 0, t: 0 };
  try {
    if (!G.noCards) m.e = ensureCards().hand[k].length;
    m.t = ensureTr().hand[k].length;
  } catch (e) {}
  return m;
}
function dfxCardGet(m) {
  var c = { e: [], t: [] };
  try {
    if (!G.noCards) c.e = ensureCards().hand[m.k].slice(m.e);
    c.t = ensureTr().hand[m.k].slice(m.t);
  } catch (e) {}
  return c;
}
function dfxTrophyMark() {
  var bs = G && G.bs;
  return { pw: bs && bs.pw ? Object.assign({}, bs.pw) : {}, tfn: (bs && bs.tfn) || 0 };
}
function dfxTrophyGet(m) {
  /* no bosses in this game: no Trophy cards either */
  var bs = G.bs || {},
    out = { pw: {}, tf: m.tfn };
  /* 0 = nobody held it (a missing key would not survive the trip to a guest) */
  Object.keys(bs.pw || {})
    .concat(Object.keys(m.pw))
    .forEach(function (nm) {
      if ((bs.pw || {})[nm] !== m.pw[nm]) out.pw[nm] = m.pw[nm] || 0;
    });
  return out;
}
/* a fight is still being played: the arena is open, an attack is animating or battle animations are queued */
function arBusy() {
  return !!(typeof ARN !== "undefined" && ARN) || ABUSY || AQ.length > 0;
}
/* does this entry carry anything the screen has to hold back */
function dfxAny(x) {
  return !!(x.g || x.a || x.bb || (x.c && (x.c.e.length || x.c.t.length)) || (x.tp && Object.keys(x.tp.pw).length));
}
/* the screen shows the hand, the Trophy holders, the steal pop-ups and the choice bars as they were before the rewards in `held`;
   returns the undo */
function dfxHideExtras(held) {
  var undo = [];
  held.forEach(function (x) {
    try {
      if (x.c && !G.noCards) {
        var H = ensureCards().hand[x.k];
        (x.c.e || []).forEach(function (id) {
          var i = H.lastIndexOf(id);
          if (i >= 0) {
            H.splice(i, 1);
            undo.push(function () {
              H.splice(i, 0, id);
            });
          }
        });
      }
      if (x.c) {
        var T = ensureTr().hand[x.k];
        (x.c.t || []).forEach(function (id) {
          var i = T.lastIndexOf(id);
          if (i >= 0) {
            T.splice(i, 1);
            undo.push(function () {
              T.splice(i, 0, id);
            });
          }
        });
      }
      if (x.tp && G.bs) {
        var pw = G.bs.pw,
          tf = G.bs.tf;
        Object.keys(x.tp.pw).forEach(function (nm) {
          var cur = pw[nm],
            prev = x.tp.pw[nm];
          if (!prev) delete pw[nm];
          else pw[nm] = prev;
          undo.push(function () {
            if (cur === undefined) delete pw[nm];
            else pw[nm] = cur;
          });
        });
        if (tf && tf.length) {
          G.bs.tf = tf.filter(function (e) {
            return e.id <= x.tp.tf;
          });
          undo.push(function () {
            G.bs.tf = tf;
          });
        }
      }
      if (x.tp || x.bb) {
        var C = ensureCards(),
          ch = C.chc && C.chc[x.k];
        if (ch && /^(trophy|bbtarget)$/.test(ch.kind)) {
          C.chc[x.k] = null;
          undo.push(function () {
            C.chc[x.k] = ch;
          });
        }
      }
    } catch (e) {}
  });
  return undo.reverse();
}
/* entries whose reward the screen has not shown yet */
function dfxHeld() {
  if (!G || !G.dfx || UI.screen !== "game" || sbFree()) return [];
  return G.dfx.filter(function (x) {
    return dfxAny(x) && !DFXREL[x.s] && ((DFXSEEN >= 0 && x.s > DFXSEEN) || dfxInQ(x.s));
  });
}
(function () {
  var r0 = render;
  render = function () {
    var held = [],
      saved = [],
      undo = [];
    try {
      held = dfxHeld();
      held.forEach(function (x) {
        saved.push([x.k, G.gold[x.k], G.art ? G.art[x.k] : 0]);
      });
      held.forEach(function (x) {
        G.gold[x.k] -= x.g || 0;
        if (G.art) G.art[x.k] -= x.a || 0;
      });
      undo = dfxHideExtras(held);
    } catch (e) {
      held = [];
    }
    try {
      return r0.apply(this, arguments);
    } finally {
      try {
        /* put the real numbers, cards and Trophy holders back */
        undo.forEach(function (f) {
          f();
        });
        saved.forEach(function (v) {
          G.gold[v[0]] = v[1];
          if (G.art) G.art[v[0]] = v[2];
        });
        /* a reward that will never be played (hidden by fog, first look) is released now */
        var rel = false;
        (G.dfx || []).forEach(function (x) {
          if (!DFXREL[x.s] && dfxAny(x) && DFXSEEN >= 0 && x.s <= DFXSEEN && !dfxInQ(x.s)) {
            DFXREL[x.s] = true;
            rel = true;
          }
        });
        if (rel && held.length) setTimeout(render, 0);
      } catch (e) {}
    }
  };
  /* the reward text plays: release the numbers, then show the popup (this wrapper sits outside the arena one in 905,
     so it sees the text whichever way it is played) */
  var df0 = dfxShow;
  dfxShow = function (x, cb) {
    try {
      dfxPlayed(x);
    } catch (e) {}
    return df0.apply(this, arguments);
  };
})();
/* guests only get the cards of their own rewards (other hands stay private) */
(function () {
  var sn = snapshot;
  snapshot = function (k) {
    var o = sn.apply(this, arguments);
    try {
      var g = o && o.G;
      if (g && g !== G && g.dfx)
        g.dfx.forEach(function (x) {
          if (x.c && x.k !== k) x.c = { e: [], t: [] };
        });
    } catch (e) {}
    return o;
  };
})();
function dfxPlayed(x) {
  DFXNOW = x.s;
  DFXREL[x.s] = true;
  setTimeout(function () {
    if (DFXNOW === x.s) DFXNOW = 0;
  }, 100);
  render();
  if (G && !G.sandbox && UI.screen === "game" && x.k === logViewer() && /artifact/.test(x.tx || "")) artPopup();
}
window.RealmRewardHold = { held: function () { return dfxHeld(); }, played: function (x) { return dfxPlayed(x); }, busy: function () { return arBusy(); }, mark: dfxCardMark, get: dfxCardGet };
