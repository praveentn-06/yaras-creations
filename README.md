# Yaras Creations website

A one-page showcase website for **Yaras Creations**: silk thread bangles and raindrop bangles.
It is a static site: plain HTML, CSS and JavaScript with no server, no database and no online payments.
Enquiries go through WhatsApp.

```
index.html      the page content
style.css       the design
script.js       animations, and your business details (at the very top)
404.html        "page not found" page
robots.txt      search-engine settings
sitemap.xml     page list for search engines
assets/
  fonts/        website fonts (Cinzel, Cormorant Garamond, Jost, Noto Serif Tamil, SIL Open Font Licence)
  images/       all pictures, in one folder per section
  js/yaras-3d.js  the moving 3D bangles (built from _work/src/yaras-3d.js, uses three.js, MIT licence)
  vendor/       animation libraries (GSAP, ScrollTrigger, SplitText, Lenis)
```

## 1. Add your contact details

Open `script.js` and fill in the `BUSINESS` block at the top:

```js
const BUSINESS = {
  name: "Yaras Creations",
  phone: "+91 98765 43210",      // shown on the site
  whatsapp: "919876543210",      // digits only, with country code (91 for India)
  instagram: "https://instagram.com/yourpage",
  websiteUrl: "",                // your live address, once you have it
  whatsappGreeting: "Hello Yaras Creations, I would like to know more about your bangles.",
};
```

Leave `""` for anything you don't have. Until a WhatsApp number is added, the enquiry
buttons scroll to the Contact section and the form explains that the number is coming soon.

## 2. Replace the pictures

All product pictures are **3D renders** made as placeholders. Replace them with your own
photos whenever you can. Keep the **same file name and folder**, and the page picks them up
automatically. Use `.webp` files (any photo editor or squoosh.app can convert to WebP).
Once all renders are replaced, delete the line "Product images are illustrative 3D renders"
in the footer of `index.html`.

| Section | File(s) in `assets/images/` | Shape (width × height) |
|---|---|---|
| Hero (top) | `hero/hero-bangles.webp` (shown only if a browser cannot draw the 3D bangles) | 1920 × 1200, bangles on the right |
| Our Story | `about/about-main.webp`, `about/about-detail.webp` | 1000 × 1300, 800 × 800 |
| Collections | `collections/01-silk-thread.webp` … `08-custom-colours.webp` | 900 × 1200 each |
| How It's Made | `journey/01-materials.webp` … `08-packaging.webp` (`06-finishing` is also the big Craftsmanship zoom picture) | 1600 × 1000 each |
| Craftsmanship | `craft/patterns`, `colours`, `detailing`, `handmade`, `finishing`, `bridal` | see `index.html` |
| Gallery | `gallery/g01.webp` … `g14.webp` | portrait, landscape or square |
| Philosophy | `philosophy/philosophy.webp` | 1920 × 1152, soft and dark |
| Social preview | `brand/og-image.jpg` | 1200 × 630 |

If a new photo has a different shape, also update its `width` and `height` in `index.html`,
and write a short `alt` description of what it shows.

## 3. Change the text

All text is in `index.html`, and each section is marked with a comment such as
`<!-- ================= 3. OUR COLLECTIONS ================= -->`.

- **Collections**: each collection is one `<article class="coll-card">`. Copy one to add more.
  Its "Enquire" link carries the collection name in `data-enquire`, which is filled into the
  enquiry form. The picture shape comes from the card's class: `coll-card--arch`, `--circle`,
  `--pill`, or none for a plain rectangle.
- **How It's Made**: the eight `<li class="j-step">` blocks. Change them to match exactly how you work.
  The large outlined word behind each stage is taken from the short labels in the progress
  rail (the `<li>` lines inside `<div class="journey__rail">`), so change those too if you rename a stage.
- **Gallery**: each picture is one `<figure class="masonry__item">`. Its `data-cat` must be
  `thread`, `raindrop`, `bridal`, `details` or `making` so the filter buttons work.
- **Enquiry form**: the drop-down choices are the `<option>` lines in the Contact section.

Please keep the text true to your business: no invented years, awards or customer numbers.

## 4. The 3D bangles

The bangles floating in the hero and the bangle that is made stage by stage in "How It's Made"
are drawn live in 3D by `assets/js/yaras-3d.js`. That file is generated, so don't edit it directly.
Make changes in `_work/src/yaras-3d.js` instead:

- Hero bangles: the `DESIGN` list in `createHero` (kind `thread` or `raindrop`, silk colour, stone colours,
  and position on desktop `d` and on phones `m`).
- How It's Made bangle: `MAROON` and the stones in `createJourney`.

Then rebuild, from the `_work` folder (Node.js needed; run `npm install` once first):

```
npm run build:3d
```

If a browser cannot draw 3D, the hero shows `hero/hero-bangles.webp` and How It's Made shows its
photos only. To switch the 3D off completely, delete the `<script src="assets/js/yaras-3d.js" …>` line
near the end of `index.html`.

## 5. Look at it on your computer

Run a small local server and open the address it gives you. (Double-clicking `index.html` also
opens the page, but the browser then blocks the gold temple borders and kolam patterns.)

With Node.js installed, from the `Yaras_Creations` folder:

```
node _work/tools/serve.mjs website 8123
```

then open http://localhost:8123. Or, with Python: `python -m http.server 8000` inside the
`website` folder, then open http://localhost:8000. The "Live Server" extension in VS Code also works.

## 6. The live website (GitHub Pages, free)

The site is live at **https://praveentn-06.github.io/yaras-creations/**, served by GitHub Pages
from the `main` branch of the repository `praveentn-06/yaras-creations` (root folder).
This `website` folder is that repository.

To publish a change, from this folder:

```
git add -A
git commit -m "Describe the change"
git push
```

GitHub rebuilds the site within a minute or two.

If you move to your own domain later, change the address in `index.html` (the `canonical`,
`og:url` and `og:image` lines), `robots.txt`, `sitemap.xml`, `websiteUrl` in `script.js` and the
`<base href>` line in `404.html`.

The empty `.nojekyll` file tells GitHub Pages to serve the files exactly as they are.

## Notes

- Animations are lighter on phones. When a visitor has "reduce motion" turned on, the scroll
  effects, pinned sections, colour fades, cursor and 3D movement are all switched off, and every
  section is shown as a plain page.
- 3D only draws while it is on screen and the tab is visible, so it does not drain batteries
  in the background.
- The site makes no calls to outside services, and everything is self-hosted.
