# zachallia.com

Static archive of Zach Allia's photography. Vite + React + TypeScript + Tailwind v4, deployed as a static site on Render (`render.yaml` blueprint, Personal Sites workspace).

- `src/data/galleries.json` is the content: gallery order, titles, group (portfolio or clients), and photo ids with their dimensions and placeholder colors.
- `public/photos/<id>-{800,1600,2400}.webp` are the images. They were exported once from the old Format site (largest size it served, 2500px max) and are committed to the repo.
- `render.yaml` redirects the old Format URLs (`/5840979-scotland`, `/share-istria`, `/store`, `/gear`, `/contact`, `/welcome`) and rewrites everything else to the SPA.

```bash
npm install
npm run dev
npm test          # unit tests: layout math, data integrity, every image file exists
npm run build && npx vite preview --port 4173 &
npm run e2e       # browser smoke test against the preview server (uses the global playwright)
```

To reorder sets or photos, edit `galleries.json`: array order is display order, and `cover` picks the index thumbnail.
