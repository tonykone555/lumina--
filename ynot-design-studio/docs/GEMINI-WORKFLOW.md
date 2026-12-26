# Generate a client site from the master template

Give Gemini the contents of `content/schema.mjs`, `content/site.json`, and this brief. Do not send API keys or ask it to build arbitrary JavaScript. Publish a new website by copying this standalone folder into a dedicated client project and replacing the manifest/authorized image assets.

## Prompt

> You are the editorial website art director for a premium architecture, interiors or hospitality studio. Return a single JSON object conforming to TemplateSchema version 1. Preserve every required key in the supplied example and use only values permitted by the schema. Adapt brand, locale, colors, typography family presets, heading scale, gutters, image presentation (cinematic overlays or editorial captions), media gutters and gaps, navigation, hero sequence, project category layouts, project hierarchy, content chapters and footer to the client brief. Build at least one valid project per category, with unique lowercase hyphenated slugs. Ensure each category's leadProject exists in that category and every project's next references a different existing project. Each chapter may select wide, pair, trio, offset, slide or mosaic and left, center or right alignment. Include clear descriptive alt text and exact permission/credit for every local media asset. Use only assets in the provided inventory or newly generated assets explicitly marked conceptual. Videos require an MP4/WebM and a local poster; autoplay videos must be silent. Use verified client facts only; don't invent awards, completed buildings, project locations, contacts, claims or testimonials. No copied competitor branding, text, media or bespoke source. Keep all navigation to valid internal routes or verified client links. Preserve reduced motion, accessibility and performance. If a fact is missing, omit optional fields or write a clearly labeled illustrative study; never fabricate. Output JSON only (no Markdown). 
>
> CLIENT BRIEF: [client company, verified services, project details, real approved contacts, languages, desired palette, provided media inventory].

## Workflow

1. Place authorized WebP/JPG/AVIF images and MP4/WebM clips in `public/architecture/` or nested folders. Use original client-provided renders and videos; verify rights, don't hotlink competitor images. Home hero should be at least one landscape 1600px source; mobile crops must retain the important subject.
2. Save Gemini's structured output to `content/site.json`. All components consume manifest values; no secret keys or arbitrary HTML.
3. Run `npm run validate` for shape, slug references, local media and internal project paths. Then `npm run typecheck` and `npm run build`.
4. Preview `npm run dev`. Test navigation, desktop and mobile images, gallery keyboard/swipes, motion disabled, footer and each project route. Correct any errors before publishing.
5. For a client: deploy with this folder as its separate Vercel project Root Directory (not the YNOT shopping project). Confirm copy, branding, accessibility, consent and media rights before publication. No external publishing is configured by default.

## Manifest mapping

- brand: name, wordmark, descriptor, notice and SEO.
- theme: background, text/secondary/accent colors, display/body font presets, gutters, section spacing, image corner radius, heading scale, title case (`uppercase` or `original`) and max width. `presentation: "cinematic"` makes media nearly full-bleed with text directly over photos; `"editorial"` keeps the conventional separate text blocks and captions. `mediaGutter` and `mediaGap` control the tighter photo spacing in cinematic mode. `projectPreview: "mosaic"` combines a dominant cover and two individual project images; `"single"` restores single covers. Optional `project.previewMedia` selects up to two approved local assets, otherwise the first unique chapter images are used. The minimal controls use visual media thumbnails in place of slide numbers and preserve keyboard/swipe gallery navigation. `headerStyle: "transparent"` keeps navigation unframed (text adapts over images), and `"adaptive-solid"` provides the conventional solid scrolled header. `categoryHeading: "interlude"` places oversized typography between image sections; `"overlay"` keeps category titles on the feature photographs. Set `mediaGutter: 0` for edge-to-edge photography. Use `chapterWriting: "stacked"` for the label, large headline and body under it; `projectOverview: "mosaic"` for an interactive four-track gallery of all distinct project media. `slide` chapters are horizontal scroll-snap galleries and support pointer drag, touch and keyboard. `mosaic` uses four-column/four-row tiles of unequal sizes without duplicating media.
- motion: enable/disable, entrance duration, scroll reveal style (`cinematic`, `soft` or `simple`), stagger interval, hero crossfade and interval, hover zoom, page entry fade. Reveals run once per page as the text and image groups enter view; reduced-motion users see content immediately.
- nav: ordered links, optional nested dropdown links and labels.
- hero: media array, alignment, height, copy, navigation/slide controls.
- intro: studio narrative and links.
- categories: ordered collections, lead project and grid composition. Select `layout: "puzzle"` for a responsive asymmetric editorial composition in groups of up to five projects. For a five-project group, `puzzleStyle` selects square, wide or portrait rhythm; an optional `puzzleNote` introduces a square black editorial tile. With a note, optional `puzzleAccent` adds a separately labelled, linked design-process image (title, eyebrow, href and authorised Media). Use the accent for studio/material process imagery rather than presenting it as a different project.
- projects: ordered project objects, slug, title, location, cover, optional `homeCover` (an alternate authorised detail image from that same project for home only), optional previewMedia, chapters, text alignment/layout/media, optional expandedBody, next.
- journal: optional editorial media carousel, each item with optional destination.
- footer: brand-specific narrative, verified contact link (optional), social/navigation links and legal note.
- labels: shared UI strings including project and gallery actions.

