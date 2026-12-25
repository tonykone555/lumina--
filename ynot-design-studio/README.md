# YNOT Design Studio — architecture portfolio master

A standalone, reusable Next.js / React App Router template for high-end architecture, interiors and hospitality websites. Twelve fictional project stories, three collection routes, a cinematographic homepage, modular editorial galleries and an original silent animated hero. All demo media comes from YNOT's original FORMA concept project and is stored locally; it does not represent built projects.

## Run

```sh
cd ynot-design-studio
npm ci
npm run validate
npm run typecheck
npm run dev
# production build:
npm run build
npm start
```

Visit localhost:3000 (or the URL shown by Next). This folder is completely independent of the parent YNOT shopping app. A Vercel deployment should be a separate project with this folder as Root Directory, never a modification of the existing shopping deployment.

## Customize

- `content/site.json`: all client branding, copy, layouts, media, links, colour/spacing/type tokens, motion settings and project data.
- `content/schema.mjs`: strict structured configuration contract validated during build.
- `components/`: reusable renderer for hero, header, editorial cards, chapters, gallery/lightbox, motion, journal carousel and footer.
- `app/`: homepage, listing, dynamic collection and dynamic project routes; generated metadata.
- `public/architecture/`: local media files with asset provenance.
- [Reference audit](docs/LUV-REFERENCE-AUDIT.md): observed public LUV structure, CSS measurements, responsive rules and motion behavior.
- [Gemini guide](docs/GEMINI-WORKFLOW.md): structured prompt and client generation workflow.
- [Asset provenance](docs/ASSETS.md): reuse and concept disclosure.

No server keys, checkout, authentication, payment services, shopping routes or automated publication. No LUV proprietary text, code or media. Changes to `site.json` are safe-data changes, not executable client scripts. Generate new client manifests with Gemini without modifying the shared renderer.
