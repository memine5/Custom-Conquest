/* ===== What the drawings of the cards need when they run in the game (the page docs/card-art.html has card-kit.js and the map kit instead) =====
   MAPS = helpers of the map kit, OWN = {deck: its colour}, both handed over by 998-deck-cards.js. */
var CGN = 0, CK = 2.147, CMAP = { cells: [] }, CARDS = {};
Object.keys(OWN).forEach(function (d) { CARDS[d] = { n: d, own: OWN[d], foe: "#d8574d", list: [] }; });
if (!CARDS.treasure) CARDS.treasure = { n: "Treasure", own: "#c98a2b", list: [] };
CARDS.treasure.b = 1;
var mapMix = MAPS.mapMix, boxDraw = MAPS.boxDraw, STONE = MAPS.STONE, IT = MAPS.IT, MS = MAPS.MS, towerDraw = MAPS.towerDraw, MAPINK = MAPS.MAPINK, MP = MAPS.MP, wayCurve = MAPS.wayCurve, wayPaint = MAPS.wayPaint, mapEdges = MAPS.mapEdges, ML = MAPS.ML, domePaint = MAPS.domePaint, coverPaint = MAPS.coverPaint, mapRnd = MAPS.mapRnd, wayLine = MAPS.wayLine, limbDraw = MAPS.limbDraw, limbCurve = MAPS.limbCurve, GROUND = MAPS.GROUND, SCEN = MAPS.SCEN, STARK = MAPS.STARK, starBall = MAPS.starBall;
/* In the game a scene of a card gets its spaces from 998-card-scenes.js: CMAP = {cells: by the number of the space on the sample map, what stands there on the
   real one (mirrored when the scene is), more: {sample space: [real spaces that are filled together with it]}, w: moves a point next to a real unit, z, id} */
function cp(n, x, y) { var p = CMAP.cells[n].p, X = (p[0] + (x || 0)) * CK, Y = (p[1] + 9 + (y || 0)) * CK; return CMAP.w ? CMAP.w(X, Y) : [X, Y]; }
function cpoly(c, d) { (d.match(/-?[\d.]+/g) || []).map(Number).forEach(function (v, i, a) { if (i % 2) return; i ? c.lineTo(v * CK, a[i + 1] * CK) : c.moveTo(v * CK, a[1] * CK); }); c.closePath(); }
function cpath(c, L) { c.beginPath(); L.forEach(function (n) { cpoly(c, CMAP.cells[n].d); ((CMAP.more || {})[n] || []).forEach(function (q) { cpoly(c, q.d); }); }); }
