"""Poly Haven(CC0) 소품을 줄여 public/models/props.glb 로 묶는다."""
import bpy
from pathlib import Path
from mathutils import Vector
R = Path(__file__).resolve().parent.parent
bpy.ops.wm.read_factory_settings(use_empty=True)
for name, limit in {"korean_fire_extinguisher_01": 2600, "plastic_broom": 1200, "utility_box_01": 900, "power_box_01": 900, "potted_plant_02": 2500, "potted_plant_04": 2500, "fancy_picture_frame_01": 900, "vintage_electric_kettle": 1800, "plastic_bottle_gallon": 900, "wine_bottles_01": 1600, "planter_box_01": 900, "baseball_bat": 700, "korean_public_payphone_01": 2600, "plastic_crate_02": 1200, "painted_wooden_bench": 900, "shrub_02": 2200, "metal_stool_01": 900, "metal_trash_can": 900, "worn_metal_rack": 900}.items():
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=str(R / f"assets/ph/{name}/{name}.gltf")); new = [o for o in bpy.data.objects if o not in before]
    ms = [o for o in new if o.type == "MESH"]; total = sum(len(o.data.polygons) for o in ms)
    for o in ms:
        if total > limit:
            m = o.modifiers.new("d", "DECIMATE"); m.ratio = max(.002, limit / total); bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier="d")
    e = bpy.data.objects.new("P_" + name, None); bpy.context.collection.objects.link(e); bpy.context.view_layer.update()
    for o in new:
        if o.parent is None: o.parent = e
    bpy.context.view_layer.update(); pts = [o.matrix_world @ Vector(c) for o in ms for c in o.bound_box]; lo = [min(p[i] for p in pts) for i in range(3)]; hi = [max(p[i] for p in pts) for i in range(3)]
    print("PROP", name, total, "x,y(깊이),z(높이)", [(round(lo[i], 2), round(hi[i], 2)) for i in range(3)], [o.name for o in ms])
for i in bpy.data.images:
    if i.size[0] > 512: i.scale(512, 512 * i.size[1] // i.size[0])
bpy.ops.export_scene.gltf(filepath=str(R / "public/models/props.glb"), export_format="GLB", export_image_format="WEBP", export_image_quality=80)
