#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""job 블록 백필 + 배송지 처리 검증. 네트워크 없음.

`build_job` 자체의 해석 규칙은 `tests/ordertest.js` 가 **일러스트 쪽 폴백 해석기와 교차
검증**한다 (두 벌이 갈라지면 틀린 재질로 인쇄되므로). 여기서는 파일을 실제로 오가는
부분 — 백필 왕복, 배송지 추출, 라벨 표기 — 를 본다.

  python3 job_test.py
"""

import importlib.util
import io
import json
import os
import shutil
import sys
import tempfile
from types import SimpleNamespace
from unittest.mock import patch

HERE = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location("intake", os.path.join(HERE, "intake.py"))
intake = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(intake)

OK = []


def chk(name, cond, extra=""):
    OK.append(bool(cond))
    print(("✅" if cond else "❌") + " " + name + ("   " + str(extra) if extra else ""))


def write_manifest(root, folder, doc):
    d = os.path.join(root, folder)
    os.makedirs(d)
    with io.open(os.path.join(d, "_order.json"), "w", encoding="utf-8") as f:
        f.write(json.dumps(doc, ensure_ascii=False, indent=2))
    return os.path.join(d, "_order.json")


def read_json(path):
    with io.open(path, encoding="utf-8") as f:
        return json.load(f)


root = tempfile.mkdtemp(prefix="everstory_job_")
try:
    print("\n══ 배송지 추출 ══")
    addr = {"name": "Neuri Park", "firstName": "Neuri", "lastName": "Park", "company": None,
            "address1": "53 Angus Dr", "address2": None, "city": "North York",
            "province": "Ontario", "provinceCode": "ON", "zip": "M2J 2W9",
            "country": "Canada", "countryCodeV2": "CA", "phone": None}
    ship = intake.shipping_block({"shippingAddress": addr})
    chk("이름·주소·우편번호가 담긴다",
        ship["name"] == "Neuri Park" and ship["zip"] == "M2J 2W9" and ship["address1"] == "53 Angus Dr")
    chk("firstName/lastName 는 안 담는다 (name 으로 충분)",
        "firstName" not in ship and "lastName" not in ship, sorted(ship))
    chk("배송지 없는 주문은 None", intake.shipping_block({}) is None)
    chk("주소 한 줄 (빈 칸은 건너뜀)",
        intake.address_oneline(ship) == "53 Angus Dr, North York, ON, M2J 2W9, CA",
        intake.address_oneline(ship))
    chk("배송지 None 이면 '-'", intake.address_oneline(None) == "-")

    print("\n══ backfill_jobs — 기존 매니페스트에 job 채우기 (오프라인) ══")
    p1 = write_manifest(root, "Naekyung Seong EVS-1007", {
        "generated_at": "2026-08-22T00:00:00Z",
        "order": {"name": "EVS-1007", "customer": "Naekyung Seong", "email": "a@b.c"},
        "line_items": [{"index": 0, "title": "Package Full",
                        "sku": "EVS-PACKAGE-FULL-WM", "quantity": 1}],
        "options": [], "photos": [{"seq": 1, "file": "01_BIG_x.jpg"}], "warnings": [],
    })
    p2 = write_manifest(root, "Changsoo Cho 1003", {
        "order": {"name": "#1003", "customer": "Changsoo Cho"},
        "line_items": [{"index": 0, "title": "Face Sticker", "sku": None, "quantity": 1}],
        "options": [{"line_item": 0, "key": "_Name", "value": "하린"},
                    {"line_item": 0, "key": "_Photos to include (19mm)", "value": "2 photos"}],
        "photos": [{"seq": 1, "file": "01_a.jpg"}, {"seq": 2, "unavailable": True}],
        "warnings": [],
    })
    os.makedirs(os.path.join(root, "빈폴더"))          # _order.json 없음 — 건너뛰어야 한다
    write_manifest(root, "깨진주문", {"order": {"name": "EVS-9999", "customer": "Broken"}})

    intake.backfill_jobs(root)

    j1 = read_json(p1)["job"]
    chk("Package Full → package 2시트 · White Matte",
        (j1["mode"], j1["sheets"], j1["material"]) == ("package", 2, "White Matte"), j1)
    chk("사진 수는 실제 받은 것만 셈", j1["photos"] == 1, j1["photos"])
    chk("name_style 키는 늘 있다 (옵션이 없으면 빈 값)", j1.get("name_style") == "", j1.get("name_style"))

    j2 = read_json(p2)["job"]
    chk("레거시: 옵션 라벨에서 19mm", (j2["mode"], j2["size_mm"]) == ("single", 19.05), j2)
    chk("레거시: `_Name` 도 스티커 이름", j2["sticker_name"] == "하린", j2["sticker_name"])
    chk("레거시: 재질은 못 읽고 경고", j2["material"] is None and len(j2["notes"]) == 1, j2["notes"])
    chk("유실 사진은 안 셈", j2["photos"] == 1, j2["photos"])
    chk("주문번호 # 제거", j2["order"] == "1003", j2["order"])

    j3 = read_json(os.path.join(root, "깨진주문", "_order.json"))["job"]
    chk("line_items 없는 매니페스트도 안 터짐", j3["mode"] is None and len(j3["notes"]) == 2, j3["notes"])

    print("\n══ 백필은 나머지를 안 건드린다 ══")
    doc1 = read_json(p1)
    chk("photos / options / order 보존",
        doc1["photos"] == [{"seq": 1, "file": "01_BIG_x.jpg"}] and doc1["order"]["email"] == "a@b.c")
    chk("generated_at 보존 (다시 받은 것처럼 보이면 안 됨)",
        doc1["generated_at"] == "2026-08-22T00:00:00Z", doc1.get("generated_at"))
    chk("배송지는 백필로 못 채운다 (매니페스트에 없던 값)", "shipping" not in doc1)

    before = read_json(p1)["job"]
    intake.backfill_jobs(root)
    chk("두 번 돌려도 같은 결과 (멱등)", read_json(p1)["job"] == before)

    print("\n══ job_label — 콘솔 한 줄 ══")
    chk("Package", "Package 2시트" in intake.job_label(j1), intake.job_label(j1))
    chk("경고가 있으면 뒤에 붙는다", "⚠" in intake.job_label(j2), intake.job_label(j2))

    # ── 용도 팩 (Planner / Phone & Bottle / Laptop / Full Set) ──────────────
    # 팩은 버킷을 주문에서 안 받는다 — 사진 상한만 variant 로 갈리고, 인치 배정은
    # 인테이크 뒤 운영자가 한다. 그래서 여기서 고정하는 건 두 가지다:
    #   ① 새 SKU 를 읽어 pack/사진수/시트수가 나온다
    #   ② 업로드 필드 이름이 뭐든 사진으로 인식되고 unknown 경고가 안 뜬다
    print("\n══ 용도 팩 SKU ══")
    for sku, want in [
        ("EVS-FULL-8-WM", ("pack", 2, "FULL", 8)),
        ("EVS-FULL-4-TR", ("pack", 1, "FULL", 4)),
        ("EVS-PLAN-1-GD", ("pack", 1, "PLAN", 1)),
        ("EVS-PHONE-4-SV", ("pack", 1, "PHONE", 4)),
        ("EVS-LAPTOP-8-WM", ("pack", 2, "LAPTOP", 8)),
        ("EVS-NAME-5-WM", ("pack", 1, "NAME", 5)),      # Name & Photo Sticker Sheet (2026-09-19 확정 상품)
        ("EVS-NAME-5-TR", ("pack", 1, "NAME", 5)),
        ("evs-name-5-gd", ("pack", 1, "NAME", 5)),      # 대소문자 무시
    ]:
        j = intake.build_job({"order": {"name": "EVS-1010", "customer": "T"},
                              "line_items": [{"index": 0, "title": "P", "sku": sku, "quantity": 1}],
                              "options": [], "photos": []})
        got = (j["mode"], j["sheets"], j["pack"], j["photos_ordered"])
        chk("SKU %s" % sku, got == want, "%s / %s" % (got, intake.job_label(j)))

    print("\n══ 이름 스타일 옵션 (Name style → job.name_style) ══")
    def job_with(options):
        return intake.build_job({"order": {"name": "EVS-1011", "customer": "T"},
                                 "line_items": [{"index": 0, "title": "Name & Photo Sticker Sheet",
                                                 "sku": "EVS-NAME-5-WM", "quantity": 1}],
                                 "options": options,
                                 "photos": [{"file": "%02d_fixture.jpg" % n} for n in range(1, 6)]})
    jb = job_with([{"line_item": 0, "key": "Name", "value": "Mochi"},
                   {"line_item": 0, "key": "Name style", "value": "Bubble"}])
    chk("Name · Name style → sticker_name · name_style", (jb["sticker_name"], jb["name_style"]) == ("Mochi", "bubble"), jb)
    chk("라벨: 이름 뒤에 스타일, 팩 이름·사진 수·시트",
        "이름 'Mochi' · 버블" in intake.job_label(jb) and "Name & Photo 팩 · 사진 5장 · 1시트" in intake.job_label(jb),
        intake.job_label(jb))
    jr = job_with([{"line_item": 0, "key": "_Name style-1", "value": " retro "}])
    chk("접두 `_` · 접미 `-N` · 공백 · 대소문자는 무시", jr["name_style"] == "retro" and jr["sticker_name"] == "", jr)
    chk("한글 값도 읽는다", job_with([{"line_item": 0, "key": "Name style", "value": "버블"}])["name_style"] == "bubble")
    ju = job_with([{"line_item": 0, "key": "Name", "value": "Mochi"}, {"line_item": 0, "key": "Name style", "value": "Gothic"}])
    chk("모르는 값은 비우고 notes 에 남긴다 (라벨에는 안 붙음)",
        ju["name_style"] == "" and any("이름 스타일" in n for n in ju["notes"]) and "이름 'Mochi'   ⚠" in intake.job_label(ju),
        intake.job_label(ju))
    jn = job_with([{"line_item": 0, "key": "Name", "value": "Mochi"}])
    chk("NAME 스타일 옵션이 없으면 빈 값 · 확인 노트",
        jn["name_style"] == "" and jn["notes"] == ["이름 스타일 없음 — 보드에서 고를 것"], jn["notes"])
    je = job_with([{"line_item": 0, "key": "Name", "value": "  "}, {"line_item": 0, "key": "Name", "value": "Mochi"}])
    chk("빈 Name 은 건너뛰고 다음 Name 을 쓴다", je["sticker_name"] == "Mochi", je["sticker_name"])

    print("\n══ NAME 계약 확인 — 값은 보존하고 노트만 ══")
    def contract_manifest(name="MIA", style="Retro", n=5, sku="EVS-NAME-5-WM"):
        return {
            "order": {"name": "EVS-FIXTURE", "customer": "Fixture Buyer"},
            "line_items": [{"index": 0, "title": "Fixture Product", "sku": sku, "quantity": 1}],
            "options": [{"line_item": 0, "key": "Name", "value": name},
                        {"line_item": 0, "key": "Name style", "value": style}],
            "photos": [{"seq": i, "file": "%02d_fixture.jpg" % i, "bucket": None}
                       for i in range(1, n + 1)],
        }

    def has_note(job, text):
        return any(text in note for note in job["notes"])

    multi = contract_manifest()
    multi["line_items"].append({"index": 1, "title": "Fixture Product", "sku": "EVS-NAME-5-WM", "quantity": 1})
    multi["options"].extend([{"line_item": 1, "key": "Name", "value": "LEO"},
                             {"line_item": 1, "key": "Name style", "value": "Bubble"}])
    before_multi = json.dumps(multi, sort_keys=True)
    jm = intake.build_job(multi)
    chk("다른 이름이면 두 이름을 노트에 표시", has_note(jm, "이름: line item 마다 다름 (MIA / LEO)"), jm["notes"])
    chk("다른 스타일이면 두 스타일을 노트에 표시", has_note(jm, "이름 스타일: line item 마다 다름 (레트로 / 버블)"), jm["notes"])
    chk("노트를 추가해도 첫 이름·스타일·수량 보존",
        (jm["sticker_name"], jm["name_style"], jm["quantity"]) == ("MIA", "retro", 2))
    chk("원 매니페스트 불변", json.dumps(multi, sort_keys=True) == before_multi)
    multi["options"][-2]["value"] = " MIA "
    multi["options"][-1]["value"] = " 레트로 "
    same_values = intake.build_job(multi)
    chk("같은 이름은 공백을 빼고 비교", not has_note(same_values, "이름: line item 마다 다름"), same_values["notes"])
    chk("같은 스타일의 영문·한글은 충돌 아님", not has_note(same_values, "이름 스타일: line item 마다 다름"), same_values["notes"])

    print("\n══ 장(line item)마다 잡티켓 — job_units (2026-12-03) ══")
    um = contract_manifest(sku="EVS-NAME-5-TR")
    for i, ph in enumerate(um["photos"]):
        ph["line_item"] = 0 if i < 3 else 1
    um["line_items"].append({"index": 1, "title": "Second Sheet", "sku": "EVS-NAME-5-SV", "quantity": 2})
    um["options"].extend([{"line_item": 1, "key": "Name", "value": "LEO"},
                          {"line_item": 1, "key": "Name style", "value": "Bubble"},
                          {"line_item": 1, "key": "special_instruction", "value": "  keep the hat  "},
                          {"line_item": 1, "key": "Extra sheets", "value": ""},
                          {"line_item": 0, "key": "Special instructions", "value": "no parents"}])
    before_um = json.dumps(um, sort_keys=True)
    whole = intake.build_job(um)
    ju = intake.job_units(um)
    chk("장마다 재질·이름·스타일·수량 (주문 전체 job 은 재질을 못 좁힌다)",
        len(ju) == 2 and not whole["material"] and
        [(j["line_item"], j["material"], j["sticker_name"], j["name_style"], j["quantity"], j["sku"], j["title"]) for j in ju] ==
        [(0, "Translucent", "MIA", "retro", 1, "EVS-NAME-5-TR", "Fixture Product"),
         (1, "Silver", "LEO", "bubble", 2, "EVS-NAME-5-SV", "Second Sheet")],
        [(j["line_item"], j["material"], j["sticker_name"], j["name_style"], j["quantity"]) for j in ju])
    chk("장마다 그 장의 사진만 · 받은 파일 이름",
        [(j["photos"], j["files"]) for j in ju] ==
        [(3, ["01_fixture.jpg", "02_fixture.jpg", "03_fixture.jpg"]), (2, ["04_fixture.jpg", "05_fixture.jpg"])],
        [(j["photos"], j["files"]) for j in ju])
    chk("요청 사항 = 그 장의 원문 (옛 키 포함 · 빈 옵션은 뺌)",
        ju[0]["instructions"] == ["no parents"] and ju[1]["instructions"] == ["keep the hat"] and
        [o["key"] for o in ju[1]["options"]] == ["Name", "Name style", "special_instruction"], ju[1]["options"])
    chk("장별 job 에는 'line item 마다 다름' 노트가 없다 (한 장만 보므로)",
        not any("line item 마다 다름" in n for j in ju for n in j["notes"]), [j["notes"] for j in ju])
    chk("job_units 는 매니페스트를 바꾸지 않는다 · line item 이 하나면 한 장 · 없으면 []",
        json.dumps(um, sort_keys=True) == before_um and len(intake.job_units(contract_manifest())) == 1 and
        intake.job_units({"order": {}}) == [])
    one = intake.job_units(contract_manifest())[0]
    chk("한 장짜리 주문 = 주문 전체 (사진에 line_item 이 없는 옛 매니페스트도 5장)",
        one["photos"] == 5 and len(one["files"]) == 5 and one["sticker_name"] == "MIA" and one["material"] == "White Matte", one["photos"])

    for name in ("Chloé", "MIA2", "O'BRIEN", "하린"):
        j = intake.build_job(contract_manifest(name=name))
        chk("NAME 비지원 문자 확인: %s" % name,
            has_note(j, "A–Z·공백 외 글자") and j["sticker_name"] == name, j["notes"])
    j = intake.build_job(contract_manifest(name="MIA ROSE"))
    chk("영문·공백 이름은 문자 경고 없음", not has_note(j, "A–Z·공백 외 글자"), j["notes"])
    j = intake.build_job(contract_manifest(name="A" * 25))
    chk("25자는 폭 확인만 하고 이름 보존", has_note(j, "24자 초과 (25자)") and len(j["sticker_name"]) == 25, j["notes"])
    chk("24자는 길이 경고 없음", not has_note(intake.build_job(contract_manifest(name="A" * 24)), "24자 초과"))
    j = intake.build_job(contract_manifest(name="하린" * 13, sku="EVS-FACE-19-WM"))
    chk("Custom 폰트 이름에는 NAME 문자·길이 제한을 적용하지 않음", not j["notes"], j["notes"])

    for n in (4, 8):
        j = intake.build_job(contract_manifest(n=n))
        chk("NAME 후보 %d장은 확인 노트" % n, has_note(j, "사진 %d장 — Name & Photo 는 5–7장" % n), j["notes"])
    for n in (5, 6, 7):
        j = intake.build_job(contract_manifest(n=n))
        chk("NAME 후보 %d장은 정상" % n, not has_note(j, "Name & Photo 는 5–7장") and j["photos_ordered"] == 5, j["notes"])
    j = intake.build_job(contract_manifest(n=8, sku="EVS-FULL-8-WM"))
    chk("옛 FULL 팩에는 NAME 후보 제한 없음", not j["notes"] and j["sheets"] == 2, j["notes"])
    missing_download = contract_manifest()
    missing_download["photos"][-1].update(file=None, unavailable=True)
    j = intake.build_job(missing_download)
    chk("다운로드 실패 사진은 수에서 빼고 확인", j["photos"] == 4 and has_note(j, "사진 4장"), j["notes"])

    old_properties = contract_manifest()
    old_properties["photos"][0]["bucket"] = "BIG"
    j = intake.build_job(old_properties)
    chk("NAME 에 남은 Package 사진 속성 경고", has_note(j, "구 Package 속성"), j["notes"])
    chk("일반 NAME 업로드는 Package 경고 없음", not has_note(intake.build_job(contract_manifest()), "구 Package 속성"))
    old_properties["line_items"][0]["sku"] = "EVS-PACKAGE-FULL-WM"
    chk("옛 Package 의 버킷은 정상", not intake.build_job(old_properties)["notes"])
    j = intake.build_job(contract_manifest(name="  "))
    chk("NAME 빈 이름은 필수 확인", has_note(j, "이름 없음") and j["sticker_name"] == "", j["notes"])
    chk("NAME 이름이 있으면 누락 경고 없음", not has_note(intake.build_job(contract_manifest()), "이름 없음"))
    j = intake.build_job(contract_manifest(style=""))
    chk("NAME 빈 스타일은 확인 노트", j["notes"] == ["이름 스타일 없음 — 보드에서 고를 것"], j["notes"])
    chk("NAME 스타일이 있으면 누락 경고 없음", not has_note(intake.build_job(contract_manifest()), "이름 스타일 없음"))
    # No name (2026-09-24) — 이름 없이 주문: 필수 경고 없음 · 스타일 'none' · 라벨에 표시 · 숨은 칸 이름이 따라오면 비우고 알림
    j = intake.build_job(contract_manifest(name="", style="No name"))
    chk("NAME No name → name_style 'none' · 이름·스타일 경고 없음", j["name_style"] == "none" and j["sticker_name"] == "" and j["notes"] == [], j["notes"])
    chk("No name 은 콘솔 한 줄에 '이름 없음'", "이름 없음 (고객 선택" in intake.job_label(j), intake.job_label(j))
    j = intake.build_job(contract_manifest(name="MIA", style="no name"))
    chk("No name 인데 이름도 오면 이름을 비우고 확인 노트", j["sticker_name"] == "" and has_note(j, "이름 'MIA' 도 들어옴"), j["notes"])
    chk("한글 '이름 없음' 값도 none", intake.build_job(contract_manifest(name="", style="이름 없음"))["name_style"] == "none")
    # Extra sheets (2026-09-25) — 같은 시트 추가 인쇄. 수량과 곱한 인쇄 장수를 라벨에 띄운다 (보드도 같은 규칙)
    def with_extra(value, qty=1):
        m = contract_manifest()
        m["line_items"][0]["quantity"] = qty
        if value is not None:
            m["options"].append({"line_item": 0, "key": "Extra sheets", "value": value})
        return intake.build_job(m)
    j = with_extra(None)
    chk("Extra sheets 옵션이 없으면 0 · 라벨에 인쇄 장수 없음", j["extra_sheets"] == 0 and "인쇄" not in intake.job_label(j), intake.job_label(j))
    chk("'No extra print' → 0 · 1장", with_extra("No extra print")["extra_sheets"] == 0 and intake.print_count(with_extra("No extra print")) == 1)
    j = with_extra("Add 2 extra print")
    chk("'Add 2 extra print' → 2 · 같은 시트 3장", j["extra_sheets"] == 2 and "같은 시트 3장 인쇄 (추가 +2)" in intake.job_label(j), intake.job_label(j))
    chk("라벨을 '2 extra sheets' 로 바꿔도 2", with_extra("2 extra sheets")["extra_sheets"] == 2)
    j = with_extra("Add 1 extra print", qty=2)
    chk("수량 2 × (1 + 추가 1) = 4장", intake.print_count(j) == 4 and "같은 시트 4장 인쇄 (수량 2 · 추가 +1)" in intake.job_label(j), intake.job_label(j))
    j = with_extra(None, qty=2)
    chk("추가 없이 수량 2 → 2장", intake.print_count(j) == 2 and "같은 시트 2장 인쇄 (수량 2)" in intake.job_label(j), intake.job_label(j))
    j = with_extra("Extra please")
    chk("모르는 값은 0 으로 두고 확인 노트", j["extra_sheets"] == 0 and has_note(j, "추가 인쇄: 모르는 값 'Extra please'"), j["notes"])
    mx = contract_manifest()
    mx["line_items"].append({"index": 1, "title": "Fixture Product", "sku": "EVS-NAME-5-WM", "quantity": 1})
    mx["options"].extend([{"line_item": 0, "key": "Extra sheets", "value": "Add 1 extra print"},
                        {"line_item": 1, "key": "Extra sheets", "value": "No extra print"}])
    j = intake.build_job(mx)
    chk("line item 마다 다르면 None · 나눠 제작 노트", j["extra_sheets"] is None and has_note(j, "추가 인쇄: line item 마다 다름 (1 / 0)"), j["notes"])
    j = intake.build_job(contract_manifest(style="Gothic"))
    chk("모르는 스타일은 기존 경고 하나만 유지", len(j["notes"]) == 1 and has_note(j, "모르는 값 'Gothic'"), j["notes"])
    j = intake.build_job(contract_manifest(name="", style="", sku="EVS-FACE-19-WM"))
    chk("Custom 빈 이름·스타일에 NAME 필수 경고 없음", not j["notes"], j["notes"])

    gift_manifest = contract_manifest()
    gift_manifest["shipping"] = {"name": " Fixture Recipient "}
    j = intake.build_job(gift_manifest)
    chk("선물이면 받는 사람을 노트로만 표시",
        j["customer"] == "Fixture Buyer" and j["notes"] == ["선물 — 받는 사람 Fixture Recipient (헤더 이름 확인)"], j["notes"])
    gift_manifest["shipping"]["name"] = " Fixture Buyer "
    chk("같은 수취인(앞뒤 공백 무시)이면 선물 아님", not intake.build_job(gift_manifest)["notes"])
    gift_manifest["shipping"]["name"] = "   "
    chk("빈 수취인이면 선물 경고 없음", not intake.build_job(gift_manifest)["notes"])
    chk("배송지 없으면 선물 경고 없음", not intake.build_job(contract_manifest())["notes"])

    print("\n══ process_order — shipping 이 잡티켓 생성 전에 반영됨 ══")
    fixture_order = {
        "name": "EVS-SYNTHETIC-GIFT", "customer": {"firstName": "Fixture", "lastName": "Buyer"},
        "shippingAddress": {"name": "Fixture Recipient"},
        "lineItems": {"nodes": [{"title": "Fixture Product", "sku": "EVS-NAME-5-WM", "quantity": 1,
            "customAttributes": [{"key": "Name", "value": "MIA"}, {"key": "Name style", "value": "Retro"}] +
                [{"key": "Your photos-%d" % i, "value": "https://example.invalid/fixture-%d.jpg" % i}
                 for i in range(1, 6)]}]},
    }
    args = SimpleNamespace(folder="Synthetic Gift", dry_run=False, force=False)
    # 다운로드 경계만 대체한다. 실제 Shopify/CDN 은 호출하지 않고 임시 폴더에 합성 바이트만 쓴다.
    with patch.object(intake, "download", return_value=(b"\xff\xd8\xffsynthetic fixture", {})) as download_stub:
        with patch("sys.stdout", new=io.StringIO()):
            result = intake.process_order(fixture_order, args, root)
    gift_doc = read_json(os.path.join(root, args.folder, "_order.json"))
    chk("process_order 합성 다운로드 5회·성공", result is True and download_stub.call_count == 5)
    chk("처음 기록한 job 에 선물 노트 포함", gift_doc["job"]["notes"] == ["선물 — 받는 사람 Fixture Recipient (헤더 이름 확인)"], gift_doc["job"]["notes"])
    chk("shipping·고객·사진 계약 값 보존",
        gift_doc["shipping"]["name"] == "Fixture Recipient" and gift_doc["job"]["customer"] == "Fixture Buyer"
        and gift_doc["job"]["photos"] == 5 and gift_doc["job"]["sticker_name"] == "MIA")

    print("\n══ 구 SKU 회귀 (팩 정규식이 안 삼켰나) ══")
    for sku, want in [
        ("EVS-PACKAGE-FULL-WM", ("package", None, 2, None)),
        ("EVS-PACKAGE-MINI-SV", ("package", None, 1, None)),
        ("EVS-FACE-19-WM", ("single", 19.05, None, None)),
        ("EVS-FULLBODY-MIX-WM", ("all", None, None, None)),
    ]:
        chk("SKU %s 그대로" % sku, intake.size_from_sku(sku) == want, intake.size_from_sku(sku))

    print("\n══ 팩 업로드 필드 — 이름 접미사에 안 묶인다 ══")
    # Easify 는 최대 파일 수를 필드 단위로만 잡는다 → Photos variant 마다 필드가 따로 있고
    # property 키가 갈린다. 접미사 형식을 못 박으면 이름을 바꾸는 순간 사진이 조용히 샌다.
    # property 키 = 옵션의 **내부 이름**(화면 라벨 아님). 라벨만 고치고 내부 이름을 그대로
    # 두면 Easify 기본값 `File upload-1` 이 키가 된다 — 그것도 사진으로 받아야 한다.
    for key in ["Your photos", "Your photos (1)", "Your photos (4)", "Your photos (8)",
                "Your photos 8", "Your photos - 4",
                "File upload-1", "File upload-2", "File upload"]:
        norm, _ = intake.split_key(key)
        bucket, known = intake.bucket_for_key(norm)
        chk("'%s' = 사진 · 버킷 없음" % key, known and bucket is None, (bucket, known))
    chk("모르는 키는 여전히 unknown", intake.bucket_for_key("gift wrap") == (None, False))

    order = {"lineItems": {"nodes": [{
        "title": "Full Set", "sku": "EVS-FULL-8-WM", "quantity": 1,
        "customAttributes": [
            {"key": "Your photos (8)", "value": "https://cdn.tigren.com/uploads/a-IMG_1.jpg"},
            {"key": "Your photos (8)-2", "value": "https://cdn.tigren.com/uploads/a-IMG_2.jpg"},
            {"key": "Which photo should be biggest? (optional)", "value": "the one with the hat"},
            {"key": "_tpo_add_by", "value": "x"}]}]}}
    photos, options, unknown = intake.parse_photos(order)
    chk("사진 2장 수집", len(photos) == 2, [p["property"] for p in photos])
    chk("unknown 경고 없음", unknown == [], unknown)
    chk("버킷·토큰 없음 (운영자가 배정)",
        all(p["bucket"] is None and p["token"] is None for p in photos))
    chk("파일명에 토큰 안 붙음",
        intake.target_filename(photos[0], "jpg") == "01_a-IMG_1.jpg",
        intake.target_filename(photos[0], "jpg"))
    chk("노트는 사진이 아니라 옵션으로",
        any((o["key"] or "").startswith("Which photo") for o in options))

    # Special Day Sticker Sheet (2026-10-13) — SKU EVS-SDAY-{PHOTO|RING}-XX · Easify 칸 = docs/shopify/special_day_easify.md
    print("\n══ Special Day — SKU · 문구 칸 → job.special_day ══")

    def sday(design="PHOTO", opts=None, n=2, qty=1, extra_li=None):
        items = [{"index": 0, "title": "Special Day Sticker Sheet", "sku": "EVS-SDAY-%s-WM" % design, "quantity": qty}]
        if extra_li:
            items.append(dict({"index": 1, "title": "Special Day Sticker Sheet", "quantity": 1}, **extra_li))
        return intake.build_job({"order": {"name": "EVS-SD", "customer": "Fixture Buyer"}, "line_items": items,
                                 "options": [{"line_item": 0, "key": k, "value": v} for k, v in (opts or [])],
                                 "photos": [{"file": "%02d_fixture.jpg" % i} for i in range(1, n + 1)]})

    for sku, want in [("EVS-SDAY-PHOTO-WM", ("special_day", 38.1, 1, None)), ("EVS-SDAY-RING-GD", ("special_day", 38.1, 1, None)),
                      ("evs-sday-ring-tr", ("special_day", 38.1, 1, None))]:
        chk("SKU %s → 1.5″ 한 장" % sku, intake.size_from_sku(sku) == want, intake.size_from_sku(sku))
    chk("디자인 = SKU 가운데", (intake.sday_design_from_sku("EVS-SDAY-PHOTO-SV"), intake.sday_design_from_sku("EVS-SDAY-RING-TR"),
                                 intake.sday_design_from_sku("EVS-NAME-5-WM")) == ("PHOTO", "RING", None))
    chk("Special Day SKU 는 단일 사이즈 토큰이 안 붙는다 (파일명 = 원본명)", intake.tier_from_sku("EVS-SDAY-PHOTO-WM") is None)
    chk("재질 = SKU 끝", intake.material_from_sku("EVS-SDAY-RING-GD") == "Gold")

    j = sday("PHOTO", [("Message", "Thanks for coming!"), ("Name", "Harin"), ("Extra sheets", "Add 1 extra print")])
    chk("사진 스티커: 문구·이름·추가 인쇄 · 노트 없음",
        j["special_day"] == {"design": "PHOTO", "message": "Thanks for coming!", "top_line": "", "bottom_line": ""} and
        j["sticker_name"] == "Harin" and j["extra_sheets"] == 1 and j["notes"] == [] and j["pack"] is None, j)
    chk("라벨: Special Day 사진 스티커 · 문구 · 이름 · 인쇄 장수",
        "Special Day 사진 스티커 · 1.5\" · A5 1장 · 문구 'Thanks for coming!' · 이름 'Harin' · 같은 시트 2장 인쇄" in intake.job_label(j),
        intake.job_label(j))
    j = sday("RING", [("_Top line-1", "HARIN'S 2ND BIRTHDAY"), ("Bottom line", " 2026.08.23 ")])
    chk("링 배지: 윗줄·아랫줄 (접두 `_`·접미 `-N`·공백 무시) · 노트 없음",
        j["special_day"] == {"design": "RING", "message": "", "top_line": "HARIN'S 2ND BIRTHDAY", "bottom_line": "2026.08.23"} and
        j["notes"] == [] and j["material"] == "White Matte", j)
    chk("라벨: 윗줄·아랫줄", "Special Day 링 배지 · 1.5\" · A5 1장 · 윗줄 'HARIN'S 2ND BIRTHDAY' · 아랫줄 '2026.08.23'" in intake.job_label(j),
        intake.job_label(j))
    j = sday("RING", [("Top line", "PARTY"), ("Message", "Hi"), ("Name", "Mia")])
    chk("링 배지에 숨은 사진 스티커 칸이 따라오면 비우고 확인 노트",
        j["special_day"]["message"] == "" and j["sticker_name"] == "" and has_note(j, "사진 스티커 칸도 들어옴 (Hi / Mia)"), j["notes"])
    j = sday("PHOTO", [("Message", "Hi"), ("Top line", "PARTY")])
    chk("사진 스티커에 숨은 링 배지 칸이 따라오면 비우고 확인 노트",
        j["special_day"]["top_line"] == "" and has_note(j, "링 배지 칸도 들어옴 (PARTY)"), j["notes"])
    chk("필수 문구·윗줄이 비면 확인 노트",
        has_note(sday("PHOTO", [("Name", "Mia")]), "문구(Message) 없음") and has_note(sday("RING", []), "윗줄(Top line) 없음"))
    j = sday("PHOTO", [("Message", "M" * 25), ("Name", "N" * 11)])
    chk("Easify 상한 넘으면 값은 그대로 · 노트 (문구 24 · 이름 10)",
        len(j["special_day"]["message"]) == 25 and has_note(j, "문구(Message): 24자 초과 (25자)") and has_note(j, "이름(Name): 10자 초과 (11자)"), j["notes"])
    j = sday("RING", [("Top line", "T" * 24), ("Bottom line", "B" * 16)])
    chk("윗줄 23 · 아랫줄 15 상한", has_note(j, "윗줄(Top line): 23자 초과") and has_note(j, "아랫줄(Bottom line): 15자 초과"), j["notes"])
    chk("상한 딱 맞으면 노트 없음", sday("PHOTO", [("Message", "M" * 24), ("Name", "N" * 10)])["notes"] == [] and
        sday("RING", [("Top line", "T" * 23), ("Bottom line", "B" * 15)])["notes"] == [])
    chk("사진 0장·4장은 노트 (1–3장)", has_note(sday("PHOTO", [("Message", "Hi")], n=0), "사진 0장") and
        has_note(sday("PHOTO", [("Message", "Hi")], n=4), "사진 4장 — Special Day 는 1–3장"))
    j = sday("PHOTO", [("Message", "Hi")], extra_li={"sku": "EVS-SDAY-RING-WM"})
    chk("line item 마다 디자인이 다르면 디자인 비움 · 나눠 제작 노트",
        j["special_day"]["design"] is None and has_note(j, "디자인: line item 마다 다름 (사진 스티커 / 링 배지)"), j["notes"])
    j = sday("PHOTO", [("Message", "Hi")], extra_li={"sku": "EVS-FACE-19-WM"})
    chk("다른 상품과 한 주문이면 special_day 없음 (사이즈 노트만)", j["special_day"] is None and j["mode"] is None and
        has_note(j, "사이즈: line item 마다 다름"), j["notes"])
    # 스트라이프 배지 (2026-10-15) — 링 스크립트 STRIPE 레이아웃: 윗줄만, 아랫줄은 자리가 없다
    chk("SKU EVS-SDAY-STRIPE-SV → 1.5″ 한 장 · 디자인 STRIPE",
        intake.size_from_sku("EVS-SDAY-STRIPE-SV") == ("special_day", 38.1, 1, None) and intake.sday_design_from_sku("EVS-SDAY-STRIPE-SV") == "STRIPE")
    j = sday("STRIPE", [("Top line", "LEO'S 1ST BIRTHDAY")])
    chk("스트라이프 배지: 윗줄 · 노트 없음 · 라벨",
        j["special_day"] == {"design": "STRIPE", "message": "", "top_line": "LEO'S 1ST BIRTHDAY", "bottom_line": ""} and j["notes"] == [] and
        "Special Day 스트라이프 배지 · 1.5\" · A5 1장 · 윗줄 'LEO'S 1ST BIRTHDAY'" in intake.job_label(j), (j["notes"], intake.job_label(j)))
    j = sday("STRIPE", [("Top line", "PARTY"), ("Bottom line", "2026.08.23"), ("Message", "Hi")])
    chk("스트라이프 배지에 아랫줄·문구가 따라오면 비우고 노트",
        j["special_day"]["bottom_line"] == "" and j["special_day"]["message"] == "" and
        has_note(j, "아랫줄이 없는데 '2026.08.23'") and has_note(j, "스트라이프 배지인데 사진 스티커 칸도 들어옴 (Hi)"), j["notes"])
    chk("스트라이프 배지 윗줄 없으면 확인 노트", has_note(sday("STRIPE", []), "윗줄(Top line) 없음"))
    # Santa Photo Sticker Sheet (2026-11-28) — SKU EVS-XMAS-{PLAIN|MERRY|CARD}-XX · Easify 칸 = docs/shopify/xmas_easify.md
    print("\n══ Santa Photo — SKU 스타일 → job.xmas ══")

    def xmas(style="PLAIN", opts=None, n=1, extra_li=None):
        items = [{"index": 0, "title": "Santa Photo Sticker Sheet", "sku": "EVS-XMAS-%s-GD" % style, "quantity": 1}]
        if extra_li:
            items.append(dict({"index": 1, "title": "Santa Photo Sticker Sheet", "quantity": 1}, **extra_li))
        return intake.build_job({"order": {"name": "EVS-XM", "customer": "Fixture Buyer"}, "line_items": items,
                                 "options": [{"line_item": 0, "key": k, "value": v} for k, v in (opts or [])],
                                 "photos": [{"file": "%02d_fixture.jpg" % i} for i in range(1, n + 1)]})

    chk("SKU EVS-XMAS-… → mode xmas · A5 한 장 · 크기 없음 (스튜디오가 정함) · 스타일 = SKU 가운데",
        all(intake.size_from_sku("EVS-XMAS-%s-WM" % s) == ("xmas", None, 1, None) for s in ("PLAIN", "MERRY", "CARD")) and
        intake.size_from_sku("evs-xmas-card-tr") == ("xmas", None, 1, None) and
        (intake.xmas_style_from_sku("EVS-XMAS-PLAIN-SV"), intake.xmas_style_from_sku("EVS-XMAS-MERRY-TR"),
         intake.xmas_style_from_sku("EVS-XMAS-CARD-WM"), intake.xmas_style_from_sku("EVS-NAME-5-WM")) == ("PLAIN", "MERRY", "CARD", None))
    chk("Santa Photo SKU 는 단일 사이즈·Special Day 로 안 읽힌다 · 재질 = SKU 끝",
        intake.tier_from_sku("EVS-XMAS-MERRY-WM") is None and intake.sday_design_from_sku("EVS-XMAS-CARD-WM") is None and
        intake.material_from_sku("EVS-XMAS-CARD-GD") == "Gold")
    j = xmas("MERRY", n=2)
    chk("Merry Christmas 주문 → job.xmas MERRY · 노트 없음 · 라벨에 스타일",
        j["mode"] == "xmas" and j["xmas"] == {"style": "MERRY"} and j["sheets"] == 1 and j["material"] == "Gold" and
        j["notes"] == [] and j["special_day"] is None and "Santa Photo Merry Christmas 리본 · A5 1장" in intake.job_label(j), j)
    j = xmas("CARD", [("Name", "Harin"), ("Extra sheets", "Add 1 extra print")], n=3)
    chk("홀리데이 카드 주문 → 이름은 sticker_name · 추가 인쇄 그대로",
        j["xmas"] == {"style": "CARD"} and j["sticker_name"] == "Harin" and j["extra_sheets"] == 1 and j["notes"] == [], j)
    j = xmas("PLAIN", [("Name", "Mia")])
    chk("캐릭터만인데 이름이 따라오면 비우고 알린다 (카드에서 스타일을 바꾼 주문)",
        j["sticker_name"] == "" and has_note(j, "캐릭터만인데 이름 'Mia' 도 들어옴"), j["notes"])
    j = xmas("CARD", [("Name", "Christopher")], n=5)
    chk("이름 10자 초과 · 사진 장수 밖은 노트만 (값은 그대로)",
        j["sticker_name"] == "Christopher" and has_note(j, "이름(Name): 10자 초과 (11자)") and has_note(j, "사진 5장 — Santa Photo 는 1–4장"), j["notes"])
    j = xmas("PLAIN", extra_li={"sku": "EVS-XMAS-CARD-GD"})
    chk("line item 마다 스타일이 다르면 스타일 None + 노트",
        j["xmas"]["style"] is None and has_note(j, "스타일: line item 마다 다름 (캐릭터만 / 홀리데이 카드)"), j["notes"])
    chk("다른 상품 job 은 xmas = None", intake.build_job({"order": {}, "line_items": [
        {"index": 0, "title": "P", "sku": "EVS-NAME-5-WM", "quantity": 1}], "options": [], "photos": []})["xmas"] is None)
    chk("다른 상품 job 은 special_day = None", intake.build_job({"order": {}, "line_items": [
        {"index": 0, "title": "P", "sku": "EVS-NAME-5-WM", "quantity": 1}], "options": [], "photos": []})["special_day"] is None)

finally:
    shutil.rmtree(root, ignore_errors=True)

passed = sum(1 for x in OK if x)
print("\n%d/%d 통과  %s" % (passed, len(OK), "✅" if passed == len(OK) else "❌"))
sys.exit(0 if passed == len(OK) else 1)
