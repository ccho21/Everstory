const { entrypoints } = require("uxp");
const fs = require("uxp").storage.localFileSystem;
const { app, core, action, constants } = require("photoshop");
const { executeAsModal } = core;
const { batchPlay } = action;

const TARGET_LONGEST_PX = 1800;
const SIL_LAYER_INDEX = 0;     // 맨 위 = 실루엣. 그 아래 모든 레이어(보정 포함) = 누끼.

// 주문 인테이크(scripts/order_intake)가 01_original 파일에 붙인 `{NN}_{TOKEN}_` 접두.
// 토큰은 두 종류이고 둘 다 주문 데이터에서 온 값이라 손으로 다시 정하지 않는다.
//   · Package 상품  -> BIG/MED/SML  (주문 속성 Big/Medium/Small print)
//   · 그 외 상품     -> XS..XXL      (SKU 사이즈 코드, 예: EVS-FACE-19-WM -> XS)
// Mixed 주문은 전 사이즈 모드로 제작하므로 토큰이 없다 -> 표시 없이 저장한다 (종류·크기는 주문 보드에서).
// 긴 대안을 먼저 둔다 (S 가 SML 을, X 가 XXL 을 가로채지 않게).
// 대문자만 읽는다 (2026-12-05) — 인테이크 토큰은 늘 대문자다. 표시 없는 주문은 `{NN}_{고객 원본명}` 이라
// 고객 파일명이 big_·s_·l_ 로 시작하면 /i 일 때 종류로 잘못 읽혔다 (추측하지 않는다 원칙).
const BUCKET_RE = /^\d+_(BIG|MED|SML|XXL|XL|XS|FAM|S|M|L)_/;

function parseBucketFromName(fileName) {
  const m = fileName.match(BUCKET_RE);
  return m ? m[1].toUpperCase() : null;
}

// 누끼 파일 이름 앞부분 — 원본에 표시가 있으면 붙이고, 없으면 표시 없이 (2026-12-04 사용자 "사이즈는 보드에서 조정하는 방향으로
// 가보자. 그럼 종류 버튼이 필요없지 않을까" — 종류·크기는 주문 보드가 정한다. 표시 없는 사진은 보드에서 미분류(1″ 부터)).
function cutoutBaseName(prefix, token) {
  return token ? `${prefix}_${token}` : prefix;
}

entrypoints.setup({
  panels: {
    save: {
      show(node) {
        // DOM 이벤트는 top-level에서 등록
      }
    }
  }
});

// 누끼 저장 버튼은 하나 (2026-12-04 — 사이즈·종류 버튼을 뺐다). 작업 중에는 isBusy 로 클릭을 막고 body.busy 로 흐리게 한다.
// sp-button 은 disabled 도 같이 건다.
let isBusy = false;
const tierButtons = document.querySelectorAll(".tier-btn");
tierButtons.forEach((btn) => {
  btn.addEventListener("click", () => { if (!isBusy) runNukki(btn.dataset.tier); });
});

const combineBtn = document.getElementById("combine-btn");
combineBtn.addEventListener("click", () => { if (!isBusy) runCombine(); });

function setBusy(busy) {
  isBusy = busy;
  tierButtons.forEach((b) => { b.disabled = busy; });
  combineBtn.disabled = busy;
  if (busy) document.body.classList.add("busy");
  else document.body.classList.remove("busy");
}

// 안내문은 접어 둔다 — '도움말 보기' 를 누르면 펼친다.
const helpToggle = document.getElementById("help-toggle");
const helpBox = document.getElementById("help");
helpToggle.addEventListener("click", () => {
  const closed = helpBox.classList.contains("help-closed");
  if (closed) helpBox.classList.remove("help-closed");
  else helpBox.classList.add("help-closed");
  helpToggle.textContent = closed ? "도움말 접기" : "도움말 보기";
});

