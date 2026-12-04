// 자동 배치 맞물림 (2026-12-04 사용자 "응, 시작") — 칼선 윤곽이 있으면 엔진이 박스 대신 윤곽끼리 간격으로 놓는다.
//   · 윤곽 없음 · 격자 = 예전 박스 배치 그대로
//   · 맞물린 판 = Illustrator 엄격 검사(자기 칼선) 통과 + 보드 검사(여유 0.3mm) 위반 0 — 스타일 · 좌우 바꿈 · 섞기 · 리본
//   · 박스로는 안 되는 자리를 실제로 쓴다 · 장수가 는다 · 같은 종류 안 장수 차이는 그대로
//   · 리본은 사진에 실어도(보드) extras 로 줘도 같은 판
//   · 실루엣 어림 윤곽(_composedMaskOutline) — 가장 큰 덩어리 · 칼선 박스 · 넓이 · 여유(pad)가 실제 칼선과의 차이를 덮는다
// node sim/range_nest_test.js
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process'), assert = require('assert');
const ROOT = path.resolve(__dirname, '..'), SOURCE = path.join(ROOT, 'Everstory_range.jsx');
const before = fs.readFileSync(SOURCE);
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'everstory-nest-test-'));
const extracted = path.join(dir, 'range.js');
cp.execFileSync(process.execPath, [path.join(__dirname, 'extract_all.js'), SOURCE, extracted]);
global.RGBColor = function () {};
const P = require(extracted), M = P.MM_TO_PT;
const BIN = P._composedPreviewBin(), W = BIN.w, H = BIN.h, G = P.GAP_DEFAULT_MM * M, RIM = 1 * M;
let checks = 0;
const chk = (name, cond, extra) => { console.log((cond ? '✅ ' : '❌ ') + name + (extra ? '   ' + extra : '')); assert(cond, name); checks++; };
const wire = x => JSON.parse(JSON.stringify(x));
const ok = fn => { try { fn(); return ''; } catch (e) { return e.message; } };

// ── 윤곽 (칼선 박스 0~1, y 아래로) ──
const arc = (cx, cy, rx, ry, a0, a1, n) => Array.from({ length: n + 1 }, (_, k) => {
  const a = (a0 + (a1 - a0) * k / n) * Math.PI / 180;
  return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
});
const clamp01 = pts => pts.map(([u, v]) => [Math.min(1, Math.max(0, u)), Math.min(1, Math.max(0, v))]);
// 윗몸 — 머리(위 가운데 원) + 어깨(아래 넓게). 위 양쪽 모서리가 빈다 (실제 누끼에서 가장 흔한 모양).
const BUST = clamp01([[0, 1], [0, 0.86], [0.1, 0.68], [0.28, 0.6]].concat(arc(0.5, 0.31, 0.3, 0.31, 150, 390, 16)).concat([[0.72, 0.6], [0.9, 0.68], [1, 0.86], [1, 1]]));
// 얼굴 — 타원
const FACE = arc(0.5, 0.5, 0.5, 0.5, 0, 360, 28).slice(0, 28);
// 전신 — 머리 + 좁은 몸 + 벌린 다리 (가운데 아래가 빈다)
const FULL = clamp01([[0.12, 1], [0.22, 0.55], [0.08, 0.42], [0.3, 0.26]].concat(arc(0.5, 0.13, 0.17, 0.13, 150, 390, 10))
  .concat([[0.7, 0.26], [0.92, 0.42], [0.78, 0.55], [0.88, 1], [0.6, 1], [0.5, 0.72], [0.4, 1]]));
const SHAPE = { upper: BUST, face: FACE, full: FULL };

