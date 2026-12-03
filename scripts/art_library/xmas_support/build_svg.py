#!/usr/bin/env python3
# 크리스마스 곁들임 시트 (반 장) 그림 SVG 만들기 — assets/xmas_support/xmas_support_half_v1.svg
#
#   python3 scripts/art_library/xmas_support/build_svg.py
#
# 입력 (이 폴더):
#   layout_v1.json — 스티커마다 무엇(sym) · 가운데(cx, cy mm, 본문 왼쪽 위 기준 · y 아래) · 기울기(rot °) · 배율(k mm/원본 단위) · 원본 상자(bx by bw bh)
#                    sym: n5 = 한 줄 글자 · k2_N = 아이콘 묶음 2 의 N+1 번째(원본 색) · rS_N = 묶음 S 의 N+1 번째(색 맞춤) · star = 묶음 2 트리 꼭대기 별
#   icons.json     — 아이콘 30개를 낱개로 나눈 것 (묶음 set · 순번 i · 원본 자리 x y w h · 조각 html). assets/xmas_icons/ 의 SVG 3개에서 뽑았다
# 입력 (assets): assets/xmas_typo/merry_christmas_lettering_set_3.svg — 다섯 번째 그룹 = 한 줄 글자
# 출력: 맨 위 요소 = REF(반 장 142 x 87.5mm 사각) + S01.. (스티커마다 그룹). 1 단위 = 1pt.
# 그다음: Illustrator 에서 scripts/art_library/build_xmas_support_half.jsx → templates/xmas_support_half_v1.ai
#
# 자리(cx, cy)는 스티커 윤곽이 서로 1.5mm 이상 떨어지게 계산한 값이다. 손으로 옮기면 jsx 가 만든 칼선 간격을 다시 확인할 것.
import os, re, json, colorsys
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
MM = 2.834645

