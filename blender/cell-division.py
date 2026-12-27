"""สร้าง public/files/mitosis.glb และ meiosis.glb (เซลล์ 2n = 4)

    blender --background --factory-startup --python blender/cell-division.py

แกน X ของ Blender คือแนวซ้าย-ขวาบนจอ แกน Z คือแนวตั้ง
แต่ละฉากกำหนดท่าของวัตถุเป็นฟังก์ชันของเวลา แล้วบันทึกคีย์เฟรมทุกเฟรม
เวลาของแต่ละระยะ (วินาที) ติดไปกับไฟล์ใน extras ของวัตถุ stages
"""
import json
import math
import random
from pathlib import Path

import bpy
from mathutils import Euler, Vector

OUT = Path(__file__).resolve().parent.parent / "public" / "files"
FPS = 12
R0 = 1.5  # รัศมีเซลล์ตั้งต้น
SHRINK = 0.5 ** (1 / 3)  # แบ่งครึ่งปริมาตร
HALF = math.radians(90)
BLUE, ORANGE = "mother", "father"
COLORS = {
    "mother": (0.09, 0.27, 0.78, 1),
    "father": (0.86, 0.25, 0.05, 1),
    "centromere": (0.95, 0.72, 0.16, 1),
    "fiber": (0.36, 0.45, 0.42, 1),
    "centriole": (0.80, 0.50, 0.05, 1),
    "membrane": (0.13, 0.60, 0.42, 0.17),
    "envelope": (0.45, 0.36, 0.78, 0.34),
    "nucleolus": (0.42, 0.33, 0.66, 1),
}
# ความยาวแขนสั้นและแขนยาวของโครโมโซมแต่ละคู่
ARMS = {"long": (0.26, 0.42), "short": (0.15, 0.27)}


def ease(t, a, b):
    x = min(1, max(0, (t - a) / (b - a)))
    return x * x * (3 - 2 * x)


def mix(a, b, k):
    return Vector(a).lerp(Vector(b), k)


# ---------- เมช ----------

def material(name):
    found = bpy.data.materials.get(name)
    if found:
        return found
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    shader = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    color = COLORS[name]
    shader.inputs["Base Color"].default_value = (*color[:3], 1)
    shader.inputs["Alpha"].default_value = color[3]
    shader.inputs["Roughness"].default_value = 0.5
    if color[3] < 1:
        m.surface_render_method = "BLENDED"
    m.use_backface_culling = True
    return m


def add(name, verts, faces, mats, slots=None, keys=None, smooth=True):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([tuple(v) for v in verts], [], faces)
    for m in mats:
        mesh.materials.append(material(m))
    for i, poly in enumerate(mesh.polygons):
        poly.use_smooth = smooth
        poly.material_index = slots[i] if slots else 0
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    if keys:
        obj.shape_key_add(name="Basis")
        for key, points in keys.items():
            block = obj.shape_key_add(name=key)
            block.value = 0
            for i, p in enumerate(points):
                block.data[i].co = p
    return obj


def rings(sections, sides, start=0):
    """หน้าของท่อที่ร้อยจุดเป็นวง ๆ"""
    return [
        (start + r * sides + s, start + r * sides + (s + 1) % sides,
         start + (r + 1) * sides + (s + 1) % sides, start + (r + 1) * sides + s)
        for r in range(sections - 1) for s in range(sides)
    ]


def tube(path, radii, sides=7):
    out = []
    side = Vector((0, 1, 0))
    for i, p in enumerate(path):
        tangent = (path[min(i + 1, len(path) - 1)] - path[max(i - 1, 0)]).normalized()
        side = (side - tangent * side.dot(tangent)).normalized()
        up = tangent.cross(side)
        for s in range(sides):
            a = s / sides * math.tau
            out.append(p + (side * math.cos(a) + up * math.sin(a)) * radii[i])
    return out


