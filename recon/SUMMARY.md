# KPRVERSE Recon Mirror

Source mirror: local `reference/kprverse` mirror under the workspace.

Copied into: `recon/kprverse/`

## Copy Scope

- Kept: `.html`, `.htm`, `.css`, `.js`, `.mjs`, `.json`, `.svg`, and `.png/.jpg/.jpeg/.webp` under 200 KB.
- Excluded: videos, audio, fonts, large images, and any single file over 5 MB.
- Retained files: 711
- Retained size: 39.64 MB / 41,563,234 bytes
- Largest retained file: about 783 KB
- Total size is below the 50 MB push threshold.

## Entry

- Main entry: `recon/kprverse/index.html`
- Mirrored route entry: `recon/kprverse/mirror/index.html`
- The site is a Nuxt/Vue static output. Most executable assets live in `_nuxt/`.

## Likely Libraries And Frameworks

Inferred from script names, import/bundle text, and filenames:

- Nuxt / Vue: `__nuxt`, `_nuxt`, `entry.06ae7dd6.js`, Vue bundle references.
- GSAP / ScrollTrigger: many hits for `gsap` and `scrolltrigger` in bundles.
- Three.js / WebGL: `three.module.c9112413.js`, `simple-three.1b842056.js`, `three-object.b70b8d57.js`, `canvas-container`.
- Storyblok: `Storyblok.9a2be67e.js`, content payloads and story route data.
- Tweakpane / Stats: `tweakpane.c9bbc2ba.js`, `stats.min.f5726cc9.js`.
- Smooth scroll appears custom: `the-smooth-scroll.da673673.js`, `smooth-wrapper`, `smooth-content`.
- No clear Lenis, Locomotive Scroll, or Splitting.js hit in the retained files.

## Key CSS Files

- `recon/kprverse/mirror/_nuxt/entry.6ad9710f.css`
- `recon/kprverse/mirror/_nuxt/Home.3f2d3f45.css`
- `recon/kprverse/mirror/_nuxt/Protocol.8090d243.css`
- `recon/kprverse/mirror/_nuxt/custom-material.3e023a0d.css`
- `recon/kprverse/mirror/_nuxt/mint-popup-error.60605844.css`
- `recon/kprverse/mirror/_nuxt/svg-points.1d380baa.css`
- `recon/kprverse/assets/kprverse.com/_nuxt/entry.6ad9710f-ad0a6c83.css`
- `recon/kprverse/assets/kprverse.com/_nuxt/Home.3f2d3f45-9603cfdc.css`

## Key JS Files

- `recon/kprverse/mirror/_nuxt/entry.06ae7dd6.js`
- `recon/kprverse/mirror/_nuxt/default.75443837.js`
- `recon/kprverse/mirror/_nuxt/Home.0d973127.js`
- `recon/kprverse/mirror/_nuxt/three.module.c9112413.js`
- `recon/kprverse/mirror/_nuxt/simple-three.1b842056.js`
- `recon/kprverse/mirror/_nuxt/three-object.b70b8d57.js`
- `recon/kprverse/mirror/_nuxt/the-smooth-scroll.da673673.js`
- `recon/kprverse/mirror/_nuxt/preloader.e444b63c.js`
- `recon/kprverse/mirror/_nuxt/the-frame.c417e0a7.js`
- `recon/kprverse/mirror/_nuxt/the-menu.38b2c6ef.js`
- `recon/kprverse/mirror/_nuxt/the-console.ca5b98b0.js`
- `recon/kprverse/mirror/_nuxt/the-gallery.8e18efe8.js`
- `recon/kprverse/mirror/_nuxt/tweakpane.c9bbc2ba.js`
- `recon/kprverse/mirror/_nuxt/stats.min.f5726cc9.js`

## Signature Effects Observed

- Heavy preloader with progress bar, filename/details readout, audio opt-in CTA, and temporary no-cursor state.
- Full-screen frame UI with animated borders, top progress line, hamburger navigation, submenu states, and mobile nav.
- Custom smooth scroll wrapper/content layer.
- WebGL/Three canvas layer via `canvas-container`, `simple-three`, and `three-object`.
- Audio UI with animated bars and hover/menu sound-effect modules.
- Console/terminal overlay with command-like story content.
- Gallery grid/detail overlay, filter UI, and popup layers.
- Link hover, hacky/glitch text, corner-cut SVG components, transition wipe, grain references, and magnetic/cursor related bundle text.
