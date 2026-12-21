# ETAP Version Notes (works for all versions)

## Release naming

| Era | Example versions | Notes |
|---|---|---|
| Classic | 5.x, 6.0, 7.0, 7.5 | Older interface, still used on some legacy projects |
| 11 to 12.6 | 11.1, 12.0, 12.5, 12.6 | Very common in universities and older plants |
| 14 to 16 | 14.1, 16.0, 16.1 | |
| 18 to 22 | 18.0, 18.1, 19.0, 19.5, 20.0, 20.5, 20.6, 21.0, 22.0 | 19 introduced IEEE 1584-2018 arc flash. 20.6 and later have multi-language editions |
| Year naming | ETAP 2023 (= version 22.5), ETAP 2024 (24.0.x), ETAP 2026 | ETAP switched to year based names. 2024 introduced a refreshed interface. 2026 adds AI assisted and digital twin features |

Exact release dates and features: check the ETAP "What's New" and release archive pages for the version in use.

## How to give version-tolerant instructions

- Describe the **function** first, then the usual location: "In the Short Circuit Study Case, Standard tab, select IEC 60909". If the user's version differs, they can find it by function.
- Mode toolbar names are stable across versions: Edit, Load Flow, Short Circuit, Motor Acceleration, Harmonic, Transient Stability, Star (Protective Device Coordination), Arc Flash, Optimal Power Flow, Reliability, DC, Ground Grid, Cable Pulling, Underground Raceway.
- Editors (double-click an element) keep the same core pages: Info, Rating, Impedance/Imp, Loading, Protection, Reliability, Remarks, Comment. Extra pages appear in newer versions.
- In ETAP 2024 and later the ribbon/toolbar look changed, but the study modes and Study Case concepts are the same.
- Ask the user for their exact version if a step depends on it (Help > About).

## Feature availability (approximate, verify in the version in use)

| Feature | Available from (approx.) |
|---|---|
| IEEE 1584-2002 arc flash | ETAP 5/6 era onward |
| IEEE 1584-2018 arc flash | ETAP 19 |
| Sequence-of-Operation in Star | ETAP 7 era onward |
| Scenario Wizard / Study Wizard | ETAP 7 era onward |
| Unbalanced load flow | Long-standing, improved in later versions |
| Time domain (quasi dynamic) load flow, hosting capacity, AI copilot features | Recent year-named releases |

## File and project compatibility

- Projects are opened forward only: a newer ETAP converts an older project, but an older ETAP cannot open a project saved in a newer version.
- Always back up the full project folder (the .OTI file plus its database and library files) before opening in a newer version.
- Libraries: newer versions include more devices. When moving a project to an older version is required, export data via DataX / Excel instead.
- Keep the ETAP version stated in every study report, because results can differ slightly between versions (algorithm improvements, default changes).

## Licensing tips

- Modules are licensed individually. A missing mode or greyed button usually means no license for it.
- Student or demo versions may limit the number of buses.
- Network licenses need a connection to the license server. Check the license manager if ETAP opens in viewer mode.
