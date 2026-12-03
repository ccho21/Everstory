# -*- coding: utf-8 -*-
# 리본 띠 그림 (2026-11-27) — Composed 사진 스티커 아래에 두르는 "Merry Christmas" 리본.
#   입력: assets/xmas_typo/merry_christmas_lettering_set_3.svg — 여섯 번째 그룹 = 가는 한 줄 글씨 (512 × 141.8)
#   출력: assets/xmas_ribbon/ribbon_merry.svg (176 × 57 단위 — 띠 154 × 51 + 양옆 꼬리 11, 꼬리는 6 아래)
#   다음: scripts/art_library/build_ribbon_art.jsx 가 templates/ribbon_art_v1.ai · art_preview/ribbon_art_v1/RIBBON_MERRY.png 로 만든다.
#   치수를 바꾸면 Everstory_range.jsx COMPOSED_RIBBONS 의 aspect 도 같이 (176 / 57).
#   실행: python3 scripts/art_library/ribbon/build_svg.py
import os, re
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.normpath(os.path.join(HERE, '..', '..', '..'))
W, H = 176.0, 57.0
BAND = (11.0, 0.0, 154.0, 51.0)            # x, y, w, h
TAIL_W, TAIL_DY, NOTCH = 23.0, 6.0, 7.0
TEXT_W, TEXT_TOP = 130.0, 7.5
RED, DRED, CREAM = '#B01F33', '#8E1728', '#F6EBDD'
src = open(os.path.join(REPO, 'assets', 'xmas_typo', 'merry_christmas_lettering_set_3.svg'), encoding='utf-8').read()
groups = re.findall(r'<g id="Generative_Object[^"]*"[^>]*>(.*?)</g>', src, flags=re.S)
paths = [d for d, f in re.findall(r'<path d="([^"]+)" fill="([^"]+)"', groups[5]) if f.lower().startswith(('#a', '#b', '#8', '#9'))]
nums = [float(v) for d in paths for v in re.findall(r'-?\d*\.?\d+(?:e-?\d+)?', d)]
assert len(paths) >= 10, len(paths)
# 글씨 틀 (브라우저 getBBox 실측, 2026-11-27): x 410.1 · y 904.9 · 512 × 141.8
LX, LY, LW, LH = 410.1, 904.9, 512.0, 141.8
k = TEXT_W / LW
tx, ty = W / 2 - TEXT_W / 2, TEXT_TOP
th = TAIL_DY + BAND[3]
out = ['<?xml version="1.0" encoding="UTF-8"?>',
       '<svg xmlns="http://www.w3.org/2000/svg" width="%g" height="%g" viewBox="0 0 %g %g">' % (W, H, W, H),
       '<g id="RIBBON_MERRY">',
       '<path d="M0 %g H%g V%g H0 L%g %g Z" fill="%s"/>' % (TAIL_DY, TAIL_W, th, NOTCH, TAIL_DY + BAND[3] / 2, DRED),
       '<path d="M%g %g H%g V%g H%g L%g %g Z" fill="%s"/>' % (W, TAIL_DY, W - TAIL_W, th, W, W - NOTCH, TAIL_DY + BAND[3] / 2, DRED),
       '<rect x="%g" y="%g" width="%g" height="%g" rx="4" fill="%s"/>' % (BAND + (RED,)),
       '<g transform="translate(%.4f %.4f) scale(%.6f) translate(%g %g)">' % (tx, ty, k, -LX, -LY)]
out += ['<path d="%s" fill="%s"/>' % (d, CREAM) for d in paths]
out += ['</g>', '</g>', '</svg>']
dst = os.path.join(REPO, 'assets', 'xmas_ribbon', 'ribbon_merry.svg')
open(dst, 'w', encoding='utf-8').write('\n'.join(out) + '\n')
print('wrote', dst, len(paths), 'paths · text %.1f × %.1f at (%.1f, %.1f)' % (TEXT_W, LH * k, tx, ty))
