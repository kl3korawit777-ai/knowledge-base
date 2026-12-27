import { getCollection, render, type CollectionEntry } from 'astro:content';
import { getSubject, type Kind, type Level, type Subject } from '../config';
import { link } from './link';

export interface Lesson {
  entry: CollectionEntry<'lessons'>;
  id: string;
  url: string;
  title: string;
  summary: string;
  level: Level;
  subject: Subject;
  tags: string[];
  updated: Date;
  kinds: Kind[];
  searchText: string;
}

/** บทเรียนทั้งหมดที่เผยแพร่ เรียงตามวิชา ระดับ และ order (ฉบับร่างเห็นเฉพาะตอน npm run dev) */
export async function getLessons(): Promise<Lesson[]> {
  const entries = await getCollection('lessons', ({ data }) => import.meta.env.DEV || !data.draft);
  const lessons = await Promise.all(
    entries.map(async (entry): Promise<Lesson> => {
      const extra = (await render(entry)).remarkPluginFrontmatter;
      // Astro แค่บันทึก log เมื่อแปลง Markdown ไม่สำเร็จ จึงต้องหยุด build เอง
      if (!Array.isArray(extra?.kinds))
        throw new Error(`แปลงบทเรียน ${entry.filePath} ไม่สำเร็จ ดูสาเหตุที่บรรทัด "Error rendering" ด้านบน`);
      return {
        entry,
        id: entry.id,
        url: link(`/lessons/${entry.id}/`),
        title: entry.data.title,
        summary: entry.data.summary,
        level: entry.data.level,
        subject: getSubject(entry.data.subject),
        tags: entry.data.tags,
        updated: entry.data.updated,
        kinds: extra.kinds,
        searchText: extra.searchText,
      };
    }),
  );
  return lessons.sort(
    (a, b) =>
      a.subject.id.localeCompare(b.subject.id) ||
      a.level.localeCompare(b.level) ||
      a.entry.data.order - b.entry.data.order ||
      a.title.localeCompare(b.title, 'th'),
  );
}

export const formatDate = (date: Date) =>
  date.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
