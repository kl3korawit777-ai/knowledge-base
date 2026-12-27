import { BoxGeometry, BufferGeometry, CatmullRomCurve3, Line, LineBasicMaterial, Mesh, TubeGeometry, Vector3 } from 'three';
import type { LessonScene } from '../lesson-scene';

const WALL = -2.1;
const REST = 2;
const TRAIL = 360;

/** มวลติดสปริงบนพื้นลื่น ทิ้งเส้นกราฟ x(t) ไว้บนพื้น */
const spring: LessonScene = (ctx) => {
  const { root } = ctx;
  const box = (w: number, h: number, d: number, paint: Parameters<typeof ctx.material>[0]) =>
    new Mesh(new BoxGeometry(w, h, d), ctx.material(paint));

  const floor = box(4.5, 0.05, 3.2, 'line');
  floor.position.set(0.1, -0.5, 0.8);
  const wall = box(0.1, 1.1, 1.2, 'soft');
  wall.position.set(WALL - 0.05, 0.05, 0);
  const mass = box(0.8, 0.8, 0.8, 'accent');
  mass.position.y = -0.05;

  const points = Array.from({ length: 221 }, (_, i) => {
    const s = i / 220;
    const a = s * Math.PI * 2 * 11;
    return new Vector3(s, Math.sin(a) * 0.2 - 0.05, Math.cos(a) * 0.2);
  });
  const coil = new Mesh(new TubeGeometry(new CatmullRomCurve3(points), 660, 0.028, 6), ctx.material('ink', 0.35));
  coil.position.x = WALL;

  const trail = new Float32Array(TRAIL * 3);
  const lineGeometry = new BufferGeometry().setFromPoints(Array.from({ length: TRAIL }, () => new Vector3()));
  const line = new Line(lineGeometry, new LineBasicMaterial({ color: ctx.color('accent') }));
  line.frustumCulled = false;
  ctx.onTheme(() => line.material.color.copy(ctx.color('accent')));
  root.add(floor, wall, mass, coil, line);

  const start = 0.95;
  let x = start;
  let v = 0;
  const release = () => {
    x = start;
    v = 0;
  };
  const describe = () => {
    const w0 = Math.sqrt(k() / m());
    const g = b() / (2 * m());
    const n = (value: number) => value.toFixed(2);
    const kind = g === 0 ? 'ไม่มีการหน่วง' : Math.abs(g - w0) < 0.03 ? 'หน่วงวิกฤต' : g < w0 ? 'หน่วงน้อย' : 'หน่วงมาก';
    ctx.readout(`ω₀ = ${n(w0)} rad/s, γ = ${n(g)} s⁻¹, ${kind}`);
  };
  const k = ctx.slider('ค่าคงตัวสปริง k', { min: 2, max: 30, value: 9, step: 0.5, unit: 'N/m' }, () => describe());
  const m = ctx.slider('มวล m', { min: 0.5, max: 4, value: 1, step: 0.25, unit: 'kg' }, () => describe());
  const b = ctx.slider('ค่าหน่วง b', { min: 0, max: 14, value: 0.4, step: 0.1, unit: 'kg/s' }, () => describe());
  ctx.button('ดึงแล้วปล่อย', release);
  describe();

  for (let i = 0; i < TRAIL; i++) trail.set([x, -0.46, (i / TRAIL) * 2.35], i * 3);

  let last = 0;
  let owed = 0;
  let ticks = 0;
  ctx.onFrame((time) => {
    owed += time - last;
    last = time;
    // ก้าวเวลาคงที่ เพื่อให้ผลไม่ขึ้นกับความเร็วของเครื่อง
    for (; owed >= 1 / 240; owed -= 1 / 240) {
      v += ((-k() * x - b() * v) / m()) / 240;
      x += v / 240;
      if (++ticks % 4 === 0) {
        for (let i = TRAIL - 1; i > 0; i--) trail[i * 3] = trail[(i - 1) * 3]!;
        trail[0] = x;
      }
    }
    mass.position.x = x + WALL + REST + 0.4;
    coil.scale.x = x + REST;
    const at = lineGeometry.getAttribute('position');
    for (let i = 0; i < TRAIL; i++) at.setXYZ(i, trail[i * 3]! + WALL + REST + 0.4, -0.46, trail[i * 3 + 2]!);
    at.needsUpdate = true;
  });
};
export default spring;
