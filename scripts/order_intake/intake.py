#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Shopify 주문 -> projects/{고객명 주문번호}/01_original/ 사진 인테이크.

주문 JSON(Shopify Admin GraphQL 응답)을 받아서
  1) 프로젝트 폴더 생성
  2) Easify(cdn.tigren.com) 업로드 사진 다운로드
  3) {NN}_{BUCKET}_{원본명}.{ext} 로 리네임
  4) _order.json 매니페스트 기록
까지 한다. 표준 라이브러리만 쓴다 (시스템 python3.9).

  python3 intake.py --order-json order.json --dry-run
  python3 intake.py --order-json order.json

Easify CDN 은 업로드 90일 후 객체를 지운다 (x-amz-expiration).
이 스크립트가 유일한 아카이브 경로다.
"""

import argparse
import datetime
import hashlib
import json
import os
import re
import subprocess
import sys
import unicodedata
import urllib.error
import urllib.parse
import urllib.request

# ---------------------------------------------------------------- 상수

# 사진이 아닌 Easify 내부 속성. 이것만 콕 집어 뺀다.
# 주의: `_` 접두를 전부 거르면 안 된다 — 초기 주문(#1001~#1004)은 사진 키가 `_Photos` 다.
JUNK_KEYS = {"_tpo_add_by"}

# 속성 키(번호 접미 제거, 앞 `_` 제거) -> Package 버킷 토큰.
# 매칭 안 되는 사진 키는 버킷 없이 받고 리포트에 올린다 (조용히 추측하지 않는다).
KEY_TO_BUCKET = {
    "big print": "BIG",
    "medium print": "MED",
    "small print": "SML",
    # 단일 사이즈 SKU(Face Sticker 등)는 버킷 개념이 없다. 아는 키이므로 경고하지 않는다.
    "photos": None,
}

# 용도 팩(Planner/Phone & Bottle/Laptop/Full Set)의 업로드 필드.
# Easify 는 필드 **설정값**을 variant 조건으로 못 바꾼다 — 최대 파일 수는 필드 단위 설정이다.
# 그래서 상한이 다른 업로드 필드를 Photos variant 수만큼 두고 하나씩 보여준다. 화면 라벨은
# 셋 다 같아도 되지만 **line item property 키는 필드의 내부 이름을 따라간다** → 키가 갈린다.
# 접미사 형식을 못 박지 않는다 ("Your photos (4)", "Your photos 4", "Your photos - 8"…):
# 이름을 바꿀 때마다 사진이 조용히 unknown 으로 빠지면 아카이브가 깨진다.
#
# ⚠ property 키는 화면 라벨이 아니라 **옵션의 내부 이름**이다 (Easify 는 둘이 따로다).
# 라벨을 "Your photos" 로 달아도 내부 이름을 안 고치면 키는 앱 기본값 `File upload-1` 이
# 된다 (2026-09-04 세트 767342 편집기에서 실측). 그래서 기본값 형태도 같이 받는다.
PACK_PHOTO_RE = re.compile(r"^(your photos|file upload)\b")


def bucket_for_key(key):
    """정규화된 속성 키 -> (버킷, 아는 키인가).

    버킷 None + 아는 키 = "사진은 맞는데 버킷이 없다" (팩·단일 사이즈 주문).
    버킷 배정은 인테이크 뒤 운영자가 한다 — 여기서 추측하지 않는다.
    """
    if key in KEY_TO_BUCKET:
        return KEY_TO_BUCKET[key], True
    if PACK_PHOTO_RE.match(key):
        return None, True
    return None, False

BUCKET_ORDER = {"BIG": 0, "MED": 1, "SML": 2}

# 비-Package 상품(Face/Full Body/Shape)은 고객이 **사이즈 하나**를 고르므로 버킷이 없다.
# 대신 그 사이즈가 SKU 에 박혀 있다: EVS-FACE-19-WM -> 19mm -> 0.75" -> XS.
# 즉 "안 나뉘는" 주문도 사이즈를 아는 것이며, 운영자가 손으로 정할 이유가 없다.
SKU_SIZE_RE = re.compile(r"-(\d{2}|MIX)-[A-Z]{2}$", re.I)
SKU_MM_TO_TIER = {"19": "XS", "25": "S", "32": "M", "38": "L", "51": "XL", "64": "XXL"}


# SKU 가 없는 초기 주문(#1001~#1004)은 사이즈가 옵션 라벨에 있다:
# "Photos to include (19mm)" -> 19mm -> XS.
OPTION_MM_RE = re.compile(r"\((\d{2})\s*mm\)")


def tier_from_options(line_item):
    for attr in line_item.get("customAttributes") or []:
        m = OPTION_MM_RE.search(attr.get("key") or "")
        if m:
            t = SKU_MM_TO_TIER.get(m.group(1))
            if t:
                return t
    return None


def tier_from_sku(sku):
    """SKU 의 사이즈 코드 -> 티어 토큰. Mixed 와 미매칭은 None."""
    if not sku:
        return None
    m = SKU_SIZE_RE.search(sku)
    if not m:
        return None
    code = m.group(1).upper()
    # Mixed 는 전 사이즈 모드로 제작한다 — 파일명에 토큰을 박지 않는다.
    return None if code == "MIX" else SKU_MM_TO_TIER.get(code)

# SKU 사이즈 코드 -> mm. tier 토큰(SKU_MM_TO_TIER)과 같은 표를 mm 으로 본 것.
SKU_SIZE_MM = {"19": 19.05, "25": 25.4, "32": 31.75, "38": 38.1, "51": 50.8, "64": 63.5}

# SKU 끝 두 글자가 재질 코드다 (라이브 스토어 variant 로 확인 2026-08-24).
SKU_MATERIAL_RE = re.compile(r"-([A-Z]{2})$", re.I)
SKU_MATERIAL = {"WM": "White Matte", "TR": "Translucent", "SV": "Silver", "GD": "Gold"}

# Package SKU 는 사이즈 코드 자리에 FULL/MINI 가 온다 (EVS-PACKAGE-FULL-WM) — 그게 곧 시트 수다.
SKU_PACKAGE_RE = re.compile(r"-PACKAGE-(FULL|MINI)-[A-Z]{2}$", re.I)
PACKAGE_SHEETS_BY_KIND = {"FULL": 2, "MINI": 1}

# 팩 SKU: EVS-{NAME|PLAN|PHONE|LAPTOP|FULL}-{1|4|5|8}-{WM|SV|GD|TR}.
# 사이즈 배합은 상품이 정하고, 사진 수가 시트 수를 정한다 (1·4·5 = 1시트, 8 = 2시트).
# 구 Package SKU 와 안 겹친다 — 저쪽은 `-PACKAGE-FULL-WM` 으로 가운데에 숫자가 없다.
# NAME = Name & Photo Sticker Sheet (2026-09-19 확정 상품: 사진 5개 디자인 + 이름 스티커 고정 → EVS-NAME-5-*).
# PLAN/PHONE/LAPTOP/FULL 은 폐기된 용도 팩·Designs 안의 SKU — Draft 쌍둥이가 남아 있는 동안 계속 읽는다.
SKU_PACK_RE = re.compile(r"-(NAME|PLAN|PHONE|LAPTOP|FULL)-(\d+)-[A-Z]{2}$", re.I)
PACK_SHEETS_BY_PHOTOS = {1: 1, 4: 1, 5: 1, 8: 2}
PACK_NAMES = {
    "NAME": "Name & Photo",
    "PLAN": "Planner",
    "PHONE": "Phone & Bottle",
    "LAPTOP": "Laptop",
    "FULL": "Full Set",
}

# Special Day Sticker Sheet (2026-10-13): EVS-SDAY-{PHOTO|RING|STRIPE}-{WM|SV|GD|TR}. 사이즈는 상품이 고정한다 — 1.5″ · A5 한 장.
# PHOTO = 사진 스티커 (Everstory_birthday.jsx POP — "문구 – 이름 ♥" 한 줄), RING = 링 배지 (Everstory_ring.jsx — 윗줄·아랫줄),
# STRIPE = 스트라이프 배지 (2026-10-15, Everstory_ring.jsx 스트라이프 레이아웃 — 윗줄만, 사진이 아래를 덮어 아랫줄이 없다).
# 가운데에 숫자를 넣지 않는다 — SKU_SIZE_RE 가 `-38-WM` 을 Custom 단일 사이즈로 읽는다.
SKU_SDAY_RE = re.compile(r"-SDAY-(PHOTO|RING|STRIPE)-[A-Z]{2}$", re.I)
SDAY_SIZE_MM = 38.1
SDAY_DESIGNS = {"PHOTO": "사진 스티커", "RING": "링 배지", "STRIPE": "스트라이프 배지"}
# Easify 칸 내부 이름(= 주문 키, docs/shopify/special_day_easify.md) -> job.special_day 필드. `Name` 은 다른 상품처럼 sticker_name.
SDAY_TEXT_KEYS = {"message": "message", "top line": "top_line", "bottom line": "bottom_line"}
SDAY_FIELD_LABELS = {"message": "문구(Message)", "name": "이름(Name)", "top_line": "윗줄(Top line)",
                     "bottom_line": "아랫줄(Bottom line)"}
# Easify 글자 수 상한과 같은 값 — 넘어서 들어오면 값은 그대로 두고 노트만 남긴다.
SDAY_LIMITS = {"message": 24, "name": 10, "top_line": 23, "bottom_line": 15}
SDAY_PHOTOS = (1, 3)

# Santa Photo Sticker Sheet (2026-11-28, 크리스마스 캐릭터 상품): EVS-XMAS-{PLAIN|MERRY|CARD}-{WM|SV|GD|TR}. A5 한 장.
# 사진 = 얼굴 1~2명 (운영자가 포토샵에서 산타·요정·루돌프·눈사람 몸에 얹는다 — 그 합성본이 시트에 들어간다).
# PLAIN = 캐릭터만 (Composed) · MERRY = Composed + 리본 띠 (range.jsx COMPOSED_RIBBONS "merry") ·
# CARD = 홀리데이 카드 (Everstory_xmas.jsx HOLIDAY — With love + 이름, 이름은 비워도 된다).
# 이름(Name)은 CARD 에서만 받는다 (docs/shopify/xmas_easify.md). 가운데에 숫자를 넣지 않는다 (SKU_SIZE_RE).
SKU_XMAS_RE = re.compile(r"-XMAS-(PLAIN|MERRY|CARD)-[A-Z]{2}$", re.I)
XMAS_STYLES = {"PLAIN": "캐릭터만", "MERRY": "Merry Christmas 리본", "CARD": "홀리데이 카드"}
XMAS_NAME_LIMIT = 10
XMAS_PHOTOS = (1, 4)       # 첫 번째 사람 1–2장 + 두 번째 사람 0–2장 (여분 포함)


def material_from_sku(sku):
    """SKU -> 재질 이름. 모르면 None (추측하지 않는다)."""
    if not sku:
        return None
    m = SKU_MATERIAL_RE.search(sku)
    return SKU_MATERIAL.get(m.group(1).upper()) if m else None


def sday_design_from_sku(sku):
    """Special Day SKU -> "PHOTO" | "RING". 다른 SKU 는 None."""
    m = SKU_SDAY_RE.search(sku or "")
    return m.group(1).upper() if m else None


def xmas_style_from_sku(sku):
    """Santa Photo SKU -> "PLAIN" | "MERRY" | "CARD". 다른 SKU 는 None."""
    m = SKU_XMAS_RE.search(sku or "")
    return m.group(1).upper() if m else None


def size_from_sku(sku):
    """SKU -> (mode, size_mm, sheets, pack). mode = single | package | pack | all | special_day | xmas. 모르면 None.

    일러스트 스크립트의 내부 sentinel(-2/-3) 을 매니페스트에 쓰지 않는다 — 저 숫자는
    Everstory_mixed.jsx 사정이고, 매니페스트는 그 사정을 몰라야 한다.
    같은 이유로 팩의 인치 사다리도 여기 넣지 않는다. 그건 제작 정책이라 .jsx 가 갖는다.
    """
    if not sku:
        return None
    m = SKU_PACKAGE_RE.search(sku)
    if m:
        return ("package", None, PACKAGE_SHEETS_BY_KIND.get(m.group(1).upper()), None)
    m = SKU_PACK_RE.search(sku)
    if m:
        pack = m.group(1).upper()
        photos = int(m.group(2))
        return ("pack", None, PACK_SHEETS_BY_PHOTOS.get(photos), (pack, photos))
    if SKU_SDAY_RE.search(sku):
        return ("special_day", SDAY_SIZE_MM, 1, None)   # 디자인은 sday_design_from_sku
    if SKU_XMAS_RE.search(sku):
        return ("xmas", None, 1, None)                  # 스타일은 xmas_style_from_sku · 크기는 스튜디오가 정한다
    m = SKU_SIZE_RE.search(sku)
    if not m:
        return None
    code = m.group(1).upper()
    if code == "MIX":
        return ("all", None, None, None)    # Mixed 는 전 사이즈 모드로 제작
    mm = SKU_SIZE_MM.get(code)
    return ("single", mm, None, None) if mm else None


def size_from_options(options, line_item_index):
    """SKU 없는 초기 주문(#1001~#1004) 폴백 — 옵션 라벨의 (19mm) 에서 읽는다."""
    for o in options:
        if o.get("line_item") != line_item_index:
            continue
        m = OPTION_MM_RE.search(o.get("key") or "")
        if m:
            mm = SKU_SIZE_MM.get(m.group(1))
            if mm:
                return ("single", mm, None, None)
    return None


# 옵션 `Name style` = 이름 스티커 스타일 (Easify 드롭다운 Retro / Bubble). range.jsx COMPOSED_NAME_STYLES 의 키로 바꿔 담는다.
# 키 철자는 Easify 내부 이름을 따른다 — 정확한 값은 테스트 주문으로 확인한다 (2026-09-19, cutover_runbook §11).
NAME_STYLE_OPTION_KEYS = ("name style", "name_style", "namestyle")
# `No name` (2026-09-24 사용자) = 이름 없이 주문 — 시트는 사진만 채운다. job.name_style = "none" 은 range.jsx 스타일 키가
# 아니다 (보드는 이름 칸을 비워 두고 이름 필수 경고 대신 안내만 한다).
NAME_STYLE_VALUES = {"retro": "retro", "레트로": "retro", "bubble": "bubble", "버블": "bubble",
                     "no name": "none", "none": "none", "이름 없음": "none"}
NAME_STYLE_LABELS = {"retro": "레트로", "bubble": "버블", "none": "이름 없음"}
# 옵션 `Extra sheets` (2026-09-25) = 같은 시트를 더 인쇄 (+$7/장). 값 "No extra print" · "Add N extra print" — 라벨을
# "N extra sheets" 로 바꿔도 숫자로 읽는다. 같은 시트 인쇄 장수 = 수량 × (1 + extra_sheets) — 보드 요약 줄·경고에 뜬다.
EXTRA_SHEETS_OPTION_KEYS = ("extra sheets", "extra_sheets", "extra sheet")


def extra_sheets_from_value(value):
    """`Add 2 extra print` -> 2, `No extra print` / `None` -> 0, 모르는 값 -> None."""
    v = value.strip().lower()
    m = re.search(r"\d+", v)
    if m:
        return int(m.group(0))
    if v in ("none", "no", "0") or v.startswith("no "):
        return 0
    return None


def build_job(manifest):
    """매니페스트 -> 제작 잡티켓. **매니페스트 안의 값만 쓴다** (네트워크 없음).

    왜 미리 계산해서 박아두나: 재질·사이즈는 SKU 문자열 안에 인코딩돼 있어서, 읽는 쪽마다
    SKU 해석기를 한 벌씩 갖게 된다 (일러스트·포토샵·CLI…). 규칙이 바뀌면 전부 고쳐야 하고,
    하나라도 빠뜨리면 **틀린 재질로 인쇄된다.** 해석은 여기서 한 번만 한다.

    **한 값으로 안 좁혀지면 채우지 않고 notes 에 이유를 남긴다** — 임의로 하나를 고르면
    line item 이 여러 개인 주문에서 절반이 틀린 재질로 나간다.
    """
    order = manifest.get("order") or {}
    items = manifest.get("line_items") or []
    options = manifest.get("options") or []
    photos = manifest.get("photos") or []

    job = {
        "order": (order.get("name") or "").lstrip("#"),
        "customer": order.get("customer") or "",
        "product": "",
        "quantity": 0,
        "material": None,
        "mode": None,
        "size_mm": None,
        "sheets": None,
        "pack": None,
        "photos_ordered": None,
        "photos": sum(1 for p in photos if p.get("file")),
        "sticker_name": "",
        "name_style": "",
        "extra_sheets": 0,
        "special_day": None,
        "xmas": None,
        "notes": [],
    }

    # 옵션 `Name` = 스티커에 넣을 이름. 고객 이름과 별개다 (선물이면 받는 사람 이름).
    # 옵션 `Name style` = 그 이름의 스타일 (retro | bubble). 모르는 값이면 비워 두고 notes 에 남긴다 — 보드에서 고른다.
    names, styles, extras = [], [], []
    sd_texts = {field: [] for field in SDAY_TEXT_KEYS.values()}
    for o in options:
        key, _ = split_key(o.get("key") or "")
        value = str(o.get("value") or "").strip()
        if not value:
            continue
        if key == "name":
            if value not in names:
                names.append(value)
            if not job["sticker_name"]:
                job["sticker_name"] = value
        elif key in NAME_STYLE_OPTION_KEYS:
            style = NAME_STYLE_VALUES.get(value.lower())
            label = NAME_STYLE_LABELS.get(style, value)
            if label not in styles:
                styles.append(label)
            if not job["name_style"]:
                if style:
                    job["name_style"] = style
                else:
                    job["notes"].append("이름 스타일: 모르는 값 '%s' — 보드에서 고를 것" % value)
        elif key in EXTRA_SHEETS_OPTION_KEYS:
            n = extra_sheets_from_value(value)
            if n is None:
                job["notes"].append("추가 인쇄: 모르는 값 '%s' — 주문에서 장수 확인" % value)
            elif n not in extras:
                extras.append(n)
        elif key in SDAY_TEXT_KEYS:
            if value not in sd_texts[SDAY_TEXT_KEYS[key]]:
                sd_texts[SDAY_TEXT_KEYS[key]].append(value)

    if len(extras) == 1:
        job["extra_sheets"] = extras[0]
    elif len(extras) > 1:
        job["extra_sheets"] = None
        job["notes"].append("추가 인쇄: line item 마다 다름 (%s) — 주문을 나눠 제작할 것" % " / ".join(str(n) for n in extras))

    if len(names) > 1:
        job["notes"].append("이름: line item 마다 다름 (%s) — 주문을 나눠 제작할 것" % " / ".join(names))
    if len(styles) > 1:
        job["notes"].append("이름 스타일: line item 마다 다름 (%s) — 주문을 나눠 제작할 것" % " / ".join(styles))

    titles, materials, sizes, designs, xstyles = [], [], [], [], []
    for it in items:
        title = it.get("title")
        if title and title not in titles:
            titles.append(title)
        job["quantity"] += it.get("quantity") or 0
        mat = material_from_sku(it.get("sku"))
        if mat and mat not in materials:
            materials.append(mat)
        design = sday_design_from_sku(it.get("sku"))
        if design and design not in designs:
            designs.append(design)
        xstyle = xmas_style_from_sku(it.get("sku"))
        if xstyle and xstyle not in xstyles:
            xstyles.append(xstyle)
        size = size_from_sku(it.get("sku")) or size_from_options(options, it.get("index"))
        if size and size not in sizes:
            sizes.append(size)
    job["product"] = " + ".join(titles)

    if len(materials) == 1:
        job["material"] = materials[0]
    elif not materials:
        job["notes"].append("재질: SKU 에서 못 읽음")
    else:
        job["notes"].append("재질: line item 마다 다름 (%s)" % " / ".join(materials))

    if len(sizes) == 1:
        job["mode"], job["size_mm"], job["sheets"], pack = sizes[0]
        if pack:
            job["pack"], job["photos_ordered"] = pack
    elif not sizes:
        job["notes"].append("사이즈: SKU 에서 못 읽음")
    else:
        job["notes"].append("사이즈: line item 마다 다름 — 주문을 나눠 제작할 것")

    ship_to = ((manifest.get("shipping") or {}).get("name") or "").strip()
    if ship_to and ship_to != job["customer"].strip():
        job["notes"].append("선물 — 받는 사람 %s (헤더 이름 확인)" % ship_to)

    # NAME 의 아트 이름·후보 사진 계약. mixed 의 폰트 이름(한글 포함)에는 적용하지 않는다.
    if job["pack"] == "NAME":
        name = job["sticker_name"]
        no_name = job["name_style"] == "none"
        if no_name and name:
            # 이름 칸을 쓰다가 No name 으로 바꾸면 숨은 칸 값이 따라올 수 있다 — 고른 쪽(이름 없음)을 따르고 알린다.
            job["notes"].append("이름 없음(No name)을 골랐는데 이름 '%s' 도 들어옴 — 이름 없이 만든다, 고객 확인" % name)
            job["sticker_name"] = name = ""
        if name and not re.fullmatch(r"[A-Za-z ]+", name):
            job["notes"].append("이름: A–Z·공백 외 글자 ('%s') — 구성에서 이름·데코가 빠질 수 있음, 고객 확인" % name)
        if len(name) > 24:
            job["notes"].append("이름: 24자 초과 (%d자) — 폭에 안 들어갈 수 있음" % len(name))
        if job["photos"] < 5 or job["photos"] > 7:
            job["notes"].append("사진 %d장 — Name & Photo 는 5–7장 (구 Package 옵션으로 들어온 주문인지 확인)" % job["photos"])
        if any(p.get("bucket") in ("BIG", "MED", "SML") for p in photos):
            job["notes"].append("구 Package 속성(Big/Medium/Small)으로 받은 사진 — 전환 창 주문, 계약 확인")
        if not name and not no_name:
            job["notes"].append("이름 없음 — No name 을 고르지 않았는데 이름이 비어 있음, 고객 확인")
        if not job["name_style"] and not any(n.startswith("이름 스타일") for n in job["notes"]):
            job["notes"].append("이름 스타일 없음 — 보드에서 고를 것")

    # Special Day (2026-10-13) — 디자인·글자를 job.special_day 에. 보드 '구성' 의 Special Day 화면이 그대로 채운다.
    # NAME 계약과 같은 원칙: 한 값으로 안 좁혀지거나 칸이 비면 추측하지 않고 notes 로 알린다.
    if job["mode"] == "special_day":
        sd = {"design": designs[0] if len(designs) == 1 else None}
        for field, values in sd_texts.items():
            sd[field] = values[0] if values else ""
            if len(values) > 1:
                job["notes"].append("%s: line item 마다 다름 (%s) — 주문을 나눠 제작할 것"
                                    % (SDAY_FIELD_LABELS[field], " / ".join(values)))
        if len(designs) > 1:
            job["notes"].append("디자인: line item 마다 다름 (%s) — 주문을 나눠 제작할 것"
                                % " / ".join(SDAY_DESIGNS[d] for d in designs))
        # 다른 디자인의 칸은 Easify 가 숨긴다 — 디자인을 바꾸기 전에 쓴 값이 따라오면 고른 디자인으로 만들고 알린다 (No name 과 같은 함정).
        if sd["design"] in ("RING", "STRIPE"):
            label = SDAY_DESIGNS[sd["design"]]
            stray = [v for v in (sd["message"], job["sticker_name"]) if v]
            if stray:
                job["notes"].append("%s인데 사진 스티커 칸도 들어옴 (%s) — %s로 만든다, 고객 확인" % (label, " / ".join(stray), label))
            sd["message"] = job["sticker_name"] = ""
            if sd["design"] == "STRIPE" and sd["bottom_line"]:
                # 스트라이프는 아랫줄 자리가 없다 (Easify 도 Ring badge 에만 보인다) — 링 배지에서 바꾸며 따라온 값
                job["notes"].append("스트라이프 배지는 아랫줄이 없는데 '%s' 이 들어옴 — 윗줄만으로 만든다, 고객 확인" % sd["bottom_line"])
                sd["bottom_line"] = ""
            if not sd["top_line"]:
                job["notes"].append("윗줄(Top line) 없음 — 고객 확인")
        elif sd["design"] == "PHOTO":
            stray = [v for v in (sd["top_line"], sd["bottom_line"]) if v]
            if stray:
                job["notes"].append("사진 스티커인데 링 배지 칸도 들어옴 (%s) — 사진 스티커로 만든다, 고객 확인" % " / ".join(stray))
            sd["top_line"] = sd["bottom_line"] = ""
            if not sd["message"]:
                job["notes"].append("문구(Message) 없음 — 고객 확인")
        for field, limit in SDAY_LIMITS.items():
            value = job["sticker_name"] if field == "name" else sd[field]
            if len(value) > limit:
                job["notes"].append("%s: %d자 초과 (%d자) — 글자가 작아질 수 있음, 고객 확인"
                                    % (SDAY_FIELD_LABELS[field], limit, len(value)))
        if not SDAY_PHOTOS[0] <= job["photos"] <= SDAY_PHOTOS[1]:
            job["notes"].append("사진 %d장 — Special Day 는 %d–%d장" % ((job["photos"],) + SDAY_PHOTOS))
        job["special_day"] = sd

    # Santa Photo (2026-11-28) — 스타일을 job.xmas 에. 보드 '구성' 이 캐릭터만/리본은 Composed(리본 띠 자동), 카드는 Christmas 홀리데이 카드로 연다.
    if job["mode"] == "xmas":
        xm = {"style": xstyles[0] if len(xstyles) == 1 else None}
        if len(xstyles) > 1:
            job["notes"].append("스타일: line item 마다 다름 (%s) — 주문을 나눠 제작할 것"
                                % " / ".join(XMAS_STYLES[s] for s in xstyles))
        name = job["sticker_name"]
        if xm["style"] in ("PLAIN", "MERRY") and name:
            # 이름 칸은 홀리데이 카드에서만 보인다 — 스타일을 바꾸기 전에 쓴 값이 따라오면 고른 스타일로 만들고 알린다.
            job["notes"].append("%s인데 이름 '%s' 도 들어옴 — 이름 없이 만든다, 고객 확인" % (XMAS_STYLES[xm["style"]], name))
            job["sticker_name"] = name = ""
        if len(name) > XMAS_NAME_LIMIT:
            job["notes"].append("이름(Name): %d자 초과 (%d자) — 글자가 작아질 수 있음, 고객 확인" % (XMAS_NAME_LIMIT, len(name)))
        if not XMAS_PHOTOS[0] <= job["photos"] <= XMAS_PHOTOS[1]:
            job["notes"].append("사진 %d장 — Santa Photo 는 %d–%d장 (한 사람 1–2장 · 두 사람까지)" % ((job["photos"],) + XMAS_PHOTOS))
        job["xmas"] = xm
    return job


# 요청 사항 칸 (Easify `special_instruction` · 옛 `Special instructions`) — 원문 그대로 보여 주기만 한다.
INSTRUCTION_OPTION_KEYS = ("special_instruction", "special instruction", "special instructions", "instructions", "note", "notes")


def job_units(manifest):
    """line item 마다 잡티켓 하나 — 한 주문에 시트를 여러 장 시키면 장마다 재질·이름·스타일·사진이 다르다 (2026-12-03).

    build_job 은 주문 전체를 한 값으로 줄여서, 장마다 다른 값은 비우거나(재질) 첫 장 값만 남긴다(이름 스타일).
    여기서는 **그 line item 의 옵션·사진만 남긴 매니페스트**로 build_job 을 다시 부른다 — 해석 규칙은 한 벌 그대로.
    매니페스트에 저장하지 않는다 (읽을 때마다 계산 — 옛 매니페스트도 고치지 않고 그대로 된다).
    반환 [job + { line_item, title, sku, files (받은 원본 파일 이름), instructions (요청 사항 원문), options }].
    """
    out = []
    options = manifest.get("options") or []
    photos = manifest.get("photos") or []
    items = manifest.get("line_items") or []
    for it in items:
        idx = it.get("index")
        # 한 장짜리 주문은 주문 전체가 그 장이다 (옛 매니페스트는 사진에 line_item 이 없다).
        own_options = options if len(items) == 1 else [o for o in options if o.get("line_item") == idx]
        own_photos = photos if len(items) == 1 else [p for p in photos if p.get("line_item") == idx]
        job = build_job(dict(manifest, line_items=[it], options=own_options, photos=own_photos))
        job["line_item"] = idx
        job["title"] = it.get("title") or ""
        job["sku"] = it.get("sku") or ""
        job["files"] = [p.get("file") for p in own_photos if p.get("file")]
        job["instructions"] = []
        job["options"] = []
        for o in own_options:
            value = str(o.get("value") if o.get("value") is not None else "").strip()
            if not value:
                continue
            key = str(o.get("key") or "")
            job["options"].append({"key": key, "value": value})
            if split_key(key)[0] in INSTRUCTION_OPTION_KEYS:
                job["instructions"].append(value)
        out.append(job)
    return out


def print_count(job):
    """같은 시트 인쇄 장수 = 수량 × (1 + Extra sheets). 수량을 모르면 1, 추가 장수가 엇갈리면(None) 0 으로 본다."""
    return max(job.get("quantity") or 0, 1) * (1 + (job.get("extra_sheets") or 0))


def job_label(job):
    """잡티켓 -> 콘솔 한 줄."""
    bits = [job["product"] or "?"]
    if job["material"]:
        bits.append(job["material"])
    if job["mode"] == "pack":
        bits.append("%s 팩 · 사진 %s장 · %s시트" % (
            PACK_NAMES.get(job.get("pack"), job.get("pack") or "?"),
            job.get("photos_ordered") or "?", job["sheets"] or "?"))
    elif job["mode"] == "package":
        bits.append("Package %s시트" % (job["sheets"] or "?"))
    elif job["mode"] == "all":
        bits.append("전 사이즈")
    elif job["mode"] == "special_day":
        sd = job.get("special_day") or {}
        bits.append('Special Day %s · 1.5" · A5 1장' % SDAY_DESIGNS.get(sd.get("design"), "디자인 ?"))
        for field in ("message", "top_line", "bottom_line"):
            if sd.get(field):
                bits.append("%s '%s'" % (SDAY_FIELD_LABELS[field].split("(")[0], sd[field]))
    elif job["mode"] == "xmas":
        bits.append("Santa Photo %s · A5 1장" % XMAS_STYLES.get((job.get("xmas") or {}).get("style"), "스타일 ?"))
    elif job["mode"] == "single" and job["size_mm"]:
        bits.append('%.2f" / %dmm' % (job["size_mm"] / 25.4, round(job["size_mm"])))
    if job["sticker_name"]:
        style = NAME_STYLE_LABELS.get(job.get("name_style") or "")
        bits.append("이름 '%s'%s" % (job["sticker_name"], (" · " + style) if style else ""))
    elif job.get("name_style") == "none":
        bits.append("이름 없음 (고객 선택 — 사진만)")
    prints = print_count(job)
    if prints > 1:
        why = []
        if (job.get("quantity") or 0) > 1:
            why.append("수량 %d" % job["quantity"])
        if job.get("extra_sheets"):
            why.append("추가 +%d" % job["extra_sheets"])
        bits.append("같은 시트 %d장 인쇄 (%s)" % (prints, " · ".join(why)))
    line = " · ".join(bits)
    return line + ("   ⚠ " + " / ".join(job["notes"]) if job["notes"] else "")


def shipping_block(order):
    """Shopify shippingAddress -> 매니페스트용. 없으면 None.

    **개인정보다.** `_order.json` 은 .gitignore 에 명시돼 있고 커밋되지 않는다.
    """
    a = order.get("shippingAddress")
    if not a:
        return None
    return {k: a.get(k) for k in
            ("name", "company", "address1", "address2", "city",
             "province", "provinceCode", "zip", "country", "countryCodeV2", "phone")}


# 매직바이트 -> 확장자. URL 확장자는 믿지 않는다.
HEIF_BRANDS = {
    b"heic", b"heix", b"hevc", b"hevx", b"heim", b"heis", b"hevm", b"hevs",
    b"mif1", b"msf1",
}

USER_AGENT = "everstory-order-intake/1"

# ---------------------------------------------------------------- 유틸


def sniff_format(head):
    """앞부분 바이트로 실제 포맷 판정. 모르면 None."""
    if head[:3] == b"\xff\xd8\xff":
        return "jpg"
    if head[:8] == b"\x89PNG\r\n\x1a\n":
        return "png"
    if head[:4] == b"GIF8":
        return "gif"
    if head[:4] == b"RIFF" and head[8:12] == b"WEBP":
        return "webp"
    if head[:4] in (b"II\x2a\x00", b"MM\x00\x2a"):
        return "tif"
    if head[4:8] == b"ftyp":
        brand = head[8:12]
        if brand in HEIF_BRANDS:
            return "heic"
        if brand in (b"avif", b"avis"):
            return "avif"
    return None


def safe_component(name):
    """파일/폴더명으로 안전하게. macOS NFC 로 정규화한다."""
    name = unicodedata.normalize("NFC", name)
    name = re.sub(r"[\\/:*?\"<>|\x00-\x1f]", "_", name)
    name = re.sub(r"\s+", " ", name).strip().strip(".")
    return name or "untitled"


def original_basename(url):
    """Easify URL 에서 사람이 읽을 수 있는 원본 파일명만 뽑는다.

    새 형식: uploads/{uuid36}-IMG_6425.jpeg
    구 형식: uploads/202605/{epoch_ms}-IMG_1242.jpeg
    """
    path = urllib.parse.urlsplit(url).path
    base = urllib.parse.unquote(os.path.basename(path))
    base = os.path.splitext(base)[0]
    base = re.sub(
        r"^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}-", "", base, flags=re.I
    )
    base = re.sub(r"^\d{10,}-", "", base)
    base = base.strip("-_ ")
    return safe_component(base)


def split_key(raw_key):
    """속성 키 -> (정규화 키, 순번). `_Photos-2` -> ("photos", 2)."""
    key = raw_key[1:] if raw_key.startswith("_") else raw_key
    m = re.match(r"^(.*?)-(\d+)$", key)
    if m:
        return m.group(1).strip().lower(), int(m.group(2))
    return key.strip().lower(), 0


def is_url(value):
    return isinstance(value, str) and value.startswith(("http://", "https://"))


def utcnow():
    return datetime.datetime.utcnow().replace(microsecond=0).isoformat() + "Z"


# ---------------------------------------------------------------- 주문 파싱


def load_order(path):
    """GraphQL 응답 / bare order / orders.nodes 리스트 전부 받는다."""
    with open(path, "r", encoding="utf-8") as f:
        doc = json.load(f)
    if isinstance(doc, dict) and "data" in doc:
        data = doc["data"]
        if isinstance(data.get("order"), dict):
            return data["order"]
        nodes = (data.get("orders") or {}).get("nodes") or []
        if len(nodes) == 1:
            return nodes[0]
        if len(nodes) > 1:
            raise SystemExit(
                "주문이 %d 개다. 한 번에 하나씩 처리한다 — JSON 을 나눠서 다시 실행." % len(nodes)
            )
        raise SystemExit("JSON 에서 주문을 못 찾았다.")
    if isinstance(doc, dict) and "name" in doc and "lineItems" in doc:
        return doc
    raise SystemExit("알 수 없는 JSON 형식이다.")


def line_item_nodes(order):
    li = order.get("lineItems") or {}
    if isinstance(li, dict):
        return li.get("nodes") or []
    return li or []


def customer_label(order):
    cust = order.get("customer") or {}
    parts = [cust.get("firstName"), cust.get("lastName")]
    name = " ".join(p for p in parts if p).strip()
    if name:
        return name
    return (order.get("email") or "").split("@")[0] or "Unknown"


def parse_photos(order):
    """주문 -> (photos, options, unknown_keys).

    photos: [{seq, bucket, property, url, line_item, ...}]  버킷 -> 등장순 정렬
    options: 사진이 아닌 속성 (Name, Photos to include, Special instructions ...)
    unknown_keys: 버킷 매핑이 안 된 사진 키
    """
    photos = []
    options = []
    unknown = []

    for li_idx, li in enumerate(line_item_nodes(order)):
        title = li.get("title") or "?"
        sku = li.get("sku")
        for attr in li.get("customAttributes") or []:
            raw_key = attr.get("key") or ""
            value = attr.get("value")
            if raw_key in JUNK_KEYS:
                continue
            key, idx = split_key(raw_key)
            if not is_url(value):
                options.append(
                    {"line_item": li_idx, "product": title, "key": raw_key, "value": value}
                )
                continue
            bucket, known = bucket_for_key(key)
            if not known and key not in unknown:
                unknown.append(key)
            photos.append(
                {
                    "bucket": bucket,
                    "token": bucket or tier_from_sku(sku) or tier_from_options(li),
                    "property": raw_key,
                    "url": value,
                    "line_item": li_idx,
                    "product": title,
                    "sku": sku,
                    "_sort": (li_idx, BUCKET_ORDER.get(bucket, 99), idx, raw_key),
                }
            )

    photos.sort(key=lambda p: p["_sort"])
    for n, p in enumerate(photos, 1):
        p["seq"] = n
        del p["_sort"]
    return photos, options, unknown


def target_filename(photo, ext):
    parts = ["%02d" % photo["seq"]]
    if photo.get("token"):
        parts.append(photo["token"])
    parts.append(original_basename(photo["url"]))
    return "_".join(parts) + "." + ext


# ---------------------------------------------------------------- 다운로드


def head(url):
    req = urllib.request.Request(url, method="HEAD", headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=30) as r:
        return dict(r.headers), r.status


def download(url):
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=180) as r:
        return r.read(), dict(r.headers)


