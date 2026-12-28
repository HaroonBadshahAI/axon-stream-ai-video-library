import { del, get, put } from '@vercel/blob';

const INDEX_PATH = 'data/videos.json';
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
  const result = await get(INDEX_PATH, { access: 'public', useCache: false });
  if (!result || result.statusCode !== 200 || !result.stream) {
    return [];
  }
  const data = await new Response(result.stream).json();
  return Array.isArray(data) ? data : [];
}

export async function writeVideos(videos) {
  await put(INDEX_PATH, JSON.stringify(videos), {
    access: 'public',
    allowOverwrite: true,
    addRandomSuffix: false,
    contentType: 'application/json',
    cacheControlMaxAge: 0,
  });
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