async function runNukki(requestedTier) {
  setStatus("누끼 저장 중...", "info");
  setBusy(true);

  try {
    if (!app.activeDocument) {
      setStatus("이미지를 먼저 열어주세요.", "err");
      return;
    }

    const origDoc = app.activeDocument;
    const docPath = origDoc.path;
    if (!docPath) {
      setStatus("저장된 파일이 아닙니다.\n디스크에서 PSD를 열어주세요.", "err");
      return;
    }

    if (origDoc.layers.length < 2) {
      setStatus("PSD에 최소 두 개의 레이어가 필요합니다.\n맨 위: 실루엣 / 그 아래: 누끼(+보정 레이어)", "err");
      return;
    }

    // 원본 파일명에 표시(인테이크가 붙인 01_BIG_… · 01_XS_…)가 있으면 그대로 잇고, 없으면 표시 없이 저장한다.
    // 추측하지 않는다 — 종류·크기는 주문 보드에서 정한다 (표시 없는 사진 = 미분류, 얼굴은 보드에서 '얼굴'로).
    let tier = requestedTier === "AUTO" ? "" : requestedTier;
    let autoNote = "";
    if (requestedTier === "AUTO") {
      const sep = docPath.includes("\\") ? "\\" : "/";
      const fileName = docPath.substring(docPath.lastIndexOf(sep) + 1);
      tier = parseBucketFromName(fileName) || "";
      autoNote = tier ? " (원본 파일명의 표시)" : "종류 표시 없음 — 종류·크기는 주문 보드에서";
    }

    const parsed = parsePath(docPath);

    // 1) 출력 폴더 entry 결정 (01_original → 02_cutout 라우팅)
    let outEntry;
    if (parsed.parentName === "01_original") {
      const grandparentEntry = await pathToEntry(parsed.grandparentDir);
      outEntry = await ensureFolder(grandparentEntry, "02_cutout");
    } else {
      outEntry = await pathToEntry(parsed.parentDir);
    }

    // 2) 파일명 결정 — {customerFolder}_{NN}_{TIER} 패턴.
    //    01_original 라우팅이거나 02_cutout 직접 저장이면 grandparentName = 고객 폴더.
    //    그 외 case (Desktop 등) 면 raw 원본 이름 + tier (안전 fallback).
    const isProjectRouted = (parsed.parentName === "01_original" || parsed.parentName === "02_cutout");
    let baseName;
    if (isProjectRouted && parsed.grandparentName) {
      const folderName = parsed.grandparentName;
      const nextIdx = await nextSequenceNumber(outEntry, folderName);
      baseName = cutoutBaseName(`${folderName}_${pad2(nextIdx)}`, tier);
    } else {
      const raw = origDoc.name.replace(/\.[^.]+$/, "");
      baseName = cutoutBaseName(raw, tier);
    }

    // 3) 파일 entry 미리 생성. 새 번호라 overwrite 는 의미 없지만 안전상 유지.
    const cleanFile = await outEntry.createFile(`${baseName}_clean.psd`, { overwrite: true });
    const silFile = await outEntry.createFile(`${baseName}_sil.png`, { overwrite: true });

    // 3) 모달 컨텍스트에서 PS 작업
    //    saveAs.psd / saveAs.png는 옵션 생략 가능 — PS Preferences 따름
    //    (File Handling > Maximize PSD and PSB File Compatibility)
    await executeAsModal(async () => {
      const dupDoc = await origDoc.duplicate();
      // 합치기 문서는 캔버스가 내용보다 훨씬 넓다 (COMBINE_CANVAS_SCALE_*). 빈 자리째 1800px 로 줄이면 그림이
      // 그만큼 작아지므로, 전부 켠 채(실루엣 ∪ 누끼)로 투명 가장자리를 먼저 잘라낸다. 다른 문서는 그대로 둔다.
      if (COMBINED_NAME_RE.test(docPath.substring(parsed.parentDir.length + 1))) {
        for (const l of dupDoc.layers) l.visible = true;
        await dupDoc.trim(constants.TrimType.TRANSPARENT, true, true, true, true);
      }
      await resizeIfLarger(dupDoc, TARGET_LONGEST_PX);

      // 누끼만 보이게 → clean.psd (실루엣 끄고 나머지 모두 켜기 — 보정 레이어 포함)
      setSilOnly(dupDoc, false);
      await dupDoc.saveAs.psd(cleanFile);

      // 실루엣만 보이게 → sil.png (실루엣만 켜고 나머지 모두 끄기)
      setSilOnly(dupDoc, true);
      await dupDoc.saveAs.png(silFile);

      await dupDoc.closeWithoutSaving();
    }, { commandName: "Everstory Nukki" });

    setStatus(`완료 — ${tier}${autoNote}\nclean: ${cleanFile.nativePath}\nsil:   ${silFile.nativePath}`, "ok");

  } catch (e) {
    setStatus(`오류: ${e.message || e}`, "err");
    console.error(e);
  } finally {
    setBusy(false);
  }
}

