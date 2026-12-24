# interactive-dashboard

An interactive dashboard of 120 underground cable breakdown records (Sheet1 of the source Google Sheet), plus an "ask a question" chat page.

## What's here

| Path | What it is |
| --- | --- |
| `index.html` | Standalone dashboard with two tabs, one file with everything built in. Opens in any browser, no sign-in. **Data Breakdown 33kV from MP 2026** (Sheet1): state map (breakdowns, or a heatmap by component or cause, as amount or % of the state), multi-choice filters for state, station (searchable; click a station bar to filter too), cause and component, monthly chart, causes, components, stations, records with tick boxes and a Download Excel button (.xlsx of ticked rows, or of every record in view), and a Generate report (PDF) button (summary, annualised total, key findings, state report card, month by month, causes, components, stations, latest breakdowns). **LGBNET** (medium-voltage breakdowns): headline figures with change vs the same period last year, filters for period, state, station (searchable), installation, equipment, failure cause and voltage, monthly breakdown trend with one line per year, state map (breakdown quantity; heatmap by equipment or failure cause, as amount or % of the state, for one item or the most common in each state; or trend coloured green for no change or a decrease, orange for an increase up to 5% and red for more than 5%) and state trend table (with an overall row and the part year annualised); clicking a state opens its summary report as cards (total vs last year, share of the Peninsular total and rank, impact, main failure cause and equipment, voltage and installation split, month by month, then top failure causes, equipment, stations and failure modes), each with a red ▲ or green ▼ change against the same period last year, and a Copy summary button, equipment, failure cause, installation, voltage and top stations (each with the change against the same period last year and, for a part year, an annualised figure), repeated breakdowns by section (substation → feeder, 2+ breakdowns, click to expand), a Generate report (PDF) button that downloads an A4 report card of the period and filters in view (verdict, headline figures, key findings, state or station report card, month by month against last year, top lists, most repeated sections), and latest records (with insulation type, substation, feeder, supply source and feeder, size, manufacturer and year) with tick boxes and Download Excel (all filtered records, not only the 200 on screen). |
| `connector-3d/index.html` | One page holding the three 3D models below, switched with the **Screen separable connector 11kV 3C / Straight through Joint 11kV 1C / Plug-In Termination 33kV 1C** tabs at the top left (a drop-down on narrow screens) (`/connector-3d/#connector`, `#joint` or `#gis`). Only the model on show draws, and each loads the first time it is opened. |
| `connector-3d/connector.html` | Interactive 3D model of the TenSeng TCJB12.630 screened separable (plug-on) connector for 11 kV 3-core XLPE 150 mm² cable, built from its installation manual. Step through the 15 installation steps, attach / detach the T-body from the bushing, explode the parts, cut them in half to see inside, and light up the current and earth paths. Click any part for what it does. Three.js is bundled in `connector-3d/vendor/`, so it works offline and on GitHub Pages. |
| `joint-3d/index.html` | Interactive 3D model of the 3M QS1000 92-AG6x2-1 RPM straight-through joint (11 kV 1-core XLPE, cold-shrink splice body with a resin-filled outer jacket), built from its instruction sheet. Pick the cable size (70–500 mm²), step through the 16 installation steps with the A/B/C/D dimensions shown, take the joint apart layer by layer and put it back, explode, cut away or x-ray it, and click any part for what it does. Reuses the Three.js files in `connector-3d/vendor/`; open it from the combined page (`/connector-3d/#joint`) or on its own (`/joint-3d/`). |
| `gis-3d/index.html` | Interactive 3D model of the JUYI JY3#NZ35.630.36.CWS GIS plug-in termination (inner cone, size #3) for 19/33 (36) kV 1-core 630 mm² XLPE cable with a copper wire screen, built from its installation instruction. Step through the 16 steps with the cut-back dimensions, plug it into and out of the GIS bushing, take it apart part by part, explode it along the cable, cut it away to see the stress adapter in the bushing cone, and light up the current and earth paths. Open it from the combined page (`/connector-3d/#gis`) or on its own (`/gis-3d/`). |
| `cable-tools/index.html` | **MVUG Cable Tools**: field tools for MV/UG cable work: Bending Radius Checker (cable presets, scale sketch, method-of-statement picture, and a check from a photo of the bend), IR Reading Assessment (in-service and commissioning: IR, balance, PI/DAR), Sheath Voltage & Current (test result and action), Induced Sheath Voltage at link boxes, Cable Fault Mapping (route, findings, IR readings and latest actions; **saved cases** kept in the browser that can be renamed, reopened and deleted, plus JSON export and import), PD Severity Index (rank PD concentrations from .3PF files and reports), LV Voltage Drop Analysis (single and group consumer, cable and overhead line) and a Material Finder (material number and item). The installation manual library is left out of this public copy. One self-contained file. Shown in the dashboard's **Cable Tools** tab (`/#tools`) and also opens on its own (`/cable-tools/`). |
| `training/index.html`, `training/media/` | **UG Cable One-Stop Centre**: seven short narrated videos (cable identification, tracing a live cable, tracing a dead cable, 11kV cable joint, GIS plug-in termination, plug-in termination, screened separable connector), each with a step breakdown you can click to jump to that point. Shown in the dashboard's **UG Cable Training** tab (`/#training`) and also opens on its own (`/training/`). Videos are plain MP4 files in `training/media/`. Below the videos, an **Interactive 3D models** section embeds the three 3D models (`connector-3d/index.html`); they load only when opened, and the **Explore in 3D ›** button on a video with a matching model jumps to it. |
| `cable-tracer/` | **Cable Tracer**: live and dead cable tracing with the RD8200. Practice locator (peak, null, depth, frequency), a **Learn** section (seven-step method and eight situations with choices), sheath fault practice, job planner, frequencies, depth check, procedures and look-up. Plain files, no build step: `index.html`, `app.js`, `learn.js`, `data.js`, `model.js`. Its two videos are the ones in `training/media/`. Shown in the dashboard's **Cable Tracer** tab (`/#tracer`) and also opens on its own (`/cable-tracer/`). An independent summary of the manual; the signal simulation is simplified for training. |
| `cable-id/index.html` | **Cable identification trainer**: practise the CI procedure step by step with a transmitter and receiver (Method A flexible clamp, Method B twisted field sensor), with good, poor or broken grounding, recorded levels on the diagram and three cables in the joint pit. A **Study case** button opens three short discussions (weak green signal past the far end, stolen far-end earth, cable loop solved with the twisted sensor). LED levels are made up for practice. Shown in the UG Cable Training page (`/training/#citrainer`), where it loads only when opened, and also opens on its own (`/cable-id/`). |
| `linkbox-voltage/index.html` | Link box sheath voltage calculator for cross-bonded single-core cables (from the "Calculation of Induced Sheath Voltage" workbook and the TNB cross-bonding notes). Enter the load current (or MVA and kV), trefoil or flat formation, spacing, mean sheath diameter and the minor section lengths of each major section. Standing voltage is worked out the TNB / IEEE 575 way (induced voltage phasors added along each sheath from its earth) and checked against the TNB limit (50 V distribution, 65 V transmission), with the longest minor section allowed (limit ÷ V/km). A quick-start builder lays out the route from its length the TNB way (drums paired by straight joints, 3 minor sections per major section, 6+1 cross-bond link boxes, earthed as well between major sections, and 3+1 termination link boxes at the ends). Each link box can be set to a fault (not cross-bonded or missing, links removed, wrongly earthed, earth lead missing, open) to see the voltage rise and, from a sheath circuit model, the sheath current it causes, against the same route with every link box correct. TNB cable presets (11 kV 1C 500 mm², 33 kV 1C 630 mm²) and laying options use sizes fitted to the TNB single-core cable briefing charts, with the TNB rating and bonding lead size. An earth-fault step estimates the sheath-to-earth and across-the-link voltage at every link box during a single- or three-phase through-fault (sheath circuit with Carson earth return, checked against IEEE 575), with a graph of fault voltage along the route and a summary of the worst points, showing why a stolen link box is dangerous. One file, no libraries; on GitHub Pages at `/linkbox-voltage/`. |
| `cross-country-fault/index.html` | A 3-minute narrated video (`cross-country-fault/media/`) and an **interactive cross-country fault guide** for 11 kV underground cable with an NER: move two faults between phases, feeders and sections, change the NER condition, and read in plain words how the system behaves. It shows no calculated currents or temperatures. The earlier version with calculated values is kept in the **`ccf-with-values`** branch; to bring it back, copy `cross-country-fault/index.html` from that branch. Shown in the dashboard's **Cross-Country Fault** tab (`/#ccf`) and also opens on its own (`/cross-country-fault/`). |
| `chat/index.html` | Chat page where people ask questions about the records. It only works on claude.ai, for signed-in users, and each question uses the asker's own Claude usage. |
| `claude-dashboard/` | The claude.ai version of the dashboard: `index.html` is its page and `store/` holds its settings (title, filter defaults, data source). |
| `data/sheet1-export.csv` | Raw CSV export of the Google Sheet. |
| `data/breakdowns.csv`, `data/breakdowns.json` | Cleaned records with a `Date` column (see below). |
| `src/` | Templates that the build script fills with data. |
| `scripts/build.py` | Rebuilds the data files and both pages. |
| `scripts/build_lgbnet.py`, `data/lgbnet.json` | Packs the needed LGBNET columns into a compact file that is built into `index.html`. A TCS number (`ReportNo`) entered more than once counts once: its last row in the sheet is kept (the live loader does the same). |
| `scripts/make_map.py`, `data/geo/` | Peninsular Malaysia state boundaries (Natural Earth, public domain) and the script that turns them into the map's SVG paths. |

