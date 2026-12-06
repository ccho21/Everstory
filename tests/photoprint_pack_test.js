// Everstory_photoprint.jsx 배치 계산(guillotine 패킹 + 빈 곳 채우기) 검사.
//
// 실행 (저장소 루트에서): node tests/photoprint_pack_test.js [Everstory_photoprint.jsx 경로]
//
// 매번 실제 소스에서 함수·상수를 메모리로 뽑아 쓴다 — 저장소에 사본을 남기지 않아 낡은 사본으로 통과할 수 없다.
// 보는 것: 칸 겹침·간격 · 여백 침범 · 칸 크기(그대로 또는 90°) · 정한 장수 · 끝에서 끝으로 자르기만으로
// 떼어낼 수 있는지(재단기) · 격자 수준으로 들어가는지(2.5×3.5″ Letter 8칸, 4×6 인화지 2×3 4칸, 증명사진 3×4cm —
// 칸 방향 자유만 쓰던 첫 버전이 7칸·3칸이었다, 2026-11-14) · 무작위 200번.
// Illustrator 그리기(클립·재단 표시·칼선)는 여기서 못 본다 — tests/README.md 의 osascript 방법으로 따로.

const fs = require('fs');
const path = require('path');

const SRC_PATH = process.argv[2] || path.join(__dirname, '..', 'Everstory_photoprint.jsx');
const src = fs.readFileSync(SRC_PATH, 'utf8');

function grab(name) {
  const i = src.indexOf('function ' + name + '(');
  if (i < 0) throw new Error('추출 누락 — 함수 ' + name + ' 이 소스에 없다');
  let d = 0;
  for (let k = src.indexOf('{', i); k < src.length; k++) {
    if (src[k] === '{') d++;
    else if (src[k] === '}') { d--; if (d === 0) return src.slice(i, k + 1); }
  }
  throw new Error('함수 끝을 못 찾음: ' + name);
}
function grabVar(name) {
  const m = src.match(new RegExp('var ' + name + ' = ([^;]+);'));
  if (!m) throw new Error('추출 누락 — 상수 ' + name + ' 이 소스에 없다');
  return 'var ' + name + ' = ' + m[1] + ';';
}
const code = ['EPS', 'PACK_RULES', 'PACK_CHOICES', 'PACK_ROTS', 'MAX_PAGES'].map(grabVar).join('\n') + '\n' +
  ['_packAll', '_packOnce', '_findSpot', '_spotBetter', '_placeIn', '_pushFree', '_pageOffset'].map(grab).join('\n') +
  '\nmodule.exports = { _packAll, _pageOffset };';
const mod = { exports: {} };
new Function('module', code)(mod);
const { _packAll, _pageOffset } = mod.exports;

const IN = 25.4;
const TOL = 1e-6;
let fails = 0;

// 끝에서 끝으로 자르기만으로 모든 칸을 떼어낼 수 있는지 (간격을 붙인 칸 기준).
function guillotine(rs) {
  if (rs.length <= 1) return true;
  const xs = [...new Set(rs.map(r => r.x + r.w))], ys = [...new Set(rs.map(r => r.y + r.h))];
  for (const c of xs) {
    const L = rs.filter(r => r.x + r.w <= c + TOL), R = rs.filter(r => r.x >= c - TOL);
    if (L.length && R.length && L.length + R.length === rs.length) return guillotine(L) && guillotine(R);
  }
  for (const c of ys) {
    const T = rs.filter(r => r.y + r.h <= c + TOL), B = rs.filter(r => r.y >= c - TOL);
    if (T.length && B.length && T.length + B.length === rs.length) return guillotine(T) && guillotine(B);
  }
  return false;
}

