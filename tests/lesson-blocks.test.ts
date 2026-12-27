import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import type { Root } from 'mdast';
import { VFile } from 'vfile';
import { describe, expect, it } from 'vitest';
import { parseQuiz, remarkLessonBlocks, youtubeId } from '../src/lib/remark-lesson-blocks';

const publicDir = mkdtempSync(join(tmpdir(), 'lesson-'));
mkdirSync(join(publicDir, 'files'));
writeFileSync(join(publicDir, 'files', 'a.pdf'), '');

function run(markdown: string, base = '') {
  const file = new VFile({ value: markdown, path: 'lessons/ทดสอบ.md' });
  const processor = unified().use(remarkParse).use(remarkLessonBlocks, { publicDir, base });
  const tree = processor.runSync(processor.parse(file), file) as Root;
  const html = tree.children.map((n) => (n.type === 'html' ? n.value : '')).join('');
  const extra = (file.data as any).astro.frontmatter as { kinds: string[]; searchText: string };
  const urls = tree.children.flatMap((n) => (n.type === 'paragraph' ? n.children : [])).flatMap((n) => (n.type === 'link' ? [n.url] : []));
  return { html, urls, ...extra };
}

describe('วิดีโอ', () => {
  it.each([
    'https://www.youtube.com/watch?v=WUvTyaaNkzM',
    'https://www.youtube.com/watch?list=abc&v=WUvTyaaNkzM&t=5',
    'https://youtu.be/WUvTyaaNkzM?si=x',
    'https://www.youtube.com/shorts/WUvTyaaNkzM',
  ])('อ่านรหัสจาก %s', (url) => expect(youtubeId(url)).toBe('WUvTyaaNkzM'));
  it('ไม่รับเว็บอื่น', () => expect(youtubeId('https://notyoutube.com/watch?v=WUvTyaaNkzM')).toBeNull());
  it('แปลงทั้งลิงก์เปล่าและลิงก์มีชื่อ', () => {
    expect(run('https://youtu.be/WUvTyaaNkzM').html).toContain('data-video="WUvTyaaNkzM"');
    expect(run('[ชื่อคลิป](https://youtu.be/WUvTyaaNkzM)').html).toContain('<figcaption>ชื่อคลิป</figcaption>');
  });
  it('ไม่แปลงลิงก์ที่อยู่กลางประโยค', () =>
    expect(run('ดู [คลิป](https://youtu.be/WUvTyaaNkzM) นี้').kinds).toEqual([]));
});

describe('PDF', () => {
  it('แปลงเป็นตัวดูเอกสาร', () => {
    const out = run('[ชีต](/files/a.pdf)');
    expect(out.html).toContain('<iframe src="/files/a.pdf"');
    expect(out.kinds).toEqual(['pdf']);
  });
  it('เติม base ให้ PDF', () =>
    expect(run('[ชีต](/files/a.pdf)', '/web').html).toContain('<iframe src="/web/files/a.pdf"'));
  it('เติม base ให้ลิงก์ภายในเท่านั้น', () => {
    const urls = run('ดู [ก](/lessons/x/) [ข](https://a.com/) [ค](#y)', '/web').urls;
    expect(urls).toEqual(['/web/lessons/x/', 'https://a.com/', '#y']);
  });
  it('แจ้งชื่อบทเรียนเมื่อไม่มีไฟล์', () =>
    expect(() => run('[ชีต](/files/none.pdf)')).toThrow(/ทดสอบ\.md.*none\.pdf/));
});

describe('ควิซ', () => {
  const quiz = (body: string) => '```quiz\n' + body + '\n```';
  it('แปลงและไม่ใส่คำถามในผลค้นหา', () => {
    const out = run('เนื้อหา\n\n' + quiz('- question: "1 < 2 และ $x^2$"\n  choices: [ใช่, ไม่ใช่]\n  answer: 1\n  explain: เพราะ'));
    expect(out.html).toContain('data-answer="1"');
    expect(out.html).toContain('1 &lt; 2');
    expect(out.html).toContain('class="katex"');
    expect(out.kinds).toEqual(['quiz']);
    expect(out.searchText).toBe('เนื้อหา');
  });
  it('แจ้งชื่อไฟล์ บรรทัด และข้อที่ผิด', () =>
    expect(() => run('ก\n\n' + quiz('- question: ก\n  choices: [ข, ค]\n  answer: 3'))).toThrow(
      /ทดสอบ\.md บรรทัด 3: ควิซข้อ 1: answer/,
    ));
  it.each(['', '- question: ก\n  choices: [ข]\n  answer: 1', '- question: ก\n  choices:\n    - ข: ค\n    - ง\n  answer: 1'])(
    'ไม่รับรูปแบบผิด %#',
    (source) => expect(() => parseQuiz(source)).toThrow(/ควิซข้อ 1/),
  );
});