// ─── 일러스트 합치기 ──────────────────────────────────────
// 02_cutout 의 얼굴 누끼(_clean.psd)를 연 채로 누른다. 일러스트 파일을 고르면 새 문서에
// 둘을 Place Embedded 로 나란히 놓고 (일러스트 왼쪽 · 얼굴 오른쪽, 일러스트 높이를 얼굴에
// 맞춤) 같은 주문의 01_original 에 PSD 로 저장한다. 이 파일이 그 주문의 새 원본이 된다 —
// 위치를 다듬고 맨 위에 실루엣을 그린 뒤 ⌘S → 누끼 저장 (Phase A 그대로).
//
// 2026-11-21 사용자 "파일들을 한곳에 넣어주는 것 · 이미지 사이즈에 맞게 충분한 아트보드 · 각각 파일들 레이어 이름
// 정해주는 것까지만" — 일러스트를 **여러 장** 고를 수 있다 (몸 + 모자 …). 전부 한 문서에 한 줄로 나란히 놓고
// (일러스트들 왼쪽 · 얼굴 맨 오른쪽 · 얼굴 레이어가 맨 위), 캔버스를 내용에 맞추고, 레이어 이름을 정한다
// (일러스트 = 파일 이름 · 얼굴 = FACE_LAYER_NAME). 자리 잡기·모자 얹기·실루엣은 하지 않는다 — 손으로.
// 일러스트끼리는 크기 비율을 지킨다 (몸·모자가 같은 축척으로 그려져 있다): 가장 키 큰 일러스트를 얼굴 높이에
// 맞추는 배율 하나를 전부에 쓴다 (한 장일 때는 예전과 같다).
//
// 파일명 `{NN}_illust_face{얼굴NN}.psd` 에 버킷을 붙이지 않는다. 얼굴 누끼의 버킷(SML 등)은
// 얼굴 한 장의 종류라 일러스트와 합친 그림의 크기를 말해 주지 않는다 — 추측하지 않고
// 표시 없이 저장된다 — 종류·크기는 주문 보드에서 정한다 (2026-12-04 종류 버튼을 뺐다).
//
// 얼굴 자리표 (2026-11-21): 일러스트 옆에 같은 이름 .json 이 있으면 (예: assets/xmas_holiday/santa_body.json)
// 나란히 놓지 않고 얼굴을 일러스트 위 그 자리에 올린다 — 얼굴 레이어가 위, 둘 다 스마트 오브젝트라 그 뒤에
// 옮기고 키우는 건 그대로다. 자리표가 없는 일러스트는 지금까지처럼 나란히. 일러스트를 한 장만 골랐을 때만 본다.
const ILLUST_TYPES = ["png", "psd", "psb", "jpg", "jpeg", "tif", "tiff", "webp", "ai", "pdf", "svg"];
const FACE_LAYER_NAME = "face";     // 얼굴 누끼 레이어 이름 (일러스트 레이어 = 파일 이름, illustLayerName)
// 얼굴 **위**에 올 일러스트 = 파일 이름에 hat(낱말로) · 모자 가 든 것 (2026-11-21 사용자 "모자 레이어는 face 위로").
// 나머지 일러스트는 얼굴 아래. santa_hat.png ✓ · chat.png ✗
const ABOVE_FACE_RE = /(^|[^a-z])hat([^a-z]|$)|모자/i;
const COMBINE_GAP_RATIO = 0.04;     // 그림 사이 간격 = 얼굴 높이의 4%
const COMBINE_MARGIN_RATIO = 0.04;  // 캔버스 가장자리 여백 = 얼굴 높이의 4%
// 나란히 놓은 뒤 캔버스를 내용보다 넉넉하게 키운다 — 내용은 가운데 (2026-11-22 사용자 "아트보드가 너무 작게 열려,
// 지금보다 두배세배 크게"). 몸 위에 얼굴·모자를 쌓으려면 한 줄 높이의 두 배 넘는 세로 자리가 필요하다 → 세로를 더 키운다.
// 빈 자리는 누끼 저장 때 잘라낸다 (runNukki · COMBINED_NAME_RE).
const COMBINE_CANVAS_SCALE_W = 2;   // 캔버스 가로 = 내용에 맞춘 폭 × 2
const COMBINE_CANVAS_SCALE_H = 3;   // 캔버스 세로 = 내용에 맞춘 높이 × 3
const CLEAN_NAME_RE = /_(\d+)(?:_[A-Za-z]+)?_clean\.psd$/i;
const COMBINED_NAME_RE = /^\d+_illust_face\d+\.psd$/i;   // 합치기가 저장한 파일 이름 (outName)

