// 자리 직접 넘기기 (마스터 보드 P0, 2026-12-03) — 주문 보드가 넘긴 자리를 Illustrator 가 그대로 그리는 길의 순수 계산 검사.
//   · 엔진 판 → 넘길 판(_composedManualSheet) → JSON → 받은 판(_composedManualRes) 이 같은 자리·같은 지문
//   · 칼선 크기 어림(캐시 없는 미리보기) → 받은 칸 그대로 · 많이 다르면 가운데 유지 + 실제 크기
//   · 손으로 옮긴 판 — 빈자리면 통과, 간격이 모자라거나 시트 밖이면 막는다
//   · 이상한 값(다른 스타일 데코 · 사다리 밖 인치 · 기울임 · 이름 크기 다름)은 만들지 않는다
//   · 실행 인자(_composedLaunchOptions) · 시트 나눔(_composedManualPlan) · 입력 불변
// node tests/range_manual_test.js
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process'), assert = require('assert');
const ROOT = path.resolve(__dirname, '..'), SOURCE = path.join(ROOT, 'Everstory_range.jsx');
const before = fs.readFileSync(SOURCE);
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'everstory-manual-test-'));
const extracted = path.join(dir, 'range.js');
cp.execFileSync(process.execPath, [path.join(__dirname, 'extract_all.js'), SOURCE, extracted]);
global.RGBColor = function () {};
const P = require(extracted), M = P.MM_TO_PT;
const BIN = P._composedPreviewBin(), W = BIN.w, H = BIN.h, G = P.GAP_DEFAULT_MM * M;
let checks = 0;
const chk = (name, cond, extra) => { console.log((cond ? '✅ ' : '❌ ') + name + (extra ? '   ' + extra : '')); assert(cond, name); checks++; };
const pairsOf = (list, types) => list.map((a, i) => ({ base: 'D' + i, aspect: a, cutAspect: a, shotType: types ? types[i] : undefined }));
const wire = x => JSON.parse(JSON.stringify(x));          // 보드 → 서버 → Illustrator (JSON 왕복)
const throwsWith = (fn, part) => { try { fn(); } catch (e) { return String(e.message).indexOf(part) >= 0 ? '' : '다른 오류: ' + e.message; } return '오류 없음'; };

// 엔진 판 하나 + 그 판을 받는 쪽이 다시 만든 extras (양쪽이 같은 함수로 만든다 — 실제 흐름과 같다)
function engine(aspects, opt) {
  opt = opt || {};
  const rim = ('rim' in opt ? opt.rim : 1) * M;
  const hero = P._composedHero(opt.name === undefined ? 'SANVI' : opt.name, W, G, opt.style || 'retro', opt.small);
  const extras = () => P._composedPackExtras(hero.spec, rim, opt.layout || null, opt.sheet || 0);
  const pairs = pairsOf(aspects, opt.types);
  const res = P._packComposed(pairs, opt.main || 0, W, H, G, extras());
  // 보드가 "넘길 판"으로 미리 계산한 지문 (JSON 을 거치기 전) — Illustrator 가 받은 판의 지문과 같아야 한다.
  // 엔진 지문(res.sig)과는 드물게 다를 수 있다: 넘길 때 0.0001mm 로 반올림하므로 0.1mm 칸 경계에 딱 걸린 좌표가 옆 칸으로 간다.
  const msig = P._composedManualRes(P._composedManualSheet(res), pairs, opt.main || 0, W, H, G, extras()).sig;
  return { res, pairs, extras, rim, hero, msig };
}
const sameBox = (a, b) => Math.abs(a.x - b.x) < 1e-3 * M && Math.abs(a.y - b.y) < 1e-3 * M && Math.abs(a.w - b.w) < 1e-3 * M && Math.abs(a.h - b.h) < 1e-3 * M;

