# Illustrator 메뉴 스크립트

Illustrator 2026 의 **File → Scripts** 메뉴에 넣어 쓰는 작은 파일. 본체는 저장소에 있고 이 파일은 그것을 부르기만 한다 (사본을 두지 않는다 — 본체를 고치면 메뉴도 바로 따라온다).

## `Everstory_SavePDF` — 저장 + 인쇄용 PDF (2026-12-05)

시트를 다 다듬은 뒤 키 하나로: **앞에 연 시트(주문 폴더 `03_output` 의 .ai)를 저장하고 → 같은 폴더에 같은 이름 .pdf(칼선 레이어 `KissCut` 만 끔)**. 본체 = `Everstory_export_pdf.jsx` (보드 `PDF` 버튼과 같은 스크립트).

- 잘 되면 창이 안 뜬다 — 시트가 한 번 닫혔다 다시 열리는 것이 완료 표시다 (되돌리기 기록·화면 위치는 처음으로).
- 그다음은 보드 → 그 주문 `PDF` → `인쇄`. 묶음(sheet01·sheet02 …)을 다 보내면 `인쇄` 체크는 보드가 켠다.
- 앞 문서가 `03_output` 의 .ai 가 아니면 저장하지 않고 예전처럼 파일 고르는 창이 뜬다.
- 저장이 실패하면 PDF 를 만들지 않고 알린다.

### 넣는 법 (한 번)

1. Scripts 폴더가 root 소유라 관리자 비밀번호가 필요하다 — 터미널에서 직접:

   ```bash
   sudo cp "/Users/heatherchung/Desktop/EVERSTORY/포토샵누끼/scripts/illustrator_menu/Everstory_SavePDF.jsx" "/Applications/Adobe Illustrator 2026/Presets.localized/en_US/Scripts/"
   ```

2. Illustrator 2026 을 껐다 켠다 (Scripts 메뉴는 켤 때 읽는다). File → Scripts 에 `Everstory_SavePDF` 가 보이면 된다.
3. 단축키 (액션): Window → Actions → `Everstory` 세트를 고르고 패널 메뉴(≡) → **New Action…** → 이름 `저장+PDF` · Function Key 에 빈 F키 → Record → 패널 메뉴 → **Insert Menu Item…** → 메뉴에서 File → Scripts → `Everstory_SavePDF` 를 누름 → OK → 정지(■).
   - 같은 세트의 `Clear_offset` 이 같은 방식(Insert Menu Item 으로 Scripts 메뉴를 부름)이다.
   - 노트북 키보드는 F키에 fn 을 같이 눌러야 할 수 있다.

포토샵누끼 폴더를 옮기면 설치된 파일 안의 `REPO` 줄을 고치거나 1번을 다시 한다 (못 찾으면 경로를 알려 주고 멈춘다).

Illustrator 2027 에는 넣지 않았다 — 시트 작업·칼선 보내기는 2026 에서 한다.
