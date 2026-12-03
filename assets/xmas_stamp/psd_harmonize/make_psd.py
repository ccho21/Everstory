# Layered PSD of the ROUND 3 stamp for Photoshop (Harmonize test).
# usage: psd_layers.py <scratchpad> <out_dir> name [name...]
import sys, os, re, struct, subprocess
from PIL import Image, ImageFilter, ImageChops, ImageDraw
SP, OUT = sys.argv[1], sys.argv[2]
NAMES = sys.argv[3:]
sys.argv = [sys.argv[0], SP]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/..')
import layered_mock as r3   # = layered_mock.py next door (needs the scratchpad layout: stamp_src/, stamp_A.svg, photos/)

VX, VY, VW, VH = 86.5, 33.2, 951.9, 1263.1
PXW = 1500; K = PXW / VW; PXH = round(VH * K)        # 1500 x 1990 = 2.5in wide at 600 ppi
PPI = 600
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

def render(svg, png):
    s = re.sub(r'<\?xml[^>]*\?>', '', svg)
    s = re.sub(r'(<svg[^>]*?)\swidth="[^"]*"', r'\1', s, 1); s = re.sub(r'(<svg[^>]*?)\sheight="[^"]*"', r'\1', s, 1)
    s = s.replace('<svg ', '<svg width="%d" height="%d" ' % (PXW, PXH), 1)
    html = png[:-4] + '.html'
    open(html, 'w').write('<!doctype html><body style="margin:0;background:transparent">' + s + '</body>')
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--user-data-dir=' + SP + '/chrome_prof', '--hide-scrollbars',
                    '--force-device-scale-factor=1', '--default-background-color=00000000',
                    '--window-size=%d,%d' % (PXW, PXH), '--screenshot=' + png, 'file://' + html],
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    return Image.open(png).convert('RGBA')

def split(full):
    """full R3 svg -> (background, front, name) svgs"""
    photo = re.compile(r'<image id="PHOTO"[^>]*/>\n?')
    text = re.compile(r'<text[^>]*>.*?</text>\n?', re.S)
    ground = re.compile(r'<g id="GROUND".*?</g>\n?', re.S)
    swash = re.compile(r'<rect id="SWASH"[^>]*/>\n?')
    redrect = re.compile(r'<rect x="140" y="95" width="850" height="1150"[^>]*/>\n?')
    stamp = re.compile(r'<path id="STAMP"[^>]*/>\n?')
    tail = re.compile(r'(<path id="FRAME".*?)(</svg>)', re.S)
    bg = tail.sub(r'\2', swash.sub('', ground.sub('', text.sub('', photo.sub('', full)))))
    front = stamp.sub('', redrect.sub('', text.sub('', photo.sub('', full))))
    head = full[:full.index('<defs>')]
    name = head + ''.join(text.findall(full)) + '</svg>'
    return bg, front, name

# ---------- photo layer + scripted blend example (no generative AI)
def photo_layer(name, p):
    im = Image.open('%s/photos/%s.png' % (SP, name)).convert('RGBA')
    w, h = round(p['w'] * K), round(p['h'] * K)
    x, y = round((p['x'] - VX) * K), round((p['y'] - VY) * K)
    im = im.resize((w, h), Image.LANCZOS)
    can = Image.new('RGBA', (PXW, PXH), (0, 0, 0, 0))
    can.paste(im, (x, y), im) if False else can.alpha_composite(im, (x, y)) if (x >= 0 and y >= 0) else None
    if x < 0 or y < 0:                                  # crop part outside the canvas
        cx, cy = max(0, -x), max(0, -y)
        can.alpha_composite(im.crop((cx, cy, w, h)), (max(0, x), max(0, y)))
    # keep only what shows inside the inner panel (hidden parts would peek through the perforation)
    m = Image.new('L', (PXW * 4, PXH * 4), 0)
    ImageDraw.Draw(m).rounded_rectangle([(147.2 - VX) * K * 4, (101.3 - VY) * K * 4, (978.9 - VX) * K * 4, (1232.0 - VY) * K * 4],
                                        radius=11 * K * 4, fill=255)
    PANEL_MASK[:] = [m.resize((PXW, PXH), Image.LANCZOS)]
    can.putalpha(ImageChops.multiply(can.split()[3], PANEL_MASK[0]))
    return can

