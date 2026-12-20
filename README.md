# Ezequiel Riquelme — Portfolio

Personal portfolio for **ezequielriquelme.com**. Plain HTML, CSS and a little JavaScript — no build step.

## Structure

```
index.html                      Home
about/index.html                About me
work/<project>/index.html       Case studies (5)
404.html                        Not found page
assets/css/styles.css           All styles (desktop, tablet ≤991px, mobile ≤767px)
assets/js/main.js               Language switch (EN/ES) and mobile menu
assets/img/                     Covers, portrait, favicon
documents/                      Resume PDF
```

## Languages

Every text exists in English and Spanish inside the same page:

```html
<span lang="en">Hello</span><span lang="es">Hola</span>
```

The EN/ES selector shows one language and remembers the choice in the browser. English is the default.

## Editing

- **Text:** edit the `lang="en"` and `lang="es"` spans in the HTML file.
- **Images:** replace the file in `assets/img/` with one of the same name (WebP, 2400×1224 for covers).
- **Key screens:** each case study shows its screens inside `<div class="shot">` boxes. `src` points to a smaller `-1600.webp` copy and `data-full` to the full-size file, which opens in the lightbox when the screen is clicked, e.g. `<div class="shot"><img src="../../assets/img/my-screen-1600.webp" data-full="../../assets/img/my-screen.webp" alt="..."></div>`.

## Deploy

Hosted as a static site (Cloudflare Pages, Netlify or Vercel). Build command: none. Output directory: `/` (repository root).
