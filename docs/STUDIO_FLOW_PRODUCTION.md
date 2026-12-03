# YNOT Studio: sequential Flow publication

The catalogue is the verified 30-piece list; the original Morsbach route and its existing video stay unchanged. `/api/studio/showcases/production?productId=...` only accepts the other allowlisted IDs. Configure production with `YNOT_SHOWCASE_PRODUCTION_GRANTS`, an array of at most five objects with `productId`, `digest` (SHA-256 of a distinct 32-byte URL-safe bearer) and `expiresAt` (epoch milliseconds). The secret store holds only verifiers. Keep the raw credentials outside the repository and logs. A change to this environment variable requires a new production deployment. Do not fetch or use the broad operator secret.

1. Verify the preceding product's real Studio playback before starting the next. The route also rejects out-of-order claims until the preceding product is published.
2. POST `{"action":"claim"}` using only the selected product's bootstrap bearer. An atomic, create-only claim burns the per-job grant. Keep the returned scoped token private, valid for at most 30 minutes and immediately invalidated by the completed showcase. Do not start a second clip after an uncertain submission; expired or failed claims stop for review.
3. Recheck the returned catalogue photo, product ID, duration, and credit budget. Submit one 5-second 9:16 Flow clip only, up to 15 included credits. QA start, middle and end against the exact product image. Do not publish a changed product.
4. Sign and upload exactly the assigned MP4 pathname using `@vercel/blob/client`, `access: "public"` and the scoped Authorization header. Upload tokens last at most five minutes and cannot overwrite a path.
5. POST `{"action":"publish","productId":"<exact ID>","accuracyVerified":true}` with the claim token. This creates the exact product registry record once. Verify the mute/loop, original photo gallery and SHARE deep link in Studio before moving on.

`node scripts/test-studio-production.cjs` mocks storage to test concurrency, per-product boundaries, order, scoped media operations, approval gate, expiry, and revocation. Test the original route separately with `node scripts/test-studio-pilot.cjs`.

### Owner-reviewed skips (December 3, 2026)

The exact catalogue IDs and reasons for rejected renders are recorded in
`data/merchant/ynot-studio-showcase-reviewed-skips.json`. These entries are
not published and are not eligible for production upload grants. A claim still
requires the nearest preceding **non-skipped** product to be published; a
missing or otherwise unpublished product is not an implicit skip. No Blob
record or placeholder video is created for a skipped item. Any future replacement
requires a deliberate review and removal of that entry before it can receive
authorization.
