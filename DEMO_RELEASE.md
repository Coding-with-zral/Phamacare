# PharmaCare public synthetic demo
This isolated release is based on latest main 336ba16e04cf0d35e80784441d7bfe5605ae6fb8 and incorporates the reviewed security tree edeb0b5aaa1bed7c6e9b2719571b567fa973bde2 (draft PR #2). This is not a production pharmacy.

## Build
```bash
cd frontend
npm ci --ignore-scripts
npm test
npm run build
```
This demo's sole API is an in-memory TypeScript fixture. No VITE_API_URL needs to be configured. No live API or storage, account/signup, prescriptions, dosage advice, payment, dispatch, external font, clinical or production data access. Refresh clears fictional state.

## Static targets only
- Existing Cloudflare Pages project **pharmacare**: direct upload the ZIP containing the compiled contents of frontend/dist at archive root. SPA _redirects and _headers included. Do not upload source or a parent folder.
- Existing separate Worker **phamacare**: use the root wrangler.jsonc with assets.directory=frontend/dist and SPA fallback. Dry run first with the locally installed pinned Wrangler. The only target name is phamacare; no API Worker, D1, R2, secret or provider integration.
- No production deploy, DB migration or branch merge is part of this review. Any authorized static demo publish must preserve the existing project names and use only the verified compiled artifacts.
- **pharmacare-api** is out of scope for static publication and must remain unchanged.