def ball(radius, sides=12, sections=9):
    out = []
    for r in range(sections):
        a = math.pi * r / (sections - 1)
        for s in range(sides):
            b = s / sides * math.tau
            out.append(Vector((math.sin(a) * math.cos(b), math.sin(a) * math.sin(b), -math.cos(a))) * radius)
    return out


def chromatid(name, size, side, color, tip=None, crosses=False):
    """โครมาทิดหนึ่งเส้น เซนโทรเมียร์อยู่ที่จุดกำเนิด แขนยาวชี้ลง
    side = +1/-1 คือฝั่งที่หันหาขั้วเซลล์ tip คือสีปลายแขนยาวหลังแลกชิ้นส่วน"""
    top, bottom = ARMS[size]
    n = 41
    cut = 10  # จำนวนช่วงของปลายแขนยาวที่แลกกัน
    ls = [-bottom + (top + bottom) * i / (n - 1) for i in range(n)]
    ends = [min(1, 0.35 + 0.65 * math.sqrt(min(i, n - 1 - i) / 2.6)) for i in range(n)]
    ends[0] = ends[-1] = 0.02
    thick = [0.052 * e for e in ends]
    apart = lambda l: side * (0.028 + 0.065 * min(1, abs(l) / 0.16))
    rod = [Vector((apart(l), 0, l)) for l in ls]

    def trail(direction):
        return [Vector((side * 0.028 + direction * abs(l) * 0.72, 0, l * 0.66)) for l in ls]

    join = ls[cut]
    crossed = []
    for l, p in zip(ls, rod):
        k = 1 - ease(l, join - 0.05, join + 0.09)
        crossed.append(p + Vector((side * 0.154 * k, side * 0.075 * math.sin(math.pi * k), 0)))

    rng = random.Random(f"{size}{color}")
    waves = [(rng.uniform(0.7, 1.2) * (j + 1), rng.uniform(0, math.tau), rng.uniform(0, math.tau), rng.uniform(0, math.tau)) for j in range(3)]
    thread = []
    for i in range(n):
        s = (i / (n - 1) - 0.4) * 7
        p = Vector([sum(math.sin(w[0] * s + w[a + 1]) / (j + 1) for j, w in enumerate(waves)) for a in range(3)])
        p *= 0.56 / max(1.05, p.length)
        thread.append(p + Vector((side * 0.03, 0, 0)))

    body = len(rod) * 7
    faces = rings(n, 7)
    slots = [1 if tip and f // 7 < cut else 0 for f in range(len(faces))]
    faces += rings(9, 12, body)
    slots += [2 if tip else 1] * (8 * 12)
    mats = [color, tip, "centromere"] if tip else [color, "centromere"]
    centre = min(range(n), key=lambda i: abs(ls[i]))

    def shape(path, radii, dot):
        return tube(path, radii) + [path[centre] + v for v in ball(dot)]

    thin = [r * 0.42 for r in thick]
    keys = {
        "thread": shape(thread, thin, 0.034),
        "trail_left": shape(trail(-1), thick, 0.068),
        "trail_right": shape(trail(1), thick, 0.068),
    }
    if crosses:
        keys["cross"] = shape(crossed, thick, 0.068)
    return add(name, shape(rod, thick, 0.068), faces, mats, slots, keys)


def cell(name):
    """เยื่อหุ้มเซลล์ แบ่งตามแกน X ของตัวเอง: long = ยืดออก split = คอดจนเป็นสองเซลล์ part = แยกห่าง"""
    sides, half = 32, 15
    r = SHRINK

    def build(at):
        out = []
        for sign in (1, -1):
            for i in range(half + 1):
                k = i / half if sign > 0 else 1 - i / half
                x, rad = at(k)
                for s in range(sides):
                    a = s / sides * math.tau
                    out.append(Vector((sign * x, math.sin(a) * rad, math.cos(a) * rad)))
        return out

    sphere = lambda k: (math.cos(k * HALF), math.sin(k * HALF))
    longer = lambda k: (1.17 * math.cos(k * HALF), 0.925 * math.sin(k * HALF))
    two = lambda gap: lambda k: (r + gap + r * math.cos(k * math.pi), r * math.sin(k * math.pi))
    faces = [f[::-1] for f in rings(2 * half + 2, sides)]
    return add(name, build(sphere), faces, ["membrane"], None,
               {"long": build(longer), "split": build(two(0)), "part": build(two(0.045))})


def envelope(name):
    """เยื่อหุ้มนิวเคลียส: broken = 1 คือแตกเป็นชิ้นจนหายไป"""
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=1)
    source = bpy.context.object
    verts, faces, gone = [], [], []
    rng = random.Random(4)
    seeds = [Vector([rng.gauss(0, 1) for _ in range(3)]).normalized() for _ in range(70)]
    for poly in source.data.polygons:
        seed = min(seeds, key=lambda s: (s - poly.center).length)
        faces.append(tuple(range(len(verts), len(verts) + 3)))
        for v in poly.vertices:
            p = source.data.vertices[v].co.copy()
            verts.append(p)
            gone.append(seed * 1.12)
    bpy.data.objects.remove(source)
    return add(name, verts, faces, ["envelope"], None, {"broken": gone})


