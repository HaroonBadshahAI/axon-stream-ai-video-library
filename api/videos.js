import { metric, waitUntil } from '@vercel/functions';
import {
  checkPasscode,
  deleteBlobUrls,
  readVideos,
  sanitizePatch,
  writeVideos,
} from './_lib/store.js';

const ID_RE = /^[a-zA-Z0-9_-]{1,64}$/;

function json(data, status = 200) {
  return Response.json(data, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  });
}

export async function GET() {
  const startedAt = performance.now();
  try {
    const videos = await readVideos();
    metric('library.videos.list', 1, { outcome: 'success' });
    return json({
      videos,
      passcodeRequired: Boolean(process.env.LIBRARY_PASSCODE),
    });
  } catch (error) {
    metric('library.videos.list', 1, { outcome: 'error' });
    console.error('GET /api/videos failed:', error);
    return json(
      { error: error?.message || 'Could not load videos from Vercel Blob.' },
      500,
    );
  } finally {
    metric('library.videos.duration_ms', performance.now() - startedAt, {
      method: 'GET',
    });
  }
}

export async function POST(request) {
  const startedAt = performance.now();
  if (!checkPasscode(request)) {
    metric('library.videos.save', 1, { outcome: 'unauthorized' });
    return json({ error: 'Invalid or missing library passcode.' }, 401);
  }

  try {
    const body = await request.json();

    // Bulk JSON import: upsert up to 500 records in one atomic write
    if (body?.bulk && Array.isArray(body.videos)) {
      const incoming = body.videos.slice(0, 500);
      const videos = await readVideos();
      const byId = new Map(videos.map((item) => [item.id, item]));
      let maxOrder = videos.reduce((m, v) => Math.max(m, Number(v.order) || 0), 0);
      let imported = 0;

      for (let i = 0; i < incoming.length; i++) {
        const raw = incoming[i];
        if (!raw || typeof raw !== 'object') continue;
        const patch = sanitizePatch(raw);
        const rawId = typeof raw.id === 'string' ? raw.id.trim() : '';
        const id = ID_RE.test(rawId)
          ? rawId
          : 'imp_' + Date.now().toString(36) + '_' + i.toString(36);
        delete patch.id;

        if (!String(patch.title || '').trim() && !String(patch.label || '').trim()) {
          continue;
        }
        if (patch.order === undefined && !byId.has(id)) {
          patch.order = ++maxOrder;
        }

        const prev = byId.get(id) || {};
        byId.set(id, {
          ...prev,
          ...patch,
          id,
          updatedAt: new Date().toISOString(),
        });
        imported++;
      }

      const nextList = [...byId.values()];
      await writeVideos(nextList);

      metric('library.videos.import', 1, { outcome: 'success' });
      metric('library.videos.import_count', imported);
      return json({ ok: true, imported, videos: nextList });
    }

    const id = typeof body?.id === 'string' ? body.id.trim() : '';
    if (!ID_RE.test(id)) {
      metric('library.videos.save', 1, { outcome: 'invalid' });
      return json({ error: 'Invalid video ID.' }, 400);
    }

    const patch = sanitizePatch(body);
    delete patch.id;

    const videos = await readVideos();
    const idx = videos.findIndex((item) => item.id === id);
    const prev = idx >= 0 ? videos[idx] : null;
    const next = {
      ...(prev || {}),
      ...patch,
      id,
      updatedAt: new Date().toISOString(),
    };

    if (idx >= 0) {
      videos[idx] = next;
    } else {
      videos.push(next);
    }

    await writeVideos(videos);

    // Clean up replaced thumbnail or video blobs to conserve storage quota.
    if (prev) {
      const obsolete = [];
      for (const field of ['thumb', 'video', 'poster']) {
        if (prev[field] && patch[field] && prev[field] !== patch[field]) {
          obsolete.push(prev[field]);
        }
      }
      if (obsolete.length) {
        waitUntil(deleteBlobUrls(obsolete));
      }
    }

    metric('library.videos.save', 1, { outcome: 'success' });
    return json({ ok: true, video: next });
  } catch (error) {
    metric('library.videos.save', 1, { outcome: 'error' });
    console.error('POST /api/videos failed:', error);
    return json(
      { error: error?.message || 'Could not save video.' },
      500,
    );
  } finally {
    metric('library.videos.duration_ms', performance.now() - startedAt, {
      method: 'POST',
    });
  }
}

export async function DELETE(request) {
  const startedAt = performance.now();
  if (!checkPasscode(request)) {
    metric('library.videos.delete', 1, { outcome: 'unauthorized' });
    return json({ error: 'Invalid or missing library passcode.' }, 401);
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = (searchParams.get('id') || '').trim();
    if (!ID_RE.test(id)) {
      metric('library.videos.delete', 1, { outcome: 'invalid' });
      return json({ error: 'Invalid video ID.' }, 400);
    }

    const videos = await readVideos();
    const target = videos.find((item) => item.id === id);
    if (!target) {
      metric('library.videos.delete', 1, { outcome: 'not_found' });
      return json({ ok: true });
    }

    const remaining = videos.filter((item) => item.id !== id);
    await writeVideos(remaining);

    const assetsToRemove = [target.thumb, target.video, target.poster].filter(Boolean);
    if (assetsToRemove.length) {
      waitUntil(deleteBlobUrls(assetsToRemove));
    }

    metric('library.videos.delete', 1, { outcome: 'success' });
    return json({ ok: true });
  } catch (error) {
    metric('library.videos.delete', 1, { outcome: 'error' });
    console.error('DELETE /api/videos failed:', error);
    return json(
      { error: error?.message || 'Could not delete video.' },
      500,
    );
  } finally {
    metric('library.videos.duration_ms', performance.now() - startedAt, {
      method: 'DELETE',
    });
  }
}
