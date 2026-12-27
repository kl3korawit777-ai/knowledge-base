import { readFileSync } from 'node:fs';
import { AnimationMixer, Mesh, Vector3, type Object3D } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { describe, expect, it } from 'vitest';
import { cellCounts, type Phase } from '../src/three/cell-counts';
import { steps as meiosisSteps } from '../src/three/scenes/meiosis';
import { steps as mitosisSteps } from '../src/three/scenes/mitosis';

const row = (phase: Phase, n: number) => {
  const { chromosomes, molecules, c } = cellCounts(phase, n);
  return [chromosomes, molecules, c];
};

it('ตรงกับตารางของคน 2n = 46', () => {
  expect(row('g1', 23)).toEqual([46, 46, 2]);
  for (const p of ['g2', 'prophase', 'metaphase', 'prophase1', 'metaphase1', 'anaphase1'] as const) expect(row(p, 23)).toEqual([46, 92, 4]);
  expect(row('anaphase', 23)).toEqual([92, 92, 4]);
  expect(row('cytokinesis', 23)).toEqual([46, 46, 2]);
  for (const p of ['telophase1', 'prophase2', 'metaphase2'] as const) expect(row(p, 23)).toEqual([23, 46, 2]);
  expect(row('anaphase2', 23)).toEqual([46, 46, 2]);
  expect(row('gametes', 23)).toEqual([23, 23, 1]);
});
it('ตรงกับโจทย์ในบทเรียน', () => {
  expect(row('metaphase', 4).slice(0, 2)).toEqual([8, 16]);
  expect(row('anaphase', 4)[0]).toBe(16);
  expect(row('telophase1', 4).slice(0, 2)).toEqual([4, 8]);
  expect(row('telophase1', 7).slice(0, 2)).toEqual([7, 14]);
  expect(row('metaphase2', 10)[1]).toBe(20);
  expect(row('anaphase', 10)[0]).toBe(40);
});

async function open(name: string) {
  const file = readFileSync(`public/files/${name}.glb`);
  const { scene, animations } = await new GLTFLoader().parseAsync(new Uint8Array(file).buffer, '');
  const mixer = new AnimationMixer(scene);
  for (const clip of animations) mixer.clipAction(clip).play();
  const marks: Record<string, number> = JSON.parse(scene.getObjectByName('stages')!.userData.marks);
  return { scene, marks, show(key: string) {
    mixer.setTime(marks[key]!);
    scene.updateMatrixWorld(true);
  } };
}
const seen = (o: Object3D) => o.scale.x > 0.01;
/** โครมาทิดที่มองเห็น: ชื่อโครโมโซม ชื่อซิสเตอร์ และตำแหน่งเซนโทรเมียร์ */
function chromatids(scene: Object3D) {
  return scene.children.filter((o) => /^(chromatid|recombinant)_/.test(o.name) && seen(o)).map((o) => {
    const [kind, size, color, side] = o.name.split('_') as [string, string, string, string];
    return { kind, side, size, color, chromosome: `${size}_${color}`, at: o.getWorldPosition(new Vector3()) };
  });
}
const weight = (o: Object3D, key: string) => {
  let found = 0;
  o.traverse((m) => {
    if (m instanceof Mesh && m.morphTargetDictionary && key in m.morphTargetDictionary) found = m.morphTargetInfluences![m.morphTargetDictionary[key]!]!;
  });
  return found;
};
const cells = (scene: Object3D) => scene.children.filter((o) => /^cell/.test(o.name) && seen(o))
  .reduce((sum, o) => sum + (Math.max(weight(o, 'split'), weight(o, 'part')) > 0.95 ? 2 : 1), 0);

describe.each([['mitosis', mitosisSteps], ['meiosis', meiosisSteps]] as const)('โมเดล %s', async (name, steps) => {
  const model = await open(name);
  it.each(steps.map((s) => s.key))('จำนวนใน %s ตรงกับตาราง', (key) => {
    model.show(key);
    const want = cellCounts(key as Phase, 2);
    const list = chromatids(model.scene);
    expect(cells(model.scene)).toBe(want.cells);
    expect(list.length).toBe(want.molecules * want.cells);
    // ซิสเตอร์ที่เซนโทรเมียร์ยังอยู่ด้วยกันนับเป็นหนึ่งโครโมโซม
    const centromeres = list.filter((a, i) => !list.slice(0, i).some((b) => a.chromosome === b.chromosome && a.at.distanceTo(b.at) < 0.05));
    expect(centromeres.length).toBe(want.chromosomes * want.cells);
  });
  it('ทุกระยะและทุกป้ายอ้างถึงสิ่งที่มีในไฟล์', () => {
    for (const step of steps) {
      expect(model.marks).toHaveProperty(step.key);
      for (const [, objects] of step.labels ?? []) for (const o of [objects].flat()) {
        model.show(step.key);
        expect(seen(model.scene.getObjectByName(o)!), `${step.key} ${o}`).toBe(true);
      }
    }
  });
});

describe('การแยกในไมโอซิส', async () => {
  const model = await open('meiosis');
  it('anaphase I แยกคู่เหมือน ซิสเตอร์ไปด้วยกัน', () => {
    model.show('anaphase1');
    const list = chromatids(model.scene);
    for (const a of list) for (const b of list) {
      if (a.size !== b.size) continue;
      expect(Math.sign(a.at.x) === Math.sign(b.at.x)).toBe(a.color === b.color);
    }
  });
  it('anaphase II แยกซิสเตอร์', () => {
    model.show('anaphase2');
    const list = chromatids(model.scene);
    for (const a of list) for (const b of list) {
      if (a !== b && a.chromosome === b.chromosome) expect(a.at.y * b.at.y).toBeLessThan(0);
    }
  });
  it('แลกชิ้นส่วนหนึ่งเส้นต่อโครโมโซม และได้สี่เซลล์ที่ต่างกัน', () => {
    model.show('metaphase1');
    const swapped = chromatids(model.scene).filter((c) => c.kind === 'recombinant');
    expect(swapped.map((c) => c.chromosome).sort()).toEqual(['long_father', 'long_mother', 'short_father', 'short_mother']);
    model.show('gametes');
    const kinds = new Map<string, string[]>();
    for (const c of chromatids(model.scene)) {
      const cell = `${Math.sign(c.at.x)},${Math.sign(c.at.y)}`;
      kinds.set(cell, [...(kinds.get(cell) ?? []), `${c.chromosome}_${c.kind}`].sort());
    }
    expect(kinds.size).toBe(4);
    expect(new Set([...kinds.values()].map(String)).size).toBe(4);
  });
});