const SETS = [
  { a: [0.8, 0.85, 0.78, 0.9, 0.82, 0.75], t: ['upper', 'upper', 'upper', 'upper', 'upper', 'upper'] },
  { a: [0.42, 0.8, 1.0, 0.85, 0.5, 0.95], t: ['full', 'upper', 'face', 'upper', 'full', 'face'] },
  { a: [0.85, 1.0, 0.9], t: ['upper', 'face', 'upper'] },
];
const pairsOf = (set, opt) => set.a.map((a, i) => {
  const q = { base: 'N' + i, aspect: a, cutAspect: a, shotType: set.t[i] };
  if (opt.outline) Object.defineProperty(q, 'outline', { value: opt.outline(i, set.t[i]), enumerable: false });
  if (opt.pad) Object.defineProperty(q, 'outlinePad', { value: opt.pad, enumerable: false });
  if (opt.ribbon) q.ribbon = opt.ribbon;
  if (opt.balance) q.balance = true;
  return q;
});
const hero = P._composedHero('SANVI', W, G, 'retro');
const extrasOf = (layout, sheet, ribbon) => Object.assign(P._composedPackExtras(hero.spec, RIM, layout, sheet), ribbon ? { ribbon } : {});
const layoutOf = (style, mirror, seed) => ({ style, namePos: P._composedResolveNamePos(style, 'auto'), mirror, seed });
const pack = (set, opt, layout, extraRibbon) => P._packComposed(pairsOf(set, opt), 0, W, H, G, extrasOf(layout, 0, extraRibbon));
// Illustrator 쪽 — 넘겨받은 자리 + 자기 칼선(trueOutline)으로 엄격 검사 / 보드 쪽 — 여유 포함 검사
const strict = (res, set, opt, ribbon) => P._composedManualRes(wire(P._composedManualSheet(res)), pairsOf(set, opt), 0, W, H, G,
  extrasOf(res.layout, 0, ribbon));
const board = (res, set, opt, ribbon) => P._composedManualRes(wire(P._composedManualSheet(res)), pairsOf(set, opt), 0, W, H, G,
  extrasOf(res.layout, 0, ribbon), true);
const boxClash = res => {            // 박스(칸)끼리 간격이 모자라는 쌍 — 맞물림이 아니면 0 이다
  let n = 0;
  for (let i = 0; i < res.placed.length; i++) for (let j = i + 1; j < res.placed.length; j++) {
    const a = res.placed[i], b = res.placed[j];
    const dx = Math.max(a.x - (b.x + b.w), b.x - (a.x + a.w)), dy = Math.max(a.y - (b.y + b.h), b.y - (a.y + a.h));
    if (dx < G - 1e-6 && dy < G - 1e-6) n++;
  }
  return n;
};
const spread = res => {             // 같은 종류 안 장수 차이 (가장 큰 값)
  const by = {};
  res.counts.forEach((c, i) => { const t = res.types ? res.types[i] : ''; (by[t] = by[t] || []).push(c); });
  return Math.max.apply(null, Object.keys(by).map(t => Math.max.apply(null, by[t]) - Math.min.apply(null, by[t])));
};

console.log('══ 윤곽이 없거나 격자면 예전 박스 배치 그대로 ══');
{
  let same = 0, n = 0, nestedOff = true;
  for (const set of SETS) for (const st of P.COMPOSED_STYLES) {
    const lay = layoutOf(st.key, false, 0);
    const box = pack(set, {}, lay);
    if (box.nested) nestedOff = false;
    if (st.key === 'grid') {
      const withOl = pack(set, { outline: (i, t) => SHAPE[t] }, lay);
      n++;
      if (withOl.sig === box.sig && !withOl.nested) same++;
    }
  }
  chk('윤곽이 없으면 맞물림을 안 켠다 (모든 스타일)', nestedOff);
  chk('격자는 윤곽이 있어도 박스 배치 그대로 — 같은 지문', same === n && n === SETS.length, `${same}/${n}`);
  const bad = pack(SETS[0], { outline: () => [[0, 0], [1, 0]] }, layoutOf('center', false, 0));
  const tiny = pack(SETS[0], { outline: () => [[0, 0], [0.1, 0], [0, 0.1]] }, layoutOf('center', false, 0));
  chk('이상한 윤곽(꼭짓점 2개 · 넓이 5% 미만)은 무시 — 박스 배치', !bad.nested && !tiny.nested &&
      bad.sig === pack(SETS[0], {}, layoutOf('center', false, 0)).sig);
}