def centrosome(name):
    parts, faces = [], []
    for turn, shift in ((Euler((0, 0, 0)), (0, 0.05, 0)), (Euler((0, HALF, 0)), (0, -0.05, 0))):
        start = len(parts)
        path = [Vector((0, 0, z)) for z in (-0.075, -0.0749, 0.0749, 0.075)]
        for v in tube(path, [0.001, 0.036, 0.036, 0.001], 9):
            v.rotate(turn)
            parts.append(v + Vector(shift))
        faces += rings(4, 9, start)
    return add(name, parts, faces, ["centriole"], smooth=False)


def fiber(name):
    return add(name, tube([Vector((0, 0, 0)), Vector((0, 0, 1))], [0.011, 0.011], 5), rings(2, 5), ["fiber"])


def arcs(name):
    """เส้นใยจากขั้วถึงขั้ว ยาวจาก -1 ถึง 1 ตามแกน X"""
    verts, faces = [], []
    for k in range(9):
        a = (k + 0.5) / 9 * math.tau
        path = [Vector((x, math.cos(a) * h, math.sin(a) * h)) for x, h in
                ((math.cos(u), 0.92 * math.sin(u)) for u in (math.pi * i / 16 for i in range(17)))]
        start = len(verts)
        verts += tube(path, [0.008] * 17, 4)
        faces += rings(17, 4, start)
    return add(name, verts, faces, ["fiber"])


def twins(make, names):
    """วัตถุหลายชิ้นที่ใช้เมชและ shape key ชุดเดียวกัน (ต้องเปลี่ยนรูปพร้อมกัน)"""
    out = {}
    for key, name in names.items():
        if out:
            obj = first.copy()
            obj.name = name
            bpy.context.collection.objects.link(obj)
        else:
            obj = first = make(name)
        out[key] = obj
    return out


# ---------- แอนิเมชัน ----------

