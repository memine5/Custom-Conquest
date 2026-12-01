/* ===== boarding confirmation ===== */
function boardChoice(n, ship, cnt, cb) {
  var ov = document.getElementById("achoice");
  if (ov) ov.parentNode.removeChild(ov);
  ov = document.createElement("div");
  ov.id = "achoice";
  ov.setAttribute("role", "dialog");
  ov.setAttribute("aria-modal", "true");
  ov.setAttribute("aria-labelledby", "achoice-t");
  var ships = G.units.filter(function (t) {
      return t.at === n && t.owner === acting && !t.on && !t.dead && kw(t, "transportation");
    }),
    nm = ships.length > 1 ? "ships" : (def(ship.def) || {}).name || "transport",
    fc = seatsAt(n, acting),
    going = Math.min(cnt, fc);
  var bx = mk("div", null, "acbox");
  bx.appendChild(mk("h3", "Board the " + nm + "?"));
  bx.firstChild.id = "achoice-t";
  bx.appendChild(
    mk(
      "p",
      going +
        " unit" +
        (going === 1 ? "" : "s") +
        " will climb aboard your " +
        nm +
        " at " +
        cells[n].name +
        " (" +
        fc +
        (fc === 1 ? " seat" : " seats") +
        " free" +
        (ships.length > 1 ? " in total" : "") +
        ")." +
        (cnt > going ? " The other " + (cnt - going) + " will stay behind." : "") +
        " They sail wherever it goes and can step off onto any coast next to it.",
      "hint",
    ),
  );
  var row = mk("div", null, "row"),
    close = function () {
      if (ov.parentNode) ov.parentNode.removeChild(ov);
      document.removeEventListener("keydown", esc);
    },
    esc = function (e) {
      if (e.key === "Escape") {
        close();
        render();
      }
    };
  var b1 = mk("button", "⛵ Board", "pri");
  b1.type = "button";
  b1.addEventListener("click", function () {
    close();
    cb();
  });
  var b3 = mk("button", "Cancel");
  b3.type = "button";
  b3.addEventListener("click", function () {
    close();
    render();
  });
  row.appendChild(b1);
  row.appendChild(b3);
  bx.appendChild(row);
  ov.appendChild(bx);
  ov.addEventListener("click", function (e) {
    if (e.target === ov) {
      close();
      render();
    }
  });
  document.body.appendChild(ov);
  document.addEventListener("keydown", esc);
  try {
    b1.focus();
  } catch (e) {}
}
(function () {
  var m0 = moveTo;
  moveTo = function (n) {
    if (arguments.length < 2 && G && cells[n] && cells[n].sea) {
      var sl = G.units.filter(function (u) {
        return moveSel[u.id] && !u.dead && u.owner === acting;
      });
      var mv = sl.filter(function (u) {
        return !(u.on && moveSel[u.on]);
      });
      if (
        mv.length &&
        !mv.some(function (u) {
          return u.on || isSeaU(u);
        }) &&
        !mv.every(function (u) {
          return kw(u, "flying");
        })
      ) {
        var ship = seatsAt(n, acting) > 0 ? G.units.find(function (t) {
          return t.at === n && t.owner === acting && !t.on && !t.dead && kw(t, "transportation") && freeCap(t) > 0;
        }) : null;
        if (ship) {
          var keep = {};
          Object.keys(moveSel).forEach(function (k) {
            keep[k] = moveSel[k];
          });
          boardChoice(n, ship, mv.length, function () {
            moveSel = keep;
            m0(n, 0);
          });
          return;
        }
      }
    }
    return m0.apply(this, arguments);
  };
})();
