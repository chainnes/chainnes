(function () {
  var hour = new Date().getHours();
  var theme = hour >= 6 && hour < 18 ? "day" : "night";
  try {
    var stored = localStorage.getItem("chainnes-theme");
    if (stored === "day" || stored === "night") theme = stored;
  } catch (e) {}
  document.documentElement.setAttribute("data-theme", theme);
  window.chainnesToggleTheme = function () {
    var next = document.documentElement.getAttribute("data-theme") === "night" ? "day" : "night";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("chainnes-theme", next); } catch (e) {}
  };
})();