def sha256_of(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def prior_records(project_dir):
    """기존 _order.json 의 순번별 기록. 재실행 시 downloaded_at 을 보존하려고 읽는다."""
    path = os.path.join(project_dir, "_order.json")
    try:
        with open(path, "r", encoding="utf-8") as f:
            doc = json.load(f)
    except (OSError, ValueError):
        return {}
    return {r.get("seq"): r for r in doc.get("photos") or [] if r.get("seq")}


def mtime_iso(path):
    ts = datetime.datetime.utcfromtimestamp(os.path.getmtime(path))
    return ts.replace(microsecond=0).isoformat() + "Z"


def existing_by_seq(folder, seq):
    """이미 받아둔 같은 순번 파일이 있으면 경로 반환 (재실행 멱등성)."""
    prefix = "%02d_" % seq
    try:
        for name in sorted(os.listdir(folder)):
            if name.startswith(prefix) and not name.startswith("."):
                return os.path.join(folder, name)
    except OSError:
        pass
    return None


# ---------------------------------------------------------------- Shopify Admin API

DEFAULT_SHOP = "q3gj59-am.myshopify.com"
DEFAULT_API_VERSION = "2026-07"
# 스키마 검증 결과 필요한 스코프. read_orders 만으로는 customer 필드가 안 온다.
REQUIRED_SCOPES = "read_orders, read_customers, read_all_orders"
# read_all_orders 가 없으면 Shopify 는 **최근 60일 주문만** 돌려준다 (오류 없이 조용히).
SCOPE_ALL_ORDERS = "read_all_orders"
# 인증 두 갈래.
#  (A) client credentials — 2026-01-01 이후 Dev Dashboard 로 만든 앱. Client ID/Secret 을
#      매 실행마다 24시간짜리 access token 으로 교환한다. 영구 토큰이 디스크에 안 남는다.
#  (B) 정적 shpat_ 토큰 — 2026-01-01 이전에 어드민에서 만든 legacy 커스텀 앱만 해당.
#      Shopify 가 신규 발급을 막았으므로 새로 셋업하는 경우엔 (A) 뿐이다.
TOKEN_ENV = "SHOPIFY_ADMIN_TOKEN"
KEYCHAIN_SERVICE = "everstory-shopify-admin"
CLIENT_ID_ENV = "SHOPIFY_CLIENT_ID"
CLIENT_SECRET_ENV = "SHOPIFY_CLIENT_SECRET"
KEYCHAIN_CLIENT_ID = "everstory-shopify-client-id"
KEYCHAIN_CLIENT_SECRET = "everstory-shopify-client-secret"
OAUTH_PATH = "/admin/oauth/access_token"

ORDER_FIELDS = """
      id
      name
      createdAt
      cancelledAt
      displayFulfillmentStatus
      email
      customer { firstName lastName }
      shippingAddress {
        name firstName lastName company
        address1 address2 city province provinceCode zip country countryCodeV2 phone
      }
      lineItems(first: 100) {
        nodes { title quantity sku customAttributes { key value } }
      }
"""

ORDERS_QUERY = """
query Orders($q: String, $n: Int!) {
  orders(first: $n, reverse: true, query: $q) {
    nodes {%s}
  }
}
""" % ORDER_FIELDS


CHECK_QUERY = """
query Check {
  shop { name myshopifyDomain }
  publicApiVersions { handle supported }
  currentAppInstallation { accessScopes { handle } }
}
"""


def keychain_secret(service):
    """키체인에서 값 하나를 읽는다. 없으면 None. 값은 절대 출력하지 않는다."""
    try:
        r = subprocess.run(
            ["security", "find-generic-password", "-s", service, "-w"],
            stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=20,
        )
    except (OSError, subprocess.SubprocessError):
        return None
    if r.returncode == 0 and r.stdout.strip():
        return r.stdout.decode("utf-8").strip()
    return None


def _from_env_or_keychain(env_name, kc_service):
    v = os.environ.get(env_name)
    if v and v.strip():
        return v.strip(), "env:%s" % env_name
    v = keychain_secret(kc_service)
    if v:
        return v, "keychain:%s" % kc_service
    return None, None


def exchange_client_credentials(shop, client_id, client_secret):
    """Client ID/Secret -> 24시간 access token (client credentials grant).

    앱과 스토어가 **같은 Shopify organization** 에 있어야 동작한다.
    """
    url = "https://%s%s" % (shop, OAUTH_PATH)
    body = urllib.parse.urlencode({
        "grant_type": "client_credentials",
        "client_id": client_id,
        "client_secret": client_secret,
    }).encode("utf-8")
    req = urllib.request.Request(
        url, data=body, method="POST",
        headers={"Content-Type": "application/x-www-form-urlencoded",
                 "User-Agent": USER_AGENT},
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            doc = json.loads(r.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        if e.code in (400, 401):
            raise SystemExit(
                "Client ID/Secret 이 거부됐다 (%s).\n"
                "  · Dev Dashboard 의 앱 Settings 값과 일치하는지\n"
                "  · 앱을 이 스토어에 Install 했는지\n"
                "  · 앱과 스토어가 **같은 organization** 인지 (client credentials 필수 조건)"
                % e.code)
        raise SystemExit("토큰 교환 실패 HTTP %s\n  %s" % (e.code, url))
    except urllib.error.URLError as e:
        raise SystemExit("토큰 교환 접속 실패: %s\n  %s" % (e.reason, url))
    tok = doc.get("access_token")
    if not tok:
        raise SystemExit("토큰 교환 응답에 access_token 이 없다: %s"
                         % json.dumps(doc, ensure_ascii=False)[:300])
    return tok, doc.get("expires_in"), doc.get("scope")


def resolve_token(args):
    """(token, 출처설명) 반환. 어떤 경로로도 비밀값을 출력하지 않는다.

    우선순위: client credentials(신) -> 정적 토큰(구 legacy 앱).
    """
    cid, cid_src = _from_env_or_keychain(CLIENT_ID_ENV, KEYCHAIN_CLIENT_ID)
    csec, _ = _from_env_or_keychain(CLIENT_SECRET_ENV, KEYCHAIN_CLIENT_SECRET)
    if cid and csec:
        tok, expires, _scope = exchange_client_credentials(args.shop, cid, csec)
        hours = ("%.0f시간" % (expires / 3600.0)) if expires else "?"
        return tok, "client credentials (%s, %s 유효)" % (cid_src, hours)

    tok, src = _from_env_or_keychain(TOKEN_ENV, KEYCHAIN_SERVICE)
    if tok:
        return tok, "정적 토큰 (%s · legacy 앱)" % src

    if cid or csec:
        raise SystemExit(
            "Client ID 와 Secret 중 하나만 있다. 둘 다 넣어야 한다.\n"
            "  security add-generic-password -s '%s' -a \"$USER\" -w\n"
            "  security add-generic-password -s '%s' -a \"$USER\" -w"
            % (KEYCHAIN_CLIENT_ID, KEYCHAIN_CLIENT_SECRET))

    raise SystemExit(
        "인증 정보를 못 찾았다.\n"
        "\n"
        "Dev Dashboard 앱 Settings 의 Client ID / Client secret 을 키체인에 넣을 것:\n"
        "  security add-generic-password -s '%s' -a \"$USER\" -w\n"
        "  security add-generic-password -s '%s' -a \"$USER\" -w\n"
        "\n"
        "(2026-01-01 이전에 만든 legacy 커스텀 앱이 있다면 정적 shpat_ 토큰도 쓸 수 있다:\n"
        "  security add-generic-password -s '%s' -a \"$USER\" -w)"
        % (KEYCHAIN_CLIENT_ID, KEYCHAIN_CLIENT_SECRET, KEYCHAIN_SERVICE))


def graphql(shop, version, token, query, variables):
    url = "https://%s/admin/api/%s/graphql.json" % (shop, version)
    payload = json.dumps({"query": query, "variables": variables}).encode("utf-8")
    req = urllib.request.Request(
        url, data=payload, method="POST",
        headers={
            "X-Shopify-Access-Token": token,
            "Content-Type": "application/json",
            "User-Agent": USER_AGENT,
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            doc = json.loads(r.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        if e.code == 401:
            raise SystemExit("토큰이 거부됐다 (401). 토큰 값과 만료를 확인할 것.")
        if e.code == 403:
            raise SystemExit("권한 부족 (403). 커스텀 앱 스코프를 확인할 것: %s" % REQUIRED_SCOPES)
        if e.code == 404:
            raise SystemExit("엔드포인트 없음 (404). --shop / --api-version 확인:\n  %s" % url)
        if e.code == 429:
            raise SystemExit("레이트 리밋 (429). 잠시 뒤 다시 실행할 것.")
        detail = ""
        try:
            detail = e.read().decode("utf-8", "replace")[:300]
        except Exception:  # noqa: BLE001
            pass
        raise SystemExit("Admin API HTTP %s\n  %s\n  %s" % (e.code, url, detail))
    except urllib.error.URLError as e:
        raise SystemExit("Admin API 접속 실패: %s\n  %s" % (e.reason, url))
    if doc.get("errors"):
        raise SystemExit("GraphQL 오류: %s" % json.dumps(doc["errors"], ensure_ascii=False)[:600])
    return doc.get("data") or {}


def fetch_orders(args, query_str, limit):
    token, src = resolve_token(args)
    print("토큰      : %s  (값은 출력하지 않는다)" % src)
    data = graphql(args.shop, args.api_version, token, ORDERS_QUERY,
                   {"q": query_str, "n": limit})
    return (data.get("orders") or {}).get("nodes") or []


def run_check(args):
    """토큰·도메인·API 버전이 실제로 통하는지 확인한다."""
    token, src = resolve_token(args)
    print("인증      : %s" % src)
    print("도메인    : %s" % args.shop)
    print("API 버전  : %s" % args.api_version)
    data = graphql(args.shop, args.api_version, token, CHECK_QUERY, {})
    shop = data.get("shop") or {}
    print("")
    print("✅ 접속 성공 — %s (%s)" % (shop.get("name"), shop.get("myshopifyDomain")))
    vers = [v for v in (data.get("publicApiVersions") or []) if v.get("supported")]
    handles = [v.get("handle") for v in vers]
    print("지원 버전 : %s" % ", ".join(handles))
    if args.api_version not in handles:
        print("⚠ 현재 --api-version(%s) 이 지원 목록에 없다. 위 목록에서 고를 것." % args.api_version)

    inst = data.get("currentAppInstallation") or {}
    granted = sorted(sc.get("handle") for sc in (inst.get("accessScopes") or []) if sc.get("handle"))
    print("")
    print("부여된 스코프: %s" % (", ".join(granted) or "(없음)"))
    need = [x.strip() for x in REQUIRED_SCOPES.split(",")]
    missing = [x for x in need if x not in granted]
    if not missing:
        print("✅ 필요한 스코프 전부 있음")
    else:
        print("⚠ 빠진 스코프: %s" % ", ".join(missing))
        if SCOPE_ALL_ORDERS in missing:
            print("   → %s 없이는 **최근 60일 주문만** 조회된다. 오래된 주문이 오류 없이 그냥 안 보인다."
                  % SCOPE_ALL_ORDERS)
    print("")
    print("(주문 조회까지 확인하려면  --list 5  를 돌려볼 것)")
    print("(client credentials 토큰은 24시간마다 만료된다 — 매 실행 새로 교환하므로 갱신 작업은 없다)")


# CDN 이 "그 파일은 없다" 고 답한 것 — 다시 받아도 소용없다 (Easify 는 90일 뒤 지운다).
GONE_HTTP = (403, 404, 410)
GONE_ERROR_RE = re.compile(r"HTTP Error (%s)\b" % "|".join(str(c) for c in GONE_HTTP))


def download_gone(error):
    """다운로드 예외가 '사라짐' 인가 (True) · 잠깐 못 받은 것인가 (False — 타임아웃·연결 끊김·5xx)."""
    return isinstance(error, urllib.error.HTTPError) and error.code in GONE_HTTP


def photo_state(rec):
    """매니페스트 사진 한 장 -> "ok" 받음 / "gone" 사라짐 / "failed" 못 받음(다시 받을 것).

    옛 매니페스트는 못 받은 사진을 전부 unavailable 로 적었다 — 오류 글이 403·404·410 이 아니면
    잠깐 못 받은 것으로 본다 (다시 받아 보면 받거나, 사라졌으면 그때 사라짐으로 바뀐다).
    """
    if rec.get("file"):
        return "ok"
    if rec.get("failed"):
        return "failed"
    if rec.get("unavailable"):
        return "gone" if GONE_ERROR_RE.search(str(rec.get("error") or "")) else "failed"
    return "ok"


# 발송 상태 (Shopify 가 관리자 화면에 보여 주는 값 — 읽기만 한다).
def ship_state(order):
    """주문 -> (kind, 표에 쓸 글). kind = shipped 발송 끝 / partial 일부 / cancelled 취소 / "" 아직."""
    if order.get("cancelledAt"):
        return "cancelled", "취소"
    status = order.get("displayFulfillmentStatus") or ""
    if status == "FULFILLED":
        return "shipped", "발송"
    if status == "PARTIALLY_FULFILLED":
        return "partial", "일부 발송"
    return "", ""


def archived_orders(projects_dir):
    """매니페스트가 있는 주문번호 -> {folder, got, lost, failed}."""
    found = {}
    try:
        names = os.listdir(projects_dir)
    except OSError:
        return found
    for n in sorted(names):
        mp = os.path.join(projects_dir, n, "_order.json")
        if not os.path.isfile(mp):
            continue
        try:
            with open(mp, "r", encoding="utf-8") as f:
                doc = json.load(f)
        except (OSError, ValueError):
            continue
        nm = (doc.get("order") or {}).get("name")
        if not nm:
            continue
        photos = doc.get("photos") or []
        found[nm] = {
            "folder": os.path.join(projects_dir, n),
            "got": sum(1 for r in photos if r.get("file")),
            "lost": sum(1 for r in photos if photo_state(r) == "gone"),
            "failed": sum(1 for r in photos if photo_state(r) == "failed"),
        }
    return found


# 01_original 에 들어오는 사진. 인테이크가 매직바이트로 판정해 저장하는 포맷 + 수동으로
# 넣는 PSD/TIF. 확장자 목록이라 완벽하진 않지만, 세는 대상이 "사진 몇 장 들어왔나" 라
# 목록에 없는 포맷이 하나 섞여도 진행 표시가 하나 어긋날 뿐이다.
PHOTO_EXTS = ("jpg", "jpeg", "png", "heic", "heif", "avif", "tif", "tiff",
              "webp", "gif", "psd", "psb")


def _listdir(path):
    try:
        return [n for n in os.listdir(path) if not n.startswith(".")]
    except OSError:
        return []


def cutout_pairs(project_dir):
    """02_cutout 의 _clean.psd + _sil.png 페어 base 집합.

    페어 = 같은 base 의 _clean.psd 와 _sil.png 가 **둘 다** 있는 것. 한쪽만 있으면
    Phase B 가 그 디자인을 못 쓰므로 페어로 세지 않는다.
    양쪽 다 같은 listdir 결과라 macOS NFD 정규화가 서로 어긋날 일이 없다.
    """
    cleans, sils = set(), set()
    for n in _listdir(os.path.join(project_dir, "02_cutout")):
        low = n.lower()
        if low.endswith("_clean.psd"):
            cleans.add(n[:-len("_clean.psd")])
        elif low.endswith("_sil.png"):
            sils.add(n[:-len("_sil.png")])
    return cleans & sils


def project_progress(project_dir):
    """폴더만 보고 파이프라인 진행을 읽는다 -> {originals, pairs, sheets}.

    상태 저장소를 따로 두지 않는다. 각 Phase 는 이미 산출물을 정해진 폴더에 남기므로
    그것이 곧 진행 기록이고, 손으로 갱신할 일이 없어 실제와 어긋날 수가 없다.

      originals  01_original 사진 수                       (Phase -1 인테이크 산출)
      pairs      02_cutout 의 _clean.psd + _sil.png 페어 수  (Phase A 누끼 산출)
      sheets     03_output 의 .ai 시트 수                    (Phase B 산출)

    인쇄·발송(Phase C)은 디스크에 흔적이 남지 않는다. 추측해서 채우지 않는다.
    """
    originals = [n for n in _listdir(os.path.join(project_dir, "01_original"))
                 if n.rsplit(".", 1)[-1].lower() in PHOTO_EXTS]

    sheets = [n for n in _listdir(os.path.join(project_dir, "03_output"))
              if n.lower().endswith(".ai")]

    return {"originals": len(originals), "pairs": len(cutout_pairs(project_dir)),
            "sheets": len(sheets)}


def progress_label(prog):
    """project_progress -> 한 줄 표기. 사진이 하나도 없으면 셀 것이 없다."""
    if not prog["originals"]:
        return "—"
    return "누끼 %d/%d · 시트 %s" % (
        prog["pairs"], prog["originals"], prog["sheets"] if prog["sheets"] else "—")


def address_oneline(ship):
    """배송지 -> 한 줄. 라벨 붙일 때 눈으로 대조하는 용도."""
    if not ship:
        return "-"
    parts = [ship.get("address1"), ship.get("address2"), ship.get("city"),
             ship.get("provinceCode") or ship.get("province"), ship.get("zip"),
             ship.get("countryCodeV2") or ship.get("country")]
    return ", ".join(p for p in parts if p)


def address_lines(ship):
    """배송지 -> 라벨에 찍을 여러 줄. 주소가 없으면 None.

    Canada Post 권고에 맞춘다: 우편번호·주(province)는 대문자, **캐나다 국내 우편에는
    국가명 줄을 넣지 않는다** (넣으면 국제 우편으로 오분류될 수 있다).
    이름/거리는 원래 대소문자를 지킨다 — 전부 대문자로 쓰는 건 OCR 용 관행이라
    수제 브랜드 라벨에는 과하다.
    """
    if not ship:
        return None
    lines = []
    name = (ship.get("name") or "").strip()
    company = (ship.get("company") or "").strip()
    if name:
        lines.append(name)
    if company and company != name:
        lines.append(company)
    for k in ("address1", "address2"):
        v = (ship.get(k) or "").strip()
        if v:
            lines.append(v)
    city = (ship.get("city") or "").strip()
    prov = (ship.get("provinceCode") or ship.get("province") or "").strip().upper()
    zipc = (ship.get("zip") or "").strip().upper()
    tail = " ".join(p for p in (city, prov) if p)
    if zipc:
        tail = (tail + "  " + zipc).strip()
    if tail:
        lines.append(tail)
    cc = (ship.get("countryCodeV2") or "").strip().upper()
    if cc and cc != "CA":
        lines.append((ship.get("country") or cc).strip())
    return lines or None


def collect_labels(projects_dir, only=None):
    """매니페스트들 -> 라벨 목록. 네트워크 불필요.

    `only` 가 주어지면 그 주문번호만 (대소문자·`#` 무시). 순서는 주어진 순서를 지킨다
    — 어느 칸에 누가 찍히는지가 인쇄 순서로 정해지므로, 폴더 정렬 순서로 바꾸면
    사용자가 의도한 배치와 어긋난다.
    """
    wanted = None
    if only:
        wanted = [s.strip().lstrip("#").upper() for s in only if s.strip()]
    found = {}
    try:
        names = sorted(os.listdir(projects_dir))
    except OSError:
        raise SystemExit("projects 폴더를 못 찾았다: %s" % projects_dir)
    order_seen = []
    for n in names:
        path = os.path.join(projects_dir, n, "_order.json")
        if not os.path.isfile(path):
            continue
        try:
            with open(path, "r", encoding="utf-8") as f:
                doc = json.load(f)
        except (OSError, ValueError) as e:
            print("  ⚠ %s — 읽기 실패: %s" % (n, e))
            continue
        num = ((doc.get("order") or {}).get("name") or "").lstrip("#")
        rec = {
            "folder": n,
            "order": num,
            "lines": address_lines(doc.get("shipping")),
            "has_street": bool((doc.get("shipping") or {}).get("address1")),
        }
        found[num.upper()] = rec
        order_seen.append(rec)
    if wanted is None:
        return order_seen, []
    picked, missing = [], []
    for w in wanted:
        if w in found:
            picked.append(found[w])
        else:
            missing.append(w)
    return picked, missing


def write_labels(projects_dir, out_path, only=None):
    """라벨 텍스트 파일 생성. `Everstory_address_labels.jsx` 가 이걸 읽는다.

    형식: 빈 줄로 구분된 블록 하나 = 라벨 하나. `#` 줄은 주석.
    **개인정보다** — 기본 출력 경로가 .gitignore 된 projects/ 안인 이유.
    """
    recs, missing = collect_labels(projects_dir, only)
    for m in missing:
        print("  ⚠ %s — 매니페스트가 없다 (인테이크 먼저)" % m)
    ready, blocked = [], []
    for r in recs:
        if r["lines"] and r["has_street"]:
            ready.append(r)
        else:
            blocked.append(r)

    out = ["# Everstory 주소 라벨 — 빈 줄로 구분된 블록 하나가 라벨 한 장.",
           "# Everstory_address_labels.jsx 의 '인쇄' 모드에서 이 파일을 고른다.",
           "# 개인정보 — 저장소에 커밋되지 않는다.",
           ""]
    for r in ready:
        out.append("# " + (r["order"] or r["folder"]))
        out.extend(r["lines"])
        out.append("")
    with open(out_path, "w", encoding="utf-8") as f:
        f.write("\n".join(out))

    print("")
    for r in ready:
        print("  %-12s %s" % (r["order"] or r["folder"], " / ".join(r["lines"])))
    for r in blocked:
        why = "배송지 없음 — 다시 인테이크해야 들어온다"
        if r["lines"] and not r["has_street"]:
            why = "거리 주소(address1)가 비어 있다 — Shopify 주문을 확인할 것"
        print("  %-12s ⚠ %s" % (r["order"] or r["folder"], why))
    print("")
    print("라벨 %d건 -> %s" % (len(ready), out_path))
    if blocked:
        print("제외 %d건 (위 ⚠ 참조)." % len(blocked))
    if ready:
        print("")
        print("다음: Illustrator 에서 Everstory_address_labels.jsx 실행 (보드의 '주소 라벨'")
        print("      버튼이면 자동). 템플릿 인쇄 모드에 이 파일이 채워진 채 뜬다 ->")
        print("      만들기 -> 인쇄(100%) -> Summa OPOS 컷.")
    # 주문 보드(webui.py)가 "만들 라벨이 있어야 Illustrator 를 띄운다" 판단에 쓴다.
    return len(ready)


def backfill_jobs(projects_dir):
    """기존 `_order.json` 에 job 블록을 채워 넣는다. **토큰·네트워크 불필요.**

    job 은 매니페스트 안의 line_items/options/photos 만으로 계산되므로, 이미 받아둔
    주문도 Shopify 를 다시 부르지 않고 잡티켓을 갖게 된다. 배송지(shipping)는 매니페스트에
    없던 값이라 여기서 못 채운다 — 그건 해당 주문을 다시 인테이크해야 들어온다.
    """
    try:
        names = sorted(os.listdir(projects_dir))
    except OSError:
        raise SystemExit("projects 폴더를 못 찾았다: %s" % projects_dir)
    done = 0
    for n in names:
        path = os.path.join(projects_dir, n, "_order.json")
        if not os.path.isfile(path):
            continue
        try:
            with open(path, "r", encoding="utf-8") as f:
                doc = json.load(f)
        except (OSError, ValueError) as e:
            print("  ⚠ %s — 읽기 실패: %s" % (n, e))
            continue
        doc["job"] = build_job(doc)
        with open(path, "w", encoding="utf-8") as f:
            json.dump(doc, f, ensure_ascii=False, indent=2)
        done += 1
        print("  %-34s %s" % (n, job_label(doc["job"])))
        if not doc.get("shipping"):
            print("  %-34s (배송지 없음 — 다시 인테이크해야 들어온다)" % "")
    print("")
    print("job 블록 %d건 갱신." % done)


# ---------------------------------------------------------------- 주문 처리


def process_order(order, args, projects_dir):
    order_name = order.get("name") or "UNKNOWN"
    customer = customer_label(order)
    photos, options, unknown = parse_photos(order)

    folder_name = safe_component(
        args.folder or ("%s %s" % (customer, order_name.lstrip("#")))
    )
    project_dir = os.path.join(projects_dir, folder_name)
    original_dir = os.path.join(project_dir, "01_original")

    print("주문      : %s  (%s)" % (order_name, order.get("createdAt") or "?"))
    print("고객      : %s  <%s>" % (customer, order.get("email") or "-"))
    print("폴더      : %s" % project_dir)
    print("사진      : %d 장" % len(photos))
    if unknown:
        print("⚠ 버킷 미매핑 키: %s  -> 버킷 없이 받는다" % ", ".join(unknown))
    if not photos:
        print("⚠ 사진 속성이 없다 — 건너뜀")
        return None
    print("")

    for opt in options:
        print("  옵션  %-28s = %s" % (opt["key"], opt["value"]))
    if options:
        print("")

    if not args.dry_run:
        os.makedirs(original_dir, exist_ok=True)
        for sub in ("02_cutout", "03_output"):
            os.makedirs(os.path.join(project_dir, sub), exist_ok=True)

    prior_manifest = {} if args.dry_run else prior_records(project_dir)
    records = []
    total_bytes = 0
    warnings = []

    for p in photos:
        url = p["url"]
        prior = None if args.dry_run else existing_by_seq(original_dir, p["seq"])
        if prior and not args.force:
            name = os.path.basename(prior)
            size = os.path.getsize(prior)
            digest = sha256_of(prior)
            total_bytes += size
            print("  %02d  %-4s  건너뜀 (이미 있음)  %s" % (p["seq"], p.get("token") or "-", name))
            was = (prior_manifest.get(p["seq"]) or {}).get("downloaded_at") or mtime_iso(prior)
            records.append(
                dict(p, file=name, bytes=size, sha256=digest, format=os.path.splitext(name)[1].lstrip("."),
                     downloaded_at=was, skipped=True)
            )
            continue

        if args.dry_run:
            try:
                hdrs, status = head(url)
            except Exception as e:  # noqa: BLE001
                warnings.append("%02d  HEAD 실패: %s  (%s)" % (p["seq"], e, url))
                print("  %02d  %-4s  ✗ HEAD 실패: %s" % (p["seq"], p.get("token") or "-", e))
                continue
            size = int(hdrs.get("Content-Length") or 0)
            ctype = (hdrs.get("Content-Type") or "?").split(";")[0]
            ext = {"image/jpeg": "jpg", "image/png": "png", "image/heic": "heic",
                   "image/webp": "webp", "image/gif": "gif"}.get(ctype, "bin")
            expiry = ""
            m = re.search(r'expiry-date="([^"]+)"', hdrs.get("x-amz-expiration", "") or "")
            if m:
                expiry = "  만료 %s" % m.group(1)[:16]
            total_bytes += size
            print("  %02d  %-4s  %-42s %7.1fMB  %s%s"
                  % (p["seq"], p.get("token") or "-", target_filename(p, ext), size / 1e6, ctype, expiry))
            records.append(dict(p, file=target_filename(p, ext), bytes=size, format=ext))
            continue

        try:
            blob, hdrs = download(url)
        except Exception as e:  # noqa: BLE001
            warnings.append("%02d  다운로드 실패: %s  (%s)" % (p["seq"], e, url))
            print("  %02d  %-4s  ✗ 실패: %s" % (p["seq"], p.get("token") or "-", e))
            # 못 받았어도 매니페스트에 남긴다 — "이 URL 에 사진이 있었고 받기 전에 사라졌다"는
            # 사실 자체가 기록 가치가 있고, 안 남기면 이 주문이 영원히 "미아카이브" 로 뜬다.
            # 사라진 것(403·404·410)과 잠깐 못 받은 것(타임아웃·와이파이)은 따로 적는다 — 뒤쪽은 다시 받으면 된다.
            # (unavailable 은 "파일 없음" 표시로 그대로 둔다 — doctor 가 file 과 짝으로 본다. failed 가 붙으면 다시 받을 것.)
            records.append(dict(p, file=None, bytes=0, sha256=None, format=None,
                                downloaded_at=None, skipped=False,
                                unavailable=True, failed=not download_gone(e), error=str(e)))
            continue

        fmt = sniff_format(blob[:32])
        url_ext = os.path.splitext(urllib.parse.urlsplit(url).path)[1].lstrip(".").lower()
        if fmt is None:
            fmt = url_ext or "bin"
            warnings.append("%02d  포맷 판정 실패 — URL 확장자 사용(%s)" % (p["seq"], fmt))
        elif fmt == "heic":
            warnings.append("%02d  HEIC 파일 — 포토샵에서 열리는지 확인할 것" % p["seq"])
        elif url_ext in ("jpeg", "jpg") and fmt != "jpg":
            warnings.append("%02d  확장자(%s) != 실제(%s) — 실제 포맷으로 저장" % (p["seq"], url_ext, fmt))

        name = target_filename(p, fmt)
        dest = os.path.join(original_dir, name)
        if prior and os.path.basename(prior) != name:
            os.remove(prior)
        with open(dest, "wb") as f:
            f.write(blob)
        digest = hashlib.sha256(blob).hexdigest()
        total_bytes += len(blob)
        print("  %02d  %-4s  %-42s %7.1fMB  %s" % (p["seq"], p.get("token") or "-", name, len(blob) / 1e6, fmt))
        records.append(
            dict(p, file=name, bytes=len(blob), sha256=digest, format=fmt,
                 downloaded_at=utcnow(), skipped=False)
        )

    print("")
    print("합계 %d 장 / %.1f MB" % (len(records), total_bytes / 1e6))

    if warnings:
        print("")
        for w in warnings:
            print("  ⚠ %s" % w)

    if args.dry_run:
        print("")
        print("(dry-run — 아무것도 쓰지 않았다)")
        return True

    manifest = {
        "generated_at": utcnow(),
        "generator": "scripts/order_intake/intake.py",
        "source": "shopify-admin-graphql",
        "order": {
            "name": order_name,
            "id": order.get("id"),
            "created_at": order.get("createdAt"),
            "customer": customer,
            "email": order.get("email"),
        },
        "line_items": [
            {"index": i, "title": li.get("title"), "sku": li.get("sku"),
             "quantity": li.get("quantity")}
            for i, li in enumerate(line_item_nodes(order))
        ],
        "options": options,
        "photos": records,
        "warnings": warnings,
    }
    # 배송지 — 개인정보. `_order.json` 은 .gitignore 에 명시돼 있다.
    manifest["shipping"] = shipping_block(order)
    # 제작 잡티켓 — SKU 해석·선물 노트를 여기서 한 번만 만든다. 읽는 쪽은 그대로 쓴다.
    manifest["job"] = build_job(manifest)

    manifest_path = os.path.join(project_dir, "_order.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
    print("")
    print("제작      : %s" % job_label(manifest["job"]))
    ship = manifest["shipping"]
    if ship:
        # 받는 사람이 주문자와 다르면 **선물이다.** 포장·동봉물이 달라지므로 눈에 띄게 알린다.
        gift = " ⚠ 주문자와 다름 (선물)" if (ship.get("name") or "") != customer else ""
        print("받는 사람 : %s%s" % (ship.get("name") or "?", gift))
        print("배송지    : %s" % address_oneline(ship))
    print("매니페스트: %s" % manifest_path)
    return True


# ---------------------------------------------------------------- 메인


def main():
    ap = argparse.ArgumentParser(
        description="Shopify 주문 사진 인테이크",
        epilog="인증: Dev Dashboard 앱의 Client ID/Secret 을 키체인 '%s' / '%s' 에. "
               "필요 스코프: %s" % (KEYCHAIN_CLIENT_ID, KEYCHAIN_CLIENT_SECRET, REQUIRED_SCOPES),
    )
    src = ap.add_mutually_exclusive_group(required=True)
    src.add_argument("--order", metavar="NAME", help="주문번호로 Admin API 에서 가져온다 (예: EVS-1008)")
    src.add_argument("--order-json", metavar="PATH", help="주문 JSON 파일에서 읽는다 (토큰 불필요)")
    src.add_argument("--list", nargs="?", type=int, const=20, metavar="N",
                     help="최근 N건(기본 20)의 아카이브 여부만 표시. 다운로드 안 함")
    src.add_argument("--all-new", action="store_true",
                     help="매니페스트가 없는 주문을 전부 인테이크")
    src.add_argument("--check", action="store_true",
                     help="토큰·도메인·API 버전이 통하는지만 확인. 주문 조회 안 함")
    src.add_argument("--backfill-job", action="store_true",
                     help="기존 _order.json 에 job 블록을 채운다 (토큰·네트워크 불필요)")
    src.add_argument("--labels", nargs="?", const="", metavar="ORDERS",
                     help="배송지를 주소 라벨 텍스트로 뽑는다. 주문번호를 쉼표로 나열하면 "
                          "그 순서대로, 생략하면 전부 (토큰·네트워크 불필요)")

    ap.add_argument(
        "--projects-dir",
        default=os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "projects"),
        help="projects/ 경로",
    )
    ap.add_argument("--folder", help="프로젝트 폴더명 직접 지정 (단건에서만. 기본: '{고객명} {주문번호}')")
    ap.add_argument("--dry-run", action="store_true", help="다운로드 없이 계획만 출력 (HEAD 만 호출)")
    ap.add_argument("--force", action="store_true", help="이미 받은 파일도 다시 받는다")
    ap.add_argument("--shop", default=os.environ.get("SHOPIFY_SHOP", DEFAULT_SHOP),
                    help="myshopify 도메인 (기본 %s)" % DEFAULT_SHOP)
    ap.add_argument("--api-version", default=os.environ.get("SHOPIFY_API_VERSION", DEFAULT_API_VERSION),
                    help="Admin API 버전 (기본 %s)" % DEFAULT_API_VERSION)
    ap.add_argument("--scan", type=int, default=50, metavar="N",
                    help="--all-new 이 훑을 최근 주문 수 (기본 50)")
    ap.add_argument("--labels-out", metavar="PATH",
                    help="--labels 출력 경로 (기본 projects/_labels.txt — 개인정보라 "
                         ".gitignore 안쪽)")
    args = ap.parse_args()

    if args.folder and args.all_new:
        raise SystemExit("--folder 는 단건에서만 쓴다 (--all-new 와 같이 못 씀).")

    if args.check:
        run_check(args)
        return

    projects_dir = os.path.abspath(args.projects_dir)

    # --- 기존 매니페스트에 job 채우기 (오프라인) ---
    if args.backfill_job:
        backfill_jobs(projects_dir)
        return

    # --- 주소 라벨 텍스트 뽑기 (오프라인) ---
    if args.labels is not None:
        only = [s for s in args.labels.split(",")] if args.labels else None
        out_path = args.labels_out or os.path.join(projects_dir, "_labels.txt")
        write_labels(projects_dir, out_path, only)
        return

    # --- 목록만 보기 ---
    if args.list is not None:
        orders = fetch_orders(args, None, args.list)
        done = archived_orders(projects_dir)
        print("")
        print("%-10s %-18s %-17s %4s  %-13s %-20s %s"
              % ("주문", "고객", "날짜", "사진", "아카이브", "진행", "폴더"))
        missing = 0
        lost_total = 0
        for o in orders:
            photos, _, _ = parse_photos(o)
            nm = o.get("name") or "?"
            rec = done.get(nm)
            if rec is None:
                mark = "❌ 미아카이브"
                missing += 1
            elif rec.get("failed"):
                # 잠깐 못 받은 사진 (타임아웃 등) — 다시 받으면 된다. 그대로 두면 90일 뒤 진짜 유실.
                missing += 1
                mark = "❌ %d장 못 받음" % rec["failed"]
            elif rec["lost"]:
                # CDN 만료로 사라진 사진. 재시도해도 못 받는다 — 미아카이브와 구분해야
                # 진짜 놓친 주문이 잡음에 묻히지 않는다.
                lost_total += rec["lost"]
                mark = "⚠ %d장 유실" % rec["lost"]
            else:
                mark = "✅ 받음"
            # 진행은 매니페스트가 아니라 폴더에서 읽는다 — 인테이크 이후 단계(누끼·시트)는
            # 이 스크립트가 만드는 것이 아니라서 매니페스트에 기록이 없다.
            prog = progress_label(project_progress(rec["folder"])) if rec else "—"
            print("%-10s %-18s %-17s %4d  %-13s %-20s %s"
                  % (nm, customer_label(o), (o.get("createdAt") or "")[:16], len(photos),
                     mark, prog, os.path.basename(rec["folder"]) if rec else ""))
        print("")
        print("최근 %d건 중 미아카이브 %d건%s"
              % (len(orders), missing, "  ->  --all-new 로 한 번에 처리" if missing else ""))
        if lost_total:
            print("유실 %d장 — CDN 만료. 재시도 불가, 매니페스트에 기록만 남아 있다." % lost_total)
        print("(60일보다 오래된 주문은 %s 스코프가 있어야 보인다 — --check 로 확인)" % SCOPE_ALL_ORDERS)
        return

    # --- 단건: API ---
    if args.order:
        want = args.order.lstrip("#")
        orders = fetch_orders(args, "name:%s" % want, 10)
        exact = [o for o in orders if (o.get("name") or "").lstrip("#") == want]
        if not exact:
            found = ", ".join(o.get("name") or "?" for o in orders) or "없음"
            raise SystemExit("주문 '%s' 를 못 찾았다. 검색 결과: %s" % (args.order, found))
        print("")
        return None if process_order(exact[0], args, projects_dir) else 1

    # --- 미아카이브 일괄 ---
    if args.all_new:
        orders = fetch_orders(args, None, args.scan)
        done = archived_orders(projects_dir)
        # 아직 안 받은 주문 + 잠깐 못 받은 사진이 남은 주문 (받은 사진은 건너뛴다)
        todo = [o for o in orders if (o.get("name") or "") not in done or done[o.get("name") or ""].get("failed")]
        print("")
        print("최근 %d건 중 미아카이브 %d건" % (len(orders), len(todo)))
        print("(60일보다 오래된 주문은 %s 스코프가 있어야 보인다 — --check 로 확인)" % SCOPE_ALL_ORDERS)
        if not todo:
            return
        ok = 0
        for o in todo:
            print("")
            print("════════ %s ════════" % (o.get("name") or "?"))
            if process_order(o, args, projects_dir):
                ok += 1
        print("")
        print("완료 %d/%d 건" % (ok, len(todo)))
        return None if ok == len(todo) else 1

    # --- 단건: JSON 파일 ---
    return None if process_order(load_order(args.order_json), args, projects_dir) else 1


if __name__ == "__main__":
    sys.exit(main())
