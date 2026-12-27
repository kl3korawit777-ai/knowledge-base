import { AnimationMixer, Box3, Sphere } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { LessonContext } from './lesson-scene';

/** แสดงไฟล์ .glb จัดให้อยู่กลางภาพ และเล่นแอนิเมชันทุกชุดในไฟล์ */
export async function showModel(ctx: LessonContext, url: string) {
  const { scene, animations } = await new GLTFLoader().loadAsync(url);
  const ball = new Box3().setFromObject(scene).getBoundingSphere(new Sphere());
  const scale = 2.1 / (ball.radius || 1);
  scene.scale.multiplyScalar(scale);
  scene.position.sub(ball.center).multiplyScalar(scale);
  ctx.root.add(scene);
  if (!animations.length) return;
  const mixer = new AnimationMixer(scene);
  for (const clip of animations) mixer.clipAction(clip).play();
  ctx.onFrame((time) => mixer.setTime(time));
}
