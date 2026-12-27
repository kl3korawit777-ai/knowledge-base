import type { APIRoute } from 'astro';
import { getLessons } from '../lib/lessons';
import { normalize, type SearchDoc } from '../lib/search';

export const GET: APIRoute = async () => {
  const docs: SearchDoc[] = (await getLessons()).map((l) => ({
    id: l.id,
    title: l.title,
    tags: [...l.tags, l.subject.name],
    summary: l.summary,
    body: normalize(l.searchText),
  }));
  return new Response(JSON.stringify(docs), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
