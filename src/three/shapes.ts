/** รูปทรงของฉากหน้าแรก: แต่ละฟังก์ชันคืนตำแหน่ง x, y, z ของจุดทั้งหมด */
export const COUNT = 1400;
const TAU = Math.PI * 2;

const build = (at: (i: number) => [number, number, number]) => {
  const out = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) out.set(at(i), i * 3);
  return out;
};

/** หนังสือกางออก 4 แผ่น แผ่นละกลุ่มวิชา */
export const book = () =>
  build((i) => {
    const leaf = Math.floor(i / 350);
    const n = i % 350;
    const u = (n % 14) / 13;
    const v = Math.floor(n / 14) / 24;
    const angle = (0.1 + leaf * 0.267) * Math.PI + Math.sin(u * Math.PI) * (leaf < 2 ? 0.16 : -0.16);
    const r = 0.12 + u * 2.15;
    return [Math.cos(angle) * r, Math.sin(angle) * r - 0.85, (v - 0.5) * 3.1];
  });

/** ผิวคลื่น (ความสูงคำนวณใหม่ทุกเฟรมด้วย waveHeight) */
export const wave = () =>
  build((i) => {
    const x = ((i % 40) / 39 - 0.5) * 4.4;
    const z = (Math.floor(i / 40) / 34 - 0.5) * 4.4;
    return [x, waveHeight(x, z, 0), z];
  });
export const waveHeight = (x: number, z: number, t: number) => {
  const r = Math.hypot(x, z);
  return Math.cos(r * 3.4 - t * 2.2) * 0.62 * Math.exp(-r * 0.42);
};

/** เกลียวคู่ DNA พร้อมคู่เบส */
export const helix = () =>
  build((i) => {
    const turns = 1.6;
    if (i < 880) {
      const side = i % 2;
      const s = Math.floor(i / 2) / 439;
      const a = s * turns * TAU + side * Math.PI * 0.8;
      const j = Math.floor(i / 2) % 4;
      const thick = (j / 4) * TAU;
      const r = 1.0 + Math.cos(thick) * 0.1;
      return [Math.cos(a) * r, (s - 0.5) * 4.7 + Math.sin(thick) * 0.1, Math.sin(a) * r];
    }
    const rungs = 26;
    const n = i - 880;
    const s = ((n % rungs) + 0.5) / rungs;
    const u = Math.floor(n / rungs) / 19;
    const a = s * turns * TAU;
    const b = a + Math.PI * 0.8;
    return [
      Math.cos(a) * (1 - u) + Math.cos(b) * u,
      (s - 0.5) * 4.7,
      Math.sin(a) * (1 - u) + Math.sin(b) * u,
    ];
  });

/** กราฟ 6 แท่ง แต่ละชั้นเป็นกรอบสี่เหลี่ยม 12 จุด */
export const bars = () => {
  const layers = [9, 15, 12, 20, 25, 35].flatMap((height, bar) =>
    Array.from({ length: height }, (_, level) => ({ bar, level })),
  );
  const ring = Array.from({ length: 16 }, (_, n) => [n % 4, Math.floor(n / 4)] as const).filter(
    ([x, z]) => x % 3 === 0 || z % 3 === 0,
  );
  return build((i) => {
    const { bar, level } = layers[Math.floor(i / 12) % layers.length]!;
    const [x, z] = ring[i % 12]!;
    return [(bar - 2.5) * 0.76 + (x - 1.5) * 0.15, level * 0.115 - 2, (z - 1.5) * 0.15];
  });
};

/** อักษรไทยหนา 5 ชั้น อ่านรูปร่างจากฟอนต์ของเว็บ */
export function letter(char: string, font: string) {
  const size = 120;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.font = `700 ${size * 0.95}px ${font}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const m = ctx.measureText(char);
  ctx.fillText(char, size / 2, size / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  const { data } = ctx.getImageData(0, 0, size, size);
  const inside: [number, number][] = [];
  for (let step = 7; step > 1 && inside.length < COUNT / 5; step -= 0.25) {
    inside.length = 0;
    for (let y = 0; y < size; y += step)
      for (let x = 0; x < size; x += step)
        if (data[(Math.floor(y) * size + Math.floor(x)) * 4 + 3]! > 128) inside.push([x, y]);
  }
  if (!inside.length) return bars();
  const layers = 5;
  return build((i) => {
    const layer = i % layers;
    const [x, y] = inside[Math.floor((Math.floor(i / layers) / (COUNT / layers)) * inside.length)]!;
    return [(x / size - 0.5) * 5.6, (0.5 - y / size) * 5.6, (layer - 2) * 0.2];
  });
}