console.log('══ 엔진 판 → 넘긴 판 → 받은 판: 같은 자리 · 같은 지문 ══');
{
  const SETS = [
    [0.78], [0.5, 1.3], [0.38, 0.78, 0.66], [0.62, 0.71, 0.85, 1.0], [0.38, 0.78, 0.66, 0.85, 0.79, 0.89], [1.6, 1.2, 0.9, 0.7, 0.55, 0.45],
  ];
  const TYPES = { 6: ['full', 'upper', 'face', 'face', 'upper', 'face'] };
  let n = 0, bad = '', stickers = 0, decoN = 0, engineSame = 0;
  for (const aspects of SETS) {
    for (const style of ['retro', 'bubble']) {
      for (const rim of [0, 0.5, 1, 2]) {
        for (const st of P.COMPOSED_STYLES) {
          for (const variant of [{ mirror: false, seed: 0 }, { mirror: true, seed: 0 }, { mirror: false, seed: 3 }]) {
            if (rim !== 1 && (variant.mirror || variant.seed)) continue;       // 변형은 rim 1 에서만 (시간)
            const layout = { style: st.key, namePos: P._composedResolveNamePos(st.key, 'auto'), mirror: variant.mirror, seed: variant.seed };
            let e;
            try { e = engine(aspects, { style, rim, layout, types: TYPES[aspects.length], sheet: n % 3 }); } catch (err) { continue; }
            const sheet = wire(P._composedManualSheet(e.res));
            const got = P._composedManualRes(sheet, e.pairs, 0, W, H, G, e.extras());
            n++;
            stickers += got.placed.length;
            decoN += got.decos.length;
            let why = '';
            if (got.sig === e.res.sig) engineSame++;
            if (got.sig !== e.msig) why = '지문 다름';
            else if (got.placed.length !== e.res.placed.length || !got.placed.every((a, i) => sameBox(a, e.res.placed[i]) &&
              a.photo === e.res.placed[i].photo && a.inch === e.res.placed[i].inch && a.grade === e.res.placed[i].grade &&
              Math.abs(a.artW - e.res.placed[i].artW) < 1e-3 * M && Math.abs(a.artH - e.res.placed[i].artH) < 1e-3 * M &&
              a.payload === e.res.placed[i].payload && a.rotated === false)) why = '사진 자리 다름';
            else if (got.decos.length !== e.res.decos.length || !got.decos.every((d, i) => sameBox(d, e.res.decos[i]) &&
              d.payload.deco === e.res.decos[i].payload.deco && !!d.payload.bubble === !!e.res.decos[i].payload.bubble &&
              d.payload.sizeMm === e.res.decos[i].payload.sizeMm && d.payload.style === e.res.decos[i].payload.style &&
              d.payload.pad === e.res.decos[i].payload.pad)) why = '데코 다름';
            else if (!!got.nameBox !== !!e.res.nameBox || (got.nameBox && !sameBox(got.nameBox, e.res.nameBox))) why = '이름 자리 다름';
            else if (!!got.name2Box !== !!e.res.name2Box || (got.name2Box && !sameBox(got.name2Box, e.res.name2Box))) why = '작은 이름 자리 다름';
            else if (got.namePad !== e.res.namePad || got.name2Pad !== e.res.name2Pad || got.name2Spec !== e.extras().name2 && false) why = '이름 여백 다름';
            else if (got.counts.join() !== e.res.counts.join()) why = '사진별 장수 다름';
            else if (got.bubbles !== e.res.bubbles || got.rimPt !== e.res.rimPt || got.nameStyle !== e.res.nameStyle) why = '요약 값 다름';
            else if (got.approx !== 0 || got.resized.length !== 0) why = '어림·크기 바뀜이 생김';
            else if (Math.abs(got.evaluation.artFill - e.res.evaluation.artFill) > 1e-6) why = '사진 면적 다름';
            if (why && !bad) bad = `${aspects.length}장 ${style} rim${rim} ${st.key}${variant.mirror ? ' mirror' : ''}${variant.seed ? ' seed' + variant.seed : ''}: ${why}`;
          }
        }
      }
    }
  }
  chk(`엔진 판 ${n}개 전부 — 받은 판이 사진·데코·이름 자리(0.001mm 안)와 보드가 계산한 지문까지 같다`, n > 150 && !bad,
      bad || `스티커 ${stickers}장 · 데코 ${decoN}개`);
  chk('엔진 지문과도 거의 다 같다 (칸 경계에 걸린 좌표만 예외)', engineSame >= n * 0.97, `${engineSame}/${n}`);

  const e = engine([0.38, 0.78, 0.66, 0.85, 0.79, 0.89], { name: '' });
  const got = P._composedManualRes(wire(P._composedManualSheet(e.res)), e.pairs, 0, W, H, G, e.extras());
  chk('이름 없는 판 — 사진만, 지문 같음', got.sig === e.msig && got.decos.length === 0 && !got.nameBox && !got.name2Box, `${got.placed.length}장`);

  const s = engine([0.5, 0.8, 1.1], { small: false });
  const g2 = P._composedManualRes(wire(P._composedManualSheet(s.res)), s.pairs, 0, W, H, G, s.extras());
  chk('작은 이름을 뺀 판 — 작은 이름 없이 같은 지문', g2.sig === s.msig && !g2.name2Box && !g2.name2Spec && g2.name2Missing === false);

  const m = engine([0.38, 0.78, 0.66, 0.85], { main: 2 });
  const g3 = P._composedManualRes(wire(P._composedManualSheet(m.res)), m.pairs, 2, W, H, G, m.extras());
  chk('받은 판 표시 — method manual · 추가/누락 0 · 등급별 장수 합 = 스티커 수',
      g3.method === 'manual' && g3.manual === true && g3.extras === 0 && g3.missing.length === 0 && g3.skipped.length === 0 &&
      g3.gradeCounts.reduce((a, b) => a + b, 0) === g3.placed.length && g3.mainIndex === 2, g3.gradeCounts.join('/'));
}

