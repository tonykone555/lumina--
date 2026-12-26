# Villa Oliva spherical tour

Original AI-generated conceptual illustrations (living room, kitchen, bedroom, bathroom, dining room and terrace), not measured or captured photographs of a completed property. Generated as 1774 × 887 equirectangular textures; stored locally as optimized WebP. Generated scenes are visual concepts and may not precisely match other villa gallery angles.

The WebGL renderer maps longitude and latitude onto a perspective camera. Edit the room manifest at the top of `public/interactive-villas/panorama.js` to add or replace room images and doorway connections. For real client projects use true 2:1 360×180 panoramas rendered from the architect’s model or captured on site with a spherical camera. Viewers turn from a fixed camera point; room links move between capture points. Unsupported WebGL devices use a draggable flat panorama preview.

Open `/interactive-villas/panorama.html` directly or select Villa Oliva in the masterplan, then Explore 360°. The homepage Immersive Experiences chapter embeds the same viewer in opt-in interaction mode, allowing normal scrolling until the visitor taps Explore. The six-room rail loads individual rooms on demand, with an adjacent room preloaded.