class Film:
    """เก็บท่าของวัตถุแต่ละเฟรม"""

    def __init__(self, seconds, marks):
        self.frames = round(seconds * FPS)
        self.marks = marks

    def shoot(self, pose):
        for frame in range(self.frames + 1):
            for obj, state in pose(frame / FPS).items():
                obj.rotation_mode = "QUATERNION"
                if "at" in state or state.get("scale", 1) != 0:
                    obj.location = state.get("at", (0, 0, 0))
                    turn = state.get("turn", (0, 0, 0))
                    quat = turn if hasattr(turn, "w") else Euler(turn).to_quaternion()
                    if quat.dot(obj.rotation_quaternion) < 0:
                        quat = -quat
                    obj.rotation_quaternion = quat
                size = state.get("scale", 1)
                obj.scale = (size,) * 3 if isinstance(size, (int, float)) else size
                for path in ("location", "rotation_quaternion", "scale"):
                    obj.keyframe_insert(path, frame=frame)
                for key, value in state.get("keys", {}).items():
                    if obj.data.shape_keys and key in obj.data.shape_keys.key_blocks:
                        block = obj.data.shape_keys.key_blocks[key]
                        block.value = value
                        block.keyframe_insert("value", frame=frame)

    def export(self, name):
        info = bpy.data.objects.new("stages", None)
        info["marks"] = json.dumps(self.marks)
        bpy.context.collection.objects.link(info)
        scene = bpy.context.scene
        scene.render.fps = FPS
        scene.frame_start, scene.frame_end = 0, self.frames
        scene.name = name
        OUT.mkdir(parents=True, exist_ok=True)
        bpy.ops.export_scene.gltf(
            filepath=str(OUT / f"{name}.glb"), export_format="GLB", export_extras=True,
            export_animations=True, export_animation_mode="SCENE", export_force_sampling=True,
            export_optimize_animation_size=True, export_texcoords=False, export_yup=True,
            export_morph=True, export_morph_normal=True, export_morph_tangent=False,
        )