console.log('══ 맞물린 판 = Illustrator 엄격 검사 통과 · 보드 위반 0 ══');
{
  const rbKey = P.COMPOSED_RIBBONS && P.COMPOSED_RIBBONS.length ? P.COMPOSED_RIBBONS[0].key : '';
  let n = 0, fail = '', clash = 0, boxN = 0, nestN = 0, tBox = 0, tNest = 0, spreadWorse = 0;
  for (const set of SETS) for (const st of P.COMPOSED_STYLES) {
    if (st.key === 'grid') continue;
    for (const v of [{ m: false, s: 0 }, { m: true, s: 0 }, { m: false, s: 3 }]) for (const rb of rbKey ? ['', rbKey] : ['']) {
      const lay = layoutOf(st.key, v.m, v.s), opt = { outline: (i, t) => SHAPE[t], ribbon: rb, balance: true };
      let t0 = Date.now();
      const res = pack(set, opt, lay);
      tNest += Date.now() - t0;
      t0 = Date.now();
      const box = pack(set, { ribbon: rb, balance: true }, lay);
      tBox += Date.now() - t0;
      n++;
      const tag = `${set.a.length}장 ${st.key}${v.m ? ' mirror' : ''}${v.s ? ' seed' + v.s : ''}${rb ? ' 리본' : ''}`;
      if (!res.nested && !fail) fail = tag + ': 맞물림 안 켜짐';
      const e1 = ok(() => strict(res, set, { outline: (i, t) => SHAPE[t] }, rb));
      if (e1 && !fail) fail = tag + ': 엄격 검사 ' + e1;
      const iss = board(res, set, { outline: (i, t) => SHAPE[t] }, rb).issues;
      if (iss.length && !fail) fail = tag + ': 보드 위반 ' + iss.length;
      if (strict(res, set, { outline: (i, t) => SHAPE[t] }, rb).sig !== P._composedManualRes(P._composedManualSheet(res), pairsOf(set, { outline: (i, t) => SHAPE[t] }), 0, W, H, G, extrasOf(res.layout, 0, rb), true).sig && !fail) fail = tag + ': 지문 다름';
      clash += boxClash(res) > 0 ? 1 : 0;
      boxN += box.placed.length;
      nestN += res.placed.length;
      if (spread(res) > Math.max(1, spread(box))) spreadWorse++;
    }
  }
  chk(`${n}판 모두 엄격 검사 통과 · 보드 위반 0 (좌우 바꿈 · 섞기 · 리본 포함)`, !fail, fail);
  chk('박스 간격으로는 안 되는 자리를 실제로 쓴다', clash >= n / 2, `${clash}/${n}판`);
  chk('장수가 는다 (박스 대비 +8% 이상)', nestN >= boxN * 1.08, `박스 ${boxN} → 맞물림 ${nestN} (+${Math.round((nestN / boxN - 1) * 100)}%)`);
  chk('같은 종류 안 장수 차이는 박스보다 나빠지지 않는다 (차이 ≤ 1 은 허용)', spreadWorse === 0, `${spreadWorse}판`);
  console.log(`   시간 — 박스 ${(tBox / n).toFixed(1)}ms · 맞물림 ${(tNest / n).toFixed(1)}ms (판당 평균)`);
  chk('같은 입력 → 같은 판 (맞물림도 결정적)', pack(SETS[1], { outline: (i, t) => SHAPE[t] }, layoutOf('sides', true, 2)).sig ===
      pack(SETS[1], { outline: (i, t) => SHAPE[t] }, layoutOf('sides', true, 2)).sig);
  if (rbKey) {
    const lay = layoutOf('center', false, 0), opt = { outline: (i, t) => SHAPE[t] };
    const viaPairs = pack(SETS[0], Object.assign({ ribbon: rbKey }, opt), lay), viaExtras = pack(SETS[0], opt, lay, rbKey);
    chk('리본: 사진에 실어도(보드) extras 로 줘도 같은 판', viaPairs.sig === viaExtras.sig && viaPairs.ribbon === rbKey);
    // 전신(아래가 좁다) — 흰 판이 아래 모서리를 채워 맞물림 자리가 줄어든다. 윗몸은 아래가 이미 꽉 차 같은 판일 수 있다.
    const FB = { a: [0.45, 0.5, 0.42, 0.48, 0.46, 0.5], t: ['full', 'full', 'full', 'full', 'full', 'full'] };
    let differ = 0, rbBad = '';
    for (const st of P.COMPOSED_STYLES) {
      if (st.key === 'grid') continue;
      const l2 = layoutOf(st.key, false, 0), withRb = pack(FB, Object.assign({ ribbon: rbKey }, opt), l2);
      if (withRb.sig !== pack(FB, opt, l2).sig) differ++;
      const e2 = ok(() => strict(withRb, FB, opt, rbKey));
      if (e2 && !rbBad) rbBad = st.key + ': ' + e2;
    }
    chk('리본을 두르면 흰 판까지 띄운다 — 전신은 리본 없는 판과 달라지고 리본 칼선으로 엄격 검사 통과', differ > 0 && !rbBad, `${differ}판 다름 ${rbBad}`);
  }
}