// 문제 목록을 돌려준다 (빈 배열 = 통과). R.ok 가 아닌 경우는 부르기 전에 거른다.
function problems(R, entries, o, expect) {
  const errs = [];
  const req = entries.map(() => 0);
  R.pages.forEach((pg, pi) => {
    const off = _pageOffset(pg, R.paperW, R.paperH, o.margin);
    const its = pg.items.map(it => Object.assign({}, it, { X: off.x + it.x, Y: off.y + it.y }));
    its.forEach(it => {
      const e = entries[it.e];
      const same = Math.abs(it.w - e.w) < TOL && Math.abs(it.h - e.h) < TOL;
      const turned = Math.abs(it.w - e.h) < TOL && Math.abs(it.h - e.w) < TOL;
      if (!same && !turned) errs.push('p' + pi + ' 크기 틀림');
      if (it.X < o.margin - TOL || it.Y < o.margin - TOL ||
          it.X + it.w > R.paperW - o.margin + TOL || it.Y + it.h > R.paperH - o.margin + TOL) errs.push('p' + pi + ' 여백 침범');
      if (!it.fill) req[it.e]++;
    });
    for (let a = 0; a < its.length; a++) {
      for (let b = a + 1; b < its.length; b++) {
        const A = its[a], B = its[b];
        const sepX = A.X + A.w + o.gap <= B.X + TOL || B.X + B.w + o.gap <= A.X + TOL;
        const sepY = A.Y + A.h + o.gap <= B.Y + TOL || B.Y + B.h + o.gap <= A.Y + TOL;
        if (!sepX && !sepY) errs.push('p' + pi + ' 겹침/간격 부족');
      }
    }
    if (!guillotine(its.map(i => ({ x: i.X, y: i.Y, w: i.w + o.gap, h: i.h + o.gap })))) errs.push('p' + pi + ' 끝까지 자를 수 없음');
  });
  entries.forEach((e, i) => { if (req[i] !== e.count) errs.push('장수 ' + i + ': ' + req[i] + '≠' + e.count); });
  if (expect.pages !== undefined && expect.pages !== R.pages.length) errs.push('대지 ' + R.pages.length + '≠' + expect.pages);
  if (expect.minPerPage !== undefined && R.pages[0].items.length < expect.minPerPage) {
    errs.push('첫 장 ' + R.pages[0].items.length + '칸 < ' + expect.minPerPage);
  }
  return [...new Set(errs)];
}

function check(name, entries, o, expect) {
  expect = expect || {};
  const R = _packAll(entries, o);
  if (!R.ok) {
    const ok = !!expect.fail;
    if (!ok) fails++;
    console.log((ok ? 'ok  ' : 'FAIL') + ' ' + name + ' → 못 함: ' + R.reason);
    return;
  }
  const errs = expect.fail ? ['못 해야 하는데 됐다'] : problems(R, entries, o, expect);
  if (errs.length) fails++;
  const fill = entries.map(() => 0);
  R.pages.forEach(p => p.items.forEach(it => { if (it.fill) fill[it.e]++; }));
  const used = R.pages.reduce((s, p) => s + p.items.reduce((t, it) => t + it.w * it.h, 0), 0);
  const pct = Math.round(100 * used / (R.pages.length * R.paperW * R.paperH));
  console.log((errs.length ? 'FAIL' : 'ok  ') + ' ' + name + ' → 대지 ' + R.pages.length + (R.paperLand ? ' 가로' : ' 세로') +
    ' · 칸 ' + R.pages.map(p => p.items.length).join('/') + ' · 채움 ' + fill.join(',') + ' · 면적 ' + pct + '%' +
    (errs.length ? '  ' + errs.join(', ') : ''));
}

const LETTER = { paperW: 215.9, paperH: 279.4, orient: 0, margin: 5, gap: 3 };
const E = (w, h, count) => ({ w: w * IN, h: h * IN, count });

