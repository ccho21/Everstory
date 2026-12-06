// ═══════════════════════════════════════════════════════════════
//  Everstory 인쇄용 PDF 내보내기 (2026-12-03 · 마스터 보드 R5)
//
//  완성한 시트(.ai — 주문 폴더 03_output)를 **같은 폴더에 같은 이름 .pdf** 로 저장한다.
//  사용자가 손으로 하던 방식 그대로다: 칼선 레이어(KissCut)만 끄고 저장 — 사진·헤더·푸터·등록 마크는 그대로.
//
//  · 대상은 Illustrator 에서 다듬기를 끝내고 **저장한** 파일이다. .ai 는 고치지 않는다
//    (PDF 로 저장한 뒤 저장하지 않고 닫는다 → 레이어를 끈 것이 .ai 에 남지 않는다).
//  · 그 시트가 Illustrator 에 열려 있으면: 저장 안 된 변경이 있으면 건너뛰고 알린다 (낡은 PDF 를 만들지 않는다).
//    저장돼 있으면 그대로 내보낸 뒤 다시 열어 둔다 (되돌리기 기록·화면 위치는 처음으로 돌아간다).
//  · 주문 보드의 `PDF` 버튼이 파일 목록을 `$.global.__EVERSTORY_LAUNCH__ = { files: [경로…] }` 로 넘긴다 (읽자마자 지운다).
//  · 직접 실행(File → Scripts 의 `Everstory_SavePDF` · 그 메뉴를 부르는 액션 단축키 — scripts/illustrator_menu)했을 때
//    **앞에 연 문서가 주문 시트(03_output 의 .ai)면 그 시트를 저장하고 바로 내보낸다** — 다듬기 끝 → 키 하나 (2026-12-05).
//    잘 되면 창을 띄우지 않는다 (시트가 닫혔다 다시 열리는 것이 완료 표시, 인쇄는 보드 `PDF` 칸의 `인쇄`).
//    앞 문서가 시트가 아니면 예전처럼 파일을 고르는 창이 뜬다 (여러 개 가능).
//  · 보드에서 왔으면 다 된 뒤 보드가 PDF 를 Acrobat 으로 연다 (이 스크립트는 열지 않는다).
//
//  ExtendScript = ES3. 상수는 위에.
// ═══════════════════════════════════════════════════════════════
(function () {
  var CUT_LAYER = "KissCut";                  // 인쇄되면 안 되는 칼선 레이어 (고정 컨벤션)
  var OUTPUT_DIR = "03_output";               // 주문 시트가 저장되는 폴더 (고정 컨벤션) — 앞 문서가 여기 .ai 일 때만 저장해서 내보낸다
  var PDF_PRESET = "[Illustrator Default]";   // 저장 사전설정 — 손으로 저장할 때 고르던 것과 같아야 한다 (요구사항 문서 Q1)

  var launch = $.global.__EVERSTORY_LAUNCH__;
  $.global.__EVERSTORY_LAUNCH__ = undefined;   // consume-once

  function fromLaunch() {
    var out = [], i;
    if (!launch || !launch.files || !launch.files.length) return out;
    for (i = 0; i < launch.files.length; i++) out.push(new File(String(launch.files[i])));
    return out;
  }

  // 앞에 연 문서가 주문 시트(03_output 의 .ai)면 { doc, file } (아니면 null). 저장 안 된 새 문서·다른 그림 파일은 건드리지 않는다.
  function activeSheet() {
    var d, f;
    if (!app.documents.length) return null;
    try {
      d = app.activeDocument;
      f = d.fullName;
    } catch (eAct) { return null; }
    if (!f || !/\.ai$/i.test(f.name) || !f.parent || f.parent.name !== OUTPUT_DIR) return null;
    return { doc: d, file: new File(f.fsName) };
  }

  // 시트를 같은 자리에 저장 — 옵션은 시트 스크립트(range·mixed `_saveAi`)와 같게 (PDF 호환 끔).
  // doc.save() 는 PDF 호환을 켜서 저장한다 (2026-12-05 Illustrator 2026 실측: 시트 7.5MB → 15.5MB).
  // Info 레이어 잠금은 건드리지 않는다 (⌘S 처럼 — 지금 상태 그대로).
  function saveSheet(doc, file) {
    var o = new IllustratorSaveOptions();
    o.compatibility = Compatibility.ILLUSTRATOR24;
    o.pdfCompatible = false;
    o.embedICCProfile = true;
    doc.saveAs(file, o);
  }

  function pickFiles() {
    var picked = File.openDialog("PDF 로 내보낼 시트(.ai)를 고르세요 — 여러 개 가능",
      function (f) { return (f instanceof Folder) || /\.ai$/i.test(f.name); }, true);
    if (!picked) return [];
    if (picked instanceof Array) return picked;
    return [picked];
  }

  // 한글 자모(NFD)를 음절(NFC)로 합친다 — ES3 에는 String.normalize 가 없다 (xmas.jsx _composeHangulNFC 와 같음).
  // 문서 경로(fullName)는 디스크 그대로 NFD 로 오고, 보드가 넘긴 경로는 NFC 일 수 있다 (2026-12-05 Illustrator 2026 실측:
  // NFD 폴더의 문서 fullName.fsName 81자 vs NFC 로 만든 File.fsName 72자 — 같은 파일인데 === 가 false).
  function nfc(s) {
    if (!s) return s;
    var out = "", i = 0;
    while (i < s.length) {
      var L = s.charCodeAt(i);
      if (L >= 0x1100 && L <= 0x1112 && i + 1 < s.length) {
        var V = s.charCodeAt(i + 1);
        if (V >= 0x1161 && V <= 0x1175) {
          var T = 0, step = 2;
          if (i + 2 < s.length) {
            var Tc = s.charCodeAt(i + 2);
            if (Tc >= 0x11A8 && Tc <= 0x11C2) { T = Tc - 0x11A7; step = 3; }
          }
          out += String.fromCharCode(0xAC00 + (L - 0x1100) * 21 * 28 + (V - 0x1161) * 28 + T);
          i += step; continue;
        }
      }
      out += s.charAt(i); i++;
    }
    return out;
  }

  // 같은 파일을 가리키는 열린 문서 (없으면 null). 저장한 적 없는 새 문서는 fullName 이 없을 수 있다.
  function findOpen(file) {
    var i, d, path, want = nfc(String(file.fsName));
    for (i = 0; i < app.documents.length; i++) {
      d = app.documents[i];
      path = "";
      try { path = d.fullName.fsName; } catch (eName) { path = ""; }
      if (path && nfc(String(path)) === want) return d;
    }
    return null;
  }

  function findLayer(doc, name) {
    var i;
    for (i = 0; i < doc.layers.length; i++) {
      if (doc.layers[i].name === name) return doc.layers[i];
    }
    return null;
  }

  function label(file) {
    var n = file.name;
    try { n = decodeURI(file.name); } catch (eDec) { n = file.name; }
    return n;
  }

  // 시트 하나 → { name, ok, note, pdf }
  function exportOne(file) {
    var out = { name: label(file), ok: false, note: "", pdf: "" };
    var doc, wasOpen, cut, pdf, opts;
    if (!/\.ai$/i.test(file.name)) { out.note = ".ai 파일이 아니에요"; return out; }
    if (!file.exists) { out.note = "파일이 없어요"; return out; }
    doc = findOpen(file);
    wasOpen = doc !== null;
    if (wasOpen && !doc.saved) {
      out.note = "Illustrator 에 열려 있고 저장 안 된 변경이 있어요 — 저장한 뒤 다시 내보내세요";
      return out;
    }
    if (!wasOpen) {
      app.open(file);
      doc = findOpen(file);          // app.open 이 돌려주는 핸들은 엉뚱한 문서일 수 있다 — 이름으로 다시 찾는다
    }
    if (doc === null) { out.note = "Illustrator 가 파일을 못 열었어요"; return out; }
    cut = findLayer(doc, CUT_LAYER);
    var cutWas = null;   // PDF 저장이 실패하면 칼선 레이어를 원래대로 돌린다 (2026-12-05)
    if (cut !== null) {
      cutWas = { locked: cut.locked, printable: cut.printable, visible: cut.visible };
      try { cut.locked = false; } catch (eLock) {}
      cut.printable = false;
      cut.visible = false;
    } else {
      out.note = "칼선 레이어(" + CUT_LAYER + ")가 없어요 — 그대로 저장했어요";
    }
    pdf = new File(file.fsName.replace(/\.ai$/i, "") + ".pdf");
    opts = new PDFSaveOptions();
    opts.pDFPreset = PDF_PRESET;
    opts.viewAfterSaving = false;
    try {
      doc.saveAs(pdf, opts);
    } catch (ePdf) {
      // 예전엔 칼선이 꺼진(인쇄 끔·잠금 풀림) 채 문서가 남아, ⌘S 하면 .ai 에 그대로 저장됐다.
      // 이 스크립트가 연 문서는 닫고, 원래 열려 있던 문서는 칼선 레이어를 원래대로 돌려 둔다.
      if (cut !== null && cutWas) {
        try { cut.visible = cutWas.visible; cut.printable = cutWas.printable; cut.locked = cutWas.locked; } catch (eBack) {}
      }
      if (!wasOpen) { try { doc.close(SaveOptions.DONOTSAVECHANGES); } catch (eCl) {} }
      throw ePdf;
    }
    doc.close(SaveOptions.DONOTSAVECHANGES);     // .ai 는 그대로 (레이어를 끈 것은 PDF 에만)
    if (wasOpen) app.open(file);                 // 열려 있던 시트는 다시 열어 둔다
    out.ok = true;
    out.pdf = pdf.fsName;
    return out;
  }

  var files = fromLaunch();
  var fromBoard = files.length > 0;
  var active = null;
  if (!fromBoard) {
    active = activeSheet();
    if (active && !active.doc.saved) {
      try {
        saveSheet(active.doc, active.file);      // 다듬은 것을 먼저 저장해야 낡은 PDF 가 안 나온다
      } catch (eSave) {
        alert("시트를 저장하지 못해서 PDF 를 만들지 않았어요.\n" + String(eSave && eSave.message ? eSave.message : eSave));
        return;
      }
    }
    files = active ? [active.file] : pickFiles();
  }
  if (!files.length) return;

  var prevInteraction = app.userInteractionLevel;
  app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS;   // 서체 없음 같은 창이 열기를 막지 않게
  var results = [], i, r;
  try {
    for (i = 0; i < files.length; i++) {
      try {
        r = exportOne(files[i]);
      } catch (eOne) {
        r = { name: label(files[i]), ok: false, note: String(eOne && eOne.message ? eOne.message : eOne), pdf: "" };
      }
      results.push(r);
    }
  } finally {
    app.userInteractionLevel = prevInteraction;
  }

  var done = 0, lines = [];
  for (i = 0; i < results.length; i++) {
    r = results[i];
    if (r.ok) done++;
    if (!r.ok) lines.push("✗ " + r.name + " — " + r.note);
    else if (r.note) lines.push("· " + r.name + " — " + r.note);
  }
  // 보드에서 왔거나 앞 시트를 키 하나로 내보냈고 전부 잘 됐으면 창을 띄우지 않는다
  // (보드 = Acrobat 이 열리는 것 · 키 = 시트가 닫혔다 다시 열리는 것이 완료 표시다).
  if ((!fromBoard && !active) || lines.length) {
    alert("인쇄용 PDF " + done + "/" + results.length + "개 저장 (칼선 레이어 끔 · 같은 폴더)" +
      (lines.length ? "\n\n" + lines.join("\n") : ""));
  }
})();