# ── 색 맞춤: 묶음 1·3 의 빨강·초록·노랑을 묶음 2 색 쪽으로, 검정은 짙은 갈색으로 (모양은 그대로) ──
def _map(hexc):
    r, g, b = [int(hexc[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    h, l, s = colorsys.rgb_to_hls(r, g, b); hd = h * 360
    if l < 0.2 and s < 0.25: return '#5B3620'                                  # black -> dark brown
    if s > 0.45 and (hd < 22 or hd > 340) and 0.25 < l < 0.62:                  # reds / orange-reds
        h2, s2, l2 = 2 / 360, min(s, 0.62), 0.46 + (l - 0.46) * 0.5
    elif s > 0.2 and 90 < hd < 170:                                             # greens
        h2, s2, l2 = 134 / 360, min(s, 0.30), 0.36 + (l - 0.36) * 0.55
    elif s > 0.6 and 22 <= hd < 55 and 0.4 < l < 0.72:                                 # orange / yellow -> gold family
        h2, s2, l2 = (38 + (hd - 38) * 0.4) / 360, min(s, 0.88), 0.62 + (l - 0.5) * 0.4
    else: return hexc
    r2, g2, b2 = colorsys.hls_to_rgb(h2, l2, s2)
    return '#%02X%02X%02X' % (round(r2 * 255), round(g2 * 255), round(b2 * 255))
def recolor_html(html):
    return re.sub(r'fill="(#[0-9a-fA-F]{6})"', lambda m: 'fill="%s"' % _map(m.group(1)), html)

# ── SVG 패스 읽기 (글자 상자 재기용) ──
_tok = re.compile(r'([MmLlHhVvCcSsZz])|([-+]?(?:\d*\.\d+|\d+)(?:[eE][-+]?\d+)?)')
def parse(d):
    """returns list of subpaths; each = (start, [ (c1,c2,p) ... ], closed)"""
    toks = [(m.group(1), m.group(2)) for m in _tok.finditer(d)]
    i = 0; cur = (0.0, 0.0); start = cur; subs = []; segs = None; cmd = None; last_c2 = None
    def num():
        nonlocal i
        v = float(toks[i][1]); i += 1; return v
    while i < len(toks):
        if toks[i][0]:
            cmd = toks[i][0]; i += 1
            if cmd in 'Zz':
                if segs is not None: subs.append((start, segs, True)); segs = None
                cur = start; last_c2 = None; continue
        c = cmd
        if c in 'Mm':
            x, y = num(), num()
            if c == 'm': x += cur[0]; y += cur[1]
            if segs is not None and segs: subs.append((start, segs, False))
            cur = (x, y); start = cur; segs = []; last_c2 = None
            cmd = 'L' if c == 'M' else 'l'; continue
        if segs is None: segs = []; start = cur
        if c in 'LlHhVv':
            if c in 'Ll':
                x, y = num(), num()
                if c == 'l': x += cur[0]; y += cur[1]
            elif c in 'Hh':
                x = num(); y = cur[1]
                if c == 'h': x += cur[0]
            else:
                y = num(); x = cur[0]
                if c == 'v': y += cur[1]
            p = (x, y)
            c1 = (cur[0] + (p[0] - cur[0]) / 3, cur[1] + (p[1] - cur[1]) / 3)
            c2 = (cur[0] + 2 * (p[0] - cur[0]) / 3, cur[1] + 2 * (p[1] - cur[1]) / 3)
            segs.append((cur, c1, c2, p)); cur = p; last_c2 = None
        elif c in 'Cc':
            v = [num() for _ in range(6)]
            if c == 'c': v = [v[0] + cur[0], v[1] + cur[1], v[2] + cur[0], v[3] + cur[1], v[4] + cur[0], v[5] + cur[1]]
            segs.append((cur, (v[0], v[1]), (v[2], v[3]), (v[4], v[5]))); last_c2 = (v[2], v[3]); cur = (v[4], v[5])
        elif c in 'Ss':
            v = [num() for _ in range(4)]
            if c == 's': v = [v[0] + cur[0], v[1] + cur[1], v[2] + cur[0], v[3] + cur[1]]
            c1 = (2 * cur[0] - last_c2[0], 2 * cur[1] - last_c2[1]) if last_c2 else cur
            segs.append((cur, c1, (v[0], v[1]), (v[2], v[3]))); last_c2 = (v[0], v[1]); cur = (v[2], v[3])
        else:
            raise ValueError('cmd ' + c)
    if segs: subs.append((start, segs, False))
    return subs
def _split(seg, t=0.5):
    p0, p1, p2, p3 = seg
    L = lambda a, b: (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
    a, b, c = L(p0, p1), L(p1, p2), L(p2, p3); d, e = L(a, b), L(b, c); f = L(d, e)
    return (p0, a, d, f), (f, e, c, p3)
def subdivide(seg, n):
    out = [seg]
    for _ in range(n):
        out = [h for s in out for h in _split(s)]
    return out
def transform(d, fn, n=2):
    out = ''
    for start, segs, closed in parse(d):
        pts = [h for s in segs for h in subdivide(s, n)]
        if not pts: continue
        out += 'M%.2f,%.2f' % fn(pts[0][0])
        for p0, p1, p2, p3 in pts:
            a, b, c = fn(p1), fn(p2), fn(p3)
            out += 'C%.2f,%.2f %.2f,%.2f %.2f,%.2f' % (a[0], a[1], b[0], b[1], c[0], c[1])
        if closed: out += 'Z'
    return out
def bbox(d):
    xs, ys = [], []
    for start, segs, closed in parse(d):
        for s in segs:
            for h in subdivide(s, 2):
                for p in h: xs.append(p[0]); ys.append(p[1])
    return min(xs), min(ys), max(xs), max(ys)

# ── 그림 조립 ──
icons = {(ic['set'], ic['i']): ic for ic in json.load(open(os.path.join(HERE, 'icons.json'), encoding='utf-8'))}
pack = json.load(open(os.path.join(HERE, 'layout_v1.json'), encoding='utf-8'))['placed']
s3f = open(os.path.join(REPO, 'assets', 'xmas_typo', 'merry_christmas_lettering_set_3.svg'), encoding='utf-8').read()
G5 = re.findall(r'<g id="Generative_Object[^"]*"[^>]*>(.*?)</g>', s3f, flags=re.S)[4]
N5 = [d for d, f in re.findall(r'<path d="([^"]+)" fill="([^"]+)"', G5) if f.lower().startswith(('#a', '#b', '#8'))]
n5bb = [bbox(d) for d in N5]
N5X, N5Y = min(b[0] for b in n5bb), min(b[1] for b in n5bb)
def clean(h): return re.sub(r'\s(id|data-name)="[^"]*"', '', h)
star = None; t = icons[(2, 4)]
for d, f in re.findall(r'<path d="([^"]+)" fill="(#[0-9a-fA-F]{6})"', t['html']):
    r, g, b = int(f[1:3], 16), int(f[3:5], 16), int(f[5:7], 16)
    if r > 200 and g > 150 and b < 130: star = (d, f)
def inner(sym):
    if sym == 'n5':
        return '<g transform="translate(%.3f %.3f)">%s</g>' % (-N5X, -N5Y, ''.join('<path d="%s" fill="#B01F33"/>' % d for d in N5)), 'LETTERING'
    if sym == 'star':
        return '<g transform="translate(%.3f %.3f)"><path d="%s" fill="%s"/></g>' % (-t['x'], -t['y'], star[0], star[1]), 'STAR'
    m = re.match(r'([kr])(\d)_(\d+)', sym); st, i = int(m.group(2)), int(m.group(3)); ic = icons[(st, i)]
    h = clean(ic['html'])
    if m.group(1) == 'r': h = recolor_html(h)
    return '<g transform="translate(%.3f %.3f)">%s</g>' % (-ic['x'], -ic['y'], h), '%d-%d' % (st, i + 1)
W, H = 142 * MM, 87.5 * MM
out = ['<?xml version="1.0" encoding="UTF-8"?>',
       '<svg xmlns="http://www.w3.org/2000/svg" width="%.4f" height="%.4f" viewBox="0 0 %.4f %.4f">' % (W, H, W, H),
       '<rect id="REF" x="0" y="0" width="%.4f" height="%.4f" fill="#FFFFFF"/>' % (W, H)]
names = []
for n, p in enumerate(pack):
    body, label = inner(p['sym'])
    sx = -p['k'] if p.get('flip') else p['k']
    tr = 'scale(%.6f) translate(%.4f %.4f) rotate(%s) scale(%.6f %.6f) translate(%.4f %.4f)' % (MM, p['cx'], p['cy'], p['rot'], sx, p['k'], -(p['bx'] + p['bw'] / 2), -(p['by'] + p['bh'] / 2))
    sid = 'S%02d' % (n + 1)
    out.append('<g id="%s" transform="%s">%s</g>' % (sid, tr, body))
    names.append({'id': sid, 'what': label, 'src': p['id'], 'cx': round(p['cx'], 2), 'cy': round(p['cy'], 2), 'long': round(max(p['bw'], p['bh']) * p['k'] + 3, 1)})
out.append('</svg>')
txt = '\n'.join(out)
OUT = os.path.join(REPO, 'assets', 'xmas_support', 'xmas_support_half_v1.svg')
open(OUT, 'w', encoding='utf-8').write(txt)
print(len(pack), 'stickers ->', OUT)
for nm in names: print(' ', nm['id'], nm['what'], 'centre', nm['cx'], nm['cy'], 'long', nm['long'])
