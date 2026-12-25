"""Path-traced stills. Usage: python tools/scene/render.py <tex-dir> <out-dir> <samples> <scale%> [name ...]"""
import json, math, os, sys, time
sys.path.insert(0, os.path.dirname(__file__))
import bpy
from mathutils import Vector
import home

tex, out, spp, pct = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
names = sys.argv[5:]
cams = json.load(open(os.path.join(os.path.dirname(__file__), 'cameras.json')))['stills']
t = time.time()
home.build(tex); home.cycles(spp)
sc = bpy.context.scene
print('built', round(time.time() - t, 1), 's; tris', sum(len(p.vertices) - 2 for o in bpy.data.objects if o.type == 'MESH' for p in o.data.polygons), flush=True)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.clip_start = 0.02
sc.render.image_settings.file_format = 'PNG'
sc.render.resolution_percentage = pct
sc.render.use_persistent_data = True
for n in names or cams:
    c = cams[n]
    cam.location = c['pos']
    cam.rotation_euler = (Vector(c['look']) - Vector(c['pos'])).to_track_quat('-Z', 'Y').to_euler()
    cam.data.sensor_fit = 'VERTICAL' if 'vfov' in c else 'HORIZONTAL'; cam.data.angle = math.radians(c.get('vfov', c.get('hfov')))
    sc.view_settings.exposure = 0.55 + math.log2(c.get('ev', 1))
    sc.render.resolution_x, sc.render.resolution_y = c['size']
    sc.render.filepath = f'{out}/{n}.png'
    t = time.time(); bpy.ops.render.render(write_still=True)
    print(n, round(time.time() - t, 1), 's', flush=True)
