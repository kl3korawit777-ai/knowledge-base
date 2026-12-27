import { expect, it } from 'vitest';
import { search } from '../src/lib/search';

const docs = [
  { id: 'body', title: 'เคมี', tags: [], summary: '', body: 'การศึกษาอัตราเร็วของเอนไซม์ในหลอดทดลอง' },
  { id: 'title', title: 'จลนศาสตร์เอนไซม์', tags: ['Km'], summary: '', body: '' },
  { id: 'other', title: 'ลำดับ', tags: [], summary: 'น้ำ', body: '' },
];
const ids = (q: string) => search(docs, q).map((h) => h.id);

it('พบคำไทยกลางประโยค และให้ชื่อเรื่องมาก่อน', () => expect(ids('เอนไซม์')).toEqual(['title', 'body']));
it('ทุกคำต้องพบ', () => expect(ids('เอนไซม์ หลอด')).toEqual(['body']));
it('ไม่สนตัวพิมพ์อังกฤษ', () => expect(ids('KM')).toEqual(['title']));
it('พบสระอำที่พิมพ์แยก', () => expect(ids('ล\u0E4D\u0E32ดับ')).toEqual(['other']));
it('คำว่างไม่คืนผล', () => expect(ids('  ')).toEqual([]));
it('มีข้อความรอบคำที่พบ', () => expect(search(docs, 'หลอดทดลอง')[0]?.snippet).toContain('หลอดทดลอง'));
