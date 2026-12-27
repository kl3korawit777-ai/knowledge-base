import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { remarkLessonBlocks } from './src/lib/remark-lesson-blocks';

/** โฟลเดอร์ที่เว็บตั้งอยู่ ถ้าย้ายไปโดเมนของตัวเองให้เปลี่ยนเป็น '' */
const base = '/knowledge-base';

export default defineConfig({
  site: 'https://kl3korawit777-ai.github.io',
  base: base || '/',
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath, [remarkLessonBlocks, { base }]],
      rehypePlugins: [rehypeKatex],
    }),
    shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' } },
  },
});
