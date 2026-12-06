// Everstory — 앞에 연 시트(주문 폴더 03_output 의 .ai)를 저장하고 인쇄용 PDF 를 같은 폴더에 (칼선 레이어만 끔).
// Illustrator 2026 의 File → Scripts 메뉴에 넣는 작은 파일이다 (2026-12-05). 본체는 저장소의 Everstory_export_pdf.jsx —
// 여기에 사본을 두지 않는다 (고치면 이 메뉴도 바로 따라온다). 넣는 법·단축키 = 같은 폴더 README.md.
(function () {
  // 저장소 위치 — 포토샵누끼 폴더를 옮기면 여기를 고친다 (한글은 파일 인코딩을 타지 않게 \u 로 적었다).
  var REPO = "/Users/heatherchung/Desktop/EVERSTORY/\uD3EC\uD1A0\uC0F5\uB204\uB07C";
  var f = new File(REPO + "/Everstory_export_pdf.jsx");
  if (!f.exists) {
    alert("Everstory_export_pdf.jsx 를 못 찾았어요:\n" + f.fsName +
      "\n\n포토샵누끼 폴더를 옮겼으면 Illustrator Scripts 폴더의 Everstory_SavePDF.jsx 안 REPO 를 고치세요.");
    return;
  }
  $.evalFile(f);
})();
