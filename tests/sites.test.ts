import { describe, expect, it } from 'vitest';
import { search } from '../src/lib/search';
import { readSite } from '../src/lib/sites';

describe('เว็บที่เชื่อมไว้', () => {
  it('Microsearch: ลิงก์ไปหน้าชนิด และค้นชื่อพ้องได้', () => {
    const docs = readSite('microsearch', [{ id: 'escherichia-coli', sci: 'Escherichia coli', th: 'เอสเชอริเชีย โคไล', sm: ['อยู่ในลำไส้'], sy: ['Bacillus coli'] }]);
    expect(docs[0]!.url).toMatch(/\/microsearch2\/#escherichia-coli$/);
    expect(search(docs, 'bacillus')).toHaveLength(1);
  });
  it('The Picture: ค้นคำที่มีอักขระซ่อนคั่นได้ และไม่แสดงฉบับร่าง', () => {
    const docs = readSite('picture', [
      { slug: 'q', title: 'การ\u2060ประมวล\u2060ผล\nควอนตัม', status: 'published' },
      { slug: 'd', title: 'ร่าง', status: 'draft' },
    ]);
    expect(docs.map((d) => d.title)).toEqual(['การประมวลผล ควอนตัม']);
    expect(docs[0]!.url).toMatch(/\/the-picture\/articles\/q\.html$/);
  });
  it('Pharrex: ค้นจากชื่อการค้าได้', () => {
    const docs = readSite('pharrex', [{ id: 'paracetamol', th: 'พาราเซตามอล', en: 'Paracetamol', brands: ['Tylenol'] }]);
    expect(search(docs, 'tylenol')).toHaveLength(1);
    expect(docs[0]!.url).toMatch(/\/drug-info\/drug\.html\?id=paracetamol$/);
  });
});
