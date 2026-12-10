# vishwa173.github.io

Personal site of S Vishwa: a night-time workroom you walk through as the page scrolls. Vite + TypeScript + Three.js, static, deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`.

- Content: `src/data.ts` (projects, roles, Atlas progress, links). Edit this to update the site.
- Markup: `src/render.ts` (rendered to static HTML at build time); behaviour in `src/main.ts`.
- The room: `src/room/` (scene and camera in `index.ts`, props, the city outside, live posters, the stereo).
- Furniture models and textures are CC0 from [Poly Haven](https://polyhaven.com).

```sh
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs dist/
```
