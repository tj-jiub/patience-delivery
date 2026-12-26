"""MakeHuman(MPFB, CC0)로 사람 12명을 만들어 public/models/*.glb 와 물 수 있는 자리(humans.json)를 뽑는다.
실행: blender -b -P blender/humans.py -- [이름...]  (재료는 mosquito/blender/.cache/mh)   좌표: 게임은 Y가 위, 정면은 +Z."""
import bpy, bmesh, json, sys, os
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree
ROOT = Path(__file__).resolve().parent.parent; MH = ROOT.parent / "mosquito/blender/.cache/mh"; OUT = ROOT / "public/models"; TMP = ROOT / "assets/tmp"
TMP.mkdir(parents=True, exist_ok=True); OUT.mkdir(parents=True, exist_ok=True)
import addon_utils; addon_utils.enable("bl_ext.blender_org.mpfb")
from bl_ext.blender_org.mpfb.services.humanservice import HumanService as H
from bl_ext.blender_org.mpfb.services.targetservice import TargetService as T
from bl_ext.blender_org.mpfb.services.locationservice import LocationService
UNITS = Path(LocationService.get_mpfb_data("targets")) / "expression/units/asian"
P = {  # 성별 나이 근육 체중 키 | 피부 머리 옷 신발 | 옷 색, 삼각형 비율
 "man201": dict(m=(1, .62, .42, .86, .52), skin="middleage_asian_male", hair="short02", wear="tank", face=1, dec=1, brow="eyebrow010", extra=[("stomach/stomach-pregnant-incr", .55), ("eyes/l-eye-bag-incr", .9), ("eyes/r-eye-bag-incr", .9), ("head/head-fat-incr", .35), ("head/head-square", .5), ("torso/torso-muscle-pectoral-decr", 1), ("mouth/mouth-upperlip-volume-decr", .9), ("mouth/mouth-lowerlip-volume-decr", .8), ("chin/chin-prominent-incr", .4)]),
 "drunk": dict(m=(1, .7, .35, .72, .45), skin="old_asian_male", hair="short04", clothes=["male_elegantsuit01"], shoes="shoes01", dec=.4),
 "jogger": dict(m=(0, .5, .65, .42, .55), skin="young_asian_female", hair="ponytail01", clothes=["female_sportsuit01"], shoes="shoes05", dec=.4),
 "granny": dict(m=(0, .97, .25, .7, .3), skin="old_asian_female", hair="bob01", clothes=["female_elegantsuit01"], shoes="shoes02", dec=.4),
 "youth": dict(m=(1, .47, .5, .45, .6), skin="young_asian_male", hair="short01", clothes=["male_casualsuit06"], shoes="shoes04", dec=.4),
 "worker": dict(m=(1, .6, .6, .6, .5), skin="middleage_asian_male", hair="short04", clothes=["male_worksuit01"], shoes="shoes06", dec=.4),
 "rider": dict(m=(1, .5, .62, .5, .56), skin="young_asian_male", hair="short03", clothes=["male_casualsuit03"], shoes="shoes04", dec=.4),
 "boss": dict(m=(1, .62, .85, .8, .68), skin="middleage_asian_male", hair="short02", clothes=["male_elegantsuit01"], shoes="shoes01", dec=.4, brow="eyebrow010"),
 "perm": dict(m=(0, .68, .45, .78, .36), skin="middleage_asian_female", hair="afro01", clothes=["female_casualsuit01"], shoes="shoes02", dec=.4),
 "girl": dict(m=(0, .46, .45, .4, .5), skin="young_asian_female", hair="long01", clothes=["female_casualsuit02"], shoes="shoes05", dec=.4),
 "coach": dict(m=(1, .6, 1, .62, .62), skin="middleage_asian_male", hair="short01", clothes=["male_casualsuit05"], shoes="shoes04", dec=.4, brow="eyebrow010"),
 "chief": dict(m=(1, .78, .45, .7, .46), skin="old_asian_male", hair="short04", clothes=["male_casualsuit02"], shoes="shoes06", dec=.4),
}
def find(kind, name, ext):
    c = sorted(MH.rglob(f"{name}{ext}")) or sorted(x for x in MH.rglob(f"*{ext}") if kind in str(x) and name.rstrip("0123456789") in x.stem)
    if not c: raise SystemExit(f"없음: {kind}/{name}{ext}")
    return c[0]
def diffuse(mhmat):
    for l in Path(mhmat).read_text(encoding="utf-8", errors="replace").splitlines():
        if l.lower().startswith("diffusetexture "): return Path(mhmat).parent / l.split(None, 1)[1].strip()
