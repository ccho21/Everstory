# Rebuild the Firefly stamp SVG: uniform perforation, unified colours, clean inner panel.
import re, sys, math
src, out_dir = sys.argv[1], sys.argv[2]
s = open(src).read()
body = s[s.find('</metadata>') + len('</metadata>'):]
els = re.findall(r'<(path|circle)\b([^>]*)/>', body)   # file order, rect excluded

CREAM, RED = '#FBEDDA', '#910203'
LINE, SHADE = '#DEC7AA', '#EFDABF'
def col(fill):
    r, g, b = int(fill[1:3], 16), int(fill[3:5], 16), int(fill[5:7], 16)
    return RED if r < 0xB0 and g < 0x20 else CREAM

def el(i, fill=None, extra=''):
    tag, attrs = els[i - 1]
    f = re.search(r'fill="([^"]*)"', attrs).group(1)
    attrs = re.sub(r'\sfill="[^"]*"', '', attrs).strip()
    return '<%s %s fill="%s"%s/>' % (tag, attrs, fill or col(f), extra)

# ---- perforated outline (same outer box as the original: 86.5,33.2 951.9x1263.1)
X0, Y0, W, H = 86.5, 33.2, 951.9, 1263.1
X1, Y1 = X0 + W, Y0 + H
R, D0, RC = 24.7, 3.3, 25.0            # notch circle radius, centre inset, corner bite
HW = math.sqrt(R * R - D0 * D0)
NT, NS = 10, 14                        # notches top/bottom, left/right
PT, PS = W / (NT + 1), H / (NS + 1)
def f(v): return ('%.2f' % v).rstrip('0').rstrip('.')
notch = 'A%s %s 0 1 0 ' % (f(R), f(R))
corner = 'A%s %s 0 0 0 ' % (f(RC), f(RC))
d = ['M%s %s' % (f(X0 + RC), f(Y0))]
for k in range(1, NT + 1):                       # top, left->right
    cx = X0 + k * PT
    d.append('L%s %s' % (f(cx - HW), f(Y0))); d.append(notch + '%s %s' % (f(cx + HW), f(Y0)))
d.append('L%s %s' % (f(X1 - RC), f(Y0))); d.append(corner + '%s %s' % (f(X1), f(Y0 + RC)))
for k in range(1, NS + 1):                       # right, top->bottom
    cy = Y0 + k * PS
    d.append('L%s %s' % (f(X1), f(cy - HW))); d.append(notch + '%s %s' % (f(X1), f(cy + HW)))
d.append('L%s %s' % (f(X1), f(Y1 - RC))); d.append(corner + '%s %s' % (f(X1 - RC), f(Y1)))
for k in range(NT, 0, -1):                       # bottom, right->left
    cx = X0 + k * PT
    d.append('L%s %s' % (f(cx + HW), f(Y1))); d.append(notch + '%s %s' % (f(cx - HW), f(Y1)))
d.append('L%s %s' % (f(X0 + RC), f(Y1))); d.append(corner + '%s %s' % (f(X0), f(Y1 - RC)))
for k in range(NS, 0, -1):                       # left, bottom->top
    cy = Y0 + k * PS
    d.append('L%s %s' % (f(X0), f(cy + HW))); d.append(notch + '%s %s' % (f(X0), f(cy - HW)))
d.append('L%s %s' % (f(X0), f(Y0 + RC))); d.append(corner + '%s %s' % (f(X0 + RC), f(Y0)) + 'Z')
STAMP = '<path id="STAMP" d="%s" fill="%s"/>' % (' '.join(d), CREAM)

# ---- inner panel: one clean rounded rectangle (red panel's own corner r=11)
PX, PY, PW, PH, PR = 147.2, 101.3, 831.7, 1130.7, 11
PANEL = '<rect x="%s" y="%s" width="%s" height="%s" rx="%s"' % (PX, PY, PW, PH, PR)

def rr(x, y, w, h, r):
    return ('M%s %sH%sA%s %s 0 0 1 %s %sV%sA%s %s 0 0 1 %s %sH%sA%s %s 0 0 1 %s %sV%sA%s %s 0 0 1 %s %sZ'
            % tuple(f(v) for v in (x + r, y, x + w - r, r, r, x + w, y + r, y + h - r, r, r, x + w - r, y + h,
                                   x + r, r, r, x, y + h - r, y + r, r, r, x + r, y)))
panel_d = rr(PX, PY, PW, PH, PR)

letters = [9, 10, 11, 12, 13, 19, 35, 37, 39, 36, 38, 40]
dots = list(range(14, 35)); dots.remove(19)
art_top = ''.join(el(i) for i in letters) + ''.join(el(i) for i in dots)

def build(variant):
    o = []
    o.append('<?xml version="1.0" encoding="UTF-8"?>')
    o.append('<svg xmlns="http://www.w3.org/2000/svg" width="%s" height="%s" viewBox="%s %s %s %s">'
             % (f(W), f(H), f(X0), f(Y0), f(W), f(H)))
    # clip sits 1.5 outside the frame hole, so its anti-aliased edge stays hidden under the frame
    o.append('<defs><clipPath id="panel"><path d="%s"/></clipPath></defs>' % rr(PX - 1.5, PY - 1.5, PW + 3, PH + 3, PR + 1.5))
    o.append(STAMP)
    o.append('<g id="PANEL" clip-path="url(#panel)">')
    o.append(PANEL + ' fill="%s"/>' % CREAM)
    o.append(el(6))                                   # back snow + trees
    # front hill (p4) is widened past the panel so its copies never leave a seam at the sides
    WIDE = 'translate(563.55 0) scale(1.012 1) translate(-563.55 0)'
    def hill(fill=None, dy=0, op=None):
        t = ' transform="translate(0 %s) %s"' % (dy, WIDE)
        return el(4, fill, t + (' opacity="%s"' % op if op else ''))
    if variant == 'A':
        o.append(hill(LINE, -4))                      # even hill line
    else:
        for k in range(6, 0, -1):                     # soft shade fading up the back hill
            o.append(hill(SHADE, -5 * k, round(1.0 - 0.13 * (k - 1), 2)))
        o.append(hill(LINE, -2.5))
    o.append(hill())                                  # front hill
    o.append(el(7)); o.append(el(8))                  # red sky (+ tree gap patch)
    o.append('</g>')
    o.append('<path id="FRAME" fill-rule="evenodd" fill="%s" d="%s %s"/>' % (CREAM, ' '.join(d), panel_d))
    o.append('<path id="KEYLINE" fill="none" stroke="%s" stroke-width="2.5" d="%s"/>' % (LINE, panel_d))
    o.append('<g id="ART">' + art_top + '</g>')
    if variant == 'B':
        o.append('<text x="563" y="1158" text-anchor="middle" font-family="DM Serif Display, Georgia, serif" '
                 'font-size="62" letter-spacing="14" fill="%s">HARIN</text>' % RED)
        o.append('<text x="563" y="1205" text-anchor="middle" font-family="DM Serif Display, Georgia, serif" '
                 'font-size="26" letter-spacing="10" fill="%s">· 2026 ·</text>' % RED)
    o.append('</svg>')
    return '\n'.join(o)

for v in ('A', 'B'):
    open('%s/stamp_%s.svg' % (out_dir, v), 'w').write(build(v))
print('pitch top %.1f side %.1f, notches %d/%d' % (PT, PS, NT, NS))
