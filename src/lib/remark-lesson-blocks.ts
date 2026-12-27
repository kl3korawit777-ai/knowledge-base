import { existsSync } from 'node:fs';
import { join } from 'node:path';
import katex from 'katex';
import type { Html, Paragraph, Root } from 'mdast';
import { visit, SKIP } from 'unist-util-visit';
import type { VFile } from 'vfile';
import { parse } from 'yaml';
import type { Kind } from '../config';

export interface Question {
  question: string;
  choices: string[];
  /** ลำดับของข้อที่ถูก เริ่มนับจาก 1 */
  answer: number;
  explain?: string;
}

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** ข้อความในควิซ: รองรับ $สมการ$ และ `โค้ด` */
function inline(text: string): string {
  return text
    .split(/(\$[^$\n]+\$|`[^`\n]+`)/)
    .map((part) => {
      if (/^\$.+\$$/.test(part)) return katex.renderToString(part.slice(1, -1));
      if (/^`.+`$/.test(part)) return `<code>${escapeHtml(part.slice(1, -1))}</code>`;
      return escapeHtml(part);
    })
    .join('');
}

export function youtubeId(url: string): string | null {
  const match = url.match(
    /^https?:\/\/(?:(?:www\.|m\.)?youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})(?![\w-])/,
  );
  return match?.[1] ?? null;
}

export function parseQuiz(source: string): Question[] {
  const data: unknown = parse(source);
  const items = Array.isArray(data) ? data : [data];
  return items.map((raw, i) => {
    const fail = (message: string): never => {
      throw new Error(`ควิซข้อ ${i + 1}: ${message}`);
    };
    if (!raw || typeof raw !== 'object') return fail('ต้องมี question, choices และ answer');
    const { question, choices, answer, explain } = raw as Record<string, unknown>;
    if (typeof question !== 'string' || !question.trim()) return fail('ไม่มี question');
    if (!Array.isArray(choices) || choices.length < 2) return fail('choices ต้องมีอย่างน้อย 2 ข้อ');
    if (choices.some((c) => c === null || typeof c === 'object'))
      return fail('มี choices ที่อ่านไม่ได้ ถ้าข้อความมีเครื่องหมาย : ให้ครอบด้วย "..."');
    if (typeof answer !== 'number' || !Number.isInteger(answer) || answer < 1 || answer > choices.length)
      return fail(`answer ต้องเป็นเลข 1 ถึง ${choices.length}`);
    if (explain != null && typeof explain === 'object')
      return fail('explain อ่านไม่ได้ ถ้าข้อความมีเครื่องหมาย : ให้ครอบด้วย "..."');
    return { question, choices: choices.map(String), answer, explain: explain == null ? undefined : String(explain) };
  });
}

function quizHtml(questions: Question[], id: string): string {
  return questions
    .map((q, i) => {
      const name = `${id}-${i + 1}`;
      const choices = q.choices
        .map((c, n) => `<label><input type="radio" name="${name}" value="${n + 1}" required><span>${inline(c)}</span></label>`)
        .join('');
      return (
        `<form class="quiz" data-answer="${q.answer}"><fieldset><legend>${inline(q.question)}</legend>${choices}</fieldset>` +
        `<button type="submit">ตรวจคำตอบ</button><div class="quiz-result" role="status"></div>` +
        `<div class="quiz-explain" hidden>${q.explain ? inline(q.explain) : ''}</div></form>`
      );
    })
    .join('');
}

const videoHtml = (id: string, title: string) =>
  `<figure class="video"><a class="video-play" href="https://www.youtube.com/watch?v=${id}" data-video="${id}" data-title="${escapeHtml(title)}">` +
  `<img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy" width="480" height="360">` +
  `<span>เล่นวิดีโอ</span></a><figcaption>${escapeHtml(title)}</figcaption></figure>`;

const pdfHtml = (url: string, title: string) => {
  const href = escapeHtml(url);
  return (
    `<figure class="pdf"><figcaption><strong>${escapeHtml(title)}</strong><span class="pdf-actions">` +
    `<a href="${href}" target="_blank" rel="noopener">เปิดไฟล์</a><a href="${href}" download>ดาวน์โหลด</a></span></figcaption>` +
    `<iframe src="${href}" title="${escapeHtml(title)}" loading="lazy"></iframe></figure>`
  );
};

/** บล็อก 3d: scene คือชื่อไฟล์ใน src/three/scenes/ ส่วน model คือไฟล์ .glb ใน public/files/ */
function sceneHtml(source: string, { publicDir, scenesDir, base }: { publicDir: string; scenesDir: string; base: string }) {
  const { scene, model, title, caption } = (parse(source) ?? {}) as Record<string, unknown>;
  if (typeof title !== 'string' || !title.trim()) throw new Error('บล็อก 3d ต้องมี title เพื่ออธิบายภาพ');
  if (!scene === !model) throw new Error('บล็อก 3d ต้องมี scene หรือ model อย่างใดอย่างหนึ่ง');
  let source3d: string;
  if (scene) {
    if (!/^[\w-]+$/.test(String(scene)) || !existsSync(join(scenesDir, `${scene}.ts`)))
      throw new Error(`ไม่พบฉาก src/three/scenes/${scene}.ts`);
    source3d = `data-scene="${scene}"`;
  } else {
    if (!/^\/files\/.+\.glb$/i.test(String(model))) throw new Error('model ต้องเป็นไฟล์ .glb เช่น /files/heart.glb');
    if (!existsSync(join(publicDir, decodeURIComponent(String(model))))) throw new Error(`ไม่พบไฟล์ public${model}`);
    source3d = `data-model="${escapeHtml(base + model)}"`;
  }
  const name = escapeHtml(title);
  return (
    `<figure class="three" ${source3d}><div class="three-stage" tabindex="0" role="img" aria-label="${name} ใช้ปุ่มลูกศรเพื่อหมุนภาพ">` +
    `<p class="three-note">ภาพ 3D ต้องเปิด JavaScript</p></div><div class="three-controls"></div>` +
    `<figcaption><strong>${name}</strong>${caption ? ` ${inline(String(caption))}` : ''}</figcaption></figure>`
  );
}

function textOf(node: unknown): string {
  const n = node as { type?: string; value?: string; children?: unknown[] };
  if (n.type === 'html') return '';
  if (typeof n.value === 'string') return n.value;
  const separator = ['paragraph', 'heading', 'link', 'text', 'strong', 'emphasis', 'delete'].includes(n.type ?? '') ? '' : ' ';
  return (n.children ?? []).map(textOf).join(separator);
}

/** ลิงก์ที่อยู่ลำพังในย่อหน้าของตัวเอง */
function loneLink(node: Paragraph): { url: string; title: string } | null {
  const children = node.children.filter((c) => !(c.type === 'text' && !c.value.trim()));
  const only = children[0];
  if (children.length !== 1 || !only) return null;
  if (only.type === 'link') {
    const text = textOf(only).trim();
    return { url: only.url, title: text === only.url ? '' : text };
  }
  if (only.type === 'text' && /^https?:\/\/\S+$/.test(only.value.trim())) return { url: only.value.trim(), title: '' };
  return null;
}

/**
 * แปลงลิงก์ YouTube, ลิงก์ PDF และบล็อก ```quiz กับ ```3d ในบทเรียน
 * พร้อมส่งชนิดเนื้อหา (kinds) และข้อความล้วน (searchText) ให้หน้าเว็บใช้ต่อ
 */
export function remarkLessonBlocks({ publicDir = join(process.cwd(), 'public'), scenesDir = join(process.cwd(), 'src/three/scenes'), base = '' } = {}) {
  return (tree: Root, file: VFile) => {
    const kinds = new Set<Kind>();
    let quizzes = 0;
    const html = (value: string): Html => ({ type: 'html', value });
    const searchText = textOf({
      ...tree,
      children: tree.children.filter((n) => !(n.type === 'code' && (n.lang === 'quiz' || n.lang === '3d'))),
    }).replace(/\s+/g, ' ').trim();

    visit(tree, (node, index, parent) => {
      if (!parent || index === undefined) return;
      if (node.type === 'code' && (node.lang === 'quiz' || node.lang === '3d')) {
        try {
          parent.children[index] = html(
            node.lang === '3d'
              ? sceneHtml(node.value, { publicDir, scenesDir, base })
              : quizHtml(parseQuiz(node.value), `quiz-${++quizzes}`),
          );
        } catch (error) {
          throw new Error(`${file.path ?? 'บทเรียน'} บรรทัด ${node.position?.start.line}: ${(error as Error).message}`);
        }
        kinds.add(node.lang as 'quiz' | '3d');
        return SKIP;
      }
      if ((node.type === 'link' || node.type === 'image' || node.type === 'definition') && /^\/(?!\/)/.test(node.url))
        node.url = base + node.url;
      if (node.type !== 'paragraph') return;
      const link = loneLink(node);
      if (!link) return;
      const video = youtubeId(link.url);
      if (video) {
        parent.children[index] = html(videoHtml(video, link.title || 'วิดีโอประกอบบทเรียน'));
        kinds.add('video');
        return SKIP;
      }
      if (/^\/files\/.+\.pdf$/i.test(link.url)) {
        if (!existsSync(join(publicDir, decodeURIComponent(link.url))))
          throw new Error(`${file.path ?? 'บทเรียน'} บรรทัด ${node.position?.start.line}: ไม่พบไฟล์ public${link.url}`);
        parent.children[index] = html(pdfHtml(base + link.url, link.title || 'เอกสารประกอบบทเรียน'));
        kinds.add('pdf');
        return SKIP;
      }
    });

    const data = file.data as { astro?: { frontmatter?: Record<string, unknown> } };
    data.astro ??= {};
    data.astro.frontmatter = { ...data.astro.frontmatter, kinds: [...kinds], searchText };
  };
}
