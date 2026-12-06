// '사진 인화' 화면(photoprint.html) 동작 회귀: 실제 화면 함수 + Everstory_photoprint.jsx 엔진, 합성 DOM 만 쓴다.
// 서버·Illustrator·주문 폴더는 열지 않는다. 화면의 픽셀 그리기는 보지 않는다 (개발 보드에서 눈으로).
// 보는 것: 자리 찾기 · 겹침/용지 밖/여백/해상도 검사 · 붙이기 · 자동 배치 = 엔진 그대로 · 만들기 요청 모양 ·
//          사진이 칸에 들어가는 모양(90° 돌림·꽉 채우기)이 .jsx _placePhoto 와 같은 규칙인지 · 되돌리기·저장 ·
//          .jsx 가 보드 값을 읽는 _optsFromLaunch.
// node scripts/order_intake/photoprint_ui_test.js
'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const {execFileSync} = require('child_process');
const root = path.resolve(__dirname, '../..');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'photoprint-ui-test-'));
let passed = 0;
function check(name, condition, extra) {
  assert.ok(condition, name + (extra !== undefined ? '   ' + JSON.stringify(extra) : ''));
  passed++;
  console.log('✅ ' + name);
}
const near = (a, b, t = 1e-6) => Math.abs(a - b) <= t;

const jsxPath = path.join(root, 'Everstory_photoprint.jsx');
const enginePath = path.join(temp, 'photoprint.js');
execFileSync(process.execPath, [path.join(root, 'tests/extract_all.js'), jsxPath, enginePath], {stdio: 'pipe'});
const engine = require(enginePath);

const el = () => ({value: '', textContent: '', innerHTML: '', className: '', hidden: false, disabled: false, title: '',
  style: {}, dataset: {}, classList: {toggle() {}, add() {}}, addEventListener() {}, querySelector: () => null,
  getBoundingClientRect: () => ({left: 0, top: 0}), clientWidth: 800, clientHeight: 600});
