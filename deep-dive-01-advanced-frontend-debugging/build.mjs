import { build } from 'esbuild';
import { mkdir, copyFile } from 'node:fs/promises';

await mkdir('dist', { recursive: true });

for (const file of [
  'index.html',
  'challenge.html',
  'measure.html',
  'lab.css',
  'SpaceGrotesk.ttf',
  'logo.svg',
])
  await copyFile('src/' + file, 'dist/' + file);

await build({
  entryPoints: [
    'src/measure.js',
    'src/challenge.js',
    'src/browser.js',
    'src/react.jsx',
    'src/vue.js',
    'src/angular.ts',
  ],
  outdir: 'dist',
  bundle: true,
  minify: true,
  sourcemap: true,
  target: 'es2022',
  define: {
    'process.env.NODE_ENV': '"production"',
    __VUE_OPTIONS_API__: 'false',
    __VUE_PROD_DEVTOOLS__: 'true',
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false',
  },
  tsconfigRaw: { compilerOptions: { experimentalDecorators: true } },
});

for (const file of ['clear.js', 'clear.html'])
  await copyFile('solutions/' + file, 'dist/' + file);