## Dates

The sheet's `Breakdown Date` is day/month/year. Where it is blank, the date is taken from the TCS number (`0290/20260103/003` → 3 Jan 2026), and `Date basis` says so. Records with neither have no date and are left out of the monthly chart.

## Updating the data

The standalone dashboard reads Sheet1 of the Google Sheet live each time it is opened (and from its "Refresh data" link), so new rows show up without a rebuild. This needs the sheet to stay shared as "Anyone with the link can view" and the column headers to keep their names. If the sheet can't be read, the page shows the saved copy built into it.

Both tabs read their sheet tab live (LGBNET loads about 6 MB, a few seconds). To refresh the saved copies built into the page (and the chat page, which doesn't read the sheet live):

```sh
python3 scripts/build_lgbnet.py --download   # fetch LGBNET again and repack data/lgbnet.json
python3 scripts/build.py --download   # fetch Sheet1 again (sheet must be viewable by link), then rebuild
python3 scripts/build.py              # rebuild from data/sheet1-export.csv
```

## Publishing the standalone dashboard

GitHub Pages serves `index.html` from the default branch (Settings → Pages → Deploy from a branch → `main`, `/ (root)`). On the free GitHub plan Pages needs a public repository, which makes every record visible to anyone.

### Logo

The header logo is built into `index.html` from `assets/logo.svg` (or `.png`, `.jpg`, `.webp`) when that file exists; otherwise a default mark is used. To change it, put the file there and run `python3 scripts/build.py`.

### Look

Steel blue is the page's base colour. Red is kept for faults and increases, and green for improvements. The text font is IBM Plex Sans (SIL Open Font License, `assets/fonts/OFL.txt`). It is built into `index.html` from `assets/fonts/`, so the page needs no internet for fonts. Each tab opens with a summary band, then sections (Trend, Where, What fails, Where to act, Records) reached from the menu under the filters. Less-used filters sit under **More filters**, and every filter in use shows as a chip you can remove.

## House style for tab pages

Every page shown in a dashboard tab (training, cable tools, cable tracer, cross-country fault, and the
cable identification trainer) shares `assets/es-theme.css`, so all tabs look like the Breakdown Data tab:
Manrope, a black header band with a light-weight title, a "■ LABEL" sub-tab row, amber accent and square cards.

To give a new tab page the same look:

1. Put `data-es="<name>"` on its `<html>` element.
2. Link `../assets/es-theme.css` as the last thing before `</body>`.
3. Add a `html[data-es=<name>]` section to `assets/es-theme.css` that maps the page's own colour variables
   to the `--es-*` tokens and styles its header like the others.

Don't load Google Fonts: the theme maps Figtree, Barlow, IBM Plex Sans, Inter, Overpass and Segoe UI to Manrope.
