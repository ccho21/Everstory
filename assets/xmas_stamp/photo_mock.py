# Put cutout photos into the clean stamp (A): photo behind everything, clipped to the red sky.
import sys, re, math
from PIL import Image
sp = sys.argv[1]
A = open(sp + '/stamp_A.svg').read()
orig = open(sp + '/stamp_src/stamp.svg').read()
p8 = re.findall(r'<path d="([^"]*)" fill="#910203"/>', orig)[0]          # red sky (with swash/postmark holes)
FACES = {  # Vision face box (x, y, w, h), 0-1, top-left origin
    '72_MED': (0.3752, 0.2390, 0.2394, 0.1860), '73_MED': (0.2620, 0.1323, 0.4614, 0.3174),
    '65_MED': (0.4373, 0.3277, 0.2954, 0.2132), '103_BIG': (0.3435, 0.1853, 0.3738, 0.1867),
    '68_SML': (0.0938, 0.3742, 0.8501, 0.5995)}
PW, CX = 831.7, 563.05
CHIN = 860             # chin (Vision face box bottom) stays above the snow hill
TOPLIM = 420           # subject top never rises above this (keeps 'Christmas' readable)
SML_CHIN = 950         # face-only cutouts: chin on the hill, cut neck hidden behind it

def place(name, faceFrac):
    im = Image.open('%s/photos/%s.png' % (sp, name)); W, H = im.size
    fx, fy, fw, fh = FACES[name]
    a = im.split()[-1]
    s = faceFrac * PW / (fw * W)
    # subject top inside the face's column band
    band = a.crop((int(fx * W), 0, int((fx + fw) * W), H)).getbbox()
    top_px = band[1]
    bot_px = a.getbbox()[3]
    x = CX - (fx + fw / 2) * W * s
    chin = SML_CHIN if name.endswith('SML') else CHIN
    if name.endswith('SML'):
        s *= 1.1
    top_all = a.getbbox()[1]
    chin_px = (fy + fh) * H
    if chin - (chin_px - top_all) * s < TOPLIM:          # too tall: shrink about the chin
        s = (chin - TOPLIM) / (chin_px - top_all)
    x = CX - (fx + fw / 2) * W * s
    y = chin - chin_px * s
    sys.stderr.write('%s %.2f face %.0f%%\n' % (name, faceFrac, 100 * fw * W * s / PW))
    return dict(x=x, y=y, w=W * s, h=H * s, s=s, alpha=a, W=W, H=H)

def covered(p, cx, cy, r):
    # does the cutout cover any point of this snow dot (+ margin)?
    for k in range(12):
        t = 2 * math.pi * k / 12
        for rr in (0, r + 6):
            px = (cx + rr * math.cos(t) - p['x']) / p['s']; py = (cy + rr * math.sin(t) - p['y']) / p['s']
            if 0 <= px < p['W'] and 0 <= py < p['H'] and p['alpha'].getpixel((int(px), int(py))) > 40:
                return True
    return False

def stamp(name, faceFrac, href, base=None):
    p = place(name, faceFrac)
    svg = (base or A).replace('<defs>', '<defs><clipPath id="sky"><path d="%s"/></clipPath>' % p8, 1)
    img = ('<g id="PHOTO" clip-path="url(#sky)"><image href="%s" x="%.1f" y="%.1f" width="%.1f" height="%.1f"/></g>'
           % (href, p['x'], p['y'], p['w'], p['h']))
    svg = svg.replace('</g>\n<path id="FRAME"', img + '</g>\n<path id="FRAME"', 1)
    def dot(m):
        cx, cy, r = float(m.group(1)), float(m.group(2)), float(m.group(3))
        return '' if covered(p, cx, cy, r) else m.group(0)
    svg = re.sub(r'<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"[^>]*/>', dot, svg)
    return svg

if __name__ == '__main__':
    import json
    names = ['72_MED', '73_MED', '65_MED', '103_BIG', '68_SML']
    sizes = [('A', 0.24), ('B', 0.29), ('C', 0.34)]
    for tag, f in sizes:
        for n in names:
            open('%s/mock/%s_%s.svg' % (sp, tag, n), 'w').write(stamp(n, f, '../photos/%s.png' % n))
    B = open(sp + '/stamp_B.svg').read()
    for n in names:
        open('%s/mock/D_%s.svg' % (sp, n), 'w').write(stamp(n, 0.29, '../photos/%s.png' % n, B))
    print('ok')