async function runCombine() {
  setBusy(true);
  try {
    const faceDoc = app.activeDocument;
    const facePath = faceDoc ? faceDoc.path : "";
    const parsed = facePath ? parsePath(facePath) : null;
    const faceName = parsed ? facePath.substring(parsed.parentDir.length + 1) : "";
    const m = faceName.match(CLEAN_NAME_RE);
    if (!parsed || parsed.parentName !== "02_cutout" || !m) {
      setStatus("02_cutout 의 얼굴 누끼(…_clean.psd)를 먼저 열어 주세요.\n" +
        "합친 파일은 그 주문의 01_original 에 저장됩니다.", "err");
      return;
    }

    setStatus("일러스트 파일을 고르세요 (여러 장 가능)...", "info");
    const picked = await fs.getFileForOpening({ types: ILLUST_TYPES, allowMultiple: true });
    const illustFiles = picked ? [].concat(picked) : [];
    if (!illustFiles.length) {
      setStatus("취소했습니다.", "");
      return;
    }
    const illustNames = illustFiles.map((f) => f.name).join(" + ");

    const anchor = illustFiles.length === 1 ? await readFaceAnchor(illustFiles[0]) : null;
    const faceFile = await pathToEntry(facePath);
    const cutoutDir = await pathToEntry(parsed.parentDir);
    const origDir = await ensureFolder(await pathToEntry(parsed.grandparentDir), "01_original");
    const outName = `${pad2(await nextOriginalNumber(origDir, cutoutDir))}_illust_face${m[1]}.psd`;

    setStatus(`합치는 중...\n${illustNames} + ${faceName}`, "info");
    let outFile;
    await executeAsModal(async () => {
      // 얼굴 문서와 같은 크기·해상도 → 얼굴은 100% 그대로 들어온다.
      const doc = await app.documents.add({
        width: faceDoc.width, height: faceDoc.height, resolution: faceDoc.resolution,
        mode: "RGBColorMode", fill: "transparent", name: outName.replace(/\.psd$/i, ""),
      });
      // 놓은 순서 = 레이어 아래→위: 일러스트들(고른 순서) → 얼굴 → 얼굴 위에 올 일러스트(모자, ABOVE_FACE_RE).
      // 이름은 놓자마자 (그 레이어가 선택돼 있다). illLayers 는 고른 순서 그대로 (배치는 그 순서로 한 줄).
      const illLayers = new Array(illustFiles.length);
      const placeIllust = async (i) => {
        const l = await placeEmbedded(doc, illustFiles[i]);
        l.name = illustLayerName(illustFiles[i].name);
        illLayers[i] = l;
      };
      for (let i = 0; i < illustFiles.length; i++) {
        if (!ABOVE_FACE_RE.test(illustFiles[i].name)) await placeIllust(i);
      }
      const faceLayer = await placeEmbedded(doc, faceFile);
      faceLayer.name = FACE_LAYER_NAME;
      for (let i = 0; i < illustFiles.length; i++) {
        if (ABOVE_FACE_RE.test(illustFiles[i].name)) await placeIllust(i);
      }
      const illLayer = illLayers[0];
      // 투명 문서의 빈 레이어는 첫 Place 때 포토샵이 지운다 (PS 2027 실측) — 남아 있을 때만 지운다.
      const placedIds = illLayers.map((l) => l.id).concat(faceLayer.id);
      for (const l of doc.layers) {
        if (placedIds.indexOf(l.id) < 0) await l.delete();
      }

      // bounds = 투명 여백을 뺀 보이는 그림 (스마트 오브젝트도 같음, PS 2027 실측)
      let fb = layerBox(faceLayer);
      let ib = layerBox(illLayer);
      // scale()/translate() 는 그 레이어가 아니라 '선택된' 레이어에 걸린다 (PS 2027 실측 —
      // 일러스트를 키웠더니 마지막에 놓은 얼굴이 커졌다). 매번 그 레이어만 선택하고 부른다.
      const margin = Math.round(fb.h * COMBINE_MARGIN_RATIO);
      if (anchor) {
        // 자리표가 있는 일러스트 — 얼굴을 그 자리에 올린다 (얼굴 레이어가 위: 일러스트를 먼저 놓았다).
        const L = anchoredLayout(ib, fb, anchor.face, margin, Math.round(fb.h * (anchor.topRoom || 0)));
        await selectOnly(illLayer);
        await illLayer.scale(L.pct, L.pct);
        ib = layerBox(illLayer);
        await illLayer.translate(Math.round(L.ill.x - ib.left), Math.round(L.ill.y - ib.top));
        await selectOnly(faceLayer);
        await faceLayer.translate(Math.round(L.face.x - fb.left), Math.round(L.face.y - fb.top));
        await doc.resizeCanvas(Math.round(L.canvas.w), Math.round(L.canvas.h), constants.AnchorPosition.TOPLEFT);
      } else {
        // 한 줄로 나란히: 일러스트들 → 얼굴. 배율 하나 = 가장 키 큰 일러스트가 얼굴 높이가 되게 (일러스트끼리 비율 유지).
        let boxes = illLayers.map(layerBox);
        const pct = fb.h / Math.max.apply(null, boxes.map((b) => b.h)) * 100;
        for (const l of illLayers) {
          await selectOnly(l);
          await l.scale(pct, pct);
        }
        boxes = illLayers.map(layerBox);

        const contentH = Math.max.apply(null, boxes.map((b) => b.h).concat(fb.h));
        const gap = Math.round(fb.h * COMBINE_GAP_RATIO);
        let x = margin;
        for (let i = 0; i < illLayers.length; i++) {
          const b = boxes[i];
          await selectOnly(illLayers[i]);
          await illLayers[i].translate(
            Math.round(x - b.left), Math.round(margin + (contentH - b.h) / 2 - b.top));
          x += b.w + gap;
        }
        await selectOnly(faceLayer);
        await faceLayer.translate(
          Math.round(x - fb.left), Math.round(margin + (contentH - fb.h) / 2 - fb.top));
        // 왼쪽 위 기준으로 캔버스를 내용에 맞춘다 (스마트 오브젝트라 잘려도 원본은 남는다).
        const fitW = Math.round(x + fb.w + margin), fitH = Math.round(margin + contentH + margin);
        await doc.resizeCanvas(fitW, fitH, constants.AnchorPosition.TOPLEFT);
        // 그 다음 가운데 기준으로 넉넉하게 키운다 — 옮기고 쌓을 자리 (COMBINE_CANVAS_SCALE_*).
        await doc.resizeCanvas(
          Math.round(fitW * COMBINE_CANVAS_SCALE_W), Math.round(fitH * COMBINE_CANVAS_SCALE_H),
          constants.AnchorPosition.MIDDLECENTER);
      }

      outFile = await origDir.createFile(outName, { overwrite: false });
      await doc.saveAs.psd(outFile);
      // 문서는 얼굴 크기로 만들어져 그때 배율로 열려 있다 — 캔버스를 키운 뒤에는 왼쪽 위 빈 자리만 보인다
      // (PS 2027 실측). 화면에 맞춰 전체가 보이게 한다 (View → Fit on Screen).
      await batchPlay([{
        _obj: "select",
        _target: [{ _ref: "menuItemClass", _enum: "menuItemType", _value: "fitOnScreen" }],
        _options: { dialogOptions: "dontDisplay" },
      }], {});
    }, { commandName: "Everstory Combine" });

    setStatus(`완료 — 01_original/${outName}\n` +
      `레이어 (위→아래): ${stackNames(illustFiles.map((f) => f.name)).join(" · ")}\n` +
      (anchor ? `얼굴을 일러스트 자리표대로 올렸어요 (${illustFiles[0].name.replace(/\.[^.]+$/, ".json")})\n` : "") +
      `다음: 위치 다듬기 → 맨 위에 실루엣 레이어 → ⌘S → 누끼 저장\n` +
      `캔버스 빈 자리는 누끼 저장 때 잘려 나갑니다.\n` +
      `${outFile.nativePath}`, "ok");

  } catch (e) {
    setStatus(`오류: ${e.message || e}`, "err");
    console.error(e);
  } finally {
    setBusy(false);
  }
}

