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
  // Lightbox for case-study screens (any .shot that contains an image)
  (function () {
    var T = {
      en: { open: "Enlarge image", close: "Close", prev: "Previous image", next: "Next image", dialog: "Image viewer" },
      es: { open: "Ampliar imagen", close: "Cerrar", prev: "Imagen anterior", next: "Imagen siguiente", dialog: "Visor de imágenes" }
    };
    function t(k) { return (T[root.getAttribute("lang")] || T.en)[k]; }
    function items() { return Array.prototype.slice.call(document.querySelectorAll(".shot img")).filter(function (el) { return el.offsetParent !== null; }); }
    if (!items().length) return;

    var box = document.createElement("div");
    box.className = "lightbox";
    box.hidden = true;
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.innerHTML =
      '<button class="lb-btn lb-close" type="button">&#x2715;</button>' +
      '<button class="lb-btn lb-prev" type="button">&#x2190;</button>' +
      '<figure class="lb-stage"><img class="lb-img" alt=""><figcaption class="lb-cap"></figcaption></figure>' +
      '<button class="lb-btn lb-next" type="button">&#x2192;</button>' +
      '<p class="lb-count" aria-live="polite"></p>';
    document.body.appendChild(box);

    var img = box.querySelector(".lb-img"), cap = box.querySelector(".lb-cap"), count = box.querySelector(".lb-count");
    var bClose = box.querySelector(".lb-close"), bPrev = box.querySelector(".lb-prev"), bNext = box.querySelector(".lb-next");
    var list = [], i = 0, lastFocus = null;

    function labels() {
      box.setAttribute("aria-label", t("dialog"));
      bClose.setAttribute("aria-label", t("close"));
      bPrev.setAttribute("aria-label", t("prev"));
      bNext.setAttribute("aria-label", t("next"));
      items().forEach(function (el) {
        var w = el.parentNode;
        w.classList.add("zoomable");
        w.setAttribute("tabindex", "0");
        w.setAttribute("role", "button");
        w.setAttribute("aria-label", t("open") + ": " + (el.getAttribute("alt") || ""));
      });
    }
    function show() {
      var src = list[i];
      img.src = src.getAttribute("data-full") ? new URL(src.getAttribute("data-full"), location.href).href : (src.currentSrc || src.src);
      img.alt = src.getAttribute("alt") || "";
      var ratio = (src.naturalWidth || src.width) / (src.naturalHeight || src.height || 1);
      box.classList.toggle("lb-wide", ratio > 2.2);
      box.classList.toggle("lb-phone", ratio < 0.7);
      var stage = box.querySelector(".lb-stage"); stage.scrollLeft = 0;
      cap.textContent = img.alt;
      count.textContent = list.length > 1 ? (i + 1) + " / " + list.length : "";
      bPrev.hidden = bNext.hidden = list.length < 2;
    }
    function open(el) {
      list = items(); i = Math.max(0, list.indexOf(el));
      lastFocus = document.activeElement;
      labels(); show();
      box.hidden = false;
      box.querySelector(".lb-stage").scrollLeft = 0;
      document.documentElement.classList.add("lb-lock");
      bClose.focus();
    }
    function close() {
      box.hidden = true;
      document.documentElement.classList.remove("lb-lock");
      img.removeAttribute("src");
      if (lastFocus) lastFocus.focus();
    }
    function step(d) { i = (i + d + list.length) % list.length; show(); }

    labels();
    document.querySelectorAll(".lang-menu button").forEach(function (b) { b.addEventListener("click", labels); });

    document.addEventListener("click", function (e) {
      var w = e.target.closest && e.target.closest(".shot.zoomable");
      if (w && !box.contains(w)) open(w.querySelector("img"));
    });
    document.addEventListener("keydown", function (e) {
      var w = e.target.closest && e.target.closest(".shot.zoomable");
      if (box.hidden) {
        if (w && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); open(w.querySelector("img")); }
        return;
      }
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight" && list.length > 1) step(1);
      else if (e.key === "ArrowLeft" && list.length > 1) step(-1);
      else if (e.key === "Tab") {
        var f = Array.prototype.filter.call(box.querySelectorAll("button"), function (b) { return !b.hidden; });
        var k = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    });
    bClose.addEventListener("click", close);
    bPrev.addEventListener("click", function () { step(-1); });
    bNext.addEventListener("click", function () { step(1); });
    box.addEventListener("click", function (e) { if (e.target === box || e.target.classList.contains("lb-stage")) close(); });

    // Wide images: mouse wheel scrolls sideways, and the image can be dragged
    var stageEl = box.querySelector(".lb-stage");
    stageEl.addEventListener("wheel", function (e) {
      if (!box.classList.contains("lb-wide") || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault(); stageEl.scrollLeft += e.deltaY;
    }, { passive: false });
    var dragX = null, startLeft = 0;
    stageEl.addEventListener("mousedown", function (e) { if (!box.classList.contains("lb-wide")) return; dragX = e.clientX; startLeft = stageEl.scrollLeft; stageEl.classList.add("dragging"); e.preventDefault(); });
    window.addEventListener("mousemove", function (e) { if (dragX !== null) stageEl.scrollLeft = startLeft - (e.clientX - dragX); });
    window.addEventListener("mouseup", function () { dragX = null; stageEl.classList.remove("dragging"); });

    // Swipe on touch screens (single finger only, so pinch-zoom still works)
    var x0 = null;
    box.addEventListener("touchstart", function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    box.addEventListener("touchend", function (e) {
      if (x0 === null || list.length < 2) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
    });
  })();
  // Contact popover for mailto links (mailto alone does nothing without a mail app set up)
  (function () {
    var links = document.querySelectorAll('a[href^="mailto:"]');
    if (!links.length) return;
    var EMAIL = links[0].getAttribute("href").replace("mailto:", "").split("?")[0];
    var L = {
      en: { title: "Get in touch", copy: "Copy email", copied: "Copied ✓", gmail: "Open in Gmail", app: "Open email app", li: "LinkedIn" },
      es: { title: "Contacto", copy: "Copiar email", copied: "Copiado ✓", gmail: "Abrir en Gmail", app: "Abrir app de correo", li: "LinkedIn" }
    };
    function l(k) { return (L[root.getAttribute("lang")] || L.en)[k]; }
    var pop = document.createElement("div");
    pop.className = "contact-pop"; pop.hidden = true;
    pop.setAttribute("role", "dialog");
    document.body.appendChild(pop);
    var anchor = null;
    function render() {
      pop.setAttribute("aria-label", l("title"));
      pop.innerHTML =
        '<p class="cp-label">' + l("title") + '</p>' +
        '<p class="cp-email">' + EMAIL + '</p>' +
        '<button type="button" class="cp-item cp-copy">' + l("copy") + '</button>' +
        '<a class="cp-item" target="_blank" rel="noopener" href="https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(EMAIL) + '">' + l("gmail") + ' ↗</a>' +
        '<a class="cp-item" href="mailto:' + EMAIL + '">' + l("app") + '</a>' +
        '<a class="cp-item" target="_blank" rel="noopener" href="https://www.linkedin.com/in/ezequielriquelme">' + l("li") + ' ↗</a>';
      pop.querySelector(".cp-copy").addEventListener("click", function (e) {
        var b = e.currentTarget;
        function done() { b.textContent = l("copied"); setTimeout(function () { b.textContent = l("copy"); }, 1800); }
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(EMAIL).then(done, fallback); else fallback();
        function fallback() { var ta = document.createElement("textarea"); ta.value = EMAIL; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); done(); } catch (x) {} ta.remove(); }
      });
    }
    function place() {
      var r = anchor.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
      var left = Math.min(Math.max(12, r.right - w), window.innerWidth - w - 12);
      var top = r.bottom + 10;
      if (top + h > window.innerHeight - 12) top = Math.max(12, r.top - h - 10);
      pop.style.left = left + "px"; pop.style.top = top + "px";
    }
    function open(a) { anchor = a; render(); pop.hidden = false; place(); var f = pop.querySelector(".cp-copy"); if (f) f.focus(); }
    function close() { if (pop.hidden) return; pop.hidden = true; if (anchor) anchor.focus(); }
    links.forEach(function (a) {
      a.setAttribute("aria-haspopup", "dialog");
      a.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); if (!pop.hidden && anchor === a) close(); else open(a); });
    });
    document.addEventListener("click", function (e) { if (!pop.contains(e.target)) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    window.addEventListener("resize", function () { if (!pop.hidden) place(); });
    window.addEventListener("scroll", function () { if (!pop.hidden) place(); }, { passive: true });
  })();
  // Home hero: grey panel starts halfway between "Ezequiel" and "Riquelme"
  (function () {
    var panel = document.querySelector(".hero-panel"), a = document.querySelector(".hn-1"), b = document.querySelector(".hn-2");
    if (!panel || !a || !b) return;
    function fit() {
      if (window.innerWidth <= 767 || a.getBoundingClientRect().top !== b.getBoundingClientRect().top) { panel.style.left = ""; panel.style.width = ""; return; }
      var hero = panel.parentNode.getBoundingClientRect();
      var mid = (a.getBoundingClientRect().right + b.getBoundingClientRect().left) / 2 - hero.left;
      panel.style.left = Math.round(mid) + "px"; panel.style.width = "auto";
    }
    fit();
    window.addEventListener("resize", fit);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  })();
})();
// Scroll reveal: tag blocks below the first screen and fade them in as they enter the viewport
(function () {
  if (!("IntersectionObserver" in window)) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var SEL = [
    ".sec-head", ".work-list > article", ".section .h2", ".about-grid > *", ".rows > li",
    ".clients", ".exp-list > li", ".cs-block .label", ".cs-h2", ".cs-lead", ".cs-p",
    ".shot", ".ba > *", ".gallery > *", ".next", ".wordmark"
  ].join(",");
  var els = Array.prototype.filter.call(document.querySelectorAll(SEL), function (el) {
    return !el.closest(".hero, .cs-top, .lightbox") && !el.parentNode.closest(".m-r");
  });
  if (!els.length) return;
  els.forEach(function (el) { el.classList.add("m-r"); });
  var io = new IntersectionObserver(function (entries) {
    var n = 0;
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.style.setProperty("--m-d", Math.min(n++, 4) * 0.08 + "s");
      e.target.classList.add("m-in");
      io.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  els.forEach(function (el) { io.observe(el); });
})();