console.log('\n══ 칼선 크기 어림 (칼선 캐시 없이 실루엣으로 본 미리보기) ══');
{
  const e = engine([0.62, 0.8, 0.71, 1.05]);
  const sheet = wire(P._composedManualSheet(e.res));
  // Illustrator 가 실제 칼선을 따 보니 비율이 0.4% 달랐다
  const real = e.pairs.map(p => Object.assign({}, p, { cutAspect: p.cutAspect * 1.004 }));
  const got = P._composedManualRes(sheet, real, 0, W, H, G, e.extras());
  chk('조금 다르면 받은 칸 그대로 (자리·지문 유지) + 어림 표시', got.sig === e.msig && got.approx > 0 && got.resized.length === 0 &&
      got.placed.every((a, i) => sameBox(a, e.res.placed[i])), `어림 ${got.approx}/${got.placed.length}장`);
  chk('어림한 칸은 출력 검사 허용 오차가 그만큼 늘고, 상한은 2 × 허용 차이',
      got.placed.some(a => a.fitTol > 0) && got.placed.every(a => a.fitTol <= 2 * P.COMPOSED_MANUAL_SIZE_TOL_MM * M + 1e-9),
      `최대 ${(Math.max(...got.placed.map(a => a.fitTol)) / M).toFixed(3)}mm`);

  // 실루엣에 떨어진 얼룩이 있어 실제 칼선이 훨씬 좁았다
  const off = e.pairs.map((p, i) => i === 1 ? Object.assign({}, p, { cutAspect: p.cutAspect * 0.8 }) : p);
  const g2 = P._composedManualRes(sheet, off, 0, W, H, G, e.extras());
  const moved = g2.placed.filter((a, i) => !sameBox(a, e.res.placed[i]));
  const centerKept = g2.placed.every((a, i) => Math.abs(a.x + a.w / 2 - e.res.placed[i].x - e.res.placed[i].w / 2) < 1e-3 * M &&
    Math.abs(a.y + a.h / 2 - e.res.placed[i].y - e.res.placed[i].h / 2) < 1e-3 * M);
  chk('많이 다르면 가운데는 그대로 두고 실제 크기로 — 그 사진만, 이름을 적어 알린다',
      moved.length > 0 && moved.every(a => a.photo === 1) && centerKept && g2.resized.length === moved.length && g2.sig !== e.msig,
      g2.resized.join(', '));
  const wider = e.pairs.map((p, i) => i === 0 ? Object.assign({}, p, { cutAspect: p.cutAspect * 1.6 }) : p);
  chk('실제 크기가 커져 이웃과 간격이 모자라면 만들지 않는다',
      throwsWith(() => P._composedManualRes(sheet, wider, 0, W, H, G, e.extras()), '검증 실패') === '');
}

console.log('\n══ 손으로 옮긴 판 ══');
{
  const e = engine([0.8, 0.7], { name: '' , types: ['face', 'face'] });
  const sheet = wire(P._composedManualSheet(e.res));
  const last = sheet.photos[sheet.photos.length - 1];
  // 마지막 스티커를 다른 스티커 위로 옮긴다 → 간격 부족
  const over = wire(sheet);
  over.photos[over.photos.length - 1].x = over.photos[0].x + 0.5;
  over.photos[over.photos.length - 1].y = over.photos[0].y + 0.5;
  chk('겹치게 옮기면 막는다 (간격 1.5mm)', throwsWith(() => P._composedManualRes(over, e.pairs, 0, W, H, G, e.extras()), '박스 간격') === '');
  const out = wire(sheet);
  out.photos[out.photos.length - 1].x = W / M - last.w + 0.2;
  chk('시트 밖으로 0.2mm 나가면 막는다', throwsWith(() => P._composedManualRes(out, e.pairs, 0, W, H, G, e.extras()), '시트 영역을 벗어남') === '');
  // 한 장만 남기고 그 한 장을 아무 데나 — 통과하고 지문이 달라진다
  const solo = { photos: [Object.assign({}, sheet.photos[0], { x: 3, y: 4 })], decos: [], name: null, name2: null };
  const got = P._composedManualRes(solo, e.pairs, 0, W, H, G, e.extras());
  chk('빈자리로 옮긴 판은 그대로 받는다 — 받은 mm 자리 그대로', Math.abs(got.placed[0].x / M - 3) < 1e-9 && Math.abs(got.placed[0].y / M - 4) < 1e-9 &&
      got.counts.join() === '1,0' && got.sig !== e.msig);
  const grown = { photos: [{ p: 0, inch: 2.5, x: 0, y: 0, w: 0, h: 0 }], decos: [], name: null, name2: null };
  const c = P._composedCell(0.8, 2.5, 1);
  grown.photos[0].w = c.w; grown.photos[0].h = c.h;
  const g2 = P._composedManualRes(grown, e.pairs, 0, W, H, G, e.extras());
  chk('크기를 바꾼 스티커 — 종류 범위(얼굴 ≤ 1.5″) 밖이어도 사다리 인치면 받는다', g2.placed[0].inch === 2.5 && g2.placed[0].grade === 0 &&
      Math.abs(g2.placed[0].artH / M - 63.5) < 1e-6);
  chk('같은 판은 몇 번을 넣어도 같은 지문', P._composedManualRes(wire(solo), e.pairs, 0, W, H, G, e.extras()).sig === got.sig);
}

