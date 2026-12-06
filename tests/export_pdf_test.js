// Everstory_export_pdf.jsx 흐름 검사 — Illustrator 없이, 가짜 app·File 로 스크립트를 그대로 돌린다.
// 보는 것: 칼선 레이어만 끄고 같은 이름 .pdf 로 저장 · .ai 는 저장하지 않고 닫음 · 열려 있던 시트 처리 · 알림 창.
// (실제 PDF 내용·사전설정은 Illustrator 실행으로만 확인된다.)
//   node tests/export_pdf_test.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = fs.readFileSync(path.join(__dirname, '..', 'Everstory_export_pdf.jsx'), 'utf8');
let passed = 0, failed = 0;
function check(name, ok, extra) { if (ok) passed++; else failed++; console.log((ok ? '✅ ' : '❌ ') + name + (ok || extra === undefined ? '' : '   ' + JSON.stringify(extra))); }

// disk = { 경로: { layers: [이름…] } } · open = [{ path, saved }] (이미 열려 있는 문서)
function run({ disk, open = [], launch, pick, saveFails }) {
  const log = [], alerts = [], docs = [];
  class FakeFile {
    constructor(p) { this.fsName = String(p); this.name = encodeURI(path.basename(this.fsName)); }
    get exists() { return this.fsName in disk; }
    get parent() { return { name: encodeURI(path.basename(path.dirname(this.fsName))) }; }
    static openDialog() { return pick ? pick.map(p => new FakeFile(p)) : null; }
  }
  class Folder {}
  const mkDoc = (p, saved) => {
    const doc = {
      fullName: new FakeFile(p), saved,
      save() { log.push(['save!', p]); this.saved = true; },   // 쓰면 안 된다 (PDF 호환을 켠다) — 쓰면 기록에 남는다
      layers: (disk[p].layers || []).map(n => ({ name: n, visible: true, printable: true, locked: n === 'KissCut' })),
      saveAs(file, opts) {
        if (/\.ai$/i.test(file.fsName)) {        // 시트 저장 = .ai 같은 자리 (옵션 기록)
          log.push(['save', p, file.fsName, opts.pdfCompatible, opts.compatibility, opts.embedICCProfile]);
          if (saveFails) throw new Error('디스크가 꽉 찼어요');
          this.saved = true; return;
        }
        log.push(['saveAs', p, file.fsName, opts.pDFPreset, this.layers.map(l => [l.name, l.visible, l.printable])]); this.fullName = { fsName: file.fsName }; disk[file.fsName] = { layers: [] }; },
      close(how) { log.push(['close', p, how]); docs.splice(docs.indexOf(doc), 1); },
    };
    doc.layers.length = doc.layers.length;
    docs.push(doc);
    return doc;
  };
  open.forEach(o => mkDoc(o.path, o.saved));
  const app = {
    get documents() { return docs; },
    get activeDocument() { if (!docs.length) throw new Error('No document'); return docs[0]; },   // 앞 문서 = 처음 연 것 (가짜)
    userInteractionLevel: 'DISPLAY',
    open(file) { log.push(['open', file.fsName, app.userInteractionLevel]); mkDoc(file.fsName, true); return {}; },   // 돌려주는 핸들은 쓰지 않는다
  };
  const g = { __EVERSTORY_LAUNCH__: launch };
  // Array 를 같이 넘긴다 — 가짜 openDialog 가 만든 배열이 스크립트의 `instanceof Array` 를 통과하게 (ExtendScript 는 한 realm).
  const ctx = vm.createContext({ $: { global: g }, app, File: FakeFile, Folder, Array, alert: t => alerts.push(String(t)),
    PDFSaveOptions: function () {}, IllustratorSaveOptions: function () {}, Compatibility: { ILLUSTRATOR24: 'AI24' }, SaveOptions: { DONOTSAVECHANGES: 'NOSAVE' }, UserInteractionLevel: { DONTDISPLAYALERTS: 'QUIET' } });
  vm.runInContext(src, ctx);
  return { log, alerts, docs, g, app };
}
const A = '/p/03_output/20261203_090000_COMPOSED_sheet01.ai', B = '/p/03_output/20261203_090000_COMPOSED_sheet02.ai';
const layers = ['KissCut', 'info', 'PrintData'];

let r = run({ disk: { [A]: { layers } }, launch: { files: [A] } });
const save = r.log.find(x => x[0] === 'saveAs');
check('보드에서 받은 파일을 연다 (알림 끈 채로) · 인자는 읽자마자 지운다', r.log[0][0] === 'open' && r.log[0][1] === A && r.log[0][2] === 'QUIET' && r.g.__EVERSTORY_LAUNCH__ === undefined, r.log);
check('같은 폴더 · 같은 이름 .pdf 로 저장 + 사전설정', !!save && save[2] === A.replace(/\.ai$/, '.pdf') && save[3] === '[Illustrator Default]', save);
check('저장할 때 칼선 레이어만 꺼져 있다 (인쇄도 끔) — 나머지는 그대로',
  !!save && JSON.stringify(save[4]) === JSON.stringify([['KissCut', false, false], ['info', true, true], ['PrintData', true, true]]), save && save[4]);
check('.ai 는 저장하지 않고 닫는다 · 다시 열지 않는다', r.log[2][0] === 'close' && r.log[2][2] === 'NOSAVE' && r.log.length === 3 && r.docs.length === 0, r.log);
check('전부 잘 되면 창을 띄우지 않는다 · 알림 설정을 되돌린다', r.alerts.length === 0 && r.app.userInteractionLevel === 'DISPLAY');

