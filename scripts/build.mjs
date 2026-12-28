import { build } from 'esbuild';

await build({
  stdin: {
    contents: "export { upload } from '@vercel/blob/client';",
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: 'iife',
  globalName: 'VercelBlobClient',
  platform: 'browser',
  minify: true,
  outfile: 'public/blob-client.bundle.js',
});

console.log('Built public/blob-client.bundle.js');
