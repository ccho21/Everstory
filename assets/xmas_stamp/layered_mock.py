# ROUND 3: rebuild the stamp as separate layers, then recompose around a bigger photo.
#   sky (plain red) -> PHOTO -> ground (back snow+trees, hills; moved down) -> swash/postmark (cut out of p8) -> letters/dots -> name
import sys, re, math
from PIL import Image
sp = sys.argv[1]
orig = open(sp + '/stamp_src/stamp.svg').read()
body = orig[orig.find('</metadata>') + len('</metadata>'):]
els = re.findall(r'<(path|circle)\b([^>]*)/>', body)
A = open(sp + '/stamp_A.svg').read()
CREAM, RED, LINE, SHADE = '#FBEDDA', '#910203', '#DEC7AA', '#EFDABF'
p8 = re.search(r' d="([^"]*)"', els[7][1]).group(1)

def el(i, fill, extra=''):
    tag, attrs = els[i - 1]
    attrs = re.sub(r'\sfill="[^"]*"', '', attrs).strip()
    return '<%s %s fill="%s"%s/>' % (tag, attrs, fill, extra)

STAMP = re.search(r'<path id="STAMP"[^>]*/>', A).group(0)
FRAME = re.search(r'<path id="FRAME"[^>]*/>', A).group(0)
KEYLINE = re.search(r'<path id="KEYLINE"[^>]*/>', A).group(0)
CLIP = re.search(r'<clipPath id="panel">.*?</clipPath>', A).group(0)
letters = [9, 10, 11, 12, 13, 19, 35, 37, 39, 36, 38, 40]
LCOL = {36: RED, 38: RED, 40: RED}
dots = [i for i in range(14, 35) if i != 19]

FACES = {'72_MED': (0.3752, 0.2390, 0.2394, 0.1860), '73_MED': (0.2620, 0.1323, 0.4614, 0.3174),
         '65_MED': (0.4373, 0.3277, 0.2954, 0.2132), '103_BIG': (0.3435, 0.1853, 0.3738, 0.1867),
         '68_SML': (0.0938, 0.3742, 0.8501, 0.5995)}
PW, CX = 831.7, 563.05
TOPLIM = 420

def place(name, faceFrac, chin):
    im = Image.open('%s/photos/%s.png' % (sp, name)); W, H = im.size
    fx, fy, fw, fh = FACES[name]
    a = im.split()[-1]
    s = faceFrac * PW / (fw * W)
    top_all = a.getbbox()[1]; chin_px = (fy + fh) * H
    if chin - (chin_px - top_all) * s < TOPLIM:
        s = (chin - TOPLIM) / (chin_px - top_all)
    x = CX - (fx + fw / 2) * W * s; y = chin - chin_px * s
    sys.stderr.write('%s face %.0f%%\n' % (name, 100 * fw * W * s / PW))
    return dict(x=x, y=y, w=W * s, h=H * s, s=s, alpha=a, W=W, H=H)

def covered(p, cx, cy, r):
    for k in range(12):
        t = 2 * math.pi * k / 12
        for rr in (0, r + 6):
            px = (cx + rr * math.cos(t) - p['x']) / p['s']; py = (cy + rr * math.sin(t) - p['y']) / p['s']
            if 0 <= px < p['W'] and 0 <= py < p['H'] and p['alpha'].getpixel((int(px), int(py))) > 40:
                return True
    return False

FILTERS = ('<filter id="halo" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">'
           '<feMorphology in="SourceAlpha" operator="dilate" radius="11" result="d"/>'
           '<feFlood flood-color="' + CREAM + '"/><feComposite in2="d" operator="in"/>'
           '<feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>'
           '<filter id="duo" color-interpolation-filters="sRGB">'
           '<feColorMatrix type="saturate" values="0"/>'
           '<feComponentTransfer><feFuncR type="linear" slope="1.18" intercept="-0.06"/>'
           '<feFuncG type="linear" slope="1.18" intercept="-0.06"/><feFuncB type="linear" slope="1.18" intercept="-0.06"/></feComponentTransfer>'
           '<feComponentTransfer><feFuncR type="table" tableValues="0.27 0.72 0.984"/>'
           '<feFuncG type="table" tableValues="0.0 0.36 0.929"/><feFuncB type="table" tableValues="0.02 0.31 0.855"/></feComponentTransfer></filter>'
           '<filter id="duohalo" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">'
           '<feColorMatrix in="SourceGraphic" type="saturate" values="0"/>'
           '<feComponentTransfer><feFuncR type="linear" slope="1.18" intercept="-0.06"/>'
           '<feFuncG type="linear" slope="1.18" intercept="-0.06"/><feFuncB type="linear" slope="1.18" intercept="-0.06"/></feComponentTransfer>'
           '<feComponentTransfer result="p"><feFuncR type="table" tableValues="0.27 0.72 0.984"/>'
           '<feFuncG type="table" tableValues="0.0 0.36 0.929"/><feFuncB type="table" tableValues="0.02 0.31 0.855"/></feComponentTransfer>'
           '<feMorphology in="SourceAlpha" operator="dilate" radius="11" result="d"/>'
           '<feFlood flood-color="' + CREAM + '"/><feComposite in2="d" operator="in"/>'
           '<feMerge><feMergeNode/><feMergeNode in="p"/></feMerge></filter>')