// 일러스트 레이어 이름 = 파일 이름에서 확장자를 빼고 빈칸을 _ 하나로 ("santa _body.png" → "santa_body").
function illustLayerName(fileName) {
  return fileName.replace(/\.[^.]+$/, "").trim().replace(/[\s_]+/g, "_");
}

// 레이어 이름을 위→아래 순서로 (runCombine 이 놓는 순서의 거꾸로): 얼굴 위 일러스트(모자) → 얼굴 → 나머지 일러스트.
function stackNames(fileNames) {
  const above = fileNames.filter((n) => ABOVE_FACE_RE.test(n)).map(illustLayerName).reverse();
  const below = fileNames.filter((n) => !ABOVE_FACE_RE.test(n)).map(illustLayerName).reverse();
  return above.concat(FACE_LAYER_NAME, below);
}

// 일러스트 옆의 같은 이름 .json = 얼굴 자리표. 없으면 null (나란히 놓는다).
// { face: { cx, bottom, w, h }, topRoom } — 값은 일러스트의 보이는 그림(투명 여백 뺀 폭·높이)에 대한 비율, 왼쪽 위 = 0.
async function readFaceAnchor(illustFile) {
  let entry;
  try {
    entry = await pathToEntry(illustFile.nativePath.replace(/\.[^./\\]+$/, ".json"));
  } catch (e) {
    return null;
  }
  const spec = JSON.parse(await entry.read());
  return spec.face ? spec : null;
}