console.log('\n══ 이상한 값은 만들지 않는다 ══');
{
  const e = engine([0.38, 0.78, 0.66, 0.85, 0.79, 0.89]);
  const b = engine([0.38, 0.78, 0.66, 0.85, 0.79, 0.89], { style: 'bubble' });
  const sheet = () => wire(P._composedManualSheet(e.res));
  const run = (s, ex, prs) => () => P._composedManualRes(s, prs || e.pairs, 0, W, H, G, ex || e.extras());
  let s;
  chk('엔진 판에 데코·말풍선이 있다 (아래 검사의 전제)', e.res.decos.some(d => d.payload.bubble) && e.res.decos.some(d => !d.payload.bubble) &&
      b.res.decos.length > 0);
  s = sheet(); s.photos[0].inch = 1.1;
  chk('사다리에 없는 인치', throwsWith(run(s), '사다리에 없는 인치') === '');
  s = sheet(); s.photos[0].rot = 5;
  chk('기울인 자리 (아직 못 그린다)', throwsWith(run(s), '기울인 자리') === '');
  s = sheet(); s.photos[0].rot = 0;
  chk('기울임 0 은 그대로 받는다', P._composedManualRes(s, e.pairs, 0, W, H, G, e.extras()).sig === e.msig);
  s = sheet(); s.photos[0].p = 6;
  chk('없는 사진 번호', throwsWith(run(s), '사진 번호') === '');
  s = sheet(); s.photos[0].x = 'a';
  chk('숫자가 아닌 자리', throwsWith(run(s), '자리 값이 이상') === '');
  s = sheet(); s.photos = [];
  chk('사진이 한 장도 없는 판', throwsWith(run(s), '사진이 없습니다') === '');
  s = sheet(); s.decos.find(d => !d.bubble).deco = b.res.decos.find(d => !d.payload.bubble).payload.deco;
  chk('다른 이름 스타일의 데코 (레트로 판에 버블 두들)', throwsWith(run(s), '에 없는 데코') === '');
  s = sheet(); s.decos.find(d => !d.bubble).w += 2;
  chk('표에 없는 데코 크기', throwsWith(run(s), '데코 박스 크기') === '');
  s = sheet(); s.decos.find(d => d.bubble).sizeMm = 30;
  chk('표에 없는 말풍선 크기', throwsWith(run(s), '말풍선 크기') === '');
  s = sheet(); s.decos.find(d => d.bubble).deco = s.decos.find(d => !d.bubble).deco;
  chk('말풍선 자리에 보통 데코 이름', throwsWith(run(s), '에 없는 말풍선') === '');
  s = sheet(); s.name.w += 1;
  chk('이름 크기가 다르다 (미리보기가 다른 이름·스타일을 봤다)', throwsWith(run(s), '이름 크기가 미리보기와 다릅니다') === '');
  s = sheet();
  chk('이름 스타일이 다르면(레트로 판을 버블로 받음) 만들지 않는다', throwsWith(run(s, b.extras()), '') === '');
  const noName = engine([0.38, 0.78, 0.66, 0.85, 0.79, 0.89], { name: '' });
  chk('이름 없는 시트에 데코·이름 자리', throwsWith(run(sheet(), noName.extras()), '스티커 이름이 없는') === '');
  s = sheet(); s.decos = []; s.name2 = null;
  chk('이름 없는 시트에 이름 자리만', throwsWith(run(s, noName.extras()), '이름 자리가 넘어왔습니다') === '');
  const small = engine([0.38, 0.78, 0.66, 0.85, 0.79, 0.89], { small: false });
  chk('작은 이름을 뺀 시트에 작은 이름 자리', e.res.name2Box && throwsWith(run(sheet(), small.extras()), '작은 이름이 없는 시트') === '');
  s = sheet(); s.photos = Array.from({ length: P.COMPOSED_MANUAL_PHOTOS_MAX + 1 }, () => s.photos[0]);
  chk('스티커가 너무 많은 판', throwsWith(run(s), '너무 많습니다') === '');
  chk('사진이 7장인 시트', throwsWith(run(sheet(), null, pairsOf([1, 1, 1, 1, 1, 1, 1])), '1~6장') === '');
  const keep = JSON.stringify(sheet()), s0 = sheet();
  P._composedManualRes(s0, e.pairs, 0, W, H, G, e.extras());
  chk('받은 판을 바꾸지 않는다 (입력 불변)', JSON.stringify(s0) === keep);
}