def reach(pole, target, grow):
    """เส้นใยจากขั้วไปหาไคนีโทคอร์"""
    way = Vector(target) - Vector(pole)
    if grow <= 0.01:
        return {"scale": 0}
    return {"at": pole, "turn": way.to_track_quat("Z", "Y"), "scale": (1, 1, way.length * grow)}


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def mitosis():
    reset()
    marks = {"g1": 0.5, "g2": 2.4, "prophase": 4.5, "prometaphase": 6.5, "metaphase": 8.3,
             "anaphase": 10.2, "telophase": 12.1, "cytokinesis": 14.6}
    film = Film(15.5, marks)
    membrane, spindle = cell("cell"), arcs("spindle")
    old = envelope("envelope")
    new = twins(envelope, {s: f"envelope_{'right' if s > 0 else 'left'}" for s in (1, -1)})
    core = {k: add(f"nucleolus_{n}", ball(0.15), rings(9, 12), ["nucleolus"]) for k, n in ((0, "old"), (1, "right"), (-1, "left"))}
    poles = twins(centrosome, {s: f"centrosome_{'right' if s > 0 else 'left'}" for s in (1, -1)})
    # (ชื่อ, ขนาด, สี, ที่บนแนวกลางเซลล์, ที่และมุมตอน prophase)
    plan = [
        ("long_mother", "long", BLUE, 0.92, (-0.32, 0.12, 0.26), (0.5, 0.9, 0.2)),
        ("short_father", "short", ORANGE, 0.28, (0.34, -0.2, 0.32), (0.3, -0.7, 0.4)),
        ("long_father", "long", ORANGE, -0.27, (0.22, 0.2, -0.3), (-0.4, 1.3, -0.3)),
        ("short_mother", "short", BLUE, -0.84, (-0.3, -0.2, -0.34), (0.2, -1.1, 0.5)),
    ]
    items = []
    for name, size, color, row, early, angle in plan:
        for side in (1, -1):
            tag = f"{name}_{'a' if side > 0 else 'b'}"
            items.append((chromatid(f"chromatid_{tag}", size, side, color), fiber(f"fiber_{tag}"), side, row, early, angle))

    far = SHRINK * R0 + 0.045 * R0

    def pose(t):
        out = {}
        condense = ease(t, 2.8, 4.4)
        loosen = ease(t, 11.0, 12.8)
        plate = ease(t, 6.7, 7.9)
        attach = ease(t, 5.3, 6.3)
        pull = ease(t, 8.7, 10.6)
        settle = ease(t, 10.6, 12.6)
        drift = ease(t, 12.4, 14.2)
        around = ease(t, 2.8, 5.2)
        fade = 1 - ease(t, 10.8, 11.9)
        long, split, part = ease(t, 9.0, 10.8) * (1 - ease(t, 10.8, 13.4)), ease(t, 10.8, 13.4), 0
        apart = ease(t, 13.3, 14.3)
        out[membrane] = {"scale": R0, "keys": {"long": long, "split": split * (1 - apart), "part": apart}}
        middle = SHRINK * R0 + 0.045 * R0 * apart
        out[old] = {"scale": 0.8 if t < 5.7 else 0, "keys": {"broken": ease(t, 3.9, 5.7)}}
        out[core[0]] = {"at": (0.1, -0.2, -0.36), "scale": max(0, 1 - ease(t, 2.9, 4.1))}
        pole = {}
        for s in (1, -1):
            a = math.radians(90 - s * (8 + 82 * around))
            pole[s] = Vector((math.cos(a) * 1.16, 0, math.sin(a) * 1.16))
            pole[s].x += s * 0.2 * ease(t, 9.0, 10.8)
            pole[s] = mix(pole[s], (s * (middle + 0.93), 0, 0.12), ease(t, 11.4, 13.2))
            out[poles[s]] = {"at": pole[s], "turn": (0, s * around * 0.8, 0)}
            out[new[s]] = {"at": (s * middle, 0, 0), "scale": 0.66 if t > 11.0 else 0, "keys": {"broken": 1 - ease(t, 11.0, 12.7)}}
            out[core[s]] = {"at": (s * middle + 0.08, -0.16, -0.28), "scale": 0.8 * ease(t, 12.0, 13.0)}
        open_ = ease(t, 4.6, 5.8) * fade
        out[spindle] = {"scale": (pole[1].x, max(open_, 0.01) * 1.1, max(open_, 0.01) * 1.1) if open_ > 0.01 else 0}
        for obj, line, side, row, early, angle in items:
            at = mix((0, 0, 0), early, condense)
            at = mix(at, (early[0] * 0.45, 0, row * 0.92), attach)
            at = mix(at, (0, 0, row), plate)
            at.x += side * 0.9 * pull
            at.z *= 1 - 0.32 * pull
            at = mix(at, (side * middle, 0, 0), settle)
            born = side < 0 and t < 1.0
            if side < 0:
                at.x += 0.06 * (1 - ease(t, 1.0, 2.1))
            turn = [a * condense * (1 - ease(t, 5.3, 7.4)) for a in angle]
            thread = 1 - condense + loosen
            bend = pull * (1 - settle)
            out[obj] = {"at": at, "turn": turn, "scale": 0 if born else 1 - 0.22 * loosen,
                        "keys": {"thread": thread, "trail_left" if side > 0 else "trail_right": bend}}
            tip = Vector((side * 0.06, 0, 0))
            tip.rotate(Euler(turn))
            out[line] = reach(pole[side], at + tip, attach * fade)
        return out

    film.shoot(pose)
    film.export("mitosis")


