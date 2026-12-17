# interactive-dashboard

An interactive dashboard of 120 underground cable breakdown records (Sheet1 of the source Google Sheet), plus an "ask a question" chat page.

## What's here

| Path | What it is |
| --- | --- |
| `index.html` | Standalone dashboard: one file with the data and map built in. Opens in any browser, no sign-in. State map, multi-choice filters (click a state or bar to add it), monthly trend, component and cause breakdowns, top stations, latest breakdowns and a searchable records table. |
| `chat/index.html` | Chat page where people ask questions about the records. It only works on claude.ai, for signed-in users, and each question uses the asker's own Claude usage. |
| `claude-dashboard/` | The claude.ai version of the dashboard: `index.html` is its page and `store/` holds its settings (title, filter defaults, data source). |
| `data/sheet1-export.csv` | Raw CSV export of the Google Sheet. |
| `data/breakdowns.csv`, `data/breakdowns.json` | Cleaned records with a `Date` column (see below). |
| `src/` | Templates that the build script fills with data. |
| `scripts/build.py` | Rebuilds the data files and both pages. |
| `scripts/make_map.py`, `data/geo/` | Peninsular Malaysia state boundaries (Natural Earth, public domain) and the script that turns them into the map's SVG paths. |

## Dates

The sheet's `Breakdown Date` is day/month/year. Where it is blank, the date is taken from the TCS number (`0290/20260103/003` → 3 Jan 2026), and `Date basis` says so. Records with neither have no date and are left out of the monthly chart.

## Updating the data

The standalone dashboard reads Sheet1 of the Google Sheet live each time it is opened (and from its "Refresh data" link), so new rows show up without a rebuild. This needs the sheet to stay shared as "Anyone with the link can view" and the column headers to keep their names. If the sheet can't be read, the page shows the saved copy built into it.

To refresh the saved copy (and the chat page, which doesn't read the sheet live):

```sh
python3 scripts/build.py --download   # fetch Sheet1 again (sheet must be viewable by link), then rebuild
python3 scripts/build.py              # rebuild from data/sheet1-export.csv
```

## Publishing the standalone dashboard

GitHub Pages serves `index.html` from the default branch (Settings → Pages → Deploy from a branch → `main`, `/ (root)`). On the free GitHub plan Pages needs a public repository, which makes every record visible to anyone.
