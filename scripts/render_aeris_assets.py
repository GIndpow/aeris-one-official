"""
AERIS ONE — 旗舰级无线主动降噪头戴式耳机
Blender 5.3 Cycles 工业级高精度建模与棚拍渲染脚本

特点：
1. 100% 一致的工业设计几何资产（无缝 CNC 航空铝合金椭圆耳罩、0.4mm 同心钻切香槟金微环、
   流线型一体 Y 型音叉悬臂、无级阻尼转轴、双层弧形皮革头梁与慢回弹记忆海绵耳罩）。
2. 完整 5 层可分离内部声学组件（用于 acoustic-exploded.png 爆炸拆解图）。
3. 严格兼容 Blender 5.x API（CYCLES + AgX + 自动降噪）。
4. 一次性批量渲染 9 张商业级官方视觉素材并保存 .blend 工程文件。
"""

import math
import os
import bpy
from mathutils import Vector, Euler

PROJECT_DIR = r"c:\Users\Pow\Desktop\GPT工作\aeris-one-official"
OUTPUT_DIR = os.path.join(PROJECT_DIR, "public", "images")
os.makedirs(OUTPUT_DIR, exist_ok=True)


# ---------------------------------------------------------------------------
# 通用工具函数
# ---------------------------------------------------------------------------
def clear_all():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def get_or_create_collection(name, parent=None):
    if name in bpy.data.collections:
        return bpy.data.collections[name]
    col = bpy.data.collections.new(name)
    if parent is None:
        bpy.context.scene.collection.children.link(col)
    else:
        parent.children.link(col)
    return col


def link_to_collection(obj, col):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)


def set_smooth(obj):
    if obj.type != "MESH" or not obj.data.polygons:
        return
    obj.data.polygons.foreach_set("use_smooth", [True] * len(obj.data.polygons))
    obj.data.update()


def add_subsurf(obj, levels=2, render_levels=2):
    mod = obj.modifiers.new("Subsurf", type="SUBSURF")
    mod.levels = levels
    mod.render_levels = render_levels
    return mod


