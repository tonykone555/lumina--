# YNOT Originals pilot

YNOT-hosted 9:16 product clips live in Motion → YNOT, and on the matching product's detail modal. The existing Instagram, TikTok and YouTube sources are unchanged. The YNOT source appears only once at least one clip is released. Clips use the native player, an on-site poster, and a product deep link to the YNOT shopping world.

## Create and review a batch

Prerequisites: Python 3, Pillow, FFmpeg/ffprobe with libx264, and DejaVu Sans/Serif fonts on the render machine. Vercel does not need these packages.

- Add products with approved image rights to `data/product-motion-queue.json`. Use the Shopify product ID YNOT already assigns, a short title, and the Shopify CDN image URL for a photo draft.
- Run `python scripts/product-motion.py draft` to generate up to three missing photo drafts, or list explicit queue IDs (up to three). Each clip is five seconds, silent, 720×1280 H.264 with title graphics. Identical previously rendered jobs are reused. The photo renderer moves the camera over the original product image; it does not invent a new scene or call a paid model.
- Import an already titled and exported five-second Google Flow MP4: `python scripts/product-motion.py import-flow wolke-sofa /absolute/path/to/clip.mp4`. Its source type is labeled separately. The import does not sign in to Flow or consume credits.
- Review MP4s and posters in `.product-video-drafts/` (ignored by Git, not served by YNOT). No customer visit or scheduled task can cause generation or publish a draft.

## Release only approved films

After checking product identity, footage and rights, run `python scripts/product-motion.py stage <id>` for each approved film. It copies the video and poster into `public/product-motion/` and links the exact product ID in `data/product-motion-published.json`; this only changes the local checkout. Review the diff, deploy a preview and verify playback before merging. Do not copy unapproved MP4s to the public repository. To remove a film, remove its manifest entry and its two assets in the same release.

This small first batch uses deploy assets for simplicity. Move high-volume clips to object storage before scaling. For unattended AI generation, wire a supported image-to-video API with a separate private job queue, a fixed credit limit, and manual release approval. The Google Flow browser pilot is not an unattended API integration.

Pilot review note: the Wolke photo search result calls the pictured sofa a three-seater, but the live product detail resolver currently returns a four-seater and a different lead photo for the same catalog ID. Do not release that clip with a product link until the intended variant has been resolved and the link verified.

Studio uses the approved clip before the photo when both the exact product ID and the photographed image match. The current clip loops muted only while its card is facing forward; people can pause or switch to the still photo. Reduced-motion preferences prevent autoplay. A missing, mismatched, or failed film leaves the photo in place.
