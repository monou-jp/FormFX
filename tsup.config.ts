import { copyFileSync } from 'node:fs';
import { defineConfig } from 'tsup';

export default defineConfig([
  // npm 向け: ESM (.js) / CommonJS (.cjs) + 型定義
  {
    entry: {
      index: 'src/index.ts',
      editor: 'src/editor/index.ts',
    },
    format: ['esm', 'cjs'],
    dts: true,
    clean: false,
    minify: true,
    sourcemap: true,
    target: 'es2019',
    outExtension({ format }) {
      return { js: format === 'cjs' ? '.cjs' : '.js' };
    },
    async onSuccess() {
      copyFileSync('src/editor/editor.css', 'dist/editor.css');
    },
  },
  // <script> タグ向け: window.FormFx
  {
    entry: {
      index: 'src/index.ts',
    },
    format: ['iife'],
    globalName: 'FormFx',
    minify: true,
    sourcemap: true,
    target: 'es2019',
    outExtension() {
      return { js: '.global.js' };
    },
    // `new FormFx(form)` と `new FormFx.FormFx(form)` の両方で使えるようにする
    footer: {
      js: 'if(typeof FormFx==="object"&&FormFx&&FormFx.FormFx){FormFx=Object.assign(FormFx.FormFx,FormFx);}',
    },
  },
]);