check('4×6 ×5', [E(4, 6, 5)], Object.assign({}, LETTER, { fillPage: false }), { pages: 3 });
check('2.5×3.5 ×8 = 격자 8칸', [E(2.5, 3.5, 8)], Object.assign({}, LETTER, { fillPage: false }), { pages: 1 });
check('2.5×3.5 1장 + 빈 곳 채우기 ≥ 8칸', [E(2.5, 3.5, 1)], Object.assign({}, LETTER, { fillPage: true }), { pages: 1, minPerPage: 8 });
check('5×7 + 2.5×3.5 ×4 = 한 장', [E(5, 7, 1), E(2.5, 3.5, 4)], Object.assign({}, LETTER, { fillPage: false }), { pages: 1 });
check('5×7 + 2.5×3.5 ×4 + 채우기', [E(5, 7, 1), E(2.5, 3.5, 4)], Object.assign({}, LETTER, { fillPage: true }), { pages: 1 });
// 면적 합 105in² > Letter 인쇄 영역(여백 5mm) 86in² — 원래 한 장에 못 들어간다.
check('5×7 + 3.5×5 ×2 + 2.5×3.5 ×4 = 두 장', [E(5, 7, 1), E(3.5, 5, 2), E(2.5, 3.5, 4)], Object.assign({}, LETTER, { fillPage: true }), { pages: 2 });
check('4×6 사진 3장 각 1장 + 채우기', [E(4, 6, 1), E(4, 6, 1), E(4, 6, 1)], Object.assign({}, LETTER, { fillPage: true }), { pages: 2 });
check('4×6 + 2×2 섞기 + 채우기', [E(4, 6, 1), E(2, 2, 1)], Object.assign({}, LETTER, { fillPage: true }), { pages: 1 });
check('4×6 인화지 · 여백 0 · 간격 0 에 2×3 채우기 = 4칸', [E(2, 3, 1)],
  { paperW: 101.6, paperH: 152.4, orient: 0, margin: 0, gap: 0, fillPage: true }, { pages: 1, minPerPage: 4 });
check('8×10 은 5×7 인화지에 못 들어간다', [E(8, 10, 1)],
  { paperW: 127, paperH: 177.8, orient: 0, margin: 5, gap: 3, fillPage: true }, { fail: true });
// 한국 증명사진(반명함 3×4cm) — 격자 최대: Letter 6×6 = 36칸 · 4×6 인화지(여백 5 · 간격 3) 돌려서 2×4 = 8칸.
const MM = (w, h, count) => ({ w: w, h: h, count });
check('증명사진 3×4cm 1장 + 채우기 Letter ≥ 36칸', [MM(30, 40, 1)], Object.assign({}, LETTER, { fillPage: true }), { pages: 1, minPerPage: 36 });
check('증명사진 3×4cm 1장 + 채우기 4×6 인화지 ≥ 8칸', [MM(30, 40, 1)],
  { paperW: 101.6, paperH: 152.4, orient: 0, margin: 5, gap: 3, fillPage: true }, { pages: 1, minPerPage: 8 });
check('4×6 + 증명사진 섞기 + 채우기', [E(4, 6, 1), MM(30, 40, 2)], Object.assign({}, LETTER, { fillPage: true }), { pages: 1 });
check('가로 고정 용지', [E(4, 6, 2)], Object.assign({}, LETTER, { orient: 2, fillPage: false }), {});

// 무작위 200번 — 겹침·여백·장수·끝까지 자르기 (실패한 경우만 출력)
let seed = 7;
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const PRE = [[2, 2], [2, 3], [2.5, 3.5], [3, 3], [3.5, 5], [4, 4], [4, 6], [5, 7]];
const PAPERS = [[215.9, 279.4], [210, 297], [329, 483], [148, 210]];
let runs = 0, randFails = 0;
for (let t = 0; t < 200; t++) {
  const n = 1 + Math.floor(rnd() * 8), ents = [];
  const pp = PAPERS[Math.floor(rnd() * PAPERS.length)];
  for (let i = 0; i < n; i++) {
    const p = PRE[Math.floor(rnd() * PRE.length)];
    ents.push(E(p[0], p[1], 1 + Math.floor(rnd() * 3)));
  }
  const o = { paperW: pp[0], paperH: pp[1], orient: Math.floor(rnd() * 3),
    margin: rnd() < 0.3 ? 0 : 5, gap: rnd() < 0.3 ? 0 : 3, fillPage: rnd() < 0.6 };
  const R = _packAll(ents, o);
  if (!R.ok) continue;   // A5 에 5×7 처럼 원래 안 들어가는 조합
  runs++;
  const errs = problems(R, ents, o, {});
  if (errs.length) {
    randFails++;
    fails++;
    console.log('FAIL 무작위 #' + t + ' ' + JSON.stringify(o) + ' ' + errs.join(', '));
  }
}
console.log((randFails ? 'FAIL' : 'ok  ') + ' 무작위 ' + runs + '번 중 실패 ' + randFails);

console.log(fails ? ('실패 ' + fails) : '전부 통과');
process.exit(fails ? 1 : 0);