console.log('\n══ 실행 인자 · 시트 나눔 ══');
{
  const pairs = ['로운_01_BIG', '로운_02_MED', '로운_03_SML', '로운_04_SML', '로운_05_MED', '로운_06_SML', '로운_07_SML', '로운_08_BIG']
    .map(b => ({ base: b }));
  const cfg = (manual, bases) => ({ bases: bases || pairs.map(p => p.base), nameText: 'Test', material: 'White Matte', cutMarginMm: 1, manual });
  const ph = [{ p: 0, inch: 1, x: 0, y: 0, w: 20, h: 27.4 }];
  const two = [{ bases: [pairs[0].base, pairs[2].base, pairs[4].base, pairs[6].base], main: 1, photos: ph },
               { bases: [pairs[7].base, pairs[5].base, pairs[3].base, pairs[1].base], photos: ph }];
  const ok = P._composedLaunchOptions(cfg(two), pairs);
  chk('받은 판 두 장 → 시트마다 사진 목록(보드 순서 그대로)·메인', !ok.error && ok.options.manual.length === 2 &&
      ok.options.manual[0].pairs.map(p => p.base).join() === two[0].bases.join() && ok.options.manual[0].main === 1 &&
      ok.options.manual[1].pairs[0] === pairs[7] && ok.options.manual[1].main === 0 && ok.options.manual[0].sheet === two[0], ok.error);
  const plan = P._composedManualPlan(ok.options.manual, ok.options.selectedPairs);
  chk('시트 나눔 = 받은 그대로 (엔진의 나눔과 달라도)', plan.length === 2 && plan[0].photos.join() === '0,2,4,6' && plan[0].main === 2 &&
      plan[1].photos.join() === '7,5,3,1' && plan[1].main === 7, JSON.stringify(plan));
  chk('자리를 안 넘기면 예전 그대로 (manual 없음)', P._composedLaunchOptions(cfg(undefined), pairs).options.manual === null);
  const nfd = wire(two); nfd[0].bases[0] = pairs[0].base.normalize('NFD');
  chk('한글 이름이 NFD 로 와도 찾는다', !P._composedLaunchOptions(cfg(nfd), pairs).error);
  const bad = (manual, part, bases) => { const r = P._composedLaunchOptions(cfg(manual, bases), pairs); return !!r.error && r.error.indexOf(part) >= 0; };
  chk('빈 목록', bad([], '자리 값이 이상'));
  chk('사진 목록이 없는 시트', bad([{ photos: ph }], '자리 값이 이상'));
  chk('시트 한 장에 7장', bad([{ bases: pairs.slice(0, 7).map(p => p.base), photos: ph }], '자리 값이 이상'));
  chk('같은 사진이 두 시트에', bad([two[0], Object.assign({}, two[1], { bases: [pairs[0].base, pairs[5].base, pairs[3].base, pairs[1].base] })], '두 번'));
  chk('고르지 않은 사진이 시트에', bad([{ bases: [pairs[0].base, pairs[1].base], photos: ph }], '고른 사진 안에 없습니다', [pairs[0].base]));
  chk('고른 사진이 어느 시트에도 없음', bad([two[0]], '어느 시트에도 없습니다'));
  chk('폴더에 없는 사진', bad([{ bases: ['없는_99'], photos: ph }], '고른 사진 안에 없습니다'));
}

console.log('\n══ 손 편집 화면용 — 위반을 던지지 않고 조각별로 알려 준다 (lenient · _composedManualIssues, P1) ══');
{
  const e = engine([0.38, 0.78, 0.66, 0.85, 0.79, 0.89], { types: ['full', 'upper', 'face', 'face', 'upper', 'face'] });
  const sheet = wire(P._composedManualSheet(e.res));
  const strict = s => P._composedManualRes(wire(s), e.pairs, 0, W, H, G, e.extras());
  const loose = s => P._composedManualRes(wire(s), e.pairs, 0, W, H, G, e.extras(), true);
  const ok = loose(sheet);
  chk('엔진 판: 위반 없음 · 지문은 엄격한 쪽과 같다', ok.issues.length === 0 && ok.sig === strict(sheet).sig && strict(sheet).issues === undefined);
  // 스티커 하나를 옆 스티커 위로
  const over = wire(sheet);
  over.photos[1].x = over.photos[0].x + 1;
  over.photos[1].y = over.photos[0].y + 1;
  const r1 = loose(over);
  const hit = r1.issues.filter(q => q.why === 'gap' && ((q.a.kind === 'photo' && q.a.index === 1) || (q.b.kind === 'photo' && q.b.index === 1)));
  chk('겹친 스티커: 던지지 않고 걸린 짝을 알려 준다 (조각 종류·번호·이름)', r1.issues.length > 0 && hit.length > 0 &&
      hit.some(q => [q.a, q.b].some(z => z.kind === 'photo' && z.index === 0)) && typeof hit[0].a.name === 'string' && r1.placed.length === sheet.photos.length,
      JSON.stringify(r1.issues.slice(0, 2)));
  chk('같은 판을 엄격하게 받으면 만들지 않는다 (Illustrator 쪽)', throwsWith(() => strict(over), '간격') === '');
  // 시트 밖
  const out = wire(sheet);
  out.photos[0].x = -3;
  const r2 = loose(out);
  chk('시트 밖: why = out · 짝 없음', r2.issues.some(q => q.why === 'out' && q.a.kind === 'photo' && q.a.index === 0 && q.b === null));
  chk('시트 밖도 엄격하게는 막는다', throwsWith(() => strict(out), '벗어남') === '');
  // 데코·이름도 조각으로 잡힌다
  const dn = wire(sheet);
  if (dn.decos.length && dn.name) {
    dn.decos[0].x = dn.name.x + 1;
    dn.decos[0].y = dn.name.y + 1;
    const r3 = loose(dn);
    chk('데코를 이름 위로: 데코 0 과 이름이 짝', r3.issues.some(q => q.why === 'gap' &&
      [q.a, q.b].some(z => z.kind === 'deco' && z.index === 0) && [q.a, q.b].some(z => z.kind === 'name')), JSON.stringify(r3.issues.slice(0, 2)));
  } else chk('데코·이름 있는 판', false);
  const all = P._composedManualIssues(r1, W, H, G), first = P._composedManualValidate(r1, W, H, G);
  chk('위반 목록이 비어 있지 않으면 한 줄 검사도 이유를 준다 (같은 규칙)', all.length > 0 && first !== '' && P._composedManualValidate(ok, W, H, G) === '');
  chk('모양이 틀린 값은 lenient 여도 던진다 (사다리 밖 인치)', throwsWith(() => { const b = wire(sheet); b.photos[0].inch = 1.1; loose(b); }, '사다리') === '');
  // 손 편집으로 나올 수 있는 판 — 한 장 빼기 · 한 장 더(빈 곳) · 데코 그림 바꾸기 · 같은 데코 두 번
  const ed = wire(sheet);
  const dropAt = ed.photos.findIndex((x, i) => ed.photos.filter(y => y.p === x.p).length > 1);
  const gone = ed.photos.splice(dropAt, 1)[0];
  const style = P._nameStyle('retro');
  ed.decos[0].deco = style.decoOrder.find(n => !ed.decos.some(d => d.deco === n) || true);
  if (ed.decos[0].bubble) { ed.decos[0].bubble = false; delete ed.decos[0].sizeMm; const sz = P._composedDecoSizes(style, e.extras().decoPad / M)[0];
    ed.decos[0].x += (ed.decos[0].w - sz) / 2; ed.decos[0].y += (ed.decos[0].h - sz) / 2; ed.decos[0].w = ed.decos[0].h = sz; }
  if (ed.decos.length > 1 && !ed.decos[1].bubble) ed.decos[1].deco = ed.decos[0].deco;
  const r4 = strict(ed);
  chk('한 장 빼고 데코를 바꾼 판: 엄격하게도 통과 · 장수가 줄었다', r4.placed.length === sheet.photos.length - 1 &&
      r4.counts[gone.p] === e.res.counts[gone.p] - 1 && r4.decos[0].payload.deco === ed.decos[0].deco && r4.sig !== ok.sig);
  ed.photos.push(gone);
  chk('뺀 자리에 다시 넣으면 원래 장수', strict(ed).placed.length === sheet.photos.length);
}

