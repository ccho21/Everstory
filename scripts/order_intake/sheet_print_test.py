#!/usr/bin/env python3
"""sheet_print.py 검사 — 프린터·인쇄 기록을 건드리지 않는다 (명령 실행은 가짜로 바꿔 끼운다).

    python3 scripts/order_intake/sheet_print_test.py
"""
import os
import shutil
import sys
import tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sheet_print as sp  # noqa: E402

OK = []


def chk(name, cond, extra=""):
    OK.append(bool(cond))
    print(("✅" if cond else "❌") + " " + name + ("   " + str(extra) if extra else ""))


HAND = {  # 손으로 인쇄한 작업의 속성 (실제 기록에서 본 모양)
    "com.apple.print.JobInfo.PMJobName": "20261201_233804_COMPOSED_sheet01.pdf", "ApplicationBundleName": "Acrobat",
    "job-state": "completed", "job-id": "775", "job-originating-user-name": "someone", "time-at-completed": "1",
    "media": "A4", "MediaType": "92", "EPIJ_Medi": "92", "EPIJ_Qual": "307", "EPIJ_Size": "1", "Resolution": "720x720dpi",
    "AP_ColorMatchingMode": "AP_VendorColorMatching", "AP_D_InputSlot": "", "APCustomColorMatchingProfile": "sRGB",
    "com.apple.print.PageToPaperMappingType..n.": "1", "com.apple.print.PageToPaperMappingMediaName": "A4",
    "com.apple.print.PrintSettings.PMCopies..n.": "1", "com.apple.print.DialogDismissedBy": "Print",
    "EPSON.PrintModule.Setting.PrinterName": "EPSON ET-8500 Series(2,0)", "EPSON.PrintModule.Setting.HostName": "My Mac",
    "copies": "1", "job-hold-until": "no-hold", "sides": "one-sided",
}

print("══ 설정 고르기 — 인쇄 기록에서 다시 보낼 것만 ══")
opts = sp.pick_options(HAND)
chk("드라이버 설정·용지·색 처리·크기 맞춤은 가져온다",
    all(k in opts for k in ("media", "EPIJ_Medi", "EPIJ_Qual", "Resolution", "AP_ColorMatchingMode", "sides",
                            "com.apple.print.PageToPaperMappingType..n.", "EPSON.PrintModule.Setting.PrinterName")), sorted(opts))
chk("작업 번호·사용자·시각·장수·컴퓨터 이름·빈 값은 안 가져온다",
    not any(k in opts for k in ("job-id", "job-originating-user-name", "time-at-completed", "copies", "job-hold-until",
                                "com.apple.print.PrintSettings.PMCopies..n.", "com.apple.print.DialogDismissedBy",
                                "EPSON.PrintModule.Setting.HostName", "AP_D_InputSlot",
                                "com.apple.print.JobInfo.PMJobName", "ApplicationBundleName")), sorted(opts))

print("\n══ 손으로 인쇄한 시트 작업 찾기 ══")
chk("Acrobat 이 보낸 …_sheetNN.pdf · 끝난 작업", sp.is_sheet_job(HAND))
chk("다른 문서는 아니다", not sp.is_sheet_job(dict(HAND, **{"com.apple.print.JobInfo.PMJobName": "envelope_tape_b_v1.pdf"})))
chk("보드가 보낸 작업(Acrobat 아님)은 아니다", not sp.is_sheet_job(dict(HAND, ApplicationBundleName="")))
chk("취소된 작업은 아니다", not sp.is_sheet_job(dict(HAND, **{"job-state": "canceled"})))

