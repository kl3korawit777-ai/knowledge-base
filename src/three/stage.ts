import {
  AmbientLight, Color, DirectionalLight, Group, MathUtils, MeshStandardMaterial,
  PerspectiveCamera, Raycaster, Scene, Vector2, WebGLRenderer,
} from 'three';

export type Tone = 'blue' | 'pink' | 'green' | 'yellow';
/** ชื่อสีของเว็บ (ตัวแปร CSS) เปลี่ยนตามโหมดสว่าง/มืดให้เอง */
export type Paint = 'ink' | 'soft' | 'line' | 'accent' | Tone | `${Tone}-3d`;

export interface Stage {
  /** ใส่วัตถุ 3 มิติทั้งหมดไว้ในนี้ ผู้อ่านลากเพื่อหมุนได้ */
  root: Group;
  camera: PerspectiveCamera;
  color(name: Paint): Color;
  material(name: Paint, roughness?: number): MeshStandardMaterial;
  /** เรียกทุกเฟรม: time หยุดเดินเมื่อกดหยุด ส่วน dt เดินเสมอ */
  onFrame(fn: (time: number, dt: number, playing: boolean) => void): void;
  onTheme(fn: () => void): void;
  /** แตะหรือคลิกที่ภาพโดยไม่ลาก */
  onTap(fn: (ray: Raycaster) => void): void;
  /** วาดต่ออีกสักครู่ ใช้เมื่อมีอะไรเปลี่ยนระหว่างที่หยุดอยู่ */
  invalidate(ms?: number): void;
  readonly playing: boolean;
  setPlaying(on: boolean): void;
  /** เรียกทันทีและทุกครั้งที่เริ่มหรือหยุดเล่น */
  onPlaying(fn: (playing: boolean) => void): void;
}

interface Options {
  /** ระยะจากจุดกลางที่ต้องมองเห็นเสมอ */
  radius?: number;
  tilt?: number;
  turn?: number;
}

export const prefersStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** สร้างเวที 3 มิติใน host จะ throw ถ้าเบราว์เซอร์ใช้ WebGL ไม่ได้ */
export function createStage(host: HTMLElement, { radius = 2.6, tilt = 0, turn = 0 }: Options = {}): Stage {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const canvas = renderer.domElement;
  host.append(canvas);

  const scene = new Scene();
  const root = new Group();
  const camera = new PerspectiveCamera(32, 1, 0.1, 100);
  const key = new DirectionalLight(0xffffff, 2.2);
  key.position.set(3, 5, 6);
  scene.add(root, key, new AmbientLight(0xffffff, 1.7));

  const color = (name: Paint) => new Color(getComputedStyle(host).getPropertyValue(`--${name}`).trim() || '#888');
  const painted: [MeshStandardMaterial, Paint][] = [];
  const themeFns: (() => void)[] = [];
  const tapFns: ((ray: Raycaster) => void)[] = [];
  const playFns: ((playing: boolean) => void)[] = [];
  const frameFns: Parameters<Stage['onFrame']>[0][] = [];

  let playing = !prefersStill();
  let visible = true;
  let activeUntil = 0;
  let raf = 0;
  let last = 0;
  let time = 0;
  const drag = { x: tilt, y: turn };
  root.rotation.set(tilt, turn, 0);

  function frame(now: number) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (playing) time += dt;
    root.rotation.x = MathUtils.damp(root.rotation.x, drag.x, 7, dt);
    root.rotation.y = MathUtils.damp(root.rotation.y, drag.y, 7, dt);
    for (const fn of frameFns) fn(time, dt, playing);
    renderer.render(scene, camera);
    raf = visible && !document.hidden && (playing || now < activeUntil) ? requestAnimationFrame(frame) : 0;
  }
  function wake() {
    if (raf || !visible || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  const invalidate = (ms = 900) => {
    activeUntil = Math.max(activeUntil, performance.now() + ms);
    wake();
  };

  new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = radius / Math.sin(MathUtils.degToRad(camera.fov / 2)) / Math.min(1, camera.aspect);
    camera.updateProjectionMatrix();
    invalidate(100);
  }).observe(host);
  new IntersectionObserver(([entry]) => {
    visible = entry!.isIntersecting;
    wake();
  }).observe(host);
  document.addEventListener('visibilitychange', wake);
  new MutationObserver(() => {
    for (const [m, name] of painted) m.color.copy(color(name));
    for (const fn of themeFns) fn();
    invalidate();
  }).observe(document.documentElement, { attributeFilter: ['data-theme'] });

  const turnBy = (dx: number, dy: number) => {
    drag.y += dx;
    drag.x = MathUtils.clamp(drag.x + dy, -1.3, 1.3);
    invalidate();
  };
  let moved = 0;
  canvas.addEventListener('pointerdown', (e) => {
    moved = 0;
    canvas.setPointerCapture(e.pointerId);
    host.dataset.dragging = '';
  });
  canvas.addEventListener('pointermove', (e) => {
    moved += Math.abs(e.movementX) + Math.abs(e.movementY);
    if (canvas.hasPointerCapture(e.pointerId)) turnBy(e.movementX * 0.008, e.movementY * 0.006);
  });
  canvas.addEventListener('click', (e) => {
    if (moved > 6 || !tapFns.length) return;
    const { left, top, width, height } = canvas.getBoundingClientRect();
    const ray = new Raycaster();
    ray.setFromCamera(new Vector2(((e.clientX - left) / width) * 2 - 1, 1 - ((e.clientY - top) / height) * 2), camera);
    for (const fn of tapFns) fn(ray);
    invalidate();
  });
  canvas.addEventListener('lostpointercapture', () => delete host.dataset.dragging);
  host.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, -0.2], ArrowDown: [0, 0.2] }[e.key];
    if (!step || e.target !== host) return;
    e.preventDefault();
    turnBy(step[0]!, step[1]!);
  });

  return {
    root,
    camera,
    color,
    material(name, roughness = 0.55) {
      const m = new MeshStandardMaterial({ color: color(name), roughness });
      painted.push([m, name]);
      return m;
    },
    onFrame: (fn) => void frameFns.push(fn),
    onTap: (fn) => void tapFns.push(fn),
    onTheme: (fn) => void themeFns.push(fn),
    invalidate,
    get playing() { return playing; },
    onPlaying(fn) {
      playFns.push(fn);
      fn(playing);
    },
    setPlaying(on) {
      playing = on;
      for (const fn of playFns) fn(on);
      wake();
    },
  };
}
