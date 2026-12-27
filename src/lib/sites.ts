import { sites } from '../config';
import type { SearchDoc } from './search';

export type SiteId = (typeof sites)[number]['id'];
export interface SiteDoc extends SearchDoc {
  site: SiteId;
  url: string;
}
type Item = Omit<SiteDoc, 'id' | 'site' | 'url'> & { path: string };

/** ตัดอักขระควบคุมการตัดบรรทัดที่มองไม่เห็น ซึ่งทำให้ค้นคำไม่เจอ */
const clean = (text?: string) => (text ?? '').replace(/[\u200B\u2060\uFEFF]/g, '').replace(/\s+/g, ' ').trim();

interface Organism { id: string; sci: string; th?: string; en?: string; rd?: string; sm?: string[]; q?: string; sy?: string[] }
interface Article { slug: string; title: string; dek?: string; title_en?: string; dek_en?: string; category?: string; status?: string }
interface Drug { id: string; th: string; en: string; brands?: string[]; synonyms?: string[] }

/** ไฟล์ดัชนีของแต่ละเว็บ และวิธีแปลงให้ค้นด้วยกันได้ */
const adapters: Record<SiteId, { index: string; read: (data: never) => Item[] }> = {
  microsearch: {
    index: 'data/index.json',
    read: (data: Organism[]) =>
      data.map((o) => ({
        path: `#${encodeURIComponent(o.id)}`,
        title: clean(o.th ? `${o.th} (${o.sci})` : o.sci),
        tags: [o.en, o.rd, ...(o.sy ?? [])].map(clean),
        summary: clean(o.sm?.[0]),
        body: clean(o.q),
      })),
  },
  picture: {
    index: 'data/articles.json',
    read: (data: Article[]) =>
      data
        .filter((a) => a.status === 'published')
        .map((a) => ({
          path: `articles/${encodeURIComponent(a.slug)}.html`,
          title: clean(a.title),
          tags: [a.title_en, a.category].map(clean),
          summary: clean(a.dek),
          body: clean(a.dek_en),
        })),
  },
  pharrex: {
    index: 'data/search-index.json',
    read: (data: Drug[]) =>
      data.map((d) => ({
        path: `drug.html?id=${encodeURIComponent(d.id)}`,
        title: clean(`${d.th} (${d.en})`),
        tags: [...(d.brands ?? []), ...(d.synonyms ?? [])].map(clean),
        summary: d.brands?.length ? `ชื่อการค้า ${clean(d.brands.slice(0, 4).join(', '))}` : '',
        body: '',
      })),
  },
};

export function readSite(id: SiteId, data: unknown): SiteDoc[] {
  const { url } = sites.find((s) => s.id === id)!;
  return adapters[id].read(data as never).map(({ path, ...doc }) => ({ ...doc, id: `${id}:${path}`, site: id, url: url + path }));
}

let cache: Promise<{ docs: SiteDoc[]; failed: string[] }> | undefined;
/** โหลดดัชนีสดจากทุกเว็บ เว็บที่โหลดไม่ได้จะไม่ทำให้เว็บอื่นค้นไม่ได้ */
export function loadSites() {
  cache ??= Promise.allSettled(
    sites.map(async (s) => {
      const r = await fetch(s.url + adapters[s.id].index, { signal: AbortSignal.timeout(10_000) });
      if (!r.ok) throw new Error(`${s.name}: ${r.status}`);
      return readSite(s.id, await r.json());
    }),
  ).then((results) => {
    const failed = sites.filter((_, i) => results[i]!.status === 'rejected').map((s) => s.name);
    if (failed.length) cache = undefined;
    return { docs: results.flatMap((r) => (r.status === 'fulfilled' ? r.value : [])), failed };
  });
  return cache;
}
