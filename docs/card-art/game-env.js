/* ===== What the drawings of the cards need when they run in the game (the page docs/card-art.html has card-kit.js and the map kit instead) =====
   MAPS = helpers of the map kit, OWN = {deck: its colour}, both handed over by 998-deck-cards.js. */
var CGN = 0, CK = 2.147, CMAP = { cells: [] }, CARDS = {};
Object.keys(OWN).forEach(function (d) { CARDS[d] = { n: d, own: OWN[d], foe: "#d8574d", list: [] }; });
if (!CARDS.treasure) CARDS.treasure = { n: "Treasure", own: "#c98a2b", list: [] };
CARDS.treasure.b = 1;
var mapMix = MAPS.mapMix, boxDraw = MAPS.boxDraw, STONE = MAPS.STONE, IT = MAPS.IT, MS = MAPS.MS, towerDraw = MAPS.towerDraw, MAPINK = MAPS.MAPINK, MP = MAPS.MP, wayCurve = MAPS.wayCurve, wayPaint = MAPS.wayPaint, mapEdges = MAPS.mapEdges, ML = MAPS.ML, domePaint = MAPS.domePaint, GROUND = MAPS.GROUND, SCEN = MAPS.SCEN, STARK = MAPS.STARK, starBall = MAPS.starBall;
function cp(n, x, y) { var p = CMAP.cells[n].p; return [(p[0] + (x || 0)) * CK, (p[1] + 9 + (y || 0)) * CK]; }
function cpath(c, L) { c.beginPath(); L.forEach(function (n) { (CMAP.cells[n].d.match(/-?[\d.]+/g) || []).map(Number).forEach(function (v, i, a) { if (i % 2) return; i ? c.lineTo(v * CK, a[i + 1] * CK) : c.moveTo(v * CK, a[1] * CK); }); c.closePath(); }); }
function mix2(a, b, u) { return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }
