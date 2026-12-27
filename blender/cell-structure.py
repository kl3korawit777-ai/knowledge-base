"""สร้าง public/files/cell-structure.glb (เซลล์สัตว์และเซลล์พืชผ่าครึ่ง)

    blender --background --factory-startup --python blender/cell-structure.py

แกน X คือแนวซ้าย-ขวาบนจอ Z คือแนวตั้ง และ -Y หันหาผู้ดู
วัตถุชื่อ <animal|plant>_<ส่วนประกอบ>_<ลำดับ> ตัวเว็บจัดกลุ่มตามชื่อนี้
"""
import math
import random
from pathlib import Path

import bpy
from mathutils import Euler, Matrix, Vector

OUT = Path(__file__).resolve().parent.parent / "public" / "files" / "cell-structure.glb"
COLORS = {
    "membrane": (0.86, 0.52, 0.30), "cytoplasm": (0.98, 0.86, 0.70),
    "wall": (0.24, 0.50, 0.16), "plantmembrane": (0.90, 0.72, 0.22), "plantcytoplasm": (0.86, 0.93, 0.66),
    "nucleus": (0.34, 0.24, 0.66), "nucleoplasm": (0.70, 0.62, 0.90), "nucleolus": (0.20, 0.10, 0.42),
    "chromatin": (0.48, 0.36, 0.80), "pore": (0.14, 0.08, 0.30),
    "rer": (0.13, 0.36, 0.76), "ribosome": (0.55, 0.06, 0.16), "ser": (0.10, 0.58, 0.66),
    "golgi": (0.86, 0.28, 0.50), "vesicle": (0.96, 0.55, 0.70),
    "mito": (0.80, 0.22, 0.06), "matrix": (0.98, 0.66, 0.36), "crista": (0.88, 0.36, 0.12),
    "lysosome": (0.46, 0.62, 0.08), "peroxisome": (0.90, 0.66, 0.04),
    "centriole": (0.05, 0.42, 0.30), "tubule": (0.50, 0.56, 0.60),
    "chloro": (0.08, 0.40, 0.10), "stroma": (0.55, 0.80, 0.32), "granum": (0.03, 0.26, 0.07),
    "vacuole": (0.36, 0.66, 0.90),
}
random.seed(7)


def material(name):
    m = bpy.data.materials.get(name)
    if m:
        return m
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    shader = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    shader.inputs["Base Color"].default_value = (*COLORS[name], 1)
    shader.inputs["Roughness"].default_value = 0.55
    if name == "vacuole":
        shader.inputs["Alpha"].default_value = 0.55
        m.surface_render_method = "BLENDED"
        m.use_backface_culling = True
    return m


def add(name, verts, faces, mat, smooth=True):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([tuple(v) for v in verts], [], faces)
    mesh.materials.append(material(mat))
    mesh.polygons.foreach_set("use_smooth", [smooth] * len(faces))
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def power(v, e):
    return math.copysign(abs(v) ** e, v)


def blob(size, mat, name="blob", sides=32, sections=17, square=1.0, bend=0.0):
    """ทรงรี square < 1 คือเหลี่ยมมน bend คือดัดให้โค้งตามแกน X"""
    verts = [Vector((0, 0, -size[2]))]
    for r in range(1, sections - 1):
        a = math.pi * r / (sections - 1) - math.pi / 2
        for s in range(sides):
            b = s / sides * math.tau
            verts.append(Vector((
                size[0] * power(math.cos(a), square) * power(math.cos(b), square),
                size[1] * power(math.cos(a), square) * power(math.sin(b), square),
                size[2] * power(math.sin(a), square))))
    verts.append(Vector((0, 0, size[2])))
    for v in verts:
        v.x += bend * (v.y ** 2 + v.z ** 2)
    top = len(verts) - 1
    faces = [(0, 1 + (s + 1) % sides, 1 + s) for s in range(sides)]
    for r in range(sections - 3):
        for s in range(sides):
            a, b = 1 + r * sides + s, 1 + r * sides + (s + 1) % sides
            faces.append((a, b, b + sides, a + sides))
    last = 1 + (sections - 3) * sides
    faces += [(top, last + s, last + (s + 1) % sides) for s in range(sides)]
    return add(name, verts, faces, mat)


def box(size, at, mat):
    x, y, z = size
    verts = [Vector((i * x, j * y, k * z)) + Vector(at) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)]
    return add("box", verts, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], mat, False)


def carve(obj, *tools, mode="DIFFERENCE"):
    """ตัดด้วยวัตถุอื่น ผิวที่ตัดได้สีของวัตถุที่ใช้ตัด"""
    for tool in tools:
        mod = obj.modifiers.new("cut", "BOOLEAN")
        mod.operation, mod.object, mod.solver, mod.material_mode = mode, tool, "EXACT", "TRANSFER"
        bpy.context.view_layer.update()
        mesh = bpy.data.meshes.new_from_object(obj.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        obj.modifiers.clear()
        obj.data = mesh
        bpy.data.objects.remove(tool)
    return obj


def crease(obj, degrees=35):
    """ขอบที่ตัดให้คม ส่วนผิวโค้งยังเรียบ"""
    obj.data.set_sharp_from_angle(angle=math.radians(degrees))
    return obj


def tube(path, radius, mat, sides=7, name="tube", flat=None):
    """ท่อตามเส้นทาง flat = (ครึ่งความหนา, ครึ่งความกว้างแนว Y) คือแผ่นแบน"""
    path = [Vector(p) for p in path]
    verts = []
    side = Vector((0, 1, 0)) if flat else Vector((0.3, 1, 0.2)).normalized()
    count = len(path)
    for i, p in enumerate(path):
        tangent = (path[min(i + 1, count - 1)] - path[max(i - 1, 0)]).normalized()
        side = (side - tangent * side.dot(tangent)).normalized()
        up = tangent.cross(side)
        end = min(i, count - 1 - i)
        k = 0.05 if end == 0 else 0.75 if end == 1 else 1
        for s in range(sides):
            a = s / sides * math.tau
            w, h = (flat[1], flat[0]) if flat else (radius, radius)
            verts.append(p + side * math.cos(a) * w * (k if not flat else 0.8 + 0.2 * k) + up * math.sin(a) * h * k)
    faces = [(r * sides + s, r * sides + (s + 1) % sides, (r + 1) * sides + (s + 1) % sides, (r + 1) * sides + s)
             for r in range(count - 1) for s in range(sides)]
    faces += [tuple(reversed(range(sides))), tuple(range(len(verts) - sides, len(verts)))]
    return add(name, verts, faces, mat)


def dots(points, radius, mat):
    """ลูกกลมเล็กจำนวนมากในเมชเดียว"""
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1 if radius < 0.03 else 2, radius=radius)
    seed = bpy.context.object
    base = [v.co.copy() for v in seed.data.vertices]
    tri = [tuple(p.vertices) for p in seed.data.polygons]
    bpy.data.objects.remove(seed)
    verts, faces = [], []
    for p in points:
        start = len(verts)
        verts += [v + Vector(p) for v in base]
        faces += [tuple(i + start for i in f) for f in tri]
    return add("dots", verts, faces, mat)


def join(name, *objs, at=(0, 0, 0), turn=(0, 0, 0), scale=1.0):
    """รวมเป็นวัตถุเดียวแล้ววางตำแหน่ง"""
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1:
        bpy.ops.object.join()
    obj = objs[0]
    obj.name = name
    return place(obj, at, turn, scale)


def place(obj, at, turn=(0, 0, 0), scale=1.0):
    obj.location, obj.rotation_euler, obj.scale = at, turn, (scale,) * 3
    return obj


def copies(name, first, spots):
    """ชิ้นซ้ำที่ใช้เมชเดียวกัน spots = (ตำแหน่ง, มุม, ขนาด)"""
    for i, (at, turn, scale) in enumerate(spots):
        obj = first if i == 0 else first.copy()
        if i:
            bpy.context.collection.objects.link(obj)
        obj.name = f"{name}_{i + 1}"
        place(obj, at, turn, scale)


FRONT = lambda mat, depth=0.0: box((9, 9, 9), (0, -9 + depth, 0), mat)

# ---------- ออร์แกเนลล์ ----------


def nucleus(name, at, scale):
    r = 0.52
    window = lambda mat: box((0.6, 0.6, 0.6), (0.6 - 0.02, -0.6 + 0.02, 0.6 - 0.1), mat)
    shell = carve(blob((r,) * 3, "nucleus", sides=40, sections=21), blob((r * 0.9,) * 3, "nucleoplasm", sides=40, sections=21), window("nucleus"))
    crease(shell)
    pores = []
    for i in range(90):
        z = 1 - 2 * (i + 0.5) / 90
        a = i * 2.39996
        p = Vector((math.cos(a) * math.sqrt(1 - z * z), math.sin(a) * math.sqrt(1 - z * z), z)) * r
        if not (p.x > -0.05 and p.y < 0.05 and p.z > -0.15):
            pores.append(p)
    core = blob((0.17,) * 3, "nucleolus", sides=20, sections=11)
    core.location = (0.06, -0.06, 0.06)
    path = []
    for i in range(150):
        t = i / 149 * 40
        v = Vector((math.sin(t * 0.73) + math.sin(t * 0.31 + 1), math.sin(t * 0.57 + 2) + math.cos(t * 0.23), math.cos(t * 0.67) + math.sin(t * 0.41 + 3))) * 0.21
        d = v.length
        path.append(v * (0.24 + d * 0.45) / max(d, 0.05))
    thread = tube(path, 0.016, "chromatin", 6)
    return join(name, shell, dots(pores, 0.028, "pore"), core, thread, at=at, scale=scale)


def rough(name, at, start, stop, scale):
    parts, spots = [], []
    for k in range(4):
        r = 0.62 + 0.095 * k
        trim = 0.1 * k
        n = 26
        path = []
        for i in range(n):
            a = math.radians(start) + trim + (math.radians(stop - start) - 2 * trim) * i / (n - 1)
            wave = r + 0.018 * math.sin(a * 9 + k)
            path.append(Vector((math.cos(a) * wave, 0.06, math.sin(a) * wave)))
        parts.append(tube(path, 0, "rer", 14, flat=(0.026, 0.3)))
        for i in range(1, n - 1):
            for y in (-0.2, -0.08, 0.05):
                out = path[i].normalized()
                y += random.uniform(-0.03, 0.03)
                lift = 0.026 * math.sqrt(max(0, 1 - (y / 0.3) ** 2)) + 0.008
                for way in (1, -1):
                    if random.random() < 0.55:
                        spots.append(Vector((path[i].x, 0.06 + y, path[i].z)) + Vector((out.x, 0, out.z)) * way * lift)
    return join(name, *parts, dots(spots, 0.015, "ribosome"), at=at, scale=scale)


def smooth(name, at, turn, scale):
    """ท่อต่อกันเป็นร่างแห"""
    nodes = {}
    for i in range(4):
        for j in range(3):
            nodes[i, j] = Vector((i * 0.2 - 0.3 + random.uniform(-0.04, 0.04) + 0.08 * (j % 2), random.uniform(-0.12, 0.1), j * 0.2 - 0.2 + random.uniform(-0.04, 0.04)))
    parts = [dots(nodes.values(), 0.052, "ser")]
    for (i, j), p in nodes.items():
        for other in ((i + 1, j), (i, j + 1), (i + 1, j - 1)):
            if other in nodes and random.random() < 0.85:
                q = nodes[other]
                sag = Vector((0, random.uniform(-0.05, 0.05), random.uniform(-0.03, 0.03)))
                parts.append(tube([p.lerp(q, t / 6) + sag * math.sin(math.pi * t / 6) for t in range(7)], 0.036, "ser", 9))
    return join(name, *parts, at=at, turn=turn, scale=scale)


def golgi(name, at, turn, scale):
    parts, buds = [], []
    for k in range(5):
        wide = 0.34 - 0.03 * abs(k - 1.5)
        disc = blob((0.028, 0.26, wide), "golgi", sides=28, sections=13, bend=0.95)
        disc.location.x = k * 0.082 - 0.16
        parts.append(disc)
        for sign in (1, -1):
            buds.append((k * 0.082 - 0.16 + 0.95 * wide ** 2, random.uniform(-0.08, 0.08), sign * (wide + 0.03)))
    return join(name, *parts, dots(buds, 0.036, "vesicle"), at=at, turn=turn, scale=scale)


def mitochondrion():
    size = (0.34, 0.17, 0.17)
    shell = carve(blob(size, "mito", sides=30, sections=17), blob([s - 0.022 for s in size], "matrix", sides=30, sections=17), FRONT("mito"))
    crease(shell)
    folds = []
    for k in range(7):
        x = -0.24 + 0.08 * k
        up = 1 if k % 2 else -1
        plate = box((0.014, 0.16, 0.15), (x, 0.07, up * 0.055), "crista")
        folds.append(carve(plate, blob([s - 0.02 for s in size], "crista", sides=30, sections=17), mode="INTERSECT"))
    return join("mito", shell, *folds)


def chloroplast():
    size = (0.36, 0.2, 0.2)
    shell = carve(blob(size, "chloro", sides=30, sections=17), blob([s - 0.024 for s in size], "stroma", sides=30, sections=17), FRONT("chloro"))
    crease(shell)
    parts = [shell]
    for x, z, n in ((-0.2, 0, 4), (-0.07, 0.06, 4), (-0.06, -0.08, 3), (0.08, 0.04, 5), (0.09, -0.1, 2), (0.21, 0, 4)):
        for k in range(n):
            coin = blob((0.05, 0.05, 0.013), "granum", sides=16, sections=7, square=0.7)
            coin.location = (x, 0.02, z + (k - (n - 1) / 2) * 0.031)
            parts.append(coin)
    for z in (0.035, -0.035):
        parts.append(box((0.24, 0.012, 0.004), (0, 0.03, z), "granum"))
    return join("chloro", *parts)


def centrosome(name, at, scale):
    parts = []
    for turn, shift in ((Matrix.Identity(3), Vector((0, 0, 0.13))), (Euler((0, math.pi / 2, 0)).to_matrix(), Vector((0, 0, -0.07)))):
        for k in range(9):
            for j in range(3):
                a = k / 9 * math.tau + j * 0.21
                r = 0.075 + j * 0.012
                ends = [turn @ Vector((math.cos(a) * r, math.sin(a) * r, z)) + shift for z in (-0.12, -0.119, 0.119, 0.12)]
                parts.append(tube(ends, 0.0115, "centriole", 6))
    return join(name, *parts, at=at, turn=(0.5, 0, 0.35), scale=scale)


def vesicles(name, points):
    join(name, dots(points, 0.052, "vesicle"))


def scatter(name, inside, blockers, count):
    """ไรโบโซมอิสระ กระจายในที่ว่าง"""
    points = []
    while len(points) < count:
        p = Vector((random.uniform(-1.7, 1.7), random.uniform(0.02, 0.35), random.uniform(-1.4, 1.4)))
        if inside(p) and all((p - Vector(c)).length > r for c, r in blockers):
            points.append(p)
    join(name, dots(points, 0.02, "ribosome"))


# ---------- เซลล์สัตว์ ----------

def animal():
    size = (1.75, 1.0, 1.42)
    less = lambda d: [s - d for s in size]
    crease(join("animal_membrane_1", carve(blob(size, "membrane", sides=56, sections=29), blob(less(0.06), "cytoplasm", sides=56, sections=29), FRONT("membrane", 0.02))))
    nucleus("animal_nucleus_1", (-0.25, 0.12, 0.05), 1)
    rough("animal_rer_1", (-0.25, 0.12, 0.05), -62, 48, 1)
    smooth("animal_ser_1", (0.5, 0.12, -0.92), (0, 0.35, 0), 0.95)
    golgi("animal_golgi_1", (1.02, 0.1, 0.22), (0, 0, 0), 0.95)
    copies("animal_mitochondria", mitochondrion(), [
        ((-1.13, 0.05, 0.48), (0, -0.9, 0), 1), ((-1.08, 0.05, -0.5), (0, 0.75, 0), 1),
        ((-0.25, 0.05, -0.98), (0, 0.08, 0), 0.95), ((0.72, 0.05, 0.92), (0, 0.45, 0), 0.95),
    ])
    copies("animal_lysosomes", blob((0.13,) * 3, "lysosome", sides=20, sections=11), [
        ((1.12, 0.05, -0.48), (0, 0, 0), 1), ((0.2, 0.05, 1.05), (0, 0, 0), 0.85), ((-0.72, 0.05, -1.0), (0, 0, 0), 0.8)])
    copies("animal_peroxisomes", blob((0.1,) * 3, "peroxisome", sides=18, sections=10), [
        ((-1.42, 0.05, 0.0), (0, 0, 0), 1), ((1.38, 0.05, -0.2), (0, 0, 0), 0.9), ((0.08, 0.05, -0.72), (0, 0, 0), 0.8)])
    centrosome("animal_centrosome_1", (-0.42, 0.02, 0.98), 1)
    vesicles("animal_vesicles_1", [(0.76, 0.02, 0.1), (0.76, 0.02, 0.36), (1.42, 0.02, 0.36), (1.52, 0.02, 0.18), (1.6, 0.02, 0.32)])
    lines = []
    for k in range(9):
        a = math.radians(20 + k * 40)
        end = Vector((1.55 * math.cos(a), 0.45, 1.22 * math.sin(a)))
        lines.append(tube([Vector((-0.42, 0.3, 0.9)).lerp(end, t / 8) + Vector((0, 0.16 * math.sin(math.pi * t / 8), 0)) for t in range(9)], 0.012, "tubule", 5))
    join("animal_cytoskeleton_1", *lines)
    scatter("animal_ribosomes_1", lambda p: (p.x / 1.6) ** 2 + (p.y / 0.85) ** 2 + (p.z / 1.27) ** 2 < 1,
            [((-0.25, 0.12, 0.05), 0.95), ((1.02, 0.1, 0.22), 0.4), ((0.5, 0.1, -0.92), 0.4)], 110)


