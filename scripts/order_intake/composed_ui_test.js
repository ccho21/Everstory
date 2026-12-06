// 구성 화면 동작 회귀: 실제 HTML 함수 + range 엔진, 합성 API/DOM만 사용한다.
// 서버·Adobe·실제 주문 폴더는 열지 않는다. 화면의 픽셀 배치 검사는 아니다.
// node scripts/order_intake/composed_ui_test.js
'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const {execFileSync} = require('child_process');
const root = path.resolve(__dirname, '../..');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'composed-ui-test-'));
let passed = 0;
function check(name, condition) {
  assert.ok(condition, name);
  passed++;
  console.log('✅ ' + name);
}
async function main() {
  const enginePath = path.join(temp, 'range.js');
  execFileSync(process.execPath, [path.join(root, 'tests/extract_all.js'), path.join(root, 'Everstory_range.jsx'), enginePath], {stdio: 'pipe'});
  const engine = require(enginePath);
  const elements = new Map(), saved = new Map();
  function element(key) {
    if (!elements.has(key)) elements.set(key, {value: '', textContent: '', innerHTML: '', hidden: false,
      dataset: {}, classList: {toggle() {}}, addEventListener() {}});
    return elements.get(key);
  }
  let payload, submitted;
  const posts = [];     // POST 순서대로 (만들기 뒤의 상태 저장까지 본다)
  const routes = {};   // GET 경로별 응답 (Special Day 선택지 등) — 없으면 payload
  const context = vm.createContext({
    engine, console, URLSearchParams, location: {search: ''}, history: {replaceState() {}},
    JSON,     // 엔진과 같은 realm 의 배열을 만들게 (엔진은 `instanceof Array` 로 본다 — 브라우저에서는 한 realm 이라 문제없다)
    document: {querySelector: element, querySelectorAll: () => []},
    localStorage: {getItem: k => saved.get(k) || null, setItem: (k, v) => saved.set(k, v)},
    setTimeout: () => 0, clearTimeout() {},
    fetch: async (_url, options) => {
      if (options) { submitted = JSON.parse(options.body); posts.push({url: String(_url), body: submitted}); }
      const route = Object.keys(routes).find(p => String(_url).startsWith(p + '?'));
      return {ok: true, json: async () => options ? {ok: true, summary: 'synthetic'} : (route ? routes[route] : payload)};
    }
  });
  const html = fs.readFileSync(path.join(__dirname, 'composed_preview.html'), 'utf8');
  const script = html.match(/<script>([\s\S]*?)<\/script>/)[1].replace(/\ninit\(\);\s*$/, '\n');
  vm.runInContext(script, context);
  // 그림·카드 레이아웃만 제외한다. loadFolder/compute/make/요약/스타일 버튼은 실제 코드다.
  vm.runInContext('E = engine; buildList = () => {}; updateList = () => {}; renderSheets = () => {}; scheduleStyles = () => {};', context);
  const read = expression => vm.runInContext(expression, context);
  // 엔진은 이 파일의 realm 에서 돈다 — 화면이 만든 범위 배열을 같은 realm 의 배열로 바꿔 넘긴다 (브라우저에서는 한 realm 이라 필요 없다).
  read('{ const own = engRange; engRange = p => { const r = own(p); return r ? JSON.parse(JSON.stringify(r)) : r; }; }');
  // 장수 맞추기(2026-12-03)는 기본 켬이다. 아래 블록들은 그 전부터 있던 동작(끈 상태)을 그대로 본다 —
  // 켠 상태는 맨 뒤 전용 블록에서 본다.
  read('S.balance = false');
  // 최대 크기(2026-12-03)는 기본 1.5″ 다. 아래 블록들은 그 전부터 있던 동작(종류 범위 그대로 = 2.5″)을 본다 — 기본값은 맨 뒤 전용 블록에서.
  read('MAXIN.def = 2.5; S.maxIn = 2.5');
  const key = 'everstory.composed.nameStyle';
  function fixture(n, prefill = {}) {
    return {features: ['layouts', 'sizes', 'nameStyles', 'counts'], today: '2026-09-21', sheets: 0,
      prefill: {nameText: 'SYNTHETIC', stickerName: 'MIA', orderNumber: 'TEST', ...prefill},
      pairs: Array.from({length: n}, (_, i) => ({base: 'SYNTHETIC_' + (i + 1) + '_SML', label: 'SYNTHETIC_' + (i + 1) + '_SML',
        canvas: [40, 60], v: 'test', cut: {bad: false, srcOk: true, sig: engine._traceSignature(), rel: [0, 0, 1, 1]}}))};
  }
  async function load(n, prefill, fresh = true) {
    payload = fixture(n, prefill);
    await read('loadFolder("SYNTHETIC", ' + fresh + ')');
  }
  const contract = {pack: 'NAME', photosOrdered: 5, sheets: 1, quantity: 2, extraSheets: 3, nameStyle: 'bubble',
    options: [{key: 'Extra sheets', value: 'Add 3 extra print'}, {key: 'Special instructions', value: '<keep & show>'}]};
  saved.set(key, 'retro');
  await load(5, contract);
  check('NAME 주문 스타일이 저장한 스타일보다 먼저', read('S.nameStyle') === 'bubble' && saved.get(key) === 'retro');
  check('주문 계약·수량·추가 인쇄를 읽기 전용으로 표시',
    element('#orderContract').textContent === 'Name & Photo · 최종 5디자인 · A5 1장 · 수량 2 · 추가 인쇄 +3 · 같은 시트 8장 인쇄');
  // Extra sheets (2026-09-25): 인테이크가 읽은 추가 장수 × 수량 = 같은 시트 인쇄 장수 — 요약 줄 + 경고 한 줄
  check('같은 시트 여러 장 인쇄는 경고 한 줄 (만들기는 막지 않음)',
    element('#wbChecks').innerHTML.includes('인쇄: 같은 시트 8장 (수량 2 · 추가 인쇄 +3)') && read('S.blockers.length') === 0);
  check('옵션 특수문자를 textContent에 그대로 표시', element('#orderOptions').textContent.includes('<keep & show>') && element('#orderOptions').innerHTML === '');
  check('정상 NAME 5장에는 계약 경고 없음', !element('#wbChecks').innerHTML.includes('Name &amp; Photo:'));
  check('정상 NAME 주문은 만들기 가능', read('S.blockers.length') === 0 && element('#make').disabled === false);
  await read('make()');
  check('launch 지문 필드 모양 그대로', JSON.stringify(Object.keys(submitted.expect).sort()) === JSON.stringify(['decos', 'sheets', 'sigs', 'stickers']));
  check('계약·옵션은 제작 launch에 새로 넣지 않음', !('pack' in submitted) && !('options' in submitted) && submitted.bases.length === 5);
  read('S.busy = false');
  const initialSig = submitted.expect.sigs.join();
  payload = fixture(5, {...contract, quantity: 8, extraSheets: 0, options: []});
  await read('loadFolder("SYNTHETIC", false)');
  await read('make()');
  check('수량·옵션 표시는 배치 지문에 영향 없음', submitted.expect.sigs.join() === initialSig);
  check('새로고침하면 계약 수량과 빈 옵션 표시 갱신', element('#orderContract').textContent.endsWith('수량 8 · 같은 시트 8장 인쇄') && element('#orderOptions').hidden && !element('#orderOptions').textContent);
  read('S.busy = false');
  await load(6, contract);
  check('NAME 6장 선택은 경고만, 6장을 자동으로 줄이지 않음', element('#wbChecks').innerHTML.includes('선택 6장') && read('S.sel.length') === 6 && read('S.blockers.length') === 0 && !element('#make').disabled);
  await load(7, contract);
  read('S.pairs.forEach(p => p.selected = true); compute()');
  check('NAME 2시트는 경고만', read('S.results.length') === 2 && element('#wbChecks').innerHTML.includes('시트가 2장 이상') && read('S.blockers.length') === 0);
  await load(5, {...contract, stickerName: ''});
  check('NAME 이름 없음은 경고만', element('#wbChecks').innerHTML.includes('이름이 비어') && read('S.blockers.length') === 0);
  // No name 주문 (2026-09-24): 이름 빈 칸이 정상 — 경고 대신 안내, 이름을 넣으면 경고
  await load(5, {...contract, stickerName: '', noName: true});
  check('No name 주문은 경고 대신 사진만 안내 · 막지 않음', element('#wbChecks').innerHTML.includes('이름 없음(No name) 주문') &&
    !element('#wbChecks').innerHTML.includes('이름이 비어') && read('S.blockers.length') === 0 && read('S.hero.spec') === null);
  await load(5, {...contract, stickerName: 'MIA', noName: true});
  check('No name 주문에 이름이 들어 있으면 경고', element('#wbChecks').innerHTML.includes('No name)인데 스티커 이름'));
  await load(5, {...contract, stickerName: 'Chloé'});
  check('엔진이 이름을 생략하면 기존 경고 한 번', read('!!S.hero.skipped') && (element('#wbChecks').innerHTML.match(/스티커 이름:/g) || []).length === 1 && read('S.blockers.length') === 0);
  await load(6, {quantity: 3, options: [{key: 'Crop preference', value: 'Round'}]});
  check('일반 주문으로 이동하면 저장한 스타일 복원', read('S.nameStyle') === 'retro');
  check('일반 6사진 흐름에는 NAME 경고 없음', read('S.sel.length') === 6 && !element('#wbChecks').innerHTML.includes('Name &amp; Photo:'));
  check('일반 주문은 NAME 계약 없이 수량·옵션만 표시', element('#orderContract').textContent === '수량 3 · 같은 시트 3장 인쇄' && element('#orderOptions').textContent === '주문 옵션: Crop preference = Round');
  await load(5, {...contract, quantity: 1, extraSheets: 0});
  check('한 장짜리 주문은 인쇄 장수 표시·경고 없음', element('#orderContract').textContent === 'Name & Photo · 최종 5디자인 · A5 1장 · 수량 1' &&
    !element('#wbChecks').innerHTML.includes('인쇄: 같은 시트'));
  saved.set(key, 'bubble');
  await load(5, {...contract, nameStyle: 'retro'});
  await load(5, {});
  check('직전 retro 주문 뒤에도 저장한 bubble 복원', read('S.nameStyle') === 'bubble');
  check('매니페스트 없는 폴더는 이전 계약·수량·옵션을 비움', element('#orderContract').hidden && !element('#orderContract').textContent && element('#orderOptions').hidden && !element('#orderOptions').textContent);
  saved.set(key, 'unknown');
  await load(5, {});
  check('알 수 없는 저장 스타일은 엔진 첫 스타일', read('S.nameStyle') === engine.COMPOSED_NAME_STYLES[0].key);
  saved.clear();
  await load(5, {});
  check('저장 스타일이 없어도 엔진 첫 스타일', read('S.nameStyle') === engine.COMPOSED_NAME_STYLES[0].key);

  // 작은 이름 넣기/빼기 (2026-09-23) — 서버가 받을 때만 보이고 보낸다. 주문을 새로 열면 다시 넣기.
  saved.clear();
  await load(5, {});
  read('S.busy = false');
  await read('make()');
  check('예전 서버(smallName 기능 없음)면 작은 이름 버튼을 숨기고 값도 안 보낸다 (미리보기·Illustrator 모두 넣음)',
    element('#fSmall').hidden === true && !('smallName' in submitted) && read('S.results[0].r.name2Box !== null'));
  read('S.busy = false');
  payload = {...fixture(5, {}), features: ['layouts', 'sizes', 'nameStyles', 'counts', 'smallName']};
  await read('loadFolder("SYNTHETIC", true)');
  await read('make()');
  const smallOnSig = submitted.expect.sigs.join();
  check('작은 이름 기본 = 넣기 · 버튼 보임 · launch 에 smallName true',
    element('#fSmall').hidden === false && read('S.smallName') === true && submitted.smallName === true &&
    read('S.results[0].r.name2Box !== null'));
  read('S.busy = false; S.smallName = false; compute()');
  await read('make()');
  check('빼기 → 미리보기에서 작은 이름이 빠지고 launch 에 smallName false · 배치 지문도 달라진다',
    submitted.smallName === false && read('S.results[0].r.name2Box === null && S.hero.spec.smallName === false') &&
    submitted.expect.sigs.join() !== smallOnSig);
  read('S.busy = false');
  await read('loadFolder("SYNTHETIC", true)');
  check('다른 주문을 새로 열면 다시 넣기', read('S.smallName') === true && read('S.results[0].r.name2Box !== null'));

  // 리본 띠 (2026-11-27) — 서버가 받을 때만 보이고, 골랐을 때만 보낸다. 배치(지문)는 안 바뀐다. 주문을 새로 열면 없음.
  read('S.busy = false');
  await read('make()');
  check('예전 서버(ribbon 기능 없음)면 리본 띠 버튼을 숨기고 값도 안 보낸다',
    element('#fRibbon').hidden === true && !('ribbon' in submitted) && read('ribbonOn()') === '');
  read('S.busy = false');
  payload = {...fixture(5, {}), features: ['layouts', 'sizes', 'nameStyles', 'counts', 'smallName', 'ribbon']};
  await read('loadFolder("SYNTHETIC", true)');
  await read('make()');
  const ribbonOffSig = submitted.expect.sigs.join();
  check('리본 띠 기본 = 없음 · 버튼 보임 · launch 에 ribbon 없음',
    element('#fRibbon').hidden === false && read('S.ribbon') === '' && !('ribbon' in submitted));
  read('S.busy = false; S.ribbon = "merry"; compute()');
  await read('make()');
  const ribbonCount = read('E._composedRibbonCount("merry", S.results[0].r.placed)');
  check('Merry Christmas → launch 에 ribbon "merry" · 배치 지문은 그대로 · 1.5″ 이상 스티커에만 그림',
    submitted.ribbon === 'merry' && submitted.expect.sigs.join() === ribbonOffSig && ribbonCount > 0 &&
    ribbonCount < read('S.results[0].r.placed.length') &&
    read('ribbonHtml(29, 52.8, 2, mm => mm + "px")').includes('class="rb"') && read('ribbonHtml(15, 31, 1, mm => mm + "px")') === '',
    `${ribbonCount}장`);
  read('S.busy = false; S.ribbon = "nope"; compute()');
  await read('make()');
  check('엔진이 모르는 리본 값은 그리지도 보내지도 않는다', !('ribbon' in submitted) && read('ribbonOn()') === '');
  read('S.busy = false');
  await read('loadFolder("SYNTHETIC", true)');
  check('다른 주문을 새로 열면 리본 띠 없음', read('S.ribbon') === '');

  // Special Day 주문 (EVS-SDAY-…, 2026-10-13): 새 주문을 열면 스크립트·디자인·글자·1.5″·사진 전부를 주문대로.
  // 선택지는 실제 .jsx 표에서 서버 함수로 만든다 (fixture 로 베끼지 않는다). 그리기·목록은 빼고 칸 값만 본다.
  const choices = kind => JSON.parse(execFileSync('python3', ['-B', '-c',
    'import json,sys; sys.path.insert(0, sys.argv[1]); import composed_preview as cp, webui; ' +
    'print(json.dumps(cp.' + kind + '_choices(webui.' + kind.toUpperCase() + '_JSX)))', __dirname], {encoding: 'utf8'}));
  routes['/api/composed/bday'] = choices('bday');
  routes['/api/composed/ring'] = choices('ring');
  vm.runInContext('altList = () => {}; altSummary = () => {}; xLoadFontList = async () => ({family: "x", weight: 400, spec: {}, fallback: true});', context);
  const sdPhoto = {design: 'photo', message: 'You made my day', topLine: '', bottomLine: '', sizeMm: 38.1};
  payload = fixture(3, {stickerName: 'Harin', specialDay: sdPhoto, notes: []});
  await read('loadFolder("SD PHOTO EVS-1", true)');
  const popIdx = routes['/api/composed/bday'].designs.findIndex(d => d.key === 'POP');
  check('Special Day 사진 스티커 주문 → 스크립트 Special Day · 디자인 팝 사진', read('A.script') === 'bday' &&
    element('#script').value === 'bday' && element('#bDesign').value === String(popIdx) && popIdx >= 0);
  check('문구·이름 = 주문 Message·Name, 사이즈 = 1.5″', element('#bLine1').value === 'You made my day' &&
    element('#bLine2').value === '' && element('#bName').value === 'Harin' &&
    routes['/api/composed/bday'].sizesMm[+element('#bSize').value] === 38.1);
  check('고객 사진 3장 전부 넣기 (다른 주문은 첫 장만)', read('A.pairs.length === 3 && A.pairs.every(p => p.on)'));
  check('팝 사진 제목 = 기본 HAPPY / BIRTHDAY (.jsx POP_TITLE_DEFAULT)', element('#bTitleTop').value === 'HAPPY' &&
    element('#bTitleBot').value === 'BIRTHDAY');
  element('#bTitleTop').value = 'CONGRATS'; element('#bTitleBot').value = ''; read('A.bTitleTouched = true');
  await read('loadFolder("SD PHOTO EVS-1b", true)');
  check('제목은 주문마다 — 고친 제목은 새 주문을 열면 기본으로 돌아간다', element('#bTitleTop').value === 'HAPPY' &&
    element('#bTitleBot').value === 'BIRTHDAY' && read('A.bTitleTouched') === false);
  check('Special Day 칸 아래 안내 (주의 없음)', element('#sdOrder').hidden === false &&
    element('#sdOrder').textContent.includes('사진 스티커') && element('#sdOrder').className === 'hint');
  const sdRing = {design: 'ring', message: '', topLine: "HARIN'S 2ND BIRTHDAY", bottomLine: '2026.08.23', sizeMm: 38.1};
  payload = fixture(1, {stickerName: '', specialDay: sdRing, notes: ['사진 1장 테스트 메모']});
  await read('loadFolder("SD RING EVS-2", true)');
  check('Special Day 링 배지 주문 → 디자인 Ring · 링 배지 폼', read('A.script') === 'ring' && element('#bDesign').value === 'ring');
  check('윗줄·아랫줄 = 주문 Top line·Bottom line, 사이즈 = 1.5″', element('#rTop').value === "HARIN'S 2ND BIRTHDAY" &&
    element('#rBot').value === '2026.08.23' && routes['/api/composed/ring'].sizesMm[+element('#rSize').value] === 38.1);
  check('주문 메모는 Special Day 안내 줄에 경고로', element('#sdOrder').textContent.includes('주문 메모: 사진 1장 테스트 메모') &&
    element('#sdOrder').className === 'hint warn');
  // 스트라이프 배지 (2026-10-15) — 링 스크립트 + STRIPE 레이아웃 · 아랫줄 비움 (링 주문 다음에 열어도 레이아웃이 바뀐다)
  const sdStripe = {design: 'stripe', message: '', topLine: "LEO'S 1ST BIRTHDAY", bottomLine: '', sizeMm: 38.1};
  payload = fixture(1, {stickerName: '', specialDay: sdStripe, notes: []});
  await read('loadFolder("SD STRIPE EVS-4", true)');
  const ringKeys = routes['/api/composed/ring'].layoutKeys;
  check('Special Day 스트라이프 배지 주문 → Ring 스크립트 · STRIPE 레이아웃 · 윗줄 · 아랫줄 비움 · 1.5″',
    read('A.script') === 'ring' && element('#bDesign').value === 'ring' && ringKeys[+element('#rLayout').value] === 'STRIPE' &&
    element('#rTop').value === "LEO'S 1ST BIRTHDAY" && element('#rBot').value === '' &&
    routes['/api/composed/ring'].sizesMm[+element('#rSize').value] === 38.1 && element('#sdOrder').textContent.includes('스트라이프 배지'));
  payload = fixture(1, {stickerName: '', specialDay: sdRing, notes: []});
  await read('loadFolder("SD RING EVS-5", true)');
  check('스트라이프 다음 링 배지 주문 → 레이아웃이 RING 으로 돌아온다', ringKeys[+element('#rLayout').value] === 'RING' && element('#rBot').value === '2026.08.23');
  payload = fixture(2, {notes: []});
  await read('loadFolder("PLAIN EVS-3", true)');
  await read('altLoad("PLAIN EVS-3")');
  check('일반 주문은 스크립트를 바꾸지 않고 (운영자 선택) 첫 장만 · 안내 줄 숨김', read('A.script') === 'ring' &&
    read('A.sd') === null && read('A.pairs.filter(p => p.on).length') === 1 && element('#sdOrder').hidden === true);

  // Santa Photo 주문 (EVS-XMAS-…, 2026-11-28): Merry Christmas = Composed + 리본 띠 자동 · 캐릭터만 = 리본 없음 ·
  // 홀리데이 카드 = 스크립트 Christmas · 디자인 HOLIDAY · 이름 = 주문 Name · 사진 전부.
  routes['/api/composed/xmas'] = choices('xmas');
  const withRibbon = (n, prefill) => ({...fixture(n, prefill), features: ['layouts', 'sizes', 'nameStyles', 'counts', 'smallName', 'ribbon']});
  read('setScript("composed")');
  payload = withRibbon(4, {stickerName: '', xmas: {style: 'merry'}, notes: []});
  await read('loadFolder("XM MERRY EVS-6", true)');
  check('Santa Photo Merry Christmas 주문 → Composed 그대로 · 리본 띠 켜짐 · 계약 줄·안내 줄에 표시',
    read('S.ribbon') === 'merry' && read('ribbonOn()') === 'merry' && element('#script').value !== 'xmas' &&
    element('#orderContract').textContent.includes('Santa Photo Merry Christmas 리본') &&
    element('#formHint').textContent.includes('리본 띠는 주문 스타일'));
  payload = withRibbon(4, {stickerName: '', xmas: {style: 'plain'}, notes: []});
  await read('loadFolder("XM PLAIN EVS-7", true)');
  check('Santa Photo 캐릭터만 주문 → 리본 띠 없음 (직전 주문의 리본을 물려받지 않는다)',
    read('S.ribbon') === '' && element('#orderContract').textContent.includes('Santa Photo 캐릭터만') &&
    !element('#formHint').textContent.includes('리본 띠'));
  payload = {...fixture(4, {stickerName: '', xmas: {style: 'merry'}, notes: []}), features: ['layouts', 'sizes', 'nameStyles', 'counts', 'smallName']};
  await read('loadFolder("XM MERRY OLD EVS-8", true)');
  check('예전 서버(ribbon 기능 없음)에서 Merry Christmas 주문 → 리본 못 켬을 경고로 알린다',
    read('S.ribbon') === '' && element('#formHint').textContent.includes('리본 띠를 못 켰어요') && element('#formHint').className === 'hint warn');
  payload = withRibbon(4, {stickerName: 'Harin', xmas: {style: 'card'}, notes: []});
  await read('loadFolder("XM CARD EVS-9", true)');
  const holidayIdx = routes['/api/composed/xmas'].designs.findIndex(d => d.key === 'HOLIDAY');
  check('Santa Photo 홀리데이 카드 주문 → 스크립트 Christmas · 디자인 홀리데이 카드 · 이름 = 주문 Name · 사진 4장 전부',
    read('A.script') === 'xmas' && element('#script').value === 'xmas' && holidayIdx >= 0 &&
    element('#xDesign').value === String(holidayIdx) && element('#xName').value === 'Harin' &&
    read('A.pairs.length === 4 && A.pairs.every(p => p.on)') && read('S.ribbon') === '');
  payload = withRibbon(4, {stickerName: '', xmas: {style: 'merry'}, notes: []});
  await read('loadFolder("XM MERRY EVS-10", true)');
  check('카드 주문 다음 Merry Christmas 주문 → 스크립트가 Composed 로 돌아오고 리본 띠 켜짐',
    read('A.script') === 'composed' && element('#script').value === 'composed' && read('S.ribbon') === 'merry');

  // 실제 보드 render를 실행한 뒤 표 HTML을 표준 HTML 파서로 읽어 텍스트·속성 값을 확인한다.
  // 자리 직접 넘기기 (마스터 보드 P0, 2026-12-03) — 화면에 보이는 자리를 그대로 넘긴다. 켜고 끄는 스위치는 12-03 에 없앴다 (늘 이 방식).
  {
    const ALL = ['layouts', 'sizes', 'nameStyles', 'counts', 'smallName', 'ribbon'];
    const open = async (features, n = 5) => { payload = {...fixture(n, {}), features}; await read('loadFolder("SYNTHETIC", true)'); };
    const send = async () => { read('S.busy = false'); await read('make()'); return submitted; };
    saved.clear();
    await open([...ALL, 'manual']);
    check('새 방식 스위치는 없다 — 화면에도 저장 값에도 (12-03 예전 방식 없앰)',
      !html.includes('fManual') && !html.includes('everstory.composed.manual') && read('typeof manualOn') === 'undefined' && !('manual' in read('S')));
    // 배치는 손으로 골라 둔 것으로 친다 — 아직 안 고른 시트는 후보에서 먼저 고르므로(P2) 그 영향은 따로 본다.
    read('S.choice[0] = {style: "center", kind: "base", seed: 0}; compute()');
    const on = await send();
    const r0 = read('S.results[0].r'), sent0 = read('S.results[0].sent');
    check('시트마다 사진 목록·메인·스티커·데코·이름 자리를 넘긴다',
      on.manual.length === 1 && on.manual[0].bases.join() === on.bases.join() && on.manual[0].main === read('S.results[0].main') &&
      on.manual[0].photos.length === r0.placed.length && on.manual[0].decos.length === r0.decos.length &&
      !!on.manual[0].name === !!r0.nameBox && !!on.manual[0].name2 === !!r0.name2Box &&
      on.manual[0].photos.every((e, i) => e.p === r0.placed[i].photo && e.inch === r0.placed[i].inch &&
        Math.abs(e.x - r0.placed[i].x / engine.MM_TO_PT) < 1e-4 && Math.abs(e.w - r0.placed[i].w / engine.MM_TO_PT) < 1e-4));
    check('나머지 요청은 그대로 (배치 선택·예상 스티커 수·데코) + 지문은 받은 판의 것',
      JSON.stringify(on.layouts[0]) === JSON.stringify(read('S.results[0].layout')) && on.expect.stickers[0] === r0.placed.length &&
      JSON.stringify(on.expect.decos[0]) === JSON.stringify(r0.decos.map(d => d.payload.deco)) && on.expect.sigs[0] === sent0.sig && sent0.manual === true);
    // Illustrator 쪽이 받은 값으로 다시 만든 결과 = 보드가 보낸 지문 (같은 함수 · JSON 을 거친 값)
    const eng0 = read('S.results[0].eng'), geo = read('S.geo');
    const again = engine._composedManualRes(JSON.parse(JSON.stringify(on.manual[0])), eng0, on.manual[0].main, geo.binW, geo.binH, geo.gapPt,
      engine._composedPackExtras(geo.hero, geo.rimPt, on.layouts[0], 0));
    check('받는 쪽이 같은 값으로 다시 계산한 지문 = 보낸 지문', again.sig === on.expect.sigs[0] && again.placed.length === on.expect.stickers[0]);
    await open([...ALL, 'manual'], 8);
    read('S.pairs.forEach(p => p.selected = true); compute()');
    const multi = await send();
    check('여러 시트 — 시트마다 한 판, 사진은 한 시트에만',
      multi.manual.length === 2 && multi.manual.length === multi.expect.sheets.length &&
      multi.manual.every((m, i) => m.bases.join() === multi.expect.sheets[i].join()) &&
      new Set(multi.manual.flatMap(m => m.bases)).size === 8 && read('S.blockers.length') === 0);
    saved.clear();
    read('S.busy = false');
  }

  // 주문 칸 · 여러 장 주문 (마스터 보드 P0.5, 2026-12-03) — 서버가 장 정보를 줄 때만. 장마다 값·고른 사진이 따로.
  {
    const ALL = ['layouts', 'sizes', 'nameStyles', 'counts', 'smallName', 'ribbon', 'manual'];
    const unit = (i, over) => ({lineItem: i, title: 'Fixture Sheet', sku: 'EVS-NAME-5-XX', quantity: 1, material: 'Translucent', stickerName: 'MIA',
      nameStyle: 'retro', noName: false, extraSheets: 0, pack: 'NAME', photosOrdered: 5, photos: 5, files: [], instructions: [], options: [],
      notes: [], xmas: null, specialDay: false, ...over});
    const two = [unit(0, {instructions: ['<b>no parents</b>']}), unit(1, {material: 'Silver', stickerName: 'LEO', nameStyle: 'bubble', quantity: 2})];
    const open = async (features, units, n = 8, board) => {
      payload = {...fixture(n, {units}), features, board: board || {}};
      await read('loadFolder("SYNTHETIC", true)');
    };
    const base = i => 'SYNTHETIC_' + i + '_SML';
    saved.clear();
    await open([...ALL, 'units'], two);
    check('두 장 주문: 주문 칸이 보이고 장 2개 · 처음에는 사진을 비워 둔다 (어느 누끼가 몇 장째인지 파일 이름으로는 모른다)',
      read('unitList().length') === 2 && read('multiUnit()') === true && element('#orderSec').hidden === false &&
      element('#pickRest').hidden === false && read('S.sel.length') === 0 && read('S.blockers.join()').includes('한 장 이상'));
    check('1장째 값 = 그 장의 주문 값 · 요청 사항은 원문을 글자 그대로(HTML 로 읽히지 않게)',
      element('#fMat').value === 'Translucent' && element('#fSticker').value === 'MIA' && read('S.nameStyle') === 'retro' &&
      element('#orderInfo').innerHTML.includes('&lt;b&gt;no parents&lt;/b&gt;') && !element('#orderInfo').innerHTML.includes('<b>no parents</b>') &&
      element('#orderContract').hidden === true);
    read('S.pairs.slice(0, 3).forEach(p => p.selected = true); compute()');
    check('고른 사진은 그 장에만', read('S.unitState[0].sel.length') === 3 && read('S.unitState[1].sel.length') === 0 && read('S.blockers.length') === 0);
    read('switchUnit(1)');
    check('2장째로 넘기면 재질·이름·스타일이 그 장 것으로 · 사진은 비어 있음',
      read('S.unit') === 1 && element('#fMat').value === 'Silver' && element('#fSticker').value === 'LEO' && read('S.nameStyle') === 'bubble' &&
      read('S.sel.length') === 0 && element('#unitTabs').innerHTML.includes('2장째'));
    read('pickPhotos("rest")');
    check('남은 사진 = 다른 장에 넣지 않은 것 전부', read('S.sel.map(p => p.base).join()') === [4, 5, 6, 7, 8].map(base).join());
    element('#fMat').value = 'Gold';
    read('compute()');
    check('주문과 다르게 바꾸면 표시 + 되돌리기 버튼', element('#orderInfo').innerHTML.includes('주문과 다름') && element('#orderBack').hidden === false);
    read('unitBackToOrder()');
    check('주문대로 되돌리기 = 값만 (고른 사진은 그대로)', element('#fMat').value === 'Silver' && element('#orderBack').hidden === true &&
      read('S.sel.length') === 5 && !element('#orderInfo').innerHTML.includes('주문과 다름'));
    posts.length = 0;
    await read('saveUnit(false)');
    check('저장 = 바뀐 장 전부 (장을 빨리 넘겨도 앞 장이 남는다) · 보냄 표시 없음',
      posts.length === 1 && posts[0].url.startsWith('/api/composed/board') && posts[0].body.folder === 'SYNTHETIC' &&
      posts[0].body.units['0'].bases.join() === [1, 2, 3].map(base).join() && posts[0].body.units['0'].sent === false &&
      posts[0].body.units['1'].bases.length === 5);
    posts.length = 0;
    await read('saveUnit(false)');
    check('바뀐 것이 없으면 다시 적지 않는다', posts.length === 0);
    read('S.busy = false');
    await read('make()');
    await read('Promise.resolve()');
    const made = posts.find(x => x.url.startsWith('/api/composed/make')), mark = posts.find(x => x.url.startsWith('/api/composed/board'));
    check('만들기 = 그 장의 사진·재질·이름으로 · 만든 뒤 그 장에 보냄 표시를 남긴다',
      made && made.body.material === 'Silver' && made.body.stickerName === 'LEO' && made.body.nameStyle === 'bubble' &&
      made.body.bases.join() === [4, 5, 6, 7, 8].map(base).join() && made.body.manual.length === 1 &&
      mark && Object.keys(mark.body.units).join() === '1' && mark.body.units['1'].sent === true);
    read('switchUnit(0)');
    check('1장째로 돌아오면 고른 사진·값이 그대로', read('S.sel.map(p => p.base).join()') === [1, 2, 3].map(base).join() && element('#fMat').value === 'Translucent');
    await open([...ALL, 'units'], two, 8, {version: 1, units: {'0': {bases: [base(2), base(1), 'GONE'], main: base(1)},
      '1': {bases: [base(7)], main: '', sentAt: '2026-12-03T10:00:00'}}});
    check('다시 열면 저장해 둔 사진·큰 사진·보냄 표시가 돌아온다 (없어진 누끼는 뺌)',
      read('S.unitState[0].sel.join()') === [base(1), base(2)].join() && read('S.main') === base(1) && read('S.sel.length') === 2 &&
      read('S.unitState[1].sel.join()') === base(7) && read('S.unitState[1].sentAt') === '2026-12-03T10:00:00' &&
      element('#unitTabs').innerHTML.includes('보냄'));
    await open([...ALL, 'units'], [unit(0, {noName: true, nameStyle: '', stickerName: ''})]);
    check('한 장짜리 주문: 탭 없음 · 사진은 예전처럼 앞 6장 · No name 은 이름 비움',
      read('multiUnit()') === false && element('#unitTabs').hidden === true && element('#pickRest').hidden === true &&
      element('#orderSec').hidden === false && read('S.sel.length') === 6 && element('#fSticker').value === '');
    await open(ALL, two);
    check('예전 서버(units 기능 없음)면 장 나눔 없이 예전 화면', read('unitList().length') === 0 && element('#orderSec').hidden === true && read('S.sel.length') === 6);
    saved.clear();
    read('S.busy = false');
  }

  // 손 편집 (마스터 보드 P1, 2026-12-03) — 엔진 판을 손으로 고친 사본이 그대로 Illustrator 로 간다.
  {
    const ALL = ['layouts', 'sizes', 'nameStyles', 'counts', 'smallName', 'ribbon', 'manual', 'units'];
    const unit = {lineItem: 0, title: 'Fixture Sheet', sku: 'EVS-NAME-5-WM', quantity: 1, material: 'White Matte', stickerName: 'MIA',
      nameStyle: 'retro', noName: false, extraSheets: 0, pack: 'NAME', photosOrdered: 5, photos: 5, files: [], instructions: [], options: [],
      notes: [], xmas: null, specialDay: false};
    const open = async board => { payload = {...fixture(5, {units: [unit]}), features: ALL, board: board || {}}; await read('loadFolder("SYNTHETIC", true)'); };
    const X = () => read('S.results[0]'), B = () => read('S.results[0].board'), msg = () => element('#msg').textContent;
    const near = (a, b) => Math.abs(a - b) < 2e-4;
    const center = b => [b.x + b.w / 2, b.y + b.h / 2];
    saved.clear();
    await open();
    const W = read('S.geo.binW') / engine.MM_TO_PT, H = read('S.geo.binH') / engine.MM_TO_PT;
    const base0 = JSON.parse(JSON.stringify(B()));
    check('처음에는 엔진 판 그대로 — 고친 것 없음 · 위반 없음 · 판 지문 있음',
      X().edited === false && X().board === X().manual && X().sent.issues.length === 0 && /^[0-9a-z]+$/.test(X().key) && read('S.blockers.length') === 0);

    // 옮기기 — 0.5mm 는 간격(1.5mm) 안이라 위반이 생긴다 → 빨간 표시 + 만들기 막힘
    const p0 = base0.photos[0], dx = p0.x + p0.w + 0.5 <= W ? 0.5 : -0.5;
    read(`moveItem(0, {s: 0, kind: 'photo', index: 0}, ${dx}, 0, false)`);
    check('옮기면 고친 판이 된다 (엔진 판은 그대로) · 고른 조각 유지',
      X().edited === true && near(B().photos[0].x, p0.x + dx) && near(X().manual.photos[0].x, p0.x) && read('S.pick.kind') === 'photo' && read('S.pick.index') === 0);
    const tight = X().sent.issues.length;
    if (tight) {
      posts.length = 0;
      read('S.busy = false');
      await read('make()');
      check('간격이 모자라면 막는 것에 뜨고 만들기가 안 나간다 (밀어내지 않는다)',
        read('S.blockers.join()').includes('빨간 표시') && element('#make').disabled === true && !posts.some(q => q.url.startsWith('/api/composed/make')) &&
        read('badSet(S.results[0]).has("photo:0")'));
    }
    check('되돌리기 → 엔진 판 · 막힘 풀림', read('undoEdit(0)') === true && X().edited === false && read('S.blockers.length') === 0 && read('undoEdit(0)') === false);

    // 자리 바꾸기 — 다른 스티커 위에 놓으면 가운데를 맞바꾼다
    const j = base0.photos.findIndex((q, i) => i > 0 && near(q.w, p0.w) && near(q.h, p0.h)) > 0
      ? base0.photos.findIndex((q, i) => i > 0 && near(q.w, p0.w) && near(q.h, p0.h)) : 1;
    const c0 = center(p0), cj = center(base0.photos[j]);
    read(`moveItem(0, {s: 0, kind: 'photo', index: 0}, ${cj[0] - c0[0]}, ${cj[1] - c0[1]}, true)`);
    const after = B(), a0 = center(after.photos[0]), aj = center(after.photos[j]);
    const fits = b => b.x >= -1e-6 && b.y >= -1e-6 && b.x + b.w <= W + 1e-6 && b.y + b.h <= H + 1e-6;
    check('다른 스티커 위에 놓으면 자리 바꿈 (크기는 각자 그대로 · 시트 안으로)',
      near(after.photos[0].w, p0.w) && near(after.photos[j].w, base0.photos[j].w) && fits(after.photos[0]) && fits(after.photos[j]) &&
      Math.abs(a0[0] - cj[0]) < p0.w && Math.abs(aj[0] - c0[0]) < base0.photos[j].w && after.photos[0].x !== p0.x);
    read('resetEdit(0)');
    check('처음 배치로 = 엔진 판 · 되돌리기로 다시 살아난다', X().edited === false && read('undoEdit(0)') === true && X().edited === true);
    read('resetEdit(0)');

    // 크기 — 사다리 한 칸, 가운데 그대로 (받는 쪽과 같은 칸 크기)
    const lad = engine.COMPOSED_GRADES_IN.slice().sort((a, b) => a - b);
    const small = base0.photos.findIndex(q => q.inch < lad[lad.length - 1] && q.x > 12 && q.y > 12 && q.x + q.w < W - 12 && q.y + q.h < H - 12);
    const si = small >= 0 ? small : base0.photos.findIndex(q => q.inch < lad[lad.length - 1]);
    const before = base0.photos[si], up = lad[lad.indexOf(before.inch) + 1];
    read(`resizeItem(0, {s: 0, kind: 'photo', index: ${si}}, 1)`);
    const eng = X().eng[before.p], cell = engine._composedCell(eng.cutAspect > 0 ? eng.cutAspect : eng.aspect, up, read('S.rim'));
    check('크게 = 사다리 다음 칸 · 칸 크기는 엔진 식 그대로', B().photos[si].inch === up && near(B().photos[si].w, cell.w) && near(B().photos[si].h, cell.h) &&
      (small < 0 || (near(center(B().photos[si])[0], center(before)[0]) && near(center(B().photos[si])[1], center(before)[1]))));
    read(`resizeItem(0, {s: 0, kind: 'photo', index: ${si}}, -1)`);
    check('작게 = 다시 원래 칸', B().photos[si].inch === before.inch && near(B().photos[si].w, before.w));
    const big = base0.photos.findIndex(q => q.inch === lad[lad.length - 1]);
    if (big >= 0) {
      read(`resizeItem(0, {s: 0, kind: 'photo', index: ${big}}, 1)`);
      check('가장 큰 크기에서 더 키우면 알리고 그대로', msg().includes('가장 큰') && B().photos[big].inch === lad[lad.length - 1]);
    }
    read('resetEdit(0)');
    read('S.undo = {}');

    // 빼기 · 더 넣기
    const countOf = p => B().photos.filter(q => q.p === p).length;
    const multi = base0.photos.findIndex(q => base0.photos.filter(z => z.p === q.p).length > 1);
    const single = base0.photos.findIndex(q => base0.photos.filter(z => z.p === q.p).length === 1);
    read(`removeItem(0, {s: 0, kind: 'photo', index: ${multi}})`);
    check('빼기 = 그 스티커만 · 고른 것 풀림', B().photos.length === base0.photos.length - 1 && countOf(base0.photos[multi].p) === base0.photos.filter(q => q.p === base0.photos[multi].p).length - 1 &&
      read('S.pick') === null && X().sent.issues.length === 0);
    if (single >= 0) {
      const at = B().photos.findIndex(q => q.p === base0.photos[single].p);
      read(`removeItem(0, {s: 0, kind: 'photo', index: ${at}})`);
      check('사진의 마지막 한 장은 여기서 못 뺀다 (왼쪽 목록에서 끄라고 알림)', B().photos.length === base0.photos.length - 1 && msg().includes('마지막 한 장'));
    }
    // 고친 판 그대로 나간다 — 받는 쪽이 같은 값으로 엄격하게 다시 만들어도 같은 지문
    posts.length = 0;
    read('S.busy = false');
    await read('make()');
    await read('Promise.resolve()');
    const sent = posts.find(q => q.url.startsWith('/api/composed/make')).body;
    const geo = read('S.geo'), again = engine._composedManualRes(JSON.parse(JSON.stringify(sent.manual[0])), X().eng, sent.manual[0].main, geo.binW, geo.binH, geo.gapPt,
      engine._composedPackExtras(geo.hero, geo.rimPt, sent.layouts[0], 0));
    check('만들기 = 고친 판 · 예상 스티커 수·지문도 고친 판의 것 · Illustrator 쪽이 엄격하게 다시 만들어도 같다',
      sent.manual[0].photos.length === base0.photos.length - 1 && sent.expect.stickers[0] === base0.photos.length - 1 &&
      sent.expect.sigs[0] === X().sent.sig && sent.expect.sigs[0] !== read('S.results[0].r.sig') && again.sig === sent.expect.sigs[0] &&
      again.placed.length === sent.expect.stickers[0]);
    const mark = posts.find(q => q.url.startsWith('/api/composed/board')).body.units['0'];
    check('저장 = 화면 값 + 손 편집 판 (판 지문으로) + 연 시각',
      mark.form.material === 'White Matte' && mark.form.nameStyle === 'retro' && mark.form.sticker === 'MIA' && Array.isArray(mark.form.choice) &&
      Object.keys(mark.edits).join() === X().key && mark.edits[X().key].photos.length === base0.photos.length - 1 &&
      /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/.test(mark.openedAt) && mark.sent === true);
    read(`addPhoto(0, ${base0.photos[multi].p})`);
    const added = B().photos[B().photos.length - 1];
    check('사진 한 장 더 = 빈 곳에 (간격 지킴) · 새 스티커가 골라진다',
      B().photos.length === base0.photos.length && added.p === base0.photos[multi].p && read('S.pick.index') === B().photos.length - 1 &&
      (X().sent.issues.length === 0 || msg().includes('빈 자리가 없어')));

    // 데코 — 그 이름 스타일 세트 안에서만 바꾸고 넣는다
    const style = engine._nameStyle('retro'), d0 = B().decos.findIndex(d => !d.bubble);
    const other = style.decoOrder.find(n => !B().decos.some(d => d.deco === n));
    read(`changeDeco(0, {s: 0, kind: 'deco', index: ${d0}}, '${other}', false)`);
    check('데코 그림 바꾸기 = 자리·크기 그대로', B().decos[d0].deco === other && near(B().decos[d0].x, base0.decos[d0].x) && near(B().decos[d0].w, base0.decos[d0].w) && X().sent.issues.length <= 1);
    const sizes = read(`decoSizes(S.results[0], false)`), cur = read(`decoSizeOf(S.results[0], S.results[0].board.decos[${d0}])`);
    read(`resizeItem(0, {s: 0, kind: 'deco', index: ${d0}}, ${cur === sizes[0] ? 1 : -1})`);
    check('데코 크기 = 스타일 표의 크기만', sizes.includes(B().decos[d0].w) && B().decos[d0].w !== base0.decos[d0].w && near(center(B().decos[d0])[0], center(base0.decos[d0])[0]));
    const nDeco = B().decos.length, bub = style.bubbleOrder[0];
    read(`addDeco(0, '${bub}', true)`);
    const nb = B().decos[B().decos.length - 1], minB = Math.min(...engine.COMPOSED_BUBBLE_SIZES_MM);
    const wantB = read(`decoBox(S.results[0], '${bub}', true, ${minB})`);
    check('말풍선 넣기 = 표의 가장 작은 크기 · 그림 비율대로 (받는 쪽이 받는 박스 크기)',
      B().decos.length === nDeco + 1 && nb.bubble === true && nb.sizeMm === minB && near(nb.w, wantB.w) && near(nb.h, wantB.h) &&
      !X().sent.issues.some(q => q.why === 'out'));
    read(`changeDeco(0, {s: 0, kind: 'deco', index: ${nDeco}}, '${style.decoOrder[0]}', false)`);
    check('말풍선 → 데코로 바꾸면 정사각 표 크기 · sizeMm 없음', B().decos[nDeco].bubble === false && !('sizeMm' in B().decos[nDeco]) && near(B().decos[nDeco].w, B().decos[nDeco].h) && sizes.includes(B().decos[nDeco].w));
    read(`removeItem(0, {s: 0, kind: 'deco', index: ${nDeco}})`);
    check('데코 빼기', B().decos.length === nDeco);
    read(`resizeItem(0, {s: 0, kind: 'name', index: 0}, 1)`);
    const nameMsg = msg();
    read(`removeItem(0, {s: 0, kind: 'name', index: 0})`);
    check('이름은 옮기기만 (크기·빼기는 알리고 그대로)', nameMsg.includes('옮기기만') && msg().includes('못 빼요') && !!B().name);
    read(`moveItem(0, {s: 0, kind: 'name', index: 0}, 0, 1, true)`);
    check('이름 옮기기', near(B().name.y, Math.min(base0.name.y + 1, H - base0.name.h)));
    check('되돌리기는 한 단계씩 쌓인다', read('S.undo[S.results[0].key].length') >= 6 && element('#wbChecks').innerHTML.includes('손으로 고친 배치'));

    // 배치를 바꾸면 엔진 판으로, 돌아오면 고친 판이 다시
    const keyA = X().key, editA = JSON.stringify(B());
    const choiceA = JSON.stringify(read('S.choice[0]'));     // 켠 동안의 기본 판 = 주문 번호로 고른 후보 (P2)
    read('S.choice[0] = {style: "grid", kind: "base", seed: 0}; compute()');
    check('배치 선택을 바꾸면 그 편집은 숨는다 (새 엔진 판)', X().key !== keyA && X().edited === false && read('S.pick') === null);
    read('S.choice[0] = ' + choiceA + '; compute()');
    check('같은 설정으로 돌아오면 고친 판이 다시 보인다', X().key === keyA && X().edited === true && JSON.stringify(B()) === editA);

    // 다시 열기 — 저장해 둔 화면 값·손 편집이 돌아온다 (위반이 있어도 그대로 보여 주고 막는다)
    posts.length = 0;
    await read('saveUnit(false)');
    const stored = posts[posts.length - 1].body.units['0'];
    await open({version: 1, units: {'0': {bases: stored.bases, main: '', form: stored.form, edits: stored.edits}}});
    check('다시 열면 고친 판이 돌아온다 (같은 판 지문)', X().key === keyA && X().edited === true && JSON.stringify(B()) === editA);
    await open({version: 1, units: {'0': {bases: stored.bases, main: '', form: {...stored.form, material: 'Gold', rim: 99, nameStyle: 'nope'}, edits: {zz: {photos: 'x'}, [keyA]: {photos: [{p: 9, inch: 1, x: 0, y: 0, w: 5, h: 5}], decos: []}}}}});
    check('저장 값이 이상하면: 아는 값만 받고(재질), 못 쓰는 편집은 지우고 엔진 판으로 + 알림',
      element('#fMat').value === 'Gold' && read('S.rim') === engine.COMPOSED_RIM_MM && read('S.nameStyle') === 'retro' &&
      X().edited === false && X().sent.issues.length === 0 && element('#wbChecks').innerHTML.includes('손 편집을 지금 배치에 쓸 수 없어'));
    saved.clear();
    read('S.busy = false');
  }

  // 후보 한 번에 보기 · 주문마다 다른 판 (마스터 보드 P2, 2026-12-03) — 아직 고르지 않은 시트는 후보에서 먼저 고른다.
  {
    const ALL = ['layouts', 'sizes', 'nameStyles', 'counts', 'smallName', 'ribbon', 'manual', 'units'];
    const shapes = [[40, 60, 'BIG'], [50, 50, 'SML'], [60, 44, 'MED'], [44, 58, 'SML'], [36, 60, 'BIG'], [52, 48, 'SML']];
    const mixed = prefill => ({features: ALL, today: '2026-12-03', sheets: 0,
      prefill: {nameText: 'SYNTHETIC', stickerName: 'MIA', orderNumber: 'TEST', ...prefill},
      pairs: shapes.map((q, i) => ({base: 'SYN_' + (i + 1) + '_' + q[2], label: 'SYN_' + (i + 1) + '_' + q[2], canvas: [q[0], q[1]], v: 'test',
        cut: {bad: false, srcOk: true, sig: engine._traceSignature(), rel: [0, 0, 1, 1]}}))});
    const open = async (folder, prefill, board) => { payload = {...mixed(prefill || {}), board: board || {}}; await read('loadFolder(' + JSON.stringify(folder) + ', true)'); };
    const X = () => read('S.results[0]'), C = () => read('S.choice[0]');
    const pool = salt => read('candPool(S.results[0], 0, ' + (salt || 0) + ')');
    saved.clear();
    await open('ORDER A');
    const list = pool().list, auto = pool().auto;
    check('후보 6~8개 · 지문이 모두 다름 · 여러 스타일이 섞임',
      list.length >= 6 && list.length <= 8 && new Set(list.map(c => c.res.sig)).size === list.length &&
      new Set(list.map(c => c.style)).size >= 4);
    check('후보 순서 = 못 넣은 조각 없음 → 스티커 많은 순', list.every((c, i) => !i ||
      list[i - 1].res.missing.length < c.res.missing.length ||
      (list[i - 1].res.missing.length === c.res.missing.length && list[i - 1].res.placed.length >= c.res.placed.length)));
    const most = Math.max(...list.filter(c => !c.res.missing.length && c.res.decos.length).map(c => c.res.placed.length));
    check('켬: 아직 안 고른 시트는 후보 가운데 하나가 먼저 골라진다 (못 넣은 조각 없음 · 데코 있음 · 스티커 수가 크게 적지 않음)',
      !!auto && list.includes(auto) && typeof C().auto === 'string' && X().r.sig === auto.res.sig &&
      !auto.res.missing.length && auto.res.decos.length > 0 && auto.res.placed.length >= most - engine.COMPOSED_VARIANT_DROP);
    const row = read('candMinis(S.results[0], 0)');
    check('후보 줄: 후보마다 작은 그림 하나 · 지금 판에 표시 · 누르면 쓸 값(스타일·변형·섞기 번호)이 실려 있다',
      (row.match(/data-cand="1"/g) || []).length === list.length && (row.match(/class="mini on"/g) || []).length === 1 &&
      list.every(c => row.includes(`data-style="${c.style}" data-kind="${c.kind}" data-seed="${c.seed}"`)) &&
      read('picksHtml(S.results[0], 0)').includes('스타일·변형 따로 고르기'));
    check('후보의 섞기 번호는 받는 쪽이 받는 범위 (1~' + engine.COMPOSED_SHUFFLE_MAX + ')',
      list.every(c => c.kind !== 'shuffle' || (Number.isInteger(c.seed) && c.seed >= 1 && c.seed <= engine.COMPOSED_SHUFFLE_MAX)) &&
      list.every(c => engine._composedLayoutSpec(JSON.parse(JSON.stringify(c.layout))) !== null));

    // 주문마다 다른 판 — 같은 사진·같은 설정이어도 주문(폴더)이 다르면 먼저 골라지는 판이 다르다. 같은 주문은 늘 같은 판.
    const firstA = JSON.stringify([C().style, C().kind, C().seed]), sigA = X().r.sig;
    const sigs = new Set([sigA]), picks = new Set([firstA]);
    for (const name of ['ORDER B', 'ORDER C', 'ORDER D', 'ORDER E', 'ORDER F', 'ORDER G', 'ORDER H']) {
      await open(name);
      sigs.add(X().r.sig);
      picks.add(JSON.stringify([C().style, C().kind, C().seed]));
    }
    check('주문 8건(같은 사진·설정) → 먼저 골라지는 판이 3가지 이상', sigs.size >= 3 && picks.size >= 3);
    await open('ORDER A');
    check('같은 주문을 다시 열면 같은 판', X().r.sig === sigA && JSON.stringify([C().style, C().kind, C().seed]) === firstA);

    // 자동으로 고른 판은 글자를 고쳐도 그대로, 사진이 바뀌면 다시 고른다.
    element('#fSticker').value = 'MIAB';
    read('compute()');
    check('이름 글자를 고쳐도 고른 스타일·변형은 그대로', JSON.stringify([C().style, C().kind, C().seed]) === firstA && typeof C().auto === 'string');
    element('#fSticker').value = 'MIA';
    const keyBefore = C().auto;
    read('S.pairs[5].selected = false; compute()');
    check('사진이 바뀌면 다시 고른다 (그 사진들의 후보에서)', C().auto !== keyBefore && X().r.sig === pool().auto.res.sig);
    read('S.pairs[5].selected = true; compute()');
    check('사진을 되돌리면 처음 판', X().r.sig === sigA);

    // 손으로 고르기 — 후보의 섞기 번호(변형 줄 1~8 밖)도 그대로 계산된다. 그 뒤로는 자동으로 바꾸지 않는다.
    const far = pool().list.find(c => c.kind === 'shuffle' && c.seed > engine.COMPOSED_VARIANT_TRIES) ||
      pool(1).list.find(c => c.kind === 'shuffle' && c.seed > engine.COMPOSED_VARIANT_TRIES);
    check('변형 줄 밖 섞기 번호 후보가 있다', !!far);
    read(`S.choice[0] = {style: '${far.style}', kind: 'shuffle', seed: ${far.seed}}; compute()`);
    check('후보를 고르면 그 판이 큰 미리보기 · 변형 줄에도 보인다',
      X().r.sig === far.res.sig && X().layout.seed === far.seed && X().variants.some(v => v.layout === X().layout) && C().auto === undefined);
    read('S.pairs[5].selected = false; compute()');
    check('손으로 고른 뒤에는 사진이 바뀌어도 그 스타일·섞기 번호 그대로', C().style === far.style && C().seed === far.seed && X().layout.seed === far.seed);
    read('S.pairs[5].selected = true; compute()');
    read('S.busy = false');
    await read('make()');
    check('만들기: 고른 후보의 자리가 그대로 나간다 (지문 = 넘길 판)', submitted.layouts[0].seed === far.seed && submitted.layouts[0].style === far.style &&
      submitted.expect.sigs[0] === X().sent.sig && submitted.manual[0].photos.length === far.res.placed.length);
    read('S.busy = false; S.choice = []; compute()');
    check('고른 것을 지우면 다시 이 주문의 기본 판', X().r.sig === sigA);

    // 다른 후보 — 섞기 번호만 바꿔 새로 뽑는다. 지금 판은 그대로.
    const more = pool(1).list;
    check('다른 후보: 모두 섞기 판 · 지문이 서로 다름 · 처음 후보와 다른 판이 있다',
      more.length >= 4 && more.every(c => c.kind === 'shuffle') && new Set(more.map(c => c.res.sig)).size === more.length &&
      more.some(c => !list.some(d => d.res.sig === c.res.sig)));
    read('S.candSalt = 1');
    check('다른 후보를 봐도 큰 미리보기는 그대로 · "처음" 버튼이 생긴다', X().r.sig === sigA && read('picksHtml(S.results[0], 0)').includes('data-candmore="0"'));
    read('S.candSalt = 0');

    // 장별 저장 — 열기만 해서는 저장하지 않는다. 다른 것이 바뀌어 저장할 때 자동으로 고른 판도 같이 실리고, 다시 열면 그 판.
    const unit = {lineItem: 0, title: 'Fixture Sheet', sku: 'EVS-NAME-6-WM', quantity: 1, material: 'White Matte', stickerName: 'MIA',
      nameStyle: 'retro', noName: false, extraSheets: 0, pack: 'NAME', photosOrdered: 6, photos: 6, files: [], instructions: [], options: [],
      notes: [], xmas: null, specialDay: false};
    await open('ORDER A', {units: [unit]});
    const st = () => read('S.unitState[0]');
    check('주문을 열기만 해서는 저장할 것이 없다 (자동으로 고른 판은 바뀐 것으로 치지 않음)',
      typeof C().auto === 'string' && read('unitKey(S.unitState[0])') === st().savedKey);
    const unitSig = X().r.sig;
    read('S.rim = 2; compute()');
    posts.length = 0;
    await read('saveUnit(false)');
    const body = posts.length ? posts[posts.length - 1].body.units['0'] : null;
    check('다른 값이 바뀌어 저장할 때는 고른 판도 같이 저장', !!body && body.form.choice[0].style === C().style && body.form.choice[0].auto === C().auto);
    await open('ORDER A', {units: [unit]}, {version: 1, units: {'0': {bases: body.bases, main: '', form: body.form}}});
    check('다시 열면 저장해 둔 판 그대로', read('S.rim') === 2 && C().style === body.form.choice[0].style && C().seed === body.form.choice[0].seed && C().auto === body.form.choice[0].auto);
    check('장(line item)이 다르면 씨앗이 다르다', read('orderSeed(0)') !== read('hashNum(S.folder + "|7|0")') && unitSig.length > 0);
    saved.clear();
    read('S.busy = false');
  }

  // 장수 맞추기 (2026-12-03 사용자 "디자인당 개수가 비슷해야") — 사진에 balance 를 실어 엔진을 돌린다.
  {
    const ALL = ['layouts', 'sizes', 'nameStyles', 'counts', 'smallName', 'ribbon', 'manual', 'units'];
    const BKEY = 'everstory.composed.balance';
    const shapes = [[36, 60, 'BIG'], [44, 58, 'BIG'], [40, 60, 'BIG'], [50, 58, 'BIG'], [46, 58, 'MED']];
    const fixtureB = () => ({features: ALL, today: '2026-12-03', sheets: 0, board: {},
      prefill: {nameText: 'SYNTHETIC', stickerName: 'MIA', orderNumber: 'TEST'},
      pairs: shapes.map((q, i) => ({base: 'BAL_' + (i + 1) + '_' + q[2], label: 'BAL_' + (i + 1) + '_' + q[2], canvas: [q[0], q[1]], v: 'test',
        cut: {bad: false, srcOk: true, sig: engine._traceSignature(), rel: [0, 0, 1, 1]}}))});
    const open = async () => { payload = fixtureB(); await read('loadFolder("BALANCE ORDER", true)'); };
    const X = () => read('S.results[0]');
    const gap = r => { const big = r.counts.filter((_, i) => i < 4); return Math.max(...big) - Math.min(...big); };
    const fixed = '{style: "center", kind: "base", seed: 0}';     // 후보 자동 고르기를 빼고 같은 배치끼리 비교한다
    saved.clear();
    check('저장한 값이 없으면 켬 · "0" 이면 끔', read('savedBalance()') === true && (saved.set(BKEY, '0'), read('savedBalance()')) === false);
    saved.clear();
    read('S.balance = false; S.choice = []');
    await open();
    read('S.choice[0] = ' + fixed + '; paintBalance(); compute()');
    const oldSig = X().r.sig, oldCounts = X().r.counts.slice();
    check('장수 맞추기를 끄면 사진에 표시 없음 · 전신 범위 1.25″ 부터 · 칸은 보인다',
      read('balanceOn()') === false && element('#fBalance').hidden === false && X().eng.every(q => !('balance' in q)) && X().r.balance === false &&
      read('rangeOf(S.pairs[0])[0]') === 1.25 && !element('#wbChecks').innerHTML.includes('장수 맞추기'));

    read('S.balance = true; paintBalance(); compute()');
    const on = X().r;
    check('장수 맞추기 켬: 사진마다 balance · 전신끼리 1장 차이 안 · 사진마다 2장 이상',
      read('balanceOn()') === true && element('#fBalance').hidden === false && X().eng.every(q => q.balance === true) && on.balance === true &&
      gap(on) <= 1 && on.counts.every(v => v >= 2));
    console.log('     사진별 장수: 예전 [' + oldCounts.join('·') + '] → 맞추기 [' + on.counts.join('·') + ']');
    check('사진 칸의 크기 범위도 넓힌 범위로 보인다 (전신 1″ 부터 · 상반신은 그대로) · 안내 한 줄',
      read('rangeOf(S.pairs[0])[0]') === 1 && read('rangeOf(S.pairs[0])[1]') === 2.5 && read('rangeOf(S.pairs[4])[0]') === 1 && read('rangeOf(S.pairs[4])[1]') === 2 &&
      element('#wbChecks').innerHTML.includes('장수 맞추기: 사진마다 스티커 수를 비슷하게') && element('#wbChecks').innerHTML.includes('큰 사진 4장'));
    check('넘길 판 = 맞춘 판 그대로 (받는 쪽 지문과 같다)',
      X().sent.placed.length === on.placed.length && X().sent.issues.length === 0 && read('S.blockers.length') === 0);
    read('S.busy = false');
    await read('make()');
    check('만들기: 맞춘 판의 자리가 나간다 · 요청에 새 항목은 없다',
      submitted.manual[0].photos.length === on.placed.length && submitted.expect.sigs[0] === X().sent.sig && !('balance' in submitted) &&
      submitted.manual[0].photos.every((e, i) => e.inch === on.placed[i].inch));
    read('S.busy = false');

    // 크기를 직접 정한 사진은 그 범위 그대로 (엔진이 지키는지는 tests/range_composed_test.js — 여기 합성 환경은 배열이 다른 realm 이라 직접 범위를 못 돌린다)
    read('S.pairs[0].sizeMin = 1.5; S.pairs[0].sizeMax = 2.5');
    check('크기를 직접 정한 사진은 넓힌 범위가 아니라 고른 범위로 보인다',
      read('rangeOf(S.pairs[0])[0]') === 1.5 && read('rangeOf(S.pairs[0])[1]') === 2.5 && read('autoRange(S.pairs[0])[0]') === 1);
    read('S.pairs[0].sizeMin = S.pairs[0].sizeMax = null; compute()');
    check('되돌리면 같은 판', X().r.sig === on.sig);

    // 끄면 맞추기 전 판
    read('S.balance = false; paintBalance(); compute()');
    check('장수 맞추기를 끄면 맞추기 전 판 · 칸은 계속 보인다',
      read('balanceOn()') === false && X().r.sig === oldSig && X().r.balance === false &&
      element('#fBalance').hidden === false && read('rangeOf(S.pairs[0])[0]') === 1.25 && !element('#wbChecks').innerHTML.includes('장수 맞추기'));

    // 예전 엔진(규칙 없음)이면 칸이 없다
    const keepFn = engine._composedBalanceRange;
    delete engine._composedBalanceRange;
    read('S.balance = true; paintBalance(); compute()');
    check('엔진에 규칙이 없으면(예전 엔진) 칸을 숨기고 예전 판',
      read('hasBalance()') === false && read('balanceOn()') === false && element('#fBalance').hidden === true && X().r.sig === oldSig);
    engine._composedBalanceRange = keepFn;
    read('S.balance = false; S.choice = []; paintBalance(); compute()');
    saved.clear();
    read('S.busy = false');
  }

  // 작업대 화면 (2026-12-03, 시안 ROUND 2) — Composed 화면. 오른쪽 칸 = 사진별 장수 · 만들기 전에 · 만들기.
  // 여기서는 칸에 들어가는 내용만 본다 (자리·모양은 화면에서 확인).
  {
    const ALL = ['layouts', 'sizes', 'nameStyles', 'counts', 'smallName', 'ribbon', 'manual', 'units'];
    const shapes = [[36, 60, 'BIG'], [44, 58, 'BIG'], [40, 60, 'BIG'], [50, 58, 'BIG'], [46, 58, 'MED'], [40, 44, 'SML'], [38, 60, 'BIG'], [42, 60, 'BIG']];
    const fixtureW = (n, prefill = {}) => ({features: ALL, today: '2026-12-03', sheets: 0, board: {},
      prefill: {nameText: 'SYNTHETIC', stickerName: 'MIA', orderNumber: 'TEST', ...prefill},
      pairs: shapes.slice(0, n).map((q, i) => ({base: 'WB_' + (i + 1) + '_' + q[2], label: 'WB_' + (i + 1) + '_' + q[2], canvas: [q[0], q[1]], v: 'test',
        cut: {bad: false, srcOk: true, sig: engine._traceSignature(), rel: [0, 0, 1, 1]}}))});
    const open = async (n, prefill) => { payload = fixtureW(n, prefill); await read('loadFolder("WB ORDER", true)'); };
    const rowsOf = html => (html.match(/class="wrow"/g) || []).length;
    saved.clear();
    read('S.balance = true; S.choice = []');
    await open(6);
    read('paintBalance(); compute()');
    check('Composed 는 늘 작업대 화면 — 오른쪽 칸이 보인다',
      read('S.wb') === true && read('wbOn()') === true && element('#wbRight').hidden === false && element('#wbNamePos').hidden === false);
    const counts = element('#wbCounts').innerHTML, R = read('shown(S.results[0])');
    check('사진별 장수: 고른 사진마다 한 줄 · 숫자는 넘길 판의 장수 · 파일명 표시 색',
      rowsOf(counts) === 6 && R.counts.every(v => counts.includes('">' + v + '</span></span>')) &&
      counts.includes('class="bar BIG"') && counts.includes('class="bar MED"') && counts.includes('class="bar SML"'));
    check('장수 맞추기를 켠 판은 "1장 차이 안" 표시', read('S.countGap') === 0 && element('#wbBal').innerHTML.includes('wchip ok'));
    check('만들기 전에: 막는 것이 없으면 그렇게 적고 · 참고는 접어 둔다 (예전 안내 줄 #notes 는 없다)',
      element('#wbChecks').innerHTML.includes('막는 것 없음') && /<details><summary>참고 \d+개<\/summary>/.test(element('#wbChecks').innerHTML) &&
      element('#wbChecks').innerHTML.includes('장수 맞추기:') && !html.includes('id="notes"') && read('S.blockers.length') === 0);
    check('만들기 버튼: 머리 버튼과 같은 상태', element('#wbMake').disabled === false && element('#wbMake').textContent === 'Illustrator 에서 만들기');

    // 확인할 것 = 경고 줄 (NAME 주문에 6장)
    await open(6, {pack: 'NAME', photosOrdered: 5, sheets: 1, quantity: 1, extraSheets: 0});
    check('확인할 것은 경고 줄로 — 막지는 않는다',
      element('#wbChecks').innerHTML.includes('class="row warn"') && element('#wbChecks').innerHTML.includes('선택 6장') &&
      element('#wbChecks').innerHTML.includes('막는 것 없음') && element('#wbMake').disabled === false);

    // 막는 것 = 버튼이 꺼지고 개수가 적힌다
    element('#fName').value = '';
    read('compute()');
    check('막는 것이 있으면 버튼이 꺼지고 이유 개수가 적힌다 · 이유는 바로 위 칸',
      element('#wbMake').disabled === true && element('#wbMake').textContent === '만들 수 없어요 · 막는 것 1' &&
      element('#wbChecks').innerHTML.includes('class="row err"') && element('#wbChecks').innerHTML.includes('고객 이름을 적어 주세요') &&
      !element('#wbChecks').innerHTML.includes('막는 것 없음'));
    element('#fName').value = 'SYNTHETIC';

    // 장수가 벌어진 판 — 장수 맞추기를 끄고 한 사진에 상한을 걸지 않은 채로 차이를 만든다 (판을 직접 바꿔 표시만 본다)
    read('compute(); S.results[0].sent.counts[1] = S.results[0].sent.counts[0] + 3; renderCounts()');
    check('같은 종류 안에서 2장 넘게 벌어지면 표시가 바뀐다 (가장 적은 사진 이름)',
      read('S.countGap') >= 2 && element('#wbBal').innerHTML.includes('wchip warn') && element('#wbCounts').innerHTML.includes('class="v low"'));
    read('S.pairs.filter(p => p.selected && typeOf(p) === typeOf(S.pairs[0])).forEach(p => { p.maxCopies = 3; }); renderCounts()');
    check('장수 상한을 건 사진은 벌어진 것으로 치지 않는다', read('S.countGap') === 0 && element('#wbBal').innerHTML.includes('wchip ok'));
    read('S.pairs.forEach(p => { p.maxCopies = 0; }); compute()');

    // 시트 여러 장 — 장수 줄에 시트 머리, 지금 보는 시트 번호는 범위 안
    await open(8);
    read('S.pairs.forEach(p => { p.selected = true; }); S.cur = 5; compute()');
    check('시트 2장: 장수는 시트별로 묶어 모두 보인다', read('S.results.length') === 2 && rowsOf(element('#wbCounts').innerHTML) === 8 &&
      (element('#wbCounts').innerHTML.match(/class="sh"/g) || []).length === 2);
    check('시트 탭: 막힌 시트 표시 없이 두 장 · 고른 탭 표시', (() => { read('S.cur = 1'); const h = read('sheetTabsHtml()');
      return (h.match(/data-cur=/g) || []).length === 2 && h.includes('data-cur="1" class="on"') && !h.includes('⛔'); })());
    await open(6);
    check('주문을 새로 열면 첫 시트부터', read('S.cur') === 0);

    // 다른 스크립트로 가면 작업대 화면이 아니다 (머리의 만들기 버튼을 그 화면이 쓴다)
    read('A.script = "xmas"; paintWb()');
    check('Christmas·Special Day 화면에서는 작업대 화면을 끈다', read('S.wb') === false && element('#wbRight').hidden === true);
    read('A.script = "composed"; paintWb()');
    check('Composed 로 돌아오면 다시 켠다', read('S.wb') === true && element('#wbRight').hidden === false);

    // 왼쪽 칸 · 손보기 줄 · 뜨는 창 (②·③) — 내용과 상태만 본다
    {
      const unit = {lineItem: 0, title: 'Fixture Sheet', sku: 'EVS-NAME-5-XX', quantity: 1, material: 'Translucent', stickerName: 'MIA',
        nameStyle: 'retro', noName: false, extraSheets: 0, pack: 'NAME', photosOrdered: 5, photos: 7, files: [], instructions: ['face only'],
        options: [{key: 'Crop', value: 'Round'}], notes: [], xmas: null, specialDay: false};
      await open(6, {units: [unit], material: 'Translucent'});
      const info = element('#orderInfo').innerHTML;
      check('주문 칸: 받은 사진 수·주문 옵션·재질 줄은 "자세히" 뒤로 (min) · 상품·이름·요청 사항은 늘 보인다',
        info.includes('<dt class="min">사진</dt>') && info.includes('<dt class="min">주문 옵션</dt>') && info.includes('<dt class="min">재질</dt>') &&
        info.includes('<dt class="">상품</dt>') && info.includes('<dt class="">이름</dt>') && info.includes('<dt class="">요청 사항</dt><dd class="ask">face only</dd>'));
      element('#fMat').value = 'Gold';
      read('compute()');
      check('주문과 달라진 줄은 접지 않는다 (재질)', element('#orderInfo').innerHTML.includes('<dt class="">재질</dt>') && element('#orderInfo').innerHTML.includes('주문과 다름'));
      element('#fMat').value = 'Translucent';
      read('compute()');

      const X = () => read('S.results[0]');
      const vBar = read('editBarVHtml(S.results[0], 0, "500px")');
      const eds = h => (h.match(/data-ed="[a-z]+"( disabled)?/g) || []).sort().join('|');
      const adds = h => (h.match(/data-addp=/g) || []).length + '/' + (h.match(/data-deco=/g) || []).length;
      check('손보기: 시트 왼쪽 세로 줄 — 버튼 6개 · 사진·데코 그림 (예전 가로 줄은 없다)',
        vBar.startsWith('<div class="ebar v" data-s="0"') && (eds(vBar).match(/data-ed/g) || []).length === 6 && adds(vBar).startsWith('6/') &&
        vBar.includes('<span class="elab">사진 넣기</span>') && read('typeof editBarHtml') === 'undefined');
      check('고른 조각이 없으면 시트 위에 안내 한 줄', read('editSelHtml(S.results[0], 0)').includes('끌어서 옮기기') && !read('editSelHtml(S.results[0], 0)').includes('wbsel on'));
      read('S.pick = {s: 0, kind: "photo", index: 0}');
      const a0 = X().sent.placed[0];
      check('조각을 고르면 시트 위에 그 조각 설명 · 크기 버튼이 켜진다',
        read('editSelHtml(S.results[0], 0)').includes('wbsel on') && read('editSelHtml(S.results[0], 0)').includes(a0.inch + '″') &&
        !/data-ed="bigger" disabled/.test(read('editBarVHtml(S.results[0], 0, "500px")')));
      read('S.pick = null');

      check('좁은 창의 아래 줄: 확인할 것·막는 것 개수', element('#nbChecks').textContent === '확인 1 · 막는 것 0 ▴');
      read('S.picking = true; S.setOpen = true; S.npop = "picks"; A.script = "xmas"; paintWb()');
      check('작업대 화면을 벗어나면 뜨는 창(고르기·설정·아래 줄)을 닫는다', read('S.picking') === false && read('S.setOpen') === false && read('S.npop') === '');
      read('A.script = "composed"; paintWb()');
      read('S.picking = true; S.openRow = "x"');
      await open(6);
      check('주문을 새로 열면 고르기 창·펼친 줄이 닫혀 있다', read('S.picking') === false && read('S.openRow') === '');
    }

    read('S.balance = false; S.choice = []; paintBalance(); compute()');
    saved.clear();
    read('S.busy = false');
  }

  // ── 칼선 윤곽으로 간격 재기 (2026-12-03 사용자 "사각형으로 잡혀서 공간이 너무 남아") ──
  // 서버가 칼선 경로(cut.subs)를 주면 손 편집이 사진 간격을 사각형이 아니라 윤곽으로 잰다. 없으면 예전 그대로.
  {
    const ALL = ['layouts', 'sizes', 'nameStyles', 'counts', 'smallName', 'ribbon', 'manual', 'units'];
    const line = pts => ({closed: true, pts: pts.map(([x, y]) => [x, y, x, y, x, y])});
    // 정사각 칼선 박스 — 사진 1 = 왼쪽 아래 반 삼각형, 사진 2 = 오른쪽 위 반 삼각형 (Illustrator 좌표 = y 위로)
    const TRI = [[line([[0, 100], [0, 0], [100, 0]])], [line([[0, 100], [100, 100], [100, 0]])]];
    const fixtureO = withSubs => ({features: ALL, today: '2026-12-03', sheets: 0, board: {},
      prefill: {nameText: 'SYNTHETIC', stickerName: '', orderNumber: 'TEST'},
      pairs: [0, 1].map(i => ({base: 'OL_' + (i + 1) + '_BIG', label: 'OL_' + (i + 1) + '_BIG', canvas: [60, 60], v: 'test',
        cut: Object.assign({bad: false, srcOk: true, sig: engine._traceSignature(), rel: [0, 0, 1, 1]}, withSubs ? {subs: TRI[i]} : {})}))});
    const X = () => read('S.results[0]');
    saved.clear();
    read('S.balance = false; S.choice = []; S.edits = {}; S.undo = {}');
    payload = fixtureO(true);
    await read('loadFolder("OL ORDER", true)');
    check('칼선 경로가 오면 사진마다 윤곽이 생긴다 (꼭짓점 3개 · 칼선 박스 0~1)',
      read('S.pairs.every(p => Array.isArray(p.outline) && p.outline.length === 3 && p.outline.every(q => q[0] >= 0 && q[0] <= 1 && q[1] >= 0 && q[1] <= 1))'));
    check('윤곽은 엔진 사진에 실리지만 열거되지 않는다 — 판 지문·후보 키(JSON)에 안 들어간다',
      read('S.results[0].eng.every(q => q.outline && q.outline.length === 3 && Object.keys(q).indexOf("outline") < 0 && JSON.stringify(q).indexOf("outline") < 0)'));
    check('엔진 판은 그대로 — 위반 없음', X().sent.issues.length === 0 && X().edited === false);
    // 맞물림 (2026-12-04) — 자동 배치도 윤곽끼리 간격으로 놓는다. 어떤 윤곽인지(cut/est + 꼭짓점 수)만 키에 남는다.
    check('자동 배치도 칼선 윤곽으로 맞물린다 — 엔진 판 nested · 윤곽 표시 cut3 · 여유 0',
      X().r.nested === true && read('S.results[0].eng.every(q => q.nest === "cut3" && q.outlinePad === 0 && Object.keys(q).indexOf("outlinePad") < 0)'));
    {
      const rb = engine.COMPOSED_RIBBONS && engine.COMPOSED_RIBBONS.length ? engine.COMPOSED_RIBBONS[0].key : '';
      if (rb) {
        read(`S.ribbon = ${JSON.stringify(rb)}; compute()`);
        check('리본을 켜면 엔진 사진에 리본이 실리고 자동 판도 흰 판까지 띄운다 — 위반 없음',
          read(`S.results[0].eng.every(q => q.ribbon === ${JSON.stringify(rb)})`) && X().r.ribbon === rb && X().sent.issues.length === 0);
        read('S.ribbon = ""; compute()');
      }
    }
    // 두 장만 남기고 박스를 크게 겹친다 — 빗변끼리 4.2mm (필요 = 간격 1.5 + 흰 테두리 2 + 보드 여유 0.3 = 3.8mm)
    const rim = read('S.rim'), cell = engine._composedCell(1, 2, rim), s = 4.2 / Math.SQRT2;
    // 판은 화면이 하듯 JSON 으로 만든다 (배열 리터럴은 검사용 vm 에서 다른 Array 가 된다)
    const put = board => read(`commitEdit(0, JSON.parse(${JSON.stringify(JSON.stringify(board))}), null)`);
    const nest = d => ({photos: [{p: 0, inch: 2, x: 5, y: 40, w: cell.w, h: cell.h}, {p: 1, inch: 2, x: 5 + d, y: 40 - d, w: cell.w, h: cell.h}], decos: [], name: null, name2: null});
    put(nest(s));
    check('박스가 겹쳐도 칼선 간격이 남으면 위반 없음 · 막는 것 없음 · 만들기 켜짐',
      X().edited === true && X().sent.issues.length === 0 && read('S.blockers.length') === 0 && element('#make').disabled === false);
    put(nest(3.4 / Math.SQRT2));
    check('칼선끼리 가까우면 빨간 표시 · 만들기 막힘', X().sent.issues.length === 1 && read('S.blockers.join()').includes('칼선 간격') &&
      read('badSet(S.results[0]).has("photo:0") && badSet(S.results[0]).has("photo:1")') && element('#make').disabled === true);
    put(nest(s));
    // 자리 바꿈 — 가운데가 다른 사진의 박스 안이어도 칼선 밖(빈 모서리)이면 바꾸지 않는다
    const b0 = nest(s).photos[0];
    const corner = [b0.x + b0.w - 6, b0.y + 6], filled = [b0.x + 8, b0.y + b0.h - 8];
    check('빈 모서리에 놓으면 자리 바꿈이 아니다 · 칼선 안에 놓으면 자리 바꿈',
      read(`swapTarget(S.results[0].board, {kind: "photo", index: 1}, ${corner[0]}, ${corner[1]}, S.results[0])`) === null &&
      read(`swapTarget(S.results[0].board, {kind: "photo", index: 1}, ${filled[0]}, ${filled[1]}, S.results[0]).index`) === 0);
    posts.length = 0;
    read('S.busy = false');
    await read('make()');
    const sent = posts.find(q => q.url.startsWith('/api/composed/make'));
    check('만들기 요청은 예전 모양 그대로 — 자리만 넘기고 윤곽은 안 넘긴다 (Illustrator 가 자기 칼선으로 다시 잰다)',
      !!sent && JSON.stringify(sent.body).indexOf('outline') < 0 && sent.body.manual[0].photos.length === 2);
    // 칼선 경로가 없으면(예전 서버 · 캐시 없음) 예전 규칙 = 박스
    saved.clear();
    read('S.edits = {}; S.undo = {}');
    payload = fixtureO(false);
    await read('loadFolder("OL ORDER", true)');
    put(nest(s));
    check('칼선 경로가 없으면 예전처럼 박스로 막는다', read('S.pairs.every(p => p.outline === null)') && X().sent.issues.length === 1);
    // 칼선 캐시가 없는 새 주문 — 실루엣으로 어림한 윤곽(estOutline)으로 맞물린다. 실제 칼선과의 차이를 덮게 여유(긴 변의 1.5%)를 더한다.
    read('S.edits = {}; S.undo = {}; S.pairs[0].estOutline = [[0, 0], [0, 1], [1, 1]]; S.pairs[1].estOutline = [[0, 0], [1, 0], [1, 1]]; compute()');
    check('칼선 캐시가 없으면 실루엣 어림 윤곽으로 맞물린다 — 표시 est3 · 여유 1.5% · 위반 없음',
      X().r.nested === true && X().sent.issues.length === 0 &&
      read('S.results[0].eng.every(q => q.nest === "est3" && q.outlinePad === E.COMPOSED_EST_PAD_REL && q.outline.length === 3)'));
    read('S.pairs.forEach(p => { p.estOutline = null; })');
    read('S.edits = {}; S.undo = {}; compute()');
    saved.clear();
    read('S.busy = false');
  }

  // 최대 크기 (2026-12-03 사용자 "0.75~2.5 까지 있지만 디폴트를 1.5로 … 2.5 로 맞춰서 하니까 너무 커") — 자동으로 정하는 범위만 자른다.
  // 기본 1.5″ · 설정 창에서 2″·2.5″ · 주문마다 저장. 엔진·Illustrator 요청은 그대로 (자른 범위는 sizeRange 로 엔진에만).
  {
    const ALL = ['layouts', 'sizes', 'nameStyles', 'counts', 'smallName', 'ribbon', 'manual', 'units'];
    const shapes = [[40, 90, 'BIG'], [40, 90, 'BIG'], [50, 60, 'MED'], [50, 50, 'SML'], [60, 50, 'FAM']];
    const fixtureM = () => ({features: ALL, today: '2026-12-03', sheets: 0, board: {},
      prefill: {nameText: 'MAX TEST', stickerName: 'MIA', orderNumber: 'MX'},
      pairs: shapes.map((q, i) => ({base: 'MX_' + (i + 1) + '_' + q[2], label: 'MX_' + (i + 1) + '_' + q[2], canvas: [q[0], q[1]], v: 'test',
        cut: {bad: false, srcOk: true, sig: engine._traceSignature(), rel: [0, 0, 1, 1]}}))});
    const X = () => read('S.results[0]');
    const rng = i => read('rangeOf(S.pairs[' + i + '])').join('~');
    const fixed = '{style: "center", kind: "base", seed: 0}';
    saved.clear();
    read('MAXIN.def = 1.5; S.balance = false; S.choice = []; S.edits = {}; S.undo = {}');
    payload = fixtureM();
    await read('loadFolder("MX ORDER", true)');
    read('S.choice[0] = ' + fixed + '; compute()');
    check('새로 연 주문의 최대 크기는 1.5″ · 고를 수 있는 값은 1.5 · 2 · 2.5', read('S.maxIn') === 1.5 && read('MAXIN.choices').join() === '1.5,2,2.5' &&
      html.includes('id="fMaxIn"'));
    check('자동 범위를 자른다: 전신 1.25~1.5 · 상반신 1~1.5 · 얼굴은 그대로 0.75~1.5 · 커플·단체는 1.5 한 크기',
      rng(0) === '1.25~1.5' && rng(2) === '1~1.5' && rng(3) === '0.75~1.5' && rng(4) === '1.5~1.5');
    check('판의 스티커는 모두 1.5″ 이하 (넘길 판도)', X().r.placed.length > 0 && X().r.placed.every(a => a.inch <= 1.5) && X().sent.placed.every(a => a.inch <= 1.5) &&
      read('S.blockers.length') === 0);
    check('엔진에는 잘린 사진만 범위를 넘긴다 (얼굴은 종류 그대로)',
      X().eng[0].sizeRange.join() === '1.25,1.5' && X().eng[2].sizeRange.join() === '1,1.5' && X().eng[3].sizeRange === null && X().eng[4].sizeRange.join() === '1.5,1.5');
    check('안내 한 줄 · 사진 칸의 종류 줄도 자른 범위',
      element('#wbChecks').innerHTML.includes('최대 크기 1.5″: 사진 4장') && read('kindLabel("full")') === '전신 1.25~1.5"' &&
      read('kindLabel("group")') === '커플·단체 1.5"' && read('kindLabel("face")') === engine._composedTypeLabel('face'));
    read('S.busy = false');
    await read('make()');
    check('만들기: 요청은 그대로 — 크기 범위에는 직접 고른 것만 · 자리에는 1.5″ 이하만',
      Object.keys(submitted.sizeRanges).length === 0 && !('maxIn' in submitted) && submitted.manual[0].photos.every(e => e.inch <= 1.5) &&
      submitted.expect.sigs[0] === X().sent.sig);
    read('S.busy = false');

    read('S.pairs[0].sizeMin = 2; S.pairs[0].sizeMax = 2.5; compute()');
    check('사진별로 직접 고른 범위는 자르지 않는다 (그 사진만 크게)',
      rng(0) === '2~2.5' && X().eng[0].sizeRange.join() === '2,2.5' && X().r.placed.some(a => a.photo === 0 && a.inch >= 2) &&
      X().r.placed.every(a => a.photo === 0 || a.inch <= 1.5));
    read('S.pairs[0].sizeMin = S.pairs[0].sizeMax = null; S.balance = true; paintBalance(); compute()');
    check('장수 맞추기와 함께: 전신 1~1.5 · 넓힌 사진 안내는 그대로', rng(0) === '1~1.5' && X().eng[0].sizeRange.join() === '1,1.5' &&
      X().r.placed.every(a => a.inch <= 1.5) && element('#wbChecks').innerHTML.includes('큰 사진 3장'));
    read('S.balance = false; paintBalance(); S.maxIn = 2; compute()');
    check('2″ 로 올리면 전신 1.25~2 · 상반신은 종류 그대로', rng(0) === '1.25~2' && rng(2) === '1~2' && X().eng[2].sizeRange === null && rng(4) === '2~2');
    read('S.maxIn = 2.5; compute()');
    check('2.5″ 면 종류 범위 그대로 — 넘기는 범위도 안내도 없다',
      rng(0) === '1.25~2.5' && X().eng.every(q => q.sizeRange === null) && !element('#wbChecks').innerHTML.includes('최대 크기') &&
      read('kindLabel("full")') === engine._composedTypeLabel('full'));
    check('주문마다 저장: 아는 값만 받는다', read('savedForm({maxIn: 2}).maxIn') === 2 && read('"maxIn" in savedForm({maxIn: 3})') === false &&
      read('formOf({maxIn: 2}).maxIn') === 2);
    read('MAXIN.def = 2.5; S.maxIn = 2.5; S.choice = []; compute()');
    saved.clear();
    read('S.busy = false');
  }

  // 크기 바닥 (2026-12-04 사용자 "전신·상반신은 절대로 0.75 없음, 최소 1부터. 오직 얼굴만 0.75. 데코는 예외") — 얼굴만 0.75″, 그 밖은 1″ 부터.
  // 자동 범위 · 직접 고른 범위 · 손으로 작게 · 한 장 더 넣기 · 저장해 둔 판 모두.
  {
    const ALL = ['layouts', 'sizes', 'nameStyles', 'counts', 'smallName', 'ribbon', 'manual', 'units'];
    const shapes = [[40, 90, '_BIG'], [50, 60, '_MED'], [50, 50, '_SML'], [50, 70, '']];
    const fixtureF = () => ({features: ALL, today: '2026-12-04', sheets: 0, board: {},
      prefill: {nameText: 'FLOOR TEST', stickerName: 'MIA', orderNumber: 'FL'},
      pairs: shapes.map((q, i) => ({base: 'FL_' + (i + 1) + q[2], label: 'FL_' + (i + 1) + q[2], canvas: [q[0], q[1]], v: 'test',
        cut: {bad: false, srcOk: true, sig: engine._traceSignature(), rel: [0, 0, 1, 1]}}))});
    const X = () => read('S.results[0]');
    const rng = i => read('rangeOf(S.pairs[' + i + '])').join('~');
    const small = () => X().sent.placed.filter(a => a.photo !== 2 && a.inch < 1).length;
    saved.clear();
    read('MAXIN.def = 2.5; S.balance = false; S.choice = []; S.edits = {}; S.undo = {}');
    payload = fixtureF();
    await read('loadFolder("FL ORDER", true)');
    read('S.pairs[3].userType = E.COMPOSED_TYPE_NONE; S.choice[0] = {style: "center", kind: "base", seed: 0}; compute()');
    check('바닥: 전신·상반신·종류 모르는 사진 1″ · 얼굴만 0.75″',
      read('S.pairs.map(floorOf)').join() === '1,1,0.75,1' && read('floorOf({nameType: {key: "petFace"}})') === 0.75 && read('floorOf({nameType: {key: "group"}})') === 1);
    check('종류를 모르는 사진의 자동 범위도 1″ 부터 (엔진에는 그 범위를 넘긴다)', rng(3) === '1~2.5' && X().eng[3].sizeRange.join() === '1,2.5' && small() === 0);

    read('S.pairs.forEach(p => { p.sizeMin = 0.75; p.sizeMax = 2.5; }); compute()');
    check('0.75~2.5″ 를 직접 골라도 얼굴이 아니면 1″ 부터', rng(0) === '1~2.5' && rng(1) === '1~2.5' && rng(2) === '0.75~2.5' && rng(3) === '1~2.5' &&
      X().eng[0].sizeRange.join() === '1,2.5' && X().eng[2].sizeRange.join() === '0.75,2.5' && small() === 0 && read('S.blockers.length') === 0);
    read('S.busy = false');
    await read('make()');
    check('만들기 요청의 크기 범위도 바닥을 지킨 값', submitted.sizeRanges['FL_1_BIG'].join() === '1,2.5' && submitted.sizeRanges['FL_3_SML'].join() === '0.75,2.5' &&
      submitted.manual[0].photos.every(e => e.p === 2 || e.inch >= 1));
    read('S.busy = false; S.pairs.forEach(p => { p.sizeMin = p.sizeMax = null; }); compute()');

    // 손으로 작게 — 1″ 인 전신 조각은 더 안 줄어든다, 얼굴은 0.75″ 까지
    const at = (p, inch) => read('S.results[0].board.photos.findIndex(e => e.p === ' + p + ' && e.inch === ' + inch + ')');
    const down = (p, from) => { read('(() => { const x = S.results[0], b = JSON.parse(JSON.stringify(x.board)), e = b.photos.find(q => q.p === ' + p + '), c = photoCell(x, ' + p +
      ', ' + from + '); e.inch = ' + from + '; e.w = r4(c.w); e.h = r4(c.h); commitEdit(0, b, null); })()'); return at(p, from); };
    const iFull = down(0, 1);
    element('#msg').textContent = '';
    read('resizeItem(0, {kind: "photo", index: ' + iFull + '}, -1)');
    check('전신 1″ 조각에 작게: 그대로 두고 알린다', read('S.results[0].board.photos[' + iFull + '].inch') === 1 && element('#msg').textContent.includes('0.75″ 는 얼굴만'));
    const iFace = down(2, 1);
    read('resizeItem(0, {kind: "photo", index: ' + iFace + '}, -1)');
    check('얼굴 1″ 조각에 작게: 0.75″ 가 된다', read('S.results[0].board.photos[' + iFace + '].inch') === 0.75);

    // 한 장 더 넣기 — 얼굴이 아니면 1″ 밑으로 줄여 넣지 않는다
    read('(() => { const x = S.results[0], b = JSON.parse(JSON.stringify(x.board)); b.photos = b.photos.filter(e => e.p !== 1); commitEdit(0, b, null); })()');
    read('addPhoto(0, 1)');
    check('한 장 더 넣기: 상반신은 1″ 로 들어간다', read('S.results[0].board.photos.filter(e => e.p === 1).map(e => e.inch)').join() === '1');

    // 예전에 저장해 둔 판에 0.75″ 전신 조각이 남아 있으면 막는다
    down(0, 0.75);
    check('0.75″ 전신 조각이 든 판은 만들기를 막는다', read('S.blockers').some(b => b.includes('1″ 보다 작은 전신·상반신 조각 1개')) && element('#wbMake').disabled === true);
    read('S.edits = {}; S.undo = {}; S.choice = []; compute()');
    saved.clear();
    read('S.busy = false');
  }

  // 종류 표시 없는 사진 (2026-12-04 사용자 "사이즈는 보드에서 조정하는 방향으로 가보자. 그럼 종류 버튼이 필요없지 않을까" — 포토샵 종류 버튼을 뺐다).
  // 고르지 않아도 막지 않는다 = 미분류(1″ 부터 · 최대 크기까지). 0.75″ 로 쓸 얼굴만 종류를 '얼굴'로.
  {
    const ALL = ['layouts', 'sizes', 'nameStyles', 'counts', 'smallName', 'ribbon', 'manual', 'units'];
    const shapes = [[40, 90, ''], [50, 55, ''], [50, 50, '_SML']];
    const fixtureN = () => ({features: ALL, today: '2026-12-04', sheets: 0, board: {},
      prefill: {nameText: 'NOTYPE TEST', stickerName: 'MIA', orderNumber: 'NT'},
      pairs: shapes.map((q, i) => ({base: 'NT_' + (i + 1) + q[2], label: 'NT_' + (i + 1) + q[2], canvas: [q[0], q[1]], v: 'test',
        cut: {bad: false, srcOk: true, sig: engine._traceSignature(), rel: [0, 0, 1, 1]}}))});
    const rng = i => read('rangeOf(S.pairs[' + i + '])').join('~');
    saved.clear();
    read('MAXIN.def = 2.5; S.balance = false; S.choice = []; S.edits = {}; S.undo = {}');
    payload = fixtureN();
    await read('loadFolder("NT ORDER", true)');
    read('S.choice[0] = {style: "center", kind: "base", seed: 0}; compute()');
    check('표시 없음: 고르지 않아도 막지 않는다 · 참고에 알린다',
      read('S.pairs[0].userType') === '' && !read('S.blockers').some(b => b.includes('종류')) && element('#wbMake').disabled === false &&
      element('#wbChecks').innerHTML.includes('종류 표시 없는 사진 2장'));
    check('표시 없음: 미분류 = 1″ 부터 · 종류 칸은 미분류(기본)가 골라져 있다',
      rng(0) === '1~2.5' && rng(1) === '1~2.5' && rng(2) === '0.75~1.5' &&
      /<option value="none" selected>미분류 1~2\.5&quot; \(기본\)<\/option>/.test(read('typeOptions(S.pairs[0])')) &&
      !read('typeOptions(S.pairs[0])').includes('종류 고르기'));
    read('S.busy = false');
    await read('make()');
    check('표시 없음: 만들기 요청에 미분류로 보낸다 (Illustrator 가 판별·확인 창을 띄우지 않는다)',
      submitted.shotTypes['NT_1'] === 'none' && submitted.shotTypes['NT_2'] === 'none' && !('NT_3_SML' in submitted.shotTypes));
    read('S.busy = false; S.pairs[1].userType = "face"; compute()');
    check('표시 없음: 종류를 얼굴로 바꾸면 0.75″ 부터 · 참고는 한 장',
      rng(1) === '0.75~1.5' && element('#wbChecks').innerHTML.includes('종류 표시 없는 사진 1장'));
    read('S.edits = {}; S.undo = {}; S.choice = []; compute()');
    saved.clear();
    read('S.busy = false');
  }

  const boardSource = fs.readFileSync(path.join(__dirname, 'webui.py'), 'utf8');
  const boardScript = boardSource.match(/<script>([\s\S]*?)<\/script>/)[1];
  const boardRows = {innerHTML: ''};
  const board = vm.createContext({URLSearchParams, location: {search: ''},
    document: {querySelector: () => boardRows, querySelectorAll: () => [{value: 'EVS-<1> "A" & B'}]}});
  vm.runInContext(boardScript.slice(0, boardScript.indexOf('// 표는 폴링마다')), board);
  board.input = {name: 'EVS-<1> "A" & B', customer: '<img src=x onerror="bad()"> & Test', folder: 'Folder <A> "B" & C',
    kind: 'ok', date: '2026-09-21', photos: 5, state: '준비', cutKind: 'ok', cutText: '5/5', sheetKind: 'none', sheetText: '—', folderPath: '/synthetic', pairs: 5,
    sheets: 0, printed: '', cut: '', postKind: '', ship: '', shipKind: ''};
  vm.runInContext('render([input])', board);
  const parse = String.raw`
import json, sys
from html.parser import HTMLParser
class Rows(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.tags=[]; self.cells=[]; self.active=None
    def handle_starttag(self, tag, attrs):
        self.tags.append([tag,dict(attrs)])
        if tag=='td': self.active=''
    def handle_data(self, data):
        if self.active is not None: self.active+=data
    def handle_endtag(self, tag):
        if tag=='td': self.cells.append(self.active); self.active=None
p=Rows(); p.feed(sys.stdin.read()); print(json.dumps({'tags':p.tags,'cells':p.cells}))
`;
  const parsed = JSON.parse(execFileSync('python3', ['-B', '-c', parse], {input: boardRows.innerHTML, encoding: 'utf8'}));
  const tags = name => parsed.tags.filter(t => t[0] === name).map(t => t[1]);
  check('보드 텍스트 셀에 <·따옴표·&를 그대로 표시', parsed.cells[1] === board.input.name && parsed.cells[2] === board.input.customer && parsed.cells[11] === board.input.folder);
  check('보드 고객 문자열은 HTML 요소로 실행되지 않음', tags('img').length === 0 && tags('td').length === 12);
  check('주문 체크박스 value·선택 상태 보존', tags('input')[0].value === board.input.name && 'checked' in tags('input')[0]);
  const button = act => tags('button').find(b => b['data-act'] === act) || {};
  check('누끼·합치기·시트 data-name과 구성 data-folder 원값 보존', button('photoshop')['data-name'] === board.input.name &&
    button('combine')['data-name'] === board.input.name && button('sheet')['data-name'] === board.input.name &&
    button('composed')['data-folder'] === board.input.folder && !('disabled' in button('combine')));
  board.input.pairs = 0;
  vm.runInContext('render([input])', board);
  check('누끼 페어가 없으면 합치기·구성 버튼 꺼짐', /data-act="combine"[^>]*disabled/.test(boardRows.innerHTML) &&
    /data-act="composed"[^>]*disabled/.test(boardRows.innerHTML));
  // 보드 표 (마스터 보드 P4) — 인쇄·컷 체크 · 발송 표시와 접기 · 달라진 것이 없으면 다시 안 그림
  const row = over => ({...board.input, name: 'EVS-1', folder: 'F1', pairs: 5, sheets: 2, sheetKind: 'ok', sheetText: '2', ...over});
  const draw = rows => { board.rowsIn = rows; vm.runInContext('render(rowsIn)', board); return boardRows.innerHTML; };
  const mark = (html, m) => (html.match(new RegExp('<button class="chk([^"]*)" data-mark="' + m + '"[^>]*?data-on="(\\d)"\\s*([^>]*?)title', 's')) || []);
  let page = draw([row({postKind: 'print'})]);
  check('시트가 있고 아직 안 찍었으면 인쇄가 다음 할 일 · 둘 다 누를 수 있다',
    mark(page, 'printed')[1] === ' next' && mark(page, 'printed')[2] === '1' && mark(page, 'cut')[1] === '' && !/disabled/.test(mark(page, 'printed')[3]));
  page = draw([row({printed: '2026-12-03T10:20:30', postKind: 'cut'})]);
  check('인쇄함 = ✓ 표시(다시 누르면 지움) · 컷이 다음 할 일',
    mark(page, 'printed')[1] === ' on' && mark(page, 'printed')[2] === '0' && page.includes('✓ 인쇄') && page.includes('12-03 10:20') && mark(page, 'cut')[1] === ' next');
  page = draw([row({sheets: 0, sheetKind: 'wait', sheetText: '—'})]);
  check('시트가 없으면 인쇄·컷 체크를 못 누른다', /disabled/.test(mark(page, 'printed')[3]) && /disabled/.test(mark(page, 'cut')[3]));
  page = draw([row({name: 'EVS-1'}), row({name: 'EVS-2', shipKind: 'shipped', ship: '발송'}), row({name: 'EVS-3', shipKind: 'cancelled', ship: '취소'}),
               row({name: 'EVS-4', shipKind: 'partial', ship: '일부 발송'})]);
  check('발송 끝난 주문·취소 주문은 접힌다 (일부 발송은 그대로) + 펼치는 줄',
    page.includes('value="EVS-1"') && page.includes('value="EVS-4"') && !page.includes('value="EVS-2"') && !page.includes('value="EVS-3"') &&
    page.includes('발송 끝난 주문 2건 보기') && page.includes('<td class="ship partial">일부 발송</td>'));
  vm.runInContext('showClosed = true', board);
  page = draw(board.rowsIn);
  check('펼치면 다 보이고 발송 표시가 있다', page.includes('value="EVS-2"') && page.includes('<td class="ship shipped">발송</td>') && page.includes('발송 끝난 주문 접기'));
  boardRows.innerHTML = 'UNTOUCHED';
  vm.runInContext('render(rowsIn)', board);
  check('달라진 것이 없으면 표를 다시 그리지 않는다 (누르는 순간 버튼이 바뀌지 않게)', boardRows.innerHTML === 'UNTOUCHED');
  board.rowsIn = [row({cutText: '4/5', cutKind: 'wait'})];
  vm.runInContext('render(rowsIn)', board);
  check('값이 바뀌면 다시 그린다', boardRows.innerHTML.includes('4/5'));
  check('보드 화면은 alert 를 쓰지 않는다 (앱 창은 못 띄운다)', !/\balert\(/.test(boardScript));
  // 인쇄용 PDF 칸 — 행 아래에 시트 목록 (최근 것부터) · 상태(없음/있음/낡음) · 고른 수
  page = draw([row({name: 'EVS-1'}), row({name: 'EVS-5', sheets: 0, sheetKind: 'wait', sheetText: '—'})]);
  check('PDF 버튼: 시트가 있는 주문만 누를 수 있다', /data-pdf="EVS-1"\s+title/.test(page) && /data-pdf="EVS-5" disabled/.test(page) && !page.includes('class="pdf"'));
  board.pdfFiles = [{file: '20261203_090000_COMPOSED_sheet01.ai', at: '12-03 09:00', pdf: '', pdfAt: '', pdfMtime: 0},
    {file: '20261203_090000_COMPOSED_sheet02.ai', at: '12-03 09:00', pdf: 'stale', pdfAt: '12-03 08:00', pdfMtime: 5},
    {file: '20261201_100000_<b>.ai', at: '12-01 10:00', pdf: 'ok', pdfAt: '12-01 10:30', pdfMtime: 9}];
  vm.runInContext('Object.assign(PDF, {name: "EVS-1", files: pdfFiles, sel: new Set(pdfFiles.filter(f => stampOf(f.file) === stampOf(pdfFiles[0].file)).map(f => f.file))})', board);
  page = draw(board.rowsIn);
  check('PDF 칸: 그 주문 행 아래에 시트 목록 · 가장 최근 묶음(sheet01·02)이 골라져 있다',
    (page.match(/class="pdf"/g) || []).length === 1 && (page.match(/data-pdffile="[^"]+" checked/g) || []).length === 2 &&
    page.includes('고른 2개 PDF 로 내보내기') && page.indexOf('class="pdf"') > page.indexOf('value="EVS-1"') && page.indexOf('class="pdf"') < page.indexOf('value="EVS-5"'));
  check('PDF 칸: 없음 · 낡음 · 있음(열기) 표시 + 파일 이름 특수문자 그대로',
    page.includes('PDF 없음') && page.includes('PDF 낡음 12-03 08:00') && page.includes('PDF 12-01 10:30') &&
    (page.match(/data-pdfopen=/g) || []).length === 1 && page.includes('20261201_100000_&lt;b&gt;.ai') && !page.includes('<b>.ai'));
  vm.runInContext('PDF.sel = new Set(); PDF.busy = false', board);
  page = draw(board.rowsIn);
  check('고른 것이 없으면 내보내기 버튼이 꺼진다', /data-pdfgo="1" disabled/.test(page));
  check('주문 선택(받기·라벨)은 PDF 칸의 체크를 세지 않는다', boardScript.includes('input:checked:not([data-pdffile])'));
  // 열기 버튼 — 시트마다 .ai 열기 · PDF 가 있으면 PDF 열기 · 아래 줄에 폴더
  check('시트 줄마다 .ai 열기(Illustrator) · PDF 가 있는 줄에 PDF 열기(Acrobat) · 폴더 버튼',
    (page.match(/data-aiopen="/g) || []).length === 3 && page.includes('>.ai 열기</button>') && page.includes('>PDF 열기</button>') &&
    (page.match(/data-sheetfolder="1"/g) || []).length === 1 && page.includes('data-aiopen="20261201_100000_&lt;b&gt;.ai"'));
  check('열기는 /api/sheetopen 으로 (시트 = ai · 폴더 = folder)', boardScript.includes('{name: PDF.name, what: "ai", file: ao.dataset.aiopen}') &&
    boardScript.includes('{name: PDF.name, what: "folder"}'));
  // 인쇄 버튼 — PDF 가 있는 시트만 · 누르면 용지를 한 번 더 묻는다 · 보낸 시각
  check('서버가 인쇄 설정을 알려 주기 전에는 인쇄 버튼이 없다', !page.includes('data-pdfprint'));
  vm.runInContext('PDF.print = {ready: true, printer: "EPSON_X", summary: "A4 · Glossy · Best"}; PDF.material = "White <Matte>"', board);
  page = draw(board.rowsIn);
  check('인쇄 버튼: PDF 가 있는 시트에만 (없음·낡음에는 없다) + 설정 요약',
    (page.match(/data-pdfprint="/g) || []).length === 1 && />인쇄<\/button>/.test(page) && page.includes('인쇄 설정: A4 · Glossy · Best') &&
    page.includes('Acrobat 없이 바로 인쇄 — EPSON_X · A4 · Glossy · Best'));
  vm.runInContext('PDF.ask = pdfFiles[2].file', board);
  page = draw(board.rowsIn);
  check('누르면 바로 안 나가고 용지를 묻는다 (재질 이름 · 보내기 · 취소)',
    page.includes('<b>White &lt;Matte&gt;</b> 용지를 넣었나요?') && page.includes('data-pdfprintgo="20261201_100000_&lt;b&gt;.ai"') &&
    page.includes('data-pdfprintno="1"') && !/data-pdfprint="/.test(page));
  vm.runInContext('PDF.ask = ""; PDF.material = ""; pdfFiles[2].printAt = "12-03 10:20"', board);
  page = draw(board.rowsIn);
  check('보낸 시트는 보낸 시각 + 다시 인쇄', page.includes('>다시 인쇄</button>') && page.includes('보냄 12-03 10:20'));
  vm.runInContext('PDF.ask = pdfFiles[2].file', board);
  check('재질을 모르면 용지 이름 없이 묻는다', draw(board.rowsIn).includes('<span class="ask">용지를 넣었나요?</span>'));
  vm.runInContext('PDF.ask = ""; PDF.print = {ready: false, reason: "프린터(EPSON_X)를 못 찾았어요"}', board);
  page = draw(board.rowsIn);
  check('프린터·설정이 없으면 버튼이 꺼지고 이유가 뜬다', /disabled title="프린터\(EPSON_X\)를 못 찾았어요">인쇄</.test(page) && !page.includes('인쇄 설정:'));
  check('인쇄는 /api/print 로 보낸다 (시트 하나씩)', boardScript.includes('api("/api/print", {name: PDF.name, file: pg.dataset.pdfprintgo})'));
  vm.runInContext('PDF.print = null; PDF.ask = ""', board);
  vm.runInContext('PDF.name = ""; PDF.files = null', board);
  console.log('\n' + passed + '/' + passed + ' 통과 ✅');
}
main().catch(error => {console.error(error); process.exitCode = 1;}).finally(() => fs.rmSync(temp, {recursive: true, force: true}));
