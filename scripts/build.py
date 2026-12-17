"""Rebuild the data files and pages from a fresh export of the Google Sheet.

Usage:
    python3 scripts/build.py            # uses data/sheet1-export.csv
    python3 scripts/build.py --download # fetches Sheet1 as CSV first (sheet must be viewable by link)

Writes data/breakdowns.csv, data/breakdowns.json, index.html (standalone dashboard, both tabs;
LGBNET data comes from data/lgbnet.json, made by scripts/build_lgbnet.py)
and chat/index.html (claude.ai chat page).
"""
import csv
import datetime
import json
import pathlib
import re
import sys
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
SHEET_ID = "1wQREUZmY-9PaH9iTlQ8j991_eu8WbZ5bW2xe3vWK3X8"
EXPORT = ROOT / "data" / "sheet1-export.csv"
CHAT_URL = "https://claude.ai/artifact/9cG7ibGCENoHr1jXR2eVJa"


def download():
    url = f"https://docs.google.com/spreadsheets/d/{SHEET_ID}/gviz/tq?tqx=out:csv"
    with urllib.request.urlopen(url) as r:
        EXPORT.write_bytes(r.read())


def clean():
    rows = []
    with EXPORT.open(newline="", encoding="utf-8") as f:
        for i, x in enumerate(csv.DictReader(f), 1):
            d = x["Breakdown Date"].strip()
            iso, basis = "", "Unknown"
            if d:  # sheet dates are day/month/year
                dd, mm, yy = map(int, d.split("/"))
                iso, basis = f"{yy:04d}-{mm:02d}-{dd:02d}", "Sheet"
            else:  # TCS numbers look like 0290/20260103/003
                m = re.search(r"/(20\d{6})/", x["TCS Num"])
                if m:
                    s = m.group(1)
                    iso, basis = f"{s[:4]}-{s[4:6]}-{s[6:]}", "From TCS number"
            row = {"No": i}
            for k in ["State", "Station", "Source", "Section Fault", "TCS Num", "Breakdown Date"]:
                row[k] = x[k].strip()
            row.update({"Date": iso, "Date basis": basis, "Month": iso[:7]})
            for k in ["Component", "Cause", "Remarks"]:
                row[k] = " ".join(x[k].split())
            rows.append(row)
    return rows


def main():
    if "--download" in sys.argv:
        download()
    rows = clean()
    with (ROOT / "data" / "breakdowns.csv").open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        w.writeheader()
        w.writerows(rows)
    data = json.dumps(rows, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    (ROOT / "data" / "breakdowns.json").write_text(data, encoding="utf-8")

    today = datetime.date.today()
    updated = f"copied {today.day} {today.strftime('%b %Y')}"
    geo = (ROOT / "data" / "geo" / "peninsular-paths.json").read_text(encoding="utf-8")
    site = (ROOT / "src" / "standalone-template.html").read_text(encoding="utf-8")
    site = site.replace("__LGBNET_PANEL__", (ROOT / "src" / "lgbnet-panel.html").read_text(encoding="utf-8"))
    site = site.replace("__LGBNET_JS__", (ROOT / "src" / "lgbnet.js").read_text(encoding="utf-8"))
    site = site.replace("__LGBNET__", (ROOT / "data" / "lgbnet.json").read_text(encoding="utf-8"))
    site = site.replace("__DATA__", data).replace("__GEO__", geo).replace("__UPDATED__", updated).replace("__CHAT__", CHAT_URL)
    (ROOT / "index.html").write_text(site, encoding="utf-8")
    chat = (ROOT / "src" / "chat-template.html").read_text(encoding="utf-8")
    (ROOT / "chat" / "index.html").write_text(chat.replace("__DATA__", data), encoding="utf-8")
    print(f"{len(rows)} records written")


if __name__ == "__main__":
    main()