Template is deliberately not a hosted Gemini API integration: it is an editable local config, Zod contract and reusable prompt. A future server-side generator may pass this contract as structured output, validate before accepting, and save validated JSON only. No Gemini key is needed to preview/build.


### Film collections
Set optional `project.film` to an approved local video asset with a poster. Optional `archiveFilms` and `furniture` hold independent editorial video collections; each has title, description, notice, items and optional link. Each item must have a title, description and video Media asset. Use `filmLabels` for localised playback controls. Video is muted, plays only when requested or sufficiently visible, stops when out of view, and respects reduced motion. For a client, never reuse the sample YNOT furniture or study films unless authorised: use client-approved original media, accurately label visualisations and avoid claiming completed works.

For the video-led template, project films appear as the project hero and selected collection covers; videos play silently when visible and pause offscreen. Each stand-alone video surface supports tap/keyboard pause without playback chrome. Optional `archiveFilms.items[].afterCategory` and `furniture.afterCategory` place related films throughout the home narrative. Optional `footer.backgroundFilms` selects muted scenic background videos by route prefix, using the first item as the default. Keep approved media, posters and accessible fallback imagery.

The optional theme field `textSurface: "glass"` creates silver, frosted reflective section backgrounds from nearby approved media posters; the soft reflection moves with scroll without layout changes. `glassBackdrop` supplies an approved local fallback image. Use `textSurface: "plain"` to preserve a conventional solid theme. Reduced-motion mode keeps reflections still.

The `overlay-glass` theme directly layers translucent panels over actual images/films with backdrop blur, rather than replacing photographs with a solid tinted background. The fullscreen menu and route view transitions use progressive enhancement and retain accessible keyboard navigation. `studioPages` provides editable philosophy, services and a contact brief builder; set `contactEmail` only with an approved public studio address. Without an address the form copies/downloads the brief without sending. `experience` defines wide-image scenes, real image-relative hotspots, and approved furniture film titles. It is not a 3D scan or live in-room furniture replacement; future scene variants or 3D asset integrations would require approved assets.

Use `titleTreatment: "spaced"` with the system heading font for restrained lightweight uppercase typography and generous tracking; the wordmark keeps its own identity.

Optional `hero.walkthrough` switches the homepage opening to a sticky, scroll-controlled video. Configure an authorised silent MP4/poster, desktop and mobile screen lengths and cue text. Use frequent video keyframes (roughly every third of a second) for responsive seeking; scrolling forward and backward maps directly to the clip timeline. Reduced-motion mode shows the poster and keeps normal navigation.

Set `showCollectionLink: false` to remove View all from home category headers; category pages remain accessible from navigation. `linkUnderline: false` keeps editorial links unadorned. Omit the optional walkthrough cue to show only the subtle timeline progress line.

Square glass chapter narratives sit in normal document flow over a background from that chapter, so extended project descriptions remain fully readable and galleries are not obstructed. The project-image and film tiles stay edge to edge.


### Homepage editorial sections
Optional `homeEditorial` configures the tactile finish library, independent photo references and bathroom films. Each material includes a name, group, colour, procedural texture preset and proposed uses; those are illustrative design samples, not verified products. A reference image requires its own photographer, original source, licence and approved local media, clearly separated from client work. Bathroom films use local silent media with posters and descriptive titles; distinguish existing footage from animated conceptual studies. Category `puzzleNote` optionally takes tone (white or black), href and action text; a linked white note opens its section or page. The owner can replace or omit these sections when generating a client site.

Use `interludes[].tone` (dark or light) to alternate editorial blocks. The material library is horizontally navigable via touch, mouse drag/trackpad and keyboard without arrow buttons. Homepage project, reference and preview-film tiles use a deliberate mix of lateral entrances and quiet perspective flips, with reduced-motion support.

## Curated home
The optional `homeChapters` manifest defines the ordered sticky section index, titles, headings, editorial tone, internal collection links and selected tiles. Choose fewer representative assets with complementary palettes (cool exteriors, warmer interiors, neutrals and restrained accents). A tile may contain a local image/film or an editorial text link. `materials` layout renders the existing complete material library. Omitting `homeChapters` restores the original category-led homepage. Independent reference photographs open local detail pages in `/interior-studies`; preserve photographer credit and source/permission documentation in the manifest and asset ledger.

Optional `homeGlassInterludes` entries insert a real translucent backdrop-filtered panel after a named homepage chapter, with a local architectural scene, concise editorial copy and up to three internal links. Use sparingly between large photographic chapters.

Use the optional `collectionOpenings` map (keys include category slugs, projects, furniture, interior-studies and films) to select a dedicated edge-to-edge scene, title, concise editorial opening and rounded internal navigation links for each editorial archive. The five-project collection mosaics preserve all project entries and retain distinct cover photography.

### Collection moodboards and cinematic interludes
`editorialPalettes` maps collection IDs or project slugs to an editorial text tile, complementary background, photo reference with attribution, and three or four named material swatches. Use distinct colour schemes for each brand or project; never describe swatches as specified finishes unless the client confirms them. `homeFilmInterludes` places one or two local, silent clips after a named homepage chapter. Only use authorised footage, supply posters and creator/source credits, and keep client projects distinct from independent visual references. All optional sections can be omitted from another generated client template.