def build(name, faceFrac=0.33, gdy=120, chin=None, fx=None, nm=True, href=None):
    chin = chin or (880 if not (name or '').endswith('SML') else 950 + gdy)
    p = place(name, faceFrac, chin) if name else None
    if name and name.endswith('SML'):
        pass
    G = ' transform="translate(0 %s)"' % gdy
    WIDE = 'translate(563.55 0) scale(1.012 1) translate(-563.55 0)'
    o = ['<?xml version="1.0" encoding="UTF-8"?>',
         '<svg xmlns="http://www.w3.org/2000/svg" width="951.9" height="1263.1" viewBox="86.5 33.2 951.9 1263.1">',
         '<defs>' + CLIP + FILTERS +
         '<mask id="cut" maskUnits="userSpaceOnUse" x="140" y="95" width="860" height="700">'
         '<rect x="150" y="115" width="835" height="585" fill="#fff"/><path d="%s" fill="#000"/></mask></defs>' % p8,
         STAMP, '<g id="PANEL" clip-path="url(#panel)">',
         '<rect x="140" y="95" width="850" height="1150" fill="%s"/>' % RED]
    keep_dots = dots
    if p:
        f = {'halo': ' filter="url(#halo)"', 'duo': ' filter="url(#duo)"', 'duohalo': ' filter="url(#duohalo)"'}.get(fx, '')
        o.append('<image id="PHOTO" href="%s" x="%.1f" y="%.1f" width="%.1f" height="%.1f"%s/>'
                 % (href or '../photos/%s.png' % name, p['x'], p['y'], p['w'], p['h'], f))
        pad = 11 if fx and 'halo' in fx else 0
        def cov(i):
            a = els[i - 1][1]
            cx, cy, r = (float(re.search(r'%s="([\d.]+)"' % k, a).group(1)) for k in ('cx', 'cy', 'r'))
            return covered(p, cx, cy, r + pad)
        keep_dots = [i for i in dots if not cov(i)]
    o.append('<g id="GROUND"%s>' % G)
    o.append(el(6, CREAM))
    def hill(fill, dy=0, op=None):
        return el(4, fill, ' transform="translate(0 %s) %s"' % (dy, WIDE) + (' opacity="%s"' % op if op else ''))
    for k in range(6, 0, -1):
        o.append(hill(SHADE, -5 * k, round(1.0 - 0.13 * (k - 1), 2)))
    o.append(hill(LINE, -2.5)); o.append(hill(CREAM))
    o.append(el(4, CREAM, ' transform="translate(0 200) %s"' % WIDE))   # fill below the moved hill
    o.append(el(7, RED))
    o.append('</g>')
    o.append('<rect id="SWASH" x="140" y="95" width="860" height="700" fill="%s" mask="url(#cut)"/>' % CREAM)
    o.append('</g>')
    o.append(FRAME); o.append(KEYLINE)
    o.append('<g id="ART">' + ''.join(el(i, LCOL.get(i, CREAM)) for i in letters)
             + ''.join(el(i, CREAM) for i in keep_dots) + '</g>')
    if nm:
        o.append('<text x="563" y="1196" text-anchor="middle" font-family="DM Serif Display, Georgia, serif" '
                 'font-size="56" letter-spacing="13" fill="%s">HARIN</text>' % RED)
    o.append('</svg>')
    return '\n'.join(o)

if __name__ == '__main__':
    out = sys.argv[2]; name = sys.argv[3] if len(sys.argv) > 3 and sys.argv[3] != '-' else None
    kw = {}
    for a in sys.argv[4:]:
        k, v = a.split('='); kw[k] = v if k in ('fx',) else (v == '1' if k == 'nm' else float(v))
    open(out, 'w').write(build(name, **kw))