// 자리표 배치 계산 (포토샵을 부르지 않는다). ib = 일러스트 보이는 크기, fb = 얼굴 보이는 크기 (100%), A = 자리표 face.
// 얼굴은 100% 그대로 두고 일러스트 배율을 바꿔 얼굴 상자(A.w × A.h)가 얼굴을 꽉 담게 한다 — 가운데 x = A.cx · 턱 = A.bottom.
// topRoom = 머리 위에 남길 빈 캔버스 px (모자 자리).
// 반환: pct = 일러스트 배율(%) · ill / face = 캔버스 안 보이는 그림의 왼쪽 위 · canvas = 캔버스 크기 (px)
function anchoredLayout(ib, fb, A, margin, topRoom) {
  const k = Math.max(fb.w / (A.w * ib.w), fb.h / (A.h * ib.h));
  const iw = ib.w * k, ih = ib.h * k;
  const fx = A.cx * iw - fb.w / 2, fy = A.bottom * ih - fb.h;   // 일러스트 왼쪽 위 기준 얼굴 왼쪽 위
  const minX = Math.min(0, fx), minY = Math.min(0, fy);
  const maxX = Math.max(iw, fx + fb.w), maxY = Math.max(ih, fy + fb.h);
  const ox = margin - minX, oy = margin + topRoom - minY;
  return {
    pct: k * 100,
    ill: { x: ox, y: oy },
    face: { x: ox + fx, y: oy + fy },
    canvas: { w: maxX - minX + 2 * margin, h: maxY - minY + 2 * margin + topRoom },
  };
}

async function placeEmbedded(doc, fileEntry) {
  await batchPlay([{
    _obj: "placeEvent",
    null: { _path: fs.createSessionToken(fileEntry), _kind: "local" },
    freeTransformCenterState: { _enum: "quadCenterState", _value: "QCSAverage" },
    offset: {
      _obj: "offset",
      horizontal: { _unit: "pixelsUnit", _value: 0 },
      vertical: { _unit: "pixelsUnit", _value: 0 },
    },
    _options: { dialogOptions: "dontDisplay" },
  }], {});
  return doc.activeLayers[0];
}

async function selectOnly(layer) {
  await batchPlay([{
    _obj: "select",
    _target: [{ _ref: "layer", _id: layer.id }],
    makeVisible: false,
  }], {});
}

function layerBox(layer) {
  const b = layer.bounds;
  return { left: b.left, top: b.top, w: b.right - b.left, h: b.bottom - b.top };
}

