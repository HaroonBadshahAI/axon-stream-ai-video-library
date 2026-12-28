import { handleUpload } from '@vercel/blob/client';
import { metric } from '@vercel/functions';
import { checkPasscode } from './_lib/store.js';

const UPLOAD_RULES = {
  thumb: {
    allowedContentTypes: ['image/png', 'image/jpeg', 'image/webp'],
    maximumSizeInBytes: 10 * 1024 * 1024,
  },
  video: {
    allowedContentTypes: ['video/mp4', 'video/webm'],
    maximumSizeInBytes: 32 * 1024 * 1024,
  },
};

export async function POST(request) {
  const startedAt = performance.now();
  let kind = 'unknown';

  try {
    const body = await request.json();
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (_pathname, clientPayload) => {
        if (!checkPasscode(request)) {
          throw new Error('Invalid or missing library passcode.');
        }

        let parsed = {};
        if (clientPayload) {
          try {
            parsed = JSON.parse(clientPayload);
          } catch {
            throw new Error('Invalid upload metadata.');
          }
        }

        kind = parsed.kind === 'video' ? 'video' : 'thumb';
        const rules = UPLOAD_RULES[kind];

        return {
          allowedContentTypes: rules.allowedContentTypes,
          maximumSizeInBytes: rules.maximumSizeInBytes,
          addRandomSuffix: true,
          tokenPayload: JSON.stringify({ kind }),
        };
      },
      onUploadCompleted: async ({ blob }) => {
        console.log('Vercel Blob upload completed:', blob.pathname);
      },
    });

    metric('library.upload.token', 1, { outcome: 'success', kind });
    return Response.json(jsonResponse);
  } catch (error) {
    metric('library.upload.token', 1, { outcome: 'error', kind });
    const message = error?.message || 'Upload token generation failed.';
    const status = message.includes('passcode') ? 401 : 400;
    return Response.json({ error: message }, { status });
  } finally {
    metric('library.upload.duration_ms', performance.now() - startedAt, { kind });
  }
}