r = run({ disk: { [A]: { layers }, [B]: { layers } }, open: [{ path: A, saved: false }], launch: { files: [A, B] } });
check('열려 있고 저장 안 된 시트는 건너뛴다 (낡은 PDF 를 만들지 않음) · 그 문서는 그대로 둔다',
  !r.log.some(x => x[1] === A) && r.docs.length === 1 && r.docs[0].fullName.fsName === A, r.log);
check('나머지 시트는 내보낸다 · 건너뛴 이유를 창으로 알린다',
  r.log.some(x => x[0] === 'saveAs' && x[1] === B) && r.alerts.length === 1 && r.alerts[0].includes('1/2') && r.alerts[0].includes('저장 안 된 변경'), r.alerts);

r = run({ disk: { [A]: { layers } }, open: [{ path: A, saved: true }], launch: { files: [A] } });
check('열려 있고 저장된 시트는 그대로 내보낸 뒤 다시 열어 둔다',
  r.log.map(x => x[0]).join() === 'saveAs,close,open' && r.docs.length === 1 && r.docs[0].fullName.fsName === A && r.alerts.length === 0, r.log);

r = run({ disk: { [A]: { layers: ['info', 'PrintData'] } }, launch: { files: [A, '/p/없는.ai', '/p/x.pdf'] } });
check('칼선 레이어가 없으면 그대로 저장하고 알린다 · 없는 파일·.ai 아닌 것은 건너뛴다',
  r.log.filter(x => x[0] === 'saveAs').length === 1 && r.alerts.length === 1 && r.alerts[0].includes('1/3') &&
  r.alerts[0].includes('칼선 레이어') && r.alerts[0].includes('파일이 없어요') && r.alerts[0].includes('.ai 파일이 아니에요'), r.alerts);

r = run({ disk: { [A]: { layers } }, pick: [A] });
check('직접 실행 = 파일 고르기 창 → 내보내고 결과 창', r.log.some(x => x[0] === 'saveAs') && r.alerts.length === 1 && r.alerts[0].includes('1/1'));
r = run({ disk: {}, pick: null });
check('고르기를 취소하면 아무것도 안 한다', r.log.length === 0 && r.alerts.length === 0);

// 직접 실행 + 앞 문서가 주문 시트 = 저장하고 바로 내보내기 (액션 단축키 · 2026-12-05)
r = run({ disk: { [A]: { layers } }, open: [{ path: A, saved: false }] });
check('앞 시트가 저장 안 됐으면 먼저 저장(같은 자리 · PDF 호환 끔 = 시트 스크립트와 같은 옵션) → 내보내기 → 다시 열기 · 고르기 창 없음 · 잘 되면 창도 없음',
  r.log.map(x => x[0]).join() === 'save,saveAs,close,open' && r.log[1][2] === A.replace(/\.ai$/, '.pdf') &&
  JSON.stringify(r.log[0].slice(1)) === JSON.stringify([A, A, false, 'AI24', true]) &&
  r.docs.length === 1 && r.docs[0].fullName.fsName === A && r.alerts.length === 0, [r.log, r.alerts]);
r = run({ disk: { [A]: { layers } }, open: [{ path: A, saved: true }] });
check('앞 시트가 이미 저장돼 있으면 저장 없이 내보낸다', r.log.map(x => x[0]).join() === 'saveAs,close,open' && r.alerts.length === 0, r.log);
const D = '/p/디자인/xmas_art.ai';
r = run({ disk: { [D]: { layers }, [A]: { layers } }, open: [{ path: D, saved: false }], pick: [A] });
check('앞 문서가 03_output 시트가 아니면 저장하지 않고 예전처럼 고르기 창 → 결과 창',
  !r.log.some(x => x[0] === 'save') && r.log.some(x => x[0] === 'saveAs' && x[1] === A) && r.docs.some(d => d.fullName.fsName === D && d.saved === false) &&
  r.alerts.length === 1 && r.alerts[0].includes('1/1'), [r.log, r.alerts]);
r = run({ disk: { [A]: { layers } }, open: [{ path: A, saved: false }], saveFails: true });
check('저장이 실패하면 PDF 를 만들지 않고 알린다 (문서는 그대로)',
  r.log.map(x => x[0]).join() === 'save' && r.docs.length === 1 && r.alerts.length === 1 && r.alerts[0].includes('저장하지 못해서') && r.alerts[0].includes('꽉'), [r.log, r.alerts]);
r = run({ disk: { [A]: { layers }, [B]: { layers } }, open: [{ path: A, saved: false }], launch: { files: [B] } });
check('보드에서 왔으면 앞 시트를 저장하지 않는다 (보드가 고른 것만)', !r.log.some(x => x[0] === 'save') && r.log.some(x => x[0] === 'saveAs' && x[1] === B) && r.docs.some(d => d.fullName.fsName === A && d.saved === false), r.log);

// ES3 — 받는 쪽(ExtendScript)이 못 읽는 문법이 없어야 한다
const code = src.split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');     // 주석 줄은 뺀다
check('ES3 문법만 (let·const·화살표·템플릿 없음)', !/^\s*(let|const)\s/m.test(code) && !/=>/.test(code) && !/`/.test(code));
console.log('\n' + passed + '/' + (passed + failed) + ' 통과 ' + (failed ? '❌' : '✅'));
process.exit(failed ? 1 : 0);