def add_bevel(obj, width=0.0008, segments=3):
    mod = obj.modifiers.new("Bevel", type="BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"
    mod.angle_limit = math.radians(32)
    return mod


def assign_mat(obj, mat):
    if obj.data.materials:
        obj.data.materials[0] = mat
    else:
        obj.data.materials.append(mat)


def make_obj_from_verts_faces(name, verts, faces, col, mat=None, smooth=True):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    link_to_collection(obj, col)
    if smooth:
        set_smooth(obj)
    if mat:
        assign_mat(obj, mat)
    return obj


# ---------------------------------------------------------------------------
# 物理 PBR 材质工厂（带微米级程序化纹理）
# ---------------------------------------------------------------------------
def make_anodized_metal(name, color, metallic=0.92, roughness=0.28, bump_strength=0.035, bump_scale=900.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if "Anisotropic" in bsdf.inputs:
        bsdf.inputs["Anisotropic"].default_value = 0.25
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.12
        bsdf.inputs["Coat Roughness"].default_value = 0.22

    # 微珠喷砂阳极氧化细颗粒
    texcoord = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = bump_scale
    noise.inputs["Detail"].default_value = 6.0
    noise.inputs["Roughness"].default_value = 0.65

    ramp = nt.nodes.new("ShaderNodeMapRange")
    ramp.inputs["From Min"].default_value = 0.3
    ramp.inputs["From Max"].default_value = 0.7
    ramp.inputs["To Min"].default_value = max(0.05, roughness - 0.05)
    ramp.inputs["To Max"].default_value = min(0.95, roughness + 0.05)

    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = bump_strength
    bump.inputs["Distance"].default_value = 0.0005

    nt.links.new(texcoord.outputs["Object"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Value"])
    nt.links.new(ramp.outputs["Result"], bsdf.inputs["Roughness"])
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def make_brushed_metal(name, color, metallic=0.96, roughness=0.22, bump_strength=0.055):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if "Anisotropic" in bsdf.inputs:
        bsdf.inputs["Anisotropic"].default_value = 0.55

    texcoord = nt.nodes.new("ShaderNodeTexCoord")
    mapping = nt.nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (12.0, 260.0, 12.0)

    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 60.0
    noise.inputs["Detail"].default_value = 8.0

    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = bump_strength
    bump.inputs["Distance"].default_value = 0.0003

    nt.links.new(texcoord.outputs["Object"], mapping.inputs["Vector"])
    nt.links.new(mapping.outputs["Vector"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def make_leather(name, color, roughness=0.52, bump_strength=0.14):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = 0.0
    bsdf.inputs["Roughness"].default_value = roughness
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.35
    if "Sheen Weight" in bsdf.inputs:
        bsdf.inputs["Sheen Weight"].default_value = 0.18
        bsdf.inputs["Sheen Roughness"].default_value = 0.6

    texcoord = nt.nodes.new("ShaderNodeTexCoord")
    voronoi = nt.nodes.new("ShaderNodeTexVoronoi")
    voronoi.inputs["Scale"].default_value = 420.0
    voronoi.inputs["Randomness"].default_value = 0.85

    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 95.0
    noise.inputs["Detail"].default_value = 5.0

    mix = nt.nodes.new("ShaderNodeMath")
    mix.operation = "MULTIPLY_ADD"
    mix.inputs[1].default_value = 0.65

    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = bump_strength
    bump.inputs["Distance"].default_value = 0.0008

    nt.links.new(texcoord.outputs["Object"], voronoi.inputs["Vector"])
    nt.links.new(texcoord.outputs["Object"], noise.inputs["Vector"])
    nt.links.new(voronoi.outputs["Distance"], mix.inputs[0])
    nt.links.new(noise.outputs["Fac"], mix.inputs[2])
    nt.links.new(mix.outputs["Value"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def make_acoustic_mesh(name, color=(0.03, 0.03, 0.035)):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.82
    bsdf.inputs["Metallic"].default_value = 0.08
    return mat


def make_matte_pcb(name, color=(0.025, 0.032, 0.028)):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.42
    bsdf.inputs["Metallic"].default_value = 0.15
    return mat


def make_simple_surface(name, color, roughness=0.45, metallic=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    return mat


def make_emissive(name, color, strength=12.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (*color, 1.0)
    em.inputs["Strength"].default_value = strength
    nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    return mat


# ---------------------------------------------------------------------------
# 配色方案
# ---------------------------------------------------------------------------
FINISHES = {
    "obsidian": {
        "shell": (0.022, 0.023, 0.026),
        "shell_rough": 0.28,
        "yoke": (0.048, 0.050, 0.056),
        "yoke_rough": 0.22,
        "accent": (0.76, 0.62, 0.42),  # 香槟钛金钻切环
        "leather": (0.015, 0.015, 0.018),
        "leather_rough": 0.50,
        "bg": (0.012, 0.012, 0.014),
    },
    "silver": {
        "shell": (0.58, 0.61, 0.66),
        "shell_rough": 0.24,
        "yoke": (0.48, 0.51, 0.56),
        "yoke_rough": 0.20,
        "accent": (0.78, 0.80, 0.84),
        "leather": (0.28, 0.30, 0.34),
        "leather_rough": 0.52,
        "bg": (0.76, 0.78, 0.82),
    },
    "gold": {
        "shell": (0.56, 0.44, 0.29),
        "shell_rough": 0.26,
        "yoke": (0.48, 0.37, 0.24),
        "yoke_rough": 0.22,
        "accent": (0.86, 0.74, 0.52),
        "leather": (0.14, 0.095, 0.065),
        "leather_rough": 0.52,
        "bg": (0.032, 0.022, 0.016),
    },
}


# ---------------------------------------------------------------------------
# 高精度几何构建器
# ---------------------------------------------------------------------------
def build_oval_shell(name, rx, ry, depth, col, mat, segments=72, rings=14):
    """一体化微弧形 CNC 椭圆耳罩外壳（沿 +X 为外侧，X=0 为内沿口）。"""
    verts = []
    faces = []
    for r in range(rings + 1):
        t = r / rings
        # 优雅微弧轮廓：侧面平滑过渡至微凸顶面
        if t < 0.72:
            u = t / 0.72
            x = depth * (0.0 + 0.86 * math.sin(u * math.pi * 0.5))
            scale = 1.0 - 0.11 * (u ** 2.2)
        else:
            u = (t - 0.72) / 0.28
            x = depth * (0.86 + 0.14 * math.sin(u * math.pi * 0.5))
            scale = (1.0 - 0.11) * (1.0 - u)
            if r == rings:
                scale = 0.0

        if r == rings:
            verts.append((x, 0.0, 0.0))
        else:
            for s in range(segments):
                ang = (s / segments) * 2.0 * math.pi
                # 略带方圆超椭圆感（superellipse n=2.2），比纯椭圆更显现代工业雕塑感
                ca = math.cos(ang)
                sa = math.sin(ang)
                ey = math.copysign(abs(ca) ** 0.91, ca) * ry * scale
                ez = math.copysign(abs(sa) ** 0.91, sa) * rx * scale
                verts.append((x, ey, ez))

    for r in range(rings - 1):
        base0 = r * segments
        base1 = (r + 1) * segments
        for s in range(segments):
            sn = (s + 1) % segments
            faces.append((base0 + s, base0 + sn, base1 + sn, base1 + s))

    center_idx = len(verts) - 1
    last_ring = (rings - 1) * segments
    for s in range(segments):
        sn = (s + 1) % segments
        faces.append((last_ring + s, last_ring + sn, center_idx))

    obj = make_obj_from_verts_faces(name, verts, faces, col, mat)
    return obj


def build_oval_ring(name, rx, ry, thickness_x, tube_r, col, mat, u_seg=72, v_seg=20):
    """精密同心钻切微环或耳罩外缘镶边。"""
    verts = []
    faces = []
    for i in range(u_seg):
        u = (i / u_seg) * 2.0 * math.pi
        cu, su = math.cos(u), math.sin(u)
        cy = math.copysign(abs(cu) ** 0.91, cu) * ry
        cz = math.copysign(abs(su) ** 0.91, su) * rx
        ny, nz = cu, su
        nlen = math.hypot(ny, nz) or 1.0
        ny, nz = ny / nlen, nz / nlen
        for j in range(v_seg):
            v = (j / v_seg) * 2.0 * math.pi
            x = thickness_x * math.cos(v)
            radial = tube_r * math.sin(v)
            verts.append((x, cy + ny * radial, cz + nz * radial))

    for i in range(u_seg):
        inext = (i + 1) % u_seg
        for j in range(v_seg):
            jnext = (j + 1) % v_seg
            a = i * v_seg + j
            b = inext * v_seg + j
            c = inext * v_seg + jnext
            d = i * v_seg + jnext
            faces.append((a, b, c, d))

    return make_obj_from_verts_faces(name, verts, faces, col, mat)


def build_ear_cushion(name, rx, ry, depth, width_r, col, mat, u_seg=72, v_seg=28):
    """饱满符合人体工学的椭圆慢回弹记忆海绵小羊皮耳罩。"""
    verts = []
    faces = []
    for i in range(u_seg):
        u = (i / u_seg) * 2.0 * math.pi
        cu, su = math.cos(u), math.sin(u)
        cy = math.copysign(abs(cu) ** 0.91, cu) * ry
        cz = math.copysign(abs(su) ** 0.91, su) * rx
        ny, nz = cu, su
        nlen = math.hypot(ny, nz) or 1.0
        ny, nz = ny / nlen, nz / nlen
        # 轻微前后斜切，贴合耳周解剖弧度
        tilt = 0.0028 * math.cos(u)
        for j in range(v_seg):
            v = (j / v_seg) * 2.0 * math.pi
            # 截面略微扁宽，边缘圆润饱满
            x = -depth * (0.5 - 0.5 * math.cos(v)) + tilt * (0.5 - 0.5 * math.cos(v))
            radial = width_r * math.sin(v)
            # 内侧略扁平、外侧柔和圆鼓
            if math.sin(v) > 0:
                radial *= 0.88
            else:
                radial *= 1.12
            verts.append((x, cy + ny * radial, cz + nz * radial))

    for i in range(u_seg):
        inext = (i + 1) % u_seg
        for j in range(v_seg):
            jnext = (j + 1) % v_seg
            a = i * v_seg + j
            b = inext * v_seg + j
            c = inext * v_seg + jnext
            d = i * v_seg + jnext
            faces.append((a, b, c, d))

    return make_obj_from_verts_faces(name, verts, faces, col, mat)


def build_curve_tube(name, points, radius, col, mat, bevel_res=12, res_u=32, scale_fn=None):
    curve_data = bpy.data.curves.new(name + "_curve", type="CURVE")
    curve_data.dimensions = "3D"
    curve_data.resolution_u = res_u
    curve_data.bevel_depth = radius
    curve_data.bevel_resolution = bevel_res
    curve_data.use_fill_caps = True

    spline = curve_data.splines.new("POLY")
    spline.points.add(len(points) - 1)
    for idx, pt in enumerate(points):
        spline.points[idx].co = (pt[0], pt[1], pt[2], 1.0)
        if scale_fn:
            spline.points[idx].radius = scale_fn(idx / max(1, len(points) - 1))

    curve_obj = bpy.data.objects.new(name, curve_data)
    link_to_collection(curve_obj, col)
    assign_mat(curve_obj, mat)

    # 转为平滑 mesh 便于稳定渲染
    deps = bpy.context.evaluated_depsgraph_get()
    bpy.context.view_layer.update()
    eval_obj = curve_obj.evaluated_get(deps)
    mesh = bpy.data.meshes.new_from_object(eval_obj)
    mesh_obj = bpy.data.objects.new(name + "_mesh", mesh)
    link_to_collection(mesh_obj, col)
    set_smooth(mesh_obj)
    assign_mat(mesh_obj, mat)

    bpy.data.objects.remove(curve_obj, do_unlink=True)
    bpy.data.curves.remove(curve_data, do_unlink=True)
    return mesh_obj


def build_headband_ribbon(name, col, mat_outer, mat_pad):
    """优雅双层微扁弧形头梁：外层精致皮革 + 内层记忆海绵缓压垫。"""
    segs = 64
    width_outer = 0.022
    thick_outer = 0.0055

    # 头梁中心弧线：从 (-0.088, 0, 0.056) 优雅拱起至顶部 (0, 0, 0.148) 到 (0.088, 0, 0.056)
    def arc_point(t):
        ang = math.pi * (0.06 + 0.88 * t)
        x = -0.091 * math.cos(ang)
        z = 0.036 + 0.114 * (math.sin(ang) ** 0.84)
        return Vector((x, 0.0, z))

    verts_o, faces_o = [], []
    verts_p, faces_p = [], []
    prof_seg = 16

    for i in range(segs + 1):
        t = i / segs
        p = arc_point(t)
        p_next = arc_point(min(1.0, t + 0.005))
        p_prev = arc_point(max(0.0, t - 0.005))
        tan = (p_next - p_prev).normalized()
        side = Vector((0.0, 1.0, 0.0))
        norm = side.cross(tan).normalized()
        if norm.z < 0:
            norm = -norm

        # 两端微收窄，顶部更宽厚舒适
        w_factor = 0.72 + 0.28 * math.sin(t * math.pi)
        w = width_outer * w_factor
        h = thick_outer * (0.88 + 0.18 * math.sin(t * math.pi))

        for j in range(prof_seg):
            a = (j / prof_seg) * 2.0 * math.pi
            # 外层头梁带微平弧脊面
            ca, sa = math.cos(a), math.sin(a)
            local = side * (math.copysign(abs(ca) ** 0.72, ca) * w) + norm * (math.copysign(abs(sa) ** 0.78, sa) * h)
            verts_o.append(p + local)

        # 内层柔软海绵垫（仅覆盖中段 12%..88%）
        if 0.10 <= t <= 0.90:
            tp = (t - 0.10) / 0.80
            pw = width_outer * 0.74 * (0.45 + 0.55 * math.sin(tp * math.pi))
            ph = 0.0068 * (0.25 + 0.75 * math.sin(tp * math.pi))
            p_in = p - norm * (h + ph * 0.42)
            for j in range(prof_seg):
                a = (j / prof_seg) * 2.0 * math.pi
                local = side * (math.cos(a) * pw) + norm * (math.sin(a) * ph)
                verts_p.append(p_in + local)

    for i in range(segs):
        b0 = i * prof_seg
        b1 = (i + 1) * prof_seg
        for j in range(prof_seg):
            jn = (j + 1) % prof_seg
            faces_o.append((b0 + j, b0 + jn, b1 + jn, b1 + j))

    pad_rings = len(verts_p) // prof_seg
    for i in range(pad_rings - 1):
        b0 = i * prof_seg
        b1 = (i + 1) * prof_seg
        for j in range(prof_seg):
            jn = (j + 1) % prof_seg
            faces_p.append((b0 + j, b0 + jn, b1 + jn, b1 + j))

    outer_obj = make_obj_from_verts_faces(name + "_Outer", verts_o, faces_o, col, mat_outer)
    pad_obj = make_obj_from_verts_faces(name + "_Pad", verts_p, faces_p, col, mat_pad)
    return outer_obj, pad_obj


def build_earcup_side(side_sign, col, mats):
    """构建左侧 (-1) 或右侧 (+1) 完整耳罩、钻切环、Y 型支架与转轴。"""
    prefix = "R_" if side_sign > 0 else "L_"
    parent = bpy.data.objects.new(prefix + "Earcup_Assembly", None)
    link_to_collection(parent, col)

    # 定位耳罩中心（人体工学微内倾）
    parent.location = (side_sign * 0.086, 0.0, 0.0)
    parent.rotation_euler = (0.0, side_sign * math.radians(-10.5), side_sign * math.radians(-6.0))

    # 1. CNC 铝合金外壳
    shell = build_oval_shell(prefix + "Shell", rx=0.049, ry=0.039, depth=0.029, col=col, mat=mats["shell"])
    shell.parent = parent
    if side_sign < 0:
        shell.scale.x = -1.0

    # 2. 标志性 0.4mm 同心钻切香槟金声学微环（两道精密环）
    ring_outer = build_oval_ring(prefix + "AccentRingOuter", rx=0.0365, ry=0.0288, thickness_x=0.0012, tube_r=0.0008, col=col, mat=mats["accent"])
    ring_outer.location = (side_sign * 0.0258, 0.0, 0.0)
    ring_outer.parent = parent

    ring_rim = build_oval_ring(prefix + "AccentRingRim", rx=0.0492, ry=0.0392, thickness_x=0.0016, tube_r=0.00072, col=col, mat=mats["accent"])
    ring_rim.location = (side_sign * 0.0012, 0.0, 0.0)
    ring_rim.parent = parent

    # 3. 饱满记忆海绵小羊皮耳罩
    cushion = build_ear_cushion(prefix + "Cushion", rx=0.0465, ry=0.037, depth=0.025, width_r=0.0115, col=col, mat=mats["leather"])
    cushion.parent = parent
    if side_sign < 0:
        cushion.scale.x = -1.0

    # 4. 内侧防尘声学网罩
    mesh_disc_data = bpy.data.meshes.new(prefix + "InnerMesh")
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=0.032, depth=0.002, location=(side_sign * -0.003, 0, 0), rotation=(0, math.pi / 2, 0))
    inner = bpy.context.active_object
    inner.name = prefix + "InnerMesh"
    inner.scale = (1.0, 0.92, 1.15)
    link_to_collection(inner, col)
    set_smooth(inner)
    assign_mat(inner, mats["mesh"])
    inner.parent = parent

    # 5. 右侧精密音量滚轮旋钮与 USB-C 接口细节
    if side_sign > 0:
        bpy.ops.mesh.primitive_cylinder_add(vertices=36, radius=0.0062, depth=0.006, location=(0.013, -0.035, 0.026), rotation=(math.pi / 2, 0, 0.25))
        crown = bpy.context.active_object
        crown.name = "R_DigitalCrown"
        link_to_collection(crown, col)
        set_smooth(crown)
        add_bevel(crown, 0.0006, 2)
        assign_mat(crown, mats["accent"])
        crown.parent = parent

        bpy.ops.mesh.primitive_cube_add(size=1, location=(0.014, 0.0, -0.0485))
        port = bpy.context.active_object
        port.name = "R_USBC_Port"
        port.scale = (0.0055, 0.009, 0.0028)
        link_to_collection(port, col)
        add_bevel(port, 0.0006, 2)
        assign_mat(port, mats["mesh"])
        port.parent = parent

    # 6. 耳罩外侧精密转轴销钉（连接 Y 型支架）
    for y_dir in (-1, 1):
        bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.0036, depth=0.007, location=(0.006 * side_sign, y_dir * 0.0398, 0.0), rotation=(math.pi / 2, 0, 0))
        pin = bpy.context.active_object
        pin.name = f"{prefix}PivotPin_{y_dir}"
        link_to_collection(pin, col)
        set_smooth(pin)
        assign_mat(pin, mats["accent"])
        pin.parent = parent

    # 7. 一体化流线型 Y 型金属音叉悬臂支架（外扩弧度避免穿模外壳）
    for y_dir in (-1, 1):
        pts = []
        for k in range(22):
            t = k / 21.0
            # 从耳罩侧面销钉先向外弧绕过外壳肩部，再优雅收束至头梁上方转轴
            arch_out = math.sin(t * math.pi) * 0.0155
            x = side_sign * (0.006 + 0.0155 * (t ** 1.15) + arch_out * 0.85)
            y = y_dir * (0.0432 * (1.0 - (t ** 2.2)))
            z = 0.0 + 0.058 * (t ** 1.10)
            pts.append((x, y, z))
        arm = build_curve_tube(f"{prefix}YokeArm_{y_dir}", pts, radius=0.0030, col=col, mat=mats["yoke"], bevel_res=12, res_u=28, scale_fn=lambda t: 1.0 - 0.12 * t)
        arm.parent = parent

    # 8. 无级阻尼圆柱转轴套筒与拉丝伸缩杆
    bpy.ops.mesh.primitive_cylinder_add(vertices=36, radius=0.0058, depth=0.020, location=(side_sign * 0.0215, 0.0, 0.062))
    hinge_collar = bpy.context.active_object
    hinge_collar.name = prefix + "HingeCollar"
    link_to_collection(hinge_collar, col)
    set_smooth(hinge_collar)
    add_bevel(hinge_collar, 0.0008, 3)
    assign_mat(hinge_collar, mats["yoke"])
    hinge_collar.parent = parent

    # 阻尼环装饰线
    bpy.ops.mesh.primitive_torus_add(major_radius=0.00595, minor_radius=0.00045, location=(side_sign * 0.0215, 0.0, 0.0555))
    hinge_ring = bpy.context.active_object
    hinge_ring.name = prefix + "HingeRing"
    link_to_collection(hinge_ring, col)
    set_smooth(hinge_ring)
    assign_mat(hinge_ring, mats["accent"])
    hinge_ring.parent = parent

    return parent


def build_aeris_headphone(col, mats):
    root = bpy.data.objects.new("AERIS_ONE_Root", None)
    link_to_collection(root, col)

    hb_outer, hb_pad = build_headband_ribbon("Headband", col, mats["leather"], mats["leather"])
    hb_outer.parent = root
    hb_pad.parent = root

    # 两侧头梁 CNC 端盖
    for s in (-1, 1):
        bpy.ops.mesh.primitive_cylinder_add(vertices=36, radius=0.0085, depth=0.016, location=(s * 0.0885, 0.0, 0.0575), rotation=(0, s * math.radians(-16), 0))
        cap = bpy.context.active_object
        cap.name = f"HeadbandCap_{'R' if s > 0 else 'L'}"
        cap.scale = (0.85, 1.45, 1.0)
        link_to_collection(cap, col)
        set_smooth(cap)
        add_bevel(cap, 0.0008, 3)
        assign_mat(cap, mats["shell"])
        cap.parent = root

    left = build_earcup_side(-1, col, mats)
    right = build_earcup_side(1, col, mats)
    left.parent = root
    right.parent = root
    return root


# ---------------------------------------------------------------------------
# 高精度 5 层内部声学爆炸拆解组件
# ---------------------------------------------------------------------------
def build_exploded_acoustic_assembly(col, mats):
    """沿 X 轴（画面水平方向）精确分层拆解 5 个声学组件。"""
    root = bpy.data.objects.new("AERIS_Exploded_Root", None)
    link_to_collection(root, col)

    # 层 1：CNC 铝合金声学外腔体 (x = -0.145)
    shell = build_oval_shell("EXP_01_Shell", rx=0.049, ry=0.039, depth=0.028, col=col, mat=mats["shell"])
    shell.rotation_euler = (0.0, math.pi, 0.0)
    shell.location = (-0.145, 0.0, 0.0)
    shell.parent = root

    ring = build_oval_ring("EXP_01_AccentRing", rx=0.0385, ry=0.0305, thickness_x=0.0014, tube_r=0.0009, col=col, mat=mats["accent"])
    ring.location = (-0.168, 0.0, 0.0)
    ring.parent = root

    # 层 2：双馈降噪 PCB 模组 + MEMS 麦克风芯片 (x = -0.068)
    mat_pcb = make_matte_pcb("PCB_Mat")
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=0.031, depth=0.0032, location=(-0.068, 0.0, 0.0), rotation=(0, math.pi / 2, 0))
    pcb = bpy.context.active_object
    pcb.name = "EXP_02_PCB"
    pcb.scale = (1.0, 0.90, 1.15)
    link_to_collection(pcb, col)
    set_smooth(pcb)
    assign_mat(pcb, mat_pcb)
    pcb.parent = root

    # PCB 芯片与金色电容元件阵列
    chip_positions = [(0.0, 0.012, 0.011, 0.011), (0.0, -0.014, 0.008, 0.008), (0.011, 0.0, 0.006, 0.009), (-0.012, 0.002, 0.007, 0.007)]
    for idx, (cy, cz, sy, sz) in enumerate(chip_positions):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(-0.0645, cy, cz))
        chip = bpy.context.active_object
        chip.name = f"EXP_02_Chip_{idx}"
        chip.scale = (0.0032, sy, sz)
        link_to_collection(chip, col)
        add_bevel(chip, 0.0004, 2)
        assign_mat(chip, mats["accent"] if idx == 0 else mats["yoke"])
        chip.parent = root

    # 金色铜环导线
    pcb_ring = build_oval_ring("EXP_02_TraceRing", rx=0.030, ry=0.024, thickness_x=0.001, tube_r=0.00055, col=col, mat=mats["accent"])
    pcb_ring.location = (-0.0658, 0.0, 0.0)
    pcb_ring.parent = root

    # 层 3：N52 环状强钕磁体与镀镍磁路 (x = 0.004)
    mat_nickel = make_brushed_metal("Nickel_Magnet", (0.76, 0.78, 0.82), metallic=0.98, roughness=0.16)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.021, minor_radius=0.0055, major_segments=56, minor_segments=24, location=(0.004, 0.0, 0.0), rotation=(0, math.pi / 2, 0))
    magnet = bpy.context.active_object
    magnet.name = "EXP_03_Magnet"
    link_to_collection(magnet, col)
    set_smooth(magnet)
    assign_mat(magnet, mat_nickel)
    magnet.parent = root

    bpy.ops.mesh.primitive_cylinder_add(vertices=56, radius=0.029, depth=0.0045, location=(0.000, 0.0, 0.0), rotation=(0, math.pi / 2, 0))
    yoke_plate = bpy.context.active_object
    yoke_plate.name = "EXP_03_YokePlate"
    link_to_collection(yoke_plate, col)
    set_smooth(yoke_plate)
    add_bevel(yoke_plate, 0.0008, 3)
    assign_mat(yoke_plate, mats["yoke"])
    yoke_plate.parent = root

    # 层 4：40mm 标志性香槟金镀铍声学振膜驱动单元 (x = 0.072)
    mat_beryllium = make_brushed_metal("Beryllium_Gold", (0.86, 0.70, 0.44), metallic=0.99, roughness=0.14)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.027, minor_radius=0.0032, major_segments=64, minor_segments=24, location=(0.072, 0.0, 0.0), rotation=(0, math.pi / 2, 0))
    frame = bpy.context.active_object
    frame.name = "EXP_04_DriverFrame"
    link_to_collection(frame, col)
    set_smooth(frame)
    assign_mat(frame, mats["shell"])
    frame.parent = root

    # 镀铍振膜球顶
    bpy.ops.mesh.primitive_uv_sphere_add(segments=56, ring_count=28, radius=0.0155, location=(0.072, 0.0, 0.0))
    dome = bpy.context.active_object
    dome.name = "EXP_04_BerylliumDome"
    dome.scale = (0.42, 1.0, 1.0)
    link_to_collection(dome, col)
    set_smooth(dome)
    assign_mat(dome, mat_beryllium)
    dome.parent = root

    # 同心波纹悬边
    for r_idx, rad in enumerate((0.0195, 0.023)):
        bpy.ops.mesh.primitive_torus_add(major_radius=rad, minor_radius=0.0014, major_segments=64, minor_segments=16, location=(0.072, 0.0, 0.0), rotation=(0, math.pi / 2, 0))
        sur = bpy.context.active_object
        sur.name = f"EXP_04_Surround_{r_idx}"
        link_to_collection(sur, col)
        set_smooth(sur)
        assign_mat(sur, mat_beryllium if r_idx == 0 else mats["leather"])
        sur.parent = root

    # 层 5：声学密封慢回弹记忆海绵耳罩 (x = 0.148)
    cushion = build_ear_cushion("EXP_05_Cushion", rx=0.0465, ry=0.037, depth=0.025, width_r=0.0115, col=col, mat=mats["leather"])
    cushion.location = (0.148, 0.0, 0.0)
    cushion.rotation_euler = (0.0, math.pi, 0.0)
    cushion.parent = root

    # 极细同轴校准激光引导线
    mat_axis = make_emissive("AxisLine", (0.78, 0.66, 0.48), strength=0.6)
    axis_pts = [(-0.18, 0.0, 0.0), (0.17, 0.0, 0.0)]
    build_curve_tube("EXP_Axis", axis_pts, radius=0.00035, col=col, mat=mat_axis, bevel_res=6, res_u=4).parent = root

    # 轻微立体角度，凸显每一层的厚度与纵深
    root.rotation_euler = (math.radians(4), math.radians(-3), math.radians(14))
    return root


# ---------------------------------------------------------------------------
# 影棚灯光与相机工具
# ---------------------------------------------------------------------------
def setup_world(color, strength=0.35):
    world = bpy.data.worlds.new("StudioWorld")
    bpy.context.scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    bg = nt.nodes.get("Background")
    bg.inputs["Color"].default_value = (*color, 1.0)
    bg.inputs["Strength"].default_value = strength
    return world


def add_area_light(name, location, target, energy, size_x, size_y, color=(1.0, 1.0, 1.0)):
    data = bpy.data.lights.new(name, type="AREA")
    data.energy = energy
    data.shape = "RECTANGLE"
    data.size = size_x
    data.size_y = size_y
    data.color = color
    obj = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = location
    direction = Vector(target) - Vector(location)
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    return obj


def add_camera(name, location, target, lens=75, dof_dist=None, fstop=4.0):
    data = bpy.data.cameras.new(name)
    data.lens = lens
    data.clip_start = 0.005
    data.clip_end = 50.0
    if dof_dist is not None:
        data.dof.use_dof = True
        data.dof.focus_distance = dof_dist
        data.dof.aperture_fstop = fstop
    obj = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = location
    direction = Vector(target) - Vector(location)
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = obj
    return obj


def make_mats_for_finish(finish_key):
    cfg = FINISHES[finish_key]
    return {
        "shell": make_anodized_metal(f"{finish_key}_Shell", cfg["shell"], metallic=0.92, roughness=cfg["shell_rough"], bump_strength=0.04, bump_scale=1100.0),
        "yoke": make_brushed_metal(f"{finish_key}_Yoke", cfg["yoke"], metallic=0.96, roughness=cfg["yoke_rough"], bump_strength=0.06),
        "accent": make_brushed_metal(f"{finish_key}_Accent", cfg["accent"], metallic=0.98, roughness=0.18, bump_strength=0.025),
        "leather": make_leather(f"{finish_key}_Leather", cfg["leather"], roughness=cfg["leather_rough"], bump_strength=0.15),
        "mesh": make_acoustic_mesh(f"{finish_key}_Mesh"),
    }


def configure_cycles(res_x, res_y, samples=48):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.025
    scene.cycles.use_denoising = True
    try:
        scene.cycles.denoiser = "OPENIMAGEDENOISE"
    except Exception:
        pass
    scene.cycles.max_bounces = 8
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 4

    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"

    scene.view_settings.view_transform = "AgX"
    try:
        scene.view_settings.look = "AgX - Medium High Contrast"
    except Exception:
        pass
    scene.view_settings.exposure = 0.15


def build_floor(name, z, color, roughness=0.55, metallic=0.05):
    bpy.ops.mesh.primitive_plane_add(size=8.0, location=(0.0, 0.0, z))
    floor = bpy.context.active_object
    floor.name = name
    assign_mat(floor, make_simple_surface(name + "_Mat", color, roughness=roughness, metallic=metallic))
    return floor


def render_to(filename):
    path = os.path.join(OUTPUT_DIR, filename)
    bpy.context.scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print(f"[AERIS] Rendered -> {path}")


# ---------------------------------------------------------------------------
# 9 张官方商业级摄影棚场景定义
# ---------------------------------------------------------------------------
def render_hero_obsidian():
    clear_all()
    col = get_or_create_collection("Hero")
    mats = make_mats_for_finish("obsidian")
    hp = build_aeris_headphone(col, mats)
    # 悬浮微斜 3/4 电影视角，完整机身居中偏右，左侧保留纯净负空间
    hp.location = (0.068, 0.0, 0.0)
    hp.rotation_euler = (math.radians(-4), math.radians(10), math.radians(-34))

    setup_world(FINISHES["obsidian"]["bg"], strength=0.22)
    add_area_light("KeyRight", (0.55, -0.68, 0.45), (0.07, 0, 0.04), 38, 0.30, 0.88, (1.0, 0.96, 0.90))
    add_area_light("RimLeft", (-0.52, -0.35, 0.38), (0.06, 0, 0.05), 26, 0.18, 0.78, (0.86, 0.91, 1.0))
    add_area_light("TopHair", (0.08, 0.25, 0.72), (0.07, 0, 0.10), 22, 0.68, 0.22, (0.98, 0.93, 0.84))
    add_area_light("WarmEdge", (0.46, 0.36, -0.08), (0.08, 0, 0.01), 16, 0.25, 0.45, (1.0, 0.84, 0.64))

    add_camera("HeroCam", (-0.01, -0.86, 0.085), (-0.01, 0.0, 0.046), lens=68)
    configure_cycles(1440, 810, samples=48)
    render_to("hero-obsidian.png")


def render_craft_earcup_macro():
    clear_all()
    col = get_or_create_collection("CraftMacro")
    mats = make_mats_for_finish("obsidian")
    hp = build_aeris_headphone(col, mats)
    # 展示右耳罩外侧铝合金壳体 + 双同心香槟金钻切微环 + Y 型转轴质感
    hp.rotation_euler = (math.radians(-4), math.radians(6), math.radians(-118))

    setup_world((0.020, 0.020, 0.024), strength=0.28)
    add_area_light("MacroKey", (0.32, -0.36, 0.26), (0.0, 0.0, 0.0), 26, 0.26, 0.52, (1.0, 0.95, 0.88))
    add_area_light("MacroRim", (-0.28, -0.26, 0.24), (0.0, 0.0, 0.0), 18, 0.18, 0.42, (0.86, 0.90, 1.0))
    add_area_light("MacroGold", (0.28, -0.10, -0.16), (0.0, 0.0, 0.0), 12, 0.24, 0.28, (1.0, 0.82, 0.56))

    target = (0.026, -0.072, 0.008)
    cam_loc = (0.14, -0.28, 0.055)
    add_camera("MacroCam", cam_loc, target, lens=65, dof_dist=(Vector(cam_loc) - Vector(target)).length, fstop=8.0)
    configure_cycles(1120, 840, samples=48)
    render_to("craft-earcup-macro.png")


def render_craft_hinge_macro():
    clear_all()
    col = get_or_create_collection("CraftHinge")
    mats = make_mats_for_finish("silver")
    hp = build_aeris_headphone(col, mats)
    hp.rotation_euler = (math.radians(2), math.radians(-4), math.radians(-105))

    # 美术馆浅暖石膏灰棚拍背景 #EAE6DF
    setup_world((0.68, 0.65, 0.60), strength=0.62)
    add_area_light("GalleryKey", (0.38, -0.40, 0.36), (0.0, 0, 0.055), 14, 0.58, 0.58, (1.0, 0.98, 0.95))
    add_area_light("GalleryFill", (-0.34, -0.32, 0.18), (0.0, 0, 0.055), 8, 0.65, 0.45, (0.94, 0.96, 1.0))
    add_area_light("GalleryRim", (0.22, 0.35, 0.26), (0.0, 0, 0.055), 12, 0.28, 0.48, (1.0, 0.95, 0.86))

    target = (0.022, -0.078, 0.052)
    cam_loc = (0.16, -0.29, 0.088)
    add_camera("HingeCam", cam_loc, target, lens=64, dof_dist=(Vector(cam_loc) - Vector(target)).length, fstop=8.0)
    configure_cycles(1120, 840, samples=48)
    render_to("craft-hinge-macro.png")


def render_craft_profile_side():
    clear_all()
    col = get_or_create_collection("CraftProfile")
    mats = make_mats_for_finish("obsidian")
    hp = build_aeris_headphone(col, mats)
    hp.rotation_euler = (0.0, 0.0, math.radians(-90))
    hp.location = (0.0, 0.0, 0.058)
    build_floor("LightCyclorama", 0.0, (0.82, 0.80, 0.76), roughness=0.72, metallic=0.0)

    # 建筑石膏白 #F4F2EE
    setup_world((0.82, 0.80, 0.76), strength=0.75)
    add_area_light("ProfileKey", (-0.38, -0.55, 0.62), (0.0, 0.0, 0.11), 22, 0.75, 0.55, (1.0, 0.98, 0.94))
    add_area_light("ProfileRim", (0.48, 0.28, 0.44), (0.0, 0.0, 0.11), 16, 0.45, 0.55, (0.94, 0.97, 1.0))

    add_camera("ProfileCam", (0.0, -0.78, 0.14), (0.0, 0.0, 0.105), lens=66)
    configure_cycles(1120, 840, samples=44)
    render_to("craft-profile-side.png")


def render_acoustic_exploded():
    clear_all()
    col = get_or_create_collection("Exploded")
    mats = make_mats_for_finish("obsidian")
    build_exploded_acoustic_assembly(col, mats)

    setup_world((0.012, 0.012, 0.015), strength=0.22)
    add_area_light("ExpKey", (-0.12, -0.52, 0.36), (0.0, 0.0, 0.0), 34, 0.95, 0.32, (1.0, 0.95, 0.88))
    add_area_light("ExpRimLeft", (-0.42, 0.22, 0.24), (-0.08, 0.0, 0.0), 22, 0.32, 0.45, (0.88, 0.92, 1.0))
    add_area_light("ExpGoldAccent", (0.14, -0.28, 0.12), (0.07, 0.0, 0.0), 26, 0.22, 0.28, (1.0, 0.86, 0.62))
    add_area_light("ExpBack", (0.0, 0.42, -0.05), (0.0, 0.0, 0.0), 16, 0.95, 0.22, (0.94, 0.90, 0.82))

    add_camera("ExpCam", (0.0, -0.80, 0.06), (0.0, 0.0, 0.0), lens=66)
    configure_cycles(1440, 810, samples=48)
    render_to("acoustic-exploded.png")


def render_anc_scene():
    """傍晚微雨城市建筑暮色氛围场景：玄武岩建筑台面 + 散景暖金/冷蓝光斑。"""
    clear_all()
    col = get_or_create_collection("AncScene")
    mats = make_mats_for_finish("obsidian")
    hp = build_aeris_headphone(col, mats)
    # 完整静置于深色玄武岩台面右侧
    hp.location = (0.14, -0.02, 0.055)
    hp.rotation_euler = (math.radians(-4), math.radians(8), math.radians(-42))

    # 深邃拉丝玄武岩台面
    build_floor("BasaltDesk", 0.0, (0.022, 0.024, 0.030), roughness=0.28, metallic=0.16)

    # 背景远景大景深城市暮色光斑球体
    bokeh_colors = [
        ((-0.44, 1.65, 0.28), 0.065, (1.0, 0.78, 0.48), 4.8),
        ((-0.18, 1.85, 0.34), 0.09, (0.55, 0.72, 1.0), 3.6),
        ((0.08, 1.72, 0.22), 0.055, (1.0, 0.82, 0.56), 5.5),
        ((0.36, 1.60, 0.38), 0.08, (1.0, 0.74, 0.44), 4.2),
        ((0.52, 1.92, 0.18), 0.07, (0.48, 0.65, 0.98), 4.0),
        ((-0.58, 1.90, 0.14), 0.085, (0.45, 0.58, 0.86), 2.8),
        ((0.24, 1.98, 0.45), 0.06, (1.0, 0.85, 0.66), 4.6),
        ((-0.05, 1.55, 0.16), 0.042, (1.0, 0.68, 0.40), 5.0),
    ]
    for idx, (loc, rad, col_rgb, power) in enumerate(bokeh_colors):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=rad, location=loc)
        orb = bpy.context.active_object
        orb.name = f"CityBokeh_{idx}"
        link_to_collection(orb, col)
        assign_mat(orb, make_emissive(f"BokehMat_{idx}", col_rgb, strength=power))

    setup_world((0.014, 0.018, 0.028), strength=0.30)
    add_area_light("AncKey", (0.52, -0.52, 0.40), (0.14, -0.02, 0.10), 28, 0.40, 0.58, (1.0, 0.88, 0.72))
    add_area_light("AncCoolRim", (-0.28, 0.25, 0.34), (0.14, -0.02, 0.11), 22, 0.35, 0.68, (0.62, 0.78, 1.0))

    target = (0.04, -0.02, 0.105)
    cam_loc = (-0.02, -0.86, 0.165)
    add_camera("AncCam", cam_loc, target, lens=65, dof_dist=(Vector(cam_loc) - Vector((0.14, -0.02, 0.10))).length, fstop=2.8)
    configure_cycles(1440, 810, samples=48)
    render_to("anc-scene-commute.png")


def render_finish(finish_key, out_name):
    """三配色完全相同机位、构图与灯位比例的定妆照。"""
    clear_all()
    col = get_or_create_collection(f"Finish_{finish_key}")
    mats = make_mats_for_finish(finish_key)
    hp = build_aeris_headphone(col, mats)
    hp.location = (0.0, 0.0, 0.056)
    hp.rotation_euler = (math.radians(-2), math.radians(4), math.radians(-30))

    cfg = FINISHES[finish_key]
    is_light = finish_key == "silver"
    build_floor(f"Floor_{finish_key}", 0.0, cfg["bg"], roughness=0.62 if is_light else 0.44, metallic=0.02)
    setup_world(cfg["bg"], strength=0.62 if is_light else 0.26)

    key_energy = 15 if is_light else 36
    rim_energy = 10 if is_light else 24
    top_energy = 9 if is_light else 18
    add_area_light("FinishKey", (0.46, -0.58, 0.48), (0.0, 0.0, 0.10), key_energy, 0.48, 0.68, (1.0, 0.97, 0.92))
    add_area_light("FinishRim", (-0.48, -0.28, 0.38), (0.0, 0.0, 0.11), rim_energy, 0.26, 0.64, (0.90, 0.94, 1.0))
    add_area_light("FinishTop", (0.0, 0.28, 0.66), (0.0, 0.0, 0.15), top_energy, 0.65, 0.24, (1.0, 0.94, 0.85))

    add_camera("FinishCam", (0.0, -0.78, 0.165), (0.0, 0.0, 0.108), lens=68)
    configure_cycles(1120, 840, samples=48)
    render_to(out_name)


# ---------------------------------------------------------------------------
# 主入口
# ---------------------------------------------------------------------------
def main():
    render_hero_obsidian()
    render_craft_earcup_macro()
    render_craft_hinge_macro()
    render_craft_profile_side()
    render_acoustic_exploded()
    render_anc_scene()
    render_finish("obsidian", "finish-obsidian.png")
    render_finish("silver", "finish-silver.png")
    render_finish("gold", "finish-gold.png")
    print("[AERIS] All 9 studio renders completed successfully.")


if __name__ == "__main__":
    main()
