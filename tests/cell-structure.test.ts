import { readFileSync, statSync } from 'node:fs';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { expect, it } from 'vitest';
import { cellParts } from '../src/three/cell-parts';

const path = 'public/files/cell-structure.glb';
const { scene } = await new GLTFLoader().parseAsync(new Uint8Array(readFileSync(path)).buffer, '');
const found = new Set(scene.children.map((o) => o.name.split('_').slice(0, 2).join('_')));

it('ส่วนประกอบในโมเดลตรงกับรายการของเซลล์แต่ละแบบ', () => {
  const want = cellParts.flatMap((part) => part.cells.map((cell) => `${cell}_${part.key}`));
  expect([...found].sort()).toEqual(want.sort());
});
it('ส่วนที่มีในเซลล์แบบเดียวต้องอธิบายว่าอีกแบบไม่มีอย่างไร', () => {
  for (const part of cellParts) expect(Boolean(part.missing), part.key).toBe(part.cells.length === 1);
  expect(cellParts.filter((p) => String(p.cells) === 'plant').map((p) => p.key).sort()).toEqual(['chloroplasts', 'vacuole', 'wall']);
  expect(cellParts.filter((p) => String(p.cells) === 'animal').map((p) => p.key).sort()).toEqual(['centrosome', 'lysosomes']);
});
it('ไฟล์ไม่เกิน 1.6 MB', () => expect(statSync(path).size).toBeLessThan(1.6e6));
