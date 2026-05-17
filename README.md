# Works Gallery

A minimal, dark-themed masonry poster wall — static HTML/CSS/JS, no build step.

## How to add posters

1. Put image files into `images/` (jpg / png / webp).
2. Open `data.js` and edit the `WORKS` array. Each entry:
   ```js
   { title: 'Your title', image: 'images/your-file.jpg', ratio: '3 / 4' }
   ```
   - `title` shows on hover and in the lightbox.
   - `ratio` is only used for the placeholder shown if the image fails to load — actual images use their natural aspect ratio.
3. Open `index.html` in a browser (or deploy the folder to GitHub Pages / Vercel / Netlify).

## Layout

- Masonry via CSS columns — 4 / 3 / 2 / 1 columns by viewport.
- Click any card → full-size lightbox. `Esc` to close.