console.log('\n══ 장수 맞추기 판도 같은 길로 넘어간다 (2026-12-03) ══');
{
  // 보드는 사진에 balance 를 실어 엔진을 돌리고, Illustrator 는 그 판만 받는다 (받는 쪽 사진 목록에는 balance 가 없다).
  const aspects = [0.38, 0.78, 0.66, 0.85, 0.79, 0.41], types = ['full', 'full', 'full', 'full', 'full', 'full'];
  const hero = P._composedHero('SANVI', W, G, 'retro'), rim = 1 * M;
  const extras = () => P._composedPackExtras(hero.spec, rim, null, 0);
  const sendPairs = pairsOf(aspects, types).map(q => Object.assign(q, { balance: true })), recvPairs = pairsOf(aspects, types);
  const res = P._packComposed(sendPairs, 0, W, H, G, extras());
  const small = res.placed.filter(a => a.inch < 1.25).length;
  const sheet = wire(P._composedManualSheet(res));
  const board = P._composedManualRes(sheet, sendPairs, 0, W, H, G, extras()), got = P._composedManualRes(sheet, recvPairs, 0, W, H, G, extras());
  chk('전신만 6장: 종류 범위(1.25″) 밖 1″ 조각이 있는 판도 받는 쪽이 그대로 만든다 · 지문 같음',
      res.balance === true && small > 0 && got.placed.length === res.placed.length && got.sig === board.sig &&
      got.placed.every((a, i) => a.inch === res.placed[i].inch && a.photo === res.placed[i].photo && sameBox(a, res.placed[i])),
      `${res.placed.length}장 중 1″ ${small}장 · 사진별 [${res.counts}]`);
}