async function nextOriginalNumber(origDir, cutoutDir) {
  // 주문 보드는 01_original 원본 NN 과 02_cutout 페어 NN 을 같은 번호로 잇는다
  // (webui.unpaired_originals). 어느 쪽 번호와도 겹치지 않게 둘의 최대 + 1.
  let maxN = 0;
  for (const e of await origDir.getEntries()) {
    const m = e.isFile && e.name.match(/^(\d+)[._-]/);
    if (m) maxN = Math.max(maxN, parseInt(m[1], 10));
  }
  for (const e of await cutoutDir.getEntries()) {
    const m = e.isFile && e.name.match(/_(\d+)(?:_[A-Za-z]+)?_(?:clean\.psd|sil\.png)$/i);
    if (m) maxN = Math.max(maxN, parseInt(m[1], 10));
  }
  return maxN + 1;
}

function setStatus(msg, kind) {
  const el = document.getElementById("status");
  el.textContent = msg;
  el.className = `status ${kind || ""}`;
}

// ─── Helpers ──────────────────────────────────────────────

function parsePath(absPath) {
  const sep = absPath.includes("\\") ? "\\" : "/";
  const lastSep = absPath.lastIndexOf(sep);
  const parentDir = absPath.substring(0, lastSep);
  const parentLastSep = parentDir.lastIndexOf(sep);
  const parentName = parentDir.substring(parentLastSep + 1);
  const grandparentDir = parentDir.substring(0, parentLastSep);
  const grandparentLastSep = grandparentDir.lastIndexOf(sep);
  const grandparentName = grandparentDir.substring(grandparentLastSep + 1);
  return { parentDir, parentName, grandparentDir, grandparentName };
}

async function nextSequenceNumber(folderEntry, prefix) {
  // folderEntry 안의 `{prefix}_NN[_TIER]_clean.psd` · `_sil.png` 들 중 최대 번호 + 1 반환.
  // tier 는 옵션 — tier 무관하게 NN 공유 카운트. 레거시 무-tier·_FAM·버킷(_BIG/_MED/_SML) 전부 인식한다.
  // 2026-12-05: 짝 없는 _sil.png 도 센다 (예전엔 clean 만 세서 남은 sil 을 덮어썼다).
  // 이름은 둘 다 NFC 로 맞춰 비교한다 — 문서 경로에서 온 접두와 폴더 목록 이름의 정규화가 다르면 0개로 세어 _01 을 덮어쓴다.
  const re = new RegExp(
    "^" + escapeRegex(prefix.normalize("NFC")) + "_([0-9]+)(?:_(?:XXL|XL|XS|SML|MED|BIG|FAM|S|M|L))?_(?:clean\\.psd|sil\\.png)$", "i");
  let maxN = 0;
  let entries;
  try {
    entries = await folderEntry.getEntries();
  } catch (e) {
    // 예전엔 1부터 시작해 기존 _01 페어를 덮어썼다 — 번호를 모르면 저장하지 않는다.
    throw new Error("저장 폴더 목록을 못 읽어 번호를 정할 수 없습니다 — 다시 눌러 주세요");
  }
  for (const e of entries) {
    if (!e.isFile) continue;
    const m = e.name.normalize("NFC").match(re);
    if (m) {
      const n = parseInt(m[1], 10);
      if (n > maxN) maxN = n;
    }
  }
  return maxN + 1;
}

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function pad2(n) {
  return n < 10 ? "0" + n : "" + n;
}

async function pathToEntry(absPath) {
  // file: URL로 entry 획득. 매니페스트의 localFileSystem: fullAccess 필요.
  try {
    return await fs.getEntryWithUrl(`file:${absPath}`);
  } catch (e) {
    return await fs.getEntryWithUrl(`file://${absPath}`);
  }
}

async function ensureFolder(parentEntry, name) {
  try {
    return await parentEntry.getEntry(name);
  } catch (e) {
    return await parentEntry.createFolder(name);
  }
}

function setSilOnly(doc, silOnly) {
  // silOnly=true: 실루엣 레이어(layers[0])만 보이고 나머지 모두 숨김
  // silOnly=false: 실루엣만 숨기고 나머지 모두(보정 레이어 포함) 보임
  doc.layers[SIL_LAYER_INDEX].visible = silOnly;
  for (let i = 1; i < doc.layers.length; i++) {
    doc.layers[i].visible = !silOnly;
  }
}

async function resizeIfLarger(doc, targetPx) {
  const w = doc.width;
  const h = doc.height;
  const longest = Math.max(w, h);
  if (longest <= targetPx) return;
  const scale = targetPx / longest;
  await doc.resizeImage(Math.round(w * scale), Math.round(h * scale));
}