PANEL_MASK = []

def lut3(a, b, c):
    out = []
    for v in range(256):
        t = v / 255.0
        out.append(round(255 * (a + (b - a) * t * 2 if t < 0.5 else b + (c - b) * (t - 0.5) * 2)))
    return out

def blend_example(ph):
    r, g, b, a = ph.split()
    rgb = Image.merge('RGB', (r, g, b))
    # 1) colour grade: 25% of the red/cream two-tone mixed into the colour photo (shadows go red-brown, highlights cream)
    gray = rgb.convert('L').point(lambda v: max(0, min(255, round(v * 1.18 - 15))))
    duo = Image.merge('RGB', (gray.point(lut3(0.27, 0.72, 0.984)), gray.point(lut3(0.0, 0.36, 0.929)),
                              gray.point(lut3(0.02, 0.31, 0.855))))
    graded = Image.blend(rgb, duo, 0.32)
    # 2) light wrap: the red sky spills onto the photo's inner edge
    inner = a.filter(ImageFilter.MinFilter(11))
    band = ImageChops.subtract(a, inner).filter(ImageFilter.GaussianBlur(5))
    band = band.point(lambda v: min(255, round(v * 0.7)))
    red = Image.new('RGB', ph.size, (0x91, 0x02, 0x03))
    wrapped = Image.composite(red, graded, band)
    out = Image.merge('RGBA', wrapped.split() + (a,))
    # 3) soft drop shadow on the sky (paper-cut depth)
    sh_a = a.filter(ImageFilter.GaussianBlur(9)).point(lambda v: round(v * 0.45))
    sh = Image.new('RGBA', ph.size, (0x3A, 0x00, 0x00, 0)); sh.putalpha(sh_a)
    shadow = Image.new('RGBA', ph.size, (0, 0, 0, 0)); shadow.alpha_composite(sh, (7, 11))
    shadow.alpha_composite(out)
    shadow.putalpha(ImageChops.multiply(shadow.split()[3], PANEL_MASK[0]))
    return shadow

# ---------- minimal PSD writer (RGB 8-bit, PackBits, Unicode layer names)
_run = re.compile(rb'(.)\1{2,}', re.S)
def packbits(row):
    out = bytearray(); pos = 0
    def lit(seg):
        for i in range(0, len(seg), 128):
            c = seg[i:i + 128]; out.append(len(c) - 1); out.extend(c)
    for m in _run.finditer(row):
        s, e = m.span()
        if s > pos: lit(row[pos:s])
        n = e - s; v = row[s]
        while n > 0:
            c = min(n, 128)
            if c >= 2: out.append(257 - c); out.append(v)
            else: out.append(0); out.append(v)
            n -= c
        pos = e
    if pos < len(row): lit(row[pos:])
    return bytes(out)

def rle_channel(chan, w, h):
    raw = chan.tobytes(); rows = [packbits(raw[i * w:(i + 1) * w]) for i in range(h)]
    return struct.pack('>%dH' % h, *[len(r) for r in rows]) + b''.join(rows)

def pascal4(s):
    b = s.encode('ascii', 'replace')[:255]; b = bytes([len(b)]) + b
    return b + b'\0' * ((-len(b)) % 4)

def luni(s):
    u = s.encode('utf-16-be'); d = struct.pack('>I', len(s)) + u
    d += b'\0' * ((-len(d)) % 4)
    return b'8BIMluni' + struct.pack('>I', len(d)) + d

