import { build } from 'esbuild';
import { mkdir, copyFile } from 'fs/promises';
import { existsSync } from 'fs';

await build({
  entryPoints: ['src/widget.ts'],
  bundle: true,
  minify: true,
  format: 'iife',
  outfile: 'dist/widget.js',
  platform: 'browser',
  target: 'es2017',
});

// Copy to apps/web/public
const publicDir = '../../apps/web/public';
if (!existsSync(publicDir)) {
  await mkdir(publicDir, { recursive: true });
}
try {
  await copyFile('dist/widget.js', publicDir + '/widget.js');
  console.log('Widget copied to apps/web/public/widget.js');
} catch (e) {
  console.log('Note: Could not copy to public dir:', e.message);
}
