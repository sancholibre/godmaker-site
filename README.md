# The Godmaker Project — site

**Live:** [godmakerproject.com](https://godmakerproject.com) · Vercel project `godmaker-site`

Single-scroll narrative site for the Godmaker Project: eight gods, eight virtues,
each god a kachina figure with a legend, presented as shrines in a candlelit-reliquary
treatment. After Rioscuro, readers can download [the free book](https://deaconsantiago.com/book/godmaker)
and see more photographs of the figures.

All load-bearing copy is verbatim from the GodMaker book (source of truth:
`~/Documents/GodMaker Project/GodMaker Text Only.docx`). Connective glue is minimal
by design — understated, godly in presence not verbosity.

## Stack

Static site, no build step. `index.html` + `styles.css` + `main.js`.

- **Type:** Oswald (display, condensed caps) + EB Garamond (body serif), Google Fonts
- **Motion:** GSAP ScrollTrigger + Lenis smooth scroll, both via CDN, progressive
  enhancement (page is fully usable with JS off or `prefers-reduced-motion`)
- **Theme tokens** at the top of `styles.css`: ground `#141110`, bone `#eae3d3`,
  ember `#c9772e`

### Performance rules (learned the hard way)

- Never set CSS `scroll-behavior: smooth` — it fights Lenis and causes hitching.
- Never put `filter: drop-shadow()` on an element being transformed per-frame —
  it re-rasterizes every frame. Depth comes from the `.halo` glow + `.plinth` shadow.
- Scroll-scrubbed animations use transform/opacity ONLY (never letter-spacing or
  anything that triggers layout).
- Lenis is driven by `gsap.ticker` — one animation loop, not two.

## Content

`content/gods.json` — structured per-god data extracted **verbatim** from the book:
domain, origin/etymology, virtue, candidate pull-quotes, chapter order. Regenerate or
extend from the source docx; never paraphrase quotes. Useful for future per-god pages.

Shrine order = the book's chapter order (Tzolquixtli first → Rioscuro/death last).
The god-list epithets (The Radiant, The Empty, …) come from Deacon's original god
list design.

## Image pipeline

Doll photos live in `~/Documents/GodMaker Project/Kachina Pictures` (7360×4912 originals).

1. **Background removal** — Apple Vision subject-lift (real pixels, no AI redraw):
   ```sh
   swift tools/lift.swift input.JPG output.png
   ```
2. **Grade + export** (level, slight warmth, retina height 1400, WebP):
   ```sh
   magick lifted.png -level 1%,99.5% -modulate 101,105,100 -resize x1400 \
     -unsharp 0x0.8+0.5+0.02 -quality 84 -define webp:alpha-quality=92 assets/gods/name.webp
   ```
   Estremoz (horizontal bear) uses `-resize 1600x1400`. Finnaghall is cropped to
   73% height first to remove the display stand (`-crop 100%x73%+0+0 +repage`).
3. Brighidán uses Deacon's own Photoshop cutout (`GodMaker Project/Photoshop Files/Brighidán.png`).

OG card (`assets/og.jpg`) was composed with ImageMagick; masthead + Brighidán at 1200×630.

## Deploy

```sh
vercel deploy --prod --yes
```

Domain `godmakerproject.com` is on Vercel nameservers (`ns1/ns2.vercel-dns.com`);
the zone also carries a legacy Google verification CNAME (`uqsmpmziujdd`).
If the repo is connected to Vercel Git, pushes to `main` deploy automatically.

## Local preview

Any static server, e.g.:

```sh
python3 -m http.server 4173
```
