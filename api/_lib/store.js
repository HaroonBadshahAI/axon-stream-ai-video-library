import { del, list, put } from '@vercel/blob';

const SNAPSHOT_PREFIX = 'data/index-';
const LEGACY_INDEX_PATH = 'data/videos.json';
const ALLOWED_FIELDS = new Set([
  'id',
  'title',
  'label',
  'format',
  'heading',
  'description',
  'hashtags',
  'tags',
  'transcript',
  'categories',
  'order',
  'thumb',
  'video',
  'poster',
  'updatedAt',
]);

export function checkPasscode(request) {
  const required = process.env.LIBRARY_PASSCODE;
  if (!required) return true;
  const supplied = request.headers.get('x-library-passcode') || '';
  return supplied === required;
}

export function isBlobUrl(value) {
  if (typeof value !== 'string' || !value) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname.endsWith('.blob.vercel-storage.com');
  } catch {
    return false;
  }
}

export function sanitizePatch(raw) {
  const clean = {};
  for (const [key, value] of Object.entries(raw || {})) {
    if (!ALLOWED_FIELDS.has(key)) continue;
    if (key === 'categories') {
      clean.categories = Array.isArray(value)
        ? value.filter((item) => typeof item === 'string').slice(0, 12)
        : [];
    } else if (key === 'order') {
      const n = Number(value);
      if (Number.isFinite(n)) clean.order = n;
    } else if (value === null || value === undefined) {
      clean[key] = '';
    } else if (typeof value === 'string') {
      clean[key] = value.slice(0, 100000);
    }
  }
  return clean;
}

export async function readVideos() {
  const { blobs } = await list({ prefix: 'data/' });
  const snapshots = blobs
    .filter((b) => b.pathname.startsWith(SNAPSHOT_PREFIX))
    .sort((a, b) => b.pathname.localeCompare(a.pathname));

  const target =
    snapshots[0] || blobs.find((b) => b.pathname === LEGACY_INDEX_PATH);
  if (!target) {
    return [];
  }

  const res = await fetch(target.url, { cache: 'no-store' });
  if (res.status === 404) return [];
  if (!res.ok) {
    throw new Error(`Failed to fetch library snapshot (${res.status})`);
  }
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

export async function writeVideos(videos) {
  const { blobs } = await list({ prefix: 'data/' });
  const staleUrls = blobs
    .filter(
      (b) =>
        b.pathname.startsWith(SNAPSHOT_PREFIX) ||
        b.pathname === LEGACY_INDEX_PATH,
    )
    .map((b) => b.url);

  const stamp = String(Date.now()).padStart(15, '0');
  const rand = Math.random().toString(36).slice(2, 8);
  const pathname = `${SNAPSHOT_PREFIX}${stamp}-${rand}.json`;

  await put(pathname, JSON.stringify(videos), {
    access: 'public',
    addRandomSuffix: false,
    contentType: 'application/json',
  });

  if (staleUrls.length) {
    try {
      await del(staleUrls);
    } catch (error) {
      console.error('Failed to prune old index snapshots:', error);
    }
  }
}

export async function deleteBlobUrls(urls) {
  const valid = urls.filter(isBlobUrl);
  if (!valid.length) return;
  try {
    await del(valid);
  } catch (error) {
    console.error('Failed to delete unused blob assets:', error);
  }
}
