# zachallia.com

Static archive of Zach Allia's photography. Vite + React + TypeScript + Tailwind v4, deployed as a static site on Render (service `zachallia.com`, Personal Sites workspace). Pushes to `main` auto-deploy.

- `src/data/galleries.json` is the content: gallery order, titles, group (portfolio or clients), and photo ids with their dimensions and placeholder colors.
- `public/photos/<id>-{800,1600,2400}.webp` are the images. They were exported once from the old Format site (largest size it served, 2500px max) and are committed to the repo.
- Routing lives in the Render dashboard (service → Redirects/Rewrites), not in the repo. Current rules:
  - 301s: `/welcome`, `/store`, `/gear`, `/contact`, `/peerspace`, `/airbnb`, `/wedding`, `/buick`, `/honda`, `/bali` → `/`; `/5840979-scotland` → `/scotland`; `/share-istria` → `/istria`; `/mikeposner` → `/tour`
  - rewrite `/*` → `/index.html` (keep it last)
  - header `Cache-Control: public, max-age=31536000, immutable` on `/photos/*` and `/assets/*`

```bash
npm install
npm run dev
npm test          # unit tests: layout math, data integrity, every image file exists
npm run build && npx vite preview --port 4173 &
npm run e2e       # browser smoke test against the preview server (uses the global playwright)
```

To reorder sets or photos, edit `galleries.json`: array order is display order, and `cover` picks the index thumbnail.
