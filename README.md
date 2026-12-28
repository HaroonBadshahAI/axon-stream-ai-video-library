# Axon Stream AI Video Library

A YouTube content library and script bank featuring an interactive 3D Three.js character turntable, category filtering, search, copy-ready metadata blocks (title, hook text, description, hashtags, tags, transcript), and video/thumbnail uploads powered by **Vercel Blob**.

## Architecture

- **`public/`** — Static frontend (`index.html`, Three.js 3D turntable in `stage.js` / `cast3d.js` / `stage3d.js`, fonts, logo, and bundled `@vercel/blob/client`).
- **`api/videos.js`** — Vercel Node.js Function (`GET`, `POST`, `DELETE`) storing library metadata in Vercel Blob (`data/videos.json`), supporting single-item edits and atomic bulk JSON imports (`{ bulk: true, videos }`), and automatically cleaning up replaced/deleted media blobs.
- **`api/upload.js`** — Vercel Node.js Function generating scoped client upload tokens via `@vercel/blob/client` (`handleUpload`) for direct browser uploads up to 32 MB for videos and 10 MB for thumbnails.
- **`scripts/build.mjs`** — Bundles `@vercel/blob/client` into `public/blob-client.bundle.js` during `npm run build`.

## Import & Export JSON

Use the **Import JSON** and **Export JSON** buttons above the video grid to migrate your existing library from Claude (supports arrays, `{ videos: [...] }`, or ID-keyed maps) or download full JSON backups anytime.

## Environment Variables (Vercel)

- `BLOB_READ_WRITE_TOKEN` — Automatically provisioned when connecting a Vercel Blob store to your project.
- `LIBRARY_PASSCODE` *(optional)* — Set this in Vercel Project Settings to require a passcode before adding, editing, deleting, or uploading videos.

## Local Development

```bash
npm install
npm run build
```

You can preview the static frontend with any HTTP server serving `public/` (falls back to browser `localStorage` when `/api/videos` is not running), or use `vercel dev` with a linked Vercel Blob store.