# ---------- เซลล์พืช ----------

def plant():
    size = (1.85, 0.95, 1.42)
    less = lambda d: [s - d for s in size]
    solid = lambda d, mat: blob(less(d), mat, sides=64, sections=33, square=0.42)
    crease(join("plant_wall_1", carve(solid(0, "wall"), solid(0.11, "wall"), FRONT("wall", 0.02))))
    crease(join("plant_membrane_1", carve(solid(0.115, "plantmembrane"), solid(0.16, "plantcytoplasm"), FRONT("plantmembrane"))))
    join("plant_vacuole_1", blob((1.0, 0.42, 0.72), "vacuole", sides=48, sections=25, square=0.75), at=(0.32, 0.28, -0.03))
    nucleus("plant_nucleus_1", (-1.12, 0.12, 0.6), 0.78)
    rough("plant_rer_1", (-1.12, 0.12, 0.6), -120, -35, 0.78)
    smooth("plant_ser_1", (-1.22, 0.1, -0.42), (0, 0.15, 0), 0.72)
    golgi("plant_golgi_1", (-0.4, 0.05, 0.98), (0, 0.0, 0), 0.68)
    copies("plant_chloroplasts", chloroplast(), [
        ((0.2, 0.05, 0.98), (0, 0.05, 0), 0.92), ((1.05, 0.05, 0.96), (0, 0.18, 0), 0.92), ((1.5, 0.05, 0.12), (0, 1.5, 0), 0.92),
        ((0.95, 0.05, -1.02), (0, -0.05, 0), 0.92), ((-0.4, 0.05, -1.03), (0, 0.06, 0), 0.92)])
    copies("plant_mitochondria", mitochondrion(), [
        ((-1.28, 0.05, -0.95), (0, -0.35, 0), 0.8), ((0.29, 0.05, -1.04), (0, 0.05, 0), 0.75), ((1.5, 0.05, -0.62), (0, 1.35, 0), 0.72)])
    copies("plant_peroxisomes", blob((0.1,) * 3, "peroxisome", sides=18, sections=10), [
        ((1.52, 0.05, 0.62), (0, 0, 0), 0.9), ((-0.86, 0.05, -0.75), (0, 0, 0), 0.8)])
    vesicles("plant_vesicles_1", [(-0.62, 0.02, 0.78), (-0.14, 0.02, 1.16), (-0.24, 0.02, 1.2)])
    lines = []
    for k in range(6):
        z = -1.05 + k * 0.42
        lines.append(tube([(-1.6 + 0.4 * t, 0.68, z + 0.05 * math.sin(t + k)) for t in range(9)], 0.012, "tubule", 5))
    join("plant_cytoskeleton_1", *lines)
    scatter("plant_ribosomes_1", lambda p: abs(p.x) < 1.6 and abs(p.z) < 1.2,
            [((-1.12, 0.12, 0.6), 0.72), ((-1.22, 0.1, -0.42), 0.3), ((0.0, 0.2, 0), 0.85), ((0.65, 0.2, 0), 0.85), ((-0.4, 0, 0.98), 0.25)], 80)


bpy.ops.wm.read_factory_settings(use_empty=True)
animal()
plant()
OUT.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(OUT), export_format="GLB", export_texcoords=False, export_yup=True, export_animations=False)