def meiosis():
    reset()
    marks = {"g2": 0.4, "prophase1": 3.0, "crossing": 4.7, "metaphase1": 8.1, "anaphase1": 9.9, "telophase1": 13.1,
             "prophase2": 14.4, "metaphase2": 16.3, "anaphase2": 18.2, "gametes": 21.4}
    film = Film(22.5, marks)
    first, spindle, old = cell("cell"), arcs("spindle"), envelope("envelope")
    core = add("nucleolus", ball(0.15), rings(9, 12), ["nucleolus"])
    word = {1: "right", -1: "left"}
    later = twins(cell, {s: f"cell_{word[s]}" for s in (1, -1)})
    spindle2 = twins(arcs, {s: f"spindle_{word[s]}" for s in (1, -1)})
    corner = {(s, u): f"{word[s]}_{'up' if u > 0 else 'down'}" for s in (1, -1) for u in (1, -1)}
    poles = twins(centrosome, {k: f"centrosome_{v}" for k, v in corner.items()})
    new = twins(envelope, {k: f"envelope_{v}" for k, v in corner.items()})
    swap_at = 5.2
    # คู่ยาว: แท่งจากแม่ไปซ้าย คู่สั้น: แท่งจากพ่อไปซ้าย (การเรียงแบบสุ่มแบบหนึ่ง)
    # (ชื่อ, ขนาด, สี, ขั้วที่ไป, แถวใน metaphase I, ที่ใน metaphase II, ที่และมุมก่อนเข้าคู่)
    plan = [
        ("long_mother", "long", BLUE, -1, 0.5, -0.36, (-0.3, 0.15, 0.25), (0.5, 0.9, 0.2)),
        ("long_father", "long", ORANGE, 1, 0.5, -0.36, (0.36, 0.1, -0.2), (-0.4, -1.0, -0.3)),
        ("short_father", "short", ORANGE, -1, -0.45, 0.44, (-0.3, -0.2, -0.34), (0.3, 0.9, 0.4)),
        ("short_mother", "short", BLUE, 1, -0.45, 0.44, (0.3, -0.2, 0.36), (0.2, -0.8, 0.5)),
    ]
    items = []
    for name, size, color, way, row, spot, early, angle in plan:
        for side in (1, -1):
            tag = f"{name}_{'a' if side > 0 else 'b'}"
            # เส้นที่หันหาคู่เหมือน (nonsister ด้านใน) เป็นเส้นที่แลกชิ้นส่วน
            inner = side == -way
            plain = chromatid(f"chromatid_{tag}", size, side, color, crosses=inner)
            other = ORANGE if color == BLUE else BLUE
            changed = chromatid(f"recombinant_{tag}", size, side, color, other) if inner else None
            items.append((plain, changed, fiber(f"fiber2_{tag}"), side, way, row, spot, early, angle, inner, name))
    lines = {name: fiber(f"fiber1_{name}") for name, *_ in plan}
    r1, r2 = SHRINK * R0, SHRINK * SHRINK * R0

    def pose(t):
        out = {}
        condense = ease(t, 0.8, 2.4)
        pair = ease(t, 1.2, 2.8)
        cross = ease(t, 3.3, 4.4)
        around = ease(t, 0.9, 5.6)
        attach = ease(t, 6.0, 6.9)
        plate = ease(t, 6.6, 7.7)
        pull = ease(t, 8.5, 10.3)
        settle = ease(t, 10.4, 12.0)
        fade1 = 1 - ease(t, 10.5, 11.5)
        long, split = ease(t, 8.8, 10.4) * (1 - ease(t, 10.4, 12.5)), ease(t, 10.4, 12.5)
        apart = ease(t, 12.4, 13.0)
        middle = r1 + 0.045 * R0 * apart
        two = t >= 13.0
        spread = ease(t, 13.1, 14.3)
        attach2 = ease(t, 14.5, 15.3)
        plate2 = ease(t, 14.8, 15.9)
        pull2 = ease(t, 16.7, 18.5)
        settle2 = ease(t, 18.5, 20.3)
        shrink = ease(t, 19.0, 20.8)  # คงเป็นแท่งไว้ให้เห็นว่าสี่เซลล์ต่างกัน
        fade2 = 1 - ease(t, 18.6, 19.6)
        long2, split2 = ease(t, 17.0, 18.6) * (1 - ease(t, 18.6, 20.7)), ease(t, 18.6, 20.7)
        apart2 = ease(t, 20.6, 21.2)
        middle2 = r2 + 0.045 * r1 * apart2
        out[first] = {"scale": 0 if two else R0, "keys": {"long": long, "split": split * (1 - apart), "part": apart}}
        out[old] = {"scale": 0.8 if t < 6.4 else 0, "keys": {"broken": ease(t, 4.9, 6.4)}}
        out[core] = {"at": (0.1, -0.2, -0.36), "scale": max(0, 1 - ease(t, 0.9, 2.2))}
        pole = {}
        for s in (1, -1):
            a = math.radians(90 - s * (8 + 82 * around))
            pole[s] = Vector((math.cos(a) * 1.16, 0, math.sin(a) * 1.16))
            pole[s].x += s * 0.2 * ease(t, 8.8, 10.4)
            pole[s] = mix(pole[s], (s * (middle + 0.9), 0, 0), ease(t, 11.0, 12.6))
            out[later[s]] = {"at": (s * middle, 0, 0), "turn": (0, -HALF, 0), "scale": r1 if two else 0,
                             "keys": {"long": long2, "split": split2 * (1 - apart2), "part": apart2}}
            high = 0
            for u in (1, -1):
                b = u * spread * HALF
                spot = Vector((s * (middle + 0.9 * math.cos(b)), 0, 0.9 * math.sin(b)))
                spot.z += u * 0.16 * ease(t, 17.0, 18.6)
                spot = mix(spot, (s * (middle + 0.3), 0, u * (middle2 + 0.72)), ease(t, 19.0, 20.6))
                pole[s, u] = spot if two else pole[s]
                high = pole[s, u].z if u > 0 else high
                out[poles[s, u]] = {"at": pole[s, u], "turn": (0, s * around * 0.8, 0), "scale": 1 if two or u > 0 else 0}
                out[new[s, u]] = {"at": (s * middle, 0, u * middle2), "scale": 0.53 if t > 19.0 else 0,
                                  "keys": {"broken": 1 - ease(t, 19.0, 20.6)}}
            open2 = ease(t, 14.2, 15.2) * fade2
            out[spindle2[s]] = {"at": (s * middle, 0, 0), "turn": (0, -HALF, 0),
                                "scale": (high, open2 * 0.85, open2 * 0.85) if open2 > 0.01 else 0}
        open1 = ease(t, 5.0, 6.2) * fade1
        out[spindle] = {"scale": (pole[1].x, open1 * 1.1, open1 * 1.1) if open1 > 0.01 else 0}
        for plain, changed, line, side, way, row, spot, early, angle, inner, name in items:
            at = mix((0, 0, 0), early, condense)
            at = mix(at, (way * 0.17, 0, row * 0.72), pair)
            at = mix(at, (way * 0.17, 0, row), plate)
            at.x += way * 0.76 * pull
            at = mix(at, (way * middle, 0, row * 0.75), settle)
            at = mix(at, (way * middle + spot, 0, 0), plate2)
            at.z += side * 0.62 * pull2
            at.x = way * middle + (at.x - way * middle) * (1 - 0.35 * pull2)
            at = mix(at, (way * middle + spot * 0.4, 0, side * middle2), settle2)
            turn = [a * condense * (1 - pair) for a in angle]
            turn[1] -= HALF * (ease(t, 13.4, 15.4) - settle2)
            state = {
                "at": at, "turn": turn, "scale": 1 - 0.25 * shrink,
                "keys": {
                    "thread": 1 - condense,
                    "cross": cross if t < swap_at else 0,
                    # meiosis I: sister ทั้งคู่ไปขั้วเดียวกัน แขนจึงลู่ไปทางเดียวกัน
                    "trail_left": (pull * (1 - ease(t, 12.6, 14.2)) if way > 0 else 0) + (pull2 * (1 - settle2) if side > 0 else 0),
                    "trail_right": (pull * (1 - ease(t, 12.6, 14.2)) if way < 0 else 0) + (pull2 * (1 - settle2) if side < 0 else 0),
                },
            }
            done = inner and t >= swap_at
            out[plain] = {**state, "scale": 0} if done else state
            if changed:
                out[changed] = state if done else {**state, "scale": 0}
            out[lines[name]] = reach(pole[way], at + Vector((way * 0.07, 0, 0)), attach * fade1) if side > 0 else out[lines[name]]
            out[line] = reach(pole[way, side], at + Vector((0, 0, side * 0.06)), attach2 * fade2)
        return out

    film.shoot(pose)
    film.export("meiosis")


mitosis()
meiosis()
