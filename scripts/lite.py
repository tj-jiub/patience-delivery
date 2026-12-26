# 휴대폰용 가벼운 그림을 만든다. python scripts/lite.py
# 사파리는 메모리를 많이 쓰면 페이지를 꺼 버린다. 모양은 그대로 두고 그림만 줄인다
import glob, io, json, os, struct
from PIL import Image
def small(data, cap):
    i = Image.open(io.BytesIO(data)); k = min(1, cap / max(i.size)); s = tuple(max(1, round(v * k)) for v in i.size)
    if 'A' in i.getbands():  # 색과 투명도를 따로 줄여야 머리카락 가장자리가 검게 물들지 않는다
        i = i.convert('RGBA'); a = i.getchannel('A').resize(s, Image.LANCZOS); i = i.convert('RGB').resize(s, Image.LANCZOS); i.putalpha(a)
    else: i = i.convert('RGB').resize(s, Image.LANCZOS)
    o = io.BytesIO(); i.save(o, 'WEBP', quality=84, exact=True, method=6); return o.getvalue()
os.makedirs('public/lite/models', exist_ok=True); os.makedirs('public/lite/tex', exist_ok=True)
for f in glob.glob('public/tex/*.webp'): open('public/lite/tex/' + os.path.basename(f), 'wb').write(small(open(f, 'rb').read(), 512))
for f in glob.glob('public/models/*.glb'):
    n = os.path.basename(f); b = open(f, 'rb').read(); L = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + L]); at = 28 + L
    cap = 256 if n[:-4] in ('house', 'street', 'props') else 512; im = {i['bufferView'] for i in j.get('images', []) if 'bufferView' in i}; out = bytearray()
    for k, v in enumerate(j['bufferViews']):
        o = at + v.get('byteOffset', 0); d = b[o:o + v['byteLength']]
        if k in im: d = small(d, cap)
        while len(out) % 8: out.append(0)
        v['byteOffset'] = len(out); v['byteLength'] = len(d); out += d
    while len(out) % 4: out.append(0)
    j['buffers'][0]['byteLength'] = len(out); t = json.dumps(j, separators=(',', ':'), ensure_ascii=False).encode()
    while len(t) % 4: t += b' '
    open('public/lite/models/' + n, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(t) + len(out)) + struct.pack('<I4s', len(t), b'JSON') + t + struct.pack('<I4s', len(out), b'BIN\0') + out)