real = (sp.job_attrs, sp.completed_jobs, sp.default_printer, sp.ppd_label, sp._run)
jobs = {770: dict(HAND, EPIJ_Qual="306"), 775: HAND, 776: dict(HAND, ApplicationBundleName=""), 777: {}}
sp.job_attrs = lambda j: jobs.get(int(j), {})
sp.completed_jobs = lambda printer: sorted(jobs)
sp.default_printer = lambda: "TESTPRN"
sp.ppd_label = lambda printer, option, value: {"92": "Glossy", "307": "Best Quality", "306": "High"}.get(str(value), str(value))
root = tempfile.mkdtemp(prefix="everstory_print_")
try:
    p = sp.capture()
    chk("가장 최근에 손으로 인쇄한 시트 작업을 읽는다 (보드가 보낸 것·빈 것은 건너뜀)",
        p["fromJob"] == 775 and p["printer"] == "TESTPRN" and p["options"]["EPIJ_Qual"] == "307", (p["fromJob"], p["printer"]))
    chk("요약 = 용지 · 용지 종류 · 품질", sp.summary_text(p) == "A4 · Glossy · Best Quality", sp.summary_text(p))
    chk("작업 번호를 주면 그 작업", sp.capture(job=770)["options"]["EPIJ_Qual"] == "306")
    for bad, why in ((777, "못 읽는 작업"),):
        try:
            sp.capture(job=bad)
            chk("거절: " + why, False)
        except ValueError:
            chk("거절: " + why, True)
    sp.completed_jobs = lambda printer: [776, 777]
    try:
        sp.capture()
        chk("손 인쇄 작업이 없으면 거절", False)
    except ValueError:
        chk("손 인쇄 작업이 없으면 거절", True)

    print("\n══ 적고 읽기 ══")
    path = os.path.join(root, "print_profile.json")
    sp.save(p, path)
    chk("적은 것을 그대로 읽는다", sp.load(path) == p)
    chk("없는 파일 = None", sp.load(os.path.join(root, "none.json")) is None)
    with open(path, "w") as f:
        f.write("{\"printer\": \"X\", \"options\": {}}")
    chk("용지 크기가 없는 설정 = None (추측해서 보내지 않는다)", sp.load(path) is None)
    with open(path, "w") as f:
        f.write("not json")
    chk("깨진 파일 = None", sp.load(path) is None)

    print("\n══ 보낼 명령 ══")
    cmd = sp.lp_command(p, "/tmp/a b/시트 01.pdf", "제목")
    chk("lp -d 프린터 -t 제목 … -- 파일", cmd[:5] == ["lp", "-d", "TESTPRN", "-t", "제목"] and cmd[-2:] == ["--", "/tmp/a b/시트 01.pdf"], cmd[:5])
    pairs = [cmd[i + 1] for i in range(5, len(cmd) - 2, 2) if cmd[i] == "-o"]
    chk("옵션 전부가 -o 로 하나씩", len(pairs) == len(p["options"]) and "EPIJ_Medi=92" in pairs and "media=A4" in pairs, len(pairs))
    chk("빈칸이 든 값은 따옴표로 싼다", 'EPSON.PrintModule.Setting.PrinterName="EPSON ET-8500 Series(2,0)"' in pairs)
    chk("그냥 보낼 때는 붙잡아 두지 않는다", not any("job-hold-until" in x for x in cmd))
    chk("hold = 대기열에 붙잡아 두기", "job-hold-until=indefinite" in sp.lp_command(p, "/x.pdf", "t", hold=True))
    chk("따옴표가 든 값은 다른 따옴표로", sp._opt("k", 'a "b" c') == "k='a \"b\" c'")

    ran = []
    sp._run = lambda cmd, timeout=30: (ran.append(cmd) or (0, "request id is TESTPRN-812 (1 file(s))\n", ""))
    chk("보내면 작업 이름을 돌려준다", sp.send(p, "/x/y.pdf") == "TESTPRN-812" and ran[0][0] == "lp" and ran[0][4] == "y.pdf", ran[0][:5])
    sp._run = lambda cmd, timeout=30: (1, "", "lp: The printer or class does not exist.")
    try:
        sp.send(p, "/x/y.pdf")
        chk("lp 가 실패하면 ValueError (이유 그대로)", False)
    except ValueError as e:
        chk("lp 가 실패하면 ValueError (이유 그대로)", "does not exist" in str(e), e)
finally:
    sp.job_attrs, sp.completed_jobs, sp.default_printer, sp.ppd_label, sp._run = real
    shutil.rmtree(root, ignore_errors=True)

print("\n══ 저장소에 있는 설정 ══")
prof = sp.load()
chk("print_profile.json 이 읽힌다 (용지 A4)", prof is not None and prof["options"].get("media") == "A4", prof and prof.get("summary"))
chk("컴퓨터 이름이 들어 있지 않다", prof is not None and not any("HostName" in k for k in prof["options"]))

passed = sum(1 for x in OK if x)
print("\n%d/%d 통과  %s" % (passed, len(OK), "✅" if passed == len(OK) else "❌"))
sys.exit(0 if passed == len(OK) else 1)