def material(name, img, size, alpha=False, rough=.6, color=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"); b.inputs["Roughness"].default_value = rough
    if img:
        i = bpy.data.images.load(str(img)); w, h = i.size
        if max(w, h) > size: i.scale(max(1, w * size // max(w, h)), max(1, h * size // max(w, h)))
        i.file_format = "PNG" if alpha else "JPEG"; p = TMP / f"{name}.{'png' if alpha else 'jpg'}"; i.filepath_raw = str(p); i.save()
        i = bpy.data.images.load(str(p)); t = nt.nodes.new("ShaderNodeTexImage"); t.image = i; nt.links.new(t.outputs[0], b.inputs["Base Color"])
        if alpha: nt.links.new(t.outputs[1], b.inputs["Alpha"])
    if color: b.inputs["Base Color"].default_value = (*color, 1)
    return m
def only(o, m): o.data.materials.clear(); o.data.materials.append(m); [setattr(p, "material_index", 0) or setattr(p, "use_smooth", True) for p in o.data.polygons]
def drop(o, bad):
    b = bmesh.new(); b.from_mesh(o.data); b.verts.ensure_lookup_table(); bmesh.ops.delete(b, geom=[b.verts[i] for i in bad], context="VERTS"); b.to_mesh(o.data); b.free()
def groups(o, i): return {o.vertex_groups[g.group].name: g.weight for g in o.data.vertices[i].groups}
yup = lambda v: [round(v.x, 4), round(v.z, 4), round(-v.y, 4)]
info = json.loads((ROOT / "src/humans.json").read_text()) if (ROOT / "src/humans.json").exists() else {}
want = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
for name, c in P.items():
    c["big"] = c.get("wear") == "tank"; c["face"] = 1
    if want and name not in want: continue
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    bpy.ops.outliner.orphans_purge(do_recursive=True)
    g, a, mu, w, h = c["m"]
    d = T.get_default_macro_info_dict(); d.update(gender=float(g), age=a, muscle=mu, weight=w, height=h, proportions=.5, race=dict(asian=1.0, caucasian=0.0, african=0.0))
    body = H.create_human(macro_detail_dict=d); T.bake_targets(body)
    for f, wt in c.get('extra', []): T.load_target(body, str(UNITS.parents[2] / f'{f}.target.gz'), weight=wt, name=f.split('/')[-1])
    if c.get('extra'): T.bake_targets(body)
    rig = H.add_builtin_rig(body, "game_engine")
    parts = []
    def wear(kind, n, tag, size, alpha=False, rough=.6):
        f = find(kind, n, ".mhclo"); o = H.add_mhclo_asset(str(f), body, asset_type=kind.capitalize(), subdiv_levels=0, material_type="MAKESKIN")
        mat = next(iter(sorted(f.parent.glob("*.mhmat"))), None); only(o, material(f"{name}_{tag}", MH / 'eyes/materials/brown_eye.png' if tag == 'eyes' else diffuse(mat) if mat else None, size, alpha, rough)); o.name = tag; parts.append(o); return o
    eye = wear("eyes", "high-poly", "eyes", 512, True, .12)
    wear("eyebrows", c.get("brow", "eyebrow001"), "brow", 256, True); wear("eyelashes", "eyelashes01", "lash", 256, True); wear("hair", c["hair"], "hair", 512, True, .7)
    for k in c.get("clothes", []): wear("clothes", k, "cloth", 1024, False, .85)
    if "shoes" in c: wear("clothes", c["shoes"], "shoes", 512)
    skin = find("skins", c["skin"], ".mhmat"); only(body, material(name + "_skin", diffuse(skin), 2048 if c['big'] else 1024, False, .48))
    n = len(body.data.vertices); vg = [groups(body, i) for i in range(n)]
    bones = {b.name for b in rig.data.bones}
    # 표정은 도우미 점을 지우기 전에 넣어야 번호가 맞는다
    keys = {}
    if c.get("face"):
        def unit(key, files):
            base = [v.co.copy() for v in body.data.vertices]; acc = [Vector() for _ in base]
            for f in files:
                k = T.load_target(body, str(UNITS / f"{f}.target.gz"), weight=1.0, name=f); kb = body.data.shape_keys.key_blocks[-1]
                for i, x in enumerate(kb.data): acc[i] += x.co - base[i]
            for kb in list(body.data.shape_keys.key_blocks)[::-1]: body.shape_key_remove(kb)
            keys[key] = acc
        unit("blink", ["eye-left-closure", "eye-right-closure"]); unit("wide", ["eye-left-opened-up", "eye-right-opened-up", "eyebrows-left-up", "eyebrows-right-up"])
        unit("open", ["mouth-open"]); unit("angry", ["eyebrows-left-down", "eyebrows-right-down", "nose-left-elevation", "nose-right-elevation", "mouth-retraction"])
        body.shape_key_add(name="Basis")
        for k, acc in keys.items():
            s = body.shape_key_add(name=k); s.value = 0
            for i, dv in enumerate(acc): s.data[i].co = body.data.vertices[i].co + dv
    ctr = {i: sum((v.co for v in eye.data.vertices if (v.co.x > 0) == (i > 0)), Vector()) / max(1, sum((v.co.x > 0) == (i > 0) for v in eye.data.vertices)) for i in (1, -1)}
    rb = rig.data.bones; J = lambda b, t=0: rb[b].head_local.lerp(rb[b].tail_local, t)
    skinface = lambda p: all("body" in vg[i] for i in p.vertices)
    bvh = BVHTree.FromPolygons([v.co for v in body.data.vertices], [tuple(p.vertices) for p in body.data.polygons if skinface(p)])
    Z = []
    def zone(label, bone, at, frm, val, face=0):
        frm = Vector(frm).normalized(); hit, nr, _, _ = bvh.ray_cast(at + frm * .6, -frm, .9)
        if hit: Z.append(dict(name=label, bone=bone, p=yup(hit), n=yup(nr), val=val, face=face))
        else: print("자리 없음", name, label)
    mid = (ctr[1] + ctr[-1]) / 2; s = (ctr[1] - ctr[-1]).length; F = (0, -1, 0); X = Vector((1, 0, 0)); U = Vector((0, 0, 1))
    zone("이마", "head", mid + U * s * .72, F, 40, 1); zone("코끝", "head", mid - U * s * .62, F, 70, 1); zone("입술", "head", mid - U * s * 1.12, F, 80, 1)
    for side, sg, ko in (("l", 1, "왼"), ("r", -1, "오른")):
        zone(ko + "쪽 눈꺼풀", "head", ctr[sg] + U * s * .12, F, 100, 1); zone(ko + "쪽 볼", "head", ctr[sg] - U * s * .62 + X * sg * s * .22, (sg * .5, -1, 0), 50, 1)
        zone(ko + "쪽 귓불", "head", Vector((0, mid.y + s * 1.35, mid.z - s * .35)), (sg, 0, 0), 60, 1); zone(ko + "쪽 목", "neck_01", J("neck_01", .5), (sg, -.25, 0), 30)
        if name == "man201": zone(ko + "팔 위", "upperarm_" + side, J("upperarm_" + side, .6), (0, -1, .3), 14)
        zone(ko + "팔뚝", "lowerarm_" + side, J("lowerarm_" + side, .55), (0, -1, .3), 12); zone(ko + "손등", "hand_" + side, J("hand_" + side, .6), (sg * .4, 0, 1), 18)
        if name == "man201": zone(ko + "쪽 허벅지", "thigh_" + side, J("thigh_" + side, .75), F, 10); zone(ko + "쪽 종아리", "calf_" + side, J("calf_" + side, .4), (sg * .6, -1, 0), 10); zone(ko + "발등", "foot_" + side, J("foot_" + side, .55), (0, -.4, 1), 15)
    # 수염 자국과 입술 색: 점마다 곱하는 색 (게임이 그대로 읽는다)
    if c.get("face"):
        ca = body.data.color_attributes.new("Col", "FLOAT_COLOR", "POINT"); body.data.color_attributes.active_color = ca
        step = lambda x, a, b: max(0, min(1, (x - a) / (b - a)))
        for v in body.data.vertices:
            x, y, z = (v.co - mid) / s; k = step(-z, .78, .95) * step(-z, 2.6, 2.0) * step(abs(x), 1.25, .8) * step(y, 1.5, .8)
            lip = step(abs(z + 1.12), .3, .17) * step(abs(x), .5, .36) * step(y, .35, .1); k *= 1 - lip
            ca.data[v.index].color = (1 - .31 * k - .3 * lip, 1 - .31 * k - .02 * lip, 1 - .25 * k - .05 * lip, 1)
    # 몸통 굵기: 뼈마다 피부까지 거리의 75%
    rad = {}
    for b in rb:
        q = [((v.co - b.head_local) - (b.tail_local - b.head_local).normalized() * (v.co - b.head_local).dot((b.tail_local - b.head_local).normalized())).length for v in body.data.vertices if "body" in vg[v.index] and vg[v.index].get(b.name, 0) > .6]
        if len(q) > 8: q.sort(); rad[b.name] = round(q[int(len(q) * .75)], 4)
    # 난닝구와 트렁크: 몸 겉면을 떠서 살짝 띄운다
    under = set()
    if c.get("wear") == "tank":
        hipz, kneez = J("thigh_l").z, J("calf_l").z; hem = hipz + (kneez - hipz) * .5; waist = J("spine_01", .3).z; pit = J('upperarm_l').z - .075; neck = J('neck_01').z + .015; ax = abs(J("upperarm_l").x)
        def cut(tag, test, off, col, rough, planes):
            o = body.copy(); o.data = body.data.copy(); bpy.context.collection.objects.link(o); o.name = tag
            if o.data.shape_keys: o.shape_key_clear()
            for m in list(o.modifiers): o.modifiers.remove(m)
            b = bmesh.new(); b.from_mesh(o.data); dl = b.verts.layers.deform.verify(); gi = {x.index: x.name for x in body.vertex_groups}
            ok = {f for f in b.faces if all("body" in vg[v.index] for v in f.verts)}
            bmesh.ops.delete(b, geom=[f for f in b.faces if f not in ok or not (hem - .1 < f.calc_center_median().z < neck + .1)], context="FACES")
            bmesh.ops.subdivide_edges(b, edges=b.edges[:], cuts=1, use_grid_fill=True, smooth=.3)
            for z in planes: bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=(0, 0, z), plane_no=(0, 0, 1))
            arm = lambda v: sum(w for g, w in v[dl].items() if gi[g].startswith(("upperarm", "lowerarm", "hand", "index", "middle", "ring", "pinky", "thumb")))
            bmesh.ops.delete(b, geom=[f for f in b.faces if not test(f.calc_center_median(), max(arm(v) for v in f.verts))], context="FACES")
            bmesh.ops.delete(b, geom=[v for v in b.verts if not v.link_faces], context="VERTS"); b.normal_update()
            for v in b.verts: v.co += v.normal * off
            rim = {v: [e.other_vert(v) for e in v.link_edges if e.is_boundary] for v in b.verts if v.is_boundary}
            for _ in range(24):  # 가장자리는 이웃한 가장자리 점끼리만 고르게 → 톱니가 사라진다
                new = {v: v.co.lerp(sum((x.co for x in q), Vector()) / len(q), .5) for v, q in rim.items() if len(q) == 2}
                for v, co in new.items(): v.co = co
            b.to_mesh(o.data); b.free(); bpy.context.view_layer.objects.active = o
            so = o.modifiers.new("t", "SOLIDIFY"); so.thickness, so.offset = .005, 1; bpy.ops.object.modifier_apply(modifier="t")
            only(o, material(f"{name}_{tag}", None, 0, rough=rough, color=col)); o.parent = rig; o.modifiers.new("Armature", "ARMATURE").object = rig; parts.append(o)
        cut("tank", lambda p, a: p.z > waist - .1 and p.z < neck and (p.z < pit + .045 + max(0, abs(p.x) - .04) * .7 or .055 < abs(p.x) < .135) and a < .5 and abs(p.x) < ax * 1.02, .007, (.86, .85, .8), .95, [waist - .1])
        cut("trunks", lambda p, a: hem < p.z < waist - .01 and a < .3, .013, (.035, .07, .19), .9, [hem, waist - .01])
    bad = {i for i in range(n) if "body" not in vg[i] or any(k.startswith("Delete") for k in vg[i])} | under
    drop(body, bad)
    for m in [m for m in body.modifiers if m.type == "MASK"]: body.modifiers.remove(m)
    for o in [body, *parts]:
        for m in [m for m in o.modifiers if m.type not in ("ARMATURE",)]: o.modifiers.remove(m)
        for gr in [x for x in o.vertex_groups if x.name not in bones]: o.vertex_groups.remove(gr)
        k = c["dec"] * (.6 if o.name.startswith(("hair", "cloth", "shoes")) else 1) if not (o is eye) else (1 if c.get("face") else .4)
        if o.name in ("tank", "trunks", "hair"): k = 1
        if k < 1 and not o.data.shape_keys and len(o.data.polygons) > 400:
            m = o.modifiers.new("d", "DECIMATE"); m.ratio = k; bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_move_to_index(modifier="d", index=0); bpy.ops.object.modifier_apply(modifier="d")
        bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action="DESELECT"); o.select_set(True)
        if o.vertex_groups: bpy.ops.object.vertex_group_limit_total(limit=4); bpy.ops.object.vertex_group_normalize_all(lock_active=False)
    body.name = "body"; bpy.ops.object.select_all(action="DESELECT"); [o.select_set(True) for o in [rig, body, *parts]]
    bpy.ops.export_scene.gltf(filepath=str(OUT / f"{name}.glb"), export_format="GLB", use_selection=True, export_animations=False, export_morph=True, export_morph_normal=False, export_vertex_color='ACTIVE', export_image_format="WEBP", export_image_quality=82)
    info[name] = dict(height=round(max(v.co.z for v in body.data.vertices), 3), zones=Z, rad=rad, eyes=[yup(ctr[1]), yup(ctr[-1])])
    print("완성", name, sum(len(o.data.polygons) for o in [body, *parts]), "면", (OUT / f"{name}.glb").stat().st_size // 1024, "KB", len(Z), "자리")
(ROOT / f"assets/hum_{want[0]}.json").write_text(json.dumps({k: info[k] for k in want}, ensure_ascii=False))
