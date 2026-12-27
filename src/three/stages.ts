import { AnimationMixer, MathUtils, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { link } from '../lib/link';
import type { LessonContext } from './lesson-scene';
import { prefersStill } from './stage';

export interface Step {
  /** ชื่อเวลาใน marks ของไฟล์โมเดล */
  key: string;
  name: string;
  text: string;
  /** ขยายภาพ ค่าปกติคือ 1 */
  zoom?: number;
  /** ข้อความ, ชื่อวัตถุ (หลายชิ้น = จุดกึ่งกลาง), จุดบนวัตถุ */
  labels?: [text: string, objects: string | string[], point?: [number, number, number]][];
}

/** วินาทีที่หยุดให้อ่านแต่ละระยะระหว่างเล่น */
const HOLD = 3;

/** เล่นโมเดลทีละระยะ โมเดลต้องมีวัตถุชื่อ stages ที่เก็บเวลาของแต่ละระยะใน extras.marks */
export async function playSteps(ctx: LessonContext, file: string, steps: Step[], scale = 1) {
  const { scene, animations } = await new GLTFLoader().loadAsync(link(file));
  scene.scale.setScalar(scale);
  ctx.root.add(scene);
  const mixer = new AnimationMixer(scene);
  for (const clip of animations) mixer.clipAction(clip).play();
  const end = Math.max(...animations.map((clip) => clip.duration)) - 0.001;
  const marks: Record<string, number> = JSON.parse(scene.getObjectByName('stages')!.userData.marks);
  const at = steps.map(({ key }) => marks[key]!);

  let time = at[0]!;
  let hold = HOLD;
  let goal: number | undefined;
  let shown = -1;
  // ระยะที่ใกล้เวลานี้ที่สุด
  const nearest = (t: number) => at.reduce((best, mark, i) => (Math.abs(mark - t) < Math.abs(at[best]! - t) ? i : best), 0);

  const slider = ctx.slider('เลื่อนดูการเปลี่ยนแปลง', {
    min: at[0]!, max: end, value: time, step: 0.01, format: (t) => steps[nearest(t)]!.name,
  }, () => {
    ctx.setPlaying(false);
    goal = undefined;
    time = slider();
  });
  const choose = ctx.choices('เลือกระยะ', steps.map((step) => step.name), (i) => {
    ctx.setPlaying(false);
    goal = at[i]!;
    if (prefersStill()) time = goal;
  });

  const point = new Vector3();
  const labels = steps.flatMap(({ labels = [] }, i) => labels.map(([text, objects, spot = [0, 0, 0]]) => {
    const nodes = [objects].flat().map((name) => {
      const node = scene.getObjectByName(name);
      if (!node) throw new Error(`ไม่มีวัตถุ ${name} ใน ${file}`);
      return node;
    });
    return ctx.label(text, (out) => {
      if (Math.abs(time - at[i]!) > 0.35) return false;
      out.set(0, 0, 0);
      for (const node of nodes) out.add(node.localToWorld(point.set(...spot)));
      out.divideScalar(nodes.length);
      return true;
    });
  }));

  ctx.onFrame((_, dt, playing) => {
    if (playing) {
      goal = undefined;
      const next = at.find((mark) => mark > time + 1e-6);
      if (hold > 0) hold -= dt;
      else if (next !== undefined && time + dt >= next) {
        time = next;
        hold = HOLD;
      } else if (time + dt >= end) {
        time = at[0]!;
        hold = HOLD;
      } else time += dt;
    } else {
      hold = 0;
      if (goal !== undefined) {
        // ระยะไกลไปเร็วขึ้น เพื่อไม่ให้รอนาน
        const step = Math.max(1.6, Math.abs(goal - time) * 2) * dt;
        time = Math.abs(goal - time) <= step ? goal : time + Math.sign(goal - time) * step;
        if (time === goal) goal = undefined;
        ctx.invalidate();
      }
    }
    mixer.setTime(time);
    slider.set(time);
    const after = at.findIndex((mark) => mark >= time);
    const zoom = (i: number) => steps.at(i)!.zoom ?? 1;
    ctx.camera.zoom = after < 1 ? zoom(after) : MathUtils.lerp(zoom(after - 1), zoom(after), MathUtils.smoothstep(time, at[after - 1]!, at[after]!));
    ctx.camera.updateProjectionMatrix();
    const now = nearest(time);
    if (now !== shown) {
      shown = now;
      choose(now);
      ctx.readout(steps[now]!.text, steps[now]!.name);
    }
    scene.updateMatrixWorld(true);
    for (const update of labels) update();
  });
}