console.log('══ 실루엣 어림 윤곽 (칼선 캐시 없는 새 주문) ══');
{
  // 200×150 RGBA — 원(지름 101px) + 떨어진 점 + 알파 임계값 아래의 옅은 띠
  const w = 200, h = 150, d = new Uint8ClampedArray(w * h * 4);
  const set = (x, y, a) => { d[(y * w + x) * 4 + 3] = a; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if ((x - 80) * (x - 80) + (y - 70) * (y - 70) <= 50 * 50) set(x, y, 255);
    if (y >= 140) set(x, y, P.COMPOSED_EST_ALPHA - 4);
  }
  for (let y = 5; y < 9; y++) for (let x = 180; x < 184; x++) set(x, y, 200);
  const e = P._composedMaskOutline(d, w, h, 4, 3);
  chk('가장 큰 덩어리만 — 떨어진 점·옅은 띠는 빼고 원의 박스', !!e && Math.abs(e.relL * w - 30) <= 1 && Math.abs(e.relT * h - 20) <= 1 &&
      Math.abs(e.relW * w - 101) <= 1 && Math.abs(e.relH * h - 101) <= 1, e ? `L${(e.relL * w).toFixed(1)} T${(e.relT * h).toFixed(1)} W${(e.relW * w).toFixed(1)} H${(e.relH * h).toFixed(1)}` : 'null');
  let area = 0;
  for (let i = 0; i < e.outline.length; i++) { const p = e.outline[i], q = e.outline[(i + 1) % e.outline.length]; area += p[0] * q[1] - q[0] * p[1]; }
  chk('윤곽 = 원 (넓이 ≈ π/4 · 꼭짓점은 박스 0~1 안 · 단순화됨)', Math.abs(Math.abs(area) / 2 - Math.PI / 4) < 0.03 &&
      e.outline.every(p => p[0] >= 0 && p[0] <= 1 && p[1] >= 0 && p[1] <= 1) && e.outline.length >= 8 && e.outline.length < 200,
      `넓이 ${(Math.abs(area) / 2).toFixed(3)} · 꼭짓점 ${e.outline.length}`);
  chk('빈 실루엣 → null (박스 어림으로 돌아간다)', P._composedMaskOutline(new Uint8ClampedArray(w * h * 4), w, h, 4, 3) === null);
  // 여유: 어림 윤곽(원 r=0.46)으로 놓은 판을 실제 칼선이 긴 변의 1.4% 더 크다고(r=0.474) 엄격 검사 → 통과해야 한다
  const est = arc(0.5, 0.5, 0.46, 0.46, 0, 360, 32).slice(0, 32), real = arc(0.5, 0.5, 0.474, 0.474, 0, 360, 32).slice(0, 32);
  const SQ = { a: [1, 1, 1, 1, 1, 1], t: ['face', 'face', 'face', 'face', 'face', 'face'] };
  let pass = 0, n = 0, nested = 0, noPadFail = 0;
  for (const st of P.COMPOSED_STYLES) {
    if (st.key === 'grid') continue;
    for (const m of [false, true]) {
      const lay = layoutOf(st.key, m, 0);
      const r = pack(SQ, { outline: () => est, pad: P.COMPOSED_EST_PAD_REL }, lay);
      n++;
      if (r.nested) nested++;
      if (ok(() => strict(r, SQ, { outline: () => real })) === '') pass++;
      if (board(r, SQ, { outline: () => est, pad: P.COMPOSED_EST_PAD_REL }).issues.length) pass = -999;
      const r0 = pack(SQ, { outline: () => est }, lay);
      if (ok(() => strict(r0, SQ, { outline: () => real })) !== '') noPadFail++;
    }
  }
  chk('어림 윤곽 + 여유로 놓은 판 = 실제 칼선(긴 변 +1.4%)으로 엄격 검사 통과', pass === n && nested === n, `${pass}/${n}`);
  console.log(`   참고: 여유 없이 놓으면 ${noPadFail}/${n}판이 실제 칼선 검사에 걸린다`);
  chk('여유 값 = 긴 변의 1.5% (원본 해상도 실측 최대 차이 1.3% 위)', P.COMPOSED_EST_PAD_REL === 0.015);
}

fs.rmSync(dir, { recursive: true, force: true });
assert(before.equals(fs.readFileSync(SOURCE)), '소스가 바뀌었다');
console.log(`\n${checks} 검사 통과 ✅  (소스 무변경 확인)`);