def write_psd(path, layers, composite):
    """layers: bottom->top list of (name_unicode, name_ascii, RGBA canvas image, visible)"""
    recs, datas = [], []
    for uname, aname, im, vis in layers:
        bb = im.getbbox() or (0, 0, 1, 1)
        l, t, r, b = bb; crop = im.crop(bb); w, h = r - l, b - t
        R, G, B, A = crop.split()
        chans = [(-1, A), (0, R), (1, G), (2, B)]
        cd = [struct.pack('>H', 1) + rle_channel(c, w, h) for _, c in chans]
        rec = struct.pack('>iiiiH', t, l, b, r, 4)
        for (cid, _), d in zip(chans, cd): rec += struct.pack('>hI', cid, len(d))
        extra = struct.pack('>I', 0) + struct.pack('>I', 0) + pascal4(aname) + luni(uname)
        rec += b'8BIMnorm' + bytes([255, 0, 0 if vis else 2, 0]) + struct.pack('>I', len(extra)) + extra
        recs.append(rec); datas.append(b''.join(cd))
    li = struct.pack('>h', len(layers)) + b''.join(recs) + b''.join(datas)
    if len(li) % 2: li += b'\0'
    lmi = struct.pack('>I', len(li)) + li + struct.pack('>I', 0)
    res = b'8BIM' + struct.pack('>H', 1005) + b'\0\0' + struct.pack('>I', 16) + \
          struct.pack('>IHHIHH', PPI << 16, 1, 2, PPI << 16, 1, 2)
    W, H = composite.size
    comp = composite.convert('RGB').split()
    counts, rows = [], []
    for c in comp:
        raw = c.tobytes()
        for i in range(H):
            r_ = packbits(raw[i * W:(i + 1) * W]); counts.append(len(r_)); rows.append(r_)
    with open(path, 'wb') as f:
        f.write(b'8BPS' + struct.pack('>H6xHIIHH', 1, 3, H, W, 8, 3))
        f.write(struct.pack('>I', 0))
        f.write(struct.pack('>I', len(res)) + res)
        f.write(struct.pack('>I', len(lmi)) + lmi)
        f.write(struct.pack('>H', 1) + struct.pack('>%dH' % len(counts), *counts) + b''.join(rows))

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); tmp = SP + '/psd'
    bgimg = nameimg = None
    for n in NAMES:
        full = r3.build(n, faceFrac=0.33, gdy=120)
        p = r3.place(n, 0.33, 880 if not n.endswith('SML') else 1070)
        bg, front, name = split(full)
        if bgimg is None:
            bgimg = render(bg, tmp + '/bg.png'); nameimg = render(name, tmp + '/name.png')
        frontimg = render(front, tmp + '/front_%s.png' % n)
        ph = photo_layer(n, p); bl = blend_example(ph)
        comp = Image.new('RGBA', (PXW, PXH), (255, 255, 255, 255))
        for im in (bgimg, ph, frontimg, nameimg): comp.alpha_composite(im)
        comp2 = Image.new('RGBA', (PXW, PXH), (255, 255, 255, 255))
        for im in (bgimg, bl, frontimg, nameimg): comp2.alpha_composite(im)
        comp.convert('RGB').save('%s/prev_%s_orig.png' % (tmp, n)); comp2.convert('RGB').save('%s/prev_%s_blend.png' % (tmp, n))
        layers = [('우표 바탕 (빨간 하늘)', 'stamp base', bgimg, True),
                  ('사진 · 스크립트 블렌드 예시', 'photo blend example', bl, False),
                  ('사진 ← 여기서 Harmonize', 'photo', ph, True),
                  ('앞 그림 (땅·나무·물결·글자·테두리)', 'front art', frontimg, True),
                  ('이름', 'name', nameimg, True)]
        path = '%s/xmas_stamp_%s.psd' % (OUT, n)
        write_psd(path, layers, comp)
        print(path, os.path.getsize(path) // 1024, 'KB')