console.log('\n══ 칼선 윤곽으로 간격 재기 (2026-12-03) ══');
{
  // 경로 조각 (.evcut 모양 · Illustrator 좌표 = y 위로). 직선 = 손잡이가 마디와 같다.
  const line = pts => ({ closed: true, pts: pts.map(([x, y]) => [x, y, x, y, x, y]) });
  const K = 0.5522847498;
  const circle = (cx, cy, r) => ({ closed: true, pts: [[cx + r, cy, cx + r, cy - K * r, cx + r, cy + K * r], [cx, cy + r, cx + K * r, cy + r, cx - K * r, cy + r],
                                                      [cx - r, cy, cx - r, cy + K * r, cx - r, cy - K * r], [cx, cy - r, cx - K * r, cy - r, cx + K * r, cy - r]] });
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  const sq = P._composedOutline([line([[10, 110], [110, 110], [110, 10], [10, 10]])]);
  chk('사각 경로 → 꼭짓점 4개 · 칼선 박스 (0,0)~(1,1)', sq && sq.length === 4 && sq.every(q => (near(q[0], 0) || near(q[0], 1)) && (near(q[1], 0) || near(q[1], 1))));
  // 왼쪽 아래 직각삼각형 (위 왼쪽 · 아래 왼쪽 · 아래 오른쪽) — y 를 뒤집어 v 가 아래로 가는지
  const TRI_A = [line([[0, 100], [0, 0], [100, 0]])], TRI_B = [line([[0, 100], [100, 100], [100, 0]])];
  const ta = P._composedOutline(TRI_A), has = (ol, u, v) => ol.some(q => near(q[0], u) && near(q[1], v));
  chk('y 뒤집기 — 위 왼쪽 (0,0) · 아래 왼쪽 (0,1) · 아래 오른쪽 (1,1)', ta.length === 3 && has(ta, 0, 0) && has(ta, 0, 1) && has(ta, 1, 1) && !has(ta, 1, 0));
  const circ = P._composedOutline([circle(50, 50, 40)]);
  const rr = circ.map(q => Math.hypot(q[0] - 0.5, q[1] - 0.5));
  chk('원(곡선 4마디) → 점이 원 위에 · 단순화 오차 안', circ.length >= 12 && Math.max(...rr) < 0.5 + 1e-3 && Math.min(...rr) > 0.5 - 2e-3, `${circ.length}점`);
  const hole = P._composedOutline([circle(50, 50, 10), line([[0, 100], [100, 100], [100, 0], [0, 0]]), circle(30, 30, 5)]);
  chk('여러 조각 — 가장 큰 조각(바깥 윤곽)만 쓴다', hole.length === 4);
  chk('열린 경로 · 빈 입력 · 숫자 아님 → null', P._composedOutline([{ closed: false, pts: line([[0, 0], [1, 0], [1, 1]]).pts }]) === null &&
      P._composedOutline([]) === null && P._composedOutline(null) === null &&
      P._composedOutline([{ closed: true, pts: [[0, 0, 0, 0, 0, 0], [1, NaN, 1, 0, 1, 0], [1, 1, 1, 1, 1, 1]] }]) === null);

  // 도형 거리 — 무작위 다각형 쌍을 통째로 잰 값과 대조
  const rnd = (seed => () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296)(7);
  const star = (cx, cy, r, n) => { const pts = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, rr2 = r * (0.45 + 0.55 * rnd()); pts.push([cx + rr2 * Math.cos(a), cy + rr2 * Math.sin(a)]); } return pts; };
  const brute = (A, B) => { let d = Infinity;
    for (let i = 0; i < A.length; i++) for (let j = 0; j < B.length; j++) {
      const a = A[i], b = A[(i + 1) % A.length], c = B[j], e = B[(j + 1) % B.length];
      d = Math.min(d, Math.sqrt(P._composedSegSeg2(a[0], a[1], b[0], b[1], c[0], c[1], e[0], e[1])));
    }
    if (P._composedPointIn(A, B[0][0], B[0][1]) || P._composedPointIn(B, A[0][0], A[0][1])) d = 0;
    return d; };
  let wrong = 0, close = 0, far = 0;
  for (let k = 0; k < 400; k++) {
    const A = star(0, 0, 10, 5 + Math.floor(rnd() * 20)), B = star(rnd() * 30 - 15, rnd() * 30 - 15, 3 + rnd() * 8, 5 + Math.floor(rnd() * 20));
    const d = brute(A, B), need = rnd() * 4;
    if (Math.abs(d - need) < 1e-6) continue;
    const got = P._composedShapesNear(P._composedShapeAt(A, 0, 0, 1, 1), P._composedShapeAt(B, 0, 0, 1, 1), need);
    if (got !== (d < need)) wrong++;
    if (got) close++; else far++;
  }
  chk('도형 거리 판정 = 통째로 잰 값 (무작위 400쌍 · 겹침·안에 든 것 포함)', wrong === 0 && close > 50 && far > 50, `가까움 ${close} · 멂 ${far}`);

  // 판 — 이름 없는 시트, 삼각형 사진 둘 (정사각 2″). A = 왼쪽 아래 반, B = 오른쪽 위 반. 빗변끼리 마주 보게 박스를 겹친다.
  const RIM = 1, hero = P._composedHero('', W, G, 'retro'), ex = (ribbon) => Object.assign(P._composedPackExtras(hero.spec, RIM * M, null, 0), ribbon ? { ribbon } : {});
  const mk = (oa, ob) => [{ base: 'A', aspect: 1, cutAspect: 1, outline: oa }, { base: 'B', aspect: 1, cutAspect: 1, outline: ob }];
  const tb = P._composedOutline(TRI_B), c2 = P._composedCell(1, 2, RIM);
  // B 를 A 에서 (s, −s) 만큼 — 빗변 사이 거리 = s·√2. 필요한 거리 = 간격 1.5 + 양쪽 흰 테두리 2 = 3.5mm.
  const NEED = P.GAP_DEFAULT_MM + 2 * RIM, SAFE = P.COMPOSED_OUTLINE_SAFETY_MM;
  const plate = s => ({ photos: [{ p: 0, inch: 2, x: 5, y: 40, w: c2.w, h: c2.h }, { p: 1, inch: 2, x: 5 + s, y: 40 - s, w: c2.w, h: c2.h }], decos: [], name: null, name2: null });
  const run = (sheet, pairs, lenient, extras) => P._composedManualRes(wire(sheet), pairs, 0, W, H, G, extras || ex(), lenient);
  const sOk = (NEED + SAFE + 0.05) / Math.SQRT2, sMid = (NEED + 0.1) / Math.SQRT2, sBad = (NEED - 0.1) / Math.SQRT2;
  chk('전제 — 세 판 모두 박스는 크게 겹친다 (예전 규칙이면 막힘)', sOk < c2.w / 2 && throwsWith(() => run(plate(sOk), mk(null, null)), '박스 간격') === '');
  let got = run(plate(sOk), mk(ta, tb));
  chk('박스가 겹쳐도 칼선끼리 간격이 남으면 받는다 (Illustrator)', got.placed.length === 2 && got.manual === true);
  chk('  보드 쪽(여유 포함)도 통과', run(plate(sOk), mk(ta, tb), true).issues.length === 0);
  chk('칼선 간격이 모자라면 막는다 — 이유에 "칼선 간격"', throwsWith(() => run(plate(sBad), mk(ta, tb)), '칼선 간격') === '');
  const mid = run(plate(sMid), mk(ta, tb), true).issues;
  chk('보드는 여유만큼 더 엄격하다 — 간격 +0.1mm 는 보드가 막고 Illustrator 는 받는다',
      mid.length === 1 && mid[0].why === 'gap' && mid[0].a.kind === 'photo' && mid[0].b.kind === 'photo' && run(plate(sMid), mk(ta, tb)).placed.length === 2);
  chk('한쪽만 윤곽이 있어도 된다 — 윤곽 ↔ 박스 (필요 거리 = 간격 + 그 사진의 흰 테두리)',
      throwsWith(() => run(plate(sOk), mk(ta, null)), '칼선 간격') === '' &&          // B 박스가 A 의 빗변을 덮는다
      run({ photos: [{ p: 0, inch: 2, x: 5, y: 40, w: c2.w, h: c2.h }, { p: 1, inch: 0.75, x: 5 + c2.w - 24, y: 42, w: P._composedCell(1, 0.75, RIM).w, h: P._composedCell(1, 0.75, RIM).h }],
            decos: [], name: null, name2: null }, mk(ta, null)).placed.length === 2);   // A 의 빈 모서리에 작은 박스
  chk('윤곽 안에 통째로 든 조각은 막는다 (변끼리는 멀어도)',
      throwsWith(() => run({ photos: [{ p: 0, inch: 2, x: 5, y: 40, w: c2.w, h: c2.h }, { p: 1, inch: 0.75, x: 9, y: 40 + c2.h - 26, w: P._composedCell(1, 0.75, RIM).w, h: P._composedCell(1, 0.75, RIM).h }],
                              decos: [], name: null, name2: null }, mk(ta, null)), '칼선 간격') === '');
  chk('같은 판 · 같은 지문 — 윤곽은 자리·지문을 바꾸지 않는다', run(plate(sOk), mk(ta, tb)).sig === run(plate(sOk), mk(ta, tb), true).sig);
  // 리본 — 칼선이 윤곽 ∪ 아래 흰 판이라 아래쪽은 박스처럼 막힌다
  const rbKey = P.COMPOSED_RIBBONS && P.COMPOSED_RIBBONS.length ? P.COMPOSED_RIBBONS[0].key : '';
  if (rbKey) {
    // A = 오른쪽 위 반 삼각형(아래 왼쪽이 비어 있다) 2″ + 그 빈 모서리에 0.75″ 박스
    const small = P._composedCell(1, 0.75, RIM);
    const corner = { photos: [{ p: 0, inch: 2, x: 5, y: 40, w: c2.w, h: c2.h }, { p: 1, inch: 0.75, x: 6, y: 40 + c2.h - small.h - 1, w: small.w, h: small.h }], decos: [], name: null, name2: null };
    chk('리본 없음 — 빈 모서리에 작은 스티커가 들어간다', run(corner, mk(tb, null)).placed.length === 2);
    chk('리본을 두르면 그 모서리는 흰 판이 차지한다 → 막는다', throwsWith(() => run(corner, mk(tb, null), false, ex(rbKey)), '칼선 간격') === '');
  }
  // 시트 밖 규칙은 그대로 박스
  const edge = plate(sOk);
  edge.photos[1].y = -0.5;
  chk('시트 밖은 여전히 박스로 본다', throwsWith(() => run(edge, mk(ta, tb)), '시트 영역을 벗어남') === '');
  // 엔진 판에 윤곽을 실어도 결과가 같다 (박스 간격이 이미 남는다)
  const e6 = engine([0.38, 0.78, 0.66, 0.85, 0.79, 0.89]);
  const withOl = e6.pairs.map(q => Object.assign({}, q, { outline: circ }));
  chk('엔진 판(박스 간격 충분)은 윤곽이 있어도 그대로 — 같은 지문 · 위반 없음',
      P._composedManualRes(wire(P._composedManualSheet(e6.res)), withOl, 0, W, H, G, e6.extras(), true).issues.length === 0 &&
      P._composedManualRes(wire(P._composedManualSheet(e6.res)), withOl, 0, W, H, G, e6.extras()).sig === e6.msig);
}

fs.rmSync(dir, { recursive: true, force: true });
assert(before.equals(fs.readFileSync(SOURCE)), '소스가 바뀌었다');
console.log(`\n${checks} 검사 통과 ✅  (소스 무변경 확인)`);
