export interface SearchDoc {
  id: string;
  title: string;
  tags: string[];
  summary: string;
  body: string;
}
export interface SearchHit {
  id: string;
  score: number;
  /** ข้อความรอบคำที่พบในเนื้อหา ว่างถ้าพบในชื่อเรื่อง แท็ก หรือสรุปแล้ว */
  snippet: string;
}

/** รวมสระอำที่พิมพ์แยกเป็นนิคหิต+อา และตัดความต่างของตัวพิมพ์ */
export const normalize = (text: string) => text.normalize('NFC').replace(/\u0E4D\u0E32/g, '\u0E33').toLowerCase();

export const termsOf = (query: string) => [...new Set(normalize(query).split(/\s+/).filter(Boolean))];

/** ภาษาไทยไม่เว้นวรรคระหว่างคำ จึงค้นแบบข้อความย่อย ทุกคำที่พิมพ์ต้องพบ */
export function search(docs: SearchDoc[], query: string): SearchHit[] {
  const terms = termsOf(query);
  if (!terms.length) return [];
  const hits: SearchHit[] = [];
  for (const doc of docs) {
    const title = normalize(doc.title);
    const tags = normalize(doc.tags.join('\n'));
    const summary = normalize(doc.summary);
    const body = normalize(doc.body);
    let score = 0;
    let snippet = '';
    const matchedAll = terms.every((term) => {
      const inTop = (title.includes(term) ? 100 : 0) + (tags.includes(term) ? 30 : 0) + (summary.includes(term) ? 10 : 0);
      const at = body.indexOf(term);
      score += inTop + (at >= 0 ? 1 : 0);
      if (!inTop && at >= 0 && !snippet) {
        const start = Math.max(0, at - 50);
        const end = at + term.length + 80;
        snippet = `${start ? '…' : ''}${doc.body.slice(start, end)}${end < doc.body.length ? '…' : ''}`;
      }
      return inTop > 0 || at >= 0;
    });
    if (matchedAll) hits.push({ id: doc.id, score, snippet });
  }
  return hits.sort((a, b) => b.score - a.score);
}
