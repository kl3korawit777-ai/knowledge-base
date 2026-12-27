import { Color, IcosahedronGeometry, InstancedMesh, MathUtils, Matrix4, MeshStandardMaterial } from 'three';
import { createStage, type Tone } from './stage';
import { bars, book, COUNT, helix, letter, wave, waveHeight } from './shapes';

const tones: Tone[] = ['blue', 'pink', 'green', 'yellow'];
const pose = {
  book: { tilt: 0.5, turn: 0.35 },
  blue: { tilt: 0.55, turn: 0.4 },
  pink: { tilt: 0.05, turn: -0.3 },
  green: { tilt: 0.12, turn: 0 },
  yellow: { tilt: 0.2, turn: -0.45 },
};
export type Shape = keyof typeof pose;

/** ฉากหน้าแรก: จุดชุดเดียวเปลี่ยนรูปตามกลุ่มวิชาที่กำลังดู */
export async function createHero(host: HTMLElement) {
  const font = getComputedStyle(host).getPropertyValue('--display');
  await document.fonts.load(`700 40px ${font}`, 'ก').catch(() => {});
  const stage = createStage(host, { radius: 2.75 });
  const targets: Record<Shape, Float32Array> = {
    book: book(), blue: wave(), pink: letter('ก', font), green: helix(), yellow: bars(),
  };

  const mesh = new InstancedMesh(new IcosahedronGeometry(0.052, 1), new MeshStandardMaterial({ roughness: 0.45 }), COUNT);
  mesh.frustumCulled = false;
  stage.root.add(mesh);

  let shape: Shape = 'book';
  let progress = 1;
  const now = targets.book.slice();
  const from = now.slice();
  const delay = Float32Array.from({ length: COUNT }, (_, i) => (Math.sin(i * 12.9898) * 43758.5453) % 1).map(Math.abs);
  const colorNow = Array.from({ length: COUNT }, () => new Color());
  const colorFrom = colorNow.map((c) => c.clone());
  let palette = {} as Record<Tone, Color>;
  const readPalette = () => (palette = Object.fromEntries(tones.map((t) => [t, stage.color(`${t}-3d`)])) as typeof palette);
  const colorOf = (i: number) => palette[shape === 'book' ? tones[Math.floor(i / 350)]! : shape];

  const matrix = new Matrix4();
  function draw(time: number) {
    const target = targets[shape];
    for (let i = 0; i < COUNT; i++) {
      const p = MathUtils.clamp(progress * 1.6 - delay[i]! * 0.6, 0, 1);
      const e = p * p * (3 - 2 * p);
      const k = i * 3;
      const [x, z] = [target[k]!, target[k + 2]!];
      const y = shape === 'blue' ? waveHeight(x, z, time) : target[k + 1]!;
      // ระหว่างทางจุดจะโป่งออกจากแกนเล็กน้อย
      const swell = 1 + Math.sin(e * Math.PI) * 0.28 * delay[i]!;
      now[k] = MathUtils.lerp(from[k]!, x, e) * swell;
      now[k + 1] = MathUtils.lerp(from[k + 1]!, y, e) * swell;
      now[k + 2] = MathUtils.lerp(from[k + 2]!, z, e) * swell;
      mesh.setMatrixAt(i, matrix.makeTranslation(now[k]!, now[k + 1]!, now[k + 2]!));
      mesh.setColorAt(i, colorNow[i]!.copy(colorFrom[i]!).lerp(colorOf(i), e));
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor!.needsUpdate = true;
  }

  const look = { x: 0, y: 0 };
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || !stage.playing) return;
    look.y = (e.clientX / innerWidth - 0.5) * 0.35;
    look.x = (e.clientY / innerHeight - 0.5) * 0.2;
  }, { passive: true });

  let settled = false;
  stage.onFrame((time, dt, playing) => {
    if (progress < 1) {
      progress = Math.min(1, progress + dt / 1.3);
      settled = false;
    }
    if (!settled || (playing && shape === 'blue')) draw(time);
    settled = progress === 1;
    const { tilt, turn } = pose[shape];
    mesh.rotation.x = MathUtils.damp(mesh.rotation.x, tilt + look.x, 4, dt);
    mesh.rotation.y = MathUtils.damp(mesh.rotation.y, turn + look.y + Math.sin(time * 0.45) * 0.28, 4, dt);
  });
  stage.onTheme(() => {
    readPalette();
    settled = false;
  });

  readPalette();
  colorFrom.forEach((c, i) => c.copy(colorOf(i)));
  mesh.rotation.set(pose.book.tilt, pose.book.turn, 0);
  draw(0);
  stage.invalidate();

  return {
    stage,
    show(next: Shape) {
      if (next === shape) return;
      from.set(now);
      colorFrom.forEach((c, i) => c.copy(colorNow[i]!));
      shape = next;
      progress = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0;
      settled = false;
      stage.invalidate(2200);
    },
  };
}
