/* ===== Remember the player name on this device ===== */
(function () {
  var KEY = "cc-name";
  function load() {
    try {
      return (localStorage.getItem(KEY) || "").replace(/[<>]/g, "").trim().slice(0, 20);
    } catch (e) {
      return "";
    }
  }
  function save(v) {
    v = (v || "").replace(/[<>]/g, "").trim().slice(0, 20);
    if (!v || v === "Player") return;
    try {
      localStorage.setItem(KEY, v);
    } catch (e) {}
  }
  var a = document.getElementById("m-name"),
    b = document.getElementById("net-name"),
    v = load();
  if (v) {
    if (a && !a.value) a.value = v;
    if (b && (!b.value || b.value === "Player")) b.value = v;
  }
  [a, b].forEach(function (e) {
    if (!e) return;
    e.addEventListener("input", function () {
      save(e.value);
    });
    e.addEventListener("change", function () {
      save(e.value);
    });
  });
  window.RealmName = { load: load, save: save };
})();
