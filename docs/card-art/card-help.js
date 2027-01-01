/* ===== Small helpers of all card scenes, for the review page and the game ===== */
AZ.c = 0.773; AZ.t = 0.6;
/* a canvas of its own for a picture that is painted once per scene (B = the part of the map it shows); CMAP.z = points per unit in the game */
function coff(C, c) { var z = CMAP.z || c.canvas.width / C.B[2], cv = document.createElement("canvas"), x = cv.getContext("2d"); cv.width = Math.ceil(C.B[2] * z); cv.height = Math.ceil(C.B[3] * z); x.setTransform(z * CK, 0, 0, z * CK, -C.B[0] * z, -C.B[1] * z); x.lineCap = x.lineJoin = "round"; return x; }
function coffk(C, c) { return (CMAP.z ? CMAP.z.toFixed(3) : c.canvas.width) + "|" + C.B[2]; }
function mix2(a, b, u) { return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }
/* where the face of a figure is, in figure units, and how big it is */
var CFACE = { foot: [8, -19, 1], fighter: [-3, -34, 0.95, "k-rider"], wizard: [3, -19, 0.95], priest: [2, -22, 1], rogue: [0, -23, 1], monster: [2, -21, 1.3], general: [0, -21, 1] };
function cface(F, z, id) { var q = CFACE[id]; return abp(F, z, q[3] || "", q[0], q[1]); }
/* a figure that sinks to its knees, raises an arm, lifts its head */
function craise(id, u, t) { var w = Math.sin(t * 9) * 2 * u; return { y: -2 * u, r: -5 * u + w * 0.4, k: id === "wizard" ? { "k-staff": [-12 * u + w, 30, 5, 2 * u, -14 * u], "k-hand": [-60 * u, -12, 8, 0, -10 * u] } : id === "priest" ? { "k-staff": [-10 * u + w, 28, 5, 2 * u, -14 * u], "k-hand": [10 * u, -26, 0, 0, -9 * u] } : { "k-spear": [-14 * u + w, 28, 6, 2 * u, -16 * u], "k-shield": [16 * u, -20, 11, -3 * u, -13 * u] } }; }
/* a piece that is wiped along: grey version of a figure = its colour drained away */
var CGREY = "#8b8d92";
function cflat(b, col) { b.querySelectorAll("*").forEach(function (e) { ["fill", "stroke"].forEach(function (k) { if (e.getAttribute(k) && e.getAttribute(k) !== "none") e.setAttribute(k, col); if (e.style[k] && e.style[k] !== "none") e.style[k] = col; }); }); }
/* a place given as x, y of the sample map (the game moves it along with the nearest space of the scene) */
function cabs(x, y) { return CMAP && CMAP.abs ? CMAP.abs(x, y) : [x * CK, y * CK]; }
/* is this member of the cast there? In the game some places stay empty */
function chas(i) { return !(CMAP && CMAP.has) || CMAP.has(i); }
/* is this space of the sample map one of the scene? (in the game some have no real space) */
function chsp(n) { return !(CMAP && CMAP.on) || CMAP.on(n); }
/* in the game: real units keep standing in their space where the page lets them walk off */
function cgame() { return !!(CMAP && (CMAP.abs || CMAP.smp)); }
/* a plain number is damage: in the game the real numbers rise there */
var cnum0 = abnum;
abnum = function (c, t, t0, x, y, s) { if (!(cgame() && /^[1-9]\d*$/.test(s))) cnum0(c, t, t0, x, y, s); };
