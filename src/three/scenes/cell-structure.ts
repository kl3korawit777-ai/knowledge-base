import { Box3, Group, MathUtils, Mesh, MeshStandardMaterial, Vector3, type Object3D } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { link } from '../../lib/link';
import { cellParts, type CellKind } from '../cell-parts';
import type { LessonScene } from '../lesson-scene';

const BASE_ZOOM = 1.35;
const kinds: [CellKind, string][] = [['animal', 'เซลล์สัตว์'], ['plant', 'เซลล์พืช']];
const intro = {
  animal: 'กดชื่อด้านล่างหรือแตะที่ภาพเพื่อดูทีละส่วน',
  plant: 'ส่วนที่เซลล์สัตว์ไม่มีคือผนังเซลล์ คลอโรพลาสต์ และเซนทรัลแวคิวโอล',
};

/** ชิ้นส่วนหนึ่งชนิดในเซลล์หนึ่งแบบ */
interface Piece {
  group: Group;
  materials: { m: MeshStandardMaterial; opacity: number }[];
  center: Vector3;
  radius: number;
  /** ทิศที่เลื่อนออกเมื่อแยกชิ้นส่วน */
  away: Vector3;
}

export default (async (ctx) => {
  const { scene } = await new GLTFLoader().loadAsync(link('/files/cell-structure.glb'));
  const cells = new Map<CellKind, { root: Group; pieces: Map<string, Piece> }>();
  for (const [kind] of kinds) {
    const root = new Group();
    const pieces = new Map<string, Piece>();
    for (const { key, cells: where } of cellParts) {
      if (!where.includes(kind)) continue;
      const group = new Group();
      group.add(...scene.children.filter((o) => o.name.startsWith(`${kind}_${key}_`)));
      const own = new Map<string, MeshStandardMaterial>();
      group.traverse((o) => {
        o.userData.part = key;
        if (!(o instanceof Mesh)) return;
        const source = o.material as MeshStandardMaterial;
        if (!own.has(source.name)) own.set(source.name, source.clone());
        o.material = own.get(source.name)!;
      });
      const box = new Box3().setFromObject(group);
      const center = box.getCenter(new Vector3());
      const shell = key === 'membrane' || key === 'wall';
      const away = shell ? new Vector3(0, 0, key === 'wall' ? -1.5 : -0.8) : new Vector3(center.x * 0.45, center.y * 0.5, key === 'cytoskeleton' ? -0.4 : 0.35);
      // ชนิดที่มีหลายชิ้น ให้ซูมไปที่ชิ้นแรก
      const first = new Box3().setFromObject(group.children[0]!);
      const focus = key === 'ribosomes' ? box : first;
      pieces.set(key, {
        group, center: focus.getCenter(new Vector3()), radius: focus.getSize(new Vector3()).length() / 2, away,
        materials: [...own.values()].map((m) => ({ m, opacity: m.opacity })),
      });
      root.add(group);
    }
    cells.set(kind, { root, pieces });
    ctx.root.add(root);
  }

  let kind: CellKind = 'animal';
  let selected: string | undefined;
  const names = cellParts.map((part) => part.name);
  const markCell = ctx.choices('ชนิดของเซลล์', kinds.map(([, name]) => name), (i) => {
    kind = kinds[i]![0];
    show();
  });
  const markPart = ctx.choices('เลือกส่วนประกอบ', ['ทั้งเซลล์', ...names], (i) => {
    selected = cellParts[i - 1]?.key;
    show();
  });
  const spread = ctx.slider('แยกชิ้นส่วน', { min: 0, max: 100, value: 0, step: 1, unit: '%' });
  const piece = () => (selected ? cells.get(kind)!.pieces.get(selected) : undefined);

  function show() {
    const index = cellParts.findIndex((part) => part.key === selected);
    const part = cellParts[index];
    markCell(kinds.findIndex(([k]) => k === kind));
    markPart(index + 1);
    for (const [k, { root }] of cells) root.visible = k === kind;
    const cell = kinds.find(([k]) => k === kind)![1];
    if (!part) ctx.readout(intro[kind], cell);
    else ctx.readout(piece() ? part.text : part.missing!, piece() ? part.name : `${cell}ไม่มีส่วนนี้`);
    ctx.invalidate(1600);
  }
  ctx.onTap((ray) => {
    let hit: Object3D | undefined = ray.intersectObject(cells.get(kind)!.root)[0]?.object;
    while (hit && !hit.userData.part) hit = hit.parent ?? undefined;
    const key = hit?.userData.part as string | undefined;
    selected = key === selected ? undefined : key;
    show();
  });

  const target = new Vector3();
  const point = new Vector3();
  const labels = cellParts.map(({ key, name }) => ctx.label(name, (out) => {
    const it = key === selected && key !== 'membrane' && key !== 'wall' ? piece() : undefined;
    if (!it) return false;
    out.copy(it.center).add(it.group.position);
    out.y += it.radius * 0.6;
    cells.get(kind)!.root.localToWorld(out);
    return true;
  }));

  ctx.onFrame((time, dt) => {
    const { root, pieces } = cells.get(kind)!;
    const chosen = piece();
    for (const [key, it] of pieces) {
      it.group.position.copy(it.away).multiplyScalar(spread() / 100);
      for (const { m, opacity } of it.materials) {
        m.opacity = MathUtils.damp(m.opacity, !chosen || key === selected ? opacity : 0.1, 8, dt);
        const solid = m.opacity > 0.98;
        if (m.transparent === solid) m.needsUpdate = true;
        m.transparent = !solid;
        m.depthWrite = solid;
      }
    }
    if (chosen) target.copy(chosen.center).add(chosen.group.position).negate();
    else target.set(0, 0, 0);
    if (chosen && chosen.radius > 1.2) target.set(0, 0, 0);
    root.position.lerp(point.copy(target), 1 - Math.exp(-6 * dt));
    const zoom = (chosen ? MathUtils.clamp(1.15 / chosen.radius, 1, 2.6) : 1) * (ctx.camera.aspect < 1.2 ? 1.2 : BASE_ZOOM) * (1 - 0.22 * spread() / 100);
    ctx.camera.zoom = MathUtils.damp(ctx.camera.zoom, zoom, 6, dt);
    ctx.camera.updateProjectionMatrix();
    // ส่ายเบา ๆ ให้เห็นความลึก
    ctx.root.children.forEach((o) => (o.rotation.y = Math.sin(time * 0.5) * 0.16));
    ctx.root.updateMatrixWorld(true);
    for (const update of labels) update();
  });
  ctx.camera.zoom = BASE_ZOOM;
  show();
}) satisfies LessonScene;
