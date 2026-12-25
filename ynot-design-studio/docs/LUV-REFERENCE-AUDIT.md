# LUV Studio — public frontend reference audit

**Access date:** 2026-12-25. Primary sources: [Spanish homepage](https://luv.studio/es), [The One Hotel project](https://luv.studio/es/projects/The-One-Hotel). Also [Anima URL import limitations](https://docs.animaapp.com/docs/starting-from-a-url) and [Anima MCP](https://docs.animaapp.com/docs/anima-mcp).

## Method / boundaries

The supplied Anima remote MCP endpoint returned HTTP 401 to a standards-compliant unauthenticated initialize request: a separate OAuth authorization is required. The previous free Anima playground generated the homepage (30 files; 47 detected linked pages, one page import allowed by the free plan), but the account UI gated download and GitHub export behind a paid plan. No paid upgrade, private API, credential extraction, or export bypass was attempted. Anima's documentation also says its URL importer does not preserve complex transitions.

Instead we inspected the live, public page in Chrome using the accessibility tree, rendered DOM tag hierarchy, computed CSS, visible screenshots, accessible CSS media rules and scrolling on the real project page. We recorded measurements at a 1363 × 936 browser viewport (content area ~1348px). Responsive breakpoints are observed CSS rules, not a claim that every breakpoint or every mobile route was visually inspected. Some project gallery images hydrated progressively when scrolling; full asset inventory, source component implementation, proprietary font files and private backend are outside scope. No LUV photos, videos, logos, fonts, text or bundled source are included in this template.

## Homepage

Observed hierarchy, simplified (not a verbatim copy):

```text
header > nav (brand, three group links)
main
  section: segmented cinematic media hero (two overlaid video elements)
    headline and media control
  section: studio introduction
    small eyebrow, display headline, descriptive text, category links
  section: featured category 1 (houses/villas)
    article: text panel with category heading and link
    article: primary visual card
    article: modular grid of further project links
    mobile grid alternative
  section: featured category 2 (apartments)
    same editorial row + gallery grid
  section: featured category 3 (hotels/developments)
    same editorial row + gallery grid
  section: press/publication feature
    title + media carousel + previous/next controls
footer
  contact CTA, project/group/studio/language/social/contact links, legal links
```

- Full-bleed hero measured 1348 × 936 CSS px. A title in the lower-left and right-side controls sit on the image; no card borders or boxed header. Hero uses two absolutely-positioned stacked muted, cover-sized videos with visibility changing between segments. Feature videos use muted looping autoplay and opacity transitions. No source footage is reused here.
- At the second section, introduction has left-aligned text and a horizontal category nav; categories contain primary featured media followed by an asymmetric grid of cards. The publicly rendered homepage listed 8 villa projects, 6 apartment projects and 9 hotels/developments. A press carousel is horizontally navigable and visually uses a media-rich tile.
- First category at the measured desktop size: 120px outer gutters (1108px inner width), 363px type panel + 735px visual area, ~10px separation. Text panel computed padding 60px top/bottom/left and 80px right. Category section vertical margins 80px. Card titles ~12px, line-height 17px.
- The hero uses white wordmark/nav overlay, serif headline and a minimal control. Project page header becomes solid after scrolling. The source has small dropdown affordances and an expandable contact action.

## Project page: The One Hotel

Observed hierarchy:

```text
header > nav (project categories + dropdowns)
main
  section: project hero, centered H1, location and category
  nav: breadcrumbs
  section: editorial title + introductory body text + modular gallery
  section: title + body + single/double gallery
  ... repeatable chapters for different spaces ...
  section: next project image and title
footer: contact + navigation
```

- At desktop, the hero was 1348 × 750px, with centered display title 70px / 65px line height, and location/category text. The main narrative sits on white/warm off-white.
- Breadcrumbs use 12px / 17px type, 60px top margin, 120px gutters. Chapter sections computed padding 80px top, 120px bottom and 120px sides. Headline 50px / 50px with 25px top margin and 20px bottom margin; body text uses the regular sans face. Observed chapter grids used single-column 1108px, a two-column pair (549px + 549px), and three columns (~362.7px each), with ~10px gutters. Gallery wrapper begins 60px after text; mobile-only wrapper computed margin 50px.
- Chapters cover distinct areas of one development and use expandable text in some cases. Following project CTA provides a continuous portfolio journey. Some imagery arrives after scrolling; measured grid heights changed as media hydrated. The template reserves image aspect ratios to avoid this layout jump.
- Navigation changes from transparent white over hero to a compact solid light header after scrolling. Rendered CSS exposed a hero-title reveal, project-page fade-in/fade-out classes, 0.45s bottom transition on hero title wrapper, 0.2s menu/marker transitions, 0.3s card action width/opacity transition and 0.5s image opacity transition. Exact internal route animation state machine was not retrieved. Template recreates equivalent motion language using independent CSS/IntersectionObserver and native client navigation; no proprietary JS copied.

## Typography and responsive CSS

| Observed token | Desktop value | Original template counterpart |
|---|---|---|
| body font | Apercu Pro, 16px, weight 400 | System humanist sans; configurable |
| display face | Clearface ITC Pro, regular | Georgia/serif or configurable system face |
| section H2 | 50px, 50px line, −1px tracking | Fluid 38–66px, adjustable scale |
| project hero H1 | 70px, 65px line | Fluid 55–90px |
| section labels | ~13px uppercase, 1.5px tracking | 11px tracked eyebrow |
| container gutters | 120px on inspected desktop | 22px–118px adaptive, configurable |
| section rhythm | 80px top / 120px bottom | configurable section-space 112px |
| image grid gaps | 10px | 10px desktop, mobile single column |

Readable media queries include max-width 380, 767, 768, 900 and 1199px; min-width 768, 769, 900/901, 951, 1001, 1100, 1151, 1200, 1251, 1301, 1361, 1441, 1920, 2121 and 2161px depending on the component; and prefers-reduced-motion. One stylesheet exposed width < 678px. The rendered DOM includes separate desktop/mobile grid and footer variants. These rules are not a universal single breakpoint system. Our independent implementation consolidates selected breakpoints to 380, 767, 1000 and 1450px for maintainability and tests real mobile dimensions.

## Reusable architecture — design translation

- **Header:** transparent over image, solid on scroll, independent navigation and keyboard-friendly expanding mobile menu.
- **Hero:** full-screen selectable, muted poster-backed video or original stills, pause/next/previous, stops outside viewport; respects reduced motion.
- **Editorial category:** re-orderable categories, lead project, masonry/equal/editorial grid choices; data-driven.
- **Project index / collection / project detail:** generated by Next.js dynamic routes, original text, location, configurable story chapters and a next-project chain.
- **Chapter gallery:** single, double, triple or offset composition; full-screen accessible dialog, keyboard, swipe and local media fallbacks.
- **Journal:** optional horizontal editorial carousel with touch and previous/next controls.
- **Footer:** configurable link groups, title, optional real contact, social links and notice. No fictional awards or built-project claims.
- **Gemini handoff:** validated structured content, safe local media URLs, allowlisted internal links, theme tokens, motion controls and descriptive alt/credit for every asset. The master renders client data rather than asking Gemini to regenerate component code.

The goal is comparable richness and reusable editorial design, not an unauthorized copy of LUV intellectual property or an exact reconstruction of its source code.