const elements = new Map();
const saved = new Map();
const context = vm.createContext({
  console, JSON, Math, URLSearchParams, Map, Set,
  location: {search: '?t=tok', href: ''},
  document: {querySelector: k => { if (!elements.has(k)) elements.set(k, el()); return elements.get(k); },
             querySelectorAll: () => [], createElement: el, head: {appendChild() {}}, activeElement: null},
  localStorage: {getItem: k => saved.has(k) ? saved.get(k) : null, setItem: (k, v) => saved.set(k, v)},
  setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, addEventListener() {},
  fetch: async () => ({ok: true, json: async () => ({})}),
});
const html = fs.readFileSync(path.join(__dirname, 'photoprint.html'), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
assert.ok(/\nboot\(\);\s*$/.test(script), '화면 스크립트 끝이 boot(); 이어야 한다');
vm.runInContext(script.replace(/\nboot\(\);\s*$/, '\n'), context);
const run = code => vm.runInContext(code, context);
context.engine = engine;
// 그리기만 뺀다 — 자리·검사·요청·되돌리기는 실제 코드다.
run('E = engine; render = () => {}; renderButtons = () => {}; S = defaults(fresh());');

console.log('══ 기본값 · 크기표 ══');
check('기본값 = .jsx (여백 5 · 간격 3 · 블리드 1 · 빈 곳 채우기 켬)', run('S.margin === 5 && S.gap === 3 && S.bleed === 1 && S.fill === true'));
check('크기표 = .jsx PHOTO_PRESETS · 기본 4 × 6″ · 맨 끝 직접 입력', run('presets()[E.PHOTO_PRESET_DEFAULT].label') === '4 × 6″'
  && run('presets()[customIdx()].w') === 0 && run('presets()[0].label') === '증명사진 3 × 4cm');
check('용지 = Letter 215.9 × 279.4 · A4 210 × 297 (가로면 바꿈)', run('JSON.stringify([paperSize(), paperSize({paper:"a4", land:true})])')
  === JSON.stringify([{w: 215.9, h: 279.4}, {w: 297, h: 210}]));

console.log('\n══ 사진 넣기 · 자리 찾기 ══');
const info = n => ({path: '/photos/' + n + '.jpg', name: n + '.jpg', px: [4000, 3000], v: '1'});
run(`globalThis.a = addRow(${JSON.stringify(info('A'))});`);
check('첫 사진 — 4 × 6″ 줄 · 여백 자리 (5, 5)', run('a.row.preset === E.PHOTO_PRESET_DEFAULT && near(a.row.w, 101.6) && near(a.row.h, 152.4) && a.placed.page === 0 && a.placed.it.x === 5 && a.placed.it.y === 5'.replace(/near/g, '((x,y)=>Math.abs(x-y)<1e-9)')));
run(`globalThis.b = addRow(${JSON.stringify(info('B'))});`);
check('둘째 — 옆에 안 들어가면 눕혀서 아래 (5, 160.4)', run('b.placed.page === 0 && b.placed.it.rot === true && b.placed.it.x === 5 && b.placed.it.y === 160.4'),
  run('b.placed'));
run(`globalThis.c = addRow(${JSON.stringify(info('C'))});`);
check('셋째 — 자리가 없으면 새 장', run('c.placed.page === 1 && S.pages.length === 2'));
check('다른 칸과 간격 이상 떨어진다', run('(() => { const r1 = rect(S.pages[0][0]), r2 = rect(S.pages[0][1]); return r2.y - (r1.y + r1.h) >= S.gap - 1e-9; })()'));
check('사진 방향대로 놓는 칸 — 가로 사진 → 눕힌 칸 · 세로 사진 → 그대로 · 정사각 줄은 안 돌림',
  run('naturalRot({w: 101.6, h: 152.4, aspect: 1.5}) === true && naturalRot({w: 101.6, h: 152.4, aspect: 0.75}) === false && naturalRot({w: 50.8, h: 50.8, aspect: 1.5}) === false && naturalRot({w: 101.6, h: 152.4, aspect: null}) === false'));
check('놓인 장수 세기', run('placedCount(a.row.id) === 1 && placedCount(c.row.id) === 1'));

console.log('\n══ 사진이 칸에 들어가는 모양 (.jsx _placePhoto 규칙) ══');
check('칸과 사진 방향이 다르면 90° — 정사각은 그대로',
  run('photoTurn({aspect: 4/3}, {w: 101.6, h: 152.4}) && !photoTurn({aspect: 0.75}, {w: 101.6, h: 152.4}) && !photoTurn({aspect: 1}, {w: 101.6, h: 152.4}) && !photoTurn({aspect: 1.5}, {w: 50.8, h: 50.8})'));
const box = run('drawBox({aspect: 4/3}, {w: 101.6, h: 152.4}, 1, true)');
check('꽉 채우기 — 돌린 뒤 칸+블리드를 덮는다 (넘치는 쪽만 남음)', box.turn && near(box.h, 154.4) && box.w >= 103.6 - 1e-9 && near(box.w, 154.4 * 0.75), box);
const fit = run('drawBox({aspect: 4/3}, {w: 101.6, h: 152.4}, 0, false)');
check('전체 보이기 — 칸 안에 다 들어간다', near(fit.w, 101.6) && fit.h <= 152.4 + 1e-9, fit);
check('해상도 = 긴 변 픽셀 ÷ 그려진 긴 변 인치 (.jsx 완료 창과 같은 식)',
  run('itemPpi({px: [4000, 3000], aspect: 4/3}, {w: 101.6, h: 152.4})') === Math.round(4000 / (154.4 / 25.4)));
check('해상도 — 픽셀이나 방향을 모르면 null', run('itemPpi({px: null, aspect: 1}, {w: 50, h: 50}) === null && itemPpi({px: [10, 10], aspect: null}, {w: 50, h: 50}) === null'));

console.log('\n══ 검사 ══');
run(`S = defaults(fresh());
  globalThis.r1 = addRow(${JSON.stringify(info('P'))}, S, false).row;
  globalThis.r2 = addRow(${JSON.stringify(Object.assign(info('Q'), {px: [150, 100]}))}, S, false).row;
  r1.aspect = 0.75; r2.aspect = 1.5; setRowSize(r2, 0);
  S.pages = [[{id: 901, r: r1.id, x: 5, y: 5, rot: false}, {id: 902, r: r1.id, x: 50, y: 50, rot: false},
              {id: 903, r: r1.id, x: 150, y: 5, rot: false}, {id: 904, r: r2.id, x: 2, y: 230, rot: true}]];`);
const marks = run('JSON.stringify([...pageChecks(S.pages[0]).entries()].map(([k, v]) => [k, [...v].sort()]))');
const m = new Map(JSON.parse(marks));
check('겹친 두 칸 = over', m.get(901).includes('over') && m.get(902).includes('over'), marks);
check('용지 밖 = out', m.get(903).includes('out'), marks);
check('여백 안쪽 = margin (알림만) · 낮은 해상도 = ppi', m.get(904).includes('margin') && m.get(904).includes('ppi') && !m.get(904).includes('out') && !m.get(904).includes('over'), marks);
check('겹침·용지 밖이 있으면 만들기 막음', run('allChecks().bad === true && allChecks().counts.over === 3 && allChecks().counts.out === 1 && allChecks().counts.margin === 1'));
run('r1.missing = true');
check('파일 없는 줄의 칸 = missing', run('[...pageChecks(S.pages[0]).get(901)].includes("missing")'));
run('S.pages = [[{id: 905, r: r2.id, x: 10, y: 10, rot: false}]]; r2.px = [6000, 4000];');
check('문제 없는 배치 = 막지 않음', run('allChecks().bad === false && allChecks().items === 1'));
check('재단기 판정 — 격자는 됨 · 바람개비는 안 됨',
  run('guillotine([{x:0,y:0,w:10,h:10},{x:12,y:0,w:10,h:10},{x:0,y:12,w:10,h:10},{x:12,y:12,w:10,h:10}])') === true
  && run('guillotine([{x:0,y:0,w:20,h:10},{x:22,y:0,w:10,h:20},{x:12,y:22,w:20,h:10},{x:0,y:12,w:10,h:20},{x:12,y:12,w:8,h:8}])') === false);

console.log('\n══ 붙이기 · 돌리기 · 복제 · 다른 장 ══');
run(`S = defaults(fresh());
  globalThis.s1 = addRow(${JSON.stringify(info('S1'))}, S, false).row;
  S.pages = [[{id: 1001, r: s1.id, x: 5, y: 5, rot: false}, {id: 1002, r: s1.id, x: 120, y: 30, rot: false}]];`);
const snapped = run('snapPos(S.pages[0][1], 5 + 101.6 + 3 + 0.9, 5.8, S, 3)');
check('붙이기 — 이웃 칸 오른쪽 + 간격 · 위 여백에 (화면 7px 안)', near(snapped.x, 109.6) && near(snapped.y, 5), snapped);
const loose = run('snapPos(S.pages[0][1], 5 + 101.6 + 3 + 4, 40, S, 3)');
check('붙이기 — 멀면 그대로', near(loose.x, 113.6) && near(loose.y, 40), loose);
run('S.pages[0][1].x = 40; S.pages[0][1].y = 60; rotateItem(1002);');
const rr = run('rect(S.pages[0][1])');
check('90° 돌리기 — 가운데 그대로 · 가로세로 바뀜', run('S.pages[0][1].rot') === true && near(rr.x + rr.w / 2, 40 + 101.6 / 2) && near(rr.y + rr.h / 2, 60 + 152.4 / 2) && near(rr.w, 152.4, 1e-3), rr);
run('S.pages[0][1].rot = false; S.pages[0][1].x = 100; S.pages[0][1].y = 100; rotateItem(1002);');
const re = run('rect(S.pages[0][1])');
check('90° 돌리기 — 용지 밖으로 나가면 용지 안으로 밀어 넣음', near(re.x + re.w, 215.9, 1e-3) && re.y >= 0, re);
run('S.pages = [[{id: 1003, r: s1.id, x: 5, y: 5, rot: false}]]; globalThis.d1 = dupItem(1003);');
check('한 장 더 — 같은 방향 자리가 없으면 돌려서라도 같은 장에 (5, 160.4)', run('d1 && d1.r === s1.id && d1.rot === true && d1.x === 5 && d1.y === 160.4 && S.pages[0].length === 2'), run('d1'));
run('S.pages = [[{id: 1004, r: s1.id, x: 5, y: 5, rot: true}]]; globalThis.d2 = dupItem(1004);');
check('한 장 더 — 자리가 있으면 같은 방향으로 바로 아래', run('d2.rot === true && d2.x === 5 && d2.y === 5 + 101.6 + 3'), run('d2'));
run('S.pages = [[{id: 1003, r: s1.id, x: 5, y: 5, rot: false}]];');
run('globalThis.mv = moveToPage(1003, 5);');
check('다른 장으로 — 새 장을 만들어 옮기고 그 장을 본다', run('mv === true && S.pages.length >= 2 && S.pages[S.page].some(i => i.id === 1003) && !S.pages[0].some(i => i.id === 1003)'));
run('globalThis.nr = dupRow(s1.id);');
check('다른 크기 줄 — 같은 사진 · 다음 크기 (5 × 7″)', run('nr.path === s1.path && presets()[nr.preset].label') === '5 × 7″');
run('setRowSize(s1, 0);');
check('줄 크기 바꾸면 그 줄 칸이 다 바뀜 (증명사진 30 × 40mm)', run('(() => { const r = rect(S.pages[S.page].find(i => i.id === 1003)); return r.w === 30 && r.h === 40 && s1.unit === 1; })()'));
run('delRow(s1.id);');
check('줄 빼기 — 그 줄 칸도 다 빠진다', run('S.pages.every(p => p.every(i => i.r !== s1.id)) && !rowById(s1.id)'));

console.log('\n══ 자동 배치 = 엔진 그대로 ══');
run(`S = defaults(fresh());
  globalThis.x1 = addRow(${JSON.stringify(info('X1'))}, S, false).row; x1.count = 2;
  globalThis.x2 = addRow(${JSON.stringify(info('X2'))}, S, false).row; setRowSize(x2, 3); x2.count = 3;
  globalThis.x3 = addRow(${JSON.stringify(info('X3'))}, S, false).row; x3.count = 0;
  globalThis.auto = autoLayout();`);
const direct = (() => {
  const R = engine._packAll([{w: 101.6, h: 152.4, count: 2}, {w: 63.5, h: 88.9, count: 3}],
    {paperW: 215.9, paperH: 279.4, orient: 1, margin: 5, gap: 3, fillPage: true});
  return R.pages.map(pg => { const off = engine._pageOffset(pg, R.paperW, R.paperH, 5);
    return pg.items.map(it => [it.e, Math.round((off.x + it.x) * 1000) / 1000, Math.round((off.y + it.y) * 1000) / 1000, !!it.rot]); });
})();
const mine = run('JSON.stringify(auto.pages.map(p => p.map(it => [it.r === x1.id ? 0 : 1, it.x, it.y, it.rot])))');
check('자동 배치 — 엔진 _packAll + _pageOffset 와 같은 자리 (장수 0 줄은 뺌)', run('auto.ok') && mine === JSON.stringify(direct), {mine, direct});
check('자동 배치 결과는 겹침·용지 밖 없음', run('(() => { S.pages = auto.pages; return !allChecks().bad; })()'));
run('S.land = true; globalThis.autoL = autoLayout();');
check('가로 용지면 가로로만', run('autoL.ok && autoL.pages.every(p => p.every(it => { const r = rect(it); return r.x + r.w <= 279.4 + 1e-6 && r.y + r.h <= 215.9 + 1e-6; }))'));
run('S.land = false; setRowSize(x1, customIdx(), 300, 300, 1); globalThis.autoBad = autoLayout();');
check('용지보다 큰 사진 — 이유와 사진 이름', run('autoBad.ok') === false && /X1\.jpg/.test(run('autoBad.reason')), run('autoBad.reason'));
run('S.rows.forEach(r => { r.count = 0; }); globalThis.autoNone = autoLayout();');
check('장수가 다 0 이면 안 한다', run('autoNone.ok') === false);

console.log('\n══ 만들기 요청 ══');
run(`S = defaults(fresh());
  globalThis.p1 = addRow(${JSON.stringify(info('P1'))}, S, false).row;
  globalThis.p2 = addRow(${JSON.stringify(info('P2'))}, S, false).row; setRowSize(p2, 5);
  globalThis.p3 = addRow(${JSON.stringify(info('P3'))}, S, false).row;
  S.pages = [[{id: 1, r: p2.id, x: 5, y: 5, rot: true}, {id: 2, r: p1.id, x: 5, y: 100, rot: false}], [], [{id: 3, r: p2.id, x: 5, y: 5, rot: false}]];
  S.marks = 1; S.crop = false;
  globalThis.body = payload();`);
const body = run('JSON.parse(JSON.stringify(body))');
check('놓인 줄만 · 처음 쓴 순서로 번호 · 빈 장 뺌', body.rows.length === 2 && body.rows[0].name === 'P2.jpg' && body.rows[1].name === 'P1.jpg'
  && body.pages.length === 2 && body.pages[0][0].r === 0 && body.pages[0][1].r === 1, body);
check('칸 = 놓인 방향의 가로·세로 (mm) · 줄 = 원래 크기', near(body.pages[0][0].w, 127) && near(body.pages[0][0].h, 88.9)
  && near(body.rows[0].w, 88.9) && near(body.rows[0].h, 127) && body.rows[0].unit === 0, body.pages[0][0]);
check('용지·자르기 값', body.paper === 'letter' && body.land === false && body.crop === false && body.marks === 1 && body.bleed === 1 && body.margin === 5 && body.gap === 3);
check('경로는 고른 그대로', body.rows[1].path === '/photos/P1.jpg');

console.log('\n══ 되돌리기 · 저장 ══');
run('undoStack = []; S = defaults(fresh()); globalThis.u1 = addRow({path: "/p/u.jpg", name: "u.jpg"}, S, false).row;');
run('change(() => { S.pages[0].push({id: 77, r: u1.id, x: 5, y: 5, rot: false}); });');
run('change(() => { S.pages[0][0].x = 60; });');
check('되돌리기 — 한 단계씩', run('undo() && S.pages[0][0].x === 5') && run('undo() && S.pages[0].length === 0') && run('undo()') === false);
run('change(() => { S.paper = "a4"; S.pages[0].push({id: 78, r: u1.id, x: 7, y: 8, rot: true}); });');
const back = run('JSON.stringify(restore())');
check('저장 → 다시 열기 (고른 칸은 안 남김)', JSON.parse(back).paper === 'a4' && JSON.parse(back).pages[0][0].y === 8 && JSON.parse(back).sel === null);
saved.set('everstory.photoprint.v1', '{broken');
check('깨진 저장값 = 새로 시작', run('restore()') === null);
saved.set('everstory.photoprint.v1', JSON.stringify({rows: [], pages: [[]], paper: 'a3'}));
check('모르는 용지 = 새로 시작', run('restore()') === null);

console.log('\n══ .jsx 가 보드 값을 읽는 쪽 (_optsFromLaunch) ══');
global.File = function (p) { this.fsName = p; this.name = encodeURI(p.split('/').pop()); };
const opt = engine._optsFromLaunch({photoprint: 1, paperW: 215.9, paperH: 279.4, land: false, crop: true, bleed: 0.5, marks: 7,
  margin: 5, gap: 3, rows: [{file: '/p/a.jpg', name: 'a.jpg', w: 101.6, h: 152.4, unit: 0}, {file: '/p/b.jpg', w: 30, h: 40, unit: 1}],
  pages: [[{e: 0, x: 11.2, y: 11.2, w: 152.4, h: 101.6}, {e: 1, x: 170, y: 11.2, w: 30, h: 40}]], out: {ai: '/o/x.ai', pdf: '/o/x.pdf'}});
check('받은 자리 그대로 (계산 안 함 · given)', opt.layout.given === true && opt.layout.pages[0].items[0].x === 11.2 && opt.layout.paperLand === false
  && opt.paperW === 215.9 && opt.fillPage === false);
check('눕힌 칸 = 줄 가로와 다른 칸 (복제 캐시 키)', opt.layout.pages[0].items[0].rot === true && opt.layout.pages[0].items[1].rot === false);
check('이름 없으면 파일 이름 · 단위 · 모르는 표시 값은 재단 표시', opt.entries[1].name === 'b.jpg' && opt.entries[1].unit === 1 && opt.marks === engine.MARK_TRIM);
check('저장 경로 · 블리드', opt.out.ai === '/o/x.ai' && opt.out.pdf === '/o/x.pdf' && opt.bleed === 0.5 && opt.crop === true);
const src = fs.readFileSync(jsxPath, 'utf8');
const save = src.slice(src.indexOf('function _saveOut('));
check('.jsx 저장 순서 — .ai(칼선 켬) → 칼선 끔 → PDF → 그 문서만 닫기',
  save.indexOf('doc.saveAs(ai') < save.indexOf('.visible = false') && save.indexOf('.visible = false') < save.indexOf('doc.saveAs(pdf')
  // 닫기 전 비교는 한글 NFD/NFC 를 맞춰서 (2026-12-05)
  && save.indexOf('doc.saveAs(pdf') < save.indexOf('_nfcHangul(String(doc.fullName.fsName)) === _nfcHangul(String(pdf.fsName))') && /pdfCompatible = false/.test(save));
check('.jsx — 받은 자리면 가운데 옮기기 안 함', /R\.given \? \{ x: 0, y: 0 \} : _pageOffset/.test(src) && /opt\.layout \|\| _packAll/.test(src));

fs.rmSync(temp, {recursive: true, force: true});
console.log('\n' + passed + '개 통과 ✅');
