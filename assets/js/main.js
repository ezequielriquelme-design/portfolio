(function () {
  var root = document.documentElement;
  var KEY = "er-lang";

  function getStored() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function store(lang) {
    try { localStorage.setItem(KEY, lang); } catch (e) {}
  }

  function applyLang(lang) {
    if (lang !== "es") lang = "en";
    root.setAttribute("lang", lang);

    // Swap attributes that carry translations: data-en-*/data-es-*
    document.querySelectorAll("[data-i18n-attr]").forEach(function (el) {
      el.getAttribute("data-i18n-attr").split(",").forEach(function (attr) {
        var v = el.getAttribute("data-" + lang + "-" + attr);
        if (v !== null) el.setAttribute(attr, v);
      });
    });
    var title = document.querySelector("meta[name='title-" + lang + "']");
    if (title) document.title = title.getAttribute("content");
    var desc = document.querySelector("meta[name='description']");
    var descLang = document.querySelector("meta[name='description-" + lang + "']");
    if (desc && descLang) desc.setAttribute("content", descLang.getAttribute("content"));

    document.querySelectorAll(".lang-current").forEach(function (el) { el.textContent = lang.toUpperCase(); });
    document.querySelectorAll(".lang-menu button").forEach(function (b) {
      b.setAttribute("aria-checked", b.getAttribute("data-lang") === lang ? "true" : "false");
    });
  }

  applyLang(getStored() || "en");

  // Language dropdowns
  document.querySelectorAll(".lang").forEach(function (wrap) {
    var toggle = wrap.querySelector(".lang-toggle");
    var menu = wrap.querySelector(".lang-menu");
    function close() { menu.hidden = true; toggle.setAttribute("aria-expanded", "false"); }
    toggle.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = menu.hidden;
      menu.hidden = !open;
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    menu.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () {
        var lang = b.getAttribute("data-lang");
        store(lang);
        applyLang(lang);
        close();
        toggle.focus();
      });
    });
    document.addEventListener("click", function (e) { if (!wrap.contains(e.target)) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  });

  // Mobile menu
  var header = document.querySelector(".site-header");
  var menuBtn = document.querySelector(".menu-btn");
  if (header && menuBtn) {
    menuBtn.addEventListener("click", function () {
      var open = !header.classList.contains("nav-open");
      header.classList.toggle("nav-open", open);
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.querySelectorAll("[data-label]").forEach(function (s) {
        s.textContent = open ? s.getAttribute("data-close") : s.getAttribute("data-open");
      });
    });
    header.querySelectorAll(".nav-links a").forEach(function (a) {
      a.addEventListener("click", function () {
        header.classList.remove("nav-open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }
})();
