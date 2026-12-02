# Single-job Studio Flow pilot

The production-only route is dormant unless a server-side `YNOT_SHOWCASE_PILOT_GRANT` contains an expiring SHA-256 digest of a random 32-byte bootstrap credential. No owner credential or storage credential is given to the worker. Store the raw bootstrap credential only in a protected worker secret. Never put it in a URL, chat, logs, or a commit.

1. With the bootstrap bearer, POST `{"action":"claim"}` to `/api/studio/showcases/pilot`. Do not retry generation if the response is lost. A create-only Blob write at one fixed pathname permits exactly one successful claim; nobody can reset a claim through this endpoint.
2. Use the returned claim bearer, not the bootstrap bearer, for GET of the exact catalogue item and for further calls. The claim lasts at most 30 minutes. Use the exact input image and submit one Google Flow generation only.
3. Verify product fidelity, then upload an H.264 MP4 to the returned pathname via `@vercel/blob/client` using the pilot route as `handleUploadUrl` and the claim bearer in its headers. The token can only write the one immutable MP4, expires in at most five minutes and cannot overwrite.
4. POST `{"action":"publish","productId":"<exact ID>"}` to the pilot route with the claim bearer. The server verifies the assigned Blob metadata and writes the public showcase registry row once. The registry row also immediately revokes the claim credential; the completed MP4 cannot be overwritten by any still-unexpired upload token.
5. Check the public registry, open the exact Studio card, confirm first-frame/video advance and the original photo thumbnail. No recurring worker is enabled by this pilot.

Test the permission and concurrency contract with `node scripts/test-studio-pilot.cjs`. Its mock storage is not a substitute for checking concurrent claims and playback on the deployed application.
