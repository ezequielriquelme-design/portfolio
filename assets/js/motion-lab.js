/* PREVIEW ONLY: a small panel to switch each motion option on and off.
   Not meant for the live site; remove this file and its <script> tags before merging. */
(function () {
  var root = document.documentElement, KEY = "er-motion-lab";
  var OPTS = [
    ["m-enter", "1 · Entrada al cargar", "El primer bloque de cada página aparece suave, de arriba hacia abajo."],
    ["m-reveal", "2 · Aparición al scrollear", "Cada bloque sube 16px y aparece al entrar en pantalla."],
    ["m-micro", "3 · Microinteracciones", "Subrayado en el menú, flechas que se mueven, punto verde que respira, tarjetas."],
    ["m-pages", "4 · Transición entre páginas", "Fundido suave al pasar de una página a otra."]
  ];
  var on;
  try { on = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!on || typeof on !== "object") on = { "m-enter": true, "m-reveal": true, "m-micro": true, "m-pages": true };
  OPTS.forEach(function (o) { root.classList.toggle(o[0], !!on[o[0]]); });

  function save() { try { localStorage.setItem(KEY, JSON.stringify(on)); } catch (e) {} }

  document.addEventListener("DOMContentLoaded", function () {
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var box = document.createElement("div");
    box.className = "mlab";
    box.setAttribute("role", "region");
    box.setAttribute("aria-label", "Opciones de movimiento (preview)");
    var css = document.createElement("style");
    css.textContent =
      ".mlab{position:fixed;left:16px;bottom:16px;z-index:200;width:290px;background:#fff;color:#171717;border:1px solid #e6e6e6;border-radius:12px;box-shadow:0 16px 40px rgba(0,0,0,.12);font:13px/1.35 var(--sans,system-ui);padding:14px 14px 10px}" +
      ".mlab.min{width:auto;padding:8px 12px}.mlab.min .mlab-body{display:none}" +
      ".mlab-head{display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#777}" +
      ".mlab-head button{font:inherit;background:none;border:0;color:#3346f5;cursor:pointer;padding:0;text-transform:none;letter-spacing:0;font-size:12px}" +
      ".mlab label{display:grid;grid-template-columns:18px 1fr;gap:4px 8px;padding:8px 0;border-top:1px solid #f0f0f0;cursor:pointer}" +
      ".mlab label:first-of-type{border-top:0}.mlab input{margin:2px 0 0;accent-color:#3346f5}.mlab small{grid-column:2;color:#777;font-size:12px}" +
      ".mlab-note{margin:6px 0 0;color:#b45309;font-size:12px}.mlab-foot{display:flex;justify-content:space-between;margin-top:8px}" +
      ".mlab-foot button{font:inherit;font-size:12px;background:#171717;color:#fff;border:0;border-radius:999px;padding:6px 12px;cursor:pointer}" +
      ".mlab-foot button+button{background:#f2f2f2;color:#171717}" +
      "@media (max-width:767px){.mlab{left:8px;right:8px;bottom:8px;width:auto}}";
    document.head.appendChild(css);
    var html = '<div class="mlab-head"><span>Movimiento · solo preview</span><button type="button" class="mlab-min">Minimizar</button></div><div class="mlab-body" style="margin-top:8px">';
    OPTS.forEach(function (o) {
      html += '<label><input type="checkbox" data-k="' + o[0] + '"' + (on[o[0]] ? " checked" : "") + '><span>' + o[1] + '</span><small>' + o[2] + '</small></label>';
    });
    if (reduced) html += '<p class="mlab-note">Tu sistema tiene activado “reducir movimiento”, así que no vas a ver las animaciones. Es lo esperado.</p>';
    html += '<div class="mlab-foot"><button type="button" class="mlab-replay">Recargar para ver la entrada</button><button type="button" class="mlab-none">Todo off</button></div></div>';
    box.innerHTML = html;
    document.body.appendChild(box);
    box.querySelectorAll("input").forEach(function (i) {
      i.addEventListener("change", function () {
        on[i.getAttribute("data-k")] = i.checked; save();
        root.classList.toggle(i.getAttribute("data-k"), i.checked);
      });
    });
    box.querySelector(".mlab-replay").addEventListener("click", function () { window.scrollTo(0, 0); location.reload(); });
    box.querySelector(".mlab-none").addEventListener("click", function () {
      box.querySelectorAll("input").forEach(function (i) { i.checked = false; on[i.getAttribute("data-k")] = false; root.classList.remove(i.getAttribute("data-k")); });
      save();
    });
    var minBtn = box.querySelector(".mlab-min");
    minBtn.addEventListener("click", function () { var m = box.classList.toggle("min"); minBtn.textContent = m ? "Abrir" : "Minimizar"; });
  });
})();
