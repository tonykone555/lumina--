# Verification — 25 December 2026

Built independently from the parent YNOT shopping app using its own Next.js package, dependency lock, config and public directory.

- Manifest validation: 3 collections; 12 unique projects; valid cross-references; local media and internal project paths verified.
- TypeScript / optimized Next.js production build: successful. Generated 20 static/SSG pages (including Next.js internal not-found output); homepage, project index, 3 collections and all 12 project detail routes generated.
- Media: 24 local WebP assets and one six-second 1280 × 720, silent H.264 MP4; poster fallback.
- Automated Chromium smoke check (desktop 1440 × 900 and mobile 390 × 844 with reduced-motion preference): 12 homepage cards; 3 collection routes and 12 detail routes returned HTTP 200; hero pause/play; desktop dropdown; project card opens correct detail; read-more expands; gallery opens, closes with Escape, navigates with ArrowRight and mobile buttons; next project link and browser Back work; mobile menu opens and collection links work; no horizontal page overflow and no collected page exceptions or failed HTTP responses. Touch swipe implementation is present; physical iOS Safari and other physical devices were not independently tested.
- Reviewed desktop hero, editorial card grid, project header, mobile hero, menu, project header and full-screen gallery screenshots. Refined visible submenu contrast and title shading after that review.

No production deployment was requested or performed. This is a separate branch and separate application root; deployment requires a new Vercel project root pointed at this folder (never the existing shopping site).
